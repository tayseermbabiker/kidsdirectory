/**
 * Weekly refresh of the listings we already have.
 *
 *   node scrapers/refresh.js [--minutes 25] [--limit 50] [--dry]
 *
 * 1. Google Maps: look each business up by name + address, confirm it is the same place,
 *    then update rating, review count, hours and phone, fill gaps, and save a photo.
 *    Oldest check first, so the whole directory rotates over several weeks.
 * 2. Business websites: use their own one-line description where ours is missing.
 *
 * Every 10 updates are saved as we go, and it stops on its time budget, so a slow run
 * still keeps its work. It only updates listings: new places are added by hand
 * (google-maps.js), because unreviewed ones were the source of many wrong listings.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');
const { launchBrowser, sleep } = require('./utils');
const { cleanBusiness, isOffTopic } = require('../lib/shared');
const M = require('./match');

const ROOT = path.join(__dirname, '..');
const STATE_PATH = path.join(__dirname, 'refresh-state.json'); // { id: { checked, status } }
const PHOTOS = path.join(ROOT, 'public', 'images', 'listings');
const API = `https://api.airtable.com/v0/${process.env.AIRTABLE_BASE_ID}/Businesses`;
const HEADERS = { Authorization: `Bearer ${process.env.AIRTABLE_API_KEY}`, 'Content-Type': 'application/json' };

const arg = (name, def) => { const i = process.argv.indexOf(name); return i > 0 ? Number(process.argv[i + 1]) : def; };
const MINUTES = arg('--minutes', 25);
const LIMIT = arg('--limit', Infinity);
const DRY = process.argv.includes('--dry');
const WEBSITE_MINUTES = Math.min(6, MINUTES / 4);
const TODAY = new Date().toISOString().slice(0, 10);
const started = Date.now();
const elapsed = () => (Date.now() - started) / 60000;

async function loadRecords() {
  const records = [];
  let offset = '';
  do {
    const res = await fetch(`${API}?pageSize=100${offset && `&offset=${offset}`}`, { headers: HEADERS });
    if (!res.ok) throw new Error(`Airtable read ${res.status}: ${await res.text()}`);
    const data = await res.json();
    records.push(...data.records);
    offset = data.offset || '';
  } while (offset);
  return records;
}

const queue = [];
async function flush(all) {
  while (queue.length >= (all ? 1 : 10)) {
    const records = queue.splice(0, 10);
    if (DRY) continue;
    const res = await fetch(API, { method: 'PATCH', headers: HEADERS, body: JSON.stringify({ records }) });
    if (!res.ok) throw new Error(`Airtable write ${res.status}: ${await res.text()}`);
    await sleep(250);
  }
}
async function save(rec, fields) {
  Object.assign(rec.fields, fields);
  queue.push({ id: rec.id, fields });
  await flush(false);
}

async function lookUp(context, query) {
  const page = await context.newPage();
  try {
    await page.goto(`https://www.google.com/maps/search/${encodeURIComponent(query)}?hl=en`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('button[data-item-id="address"], div[role="feed"], form[action*="consent"], form#captcha-form', { timeout: 12000 }).catch(() => {});
    await sleep(2000);
    return await page.evaluate(() => {
      if (/\/sorry\//.test(location.pathname) || document.querySelector('form#captcha-form')) return { blocked: true };
      const text = s => { const e = document.querySelector(s); return e ? e.textContent.trim() : ''; };
      const h1 = [...document.querySelectorAll('h1')].map(e => e.textContent.trim()).filter(Boolean).pop() || '';
      const address = text('button[data-item-id="address"] div.fontBodyMedium');
      if (!h1 || !address) return { none: true };
      const labels = [...document.querySelectorAll('div.F7nice [aria-label]')].map(e => e.getAttribute('aria-label'));
      const num = re => { const l = labels.find(x => re.test(x)); return l ? parseFloat(l.replace(/,/g, '')) : null; };
      const hours = [...document.querySelectorAll('table.eK4R0e tr, table.WgFkxc tr')].map(tr => {
        const td = tr.querySelectorAll('td');
        return td.length < 2 ? '' : `${td[0].textContent.trim()}: ${[...td[1].querySelectorAll('li')].map(li => li.textContent.trim()).join(', ') || td[1].textContent.trim()}`;
      }).filter(Boolean);
      const web = document.querySelector('a[data-item-id="authority"]');
      const hero = document.querySelector('button[jsaction*="heroHeaderImage"] img');
      const main = [...document.querySelectorAll('[role="main"]')].find(m => m.querySelector('h1') && m.innerText.includes(h1));
      return {
        name: h1, address, hours,
        phone: text('button[data-item-id*="phone"] div.fontBodyMedium'),
        website: web ? web.href : '',
        rating: num(/star/i), reviews: num(/review/i),
        photo: hero ? hero.src : '',
        // Only the header: "Permanently closed" further down can be about a nearby place.
        closed: /Permanently closed/.test(main ? main.innerText.slice(0, 500) : '')
      };
    });
  } finally {
    await page.close();
  }
}

// Photo links expire within weeks, so keep our own copy straight away.
async function savePhoto(id, url) {
  const file = path.join(PHOTOS, `${id}.jpg`);
  if (DRY || fs.existsSync(file) || !/googleusercontent\.com/.test(url)) return false;
  const res = await fetch(url.replace(/=[ws]\d+-h\d+[^&\s]*$/, '=w800-h600-k-no'), { timeout: 15000 }).catch(() => null);
  if (!res || !res.ok || !/image\/jpeg/.test(res.headers.get('content-type') || '')) return false;
  const buf = await res.buffer();
  if (buf.length < 5000) return false;
  fs.writeFileSync(file, buf);
  return true;
}

async function refreshFromMaps(records, state) {
  const stats = { checked: 0, updated: 0, photos: 0, noMatch: 0, errors: 0, closed: [], blocked: false };
  const hasPhoto = r => fs.existsSync(path.join(PHOTOS, `${r.id}.jpg`));
  const last = r => (state[r.id] || {}).checked || '';
  const todo = records
    .filter(r => r.fields.name && last(r) !== TODAY)
    .sort((a, b) => last(a).localeCompare(last(b)) || hasPhoto(a) - hasPhoto(b))
    .slice(0, LIMIT);
  const { browser, context } = await launchBrowser();
  let failuresInARow = 0;
  try {
    for (const rec of todo) {
      if (elapsed() > MINUTES - WEBSITE_MINUTES) break;
      const biz = cleanBusiness({ ...rec.fields, id: rec.id });
      const st = /^(plano|frisco)$/i.test(biz.city) ? 'TX' : 'MD'; // Airtable stores Maryland towns as the city
      const where = biz.address || `${biz.neighborhood || biz.city}, ${st}`;
      let found;
      try {
        found = await lookUp(context, `${biz.name} ${where.replace(/, United States$/, '')}`);
      } catch (e) {
        stats.errors++;
        found = null;
      }
      if (found && found.blocked) { stats.blocked = true; console.log('Google asked for a check. Stopping here.'); break; }
      if (!found) {
        if (++failuresInARow >= 8) { stats.blocked = true; console.log('8 failures in a row. Stopping here.'); break; }
        continue;
      }
      failuresInARow = 0;
      stats.checked++;
      const match = !found.none && M.isSamePlace(biz, found, st);
      if (!match) {
        stats.noMatch++;
        state[rec.id] = { checked: TODAY, status: 'no match' };
        console.log(`  ? ${biz.name}${found.name ? ` -> got "${found.name}", ${found.address}` : ' -> no single result'}`);
      } else if (found.closed) {
        stats.closed.push(biz.name);
        state[rec.id] = { checked: TODAY, status: 'closed' };
        console.log(`  x ${biz.name}: permanently closed`);
      } else {
        state[rec.id] = { checked: TODAY, status: 'ok' };
        await save(rec, M.updatesFor(rec.fields, biz, found, TODAY));
        stats.updated++;
        if (await savePhoto(rec.id, found.photo)) stats.photos++;
      }
      if (stats.checked % 10 === 0 && !DRY) writeState(state);
      await sleep(1500);
    }
  } finally {
    await browser.close().catch(() => {});
    await flush(true);
  }
  return stats;
}

async function refreshDescriptions(records, state) {
  const used = new Set(records.map(r => (r.fields.description || '').trim()).filter(d => d.length >= 60));
  const todo = records.filter(r => {
    const f = r.fields;
    const s = state[r.id] || {};
    const stale = !s.site || (Date.now() - new Date(s.site)) / 86400000 > 60; // retry every 2 months
    const biz = cleanBusiness({ ...f, id: r.id });
    return /^http/.test(biz.website || '') && biz.description.length < 60 && s.status !== 'closed' && stale;
  });
  const stats = { sites: 0, descriptions: 0 };
  const stop = elapsed() + WEBSITE_MINUTES;
  async function worker() {
    while (todo.length && elapsed() < stop && stats.sites < LIMIT) {
      const rec = todo.shift();
      stats.sites++;
      const res = await fetch(rec.fields.website, {
        timeout: 15000, size: 3e6, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; KiddosCompass/1.0)', Accept: 'text/html' }
      }).catch(() => null);
      const html = res && res.ok ? await res.text().catch(() => '') : '';
      state[rec.id] = { ...state[rec.id], site: TODAY };
      const text = M.siteDescription(html, rec.fields.name);
      // Chains give every branch the same sentence: worth showing once, not 12 times.
      if (!text || used.has(text)) continue;
      used.add(text);
      if (DRY) console.log(`  d ${rec.fields.name}: ${text}`);
      await save(rec, { description: text });
      stats.descriptions++;
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  await flush(true);
  return stats;
}

function writeState(state) {
  const sorted = Object.fromEntries(Object.entries(state).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(STATE_PATH, `{\n${Object.entries(sorted).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
}

(async () => {
  const state = fs.existsSync(STATE_PATH) ? JSON.parse(fs.readFileSync(STATE_PATH, 'utf8')) : {};
  const records = (await loadRecords()).filter(r => !isOffTopic({ name: r.fields.name || '' }));
  console.log(`${records.length} listings. Time budget ${MINUTES} minutes.`);
  fs.mkdirSync(PHOTOS, { recursive: true });
  let maps, sites;
  try {
    maps = await refreshFromMaps(records, state);
    sites = await refreshDescriptions(records, state);
  } finally {
    if (!DRY) writeState(state);
  }
  const summary = [
    `Checked on Google Maps: ${maps.checked} (${maps.updated} updated, ${maps.noMatch} no match, ${maps.errors} errors)`,
    `New photos saved: ${maps.photos}`,
    `Permanently closed: ${maps.closed.join(', ') || 'none'}`,
    `Websites read: ${sites.sites}, new descriptions: ${sites.descriptions}`,
    `Never checked yet: ${records.filter(r => !(state[r.id] || {}).checked).length}`,
    `Took ${elapsed().toFixed(1)} minutes`
  ].join('\n');
  console.log(`\n${summary}`);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Listings refresh\n\n${summary.replace(/\n/g, '\n\n')}\n`);
  // Fail loudly: this job was broken for nine months without anyone noticing.
  if (maps.blocked || (maps.checked >= 20 && maps.updated < maps.checked * 0.4)) {
    console.error('\nGoogle Maps is not answering normally. The work so far was saved.');
    process.exit(1);
  }
})().catch(err => { console.error(err); process.exit(1); });
