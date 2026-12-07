// Gift card builder: live 3D card, design, amount, message, delivery. Draft saved locally.
import { init, $, $$, esc, store, toast, validate, liveValidate, reduced, finePointer, money } from './core.js';
import { GIFT_FAQ } from './data.js';
import { embers } from './embers.js';

init();

const form = $('#gift-form'), card = $('#gcard');
const NOTES = [[50, 'A round of drinks and the ember sourdough.'], [100, 'About dinner for two with a bottle of wine.'], [150, 'Dinner for two, with dessert and a nightcap.'], [250, 'The tomahawk for three, wine and all the sides.'], [1001, 'A Cellar Room evening for the whole crew.']];
const draft = store.get('gift', {});
const st = { design: draft.design || 'ember', amount: draft.amount || 100, custom: !!draft.custom };

/* ---------- embers living inside the card ---------- */
const fx = embers($('.embers-c', card), { host: card, density: 0.28, smoke: 3, noPointer: true });

/* ---------- tilt and sheen ---------- */
if (finePointer && !reduced) {
  const scene = $('.gcard-scene');
  scene.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    card.classList.add('tilting');
    card.style.setProperty('--ry', ((px - .5) * 18).toFixed(2) + 'deg');
    card.style.setProperty('--rx', ((.5 - py) * 14).toFixed(2) + 'deg');
    card.style.setProperty('--lx', (px * 100).toFixed(1) + '%');
    card.style.setProperty('--ly', (py * 100).toFixed(1) + '%');
    card.style.setProperty('--sheen', (px * 100).toFixed(1));
    fx.setPointer(e.clientX - r.left, e.clientY - r.top);
  });
  scene.addEventListener('pointerleave', () => {
    card.classList.remove('tilting');
    card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
    fx.leave();
  });
} else {
  $('#gc-note').textContent = 'Your card updates as you type.';
}

/* ---------- preview ---------- */
let shown = st.amount;
function countTo(to) {
  const el = $('#gc-amount');
  if (reduced) { el.textContent = money(to); shown = to; return; }
  const from = shown, t0 = performance.now(), dur = 600;
  const tick = (now) => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = money(Math.round(from + (to - from) * e));
    if (k < 1) requestAnimationFrame(tick); else shown = to;
  };
  requestAnimationFrame(tick);
}
function preview() {
  card.dataset.design = st.design;
  $('#gc-to').textContent = form.to.value.trim() || 'Someone special';
  $('#gc-msg').textContent = form.msg.value.trim() || 'Dinner is on me.';
  $('#amt-note').textContent = NOTES.find(([max]) => st.amount < max + 1)?.[1] || NOTES[NOTES.length - 1][1];
  $('#g-submit-label').textContent = `Send the gift card, ${money(st.amount)}`;
  $$('#amounts .chip').forEach((c) => c.setAttribute('aria-pressed', String(!st.custom && +c.dataset.amt === st.amount)));
  const left = 140 - form.msg.value.length;
  const cnt = $('#g-count');
  cnt.textContent = `${left} character${left === 1 ? '' : 's'} left`;
  cnt.classList.toggle('warn', left <= 20);
  store.set('gift', { design: st.design, amount: st.amount, custom: st.custom, to: form.to.value, from: form.from.value, msg: form.msg.value, email: form.email.value, date: form.date.value });
}

/* ---------- controls ---------- */
form.addEventListener('change', (e) => {
  if (e.target.name === 'design') {
    st.design = e.target.value;
    preview();
    if (!reduced) { card.animate([{ transform: 'rotateY(0deg) scale(1)' }, { transform: 'rotateY(180deg) scale(.94)', offset: .5 }, { transform: 'rotateY(360deg) scale(1)' }], { duration: 900, easing: 'cubic-bezier(.65,0,.35,1)' }); }
  }
});
$('#amounts').addEventListener('click', (e) => {
  const b = e.target.closest('.chip'); if (!b) return;
  st.amount = +b.dataset.amt; st.custom = false;
  const c = form.custom; c.value = ''; c.removeAttribute('data-rules');
  c.closest('.field').classList.remove('bad'); $('#g-custom-err').textContent = '';
  countTo(st.amount); preview();
});
form.custom.addEventListener('input', () => {
  const c = form.custom;
  if (c.value === '') { c.removeAttribute('data-rules'); st.custom = false; st.amount = 100; countTo(100); preview(); return; }
  c.setAttribute('data-rules', 'required min:25 max:1000');
  st.custom = true;
  const v = Math.round(+c.value);
  if (v >= 25 && v <= 1000) { st.amount = v; countTo(v); }
  preview();
});
['to', 'from', 'msg', 'email', 'date'].forEach((k) => form[k].addEventListener('input', preview));

/* ---------- restore the draft ---------- */
const d0 = new Date(); const todayIso = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
form.date.min = todayIso;
['to', 'from', 'msg', 'email'].forEach((k) => { if (draft[k]) form[k].value = draft[k]; });
form.date.value = draft.date && draft.date >= todayIso ? draft.date : todayIso;
form.design.value = st.design;
if (st.custom) { form.custom.value = st.amount; form.custom.setAttribute('data-rules', 'required min:25 max:1000'); }
$('#gc-amount').textContent = money(st.amount);
liveValidate(form);
preview();

/* ---------- submit ---------- */
const btn = $('#g-submit');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (form.date.value && form.date.value < todayIso) {
    form.date.closest('.field').classList.add('bad');
    $('#g-date-err').textContent = 'Pick today or a day in the future.';
    form.date.focus();
    return;
  }
  if (!validate(form)) return;
  btn.disabled = true;
  btn.insertAdjacentHTML('afterbegin', '<span class="spin" aria-hidden="true"></span>');
  setTimeout(() => {
    btn.disabled = false; $('.spin', btn)?.remove();
    const code = 'EOGC-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000);
    const when = form.date.value === todayIso ? 'this morning' : new Date(form.date.value + 'T08:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ' at 8am';
    $('#done-text').innerHTML = `A ${money(st.amount)} ${st.design} card for <b>${esc(form.to.value.trim())}</b>, from ${esc(form.from.value.trim())}, would land in ${esc(form.email.value.trim())} ${esc(when)}.`;
    $('#done-code').textContent = code;
    $('#gift-done').classList.add('show');
    form.hidden = true;
    $('#gift-done').focus({ preventScroll: true });
    const r = card.getBoundingClientRect();
    fx.burst(r.width * .5, r.height * .55, 90);
    if (!reduced) card.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' });
    store.del('gift');
    toast(`Gift card ${code} is ready`);
  }, reduced ? 200 : 1000);
});
$('#gift-again').addEventListener('click', () => {
  form.reset();
  form.date.value = todayIso;
  st.amount = 100; st.custom = false; st.design = 'ember'; form.design.value = 'ember';
  form.custom.removeAttribute('data-rules');
  countTo(100); preview();
  $('#gift-done').classList.remove('show');
  form.hidden = false;
  form.to.focus();
});

/* ---------- FAQ ---------- */
$('#gfaq').innerHTML = GIFT_FAQ.map((f) => `<details><summary>${esc(f.q)}<i aria-hidden="true"></i></summary><div class="ans"><p>${esc(f.a)}</p></div></details>`).join('');
