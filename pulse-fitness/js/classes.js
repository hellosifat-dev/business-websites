// Timetable: day/week views, filters + search, FLIP reordering, booking drawer, bookings stored locally.
import { $, $$, esc, reduce, params, store, wireForm, toast, magnetic } from './site.js';
import { timetable, programs, coaches, days, dayNames, rooms, club } from './data.js';

const prog = Object.fromEntries(programs.map((p) => [p.id, p]));
const co = Object.fromEntries(coaches.map((c) => [c.id, c]));
const todayIdx = (new Date().getDay() + 6) % 7;
const monday = new Date(); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - todayIdx);
const dateOf = (i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return d; };
const saved = store.get('tt', {});
const S = {
  day: days.includes(params.get('day')) ? days.indexOf(params.get('day')) : todayIdx,
  programs: new Set(params.get('program') && prog[params.get('program')] ? [params.get('program')] : saved.programs || []),
  coach: params.get('coach') && co[params.get('coach')] ? params.get('coach') : saved.coach || '',
  tod: saved.tod || '',
  view: saved.view || 'day',
  q: '',
};
const hashId = decodeURIComponent(location.hash.slice(1));
const hashClass = timetable.find((c) => c.id === hashId);
if (hashClass) { S.day = hashClass.dayIndex; S.view = 'day'; }
let bookings = store.get('bookings', []);
let waitlist = store.get('waitlist', []);
const persist = () => store.set('tt', { programs: [...S.programs], coach: S.coach, tod: S.tod, view: S.view });
const endTime = (c) => { const [h, m] = c.time.split(':').map(Number); const t = h * 60 + m + c.min; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const tod = (t) => { const h = +t.slice(0, 2); return h < 11 ? 'am' : h < 16 ? 'mid' : 'pm'; };
const match = (c) => (!S.programs.size || S.programs.has(c.program)) && (!S.coach || c.coach === S.coach) && (!S.tod || tod(c.time) === S.tod) &&
  (!S.q || `${c.name} ${prog[c.program].name} ${co[c.coach].name} ${rooms[c.room].name}`.toLowerCase().includes(S.q));
const status = (c) => (bookings.includes(c.id) ? 'booked' : waitlist.includes(c.id) ? 'waiting' : 14 - c.booked - 0 > 0 ? 'open' : 'full');
const spotsLeft = (c) => 14 - c.booked - (bookings.includes(c.id) ? 1 : 0);
const btnLabel = (c) => ({ booked: 'Booked', waiting: 'On waitlist', open: 'Book spot', full: 'Join waitlist' }[status(c)]);
$('#mClasses').textContent = timetable.length;

/* ---------- controls ---------- */
const daysEl = $('#ttDays');
daysEl.innerHTML = days.map((d, i) => `<button type="button" class="tt-day${i === todayIdx ? ' is-today' : ''}" data-i="${i}" aria-pressed="false"><b>${d}</b><span>${i === todayIdx ? 'Today' : dateOf(i).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span><em class="tnum"></em></button>`).join('');
$('#ttProgs').innerHTML = programs.map((p) => `<button type="button" class="fchip" data-p="${p.id}" style="--c:${p.color}" aria-pressed="false"><i></i>${p.name}</button>`).join('');
$('#ttCoach').innerHTML = `<option value="">All coaches</option>` + coaches.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
$('#ttCoach').value = S.coach;

function syncControls() {
  $$('.tt-day', daysEl).forEach((b) => {
    b.setAttribute('aria-pressed', String(+b.dataset.i === S.day && S.view === 'day'));
    const n = timetable.filter((c) => c.dayIndex === +b.dataset.i && match(c)).length;
    b.querySelector('em').textContent = n || '';
    b.setAttribute('aria-label', `${dayNames[+b.dataset.i]}, ${n} matching classes`);
  });
  $$('.fchip', $('#ttProgs')).forEach((b) => b.setAttribute('aria-pressed', String(S.programs.has(b.dataset.p))));
  $$('button', $('#ttTod')).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === S.tod)));
  $$('button', $('#ttView')).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === S.view)));
  const n = bookings.length; $('#mineN').textContent = n;
}
daysEl.addEventListener('click', (e) => { const b = e.target.closest('.tt-day'); if (!b) return; S.day = +b.dataset.i; S.view = 'day'; persist(); update('day'); });
$('#ttProgs').addEventListener('click', (e) => { const b = e.target.closest('.fchip'); if (!b) return; const p = b.dataset.p; S.programs.has(p) ? S.programs.delete(p) : S.programs.add(p); persist(); update('filter'); });
$('#ttCoach').addEventListener('change', (e) => { S.coach = e.target.value; persist(); update('filter'); });
$('#ttTod').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.tod = b.dataset.v; persist(); update('filter'); });
$('#ttView').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.view = b.dataset.v; persist(); update('day'); });
let qT;
$('#ttQ').addEventListener('input', (e) => { clearTimeout(qT); qT = setTimeout(() => { S.q = e.target.value.trim().toLowerCase(); update('filter'); }, 140); });
const clearAll = () => { S.programs.clear(); S.coach = ''; S.tod = ''; S.q = ''; $('#ttQ').value = ''; $('#ttCoach').value = ''; persist(); update('filter'); };

/* ---------- rendering ---------- */
const out = $('#ttOut');
const nodes = new Map();
function row(c) {
  const p = prog[c.program], st = status(c), left = spotsLeft(c);
  const li = nodes.get(c.id) || document.createElement('li');
  li.className = 'cls'; li.id = c.id; li.dataset.id = c.id;
  li.style.setProperty('--c', p.color);
  li.style.setProperty('--fill', ((14 - left) / 14).toFixed(2));
  li.innerHTML = `
    <p class="cls-t tnum">${c.time}<small>to ${endTime(c)}</small></p>
    <div class="cls-n"><h3 class="x">${c.name}</h3><p><span class="dot" style="--c:${p.color}"></span>${p.name}, ${c.min} min, ${rooms[c.room].name}</p></div>
    <p class="cls-c">with <a href="coach.html?id=${c.coach}">${co[c.coach].name}</a></p>
    <div class="cls-i"><span class="int">${[1, 2, 3, 4, 5].map((q) => `<i class="${q <= c.level ? 'on' : ''}"></i>`).join('')}</span><span>${['', 'Easy', 'Steady', 'Hard', 'Very hard', 'All out'][c.level]}</span></div>
    <p class="cap"><span>${left > 0 ? `${left} of 14 spots left` : 'Full, waitlist open'}</span><i></i></p>
    <button type="button" class="btn btn-sm ${st === 'booked' ? 'btn-volt is-booked' : 'btn-line'}" data-open="${c.id}">${btnLabel(c)}</button>`;
  nodes.set(c.id, li);
  return li;
}
const emptyHTML = `<div class="empty"><svg viewBox="0 0 120 40" aria-hidden="true"><path d="M0 20h120"/></svg><h3>Nothing on.</h3><p>No classes match these filters. Try another day or widen the search.</p><button type="button" class="btn btn-volt btn-sm" data-clear>Clear filters</button></div>`;

function update(kind) {
  syncControls();
  if (S.view === 'week') return renderWeek();
  const list = timetable.filter((c) => c.dayIndex === S.day && match(c)).sort((a, b) => a.time.localeCompare(b.time) || a.order - b.order);
  const dayTotal = timetable.filter((c) => c.dayIndex === S.day).length;
  $('#ttCount').textContent = list.length ? `${list.length} of ${dayTotal} classes on ${dayNames[S.day]}${S.day === todayIdx ? ' (today)' : ''}` : `No matching classes on ${dayNames[S.day]}`;
  let ol = $('ol.tt-list', out);
  const flip = kind === 'filter' && ol && !reduce;
  const first = new Map();
  if (flip) $$('li', ol).forEach((li) => first.set(li.dataset.id, li.getBoundingClientRect()));
  if (!ol || kind !== 'filter') { out.innerHTML = '<ol class="tt-list"></ol>'; ol = $('ol', out); nodes.clear(); }
  if (!list.length) { out.innerHTML = emptyHTML; return; }
  const keep = new Set(list.map((c) => c.id));
  $$('li', ol).forEach((li) => { if (!keep.has(li.dataset.id)) li.remove(); });
  list.forEach((c, k) => {
    const had = nodes.has(c.id) && nodes.get(c.id).isConnected;
    const li = had ? nodes.get(c.id) : row(c);
    ol.append(li);
    if (!had && !reduce) { li.classList.remove('entering'); li.style.setProperty('--k', k); void li.offsetWidth; li.classList.add('entering'); }
  });
  if (flip) list.forEach((c) => {
    const li = nodes.get(c.id), a = first.get(c.id); if (!a) return;
    const b = li.getBoundingClientRect(), dy = a.top - b.top;
    if (Math.abs(dy) < 1) return;
    li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.16,1,.3,1)' });
  });
}
function renderWeek() {
  const all = timetable.filter(match);
  $('#ttCount').textContent = all.length ? `${all.length} of ${timetable.length} classes this week` : 'No matching classes this week';
  if (!all.length) { out.innerHTML = emptyHTML; return; }
  out.innerHTML = `<div class="wk">${days.map((d, i) => {
    const items = all.filter((c) => c.dayIndex === i).sort((a, b) => a.time.localeCompare(b.time));
    return `<div class="wk-col${i === todayIdx ? ' is-today' : ''}"><h3>${d}</h3>${items.length ? items.map((c, k) => `<button type="button" class="wk-item${bookings.includes(c.id) ? ' is-booked' : ''}${reduce ? '' : ' entering'}" style="--c:${prog[c.program].color};--k:${k + i}" data-open="${c.id}"><b>${c.time} ${c.name}</b><span>${co[c.coach].name.split(' ')[0]}, ${spotsLeft(c) > 0 ? spotsLeft(c) + ' left' : 'waitlist'}</span></button>`).join('') : '<p class="wk-none">No matches</p>'}</div>`;
  }).join('')}</div>`;
}
out.addEventListener('click', (e) => {
  if (e.target.closest('[data-clear]')) return clearAll();
  const b = e.target.closest('[data-open]'); if (b) openClass(b.dataset.open, b);
});

/* ---------- dialogs ---------- */
function animatedClose(d) {
  if (reduce) return d.close();
  d.classList.add('closing');
  d.addEventListener('animationend', () => { d.classList.remove('closing'); d.close(); }, { once: true });
}
$$('dialog').forEach((d) => {
  d.addEventListener('cancel', (e) => { e.preventDefault(); animatedClose(d); });
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) animatedClose(d); });
});
const drawer = $('#drawer');
let opener = null;
drawer.addEventListener('close', () => opener?.focus?.());
function openClass(id, from) {
  const c = timetable.find((x) => x.id === id); if (!c) return;
  opener = from || null;
  const p = prog[c.program], st = status(c), left = spotsLeft(c);
  const me = store.get('me', {});
  const dt = dateOf(c.dayIndex).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  $('#drIn').innerHTML = `
    <div class="dr-top"><p class="muted">${dt}, ${c.time} to ${endTime(c)}</p><button type="button" class="dr-close" data-close aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg></button></div>
    <div><h2 class="x" id="drTitle">${c.name}</h2><p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><span class="chip" style="--c:${p.color}"><i></i>${p.name}</span><span class="chip">${['', 'Easy', 'Steady', 'Hard', 'Very hard', 'All out'][c.level]}</span></p></div>
    <dl class="dr-kv">
      <div><dt>Coach</dt><dd><a class="link" href="coach.html?id=${c.coach}">${co[c.coach].name}</a></dd></div>
      <div><dt>Room</dt><dd>${rooms[c.room].name}</dd></div>
      <div><dt>Length</dt><dd>${c.min} minutes</dd></div>
      <div><dt>Spots</dt><dd>${left > 0 ? `${left} of 14 left` : 'Full'}</dd></div>
    </dl>
    <div class="dr-zone"><div class="zr"><i style="--x:${((c.hr - 50) / 50 * 100).toFixed(0)}%"></i></div><p>Average heart rate ${c.hr}% of max, about ${c.kcal} kcal for a 75 kg member.</p></div>
    <p>${esc(c.about)}</p>
    <p class="muted"><b style="color:var(--chalk)">Bring:</b> ${esc(c.bring)}</p>
    ${st === 'booked' || st === 'waiting' ? `
      <div class="dr-form"><p class="form-ok" style="display:flex"><svg viewBox="0 0 44 28" aria-hidden="true" style="stroke-dashoffset:0"><path d="M2 15h9l4-10 6 19 5-14 3 5h13"/></svg><span>${st === 'booked' ? 'You are booked in. See you on the floor.' : 'You are on the waitlist. We text you if a spot opens.'}</span></p>
      <button type="button" class="btn btn-line" data-cancel="${c.id}">${st === 'booked' ? 'Cancel booking' : 'Leave waitlist'}</button></div>` : `
      <form class="dr-form" data-form="book" novalidate>
        <label class="field"><span>Your name</span><input name="name" id="bk-name" autocomplete="name" value="${esc(me.name || '')}" data-rules="required name"></label>
        <label class="field"><span>Email</span><input name="email" id="bk-email" type="email" autocomplete="email" value="${esc(me.email || '')}" data-rules="required email"></label>
        <label class="check"><input type="checkbox" name="first"> This is my first ${p.name.toLowerCase()} class</label>
        <button class="btn btn-volt magnetic" type="submit">${st === 'full' ? 'Join the waitlist' : 'Confirm booking'}</button>
      </form>`}`;
  const form = $('form', drawer);
  if (form) wireForm(form, (f) => {
    store.set('me', { name: f.name.value.trim(), email: f.email.value.trim() });
    if (st === 'full') { waitlist.push(c.id); store.set('waitlist', waitlist); toast(`On the waitlist: ${c.name}, ${days[c.dayIndex]} ${c.time}`); }
    else { bookings.push(c.id); store.set('bookings', bookings); toast(`Booked: ${c.name}, ${days[c.dayIndex]} ${c.time}`); bump(); }
    animatedClose(drawer); refresh(c.id);
  });
  $('[data-cancel]', drawer)?.addEventListener('click', () => {
    bookings = bookings.filter((x) => x !== c.id); waitlist = waitlist.filter((x) => x !== c.id);
    store.set('bookings', bookings); store.set('waitlist', waitlist);
    toast(`Cancelled: ${c.name}, ${days[c.dayIndex]} ${c.time}`);
    animatedClose(drawer); refresh(c.id);
  });
  magnetic(drawer);
  drawer.showModal();
}
function refresh(id) {
  syncControls();
  if (S.view === 'week') return renderWeek();
  const c = timetable.find((x) => x.id === id);
  if (c && nodes.get(id)?.isConnected) row(c);
}
const bump = () => { const b = $('#mineN'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); };

const mine = $('#mine');
function drawMine() {
  const list = timetable.filter((c) => bookings.includes(c.id) || waitlist.includes(c.id)).sort((a, b) => a.dayIndex - b.dayIndex || a.time.localeCompare(b.time));
  $('#mineList').innerHTML = list.length ? list.map((c) => `<li style="--c:${prog[c.program].color}"><div><b>${c.name}</b><span>${dayNames[c.dayIndex]} ${c.time}, ${co[c.coach].name}${waitlist.includes(c.id) ? ', waitlist' : ''}</span></div><button type="button" data-x="${c.id}">Cancel</button></li>`).join('')
    : `<li style="--c:var(--steel)"><div><b>No bookings yet</b><span>Pick a class and press Book spot. It shows up here.</span></div></li>`;
}
$('#mineBtn').addEventListener('click', (e) => { opener = e.currentTarget; drawMine(); mine.showModal(); });
$('#mineList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-x]'); if (!b) return;
  const c = timetable.find((x) => x.id === b.dataset.x);
  bookings = bookings.filter((x) => x !== c.id); waitlist = waitlist.filter((x) => x !== c.id);
  store.set('bookings', bookings); store.set('waitlist', waitlist);
  toast(`Cancelled: ${c.name}, ${days[c.dayIndex]} ${c.time}`);
  drawMine(); refresh(c.id);
});

/* ---------- first paint: a short skeleton, then the list ---------- */
syncControls();
if (reduce) start(); else { out.innerHTML = Array.from({ length: 6 }, () => '<div class="skel skel-row"></div>').join(''); setTimeout(start, 380); }
function start() {
  update('day');
  if (hashClass) {
    const li = nodes.get(hashClass.id);
    if (li) { li.classList.add('is-target'); li.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); }
  }
}
void club;
