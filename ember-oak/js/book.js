// Table booking: party size, 28-day calendar, seat, time slots, details, live ticket, saved booking.
import { init, $, $$, esc, params, store, toast, validate, liveValidate, reduced, ICON } from './core.js';
import { HOURS, FAQ, DIETS } from './data.js';

init();

const form = $('#book-form');
const DAY = 864e5;
const today = new Date(); today.setHours(0, 0, 0, 0);
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const longDate = (d) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const shortDate = (d) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const fmtTime = (h) => { const hh = Math.floor(h) % 24, m = Math.round((h % 1) * 60); return `${hh > 12 ? hh - 12 : hh === 0 ? 12 : hh}:${String(m).padStart(2, '0')}${hh >= 12 ? 'pm' : 'am'}`; };
const SEATS = { counter: 'Fire counter', dining: 'Dining room', terrace: 'Covered terrace' };

// deterministic pseudo-random so availability is stable for a given day
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; };

const st = {
  party: clampParty(+params.get('party') || 2),
  date: null,
  seat: 'dining',
  time: null,
  allergies: [],
};
function clampParty(n) { return Math.min(12, Math.max(1, Math.round(n))); }

/* ---------- ticket ---------- */
function setTk(id, text) {
  const el = $('#' + id);
  if (el.textContent === text) return;
  el.textContent = text;
  if (!reduced) { el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip'); }
}
function ticket() {
  setTk('tk-title', st.party === 1 ? 'A seat for 1' : `A table for ${st.party}`);
  setTk('tk-date', st.date ? shortDate(fromIso(st.date)) : 'Pick a day');
  setTk('tk-time', st.time != null ? fmtTime(st.time) : 'Pick a time');
  setTk('tk-seat', st.party >= 9 ? 'Cellar Room' : SEATS[st.seat]);
  setTk('tk-name', form.name.value.trim() || 'Your name');
  $('#step-party').classList.add('done');
  $('#step-date').classList.toggle('done', !!st.date);
  $('#step-seat').classList.add('done');
  $('#step-time').classList.toggle('done', st.time != null);
  $('#step-you').classList.toggle('done', !!(form.name.value.trim() && form.email.value.trim() && form.phone.value.trim()));
}

/* ---------- party ---------- */
const notes = ['Just you. The fire counter is made for this.', 'A table for two, close enough to share everything.', 'Three is perfect for the tomahawk.', 'Four of you: a booth with a view of the hearth.', 'Five or six: a round table so nobody shouts.', 'Five or six: a round table so nobody shouts.', 'Seven or eight: we will put two tables together.', 'Seven or eight: we will put two tables together.'];
function party() {
  $('#p-out').textContent = st.party;
  $('#p-minus').disabled = st.party <= 1;
  $('#p-plus').disabled = st.party >= 12;
  $('#party-note').textContent = st.party >= 9 ? `${st.party} guests, so the Cellar Room is yours.` : notes[st.party - 1];
  $('#cellar').classList.toggle('show', st.party >= 9);
  // counter holds 4 at most; cellar replaces seat choice for big groups
  $$('input[name="seat"]').forEach((r) => { r.disabled = (r.value === 'counter' && st.party > 4) || st.party >= 9; });
  if (st.seat === 'counter' && st.party > 4) { st.seat = 'dining'; form.seat.value = 'dining'; }
  slots();
  ticket();
}
$('#p-minus').addEventListener('click', () => { st.party = clampParty(st.party - 1); party(); });
$('#p-plus').addEventListener('click', () => { st.party = clampParty(st.party + 1); party(); });

/* ---------- calendar ---------- */
const grid = $('#cal-grid');
const days = Array.from({ length: 28 }, (_, i) => new Date(today.getTime() + i * DAY + 3600e3 * 2)).map((d) => { d.setHours(0, 0, 0, 0); return d; });
function availability(d) {
  if (HOURS[d.getDay()].open == null) return 'closed';
  const r = hash(iso(d));
  if (r < 0.1) return 'full';
  return r < 0.42 ? 'few' : 'good';
}
function calendar() {
  const first = days[0];
  const lead = (first.getDay() + 6) % 7; // weeks start on Monday
  const dow = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const last = days[days.length - 1];
  $('#cal-title').textContent = first.getMonth() === last.getMonth()
    ? first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : `${first.toLocaleDateString('en-US', { month: 'long' })} to ${last.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`;
  grid.innerHTML = dow.map((d) => `<span class="cal-dow" aria-hidden="true">${d}</span>`).join('')
    + '<span aria-hidden="true"></span>'.repeat(lead)
    + days.map((d, i) => {
      const a = availability(d);
      const off = a === 'closed' || a === 'full';
      const label = `${longDate(d)}, ${a === 'closed' ? 'closed' : a === 'full' ? 'fully booked' : a === 'few' ? 'a few tables left' : 'good availability'}`;
      return `<button type="button" class="day-btn${i === 0 ? ' today' : ''}" data-date="${iso(d)}" aria-pressed="false" aria-label="${label}"${off ? ' disabled' : ''}><span>${d.getDate()}</span>${off ? '' : `<i class="avail${a === 'few' ? ' few' : ''}"></i>`}</button>`;
    }).join('');
}
grid.addEventListener('click', (e) => {
  const b = e.target.closest('.day-btn'); if (!b || b.disabled) return;
  pickDate(b.dataset.date, true);
});
function pickDate(date, user) {
  st.date = date;
  $$('.day-btn', grid).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.date === date)));
  $('#date-err').textContent = '';
  if (user) st.time = null;
  slots(true);
  ticket();
}

/* ---------- time slots ---------- */
const slotBox = $('#slots');
function slotTimes(d) {
  const h = HOURS[d.getDay()];
  const out = [];
  const lastSeat = Math.min(h.close - 1.5, 22.5);
  for (let t = h.open; t <= lastSeat; t += 0.5) out.push(t);
  return out;
}
function slots(animate) {
  if (!st.date) { slotBox.innerHTML = ''; $('#slot-msg').hidden = false; return; }
  const d = fromIso(st.date);
  const now = new Date();
  const isToday = iso(now) === st.date;
  const times = slotTimes(d);
  const bucket = st.party <= 2 ? 's' : st.party <= 4 ? 'm' : st.party <= 8 ? 'l' : 'x';
  const free = times.map((t) => {
    if (isToday && t <= now.getHours() + now.getMinutes() / 60 + 0.5) return false;
    return hash(st.date + t + bucket + st.seat) > (availability(d) === 'few' ? 0.55 : 0.28);
  });
  if (st.time != null && !free[times.indexOf(st.time)]) st.time = null;
  slotBox.innerHTML = times.map((t, i) => `<button type="button" class="slot" data-time="${t}" style="--i:${i}" aria-pressed="${t === st.time}"${free[i] ? '' : ' disabled'} aria-label="${fmtTime(t)}${free[i] ? '' : ', taken'}">${fmtTime(t)}</button>`).join('');
  const n = free.filter(Boolean).length;
  $('#slot-msg').hidden = false;
  $('#slot-msg').textContent = n ? `${n} times free on ${longDate(d)} for ${st.party === 1 ? 'one' : st.party}.` : `${longDate(d)} is fully booked for this party size. Try another day or a different seat.`;
  if (animate && !reduced) { slotBox.classList.remove('enter'); void slotBox.offsetWidth; slotBox.classList.add('enter'); }
}
slotBox.addEventListener('click', (e) => {
  const b = e.target.closest('.slot'); if (!b || b.disabled) return;
  st.time = +b.dataset.time;
  $$('.slot', slotBox).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $('#time-err').textContent = '';
  ticket();
});

/* ---------- seat ---------- */
form.addEventListener('change', (e) => {
  if (e.target.name === 'seat') { st.seat = e.target.value; slots(true); ticket(); }
});

/* ---------- allergy chips ---------- */
const ALLERGIES = ['Nuts', 'Gluten', 'Dairy', 'Shellfish', 'Egg', DIETS.v.label, DIETS.vg.label];
$('#allergies').innerHTML = ALLERGIES.map((a) => `<button type="button" class="chip" aria-pressed="false" data-a="${a}"><span class="tick">${ICON.check}</span>${a}</button>`).join('');
$('#allergies').addEventListener('click', (e) => {
  const b = e.target.closest('.chip'); if (!b) return;
  const a = b.dataset.a;
  st.allergies = st.allergies.includes(a) ? st.allergies.filter((x) => x !== a) : [...st.allergies, a];
  b.setAttribute('aria-pressed', String(st.allergies.includes(a)));
});

/* ---------- details: keep the ticket in sync, keep a draft ---------- */
liveValidate(form);
const draftKeys = ['name', 'email', 'phone', 'occasion', 'notes'];
const draft = store.get('book-draft', {});
draftKeys.forEach((k) => { if (draft[k]) form[k].value = draft[k]; });
form.addEventListener('input', () => {
  store.set('book-draft', Object.fromEntries(draftKeys.map((k) => [k, form[k].value])));
  ticket();
});

/* ---------- submit ---------- */
const btn = $('#b-submit'), btnLabel = $('#b-submit-label');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  $('#form-err').textContent = '';
  let ok = true;
  if (!st.date) { $('#date-err').textContent = 'Pick a day for your booking.'; ok = false; }
  if (st.time == null) { $('#time-err').textContent = st.date ? 'Pick one of the free times.' : 'Pick a day, then a time.'; ok = false; }
  const fieldsOk = validate(form);
  if (!ok || !fieldsOk) {
    $('#form-err').textContent = 'A couple of things are missing. They are marked above.';
    if (fieldsOk) (st.date ? $('#step-time') : $('#step-date')).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    return;
  }
  btn.disabled = true;
  btnLabel.textContent = 'Holding your table';
  btn.insertAdjacentHTML('afterbegin', '<span class="spin" aria-hidden="true"></span>');
  setTimeout(() => {
    const ref = 'EO-' + Math.floor(1000 + Math.random() * 9000);
    const booking = { ref, party: st.party, date: st.date, time: st.time, seat: st.party >= 9 ? 'cellar' : st.seat, name: form.name.value.trim(), email: form.email.value.trim(), occasion: form.occasion.value, allergies: st.allergies };
    store.set('booking', booking);
    store.del('book-draft');
    btn.disabled = false; $('.spin', btn)?.remove(); btnLabel.textContent = 'Hold my table';
    confirmed(booking, true);
  }, reduced ? 200 : 1100);
});

function confirmed(b, fresh) {
  const t = $('#ticket');
  st.party = b.party; st.date = b.date; st.time = b.time;
  if (b.seat !== 'cellar') st.seat = b.seat;
  if (!form.name.value) form.name.value = b.name;
  party(); pickDate(b.date, false); ticket();
  setTk('tk-name', b.name);
  $('#tk-code').textContent = b.ref;
  $('#tk-status').textContent = 'Confirmed';
  $('#tk-foot-text').textContent = 'We hold the table for fifteen minutes. Text us if you are running late.';
  t.classList.remove('confirmed'); void t.offsetWidth; t.classList.add('confirmed');
  const first = b.name.split(' ')[0];
  $('#booked-text').innerHTML = `${esc(first)}, we have you down for <b>${b.party === 1 ? 'one' : b.party}</b> on <b>${longDate(fromIso(b.date))}</b> at <b>${fmtTime(b.time)}</b>, ${b.seat === 'cellar' ? 'in the Cellar Room' : SEATS[b.seat].toLowerCase()}. Reference <b>${b.ref}</b>. A confirmation would go to ${esc(b.email)}${b.occasion ? `, and we will remember it is a ${esc(b.occasion.toLowerCase())}` : ''}.`;
  $('#booked').classList.add('show');
  form.hidden = true;
  if (fresh) {
    $('#booked').focus({ preventScroll: true });
    $('#booked').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    toast(`Table held. Reference ${b.ref}`);
  }
}

$('#booked-change').addEventListener('click', () => {
  $('#booked').classList.remove('show');
  form.hidden = false;
  $('#tk-status').textContent = 'Editing';
  $('#ticket').classList.remove('confirmed');
  $('#step-date').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
});
$('#booked-cancel').addEventListener('click', () => {
  const b = store.get('booking');
  store.del('booking');
  $('#booked').classList.remove('show');
  form.hidden = false;
  $('#ticket').classList.remove('confirmed');
  $('#tk-status').textContent = 'Draft';
  $('#tk-code').textContent = 'EO-····';
  $('#tk-foot-text').textContent = '418 Foundry Lane, entrance on Hearth Alley.';
  toast('Booking cancelled', { label: 'Undo', onClick: () => { if (b) { store.set('booking', b); confirmed(b, true); } } });
});

/* ---------- FAQ ---------- */
$('#faq-list').innerHTML = FAQ.map((f) => `<details><summary>${esc(f.q)}<i aria-hidden="true"></i></summary><div class="ans"><p>${esc(f.a)}</p></div></details>`).join('');

/* ---------- start ---------- */
calendar();
form.seat.value = st.seat;
party();
const wanted = params.get('date');
const saved = store.get('booking');
if (saved && fromIso(saved.date) >= today) confirmed(saved, false);
else {
  if (saved) store.del('booking');
  const btnFor = wanted && $(`.day-btn[data-date="${wanted}"]:not(:disabled)`, grid);
  if (btnFor) pickDate(wanted, true);
}
ticket();
