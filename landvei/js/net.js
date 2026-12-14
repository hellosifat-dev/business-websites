// The Landvei network: depots, the legs between them, and the sums that turn a route into days and a price.
import { distance } from './geo.js';

const D = (id, name, lon, lat, kind = 'depot') => ({ id, name, at: [lon, lat], kind });
export const PLACES = Object.fromEntries([
  D('lodz', 'Łódź', 19.46, 51.76), D('warsaw', 'Warsaw', 21.01, 52.23), D('poznan', 'Poznań', 16.93, 52.41), D('wroclaw', 'Wrocław', 17.03, 51.11), D('krakow', 'Kraków', 19.94, 50.06), D('swinoujscie', 'Świnoujście', 14.28, 53.9, 'port'), D('gdynia', 'Gdynia', 18.5, 54.5, 'port'),
  D('prague', 'Prague', 14.42, 50.08), D('brno', 'Brno', 16.6, 49.2), D('vienna', 'Vienna', 16.37, 48.21), D('munich', 'Munich', 11.58, 48.14), D('berlin', 'Berlin', 13.4, 52.52), D('hamburg', 'Hamburg', 9.99, 53.55), D('rostock', 'Rostock', 12.1, 54.06, 'port'), D('duisburg', 'Duisburg', 6.76, 51.43), D('rotterdam', 'Rotterdam', 4.48, 51.92), D('vilnius', 'Vilnius', 25.28, 54.69), D('riga', 'Riga', 24.1, 56.95), D('tallinn', 'Tallinn', 24.75, 59.4, 'port'),
  D('copenhagen', 'Copenhagen', 12.5, 55.68), D('trelleborg', 'Trelleborg', 13.16, 55.42, 'port'), D('karlskrona', 'Karlskrona', 15.59, 56.2, 'port'), D('gothenburg', 'Gothenburg', 11.99, 57.7), D('stockholm', 'Stockholm', 18.07, 59.33), D('sundsvall', 'Sundsvall', 17.28, 62.39), D('umea', 'Umeå', 20.26, 63.83), D('kiruna', 'Kiruna', 20.23, 67.86), D('oslo', 'Oslo', 10.75, 59.91), D('bergen', 'Bergen', 5.35, 60.39), D('trondheim', 'Trondheim', 10.4, 63.43), D('bodo', 'Bodø', 14.5, 67.28), D('narvik', 'Narvik', 17.43, 68.4), D('tromso', 'Tromsø', 18.95, 69.6),
  D('helsinki', 'Helsinki', 24.94, 60.2, 'port'), D('tampere', 'Tampere', 23.76, 61.5), D('oulu', 'Oulu', 25.5, 65)
].map(p => [p.id, p]));

// from, to, how, kilometres, hours, optional bends for the drawing (longitude, latitude)
export const LEGS = [
  ['lodz', 'warsaw', 'road', 135], ['lodz', 'poznan', 'road', 215], ['lodz', 'wroclaw', 'road', 220], ['lodz', 'krakow', 'road', 265], ['lodz', 'gdynia', 'road', 340], ['warsaw', 'gdynia', 'road', 350], ['warsaw', 'vilnius', 'road', 460], ['warsaw', 'krakow', 'road', 295],
  ['poznan', 'swinoujscie', 'road', 285, 0, [15, 53.2]], ['poznan', 'berlin', 'road', 270], ['poznan', 'wroclaw', 'road', 180], ['wroclaw', 'prague', 'road', 335], ['krakow', 'brno', 'road', 330], ['brno', 'prague', 'road', 205], ['brno', 'vienna', 'road', 135], ['vienna', 'munich', 'road', 435], ['munich', 'prague', 'road', 385], ['prague', 'berlin', 'road', 350], ['berlin', 'rostock', 'road', 230], ['berlin', 'hamburg', 'road', 290], ['berlin', 'swinoujscie', 'road', 235], ['hamburg', 'rostock', 'road', 190], ['hamburg', 'duisburg', 'road', 380], ['duisburg', 'rotterdam', 'road', 225], ['hamburg', 'copenhagen', 'road', 475, 0, [9.5, 54.9, 10.4, 55.4]], ['munich', 'duisburg', 'road', 620], ['vilnius', 'riga', 'road', 295], ['riga', 'tallinn', 'road', 310],
  ['copenhagen', 'trelleborg', 'road', 60], ['trelleborg', 'karlskrona', 'road', 205], ['trelleborg', 'gothenburg', 'road', 305], ['karlskrona', 'stockholm', 'road', 500], ['gothenburg', 'oslo', 'road', 295], ['gothenburg', 'stockholm', 'road', 470], ['stockholm', 'sundsvall', 'road', 375], ['sundsvall', 'umea', 'road', 265], ['sundsvall', 'trondheim', 'road', 440], ['oslo', 'bergen', 'road', 465], ['oslo', 'trondheim', 'road', 495], ['trondheim', 'bodo', 'road', 705, 0, [13.2, 65.6]], ['bodo', 'narvik', 'road', 300], ['narvik', 'tromso', 'road', 235], ['narvik', 'kiruna', 'road', 180], ['umea', 'oulu', 'road', 480, 0, [22, 65.6, 24.2, 65.9]], ['helsinki', 'tampere', 'road', 180], ['tampere', 'oulu', 'road', 490], ['umea', 'kiruna', 'road', 600],
  ['swinoujscie', 'trelleborg', 'ferry', 190, 6.5], ['rostock', 'trelleborg', 'ferry', 160, 6], ['gdynia', 'karlskrona', 'ferry', 310, 10.5], ['tallinn', 'helsinki', 'ferry', 88, 2.5], ['stockholm', 'helsinki', 'ferry', 440, 16, [19.6, 59.6, 22.6, 59.6]], ['rostock', 'helsinki', 'ferry', 1150, 29, [14, 54.9, 17, 55.6, 19.8, 57, 20.8, 58.6, 22.5, 59.5]],
  ['trelleborg', 'stockholm', 'rail', 640, 10, [14.2, 57.4]], ['stockholm', 'sundsvall', 'rail', 400, 6], ['sundsvall', 'umea', 'rail', 285, 4.5], ['umea', 'kiruna', 'rail', 620, 9, [20.4, 65.6]], ['kiruna', 'narvik', 'rail', 170, 3.5], ['trelleborg', 'gothenburg', 'rail', 320, 5], ['gothenburg', 'oslo', 'rail', 340, 6], ['rotterdam', 'duisburg', 'rail', 240, 4], ['duisburg', 'hamburg', 'rail', 400, 7], ['vienna', 'prague', 'rail', 400, 7], ['munich', 'duisburg', 'rail', 660, 11], ['oslo', 'trondheim', 'rail', 550, 9], ['trondheim', 'bodo', 'rail', 730, 12, [13.6, 65.8]], ['helsinki', 'tampere', 'rail', 190, 3], ['tampere', 'oulu', 'rail', 500, 8]
].map(([a, b, how, km, h, via]) => ({ a, b, how, km, h: h || km / 64, via: via || [] }));

export const HOW = { road: { name: 'Lorry', rate: 1.32, co2: 0.82, wait: 0 }, ferry: { name: 'Ferry', rate: 1.75, co2: 0.46, wait: 2.5 }, rail: { name: 'Night train', rate: 0.64, co2: 0.07, wait: 4 } };
const LIFT = 86, HANDOVER = 148;

export function nearest(at) { let best = null, d = 1e9; for (const p of Object.values(PLACES)) { const k = distance(at, p.at); if (k < d) { d = k; best = p; } } return { place: best, km: Math.round(d * 1.24) }; }

// Cheapest way through the network. roadOnly keeps to lorries and the ferries they need.
export function route(from, to, roadOnly = false) {
  const cost = { [from + '|']: 0 }, prev = {}, open = new Set([from + '|']);
  while (open.size) {
    let cur = null; for (const k of open) if (cur === null || cost[k] < cost[cur]) cur = k;
    open.delete(cur); const [node, last] = cur.split('|');
    if (node === to) { const legs = []; let k = cur; while (prev[k]) { legs.unshift(prev[k].leg); k = prev[k].k; } return legs; }
    for (const l of LEGS) {
      if (l.a !== node && l.b !== node || roadOnly && l.how === 'rail') continue;
      const n = l.a === node ? l.b : l.a, m = HOW[l.how], c = cost[cur] + l.km * m.rate + (last && last !== l.how ? LIFT : 0) + l.h * 3 + (last !== l.how ? m.wait * 4 : 0), k = n + '|' + l.how;
      if (cost[k] === undefined || c < cost[k]) { cost[k] = c; prev[k] = { k: cur, leg: { ...l, from: node, to: n, flip: l.b === node } }; open.add(k); }
    }
  }
  return [];
}

// pallets: 1 to 18; weight in kilos; first and last kilometres from the pins
export function quote({ from, to, pallets = 18, weight = 4000, cold = false, tail = false, extraKm = 0 }) {
  if (from === to && extraKm < 1) return null;
  const legs = from === to ? [] : route(from, to), all = from === to ? [] : route(from, to, true), sum = (ls, f) => ls.reduce((s, l) => s + f(l), 0);
  let lifts = 0; legs.forEach((l, i) => { if (i && legs[i - 1].how !== l.how && (l.how === 'rail' || legs[i - 1].how === 'rail')) lifts++; });
  const km = sum(legs, l => l.km) + extraKm, share = pallets >= 16 ? 1 : Math.min(1, pallets / 18 * 1.38 + 0.03);
  const haul = sum(legs, l => l.km * HOW[l.how].rate) + extraKm * 1.6, heavy = Math.max(0, weight - 8000) * 0.021;
  const parts = [['Carriage', haul * share], ['Lifts between wheels and rails', lifts * LIFT * share], ['Collection, seal and delivery', HANDOVER]];
  if (from !== to && PLACES[from].at[1] - PLACES[to].at[1] > 4) parts.push(['Going back south, less a quarter', -haul * share * 0.25]);
  if (heavy) parts.push(['Weight over 8 tonnes', heavy]); if (cold) parts.push(['Held at 4 °C', (90 + km * 0.11) * share]); if (tail) parts.push(['Tail lift at the door', 45]);
  let hours = extraKm / 55, last = ''; for (const l of legs) { hours += l.h + (l.how !== last ? HOW[l.how].wait : 0); last = l.how; } const drive = sum(legs.filter(l => l.how === 'road'), l => l.h); hours += Math.floor(drive / 9) * 11 + 3;
  const tonne = 0.35 + weight / 20000, co2 = (sum(legs, l => l.km * HOW[l.how].co2) + extraKm * 0.82) * tonne, co2road = (sum(all, l => l.km * HOW[l.how].co2) + extraKm * 0.82) * tonne;
  return { legs, km, lifts, hours, days: Math.max(1, Math.ceil(hours / 24)), parts: parts.map(p => [p[0], Math.round(p[1])]), price: parts.reduce((s, p) => s + Math.round(p[1]), 0), co2: Math.round(co2), co2road: Math.round(co2road) };
}
export const euro = n => (n < 0 ? '−' : '') + '€' + Math.abs(Math.round(n)).toLocaleString('en-GB');
