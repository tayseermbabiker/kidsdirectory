// Pages are rendered on the server (Netlify functions) or at build time.
// This file only adds behaviour. It must never replace a page's content on load:
// Google runs this script too and indexes whatever is left afterwards.
let allBusinesses = [];
let allFaqs = {};

// ZIP code → city/neighborhood mapping for search
const ZIP_MAP = {
  // Plano TX
  '75023': 'Plano', '75024': 'Plano', '75025': 'Plano', '75026': 'Plano',
  '75074': 'Plano', '75075': 'Plano', '75086': 'Plano', '75093': 'Plano', '75094': 'Plano',
  // Frisco TX
  '75033': 'Frisco', '75034': 'Frisco', '75035': 'Frisco', '75036': 'Frisco',
  // Baltimore — Howard County
  '21029': 'Howard County', '21036': 'Howard County', '21042': 'Howard County', '21043': 'Howard County',
  '21044': 'Howard County', '21045': 'Howard County', '21046': 'Howard County', '21075': 'Howard County',
  '21104': 'Howard County', '21723': 'Howard County', '21737': 'Howard County', '21738': 'Howard County',
  '21784': 'Howard County', '21794': 'Howard County',
  // Baltimore — Baltimore County
  '21030': 'Baltimore County', '21093': 'Baltimore County', '21117': 'Baltimore County',
  '21133': 'Baltimore County', '21204': 'Baltimore County', '21208': 'Baltimore County',
  '21209': 'Baltimore County', '21212': 'Baltimore County', '21222': 'Baltimore County',
  '21228': 'Baltimore County', '21234': 'Baltimore County', '21236': 'Baltimore County',
  '21286': 'Baltimore County',
  // Baltimore — Anne Arundel County
  '21012': 'Anne Arundel County', '21032': 'Anne Arundel County', '21054': 'Anne Arundel County',
  '21060': 'Anne Arundel County', '21061': 'Anne Arundel County', '21076': 'Anne Arundel County',
  '21108': 'Anne Arundel County', '21113': 'Anne Arundel County', '21114': 'Anne Arundel County',
  '21122': 'Anne Arundel County', '21144': 'Anne Arundel County', '21146': 'Anne Arundel County',
  '21401': 'Anne Arundel County', '21403': 'Anne Arundel County',
  // Baltimore — Harford County
  '21001': 'Harford County', '21009': 'Harford County', '21010': 'Harford County',
  '21014': 'Harford County', '21015': 'Harford County', '21040': 'Harford County',
  '21047': 'Harford County', '21050': 'Harford County', '21078': 'Harford County',
  '21085': 'Harford County', '21111': 'Harford County', '21154': 'Harford County',
  '21160': 'Harford County',
};

const { renderBizCard, bizPath } = KC; // from card.js

function getCategoryEmoji(category) {
  const map = {
    'Tutoring & Learning Centers': 'ABC',
    'Kids Activities & Classes': 'PLAY',
    'Birthday Party Venues': 'YAY',
    'Summer Camps & After School': 'FUN',
    'Pediatric Dentists & Doctors': 'CARE',
    'Daycares & Preschools': 'KIDS',
    'Family-Friendly Restaurants': 'EAT',
    'Kids Haircuts & Clothing': 'STYLE'
  };
  return map[category] || 'GO';
}

async function handleSubscribe(e) {
  e.preventDefault();
  const form = e.target;
  const honeypot = form.querySelector('input[name="website"]');
  if (honeypot && honeypot.value) return; // Bot detected
  const first_name = form.querySelector('input[name="first_name"]').value.trim();
  const email = form.querySelector('input[name="email"]').value;
  const cities = [...form.querySelectorAll('input[name="city"]:checked')].map(c => c.value);
  const msg = document.getElementById('subscribe-msg');

  if (cities.length === 0) {
    msg.style.display = 'block';
    msg.style.color = '#B83A08';
    msg.textContent = 'Please select at least one city.';
    return;
  }

  try {
    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, first_name, cities })
    });
    const data = await res.json();
    msg.style.display = 'block';
    msg.style.color = '#0F766E';
    msg.textContent = data.message || "You're in! We'll send you the best picks weekly.";
    form.reset();
  } catch (err) {
    msg.style.display = 'block';
    msg.style.color = '#B83A08';
    msg.textContent = 'Something went wrong. Try again.';
  }
}

function getNewsCatIcon(cat) {
  const map = { 'Education': 'book', 'Sports & Activities': 'ball', 'New Openings': 'store', 'Health & Safety': 'heart', 'Traffic & Construction': 'road', 'Events': 'calendar', 'Community': 'people' };
  return map[cat] || 'news';
}

// Carousel shows Education, Health & Safety, Community, Local Impact only
// New Openings, Events, Sports & Activities are exclusive to the weekly newsletter
function prioritizeNews(news, max) {
  const CAROUSEL_CATS = ['Education', 'Health & Safety', 'Community', 'Local Impact'];
  const now = new Date();
  // Filter: carousel categories + last 14 days only
  const filtered = news.filter(n => {
    if (!CAROUSEL_CATS.includes(n.category)) return false;
    if (!n.published_at) return false;
    const days = Math.floor((now - new Date(n.published_at + 'T00:00:00')) / 86400000);
    return days <= 14;
  });
  // Sort by recency
  filtered.sort((a, b) => new Date(b.published_at + 'T00:00:00') - new Date(a.published_at + 'T00:00:00'));
  // Fair distribution: max per city = ceil(max / number of cities with content)
  const cityOrder = ['Plano', 'Frisco', 'Baltimore'];
  const byCity = {};
  filtered.forEach(n => {
    const c = n.city || 'Other';
    if (!byCity[c]) byCity[c] = [];
    byCity[c].push(n);
  });
  const activeCities = cityOrder.filter(c => byCity[c] && byCity[c].length);
  const perCity = Math.ceil(max / Math.max(activeCities.length, 1));
  const result = [];
  activeCities.forEach(city => {
    result.push(...byCity[city].slice(0, perCity));
  });
  // Fill remaining slots if any city had fewer than perCity
  if (result.length < max) {
    activeCities.forEach(city => {
      const remaining = byCity[city].slice(perCity);
      for (const n of remaining) {
        if (result.length >= max) break;
        result.push(n);
      }
    });
  }
  return result.slice(0, max);
}

function formatNewsDate(dateStr) {
  try {
    const d = new Date(dateStr + 'T00:00:00');
    const now = new Date();
    const diff = Math.floor((now - d) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff < 7) return diff + ' days ago';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch(e) { return ''; }
}

function initNewsCarousel() {
  const track = document.getElementById('news-track');
  if (!track) return;

  // Set explicit width so translateX(-50%) works correctly
  const cards = track.querySelectorAll('.news-card');
  if (cards.length > 0) {
    requestAnimationFrame(() => {
      const cardWidth = cards[0].offsetWidth || 280;
      const gap = 16;
      const totalWidth = cards.length * (cardWidth + gap);
      track.style.width = totalWidth + 'px';
    });
  }

  track.addEventListener('mouseenter', () => {
    track.style.animationPlayState = 'paused';
  });
  track.addEventListener('mouseleave', () => {
    track.style.animationPlayState = 'running';
  });

  // Touch support
  track.addEventListener('touchstart', () => {
    track.style.animationPlayState = 'paused';
  });
  track.addEventListener('touchend', () => {
    track.style.animationPlayState = 'running';
  });

  // Respect reduced motion preference
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    track.style.animation = 'none';
    track.style.overflowX = 'auto';
  }
}

// === GLOBAL SEARCH ===

function initGlobalSearch() {
  const btn = document.getElementById('nav-search-btn');
  const overlay = document.getElementById('search-overlay');
  const input = document.getElementById('global-search-input');
  const closeBtn = document.getElementById('search-overlay-close');
  const resultsEl = document.getElementById('search-overlay-results');

  if (!btn || !overlay) return;

  function open() {
    overlay.classList.add('active');
    setTimeout(() => input.focus(), 100);
  }

  function close() {
    overlay.classList.remove('active');
    input.value = '';
    resultsEl.innerHTML = '';
  }

  btn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) close();
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); open(); }
  });

  input.addEventListener('input', async () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { resultsEl.innerHTML = ''; return; }
    await Promise.all([loadBusinesses(), loadFaqs()]);
    if (input.value.trim().toLowerCase() !== q) return; // a newer keystroke took over

    // Search businesses (name, category, description, neighborhood, address/ZIP)
    const bizResults = allBusinesses.filter(b => matchesSearch(b, q)).slice(0, 8);

    // Search FAQ
    const faqResults = [];
    Object.entries(allFaqs).forEach(([cat, faqs]) => {
      faqs.forEach(f => {
        if (f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)) {
          faqResults.push({ category: cat, ...f });
        }
      });
    });
    const faqSlice = faqResults.slice(0, 4);

    if (bizResults.length === 0 && faqSlice.length === 0) {
      resultsEl.innerHTML = '<div class="search-empty">No results found</div>';
      return;
    }

    let html = '';

    if (bizResults.length) {
      html += '<div class="search-result-group"><div class="search-result-group-title">Businesses</div></div>';
      html += bizResults.map(b => `
        <a href="${bizPath(b)}" class="search-result-item">
          <div class="search-result-icon biz-icon">${getCategoryEmoji(b.category)}</div>
          <div class="search-result-text">
            <div class="search-result-name">${escHtml(b.name)}</div>
            <div class="search-result-meta">${escHtml(b.category)} &middot; ${escHtml(b.city)}${b.rating ? ' &middot; ' + b.rating + ' stars' : ''}</div>
          </div>
        </a>`).join('');
    }

    if (faqSlice.length) {
      html += '<div class="search-result-group"><div class="search-result-group-title">FAQ</div></div>';
      html += faqSlice.map(f => `
        <a href="/faq" class="search-result-item">
          <div class="search-result-icon faq-icon">?</div>
          <div class="search-result-text">
            <div class="search-result-name">${escHtml(f.q)}</div>
            <div class="search-result-meta">${escHtml(f.category)}</div>
          </div>
        </a>`).join('');
    }

    resultsEl.innerHTML = html;
  });
}

// Hamburger menu toggle
function initHamburger() {
  const btn = document.getElementById('nav-hamburger');
  const links = document.getElementById('nav-links');
  if (!btn || !links) return;
  btn.addEventListener('click', () => {
    links.classList.toggle('open');
    const isOpen = links.classList.contains('open');
    btn.innerHTML = isOpen
      ? '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
      : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
  });
  // Close menu on link click
  links.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      links.classList.remove('open');
      btn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
    }
  });
}

// === DATA (loaded only when a feature needs it) ===

let businessesPromise = null;
function loadBusinesses() {
  if (!businessesPromise) {
    businessesPromise = fetch('/businesses.json')
      .then(res => res.json())
      .then(data => { allBusinesses = data.businesses || []; })
      .catch(() => { businessesPromise = null; });
  }
  return businessesPromise;
}

let faqsPromise = null;
function loadFaqs() {
  if (!faqsPromise) {
    faqsPromise = fetch('/faq.json')
      .then(res => res.json())
      .then(data => { allFaqs = data; })
      .catch(() => { faqsPromise = null; });
  }
  return faqsPromise;
}

function matchesSearch(b, q) {
  const zipCity = ZIP_MAP[q] || ZIP_MAP[q.replace(/\D/g, '')];
  return b.name.toLowerCase().includes(q) ||
    b.category.toLowerCase().includes(q) ||
    (b.description || '').toLowerCase().includes(q) ||
    (b.address || '').toLowerCase().includes(q) ||
    !!(zipCity && (b.city === zipCity || b.neighborhood === zipCity));
}

// === HOMEPAGE ===

function initHomeSearch() {
  const form = document.getElementById('home-search');
  const results = document.getElementById('home-search-results');
  if (!form || !results) return;
  const input = document.getElementById('search-input');
  const city = document.getElementById('search-city');

  async function run() {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { results.innerHTML = ''; return; }
    await loadBusinesses();
    if (input.value.trim().toLowerCase() !== q) return; // a newer keystroke took over
    const found = allBusinesses.filter(b => (city.value === 'all' || slugify(b.city) === city.value) && matchesSearch(b, q));
    found.sort((x, y) => (y.rating || 0) - (x.rating || 0) || (y.review_count || 0) - (x.review_count || 0));
    results.innerHTML = `
      <div class="section">
        <div class="section-header"><h2>${found.length ? `${found.length} ${found.length === 1 ? 'result' : 'results'}${found.length > 12 ? ', top 12 shown' : ''}` : 'No results'}</h2></div>
        ${found.length ? `<div class="biz-grid">${found.slice(0, 12).map(renderBizCard).join('')}</div>` : '<p>Try a different word, a ZIP code, or another city.</p>'}
      </div>`;
    markSaved(results);
  }

  input.addEventListener('input', run);
  city.addEventListener('change', run);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    await run();
    if (results.innerHTML) results.scrollIntoView({ behavior: 'smooth' });
  });
}

function initScrollers() {
  document.querySelectorAll('[data-scroll]').forEach(btn => {
    btn.addEventListener('click', () => {
      const track = document.getElementById(btn.dataset.target);
      track.scrollBy({ left: Number(btn.dataset.scroll) * 576, behavior: 'smooth' });
    });
  });
}

// === SAVED PLACES (kept in this browser only) ===

function getSaved() {
  try { return JSON.parse(localStorage.getItem('kc_saved') || '[]'); } catch (e) { return []; }
}

function markSaved(root = document) {
  const saved = getSaved();
  root.querySelectorAll('[data-save]').forEach(b => b.setAttribute('aria-pressed', String(saved.includes(b.dataset.save))));
}

function initSaveButtons() {
  markSaved();
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-save]');
    if (!btn) return;
    const id = btn.dataset.save;
    const saved = getSaved();
    localStorage.setItem('kc_saved', JSON.stringify(saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id]));
    markSaved();
  });
}

// === PROFILE PAGE ===

function initVote() {
  const btn = document.getElementById('vote-btn');
  if (!btn) return;
  const id = btn.dataset.vote;
  const getVotes = () => { try { return JSON.parse(localStorage.getItem('kc_votes') || '[]'); } catch (e) { return []; } };
  const done = () => { btn.textContent = 'You recommend this'; btn.disabled = true; };
  if (getVotes().includes(id)) { done(); return; }
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      const res = await fetch('/api/vote', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id })
      });
      if (!res.ok) throw new Error(res.status);
      const { vote_count } = await res.json();
      localStorage.setItem('kc_votes', JSON.stringify([...getVotes(), id]));
      document.getElementById('vote-count').textContent = `${vote_count} ${vote_count === 1 ? 'parent recommends' : 'parents recommend'} this. `;
      done();
    } catch (e) {
      btn.disabled = false;
      btn.textContent = 'Not saved, try again';
    }
  });
}

function initShare() {
  const btn = document.getElementById('share-btn');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    try {
      if (navigator.share) { await navigator.share({ title: document.title, url }); return; }
      await navigator.clipboard.writeText(url);
      btn.textContent = 'Link copied';
    } catch (e) {} // share sheet closed
  });
}

// "10 AM–7:30 PM", "12–5 PM" or several ranges -> [[open, close]] in minutes; null if unreadable
function parseHoursRanges(text) {
  if (/closed/i.test(text)) return [];
  if (/24 hours/i.test(text)) return [[0, 1440]];
  const ranges = [];
  for (const part of text.split(',')) {
    const m = part.replace(/\s+/g, ' ').match(/(\d{1,2})(?::(\d{2}))? ?(AM|PM)? ?[–-] ?(\d{1,2})(?::(\d{2}))? ?(AM|PM)/i);
    if (!m) return null;
    const mins = (h, min, ap) => (Number(h) % 12) * 60 + Number(min || 0) + (/pm/i.test(ap) ? 720 : 0);
    const open = mins(m[1], m[2], m[3] || m[6]);
    let close = mins(m[4], m[5], m[6]);
    if (close <= open) close += 1440;
    ranges.push([open, close]);
  }
  return ranges;
}

function initOpenNow() {
  const table = document.getElementById('hours');
  const badge = document.getElementById('open-badge');
  if (!table || !badge) return;
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: table.dataset.tz, weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
  }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const row = table.querySelector(`[data-day="${parts.weekday}"]`);
  if (!row) return;
  row.classList.add('today');
  const ranges = parseHoursRanges(row.querySelector('td').textContent);
  if (!ranges) return;
  const now = Number(parts.hour) * 60 + Number(parts.minute);
  const open = ranges.some(([from, to]) => now >= from && now < to);
  badge.textContent = open ? 'Open now' : 'Closed now';
  badge.classList.toggle('is-open', open);
  badge.hidden = false;
}

async function initHomeNews() {
  const holder = document.getElementById('home-news');
  if (!holder) return;
  let news = [];
  try {
    const data = await (await fetch('/news.json')).json();
    news = prioritizeNews((data.news || []).filter(n => n.title && n.title.length > 15 && n.url), 10);
  } catch (e) { return; }
  if (!news.length) return;
  holder.innerHTML = `
    <div class="section">
      <div class="section-header"><h2>Local Parent News</h2></div>
      <div class="news-slider-wrapper">
        <div class="news-slider-track" id="news-track">
          ${[...news, ...news].map(n => {
            const date = n.published_at ? formatNewsDate(n.published_at) : '';
            return `
          <a href="${escHtml(n.url)}" target="_blank" rel="noopener" class="news-card">
            <div class="news-card-cat"><span class="news-cat-dot" data-cat="${escHtml(n.category)}"></span>${escHtml(n.category)}${n.city ? ` <span style="color:#999;font-weight:400;">— ${escHtml(n.city)}</span>` : ''}</div>
            <h3 class="news-card-title">${escHtml(n.title)}</h3>
            ${n.snippet ? `<p class="news-card-snippet">${escHtml(n.snippet.substring(0, 100))}${n.snippet.length > 100 ? '...' : ''}</p>` : ''}
            <div class="news-card-meta">
              <span class="news-card-source">${escHtml(n.source)}</span>
              ${date ? `<span class="news-card-date">${date}</span>` : ''}
            </div>
          </a>`;
          }).join('')}
        </div>
      </div>
    </div>`;
  initNewsCarousel();
}

// === CATEGORY PAGE FILTERS ===
// The listings are already in the HTML. Only redraw the grid once a filter is used.

function initCategoryFilters() {
  const bar = document.getElementById('category-filters');
  const grid = document.getElementById('results-grid');
  if (!bar || !grid) return;
  const hood = document.getElementById('filter-hood');
  const sort = document.getElementById('filter-sort');
  const { city, category } = bar.dataset;

  async function apply() {
    await loadBusinesses();
    if (!allBusinesses.length) return; // download failed: keep the listings already shown
    let list = allBusinesses.filter(b => b.category === category && (city === 'all' || slugify(b.city) === city));
    if (hood && hood.value !== 'all') list = list.filter(b => b.neighborhood === hood.value);
    const byRating = (a, b) => (b.rating || 0) - (a.rating || 0) || (b.review_count || 0) - (a.review_count || 0);
    const sorters = {
      rating: byRating,
      reviews: (a, b) => (b.review_count || 0) - (a.review_count || 0) || byRating(a, b),
      recommended: (a, b) => (b.vote_count || 0) - (a.vote_count || 0) || byRating(a, b),
      name: (a, b) => a.name.localeCompare(b.name)
    };
    list.sort(sorters[sort.value] || byRating);
    const count = document.getElementById('results-count');
    if (count) count.textContent = `${list.length} listings${hood && hood.value !== 'all' ? ' in ' + hood.value : ''}`;
    grid.innerHTML = list.length ? list.map(renderBizCard).join('') :
      '<div class="empty-state"><h3>No listings found</h3><p>Try a different filter.</p></div>';
    markSaved(grid);
  }

  if (hood) hood.addEventListener('change', apply);
  sort.addEventListener('change', apply);
}

// === SAVED PAGE ===

async function initSavedPage() {
  const grid = document.getElementById('saved-grid');
  if (!grid) return;
  const ids = getSaved();
  if (!ids.length) return; // the page already shows the empty message
  await loadBusinesses();
  const saved = allBusinesses.filter(b => ids.includes(b.id));
  if (saved.length) { grid.innerHTML = saved.map(renderBizCard).join(''); markSaved(grid); }
}

// Init
const subscribeForm = document.getElementById('subscribe-form');
if (subscribeForm) subscribeForm.addEventListener('submit', handleSubscribe);
initHomeSearch();
initScrollers();
initSaveButtons();
initVote();
initShare();
initOpenNow();
initHomeNews();
initCategoryFilters();
initSavedPage();
initGlobalSearch();
initHamburger();
