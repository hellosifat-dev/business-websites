// Team and studio: timeline drawn by scroll, dentist profiles, animated walking-route map, contact form.
import { dentists, timeline, studio, U } from './data.js';
import { init, reduced, bot, esc, onForm, validate, toast, watch } from './site.js';

const $ = (s) => document.querySelector(s);
const dn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

$('#tl').innerHTML = timeline.map(([y, t], i) => `<li class="fade" style="--rd:${i * 70}ms"><b class="num">${y}</b><p>${esc(t)}</p></li>`).join('');

$('#profiles').innerHTML = dentists.map((d) => `<article class="prof" id="${d.id}" aria-labelledby="n-${d.id}">
  <figure class="prof-ph ph reveal"><img src="${U(d.img, 900, '&h=1125')}" alt="${esc(d.alt)}" width="900" height="1125" decoding="async"><span class="since">Here since ${d.since}</span></figure>
  <div>
    <h3 id="n-${d.id}" data-split>${esc(d.name)}</h3>
    <p class="role fade">${esc(d.role)}</p>
    <p class="bio fade">${esc(d.bio)}</p>
    <dl class="fade">
      <dt>Trained at</dt><dd>${esc(d.edu)}</dd>
      <dt>Speaks</dt><dd>${d.langs.map(esc).join(' and ')}</dd>
      <dt>Sees patients</dt><dd><span class="wk">${[1, 2, 3, 4, 5, 6].map((x) => `<span class="${d.days.includes(x) ? 'on' : ''}">${dn[x]}</span>`).join('')}</span></dd>
      <dt>Off duty</dt><dd>${esc(d.loves)}</dd>
    </dl>
    <div class="acts fade"><a class="btn" href="book.html?d=${d.id}">Book with ${esc(d.name.replace('Dr. ', 'Dr '))}</a></div>
  </div>
</article>`).join('');

/* hours with today highlighted */
const rows = [[1, 'Monday'], [2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday'], [5, 'Friday'], [6, 'Saturday'], [0, 'Sunday']];
const h12 = (h) => `${h > 12 ? h - 12 : h} ${h >= 12 ? 'pm' : 'am'}`;
const today = new Date().getDay();
$('#hours').innerHTML = rows.map(([d, n]) => { const hr = studio.hours[d]; return `<li class="${d === today ? 'today' : ''}"><span>${n}${d === today ? ' (today)' : ''}</span><b>${hr ? `${h12(hr[0])} – ${h12(hr[1])}` : 'Closed'}</b></li>`; }).join('');

/* timeline rail: CSS view timeline where supported, otherwise scroll-driven from JS */
const tl = $('#tl'), items = [...tl.children];
const css = CSS.supports('animation-timeline: view()') && !reduced;
if (css) tl.classList.add('css-tl');
if (reduced || bot) items.forEach((li) => li.classList.add('lit'));
else {
  let raf = 0;
  const vert = () => matchMedia('(max-width: 1100px)').matches;
  const upd = () => {
    raf = 0;
    const r = tl.getBoundingClientRect(), v = vert();
    const p = v ? (innerHeight * 0.65 - r.top) / r.height : (innerHeight * 0.8 - r.top) / (innerHeight * 0.5);
    if (!css) tl.style.setProperty('--tl', Math.min(1, Math.max(0, p)).toFixed(3));
    items.forEach((li, i) => li.classList.toggle('lit', v ? li.getBoundingClientRect().top < innerHeight * 0.65 : p > i / items.length));
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  upd();
}

/* map: pause the looping ping when off screen or the tab is hidden */
const map = $('#map');
let vis = false;
const sync = () => map.classList.toggle('paused', !vis || document.hidden);
new IntersectionObserver(([e]) => { vis = e.isIntersecting; sync(); }).observe(map);
document.addEventListener('visibilitychange', sync);

/* contact form */
const form = $('#cForm');
onForm(form, () => {
  if (!validate(form)) return;
  const name = $('#c-name').value.trim().split(' ')[0];
  const done = $('#cDone');
  done.hidden = false;
  done.textContent = `Thanks, ${name}. This is a demo, so nothing was sent, but a real reply would arrive within one working day.`;
  toast('Message ready. Demo site: nothing was sent.');
  form.querySelectorAll('input, textarea').forEach((i) => { i.value = ''; });
});

init();
watch(map);
if (location.hash.length > 1) { const t = document.getElementById(location.hash.slice(1)); if (t) requestAnimationFrame(() => t.scrollIntoView({ block: 'start' })); }
