// Home page: the scroll film, residences explorer (3D + panel + table, synced and kept in the URL),
// floor plan tabs, payment calculator and the viewing form.
import { LEVELS, UNITS, getUnit, money, bedsLabel, statusLabel, viewsFor, AVAILABLE_COUNT, TYPE_GROUPS, typeKey } from './data/units.js';
import { planSVG, elevationSVG } from './plan.js';
import { initMenu, initShortlistUI, heartButton, initCalculator, prefersReducedMotion, announce } from './shared.js';
import { initBooking } from './booking.js';
import { initSplits, revealOnEnter, initMagnetic, countUp } from './motion.js';

const preEnquire = new URLSearchParams(location.search).get('enquire');
initMenu();
initShortlistUI();

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// facts
$('[data-fact="from"]').textContent = money(Math.min(...UNITS.filter((u) => u.status === 'available').map((u) => u.price)));
$('[data-fact="available"]').textContent = AVAILABLE_COUNT;
{
  const u = getUnit('5.02');
  $('#hc-price').innerHTML = `${money(u.price)} <span class="status status-${u.status}">${statusLabel(u.status)}</span>`;
}

const glOK = (() => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
})();

// ---------- explorer state ----------
const DEFAULTS = { beds: 'any', lmin: 1, lmax: 9, pmin: '', pmax: '', status: 'all', sort: 'level', dir: 'asc', level: null, unit: null };
const state = { ...DEFAULTS };

function readURL() {
  const q = new URLSearchParams(location.search);
  const int = (k, lo, hi) => { const v = parseInt(q.get(k), 10); return Number.isFinite(v) && v >= lo && v <= hi ? v : null; };
  if (['0', '1', '2', '3', '4'].includes(q.get('beds'))) state.beds = q.get('beds');
  state.lmin = int('lmin', 1, 9) ?? 1;
  state.lmax = int('lmax', 1, 9) ?? 9;
  if (state.lmin > state.lmax) [state.lmin, state.lmax] = [state.lmax, state.lmin];
  if (/^\d+$/.test(q.get('pmin') || '')) state.pmin = q.get('pmin');
  if (/^\d+$/.test(q.get('pmax') || '')) state.pmax = q.get('pmax');
  if (['available', 'open'].includes(q.get('status'))) state.status = q.get('status');
  if (['id', 'level', 'beds', 'area', 'terrace', 'price'].includes(q.get('sort'))) state.sort = q.get('sort');
  if (q.get('dir') === 'desc') state.dir = 'desc';
  state.level = int('level', 1, 9);
  const u = getUnit(q.get('unit'));
  if (u) { state.unit = u.id; state.level = u.level; }
}
function writeURL() {
  const q = new URLSearchParams();
  for (const k of Object.keys(DEFAULTS)) {
    if (state[k] !== DEFAULTS[k] && state[k] !== '' && state[k] != null) q.set(k, state[k]);
  }
  const qs = q.toString();
  history.replaceState(null, '', (qs ? '?' + qs : location.pathname) + location.hash);
}
readURL();

const stage = $('#stage');
const tip = $('#tip');
const modelCanvas = $('#model-canvas');
let model = null;
let modelFailed = !glOK;
const explorerOpts = {
  mode: 'explorer',
  reducedMotion: prefersReducedMotion,
  onHover(level, unitId, x, y) {
    $$('#units-body tr.is-hover').forEach((tr) => tr.classList.remove('is-hover'));
    if (!level) { tip.hidden = true; return; }
    const lv = LEVELS[level - 1];
    const u = unitId && getUnit(unitId);
    if (u) document.querySelector(`#units-body tr[data-id="${u.id}"]`)?.classList.add('is-hover');
    const avail = lv.units.filter((x) => x.status === 'available').length;
    tip.innerHTML = u
      ? `<strong>${u.id}</strong> ${u.type}, ${u.area} m²<span class="tip-sub">${money(u.price)}, ${statusLabel(u.status).toLowerCase()}</span>`
      : `<strong>Level ${level}</strong> ${avail} of ${lv.units.length} available`;
    const r = stage.getBoundingClientRect();
    tip.style.transform = `translate(${Math.min(x - r.left + 16, r.width - 240)}px, ${y - r.top + 16}px)`;
    tip.hidden = false;
  },
  onPick(level, unitId) {
    selectLevel(level, { range: true });
    if (unitId) selectUnit(unitId);
  },
};
function explorerFallback() {
  modelFailed = true;
  model = null;
  stage.classList.add('fallback');
  $('.stage-hint').textContent = 'Select a floor on the drawing or from the level list.';
  $('.cam-ctrl').hidden = true;
  $('.stage-top').hidden = true;
}
if (modelFailed) explorerFallback();
else {
  // the explorer builds its own scene only when it comes near the viewport, so the film gets the GPU first
  const io = new IntersectionObserver(async (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    try {
      const { createScene } = await import('./scene.js');
      model = createScene(modelCanvas, explorerOpts);
      model.setEvening(stage.dataset.time === 'evening');
      sync();
    } catch (err) {
      explorerFallback();
      sync();
    }
  }, { rootMargin: '900px 0px' });
  io.observe(stage);
}

// ---------- selection ----------
function selectLevel(level, { range = false } = {}) {
  state.level = level || null;
  if (state.unit && getUnit(state.unit).level !== state.level) state.unit = null;
  if (range) {
    state.lmin = level || 1;
    state.lmax = level || 9;
  }
  sync();
  const lv = level && LEVELS[level - 1];
  announce(lv ? `Level ${level} selected. ${lv.units.filter((u) => u.status === 'available').length} of ${lv.units.length} homes available.` : 'Whole building selected.');
}
function selectUnit(id) {
  const u = getUnit(id);
  if (!u) return;
  state.level = u.level;
  state.unit = u.id;
  sync();
}

function filtered() {
  const pmin = state.pmin ? +state.pmin : 0, pmax = state.pmax ? +state.pmax : Infinity;
  const list = UNITS.filter((u) =>
    (state.beds === 'any' || u.beds === +state.beds) &&
    u.level >= state.lmin && u.level <= state.lmax &&
    u.price >= pmin && u.price <= pmax &&
    (state.status === 'all' || u.status === 'available' || (state.status === 'open' && u.status === 'reserved')));
  const k = state.sort, d = state.dir === 'asc' ? 1 : -1;
  const key = (u) => (k === 'id' ? u.level * 100 + parseInt(u.id.split('.')[1], 10) : k === 'level' ? u.level * 100 + parseInt(u.id.split('.')[1], 10) : u[k]);
  return list.sort((a, b) => (key(a) - key(b)) * d || a.id.localeCompare(b.id));
}

// ---------- rendering ----------
const rail = $('#level-rail');
function renderRail() {
  const all = `<li><button type="button" class="rail-btn rail-all" data-level="" aria-pressed="${!state.level}"><span class="rail-num" aria-hidden="true">
    <svg viewBox="0 0 24 24"><path d="M5 19h14M7 15h12M5 11h12M8 7h9"/></svg></span><span class="rail-txt"><span class="rail-name">Whole building</span><span class="rail-avail">${AVAILABLE_COUNT} available</span></span></button></li>`;
  rail.innerHTML = all + LEVELS.slice().reverse().map((lv) => {
    const a = lv.units.filter((u) => u.status === 'available').length;
    return `<li><button type="button" class="rail-btn" data-level="${lv.level}" aria-pressed="${state.level === lv.level}">
      <span class="rail-num" aria-hidden="true">${lv.level}</span>
      <span class="rail-txt"><span class="rail-name">Level ${lv.level}</span><span class="rail-avail">${a ? `${a} of ${lv.units.length} available` : 'All reserved or sold'}</span></span></button></li>`;
  }).join('');
}
rail.addEventListener('click', (e) => {
  const b = e.target.closest('[data-level]');
  if (b) selectLevel(b.dataset.level ? +b.dataset.level : null, { range: true });
});

const statusChip = (s) => `<span class="status status-${s}">${statusLabel(s)}</span>`;

const panel = $('#panel');
function renderPanel() {
  if (!state.level) {
    const groups = [['Studio', (u) => u.beds === 0], ['One bedroom', (u) => u.beds === 1], ['Two bedroom', (u) => u.beds === 2 && u.type !== 'Penthouse'], ['Three bedroom', (u) => u.beds === 3 && u.type !== 'Penthouse'], ['Penthouse', (u) => u.type === 'Penthouse']];
    panel.innerHTML = `
      <div class="panel-head"><p class="panel-kicker">43 homes on nine levels</p><h3 id="panel-title">The whole building</h3>
      <p>Pick a level on the model or from the list to see each home on it.</p></div>
      <ul class="type-sum">${groups.map(([name, fn]) => {
        const us = UNITS.filter(fn), av = us.filter((u) => u.status === 'available');
        const from = Math.min(...(av.length ? av : us).map((u) => u.price));
        return `<li><span class="ts-name">${name}</span><span class="ts-avail">${av.length} of ${us.length} available</span><span class="ts-price">from ${money(from)}</span></li>`;
      }).join('')}</ul>
      <p class="panel-legend"><span class="key key-on"></span>Selected floor <span class="key key-unit"></span>Selected home</p>`;
    return;
  }
  const lv = LEVELS[state.level - 1];
  const av = lv.units.filter((u) => u.status === 'available');
  const sel = state.unit && getUnit(state.unit);
  panel.innerHTML = `
    <div class="panel-head"><p class="panel-kicker">Level ${lv.level} of 9</p><h3 id="panel-title">${lv.note}</h3></div>
    <dl class="panel-stats">
      <div><dt>Homes</dt><dd>${lv.units.length}</dd></div>
      <div><dt>Available</dt><dd>${av.length}</dd></div>
      <div><dt>From</dt><dd>${av.length ? money(Math.min(...av.map((u) => u.price))) : 'None left'}</dd></div>
    </dl>
    <ul class="unit-list">${lv.units.map((u) => `
      <li><button type="button" class="unit-btn" data-select="${u.id}" aria-pressed="${state.unit === u.id}">
        <span class="u-id">${u.id}</span>
        <span class="u-main"><span class="u-type">${u.type}</span><span class="u-meta">${bedsLabel(u.beds)}, ${u.area} m², ${u.orientation.toLowerCase()}</span></span>
        <span class="u-side"><span class="u-price">${money(u.price)}</span>${statusChip(u.status)}</span>
      </button></li>`).join('')}</ul>
    ${sel ? `<div class="unit-card" data-vt-scope>
      <div class="uc-top"><p class="uc-id" data-vt-id>Residence ${sel.id}</p>${heartButton(sel.id)}</div>
      <p class="uc-line">${sel.type}, ${bedsLabel(sel.beds).toLowerCase()}, ${sel.area} m² inside and ${sel.terrace} m² outside, facing ${sel.orientation.toLowerCase()}.</p>
      <p class="uc-views">${viewsFor(sel)[0]}.</p>
      <div class="uc-actions"><a class="btn btn-solid btn-small" href="unit.html?id=${sel.id}">Floor plan and details</a><a class="btn btn-line btn-small" href="#book" data-enquire="${sel.id}">Book a viewing</a></div>
    </div>` : '<p class="panel-hint">Select a home to see it highlighted on the model.</p>'}`;
}
panel.addEventListener('click', (e) => {
  const b = e.target.closest('[data-select]');
  if (b) selectUnit(b.dataset.select);
});

const body = $('#units-body');
function renderTable() {
  const list = filtered();
  $('#result-count').textContent = `Showing ${list.length} of ${UNITS.length} residences`;
  $('#empty').hidden = list.length > 0;
  body.innerHTML = list.map((u) => `
    <tr data-id="${u.id}" data-vt-scope class="${u.level === state.level ? 'on-floor' : ''}${u.id === state.unit ? ' is-selected' : ''}${u.status === 'sold' ? ' is-sold' : ''}">
      <td class="c-heart">${heartButton(u.id, 'heart-sm')}</td>
      <td class="c-id"><button type="button" class="row-btn" data-vt-id data-select="${u.id}" aria-pressed="${u.id === state.unit}" aria-label="Show ${u.id} on the model">${u.id}</button></td>
      <td data-label="Level">${u.level}</td>
      <td data-label="Type">${u.type}<span class="m-meta">, ${u.area} m²</span></td>
      <td data-label="Bedrooms">${u.beds === 0 ? 'Studio' : u.beds}</td>
      <td data-label="Interior">${u.area} m²</td>
      <td data-label="Outdoor">${u.terrace} m²</td>
      <td data-label="Orientation">${u.orientation}</td>
      <td data-label="Price" class="c-price">${money(u.price)}</td>
      <td data-label="Status">${statusChip(u.status)}</td>
      <td class="c-link"><a href="unit.html?id=${u.id}" aria-label="Details and floor plan for ${u.id}">Details</a></td>
    </tr>`).join('');
  $$('.units-table th').forEach((th) => {
    const b = th.querySelector('.sort');
    if (!b) return;
    if (b.dataset.sort === state.sort) th.setAttribute('aria-sort', state.dir === 'asc' ? 'ascending' : 'descending');
    else th.removeAttribute('aria-sort');
  });
}
body.addEventListener('click', (e) => {
  if (e.target.closest('a, [data-heart]')) return;
  const tr = e.target.closest('tr[data-id]');
  if (tr) selectUnit(tr.dataset.id);
});
body.addEventListener('mouseover', (e) => {
  const tr = e.target.closest('tr[data-id]');
  model?.hoverUnit(tr ? tr.dataset.id : null);
});
body.addEventListener('mouseleave', () => model?.hoverUnit(null));
body.addEventListener('focusin', (e) => {
  const tr = e.target.closest('tr[data-id]');
  model?.hoverUnit(tr ? tr.dataset.id : null);
});

$$('.sort').forEach((b) => b.addEventListener('click', () => {
  if (state.sort === b.dataset.sort) state.dir = state.dir === 'asc' ? 'desc' : 'asc';
  else { state.sort = b.dataset.sort; state.dir = 'asc'; }
  sync();
}));

// filters
const filterForm = $('.filters');
function writeFilters() {
  $$('input[name="beds"]', filterForm).forEach((r) => { r.checked = r.value === state.beds; });
  $('#f-lmin').value = state.lmin;
  $('#f-lmax').value = state.lmax;
  $('#f-pmin').value = state.pmin;
  $('#f-pmax').value = state.pmax;
  $('#f-status').value = state.status;
}
filterForm.addEventListener('change', (e) => {
  const t = e.target;
  if (t.name === 'beds') state.beds = t.value;
  if (t.name === 'lmin' || t.name === 'lmax') {
    let a = +$('#f-lmin').value, b = +$('#f-lmax').value;
    if (a > b) { if (t.name === 'lmin') b = a; else a = b; }
    state.lmin = a; state.lmax = b;
    // a single-level range is the same thing as picking that floor on the model
    if (a === b) { state.level = a; if (state.unit && getUnit(state.unit).level !== a) state.unit = null; }
    else if (state.level && (state.level < a || state.level > b)) { state.level = null; state.unit = null; }
  }
  if (t.name === 'pmin' || t.name === 'pmax') {
    state.pmin = $('#f-pmin').value;
    state.pmax = $('#f-pmax').value;
    if (state.pmin && state.pmax && +state.pmin > +state.pmax) {
      if (t.name === 'pmin') state.pmax = ''; else state.pmin = '';
    }
  }
  if (t.name === 'status') state.status = t.value;
  sync();
});
filterForm.addEventListener('submit', (e) => e.preventDefault());
$('#clear-filters').addEventListener('click', () => {
  Object.assign(state, { beds: 'any', lmin: 1, lmax: 9, pmin: '', pmax: '', status: 'all', level: null, unit: null });
  sync();
});

// fallback drawing for browsers without WebGL
function renderFallback() {
  if (!modelFailed) return;
  $('.canvas-box', stage).innerHTML = elevationSVG({ level: state.level, unit: state.unit, interactive: true, label: 'South elevation of Terra Habitat with the selected floor highlighted' });
}
stage.addEventListener('click', (e) => {
  const g = e.target.closest('.elev-level');
  if (g && modelFailed) selectLevel(+g.dataset.level, { range: true });
});

function sync() {
  const active = document.activeElement;
  const focusKey = active && (active.dataset.select ? `[data-select="${active.dataset.select}"]` : active.dataset.heart ? `[data-heart="${active.dataset.heart}"]` : active.matches('.rail-btn') ? `.rail-btn[data-level="${active.dataset.level}"]` : null);
  const inPanel = active && panel.contains(active);
  model?.setLevel(state.level);
  model?.setUnit(state.unit);
  renderRail();
  renderPanel();
  renderTable();
  writeFilters();
  renderFallback();
  writeURL();
  if (focusKey) {
    const scope = inPanel ? panel : document;
    (scope.querySelector(focusKey) || document.querySelector(focusKey))?.focus({ preventScroll: true });
  }
}
sync();

// lighting and camera controls
$$('.seg-btn[data-time]').forEach((b) => b.addEventListener('click', () => {
  const evening = b.dataset.time === 'evening';
  $$('.seg-btn[data-time]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  stage.dataset.time = evening ? 'evening' : 'day';
  model?.setEvening(evening);
}));
$$('[data-cam]').forEach((b) => b.addEventListener('click', () => {
  if (!model) return;
  if (b.dataset.cam === 'in') model.zoom(1);
  else if (b.dataset.cam === 'out') model.zoom(-1);
  else model.reset();
}));

// "Book a viewing" from a unit prefills the form
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-enquire]');
  if (!a) return;
  const f = $('#b-interest');
  const cur = f.value.split(/,\s*/).filter(Boolean);
  if (!cur.includes(a.dataset.enquire)) cur.push(a.dataset.enquire);
  f.value = cur.join(', ');
});

// ---------- floor plan tabs ----------
const TYPES = [
  { key: 'one', name: 'One bedroom', rep: '3.02', test: (u) => u.beds === 1, img: 'photo-1493809842364-78817add7ffb', alt: 'A living room with a blue sofa, herringbone floor and tall windows',
    text: 'The bedroom sits on the facade beside the living room, so both open onto the terrace. Most one bedroom homes face south over the garden.' },
  { key: 'two', name: 'Two bedroom', rep: '5.02', test: (u) => u.beds === 2 && u.type !== 'Penthouse', img: 'photo-1522708323590-d24dbb6b0267', alt: 'An open-plan apartment with a dining table, kitchen and red armchair',
    text: 'Living space and the main bedroom share the long glass wall. The second bedroom and a shower room sit behind, away from the terrace.' },
  { key: 'three', name: 'Three bedroom', rep: '6.01', test: (u) => u.beds === 3 && u.type !== 'Penthouse', img: 'photo-1554995207-c18c203602cb', alt: 'A family living room with a tan leather sofa and pendant lights',
    text: 'Corner homes with a living room nine metres long, a separate utility room and a terrace deep enough for a table for eight.' },
  { key: 'pent', name: 'Penthouse', rep: '9.01', test: (u) => u.type === 'Penthouse', img: 'photo-1600607687939-ce8a6c25118c', alt: 'A modern living room with a white sofa, timber wall and large windows',
    text: 'Two full-depth homes on Level 9 with light from three sides, a roof terrace of almost 100 m² and a timber pergola for summer evenings.' },
];
const tabs = $('#type-tabs'), panels = $('#type-panels');
const range = (arr) => { const a = Math.min(...arr), b = Math.max(...arr); return a === b ? `${a}` : `${a} to ${b}`; };
tabs.innerHTML = TYPES.map((t, i) => `<button type="button" role="tab" id="tab-${t.key}" aria-controls="tp-${t.key}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t.name}</button>`).join('');
panels.innerHTML = TYPES.map((t, i) => {
  const us = UNITS.filter(t.test), av = us.filter((u) => u.status === 'available');
  const rep = getUnit(t.rep);
  return `<div class="type-panel" role="tabpanel" id="tp-${t.key}" aria-labelledby="tab-${t.key}" tabindex="0"${i ? ' hidden' : ''}>
    <div class="tp-copy">
      <h3>${t.name}</h3>
      <p>${t.text}</p>
      <dl class="tp-specs">
        <div><dt>Interior</dt><dd>${range(us.map((u) => u.area))} m²</dd></div>
        <div><dt>Outdoor</dt><dd>${range(us.map((u) => u.terrace))} m²</dd></div>
        <div><dt>Levels</dt><dd>${range([...new Set(us.map((u) => u.level))])}</dd></div>
        <div><dt>Prices</dt><dd>${money(Math.min(...us.map((u) => u.price)))} to ${money(Math.max(...us.map((u) => u.price)))}</dd></div>
      </dl>
      <p class="tp-avail">${av.length} of ${us.length} still available</p>
      <div class="tp-actions">
        <a class="btn btn-solid" href="unit.html?id=${rep.id}">Open residence ${rep.id}</a>
        <button type="button" class="btn btn-line" data-show-beds="${rep.beds}">See all ${t.name.toLowerCase()} homes</button>
      </div>
    </div>
    <figure class="tp-plan">${planSVG(rep, { title: `Floor plan of residence ${rep.id}, a typical ${t.name.toLowerCase()} home` })}<figcaption>Residence ${rep.id}, Level ${rep.level}. Plan not to scale; areas are approximate.</figcaption></figure>
    <figure class="tp-photo"><img src="https://images.unsplash.com/${t.img}?w=1000&q=75&auto=format&fit=crop" alt="${t.alt}" width="1000" height="1250" loading="lazy"><figcaption>Interior mood, show apartment</figcaption></figure>
  </div>`;
}).join('');
const tabBtns = $$('[role="tab"]', tabs);
function activate(btn, focus) {
  tabBtns.forEach((b) => {
    const on = b === btn;
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
    document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
  });
  if (focus) btn.focus();
}
tabs.addEventListener('click', (e) => { const b = e.target.closest('[role="tab"]'); if (b) activate(b); });
tabs.addEventListener('keydown', (e) => {
  const i = tabBtns.indexOf(document.activeElement);
  if (i < 0) return;
  let n = null;
  if (e.key === 'ArrowRight') n = (i + 1) % tabBtns.length;
  if (e.key === 'ArrowLeft') n = (i - 1 + tabBtns.length) % tabBtns.length;
  if (e.key === 'Home') n = 0;
  if (e.key === 'End') n = tabBtns.length - 1;
  if (n !== null) { e.preventDefault(); activate(tabBtns[n], true); }
});
panels.addEventListener('click', (e) => {
  const b = e.target.closest('[data-show-beds]');
  if (!b) return;
  Object.assign(state, { beds: b.dataset.showBeds, lmin: 1, lmax: 9, pmin: '', pmax: '', level: null, unit: null });
  sync();
  $('#listing').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
});

// ---------- calculator and booking ----------
initCalculator($('#calc-root'), { price: 545000, idPrefix: 'home' });
initBooking($('.book-form'));
if (preEnquire) $('#b-interest').value = preEnquire.split(',').filter((id) => getUnit(id.trim())).join(', ');

// ---------- the film ----------
const filmEl = $('#film');
const chapters = $$('.chap', filmEl);
const METER = ['The model', 'Arrival', 'The day', 'Terraces', 'Inside', 'One home', 'Neighbourhood'];
const curtain = $('#curtain');
const curtainPct = $('#curtain-pct');
const clockTime = $('#clock-time'), clockPhase = $('#clock-phase');
const meterName = $('#meter-name'), meterFill = $('#meter-fill'), meterCount = $('#meter-count');

$('#legend').innerHTML = TYPE_GROUPS.map((g) => {
  const n = UNITS.filter((u) => typeKey(u) === g.key).length;
  return `<li><span class="swatch" style="--c:${g.colour}"></span><span class="lg-name">${g.name}</span><span class="lg-n">${n} ${n === 1 ? 'home' : 'homes'}</span></li>`;
}).join('');

// headings outside the film rise line by line as they arrive
$$('main > section h2').forEach((h) => h.setAttribute('data-split', ''));
initSplits();
revealOnEnter($$('main > section h2[data-split]'));
initMagnetic('.btn');

// minutes after midnight for each time-of-day key used by the film
const CLOCK = [[0, 390], [0.08, 425], [0.3, 600], [0.56, 870], [0.7, 1030], [0.8, 1100], [0.875, 1138], [1, 1185]];
function clockText(tod) {
  let i = 0;
  while (i < CLOCK.length - 2 && tod > CLOCK[i + 1][0]) i++;
  const [a, ma] = CLOCK[i], [b, mb] = CLOCK[i + 1];
  const m = Math.round(ma + (mb - ma) * Math.min(1, Math.max(0, (tod - a) / (b - a))));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
const phaseText = (t) => (t < 0.045 ? 'Before sunrise' : t < 0.17 ? 'Dawn over the river' : t < 0.63 ? 'Daylight at Alder Wharf' : t < 0.77 ? 'Golden hour' : t < 0.845 ? 'Sunset' : 'Blue hour');

let lastClock = '', lastChapter = -1;
function setChapter(i) {
  if (i === lastChapter) return;
  lastChapter = i;
  chapters.forEach((c, k) => c.classList.toggle('is-active', k === i));
  meterName.textContent = METER[i];
  meterCount.textContent = `${i + 1} of ${chapters.length}`;
  $$('[data-count]', chapters[i]).forEach((el) => countUp(el));
  document.body.dataset.chapter = i;
  if (i === 6) startPinTour();
  else stopPinTour();
}
function onFrame({ P, tod, studio, chapter }) {
  const isModel = studio > 0.6;
  const txt = isModel ? '1:200' : clockText(tod);
  if (txt !== lastClock) {
    lastClock = txt;
    clockTime.textContent = txt;
    clockPhase.textContent = isModel ? "The architect's model" : phaseText(tod);
  }
  meterFill.style.transform = `scaleX(${Math.min(1, P / (chapters.length - 0.1)).toFixed(4)})`;
  setChapter(chapter);
}

// map pins: the walking list and the 3D pins point at each other
let film = null, pinTimer = 0, pinHover = false, pinIdx = -1;
const walkItems = $$('.walk-list li[data-pin]');
function showPin(i) {
  pinIdx = i;
  walkItems.forEach((li) => li.classList.toggle('is-on', +li.dataset.pin === i));
  film?.setPin(i);
}
function startPinTour() {
  if (prefersReducedMotion || pinTimer) return;
  pinTimer = setInterval(() => { if (!pinHover) showPin((pinIdx + 1) % walkItems.length); }, 2600);
}
function stopPinTour() {
  clearInterval(pinTimer);
  pinTimer = 0;
  if (pinIdx !== -1) showPin(-1);
}
walkItems.forEach((li) => {
  li.addEventListener('pointerenter', () => { pinHover = true; showPin(+li.dataset.pin); });
  li.addEventListener('pointerleave', () => { pinHover = false; });
});

// header follows the film's light
const setHeaderTone = () => document.body.classList.toggle('on-film', filmEl.getBoundingClientRect().bottom > 90);
addEventListener('scroll', setHeaderTone, { passive: true });
setHeaderTone();

function setCurtain(p) {
  curtain?.style.setProperty('--p', p.toFixed(3));
  if (curtainPct) curtainPct.textContent = `${Math.round(p * 100)}%`;
}
function liftCurtain() {
  document.documentElement.classList.add('is-ready');
  setTimeout(() => { if (curtain) curtain.hidden = true; }, 1600);
}
function noFilm() {
  filmEl.classList.add('no-gl');
  $('#film-fallback').innerHTML = elevationSVG({ label: 'Drawing of the south elevation of Terra Habitat' });
  // without the film, chapters still count up as they arrive
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) $$('[data-count]', e.target).forEach((el) => countUp(el)); }), { threshold: 0.3 });
  chapters.forEach((c) => io.observe(c));
}

async function initFilm() {
  setCurtain(0.04);
  if (!glOK) { noFilm(); liftCurtain(); return; }
  try {
    const { createFilm } = await import('./film.js');
    film = await createFilm($('#film-canvas'), {
      chapters, labels: $('#film-labels'), reducedMotion: prefersReducedMotion, onProgress: setCurtain, onFrame,
    });
    document.documentElement.classList.add('film-on');
  } catch (err) {
    film = null;
    noFilm();
  }
  requestAnimationFrame(() => {
    liftCurtain();
    film?.start();
    if (!film) setChapter(0);
  });
}
initFilm();
document.fonts?.ready.then(() => film?.measure());
addEventListener('load', () => film?.measure());

// cross-document view transitions: the residence id grows into the title of its page
const clearNames = () => $$('[data-vt-named]').forEach((el) => { el.style.viewTransitionName = ''; delete el.dataset.vtNamed; });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="unit.html"]');
  if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  clearNames();
  const src = a.closest('[data-vt-scope]')?.querySelector('[data-vt-id]') || a;
  src.style.viewTransitionName = 'unit-title';
  src.dataset.vtNamed = '1';
});
addEventListener('pageshow', clearNames);
