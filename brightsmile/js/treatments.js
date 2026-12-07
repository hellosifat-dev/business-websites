// Treatments index: search, category chips and sort, with FLIP re-ordering. State is remembered.
import { treatments, categories, coverLabels, U, fmtMoney } from './data.js';
import { init, reduced, esc, store, params } from './site.js';

const grid = document.getElementById('grid');
const q = document.getElementById('q');
const sortSel = document.getElementById('sort');
const cats = document.getElementById('cats');
const count = document.getElementById('count');
const empty = document.getElementById('empty');
const resetBtns = [document.getElementById('reset'), document.getElementById('reset2')];
const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const saved = store.get('tfilter', {});
const state = { q: saved.q || '', cat: params.get('cat') || saved.cat || 'All', sort: saved.sort || 'popular' };
if (!['All', ...categories].includes(state.cat)) state.cat = 'All';

grid.innerHTML = treatments.map((t) => `<li class="tcard" data-id="${t.id}">
  <a href="treatment.html?id=${t.id}">
    <span class="tc-cat">${esc(t.cat)}</span>
    <span class="tc-img ph"><img src="${U(t.img, 760, '&h=520')}" alt="${esc(t.alt)}" width="760" height="520" decoding="async" style="view-transition-name:tx-${t.id}"></span>
    <span class="tc-body">
      <h2 style="view-transition-name:tt-${t.id}">${esc(t.name)}</h2>
      <p>${esc(t.short)}</p>
      <span class="cover-tag ${t.cover}">${coverLabels[t.cover]}</span>
      <span class="tc-foot"><span class="tc-price num">${fmtMoney(t.min)}–${fmtMoney(t.max)}<small>${esc(t.unit)}, ${esc(t.duration.toLowerCase())}</small></span><span class="tc-go" aria-hidden="true">${arrow}</span></span>
    </span>
  </a></li>`).join('');
const cards = [...grid.children];
const hay = new Map(treatments.map((t) => [t.id, [t.name, t.short, t.cat, ...t.intro, ...t.goodFor].join(' ').toLowerCase()]));

cats.innerHTML = ['All', ...categories].map((c) => {
  const n = c === 'All' ? treatments.length : treatments.filter((t) => t.cat === c).length;
  return `<button type="button" class="chip" data-cat="${c}" aria-pressed="false">${c}<small>${n}</small></button>`;
}).join('');

function order() {
  const s = state.sort;
  const list = [...treatments];
  if (s === 'low') list.sort((a, b) => a.min - b.min);
  else if (s === 'high') list.sort((a, b) => b.max - a.max);
  else if (s === 'short') list.sort((a, b) => a.minutes - b.minutes);
  else list.sort((a, b) => a.rank - b.rank);
  return list;
}

function apply(animate = true) {
  const words = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const before = new Map(cards.map((c) => [c, c.classList.contains('gone') ? null : c.getBoundingClientRect()]));
  let shown = 0;
  for (const t of order()) {
    const c = grid.querySelector(`[data-id="${t.id}"]`);
    const ok = (state.cat === 'All' || t.cat === state.cat) && words.every((w) => hay.get(t.id).includes(w));
    c.classList.toggle('gone', !ok);
    grid.append(c);
    if (ok) shown++;
  }
  cats.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
  const filtered = state.cat !== 'All' || words.length;
  count.innerHTML = shown === treatments.length ? `Showing all <b>${shown}</b> treatments` : `Showing <b>${shown}</b> of ${treatments.length} treatments${state.cat !== 'All' ? ` in ${esc(state.cat)}` : ''}`;
  empty.classList.toggle('on', shown === 0);
  resetBtns[0].hidden = !filtered;
  store.set('tfilter', state);
  if (!animate || reduced) return;
  cards.forEach((c, i) => {
    if (c.classList.contains('gone')) return;
    const a = before.get(c), b = c.getBoundingClientRect();
    if (!a) { c.animate([{ opacity: 0, transform: 'translateY(24px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 25, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); return; }
    const dx = a.left - b.left, dy = a.top - b.top;
    if (Math.abs(dx) + Math.abs(dy) < 1) return;
    c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' });
  });
}

q.value = state.q; sortSel.value = state.sort;
let tq;
q.addEventListener('input', () => { clearTimeout(tq); tq = setTimeout(() => { state.q = q.value; apply(); }, 140); });
sortSel.addEventListener('change', () => { state.sort = sortSel.value; apply(); });
cats.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; state.cat = b.dataset.cat; apply(); });
resetBtns.forEach((b) => b.addEventListener('click', () => { state.q = ''; state.cat = 'All'; q.value = ''; apply(); q.focus({ preventScroll: true }); }));

apply(false);
init();
