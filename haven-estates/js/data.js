// Haven Estates content. Every page renders from this module.
// Fictional brand, people, addresses and numbers. Photos: Unsplash.

export const img = (id, w = 1200, q = 78) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;
export const srcset = (id, widths = [480, 800, 1200, 1600]) => widths.map(w => `${img(id, w)} ${w}w`).join(', ');

export const office = {
  name: 'Haven Estates',
  phone: '+1 (555) 014-8820',
  tel: '+15550148820',
  email: 'hello@havenestates.co',
  offices: [
    { name: 'Old Harbour', addr: '2 Quay Street, Old Harbour, Westmere', hours: 'Monday to Saturday, 9am to 6pm', phone: '+1 (555) 014-8820', tel: '+15550148820' },
    { name: 'Marlow Bay', addr: '41 Seabright Parade, Marlow Bay, Westmere', hours: 'Tuesday to Sunday, 10am to 5pm', phone: '+1 (555) 014-8830', tel: '+15550148830' }
  ]
};

export const areas = [
  {
    id: 'marlow', name: 'Marlow Bay', median: 3.9, homes: 34, dom: 18, beach: 'On the sand', schools: '2 rated outstanding', commute: '55 min to the city',
    line: 'Beach houses and modern villas a short walk from the sand and the sailing club.',
    body: 'Marlow Bay is the long crescent of pale sand that gave the coast its reputation. The streets closest to the water, Seabright Terrace and Dune Road, hold the modern villas; further up the slope, 1930s beach houses sit behind sea-grass gardens. The sailing club runs junior classes all summer and the Saturday market fills the parade from May to October.',
    photo: '1564013799919-ab600027ffc6',
    trend: [2.1, 2.3, 2.4, 2.6, 2.9, 3.3, 3.4, 3.5, 3.6, 3.8, 3.9],
    cam: { x: 840, y: 600, z: 2.0 }, label: { x: 905, y: 494 }
  },
  {
    id: 'linden', name: 'Linden Heights', median: 4.6, homes: 29, dom: 26, beach: '8 min drive', schools: '1 rated outstanding', commute: '50 min to the city',
    line: 'Architect-built homes on large plots with long views over the bay.',
    body: 'The hills behind the bay were farmland until the 1970s, and the plots are still generous: rarely under an acre. Linden Heights is where the coast’s architects built for themselves, so expect timber, concrete and glass set into the slope, with terraces facing south-west over Marlow Bay. Quiet, private and ten minutes from everything.',
    photo: '1600607688969-a5bfcd646154',
    trend: [2.6, 2.8, 3.0, 3.1, 3.5, 4.0, 4.1, 4.2, 4.3, 4.5, 4.6],
    cam: { x: 1240, y: 380, z: 1.9 }, label: { x: 1230, y: 500 }
  },
  {
    id: 'cedar', name: 'Cedar Hollow', median: 2.1, homes: 41, dom: 15, beach: '15 min drive', schools: '3 rated outstanding', commute: '45 min to the city',
    line: 'Leafy lanes, porches and good schools. Popular with families moving from the city.',
    body: 'Cedar Hollow follows the river inland through a valley of old orchards. Shingle and clapboard houses line Orchard Lane and Chapel Lane, most with deep porches and long gardens running down to the water meadows. Three of the coast’s best primary schools are here, which is why homes rarely stay on the market for more than a fortnight.',
    photo: '1570129477492-45c003edd2be',
    trend: [1.2, 1.3, 1.3, 1.4, 1.6, 1.8, 1.9, 1.9, 2.0, 2.0, 2.1],
    cam: { x: 660, y: 220, z: 2.1 }, label: { x: 700, y: 330 }
  },
  {
    id: 'harbour', name: 'Old Harbour', median: 3.2, homes: 24, dom: 22, beach: '5 min walk', schools: '1 rated good', commute: '60 min to the city',
    line: 'Restored captains’ houses and stone estates around the historic quay.',
    body: 'Old Harbour is the oldest part of the coast: a working quay from 1790, a granite breakwater, and narrow streets of captains’ houses climbing the hill behind it. Our main office is on Quay Street. Homes here are often listed buildings, so we work closely with buyers on what can and cannot change.',
    photo: '1583608205776-bfd35f0d9f83',
    trend: [1.8, 1.9, 2.0, 2.2, 2.4, 2.7, 2.8, 2.9, 3.0, 3.1, 3.2],
    cam: { x: 360, y: 380, z: 2.3 }, label: { x: 250, y: 300 }
  }
];
export const areaById = Object.fromEntries(areas.map(a => [a.id, a]));

export const agents = [
  { id: 'clara', name: 'Clara Whitfield', role: 'Founding partner, Marlow Bay', photo: '1494790108377-be9c29b29330', tel: '+15550148821', phone: '+1 (555) 014-8821', email: 'clara@havenestates.co', since: 1998, bio: 'Clara has sold more homes on Seabright Terrace than anyone alive, and still walks every one before she values it.' },
  { id: 'daniel', name: 'Daniel Ashby', role: 'Senior agent, Linden Heights', photo: '1500648767791-00dcc994a43e', tel: '+15550148822', phone: '+1 (555) 014-8822', email: 'daniel@havenestates.co', since: 2009, bio: 'A former architectural photographer, Daniel looks after the architect-built homes in the hills.' },
  { id: 'sofia', name: 'Sofia Marchetti', role: 'Senior agent, Old Harbour', photo: '1544005313-94ddf0286df2', tel: '+15550148823', phone: '+1 (555) 014-8823', email: 'sofia@havenestates.co', since: 2012, bio: 'Sofia specialises in listed houses and knows the conservation officers by first name.' },
  { id: 'marcus', name: 'Marcus Reyes', role: 'Lettings director, Cedar Hollow', photo: '1507003211169-0a1dd7228f2d', tel: '+15550148824', phone: '+1 (555) 014-8824', email: 'marcus@havenestates.co', since: 2015, bio: 'Marcus runs our lettings, from summer houses to long family tenancies in the valley.' },
  { id: 'mei', name: 'Mei Lin Hart', role: 'Head of photography', photo: '1534528741775-53994a69daeb', tel: '+15550148825', phone: '+1 (555) 014-8825', email: 'mei@havenestates.co', since: 2017, bio: 'Mei photographs every Haven home herself, in natural light, room by room.' },
  { id: 'james', name: 'James Okafor', role: 'Sales negotiator, Marlow Bay', photo: '1519085360753-af0119f7cbe7', tel: '+15550148826', phone: '+1 (555) 014-8826', email: 'james@havenestates.co', since: 2021, bio: 'James handles offers and keeps every chain moving from agreed sale to keys.' }
];
export const agentById = Object.fromEntries(agents.map(a => [a.id, a]));

// plan: villa | house | cottage | penthouse   status: sale | rent
export const listings = [
  {
    id: 'casa-linea', name: 'Casa Linea', addr: '18 Seabright Terrace', area: 'marlow', type: 'Villa', status: 'sale', price: 6850000,
    beds: 5, baths: 6, sqft: 6420, land: '0.6 acre', built: 2019, badge: 'New listing', agent: 'clara', plan: 'villa', listed: '2026-11-21', open: 'Saturday 12 December, 11am to 1pm',
    pin: { x: 760, y: 530 },
    photos: ['1613490493576-7fde63acd811', '1600607687939-ce8a6c25118c', '1600585152220-90363fe7e115', '1616594039964-ae9021a400a0', '1600566752355-35792bedcfea', '1564078516393-cf04bd966897', '1600585154084-4e5fe7c39198'],
    summary: 'A long, low villa in white render and travertine, set behind a 25-metre reflecting pool two streets from the sand.',
    body: [
      'Casa Linea was designed in 2019 by Ines Varga Studio for a couple who wanted one thing: to see the water from every room they used. The plan is a single long bar on the ground floor, living, kitchen and the primary suite in a line, each opening through floor-to-ceiling sliding glass onto the pool terrace.',
      'Upstairs, four further bedrooms share a deep balcony shaded by the roof overhang. The house is heated and cooled by a ground-source heat pump, with solar panels hidden on the flat roof and a 14 kWh battery in the garage.',
      'Seabright Terrace is the quietest street in Marlow Bay: no through traffic, a sandy path to the beach at the end, and the sailing club a five-minute walk along the front.'
    ],
    features: ['25 m reflecting pool with automatic cover', 'Ground-source heat pump and 9 kW solar array', 'Primary suite with walk-in dressing room', 'Kitchen by Varga in oak and honed travertine', 'Double garage with EV charging', 'Five minutes on foot to the beach']
  },
  {
    id: 'cliff-house', name: 'The Cliff House', addr: '42 Cliffside Road', area: 'marlow', type: 'Villa', status: 'sale', price: 4975000,
    beds: 4, baths: 5, sqft: 4880, land: '0.4 acre', built: 2016, badge: 'Sea views', agent: 'clara', plan: 'villa', listed: '2026-10-30',
    pin: { x: 1045, y: 698 },
    photos: ['1600596542815-ffad4c1539a9', '1600585154084-4e5fe7c39198', '1600566752229-250ed79470f8', '1600573472591-ee6b68d14c68', '1600607688066-890987f18a86', '1600210491369-e753d80a41f3'],
    summary: 'Three white volumes stepped down the cliff at Marlow Point, with an infinity pool that seems to run into the bay.',
    body: [
      'The Cliff House sits on the last plot before Marlow Point, which means nothing will ever be built between it and the sea. Each of its three levels has a full-width terrace, and the pool on the lowest one is edged in glass.',
      'Inside it is calm and white: polished concrete floors with underfloor heating, oak joinery and a kitchen built around a single slab of Carrara marble. The fourth bedroom is currently used as a study with a view straight down the bay.',
      'A private path leads down the cliff to a small shingle cove that is only reachable from the house and by boat.'
    ],
    features: ['Infinity pool with glass edge', 'Private path to a shingle cove', 'Three south-west terraces', 'Underfloor heating throughout', 'Home cinema and wine room', 'Gated drive with parking for four']
  },
  {
    id: 'gum-tree-house', name: 'Gum Tree House', addr: '7 Orchard Lane', area: 'cedar', type: 'House', status: 'sale', price: 3240000,
    beds: 4, baths: 3, sqft: 3610, land: '0.5 acre', built: 2021, badge: 'Under offer', agent: 'marcus', plan: 'house', listed: '2026-09-14',
    pin: { x: 640, y: 210 },
    photos: ['1600585154340-be6161a56a0c', '1600585154363-67eb9e2e2099', '1600585153490-76fb20a32601', '1600607687920-4e2a09cf159d', '1613545325278-f24b0cae1224'],
    summary: 'A black-timber family house built around a hundred-year-old river red gum, on the quietest lane in the valley.',
    body: [
      'The owners of Gum Tree House designed it around a single tree. The living spaces wrap the old river red gum on two sides, so the kitchen, dining room and sitting room all look into its canopy, and the terrace sits in its shade.',
      'The house is clad in charred larch that needs no maintenance, with a standing-seam roof and triple glazing. Four bedrooms are upstairs, the primary with a balcony over the garden.',
      'Orchard Lane is a no-through road five minutes on foot from Cedar Hollow primary school and the river path.'
    ],
    features: ['Charred larch cladding, triple glazing', 'Open kitchen, dining and living room', 'Primary bedroom with garden balcony', 'Half an acre with a mature gum tree', 'Five minutes on foot to the primary school', 'Workshop and garden store']
  },
  {
    id: 'ridgeview', name: 'Ridgeview', addr: '120 Ridgeview Drive', area: 'linden', type: 'Villa', status: 'sale', price: 5600000,
    beds: 5, baths: 5, sqft: 5200, land: '1.2 acres', built: 2018, badge: 'New listing', agent: 'daniel', plan: 'villa', listed: '2026-11-28',
    pin: { x: 1250, y: 350 },
    photos: ['1580587771525-78b9dba3b914', '1564078516393-cf04bd966897', '1600210491369-e753d80a41f3', '1600607687644-c7171b42498f', '1552321554-5fefe8c9ef14'],
    summary: 'Cantilevered over the ridge with a double-height living room that frames the whole of Marlow Bay.',
    body: [
      'Ridgeview is the highest house in Linden Heights, and it makes the most of it. The upper floor cantilevers six metres past the pool, so the double-height living room below gets a deep, shaded view across the valley to the bay.',
      'Five bedrooms are split across two wings, which makes it work equally well for a large family or for guests who stay a while. The pool is salt-water and heated by the same air-source heat pump as the house.',
      'At dusk the whole coast lights up below the terrace. It is the house our agents drive visitors past on the way back from viewings.'
    ],
    features: ['Double-height living room facing the bay', 'Heated salt-water pool', 'Two separate bedroom wings', 'Air-source heat pump and battery', 'Over an acre of terraced garden', 'Triple garage']
  },
  {
    id: 'fernbrook', name: 'Fernbrook', addr: '9 Fernbrook Way', area: 'cedar', type: 'House', status: 'sale', price: 2180000,
    beds: 3, baths: 3, sqft: 2940, land: '0.3 acre', built: 1994, badge: 'Price reduced', agent: 'marcus', plan: 'house', listed: '2026-08-02',
    pin: { x: 720, y: 282 },
    photos: ['1568605114967-8130f3a36994', '1600210492486-724fe5c67fb0', '1484154218962-a197022b5858', '1540518614846-7eded433c457'],
    summary: 'A warm timber house at the edge of the woods, recently re-roofed and ready to move into.',
    body: [
      'Fernbrook was built in 1994 by a local joiner for his own family, and it shows in the details: the staircase, the window seats and the kitchen are all solid ash. The current owners have re-roofed it, replaced the windows and added a heat pump.',
      'Three bedrooms are upstairs, with a fourth room on the ground floor used as a snug. The garden backs straight onto the Fern Brook woods, with a gate onto the footpath that runs down to the river.',
      'The price has been reduced for a quick sale as the owners have bought their next home.'
    ],
    features: ['Solid ash joinery throughout', 'New roof and windows in 2025', 'Ground-floor snug or fourth bedroom', 'Garden gate onto the woods', 'Air-source heat pump', 'No onward chain']
  },
  {
    id: 'harbourmasters-house', name: 'Harbourmaster’s House', addr: '3 Quay Steps', area: 'harbour', type: 'House', status: 'sale', price: 3895000,
    beds: 5, baths: 4, sqft: 5480, land: '0.3 acre', built: 1838, badge: 'Open Saturday', agent: 'sofia', plan: 'house', listed: '2026-10-11', open: 'Saturday 12 December, 2pm to 4pm',
    pin: { x: 392, y: 328 },
    photos: ['1505843513577-22bb7d21e455', '1600210491892-03d54c0aaf87', '1617806118233-18e1de247200', '1631049307264-da0ec9d70304', '1600566752355-35792bedcfea'],
    summary: 'The harbourmaster’s own house from 1838, restored with care and lit up like a lantern above the quay.',
    body: [
      'For a hundred and twenty years this was where the harbourmaster lived, with a window in the tower room that looks straight down the quay to the breakwater. It is a listed building, and the restoration finished last year was done with the conservation office from the start.',
      'The original arched windows, fireplaces and stone floors have all been kept. The kitchen, bathrooms, wiring and heating are new, and the attic has become a fifth bedroom with a view over the rooftops.',
      'The walled garden is rare for Old Harbour, and big enough for a long table in summer.'
    ],
    features: ['Listed 1838 house, restored in 2025', 'Tower room overlooking the quay', 'Original fireplaces and stone floors', 'Walled garden', 'New kitchen, bathrooms and heating', 'Two minutes from our Quay Street office']
  },
  {
    id: 'orchard-house', name: 'The Orchard House', addr: '22 Orchard Lane', area: 'cedar', type: 'House', status: 'sale', price: 2950000,
    beds: 5, baths: 4, sqft: 4150, land: '1.1 acres', built: 1912, badge: 'Garden of an acre', agent: 'marcus', plan: 'house', listed: '2026-10-25',
    pin: { x: 590, y: 160 },
    photos: ['1570129477492-45c003edd2be', '1600210491892-03d54c0aaf87', '1600566753086-00f18fb6b3ea', '1615874959474-d609969a20ed', '1600489000022-c2086d79f9d4'],
    summary: 'A shingle-style family house with a wraparound porch and what is left of the valley’s first apple orchard.',
    body: [
      'The Orchard House was built in 1912 for the family who planted the valley’s first orchard, and forty of the original apple trees still fruit every autumn. The porch wraps three sides of the house and catches the sun from breakfast to supper.',
      'Inside, the rooms are generous and bright: a drawing room with arched windows, a family kitchen in deep green, and five bedrooms over two floors.',
      'It is the kind of house that stays in a family for generations. This is only the third time it has been sold.'
    ],
    features: ['Wraparound porch on three sides', 'Forty fruiting apple trees', 'Drawing room with arched windows', 'Family kitchen and boot room', 'Five bedrooms over two floors', 'Detached studio in the orchard']
  },
  {
    id: 'palmyra', name: 'Palmyra', addr: '6 Dune Road', area: 'marlow', type: 'Villa', status: 'sale', price: 3980000,
    beds: 4, baths: 4, sqft: 3900, land: '0.35 acre', built: 2008, badge: 'Steps to the beach', agent: 'james', plan: 'villa', listed: '2026-11-03',
    pin: { x: 880, y: 548 },
    photos: ['1564013799919-ab600027ffc6', '1600121848594-d8644e57abab', '1556912173-3bb406ef7e77', '1595526114035-0d45ed16cfbf', '1552321554-5fefe8c9ef14'],
    summary: 'A white beach house among palms on Dune Road, with a pool garden and a gate onto the dunes.',
    body: [
      'Palmyra is pure Marlow Bay: white walls, palms, a pool in a walled garden and a gate at the bottom that opens onto the dunes. It was built in 2008 and refurbished top to bottom in 2023.',
      'The ground floor is one long, bright room from kitchen to sitting room, with doors folding back onto the pool terrace. Four bedrooms are upstairs, two with sea views.',
      'The beach is ninety steps from the garden gate. We counted.'
    ],
    features: ['Gate onto the dunes and beach', 'Heated pool in a walled garden', 'Refurbished in 2023', 'Open-plan kitchen and living room', 'Outdoor shower and surf store', 'Two bedrooms with sea views']
  },
  {
    id: 'villa-serena', name: 'Villa Serena', addr: '2 Bay View Road', area: 'marlow', type: 'Villa', status: 'rent', price: 18500,
    beds: 5, baths: 5, sqft: 5100, land: '0.7 acre', built: 1964, badge: 'Available January', agent: 'marcus', plan: 'villa', listed: '2026-11-15',
    pin: { x: 965, y: 598 },
    photos: ['1416331108676-a22ccb276e35', '1600210491892-03d54c0aaf87', '1617806118233-18e1de247200', '1631049307264-da0ec9d70304', '1507652313519-d4e9174996dd'],
    summary: 'A 1960s Mediterranean villa with arched loggias and a pool lit for long summer evenings. Furnished, twelve-month let.',
    body: [
      'Villa Serena was built in 1964 by a ship owner who missed the Mediterranean, and it has the arches, terracotta and loggias to prove it. It is let fully furnished, with a gardener and pool maintenance included in the rent.',
      'Five bedrooms, all with their own bathrooms, are arranged around a central courtyard. The pool terrace is lit at night and looks across the bay to the lights of Old Harbour.',
      'Available from January for twelve months, with the option to extend.'
    ],
    features: ['Fully furnished', 'Gardener and pool care included', 'Five en-suite bedrooms', 'Central courtyard and loggias', 'Twelve-month let from January', 'Pets considered']
  },
  {
    id: 'seabright-11', name: 'No. 11 Seabright', addr: '11 Seabright Terrace', area: 'marlow', type: 'House', status: 'sale', price: 3450000,
    beds: 4, baths: 4, sqft: 3300, land: '0.25 acre', built: 2026, badge: 'New build', agent: 'clara', plan: 'house', listed: '2026-11-30',
    pin: { x: 822, y: 520 },
    photos: ['1600047509807-ba8f99d2cdde', '1600566753190-17f0baa2a6c3', '1600566752229-250ed79470f8', '1600607687644-c7171b42498f', '1600607688066-890987f18a86'],
    summary: 'A brand-new house in white render and copper-red cladding, finished this autumn and never lived in.',
    body: [
      'No. 11 is the first new house on Seabright Terrace in seven years. It is built to passive-house standards, so it needs almost no heating, and comes with a ten-year structural warranty.',
      'The ground floor opens to a south-facing garden; upstairs, four bedrooms include a primary suite with a dressing room and a terrace.',
      'The buyer can still choose the kitchen worktop and the bathroom tiles from the architect’s shortlist.'
    ],
    features: ['Passive-house certified', 'Ten-year structural warranty', 'Never lived in', 'Primary suite with terrace', 'Choice of finishes for the buyer', 'Two minutes to the beach path']
  },
  {
    id: 'linden-rise', name: '6 Linden Rise', addr: '6 Linden Rise', area: 'linden', type: 'House', status: 'sale', price: 4350000,
    beds: 4, baths: 4, sqft: 4100, land: '1.4 acres', built: 2015, badge: 'Architect built', agent: 'daniel', plan: 'house', listed: '2026-09-27',
    pin: { x: 1150, y: 432 },
    photos: ['1600607688969-a5bfcd646154', '1600585154526-990dced4db0d', '1600566753086-00f18fb6b3ea', '1505691938895-1758d7feb511', '1600607688066-890987f18a86'],
    summary: 'Timber and black steel beneath a huge gum tree, by the architect who lives two doors along.',
    body: [
      'Rasmus Holt designed 6 Linden Rise in 2015 as a smaller sister to his own house further up the hill. It is all about the tree: a vast lemon-scented gum whose canopy shades the living room and terrace.',
      'The plan is simple and generous, with a long kitchen and living room downstairs and four bedrooms above, each with a window seat facing the bay.',
      'The plot is just under an acre and a half, mostly native woodland with a mown path down to a fire pit.'
    ],
    features: ['Designed by Rasmus Holt', 'Glazed living room under the gum canopy', 'Window seats in every bedroom', 'Native woodland garden and fire pit', 'Solar panels and battery', 'Ten minutes to Marlow Bay']
  },
  {
    id: 'quarry-house', name: 'Quarry House', addr: '1 Quarry Lane', area: 'linden', type: 'House', status: 'rent', price: 11500,
    beds: 4, baths: 4, sqft: 3700, land: '2 acres', built: 2012, badge: 'Furnished', agent: 'marcus', plan: 'house', listed: '2026-11-08',
    pin: { x: 1335, y: 300 },
    photos: ['1600566753190-17f0baa2a6c3', '1600566753376-12c8ab7fb75b', '1600566753086-00f18fb6b3ea', '1615874959474-d609969a20ed', '1600607688066-890987f18a86'],
    summary: 'A modern timber house set into the old Linden quarry, furnished and available on a long let.',
    body: [
      'Quarry House was built into the face of the old Linden quarry in 2012, so its back wall is the rock itself, and the garden is a sheltered bowl of meadow and birch.',
      'It is let furnished, with four bedrooms, a study and a large open kitchen. The owners are working abroad and are looking for tenants for two years or more.',
      'Ideal for a family who want space and privacy within ten minutes of the beach.'
    ],
    features: ['Two-year let, furnished', 'Built into the quarry face', 'Sheltered meadow garden', 'Study and four bedrooms', 'Garden maintenance included', 'Available now']
  },
  {
    id: 'westfield-barn', name: 'Westfield Barn', addr: 'Westfield Road', area: 'linden', type: 'Estate with land', status: 'sale', price: 2980000,
    beds: 4, baths: 3, sqft: 3450, land: '12 acres', built: 1890, badge: '12 acres', agent: 'daniel', plan: 'house', listed: '2026-07-18',
    pin: { x: 1430, y: 420 },
    photos: ['1558036117-15d82a90b9b1', '1600210492486-724fe5c67fb0', '1600489000022-c2086d79f9d4', '1540518614846-7eded433c457'],
    summary: 'A timber barn conversion on twelve acres of meadow at the top of the heights, with sunsets over the whole coast.',
    body: [
      'Westfield Barn was a hay barn until 2004, when it was converted with a light touch: the timber frame is exposed throughout and the big threshing doors are now a wall of glass.',
      'There are four bedrooms, a vaulted living room and a kitchen with a wood-fired range. The twelve acres include a paddock, a small orchard and a spring-fed pond.',
      'It is the last house before the ridge, and the evening light from the terrace is the best on the coast.'
    ],
    features: ['Twelve acres of meadow and paddock', 'Exposed oak frame', 'Vaulted living room', 'Spring-fed pond and orchard', 'Stables and tack room', 'Planning consent for a guest cottage']
  },
  {
    id: 'hollow-end', name: 'Hollow End', addr: '40 Chapel Lane', area: 'cedar', type: 'House', status: 'sale', price: 1890000,
    beds: 4, baths: 2, sqft: 2700, land: '0.6 acre', built: 1926, badge: 'Needs updating', agent: 'marcus', plan: 'house', listed: '2026-10-05',
    pin: { x: 682, y: 122 },
    photos: ['1449844908441-8829872d2607', '1493809842364-78817add7ffb', '1556909114-f6e7ad7d3136', '1505691938895-1758d7feb511'],
    summary: 'A red-brick house at the very end of Chapel Lane, among pines, waiting for its next family to bring it up to date.',
    body: [
      'Hollow End has been in one family since 1952, and it is being sold for the first time in seventy years. It needs a new kitchen and bathrooms, but the bones are excellent: solid brick, a slate roof in good order and high ceilings.',
      'Four bedrooms are on the first floor, with a large attic that could become a fifth. The garden runs back into a stand of Scots pine.',
      'Priced to reflect the work needed, which is why we expect strong interest.'
    ],
    features: ['First time on the market in 70 years', 'Solid brick with slate roof', 'High ceilings and original floors', 'Attic with room for a fifth bedroom', 'Garden backing onto pines', 'End-of-lane privacy']
  },
  {
    id: 'chapel-cottage', name: 'Chapel Cottage', addr: '3 Chapel Lane', area: 'cedar', type: 'Cottage', status: 'rent', price: 5400,
    beds: 3, baths: 2, sqft: 1780, land: '0.2 acre', built: 1880, badge: 'Pets welcome', agent: 'marcus', plan: 'cottage', listed: '2026-11-19',
    pin: { x: 760, y: 200 },
    photos: ['1576941089067-2de3c901e126', '1502005229762-cf1b2da7c5d6', '1556912173-3bb406ef7e77', '1615874959474-d609969a20ed'],
    summary: 'A white clapboard cottage with a red roof beside the old chapel, let unfurnished on a long tenancy.',
    body: [
      'Chapel Cottage is the picture-book house at the top of Chapel Lane, with a red tin roof, white clapboard and a front garden full of roses.',
      'It has been completely redecorated for new tenants: three bedrooms, a family bathroom and shower room, a country kitchen and a sitting room with a wood burner.',
      'The primary school is a four-minute walk. Pets are welcome.'
    ],
    features: ['Unfurnished, long let', 'Wood burner in the sitting room', 'Rose garden and back lawn', 'Four minutes to the primary school', 'Pets welcome', 'Off-street parking for two']
  },
  {
    id: 'lookout-cottage', name: 'Lookout Cottage', addr: 'West Head', area: 'harbour', type: 'Cottage', status: 'rent', price: 6800,
    beds: 2, baths: 1, sqft: 1150, land: '0.5 acre', built: 1902, badge: 'Clifftop', agent: 'sofia', plan: 'cottage', listed: '2026-10-20',
    pin: { x: 205, y: 362 },
    photos: ['1518780664697-55e3ad937233', '1600210492486-724fe5c67fb0', '1484154218962-a197022b5858', '1505691938895-1758d7feb511'],
    summary: 'The old coastguard lookout on West Head, now a two-bedroom cottage with nothing but sea in front of it.',
    body: [
      'Lookout Cottage was built for the coastguard in 1902 and sits alone on the grass of West Head, a fifteen-minute walk from the quay.',
      'It has two bedrooms, a sitting room with a window seat facing west and a small kitchen. It is let furnished, ideally to a tenant who loves weather.',
      'Twelve-month let. The coastal path passes the gate.'
    ],
    features: ['Clifftop setting on West Head', 'Let furnished', 'West-facing window seat', 'Coastal path at the gate', 'Fifteen minutes on foot to the quay', 'Twelve-month let']
  },
  {
    id: 'quay-penthouse', name: 'The Quay Penthouse', addr: '2 Quay Street, top floor', area: 'harbour', type: 'Penthouse', status: 'sale', price: 2650000,
    beds: 3, baths: 3, sqft: 2300, land: 'Roof terrace', built: 2022, badge: 'Roof terrace', agent: 'sofia', plan: 'penthouse', listed: '2026-11-12',
    pin: { x: 440, y: 352 },
    photos: ['1600573472550-8090b5e0745e', '1600585154526-990dced4db0d', '1600566752229-250ed79470f8', '1600607687644-c7171b42498f', '1600607688066-890987f18a86'],
    summary: 'The top floor of the converted harbour warehouse, with a glass stair to a private roof terrace over the quay.',
    body: [
      'When the old harbour warehouse was converted in 2022, the top floor was kept as a single penthouse. It runs the full length of the building, with windows on three sides and a glass stair to a roof terrace with a plunge pool.',
      'Three bedrooms, three bathrooms, and a living and dining room of over 600 square feet. Lift access, two parking spaces and a store in the basement.',
      'Our main office is downstairs, so viewings can be arranged at short notice.'
    ],
    features: ['Private roof terrace with plunge pool', 'Windows on three sides', 'Lift and two parking spaces', 'Underfloor heating', 'Service charge $640 a month', 'Above our Quay Street office']
  },
  {
    id: 'rosemary-cottage', name: 'Rosemary Cottage', addr: '14 Harbour Row', area: 'harbour', type: 'Cottage', status: 'sale', price: 1420000,
    beds: 2, baths: 1, sqft: 1240, land: 'Cottage garden', built: 1790, badge: 'Listed', agent: 'sofia', plan: 'cottage', listed: '2026-09-09',
    pin: { x: 345, y: 318 },
    photos: ['1588880331179-bc9b93a8cb5e', '1600210491892-03d54c0aaf87', '1556909114-f6e7ad7d3136', '1595526114035-0d45ed16cfbf'],
    summary: 'A stone fisherman’s cottage from 1790 with a deep, flower-filled garden, two lanes back from the quay.',
    body: [
      'Rosemary Cottage is one of the original fishermen’s cottages on Harbour Row, built of granite from the breakwater quarry. It has thick walls, low beams and an inglenook fireplace.',
      'Two bedrooms are upstairs under the eaves; downstairs there is a sitting room, a kitchen with a stone floor and a garden room added in the 1990s.',
      'The garden is the surprise: long, sheltered and planted with roses, lavender and of course rosemary.'
    ],
    features: ['Granite cottage from 1790', 'Inglenook fireplace', 'Long sheltered garden', 'Garden room', 'Two lanes from the quay', 'Grade II listed']
  }
];
export const listingById = Object.fromEntries(listings.map(l => [l.id, l]));

export const sold = [
  ['14 Harbour Row', 'Old Harbour', 3120000, 12], ['The Boathouse', 'Marlow Bay', 5450000, 9], ['6 Linden Rise', 'Linden Heights', 4280000, 21],
  ['Wren Cottage', 'Cedar Hollow', 1640000, 6], ['22 Seabright Terrace', 'Marlow Bay', 7900000, 31], ['Quarry Lodge', 'Linden Heights', 3760000, 18],
  ['5 Chapel Lane', 'Cedar Hollow', 2350000, 11], ['Pilot’s Lodge', 'Old Harbour', 2980000, 15]
];

export const testimonials = [
  { quote: 'Clara found us a buyer before the house was even listed, and somehow made the whole move feel calm. We would use Haven again without a second thought.', name: 'Hannah and Tom Ellery', context: 'Sold 11 Seabright Terrace, Marlow Bay', stat: 'Agreed in 9 days at 101% of asking', photo: '1438761681033-6461ffad8d80' },
  { quote: 'Our house is listed, and every other agent wanted to talk about the problems. Sofia talked about the light in the tower room, and that is what sold it.', name: 'Robert Ames', context: 'Sold Pilot’s Lodge, Old Harbour', stat: 'Agreed in 15 days at 99% of asking', photo: '1472099645785-5658abf4ff4e' },
  { quote: 'We were buying from abroad. Daniel filmed every room on a call, measured the windows for us and was waiting at the door with the keys.', name: 'Priya and Arjun Mehta', context: 'Bought Quarry Lodge, Linden Heights', stat: 'Bought without a first visit', photo: null }
];

export const timeline = [
  { year: 1986, title: 'A desk on Quay Street', text: 'Clara’s father, Edward Whitfield, opens a one-room office above the chandlery in Old Harbour.' },
  { year: 1994, title: 'Marlow Bay office', text: 'The second office opens on Seabright Parade as the bay’s beach houses start to change hands.' },
  { year: 2003, title: 'Our own photographers', text: 'We stop using stock photos and hire a photographer. Every home has been shot in-house since.' },
  { year: 2011, title: 'Lettings', text: 'Marcus Reyes joins to build a lettings team for the valley and the summer coast.' },
  { year: 2019, title: 'Clara takes over', text: 'Edward retires to Cedar Hollow. Clara becomes managing partner, with Daniel and Sofia as partners.' },
  { year: 2026, title: 'Forty years', text: '312 homes sold last year, fourteen people, and still the same desk by the window on Quay Street.' }
];

export const process = [
  { title: 'Valuation', text: 'A senior agent walks your home with you and gives you a written valuation within 48 hours, with the evidence behind it.' },
  { title: 'Photography and plans', text: 'Mei’s team photographs every room in natural light and draws a measured floor plan. Usually done in one day.' },
  { title: 'Private preview', text: 'Before going public, we show your home to the buyers already registered with us. One in three of our sales is agreed here.' },
  { title: 'Launch and viewings', text: 'Your home goes live here and on the major portals, with accompanied viewings six days a week.' },
  { title: 'Offer to keys', text: 'James negotiates, then chases solicitors, surveyors and the chain every week until you hand over the keys.' }
];

export const faq = [
  { q: 'What do you charge to sell a home?', a: '1.5% of the sale price plus tax, paid only when the sale completes. Photography, floor plans, the film and the launch are all included. There is no fee if your home does not sell.' },
  { q: 'How long does a valuation take?', a: 'About an hour in your home. You will have a written valuation, with the comparable sales we used, within 48 hours.' },
  { q: 'Do you handle rentals?', a: 'Yes. Marcus runs our lettings team, covering long lets in Cedar Hollow and Linden Heights and furnished homes in Marlow Bay. Full management is 10% of the monthly rent.' },
  { q: 'Can I view a home on a video call?', a: 'Yes. Choose a video viewing when you book and your agent will walk you through every room live, answering questions as you go.' },
  { q: 'Do you sell homes outside the four neighbourhoods?', a: 'Occasionally, along the coast road and in the farmland behind the heights. Call us and we will tell you honestly whether we are the right agent.' },
  { q: 'Are your listings on the big portals?', a: 'Yes, after a short private preview for buyers already registered with us. About one in three of our homes sells during that preview.' }
];

export const fmtMoney = n => '$' + Math.round(n).toLocaleString('en-US');
export const fmtPrice = l => l.status === 'rent' ? `${fmtMoney(l.price)}<small> / month</small>` : fmtMoney(l.price);
export const fmtPriceText = l => l.status === 'rent' ? `${fmtMoney(l.price)} a month` : fmtMoney(l.price);
export const fmtShort = n => n >= 1e6 ? '$' + (n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 2).replace(/\.?0+$/, '') + 'M' : '$' + Math.round(n / 1000) + 'k';
