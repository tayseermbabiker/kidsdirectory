// Generates the static pages (homepage, FAQ, legal, saved, 404) as complete HTML,
// so search engines get real content without running JavaScript.
// Runs on every Netlify build. Edit this file, not the generated .html files.
const fs = require('fs');
const path = require('path');
const { htmlShell, renderCatCard, escHtml, CATEGORIES, CITIES, GUIDES, SITE_URL } = require('../netlify/functions/pages');
const { slugify, renderBizCard } = require('../public/js/card');
const FAQ_DATA = require('../lib/faq');
const LEGAL = require('../lib/legal');

const PUBLIC = path.join(__dirname, '..', 'public');
const { businesses } = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'businesses.json'), 'utf8'));
const write = (file, html) => fs.writeFileSync(path.join(PUBLIC, file), html);

const LINK = 'style="color:#0F766E;font-weight:600;"';

function pageHeader(title, sub = '') {
  return `
    <div class="page-header">
      <div class="page-header-inner">
        <div class="breadcrumb"><a href="/">Home</a><span>/</span>${escHtml(title)}</div>
        <h1>${escHtml(title)}</h1>
        ${sub ? `<p>${escHtml(sub)}</p>` : ''}
      </div>
    </div>`;
}

// --- Homepage ---
const inCity = city => businesses.filter(b => slugify(b.city) === city.slug);

const cityPanel = city => `
        <div class="panel">
          <h3><a href="/${city.slug}">${city.name}, ${city.state}</a></h3>
          <p>${inCity(city).length} listings</p>
          <ul>${CATEGORIES.map(c => `
            <li><a href="/${city.slug}/${c.slug}">${escHtml(c.name)} <span>${inCity(city).filter(b => b.category === c.name).length}</span></a></li>`).join('')}
          </ul>
        </div>`;

// One well-rated place with a photo per category, rotating through the cities.
// Chosen by Google rating and review count only, never paid.
// Photos that downloaded become local files; leftover Google links have usually expired.
const hasPhoto = b => (b.image_url || '').startsWith('/images/listings/');
const highlights = CATEGORIES.map((c, i) => {
  const order = [0, 1, 2].map(n => CITIES[(i + n) % CITIES.length]);
  for (const city of order) {
    const pick = inCity(city)
      .filter(b => b.category === c.name && hasPhoto(b) && b.rating >= 4.6)
      .sort((x, y) => (y.review_count || 0) - (x.review_count || 0) || y.rating - x.rating)[0];
    if (pick) return pick;
  }
}).filter(Boolean);

// Scalloped edge for the listing-count seal
const sealPath = Array.from({ length: 144 }, (_, i) => {
  const t = (i / 144) * 2 * Math.PI;
  const r = 47 + 2.6 * Math.cos(16 * t);
  return `${i ? 'L' : 'M'}${(50 + r * Math.cos(t)).toFixed(1)} ${(50 + r * Math.sin(t)).toFixed(1)}`;
}).join('') + 'Z';
const roundedCount = Math.floor(businesses.length / 50) * 50;

const homeDesc = 'Compare daycares, tutoring, summer camps, birthday venues, swim lessons and pediatric dentists in Plano TX, Frisco TX and the Baltimore MD suburbs.';
write('index.html', htmlShell({
  title: 'KiddosCompass — Kids Activities, Camps & Daycares in Plano, Frisco & Baltimore',
  metaDesc: homeDesc,
  canonical: `${SITE_URL}/`,
  ogImage: `${SITE_URL}/images/ui/hero-families.jpg`,
  jsonLdScripts: [{
    '@context': 'https://schema.org', '@type': 'WebSite', name: 'KiddosCompass', url: `${SITE_URL}/`, description: homeDesc
  }],
  bodyContent: `
    <div class="hero">
      <div class="hero-inner">
        <div>
          <h1>Discover the Best for Your Kids <span>in Plano, Frisco &amp; Baltimore</span></h1>
          <p class="hero-sub">Daycares, camps, classes, parties and more, in one place.</p>
          <form class="home-search" id="home-search" role="search">
            <input type="search" id="search-input" placeholder="Try swim, Montessori or a ZIP code" aria-label="What are you looking for?" autocomplete="off">
            <select id="search-city" aria-label="City"><option value="all">All Cities</option>${CITIES.map(c => `<option value="${c.slug}">${c.name}</option>`).join('')}</select>
            <button type="submit" class="btn btn-primary" aria-label="Search"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg></button>
          </form>
        </div>
        <div class="hero-photo">
          <img src="/images/ui/hero-families.webp" alt="Two families walking together in a park" width="906" height="614" fetchpriority="high">
          <div class="seal"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${sealPath}" fill="#16204A" stroke="#FDF6EB" stroke-width="1.5"/></svg><div>Over <strong>${roundedCount}</strong> local listings</div></div>
        </div>
      </div>
    </div>
    <div id="home-search-results"></div>

    <div class="section">
      <div class="section-header"><h2>Browse by Category</h2></div>
      <div class="cat-grid">${CATEGORIES.map(c => renderCatCard(c, `/all/${c.slug}`, `${businesses.filter(b => b.category === c.name).length} listings`)).join('')}
      </div>
    </div>

    <div class="section">
      <div class="section-header">
        <h2>Highly Rated Places</h2>
        <div class="scroll-btns">
          <button type="button" data-scroll="-1" data-target="highlights" aria-label="Previous places">&larr;</button>
          <button type="button" data-scroll="1" data-target="highlights" aria-label="More places">&rarr;</button>
        </div>
      </div>
      <p class="section-sub">One from each category, chosen by Google rating and reviews. No paid placements.</p>
      <div class="scroller" id="highlights">${highlights.map(renderBizCard).join('')}</div>
    </div>

    <div class="section">
      <div class="section-header"><h2>Find Your City</h2></div>
      <p class="home-intro" style="margin:-12px 0 24px;">KiddosCompass is a free local directory for parents. Pick your area, choose what you need, and compare ratings, opening hours, addresses and phone numbers. We cover Plano and Frisco in Texas, and the Baltimore suburbs in Maryland, including Columbia, Ellicott City, Towson, Annapolis and Bel Air.</p>
      <div class="city-grid">${CITIES.map(cityPanel).join('')}
      </div>
    </div>

    <div class="section">
      <div class="section-header"><h2>Parent Guides</h2></div>
      ${CITIES.map(c => `<p><a href="/${c.slug}/summer-camps-after-school" ${LINK}>Summer camps 2027 in ${c.name}: dates and prices</a></p>`).join('')}
      ${CITIES.filter(c => c.state === 'TX').map(c => `<p><a href="/${c.slug}/birthday-party-venues" ${LINK}>Birthday party places in ${c.name}: compare by age and food rules</a></p>`).join('')}
      ${CITIES.map(c => `<p><a href="/${c.slug}/daycares-preschools" ${LINK}>What daycare costs in ${c.name}</a></p>`).join('')}
      ${GUIDES.map(g => `<p><a href="${g.path}" ${LINK}>${escHtml(g.title)}</a></p>`).join('')}
    </div>
    <div id="home-news"></div>

    <div class="section" id="subscribe">
      <div class="section-header"><h2>Weekly Scoop</h2></div>
      <div class="panel scoop">
        <img src="/images/ui/newsletter-families.webp" alt="" loading="lazy" width="560" height="460">
        <div>
          <h3>Get the Weekly Scoop for Local Parents</h3>
          <p>School updates, new openings and weekend events. Unsubscribe any time.</p>
          <form class="subscribe-form" id="subscribe-form">
            <input type="text" name="first_name" placeholder="First name (optional)" aria-label="First name (optional)" autocomplete="given-name">
            <input type="email" name="email" placeholder="Email address" aria-label="Email address" autocomplete="email" required>
            <input type="text" name="website" style="position:absolute;left:-9999px;opacity:0;height:0;" tabindex="-1" autocomplete="off" aria-hidden="true">
            <fieldset class="subscribe-cities">
              <legend>Choose your cities</legend>
              ${CITIES.map(c => `<label class="city-check"><input type="checkbox" name="city" value="${c.name}" checked> ${c.name}</label>`).join('\n              ')}
            </fieldset>
            <button type="submit" class="btn btn-primary">Count Me In</button>
          </form>
          <p id="subscribe-msg" role="status" style="margin-top:12px;display:none;"></p>
        </div>
      </div>
    </div>`
}));

// --- FAQ ---
write('faq.html', htmlShell({
  title: 'FAQ — Common Questions About Kids Services | KiddosCompass',
  metaDesc: 'Answers to common parent questions about tutoring, swim lessons, birthday venues, camps, dentists and daycares in Plano, Frisco and Baltimore.',
  canonical: `${SITE_URL}/faq`,
  bodyContent: `${pageHeader('Frequently Asked Questions', 'Answers to common questions parents ask about kids services in Plano, Frisco, and Baltimore.')}
    <div class="section faq-section">
      ${Object.entries(FAQ_DATA).map(([category, faqs]) => `
      <div class="faq-category">
        <h2>${escHtml(category)}</h2>
        ${faqs.map(f => `
        <details class="faq-item">
          <summary class="faq-question">${escHtml(f.q)}</summary>
          <div class="faq-answer"><p>${escHtml(f.a)}</p></div>
        </details>`).join('')}
      </div>`).join('')}
    </div>`
}));
write('faq.json', JSON.stringify(FAQ_DATA)); // read by the site search

// --- Legal pages ---
for (const [slug, page] of Object.entries(LEGAL)) {
  write(`${slug}.html`, htmlShell({
    title: slug === 'about' ? page.title : `${page.title} | KiddosCompass`,
    metaDesc: slug === 'about'
      ? 'KiddosCompass is a free directory helping parents compare kids services in Plano TX, Frisco TX and the Baltimore MD suburbs.'
      : `${page.title} for kiddoscompass.com.`,
    canonical: `${SITE_URL}/${slug}`,
    bodyContent: `${pageHeader(page.title)}
    <div class="section" style="max-width:760px;margin:0 auto;padding:32px 24px;"><div class="legal-content">${page.html}</div></div>`
  }));
}

// --- Saved places (personal, so never indexed) ---
write('saved.html', htmlShell({
  title: 'Your Saved Places | KiddosCompass',
  metaDesc: 'Places you saved on KiddosCompass.',
  canonical: `${SITE_URL}/saved`,
  noindex: true,
  bodyContent: `${pageHeader('Your Saved Places')}
    <div class="section"><div class="biz-grid" id="saved-grid">
      <div class="empty-state"><h3>No saved places yet</h3><p>Tap the heart on any listing to keep it here.</p></div>
    </div></div>`
}));

// --- 404 ---
write('404.html', htmlShell({
  title: 'Page not found | KiddosCompass',
  metaDesc: 'This page does not exist.',
  noindex: true,
  bodyContent: `${pageHeader('Page not found', 'This page does not exist or the listing was removed.')}
    <div class="section"><p>Try one of these instead: ${CITIES.map(c => `<a href="/${c.slug}" ${LINK}>${c.name}</a>`).join(' · ')} · <a href="/" ${LINK}>Homepage</a></p></div>`
}));

console.log('Built index, faq, legal, saved and 404 pages');
