// Listing card, shared by the browser (window.KC) and the server (require),
// so cards look the same before and after a filter or search redraws them.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KC = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const CATS = {
    'Tutoring & Learning Centers': { slug: 'tutoring-learning-centers', tag: 'Tutoring', tint: 'yellow' },
    'Kids Activities & Classes': { slug: 'kids-activities-classes', tag: 'Activities', tint: 'peach' },
    'Birthday Party Venues': { slug: 'birthday-party-venues', tag: 'Birthday Parties', tint: 'sky' },
    'Summer Camps & After School': { slug: 'summer-camps-after-school', tag: 'Camps & After School', tint: 'mint' },
    'Pediatric Dentists & Doctors': { slug: 'pediatric-dentists-doctors', tag: 'Dentists & Doctors', tint: 'mint' },
    'Daycares & Preschools': { slug: 'daycares-preschools', tag: 'Daycare', tint: 'yellow' },
    'Family-Friendly Restaurants': { slug: 'family-friendly-restaurants', tag: 'Restaurant', tint: 'peach' },
    'Kids Haircuts & Clothing': { slug: 'kids-haircuts-clothing', tag: 'Haircuts & Clothing', tint: 'pink' }
  };

  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const slugify = s => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const catOf = biz => CATS[biz.category] || { slug: slugify(biz.category), tag: biz.category, tint: 'yellow' };
  const catIcon = slug => `/images/ui/cat-${slug}.webp`;
  const getState = city => (slugify(city) === 'baltimore' ? 'MD' : 'TX');

  // Real town from the postal address (e.g. Ellicott City), else the directory city.
  function getLocality(biz) {
    const m = (biz.address || '').match(/,\s*([^,]+),\s*(?:MD|TX)\s*\d{5}/);
    return m ? m[1].trim() : biz.city;
  }

  const bizPath = biz => `/${slugify(biz.city)}/${catOf(biz).slug}/${biz.slug}`;

  const HEART = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
  const STAR = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#F59E0B" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';

  // The category icon sits behind the photo, so a missing or broken photo still looks intended.
  function photo(biz, className) {
    const c = catOf(biz);
    return `<div class="${className} tint-${c.tint}">
          <img class="photo-fallback" src="${catIcon(c.slug)}" alt="" loading="lazy">
          ${biz.image_url ? `<img class="photo" src="${esc(biz.image_url)}" alt="${esc(biz.name)}" loading="lazy" onerror="this.remove()">` : ''}`;
  }

  function saveButton(biz, className) {
    return `<button type="button" class="${className}" data-save="${biz.id}" aria-pressed="false" aria-label="Save ${esc(biz.name)}">${HEART}</button>`;
  }

  function renderBizCard(biz) {
    const c = catOf(biz);
    return `
    <article class="biz-card">
      ${photo(biz, 'biz-card-photo')}
          <span class="biz-card-place">${esc(getLocality(biz))}, ${getState(biz.city)}</span>
      </div>
      ${saveButton(biz, 'heart-btn')}
      <div class="biz-card-body">
        <div class="biz-card-top">
          <h3 class="biz-card-name"><a href="${bizPath(biz)}">${esc(biz.name)}</a></h3>
          ${biz.rating ? `<span class="biz-card-rating" aria-label="Rated ${biz.rating} out of 5">${STAR}${Number(biz.rating).toFixed(1)}</span>` : ''}
        </div>
        <div class="biz-card-tags">
          <span class="tag tint-${c.tint}">${esc(c.tag)}</span>
          ${biz.review_count ? `<span class="biz-card-count">${biz.review_count.toLocaleString('en-US')} Google reviews</span>` : ''}
          ${biz.vote_count ? `<span class="biz-card-count">${biz.vote_count} recommend</span>` : ''}
        </div>
      </div>
    </article>`;
  }

  return { CATS, HEART, STAR, catOf, catIcon, getState, getLocality, bizPath, photo, saveButton, renderBizCard, slugify, esc };
});
