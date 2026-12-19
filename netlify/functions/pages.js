const fetch = require('node-fetch');
const { cleanBusiness, bizPath } = require('../../lib/shared');
const { notFound, redirect } = require('../../lib/responses');
const INTROS = require('../../lib/intros');
const FAQ_DATA = require('../../lib/faq');

const SITE_URL = process.env.URL || 'https://kiddoscompass.com';

let cachedBusinesses = null;
let cacheTime = 0;
const CACHE_TTL = 5 * 60 * 1000;

async function loadBusinesses() {
  if (cachedBusinesses && (Date.now() - cacheTime < CACHE_TTL)) return cachedBusinesses;
  const res = await fetch(`${SITE_URL}/businesses.json`);
  if (!res.ok) return [];
  const data = await res.json();
  cachedBusinesses = (data.businesses || []).map(cleanBusiness);
  cacheTime = Date.now();
  return cachedBusinesses;
}

function escHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// --- Constants (mirrored from utils.js) ---
const CATEGORIES = [
  { name: 'Tutoring & Learning Centers', slug: 'tutoring-learning-centers' },
  { name: 'Kids Activities & Classes', slug: 'kids-activities-classes' },
  { name: 'Birthday Party Venues', slug: 'birthday-party-venues' },
  { name: 'Summer Camps & After School', slug: 'summer-camps-after-school' },
  { name: 'Pediatric Dentists & Doctors', slug: 'pediatric-dentists-doctors' },
  { name: 'Daycares & Preschools', slug: 'daycares-preschools' },
  { name: 'Family-Friendly Restaurants', slug: 'family-friendly-restaurants' },
  { name: 'Kids Haircuts & Clothing', slug: 'kids-haircuts-clothing' }
];

const CITIES = [
  { name: 'Plano', slug: 'plano', state: 'TX' },
  { name: 'Frisco', slug: 'frisco', state: 'TX' },
  { name: 'Baltimore', slug: 'baltimore', state: 'MD', neighborhoods: ['Howard County', 'Baltimore County', 'Anne Arundel County', 'Harford County'] }
];

const CAT_FALLBACK_IMGS = {
  'Tutoring & Learning Centers':  'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&q=75&auto=format&fit=crop',
  'Kids Activities & Classes':    'https://images.unsplash.com/photo-1549057736-889b732754a2?w=600&q=75&auto=format&fit=crop',
  'Birthday Party Venues':        'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&q=75&auto=format&fit=crop',
  'Summer Camps & After School':  'https://images.unsplash.com/photo-1526976668912-1a811878dd37?w=600&q=75&auto=format&fit=crop',
  'Pediatric Dentists & Doctors': 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&q=75&auto=format&fit=crop',
  'Daycares & Preschools':        'https://images.unsplash.com/photo-1539795845756-4fadad2905ec?w=600&q=75&auto=format&fit=crop',
  'Family-Friendly Restaurants':  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=75&auto=format&fit=crop',
  'Kids Haircuts & Clothing':     'https://images.unsplash.com/photo-1761931403759-c18a3647e82e?w=600&q=75&auto=format&fit=crop',
};

const CAT_HERO_IMGS = {
  'Tutoring & Learning Centers':  'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1400&q=70&auto=format&fit=crop',
  'Kids Activities & Classes':    'https://images.unsplash.com/photo-1549057736-889b732754a2?w=1400&q=70&auto=format&fit=crop',
  'Birthday Party Venues':        'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1400&q=70&auto=format&fit=crop',
  'Summer Camps & After School':  'https://images.unsplash.com/photo-1526976668912-1a811878dd37?w=1400&q=70&auto=format&fit=crop',
  'Pediatric Dentists & Doctors': 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1400&q=70&auto=format&fit=crop',
  'Daycares & Preschools':        'https://images.unsplash.com/photo-1539795845756-4fadad2905ec?w=1400&q=70&auto=format&fit=crop',
  'Family-Friendly Restaurants':  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1400&q=70&auto=format&fit=crop',
  'Kids Haircuts & Clothing':     'https://images.unsplash.com/photo-1761931403759-c18a3647e82e?w=1400&q=70&auto=format&fit=crop',
};

const SEO_DESCRIPTIONS = {
  'Tutoring & Learning Centers': (loc) => `Find top reading, math, and STAAR/test-prep tutoring centers in ${loc}. Compare local learning centers, private tutors, and enrichment programs by grade level — with parent ratings and reviews.`,
  'Kids Activities & Classes': (loc) => `Discover kids' activities and classes in ${loc} — martial arts, karate, swim, dance, music, coding, and sports. Compare local programs by age and schedule with parent ratings.`,
  'Birthday Party Venues': (loc) => `Find kids' birthday party venues and party places in ${loc}. Compare indoor play centers, party rooms, and themed spots by age, packages, and price — with parent ratings.`,
  'Summer Camps & After School': (loc) => `Find summer camps and after-school programs in ${loc} — day camps, STEM and coding camps, sports, and academic enrichment. Compare by age and dates with parent reviews.`,
  'Pediatric Dentists & Doctors': (loc) => `Find trusted pediatric dentists and doctors in ${loc}. Browse top-rated healthcare providers specialized in caring for your kids.`,
  'Daycares & Preschools': (loc) => `Browse daycares, preschools, and childcare in ${loc}. Compare Montessori, play-based, and faith-based programs by hours, age range, and licensing — with parent reviews.`,
  'Family-Friendly Restaurants': (loc) => `Discover the best family-friendly restaurants in ${loc}. Find spots with kids' menus, play areas, and parent-reviewed dining experiences.`,
  'Kids Haircuts & Clothing': (loc) => `Find the best kids' haircuts and clothing stores in ${loc}. Explore trendy boutiques, salons for kids, and local shops with ratings.`
};

const SEO_PARAGRAPHS = {
  'Tutoring & Learning Centers': "Empower your child's academic journey by connecting with the premier tutoring and learning centers across Plano, Frisco, and Baltimore. Our comprehensive directory features everything from STEM-focused programs to specialized reading assistance and college prep. Whether you need a local private tutor or a structured learning environment, we provide the resources to help your student excel.",
  'Kids Activities & Classes': "Discover a world of enrichment with our curated list of kids' activities and classes in Plano, Frisco, and Baltimore. We help parents find the best local options for sports, arts, and educational hobbies that keep children active and engaged. From weekend workshops to seasonal leagues, finding your child's next passion has never been easier.",
  'Birthday Party Venues': "Make your child's next celebration unforgettable by exploring the best birthday party venues in Plano, Frisco, and Baltimore. Our directory showcases a variety of locations, ranging from high-energy adventure parks to creative art studios and private event spaces. Compare pricing, amenities, and reviews to find a venue that fits your budget and your child's birthday wish list.",
  'Summer Camps & After School': "Planning for school breaks or daily childcare is simple with our comprehensive list of summer camps and after-school programs. Serving Plano, Frisco, and Baltimore, we connect you with safe, enriching environments where your children can grow outside the classroom. Whether you need a full-day summer experience or reliable daily care, find the highest-rated local programs right here.",
  'Pediatric Dentists & Doctors': "Ensure your child receives the best care possible with our directory of pediatric dentists and doctors in Plano, Frisco, and Baltimore. We prioritize healthcare providers who specialize in making medical and dental visits a positive experience for children of all ages. From routine check-ups and vaccinations to specialized dental care, find the most recommended local experts for your family.",
  'Daycares & Preschools': "Finding the right early childhood education is a major milestone, and we are here to help you navigate daycares and preschools in Plano, Frisco, and Baltimore. Our listings include various educational philosophies, from Montessori and Reggio Emilia to traditional play-based and faith-based programs. Explore top-rated facilities that offer a safe, nurturing, and educational environment.",
  'Family-Friendly Restaurants': "Dining out with the whole family should be stress-free and delicious. Our guide to family-friendly restaurants in Plano, Frisco, and Baltimore highlights eateries that offer more than just a kids' menu. From restaurants with fenced-in patios and playgrounds to spots with interactive table entertainment, find the perfect place for your next family meal.",
  'Kids Haircuts & Clothing': "Keep your little ones looking their best with our directory of kids' haircuts and clothing in Plano, Frisco, and Baltimore. We feature specialized salons that know how to handle wiggly clients and local boutiques that carry everything from everyday playwear to special occasion outfits. Whether it's time for a back-to-school trim or a new wardrobe, find the top-rated local shops right here."
};

// Questions that name one city only belong on that city's page.
const CITY_TERMS = {
  plano: /plano/i,
  frisco: /frisco/i,
  baltimore: /baltimore|howard county|columbia|towson|annapolis|anne arundel|harford|ellicott/i
};
function faqsFor(catName, citySlug) {
  const faqs = FAQ_DATA[catName] || [];
  if (citySlug === 'all') return faqs;
  return faqs.filter(f => {
    const text = f.q + ' ' + f.a;
    const named = Object.keys(CITY_TERMS).filter(c => CITY_TERMS[c].test(text));
    return !named.length || named.includes(citySlug);
  });
}

function introHtml(text, count) {
  return `
    <div class="section" style="padding-bottom:0;">
      <p style="font-size:0.95rem;color:#4A4A4A;line-height:1.8;max-width:760px;">${escHtml(text.replace('{n}', count))}</p>
    </div>`;
}

const GUIDES = [
  { path: '/guides/frisco-tutoring', title: "Reading & Math Tutoring in Frisco: A Parent's Guide", city: 'frisco', category: 'Tutoring & Learning Centers' }
];

const CAT_COLORS = ['teal', 'coral', 'golden', 'purple', 'sky', 'teal', 'coral', 'golden'];

const CAT_SVGS = {
  'Tutoring & Learning Centers': '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  'Kids Activities & Classes': '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M12 7v7"/><path d="m8.5 16 3.5-2 3.5 2"/><path d="M5 20h14"/><path d="m7 9 5 3 5-3"/></svg>',
  'Birthday Party Venues': '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c0 2-2 4-2 4h4s-2-2-2-4z"/><path d="M6 8h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z"/><line x1="12" y1="8" x2="12" y2="22"/><line x1="4" y1="15" x2="20" y2="15"/></svg>',
  'Summer Camps & After School': '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
  'Pediatric Dentists & Doctors': '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
  'Daycares & Preschools': '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  'Family-Friendly Restaurants': '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>',
  'Kids Haircuts & Clothing': '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>'
};

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function categoryFromSlug(slug) {
  return CATEGORIES.find(c => c.slug === slug);
}

function cityFromSlug(slug) {
  return CITIES.find(c => c.slug === slug);
}

function getState(city) {
  const c = CITIES.find(ct => ct.name.toLowerCase() === (city || '').toLowerCase() || ct.slug === (city || '').toLowerCase());
  return c ? c.state : 'TX';
}

function renderStars(rating) {
  if (!rating) return '';
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.3 ? 1 : 0;
  return '<span class="stars">' +
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="#E8B872"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>'.repeat(full) +
    (half ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="#E8B872" opacity="0.5"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>' : '') +
    '</span>';
}

function getSeoTitle(catName, cityName, city) {
  const stateAbbr = city ? city.state : '';
  const loc = cityName === 'All Cities' ? 'Plano, Frisco & Baltimore' : `${cityName}${stateAbbr ? ', ' + stateAbbr : ''}`;
  const map = {
    'Tutoring & Learning Centers': `Tutoring Centers in ${loc} — Reading, Math & Test Prep`,
    'Kids Activities & Classes': `Kids Activities & Classes in ${loc}`,
    'Birthday Party Venues': `Kids Birthday Party Venues & Places in ${loc}`,
    'Summer Camps & After School': `Summer Camps & After School Programs in ${loc}`,
    'Pediatric Dentists & Doctors': `Best Pediatric Dentists & Doctors in ${loc}`,
    'Daycares & Preschools': `Daycares, Preschools & Childcare in ${loc}`,
    'Family-Friendly Restaurants': `Family-Friendly Restaurants in ${loc}`,
    'Kids Haircuts & Clothing': `Kids Haircuts & Clothing Stores in ${loc}`
  };
  return map[catName] || `${catName} in ${loc}`;
}

// --- Render a single business card HTML ---
function renderBizCard(biz) {
  const isMapImg = biz.image_url && biz.image_url.includes('maps.google.com');
  const imgSrc = (!biz.image_url || isMapImg) ? (CAT_FALLBACK_IMGS[biz.category] || '') : biz.image_url;
  let desc = '';
  if (biz.description && biz.description.length > 25) {
    const d = biz.description.trim();
    if (!/\d{3,}/.test(d) && d.toLowerCase() !== biz.name.toLowerCase() && d.split(' ').length >= 4) {
      desc = d.substring(0, 90) + (d.length > 90 ? '...' : '');
    }
  }
  const ratingBadge = biz.rating >= 4.8 ? '<span class="biz-badge biz-badge--top">Top Rated</span>' : '';
  const favBadge = biz.vote_count >= 3 ? '<span class="biz-badge biz-badge--fav">Parent Favorite</span>' : '';
  const cityObj = CITIES.find(c => c.slug === slugify(biz.city));
  const stateAbbr = cityObj ? cityObj.state : getState(biz.city);

  return `
    <a href="${bizPath(biz)}" class="biz-card">
      <div class="biz-card-img-wrap">
        <img class="biz-card-img" src="${escHtml(imgSrc)}" alt="${escHtml(biz.name)}" loading="lazy" onerror="this.onerror=null;this.src='${escHtml(CAT_FALLBACK_IMGS[biz.category] || '')}'">
        ${favBadge || ratingBadge}
        <div class="biz-card-cat-pill">${escHtml(biz.category)}</div>
      </div>
      <div class="biz-card-body">
        <div class="biz-card-name">${escHtml(biz.name)}</div>
        ${desc ? `<p class="biz-card-desc">${escHtml(desc)}</p>` : ''}
        <div class="biz-card-meta">
          ${biz.rating ? `<div class="biz-card-rating">${renderStars(biz.rating)}<span class="biz-rating-num">${biz.rating}</span>${biz.review_count ? `<span class="biz-review-ct">(${biz.review_count.toLocaleString()})</span>` : ''}</div>` : ''}
          <span class="biz-card-city">${escHtml(biz.city)}, ${stateAbbr}</span>
          ${biz.vote_count ? `<span class="biz-card-votes">${biz.vote_count} rec.</span>` : ''}
        </div>
      </div>
    </a>`;
}

// --- Shared HTML shell ---
function htmlShell({ title, metaDesc, canonical, ogImage, bodyContent, jsonLdScripts, noindex }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-PNP99V5QVF"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-PNP99V5QVF');
  </script>
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(metaDesc.substring(0, 160))}">
  ${canonical ? `<link rel="canonical" href="${canonical}">` : ''}
  ${noindex ? '<meta name="robots" content="noindex,follow">' : ''}
  <meta name="google-site-verification" content="IbUt71eLwWLF19TF9Av1E2ptVsgvC2PjmO0pDt6u32Q" />
  <meta name="p:domain_verify" content="43b6c00437cdfe63d2f2ab5466adc0bd"/>
  <meta property="og:title" content="${escHtml(title)}">
  <meta property="og:description" content="${escHtml(metaDesc.substring(0, 200))}">
  ${canonical ? `<meta property="og:url" content="${canonical}">` : ''}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="KiddosCompass">
  ${ogImage ? `<meta property="og:image" content="${escHtml(ogImage)}">` : ''}
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@300;400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/styles.css">
  ${(jsonLdScripts || []).map(s => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`).join('\n  ')}
</head>
<body>
  <nav class="nav">
    <div class="nav-inner">
      <a href="/" class="logo">
        <span class="logo-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polygon points="12,2 14.5,9 12,7 9.5,9"/><line x1="12" y1="2" x2="12" y2="7"/></svg></span>
        KiddosCompass
      </a>
      <button class="nav-hamburger" id="nav-hamburger" aria-label="Menu"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg></button>
      <div class="nav-links" id="nav-links">
        <a href="/plano">Plano</a>
        <a href="/frisco">Frisco</a>
        <a href="/baltimore">Baltimore</a>
        <a href="/faq">FAQ</a>
        <a href="/guides/frisco-tutoring">Guides</a>
        <button class="nav-search-btn" id="nav-search-btn" aria-label="Search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg></button>
        <a href="/saved" class="nav-saved"><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="0"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>Saved</a>
        <a href="/#subscribe" class="nav-signup">Sign Up</a>
      </div>
    </div>
  </nav>

  <div class="search-overlay" id="search-overlay">
    <div class="search-overlay-inner">
      <div class="search-overlay-bar">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="text" id="global-search-input" placeholder="Search by name, category, or ZIP code..." autocomplete="off">
        <button class="search-overlay-close" id="search-overlay-close">&times;</button>
      </div>
      <div class="search-overlay-results" id="search-overlay-results"></div>
    </div>
  </div>

  <div id="app">
    ${bodyContent}
  </div>

  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-links">
        <a href="/">Home</a>
        <a href="/plano">Plano</a>
        <a href="/frisco">Frisco</a>
        <a href="/baltimore">Baltimore</a>
        <a href="/faq">FAQ</a>
        <a href="/guides/frisco-tutoring">Frisco Tutoring Guide</a>
        <a href="/saved">Saved Places</a>
      </div>
      <div class="footer-legal">
        <a href="/privacy">Privacy Policy</a>
        <a href="/terms">Terms of Service</a>
        <a href="/about">About</a>
      </div>
      <p>KiddosCompass &mdash; Plano &amp; Frisco, TX | Columbia &amp; Towson, MD</p>
    </div>
  </footer>

  <script src="/js/utils.js"></script>
  <script src="/js/app.js"></script>
</body>
</html>`;
}

function breadcrumbLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map(([name, path], i) => ({
      "@type": "ListItem", "position": i + 1, "name": name, "item": SITE_URL + path
    }))
  };
}

// --- CATEGORY PAGE ---
function renderCategoryPageHTML(businesses, citySlug, catSlug) {
  const cat = categoryFromSlug(catSlug);
  if (!cat) return null;
  const catName = cat.name;
  const isAllCities = citySlug === 'all';
  const city = isAllCities ? null : cityFromSlug(citySlug);
  const cityName = isAllCities ? 'All Cities' : (city ? city.name : citySlug);
  const breadcrumbCity = isAllCities ? 'All Cities' : cityName;
  const stateAbbr = city ? city.state : '';
  const loc = isAllCities ? 'Plano, Frisco & Baltimore' : `${cityName}${stateAbbr ? ', ' + stateAbbr : ''}`;

  // Filter and sort businesses
  let filtered = businesses.filter(b => b.category === catName);
  if (!isAllCities) {
    filtered = filtered.filter(b => b.city.toLowerCase() === citySlug || slugify(b.city) === citySlug);
  }
  filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.review_count || 0) - (a.review_count || 0));

  const seoTitle = getSeoTitle(catName, cityName, city);
  const title = `${seoTitle} | KiddosCompass`;
  const metaDesc = SEO_DESCRIPTIONS[catName] ? SEO_DESCRIPTIONS[catName](loc) : `Find the best ${catName.toLowerCase()} in ${loc} with ratings, reviews, and hours.`;
  const canonical = `${SITE_URL}/${citySlug}/${catSlug}`;
  const heroImg = CAT_HERO_IMGS[catName] || '';

  // JSON-LD: ItemList
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": seoTitle,
    "description": metaDesc,
    "url": canonical,
    "numberOfItems": filtered.length,
    "itemListElement": filtered.slice(0, 30).map((biz, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "name": biz.name,
      "url": SITE_URL + bizPath(biz)
    }))
  };

  // JSON-LD: FAQPage
  const faqs = faqsFor(catName, citySlug);
  const jsonLdScripts = [itemListJsonLd, breadcrumbLd([
    ['Home', '/'],
    ...(isAllCities ? [] : [[cityName, `/${citySlug}`]]),
    [catName, `/${citySlug}/${catSlug}`]
  ])];
  if (faqs && faqs.length) {
    jsonLdScripts.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map(f => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a }
      }))
    });
  }

  // Build listing cards HTML
  const cardsHtml = filtered.length
    ? filtered.map(renderBizCard).join('')
    : '<div class="empty-state"><h3>No listings found</h3><p>Try a different city or category.</p></div>';

  // FAQ section HTML
  const faqHtml = faqs && faqs.length ? `
    <div class="section" style="padding-top:0;">
      <h2 style="font-family:'Poppins',sans-serif;font-size:1.15rem;font-weight:600;margin-bottom:14px;padding-bottom:6px;border-bottom:1px solid #E4E4E7;">Frequently Asked Questions</h2>
      ${faqs.map(f => `
      <details style="margin-bottom:12px;padding:12px 16px;background:#fff;border:1px solid #E4E4E7;border-radius:8px;">
        <summary style="font-weight:500;font-size:0.9rem;cursor:pointer;color:#2E2E2E;">${escHtml(f.q)}</summary>
        <p style="margin-top:8px;font-size:0.85rem;color:#6A6A6A;line-height:1.7;">${escHtml(f.a)}</p>
      </details>`).join('')}
    </div>` : '';

  const introText = isAllCities
    ? SEO_PARAGRAPHS[catName]
    : INTROS[citySlug] && INTROS[citySlug][catSlug];
  const localIntro = introText ? introHtml(introText, filtered.length) : '';

  const guideCallout = GUIDES.filter(g => g.city === citySlug && g.category === catName).map(g => `
    <div class="section" style="padding-top:20px;padding-bottom:0;">
      <a href="${g.path}" style="display:block;max-width:760px;padding:14px 18px;background:#F0FDFA;border:1px solid #99F6E4;border-radius:10px;text-decoration:none;color:#0F766E;font-weight:600;font-size:0.95rem;">Read next: ${escHtml(g.title)} &rarr;</a>
    </div>`).join('');

  // Cross-links: same category in the other cities, other categories in this city.
  const linkStyle = 'style="display:inline-block;margin:0 14px 8px 0;color:#0F766E;font-size:0.88rem;"';
  const relatedLinks = `
    <div class="section" style="padding-top:0;">
      <h2 style="font-family:'Poppins',sans-serif;font-size:1.15rem;font-weight:600;margin-bottom:12px;">Keep browsing</h2>
      <p>${CITIES.filter(c => c.slug !== citySlug).map(c => `<a ${linkStyle} href="/${c.slug}/${catSlug}">${escHtml(catName)} in ${c.name}</a>`).join('')}${
        isAllCities ? '' : CATEGORIES.filter(c => c.slug !== catSlug).map(c => `<a ${linkStyle} href="/${citySlug}/${c.slug}">${escHtml(c.name)} in ${escHtml(cityName)}</a>`).join('')}</p>
    </div>`;

  const hoods = city && city.neighborhoods ? city.neighborhoods : null;
  const filtersHtml = `
      <div class="filters-bar" id="category-filters" data-city="${citySlug}" data-category="${escHtml(catName)}">
        ${hoods ? `<select class="filter-select" id="filter-hood" aria-label="Area"><option value="all">All Areas</option>${hoods.map(h => `<option value="${h}">${h}</option>`).join('')}</select>` : ''}
        <select class="filter-select" id="filter-sort" aria-label="Sort">
          <option value="rating">Highest Rated</option>
          <option value="reviews">Most Reviews</option>
          <option value="recommended">Most Recommended</option>
          <option value="name">Name A-Z</option>
        </select>
      </div>`;

  const bodyContent = `
    ${heroImg ? `
    <div class="cat-hero">
      <div class="cat-hero-bg" style="background-image:url('${heroImg}')"></div>
      <div class="cat-hero-content">
        <div class="breadcrumb breadcrumb--light"><a href="/">Home</a><span>/</span>${isAllCities ? breadcrumbCity : `<a href="/${citySlug}">${breadcrumbCity}</a>`}<span>/</span>${escHtml(catName)}</div>
        <h1>${escHtml(seoTitle)}</h1>
        <p id="results-count">${filtered.length} listings in ${escHtml(isAllCities ? loc : cityName)}</p>
      </div>
    </div>` : `
    <div class="page-header">
      <div class="page-header-inner">
        <div class="breadcrumb"><a href="/">Home</a> / ${isAllCities ? breadcrumbCity : `<a href="/${citySlug}">${breadcrumbCity}</a>`} / ${escHtml(catName)}</div>
        <h1>${escHtml(seoTitle)}</h1>
        <p id="results-count">${filtered.length} listings in ${escHtml(isAllCities ? loc : cityName)}</p>
      </div>
    </div>`}
    ${localIntro}
    ${guideCallout}
    <div class="section">
      ${filtersHtml}
      <div class="biz-grid" id="results-grid">
        ${cardsHtml}
      </div>
    </div>
    ${faqHtml}
    ${relatedLinks}`;

  return htmlShell({ title, metaDesc, canonical, ogImage: heroImg, bodyContent, jsonLdScripts });
}

// --- CITY LANDING PAGE ---
function renderCityPageHTML(businesses, citySlug) {
  const city = cityFromSlug(citySlug);
  if (!city) return null;
  const cityName = city.name;
  const stateAbbr = city.state;
  const neighborhoods = city.neighborhoods || null;

  const cityBiz = businesses.filter(b =>
    b.city.toLowerCase() === citySlug || slugify(b.city) === citySlug
  );

  const title = `Best Kids Services in ${cityName}, ${stateAbbr} — Tutoring, Activities, Camps & More | KiddosCompass`;
  const metaDesc = `Find the best kids services in ${cityName}, ${stateAbbr}. Browse ${cityBiz.length}+ listings for tutoring, activities, birthday parties, summer camps, daycares, dentists, restaurants, and more — trusted by local parents.`;
  const canonical = `${SITE_URL}/${citySlug}`;

  // JSON-LD
  const jsonLdScripts = [{
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": `Kids Services in ${cityName}, ${stateAbbr}`,
    "description": metaDesc,
    "url": canonical,
    "about": {
      "@type": "City",
      "name": cityName,
      "containedInPlace": { "@type": "State", "name": stateAbbr }
    }
  }, breadcrumbLd([['Home', '/'], [cityName, `/${citySlug}`]])];
  const cityIntro = introHtml(INTROS[citySlug]._city, cityBiz.length);
  const cityGuides = GUIDES.filter(g => g.city === citySlug).map(g => `
      <div class="section" style="padding-top:0;">
        <h2 style="font-family:'Poppins',sans-serif;font-size:1.15rem;font-weight:600;margin-bottom:10px;">Guides</h2>
        <p><a href="${g.path}" style="color:#0F766E;font-weight:600;">${escHtml(g.title)}</a></p>
      </div>`).join('');

  let sectionsHtml;
  if (neighborhoods) {
    const areaCount = neighborhoods.filter(n => cityBiz.some(b => b.neighborhood === n)).length || neighborhoods.length;
    sectionsHtml = `
      <div class="page-header">
        <div class="page-header-inner">
          <div class="breadcrumb"><a href="/">Home</a> / ${escHtml(cityName)}</div>
          <h1>Kids Services in ${escHtml(cityName)}, ${stateAbbr}</h1>
          <p>${cityBiz.length} listings across ${areaCount} areas</p>
        </div>
      </div>
      ${cityIntro}
      ${neighborhoods.map(hood => {
        const hoodBiz = cityBiz.filter(b => b.neighborhood === hood);
        return `
      <div class="section">
        <div class="section-header">
          <h2>${escHtml(hood)}</h2>
          <span class="section-count">${hoodBiz.length} listings</span>
        </div>
        <div class="cat-grid">
          ${CATEGORIES.map((c, i) => {
            const count = hoodBiz.filter(b => b.category === c.name).length;
            const color = CAT_COLORS[i % CAT_COLORS.length];
            const icon = CAT_SVGS[c.name] || '';
            return `
          <a href="/${citySlug}/${c.slug}" class="cat-card" data-color="${color}">
            <div class="cat-card-icon">${icon}</div>
            <div class="cat-card-text">
              <h3>${escHtml(c.name)}</h3>
              <p>${count} listings</p>
            </div>
          </a>`;
          }).join('')}
        </div>
      </div>`;
      }).join('')}`;
  } else {
    sectionsHtml = `
      <div class="page-header">
        <div class="page-header-inner">
          <div class="breadcrumb"><a href="/">Home</a> / ${escHtml(cityName)}</div>
          <h1>Kids Services in ${escHtml(cityName)}, ${stateAbbr}</h1>
          <p>${cityBiz.length} listings across all categories</p>
        </div>
      </div>
      ${cityIntro}
      <div class="section">
        <div class="cat-grid">
          ${CATEGORIES.map((c, i) => {
            const count = cityBiz.filter(b => b.category === c.name).length;
            const color = CAT_COLORS[i % CAT_COLORS.length];
            const icon = CAT_SVGS[c.name] || '';
            return `
          <a href="/${citySlug}/${c.slug}" class="cat-card" data-color="${color}">
            <div class="cat-card-icon">${icon}</div>
            <div class="cat-card-text">
              <h3>${escHtml(c.name)}</h3>
              <p>${count} listings</p>
            </div>
          </a>`;
          }).join('')}
        </div>
      </div>`;
  }

  return htmlShell({ title, metaDesc, canonical, bodyContent: sectionsHtml + cityGuides, jsonLdScripts });
}

// --- GUIDE PAGES ---
// Evergreen, link-worthy long-form guides. Freshness is signalled with an
// "Updated" stamp in the body (bump GUIDE_UPDATED when content changes) and
// the sitemap lastmod — NOT a year in the title, so it never reads as stale.
const GUIDE_UPDATED = 'December 2026';
const GUIDE_UPDATED_ISO = '2026-12-19';
const GUIDE_PUBLISHED_ISO = '2026-06-22';

function guideSection(heading, inner) {
  return `
    <div class="section" style="padding-top:32px;padding-bottom:0;max-width:760px;">
      <h2 style="font-family:'Poppins',sans-serif;font-size:1.3rem;font-weight:600;margin-bottom:12px;">${heading}</h2>
      ${inner}
    </div>`;
}

function renderFriscoTutoringGuide(businesses) {
  const title = "Reading & Math Tutoring in Frisco, TX — A Parent's Guide | KiddosCompass";
  const metaDesc = "How to choose reading, math or STAAR tutoring in Frisco, TX: spring 2027 test dates, what changes in 2027–28, questions to ask, and local centers compared.";
  const canonical = `${SITE_URL}/guides/frisco-tutoring`;

  // Tutoring centers only: this category also holds full-day early learning schools.
  const topList = businesses
    .filter(b => b.category === 'Tutoring & Learning Centers' && slugify(b.city) === 'frisco')
    .filter(b => /kumon|best brains|reading ranch|mathnasium|tutor|eye level/i.test(b.name))
    .sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.review_count || 0) - (a.review_count || 0))
    .slice(0, 9);

  const pStyle = `style="font-size:0.95rem;color:#3A3A3A;line-height:1.8;margin-bottom:14px;"`;
  const liStyle = `style="font-size:0.95rem;color:#3A3A3A;line-height:1.8;margin-bottom:8px;"`;
  const aStyle = `style="color:#0F766E;font-weight:600;"`;
  const link = (href, text) => `<a href="${href}" ${aStyle}${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
  const TEA_2027 = 'https://tea.texas.gov/taa-letters/school-year-2027-28-student-assessment-testing-calendar';
  const TEA_HB8 = 'https://tea.texas.gov/taa-letters/overview-house-bill-8';
  const TEA_DATES = 'https://tea.texas.gov/texas-schools/accountability/academic-accountability/performance-reporting/chapter-13-2027-accountability-calendar.pdf';

  const faqs = [
    { q: 'When is STAAR in spring 2027 for grades 3 to 8?', a: 'The Texas Education Agency lists these windows: reading language arts April 5–16, science and social studies April 12–23, and mathematics April 19–30, 2027. Your school chooses its own dates inside each window, so confirm them with the campus.' },
    { q: 'Is STAAR going away?', a: 'Yes. House Bill 8 replaces STAAR with a new program, called the Student Success Tool in the law, from the 2027–28 school year. Spring 2027 is the last STAAR for grades 3 to 8.' },
    { q: 'Should I choose a reading center, a math center or general tutoring?', a: 'If one subject is the problem, start with a program built around that subject. If your child is behind in several classes or mainly needs homework help, a general tutor is more flexible. Ask the classroom teacher first, because they can usually name the specific skill that is missing.' },
    { q: 'Is in-person or online tutoring better?', a: 'Younger children and those who are easily distracted often do better face to face. Online sessions can suit older students who can work independently, and they remove the drive. Ask for a trial of the format you are considering before committing.' },
    { q: 'Does Frisco ISD offer free help?', a: 'Ask your child\'s teacher or counselor before paying for outside tutoring. What is available changes by school and by year, so the campus is the best source for current options.' }
  ];

  const bodyContent = `
    <div class="page-header">
      <div class="page-header-inner">
        <div class="breadcrumb"><a href="/">Home</a> / <a href="/frisco">Frisco</a> / Tutoring Guide</div>
        <h1>Reading &amp; Math Tutoring in Frisco, TX: A Parent's Guide</h1>
        <p>Last updated: ${GUIDE_UPDATED}</p>
      </div>
    </div>

    ${guideSection('The short version', `
      <p ${pStyle}>Work out which skill your child is missing before you compare centers. Ask the teacher, ask for free help at school, and only then pay for tutoring. If the goal is this spring's STAAR, the first testing window opens on April 5, 2027, so January is a sensible time to begin. If the goal is a long-term habit in reading or math, the test date matters less than finding a program your child will keep attending.</p>`)}

    ${guideSection('What is changing with Texas testing', `
      <p ${pStyle}>This is an unusual year to buy test preparation in Texas. Under House Bill 8, ${link(TEA_HB8, 'STAAR is repealed and replaced from the 2027–28 school year')}. The state confirms that ${link(TEA_2027, 'spring 2027 is the last STAAR administration for grades 3–8')}. The new program tests students in grades 3 to 8 at the beginning, middle and end of the year.</p>
      <p ${pStyle}>The ${link(TEA_DATES, 'spring 2027 windows published by the Texas Education Agency')} are:</p>
      <ul>
        <li ${liStyle}><strong>Reading language arts:</strong> April 5–16, 2027</li>
        <li ${liStyle}><strong>Science and social studies:</strong> April 12–23, 2027</li>
        <li ${liStyle}><strong>Mathematics:</strong> April 19–30, 2027</li>
      </ul>
      <p ${pStyle}>Schools pick their own days within each window. For parents, the practical point is to be careful with long contracts for STAAR-branded programs. Practice tied closely to the old test format will lose value after this spring, while reading comprehension, number sense and problem solving will still count under the new one. Ask any center what its program will look like from August 2027.</p>`)}

    ${guideSection('Which kind of tutoring fits your child', `
      <ul>
        <li ${liStyle}><strong>Daily-practice programs.</strong> Kumon and similar centers use short worksheets and steady repetition, with work to do at home. They suit children who need fluency and can work alone for a while. They are a poor match if homework already ends in tears, or if you need help with this week's assignment.</li>
        <li ${liStyle}><strong>Reading specialists.</strong> Reading Ranch Frisco focuses on reading. A specialist is the better choice for a child who guesses at words, avoids books or reads well aloud but cannot explain the story. If you suspect dyslexia, ask the school in writing for an evaluation as well. Tutoring does not replace one.</li>
        <li ${liStyle}><strong>Multi-subject enrichment.</strong> Best Brains and A Grade Ahead cover more than one subject and can work well for children who are on track and want more challenge. They are less suited to closing one specific gap.</li>
        <li ${liStyle}><strong>One-to-one tutors.</strong> A private tutor can follow the school curriculum and change direction each week. This is usually the most flexible option for high school courses, where the tutor's knowledge of the subject matters most.</li>
      </ul>`)}

    ${guideSection('What to look for by grade', `
      <p ${pStyle}><strong>Kindergarten to grade 2:</strong> Look for patient teaching, short sessions and phonics. Children this age rarely need test preparation. If a center places them in a room with much older students, ask how the time is divided.</p>
      <p ${pStyle}><strong>Grades 3 to 5:</strong> This is when state testing begins and when children move from learning to read to reading to learn. Fractions and multi-step word problems are common sticking points in math. Ask for an assessment that names the exact skill your child is missing, not just a grade level.</p>
      <p ${pStyle}><strong>Grades 6 to 8:</strong> Math gaps grow quickly here because each topic depends on the last. If your child is on an accelerated track, find out whether the tutor has taught pre-algebra and Algebra I. Missed assignments can look like a math problem, so check the grade portal before signing up.</p>
      <p ${pStyle}><strong>High school:</strong> Choose by subject knowledge. For Algebra I, English or Biology, ask about experience with Texas end-of-course exams. For the SAT or ACT, ask how many full-length practice tests are included and who reviews the mistakes with the student.</p>`)}

    ${guideSection('Questions to ask before you enroll', `
      <ul>
        <li ${liStyle}>Is there a placement test, what does it cost, and can I keep the results?</li>
        <li ${liStyle}>Will my child work with the same person every time?</li>
        <li ${liStyle}>How many students share one instructor at the hour we would attend?</li>
        <li ${liStyle}>How much homework should we expect, and what happens if it is not done?</li>
        <li ${liStyle}>What is the full monthly cost, including registration and materials?</li>
        <li ${liStyle}>Can we pause in summer or cancel with a month's notice?</li>
        <li ${liStyle}>How and when will you tell me whether it is working?</li>
      </ul>
      <p ${pStyle}>Prices differ a lot by format, so ask for the full cost in writing from at least two places. Compare the cost per hour of teaching, not the monthly fee: a program with two half-hour visits a week gives you about four hours a month.</p>`)}

    ${guideSection('How to tell if it is working', `
      <p ${pStyle}>Agree on one clear target at the start, such as reading a grade-level page without stopping or reaching a certain mark on the next unit test. Check it after six to eight weeks. Useful signs are fewer arguments over homework, a child who can explain how they got an answer, and a teacher who has noticed a change without being prompted. If none of that has happened, ask the center what it will do differently. If the answer is simply more of the same, try another format.</p>`)}

    ${topList.length ? guideSection('Tutoring centers in and around Frisco', `
      <p ${pStyle}>These are the dedicated tutoring centers in our Frisco directory, ordered by Google rating and then by number of reviews. We have not visited them, and full-day early learning schools are left out.</p>
      <div class="biz-grid">${topList.map(renderBizCard).join('')}</div>
      <p ${pStyle.replace('style="', 'style="margin-top:16px;')}>${link('/frisco/tutoring-learning-centers', 'See every Frisco tutoring and learning center')}, or compare ${link('/plano/tutoring-learning-centers', 'tutoring centers in Plano')}, which has more choice for SAT and ACT preparation. Families planning ahead can also look at ${link('/frisco/summer-camps-after-school', 'Frisco camps and after-school programs')}.</p>`) : ''}

    ${guideSection('Frequently asked questions', faqs.map(f => `
      <details style="margin-bottom:12px;padding:12px 16px;background:#fff;border:1px solid #E4E4E7;border-radius:8px;">
        <summary style="font-weight:500;font-size:0.95rem;cursor:pointer;color:#2E2E2E;">${escHtml(f.q)}</summary>
        <p style="margin-top:8px;font-size:0.9rem;color:#5A5A5A;line-height:1.75;">${escHtml(f.a)}</p>
      </details>`).join(''))}`;

  const jsonLdScripts = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": "Reading & Math Tutoring in Frisco, TX: A Parent's Guide",
      "description": metaDesc,
      "datePublished": GUIDE_PUBLISHED_ISO,
      "dateModified": GUIDE_UPDATED_ISO,
      "author": { "@type": "Organization", "name": "KiddosCompass" },
      "publisher": { "@type": "Organization", "name": "KiddosCompass" },
      "mainEntityOfPage": canonical
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map(f => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a }
      }))
    },
    breadcrumbLd([['Home', '/'], ['Frisco', '/frisco'], ['Tutoring Guide', '/guides/frisco-tutoring']])
  ];

  return htmlShell({ title, metaDesc, canonical, bodyContent, jsonLdScripts });
}

// --- HANDLER ---
exports.handler = async (event) => {
  const path = event.path.replace(/\/$/, '') || '/';

  // Guide pages (evergreen long-form content)
  if (path === '/guides/frisco-tutoring') {
    try {
      const businesses = await loadBusinesses();
      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=3600, s-maxage=86400'
        },
        body: renderFriscoTutoringGuide(businesses)
      };
    } catch (err) {
      console.error('pages.js guide error:', err);
      return { statusCode: 500, body: 'Internal server error' };
    }
  }

  // Match /:city or /:city/:category
  const validCities = CITIES.map(c => c.slug).join('|');
  const match = path.match(new RegExp(`^\\/(${validCities}|all)(?:\\/([a-z0-9-]+))?$`));

  if (!match) {
    return notFound();
  }

  const citySlug = match[1];
  const catSlug = match[2];

  try {
    const businesses = await loadBusinesses();

    let html;
    if (catSlug) {
      html = renderCategoryPageHTML(businesses, citySlug, catSlug);
    } else {
      if (citySlug === 'all') {
        return redirect('/');
      }
      html = renderCityPageHTML(businesses, citySlug);
    }

    if (!html) {
      return notFound();
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400'
      },
      body: html
    };
  } catch (err) {
    console.error('pages.js error:', err);
    return { statusCode: 500, body: 'Internal server error' };
  }
};

// Used by scripts/build-pages.js
Object.assign(exports, { htmlShell, escHtml, CATEGORIES, CITIES, CAT_COLORS, CAT_SVGS, GUIDES, SITE_URL });
