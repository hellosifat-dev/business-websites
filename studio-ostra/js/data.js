// Studio Ostra: all site content lives here and is rendered into the pages.
// Brand, people and projects are fictional. Photos: Unsplash.

export const img = (id, w = 1200, q = 80, h) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=${q}`;
export const srcset = (id, widths = [480, 800, 1200, 1600], q = 80) =>
  widths.map(w => `${img(id, w, q)} ${w}w`).join(', ');

export const studio = {
  name: 'Studio Ostra',
  legal: 'Studio Ostra Arquitetura, Lda.',
  email: 'office@studio-ostra.com',
  phone: '+351 220 140 229',
  phoneHref: 'tel:+351220140229',
  nyPhone: '+1 (555) 014-2290',
  nyPhoneHref: 'tel:+15550142290',
  porto: ['Rua do Almada 214', '4050-031 Porto, Portugal'],
  ny: ['88 Bond Street, 4F', 'Brooklyn, NY 11217'],
  hours: 'Mon – Fri, 9:00 – 18:00'
};

export const types = ['House', 'Interior', 'Workplace', 'Cultural', 'Housing'];

export const projects = [
  {
    id: 'casa-lume', name: 'Casa Lume', type: 'House', city: 'Douro Valley', country: 'PT',
    coords: '41.16° N, 7.79° W', year: 2024, status: 'Completed', area: 310, site: 4200, storeys: 2,
    budget: '€0.9 – 1.2M', client: 'Marta & João Pinheiro', lead: 'Inês Valadares',
    team: ['Inês Valadares', 'Rui Amaral', 'Lena Okafor'], engineer: 'Atlântico Estruturas', builder: 'Construções Vale do Tua',
    summary: 'A timber and glass house set under a single old eucalyptus, oriented to the terraces of the valley.',
    body: [
      'The site is a former vineyard terrace above the river, with one eucalyptus the owners refused to lose. The house is planned around the tree: a long living wing runs east to west on the terrace edge, and a smaller wing of bedrooms folds back to form a sheltered courtyard on the north side.',
      'Every opening was placed after a year-long sun study. The south glazing sits behind a 1.4 m eave that keeps the July sun off the floor and lets the December sun reach the back wall. A clerestory over the kitchen brings morning light to the middle of the plan.',
      'Structure is cross-laminated pine on a granite plinth built from stone found during the excavation. Inside there are only four materials: lime, oak, granite and blackened steel, each left as it is, so the house can be repaired by local trades for the next hundred years.'
    ],
    quote: { text: 'We asked for a house that would still feel right when we are seventy. Two winters in, it already does.', by: 'Marta Pinheiro', role: 'Client' },
    hero: '1600585154340-be6161a56a0c', heroAlt: 'Casa Lume at dusk: a timber and glass house glowing beneath a large eucalyptus',
    gallery: [
      ['1600607687939-ce8a6c25118c', 'Living room with an oak wall and floor-to-ceiling glass'],
      ['1600585152220-90363fe7e115', 'Kitchen with white stone counter and oak stools'],
      ['1600566752355-35792bedcfea', 'Bathroom with a freestanding tub under the clerestory']
    ],
    materials: ['lime', 'oak', 'granite', 'blackened-steel'],
    stages: [['Listen', '2020-09', '2020-10'], ['Survey & sketch', '2020-11', '2021-02'], ['Detail & permit', '2021-03', '2021-10'], ['Build & hand over', '2021-11', '2024-01']],
    section: { storeys: 2, roof: 'flat' },
    plan: {
      w: 20, h: 11, ext: [[0, 0], [20, 0], [20, 11], [9, 11], [9, 7], [0, 7]],
      rooms: [['Study', 0, 0, 6, 4], ['Hall', 0, 4, 6, 3], ['Kitchen', 6, 0, 6, 5], ['Pantry', 6, 5, 3, 2], ['Living', 12, 0, 8, 7], ['Dining', 9, 7, 11, 4]],
      labels: [['Study', 3, 2, 24], ['Hall', 3, 6.1, 18], ['Kitchen', 9, 3.6, 30], ['Pantry', 7.5, 6.1, 6], ['Living', 16, 4.6, 56], ['Dining', 14.5, 9.6, 44], ['Courtyard', 4.5, 9.2, 0]],
      open: [[12, 3, 12, 7], [12, 7, 20, 7], [9, 7, 12, 7]],
      win: [[10.5, 11, 19, 11], [9, 7.6, 9, 10.4], [1.2, 7, 4.8, 7], [7, 0, 11, 0], [1, 0, 5, 0], [20, 1.2, 20, 5.8], [0, 1, 0, 3], [13.5, 0, 18.5, 0]],
      doors: [[0, 4.6, 1.1, 90, 1], [4.2, 4, 0.9, 0, -1], [6, 5.3, 0.9, 90, -1], [7.1, 5, 0.8, 0, 1]],
      furn: [['r', 7.4, 1.9, 3.6, 1], ['r', 6.2, 0.2, 5.6, 0.6], ['r', 10.6, 8.1, 4.2, 1.3], ['r', 14.6, 3.1, 3.8, 1], ['c', 16.5, 5.2, 0.7], ['r', 0.4, 0.4, 2.6, 0.8], ['r', 15.5, 0.3, 4.2, 0.5]],
      stair: [1.4, 4.4, 3.6, 1.1, 9],
      sun: [[10.5, 11, 19, 11, 17.2, 8.2, 9.1, 8.2]]
    }
  },
  {
    id: 'atelier-breu', name: 'Atelier Breu', type: 'House', city: 'Porto', country: 'PT',
    coords: '41.15° N, 8.61° W', year: 2023, status: 'Completed', area: 240, site: 610, storeys: 2,
    budget: '€0.6 – 0.8M', client: 'Private client, ceramicist', lead: 'Tomas Reiner',
    team: ['Tomas Reiner', 'Sofia Brandão'], engineer: 'Atlântico Estruturas', builder: 'Irmãos Moura',
    summary: 'A black-clad house and pottery studio on a narrow Porto plot, with a raised timber box for the kiln room.',
    body: [
      'The client throws pots on the ground floor and lives above. The brief was one line long: a studio that can get dirty and a home that never does. We split the plot in two with a planted courtyard so clay dust and quiet rooms never share a door.',
      'The street façade is charred larch, a traditional finish that needs no paint for decades. Above it, a box of untreated pine holds the kiln room and vents its heat through a slatted screen that glows on firing nights.',
      'Inside, the studio has a polished concrete floor with drains, and the house above has wide oak boards. The stair between them is a single folded steel plate.'
    ],
    quote: { text: 'The light in the studio is steady all day. I stopped needing lamps to judge a glaze.', by: 'Helena Rocha', role: 'Client and ceramicist' },
    hero: '1600566753190-17f0baa2a6c3', heroAlt: 'Atelier Breu: a black-clad house with a raised timber volume',
    gallery: [
      ['1600585154526-990dced4db0d', 'Dark façade with a slatted timber screen lit from inside'],
      ['1600566753376-12c8ab7fb75b', 'The timber kiln box seen from the street at night'],
      ['1586023492125-27b2c045efd7', 'A yellow reading chair beside a white wall in the living room']
    ],
    materials: ['blackened-steel', 'oak', 'lime'],
    stages: [['Listen', '2020-02', '2020-03'], ['Survey & sketch', '2020-04', '2020-07'], ['Detail & permit', '2020-08', '2021-04'], ['Build & hand over', '2021-06', '2023-03']],
    section: { storeys: 2, roof: 'pitched' },
    plan: { w: 16, h: 10, rooms: [['Studio', 0, 0, 7, 10], ['Living', 7, 0, 9, 6], ['Kitchen', 7, 6, 5, 4], ['Store', 12, 6, 4, 4]] }
  },
  {
    id: 'escada-branca', name: 'Escada Branca', type: 'Interior', city: 'Lisbon', country: 'PT',
    coords: '38.72° N, 9.14° W', year: 2023, status: 'Completed', area: 165, site: null, storeys: 2,
    budget: '€0.3 – 0.4M', client: 'Private client', lead: 'Inês Valadares',
    team: ['Inês Valadares', 'Daniel Ferraz'], engineer: 'Lisboa Reabilitação', builder: 'Obra Fina',
    summary: 'A duplex in an 1890s Lisbon building, opened up around a new oak and steel stair.',
    body: [
      'Two dark floors of a Pombaline-era building were joined into one home. We removed a century of partitions, kept the original tabique walls where they carried load, and cut a double-height hall through the middle.',
      'The stair is the room. Forty-two oak treads hang from a steel balustrade fixed only at top and bottom, so the hall below stays open and the light from the roof lantern falls all the way to the entrance floor.',
      'Everything else is white lime and pale oak, so the old ceiling mouldings and the stair are the only things you notice.'
    ],
    quote: { text: 'Guests always ask who made the stair. We tell them it took longer to draw than to build.', by: 'André Sequeira', role: 'Client' },
    hero: '1502005229762-cf1b2da7c5d6', heroAlt: 'Escada Branca: a white double-height stair hall with oak treads',
    gallery: [
      ['1600566753086-00f18fb6b3ea', 'Open-plan floor with a timber stair and full-height windows'],
      ['1600607686527-6fb886090705', 'Oak and white kitchen with black pendant lights'],
      ['1513694203232-719a280e022f', 'Quiet sitting room with a dark sofa and dried grasses']
    ],
    materials: ['oak', 'lime', 'lioz', 'blackened-steel'],
    stages: [['Listen', '2021-05', '2021-06'], ['Survey & sketch', '2021-07', '2021-09'], ['Detail & permit', '2021-10', '2022-03'], ['Build & hand over', '2022-04', '2023-02']],
    section: { storeys: 2, roof: 'flat' },
    plan: { w: 18, h: 9, rooms: [['Stair hall', 0, 0, 5, 9], ['Living', 5, 0, 8, 5.5], ['Kitchen', 5, 5.5, 5, 3.5], ['Bath', 10, 5.5, 3, 3.5], ['Bedroom', 13, 0, 5, 5.5], ['Dressing', 13, 5.5, 5, 3.5]] }
  },
  {
    id: 'onda-pavilion', name: 'Onda Pavilion', type: 'Cultural', city: 'Matosinhos', country: 'PT',
    coords: '41.18° N, 8.69° W', year: 2022, status: 'Completed', area: 880, site: 3100, storeys: 1,
    budget: '€2.4 – 2.8M', client: 'Câmara Municipal de Matosinhos (fictional commission)', lead: 'Tomas Reiner',
    team: ['Tomas Reiner', 'Inês Valadares', 'Rui Amaral', 'Mei Tanaka'], engineer: 'Ove Norte Engenharia', builder: 'Cerâmica & Obra',
    summary: 'A seafront exhibition pavilion wrapped in curved terracotta fins that filter the Atlantic light.',
    body: [
      'A single gallery space under a shallow vault, for exhibitions about the fishing town it faces. The brief asked for daylight without glare and a building that could stand salt spray for fifty years.',
      'The answer was clay. Eleven hundred extruded terracotta fins, each set at a slightly different angle, turn the low western sun into soft bands across the gallery floor. From the beach they read as a wave; from inside, as a quiet screen.',
      'The fins were fired in Coimbra and fixed to a galvanised frame with stainless clips, so any broken piece can be replaced by hand.'
    ],
    quote: { text: 'Artists ask to show here because the light changes their work every hour.', by: 'Clara Nogueira', role: 'Curator, Onda Pavilion' },
    hero: '1486718448742-163732cd1544', heroAlt: 'Onda Pavilion: curving terracotta fins against a blue sky',
    gallery: [
      ['1518005020951-eccb494ad742', 'Curving white bands of the pavilion roof seen from below'],
      ['1487958449943-2429e8be8625', 'Angular white façade with a glazed base'],
      ['1431576901776-e539bd916ba2', 'Upward view of a glazed frame reflecting warm evening light']
    ],
    materials: ['terracotta', 'corten', 'lioz'],
    stages: [['Listen', '2018-10', '2018-12'], ['Survey & sketch', '2019-01', '2019-06'], ['Detail & permit', '2019-07', '2020-06'], ['Build & hand over', '2020-09', '2022-05']],
    section: { storeys: 1, roof: 'vault' },
    plan: { w: 30, h: 18, rooms: [['Gallery', 0, 0, 18, 18], ['Foyer', 18, 0, 12, 8], ['Café', 18, 8, 7, 10], ['Store', 25, 8, 5, 4], ['WC', 25, 12, 5, 6]] }
  },
  {
    id: 'sala-calma', name: 'Sala Calma', type: 'Interior', city: 'Braga', country: 'PT',
    coords: '41.55° N, 8.42° W', year: 2022, status: 'Completed', area: 120, site: null, storeys: 1,
    budget: '€0.15 – 0.2M', client: 'Private client', lead: 'Sofia Brandão',
    team: ['Sofia Brandão', 'Lena Okafor'], engineer: '—', builder: 'Oficina Minho',
    summary: 'A 1970s apartment reworked into three calm rooms, with a new clerestory borrowed from the corridor.',
    body: [
      'The owners work from home and wanted a living room that would not feel like an office at six o’clock. We moved the desk into a cabinet that closes, and every storage wall became flush oak panels with no visible handles.',
      'A high window cut between the corridor and the bedroom lets morning light into a room that faced a light well. Floors are local chestnut, walls a warm lime with a little ochre in it.'
    ],
    quote: { text: 'At six we close the desk and the room changes. That was the whole point.', by: 'Beatriz Lobo', role: 'Client' },
    hero: '1618221195710-dd6b41faaea6', heroAlt: 'Sala Calma: a calm living room in warm neutrals with a clerestory window',
    gallery: [
      ['1493809842364-78817add7ffb', 'Living room with a blue sofa and herringbone floor'],
      ['1600210491892-03d54c0aaf87', 'Arched windows above a white fireplace']
    ],
    materials: ['chestnut', 'lime', 'linen'],
    stages: [['Listen', '2021-03', '2021-03'], ['Survey & sketch', '2021-04', '2021-05'], ['Detail & permit', '2021-06', '2021-08'], ['Build & hand over', '2021-09', '2022-02']],
    section: { storeys: 1, roof: 'flat' },
    plan: { w: 13, h: 9, rooms: [['Living', 0, 0, 7, 9], ['Kitchen', 7, 0, 6, 4.5], ['Bedroom', 7, 4.5, 6, 4.5]] }
  },
  {
    id: 'villa-cal', name: 'Villa Cal', type: 'House', city: 'Algarve', country: 'PT',
    coords: '37.09° N, 8.25° W', year: 2021, status: 'Completed', area: 290, site: 5600, storeys: 1,
    budget: '€1.1 – 1.4M', client: 'Family holiday house', lead: 'Inês Valadares',
    team: ['Inês Valadares', 'Rui Amaral', 'Daniel Ferraz'], engineer: 'Sul Estruturas', builder: 'Construtora Barlavento',
    summary: 'A single-storey holiday house in lime render, stretched along a pool and a line of carob trees.',
    body: [
      'The Algarve light is hard. Villa Cal answers it with thick lime walls, deep reveals and a long shaded loggia that runs the full length of the pool.',
      'Every room opens to the loggia and to a planted court behind, so a breeze always crosses the house. There is no air conditioning; in August the inside is eight degrees cooler than the terrace.',
      'The render was mixed on site with local sand and slaked lime, and painted twice a year with limewash, as the old houses of the coast are.'
    ],
    quote: { text: 'Our children call it the white house that is always cool. That is the best review.', by: 'Pedro Galvão', role: 'Client' },
    hero: '1512917774080-9991f1c4c750', heroAlt: 'Villa Cal: a white lime-rendered villa with a pool',
    gallery: [
      ['1600573472550-8090b5e0745e', 'Floating stair and full-height glazing opening to the pool'],
      ['1600596542815-ffad4c1539a9', 'White house with a long pool under a blue sky']
    ],
    materials: ['lime', 'terracotta', 'lioz', 'linen'],
    stages: [['Listen', '2018-04', '2018-05'], ['Survey & sketch', '2018-06', '2018-09'], ['Detail & permit', '2018-10', '2019-07'], ['Build & hand over', '2019-09', '2021-05']],
    section: { storeys: 1, roof: 'flat' },
    plan: { w: 24, h: 10, rooms: [['Living', 0, 0, 10, 10], ['Kitchen', 10, 0, 5, 5], ['Dining', 10, 5, 5, 5], ['Bedroom', 15, 0, 9, 5], ['Bedroom', 15, 5, 4.5, 5], ['Bedroom', 19.5, 5, 4.5, 5]] }
  },
  {
    id: 'quarto-norte', name: 'Quarto Norte', type: 'Interior', city: 'Porto', country: 'PT',
    coords: '41.15° N, 8.62° W', year: 2021, status: 'Completed', area: 95, site: null, storeys: 1,
    budget: '€0.1 – 0.15M', client: 'Private client', lead: 'Sofia Brandão',
    team: ['Sofia Brandão'], engineer: '—', builder: 'Irmãos Moura',
    summary: 'A north-facing flat made bright with pale surfaces, a mirrored reveal and one dark sofa.',
    body: [
      'Ninety-five square metres facing north onto a narrow street. We could not add light, so we made the most of what arrives: white limewash, pale oak floors and window reveals lined in polished plaster that throw the sky deeper into the room.',
      'Storage runs along one wall in a single run of joinery. The bedroom door slides into it and disappears.'
    ],
    quote: { text: 'It was the darkest flat on the street. Now people ask if we moved.', by: 'Tiago Maia', role: 'Client' },
    hero: '1513694203232-719a280e022f', heroAlt: 'Quarto Norte: a minimal white room with a dark sofa, dried grasses and a floor lamp',
    gallery: [
      ['1522708323590-d24dbb6b0267', 'Bright open-plan room with a red chair and pale floor'],
      ['1600210492486-724fe5c67fb0', 'Bright living room with a leather sofa and gallery wall']
    ],
    materials: ['oak', 'lime', 'linen'],
    stages: [['Listen', '2020-06', '2020-06'], ['Survey & sketch', '2020-07', '2020-08'], ['Detail & permit', '2020-09', '2020-11'], ['Build & hand over', '2020-12', '2021-04']],
    section: { storeys: 1, roof: 'flat' },
    plan: { w: 12, h: 8, rooms: [['Living', 0, 0, 6, 8], ['Kitchen', 6, 0, 6, 3.5], ['Bedroom', 6, 3.5, 4, 4.5], ['Bath', 10, 3.5, 2, 4.5]] }
  },
  {
    id: 'hudson-loft', name: 'Hudson Loft', type: 'Interior', city: 'New York', country: 'US',
    coords: '40.72° N, 74.01° W', year: 2020, status: 'Completed', area: 210, site: null, storeys: 1,
    budget: '$0.8 – 1.0M', client: 'Private client', lead: 'Tomas Reiner',
    team: ['Tomas Reiner', 'Mei Tanaka'], engineer: 'Bond & Pike Engineers', builder: 'Hollis Interiors',
    summary: 'A former printworks floor in TriBeCa, kept raw and divided only by a run of oak library shelving.',
    body: [
      'The loft came with cast-iron columns, a timber ceiling and eight tall windows. We added almost nothing: one long oak wall of shelves that holds the owners’ books, hides the services and separates the bedroom without a door.',
      'The original floor boards were lifted, numbered, sanded and relaid over new underfloor heating. The kitchen is a single block of honed limestone, shipped from Portugal.'
    ],
    quote: { text: 'They talked us out of half our wish list, and we have never missed any of it.', by: 'Rachel and Dev Anand', role: 'Clients' },
    hero: '1600210492486-724fe5c67fb0', heroAlt: 'Hudson Loft: a bright living room with a leather sofa and gallery wall',
    gallery: [
      ['1600607687939-ce8a6c25118c', 'Open living space with grey sofa and oak wall'],
      ['1484154218962-a197022b5858', 'Kitchen with white cabinets and black stools']
    ],
    materials: ['oak', 'lioz', 'blackened-steel'],
    stages: [['Listen', '2018-11', '2018-12'], ['Survey & sketch', '2019-01', '2019-03'], ['Detail & permit', '2019-04', '2019-08'], ['Build & hand over', '2019-09', '2020-06']],
    section: { storeys: 1, roof: 'flat' },
    plan: { w: 24, h: 9, rooms: [['Living', 0, 0, 12, 9], ['Kitchen', 12, 0, 6, 4.5], ['Library', 12, 4.5, 6, 4.5], ['Bedroom', 18, 0, 6, 6], ['Bath', 18, 6, 6, 3]] }
  },
  {
    id: 'casa-ferro', name: 'Casa Ferro', type: 'House', city: 'Guimarães', country: 'PT',
    coords: '41.44° N, 8.29° W', year: 2026, status: 'On site', area: 260, site: 1800, storeys: 2,
    budget: '€0.8 – 1.0M', client: 'Private client', lead: 'Inês Valadares',
    team: ['Inês Valadares', 'Lena Okafor', 'Daniel Ferraz'], engineer: 'Atlântico Estruturas', builder: 'Construções Vale do Tua',
    summary: 'A white house with a weathering-steel upper volume, now on site above the old town.',
    body: [
      'A family house on a sloping orchard. The ground floor is built into the hill in white render; the bedrooms sit above in a box of weathering steel that will turn from orange to deep brown over its first five years.',
      'The steel box cantilevers four metres over the terrace, giving a covered outdoor room for summer. The frame went up in March 2026 and the house will be finished in the autumn.'
    ],
    quote: { text: 'Every Friday we drive past just to see how much darker the steel has gone.', by: 'Nuno Teixeira', role: 'Client' },
    hero: '1600047509807-ba8f99d2cdde', heroAlt: 'Casa Ferro: a white house with a weathering-steel upper volume',
    gallery: [
      ['1494526585095-c41746248156', 'Modern house entrance lit at dusk'],
      ['1600607688969-a5bfcd646154', 'Dark timber house volume beside a large tree']
    ],
    materials: ['corten', 'lime', 'granite', 'oak'],
    stages: [['Listen', '2023-01', '2023-02'], ['Survey & sketch', '2023-03', '2023-06'], ['Detail & permit', '2023-07', '2024-06'], ['Build & hand over', '2024-09', '2026-10']],
    section: { storeys: 2, roof: 'pitched' },
    plan: { w: 18, h: 11, rooms: [['Living', 0, 0, 8, 11], ['Kitchen', 8, 0, 5, 6], ['Study', 8, 6, 5, 5], ['Garage', 13, 0, 5, 11]] }
  },
  {
    id: 'oficina-rio', name: 'Oficina Rio', type: 'Workplace', city: 'Porto', country: 'PT',
    coords: '41.14° N, 8.61° W', year: 2024, status: 'Completed', area: 640, site: 900, storeys: 1,
    budget: '€0.9 – 1.1M', client: 'Rio Design Cooperative', lead: 'Tomas Reiner',
    team: ['Tomas Reiner', 'Mei Tanaka', 'Sofia Brandão'], engineer: 'Ove Norte Engenharia', builder: 'Irmãos Moura',
    summary: 'A riverside warehouse turned into a shared design workplace under a restored sawtooth roof.',
    body: [
      'Forty designers share one room under a 1930s sawtooth roof. We rebuilt the north lights with new glazing and kept every steel truss, so the whole floor gets even, shadowless light from morning to evening.',
      'Meeting rooms are timber boxes standing free inside the hall, with cork walls for pinning drawings. A model shop at the back has its own extract and a roller door to the quay.'
    ],
    quote: { text: 'We measured it: nobody turns the lights on before four in the afternoon.', by: 'Filipa Corte-Real', role: 'Studio manager, Rio Design Cooperative' },
    hero: '1497366811353-6870744d04b2', heroAlt: 'Oficina Rio: a bright workplace with concrete ceiling and glass walls',
    gallery: [
      ['1524758631624-e2822e304c36', 'Workplace corner with timber shelves, lamps and lounge chairs'],
      ['1497366216548-37526070297c', 'Long corridor with dark walls and polished concrete floor']
    ],
    materials: ['cork', 'oak', 'zinc', 'reeded-glass'],
    stages: [['Listen', '2022-02', '2022-03'], ['Survey & sketch', '2022-04', '2022-06'], ['Detail & permit', '2022-07', '2023-01'], ['Build & hand over', '2023-03', '2024-02']],
    section: { storeys: 1, roof: 'sawtooth' },
    plan: { w: 32, h: 20, rooms: [['Open studio', 0, 0, 20, 20], ['Meeting', 20, 0, 6, 7], ['Meeting', 26, 0, 6, 7], ['Kitchen', 20, 7, 12, 6], ['Model shop', 20, 13, 12, 7]] }
  },
  {
    id: 'casa-neve', name: 'Casa Neve', type: 'House', city: 'Serra da Estrela', country: 'PT',
    coords: '40.32° N, 7.61° W', year: 2020, status: 'Completed', area: 180, site: 2600, storeys: 1,
    budget: '€0.5 – 0.7M', client: 'Private client', lead: 'Inês Valadares',
    team: ['Inês Valadares', 'Rui Amaral'], engineer: 'Atlântico Estruturas', builder: 'Serra Construções',
    summary: 'A mountain house with one long glazed wall that looks out over the snow line.',
    body: [
      'At 1,200 metres the winters are long and the views are the reason to be there. The house is a single heavy granite room with one wall of triple glazing that faces the valley.',
      'Walls are 60 cm of stone and wood-fibre insulation, the house is certified Passivhaus and is heated mostly by the low winter sun that the glazing collects.'
    ],
    quote: { text: 'Minus eight outside, twenty-one inside, and we have not lit the stove in a week.', by: 'Isabel Faria', role: 'Client' },
    hero: '1513584684374-8bab748fbf90', heroAlt: 'Casa Neve: a glazed house glowing in the snow at dusk',
    gallery: [
      ['1600607688969-a5bfcd646154', 'House volume beside a large tree on a bright day'],
      ['1586023492125-27b2c045efd7', 'A yellow armchair and a floor lamp in a white room']
    ],
    materials: ['granite', 'oak', 'cork', 'zinc'],
    stages: [['Listen', '2017-09', '2017-10'], ['Survey & sketch', '2017-11', '2018-03'], ['Detail & permit', '2018-04', '2018-12'], ['Build & hand over', '2019-03', '2020-11']],
    section: { storeys: 1, roof: 'pitched' },
    plan: { w: 15, h: 9, rooms: [['Living', 0, 0, 9, 9], ['Kitchen', 9, 0, 6, 4], ['Sauna', 9, 4, 3, 5], ['Bedroom', 12, 4, 3, 5]] }
  },
  {
    id: 'rua-fria', name: 'Rua Fria Housing', type: 'Housing', city: 'Porto', country: 'PT',
    coords: '41.16° N, 8.60° W', year: 2028, status: 'In design', area: 2400, site: 1300, storeys: 5,
    budget: '€4.5 – 5.2M', client: 'Cooperativa Habitacional Rua Fria', lead: 'Tomas Reiner',
    team: ['Tomas Reiner', 'Inês Valadares', 'Mei Tanaka', 'Daniel Ferraz'], engineer: 'Ove Norte Engenharia', builder: 'Tender in 2027',
    summary: 'Twenty-four cooperative flats around a shared gallery, designed with the families who will live in them.',
    body: [
      'Our first housing project, for a cooperative of twenty-four households. Every flat is dual-aspect, reached by an open gallery that doubles as a shared balcony, and every family helped choose its own layout from four plans.',
      'The structure is a timber frame on a concrete ground floor of workshops for rent. Planning was granted in October 2026 and construction starts in 2027.'
    ],
    quote: { text: 'They held eleven evening workshops with us. Nobody has ever asked us what a kitchen should be.', by: 'Ana Correia', role: 'Cooperative member' },
    hero: '1460317442991-0ec209397118', heroAlt: 'Rua Fria Housing: a residential block with balconies against a white sky',
    gallery: [
      ['1545324418-cc1a3fa10c00', 'Apartment block façade with stacked balconies'],
      ['1574362848149-11496d93a7c7', 'Brick housing block with deep balconies in evening sun']
    ],
    materials: ['terracotta', 'oak', 'cork', 'zinc'],
    stages: [['Listen', '2025-01', '2025-04'], ['Survey & sketch', '2025-05', '2025-12'], ['Detail & permit', '2026-01', '2027-03'], ['Build & hand over', '2027-06', '2028-12']],
    section: { storeys: 5, roof: 'flat' },
    plan: { w: 28, h: 12, rooms: [['Flat A', 0, 0, 11, 12], ['Core', 11, 0, 6, 6], ['Gallery', 11, 6, 6, 6], ['Flat B', 17, 0, 11, 12]] }
  }
];

export const materials = [
  { id: 'lime', name: 'Lime render', cat: 'Mineral', origin: 'Alcanede, Ribatejo', km: 210, carbon: 4, finish: 'Hand-floated, limewashed', care: 'Limewash every 5 – 8 years', note: 'Breathable, self-healing hairline cracks, and repairable with a bucket and a trowel.', sw: { base: '#ECE6DA', tint: '#8A7F6C', freq: '0.012', oct: 4, a: 0.28 } },
  { id: 'oak', name: 'European oak', cat: 'Timber', origin: 'Galicia, Spain', km: 160, carbon: -18, finish: 'Oiled boards, 22 mm', care: 'Re-oil every 2 years', note: 'Quarter-sawn for stability. Stores carbon for as long as the floor lasts.', sw: { base: '#B89470', tint: '#5A3B22', freq: '0.006 0.16', oct: 3, a: 0.5 } },
  { id: 'chestnut', name: 'Chestnut', cat: 'Timber', origin: 'Trás-os-Montes', km: 180, carbon: -16, finish: 'Brushed and soaped', care: 'Soap wash monthly', note: 'The traditional joinery wood of the north. Naturally durable, warm grey as it ages.', sw: { base: '#9C7652', tint: '#3E2614', freq: '0.008 0.12', oct: 3, a: 0.55 } },
  { id: 'granite', name: 'Granite, Amarante', cat: 'Stone', origin: 'Amarante, Douro', km: 60, carbon: 9, finish: 'Flamed or honed', care: 'None', note: 'Grey-gold granite from a quarry an hour from the studio. Often found on our own sites.', sw: { base: '#B8B2A6', tint: '#2E2B27', freq: '0.85', oct: 2, a: 0.6, speck: true } },
  { id: 'lioz', name: 'Lioz limestone', cat: 'Stone', origin: 'Sintra', km: 320, carbon: 12, finish: 'Honed, 30 mm', care: 'Seal kitchen surfaces yearly', note: 'The cream limestone of Lisbon’s stairs and thresholds, with small fossil flecks.', sw: { base: '#E4D9C2', tint: '#9C8A66', freq: '0.03', oct: 5, a: 0.3 } },
  { id: 'cork', name: 'Expanded cork', cat: 'Earth', origin: 'Coruche, Alentejo', km: 290, carbon: -22, finish: 'Raw boards, 40 – 200 mm', care: 'None', note: 'Insulation and acoustic panels from cork bark, harvested every nine years without felling the tree.', sw: { base: '#6B4A33', tint: '#1F130A', freq: '0.35', oct: 2, a: 0.65, speck: true } },
  { id: 'terracotta', name: 'Terracotta', cat: 'Earth', origin: 'Coimbra', km: 120, carbon: 14, finish: 'Extruded fins and floor tiles', care: 'Wax floors yearly', note: 'Fired local clay. Used as tiles, screens and the fins of the Onda Pavilion.', sw: { base: '#B86A45', tint: '#5E2B15', freq: '0.05', oct: 3, a: 0.35, tile: true } },
  { id: 'rammed-earth', name: 'Rammed earth', cat: 'Earth', origin: 'Dug on site', km: 0, carbon: 3, finish: 'Compacted in 10 cm lifts', care: 'Keep the roof overhang', note: 'Soil from the excavation, rammed into formwork. The layers record each day of building.', sw: { base: '#B48A63', tint: '#5C3F27', freq: '0.003 0.09', oct: 2, a: 0.45, strata: true } },
  { id: 'corten', name: 'Weathering steel', cat: 'Metal', origin: 'Seixal mill', km: 330, carbon: 28, finish: 'Pre-weathered, 3 mm', care: 'None, the rust layer protects it', note: 'Rusts once, then stops. Turns from orange to deep brown over five years.', sw: { base: '#8C4A26', tint: '#3A1A0A', freq: '0.03', oct: 4, a: 0.6 } },
  { id: 'blackened-steel', name: 'Blackened steel', cat: 'Metal', origin: 'Maia workshop', km: 15, carbon: 30, finish: 'Hot-blackened and waxed', care: 'Wax yearly', note: 'Used for stairs, handrails and the few hinges we let you see.', sw: { base: '#2B2A28', tint: '#000000', freq: '0.002 0.7', oct: 2, a: 0.55, light: true } },
  { id: 'zinc', name: 'Standing-seam zinc', cat: 'Metal', origin: 'Belgium', km: 1700, carbon: 22, finish: 'Pre-patinated grey', care: 'None', note: 'Roofs that last a century and can be recycled at the end of it.', sw: { base: '#8E9192', tint: '#3C3F40', freq: '0.002 0.5', oct: 2, a: 0.35, seam: true, light: true } },
  { id: 'linen', name: 'Linen', cat: 'Textile', origin: 'Guimarães mills', km: 50, carbon: 2, finish: 'Washed, unbleached', care: 'Machine washable', note: 'For curtains and upholstery. Softer every year it is washed.', sw: { base: '#D9CFBE', tint: '#6E6250', freq: '0.6', oct: 1, a: 0.35, weave: true } },
  { id: 'reeded-glass', name: 'Reeded glass', cat: 'Glass', origin: 'Marinha Grande', km: 190, carbon: 25, finish: 'Clear, 10 mm reeds', care: 'Clean as glass', note: 'Lets light through and keeps faces private. Used for doors and meeting rooms.', sw: { base: '#C9D2CE', tint: '#5D6B66', freq: '0.01', oct: 2, a: 0.2, reed: true, light: true } },
  { id: 'glazed-tile', name: 'Glazed tile', cat: 'Earth', origin: 'Aveiro', km: 70, carbon: 11, finish: 'Hand-glazed, 14 × 14 cm', care: 'None', note: 'Plain white azulejo with the small waves of a hand-dipped glaze.', sw: { base: '#F2EFE8', tint: '#7E8A8C', freq: '0.02', oct: 3, a: 0.18, tile: true, light: true } }
];

export const materialCats = ['Mineral', 'Timber', 'Stone', 'Earth', 'Metal', 'Textile', 'Glass'];

export const team = [
  { name: 'Inês Valadares', role: 'Founding partner', since: 2011, base: 'Porto', photo: '1494790108377-be9c29b29330', bio: 'Trained in Porto and Basel. Leads the houses, and still draws every first sketch by hand.' },
  { name: 'Tomas Reiner', role: 'Founding partner', since: 2011, base: 'Porto & New York', photo: '1500648767791-00dcc994a43e', bio: 'Structural background, ten years in Zurich. Leads public and workplace projects and the New York desk.' },
  { name: 'Sofia Brandão', role: 'Associate, interiors', since: 2014, base: 'Porto', photo: '1438761681033-6461ffad8d80', bio: 'Runs the interiors team and the materials library. Will not specify anything she has not touched.' },
  { name: 'Rui Amaral', role: 'Associate, technical', since: 2015, base: 'Porto', photo: '1507003211169-0a1dd7228f2d', bio: 'Details, specifications and site. Has visited every site we have built on every week of its build.' },
  { name: 'Mei Tanaka', role: 'Project architect', since: 2018, base: 'New York', photo: '1534528741775-53994a69daeb', bio: 'Joined from Tokyo. Leads Hudson Loft and our first housing project, Rua Fria.' },
  { name: 'Daniel Ferraz', role: 'Project architect', since: 2019, base: 'Lisbon', photo: '1506794778202-cad84cf45f1d', bio: 'Works on old buildings: survey, repair and the careful art of removing walls.' },
  { name: 'Lena Okafor', role: 'Architect', since: 2021, base: 'Porto', photo: '1544005313-94ddf0286df2', bio: 'Daylight and energy modelling. Runs the sun studies that start every project.' },
  { name: 'Marco Vidal', role: 'Model maker', since: 2016, base: 'Porto', photo: '1539571696357-5a69c17a67c6', bio: 'Builds every card, timber and plaster model in the workshop on the ground floor.' }
];
export const teamMore = ['Ana Lopes, architect', 'Hugo Prates, architect', 'Clara Mendes, interior designer', 'Joana Reis, studio manager', 'Oskar Lind, architect', 'Teresa Sá, office and accounts'];

export const awards = [
  [2024, 'Atlantic Housing Award', 'Winner', 'Casa Lume'],
  [2024, 'Iberian Timber Prize', 'Shortlist', 'Atelier Breu'],
  [2024, 'Daylight in Buildings Prize', 'Shortlist', 'Oficina Rio'],
  [2023, 'Residential Interior of the Year', 'Winner', 'Escada Branca'],
  [2022, 'Concrete & Light Biennale', 'Exhibited', 'Onda Pavilion'],
  [2022, 'Ceramics in Architecture Award', 'Winner', 'Onda Pavilion'],
  [2021, 'Emerging Practice Medal', 'Winner', 'Studio Ostra'],
  [2020, 'Passive House Iberia', 'Certified', 'Casa Neve']
];

export const press = [
  ['A house that seems to breathe with the valley around it.', 'Habitat Quarterly, on Casa Lume'],
  ['Restraint as a design method, not a style.', 'Form & Fabric Review'],
  ['The stair alone is worth the trip to Lisbon.', 'Interior Notes'],
  ['One of ten small studios to watch.', 'The Drawing Board Annual']
];

export const history = [
  [2011, 'Founded in a single room on Rua do Almada by Inês Valadares and Tomas Reiner.'],
  [2014, 'First completed house, Casa do Muro, and the first interiors commission.'],
  [2016, 'Model workshop opens on the ground floor. Team of six.'],
  [2018, 'New York desk opens in Brooklyn for Hudson Loft.'],
  [2021, 'Emerging Practice Medal. Villa Cal completed.'],
  [2022, 'Onda Pavilion opens, our first public building.'],
  [2024, 'Casa Lume wins the Atlantic Housing Award. Team of fourteen.'],
  [2026, 'Planning granted for Rua Fria, twenty-four cooperative homes.']
];

export const faqs = [
  ['What size of project do you take on?', 'Houses from about 120 m², interiors from 80 m², and public or workplace buildings up to around 3,000 m². We take on six to eight new projects a year so a partner can lead each one.'],
  ['How are your fees calculated?', 'As a percentage of construction cost, usually 9 – 14 % depending on type and complexity, agreed stage by stage. Each stage ends with signed drawings and a fixed fee for the next, so you never commit to more than one stage at a time.'],
  ['Do you work outside Portugal?', 'Yes. Our New York desk handles projects on the US East Coast, and we have built in Spain and France with local architects of record.'],
  ['Can you help us find a site?', 'We often walk sites with clients before they buy. A half-day site visit with a short written report is a fixed €650 in Portugal.'],
  ['Who builds the project?', 'We tender to three builders we trust, or to one you bring. We visit site every week during construction and sign off each payment.'],
  ['How long does it take?', 'A new house is typically 14 – 22 months from first meeting to keys; an interior 6 – 10 months. The estimator on the Start a project page gives a timeline for your brief.']
];

export const testimonial = {
  text: 'They spent the first month just listening. By the time we saw a drawing, it already felt like ours.',
  by: 'Marta & João Pinheiro', role: 'Clients, Casa Lume, completed 2024'
};

export const byId = id => projects.find(p => p.id === id);
export const materialById = id => materials.find(m => m.id === id);
