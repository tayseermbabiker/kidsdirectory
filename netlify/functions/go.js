const fetch = require('node-fetch');
const { cleanBusiness, isIndexable, OUR_DESCRIPTIONS } = require('../../lib/shared');
const { notFound, redirect } = require('../../lib/responses');
const { htmlShell, breadcrumbLd } = require('./pages');
const KC = require('../../public/js/card');

const SITE_URL = process.env.URL || 'https://kiddoscompass.com';
const { esc, bizPath, getState, getLocality, catOf, catIcon, STAR, HEART } = KC;

let cachedBusinesses = null;
let cacheTime = 0;
const CACHE_TTL = 5 * 60 * 1000;

async function loadBusinesses() {
  if (cachedBusinesses && (Date.now() - cacheTime < CACHE_TTL)) return cachedBusinesses;
  const res = await fetch(`${SITE_URL}/businesses.json`);
  if (!res.ok) return null;
  const data = await res.json();
  cachedBusinesses = (data.businesses || []).map(cleanBusiness);
  cacheTime = Date.now();
  return cachedBusinesses;
}

const byRating = (a, b) => (b.rating || 0) - (a.rating || 0) || (b.review_count || 0) - (a.review_count || 0);

// --- Hours: one row per day, Monday first ---
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
function parseHours(raw) {
  return (raw || '').split('\n').map(line => {
    const i = line.indexOf(':');
    return i > 0 ? { day: line.slice(0, i).trim(), time: line.slice(i + 1).trim().replace(/(AM|PM)(?=\d)/g, '$1, ') } : null;
  }).filter(r => r && DAYS.includes(r.day)).sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day));
}

// "Monday to Friday", "Tuesday to Thursday and Saturday"
function openDaysText(rows) {
  const open = rows.filter(r => !/closed/i.test(r.time)).map(r => DAYS.indexOf(r.day));
  if (rows.length < 7 || !open.length) return '';
  if (open.length === 7) return 'every day';
  const runs = [];
  open.forEach(d => {
    const last = runs[runs.length - 1];
    if (last && last[1] === d - 1) last[1] = d; else runs.push([d, d]);
  });
  const parts = runs.map(([a, b]) => (a === b ? DAYS[a] : `${DAYS[a]} ${b - a === 1 ? 'and' : 'to'} ${DAYS[b]}`));
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
}

// --- About: the business's own text, or a plain summary of facts we hold ---
function aboutText(f, rows, locality, state) {
  if ((f.description || '').length >= 80) return f.description;
  const type = f.description && f.description.length < 40 && !/["!]/.test(f.description) ? f.description.toLowerCase() : '';
  const days = openDaysText(rows);
  return [
    type
      ? `${f.name} is listed as ${/^[aeiou]/.test(type) ? 'an' : 'a'} ${type} in ${locality}, ${state}.`
      : `${f.name} is in our ${f.category.toLowerCase()} list for ${locality}, ${state}.`,
    days && `It is usually open ${days}.`,
    f.rating && `Its Google rating is ${Number(f.rating).toFixed(1)} out of 5.`,
    `Contact the ${f.category === 'Pediatric Dentists & Doctors' ? 'office' : 'business'} directly for current prices, age groups and availability.`
  ].filter(Boolean).join(' ');
}

// --- Percentile within the same category and city ---
function ratingNote(f, peers) {
  const rated = peers.filter(b => b.rating);
  if (!f.rating || rated.length < 5) return '';
  const pct = Math.round((rated.filter(b => b.rating < f.rating).length / rated.length) * 100);
  return pct >= 60 ? `Rated higher than <strong>${pct}%</strong> of ${esc(f.category.toLowerCase())} in ${esc(f.city)}` : '';
}

function parseServices(services) {
  const items = (services || '').split(',').map(s => s.trim()).filter(Boolean);
  const trial = items.find(s => /free|trial|assessment/i.test(s)) || '';
  return { trial, tags: items.filter(s => s !== trial) };
}

// --- Trim reviews to complete sentences, max 3 per review ---
function cleanReviews(raw) {
  if (!raw) return [];
  const ABBR = /\b(Mr|Ms|Mrs|Dr|St|Jr|Sr|vs)\./gi;
  return raw.split('---').map(s => s.trim()).filter(Boolean).map(s => {
    const cleaned = s.replace(/\s*[…]+\s*$/, '').replace(/\s*\.{3,}\s*$/, '');
    const safe = cleaned.replace(ABBR, '$1\x00');
    const sentences = safe.match(/[^.!?]+[.!?]+/g);
    if (sentences) {
      const text = sentences.slice(0, 3).join('').replace(/\x00/g, '.').trim();
      if (text.length > 40) return text;
    }
    return cleaned;
  }).filter(s => s.length > 40);
}

const section = (title, inner) => `
    <section class="profile-section">
      <h2>${title}</h2>
      ${inner}
    </section>`;

function renderProfile(f, businesses) {
  const peers = businesses.filter(b => b.category === f.category && b.city === f.city);
  const related = peers.filter(b => b.id !== f.id).sort(byRating).slice(0, 6);
  const cat = catOf(f);
  const citySlug = KC.slugify(f.city);
  const state = getState(f.city);
  const locality = getLocality(f);
  const pageUrl = SITE_URL + bizPath(f);
  // Only photos we host: leftover Google links have usually expired.
  const hostedPhoto = (f.image_url || '').startsWith('/') ? SITE_URL + f.image_url : '';
  const address = (f.address || '').replace(/, United States$/, '');
  const rows = parseHours(f.hours);
  const svc = parseServices(f.services);
  const reviews = cleanReviews(f.reviews);
  const note = ratingNote(f, peers);
  const mapQuery = encodeURIComponent(address ? `${f.name}, ${address}` : `${f.name}, ${locality}, ${state}`);
  const isFranchise = f.business_type === 'franchise';
  const collected = f.scraped_at
    ? new Date(f.scraped_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": f.name,
    "description": f.description || f.take || undefined,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": address ? address.split(',')[0] : undefined,
      "addressLocality": locality,
      "addressRegion": state,
      "postalCode": (address.match(/(?:MD|TX)\s*(\d{5})/) || [])[1],
      "addressCountry": "US"
    },
    "telephone": f.phone || undefined,
    "url": f.website || pageUrl,
    "image": hostedPhoto || undefined
    // No aggregateRating: our ratings come from Google Maps, and Google's review
    // snippet rules don't allow marking up ratings collected from other sites.
  };

  const metaDesc = (f.description || '').length >= 80
    ? f.description
    : `${f.name} in ${locality}, ${state}: ${[address && 'address', f.phone && 'phone', f.hours && 'opening hours', f.reviews && 'parent reviews'].filter(Boolean).join(', ') || 'details'} and similar ${f.category.toLowerCase()} nearby.`;

  const bodyContent = `
  <div class="profile-page"><div class="profile">
    <div class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/${citySlug}">${esc(f.city)}</a><span>/</span><a href="/${citySlug}/${cat.slug}">${esc(f.category)}</a></div>

    <div class="profile-grid">
      <div class="profile-photo-wrap">
        ${KC.photo(f, 'profile-photo').replace(/loading="lazy"/g, '')}
        </div>
        ${KC.saveButton(f, 'heart-btn heart-btn--lg')}
      </div>

      <div class="profile-info">
        <span class="tag tag--lg tint-${cat.tint}"><img src="${catIcon(cat.slug)}" alt="" width="26" height="22">${esc(f.category)}</span>
        <h1>${esc(f.name)}</h1>
        <p class="profile-address">${esc(address || `${locality}, ${state}`)}</p>
        ${f.rating ? `<p class="profile-rating">${STAR}<strong>${Number(f.rating).toFixed(1)}</strong> <span>${f.review_count ? `(${f.review_count.toLocaleString('en-US')} Google reviews)` : 'on Google'}</span></p>` : ''}
        ${note ? `<p class="profile-note">${note}</p>` : ''}
        ${svc.trial ? `<p class="profile-note">${esc(svc.trial)}: ask when you call</p>` : ''}
        <div class="profile-actions">
          ${f.website ? `<a class="btn btn-primary" href="${esc(f.website)}" target="_blank" rel="noopener">Visit Website</a>` : ''}
          ${f.phone ? `<a class="btn ${f.website ? 'btn-outline' : 'btn-primary'}" href="tel:${esc(f.phone.replace(/[^+\d]/g, ''))}">Call ${esc(f.phone.replace(/^\+1\s*/, ''))}</a>` : ''}
          <a class="btn btn-outline" href="https://www.google.com/maps/search/?api=1&amp;query=${mapQuery}" target="_blank" rel="noopener">Get Directions</a>
          <button type="button" class="btn btn-outline" id="vote-btn" data-vote="${f.id}">I Recommend This Place</button>
        </div>
        <p class="profile-nudge"><span id="vote-count">${f.vote_count ? `${f.vote_count} ${f.vote_count === 1 ? 'parent recommends' : 'parents recommend'} this. ` : ''}</span>${f.phone ? 'When you call, let them know you found them on KiddosCompass.' : ''}</p>
      </div>
    </div>

    <div class="profile-cards">
      <section class="panel">
        <h2>About ${esc(f.name)}</h2>
        <p>${esc(aboutText(f, rows, locality, state))}</p>${OUR_DESCRIPTIONS[f.id] ? `
        <p class="about-source">Written by KiddosCompass from the business's website.</p>` : (f.description || '').length >= 80 && f.website ? `
        <p class="about-source">Description from the business.</p>` : ''}
        ${svc.tags.length ? `<div class="biz-card-tags">${svc.tags.map(t => `<span class="tag tint-${cat.tint}">${esc(t)}</span>`).join('')}</div>` : ''}
        ${f.price_note ? `<p><strong>Price guide:</strong> ${esc(f.price_note)}. ${f.price_note.startsWith('~') ? 'Estimate only; confirm' : 'Confirm'} with the business.</p>` : ''}
        <div class="panel-foot">
          ${collected ? `<span>Details collected: ${collected}</span>` : ''}
          <a href="mailto:hello@kiddoscompass.com?subject=${encodeURIComponent('Edit suggestion for ' + f.name)}&amp;body=${encodeURIComponent(`Listing: ${pageUrl}\nWhat needs updating:\n`)}">Suggest an edit</a>
          <button type="button" id="share-btn">Share this page</button>
        </div>
      </section>

      <section class="panel">
        <h2>Hours of Operation</h2>
        ${rows.length ? `<table class="hours" id="hours" data-tz="${state === 'MD' ? 'America/New_York' : 'America/Chicago'}"><tbody>
          ${rows.map(r => `<tr data-day="${r.day}"><th scope="row">${r.day.slice(0, 3)}</th><td>${esc(r.time)}</td></tr>`).join('')}
        </tbody></table>
        <p class="open-badge" id="open-badge" hidden></p>` : '<p>We do not have opening hours for this place. Please call or check its website.</p>'}
      </section>
    </div>

    ${related.length ? section(`Compare Other ${esc(f.category)} in ${esc(f.city)}`, `
      <div class="scroller">${related.map(KC.renderBizCard).join('')}</div>
      <p class="more-link"><a href="/${citySlug}/${cat.slug}">See all ${peers.length} in ${esc(f.city)}</a></p>`) : ''}

    ${isFranchise && f.take ? section('The Short Version', `<p>${esc(f.take)}</p>`) : ''}
    ${isFranchise && f.what_to_expect ? section('What to Expect', `<p>${esc(f.what_to_expect)}</p>`) : ''}
    ${isFranchise && f.good_fit ? section('Is This a Good Fit?', `<p>This place might be right for you if:</p><ul>${f.good_fit.split('\n').map(s => s.trim()).filter(Boolean).map(s => `<li>${esc(s)}</li>`).join('')}</ul>`) : ''}
    ${isFranchise && f.how_it_compares ? section('How It Compares', `<p>${esc(f.how_it_compares)}</p>`) : ''}
    ${reviews.length ? section('What Parents Say on Google', `<div class="review-grid">${reviews.map(r => `<blockquote class="panel">"${esc(r)}"</blockquote>`).join('')}</div>`) : ''}

    ${section('Location', `<iframe class="map" title="Map of ${esc(f.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${mapQuery}&amp;output=embed"></iframe>`)}
  </div></div>`;

  return htmlShell({
    title: `${f.name} — ${f.category} in ${locality}, ${state} | KiddosCompass`,
    metaDesc,
    canonical: pageUrl,
    ogImage: hostedPhoto,
    noindex: !isIndexable(f),
    jsonLdScripts: [jsonLd, breadcrumbLd([
      ['Home', '/'], [f.city, `/${citySlug}`], [f.category, `/${citySlug}/${cat.slug}`], [f.name, bizPath(f)]
    ])],
    bodyContent
  });
}

exports.handler = async (event) => {
  const path = event.path.replace(/\/+$/, '');
  const legacyId = (path.match(/\/go\/(\w+)/) || [])[1];

  try {
    const businesses = await loadBusinesses();
    if (!businesses) return { statusCode: 500, body: 'Could not load businesses data' };

    // Old /go/{airtable-id} links permanently redirect to the readable URL.
    if (legacyId) {
      const target = businesses.find(b => b.id === legacyId);
      return target ? redirect(bizPath(target)) : notFound();
    }

    const biz = businesses.find(b => bizPath(b) === path);
    if (!biz) {
      // Business changed city or category since the link was shared.
      const moved = businesses.filter(b => b.slug === path.split('/').pop());
      return moved.length === 1 ? redirect(bizPath(moved[0])) : notFound();
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400'
      },
      body: renderProfile(biz, businesses)
    };
  } catch (err) {
    console.error('go.js error:', err);
    return { statusCode: 500, body: 'Internal server error' };
  }
};
