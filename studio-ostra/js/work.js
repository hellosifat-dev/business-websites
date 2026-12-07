// Work index: filter by type, search, sort, grid or list view (remembered), FLIP reordering, and a map of where we built.
import { $, $$, esc, reduce, store, imgLoad, cardFollow } from './site.js';
import { projects, types, img, srcset, materialById } from './data.js';

const grid = $('#wGrid'), empty = $('#wEmpty'), count = $('#wCount');
const q = $('#wq'), sortSel = $('#wsort');
const saved = store.get('work', {});
const state = { type: saved.type || 'All', sort: saved.sort || 'year', view: saved.view || 'grid', q: '' };
const urlType = new URLSearchParams(location.search).get('type');
if (urlType && types.includes(urlType)) state.type = urlType;

$('#wTypes').innerHTML = ['All', ...types].map(t => {
  const n = t === 'All' ? projects.length : projects.filter(p => p.type === t).length;
  return `<button class="chip" type="button" data-t="${t}" aria-pressed="${t === state.type}">${t} <span class="ct">${n}</span></button>`;
}).join('');
sortSel.value = state.sort;

const haystack = p => [p.name, p.type, p.city, p.country === 'US' ? 'New York USA' : 'Portugal', p.year, p.summary, ...p.materials.map(id => materialById(id)?.name || '')].join(' ').toLowerCase();

const card = (p, i) => `<a class="wcard card-follow" href="project.html?id=${p.id}" data-id="${p.id}" data-vt="${p.id}">
  <span class="ph"><img class="lz vt-img" src="${img(p.hero, 900)}" srcset="${srcset(p.hero, [480, 800, 1200])}" sizes="(max-width: 960px) 100vw, 33vw" alt="${esc(p.heroAlt)}" loading="${i < 3 ? 'eager' : 'lazy'}"></span>
  <span class="follow">Open ${esc(p.name)}</span>
  <span class="wc-t"><b class="vt-title">${esc(p.name)}</b><span class="num">${p.year}</span></span>
  <span class="wc-m"><span>${esc(p.type)}</span><span>${esc(p.city)}</span><span class="num">${p.area.toLocaleString('en-GB')} m²</span><span>${esc(p.status)}</span></span>
</a>`;

function render(animate = true) {
  const term = state.q.trim().toLowerCase();
  let list = projects.filter(p => (state.type === 'All' || p.type === state.type) && (!term || haystack(p).includes(term)));
  const by = { year: (a, b) => b.year - a.year, old: (a, b) => a.year - b.year, area: (a, b) => b.area - a.area, name: (a, b) => a.name.localeCompare(b.name) }[state.sort];
  list = list.slice().sort(by);
  // FLIP: remember where cards were
  const before = new Map($$('.wcard', grid).map(el => [el.dataset.id, el.getBoundingClientRect()]));
  grid.innerHTML = list.map(card).join('');
  grid.classList.toggle('list', state.view === 'list');
  empty.hidden = list.length > 0;
  count.textContent = `${list.length} of ${projects.length} projects`;
  imgLoad(grid); cardFollow(grid);
  if (animate && !reduce) $$('.wcard', grid).forEach((el, i) => {
    const b = before.get(el.dataset.id), a = el.getBoundingClientRect();
    if (b) el.animate([{ transform: `translate(${b.left - a.left}px, ${b.top - a.top}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.7,.15,1)' });
    else el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 30, easing: 'cubic-bezier(.2,.7,.15,1)', fill: 'backwards' });
  });
  store.set('work', { type: state.type, sort: state.sort, view: state.view });
}

$('#wTypes').addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  state.type = b.dataset.t;
  $$('[data-t]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  render();
});
let qt; q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { state.q = q.value; render(); }, 120); });
sortSel.addEventListener('change', () => { state.sort = sortSel.value; render(); });
$$('[data-view]').forEach(b => {
  b.setAttribute('aria-pressed', String(b.dataset.view === state.view));
  b.addEventListener('click', () => { state.view = b.dataset.view; $$('[data-view]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); render(); });
});
$('#wClear').addEventListener('click', () => {
  state.type = 'All'; state.q = ''; q.value = '';
  $$('[data-t]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.t === 'All')));
  render(); q.focus();
});
render(false);

/* ---------- map: Portugal outline from rough coordinates, pins as real links ---------- */
const LON = [-9.9, -6.0], LAT = [36.8, 42.3], W = 520, H = 760;
const X = lon => ((lon - LON[0]) / (LON[1] - LON[0])) * W, Y = lat => ((LAT[1] - lat) / (LAT[1] - LAT[0])) * H;
const outline = [[-8.87, 41.87], [-8.78, 41.6], [-8.67, 41.18], [-8.65, 40.65], [-8.87, 40.15], [-9.05, 39.6], [-9.4, 39.36], [-9.42, 38.95], [-9.5, 38.72], [-9.15, 38.68], [-9.22, 38.42], [-8.8, 38.0], [-8.8, 37.4], [-8.98, 37.02], [-8.6, 37.12], [-7.9, 37.0], [-7.4, 37.18], [-7.5, 38.2], [-7.0, 38.9], [-7.25, 39.6], [-6.9, 40.25], [-6.8, 41.0], [-6.2, 41.6], [-6.6, 41.95], [-8.1, 41.85]];
const parse = c => { const [la, lo] = c.split(',').map(s => parseFloat(s)); return [la * (c.includes('S') ? -1 : 1), lo * (/W/.test(c.split(',')[1]) ? -1 : 1)]; };
const cities = [['Porto', -8.61, 41.15], ['Lisbon', -9.14, 38.72], ['Faro', -7.93, 37.02]];
const pt = projects.filter(p => p.country === 'PT');
const us = projects.filter(p => p.country === 'US');
// spread pins that land on top of each other (five projects sit in central Porto)
const placed = [];
for (const p of pt) { const [la, lo] = parse(p.coords); let x = X(lo), y = Y(la); const near = placed.filter(([, a, b]) => Math.hypot(a - x, b - y) < 30).length; if (near) { const ang = near * 1.3 + 2.2; x += Math.cos(ang) * 34; y += Math.sin(ang) * 34; } placed.push([p, x, y]); }
$('#pmap').innerHTML = `<div class="pmap-fig">
  <svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
    ${Array.from({ length: 6 }, (_, i) => `<line class="grat" x1="0" x2="${W}" y1="${Y(37 + i)}" y2="${Y(37 + i)}"/><text class="gl" x="6" y="${Y(37 + i) - 6}">${37 + i}° N</text>`).join('')}
    <path class="land dr" pathLength="1" d="M${outline.map(([lo, la]) => `${X(lo).toFixed(1)} ${Y(la).toFixed(1)}`).join(' L')} Z"/>
    ${cities.map(([n, lo, la]) => `<circle class="city" cx="${X(lo)}" cy="${Y(la)}" r="3"/><text class="cl" x="${X(lo) - 10}" y="${Y(la) + 4}" text-anchor="end">${n}</text>`).join('')}
    <text class="sea" x="40" y="${Y(39.9)}">Atlantic</text>
  </svg>
  ${placed.map(([p, x, y]) => { return `<a class="pin" href="project.html?id=${p.id}" style="left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%"><i aria-hidden="true"></i><span>${esc(p.name)}</span></a>`; }).join('')}
  <div class="inset"><span class="meta">New York</span>${us.map(p => `<a class="pin pin-in" href="project.html?id=${p.id}"><i aria-hidden="true"></i><span>${esc(p.name)}</span></a>`).join('')}</div>
</div>
<ol class="pmap-list">${projects.slice().sort((a, b) => parse(b.coords)[0] - parse(a.coords)[0]).map(p => `<li><a href="project.html?id=${p.id}"><b>${esc(p.name)}</b><span class="meta">${esc(p.city)}</span><span class="num meta">${esc(p.coords)}</span></a></li>`).join('')}</ol>`;
const pf = $('.pmap-fig');
if (reduce) pf.classList.add('in');
else new IntersectionObserver(([e], io) => { if (e.isIntersecting) { pf.classList.add('in'); io.disconnect(); } }, { threshold: 0.2 }).observe(pf);
