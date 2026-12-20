// Kumon fees by center, for /guides/kumon-cost and for the price line on each listing.
// Source: each center's "About the Center" page on kumon.com, read through search results
// in December 2026 (the site blocks automated visits). Those pages carry no date, so
// re-check before bumping CHECKED. `old: true` = the search engine's copy was years old.
const { inline } = require('./camps');

const CHECKED = 'December 20, 2026';

// id: [monthly fee per subject, registration per student, materials, { old }]
const FEES = {
  recJs1wItBmoL6mCe: ['$160', '$80', '$30'],                      // Frisco - Southwest
  recwliz9ajy8Y8D3R: ['$165', '$80', '$30'],                      // Frisco - West
  recXI5LpgcZXL2SW9: ['$155 to $175', '$80', '', { old: true }],  // Frisco - Panther Creek
  recadWL2ZNc33HE47: ['$155', '$75', ''],                         // Frisco - Starwood
  recsRckRwIiIfGNrd: ['$149', '$75', '$30'],                      // Frisco - East
  recfOLNvQIaZzRTMC: ['$160', '$80', '$25'],                      // Prosper - Windsong Ranch
  recJGKIfgiVdUmLtF: ['$164', '$80', ''],                         // Plano - Northeast
  recCHD6M89Ypb9svP: ['$135 to $159', '$80', ''],                 // Plano - Four Corners
  recpZvGlZyWHde3By: ['$150', '$80', '$30'],                      // Plano - Parker Custer
  rec9qPGbYnZuBfBKH: ['$135 to $155', '$80', ''],                 // Plano - Carpenter Park
  rec4banS1rXIJh1lb: ['$190', '$80', '$30'],                      // Ellicott City - Normandy
  recdSsvXgOKUrydAB: ['$180', '$80', '$30'],                      // Ellicott City - Forest Green
  recSxksGC8wuCvzjj: ['$180', '$80', '$30'],                      // Clarksville
  recpuNFbFDMijNonD: ['$160 to $170', '', '$20'],                 // Columbia - East
  recb89Djmtz3Xr5eN: ['$150 to $180', '$80', '$30', { old: true }], // Elkridge
  rec5L28vQmPPmeaeJ: ['$180 to $200', '$80', '$30'],              // Cockeysville
  rec5zdm7ZK1v4rq0N: ['$180 to $200', '$80', '$30'],              // Lutherville - Timonium
  recP9TraseMingBwO: ['$220', '$50', ''],                         // Pikesville - Quarry Lake
  recgE0sB4QCxb2NFG: ['$170', '', '$30'],                         // Crofton
  recRJ9AVp0d9ge5fU: ['$180', '', '$30']                          // Odenton - Fort Meade
};

const KUMON_PRICE_NOTES = Object.fromEntries(Object.entries(FEES).map(([id, [fee, reg]]) =>
  [id, `${fee} a month per subject${reg ? `, plus ${reg} registration` : ''}, as listed on kumon.com when we checked in December 2026`]));

const TITLE = 'How Much Does Kumon Cost? Fees by Center in Plano, Frisco & Maryland';
const H1 = 'How Much Does Kumon Cost? Fees by Center in Plano, Frisco and the Baltimore Suburbs';
const META = 'Kumon fees center by center: $135 to $175 a month per subject around Plano and Frisco, $150 to $220 near Baltimore, plus registration and first-year cost.';

const FAQS = [
  { q: 'How much is Kumon per month?', a: 'Each center sets its own fee, and you pay per subject. Centers around Plano and Frisco list $135 to $175 a month per subject. Centers in the Baltimore suburbs list $150 to $220. Math and reading together cost about twice as much.' },
  { q: 'Is the Kumon registration fee charged every year?', a: 'Local centers list it as a fee per student, usually $75 or $80, and Clarksville describes it as one-time. Ask whether you would pay it again if your child stops and comes back.' },
  { q: 'Is the Kumon assessment free?', a: 'Yes. Kumon says every child begins with a free assessment, which sets the starting level.' },
  { q: 'Is Kumon tax deductible?', a: 'Usually not. IRS guidance on the child and dependent care credit says tutoring programs are not care, so their cost does not count. Ask a tax adviser if your child has a diagnosed learning disability, because other rules may apply.' },
  { q: 'Why do two Kumon centers near me charge different prices?', a: 'Most centers are independently owned and set their own fees. Around Plano and Frisco the listed fees differ by up to $40 a month per subject, and by up to $70 near Baltimore.' }
];

const QUESTIONS = [
  'What is the monthly fee for my child\'s grade, and for two subjects?',
  'Is there a discount for a second subject or a brother or sister?',
  'Is the registration fee being waived at the moment? Centers sometimes run offers.',
  'Do we pay the full fee in months when we travel, and can we pause in summer?',
  'How much notice do we need to give to stop, and is any part of the month refunded?',
  'How long should the daily work take at home, and who marks it?'
];

const num = s => +s.match(/\d+/)[0];
const usd = n => '$' + n.toLocaleString('en-US');

function feeTable(list, bizPath) {
  const rows = list.map(b => ({ b, f: FEES[b.id] })).sort((x, y) =>
    (x.f ? num(x.f[0]) : 999) - (y.f ? num(y.f[0]) : 999) || x.b.name.localeCompare(y.b.name));
  return `
      <table class="camp-table">
        <thead><tr><th scope="col">Center</th><th scope="col">Per subject, per month</th><th scope="col">Registration</th><th scope="col">Materials</th></tr></thead>
        <tbody>${rows.map(({ b, f }) => {
          const name = inline(b.name.replace(/^Kumon Math and Reading Center of /, ''));
          const cell = (label, v) => `<td data-label="${label}">${v || 'Ask the center'}</td>`;
          return `
          <tr><th scope="row"><a href="${bizPath(b)}">${name}</a></th>${cell('Per subject, per month', f && f[0] + (f[3] && f[3].old ? ' (older listing)' : ''))}${cell('Registration', f && f[1])}${cell('Materials', f && f[2])}</tr>`;
        }).join('')}
        </tbody>
      </table>`;
}

function renderKumonGuide(businesses, bizPath, updated) {
  const kumon = businesses.filter(b => /^kumon/i.test(b.name));
  const texas = kumon.filter(b => b.city !== 'Baltimore');
  const maryland = kumon.filter(b => b.city === 'Baltimore');
  const firstYear = (fee, subjects) => usd(fee * 12 * subjects + 80 + 30);
  const p = t => `<p>${inline(t)}</p>`;
  const bodyContent = `
    <div class="page-header">
      <div class="page-header-inner">
        <div class="breadcrumb"><a href="/">Home</a><span>/</span>Kumon Cost</div>
        <h1>${inline(H1)}</h1>
        <p>Last updated: ${updated}</p>
      </div>
    </div>
    <div class="section guide-block">
      <p class="jump-links"><a href="#texas">Plano and Frisco fees</a><a href="#maryland">Baltimore suburbs fees</a><a href="#year">First-year cost</a><a href="#worth">Is it worth it?</a></p>
      <p class="callout">${inline('Kumon charges by the month and by the subject. Centers around Plano and Frisco list **$135 to $175 a month per subject**. Centers in the Baltimore suburbs list **$150 to $220**. Most also charge about $80 to register and $20 to $30 for materials.')}</p>

      <h2 id="texas">Kumon fees in Plano, Frisco and Prosper</h2>${feeTable(texas, bizPath)}

      <h2 id="maryland">Kumon fees in the Baltimore suburbs</h2>${feeTable(maryland, bizPath)}
      <p style="margin-top:14px;">${inline(`These are the fees on each center's own page at kumon.com, which we read through search results on ${CHECKED}. The pages do not show when a fee was last changed, and "older listing" marks two copies that looked years old. Treat the table as a starting point and confirm by phone. We are not connected with Kumon, and no center paid to be listed.`)}</p>

      <h2 id="year">What the first year really costs</h2>
      ${p(`The monthly fee hides the total. Kumon is built as a long-term daily program, so plan for a full year. These examples include $80 registration and $30 materials.`)}
      <table class="camp-table">
        <thead><tr><th scope="col">Example</th><th scope="col">One subject, 12 months</th><th scope="col">Two subjects, 12 months</th></tr></thead>
        <tbody>
          <tr><th scope="row">Plano or Frisco, $160 a month</th><td data-label="One subject, 12 months">${firstYear(160, 1)}</td><td data-label="Two subjects, 12 months">${firstYear(160, 2)}</td></tr>
          <tr><th scope="row">Baltimore suburbs, $180 a month</th><td data-label="One subject, 12 months">${firstYear(180, 1)}</td><td data-label="Two subjects, 12 months">${firstYear(180, 2)}</td></tr>
        </tbody>
      </table>
      <p style="margin-top:14px;">${inline('Tutoring does not count for the federal child care credit, even while you are at work. [The IRS says tutoring programs are not care](https://www.irs.gov/publications/p503).')}</p>

      <h2>How to pay less</h2>
      <ul>
        <li>${inline('**Start with one subject.** See whether your child keeps up with the daily work before you double the bill.')}</li>
        <li>${inline('**Compare two centers.** Fees near each other can differ by $20 or more a month. Over a year that is $240.')}</li>
        <li>${inline('**Ask about registration offers.** One Ellicott City center advertised no registration fee in May and June 2026.')}</li>
        <li>${inline('**Ask the school first.** Free help may be available, and the teacher can tell you which skill is missing.')}</li>
      </ul>

      <h2 id="worth">Is Kumon worth the money?</h2>
      ${p('It depends on whether your child will do a little work every day. Most of the practice happens at home on worksheets or a tablet, so part of what you are paying for is the plan and the routine. It suits children who need fluency in basic math or reading and can work alone for a while.')}
      ${p('It is a weak fit if you need help with this week\'s homework, if your child needs ideas explained in conversation, or if worksheets already end in tears. Also think about your own time. Younger children need a parent beside them.')}

      <h2>How the price compares with other options</h2>
      ${p('**Mathnasium** teaches math only, with an instructor at the center. We did not find a published price for a local branch, so ask for the monthly fee, the enrollment fee and the length of the contract. Expect it to cost more than one Kumon subject.')}
      ${p('**A private tutor** charges by the hour. To compare fairly, divide $160 by the tutor\'s hourly rate. At $50 an hour, one month of Kumon buys about three hours with a tutor. Three focused hours may do more for one specific gap, while daily practice may do more for speed and confidence.')}
      <p>See all tutoring centers in <a href="/plano/tutoring-learning-centers">Plano</a>, <a href="/frisco/tutoring-learning-centers">Frisco</a> and the <a href="/baltimore/tutoring-learning-centers">Baltimore suburbs</a>, or read our <a href="/guides/frisco-tutoring">guide to choosing a tutor in Frisco</a>.</p>

      <h2>Questions to ask before you sign up</h2>
      <ul>${QUESTIONS.map(q => `<li>${inline(q)}</li>`).join('')}</ul>

      <h2>Frequently asked questions</h2>
      ${FAQS.map(f => `
      <details style="margin-bottom:12px;padding:12px 16px;background:#fff;border:1px solid var(--line);border-radius:8px;max-width:900px;">
        <summary style="font-weight:600;cursor:pointer;">${inline(f.q)}</summary>
        <p style="margin:8px 0 0;">${inline(f.a)}</p>
      </details>`).join('')}
    </div>`;
  return { title: TITLE, h1: H1, metaDesc: META, faqs: FAQS, bodyContent };
}

module.exports = { renderKumonGuide, KUMON_PRICE_NOTES };
