// Single source of truth for business data rules. Used by the Netlify functions,
// the Airtable export (sitemap) and the static page build, so that URLs,
// noindex decisions and the sitemap can never disagree with each other.

const { CATS, slugify, getState, getLocality, bizPath } = require('../public/js/card');
const { KUMON_PRICE_NOTES } = require('./kumon');
const OUR_DESCRIPTIONS = require('./descriptions');

const CATEGORY_SLUGS = Object.fromEntries(Object.entries(CATS).map(([name, c]) => [name, c.slug]));

// Thin profiles that already earned Google impressions (GSC export, June 2026).
// Kept indexable on purpose even though they have no write-up yet.
const KEEP_INDEXED = new Set([
  'recVqstRguAGaddOi', 'recnhXw9PoToj0Gki', 'recnbGmdBAt7SNR2m', 'recUg8rErRRJon5X8',
  'rec0NqYIFCypmuibl', 'recUYxHeFcjdFvxzW', 'recUZCwMnyGmXACMT', 'rectxWv2kWYOEeXmI'
]);

function decodeEntities(str) {
  return (str || '')
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&rsquo;/g, "'")
    .replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

// Drops scraped navigation menus, bot-protection notices and similar page junk.
const JUNK_DESCRIPTION = /skip to (main )?content|security service|enable javascript|cookies|search this site|waiver|home page$|^careers |^shop |\d\/20[12]\d\b|limited dine-in|modal popup|\*\*|\bFAQs\b|latest news/i;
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
  if (biz.city === 'Baltimore' && (biz.scraped_at || '') < '2026-12' && n <= 9 && n === Math.round((biz.rating * 10) % 10)) return null;
  return n;
}

// Scraped into the wrong category.
const CATEGORY_FIXES = { recJymaCOR0vzaRFJ: 'Pediatric Dentists & Doctors' }; // Bright Future is a pediatric practice

// The scraper attached another school's phone and website (West Dallas Community School).
const WRONG_CONTACT = new Set(['rec9ClxItX9KPrOme']); // Pinnacle Montessori of Frisco

// Prices the business publishes itself, replacing our brand-level estimate.
const PUBLISHED_PRICES = {
  ...KUMON_PRICE_NOTES,
  recr9cazgjE9UGdG5: '$950 to $1,500 a month for 2026–27, from the school\'s own price list' // Meridian Montessori of Plano
};

// Addresses the scraper took from a neighboring result.
const ADDRESS_FIXES = { reclVsc1E1wsIjDAR: '1901 Preston Park Blvd, Plano, TX 75093' }; // Slick City, from its own site

function cleanBusiness(biz) {
  return {
    ...biz,
    ...(WRONG_CONTACT.has(biz.id) ? { phone: '', website: '' } : {}),
    // Kumon branches without a listed fee show no price rather than our old guess.
    price_note: PUBLISHED_PRICES[biz.id] || (/^kumon/i.test(biz.name) ? '' : biz.price_note),
    category: CATEGORY_FIXES[biz.id] || biz.category,
    description: OUR_DESCRIPTIONS[biz.id] || cleanDescription(biz.description),
    // Some scrapes saved Google Maps' own menu ("Saved, Recents, Get app...") as services.
    services: /\bRecents\b|Street View|Get app/.test(biz.services || '') ? '' : biz.services,
    address: ADDRESS_FIXES[biz.id] || cleanAddress(biz.address, biz.name),
    // Scraped map tiles are centered on wherever the scraper ran, not the business.
    image_url: /maps\.google\.com|staticmap/.test(biz.image_url || '') ? '' : biz.image_url,
    review_count: cleanReviewCount(biz)
  };
}

function countReviews(raw) {
  return (raw || '').split('---').filter(s => s.trim().length > 40).length;
}

// A profile is worth indexing only if it has text beyond name/address/hours.
// Brand template copy ("take") is shared by every franchise branch, so it doesn't count.
// Baltimore gained hundreds of descriptions at once (Dec 2026), so there only full profiles
// are offered to Google: hours and a real number of reviews as well.
function isIndexable(biz) {
  if (biz.city === 'Baltimore' && !KEEP_INDEXED.has(biz.id) && !(biz.hours && biz.review_count >= 10)) return false;
  return (biz.description || '').length >= 80 || countReviews(biz.reviews) >= 2 || KEEP_INDEXED.has(biz.id);
}

// Scraped places that aren't for children, or aren't here: Kid Mania's only location is
// in Fort Worth, and My Mystery Party is an online game shop.
const isOffTopic = biz => /lifelong learning institute|^kid mania$|^my mystery party$/i.test(biz.name);

module.exports = {
  isOffTopic, cleanDescription, OUR_DESCRIPTIONS,
  CATEGORY_SLUGS, slugify, cleanBusiness, getState, getLocality, bizPath, isIndexable
};
