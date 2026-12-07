// Story page: woods radar (morphs between woods), farm map with drawn routes, scroll-lit timeline, team.
import { init, $, $$, esc, reduced, clamp, reveal } from './core.js';
import { WOODS, FARMS, TIMELINE, TEAM, DISHES } from './data.js';

init();

/* ---------- woods: tabs + radar ---------- */
const AXES = [['heat', 'Heat'], ['burn', 'Burn time'], ['aroma', 'Aroma'], ['sweet', 'Sweetness'], ['smoke', 'Smoke']];
const R = 170, C = [200, 200];
const radar = $('#radar');
const NS = 'http://www.w3.org/2000/svg';
const pt = (i, v) => { const a = -Math.PI / 2 + (i / AXES.length) * Math.PI * 2; return [C[0] + Math.cos(a) * R * v, C[1] + Math.sin(a) * R * v]; };
let svg = '';
[.25, .5, .75, 1].forEach((k) => { svg += `<polygon class="ring" points="${AXES.map((_, i) => pt(i, k).join(',')).join(' ')}"/>`; });
AXES.forEach(([, label], i) => {
  const [x, y] = pt(i, 1); const [lx, ly] = pt(i, 1.17);
  svg += `<line class="spoke" x1="${C[0]}" y1="${C[1]}" x2="${x}" y2="${y}"/>`;
  svg += `<text class="ax" x="${lx}" y="${ly + 6}" text-anchor="${Math.abs(lx - C[0]) < 10 ? 'middle' : lx > C[0] ? 'start' : 'end'}">${label}</text>`;
});
svg += '<polygon class="shape" id="shape"/>';
svg += AXES.map((_, i) => `<circle class="dot" id="dot-${i}" r="5"/>`).join('');
radar.insertAdjacentHTML('beforeend', svg);
const shape = $('#shape', radar);

const keys = Object.keys(WOODS);
let cur = AXES.map(() => 0), anim = 0;
function drawShape(vals, colour) {
  const pts = vals.map((v, i) => pt(i, v));
  shape.setAttribute('points', pts.map((p) => p.join(',')).join(' '));
  shape.style.fill = colour + '40'; shape.style.stroke = colour;
  pts.forEach(([x, y], i) => { const d = $('#dot-' + i, radar); d.setAttribute('cx', x); d.setAttribute('cy', y); d.style.fill = colour; });
}
function morph(to, colour) {
  cancelAnimationFrame(anim);
  if (reduced) { cur = to; drawShape(cur, colour); return; }
  const from = cur.slice(), t0 = performance.now(), dur = 900;
  const tick = (now) => {
    const k = Math.min(1, (now - t0) / dur);
    // gentle overshoot so the shape settles like something physical
    const e = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * .06;
    cur = from.map((f, i) => f + (to[i] - f) * e);
    drawShape(cur, colour);
    if (k < 1) anim = requestAnimationFrame(tick); else { cur = to; drawShape(cur, colour); }
  };
  anim = requestAnimationFrame(tick);
}
const tabs = $('#wood-tabs'), panel = $('#wood-panel');
tabs.innerHTML = keys.map((k, i) => `<button type="button" role="tab" class="chip" id="wt-${k}" data-wood="${k}" aria-selected="${i === 0}" aria-pressed="${i === 0}" aria-controls="wood-panel" style="--c:${WOODS[k].colour}"><i aria-hidden="true"></i>${WOODS[k].name}</button>`).join('');
function showWood(k, first) {
  const w = WOODS[k];
  $$('.chip', tabs).forEach((b) => { const on = b.dataset.wood === k; b.setAttribute('aria-selected', String(on)); b.setAttribute('aria-pressed', String(on)); b.tabIndex = on ? 0 : -1; });
  panel.setAttribute('aria-labelledby', 'wt-' + k);
  const dishes = DISHES.filter((d) => d.wood === k && d.course !== 'drinks').slice(0, 3);
  panel.innerHTML = `<h3>${w.name}</h3>
    <dl><dt>Burns</dt><dd>${esc(w.burn)}</dd><dt>Tastes</dt><dd>${esc(w.flavour)}</dd><dt>Cooks</dt><dd>${dishes.map((d) => `<a href="dish.html?id=${d.id}" class="inline-link">${esc(d.name)}</a>`).join(', ')}</dd></dl>
    <p>${esc(w.use)}</p>`;
  if (!first && !reduced) { panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap'); }
  morph(AXES.map(([a]) => w.stats[a]), w.colour);
}
tabs.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) showWood(b.dataset.wood); });
tabs.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const all = $$('.chip', tabs); const i = all.indexOf(document.activeElement);
  const n = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length];
  n.focus(); showWood(n.dataset.wood);
});
// grow the radar from nothing the first time it is seen
cur = AXES.map(() => 0); drawShape(cur, WOODS.oak.colour);
showWood('oak', true);
cancelAnimationFrame(anim); cur = AXES.map(() => 0); drawShape(cur, WOODS.oak.colour);
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { showWood($('[aria-selected="true"]', tabs).dataset.wood, true); o.disconnect(); } }, { threshold: .35 }).observe(radar);

/* ---------- farm map ---------- */
const HOME = [440, 300];
const mapEl = $('#farm-map');
const farms = Object.values(FARMS);
mapEl.innerHTML = `<svg viewBox="0 0 760 560" role="img" aria-labelledby="fm-t">
  <title id="fm-t">Map of the four farms around the restaurant, from ${Math.min(...farms.map((f) => f.miles))} to ${Math.max(...farms.map((f) => f.miles))} miles away</title>
  <rect class="fm-land" width="760" height="560"/>
  <path class="fm-coast" d="M0 0 H 120 C 150 80, 90 140, 130 220 S 110 360, 150 440 S 120 520, 140 560 H 0 Z"/>
  ${[0, 1, 2, 3, 4].map((i) => `<path class="fm-contour" d="M${180 + i * 30} ${40 + i * 20} C ${360 + i * 20} ${-10 + i * 40}, ${560 - i * 10} ${120 + i * 30}, ${720 - i * 20} ${60 + i * 40}"/>`).join('')}
  ${[0, 1, 2].map((i) => `<ellipse class="fm-contour" cx="610" cy="430" rx="${60 + i * 40}" ry="${36 + i * 26}"/>`).join('')}
  <path class="fm-river" d="M760 250 C 640 280, 560 330, 470 330 S 300 280, 220 330 S 150 410, 130 440"/>
  ${farms.map((f, i) => { const mx = (HOME[0] + f.x) / 2 + (f.y - HOME[1]) * .25, my = (HOME[1] + f.y) / 2 - (f.x - HOME[0]) * .25; return `<path class="fm-route" pathLength="1" style="--i:${i}" d="M${HOME[0]} ${HOME[1]} Q ${mx} ${my} ${f.x} ${f.y}"/>`; }).join('')}
  ${farms.map((f, i) => { const end = f.x > 560 || (f.x > 200 && f.x < HOME[0]); const up = f.y < HOME[1] - 100 ? -26 : 0; const lx = f.x + (end ? -18 : 18); return `<g class="fm-farm" style="--i:${i}"><circle cx="${f.x}" cy="${f.y}" r="9"/><text x="${lx}" y="${f.y - 2 + up}" text-anchor="${end ? 'end' : 'start'}">${esc(f.name)}</text><text class="mi" x="${lx}" y="${f.y + 18 + up}" text-anchor="${end ? 'end' : 'start'}">${f.miles} miles</text></g>`; }).join('')}
  <g class="fm-home"><circle class="ring" cx="${HOME[0]}" cy="${HOME[1]}" r="14"/><circle class="core" cx="${HOME[0]}" cy="${HOME[1]}" r="9"/><text x="${HOME[0] - 20}" y="${HOME[1] - 18}" text-anchor="end">Ember &amp; Oak</text></g>
</svg>`;
mapEl.setAttribute('data-reveal', 'map');
if (reduced) mapEl.classList.add('in');
else new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { mapEl.classList.add('in'); o.disconnect(); } }, { threshold: .3 }).observe(mapEl);
$('#farm-list').innerHTML = farms.map((f) => `<li><b>${esc(f.name)}</b><span>${esc(f.what)}, since ${f.since}</span><em class="num">${f.miles} mi</em></li>`).join('');

/* ---------- timeline lit by scroll ---------- */
const track = $('#tl-track');
track.innerHTML = TIMELINE.map((t) => `<li class="tl-item"><b class="num">${t.year}</b><p>${esc(t.text)}</p></li>`).join('');
const items = $$('.tl-item', track);
if (reduced) { track.style.setProperty('--tl', 1); items.forEach((i) => i.classList.add('lit')); }
else {
  let ticking = false;
  const update = () => {
    ticking = false;
    const r = track.getBoundingClientRect();
    const vertical = getComputedStyle(track).gridTemplateColumns.split(' ').length === 1;
    // horizontal: fill as the track rises from 85% to 35% of the viewport; vertical: follow the reading line
    const p = vertical ? clamp((innerHeight * .6 - r.top) / r.height) : clamp((innerHeight * .85 - r.top) / (innerHeight * .5));
    track.style.setProperty('--tl', p.toFixed(4));
    items.forEach((el, i) => {
      const at = vertical ? (el.offsetTop + 12) / r.height : i / (items.length - 1) * .98;
      el.classList.toggle('lit', p >= at);
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
}

/* ---------- team ---------- */
$('#team').innerHTML = TEAM.map((p, i) => `<article class="person" data-reveal="fade" style="--delay:${i * 90}ms">
  <div class="mono" aria-hidden="true">${p.name.split(' ').map((w) => w[0]).join('')}</div>
  <h3>${esc(p.name)}</h3><p class="role">${esc(p.role)}</p><p>${esc(p.bio)}</p></article>`).join('');
reveal($('#team'));

