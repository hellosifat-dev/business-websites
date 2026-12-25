// The timetable as four lane ropes. Classes are floats; the ropes wobble when you touch them.
import { $, $$, reduced, esc, loop, boot, remeasure } from './core.js';
import { CLASSES, LANES, DAYS, COACHES, DEPTHS, klass, clock, agesText } from './data.js';
import { Figure, Stage, hasGL, clamp, keys } from './rig.js';

const T0 = 540, T1 = 1260, TONE = ['#FFFFFF', 'var(--float)', 'var(--coral)'], wide = matchMedia('(min-width: 861px)'); let day = (new Date().getDay() + 6) % 7, cur = null;
$('#days').innerHTML = DAYS.map((d, i) => `<button type="button" data-d="${i}">${d}</button>`).join('');
$('#ropes').innerHTML = `<div class="hours" aria-hidden="true">${[9, 11, 13, 15, 17, 19, 21].map((h) => `<span style="left:${(h * 60 - T0) / (T1 - T0) * 100}%">${h}:00</span>`).join('')}</div>` + LANES.map((l, i) => `<div class="ln" data-l="${i}"><h3>${l}</h3><svg aria-hidden="true"><path fill="none" stroke="#0B0B0C" stroke-width="7"/><path fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="15 15"/></svg><div class="ln-t"></div></div>`).join('');
const lanes = $$('.ln').map((el) => ({ el, t: $('.ln-t', el), p: $$('path', el), a: 0, v: 0, k: 1, fl: [], w: 0 }));
function paint() { // a plucked string: one swing, dying away, and everything on it rides along
  if (!wide.matches) { for (const L of lanes) for (const f of L.fl) f.el.style.transform = ''; return; }
  for (const L of lanes) {
    const w = L.w || 1, n = 24, y = (x) => 64 + Math.sin(x / w * Math.PI) * 5 + Math.sin(x / w * Math.PI * L.k) * L.a; let d = ''; for (let i = 0; i <= n; i++) { const x = i / n * w; d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y(x).toFixed(2); }
    L.p[0].setAttribute('d', d); L.p[1].setAttribute('d', d); for (const f of L.fl) f.el.style.transform = `translateY(${(y(f.x) - 64).toFixed(2)}px) rotate(${Math.atan((y(f.x + 8) - y(f.x - 8)) / 16).toFixed(4)}rad)`;
  }
}
const wake = loop($('#ropes'), (dt) => { let b = false; for (const L of lanes) { L.v += -L.a * 330 * dt; L.v *= Math.exp(-dt * 2.6); L.a += L.v * dt; if (Math.abs(L.a) + Math.abs(L.v) / 20 > .06) b = true; else L.a = L.v = 0; } paint(); return b; });
const pluck = (L, v, x = .5) => { if (reduced) return; L.k = x < .34 || x > .66 ? 2 : x < .45 || x > .55 ? 3 : 1; L.v = clamp(L.v + v, -420, 420); wake(); };
let py = 0; $('#ropes').addEventListener('pointermove', (e) => { if (!wide.matches) return; const r = $('#ropes').getBoundingClientRect(), y = e.clientY; for (const L of lanes) { const m = L.el.getBoundingClientRect().top + 64; if ((py - m) * (y - m) < 0 && Math.abs(y - py) < 90) pluck(L, (y - py) * 12, (e.clientX - r.left) / r.width); } py = y; });
function show() {
  $$('#days button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.d === day)); const age = +$('#l-age').value || 0, list = CLASSES.filter((c) => c.day === day && (!age || (age >= c.ages[0] && age <= c.ages[1]))).sort((a, b) => a.at - b.at);
  lanes.forEach((L, i) => {
    const cs = list.filter((c) => c.lane === i); L.t.innerHTML = cs.map((c) => `<button class="fl" type="button" data-id="${c.id}" aria-pressed="${cur === c.id}" style="left:${(c.at - T0) / (T1 - T0) * 100}%;width:max(${c.mins / (T1 - T0) * 100}%,188px);--c:${TONE[c.depth]};--o:${c.at}"><b>${esc(c.name)}</b><span>${clock(c.at)}, ${agesText(c.ages).toLowerCase()}</span><span class="ln-n">${LANES[c.lane]}</span></button>`).join('');
    L.w = L.el.clientWidth; const o = L.t.offsetLeft, tw = L.t.offsetWidth; L.fl = $$('.fl', L.t).map((el) => { if (wide.matches && el.offsetLeft + el.offsetWidth > tw) { el.style.left = 'auto'; el.style.right = 0; } return { el, x: o + el.offsetLeft + el.offsetWidth / 2 }; }); if (cs.length) pluck(L, 120 + i * 40, .5);
  });
  $('#ln-none').textContent = list.length ? '' : 'Nothing for that age on this day. Try the one after.'; paint(); wake(); return list;
}
function pick(id, go) {
  const c = klass(id); if (!c) return; cur = id; $$('.fl').forEach((f) => f.setAttribute('aria-pressed', f.dataset.id === id)); const left = 1 + (c.at / 15 + c.day * 5 + c.name.length) % (c.size - 2) | 0;
  $('#pick').innerHTML = `<div><h2>${esc(c.name)}</h2><p class="about">${esc(c.about)}</p><a class="btn" href="trial.html?class=${c.id}">Try this class for £6</a></div><dl><dt>When</dt><dd>${DAYS[c.day]}, ${clock(c.at)} to ${clock(c.at + c.mins)}</dd><dt>Who</dt><dd>${agesText(c.ages)}</dd><dt>How deep</dt><dd>${DEPTHS[c.depth].name}. ${DEPTHS[c.depth].who}</dd><dt>Where</dt><dd>${LANES[c.lane]}</dd><dt>Coach</dt><dd>${COACHES[c.coach].name}</dd><dt>Price</dt><dd>£${c.price} a session after the first</dd><dt>Space</dt><dd>${left} of ${c.size} places left this week</dd></dl>`; remeasure();
  if (go && !wide.matches) $('#pick').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}
$('#days').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; day = +b.dataset.d; const l = show(); if (l[0]) pick(l[0].id); });
$('#l-age').addEventListener('change', () => { const l = show(); if (l[0]) pick(l[0].id); });
$('#ropes').addEventListener('click', (e) => { const f = e.target.closest('.fl'); if (f) { pluck(lanes[klass(f.dataset.id).lane], 260, .4); pick(f.dataset.id, true); } });
const want = klass(new URLSearchParams(location.search).get('class')); if (want) day = want.day;
{ const l = show(); pick(want ? want.id : l[0].id); } let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; show(); } }); document.fonts?.ready.then(show);
{ const d = $('#days'), b = $('#days button[aria-pressed=true]'); d.scrollLeft = b.offsetLeft - d.clientWidth / 2 + b.offsetWidth / 2; }

/* ---------- the coaches, each with a party piece ---------- */
$('#coaches').innerHTML = Object.entries(COACHES).map(([k, c]) => `<li><button type="button" data-k="${k}" aria-label="Ask ${c.name} to show off"><canvas></canvas></button><h3>${c.name}</h3><p>${c.says}</p></li>`).join('');
if (hasGL()) Object.entries(COACHES).forEach(([k, c], i) => {
  const b = $(`#coaches [data-k=${k}]`), st = new Stage($('canvas', b)), f = new Figure({ hair: c.hair, top: ['#0b0b0c', '#FF5233', '#1E7482', '#FFC72E'][i], skin: ['#a8785c', '#5d3d2e', '#d0a288', '#c29576'][i], hairColor: ['#1d1512', '#120e0d', '#5a3a24', '#141112'][i] }), P = {}; st.add(f.root); st.cast = [.06, .05, .3]; let t = 9;
  const A = [[[0, 'stand'], [.2, 'crouch'], [.45, 'hand'], [.75, 'hand'], [.9, 'crouch'], [1, 'stand']], [[0, 'stand'], [.18, 'crouch'], [.36, 'push2'], [.56, 'tuck'], [.74, 'reach'], [.84, 'crouch'], [1, 'stand']], [[0, 'stand'], [.25, 'wallA'], [.6, 'wallB'], [1, 'stand']], [[0, 'stand'], [.25, 'wave'], [.75, 'wave'], [1, 'stand']]][i];
  const fit = () => { const w = b.clientWidth; if (!w) return; st.unit = Math.min(w / 1.7, 170); st.ox = w / 2; st.oy = st.unit * 2.5 - 2; st.size(w, st.unit * 2.5); };
  const up = loop(b, (dt, n) => { t += dt / 2.6; const u = clamp(t); keys(A, u, P); if (u >= 1) { P.spine += Math.sin(n / 600 + i) * 1.6; P.head += Math.sin(n / 1900 + i * 2) * 10; P.yaw = 34; } else if (i === 3 && u > .2 && u < .8) P.aN += Math.sin(n / 90) * 16; f.pose(P); f.place(0, 0, 'low', i === 1 && u > .36 && u < .78 ? Math.sin((u - .36) / .42 * Math.PI) * .42 : 0); st.draw(); return !reduced; });
  b.addEventListener('click', () => { t = 0; up(); }); new ResizeObserver(() => { fit(); up(); }).observe(b); fit();
});
boot();
