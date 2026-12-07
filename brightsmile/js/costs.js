// Cost estimator: treatments x quantity, paid by insurance, the BrightSmile Club or out of pocket.
// Typical plan rules: preventive first, deductible on basic/major work, plan share, annual maximum; ortho has its own cap.
import { treatments, insurers, coverLabels, fmtMoney, byId } from './data.js';
import { init, reduced, bot, esc, store, params, onForm, toast } from './site.js';

const $ = (s) => document.querySelector(s);
const CLUB_YEAR = 29 * 12;
const saved = store.get('est', null);
const st = saved && Array.isArray(saved.items) ? saved : { items: [{ id: 'checkup', qty: 1 }], mode: 'ins', plan: 'meridian', remain: 1500, ded: false, months: 12 };
st.items = st.items.filter((i) => byId(treatments, i.id)).map((i) => ({ id: i.id, qty: Math.max(1, Math.min(12, +i.qty || 1)) }));
if (![6, 12, 18].includes(st.months)) st.months = 12;
if (!['ins', 'club', 'none'].includes(st.mode)) st.mode = 'ins';
st.remain = +st.remain || 0;
const add = byId(treatments, params.get('add') || '');
if (add && !st.items.some((i) => i.id === add.id)) st.items.push({ id: add.id, qty: 1 });

/* ---------- maths ---------- */
function scenario(mode, k) {
  // k = 0 for the low end of each price range, 1 for the high end
  const plan = byId(insurers, st.plan) || insurers[0];
  let insGen = 0, insOrtho = 0, full = 0, fee = 0, dedLeft = st.ded ? 0 : plan.ded;
  const rows = st.items.map((it) => {
    const t = byId(treatments, it.id), price = (t.min + (t.max - t.min) * k) * it.qty;
    full += price;
    let ins = 0, you = price, pct = 0;
    if (mode === 'ins') {
      pct = plan.pct[t.cover] || 0;
      if (t.cover === 'ortho') { ins = Math.min(price * pct / 100, plan.orthoMax - insOrtho); insOrtho += ins; }
      else if (pct) {
        let base = price;
        if (t.cover !== 'preventive' && dedLeft) { const d = Math.min(dedLeft, base); dedLeft -= d; base -= d; }
        ins = Math.max(0, Math.min(base * pct / 100, st.remain - insGen)); insGen += ins;
      }
      you = price - ins;
    } else if (mode === 'club') {
      pct = t.cover === 'preventive' || t.id === 'emergency' ? 100 : 20;
      ins = price * pct / 100; you = price - ins;
    }
    return { t, qty: it.qty, price, ins, you, pct };
  });
  if (mode === 'club') fee = CLUB_YEAR;
  const you = rows.reduce((s, r) => s + r.you, 0) + fee;
  return { rows, full, ins: full - (you - fee), you, fee };
}
const range = (mode) => ({ lo: scenario(mode, 0), hi: scenario(mode, 1) });
const fr = (a, b) => (Math.round(a) === Math.round(b) ? fmtMoney(a) : `${fmtMoney(a)}–${fmtMoney(b)}`);

/* ---------- animated numbers ---------- */
const shown = new Map();
function tween(el, lo, hi, fmt = fr) {
  const from = shown.get(el) || [0, 0]; shown.set(el, [lo, hi]);
  if (reduced || bot) { el.textContent = fmt(lo, hi); return; }
  const t0 = performance.now();
  cancelAnimationFrame(el._raf);
  const f = (n) => { const k = Math.min(1, (n - t0) / 700), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from[0] + (lo - from[0]) * e, from[1] + (hi - from[1]) * e); if (k < 1) el._raf = requestAnimationFrame(f); };
  el._raf = requestAnimationFrame(f);
}

/* ---------- ui ---------- */
const sel = $('#addSel');
sel.innerHTML = [...treatments].sort((a, b) => a.rank - b.rank).map((t) => `<option value="${t.id}">${esc(t.name)} (${fmtMoney(t.min)}–${fmtMoney(t.max)} ${esc(t.unit)})</option>`).join('');
$('#plan').innerHTML = insurers.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');

function renderItems(newId) {
  const ul = $('#items');
  if (!st.items.length) { ul.innerHTML = '<li class="none">Nothing added yet. Pick a treatment above to start.</li>'; return; }
  ul.innerHTML = st.items.map((it) => {
    const t = byId(treatments, it.id);
    const q = t.perTooth ? `<div class="qty"><button type="button" data-q="-1" data-id="${t.id}" aria-label="One fewer ${esc(t.name)}">−</button><output aria-label="Teeth">${it.qty}</output><button type="button" data-q="1" data-id="${t.id}" aria-label="One more ${esc(t.name)}">+</button></div>` : `<span class="qty-1">${esc(t.unit)}</span>`;
    return `<li class="item" data-id="${t.id}"${newId && newId !== t.id ? ' style="animation:none"' : ''}><span><b>${esc(t.name)}</b><small>${fmtMoney(t.min)}–${fmtMoney(t.max)} ${esc(t.unit)} · ${esc(coverLabels[t.cover])}</small></span>${q}<button type="button" class="rm" data-rm="${t.id}" aria-label="Remove ${esc(t.name)}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></li>`;
  }).join('');
}

function syncPay() {
  document.querySelectorAll('input[name="mode"]').forEach((r) => { r.checked = r.value === st.mode; });
  $('#insBox').hidden = st.mode !== 'ins';
  $('#clubNote').hidden = st.mode !== 'club';
  const plan = byId(insurers, st.plan) || insurers[0];
  $('#plan').value = plan.id;
  const r = $('#remain'); r.max = plan.max; st.remain = Math.min(st.remain, plan.max); r.value = st.remain;
  r.style.setProperty('--p', (st.remain / plan.max * 100) + '%');
  $('#remainOut').textContent = fmtMoney(st.remain);
  $('#dedMet').checked = !!st.ded;
}

function update(newRow) {
  const cur = range(st.mode), plan = byId(insurers, st.plan) || insurers[0];
  tween($('#you'), cur.lo.you, cur.hi.you);
  const mid = (cur.lo.you + cur.hi.you) / 2, midIns = (cur.lo.ins + cur.hi.ins) / 2;
  const tot = Math.max(1, mid + midIns);
  $('#barYou').style.width = (mid / tot * 100) + '%';
  $('#barIns').style.width = (midIns / tot * 100) + '%';
  tween($('#lgYou'), cur.lo.you, cur.hi.you);
  tween($('#lgIns'), cur.lo.ins, cur.hi.ins);
  tween($('#lgTot'), cur.lo.full, cur.hi.full);
  $('#lgInsName').textContent = st.mode === 'ins' ? plan.name.replace(/ (PPO|Dental|Mutual|Health|Plus)$/, '') + ' pays' : st.mode === 'club' ? 'Club saves you' : 'Insurance';
  const plans = mid >= 500;
  $('#monthly').hidden = !plans; $('#mNone').hidden = plans;
  document.querySelectorAll('.m-chips .chip').forEach((c) => c.setAttribute('aria-pressed', String(+c.dataset.m === st.months)));
  tween($('#perMonth'), cur.lo.you / st.months, cur.hi.you / st.months);

  // compare the three ways to pay, using the middle of each range
  const opts = [['ins', `${plan.name}`], ['club', 'BrightSmile Club, incl. $348 fee'], ['none', 'No insurance']].map(([m, label]) => { const r = range(m); return { m, label, lo: r.lo.you, hi: r.hi.you, mid: (r.lo.you + r.hi.you) / 2 }; });
  const max = Math.max(1, ...opts.map((o) => o.hi)), best = opts.reduce((a, b) => (b.mid < a.mid ? b : a));
  const bars = $('#bars');
  if (!bars.children.length) bars.innerHTML = opts.map((o) => `<li data-m="${o.m}"><span class="bl"><span></span><b class="num"></b></span><span class="track"><span class="fill"></span></span></li>`).join('');
  opts.forEach((o) => {
    const li = bars.querySelector(`[data-m="${o.m}"]`);
    li.classList.toggle('best', o === best && st.items.length > 0); li.classList.toggle('cur', o.m === st.mode);
    li.querySelector('.bl span').textContent = o.label;
    tween(li.querySelector('b'), o.lo, o.hi);
    li.querySelector('.fill').style.width = (o.hi / max * 100) + '%';
  });

  // line-by-line table
  const L = cur.lo.rows, H = cur.hi.rows;
  $('#brBody').innerHTML = L.map((r, i) => `<tr${r.t.id === newRow ? ' class="new"' : ''}><td>${esc(r.t.name)}${r.qty > 1 ? ` × ${r.qty}` : ''}</td><td class="num">${fr(r.price, H[i].price)}</td><td>${st.mode === 'none' ? '–' : r.pct + '%'}</td><td class="num">${fr(r.you, H[i].you)}</td></tr>`).join('')
    + (cur.lo.fee ? `<tr><td>Club membership, 12 months</td><td class="num">${fmtMoney(CLUB_YEAR)}</td><td>–</td><td class="num">${fmtMoney(CLUB_YEAR)}</td></tr>` : '')
    + `<tr class="tot"><td>Total</td><td class="num">${fr(cur.lo.full + cur.lo.fee, cur.hi.full + cur.hi.fee)}</td><td></td><td class="num"><b>${fr(cur.lo.you, cur.hi.you)}</b></td></tr>`;
  store.set('est', st);
}

/* ---------- events ---------- */
$('#addBtn').addEventListener('click', () => {
  const id = sel.value, ex = st.items.find((i) => i.id === id), t = byId(treatments, id);
  if (ex) { if (t.perTooth) ex.qty = Math.min(12, ex.qty + 1); toast(t.perTooth ? `${t.name}: now ${ex.qty} teeth` : `${t.name} is already on your list`); }
  else st.items.push({ id, qty: 1 });
  renderItems(id); update(id);
});
$('#items').addEventListener('click', (e) => {
  const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
  if (q) { const it = st.items.find((i) => i.id === q.dataset.id); it.qty = Math.max(1, Math.min(12, it.qty + +q.dataset.q)); q.parentElement.querySelector('output').textContent = it.qty; update(); }
  if (rm) {
    const li = rm.closest('.item'), id = rm.dataset.rm;
    st.items = st.items.filter((i) => i.id !== id);
    const done = () => { renderItems('-'); update(); };
    if (reduced) done(); else { li.classList.add('out'); li.addEventListener('animationend', done, { once: true }); }
  }
});
document.addEventListener('change', (e) => {
  if (e.target.name === 'mode') { st.mode = e.target.value; syncPay(); update(); }
  if (e.target.id === 'plan') { st.plan = e.target.value; st.remain = byId(insurers, st.plan).max; syncPay(); update(); }
  if (e.target.id === 'dedMet') { st.ded = e.target.checked; update(); }
});
$('#remain').addEventListener('input', (e) => { st.remain = +e.target.value; syncPay(); update(); });
document.querySelector('.m-chips').addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (!c) return; st.months = +c.dataset.m; update(); });
$('#clearEst').addEventListener('click', () => { st.items = []; renderItems(); update(); toast('Cleared. Add a treatment to start again.'); });
onForm($('#estForm'), () => {
  if (!st.items.length) { toast('Add at least one treatment first.'); sel.focus(); return; }
  store.set('est', st);
  toast('Estimate saved on this device. It will be here next time you visit.');
});

renderItems(); syncPay(); update();
init();
