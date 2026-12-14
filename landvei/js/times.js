// Timetable sums: the next departures counted from today, and looking a box up by its number.
import { LANES, SHIPMENTS } from './data.js';
import { PLACES } from './net.js';

const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const fmtDate = d => `${D[d.getDay()]} ${d.getDate()} ${M[d.getMonth()]}`;
// places left: steady for one departure, different for the next
const free = (id, d) => { let h = 0; for (const c of id + d.toDateString()) h = (h * 31 + c.charCodeAt(0)) % 9973; return h % 14; };
export function laneDates(lane, n = 6, now = new Date()) {
  const out = []; for (let i = 0; out.length < n && i < 60; i++) { const d = new Date(now); d.setDate(d.getDate() + i); const [h, m] = lane.at.split(':'); d.setHours(+h, +m, 0, 0); if (lane.days.includes(d.getDay() || 7) && d > now) out.push({ date: d, free: free(lane.id, d) }); }
  return out;
}
export function nextDepartures(n) {
  return LANES.flatMap(l => laneDates(l, 2).map(x => ({ ...x, lane: l }))).sort((a, b) => a.date - b.date).slice(0, n).map(x => ({ lane: x.lane, free: x.free, from: PLACES[x.lane.from].name, to: PLACES[x.lane.to].name, when: `${D[x.date.getDay()]} ${x.lane.at}` }));
}
const clean = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
export const findShipment = no => { const q = clean(no); return q ? SHIPMENTS.find(s => clean(s.no) === q || clean(s.no).slice(2) === q) : undefined; };
