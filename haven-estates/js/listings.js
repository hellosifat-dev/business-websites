// Listings: filters (URL + storage backed), sort, saved homes, FLIP grid and a map of results.
import { listings, listingById, areaById, img, fmtPriceText, fmtShort } from './data.js';
import { boot, reduced, params, T, ease, clamp, lerp, esc, store, favs, cardHTML, cardLight, syncFavButtons } from './core.js';
import { buildCoast, Camera, PIN } from './coast.js';

const $ = s => document.querySelector(s);
const form = $('#filters-form'), grid = $('#results'), countEl = $('#lx-count'), sortEl = $('#fx-sort');
const range = $('#price-range'), pmin = $('#pmin'), pmax = $('#pmax'), priceOut = $('#price-out');

const STEPS = {
  sale: [0, 1e6, 1.5e6, 2e6, 2.5e6, 3e6, 3.5e6, 4e6, 5e6, 6e6, 8e6, Infinity],
  rent: [0, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000, Infinity]
};
const DEF = { q: '', status: 'sale', areas: [], lo: 0, hi: null, beds: 0, size: 0, type: '', saved: false };

// ---------- state from the URL (then storage for sort) ----------
const st = { ...DEF };
const urlAreas = params.getAll('area').flatMap(a => a.split(',')).filter(a => areaById[a]);
st.status = ['all', 'sale', 'rent'].includes(params.get('status')) ? params.get('status') : (urlAreas.length || params.has('saved') ? 'all' : 'sale');
st.areas = urlAreas;
st.q = params.get('q') || '';
st.beds = [0, 2, 3, 4, 5].includes(+params.get('beds')) ? +params.get('beds') : 0;
st.size = [0, 1500, 3000, 4500].includes(+params.get('size')) ? +params.get('size') : 0;
st.type = params.get('type') || '';
st.saved = params.get('saved') === '1';
const steps = () => STEPS[st.status] || null;
const maxIdx = () => (steps() ? steps().length - 1 : 1);
st.lo = clamp(+params.get('pmin') || 0, 0, maxIdx());
st.hi = params.has('pmax') ? clamp(+params.get('pmax'), 0, maxIdx()) : maxIdx();
let sort = ['new', 'price-desc', 'price-asc', 'size', 'beds'].includes(params.get('sort')) ? params.get('sort') : store.get('sort', 'new');

// ---------- write state into the form ----------
function writeForm() {
  form.q.value = st.q;
  form.querySelectorAll('[name="status"]').forEach(r => r.checked = r.value === st.status);
  form.querySelectorAll('[name="area"]').forEach(c => c.checked = st.areas.includes(c.value));
  form.querySelectorAll('[name="beds"]').forEach(r => r.checked = +r.value === st.beds);
  form.size.value = String(st.size); form.type.value = st.type; form.saved.checked = st.saved;
  sortEl.value = sort;
  setupRange();
  form.querySelectorAll('[data-seg]').forEach(placeInk);
}
function setupRange() {
  const s = steps();
  range.classList.toggle('is-off', !s);
  pmin.disabled = pmax.disabled = !s;
  pmin.max = pmax.max = maxIdx();
  st.hi = Math.min(st.hi ?? maxIdx(), maxIdx()); st.lo = Math.min(st.lo, st.hi);
  pmin.value = st.lo; pmax.value = st.hi;
  paintRange();
}
function paintRange() {
  const m = maxIdx();
  range.style.setProperty('--a', (st.lo / m * 100) + '%'); range.style.setProperty('--b', (st.hi / m * 100) + '%');
  const s = steps();
  if (!s) { priceOut.textContent = 'Choose Buy or Rent to set a price'; return; }
  const per = st.status === 'rent' ? ' a month' : '';
  const lo = s[st.lo], hi = s[st.hi];
  priceOut.textContent = st.lo === 0 && hi === Infinity ? 'Any price' : st.lo === 0 ? `Up to ${fmtShort(hi)}${per}` : hi === Infinity ? `From ${fmtShort(lo)}${per}` : `${fmtShort(lo)} to ${fmtShort(hi)}${per}`;
  pmin.setAttribute('aria-valuetext', st.lo === 0 ? 'No minimum' : fmtShort(lo));
  pmax.setAttribute('aria-valuetext', hi === Infinity ? 'No maximum' : fmtShort(hi));
}
function placeInk(seg) {
  const ink = seg.querySelector('.seg-ink'), on = seg.querySelector('input:checked')?.closest('label');
  if (!ink || !on) return;
  ink.style.width = on.offsetWidth + 'px'; ink.style.transform = `translateX(${on.offsetLeft}px)`;
}

// ---------- read the form ----------
function readForm() {
  const prevStatus = st.status;
  st.q = form.q.value.trim();
  st.status = form.querySelector('[name="status"]:checked')?.value || 'all';
  st.areas = [...form.querySelectorAll('[name="area"]:checked')].map(c => c.value);
  st.beds = +(form.querySelector('[name="beds"]:checked')?.value || 0);
  st.size = +form.size.value; st.type = form.type.value; st.saved = form.saved.checked;
  if (st.status !== prevStatus) { st.lo = 0; st.hi = maxIdx(); setupRange(); }
}

// ---------- filter + sort ----------
function results() {
  const s = steps(), q = st.q.toLowerCase(), saved = favs.all();
  const list = listings.filter(l =>
    (st.status === 'all' || l.status === st.status) &&
    (!st.areas.length || st.areas.includes(l.area)) &&
    (!s || (l.price >= s[st.lo] && l.price <= s[st.hi])) &&
    l.beds >= st.beds && l.sqft >= st.size && (!st.type || l.type === st.type) &&
    (!st.saved || saved.includes(l.id)) &&
    (!q || [l.name, l.addr, areaById[l.area].name, l.type, l.summary, ...l.features].join(' ').toLowerCase().includes(q))
  );
  const by = {
    new: (a, b) => b.listed.localeCompare(a.listed),
    'price-desc': (a, b) => (b.status === a.status ? b.price - a.price : a.status === 'sale' ? -1 : 1),
    'price-asc': (a, b) => (b.status === a.status ? a.price - b.price : a.status === 'rent' ? -1 : 1),
    size: (a, b) => b.sqft - a.sqft,
    beds: (a, b) => b.beds - a.beds || b.sqft - a.sqft
  };
  return list.sort(by[sort]);
}

// ---------- URL ----------
function writeURL() {
  const q = new URLSearchParams();
  if (st.status !== 'sale') q.set('status', st.status);
  st.areas.forEach(a => q.append('area', a));
  if (st.q) q.set('q', st.q);
  if (st.lo) q.set('pmin', st.lo);
  if (st.hi !== maxIdx()) q.set('pmax', st.hi);
  if (st.beds) q.set('beds', st.beds);
  if (st.size) q.set('size', st.size);
  if (st.type) q.set('type', st.type);
  if (st.saved) q.set('saved', '1');
  if (sort !== 'new') q.set('sort', sort);
  const s = q.toString();
  history.replaceState(null, '', s ? '?' + s : location.pathname.split('/').pop());
  // keep the main nav state honest
  document.querySelectorAll('.nav-main a, .menu-sheet a').forEach(a => {
    const h = a.getAttribute('href'); if (!h.startsWith('listings.html?status=')) return;
    h.endsWith(st.status) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  const active = (st.q ? 1 : 0) + st.areas.length + (st.lo || st.hi !== maxIdx() ? 1 : 0) + (st.beds ? 1 : 0) + (st.size ? 1 : 0) + (st.type ? 1 : 0) + (st.saved ? 1 : 0);
  $('#fx-n').textContent = active ? `(${active})` : '';
}

// ---------- count ----------
let shown = -1;
function setCount(n) {
  const b = countEl.querySelector('b') || countEl.appendChild(document.createElement('b'));
  const word = ` ${n === 1 ? 'home' : 'homes'}${st.saved ? ' saved' : ''}`;
  countEl.lastChild.nodeType === 3 ? countEl.lastChild.textContent = word : countEl.append(word);
  if (reduced || shown < 0) { b.textContent = n; shown = n; return; }
  const from = shown, t0 = performance.now(); shown = n;
  const step = now => { const t = clamp((now - t0) / T.slow); b.textContent = Math.round(lerp(from, n, ease.out(t))); if (t < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// ---------- grid (FLIP) ----------
const emptyHTML = () => {
  const noSaved = st.saved && !favs.all().length;
  return `<div class="empty" role="status">
    <svg viewBox="0 0 64 76" aria-hidden="true"><path d="M6 74V30a26 26 0 0 1 52 0v44M18 74V32a14 14 0 0 1 28 0v42M2 74h60"/><circle cx="32" cy="38" r="7"/><path d="M37 43l6 6"/></svg>
    <h2>${noSaved ? 'No saved homes yet' : 'No homes match those filters'}</h2>
    <p>${noSaved ? 'Tap the heart on any home and it will wait for you here, on this device.' : 'Try a wider price range or another neighbourhood. New homes arrive most weeks, and we often know of homes before they are listed.'}</p>
    <div class="cta-btns"><button class="btn btn-primary btn-sm" type="button" data-clear><span>${noSaved ? 'Show all homes' : 'Clear filters'}</span></button><a class="btn btn-ghost btn-sm" href="contact.html#valuation">Tell us what you are looking for</a></div>
  </div>`;
};
const tpl = document.createElement('template');
let pending = null, firstRender = true;
function render(list) {
  if (pending) { clearTimeout(pending.t); pending.run(); }
  const old = new Map([...grid.querySelectorAll('.card')].map(c => [c.dataset.id, c]));
  const ids = new Set(list.map(l => l.id));
  const first = new Map(); old.forEach((c, id) => first.set(id, c.getBoundingClientRect()));
  const leaving = [...old.keys()].filter(id => !ids.has(id));
  const layout = () => {
    pending = null;
    leaving.forEach(id => old.get(id).remove());
    grid.querySelectorAll('.empty, .sk-card').forEach(e => e.remove());
    let n = 0;
    list.forEach((l, i) => {
      let c = old.get(l.id);
      if (!c) {
        tpl.innerHTML = cardHTML(l, { i, tag: 'h2', eager: i < 4, sizes: '(max-width: 800px) 92vw, (max-width: 1100px) 46vw, 28vw' });
        c = tpl.content.firstElementChild;
        if (!reduced) { c.classList.add('entering'); c.style.setProperty('--i', firstRender ? i : n++); c.addEventListener('animationend', () => c.classList.remove('entering'), { once: true }); }
      }
      grid.append(c);
    });
    if (!list.length) grid.insertAdjacentHTML('beforeend', emptyHTML());
    if (!reduced) list.forEach(l => {
      const c = old.get(l.id); if (!c) return;
      const a = first.get(l.id), b = c.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: T.slower, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    });
    firstRender = false;
    syncFavButtons(); cardLight(grid); bindHover();
  };
  if (!reduced && leaving.length) {
    leaving.forEach(id => old.get(id).classList.add('leaving'));
    pending = { run: layout, t: setTimeout(layout, T.base) };
  } else layout();
}

// ---------- map ----------
const svg = $('#lx-svg'), layer = $('#pin-layer'), mapAside = $('#lx-map');
buildCoast(svg, { pins: [], minor: false });
if (!reduced) svg.style.setProperty('--draw', 0);
const cam = new Camera(svg);
layer.innerHTML = listings.map(l => `<a class="pin-btn out" href="listing.html?id=${l.id}" data-id="${l.id}" tabindex="-1" aria-hidden="true" aria-label="${esc(l.name)}, ${esc(fmtPriceText(l))}"><svg viewBox="-12 -32 24 34" aria-hidden="true"><path d="${PIN}" transform="scale(1.1)"/><circle cx="0" cy="-22.5" r="4"/></svg></a>`).join('') + '<div class="pin-tip" aria-hidden="true"></div>';
const pinEls = new Map([...layer.querySelectorAll('.pin-btn')].map(p => [p.dataset.id, p]));
const tip = layer.querySelector('.pin-tip');
function placePins() {
  pinEls.forEach((p, id) => { const [x, y] = cam.toPx(listingById[id].pin.x, listingById[id].pin.y); p.style.left = x.toFixed(1) + 'px'; p.style.top = y.toFixed(1) + 'px'; });
  if (tip.dataset.id) moveTip(tip.dataset.id);
}
new ResizeObserver(() => { cam.resize(); cam.apply(); placePins(); }).observe(svg);
let camAnim = 0;
function fitTo(list, animate = true) {
  const pts = (list.length ? list : listings).map(l => l.pin);
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const bx = [Math.min(...xs), Math.max(...xs)], by = [Math.min(...ys), Math.max(...ys)];
  const cx = (bx[0] + bx[1]) / 2, cy = (by[0] + by[1]) / 2 - 12;
  const z = clamp(Math.min(cam.w / ((bx[1] - bx[0] + 260) * cam.base), cam.h / ((by[1] - by[0] + 300) * cam.base)), .4, 2.6);
  const from = { ...cam.cur }, to = { x: cx, y: cy, z };
  cancelAnimationFrame(camAnim);
  if (!animate || reduced || !cam.w || cam.w < 2) { cam.set(to.x, to.y, to.z); placePins(); return; }
  const t0 = performance.now();
  const step = now => {
    const t = ease.inOut(clamp((now - t0) / 900));
    cam.set(lerp(from.x, to.x, t), lerp(from.y, to.y, t), lerp(from.z, to.z, t)); placePins();
    if (t < 1) camAnim = requestAnimationFrame(step);
  };
  camAnim = requestAnimationFrame(step);
}
function updatePins(list) {
  const ids = new Set(list.map(l => l.id));
  pinEls.forEach((p, id) => {
    const on = ids.has(id);
    p.classList.toggle('out', !on);
    p.tabIndex = on ? 0 : -1;
    on ? p.removeAttribute('aria-hidden') : p.setAttribute('aria-hidden', 'true');
  });
}
function moveTip(id) {
  const p = pinEls.get(id); if (!p) return;
  tip.style.left = p.style.left; tip.style.top = p.style.top;
}
function showTip(id) {
  const l = listingById[id];
  if (tip.dataset.id !== id) tip.innerHTML = `<img src="${img(l.photos[0], 440)}" alt=""><b>${esc(fmtPriceText(l))}</b><span>${esc(l.name)}, ${l.beds} bd</span>`;
  tip.dataset.id = id; moveTip(id); tip.classList.add('on');
  pinEls.forEach((p, k) => p.classList.toggle('hot', k === id));
  grid.querySelectorAll('.card').forEach(c => c.classList.toggle('hot', c.dataset.id === id));
}
function hideTip() {
  tip.classList.remove('on');
  pinEls.forEach(p => p.classList.remove('hot'));
  grid.querySelectorAll('.card.hot').forEach(c => c.classList.remove('hot'));
}
pinEls.forEach((p, id) => {
  p.addEventListener('pointerenter', () => showTip(id)); p.addEventListener('focus', () => showTip(id));
  p.addEventListener('pointerleave', hideTip); p.addEventListener('blur', hideTip);
});
function bindHover() {
  grid.querySelectorAll('.card:not([data-hov])').forEach(c => {
    c.dataset.hov = 1;
    c.addEventListener('pointerenter', () => { const p = pinEls.get(c.dataset.id); if (p && !p.classList.contains('out')) { pinEls.forEach(x => x.classList.toggle('hot', x === p)); } });
    c.addEventListener('pointerleave', () => pinEls.forEach(x => x.classList.remove('hot')));
  });
}
// draw the map in once, the first time it is on screen
let drawn = false;
function drawMap() {
  if (drawn) return; drawn = true;
  if (reduced) { svg.style.setProperty('--draw', 1); return; }
  svg.style.setProperty('--draw', 0);
  const t0 = performance.now();
  const step = now => { const t = clamp((now - t0) / 1600); svg.style.setProperty('--draw', ease.inOut(t).toFixed(4)); if (t < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
new IntersectionObserver(es => { if (es[0].isIntersecting) drawMap(); }).observe(mapAside);

// ---------- update ----------
let firstRun = true;
function update({ url = true } = {}) {
  const list = results();
  setCount(list.length);
  if (firstRun && !reduced) {
    // brief skeleton while photos start loading
    grid.innerHTML = Array.from({ length: 4 }, () => '<div class="sk-card" aria-hidden="true"><div class="sk"></div><div class="sk sk-line"></div><div class="sk sk-line s"></div></div>').join('');
    setTimeout(() => render(list), 380);
  } else render(list);
  updatePins(list); fitTo(list, !firstRun);
  firstRun = false;
  if (url) writeURL();
}

// ---------- events ----------
let qT;
form.addEventListener('input', e => {
  if (e.target === pmin || e.target === pmax) {
    let lo = +pmin.value, hi = +pmax.value;
    if (lo > hi) { if (e.target === pmin) { lo = hi; pmin.value = lo; } else { hi = lo; pmax.value = hi; } }
    st.lo = lo; st.hi = hi; paintRange();
    clearTimeout(qT); qT = setTimeout(update, 120); return;
  }
  readForm();
  if (e.target.closest('[data-seg]')) placeInk(e.target.closest('[data-seg]'));
  clearTimeout(qT); qT = setTimeout(update, e.target === form.q ? 220 : 0);
});
form.addEventListener('submit', e => { e.preventDefault(); readForm(); update(); form.q.blur(); });
function clearAll(keepStatus = true) {
  const status = keepStatus ? st.status : 'all';
  Object.assign(st, { ...DEF, status, hi: null }); st.hi = maxIdx();
  writeForm(); update();
}
form.addEventListener('reset', e => { e.preventDefault(); clearAll(true); });
grid.addEventListener('click', e => { if (e.target.closest('[data-clear]')) clearAll(!(st.saved && !favs.all().length)); });
sortEl.addEventListener('change', () => { sort = sortEl.value; store.set('sort', sort); update(); });
addEventListener('favs:change', () => { if (st.saved) update({ url: false }); });

// mobile: filters + map toggles
const fxOpen = $('.fx-open');
fxOpen.addEventListener('click', () => {
  const open = !form.classList.contains('open');
  form.classList.toggle('open', open); fxOpen.setAttribute('aria-expanded', open);
  if (open) requestAnimationFrame(() => form.querySelectorAll('[data-seg]').forEach(placeInk));
});
const mapBtn = $('.lx-maptoggle');
mapBtn.addEventListener('click', () => {
  const open = !mapAside.classList.contains('open');
  mapAside.classList.toggle('open', open); mapBtn.setAttribute('aria-pressed', open); mapBtn.textContent = open ? 'Hide map' : 'Show map';
  if (open) requestAnimationFrame(() => { cam.resize(); fitTo(results(), false); drawMap(); });
});
form.querySelectorAll('[data-seg]').forEach(s => new ResizeObserver(() => placeInk(s)).observe(s));
document.fonts?.ready.then(() => form.querySelectorAll('[data-seg]').forEach(placeInk));

writeForm();
boot();
update({ url: false });
