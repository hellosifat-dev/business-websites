// Booking flow: treatment -> dentist -> day + time -> details. Selections are kept as a draft,
// the finished booking is stored locally (nothing is sent anywhere).
import { treatments, dentists, U, fmtMoney, fmtTime, iso, nextDays, slotsFor, byId, coverLabels } from './data.js';
import { init, reduced, esc, store, params, onForm, validate, toast } from './site.js';

const $ = (s) => document.querySelector(s);
const form = $('#bkForm');
const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const longDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const days = nextDays(14);
const ordered = [...treatments].sort((a, b) => a.rank - b.rank);

const draft = store.get('draft', {});
const st = {
  t: byId(treatments, params.get('t'))?.id || draft.t || 'checkup',
  d: [params.get('d'), draft.d].find((v) => byId(dentists, v || '')) || 'any',
  date: [params.get('date'), draft.date].find((v) => /^\d{4}-\d{2}-\d{2}$/.test(v || '')) || '',
  time: params.has('time') ? +params.get('time') : (draft.time ?? null),
};
const save = () => store.set('draft', st);
const tr = () => byId(treatments, st.t);
const longDate = (s) => { const d = new Date(s + 'T00:00'); return `${longDays[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`; };

/* 1. treatment */
$('#optT').innerHTML = ordered.map((t) => `<label class="ocard"><input type="radio" name="t" value="${t.id}"><b>${esc(t.name)}</b><span>${fmtMoney(t.min)}–${fmtMoney(t.max)} · ${esc(t.duration.replace(' start to finish', ''))}</span></label>`).join('');

/* 2. dentist (filtered to the treatment's team) */
const anyIcon = '<span class="any" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="9" cy="9" r="3.2" stroke="currentColor" stroke-width="2"/><circle cx="16.5" cy="10" r="2.6" stroke="currentColor" stroke-width="2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M14.5 15.2c.7-.5 1.4-.7 2.1-.7 2.2 0 3.8 1.5 4.3 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>';
function renderDocs(anim) {
  const team = tr().team;
  if (st.d !== 'any' && !team.includes(st.d)) st.d = 'any';
  const list = [{ id: 'any', name: 'First available', role: 'Fastest way in' }, ...dentists.filter((d) => team.includes(d.id))];
  $('#optD').innerHTML = list.map((d, i) => `<label class="ocard dcard${anim ? ' enter' : ''}" style="--i:${i}"><input type="radio" name="d" value="${d.id}"${d.id === st.d ? ' checked' : ''}>${d.img ? `<img src="${U(d.img, 120, '&h=120')}" alt="" width="52" height="52">` : anyIcon}<span class="dt"><b>${esc(d.name)}</b><span>${d.days ? 'Works ' + d.days.map((x) => dayNames[x]).join(', ') : esc(d.role)}</span></span></label>`).join('');
  $('#hintD').textContent = team.length < dentists.length ? `${tr().name} is done by ${team.length === 1 ? 'one of our dentists' : team.length + ' of our dentists'}.` : 'Every dentist here does this treatment.';
}

/* 3. day strip + slots */
const dayBox = $('#days'), pill = dayBox.querySelector('.dpill');
function renderDays() {
  dayBox.querySelectorAll('.day').forEach((n) => n.remove());
  let firstOpen = null;
  for (const d of days) {
    const s = slotsFor(d, st.d), free = s.filter((x) => x.free).length, id = iso(d);
    if (free && !firstOpen) firstOpen = id;
    const lab = document.createElement('label');
    lab.className = 'day' + (free ? '' : ' off');
    lab.innerHTML = `<input type="radio" name="date" value="${id}"${free ? '' : ' disabled'} aria-label="${longDate(id)}, ${free ? free + ' times free' : 'no times'}"><small>${id === iso(new Date()) ? 'Today' : dayNames[d.getDay()]}</small><b>${d.getDate()}</b><em>${free ? free + ' free' : (d.getDay() === 0 ? 'Closed' : 'Full')}</em>`;
    dayBox.append(lab);
  }
  const valid = st.date && dayBox.querySelector(`input[value="${st.date}"]:not(:disabled)`);
  if (!valid) st.date = firstOpen;
  const inp = dayBox.querySelector(`input[value="${st.date}"]`);
  if (inp) inp.checked = true;
  movePill(false);
}
function movePill(anim = true) {
  const lab = dayBox.querySelector('input:checked')?.closest('.day');
  if (!lab) { dayBox.classList.remove('has-pill'); return; }
  if (!anim) pill.style.transition = 'none';
  pill.style.transform = `translateX(${lab.offsetLeft}px)`;
  dayBox.classList.add('has-pill');
  if (!anim) { pill.getBoundingClientRect(); pill.style.transition = ''; }
  const wrap = dayBox.parentElement, l = lab.offsetLeft - wrap.clientWidth / 2 + lab.offsetWidth / 2;
  wrap.scrollTo({ left: l, behavior: anim && !reduced ? 'smooth' : 'auto' });
}
function renderSlots() {
  const box = $('#slots');
  if (!st.date) { box.innerHTML = '<p class="slots-empty">No free times in the next two weeks with this dentist. Try “First available”.</p>'; $('#dayLabel').textContent = ''; return; }
  const list = slotsFor(new Date(st.date + 'T00:00'), st.d);
  if (st.time != null && !list.some((s) => s.m === st.time && s.free)) st.time = null;
  box.innerHTML = list.map((s, i) => `<label class="slot${s.free ? '' : ' taken'}" style="--i:${i}"><input type="radio" name="time" value="${s.m}"${s.free ? '' : ' disabled'}${s.m === st.time ? ' checked' : ''} aria-label="${fmtTime(s.m)}${s.free ? '' : ', taken'}">${fmtTime(s.m).replace(' ', ' ')}</label>`).join('');
  const free = list.filter((s) => s.free).length;
  $('#dayLabel').textContent = `${longDate(st.date)}: ${free} of ${list.length} times free`;
}

/* summary + progress */
let shownP = 0;
function summary() {
  const t = tr(), doc = byId(dentists, st.d) || null, slot = st.date && st.time != null ? slotsFor(new Date(st.date + 'T00:00'), st.d).find((s) => s.m === st.time) : null;
  const who = doc ? doc.name : slot ? `${byId(dentists, slot.who)?.name || 'First available'} (first available)` : 'First available';
  const set = (id, v) => { const el = $(id); if (el.textContent !== v) { el.textContent = v; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } };
  set('#sumT', t.name); set('#sumD', who);
  set('#sumW', slot ? `${longDate(st.date)}, ${fmtTime(st.time)}` : st.date ? `${longDate(st.date)}, pick a time` : 'Pick a time');
  set('#sumL', t.duration);
  $('#sumC').textContent = coverLabels[t.cover];
  $('#sumEst').href = `costs.html?add=${t.id}`;
  const to = (t.min + t.max) / 2, from = shownP, el = $('#sumP'), t0 = performance.now();
  const draw = (k) => { const v = from + (to - from) * k; el.textContent = `${fmtMoney(t.min * (v / to))}–${fmtMoney(t.max * (v / to))}`; };
  if (reduced || !from) draw(1); else (function f(n) { const k = Math.min(1, (n - t0) / 600); draw(1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(f); })(t0);
  shownP = to;
  const ok = { t: !!st.t, d: !!st.d, w: st.time != null, y: ['f-name', 'f-phone', 'f-email'].every((id) => $('#' + id).value.trim()) };
  document.querySelectorAll('#prog li').forEach((li) => li.classList.toggle('ok', ok[li.dataset.s]));
  save();
}

function syncT() { const i = form.querySelector(`input[name="t"][value="${st.t}"]`); if (i) i.checked = true; }
form.addEventListener('change', (e) => {
  const n = e.target.name;
  if (n === 't') { st.t = e.target.value; renderDocs(true); renderDays(); renderSlots(); }
  else if (n === 'd') { st.d = e.target.value; renderDays(); renderSlots(); }
  else if (n === 'date') { st.date = e.target.value; st.time = null; movePill(); renderSlots(); $('#errW').textContent = ''; }
  else if (n === 'time') { st.time = +e.target.value; $('#errW').textContent = ''; }
  summary();
});
form.addEventListener('input', (e) => { if (e.target.matches('#f-name, #f-phone, #f-email')) summary(); });
addEventListener('resize', () => movePill(false));

/* submit */
onForm(form, () => {
  if (st.time == null) {
    $('#errW').textContent = 'Choose a time for your visit first.';
    $('#sec-w').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    (form.querySelector('input[name="time"]:not(:disabled)') || form.querySelector('input[name="date"]:not(:disabled)'))?.focus({ preventScroll: true });
    return;
  }
  if (!validate(form)) return;
  const slot = slotsFor(new Date(st.date + 'T00:00'), st.d).find((s) => s.m === st.time);
  const booking = { treatment: st.t, dentist: st.d === 'any' ? slot?.who || 'ortiz' : st.d, date: st.date, time: st.time, name: $('#f-name').value.trim().split(' ')[0], ref: 'BS-' + Math.random().toString(36).slice(2, 6).toUpperCase() };
  store.set('booking', booking);
  store.del('draft');
  showDone(booking);
});

function showDone(b) {
  const t = byId(treatments, b.treatment), d = byId(dentists, b.dentist);
  $('#doneText').textContent = `Thanks${b.name ? ', ' + b.name : ''}. We will text a reminder the day before. Reference ${b.ref}.`;
  $('#doneList').innerHTML = [['Treatment', t.name], ['With', d.name], ['When', `${longDate(b.date)}, ${fmtTime(b.time)}`], ['Where', '218 Linden Avenue, Suite 3']].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  const go = () => { $('#bk').hidden = true; $('#existing').hidden = true; document.querySelector('.bk-prog').hidden = true; const dn = $('#done'); dn.hidden = false; dn.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'auto' }); };
  if (document.startViewTransition && !reduced) document.startViewTransition(go); else go();
}
$('#again').addEventListener('click', () => { location.href = 'book.html'; });
$('#cancel').addEventListener('click', () => { store.del('booking'); toast('Your visit is cancelled. The time is free for someone else.'); setTimeout(() => { location.href = 'book.html'; }, 1400); });

/* an existing booking is mentioned, with a way to cancel it */
const existing = store.get('booking', null);
if (existing && byId(treatments, existing.treatment) && existing.date >= iso(new Date())) {
  const box = $('#existing');
  box.hidden = false;
  box.innerHTML = `<span>You already have <b>${esc(byId(treatments, existing.treatment).name)}</b> on ${esc(longDate(existing.date))} at ${fmtTime(existing.time)}.</span><button type="button" class="link" id="cancelOld">Cancel that visit</button>`;
  $('#cancelOld').addEventListener('click', () => { store.del('booking'); box.hidden = true; toast('Cancelled. Pick a new time below.'); });
}

syncT(); renderDocs(false); renderDays(); renderSlots(); summary();
init();
