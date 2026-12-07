// Membership: plans with billing toggle, comparison, add-ons, 4-step sign-up, FAQ.
import { $, $$, esc, params, reduce, store, magnetic, toast, checkField, wireForm } from './site.js';
import { plans, compare, addons, faqs } from './data.js';

const arrow = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M2 9h13M10 4l5 5-5 5"/></svg>';
const tick = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10.5l4.5 4.5L17 5"/></svg>';
const money = (n) => '$' + n.toLocaleString('en-US');

/* ---------- plans + billing ---------- */
let bill = store.get('bill', 'm');
const planBox = $('#plans');
function drawPlans(animate) {
  planBox.innerHTML = plans.map((p) => {
    const v = String(p[bill]);
    return `<article class="plan${p.hot ? ' hot' : ''}">
      <h2 class="x">${p.name}</h2>${p.hot ? '<span class="badge">Most picked</span>' : ''}
      <p class="price"><b class="tnum${animate ? ' roll' : ''}" aria-label="$${v}">${['$', ...v].map((ch, i) => `<span style="--i:${i}" aria-hidden="true">${ch}</span>`).join('')}</b><span>/ month</span></p>
      <p class="note">${bill === 'm' ? 'Billed monthly, cancel any time' : `${money(p.y * 12)} billed yearly, saves ${money((p.m - p.y) * 12)}`}</p>
      <p>${p.blurb}</p>
      <ul>${p.features.map((f) => `<li>${tick}${f}</li>`).join('')}</ul>
      <a class="btn ${p.hot ? 'btn-volt magnetic' : 'btn-line'}" href="#signup" data-plan="${p.id}">${p.cta} ${arrow}</a>
    </article>`;
  }).join('');
  magnetic(planBox);
}
const billBox = $('.bill');
function placeBill() {
  const on = $('button.on', billBox); if (!on) return;
  billBox.style.setProperty('--bw', on.offsetWidth + 'px');
  billBox.style.setProperty('--bx', on.offsetLeft - 5 + 'px');
}
function setBill(b, animate) {
  bill = b; store.set('bill', b);
  $$('button', billBox).forEach((x) => { x.classList.toggle('on', x.dataset.b === b); x.setAttribute('aria-pressed', String(x.dataset.b === b)); });
  placeBill(); drawPlans(animate); drawPick();
}
billBox.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.b !== bill) setBill(b.dataset.b, !reduce); });
planBox.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-plan]'); if (!a) return;
  draft.plan = a.dataset.plan; save(); drawPick(); go(0);
});

/* ---------- comparison ---------- */
const no = '<svg class="no" viewBox="0 0 20 20" role="img" aria-label="Not included"><path d="M5 10h10"/></svg>';
const yes = '<svg class="yes" viewBox="0 0 20 20" role="img" aria-label="Included"><path d="M3 10.5l4.5 4.5L17 5"/></svg>';
$('#cmp').innerHTML = `<caption class="sr">What each plan includes</caption><thead><tr><th scope="col"><span class="sr">Feature</span></th>${plans.map((p) => `<th scope="col"${p.hot ? ' class="hot"' : ''}>${p.name}</th>`).join('')}</tr></thead><tbody>` +
  compare.map(([g, rows]) => `<tr class="grp"><th scope="colgroup" colspan="4">${g}</th></tr>` + rows.map(([l, v]) => `<tr><th scope="row">${l}</th>${v.map((x, i) => `<td${plans[i].hot ? ' class="hot"' : ''}>${x === true ? yes : x === false || x === '' ? no : x}</td>`).join('')}</tr>`).join('')).join('') + '</tbody>';

$('#addons').innerHTML = addons.map((a) => `<article class="addon"><b>${a.name}</b><p class="pr">${money(a.price)}<small> / ${a.per}</small></p><p>${a.text}</p></article>`).join('');

$('#faq').innerHTML = faqs.map(([q, a]) => `<details><summary>${q}<i aria-hidden="true"></i></summary><p class="ans">${a}</p></details>`).join('');

/* ---------- sign-up ---------- */
const form = $('#suForm');
const steps = $$('.su-step', form);
const draft = Object.assign({ plan: '', add: [], date: '', slot: '', step: 0 }, store.get('signup', {}));
const fromUrl = params.get('plan');
if (plans.some((p) => p.id === fromUrl)) { draft.plan = fromUrl; draft.step = 0; }
function save() { store.set('signup', draft); }

function drawPick() {
  $('#pickPlan').innerHTML = plans.map((p) => `<label><input type="radio" name="plan" value="${p.id}"${draft.plan === p.id ? ' checked' : ''}><span><b>${p.name}</b><span>${p.blurb}</span></span><em>${money(p[bill])}<small class="muted" style="font-size:14px;font-weight:600"> /mo</small></em></label>`).join('');
  $('#pickAdd').innerHTML = addons.map((a) => `<label><input type="checkbox" name="add" value="${a.id}"${draft.add.includes(a.id) ? ' checked' : ''}><span><b>${a.name}</b><span>${a.text}</span></span><em>${money(a.price)}<small class="muted" style="font-size:14px;font-weight:600"> /${a.per === 'once' ? 'once' : 'mo'}</small></em></label>`).join('');
}
form.addEventListener('change', (e) => {
  const t = e.target;
  if (t.name === 'plan') { draft.plan = t.value; $('#planErr').hidden = true; }
  if (t.name === 'add') draft.add = $$('input[name="add"]:checked', form).map((i) => i.value);
  if (t.id === 'su-terms' && t.checked) $('#termsErr').hidden = true;
  save();
});
['first', 'last', 'email', 'phone', 'goal'].forEach((k) => {
  const el = form.elements[k];
  if (draft[k]) el.value = draft[k];
  el.addEventListener('input', () => { draft[k] = el.value; save(); });
});

// next 14 days
const today = new Date(); today.setHours(0, 0, 0, 0);
const dayList = Array.from({ length: 14 }, (_, i) => new Date(today.getTime() + (i + 1) * 864e5));
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
if (draft.date && !dayList.some((d) => iso(d) === draft.date)) { draft.date = ''; draft.slot = ''; }
const dates = $('#dates');
dates.innerHTML = dayList.map((d) => `<button type="button" data-d="${iso(d)}" aria-pressed="${draft.date === iso(d)}" aria-label="${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}"><small>${d.toLocaleDateString('en-US', { weekday: 'short' })}</small><b class="tnum">${d.getDate()}</b></button>`).join('');
function slotsFor(ds) {
  if (!ds) return [];
  const wd = new Date(ds + 'T12:00').getDay();
  return wd === 0 || wd === 6 ? ['8:00', '9:30', '11:00', '14:00'] : ['6:30', '12:15', '17:30', '19:00'];
}
function drawSlots() {
  const list = slotsFor(draft.date);
  $('#slots').innerHTML = list.length ? list.map((s) => `<button type="button" data-s="${s}" aria-pressed="${draft.slot === s}">${s}</button>`).join('') : '<p class="muted" style="grid-column:1/-1">Pick a date to see intro times.</p>';
}
dates.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  draft.date = b.dataset.d; if (!slotsFor(draft.date).includes(draft.slot)) draft.slot = '';
  $$('button', dates).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  drawSlots(); save();
});
$('#slots').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  draft.slot = b.dataset.s; $$('#slots button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  if (draft.date) $('#dateErr').hidden = true; save();
});

function drawSum() {
  const p = plans.find((x) => x.id === draft.plan);
  const ads = addons.filter((a) => draft.add.includes(a.id));
  const monthly = p[bill] + ads.filter((a) => a.per === 'month').reduce((s, a) => s + a.price, 0);
  const once = ads.filter((a) => a.per === 'once').reduce((s, a) => s + a.price, 0);
  const d = new Date(draft.date + 'T12:00');
  $('#sum').innerHTML = [
    ['Plan', `${p.name}, ${bill === 'm' ? 'monthly' : 'yearly'}`],
    ['Add-ons', ads.length ? ads.map((a) => a.name).join(', ') : 'None'],
    ['Name', esc(`${draft.first || ''} ${draft.last || ''}`.trim())],
    ['Email', esc(draft.email || '')],
    ['First visit', `${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}, ${draft.slot}`],
    ['Free until', new Date(d.getTime() + 7 * 864e5).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })],
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('') +
    `<div class="tot"><dt>From day eight</dt><dd class="tnum">${money(monthly)} / month${once ? ` + ${money(once)} once` : ''}</dd></div>`;
}

let cur = 0;
const stepper = $('#stepper');
function go(n, focus = true) {
  const back = n < cur;
  cur = n; draft.step = n; save();
  steps.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('back', back && i === n); });
  $$('li', stepper).forEach((li, i) => { li.classList.toggle('on', i === n); li.classList.toggle('done', i < n); if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
  stepper.style.setProperty('--sp', n / 3);
  $('#suBack').hidden = n === 0;
  $('#suNext').textContent = n === 3 ? 'Start my 7 free days' : 'Continue';
  if (n === 3) drawSum();
  if (focus) { $('legend', steps[n]).setAttribute('tabindex', '-1'); $('legend', steps[n]).focus({ preventScroll: true }); }
}
function stepOk(n) {
  if (n === 0) { const ok = !!draft.plan; $('#planErr').hidden = ok; if (!ok) $('#pickPlan input').focus(); return ok; }
  if (n === 1) {
    const ins = $$('[data-rules]', steps[1]); const bad = ins.filter((i) => !checkField(i));
    if (bad.length) bad[0].focus(); return !bad.length;
  }
  if (n === 2) { const ok = !!(draft.date && draft.slot); $('#dateErr').hidden = ok; if (!ok) (draft.date ? $('#slots button') : $('#dates button')).focus(); return ok; }
  if (n === 3) { const ok = $('#su-terms').checked; $('#termsErr').hidden = ok; if (!ok) $('#su-terms').focus(); return ok; }
  return true;
}
// validation per step: inline errors for the text fields
$$('[data-rules]', form).forEach((i) => {
  i.addEventListener('blur', () => { if (i.value) checkField(i); });
  i.addEventListener('input', () => { if (i.closest('.field')?.classList.contains('bad')) checkField(i); });
});
form.noValidate = true;
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!stepOk(cur)) { if (!reduce) form.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 260 }); return; }
  if (cur < 3) { go(cur + 1); return; }
  // done: nothing is sent, the request is kept on this device
  const p = plans.find((x) => x.id === draft.plan);
  store.set('me', { name: draft.first, email: draft.email });
  store.set('member', { plan: p.id, start: draft.date, slot: draft.slot });
  steps.forEach((s) => s.classList.remove('on'));
  $('#suNav').hidden = true;
  $$('li', stepper).forEach((li) => { li.classList.remove('on'); li.classList.add('done'); });
  stepper.style.setProperty('--sp', 1);
  const d = new Date(draft.date + 'T12:00');
  $('#doneTitle').textContent = `You are in, ${draft.first}.`;
  $('#doneText').textContent = `${p.name} starts ${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}. Your body scan is at ${draft.slot}.`;
  const done = $('#suDone'); done.classList.add('on'); done.focus({ preventScroll: true });
  store.set('signup', {});
  toast('Trial booked. See you at the front desk.');
});
$('#suBack').addEventListener('click', () => go(Math.max(0, cur - 1)));
$('#suAgain').addEventListener('click', () => {
  Object.assign(draft, { plan: '', add: [], date: '', slot: '', step: 0, first: '', last: '', email: '', phone: '' });
  form.reset(); drawPick(); drawSlots(); $$('button', dates).forEach((x) => x.setAttribute('aria-pressed', 'false'));
  $('#suDone').classList.remove('on'); $('#suNav').hidden = false; go(0);
});
void wireForm; // sign-up uses its own per-step validation

setBill(bill, false);
drawSlots();
go(Math.min(draft.step || 0, 3), false);
if (cur > 0 && !stepOk(cur - 1)) go(0, false);
$$('.pick-err', form).forEach((p) => { p.hidden = true; });
document.fonts?.ready.then(placeBill);
addEventListener('resize', placeBill);
