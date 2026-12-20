require('dotenv').config();
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');
const { cleanBusiness, bizPath, isIndexable, isOffTopic, CATEGORY_SLUGS } = require('../lib/shared');

const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY;
const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;
const TABLE = 'Businesses';
const SITE_URL = 'https://kiddoscompass.com';

// Bump when page templates or intros change. lastmod must reflect real changes:
// Google ignores it on sites that stamp every URL with today's date.
const CONTENT_UPDATED = '2026-12-19';

// Upgrade Google Maps image URLs to higher resolution
function upgradeGoogleImage(url) {
  if (!url || !url.includes('googleusercontent.com')) return url;
  return url.replace(/=[ws]\d+-h\d+[^&\s]*/, '=w800-h600-k-no');
}

// Map Baltimore-area suburbs to "Baltimore" city, keep suburb as neighborhood
function normalizeCity(city, neighborhood) {
  const lower = (city || '').toLowerCase();
  if (lower === 'baltimore' || lower.includes('maryland') || lower.includes('md')) {
    // Already Baltimore — map neighborhood to county
    return { city: 'Baltimore', neighborhood: toCounty(neighborhood || '') };
  }
  // Check if city is actually a Baltimore suburb
  const county = toCounty(city);
  if (county) {
    return { city: 'Baltimore', neighborhood: county };
  }
  return { city: city || 'Plano', neighborhood: neighborhood || '' };
}

function toCounty(name) {
  const lower = (name || '').toLowerCase();
  // Howard County
  if (lower.includes('columbia') || lower.includes('ellicott') || lower.includes('howard')) return 'Howard County';
  // Baltimore County
  if (lower.includes('towson') || lower.includes('catonsville') || lower.includes('lutherville') || lower.includes('timonium') || lower.includes('baltimore county')) return 'Baltimore County';
  // Anne Arundel County
  if (lower.includes('severna park') || lower.includes('glen burnie') || lower.includes('annapolis') || lower.includes('anne arundel')) return 'Anne Arundel County';
  // Harford County
  if (lower.includes('bel air') || lower.includes('aberdeen') || lower.includes('edgewood') || lower.includes('harford')) return 'Harford County';
  return '';
}

// Places the weekly refresh found marked "Permanently closed" on Google Maps.
const STATE_PATH = path.join(__dirname, '..', 'scrapers', 'refresh-state.json');
const STATE = fs.existsSync(STATE_PATH) ? JSON.parse(fs.readFileSync(STATE_PATH, 'utf8')) : {};
const isClosed = biz => (STATE[biz.id] || {}).status === 'closed';

// Our own saved copy wins: Google photo links expire.
const LISTINGS = path.join(__dirname, '..', 'public', 'images', 'listings');
const imageFor = r => (fs.existsSync(path.join(LISTINGS, `${r.id}.jpg`)) ? `/images/listings/${r.id}.jpg` : upgradeGoogleImage(r.fields.image_url || ''));

async function exportBusinesses() {
  console.log('Exporting businesses from Airtable...');
  const records = [];
  let offset = null;

  do {
    const params = new URLSearchParams({ pageSize: '100' });
    if (offset) params.set('offset', offset);
    const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${encodeURIComponent(TABLE)}?${params}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${AIRTABLE_API_KEY}` }
    });
    if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
    const data = await res.json();
    records.push(...(data.records || []));
    offset = data.offset || null;
  } while (offset);

  const businesses = records.map(r => {
    const loc = normalizeCity(r.fields.city, r.fields.neighborhood);
    return cleanBusiness({
    id: r.id,
    name: r.fields.name || '',
    slug: r.fields.slug || '',
    category: r.fields.category || '',
    city: loc.city,
    neighborhood: loc.neighborhood,
    address: r.fields.address || '',
    phone: r.fields.phone || '',
    website: r.fields.website || '',
    description: r.fields.description || '',
    image_url: imageFor(r),
    rating: r.fields.rating || null,
    review_count: r.fields.review_count || null,
    price_range: r.fields.price_range || '',
    featured: r.fields.featured || false,
    services: r.fields.services || '',
    hours: r.fields.hours || '',
    reviews: r.fields.reviews || '',
    source: r.fields.source || '',
    take: r.fields.take || '',
    price_note: r.fields.price_note || '',
    what_to_expect: r.fields.what_to_expect || '',
    good_fit: r.fields.good_fit || '',
    how_it_compares: r.fields.how_it_compares || '',
    business_type: r.fields.business_type || 'local',
    vote_count: r.fields.vote_count || 0,
    scraped_at: r.fields.scraped_at || ''
  })}).filter(b => !isOffTopic(b) && !isClosed(b));

  const output = {
    success: true,
    businesses,
    count: businesses.length,
    exported_at: new Date().toISOString()
  };

  const publicDir = path.join(__dirname, '..', 'public');

  fs.writeFileSync(path.join(publicDir, 'businesses.json'), JSON.stringify(output));
  console.log(`Exported ${businesses.length} businesses to public/businesses.json`);

  // Generate sitemap.xml
  const cities = ['plano', 'frisco', 'baltimore'];
  const categories = Object.values(CATEGORY_SLUGS);
  const indexable = businesses.filter(isIndexable);
  const urls = [
    ['/', CONTENT_UPDATED],
    ['/guides/frisco-tutoring', CONTENT_UPDATED],
    ['/guides/kumon-cost', '2026-12-20'],
    ...cities.map(c => [`/${c}`, CONTENT_UPDATED]),
    ...cities.flatMap(c => categories.map(cat => [`/${c}/${cat}`, CONTENT_UPDATED])),
    ...categories.map(cat => [`/all/${cat}`, CONTENT_UPDATED]),
    ['/faq', CONTENT_UPDATED],
    ['/about', CONTENT_UPDATED],
    // Thin profiles are noindex (see isIndexable) so they stay out of the sitemap.
    ...indexable.map(b => [bizPath(b), b.scraped_at > CONTENT_UPDATED ? b.scraped_at : CONTENT_UPDATED])
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([loc, lastmod]) => `  <url><loc>${SITE_URL}${loc}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap);
  console.log(`Generated sitemap.xml with ${urls.length} URLs (${indexable.length} indexable profiles, ${businesses.length - indexable.length} noindex)`);
}

exportBusinesses().catch(err => { console.error(err); process.exit(1); });
