// Landvei content. The company, people and shipments are fictional.
export const GOODS = [
  { id: 'wool', name: 'Wool blankets', one: 'blankets', kg: 190, h: 1.9, tone: ['#D9362B', '#F2EFE6', '#1C4A45', '#E3B04B'] },
  { id: 'tiles', name: 'Ceramic tiles', one: 'tiles', kg: 980, h: 0.85, tone: ['#C9B79C', '#B9A588', '#C9B79C'] },
  { id: 'juice', name: 'Bottled juice', one: 'juice', kg: 720, h: 1.35, tone: ['#E8772E', '#F0B429', '#E8772E', '#F0B429'] },
  { id: 'bikes', name: 'Boxed bicycles', one: 'bicycles', kg: 150, h: 2.05, tone: ['#B88A5A', '#A97C4E'] },
  { id: 'parts', name: 'Machine parts', one: 'parts', kg: 540, h: 1.15, tone: ['#5F7D86', '#4C6770', '#5F7D86'] }
];
export const MAX_PALLETS = 18, MAX_KG = 13200;

// the journey of the opening page
export const STAGES = [
  { u: [0.32, 1.05], place: 'Łódź', stamp: 'Sealed', day: 'Mon', title: 'Loaded once', text: 'The mill’s own people load 612 wool blankets on 18 pallets. Our driver closes the doors and clips a numbered seal on the bar. Nobody opens it again until the shop.' },
  { u: [1.05, 2.02], place: 'Poznań', stamp: 'Passed', day: 'Mon', title: 'A driver you can ring', text: 'Marta drives the first 500 km, and her phone number is printed on your docket. She drives nine hours at most. Then the box goes on and she goes home.' },
  { u: [2.02, 3.02], place: 'Szczecin', stamp: 'Passed', day: 'Mon', title: 'Rain is in the timetable', text: 'Heavy rain past Szczecin, so Marta slows to 70. Every plan keeps 90 spare minutes before a ferry. She still has time for soup at the port.' },
  { u: [3.02, 3.9], place: 'Świnoujście', stamp: 'Boarded', day: 'Mon', title: 'Two ferries every evening', text: 'We hold deck space on the 16:30 and the 22:00. If the road closes, your box is on the second boat without a phone call from you.' },
  { u: [3.9, 5.02], place: 'On the Baltic', stamp: 'At sea', day: 'Mon', title: 'Six and a half hours of nothing to do', text: 'The sensor in the box still reports every ten minutes: position, temperature, tilt and knocks. Tonight it reports a calm sea.' },
  { u: [5.02, 6.12], place: 'Trelleborg', stamp: 'Lifted', day: 'Tue', title: 'Lifted, never unloaded', text: 'A crane takes the whole box off the lorry and sets it on a rail wagon. It takes four minutes and no pallet is touched.' },
  { u: [6.12, 7.32], place: 'Kiruna', stamp: 'By rail', day: 'Tue', title: 'Two thousand kilometres asleep', text: 'The night train runs on Swedish hydro power, so this load causes a third of the carbon of driving it. There is no driver to tire and no road to ice over.' },
  { u: [7.32, 8.6], place: 'Narvik', stamp: 'Opened', day: 'Wed', title: 'Opened once', text: 'Jonas brings the box the last two kilometres. At 07:30 Ingrid checks the seal number against her docket, cuts it, and the blankets are in the window by nine.' }
];
// u, kilometres, hours since Monday 00:00, degrees outside
export const LOG = [[0, 0, 5.67, 4], [1, 18, 6.1, 5], [2, 330, 10.6, 11], [3, 492, 14.8, 8], [3.85, 500, 16.5, 10], [4.4, 590, 19.6, 7], [5, 690, 23, 4], [5.4, 691, 23.4, 3], [6.1, 691, 24.2, 1], [6.5, 1980, 47, -9], [6.8, 2640, 49.6, -9], [7.3, 2803, 53.2, -6], [7.78, 2803, 54.2, -5], [8.3, 2805, 55.4, -3], [8.5, 2805, 55.5, -3]];

export const SHIPMENTS = [
  { no: 'LV 2048 117', from: 'lodz', to: 'narvik', goods: '612 wool blankets', pallets: 18, kg: 3420, sender: 'Wełna Bałucka, Łódź', receiver: 'Ull og Varme, Narvik', u: 6.62, driver: ['Night train 41903', '+46 10 555 01 40'], seal: 'PL 88 214', eta: 'Wednesday 07:30', events: [['Mon 05:40', 'Sealed at the mill gate', 0.1], ['Mon 09:05', 'Passed Poznań', 1.6], ['Mon 14:48', 'Arrived at Świnoujście, 102 minutes early', 3.2], ['Mon 16:30', 'Sailed on the evening ferry', 4.3], ['Mon 23:24', 'Lifted from lorry to rail in Trelleborg', 5.74], ['Wed 01:36', 'Through Kiruna, minus 9 outside', 6.62]] },
  { no: 'LV 2051 030', from: 'vienna', to: 'stockholm', goods: 'Piano frames, 9 crates', pallets: 9, kg: 5200, sender: 'Hofer Klavierbau, Vienna', receiver: 'Pianoverkstan, Stockholm', u: 4.5, min: 1.2, driver: ['On the ferry, deck 3', '+49 381 555 0190'], seal: 'AT 41 077', eta: 'Thursday 10:00', events: [['Mon 13:10', 'Sealed at the workshop', 1.2], ['Tue 07:42', 'Through Prague by night train', 1.5], ['Tue 14:55', 'Arrived at the port in rain', 2.7], ['Tue 16:30', 'Sailed for Trelleborg', 4.5]] },
  { no: 'LV 2052 244', from: 'poznan', to: 'oslo', goods: '140 boxed bicycles', pallets: 14, kg: 2100, sender: 'Rowery Warta, Poznań', receiver: 'Sykkelbua, Oslo', u: 2.45, min: 1.2, driver: ['Marta Zielińska', '+48 22 555 0117'], seal: 'PL 88 309', eta: 'Thursday 08:15', events: [['Tue 08:20', 'Sealed at the factory', 1.2], ['Tue 10:02', 'Past Szczecin, heavy rain, 70 km/h', 2.45]] },
  { no: 'LV 2039 508', from: 'poznan', to: 'narvik', done: true, min: 1.2, goods: 'Ship’s lanterns', pallets: 4, kg: 1240, sender: 'Latarnia, Poznań', receiver: 'Nordlys Skipsutstyr, Narvik', u: 8.16, driver: ['Jonas Eira', '+47 76 555 022'], seal: 'PL 87 951', eta: 'Delivered Friday 07:26', events: [['Tue 08:05', 'Sealed at the workshop', 1.2], ['Tue 14:10', 'Arrived at the port', 3.2], ['Tue 16:30', 'Sailed for Trelleborg', 4.4], ['Tue 23:40', 'Lifted from lorry to rail', 5.74], ['Thu 22:10', 'Through Kiruna', 6.62], ['Fri 07:26', 'Seal cut and signed for', 8.16]] }
];

// departures per week: 1 is Monday
export const LANES = [
  { id: 'lodz-narvik', from: 'lodz', to: 'narvik', days: [1, 4], at: '05:40', note: 'The long one. One lorry, one ferry, one night train, one seal.' },
  { id: 'poznan-oslo', from: 'poznan', to: 'oslo', days: [1, 2, 4], at: '08:20', note: 'Furniture, bicycles and bathroom tiles go north. Salmon comes back.' },
  { id: 'wroclaw-stockholm', from: 'wroclaw', to: 'stockholm', days: [1, 2, 3, 4, 5], at: '07:00', note: 'Our busiest line. Leaves every working day.' },
  { id: 'vienna-gothenburg', from: 'vienna', to: 'gothenburg', days: [2, 5], at: '13:10', note: 'By night train to Prague, then road and ferry.' },
  { id: 'hamburg-helsinki', from: 'hamburg', to: 'helsinki', days: [3, 6], at: '18:30', note: 'Arrives in time for the Monday shop deliveries.' },
  { id: 'rotterdam-trondheim', from: 'rotterdam', to: 'trondheim', days: [2, 4], at: '20:15', note: 'Port to fjord, mostly on rails.' },
  { id: 'krakow-umea', from: 'krakow', to: 'umea', days: [3], at: '06:10', note: 'One departure a week, always with a heated box in winter.' },
  { id: 'vilnius-copenhagen', from: 'vilnius', to: 'copenhagen', days: [1, 4], at: '09:45', note: 'Through Gdynia and across to Karlskrona.' },
  { id: 'prague-bodo', from: 'prague', to: 'bodo', days: [5], at: '15:00', note: 'Ends where the railway does.' },
  { id: 'munich-oslo', from: 'munich', to: 'oslo', days: [1, 3, 5], at: '11:20', note: 'Machine parts north, ferrosilicon south.' }
];

export const SEALS = [
  { no: 'PL 88 214', who: 'Ingrid Solheim', job: 'Ull og Varme, Narvik', text: 'I cut the seal and the pallets stood exactly as the mill had photographed them. Not one corner was crushed.', tone: 'red' },
  { no: 'AT 40 611', who: 'Georg Hofer', job: 'Hofer Klavierbau, Vienna', text: 'Cast iron piano frames hate being handled. Two years, 31 loads, and nobody has handled them.', tone: 'lamp' },
  { no: 'NL 12 093', who: 'Fenna de Wit', job: 'Bulbs for parks, Rotterdam', text: 'They rang to say the ferry was late before I knew there was a storm. That is the whole service, really.', tone: 'blue' },
  { no: 'PL 87 951', who: 'Tomasz Reda', job: 'Latarnia, Poznań', text: 'Four pallets of glass lanterns to Narvik in February. We paid for four pallets, not for a lorry.', tone: 'spruce' },
  { no: 'DE 55 702', who: 'Anke Petersen', job: 'Kiosk Nord, Hamburg', text: 'The knock sensor showed one bump, outside Umeå, 0.4 g. I have had worse from my own trolley.', tone: 'white' }
];

export const PEOPLE = [
  { name: 'Marta Zielińska', role: 'Drives Łódź to the coast', on: [5, 15], city: 'Łódź', tel: '+48 22 555 0117', say: 'Ring me about the road, the weather or the load. I answer when I am parked.' },
  { name: 'Aleksander Wójcik', role: 'Quotes and bookings, south', on: [7, 16], city: 'Łódź', tel: '+48 22 555 0100', say: 'Tell me what it weighs and when the shop opens. I will do the rest.' },
  { name: 'Elin Sandberg', role: 'Quotes and bookings, north', on: [8, 17], city: 'Trelleborg', tel: '+46 10 555 01 00', say: 'I plan the rail half, so I know which nights are full.' },
  { name: 'Petra Lind', role: 'Night control', on: [20, 6], city: 'Trelleborg', tel: '+46 10 555 01 40', say: 'If something happens to your box at three in the morning, I am the one who sees it.' },
  { name: 'Oskar Nyman', role: 'Evening control', on: [14, 22], city: 'Trelleborg', tel: '+46 10 555 01 41', say: 'Ferries, cranes and anything that has to make a connection tonight.' },
  { name: 'Jonas Eira', role: 'Drives the last kilometres', on: [5, 14], city: 'Narvik', tel: '+47 76 555 022', say: 'I know which shops have a step and which have a dog.' }
];
export const DEPOTS = [
  { city: 'Łódź', addr: 'ul. Przędzalniana 84, 90-338 Łódź, Poland', hours: 'Mon to Fri 05:00 to 18:00', does: 'Head office, box workshop, 14 lorries' },
  { city: 'Trelleborg', addr: 'Hamngatan 31, 231 42 Trelleborg, Sweden', hours: 'Every day, all night', does: 'Crane, rail terminal, control room' },
  { city: 'Narvik', addr: 'Fagernesveien 12, 8514 Narvik, Norway', hours: 'Mon to Sat 05:00 to 15:00', does: 'Crane, heated hall, 5 lorries' }
];
export const FAQ = [
  ['What is the smallest load you take?', 'One pallet. It shares a box with others going the same way, strapped in its own bay. The box is still sealed, and each stop gets a new numbered seal.'],
  ['What happens if you miss the ferry?', 'The box goes on the next one, which we already hold space on. If that makes you late by more than four hours, carriage is free.'],
  ['Do you carry dangerous goods or live animals?', 'No animals. Paint, batteries and perfume are fine in small quantities with the right papers. Ask us before you pack.'],
  ['Who does the customs papers?', 'We do, for Norway. It is included. You send us the invoice and the weight, and we send you the stamped declaration.'],
  ['Can you keep it warm, or cold?', 'Yes. Forty of our boxes hold any temperature from minus 20 to plus 20 the whole way, plugged in on the ferry and on the train.'],
  ['When do I pay?', 'Fourteen days after the seal is cut. New customers pay half on booking.']
];
export const FLEET = [
  { id: 'box', name: 'The box', line: 'It goes the whole way. Everything else just carries it for a while.', specs: [['Length', '7.45 m outside, 7.30 m inside'], ['Takes', '18 euro pallets, 13.2 tonnes'], ['Stands on', 'four folding legs, so a lorry can leave it at your dock'], ['Reports', 'position, heat, tilt and knocks, every ten minutes'], ['We own', '212 boxes, 40 of them heated and cooled']] },
  { id: 'lorry', name: 'The lorry', line: 'For the first and last hours, where there are no rails.', specs: [['Drives', 'nine hours a day at most, one driver'], ['Engine', 'renewable diesel in the south, electric in Narvik'], ['Swaps a box in', 'six minutes, without a crane'], ['We own', '19 lorries'], ['Horn', 'two trumpets, B flat']] },
  { id: 'ferry', name: 'The ferry', line: 'Six and a half hours across the Baltic, with a bed for the driver.', specs: [['Sails', '16:30 and 22:00 every day'], ['We hold', '12 places on each deck'], ['Crossing', 'Świnoujście to Trelleborg, 190 km'], ['Plug on deck', 'yes, for heated and cooled boxes'], ['Owner', 'a partner line, not us']] },
  { id: 'train', name: 'The night train', line: 'Two thousand kilometres on hydro power while everyone sleeps.', specs: [['Runs', 'six nights a week, Trelleborg to Narvik'], ['Takes', '34 boxes'], ['Top speed', '120 km/h'], ['Power', 'Swedish hydro, overhead line'], ['Compared with driving', 'about a third of the carbon, door to door']] }
];
