// One line in profile: pull the box along the hills, the sea and the rails and read the clock.
import { $, drag, clamp, reduced } from './core.js';
import { LANES } from './data.js';
import { PLACES, HOW, quote, euro } from './net.js';
import { laneDates, fmtDate } from './times.js';
import { ICON } from './map.js';
const l = LANES.find(x => x.id === new URLSearchParams(location.search).get('id')) || LANES[0], r = quote({ from: l.from, to: l.to, weight: 6000 }), name = `${PLACES[l.from].name} to ${PLACES[l.to].name}`, gb = n => Math.round(n).toLocaleString('en-GB');
document.title = `${name} | Landvei`; $('#ln-h').textContent = name; $('#ln-note').textContent = `${l.note} ${gb(r.km)} km in ${r.days} days, ${euro(r.price)} for a full box.`; $('#ln-book').href = `quote.html?from=${l.from}&to=${l.to}`;

/* legs of the same kind joined, with their place along the way */
const seg = []; let km = 0;
for (const x of r.legs) { const p = seg.at(-1); if (p && p.how === x.how) { p.via.push(x.from); p.h += x.h; p.to = x.to; p.b += x.km; } else seg.push({ how: x.how, h: x.h, from: x.from, to: x.to, via: [], a: km, b: km + x.km }); km += x.km; }
const phone = innerWidth < 700, W = phone ? 780 : 1600, H = phone ? 620 : 470, base = H * 0.64, X = k => 30 + k / r.km * (W - 60), shores = seg.filter(q => q.how === 'ferry').flatMap(q => [q.a, q.b]);
const legAt = k => seg.find(q => k <= q.b) || seg.at(-1);
const ground = (k, s = legAt(k)) => { if (s.how === 'ferry') return base + 24; const e = clamp(Math.min(900, ...shores.map(q => Math.abs(k - q))) / 60), n = s.how === 'rail' ? 1.5 : 0.8; return base + 16 - e * n * (34 + 26 * Math.sin(k * 0.011 + 1) + 14 * Math.sin(k * 0.027)); };
let land = `M0 ${H}L0 ${ground(0).toFixed(1)}`, road = '', tags = '', px = -999, row = 0;
for (const s of seg) { let d = ''; for (let i = 0; i <= 70; i++) { const k = s.a + (s.b - s.a) * i / 70, p = `${X(k).toFixed(1)} ${ground(k, s).toFixed(1)}`; land += 'L' + p; d += (i ? 'L' : 'M') + p; } road += `<path d="${d}" fill="none" stroke="${s.how === 'rail' ? '#12302E' : s.how === 'ferry' ? '#7FC0CE' : '#35434A'}" stroke-width="${s.how === 'ferry' ? 4 : 9}"${s.how === 'rail' ? ' stroke-dasharray="10 7"' : ''}/>`; }
land += `L${W} ${ground(r.km).toFixed(1)}L${W} ${H}Z`;
[l.from, ...seg.map(s => s.to)].forEach((id, i) => {
  const k = i ? seg[i - 1].b : 0, x = X(k), end = i === seg.length, a = i === 0 ? 'start' : end ? 'end' : 'middle'; row = x - px < (phone ? 190 : 150) ? row + 1 : 0; px = x; const y = H - 26 - (row % 3) * (phone ? 38 : 30);
  tags += `<path d="M${x} ${ground(k) + 6}V${y - 24}" stroke="#12302E" stroke-width="2"/><text x="${a === 'start' ? x - 6 : end ? x + 6 : x}" y="${y}" text-anchor="${a}" font-family="Overpass" font-weight="800" font-size="${phone ? 27 : 20}" fill="#12302E" stroke="#C9DAD0" stroke-width="5" paint-order="stroke">${PLACES[id].name}</text>`;
});
$('#prof').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="slider" tabindex="0" aria-label="Pull the box along the line" aria-valuemin="0" aria-valuemax="${r.km}"><path d="${land}" fill="#C9DAD0"/>${seg.filter(s => s.how === 'ferry').map(s => `<path d="M${X(s.a)} ${base + 24}H${X(s.b)}L${X(s.b) - 8} ${base + 74}H${X(s.a) + 8}Z" fill="#155768"/>`).join('')}${road}${tags}<g id="pb"><g id="carrier"></g></g><text id="pt1" font-family="Anybody" font-weight="850" font-size="${phone ? 46 : 46}" fill="#F6F4EC"></text><text id="pt2" font-family="Overpass" font-weight="600" font-size="${phone ? 28 : 21}" fill="#F6F4EC"></text></svg>`;

const svg = $('#prof svg'), pb = $('#pb'), car = $('#carrier'), t1 = $('#pt1'), t2 = $('#pt2');
const BOXS = '<path d="M-38-46h76v34h-76z" fill="#D0301F"/><path d="M-38-40h76M-38-18h76" stroke="#F6F4EC" stroke-width="2.500"/>', wheel = (xs, y = -5) => xs.map(x => `<circle cx="${x}" cy="${y}" r="6.500"/>`).join('');
const CAR = {
  road: BOXS + `<path d="M42-38h18l10 16v14H42z" fill="#F6F4EC"/><path d="M52-34h7l7 12H52z" fill="#24424C"/><path d="M-38-12H70v5H-38z" fill="#12302E"/><g fill="#12302E" stroke="#F6F4EC" stroke-width="3">${wheel([-24, -6, 55])}</g>`,
  ferry: '<g transform="translate(0 -14)">' + BOXS + '</g><path d="M-84-74h34v48h-34z" fill="#F6F4EC"/><path d="M-78-66h22v8h-22z" fill="#24424C"/><path d="M-72-92h14v18h-14z" fill="#D0301F"/><path d="M-96-26H96l-18 34H-82z" fill="#F6F4EC"/><path d="M-90-14H90" stroke="#1C4A45" stroke-width="6"/>',
  rail: BOXS + `<path d="M-46-12H46v5H-46z" fill="#12302E"/><path d="M52-50h62q22 0 34 42H52z" fill="#1C4A45"/><path d="M112-42h12q8 4 13 14h-25z" fill="#FFCB62"/><path d="M52-16h92v5H52z" fill="#D0301F"/><g fill="#12302E" stroke="#F6F4EC" stroke-width="2.500">${wheel([-30, -14, 14, 30, 68, 84, 114, 130], -4)}</g>`
};
let at = 0, how = '', used = false, gl = 0; const sc = phone ? 1.2 : 1.1;
function go(k) {
  at = clamp(k, 0, r.km); const s = legAt(at), e = r.km / 260, a0 = Math.max(s.a, at - e), b0 = Math.min(s.b, at + e), a = s.how === 'ferry' ? 0 : Math.atan2(ground(b0, s) - ground(a0, s), X(b0) - X(a0)) * 57.3; if (s.how !== how) { how = s.how; car.innerHTML = CAR[how]; }
  const x = clamp(X(at), 50 * sc, W - 80 * sc); pb.setAttribute('transform', `translate(${x.toFixed(1)} ${(ground(at, s) - 4).toFixed(1)}) rotate(${a.toFixed(1)}) scale(${sc})`);
  const h = seg.reduce((n, q) => n + q.h * clamp((at - q.a) / (q.b - q.a)), 0), tx = clamp(x - 60, 30, W - (phone ? 500 : 400)); t1.setAttribute('x', tx); t2.setAttribute('x', tx); t1.setAttribute('y', phone ? 76 : 70); t2.setAttribute('y', phone ? 116 : 104);
  t1.textContent = `${gb(at)} km`; t2.textContent = at > r.km - 1 ? `Arrived after ${Math.round(h)} hours of travel` : `${HOW[how].name} to ${PLACES[s.to].name}, ${gb(r.km - at)} km to go`; svg.setAttribute('aria-valuenow', Math.round(at)); svg.setAttribute('aria-valuetext', `${t1.textContent}. ${t2.textContent}`);
}
function glide(to, ms = 500) { const a = at, t0 = performance.now(), id = ++gl; if (reduced) return go(to); const f = n => { if (id !== gl) return; const p = clamp((n - t0) / ms), e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2; go(a + (to - a) * e); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
drag(svg, { start: e => { used = true; const b = svg.getBoundingClientRect(), k = ((e.clientX - b.left) / b.width * W - 30) / (W - 60) * r.km; gl++; if (Math.abs(k - at) > r.km * 0.12) glide(k); }, move: dx => { if (dx) { gl++; go(at + dx * r.km / (svg.getBoundingClientRect().width * (W - 60) / W)); } } });
svg.addEventListener('keydown', e => { const d = { ArrowRight: 60, ArrowLeft: -60, PageUp: 300, PageDown: -300, Home: -1e5, End: 1e5 }[e.key]; if (d) { e.preventDefault(); used = true; gl++; go(at + d); } });
go(0); setTimeout(() => { if (!used) glide(r.km * 0.36, 2600); }, 900);

let h0 = 0;
$('.stopline').innerHTML = `<li>${ICON[seg[0].how]}<span><b>${PLACES[l.from].name}</b><small>Sealed and collected, ${l.at}</small></span><span>0 km</span></li>` + seg.map((s, i) => { h0 += s.h; const n = seg[i + 1], via = s.via.map(v => PLACES[v].name); return `<li>${ICON[(n || s).how]}<span><b>${PLACES[s.to].name}</b><small>${n ? `From ${HOW[s.how].name.toLowerCase()} to ${HOW[n.how].name.toLowerCase()}` : 'Seal checked and cut'}${via.length ? `. On the way: ${via.join(', ')}` : ''}</small></span><span>${gb(s.b)} km</span></li>`; }).join('');
$('.next-dep').innerHTML = laneDates(l, 5).map(d => { const iso = `${d.date.getFullYear()}-${String(d.date.getMonth() + 1).padStart(2, '0')}-${String(d.date.getDate()).padStart(2, '0')}`; return `<li><span>${fmtDate(d.date)}, ${l.at}<br>${d.free ? `${d.free} ${d.free === 1 ? 'place' : 'places'} left` : 'Full'}</span>${d.free ? `<a class="plain" href="quote.html?from=${l.from}&to=${l.to}&date=${iso}">Book it</a>` : '<span>Try the next one</span>'}</li>`; }).join('');
