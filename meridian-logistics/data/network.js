// Meridian network data: hubs, lanes, demo shipments, and the helpers that turn them into
// routes, transit times and price estimates. Coordinates are decimal degrees (north/east positive).

const std = { sea: 'Sea', air: 'Air', road: 'Road', wh: 'Warehousing', cu: 'Customs' };

export const HUBS = [
  {
    id: 'SIN', city: 'Singapore', country: 'Singapore', lat: 1.264, lon: 103.822, tz: 'Asia/Singapore',
    role: 'Global headquarters and transshipment hub', land: 'asia',
    facility: '62,000 m² bonded and ambient campus in Tuas, beside the new mega-port, plus our 24/7 control tower.',
    services: [std.sea, std.air, std.road, std.wh, std.cu], area: 62000, people: 640, since: 2004,
    address: ['41 Telok Ayer Quay, #18-01', 'Singapore 048420'], phone: '+65 6555 0148', tel: '+6565550148',
    email: 'singapore@meridianfreight.co', manager: 'Daniel Ong', hours: 'Control tower open 24 hours, 7 days',
    certs: ['AEO', 'TAPA FSR A', 'GDP pharma', 'ISO 9001'],
    cutoffs: [['Sea FCL', 'Wednesday 17:00 for the Friday sailings'], ['Sea LCL', 'Monday 12:00 at the Tuas CFS'], ['Air', 'Daily 15:00 for next-morning flights'], ['Road (Malaysia, Thailand)', 'Daily 14:00'], ['Customs documents', '24 hours before arrival']],
  },
  {
    id: 'CTG', city: 'Chattogram', country: 'Bangladesh', lat: 22.312, lon: 91.8, tz: 'Asia/Dhaka',
    role: 'Garment and textile export gateway', land: 'asia',
    facility: '18,500 m² consolidation centre near Patenga, with an on-site customs desk and garments-on-hanger lines.',
    services: [std.sea, std.air, std.road, std.wh, std.cu], area: 18500, people: 210, since: 2009,
    address: ['Level 9, Harbour View Tower', 'Agrabad Commercial Area, Chattogram 4100'], phone: '+880 31 555 0172', tel: '+880315550172',
    email: 'chattogram@meridianfreight.co', manager: 'Farhana Chowdhury', hours: 'Sunday to Thursday 08:00 to 20:00, Saturday 09:00 to 15:00',
    certs: ['AEO', 'BGMEA approved forwarder', 'ISO 9001'],
    cutoffs: [['Sea FCL', 'Tuesday 18:00 for the Singapore feeder'], ['Sea LCL', 'Sunday 14:00 at Patenga'], ['Air (via Dhaka)', 'Daily 11:00 for evening flights'], ['Road (Dhaka corridor)', 'Daily 16:00'], ['Customs documents', '48 hours before stuffing']],
  },
  {
    id: 'SHA', city: 'Shanghai', country: 'China', lat: 31.23, lon: 121.47, tz: 'Asia/Shanghai',
    role: 'Yangtze River Delta export hub', land: 'asia',
    facility: '34,000 m² bonded warehouse in Waigaoqiao with daily LCL consolidation to 40 ports.',
    services: [std.sea, std.air, std.road, std.wh, std.cu], area: 34000, people: 380, since: 2006,
    address: ['Floor 22, 1 Pudong Harbour Road', 'Shanghai 200131'], phone: '+86 21 5555 0190', tel: '+862155550190',
    email: 'shanghai@meridianfreight.co', manager: 'Chen Yilin', hours: 'Monday to Saturday 08:30 to 19:00',
    certs: ['AEO advanced', 'ISO 9001', 'ISO 14001'],
    cutoffs: [['Sea FCL', 'Thursday 12:00 for weekend sailings'], ['Sea LCL', 'Tuesday 17:00 at Waigaoqiao'], ['Air', 'Daily 16:00 from Pudong'], ['Road (Yangtze delta)', 'Daily 15:00'], ['Customs documents', '24 hours before cut-off']],
  },
  {
    id: 'PUS', city: 'Busan', country: 'South Korea', lat: 35.1, lon: 129.04, tz: 'Asia/Seoul',
    role: 'Transpacific transshipment point', land: 'korea',
    facility: 'Free-trade-zone cross-dock in Busan New Port for relay cargo between Asia and the Americas.',
    services: [std.sea, std.wh, std.cu], area: 9000, people: 72, since: 2015,
    address: ['Unit 805, New Port Logistics Centre', 'Busan 46762'], phone: '+82 51 555 0133', tel: '+82515550133',
    email: 'busan@meridianfreight.co', manager: 'Park Ji-won', hours: 'Monday to Friday 08:00 to 18:00',
    certs: ['AEO', 'ISO 9001'],
    cutoffs: [['Sea FCL', 'Friday 10:00 for Sunday transpacific sailings'], ['Sea LCL', 'Wednesday 15:00'], ['Customs documents', '24 hours before arrival']],
  },
  {
    id: 'NSA', city: 'Mumbai', country: 'India', lat: 18.95, lon: 72.95, tz: 'Asia/Kolkata',
    role: 'West India gateway at Nhava Sheva', land: 'asia',
    facility: 'Container freight station and 12,000 m² of warehousing for engineering and pharma exports.',
    services: [std.sea, std.air, std.road, std.cu], area: 12000, people: 156, since: 2011,
    address: ['Office 1204, Seawoods Trade Centre', 'Navi Mumbai 400706'], phone: '+91 22 5555 0161', tel: '+912255550161',
    email: 'mumbai@meridianfreight.co', manager: 'Rohan Mehta', hours: 'Monday to Saturday 09:00 to 19:00',
    certs: ['AEO T2', 'GDP pharma', 'ISO 9001'],
    cutoffs: [['Sea FCL', 'Monday 16:00 for the Gulf shuttle'], ['Sea LCL', 'Saturday 12:00 at the CFS'], ['Air', 'Daily 14:00 from Mumbai airport'], ['Road (Pune, Gujarat)', 'Daily 17:00'], ['Customs documents', '24 hours before gate-in']],
  },
  {
    id: 'JEA', city: 'Dubai', country: 'United Arab Emirates', lat: 25.01, lon: 55.06, tz: 'Asia/Dubai',
    role: 'Sea-air hub for the Middle East and Africa', land: 'mideu',
    facility: 'Jebel Ali free-zone site where Asian ocean cargo transfers to flights for Europe and Africa within 24 hours.',
    services: [std.sea, std.air, std.road, std.wh, std.cu], area: 26000, people: 230, since: 2008,
    address: ['Building LOB 17, Jebel Ali Free Zone', 'Dubai'], phone: '+971 4 555 0125', tel: '+97145550125',
    email: 'dubai@meridianfreight.co', manager: 'Omar Haddad', hours: 'Sunday to Friday 08:00 to 20:00, sea-air desk 24 hours',
    certs: ['AEO', 'IATA CEIV Pharma', 'ISO 9001'],
    cutoffs: [['Sea FCL', 'Sunday 12:00 for the Tuesday sailings'], ['Sea-air transfer', 'Within 24 hours of vessel discharge'], ['Air', 'Daily 18:00 from DWC and DXB'], ['Road (GCC)', 'Daily 16:00'], ['Customs documents', '12 hours before arrival']],
  },
  {
    id: 'RTM', city: 'Rotterdam', country: 'Netherlands', lat: 51.92, lon: 4.48, tz: 'Europe/Amsterdam',
    role: 'European gateway and distribution centre', land: 'mideu',
    facility: '48,000 m² Maasvlakte distribution centre with barge and rail links into Germany, Belgium and France.',
    services: [std.sea, std.air, std.road, std.wh, std.cu], area: 48000, people: 410, since: 2005,
    address: ['Maasvlakteweg 220', '3199 KA Rotterdam'], phone: '+31 10 555 0187', tel: '+31105550187',
    email: 'rotterdam@meridianfreight.co', manager: 'Sanne de Vries', hours: 'Monday to Saturday 07:00 to 22:00',
    certs: ['AEO full', 'TAPA FSR A', 'GDP pharma', 'ISO 14001'],
    cutoffs: [['Sea FCL', 'Thursday 16:00 for Asia and Americas sailings'], ['Sea LCL', 'Tuesday 12:00'], ['Air (via Schiphol)', 'Daily 17:00'], ['Road (EU)', 'Daily 18:00 for next-day Benelux and Germany'], ['Customs documents', 'ENS 24 hours before loading']],
  },
  {
    id: 'LAX', city: 'Los Angeles', country: 'United States', lat: 33.74, lon: -118.27, tz: 'America/Los_Angeles',
    role: 'Transpacific import gateway', land: 'namerica',
    facility: 'Transload facility in Carson with intermodal rail to Chicago, Dallas and Memphis.',
    services: [std.sea, std.air, std.road, std.wh, std.cu], area: 41000, people: 290, since: 2007,
    address: ['2100 East Dominguez Street', 'Carson, CA 90810'], phone: '+1 310 555 0142', tel: '+13105550142',
    email: 'losangeles@meridianfreight.co', manager: 'Maria Ortega', hours: 'Monday to Saturday 06:00 to 22:00',
    certs: ['C-TPAT', 'TSA IAC', 'ISO 9001'],
    cutoffs: [['Sea FCL (export)', 'Wednesday 15:00'], ['Air', 'Daily 16:00 from LAX'], ['Rail (Chicago, Dallas)', 'Daily 12:00 ramp cut-off'], ['Road (West Coast)', 'Daily 17:00'], ['Customs documents', 'ISF 24 hours before loading at origin']],
  },
  {
    id: 'EWR', city: 'New York', country: 'United States', lat: 40.68, lon: -74.15, tz: 'America/New_York',
    role: 'East Coast gateway at Port Newark', land: 'namerica',
    facility: 'Bonded cross-dock beside Port Newark and Newark Liberty air cargo, serving the Northeast corridor.',
    services: [std.sea, std.air, std.road, std.cu], area: 15000, people: 185, since: 2010,
    address: ['85 Corbin Street', 'Elizabeth, NJ 07201'], phone: '+1 973 555 0119', tel: '+19735550119',
    email: 'newyork@meridianfreight.co', manager: 'James Whitaker', hours: 'Monday to Friday 06:00 to 20:00',
    certs: ['C-TPAT', 'TSA IAC'],
    cutoffs: [['Sea FCL (export)', 'Tuesday 14:00 for Europe and Brazil'], ['Air', 'Daily 15:00 from EWR and JFK'], ['Road (Northeast)', 'Daily 16:00'], ['Customs documents', 'ISF 24 hours before loading at origin']],
  },
  {
    id: 'SSZ', city: 'Santos', country: 'Brazil', lat: -23.96, lon: -46.33, tz: 'America/Sao_Paulo',
    role: 'South American gateway', land: 'samerica',
    facility: 'Bonded yard and customs brokerage team serving São Paulo state agribusiness and auto parts.',
    services: [std.sea, std.road, std.cu], area: 11000, people: 94, since: 2014,
    address: ['Avenida Portuária 1450', 'Santos, SP 11015-000'], phone: '+55 13 5555 0108', tel: '+551355550108',
    email: 'santos@meridianfreight.co', manager: 'Lucas Ferreira', hours: 'Monday to Friday 08:00 to 18:00',
    certs: ['OEA', 'ISO 9001'],
    cutoffs: [['Sea FCL', 'Monday 12:00 for Europe and North America'], ['Road (São Paulo state)', 'Daily 15:00'], ['Customs documents', '72 hours before arrival']],
  },
  {
    id: 'DUR', city: 'Durban', country: 'South Africa', lat: -29.86, lon: 31.03, tz: 'Africa/Johannesburg',
    role: 'Southern Africa gateway', land: 'africa',
    facility: 'Cross-dock in Bayhead with road freight to Johannesburg and the Southern African corridor.',
    services: [std.sea, std.road, std.wh, std.cu], area: 14000, people: 120, since: 2013,
    address: ['12 Bayhead Road', 'Durban 4052'], phone: '+27 31 555 0157', tel: '+27315550157',
    email: 'durban@meridianfreight.co', manager: 'Thandiwe Nkosi', hours: 'Monday to Friday 07:30 to 18:00',
    certs: ['AEO', 'ISO 9001'],
    cutoffs: [['Sea FCL', 'Friday 12:00 for Asia and Europe'], ['Road (Johannesburg)', 'Daily 15:00 for next-day delivery'], ['Customs documents', '48 hours before arrival']],
  },
  {
    id: 'SYD', city: 'Sydney', country: 'Australia', lat: -33.95, lon: 151.2, tz: 'Australia/Sydney',
    role: 'Oceania import and fulfilment hub', land: 'oceania',
    facility: '21,000 m² fulfilment centre at Port Botany with biosecurity-approved inspection bays.',
    services: [std.sea, std.air, std.road, std.wh, std.cu], area: 21000, people: 140, since: 2012,
    address: ['7 Friendship Road', 'Port Botany NSW 2036'], phone: '+61 2 5555 0176', tel: '+61255550176',
    email: 'sydney@meridianfreight.co', manager: 'Olivia Grant', hours: 'Monday to Friday 06:00 to 20:00',
    certs: ['AEO', 'BICON approved', 'ISO 9001'],
    cutoffs: [['Sea FCL (export)', 'Thursday 12:00'], ['Air', 'Daily 15:00 from Sydney airport'], ['Road (NSW, Victoria)', 'Daily 16:00'], ['Customs documents', '48 hours before arrival']],
  },
];

// [from, to, mode, transit, departures] — mode is sea, air or land (rail and road)
export const LANES = [
  ['SIN', 'RTM', 'sea', '24 days', '4 a week'],
  ['SIN', 'SHA', 'sea', '6 days', 'Daily'],
  ['SIN', 'CTG', 'sea', '7 days', '5 a week'],
  ['SIN', 'SYD', 'air', '8 hours', 'Twice daily'],
  ['SIN', 'JEA', 'sea', '11 days', '3 a week'],
  ['SIN', 'LAX', 'air', '16 hours', 'Daily'],
  ['CTG', 'RTM', 'sea', '29 days', '2 a week'],
  ['CTG', 'JEA', 'sea', '14 days', '2 a week'],
  ['SHA', 'PUS', 'sea', '2 days', 'Daily'],
  ['SHA', 'LAX', 'sea', '15 days', '6 a week'],
  ['SHA', 'RTM', 'air', '13 hours', 'Daily'],
  ['PUS', 'LAX', 'sea', '11 days', '4 a week'],
  ['NSA', 'JEA', 'sea', '4 days', '5 a week'],
  ['NSA', 'SIN', 'sea', '9 days', '3 a week'],
  ['JEA', 'RTM', 'air', '7 hours', 'Daily'],
  ['RTM', 'EWR', 'sea', '10 days', '3 a week'],
  ['RTM', 'SSZ', 'sea', '17 days', 'Weekly'],
  ['EWR', 'SSZ', 'sea', '13 days', 'Weekly'],
  ['DUR', 'SIN', 'sea', '18 days', 'Weekly'],
  ['DUR', 'RTM', 'sea', '21 days', 'Weekly'],
  ['LAX', 'EWR', 'land', '5 days', 'Daily rail'],
];

export const MODE_LABEL = { sea: 'Sea', air: 'Air', land: 'Rail' };
export const hubById = Object.fromEntries(HUBS.map(h => [h.id, h]));

export const laneHours = s => { const n = parseFloat(s); return /hour/.test(s) ? n : n * 24; };

export function lanesFor(id) {
  return LANES.map((l, i) => ({ l, i })).filter(({ l }) => l[0] === id || l[1] === id).map(({ l, i }) => ({
    index: i, to: hubById[l[0] === id ? l[1] : l[0]], mode: l[2], transit: l[3], departures: l[4],
  }));
}

export function laneIndex(a, b, mode) {
  return LANES.findIndex(l => ((l[0] === a && l[1] === b) || (l[0] === b && l[1] === a)) && (!mode || l[2] === mode));
}

// Great-circle distance in km
export function distanceKm(a, b) {
  const R = 6371, d = Math.PI / 180;
  const dLat = (b.lat - a.lat) * d, dLon = (b.lon - a.lon) * d;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * d) * Math.cos(b.lat * d) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

// Shortest network path by transit time on lanes of one mode (Dijkstra; a few nodes, so a simple scan is fine)
function networkPath(from, to, mode, transferHours) {
  const dist = { [from]: 0 }, prev = {}, done = new Set();
  while (true) {
    let u = null;
    for (const k in dist) if (!done.has(k) && (u === null || dist[k] < dist[u])) u = k;
    if (u === null) return null;
    if (u === to) break;
    done.add(u);
    for (const l of LANES) {
      if (l[2] !== mode || (l[0] !== u && l[1] !== u)) continue;
      const v = l[0] === u ? l[1] : l[0];
      const w = dist[u] + laneHours(l[3]) + (u === from ? 0 : transferHours);
      if (dist[v] === undefined || w < dist[v]) { dist[v] = w; prev[v] = u; }
    }
  }
  const path = [to];
  while (path[0] !== from) path.unshift(prev[path[0]]);
  return path;
}

// Volumetric conversion per mode
export const VOL_RULE = { air: { div: 6000, text: 'Air: length × width × height in cm ÷ 6,000' }, sea: { perCbm: 1000, text: 'Sea: 1 m³ counts as 1,000 kg' }, road: { perCbm: 333, text: 'Road: 1 m³ counts as 333 kg' } };

const round10 = n => Math.round(n / 10) * 10;

export function estimateQuote({ from, to, mode, weight, pieces, l, w, h }) {
  const A = hubById[from], B = hubById[to];
  if (!A || !B) return { error: 'Choose an origin and a destination hub.' };
  if (from === to) return { error: 'Origin and destination are the same hub. Choose two different hubs.' };
  const cbm = (l * w * h * pieces) / 1e6;
  const legs = [];
  let hours = 0;
  if (mode === 'air') {
    const noAir = [A, B].filter(x => !x.services.includes('Air'));
    if (noAir.length) return { error: `${noAir.map(x => x.city).join(' and ')} ${noAir.length > 1 ? 'have' : 'has'} no air desk. Choose sea or road, or a different hub.` };
    const i = laneIndex(from, to, 'air');
    const hrs = i >= 0 ? laneHours(LANES[i][3]) : Math.round(distanceKm(A, B) / 800 + 3);
    legs.push({ a: from, b: to, mode: 'air', hours: hrs, scheduled: i >= 0 });
    hours = hrs;
  } else if (mode === 'sea') {
    const path = networkPath(from, to, 'sea', 48);
    if (path) {
      for (let k = 0; k < path.length - 1; k++) {
        const i = laneIndex(path[k], path[k + 1], 'sea');
        legs.push({ a: path[k], b: path[k + 1], mode: 'sea', hours: laneHours(LANES[i][3]), scheduled: true });
      }
      hours = legs.reduce((s, x) => s + x.hours, 0) + 48 * (legs.length - 1);
    } else {
      const hrs = Math.round(((distanceKm(A, B) * 1.3) / 700) * 24 + 72);
      legs.push({ a: from, b: to, mode: 'sea', hours: hrs, scheduled: false });
      hours = hrs;
    }
  } else {
    if (A.land !== B.land) return { error: `There is no road or rail corridor between ${A.city} and ${B.city}. Try sea or air.` };
    const i = laneIndex(from, to, 'land');
    const hrs = i >= 0 ? laneHours(LANES[i][3]) : Math.round(((distanceKm(A, B) * 1.35) / 650) * 24 + 24);
    legs.push({ a: from, b: to, mode: 'road', hours: hrs, scheduled: i >= 0 });
    hours = hrs;
  }
  const km = legs.reduce((s, x) => s + distanceKm(hubById[x.a], hubById[x.b]) * (x.mode === 'sea' ? 1.3 : x.mode === 'road' ? 1.35 : 1), 0);

  let volumetric, chargeable, basis, product;
  const lines = [];
  if (mode === 'air') {
    volumetric = (l * w * h * pieces) / VOL_RULE.air.div;
    chargeable = Math.max(weight, volumetric);
    basis = `${fmt(chargeable)} kg chargeable`;
    product = 'Consolidated air';
    const freight = Math.max(180, chargeable * (1.45 + 0.00029 * km));
    lines.push(['Air freight', freight], ['Fuel and security surcharges', freight * 0.19], ['Origin and destination handling', 85 + 0.09 * chargeable], ['Export and import documents', 75]);
  } else if (mode === 'sea') {
    volumetric = cbm * VOL_RULE.sea.perCbm;
    chargeable = Math.max(weight, volumetric);
    const wm = chargeable / 1000;
    if (wm <= 15) {
      product = 'Sea LCL (shared container)';
      basis = `${fmt(wm, 2)} W/M (revenue tonnes)`;
      const freight = Math.max(120, wm * (22 + 0.0058 * km));
      lines.push(['Ocean freight', freight], ['Bunker and currency adjustment', freight * 0.12], ['Container freight station handling', 60 + 45 * wm], ['Documents and customs filing', 110]);
    } else {
      const n = Math.max(Math.ceil(cbm / 62), Math.ceil(weight / 26500), 1);
      product = `Sea FCL, ${n} × 40' high cube`;
      basis = `${n} container${n > 1 ? 's' : ''}`;
      const freight = n * (650 + 0.16 * km);
      lines.push(['Ocean freight', freight], ['Bunker and currency adjustment', freight * 0.14], ['Terminal handling, both ends', n * 380], ['Documents and customs filing', 140]);
    }
  } else {
    volumetric = cbm * VOL_RULE.road.perCbm;
    chargeable = Math.max(weight, volumetric);
    if (chargeable >= 11000) {
      const n = Math.ceil(chargeable / 24000);
      product = `Full truckload, ${n} trailer${n > 1 ? 's' : ''}`;
      basis = `${n} × 13.6 m trailer`;
      const freight = n * (220 + 1.35 * km);
      lines.push(['Line haul', freight], ['Fuel surcharge', freight * 0.16], ['Loading and unloading', 60 * n]);
    } else {
      product = 'Groupage (part load)';
      basis = `${fmt(chargeable)} kg chargeable`;
      const freight = Math.max(110, chargeable * (0.05 + 0.000085 * km));
      lines.push(['Road freight', freight], ['Fuel surcharge', freight * 0.16], ['Handling', 60]);
    }
    if (A.country !== B.country) lines.push(['Border crossing and customs', 90]);
  }
  const total = lines.reduce((s, x) => s + x[1], 0);
  const door = mode === 'air' ? [hours / 24 + 2, hours / 24 + 4] : mode === 'sea' ? [hours / 24 + 4, hours / 24 + 8] : [hours / 24 + 0.5, hours / 24 + 2];
  return {
    legs, hours, km: Math.round(km), cbm, volumetric, chargeable, basis, product,
    lines: lines.map(([k, v]) => [k, Math.round(v)]),
    total: [round10(total * 0.94), round10(total * 1.08)],
    door: [Math.max(1, Math.round(door[0])), Math.max(2, Math.round(door[1]))],
  };
}

export function fmt(n, d = 0) {
  return Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}

// Demo shipments. Event times are hours relative to "now", so the timelines always look current.
export const TRACK_FORMAT = /^MRD-?\d{4}-?\d{4}$/;
export const SHIPMENTS = {
  'MRD-4827-1093': {
    status: 'In transit at sea', state: 'transit', legs: [['CTG', 'RTM']], progress: 0.42,
    service: "Sea FCL, 1 × 40' high cube", container: 'MRDU 482719 3', cargo: 'Knitted garments, 1,240 cartons', weight: '11,860 kg',
    shipper: 'Loomfield Apparel, Chattogram', consignee: 'Loomfield Europe DC, Venlo',
    events: [
      [-430, 'Booking confirmed', 'Chattogram, Bangladesh', 'Asia/Dhaka'],
      [-380, 'Empty container released to shipper', 'Chattogram, Bangladesh', 'Asia/Dhaka'],
      [-330, 'Full container gated in at Chattogram port', 'Chattogram, Bangladesh', 'Asia/Dhaka'],
      [-310, 'Export customs cleared', 'Chattogram, Bangladesh', 'Asia/Dhaka'],
      [-290, 'Loaded on MV Selat Horizon, voyage 041W', 'Chattogram, Bangladesh', 'Asia/Dhaka'],
      [-190, 'Port call', 'Colombo, Sri Lanka', 'Asia/Colombo'],
      [-6, 'Position report: Arabian Sea, on schedule', 'At sea', 'Asia/Dubai'],
      [150, 'Suez Canal transit', 'Suez, Egypt', 'Africa/Cairo'],
      [414, 'Arrival at Rotterdam Maasvlakte', 'Rotterdam, Netherlands', 'Europe/Amsterdam'],
      [440, 'Import customs clearance', 'Rotterdam, Netherlands', 'Europe/Amsterdam'],
      [470, 'Delivery to consignee', 'Venlo, Netherlands', 'Europe/Amsterdam'],
    ],
  },
  'MRD-3310-5520': {
    status: 'Delivered', state: 'delivered', legs: [['SHA', 'LAX']], progress: 1,
    service: 'Sea LCL, 14.2 m³', container: 'MRDU 331055 0', cargo: 'Kitchen appliances, 38 pallets', weight: '6,940 kg',
    shipper: 'Huaxin Home Products, Ningbo', consignee: 'Pacific Range Retail, Ontario CA',
    events: [
      [-560, 'Booking confirmed', 'Shanghai, China', 'Asia/Shanghai'],
      [-500, 'Cargo received at Waigaoqiao CFS', 'Shanghai, China', 'Asia/Shanghai'],
      [-470, 'Export customs cleared', 'Shanghai, China', 'Asia/Shanghai'],
      [-452, 'Departed on MV Pacific Lantern, voyage 228E', 'Shanghai, China', 'Asia/Shanghai'],
      [-96, 'Arrived at Port of Los Angeles', 'Los Angeles, United States', 'America/Los_Angeles'],
      [-80, 'Import customs released', 'Los Angeles, United States', 'America/Los_Angeles'],
      [-58, 'Devanned at Carson transload facility', 'Carson, United States', 'America/Los_Angeles'],
      [-30, 'Delivered, signed by M. Ortega', 'Ontario, United States', 'America/Los_Angeles'],
    ],
  },
  'MRD-7715-0042': {
    status: 'Out for delivery', state: 'out', legs: [['SIN', 'SYD']], progress: 0.96,
    service: 'Consolidated air, 4 pieces', container: 'AWB 618-7715 0042', cargo: 'Medical imaging parts', weight: '312 kg (chargeable 406 kg)',
    shipper: 'Lumetra Devices, Singapore', consignee: 'St Clare Imaging, Sydney',
    events: [
      [-40, 'Booking confirmed', 'Singapore', 'Asia/Singapore'],
      [-31, 'Received at Changi air cargo terminal', 'Singapore', 'Asia/Singapore'],
      [-27, 'Security screened and built onto pallet', 'Singapore', 'Asia/Singapore'],
      [-20, 'Departed on flight MRA 218', 'Singapore', 'Asia/Singapore'],
      [-12, 'Arrived at Sydney air cargo terminal', 'Sydney, Australia', 'Australia/Sydney'],
      [-7, 'Biosecurity and customs cleared', 'Sydney, Australia', 'Australia/Sydney'],
      [-2, 'Out for delivery with Meridian van 14', 'Sydney, Australia', 'Australia/Sydney'],
      [3, 'Delivery to consignee', 'Sydney, Australia', 'Australia/Sydney'],
    ],
  },
  'MRD-2069-8814': {
    status: 'Transferring from sea to air', state: 'transfer', legs: [['NSA', 'JEA'], ['JEA', 'RTM']], progress: 0.55,
    service: 'Sea-air via Dubai, 6 pallets', container: 'MRDU 206988 1', cargo: 'Pump spare parts', weight: '2,480 kg',
    shipper: 'Kirloskar Flow Systems, Pune', consignee: 'Nordhaven Process, Antwerp',
    events: [
      [-260, 'Booking confirmed', 'Mumbai, India', 'Asia/Kolkata'],
      [-232, 'Loaded on MV Gulf Courier, voyage 77N', 'Nhava Sheva, India', 'Asia/Kolkata'],
      [-140, 'Arrived at Jebel Ali', 'Dubai, United Arab Emirates', 'Asia/Dubai'],
      [-128, 'Transferred to Meridian sea-air terminal', 'Dubai, United Arab Emirates', 'Asia/Dubai'],
      [-5, 'Booked on flight MRA 551, pallets built', 'Dubai, United Arab Emirates', 'Asia/Dubai'],
      [18, 'Departure from Dubai World Central', 'Dubai, United Arab Emirates', 'Asia/Dubai'],
      [26, 'Arrival at Amsterdam Schiphol', 'Amsterdam, Netherlands', 'Europe/Amsterdam'],
      [44, 'Delivery to consignee', 'Antwerp, Belgium', 'Europe/Brussels'],
    ],
  },
  'MRD-5402-7731': {
    status: 'Customs inspection', state: 'hold', legs: [['EWR', 'SSZ']], progress: 0.9,
    service: "Sea FCL, 1 × 20' standard", container: 'MRDU 540277 6', cargo: 'Laboratory reagents (non-hazardous)', weight: '9,120 kg',
    shipper: 'Brightwell Scientific, New Jersey', consignee: 'Instituto Vale Diagnósticos, Campinas',
    events: [
      [-470, 'Booking confirmed', 'New York, United States', 'America/New_York'],
      [-430, 'Loaded on MV Atlantic Meridian, voyage 12S', 'Port Newark, United States', 'America/New_York'],
      [-120, 'Arrived at Santos', 'Santos, Brazil', 'America/Sao_Paulo'],
      [-60, 'Discharged and moved to bonded yard', 'Santos, Brazil', 'America/Sao_Paulo'],
      [-38, 'Selected for physical inspection by customs, documents submitted', 'Santos, Brazil', 'America/Sao_Paulo'],
      [30, 'Inspection and release (revised)', 'Santos, Brazil', 'America/Sao_Paulo'],
      [60, 'Delivery to consignee (revised)', 'Campinas, Brazil', 'America/Sao_Paulo'],
    ],
  },
};
export const DEMO_CODES = Object.keys(SHIPMENTS);

export function normalizeCode(raw) {
  const s = String(raw || '').toUpperCase().replace(/\s+/g, '');
  const m = s.match(/^MRD-?(\d{4})-?(\d{4})$/);
  return m ? `MRD-${m[1]}-${m[2]}` : s;
}
