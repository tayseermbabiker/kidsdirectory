// Birthday party comparison for /plano|frisco/birthday-party-venues.
// Built on facts that rarely change (ages, privacy, group size, food rules), taken from
// each venue's own pages. Only one price range is given, so this needs a check about
// once a year: re-read the venue pages, then bump CHECKED.
const { inline } = require('./camps');

const CHECKED = 'December 20, 2026';
const PRICE = 'Among the venues here that publish prices, starting packages ran from about **$175 for 5 children to $425 for 18** in December 2026. Most started between $340 and $425. Weekends, extra children, food and tax push the total up.';

// key: [name pattern, what it is, ages, private or shared, group size, food, party page]
const V = {
  safari: [/^safari run/i, 'Multi-level climbing, arcade and a toddler area', 'Toddlers and up', 'Private', 'Up to 60 people, adults included', 'Order through the venue. Ask about cake', 'http://www.safarirun.com/parties/plano'],
  psmPlano: [/^play street museum - plano/i, 'Small pretend-play museum', 'Up to 8', 'Private', '18 children included', 'Bring your own food and cake', 'https://plano.playstreetmuseum.com/birthday-parties'],
  psmFrisco: [/^play street museum - frisco/i, 'Small pretend-play museum', 'Up to 8', 'Private or semi-private', '20 children included, 25 at most', 'Bring your own food and drinks', 'https://www.frisco.playstreetmuseum.com/birthday-parties'],
  playon: [/^kidz playon/i, 'Indoor playground with a decorated party room', 'Young children', 'Shared, or rent the whole place', '10 or 20 children included', 'Pizza included. Other food needs approval', 'https://kidzplayon.com/parties'],
  rock: [/^we rock the spectrum/i, 'Sensory-friendly gym for children of all abilities', 'All abilities; ask about ages', 'Shared, or closed to the public for more', 'Up to 15 children on the basic package', 'Bring your own. Nut-free building', 'https://www.werockthespectrumplano.com/birthday-parties-private-playdates/'],
  nerfies: [/^nerfies/i, 'Glow-in-the-dark foam blaster battles', '6 and up; younger with a parent', 'Shared or private arena', 'Packages for 6 to 20 players', 'Bring your own food and cake', 'https://nerfies.com/birthdays/'],
  slick: [/^slick city/i, 'Giant indoor slides and air courts', 'School age; ask about height rules', 'Shared park, reserved table or room', '10 guests included', 'Pizza and drinks sold. Ask about cake', 'https://slickcity.com/tx-plano/parties/'],
  arcade: [/^super player arcade/i, 'Arcade plus a craft to take home', '5 and up', 'Private room', 'Packages for 10 to 25 children', 'Ask the venue', 'https://superplayerarcade.com/parties.html'],
  paint: [/^paint 'n party/i, 'Ceramic painting, then a party room', 'Any age that can sit and paint', 'Private room; whole studio for a fee', 'Priced per painter', 'Bring your own food and cake', 'https://www.paintnpartyplano.com/birthdayparties'],
  crayola: [/^crayola experience/i, 'Creative play attraction', 'Young children', 'Shared attraction', 'Up to 19 guests on the starting package', 'Food costs extra. Ask about cake', 'https://www.crayolaexperience.com/plano'],
  dino: [/^dino kidz/i, 'Themed playground in Allen', 'Young children', 'Private', 'Ask the venue', 'Ask the venue', 'https://www.dinokidz-allen.com/birthday-reservations'],
  pinstack: [/^pinstack/i, 'Bowling, arcade and more, in Plano', 'Mixed ages and teens', 'Shared, with event rooms', 'Ask the venue', 'Food served on site', 'https://pinstackbowl.com/child-birthday-party-packages/'],
  tumbles: [/^tumbles frisco/i, 'Gym party run by two staff', '1 to 10', 'Private', '10 to 30 children, by package', 'Bring your own food and cake', 'https://frisco.tumbles.net/parties'],
  jungle: [/^jungle land/i, 'Mid-size playground for little ones', 'Up to 8', 'Private', '12 children included', 'Bring your own, with notice', 'https://junglelandplay.com/birthday-party'],
  peek: [/^peeknplay/i, 'Pretend-play village', 'Up to 8', 'Private', 'Ask the venue', 'Ask the venue', 'https://peeknplayarea.com/party'],
  snowy: [/^snowy fun/i, 'Snow room and inflatables in Little Elm', '1 to 12', 'Shared, private, or the whole building', '6 to 25 children; up to 70 for the whole building', 'Café on site. Ask about outside food', 'https://www.snowyfun.com/'],
  cheer: [/^cheerland/i, 'Indoor playground in Little Elm', 'Toddlers and up', 'Ask the venue', 'Ask the venue', 'No outside food or drink', 'https://cheerlandusa.com/Party'],
  urban: [/^urban air/i, 'Trampolines and adventure attractions', 'Young children to teens', 'Shared park, reserved table or room', '5 or 10 guests included', 'Chain rule: your own cake, no other food. Confirm', 'https://www.urbanair.com/texas-frisco/kids-birthday-parties/'],
  pump: [/^pump it up frisco/i, 'Giant inflatables', 'Young children to about 12', 'Private', 'Ask the venue', 'Cake or cupcakes only, plus water and dry snacks', 'https://www.pumpitupparty.com/frisco-tx/faq/'],
  kidzania: [/^kidzania/i, 'Indoor city where children try out jobs, in Frisco', '4 to 14', 'Shared attraction', 'Adults count as guests', 'Ask the venue', 'https://dallas.kidzaniausa.com/birthdayparties'],
  gameshow: [/^the game show experience/i, 'Live game show in downtown Frisco, 60 minutes', 'Best for children who read well', 'Private studio', '6 to 16 or more', 'Ask the venue', 'https://thegameshowexperience.com/']
};

const QUESTIONS = [
  'Is the whole place ours, or only the room?',
  'Do adults, babies and the birthday child count toward the number of guests?',
  'What is the total with tax, service charge and socks?',
  'How many minutes do we get in the party room, and how early can we set up?',
  'Can we bring our own cake, food and decorations?',
  'How much of the deposit do we lose if a child is ill? Can we move the date?',
  'When do you need the final number of guests?'
];

const PRICE_TIP = 'To compare two places, work out the cost per child with everything included. A $400 private party for 18 children, where you bring pizza, can cost less than a $270 package for 10 once you add eight more guests.';
const BOOK = 'Saturday afternoons fill first. Sunday mornings and weekdays are easier to get, and some venues charge less for them. Before you pay a deposit, ask whether it is refundable. Several venues here say theirs is not.';

const GUIDES = {
  plano: {
    title: 'Kids Birthday Party Places in Plano, TX: Compare by Age & Food Rules',
    h1: 'Kids Birthday Party Places in Plano, TX: Compare by Age, Privacy and Food Rules',
    metaDesc: 'Compare Plano birthday party places by age, private or shared space, group size and whether you can bring your own food and cake, plus park pavilions.',
    answer: 'For **under 8s**, look at Play Street Museum or Safari Run, which are private during your party. For **school age**, Nerfies and Slick City burn off the most energy. For a **calm group**, try Paint \'n Party. Nerfies, We Rock the Spectrum, Play Street Museum and Paint \'n Party all let you bring your own food.',
    venues: ['psmPlano', 'safari', 'dino', 'playon', 'crayola', 'rock', 'paint', 'nerfies', 'slick', 'arcade', 'pinstack'],
    sections: [
      ['What a party costs', [PRICE, PRICE_TIP]],
      ['The cheaper option: a park pavilion', [
        'The City of Plano rents [park pavilions](https://www.plano.gov/pavilion-reservations) up to nine months ahead, in two daily slots: 8 a.m. to 2 p.m. or 3 to 9 p.m. The fee depends on the size and is not refundable, and there is a $75 deposit that you get back if you follow the park rules.',
        'Want a bounce house? The city allows them only with a permit, and only at Bob Woodruff North, Hoblitzelle, Russell Creek and Windhaven Meadows parks. Arrange it at least 14 days before. Have an indoor plan for summer heat and spring storms.'
      ]],
      ['When to book', [BOOK]]
    ],
    faqs: [
      { q: 'Where can I have a toddler birthday party in Plano?', a: 'Play Street Museum is designed for children up to 8 and is private during your party. Safari Run has a toddler area and is also private. A small shared playground works too, but ask how busy it is at your time.' },
      { q: 'Which Plano party places let you bring your own food?', a: 'Play Street Museum, Nerfies, We Rock the Spectrum and Paint \'n Party say you can. We Rock the Spectrum is a nut-free building. Confirm the rules when you book, because they can change.' },
      { q: 'How much does a birthday party cost in Plano?', a: 'In December 2026, starting packages at Plano and Frisco venues that publish prices ran from about $175 for 5 children to $425 for 18. Paint \'n Party charges by the painter, which helps if the group is small.' },
      { q: 'Can I have a birthday party in a Plano park?', a: 'Yes. You can reserve a pavilion through the city up to nine months ahead. A refundable $75 deposit is added to the rental fee.' }
    ]
  },
  frisco: {
    title: 'Kids Birthday Party Places in Frisco, TX: Compare by Age & Food Rules',
    h1: 'Kids Birthday Party Places in Frisco, TX: Compare by Age, Privacy and Food Rules',
    metaDesc: 'Compare Frisco birthday party places by age, private or shared space, group size and whether you can bring your own food and cake, plus free park pavilions.',
    answer: 'For **under 8s**, Tumbles, Jungle Land, PeeknPlay and Play Street Museum can all be private. For **mixed ages**, look at Snowy Fun or KidZania. For **older children**, try Urban Air or The Game Show Experience. Tumbles, Jungle Land and Play Street Museum let you bring your own food.',
    venues: ['tumbles', 'psmFrisco', 'jungle', 'peek', 'snowy', 'cheer', 'pump', 'kidzania', 'urban', 'gameshow'],
    sections: [
      ['What a party costs', [PRICE, PRICE_TIP]],
      ['The free option: a neighborhood park', [
        'Frisco lets you use many neighborhood park pavilions free of charge, but you cannot reserve them. Send someone early to hold the tables, and have a second park in mind.',
        'To be sure of a place, [reserve a larger pavilion](https://www.friscotexas.gov/524/Park-Pavilion-Event-Reservations) at a park such as Frisco Commons or Warren. City pages show about $50 to $75 for a resident\'s half day, and double for non-residents. You can book up to six months ahead and must apply at least 14 days before. Have an indoor plan for summer heat and spring storms.'
      ]],
      ['When to book', [BOOK]]
    ],
    faqs: [
      { q: 'Where can I have a toddler birthday party in Frisco?', a: 'Tumbles runs private gym parties for ages 1 to 10. Jungle Land, PeeknPlay and Play Street Museum are made for children up to 8.' },
      { q: 'Which Frisco party places let you bring your own food?', a: 'Tumbles, Jungle Land and Play Street Museum say you can, and Jungle Land asks you to tell them first. Pump It Up allows cake or cupcakes but not other meals. CheerLand does not allow outside food or drink.' },
      { q: 'How much does a birthday party cost in Frisco?', a: 'In December 2026, starting packages at Frisco and Plano venues that publish prices ran from about $175 for 5 children to $425 for 18. Most started between $340 and $425.' },
      { q: 'Are there free places for a birthday party in Frisco?', a: 'Yes. Many neighborhood park pavilions are free and first come, first served. Larger ones can be reserved for a fee.' }
    ]
  }
};

const HEAD = ['Ages', 'Private or shared', 'Group size', 'Food'];

function renderPartyGuide(citySlug, businesses, bizPath) {
  const g = GUIDES[citySlug];
  if (!g) return null;
  const rows = g.venues.map(k => {
    const [match, what, ages, privacy, size, food, url] = V[k];
    const biz = businesses.find(b => b.city !== 'Baltimore' && match.test(b.name)); // both pages are in Texas
    if (!biz) return ''; // closed or removed from the directory
    const name = inline(biz.name.split(/ - (?:Birthday|Allen)/)[0].replace(/ Kids Birthdays and More$/, ''));
    return `
          <tr><th scope="row"><a href="${bizPath(biz)}">${name}</a><span>${inline(what)}. <a href="${url}" target="_blank" rel="noopener">Party page</a></span></th>${
            [ages, privacy, size, food].map((v, i) => `<td data-label="${HEAD[i]}">${inline(v)}</td>`).join('')}</tr>`;
  }).join('');
  const above = `
    <div class="section guide-block" id="compare" style="padding-bottom:0;">
      <p class="jump-links"><a href="#prices">Compare venues</a><a href="#listings">All party venues</a><a href="#planning">Costs, parks and booking</a></p>
      <p class="callout">${inline(g.answer)}</p>
      <h2 id="prices">Compare party places</h2>
      <p>Taken from each venue's own pages and checked on ${CHECKED}. We have not visited them, and no venue paid to be here. "Private" means no other families share the play area during your party.</p>
      <table class="camp-table party-table">
        <thead><tr><th scope="col">Venue</th>${HEAD.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>
        <tbody>${rows}
        </tbody>
      </table>
    </div>`;
  const below = `
    <div class="section guide-block" id="planning" style="padding-top:0;">
      ${g.sections.map(([h, ps]) => `<h2>${inline(h)}</h2>${ps.map(p => `<p>${inline(p)}</p>`).join('')}`).join('\n      ')}
      <h2>Questions to ask before you book</h2>
      <ul>${QUESTIONS.map(q => `<li>${inline(q)}</li>`).join('')}</ul>
    </div>`;
  return { title: g.title, h1: g.h1, metaDesc: g.metaDesc, faqs: g.faqs, above, below, listHeading: 'All birthday party venues' };
}

module.exports = { renderPartyGuide };
