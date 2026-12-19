// Single source of truth for business data rules. Used by the Netlify functions,
// the Airtable export (sitemap) and the static page build, so that URLs,
// noindex decisions and the sitemap can never disagree with each other.

const CATEGORY_SLUGS = {
  'Tutoring & Learning Centers': 'tutoring-learning-centers',
  'Kids Activities & Classes': 'kids-activities-classes',
  'Birthday Party Venues': 'birthday-party-venues',
  'Summer Camps & After School': 'summer-camps-after-school',
  'Pediatric Dentists & Doctors': 'pediatric-dentists-doctors',
  'Daycares & Preschools': 'daycares-preschools',
  'Family-Friendly Restaurants': 'family-friendly-restaurants',
  'Kids Haircuts & Clothing': 'kids-haircuts-clothing'
};

// Thin profiles that already earned Google impressions (GSC export, June 2026).
// Kept indexable on purpose even though they have no write-up yet.
const KEEP_INDEXED = new Set([
  'recVqstRguAGaddOi', 'recnhXw9PoToj0Gki', 'recnbGmdBAt7SNR2m', 'recUg8rErRRJon5X8',
  'rec0NqYIFCypmuibl', 'recUYxHeFcjdFvxzW', 'recUZCwMnyGmXACMT', 'rectxWv2kWYOEeXmI'
]);

function slugify(text) {
  return (text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function decodeEntities(str) {
  return (str || '')
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&rsquo;/g, "'")
    .replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

// Drops scraped navigation menus, bot-protection notices and similar page junk.
const JUNK_DESCRIPTION = /skip to (main )?content|security service|enable javascript|cookies|search this site|waiver|home page$|^careers |^shop /i;
function cleanDescription(raw) {
  const text = decodeEntities(raw).replace(/\s+/g, ' ').trim();
  return JUNK_DESCRIPTION.test(text) ? '' : text;
}

// Some scraped addresses are a whole Google Maps card ("Name 4.9(81)Summer camp
// organizer · · 6905 Coit Rd #110Closed · Opens 7 AM"). Keep the street, or nothing.
function cleanAddress(raw, name) {
  const text = (raw || '').trim();
  if (!text) return '';
  if (/\b(MD|TX)\s*\d{5}/.test(text)) return text;
  const looksLikeCard = text.includes('·') || /\d\.\d\s*\(|No reviews/.test(text) || (name && text.startsWith(name.slice(0, 12)));
  if (!looksLikeCard) return text;
  const street = text.split('·').map(s => s.trim()).find(s => /^\d{2,6}\s+[A-Za-z0-9]/.test(s) && !/(AM|PM)\b/.test(s.slice(0, 12)));
  return street ? street.replace(/([a-z0-9.])(?<!Mc)(?<!Mac)[A-Z][a-z]+.*$/, '$1').replace(/\.$/, '').trim() : '';
}

// The Baltimore scrapers read "4.9 stars" as rating 4.9 with 9 reviews. Those
// counts are the rating's decimal digit, not real review counts.
function cleanReviewCount(biz) {
  const n = biz.review_count;
  if (!n) return null;
  if (biz.city === 'Baltimore' && n <= 9 && n === Math.round((biz.rating * 10) % 10)) return null;
  return n;
}

function cleanBusiness(biz) {
  return {
    ...biz,
    description: cleanDescription(biz.description),
    address: cleanAddress(biz.address, biz.name),
    // Scraped map tiles are centered on wherever the scraper ran, not the business.
    image_url: /maps\.google\.com|staticmap/.test(biz.image_url || '') ? '' : biz.image_url,
    review_count: cleanReviewCount(biz)
  };
}

function getState(city) {
  return slugify(city) === 'baltimore' ? 'MD' : 'TX';
}

// Real town from the postal address (e.g. Ellicott City), else the directory city.
function getLocality(biz) {
  const m = (biz.address || '').match(/,\s*([^,]+),\s*(?:MD|TX)\s*\d{5}/);
  return m ? m[1].trim() : biz.city;
}

function bizPath(biz) {
  return `/${slugify(biz.city)}/${CATEGORY_SLUGS[biz.category] || slugify(biz.category)}/${biz.slug}`;
}

function countReviews(raw) {
  return (raw || '').split('---').filter(s => s.trim().length > 40).length;
}

// A profile is worth indexing only if it has text beyond name/address/hours.
// Brand template copy ("take") is shared by every franchise branch, so it doesn't count.
function isIndexable(biz) {
  return (biz.description || '').length >= 80 || countReviews(biz.reviews) >= 2 || KEEP_INDEXED.has(biz.id);
}

module.exports = {
  CATEGORY_SLUGS, slugify, cleanBusiness, getState, getLocality, bizPath, isIndexable
};
