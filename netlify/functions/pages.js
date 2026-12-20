const fetch = require('node-fetch');
const { cleanBusiness } = require('../../lib/shared');
const { renderCampGuide } = require('../../lib/camps');
const { renderDaycareGuide } = require('../../lib/daycare');
const { renderPartyGuide } = require('../../lib/party');
const { renderKumonGuide } = require('../../lib/kumon');

// Categories whose city pages carry extra researched content around the listings.
const CATEGORY_GUIDES = { 'summer-camps-after-school': renderCampGuide, 'daycares-preschools': renderDaycareGuide, 'birthday-party-venues': renderPartyGuide };
const { bizPath, renderBizCard, catIcon, CATS } = require('../../public/js/card');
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

// Only used as the social share image.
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
  { path: '/guides/frisco-tutoring', title: "Reading & Math Tutoring in Frisco: A Parent's Guide", cities: ['frisco'], category: 'Tutoring & Learning Centers' },
  { path: '/guides/kumon-cost', title: 'How Much Does Kumon Cost? Fees by Center', cities: ['plano', 'frisco', 'baltimore'], category: 'Tutoring & Learning Centers' }
];

// Category tiles used on the homepage and city pages.
function renderCatCard(cat, href, label) {
  return `
        <a href="${href}" class="cat-card tint-${CATS[cat.name].tint}">
          <img src="${catIcon(cat.slug)}" alt="" loading="lazy">
          <h3>${escHtml(cat.name)}</h3>
          <p>${escHtml(label)}</p>
        </a>`;
}

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function categoryFromSlug(slug) {
  return CATEGORIES.find(c => c.slug === slug);
}

function cityFromSlug(slug) {
  return CITIES.find(c => c.slug === slug);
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

// --- Shared HTML shell ---
function htmlShell({ title, metaDesc, canonical, ogImage, bodyContent, jsonLdScripts, noindex }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-PNP99V5QVF"></script>
  <script>
    // Open any page with ?notrack=1 once per device to keep your own visits out of Analytics (?notrack=0 undoes it).
    try {
      var nt = /[?&]notrack=([01])/.exec(location.search);
      if (nt) localStorage.setItem('kc_notrack', nt[1]);
      if (localStorage.getItem('kc_notrack') === '1') window['ga-disable-G-PNP99V5QVF'] = true;
    } catch (e) {}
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
  <link rel="icon" href="/images/ui/logo.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/styles.css">
  ${(jsonLdScripts || []).map(s => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`).join('\n  ')}
</head>
<body>
  <nav class="nav">
    <div class="nav-inner">
      <a href="/" class="logo">
        <img src="/images/ui/logo.svg" alt="" width="42" height="42">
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
        <a href="/saved">Saved</a>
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
        <a href="/guides/kumon-cost">Kumon Cost Guide</a>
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

  <script src="/js/card.js"></script>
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

  const guide = CATEGORY_GUIDES[catSlug] ? CATEGORY_GUIDES[catSlug](citySlug, businesses, bizPath) : null;
  const seoTitle = guide ? guide.h1 : getSeoTitle(catName, cityName, city);
  const title = guide ? guide.title : `${seoTitle} | KiddosCompass`;
  const metaDesc = guide ? guide.metaDesc : SEO_DESCRIPTIONS[catName] ? SEO_DESCRIPTIONS[catName](loc) : `Find the best ${catName.toLowerCase()} in ${loc} with ratings, reviews, and hours.`;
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
  const faqs = guide ? guide.faqs : faqsFor(catName, citySlug);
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
      <h2 style="font-size:1.15rem;font-weight:600;margin-bottom:14px;padding-bottom:6px;border-bottom:1px solid #E4E4E7;">Frequently Asked Questions</h2>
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

  const guideCallout = GUIDES.filter(g => g.cities.includes(citySlug) && g.category === catName).map(g => `
    <div class="section" style="padding-top:20px;padding-bottom:0;">
      <a href="${g.path}" style="display:block;max-width:760px;padding:14px 18px;background:#F0FDFA;border:1px solid #99F6E4;border-radius:10px;text-decoration:none;color:#0F766E;font-weight:600;font-size:0.95rem;">Read next: ${escHtml(g.title)} &rarr;</a>
    </div>`).join('');

  // Cross-links: same category in the other cities, other categories in this city.
  const linkStyle = 'style="display:inline-block;margin:0 14px 8px 0;color:#0F766E;font-size:0.88rem;"';
  const relatedLinks = `
    <div class="section" style="padding-top:0;">
      <h2 style="font-size:1.15rem;font-weight:600;margin-bottom:12px;">Keep browsing</h2>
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
    <div class="page-header">
      <div class="page-header-inner with-icon">
        <div>
          <div class="breadcrumb"><a href="/">Home</a><span>/</span>${isAllCities ? breadcrumbCity : `<a href="/${citySlug}">${breadcrumbCity}</a>`}<span>/</span>${escHtml(catName)}</div>
          <h1>${escHtml(seoTitle)}</h1>
          <p id="results-count">${filtered.length} listings in ${escHtml(isAllCities ? loc : cityName)}</p>
        </div>
        <img src="${catIcon(catSlug)}" alt="">
      </div>
    </div>
    ${localIntro}
    ${guideCallout}
    ${guide ? guide.above : ''}
    <div class="section" id="listings">
      ${guide ? `<h2 style="margin-bottom:18px;">${guide.listHeading} near ${escHtml(cityName)}</h2>` : ''}
      ${filtersHtml}
      <div class="biz-grid" id="results-grid">
        ${cardsHtml}
      </div>
    </div>
    ${guide ? guide.below : ''}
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
  const cityGuides = GUIDES.filter(g => g.cities.includes(citySlug)).map(g => `
      <div class="section" style="padding-top:0;">
        <h2 style="font-size:1.15rem;font-weight:600;margin-bottom:10px;">Guides</h2>
        <p><a href="${g.path}" style="color:#0F766E;font-weight:600;">${escHtml(g.title)}</a></p>
      </div>`).join('');

  const areas = (city.neighborhoods || [])
    .map(n => [n, cityBiz.filter(b => b.neighborhood === n).length]).filter(([, n]) => n);
  const sectionsHtml = `
      <div class="page-header">
        <div class="page-header-inner">
          <div class="breadcrumb"><a href="/">Home</a><span>/</span>${escHtml(cityName)}</div>
          <h1>Kids Services in ${escHtml(cityName)}, ${stateAbbr}</h1>
          <p>${cityBiz.length} listings${areas.length ? `: ${areas.map(([n, count]) => `${n} ${count}`).join(', ')}` : ''}</p>
        </div>
      </div>
      ${cityIntro}
      <div class="section">
        <div class="cat-grid">${CATEGORIES.map(c => renderCatCard(c, `/${citySlug}/${c.slug}`, `${cityBiz.filter(b => b.category === c.name).length} listings`)).join('')}
        </div>
      </div>`;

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
      <h2 style="font-size:1.3rem;font-weight:600;margin-bottom:12px;">${heading}</h2>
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
        <div class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/frisco">Frisco</a><span>/</span>Tutoring Guide</div>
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

function renderKumonGuidePage(businesses) {
  const g = renderKumonGuide(businesses, bizPath, GUIDE_UPDATED);
  const path = '/guides/kumon-cost';
  return htmlShell({
    title: g.title, metaDesc: g.metaDesc, canonical: SITE_URL + path, bodyContent: g.bodyContent,
    jsonLdScripts: [
      {
        "@context": "https://schema.org", "@type": "Article", "headline": g.h1, "description": g.metaDesc,
        "datePublished": '2026-12-20', "dateModified": '2026-12-20',
        "author": { "@type": "Organization", "name": "KiddosCompass" },
        "publisher": { "@type": "Organization", "name": "KiddosCompass" },
        "mainEntityOfPage": SITE_URL + path
      },
      {
        "@context": "https://schema.org", "@type": "FAQPage",
        "mainEntity": g.faqs.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } }))
      },
      breadcrumbLd([['Home', '/'], ['Kumon Cost', path]])
    ]
  });
}

const GUIDE_PAGES = { '/guides/frisco-tutoring': renderFriscoTutoringGuide, '/guides/kumon-cost': renderKumonGuidePage };

// --- HANDLER ---
exports.handler = async (event) => {
  const path = event.path.replace(/\/$/, '') || '/';

  // Guide pages (evergreen long-form content)
  if (GUIDE_PAGES[path]) {
    try {
      const businesses = await loadBusinesses();
      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=3600, s-maxage=86400'
        },
        body: GUIDE_PAGES[path](businesses)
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

// Used by go.js and scripts/build-pages.js
Object.assign(exports, { htmlShell, breadcrumbLd, renderCatCard, escHtml, CATEGORIES, CITIES, GUIDES, SITE_URL });
