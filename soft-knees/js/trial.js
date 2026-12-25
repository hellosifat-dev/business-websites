// Booking a first session. Nothing is sent anywhere: the answer is the locker band.
import { $, $$, reduced, esc, params, check, boot, runner, remeasure } from './core.js';
import { CLASSES, DAYS, COACHES, DEPTHS, klass, clock, agesText } from './data.js';

const form = $('#tr'), age = $('#tr-age'), band = $('#band'), TONE = ['#FFFFFF', '#FFC72E', '#FF5233']; let id = klass(params.get('class'))?.id || '', week = '';
if (id) $('#tr-hint').textContent = `You picked ${klass(id).name}. Change it here if you like.`;
/** The next four dates a class runs. */
const next = (c) => { const n = new Date(), d = new Date(n.getFullYear(), n.getMonth(), n.getDate()), out = []; d.setDate(d.getDate() + (c.day - (d.getDay() + 6) % 7 + 7) % 7); if (d.toDateString() === n.toDateString() && n.getHours() * 60 + n.getMinutes() > c.at - 60) d.setDate(d.getDate() + 7); for (let i = 0; i < 4; i++) { out.push(new Date(d)); d.setDate(d.getDate() + 7); } return out; };
const say = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
function opts() {
  const a = +age.value, known = a >= 4 && a <= 90, c = klass(id); if (known && c && (a < c.ages[0] || a > c.ages[1])) { id = ''; week = ''; }
  const list = CLASSES.filter((k) => k.id === id || (k.depth < 2 && (known ? a >= k.ages[0] && a <= k.ages[1] : k.name.startsWith('First Falls')))).sort((x, y) => (y.id === id) - (x.id === id) || x.depth - y.depth || x.day - y.day || x.at - y.at);
  $('#opts').innerHTML = list.map((k) => `<label class="op"><input type="radio" name="class" value="${k.id}"${k.id === id ? ' checked' : ''}><span><b>${esc(k.name)}</b>${DAYS[k.day]}, ${clock(k.at)}<br><i style="background:${TONE[k.depth]}"></i>${DEPTHS[k.depth].name}, ${agesText(k.ages).toLowerCase()}</span></label>`).join(''); if (known) $('#tr-hint').textContent = `${list.length === 1 ? 'One class fits' : `${list.length} classes fit`} a ${a}-year-old.`; weeks(); remeasure();
}
function weeks() { const c = klass(id); if (c && !week) week = say(next(c)[0]); $('#weeks').innerHTML = c ? next(c).map((d) => `<label class="wk"><input type="radio" name="week" value="${say(d)}"${week === say(d) ? ' checked' : ''}><span>${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</span></label>`).join('') : '<p>Choose a class first and the dates will appear here.</p>'; paint(); }
function paint() { const c = klass(id), n = form.elements.name.value.trim(); $('#band-c').setAttribute('href', `img/band${c ? c.depth : 2}.webp`); $('#band-n').textContent = c ? c.day * 20 + c.at % 97 + 11 : '?'; $('#band-t').textContent = c ? `${n || 'Somebody'}, ${DAYS[c.day]} at ${clock(c.at)}` : 'Your locker band. It fills in as you do.'; }
const snap = () => { band.classList.remove('snap'); void band.offsetWidth; band.classList.add('snap'); };
age.addEventListener('input', opts); form.elements.name.addEventListener('input', paint);
form.addEventListener('change', (e) => { if (e.target.name === 'class') { id = e.target.value; week = ''; weeks(); snap(); } if (e.target.name === 'week') week = e.target.value; });
form.addEventListener('submit', (e) => {
  e.preventDefault(); if (!check(form)) return; if (!id) { $('.err', form).textContent = 'Pick a class and we are done.'; $('#opts input')?.focus(); return; }
  const c = klass(id), n = form.elements.name.value.trim();
  $('#tr-wrap').innerHTML = `<div class="ok" tabindex="-1" role="status"><h3>See you on the mat, ${esc(n)}</h3><p>${esc(c.name)}, ${week} at ${clock(c.at)}. ${COACHES[c.coach].name.split(' ')[0]} will be at the bottom of the steps looking for someone who looks lost.</p><ul><li>Trainers with a flat sole and something you can crouch in</li><li>Water, in anything but glass</li><li>£6, cash or card, at the desk</li></ul><p>This is a demonstration, so nothing has been sent and nothing is owed.</p><a class="btn pale" href="moves.html">Practise a soft landing</a></div>`;
  $('.ok').focus({ preventScroll: true }); $('.cop').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); snap(); runner.next = 'wave'; runner.idle = 4.4; remeasure();
});
opts(); boot();
