// The club: a floor plan that draws itself, room picker, opening hours and a walking-route map.
import { $, $$, reduce } from './site.js';
import { club, rooms } from './data.js';

const NS = 'http://www.w3.org/2000/svg';
const fp = $('#fp');
// room rectangles on a 1000 x 620 plan
const R = {
  rack: [20, 20, 380, 280], platforms: [400, 20, 200, 160], studio: [400, 180, 200, 120], ring: [600, 20, 380, 280],
  turf: [20, 300, 540, 160], bikes: [20, 460, 280, 140], recovery: [300, 460, 260, 140], floorb: [560, 300, 420, 300],
};
let kit = '';
for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) kit += `<rect class="kit draw" x="${60 + i * 66}" y="${80 + j * 120}" width="40" height="64" rx="3"/>`;
for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) kit += `<rect class="kit draw" x="${420 + i * 60}" y="${44 + j * 62}" width="44" height="44"/>`;
kit += `<rect class="kit draw" x="640" y="60" width="200" height="200"/><rect class="kit draw" x="650" y="70" width="180" height="180"/>`;
for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) kit += `<circle class="kit draw" cx="${872 + j * 36}" cy="${70 + i * 52}" r="12"/>`;
for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) kit += `<rect class="kit draw" x="${44 + i * 42}" y="${490 + j * 36}" width="26" height="20" rx="4"/>`;
for (let i = 0; i < 4; i++) kit += `<line class="kit draw" x1="${600 + i * 90}" y1="340" x2="${600 + i * 90}" y2="560"/>`;
kit += `<circle class="kit draw" cx="370" cy="530" r="34"/><rect class="kit draw" x="440" y="490" width="90" height="40"/><rect class="kit draw" x="440" y="540" width="90" height="40"/>`;
kit += `<rect class="kit draw" x="420" y="200" width="160" height="80" rx="6"/>`;
fp.innerHTML =
  Object.entries(R).map(([k, [x, y, w, h]]) => `<rect class="room" data-r="${k}" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('') +
  kit +
  `<path class="lane draw" d="M50 400H530"/>` +
  `<path class="wall draw" d="M20 20H980V600H780M700 600H20Z"/>` +
  `<path class="wall draw" d="M400 20V300M600 20V300M20 300H330M380 300H980M400 180H600M560 300V600M300 460V600M20 460H560"/>` +
  `<path class="door draw" d="M700 600H780"/>` +
  Object.entries(R).map(([k, [x, y, w, h]]) => `<text class="rl" data-r="${k}" x="${x + 16}" y="${y + h - 16}">${rooms[k].name}</text>`).join('') +
  `<text class="rl" x="706" y="590" style="fill:var(--volt)">Entrance</text>` +
  (reduce ? '' : `<circle class="pulse-dot" r="9" cx="50" cy="400"><animate attributeName="cx" values="50;530;50" dur="5s" repeatCount="indefinite" calcMode="spline" keySplines=".6 0 .3 1;.6 0 .3 1"/></circle>`);
$$('.draw', fp).forEach((el, k) => { const l = Math.ceil(el.getTotalLength?.() || 400); el.style.setProperty('--l', l); el.style.setProperty('--k', k % 24); });
if (reduce) fp.classList.add('in');
else new IntersectionObserver(([e], io) => { if (e.isIntersecting) { fp.classList.add('in'); io.disconnect(); } }, { threshold: 0.25 }).observe(fp);

const list = $('#rooms');
list.innerHTML = Object.entries(rooms).map(([k, r]) => `<li><button type="button" data-r="${k}" aria-pressed="false"><b>${r.name}</b><span>${r.size}</span><small>${r.kit}</small></button></li>`).join('');
function pick(k) {
  $$('button', list).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.r === k)));
  $$('[data-r]', fp).forEach((el) => el.classList.toggle('on', el.dataset.r === k));
}
list.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pick(b.dataset.r); });
fp.addEventListener('click', (e) => { const r = e.target.closest('.room'); if (r) { pick(r.dataset.r); $(`button[data-r="${r.dataset.r}"]`, list).focus({ preventScroll: true }); } });
pick('rack');

/* ---------- hours ---------- */
const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const t = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const today = (new Date().getDay() + 6) % 7;
$('#hoursT tbody').innerHTML = club.hours.map(([o, c], i) => `<tr${i === today ? ' class="today"' : ''}><td>${names[i]}${i === today ? ' (today)' : ''}</td><td>${t(o)} to ${t(c)}</td></tr>`).join('');

/* ---------- map: station to the door ---------- */
const streets = [[0, 110, 640, 110, 'N 8th St'], [0, 190, 640, 190, 'N 7th St'], [0, 270, 640, 270, 'N 6th St'], [0, 350, 640, 350, 'N 5th St'],
  [150, 0, 150, 380, 'Kent Ave'], [280, 0, 280, 380, 'Wythe Ave'], [410, 0, 410, 380, 'Berry St'], [560, 0, 560, 380, 'Bedford Ave']];
$('#map').innerHTML = `<path class="river" d="M0 0H86C70 90 104 190 78 270C62 320 84 360 92 380H0Z"/>` +
  streets.map(([x1, y1, x2, y2]) => `<line class="st" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`).join('') +
  streets.map(([x1, y1, x2, , n]) => x1 === x2 ? `<text x="${x1 + 12}" y="30">${n}</text>` : `<text x="${n === 'N 7th St' ? 330 : 470}" y="${y1 - 14}">${n}</text>`).join('') +
  `<text x="14" y="200" style="fill:#3c5566">East River</text>` +
  `<path class="route" d="M560 190H150V232"/>` +
  `<circle class="pin" cx="560" cy="190" r="9"/><text class="ml" x="572" y="226">L train</text>` +
  `<rect class="pin" x="138" y="228" width="24" height="24" rx="5"/><text class="ml" x="172" y="250">Pulse, 214 Kent Ave</text>` +
  `<text x="300" y="318" style="fill:var(--volt)">4 min walk</text>`;
