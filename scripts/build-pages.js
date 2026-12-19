// Generates the static pages (homepage, FAQ, legal, saved, 404) as complete HTML,
// so search engines get real content without running JavaScript.
// Runs on every Netlify build. Edit this file, not the generated .html files.
const fs = require('fs');
const path = require('path');
const { htmlShell, escHtml, CATEGORIES, CITIES, CAT_COLORS, CAT_SVGS, GUIDES, SITE_URL } = require('../netlify/functions/pages');
const { slugify } = require('../lib/shared');
const FAQ_DATA = require('../lib/faq');
const LEGAL = require('../lib/legal');

const PUBLIC = path.join(__dirname, '..', 'public');
const { businesses } = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'businesses.json'), 'utf8'));
const write = (file, html) => fs.writeFileSync(path.join(PUBLIC, file), html);

const HERO_IMG = 'https://images.unsplash.com/photo-1609220136736-443140cffec6?w=1400&q=80&auto=format&fit=crop';
const LINK = 'style="color:#0F766E;font-weight:600;"';

function pageHeader(title, sub = '') {
  return `
    <div class="page-header">
      <div class="page-header-inner">
        <div class="breadcrumb"><a href="/">Home</a> / ${escHtml(title)}</div>
        <h1>${escHtml(title)}</h1>
        ${sub ? `<p>${escHtml(sub)}</p>` : ''}
      </div>
    </div>`;
}

// --- Homepage ---
const citySection = city => {
  const inCity = businesses.filter(b => slugify(b.city) === city.slug);
  return `
    <div class="section">
      <div class="section-header">
        <h2><a href="/${city.slug}" style="color:inherit;text-decoration:none;">${city.name}, ${city.state}</a></h2>
        <span class="section-count">${inCity.length} listings</span>
      </div>
      <div class="cat-grid">
        ${CATEGORIES.map((c, i) => `
        <a href="/${city.slug}/${c.slug}" class="cat-card" data-color="${CAT_COLORS[i % CAT_COLORS.length]}">
          <div class="cat-card-icon">${CAT_SVGS[c.name] || ''}</div>
          <div class="cat-card-text">
            <h3>${escHtml(c.name)}</h3>
            <p>${inCity.filter(b => b.category === c.name).length} in ${city.name}</p>
          </div>
        </a>`).join('')}
      </div>
    </div>`;
};

const homeDesc = 'Compare daycares, tutoring, summer camps, birthday venues, swim lessons and pediatric dentists in Plano TX, Frisco TX and the Baltimore MD suburbs.';
write('index.html', htmlShell({
  title: 'KiddosCompass — Kids Activities, Camps & Daycares in Plano, Frisco & Baltimore',
  metaDesc: homeDesc,
  canonical: `${SITE_URL}/`,
  ogImage: HERO_IMG,
  jsonLdScripts: [{
    '@context': 'https://schema.org', '@type': 'WebSite', name: 'KiddosCompass', url: `${SITE_URL}/`, description: homeDesc
  }],
  bodyContent: `
    <div class="hero">
      <div class="hero-bg" style="background-image:url('${HERO_IMG}')"></div>
      <div class="hero-content">
        <h1>Find the Best for Your Kids in <em>Plano, Frisco &amp; Baltimore</em></h1>
        <p>Daycares, camps, classes, parties and more, in one place</p>
        <div class="search-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="text" id="search-input" placeholder="Search by name, category, or ZIP code..." autocomplete="off">
        </div>
      </div>
    </div>
    <div id="home-search-results"></div>
    <div class="stats-bar">
      <div class="stat"><div class="stat-num">${businesses.length}</div><div class="stat-label">Listings</div></div>
      <div class="stat"><div class="stat-num">${CATEGORIES.length}</div><div class="stat-label">Categories</div></div>
      <div class="stat"><div class="stat-num">${CITIES.length}</div><div class="stat-label">Areas</div></div>
    </div>
    <div class="section" style="padding-bottom:0;">
      <p style="font-size:0.95rem;color:#4A4A4A;line-height:1.8;max-width:760px;">KiddosCompass is a free local directory for parents. Pick your area, choose what you need, and compare ratings, opening hours, addresses and phone numbers. We cover Plano and Frisco in Texas, and the Baltimore suburbs in Maryland, including Columbia, Ellicott City, Towson, Annapolis and Bel Air.</p>
    </div>
    ${CITIES.map(citySection).join('')}
    <div class="section">
      <div class="section-header"><h2>Parent Guides</h2></div>
      ${GUIDES.map(g => `<p><a href="${g.path}" ${LINK}>${escHtml(g.title)}</a></p>`).join('')}
    </div>
    <div id="home-news"></div>
    <div class="section" id="subscribe">
      <div class="subscribe-section">
        <h2>Join Local Parents Who Get the Weekly Scoop</h2>
        <p>School updates, registration deadlines, new openings, and things to do with kids this weekend.</p>
        <form class="subscribe-form" id="subscribe-form">
          <input type="text" name="first_name" placeholder="Your first name" autocomplete="given-name">
          <input type="email" name="email" placeholder="Your email address" required>
          <input type="text" name="website" style="position:absolute;left:-9999px;opacity:0;height:0;" tabindex="-1" autocomplete="off">
          <div class="subscribe-cities">
            ${CITIES.map(c => `<label class="city-check"><input type="checkbox" name="city" value="${c.name}" checked> ${c.name}</label>`).join('\n            ')}
          </div>
          <button type="submit">Count Me In</button>
        </form>
        <p id="subscribe-msg" style="margin-top:12px;display:none;"></p>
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
      <div class="empty-state"><h3>No saved places yet</h3><p>Open a listing and tap Save to keep it here.</p></div>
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
