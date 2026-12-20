// Rules for trusting what a lookup returned. Separate from refresh.js so they can be tested.
const { cleanDescription } = require('../lib/shared');

const STOP = new Set(['the', 'and', 'of', 'at', 'in', 'for', 'a', 'by', 'llc', 'inc', 'kids', 'children', 'childrens', 'center', 'tx', 'md', 'plano', 'frisco', 'baltimore', 'columbia', 'towson']);
const words = s => (s || '').toLowerCase().normalize('NFKD').replace(/[’'`]/g, '').replace(/&amp;|&/g, ' ').split(/[^a-z0-9]+/).filter(Boolean);
const keyWords = s => { const w = words(s); const k = w.filter(x => !STOP.has(x)); return new Set(k.length ? k : w); };
const digits = s => (s || '').replace(/\D/g, '').slice(-10);
const streetNumber = s => ((s || '').match(/(?:^|[\s,])(\d{1,6})\s+[A-Za-z0-9]/) || [])[1] || '';

function sameName(a, b) {
  const x = keyWords(a), y = keyWords(b);
  const shared = [...x].filter(w => y.has(w)).length;
  return shared > 0 && shared / Math.min(x.size, y.size) >= 0.6;
}

// The name has to match, the state has to match, and so does the phone or street number.
// With neither on file, the name must match both ways.
function isSamePlace(biz, found, state) {
  if (!new RegExp(`\\b${state}\\b(?:\\s*\\d{5})?`).test(found.address) || !sameName(biz.name, found.name)) return false;
  const phone = digits(biz.phone), street = streetNumber(biz.address);
  if (phone && phone === digits(found.phone)) return true;
  if (street) return street === streetNumber(found.address);
  if (words(biz.name).join(' ') === words(found.name).join(' ')) return true;
  if (phone && found.phone) return false;
  const x = keyWords(biz.name), y = keyWords(found.name);
  return [...x].every(w => y.has(w)) || [...y].every(w => x.has(w)) && y.size >= 2;
}

const DAY = /^(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day: /;

function updatesFor(fields, biz, found, today) {
  const out = { scraped_at: today };
  const set = (k, v) => { if (v && v !== fields[k]) out[k] = v; };
  set('rating', found.rating);
  set('review_count', found.reviews);
  set('phone', found.phone);
  set('address', found.address);
  if (!fields.website) set('website', found.website);
  // Holiday weeks read "Friday(Christmas Day): Closed". Never save those as normal hours.
  const rows = found.hours.map(h => h.replace(/[\u202f\u00a0]/g, ' '));
  if (rows.length === 7 && rows.every(h => DAY.test(h) && !/holiday|might differ/i.test(h))) set('hours', rows.join('\n'));
  return out;
}

const entities = s => s.replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n))
  .replace(/&quot;/g, '"').replace(/&apos;|&rsquo;|&lsquo;/g, "'").replace(/&nbsp;/g, ' ').replace(/&ndash;|&mdash;/g, '–').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const BAD = /registration is now open|cookie|privacy|copyright|©|javascript|wordpress|squarespace|wix\.com|godaddy|domain|coming soon|under construction|lorem ipsum|page not found|log ?in|sign in|casino|betting|viagra|skip to|just a moment|menu|https?:|�/i;

// The site's own meta description, only if the page really belongs to this business.
function siteDescription(html, name) {
  if (!html) return '';
  const metas = (html.match(/<meta\b[^>]*>/gi) || []).map(t => ({
    key: ((t.match(/(?:name|property)\s*=\s*["']([^"']+)/i) || [])[1] || '').toLowerCase(),
    text: (t.match(/content\s*=\s*"([^"]*)"/i) || t.match(/content\s*=\s*'([^']*)'/i) || [])[1] || ''
  }));
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
  const get = k => (metas.find(m => m.key === k) || {}).text || '';
  if (![entities(title), entities(get('og:site_name')), entities(get('og:title')), entities(get('description'))].some(t => sameName(name, t))) return '';
  for (const raw of [get('description'), get('og:description')]) {
    let t = entities(entities(raw)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (t.length < 60 || BAD.test(t) || (t.match(/,/g) || []).length > 9 || !/[a-z]/.test(t)) continue;
    if (t.length > 400 || !/[.!?]$/.test(t) || /(\.\.\.|…)$/.test(t)) {
      t = t.replace(/[^.!?]*(\.\.\.|…)$/, '').trim();
      const whole = t.slice(0, 400).match(/^.*[.!?](?=\s|$)/); // drop a sentence cut off mid-way
      if (whole && whole[0].length >= 60) t = whole[0];
      else if (t.length > 400 || t.length < 60) continue;
    }
    if (cleanDescription(t)) return t;
  }
  return '';
}

module.exports = { sameName, isSamePlace, updatesFor, siteDescription };
