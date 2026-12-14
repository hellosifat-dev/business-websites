// The timetable: filter, sort, and a strip that shows how much of each line is road, sea and rail.
import { $, $$, esc } from './core.js';
import { LANES } from './data.js';
import { PLACES, quote, euro } from './net.js';
import { laneDates, DAY_NAMES, fmtDate } from './times.js';
const list = $('.lanes'), q = $('#f-q'), day = $('#f-day'), sort = $('#f-sort'), plain = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/ø/g, 'o');
DAY_NAMES.slice(0, 6).forEach((d, i) => day.add(new Option(d, i + 1)));
const all = LANES.map(l => {
  const r = quote({ from: l.from, to: l.to, weight: 6000 }), n = laneDates(l, 1)[0];
  return { ...l, r, n, rail: r.legs.filter(x => x.how === 'rail').reduce((s, x) => s + x.km, 0) / r.km, names: PLACES[l.from].name + ' to ' + PLACES[l.to].name, towns: plain([l.from, ...r.legs.map(x => x.to)].map(i => PLACES[i].name).join(' ')) };
});
const widths = () => $$('.strip', list).forEach(s => s.style.setProperty('--w', s.clientWidth - 30));
function draw() {
  const t = plain(q.value.trim()), d = +day.value, by = { next: (a, b) => a.n.date - b.n.date, price: (a, b) => a.r.price - b.r.price, days: (a, b) => a.r.hours - b.r.hours, rail: (a, b) => b.rail - a.rail }[sort.value];
  list.innerHTML = all.filter(l => (!t || l.towns.includes(t)) && (!d || l.days.includes(d))).sort(by).map(l => `<a class="lane" href="lane.html?id=${l.id}"><h2>${l.names}</h2><span class="strip" aria-hidden="true">${l.r.legs.map(x => `<i class="${x.how}" style="--f:${x.km}"></i>`).join('')}<b></b></span><span class="when">${fmtDate(l.n.date)}, ${l.at}<br>${l.r.days} days, ${l.n.free ? l.n.free + ' places left' : 'full'}</span><span class="pr">${euro(l.r.price)}</span></a>`).join('')
    || `<div class="none"><p class="lead">No line stops in “${esc(q.value)}”${d ? ' on ' + DAY_NAMES[d - 1] : ''}. We still go there by arrangement.</p><p style="margin-top:14px"><a class="btn" href="quote.html">Price it on the map</a></p></div>`;
  widths();
}
[q, day, sort].forEach(e => e.addEventListener('input', draw)); draw(); addEventListener('resize', widths);
