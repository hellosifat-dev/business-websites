import { init, $, $$, reduced, esc, store, toast, plan, vtName, images, tilt, magnetic, params, ICON, money } from './core.js';
import { DISHES, COURSES, DIETS, WOODS, FARMS, img, srcset } from './data.js';

init();

const grid = $('#grid'), tabs = $('#tabs'), ink = $('.tab-ink', tabs), dietBox = $('#diets');
const q = $('#q'), sortSel = $('#sort'), countEl = $('#count'), clearBtn = $('#clear'), empty = $('#empty');

const saved = store.get('menu', {});
const state = {
  course: params.get('course') && (params.get('course') in COURSES) ? params.get('course') : saved.course || 'all',
  diets: Array.isArray(saved.diets) ? saved.diets : [],
  q: '',
  sort: saved.sort || 'menu',
};
$('#dish-total').textContent = DISHES.length;

const fmtTime = (m) => !m ? '' : m >= 60 ? `${+(m / 60).toFixed(1)} h` : `${m} min`;

/* ---------- controls ---------- */
const courseKeys = ['all', ...Object.keys(COURSES)];
tabs.insertAdjacentHTML('beforeend', courseKeys.map((k) => `<button type="button" role="tab" class="tab" id="tab-${k}" data-course="${k}" aria-controls="results" aria-selected="${k === state.course}">${k === 'all' ? 'Everything' : COURSES[k].label} <small class="tc"></small></button>`).join(''));
dietBox.innerHTML = Object.entries(DIETS).map(([k, d]) => `<button type="button" class="chip" data-diet="${k}" aria-pressed="${state.diets.includes(k)}"><span class="tick">${ICON.check}</span>${d.label}</button>`).join('');
sortSel.value = state.sort;

function moveInk() {
  const t = $(`[data-course="${state.course}"]`, tabs);
  if (!t) return;
  ink.style.width = t.offsetWidth + 'px';
  ink.style.transform = `translateX(${t.offsetLeft}px)`;
  if (t.scrollIntoView && tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: t.offsetLeft - 20, behavior: reduced ? 'auto' : 'smooth' });
}
tabs.addEventListener('click', (e) => {
  const b = e.target.closest('.tab'); if (!b) return;
  state.course = b.dataset.course;
  $$('.tab', tabs).forEach((t) => t.setAttribute('aria-selected', String(t === b)));
  update();
});
tabs.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const all = $$('.tab', tabs); const i = all.indexOf(document.activeElement);
  const n = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length];
  n.focus(); n.click();
});
dietBox.addEventListener('click', (e) => {
  const b = e.target.closest('.chip'); if (!b) return;
  const k = b.dataset.diet;
  state.diets = state.diets.includes(k) ? state.diets.filter((x) => x !== k) : [...state.diets, k];
  b.setAttribute('aria-pressed', String(state.diets.includes(k)));
  update();
});
let qt;
q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { state.q = q.value.trim().toLowerCase(); update(); }, 140); });
sortSel.addEventListener('change', () => { state.sort = sortSel.value; update(); });
const clearAll = () => {
  state.diets = []; state.q = ''; q.value = ''; state.course = 'all';
  $$('.chip', dietBox).forEach((c) => c.setAttribute('aria-pressed', 'false'));
  $$('.tab', tabs).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.course === 'all')));
  update();
};
clearBtn.addEventListener('click', clearAll);
$('#empty-clear').addEventListener('click', clearAll);

/* ---------- filtering ---------- */
const matchText = (d) => {
  if (!state.q) return true;
  const hay = [d.name, d.short, d.long, WOODS[d.wood]?.name, d.method, FARMS[d.farm]?.name, COURSES[d.course].label].join(' ').toLowerCase();
  return state.q.split(/\s+/).every((w) => hay.includes(w));
};
const matchDiet = (d) => state.diets.every((k) => d.diet.includes(k));
function results() {
  let list = DISHES.filter((d) => (state.course === 'all' || d.course === state.course) && matchDiet(d) && matchText(d));
  if (state.sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
  if (state.sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
  if (state.sort === 'time') list = [...list].sort((a, b) => b.minutes - a.minutes);
  return list;
}

/* ---------- cards ---------- */
const cards = new Map();
function card(d) {
  const el = document.createElement('article');
  el.className = 'dcard';
  el.dataset.id = d.id;
  el.setAttribute('data-tilt', '3');
  const w = WOODS[d.wood];
  el.innerHTML = `
    <a class="dcard-link" href="dish.html?id=${d.id}">
      <span class="ph"><img src="${img(d.img, 700)}" srcset="${srcset(d.img, [400, 700, 1000])}" sizes="(max-width: 600px) 92vw, 380px" alt="${esc(d.name)}" loading="lazy" decoding="async" style="view-transition-name:${vtName(d.id)}"></span>
      <span class="dc-body">
        <span class="dc-top"><h3 class="dc-name">${esc(d.name)}</h3><span class="dc-price num">$${d.price}</span></span>
        <span class="dc-short">${esc(d.short)}</span>
        <span class="dc-fire"><span style="--wood:${w.colour}"><i></i>${w.name}</span>${d.heat > 60 ? `<span>${d.heat}°C</span>` : ''}${d.minutes ? `<span>${fmtTime(d.minutes)} on the fire</span>` : ''}</span>
      </span>
    </a>
    <div class="dc-diets diets">${d.diet.filter((k) => k === 'vg' || (k === 'v' && !d.diet.includes('vg')) || k === 'gf').map((k) => `<span class="diet ${k}" title="${DIETS[k].label}">${DIETS[k].short}</span>`).join('')}</div>
    <button type="button" class="add-btn" data-add="${d.id}" aria-label="Add ${esc(d.name)} to your table">${ICON.plus}<span class="qty" hidden></span></button>
    <span class="light"></span>`;
  return el;
}

let first = true;
function update() {
  store.set('menu', { course: state.course, diets: state.diets, sort: state.sort });
  const list = results();
  const ids = new Set(list.map((d) => d.id));

  // tab counts reflect the diet filters and search
  courseKeys.forEach((k) => {
    const n = DISHES.filter((d) => (k === 'all' || d.course === k) && matchDiet(d) && matchText(d)).length;
    $(`#tab-${k} .tc`).textContent = n;
  });
  moveInk();

  // FLIP: first positions
  const firstRects = new Map();
  if (!first && !reduced) cards.forEach((el, id) => { if (el.isConnected) firstRects.set(id, el.getBoundingClientRect()); });
  const gridRect = grid.getBoundingClientRect();

  // leaving cards fade out as ghosts where they were
  cards.forEach((el, id) => {
    if (!ids.has(id) && el.isConnected) {
      if (!first && !reduced) {
        const r = firstRects.get(id);
        const ghost = el.cloneNode(true);
        ghost.removeAttribute('data-tilt');
        Object.assign(ghost.style, { position: 'absolute', left: r.left - gridRect.left + 'px', top: r.top - gridRect.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, pointerEvents: 'none' });
        $$('[style*="view-transition-name"]', ghost).forEach((n) => (n.style.viewTransitionName = 'none'));
        grid.append(ghost);
        requestAnimationFrame(() => ghost.classList.add('leaving'));
        setTimeout(() => ghost.remove(), 260);
      }
      el.remove();
    }
  });
  $$('.skeleton-card', grid).forEach((s) => s.remove());

  // place cards in order
  list.forEach((d, i) => {
    let el = cards.get(d.id);
    const isNew = !el || !el.isConnected;
    if (!el) { el = card(d); cards.set(d.id, el); }
    grid.append(el);
    if (isNew) {
      el.classList.remove('entering');
      if (!reduced) { el.style.animationDelay = first ? `${Math.min(i, 12) * 45}ms` : `${120 + Math.min(i, 8) * 30}ms`; void el.offsetWidth; el.classList.add('entering'); }
    }
  });
  // ghosts must stay on top of the grid
  $$('.leaving', grid).forEach((g) => grid.append(g));

  // FLIP: invert and play
  if (!first && !reduced) {
    list.forEach((d) => {
      const el = cards.get(d.id), r0 = firstRects.get(d.id);
      if (!r0) return;
      const r1 = el.getBoundingClientRect();
      const dx = r0.left - r1.left, dy = r0.top - r1.top;
      if (!dx && !dy) return;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
    });
  }

  images(grid); tilt(grid); syncAddButtons();

  // copy
  const n = list.length;
  const bits = [];
  if (state.course !== 'all') bits.push(COURSES[state.course].label.toLowerCase());
  if (state.diets.length) bits.push(state.diets.map((k) => DIETS[k].label.toLowerCase()).join(' and '));
  if (state.q) bits.push(`matching “${state.q}”`);
  countEl.innerHTML = n ? `<b>${n}</b> ${n === 1 ? 'dish' : 'dishes'}${bits.length ? ' ' + esc(bits.join(', ')) : ' on tonight'}` : 'No dishes match';
  clearBtn.hidden = !(state.diets.length || state.q || state.course !== 'all');
  empty.hidden = n > 0;
  if (!n) $('#empty-msg').textContent = `Nothing is ${bits.join(', ') || 'available'} right now. Remove a filter, or ask your server: the kitchen can adapt most plates.`;
  first = false;
}

/* ---------- your table (order planner) ---------- */
const fab = $('#plan-fab'), panel = $('#plan-panel'), scrim = $('#plan-scrim'), list = $('#plan-list');
function syncAddButtons() {
  const p = plan.get();
  $$('[data-add]', grid).forEach((b) => {
    const n = p.items[b.dataset.add] || 0;
    b.classList.toggle('has', n > 0);
    const qty = $('.qty', b); qty.hidden = !n; qty.textContent = n;
  });
}
grid.addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  e.preventDefault();
  const d = DISHES.find((x) => x.id === b.dataset.add);
  plan.add(d.id);
  b.animate?.([{ transform: 'scale(.8)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  toast(`${d.name} added to your table`, { label: 'View', onClick: openPanel });
});
function renderPlan() {
  const p = plan.get();
  const n = plan.count(p);
  $('#plan-count').textContent = n;
  fab.classList.toggle('show', n > 0 || panel.classList.contains('open'));
  fab.classList.remove('bump'); void fab.offsetWidth; fab.classList.add('bump');
  const entries = Object.entries(p.items);
  list.innerHTML = entries.length ? entries.map(([id, qty]) => {
    const d = DISHES.find((x) => x.id === id); if (!d) return '';
    return `<li><span class="ph"><img src="${img(d.img, 160, 160)}" alt="" loading="lazy"></span><div><b>${esc(d.name)}</b><span class="p num">$${d.price} each</span></div>
      <div class="stepper" role="group" aria-label="${esc(d.name)} quantity"><button type="button" data-dec="${id}" aria-label="One fewer ${esc(d.name)}">−</button><output>${qty}</output><button type="button" data-inc="${id}" aria-label="One more ${esc(d.name)}">+</button></div></li>`;
  }).join('') : `<li class="plan-empty" style="display:grid;grid-template-columns:1fr"><b>Nothing here yet</b><span>Tap the plus on any dish to plan what your table will order. It stays on this device so you can show it to your server.</span></li>`;
  images(list);
  const total = plan.total(p);
  $('#g-out').textContent = p.guests;
  $('#g-minus').disabled = p.guests <= 1; $('#g-plus').disabled = p.guests >= 12;
  $('#plan-total').textContent = money(total);
  $('#plan-pp').textContent = money(total / p.guests);
  const book = $('#plan-book');
  book.href = `book.html?party=${p.guests}`;
  book.textContent = `Book a table for ${p.guests}`;
  let hint = '';
  if (p.items.tomahawk && p.guests < 2) hint = 'The tomahawk is cooked for two or three people.';
  else if (n && !entries.some(([id]) => DISHES.find((x) => x.id === id)?.course === 'small')) hint = 'Most tables start with the ember sourdough while the fire does its work.';
  else if (n && total / p.guests < 30) hint = 'Plan on two or three plates each to share.';
  $('#plan-hint').textContent = hint;
  syncAddButtons();
}
list.addEventListener('click', (e) => {
  const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
  if (inc) plan.add(inc.dataset.inc, 1);
  if (dec) plan.add(dec.dataset.dec, -1);
});
$('#g-minus').addEventListener('click', () => { const p = plan.get(); p.guests = Math.max(1, p.guests - 1); plan.save(p); });
$('#g-plus').addEventListener('click', () => { const p = plan.get(); p.guests = Math.min(12, p.guests + 1); plan.save(p); });
$('#plan-clear').addEventListener('click', () => { const p = plan.get(); const old = { ...p.items }; p.items = {}; plan.save(p); toast('Your table is cleared', { label: 'Undo', onClick: () => { const x = plan.get(); x.items = old; plan.save(x); } }); });
document.addEventListener('plan:change', renderPlan);

function openPanel() {
  panel.classList.add('open'); scrim.classList.add('open'); panel.removeAttribute('inert');
  fab.setAttribute('aria-expanded', 'true');
  $('#plan-close').focus();
}
function closePanel() {
  panel.classList.remove('open'); scrim.classList.remove('open'); panel.setAttribute('inert', '');
  fab.setAttribute('aria-expanded', 'false');
  fab.focus();
}
fab.addEventListener('click', openPanel);
$('#plan-close').addEventListener('click', closePanel);
scrim.addEventListener('click', closePanel);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('open')) closePanel(); });
addEventListener('resize', moveInk);
document.fonts?.ready.then(moveInk);

update();
renderPlan();
if (location.hash === '#table') openPanel();
magnetic();
