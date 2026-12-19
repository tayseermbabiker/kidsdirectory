// Daycare cost content for /plano|frisco|baltimore/daycares-preschools.
// Every price comes from a named survey, school district or center. When you edit this
// file, re-check the sources and bump CHECKED.
//
// Yearly refresh: Texas survey (txicfw.socialwork.utexas.edu) comes out in summer, the
// Maryland Family Network county sheets in spring, state aid limits in October (Texas).
const { inline } = require('./camps');

const CHECKED = 'December 19, 2026';
const TX_SURVEY = 'https://txicfw.socialwork.utexas.edu/2026-texas-child-care-market-rate-survey/';
const MFN = 'https://marylandfamilynetwork.org/demographics/';
const MD_RATES = 'https://earlychildhood.marylandpublicschools.org/families/child-care-scholarship-program/child-care-scholarship-rates';

const usd = n => '$' + Math.round(n).toLocaleString('en-US');
const perWeek = daily => usd(daily * 5);
const perMonth = daily => usd(daily * 5 * 52 / 12);

// Texas 2026 survey, LWDA 4 North Central Texas, full-day daily rates:
// [age, center median, center 75th percentile, licensed home median]
const TX_RATES = [
  ['Under 12 months', 48.4, 53.8, 44.2],
  ['18 to 23 months', 46.4, 51.8, 43.4],
  ['2 years', 46.0, 51.2, 43.2],
  ['3 years', 44.2, 49.2, 42.0],
  ['4 years', 43.8, 49.0, 42.6]
];

const txTable = {
  head: ['Age', 'Typical center', 'Higher-priced center', 'Licensed home'],
  rows: TX_RATES.map(([age, mid, high, home]) => [
    age,
    `${perMonth(mid)} a month (${perWeek(mid)} a week)`,
    `${perMonth(high)} a month (${perWeek(high)} a week)`,
    `${perMonth(home)} a month (${perWeek(home)} a week)`
  ]),
  note: `Source: [2026 Texas Child Care Market Rate Survey](${TX_SURVEY}), run for the Texas Workforce Commission. "Typical" is the middle price for full-day care. "Higher-priced" is the level that three out of four centers stay at or below. The survey gives daily rates; we multiplied by 5 days and 52 weeks.`
};

const TAX = [
  '**Dependent care account at work:** for 2026, a household can set aside [up to $7,500 before tax](https://www.irs.gov/pub/irs-pdf/i2441.pdf), up from $5,000. Your employer has to offer the plan, and you normally sign up during open enrollment.',
  '**Federal child care credit:** you can count up to $3,000 of costs for one child or $6,000 for two or more. From 2026 the credit is 50% of that at the lowest incomes and falls to 20%. Couples filing jointly reach 20% once income passes $206,000, and other filers at $103,000. At 20% the most you get is $600 for one child or $1,200 for two.',
  'You cannot use the same dollars twice. If you put the full $7,500 through the work account, no credit is left to claim.'
];

const TX_AID = 'Texas offers child care scholarships to working families with income up to 85% of the state median. From October 2026 that is [$80,139 for a family of three and $95,403 for a family of four](https://www.daycaredfw.com/tools/texas-child-care-subsidy-calculator). The catch is the queue: the local office, [Workforce Solutions for North Central Texas](https://www.dfwjobs.com/child-care/parents), listed a wait of up to 36 months when we checked. If you might qualify, apply now and treat it as help for later.';

const TX_LICENSE = 'Look up any center on the [Texas child care search](https://childcare.hhs.texas.gov/Public/ChildCareSearch) before you tour. Read the dates and the type of each problem, and ask the director what changed afterwards.';

const QUESTIONS = [
  'What is the full monthly price for my child\'s age, and when does it drop to the next age group?',
  'What do we pay to join: registration, deposit, supplies?',
  'Are meals, diapers and activities included?',
  'Do we pay for holidays, closures and weeks when our child is away?',
  'When do prices usually go up, and by how much did they rise last year?',
  'How many children does each teacher have in this room, and how long has the lead teacher been here?',
  'How much notice do we have to give to leave?'
];

const GUIDES = {
  plano: {
    title: 'Daycare Cost in Plano, TX: 2026–27 Prices by Age',
    h1: 'Daycares and Preschools in Plano, TX: Prices by Age and Local Programs',
    metaDesc: 'What daycare costs in Plano by age, from the 2026 state survey, plus one school\'s full price list, Plano ISD pre-K at $550 a month, and local centers.',
    answer: `Full-day care in a center costs about **${perMonth(48.4)} a month for a baby** and **${perMonth(43.8)} for a 4-year-old** at the middle price for the North Central Texas area. Expect many Plano centers to charge more, because that area covers 14 counties, including rural ones where care is cheaper. Plano ISD\'s full-day pre-K for 4-year-olds is $550 a month.`,
    tableTitle: 'Typical daycare prices by age',
    table: txTable,
    published: {
      title: 'Plano programs that publish their prices',
      intro: 'Most centers give a price only after you call or tour. These two put theirs online. Both are 2026–27 prices.',
      rows: [
        { name: 'Meridian Montessori of Plano', match: /^meridian montessori of plano/i, url: 'https://www.meridianplano.com/tuition', cells: ['Infant: $1,400 to $1,500. Toddler: $1,000 to $1,350. Ages 3 to 6: $950 to $1,250', 'Half day to 7:00–6:00. Infants start at full day', '$250 registration and one month\'s deposit. Lunch $80 a month'] },
        { name: 'Plano ISD Pre-K', url: 'https://www.pisd.edu/students-families-a6/early-childhood-programs/prek-at-pisd', cells: ['Age 4: $550 ($450 for children and grandchildren of full-time district staff). Free if your child qualifies', 'School day only, about 7 hours', '$100 registration'] }
      ]
    },
    sections: [
      ['The cheaper route at age 4', [
        'Plano ISD pre-K is free for children who meet the state rules, such as low family income, limited English, or a parent in the military. Children who do not qualify can take a paid place at some schools, if there is room. Your child must be 4 by September 1 and live in the district, unless a parent or grandparent works there full time.',
        'Two things to plan for. The day ends around 3:00, and the school calendar has long breaks. Add the price of after-school and holiday care before you compare it with a full-time center.'
      ]],
      ['Help with the cost', [TX_AID, ...TAX]],
      ['Check the center\'s record', [TX_LICENSE]]
    ],
    faqs: [
      { q: 'How much is daycare a month in Plano, TX?', a: `The 2026 state survey puts the middle price for full-day center care in North Central Texas at about ${perMonth(48.4)} a month for a baby, ${perMonth(46)} for a 2-year-old and ${perMonth(43.8)} for a 4-year-old. Plano schools can charge more. Meridian Montessori, which publishes its prices, charges $1,400 to $1,500 for infants in 2026–27.` },
      { q: 'How much is daycare a week in Plano?', a: `At the middle price for the area, about ${perWeek(48.4)} a week for a baby and ${perWeek(43.8)} for a 4-year-old. One in four centers charges more than ${perWeek(53.8)} a week for a baby.` },
      { q: 'Does Plano ISD have free pre-K?', a: 'Yes, for 4-year-olds who meet the state rules. Others can apply for a paid full-day place at $550 a month plus a $100 registration fee in 2026–27, if space is available.' },
      { q: 'Is home daycare cheaper than a center?', a: `Usually a little. In this area the middle price for a baby is about ${perMonth(44.2)} a month in a licensed home and ${perMonth(48.4)} in a center.` }
    ]
  },

  frisco: {
    title: 'Daycare Cost in Frisco, TX: 2026–27 Prices by Age',
    h1: 'Daycares and Preschools in Frisco, TX: Prices by Age and Local Programs',
    metaDesc: 'What daycare costs in Frisco by age, from the 2026 state survey, Frisco ISD pre-K at $688.50 a month, help with the cost, and local preschools compared.',
    answer: `Full-day care in a center costs about **${perMonth(48.4)} a month for a baby** and **${perMonth(43.8)} for a 4-year-old** at the middle price for the North Central Texas area. Expect many Frisco centers to charge more, because that area covers 14 counties, including rural ones where care is cheaper. Frisco ISD\'s full-day pre-K for 4-year-olds is $688.50 a month.`,
    tableTitle: 'Typical daycare prices by age',
    table: txTable,
    published: {
      title: 'Local programs that publish their prices',
      intro: 'We did not find a private preschool on our Frisco list that shows its prices online, so ask for them in writing. These two nearby prices give you something to compare with. Both are for 2026–27.',
      rows: [
        { name: 'Frisco ISD Pre-K', url: 'https://www.friscoisd.org/departments/early-childhood/prekindergarten', cells: ['Age 4: $688.50, paid for 10 months. Free if your child qualifies', 'School day only, 7:45 to 3:05', 'Ask the district'] },
        { name: 'Meridian Montessori of Plano', match: /^meridian montessori of plano/i, url: 'https://www.meridianplano.com/tuition', cells: ['Infant: $1,400 to $1,500. Toddler: $1,000 to $1,350. Ages 3 to 6: $950 to $1,250', 'Half day to 7:00–6:00. Infants start at full day', '$250 registration and one month\'s deposit. Lunch $80 a month'] }
      ]
    },
    sections: [
      ['The cheaper route at age 4', [
        'Frisco ISD pre-K is free for children who live in the district and meet the state rules, such as low family income, limited English, or a parent in the military. Others can apply for a paid place, and families outside the district can apply too at campuses with room. Your child must be 4 by September 1.',
        'For 2026–27, registration opened on April 1. Set a reminder for spring if you want a place for fall 2027. The day ends at 3:05, so add the price of after-school and summer care before you compare it with a full-time center.'
      ]],
      ['Help with the cost', [TX_AID, ...TAX]],
      ['Check the center\'s record', [TX_LICENSE]]
    ],
    faqs: [
      { q: 'How much is daycare a month in Frisco, TX?', a: `The 2026 state survey puts the middle price for full-day center care in North Central Texas at about ${perMonth(48.4)} a month for a baby, ${perMonth(46)} for a 2-year-old and ${perMonth(43.8)} for a 4-year-old. That area includes cheaper rural counties, so many Frisco centers charge more.` },
      { q: 'How much is Frisco ISD pre-K?', a: 'The paid program is $688.50 a month for 10 months in 2026–27. It is free for 4-year-olds who live in the district and meet the state rules.' },
      { q: 'How much is daycare a week in Frisco?', a: `At the middle price for the area, about ${perWeek(48.4)} a week for a baby and ${perWeek(43.8)} for a 4-year-old. One in four centers charges more than ${perWeek(53.8)} a week for a baby.` },
      { q: 'When should I join a daycare waitlist in Frisco?', a: 'As early as you can, especially for a baby. Ask each center how many families are ahead of you, whether the waitlist fee is refunded, and which month it expects a place.' }
    ]
  },

  baltimore: {
    title: 'Daycare Cost Near Baltimore, MD: 2026 Prices by County',
    h1: 'Daycares and Preschools Near Baltimore, MD: Prices by County and Local Programs',
    metaDesc: 'What daycare costs in Baltimore, Howard, Anne Arundel and Harford counties in 2026, for babies and 2-year-olds, plus aid and local preschools compared.',
    answer: 'The middle price for a baby runs from **$273 a week in Baltimore County to $313 in Howard County**. Centers cost more: the rates Maryland uses for its scholarship are **$419 to $553 a week** for a baby in a center, depending on the county. That is roughly $1,820 to $2,400 a month.',
    tableTitle: 'Daycare prices by county',
    table: {
      head: ['County', 'Baby, middle price', '2-year-old, middle price', 'State rate for centers'],
      rows: [
        ['Baltimore County', '$273 a week', '$295 a week', '$427 under 2; $311 ages 2 to 4'],
        ['Howard County', '$313 a week', '$384 a week', '$553 under 2; $424 ages 2 to 4'],
        ['Anne Arundel County', '$308 a week', '$357 a week', '$419 under 2; $305 ages 2 to 4'],
        ['Harford County', '$276 a week', '$370 a week', '$427 under 2; $311 ages 2 to 4']
      ],
      note: `Middle prices are from the [2026 county reports by Maryland Family Network](${MFN}), which do not separate centers from home daycares. The last column is the [average weekly rate in the state scholarship program](${MD_RATES}) for centers, as of March 2026. It is set by region, so neighboring counties can share a rate. Use it as a guide to center prices, not as a quote.`
    },
    published: {
      title: 'A program that publishes its prices',
      intro: 'Most centers give a price only after you call or tour. This part-day preschool puts its prices online, and they show how much less a few mornings cost than full-time care.',
      rows: [
        { name: 'Pasadena Early Learning Center', match: /^pasadena early learning/i, url: 'https://pasadenaelc.wixsite.com/pelc', cells: ['2027–28: $320 for age 2, two mornings. $350 for age 3, two days. $475 for ages 3 and 4, three days', 'Starts at 9:00. Ends at 11:30 for age 2 and 1:00 for ages 3 and 4', 'Open house January 13, 2027; registration starts in January'] }
      ]
    },
    sections: [
      ['What the county figures mean for a family', [
        'With a baby and a 2-year-old in care, Maryland Family Network puts the bill at $568 a week in Baltimore County, $645 in Harford, $665 in Anne Arundel and $697 in Howard. In Baltimore County that is about 40% of the middle family income.',
        'Location can matter as much as the type of program. If you work in one county and live in another, get prices in both.'
      ]],
      ['Free and lower-cost preschool', [
        '**Howard County:** the [public pre-K program](https://www.hcpss.org/schools/pre-k-programs/hcpss-pre-k/) is full day and free for 4-year-olds who meet the state\'s first-priority rules. Everyone else goes on a waitlist. The [Community Action Council](https://www.hcpss.org/schools/pre-k-programs/) also runs free full-day programs for families who qualify.',
        '**Baltimore County:** children who are 4 by September 1 can be [screened for PreK4](https://www.bcps.org/curriculum/early_childhood/pre_k4) at their neighborhood elementary school, starting in March. Some schools run half days only, so ask about hours.',
        '**Other counties:** call your elementary school in early spring and ask when pre-K applications open.'
      ]],
      ['Help with the cost', [
        'Maryland\'s [Child Care Scholarship](https://marylandchild.org/child-care-scholarship/) is open to working families earning up to $94,026 for a family of three or $111,936 for a family of four. There is a waitlist, because demand is higher than the funding, and only a small number of places have been offered since July 2026. If you might qualify, apply early and do not count on it for your start date.',
        ...TAX
      ]],
      ['Find and check a program', [
        '[LOCATE: Child Care](https://marylandfamilynetwork.org/locate/) is a free state-wide referral service that lists licensed centers and home daycares. Maryland also posts inspection results for licensed programs at [CheckCCMD.org](https://www.checkccmd.org/). Read them before you tour, and ask about anything you do not understand.'
      ]]
    ],
    faqs: [
      { q: 'How much is daycare in Baltimore County, MD?', a: 'Maryland Family Network\'s 2026 report gives a middle price of $273 a week for a baby and $295 for a 2-year-old. That mixes centers and home daycares. For centers alone, the state scholarship program uses average rates of about $427 a week under age 2 and $311 for ages 2 to 4.' },
      { q: 'How much is daycare in Columbia and Howard County, MD?', a: 'Howard is the most expensive of the four counties here. The 2026 middle price is $313 a week for a baby and $384 for a 2-year-old. State scholarship rates for centers average about $553 a week under age 2 and $424 for ages 2 to 4.' },
      { q: 'Is pre-K free in Maryland?', a: 'It is free for 4-year-olds who meet the state\'s first-priority rules. Others may be offered a place if there is room. Your local school system takes the applications.' },
      { q: 'Is there a waitlist for the Maryland Child Care Scholarship?', a: 'Yes. The state says it is running with a waitlist because demand is higher than the funding available. It began offering a small number of places to waitlisted families in July 2026.' }
    ]
  }
};

const table = (head, rows) => `
      <table class="camp-table">
        <thead><tr>${head.map(h => `<th scope="col">${inline(h)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(([first, ...cells]) => `
          <tr><th scope="row">${first}</th>${cells.map((c, i) => `<td data-label="${head[i + 1]}">${c}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>`;

// Same shape as renderCampGuide: a block above the listings and one below them.
function renderDaycareGuide(citySlug, businesses, bizPath) {
  const g = GUIDES[citySlug];
  if (!g) return null;
  const published = g.published.rows.map(p => {
    const biz = p.match && businesses.find(b => p.match.test(b.name));
    const name = biz ? `<a href="${bizPath(biz)}">${inline(p.name)}</a>` : inline(p.name);
    const [price, hours, extra] = p.cells.map(inline);
    return [name, price, hours, `${extra}<br><a href="${p.url}" target="_blank" rel="noopener">Official page</a>`];
  });
  const above = `
    <div class="section guide-block" id="costs" style="padding-bottom:0;">
      <p class="jump-links"><a href="#prices">Prices</a><a href="#listings">All daycares and preschools</a><a href="#planning">Ways to pay less</a></p>
      <p class="callout">${inline(g.answer)}</p>
      <h2 id="prices">${inline(g.tableTitle)}</h2>${table(g.table.head, g.table.rows.map(r => r.map(inline)))}
      <p style="margin-top:14px;">${inline(g.table.note)} Checked on ${CHECKED}.</p>
      <h2>${inline(g.published.title)}</h2>
      <p>${inline(g.published.intro)} No program paid to be here.</p>${table(['Program', 'Price per month', 'Hours', 'Other costs and notes'], published)}
    </div>`;
  const below = `
    <div class="section guide-block" id="planning" style="padding-top:0;">
      ${g.sections.map(([h, ps]) => `<h2>${inline(h)}</h2>${ps.map(p => `<p>${inline(p)}</p>`).join('')}`).join('\n      ')}
      <h2>Questions to ask before you pay a deposit</h2>
      <ul>${QUESTIONS.map(q => `<li>${inline(q)}</li>`).join('')}</ul>
    </div>`;
  return { title: g.title, h1: g.h1, metaDesc: g.metaDesc, faqs: g.faqs, above, below, listHeading: 'All daycares and preschools' };
}

module.exports = { renderDaycareGuide };
