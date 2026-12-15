// Ninety years of one swimming pool, on a slider. And what it costs to jump into it now.
import { $, $$, reduced, loop, boot } from './core.js';
import { speckle } from './stuff.js';
import { Figure, Stage, POSES, blend, clamp, mix, smooth, hasGL } from './rig.js';

const EVENTS = [
  [1936, 'The mayor opens Tenter Lane Baths, dives in wearing his chain, and has to be helped out by the chain.'], [1948, 'Swimming lessons for every eleven-year-old in the district, forty to a lane.'],
  [1962, 'The high board goes up. So does the number of people who come to watch and do not swim.'], [1978, 'A wave machine is fitted. It works on nine separate occasions.'],
  [1989, 'The boiler gives up. The regulars do not, and describe the water as bracing.'], [1994, 'The plug is pulled. It takes two days to empty and they find eleven rings, a bicycle and a chain of office.'],
  [2005, 'Empty. Pigeons mostly, and one very good echo.'], [2017, 'Kofi and Ines ask for the keys. They bring nine wooden boxes and a kettle.'],
  [2021, 'The climbing wall goes up where the high board was.'], [2026, 'Thirty-four classes a week, four thousand foam cubes, and nobody has ever found the pigeons.'],
];
const CONC = speckle(300, 5200, 'rgba(2,24,32,.20)', 'rgba(190,225,225,.11)', 3.4), svg = $('#tank-svg'), tank = $('#tank'), yr = $('#yr'); let lvl = .24, want = .24, year = 1936, W = 1, H = 1, wave, crest, boxes, board, wall, kick = 0, club = 0;
const prof = (x) => x < .3 ? .5 : x < .38 ? mix(.5, .66, smooth((x - .3) / .08)) : x < .62 ? .66 : x < .7 ? mix(.66, .9, smooth((x - .62) / .08)) : .9;
const level = (y) => y < 1994 ? .24 : y < 1996 ? .7 : 1.02;
const el = (t, a, to = svg) => { const n = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) n.setAttribute(k, a[k]); to.append(n); return n; };
function draw() {
  const r = tank.getBoundingClientRect(); W = r.width; H = r.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.textContent = ''; let e = ''; for (let i = 0; i <= 80; i++) e += (i ? 'L' : 'M') + `${(i / 80 * W).toFixed(1)} ${(prof(i / 80) * H).toFixed(1)}`;
  svg.innerHTML = `<defs><pattern id="conc" width="300" height="300" patternUnits="userSpaceOnUse"><image href="${CONC}" width="300" height="300"/></pattern><linearGradient id="wet" x2="0" y2="1"><stop stop-color="#3fb0b8" stop-opacity=".62"/><stop offset="1" stop-color="#0c5566" stop-opacity=".9"/></linearGradient></defs>`;
  board = el('path', { d: `M${W} ${H * .12}H${W * .8}M${W * .93} ${H * .12}V${H * .9}`, stroke: '#0B0B0C', 'stroke-width': 9, fill: 'none' }); wall = el('g', {}); { const d = `M${W * .9} ${H * .9}L${W * .86} ${H * .08}H${W + 9}V${H * .9}z`; el('path', { d, fill: '#04222b', 'fill-opacity': .35, transform: 'translate(-12 10)' }, wall); el('clipPath', { id: 'lean' }, wall).innerHTML = `<path d="${d}"/>`; el('image', { href: 'img/crag.webp', x: W * .85, y: H * .06, width: Math.max(W * .17, H * .7), height: H * .86, preserveAspectRatio: 'xMidYMid slice', 'clip-path': 'url(#lean)' }, wall); el('path', { d: `M${W * .9} ${H * .9}L${W * .86} ${H * .08}H${W + 9}`, fill: 'none', stroke: '#c79a63', 'stroke-width': 8 }, wall); }
  boxes = el('g', {}); for (const [x, w, h, c] of [[.07, .05, .13, 'p0'], [.15, .045, .2, 'b-coral'], [.4, .05, .2, 'p1'], [.56, .05, .3, 'b-float'], [.74, .05, .16, 'p2']]) { const a = { x: x * W, y: prof(x + w / 2) * H - h * H, width: w * W, height: h * H }; el('rect', { ...a, x: a.x + 9, y: a.y + 8, fill: '#04222b', 'fill-opacity': .3 }, boxes); el('image', { ...a, href: `img/${c}.webp`, preserveAspectRatio: 'xMidYMin slice' }, boxes); }
  wave = el('path', { fill: 'url(#wet)' }); crest = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 5 }); el('path', { d: e + `V${H + 9}H0z`, fill: '#124b5b' }); el('path', { d: e + `V${H + 9}H0z`, fill: 'url(#conc)' }); for (const [c, w, y, k] of [['#6f8f92', 13, 6, ''], ['#dfeeea', 12, 5, '42 2'], ['#fff', 3, 1.5, '39 5']]) el('path', { d: e, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-dasharray': k, transform: `translate(0 ${y})` }); things();
}
function things() { for (const [n, v] of [[board, year >= 1962 && year < 2021], [wall, year >= 2021], [boxes, year >= 2017]]) { n.style.transition = 'opacity .3s'; n.style.opacity = v ? 1 : 0; } }
const surf = (x, t, a) => lvl * H + Math.sin(x / W * 17 + t * 1.8) * a + Math.sin(x / W * 31 - t * 2.3) * a * .5;
let st, f; const A = {}, B = {}; if (hasGL()) { st = new Stage($('#tk')); f = new Figure({ w: .02 }); st.add(f.root); st.cast = [.07, .05, .3]; }
const up = loop(tank, (dt, n) => {
  const t = reduced ? 0 : n / 1000, d = want - lvl; lvl += reduced ? d : clamp(d * (1 - Math.exp(-dt * 5)), -dt * .9, dt * .9); kick *= Math.exp(-dt * 1.6); const a = (year >= 1978 && year < 1984 ? 13 : 4) + Math.abs(d) * 30 + kick;
  let p = ''; for (let i = 0; i <= 40; i++) p += (i ? 'L' : 'M') + `${(i / 40 * W).toFixed(1)} ${surf(i / 40 * W, t, a).toFixed(1)}`; crest.setAttribute('d', p); wave.setAttribute('d', p + `V${H}H0z`); wave.style.display = crest.style.display = lvl < 1 ? '' : 'none';
  if (st) { // she floats while there is water, then sits on the bottom and waits for the club to turn up
    const u = st.unit, floor = prof(.5) * H, sy = surf(W * .5, t, a), dry = smooth(clamp((sy - floor + u * .5) / (u * .5))), to = year >= 2017 ? 1 : 0; club += (to - club) * (reduced ? 1 : 1 - Math.exp(-dt * 6));
    blend(POSES.flat, POSES.sit, dry, A); if (!reduced) { A.aN += Math.sin(t * 2) * 8 * (1 - dry); A.hN += Math.sin(t * 1.6) * 5 * (1 - dry); } blend(A, POSES.wave, smooth(club), B); if (club > .5 && !reduced) B.aN += Math.sin(n / 100) * 14;
    f.pose(B); f.place(W * .5 / u, -Math.min(sy + u * .12, floor - 2) / u, 'low'); st.draw();
  }
  return !reduced || Math.abs(d) > .002;
});
function go() { const y = +yr.value; if ((year < 1994) !== (y < 1994)) kick = 16; year = y; want = level(y); $('#yr-n').textContent = y; let t = EVENTS[0][1]; for (const e of EVENTS) if (e[0] <= y) t = e[1]; $('#yr-t').textContent = t; things(); up(); }
const fit = () => { draw(); if (st) { st.unit = H * .34; st.ox = st.oy = 0; st.size(W, H); } up(); }; new ResizeObserver(fit).observe(tank); fit(); go(); yr.addEventListener('input', go); tank.addEventListener('pointerdown', () => { kick = 18; up(); });

/* ---------- passes ---------- */
const PASS = [['Pay each time', 'No card, no promises', (w) => w * 4.33 * 10.5], ['Ten sessions', 'Good for a year, share it with whoever', (w) => w * 4.33 * 8.8], ['Monthly', 'As often as you like, stop any month', () => 46]];
const often = $$('.often button');
function cost(w) { const c = PASS.map((p) => p[2](w)), b = c.indexOf(Math.min(...c)); $('#passes').innerHTML = PASS.map((p, i) => `<article class="ps${i === b ? ' best' : ''}"><h3>${p[0]}</h3><span>${p[1]}${i === b ? '. The one for you.' : ''}</span><div class="pm">£${Math.round(c[i])}<small>a month</small></div></article>`).join(''); often.forEach((o) => o.setAttribute('aria-pressed', +o.dataset.n === w)); }
often.forEach((b) => b.addEventListener('click', () => cost(+b.dataset.n))); cost(1);
boot();
