// Neighbourhood guides: a map that flies between areas, then one article per area
// with an arch photo reveal, key numbers and a ten-year price line that draws itself.
import { areas, areaById, listings, img, srcset } from './data.js';
import { boot, reduced, ease, clamp, lerp, esc } from './core.js';
import { buildCoast, Camera } from './coast.js';

const $ = s => document.querySelector(s);
const ARROW = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>';

// ---------- map ----------
const svg = $('#am-svg');
buildCoast(svg, { pins: listings });
const cam = new Camera(svg);
const OVER = { x: 800, y: 470, z: 1 };
const pins = [...svg.querySelectorAll('.cm-pin')], labels = [...svg.querySelectorAll('.cm-label')];
const picker = $('#am-picker');
picker.innerHTML = `<button type="button" data-a="" aria-pressed="true">Whole coast</button>` + areas.map(a => `<button type="button" data-a="${a.id}" aria-pressed="false">${a.name}</button>`).join('');
let anim = 0, moved = false;
function fly(id, animate = true) {
  moved = true;
  const to = id ? areaById[id].cam : OVER, from = { ...cam.cur };
  picker.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === (id || '')));
  pins.forEach(g => { g.classList.toggle('hot', g.dataset.area === id); g.classList.toggle('dim', !!id && g.dataset.area !== id); });
  labels.forEach(g => g.classList.toggle('dim', !!id && g.dataset.area !== id));
  cancelAnimationFrame(anim);
  if (!animate || reduced) { cam.set(to.x, to.y, to.z); return; }
  const t0 = performance.now(), dist = Math.hypot(to.x - from.x, to.y - from.y), dur = 900 + Math.min(500, dist);
  const step = now => {
    const t = ease.inOut(clamp((now - t0) / dur));
    const dip = Math.sin(Math.PI * t) * Math.min(.45, dist / 1400); // pull out a little mid-flight
    cam.set(lerp(from.x, to.x, t), lerp(from.y, to.y, t), Math.max(.8, lerp(from.z, to.z, t) - dip));
    if (t < 1) anim = requestAnimationFrame(step);
  };
  anim = requestAnimationFrame(step);
}
picker.addEventListener('click', e => { const b = e.target.closest('button'); if (b) fly(b.dataset.a || null); });

// draw the map in on load
if (reduced) cam.set(OVER.x, OVER.y, OVER.z);
else {
  svg.style.setProperty('--draw', 0); svg.classList.add('pins-off'); cam.set(800, 480, .94);
  const t0 = performance.now();
  const step = now => {
    const t = clamp((now - t0) / 2000);
    svg.style.setProperty('--draw', ease.inOut(t).toFixed(4));
    if (t > .7) svg.classList.remove('pins-off');
    if (!moved) cam.set(800, lerp(480, 470, ease.out(t)), lerp(.94, 1, ease.out(t)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- articles ----------
const years = Array.from({ length: 11 }, (_, i) => 2016 + i);
function trendSVG(a) {
  const W = 600, H = 190, pad = 24, max = 5, xs = i => pad + i / 10 * (W - pad * 2), ys = v => H - 30 - v / max * (H - 60);
  const d = a.trend.map((v, i) => `${i ? 'L' : 'M'}${xs(i).toFixed(1)} ${ys(v).toFixed(1)}`).join('');
  const last = a.trend.length - 1;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Median price in ${a.name} rose from $${a.trend[0]}M in 2016 to $${a.trend[last]}M in 2026">
    ${[1, 2, 3, 4, 5].map(v => `<path class="t-grid" d="M${pad} ${ys(v)}H${W - pad}"/><text x="${W - pad}" y="${ys(v) - 6}" text-anchor="end">$${v}M</text>`).join('')}
    <path class="t-area" d="${d}L${xs(last)} ${H - 30}L${xs(0)} ${H - 30}Z"/>
    <path class="t-line" pathLength="1" d="${d}"/>
    <circle class="t-dot" cx="${xs(last)}" cy="${ys(a.trend[last])}" r="7"/>
    <text class="t-val" x="${xs(last) - 14}" y="${ys(a.trend[last]) - 16}" text-anchor="end">$${a.trend[last]}M</text>
    ${[0, 5, 10].map(i => `<text x="${xs(i)}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === 10 ? 'end' : 'middle'}">${years[i]}</text>`).join('')}
  </svg>`;
}
$('#area-list').innerHTML = areas.map(a => {
  const n = listings.filter(l => l.area === a.id).length;
  return `<article class="area wrap" id="${a.id}" aria-labelledby="${a.id}-h">
    <figure class="area-ph" data-reveal="arch"><img src="${img(a.photo, 1200)}" srcset="${srcset(a.photo, [600, 900, 1200, 1600])}" sizes="(max-width: 1000px) 92vw, 40vw" alt="A typical street of homes in ${a.name}" loading="lazy" decoding="async"></figure>
    <div class="area-copy">
      <h2 id="${a.id}-h" data-split>${a.name}</h2>
      <p class="line" data-reveal>${esc(a.line)}</p>
      <p class="body" data-reveal>${esc(a.body)}</p>
      <dl class="area-stats" data-reveal>
        <div><dt>Median price</dt><dd>$${a.median}M</dd></div><div><dt>Days to sell</dt><dd>${a.dom}</dd></div><div><dt>Sold by us since 2021</dt><dd>${a.homes * 7}</dd></div>
        <div><dt>Beach</dt><dd>${a.beach}</dd></div><div><dt>Schools</dt><dd>${a.schools.replace(' rated', '')}</dd></div><div><dt>Commute</dt><dd>${a.commute.replace(' to the city', '')}</dd></div>
      </dl>
      <div class="trend" data-reveal="group"><h3 class="trend-h">Median price, 2016 to 2026</h3>${trendSVG(a)}</div>
      <div class="area-links"><a class="btn btn-primary magnet" href="listings.html?status=all&amp;area=${a.id}"><span>${n} ${n === 1 ? 'home' : 'homes'} in ${a.name}</span>${ARROW}</a><button class="btn btn-ghost" type="button" data-show="${a.id}">Show on the map</button></div>
    </div>
  </article>`;
}).join('');
$('#area-list').addEventListener('click', e => {
  const b = e.target.closest('[data-show]'); if (!b) return;
  fly(b.dataset.show);
  $('.areas-map').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
});

// deep links like areas.html#marlow: zoom the map and bring the article into view
const h = location.hash.slice(1);
if (areaById[h]) { fly(h, false); requestAnimationFrame(() => document.getElementById(h).scrollIntoView({ block: 'start' })); }
addEventListener('hashchange', () => { const k = location.hash.slice(1); if (areaById[k]) fly(k); });

boot();
