// Calculators: heart-rate zones (Karvonen), calories and macros (Mifflin-St Jeor), one-rep max (Epley).
import { $, $$, store, reduce } from './site.js';
import { zones } from './data.js';

const saved = store.get('tools', {});
const save = () => store.set('tools', saved);
const fmt = (n) => Math.round(n).toLocaleString('en-US');

/* ---------- tabs with a sliding indicator ---------- */
const tabs = $$('[role="tab"]'), ind = $('.tabs .ind');
function placeInd(t) { ind.style.width = t.offsetWidth + 'px'; ind.style.transform = `translateX(${t.offsetLeft}px)`; }
function select(t, focus) {
  tabs.forEach((x) => {
    const on = x === t;
    x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
    const p = $('#' + x.getAttribute('aria-controls'));
    p.hidden = !on; p.classList.toggle('show', on && !reduce);
  });
  placeInd(t); if (focus) t.focus();
  saved.tab = t.id; save();
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => select(t));
  t.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
  });
});
addEventListener('resize', () => placeInd($('[aria-selected="true"]')));

/* ---------- sliders: value bubble, track fill, persisted ---------- */
function slider(id, on) {
  const el = $('#' + id), out = $('#o-' + id);
  if (saved[id] != null) el.value = saved[id];
  const sync = () => {
    el.style.setProperty('--pct', ((el.value - el.min) / (el.max - el.min)) * 100 + '%');
    out.textContent = el.value; saved[id] = +el.value; save(); on();
  };
  el.addEventListener('input', sync);
  return sync;
}
function seg(id, on) {
  const box = $('#' + id);
  const set = (v) => { $$('button', box).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v))); saved[id] = v; save(); on(); };
  box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) set(b.dataset.v); });
  if (saved[id]) $$('button', box).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === saved[id])));
  return () => $('[aria-pressed="true"]', box).dataset.v;
}

/* ---------- zones ---------- */
const zrows = $('#zrows');
zrows.innerHTML = zones.map((z) => `<div class="zrow" style="--c:${z.color}"><span class="zn">Z${z.id}</span><div class="zb"><b>${z.name}</b><p>${z.use}</p><i></i></div><p class="zr"><span class="tnum" data-z="${z.id}">0</span><small>bpm</small></p></div>`).join('');
function drawZones() {
  const age = +$('#age').value, rest = +$('#rest').value;
  const max = Math.round(208 - 0.7 * age), res = max - rest;
  $('#hrMax').textContent = max; $('#hrRes').textContent = res;
  const lo = rest + res * 0.5;
  zones.forEach((z, i) => {
    const a = Math.round(rest + res * z.pct[0] / 100), b = Math.round(rest + res * z.pct[1] / 100);
    $(`[data-z="${z.id}"]`).textContent = `${a}–${b}`;
    const bar = zrows.children[i].querySelector('i');
    bar.style.setProperty('--a', ((a - lo) / (max - lo)) * 100 + '%');
    bar.style.setProperty('--w', ((b - a) / (max - lo)) * 100 + '%');
  });
  // the little ECG beats at the resting rate
  $('#ecg').style.setProperty('--beat-s', (60 / rest * 3).toFixed(2) + 's');
}
const zs = [slider('age', drawZones), slider('rest', drawZones)];

/* ---------- macros ---------- */
const sex = seg('sex', drawMacros), goal = seg('goal', drawMacros);
const MAC = [['Protein', '#E6FF00', 4], ['Carbs', '#2FD6C3', 4], ['Fat', '#FF9A1F', 9]];
function drawMacros() {
  const kg = +$('#kg').value, cm = +$('#cm').value, days = +$('#days').value, age = +$('#age').value;
  const bmr = 10 * kg + 6.25 * cm - 5 * age + (sex() === 'm' ? 5 : -161);
  const act = 1.2 + days * 0.075;
  const g = goal();
  const kcal = bmr * act * (g === 'cut' ? 0.82 : g === 'gain' ? 1.1 : 1);
  const p = kg * (g === 'cut' ? 2.2 : 1.9), f = (kcal * 0.27) / 9, c = Math.max(0, (kcal - p * 4 - f * 9) / 4);
  const grams = [p, c, f];
  $('#kcal').textContent = fmt(kcal);
  const C = 2 * Math.PI * 104; let off = 0;
  $('#donut').innerHTML = MAC.map(([, col, k], i) => {
    const share = (grams[i] * k) / kcal, len = Math.max(0, share * C - 4);
    const s = `<circle cx="130" cy="130" r="104" stroke="${col}" stroke-dasharray="${len.toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"/>`;
    off += share * C; return s;
  }).join('');
  $('#macros').innerHTML = MAC.map(([n, col, k], i) => `<div class="macro" style="--c:${col}"><i></i><p><b>${n}</b><span>${Math.round((grams[i] * k) / kcal * 100)}% of calories</span></p><em class="tnum">${fmt(grams[i])} g</em></div>`).join('');
}
const ms = [slider('kg', drawMacros), slider('cm', drawMacros), slider('days', drawMacros)];
$('#age').addEventListener('input', drawMacros);

/* ---------- one-rep max ---------- */
const lift = seg('lift', drawRM);
const PCTS = [[100, 1], [95, 2], [90, 4], [85, 6], [80, 8], [75, 10], [70, 12], [60, 15]];
function drawRM() {
  const w = +$('#w').value, r = +$('#reps').value;
  const rm = r === 1 ? w : w * (1 + r / 30);
  $('#rm').textContent = fmt(rm);
  $('#rmLab').textContent = `estimated ${lift().toLowerCase()} max, kg`;
  $('#pct').innerHTML = PCTS.map(([p, reps]) => `<tr><td>${p}%</td><td class="tnum">${(Math.round(rm * p / 100 / 2.5) * 2.5).toFixed(1).replace('.0', '')}</td><td>${reps === 1 ? '1 rep' : `about ${reps} reps`}</td><td style="width:40%"><span class="bar" style="transform:scaleX(${p / 100})"></span></td></tr>`).join('');
}
const rs = [slider('w', drawRM), slider('reps', drawRM)];

[...zs, ...ms, ...rs].forEach((f) => f());
$$('form.calc').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));
const start = $('#' + (saved.tab || 't-zones')) || tabs[0];
select(start);
document.fonts?.ready.then(() => placeInd($('[aria-selected="true"]')));
