// Summer 2027 planning content for /plano|frisco|baltimore/summer-camps-after-school.
// Dates and prices come from each camp's, school system's or agency's own page unless
// the text says otherwise. Re-check them and bump CHECKED when you edit this file.
const CHECKED = 'December 19, 2026';

// Text may contain **bold** and [label](https://...) links; inline() turns them into HTML.
const TAX = 'Day camp can count as a work-related expense for the federal child and dependent care credit, even a specialty camp, if your child is under 13 and you need the care so you can work. [Overnight camp does not count](https://www.irs.gov/publications/p503). The IRS lets you use up to [$3,000 of expenses for one child or $6,000 for two or more](https://www.irs.gov/taxtopics/tc602), so keep the receipt and the camp\'s tax ID.';

const TEXAS_SAFETY = 'Texas tightened its youth camp law in 2025. Camps regulated by the Department of State Health Services must now keep a detailed emergency plan and give it to parents, and must tell you if any part of the site is in a floodplain. But [many programs called "camp" are not covered](https://www.dshs.texas.gov/sites/default/files/youthcamp/pdf/youth-camp-parent-resource-4-14.pdf): those run by a college, those regulated as child care, those with no outdoor activities, and those focused on one activity such as gymnastics or music. Ask which group a camp falls into and who inspects it.';

const QUESTIONS = [
  'What are the exact start and finish times, and what does early drop-off or late pickup add per week?',
  'What does the price leave out: registration fee, lunch, field trips, T-shirt?',
  'What is refundable if plans change, and until what date?',
  'How many children are in a group, and how many adults are with them?',
  'How much of the day is outside, and what happens on very hot days or in a storm?',
  'Who gives medication, and who on site is trained in first aid and CPR?'
];

const CAMPS = {
  plano: {
    title: 'Summer Camps in Plano, TX 2027: Dates, Prices & After-School',
    h1: 'Summer Camps in Plano, TX: 2027 Dates, Prices and After-School Programs',
    metaDesc: 'Plano summer camps for 2027: when Plano ISD lets out, which camps are taking registrations, weekly prices, and local day camps compared by rating.',
    keyDates: [
      ['May 21, 2027', 'Last day of school in [Plano ISD](https://www.pisd.edu/) (early release)'],
      ['End of February', 'Last month of the lowest price at Prestonwood\'s KIDZ camp'],
      ['March 27 and May 1', 'Resident registration dates on the [City of Plano camp page](https://www.plano.gov/summer-camps): full-day camps first, then all others. Non-residents follow two days later. We could not confirm that these are the 2027 dates, so check before you rely on them'],
      ['June 7, 2027', 'Club SciKidz Dallas camps begin']
    ],
    gapNote: 'School ends on May 21, but several 2027 camps do not start until June. If you need care for working days, plan the last week of May and the first week of June before anything else.',
    camps: [
      { name: 'Club SciKidz', match: /^club scikidz dallas/i, url: 'https://www.clubscikidzdallas.com/', what: 'Science and technology camps at two Plano churches, plus Richardson, McKinney and Prosper', when: 'From June 7', price: 'See site', status: 'Registration open' },
      { name: 'Prestonwood KIDZ Summer Day Camp', url: 'https://prestonwood.org/camp/', what: 'Church day camp for children who have finished grades K to 6. Monday to Thursday 8 to 5, Friday 8 to noon', when: 'June 21–25', price: '$280 to the end of February, $305 March to May, $330 in June', status: 'Registration open' },
      { name: 'Pines Day Camp', url: 'https://www.thepines.org/daycamp/info', what: 'Catholic traveling day camp for rising grades 1 to 8, with a stop in Allen', when: 'One week per site; see the schedule', price: '$350 a week; extended day $25 before, $25 after', status: 'Registration open' },
      { name: 'Camp Skylark', match: /camp skylark, allen/i, url: 'https://www.campskylark.com/', what: 'General day camp in Allen and Richardson. Its Plano site has closed', when: '11-week summer; 2027 dates not shown', price: '$250 a week or $2,750 for the summer on its site, with no year given', status: 'Ask for 2027 terms' },
      { name: 'Plano Family YMCA', match: /plano family ymca/i, url: 'https://ymcadallas.org/daycamp/locations/plano', what: 'General day camp, 7:00 to 5:30', when: 'Not posted', price: '2026: $210 members, $235 non-members', status: '2027 details not posted' },
      { name: 'North Texas Performing Arts', match: /north texas performing/i, url: 'https://ntpa.org/camps/', what: 'Theater and film camps at Willow Bend', when: 'Not posted', price: '2026: $299 half day, $459 full day', status: '2027 details not posted' },
      { name: 'Steve & Kate\'s Camp', url: 'https://steveandkatescamp.com/plano/', what: 'Pay-by-the-day camp, 8 to 6, lunch included', when: 'Not posted', price: '2026: $118 a day', status: 'Interest list open' },
      { name: 'Kidventure', match: /^kidventure camps/i, url: 'https://kidventure.com/plano-summer-camps/', what: 'Traditional day and overnight camps', when: 'Not posted', price: 'Not posted', status: 'Not open yet' }
    ],
    sections: [
      ['How to plan the summer', [
        'Start with the weeks you must cover, then fill in the fun ones. A full-day camp such as the Y, Skylark or a city recreation center can carry most of a working summer. Theater, coding and science camps work better as one or two special weeks, because many run half days or finish mid-afternoon.',
        'If the budget is tight, look at the city recreation centers first and set a reminder for resident registration. Plano residents can register two days before everyone else.'
      ]],
      ['Is the camp licensed?', [TEXAS_SAFETY]],
      ['Can you get some of the money back?', [TAX]]
    ],
    faqs: [
      { q: 'When does school end in Plano in 2027?', a: 'Plano ISD\'s calendar gives Friday, May 21, 2027 as the last day of classes, with early release. Private schools and charter schools set their own dates.' },
      { q: 'How much does summer camp cost in Plano?', a: 'Among the camps we checked, full-day weeks run from about $210 to $460. The Plano Family YMCA charged $210 to $235 in 2026, Pines Day Camp charges $350 for 2027, and North Texas Performing Arts charged $459 for a full-day theater week in 2026. Registration fees and extended care can be extra.' },
      { q: 'When should I register for summer camp in Plano?', a: 'Some 2027 camps are already taking registrations in December. City of Plano camps open later, in spring, with residents first. Choose the weeks you cannot do without and book those as soon as registration opens.' },
      { q: 'What age can children start day camp?', a: 'Many day camps take children from about age 5 or from kindergarten. Some science and preschool camps take 4-year-olds. Ask whether your child must have finished kindergarten, because some camps require it.' }
    ]
  },

  frisco: {
    title: 'Summer Camps in Frisco, TX 2027: Dates, Prices & After-School',
    h1: 'Summer Camps in Frisco, TX: 2027 Dates, Prices and After-School Programs',
    metaDesc: 'Frisco ISD ends early in 2027, on May 14. See which Frisco summer camps are open for registration, what they cost, and how to cover the extra weeks.',
    keyDates: [
      ['January 4, 2027', 'Camp registration opens at [FSMPA](https://www.fsmfspa.com/summer-camps), a Frisco music and performing arts school'],
      ['May 14, 2027', 'Last day of school in Frisco ISD, [a week earlier than usual because of the PGA Championship](https://communityimpact.com/frisco/education/frisco-isd-to-end-school-a-week-early-in-the-2026-27-school-year/)'],
      ['Week of May 17, 2027', 'PGA Championship in Frisco. Check that any program you plan to use that week is open'],
      ['June 7, 2027', 'First theater camp week at FSMPA, and the start of Club SciKidz Dallas camps']
    ],
    gapNote: 'This is the year to plan early. Frisco ISD finishes on May 14, and some local camps do not start until June 7. That leaves about three weeks to cover, so ask child care centers and drop-in programs about late May now.',
    camps: [
      { name: 'FSMPA music and arts camps', url: 'https://www.fsmfspa.com/summer-camps', what: 'Music, art and dance day camps for ages 5 to 11, and musical theater weeks for ages 8 to 14', when: 'Theater weeks from June 7 to July 23', price: 'See site', status: 'Opens January 4' },
      { name: 'Camp Play Frisco', url: 'https://www.friscotexas.gov/1769/Camps', what: 'City day camp for ages 6 to 12, Monday to Friday, 7:30 to 6. Non-residents can join', when: 'Not confirmed', price: 'Ask the Frisco Athletic Center', status: 'You book week by week' },
      { name: 'Pines Day Camp', url: 'https://www.thepines.org/daycamp/info', what: 'Catholic traveling day camp for rising grades 1 to 8, with a stop at St. Francis of Assisi in Frisco', when: 'One week per site; see the schedule', price: '$350 a week; extended day $25 before, $25 after', status: 'Registration open' },
      { name: 'Club SciKidz', match: /^club scikidz dallas/i, url: 'https://www.clubscikidzdallas.com/', what: 'Science and technology camps. The closest sites are Prosper, Plano and McKinney', when: 'From June 7', price: 'See site', status: 'Registration open' },
      { name: 'North Texas Performing Arts', match: /north texas performing/i, url: 'https://ntpa.org/camps/', what: 'Theater camps, including full-day productions in Frisco', when: 'Not posted', price: '2026: $299 half day, $459 full day', status: '2027 details not posted' }
    ],
    sections: [
      ['How to cover the extra weeks', [
        'With school out on May 14, look at three kinds of program for the second half of the month: child care centers that take school-age children, drop-in play care, and gyms or studios that run day camps on school holidays. Ask each one the same question: "Are you open to school-age children from May 17?"',
        'Our Frisco list is small and leans toward coding, math and other academic programs. For a traditional day camp with sports and swimming, the [Plano camp page](/plano/summer-camps-after-school) has more choice a short drive south.'
      ]],
      ['Help with the cost', [
        'Frisco residents can apply to the city\'s [Play Fund](https://www.friscotexas.gov/667/Play-Fund), a need-based grant that can be used for Camp Play Frisco. Ask about it before you register.',
        TAX
      ]],
      ['Is the camp licensed?', [TEXAS_SAFETY]]
    ],
    faqs: [
      { q: 'When does Frisco ISD get out for summer in 2027?', a: 'Friday, May 14, 2027. The district moved the date about a week earlier because the PGA Championship is in Frisco the week of May 17.' },
      { q: 'Does the City of Frisco run a summer camp?', a: 'Yes. Camp Play Frisco is a weekday camp for ages 6 to 12, from 7:30 a.m. to 6 p.m. You register separately for each week, and you do not have to live in Frisco. We could not confirm the 2027 dates or prices, so ask the Frisco Athletic Center.' },
      { q: 'How much does summer camp cost in Frisco?', a: 'Of the camps we checked, Pines Day Camp is $350 a week for 2027. North Texas Performing Arts charged $299 for half days and $459 for full days in 2026. Several Frisco programs do not publish a price, so ask for the full weekly cost in writing.' },
      { q: 'Are there after-school programs in Frisco too?', a: 'Yes. The list on this page mixes camps with after-school programs, including coding, robotics and math. Ask each one whether it collects from your child\'s campus, because pickup usually covers certain schools only.' }
    ]
  },

  baltimore: {
    title: 'Summer Camps Near Baltimore, MD 2027: Dates & Prices by County',
    h1: 'Summer Camps Near Baltimore, MD: 2027 Dates, Prices and After-School Programs',
    metaDesc: 'Summer camp 2027 in Baltimore, Howard and Anne Arundel counties: registration opening dates, weekly prices, and when each school system lets out.',
    keyDates: [
      ['January 4, 2027', 'Registration opens for [Y Camp](https://ymaryland.org/camp), and for Baltimore County residents at [county Recreation and Parks](https://www.baltimorecountymd.gov/departments/recreation-and-parks/explore-recreation-and-parks-program-guide) (10 a.m.; non-residents from January 11)'],
      ['January 21, 2027', 'Registration opens for [Kids on Campus](https://www.howardcc.edu/programs-courses/continuing-education/courses/kids-on-campus/) at Howard Community College'],
      ['January 30, 2027', '[Howard County Camp Fair](https://www.howardcountymd.gov/camp-fair), 1 to 3 p.m. at North Laurel Community Center. Attendees get $5 off a county camp'],
      ['January 31, 2027', 'Last day for 10% off at Y Camp and $50 off at Park Camps'],
      ['February 2, 2027', 'Camp Wabanna registration opens at 10 a.m.'],
      ['Early February', 'Howard County Recreation camps, going by last year, when residents started on February 4. We did not find the 2027 date']
    ],
    gapNote: 'Last days of school differ by more than a week: [June 8 in Howard, June 11 in Anne Arundel, Carroll and Baltimore City, and June 17 in Baltimore and Harford counties](https://marylandpublicschools.org/about/Documents/2026-2027-School-System-Opening-Closing-Dates-A.pdf). Snow days can move them. Y Camp and J Camps start on June 21, so Howard and Anne Arundel families may need a camp that opens on June 14.',
    camps: [
      { name: 'Y Camp', match: /y in central maryland/i, url: 'https://ymaryland.org/programs/baltimorecountycamps', what: 'Day camps across the region, including Towson, Catonsville and Parkville. Extended hours, 7 to 6, cost extra', when: 'June 21 – August 20, closed July 5', price: 'Members from $351 a week in Baltimore County', status: 'Opens January 4' },
      { name: 'J Camps', match: /^j camps/i, url: 'https://jcampsbaltimore.org/dates-rates/', what: 'Day camps in Owings Mills', when: 'June 21 – August 13', price: 'See rate sheet; discounts for members and siblings', status: 'Early bird open' },
      { name: 'Padonia Summer Camps', match: /^padonia summer/i, url: 'https://padonia.com/summer-camps', what: '15 camps in Cockeysville, many with pool time. 9:30 to 3:30', when: 'See site', price: 'Traditional camp $495 a week, on sale at $395 when we checked. Morning and afternoon care $50 each', status: 'Booking open' },
      { name: 'Park Camps', url: 'https://parkschool.net/park-camps/', what: 'Day, sports and specialty camps at the Park School', when: 'June 15 – August 20', price: 'See site; $50 off by January 31', status: 'Registration open' },
      { name: 'ESF at Gilman School', match: /ESF Summer/i, url: 'https://www.esfcamps.com/gilman/', what: 'Day, sports and STEAM camps, preschool to grade 10', when: 'June 14 – August 6', price: 'See site', status: 'Ask about places' },
      { name: 'Camp Outrageous', match: /^outrageous/i, url: 'https://www.outrageouscamp.com/summer-camps', what: 'Games and outings in Maple Lawn, Howard County. 9 to 3', when: 'June 14 – August 20; check the July closure', price: '$360–$465 a week plus $55 registration', status: 'Registration open' },
      { name: 'Science Guys of Baltimore', match: /science guys/i, url: 'https://www.scienceguysofbaltimore.com/summercamp', what: 'Hands-on science weeks at city and county sites. Mostly 9 to 4', when: 'June 14 – August 20, varies by site', price: 'See site', status: 'Registration open' },
      { name: 'IDEAS Summer Camps', match: /^ideas summer/i, url: 'https://ideassummercamps.com/dates-and-tuition/', what: 'Creative and technology camps in Annapolis, from age 3½', when: 'June 14 – August 6', price: '$475 a week, extended care included', status: 'Enrolling' },
      { name: 'Camp Wabanna', match: /wabanna/i, url: 'https://www.campwabanna.org/day-camp', what: 'Christian waterside camp in Edgewater. Day camp 8:30 to 5:30, ages 5 to 13; overnight camp, ages 7 to 15', when: 'Day camp June 21 – August 12', price: 'See site', status: 'Opens February 2' },
      { name: 'Summer Sensations', match: /summer sensations/i, url: 'https://www.summersensationscamp.com/', what: 'Full-day therapeutic camp in Columbia', when: 'Three two-week sessions, June 21 – July 30', price: 'See site', status: 'Contact the camp' },
      { name: 'Girl Scout Howard County Day Camp', match: /girl scout howard/i, url: 'https://www.gshcdc.org/', what: 'One-week Girl Scout day camp run with volunteers', when: 'June 28 – July 2', price: 'See site', status: 'See site for camper registration' }
    ],
    sections: [
      ['Choosing by county', [
        '**Baltimore County:** This area has the most choice in our list, from Padonia in Cockeysville to J Camps in Owings Mills and the county\'s own recreation camps. Make a CivicRec account before January 4 so you are not filling in forms when registration opens.',
        '**Howard County:** School ends first here. The county camp guide is large, and last year many nature and sports weeks ran Monday to Thursday, some for only three hours a day, at about $150 to $350. Check the hours before you treat them as child care.',
        '**Anne Arundel County:** Choose between Annapolis specialty camps and waterside programs such as Camp Wabanna. County recreation camps are on the [Anne Arundel summer camps page](https://www.aacounty.org/services-and-programs/summer-camps).',
        '**Carroll County:** Carroll Community College expects to publish its [2027 camps in mid-January](https://www.carrollcc.edu/programs/personal-enrichment-programs/summer-camps/).'
      ]],
      ['Is the camp certified?', [
        'Maryland certifies most youth camps through the state Department of Health. Ask to see the current certificate, or contact the [state youth camp program](https://health.maryland.gov/youth-camps/) if a camp cannot show one.'
      ]],
      ['Can you get some of the money back?', [TAX]]
    ],
    faqs: [
      { q: 'When does summer camp registration open in Baltimore County for 2027?', a: 'Baltimore County Recreation and Parks opens to residents on Monday, January 4, 2027 at 10 a.m. and to non-residents on January 11. The Y in Central Maryland also opens on January 4. Several private camps are already taking registrations.' },
      { q: 'How much does summer camp cost near Baltimore?', a: 'Private day camps that publish 2027 prices mostly charge about $350 to $500 a week. Y Camp starts at $351 for members in Baltimore County, Camp Outrageous is $360 to $465 plus registration, and IDEAS in Annapolis is $475 with extended care included.' },
      { q: 'When is the last day of school in Maryland in 2027?', a: 'It depends on the county. The state list shows June 8 for Howard, June 11 for Anne Arundel, Carroll and Baltimore City, and June 17 for Baltimore and Harford counties. Snow days can change these.' },
      { q: 'Which camps start before June 21?', a: 'ESF at Gilman, Camp Outrageous and IDEAS Summer Camps list weeks from June 14, 2027, and Park Camps starts on June 15. Science Guys of Baltimore has a June 14 week in Owings Mills.' }
    ]
  }
};

const inline = text => text
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[(.+?)\]\((.+?)\)/g, (m, label, href) => `<a href="${href}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`);

// Returns the block above the listings (dates and prices) and the one below (advice).
function renderCampGuide(citySlug, businesses, bizPath) {
  const c = CAMPS[citySlug];
  if (!c) return null;
  const row = camp => {
    const biz = camp.match && businesses.find(b => camp.match.test(b.name));
    return `
          <tr>
            <th scope="row">${biz ? `<a href="${bizPath(biz)}">${inline(camp.name)}</a>` : inline(camp.name)}<span>${inline(camp.what)}</span></th>
            <td data-label="2027 dates">${inline(camp.when)}</td>
            <td data-label="Price">${inline(camp.price)}</td>
            <td data-label="Status">${inline(camp.status)}<br><a href="${camp.url}" target="_blank" rel="noopener">Official site</a></td>
          </tr>`;
  };
  const above = `
    <div class="section guide-block" id="dates" style="padding-bottom:0;">
      <p class="jump-links"><a href="#prices">2027 camps and prices</a><a href="#listings">All listings</a><a href="#planning">Planning tips</a></p>
      <h2>Dates to put in your calendar</h2>
      <dl class="key-dates">${c.keyDates.map(([d, t]) => `
        <div><dt>${inline(d)}</dt><dd>${inline(t)}</dd></div>`).join('')}
      </dl>
      <p class="callout">${inline(c.gapNote)}</p>
      <h2 id="prices">Summer 2027 camps and prices</h2>
      <p>Checked on ${CHECKED}. Camps change dates, prices and places without notice, so confirm on the official site before you pay. No camp paid to be in this table.</p>
      <table class="camp-table">
        <thead><tr><th scope="col">Camp</th><th scope="col">2027 dates</th><th scope="col">Price</th><th scope="col">Status</th></tr></thead>
        <tbody>${c.camps.map(row).join('')}
        </tbody>
      </table>
    </div>`;
  const below = `
    <div class="section guide-block" id="planning" style="padding-top:0;">
      ${c.sections.map(([h, ps]) => `<h2>${inline(h)}</h2>${ps.map(p => `<p>${inline(p)}</p>`).join('')}`).join('\n      ')}
      <h2>Questions to ask before you pay</h2>
      <ul>${QUESTIONS.map(q => `<li>${inline(q)}</li>`).join('')}</ul>
    </div>`;
  return { title: c.title, h1: c.h1, metaDesc: c.metaDesc, faqs: c.faqs, above, below, listHeading: 'All camps and after-school programs' };
}

module.exports = { renderCampGuide, inline };
