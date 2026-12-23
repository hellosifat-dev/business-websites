// Tracking: the same world as the opening journey, stopped where your box is. Wind it back, or shake the sensor.
import { $, $$, esc, reduced, whileVisible, hasGL, store, clamp, drag } from './core.js';
import { SHIPMENTS, LOG } from './data.js';
import { findShipment } from './times.js';

const no = $('#t-no'), err = $('#t-err'), range = $('#t-u'), log = $('.log'); let world = null, ship = null, u = 0, want = 0;
const temp = v => { let i = 1; while (i < LOG.length - 1 && LOG[i][0] < v) i++; const a = LOG[i - 1], b = LOG[i]; return Math.round(a[3] + (b[3] - a[3]) * clamp((v - a[0]) / (b[0] - a[0]))); };
function at(v) {
  want = v; range.value = v; let n = 0; ship.events.forEach((e, i) => { if (e[2] <= v + 0.005) n = i; }); const e = ship.events[n], now = v >= ship.u - 0.02;
  $('#n-ev').textContent = e[1]; $('#n-c').textContent = `${temp(v)} °C`.replace('-', '−'); $('#t-when').textContent = now ? (ship.done ? 'Delivered' : 'Now') : e[0]; range.setAttribute('aria-valuetext', `${e[0]}, ${e[1]}`);
  $$('button', log).forEach((b, i) => b.setAttribute('aria-pressed', i === ship.events.length - 1 - n));
}
function show(s, jump) {
  ship = s; no.value = s.no; err.textContent = ''; range.min = s.min || 0; range.max = s.u;
  $('#n-who').innerHTML = `${esc(s.driver[0])}<br><a href="tel:${s.driver[1].replace(/\s/g, '')}" style="display:inline-flex;min-height:32px;align-items:center">${esc(s.driver[1])}</a>`; $('#n-due-l').textContent = s.done ? 'Arrived' : 'Due'; $('#n-due').textContent = s.eta.replace('Delivered ', '');
  $('#hi-h').textContent = s.goods; log.innerHTML = [...s.events].reverse().map(e => `<li><button type="button"><time>${e[0]}</time><span>${esc(e[1])}</span></button></li>`).join('');
  $$('button', log).forEach((b, i) => b.addEventListener('click', () => { at(s.events[s.events.length - 1 - i][2]); scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); }));
  at(s.u); if (jump) u = reduced ? s.u : Math.max(s.min || 0, s.u - 0.5); history.replaceState(null, '', `?no=${encodeURIComponent(s.no)}`); store.set('last', s.no);
}
range.addEventListener('input', () => at(+range.value));
$('#t-form').addEventListener('submit', e => { e.preventDefault(); const s = findShipment(no.value); no.setAttribute('aria-invalid', !s); if (!s) { err.textContent = no.value.trim() ? 'We have no box with that number. It is on the top line of the docket and looks like LV 2048 117.' : 'Type the number on the top line of your docket, like LV 2048 117.'; no.focus(); return; } show(s); });
$('.live .try').innerHTML = 'Try ' + SHIPMENTS.map(s => `<button type="button">${s.no}</button>`).join(''); $$('.live .try button').forEach(b => b.addEventListener('click', () => { no.removeAttribute('aria-invalid'); show(findShipment(b.textContent)); }));
show(findShipment(new URLSearchParams(location.search).get('no') || '') || findShipment(store.get('last', '')) || SHIPMENTS[0], true);

(async () => {
  if (!hasGL()) { $('.live').style.background = '#17304C url(img/still-3.jpg) center / cover'; $('#live').style.opacity = 0; return; }
  const { World } = await import('./world/world.js'), phone = matchMedia('(max-width: 700px)').matches; const w = new World($('#live'), { mobile: phone, reduced }); const room = () => { const L = $('.live'), ui = $('.live-ui'), now = $('.now'), W = L.clientWidth, H = L.clientHeight, stack = W < 900; w.room = stack ? { stack, l: W * 0.045, r: W * 0.955, t: ui.offsetTop + ui.offsetHeight + 14, b: now.offsetTop - 14 } : { l: ui.offsetLeft + ui.offsetWidth + 60, r: W - 36, t: 96, b: now.offsetTop - 14 }; }; await w.build(); room(); world = w; addEventListener('resize', () => { world.resize(); room(); });
  whileVisible($('.live'), (dt, t, ms) => { u = reduced ? want : u + (want - u) * (1 - Math.exp(-dt * 2.6)); world.set(u); world.step(dt, t); world.draw(); if (t > 4) world.pace(ms); });
})();

/* the sensor you can shake */
const plot = $('#g-plot'), ctx = plot.getContext('2d'), sbox = $('#sbox'), gnow = $('#g-now'), led = $('#g-led'), say = $('#g-say'), data = Array(240).fill(0); let x = 0, y = 0, vx = 0, vy = 0, g = 0, held = false, peak = 0, calm = 0;
const size = () => { const r = plot.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); plot.width = r.width * k; plot.height = r.height * k; }; size(); addEventListener('resize', size);
drag($('.shake'), { axis: 'both', start: () => { held = true; }, move: (dx, dy) => { x = clamp(x + dx, -90, 90); y = clamp(y + dy, -40, 40); g = Math.max(g, Math.min(6, Math.hypot(dx - vx * 0.016, dy - vy * 0.016) / 11)); vx = dx * 60; vy = dy * 60; }, end: () => { held = false; } });
$('.shake svg').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vx = 1400; g = 2.6; } });
whileVisible($('.shock'), dt => {
  dt = Math.min(dt, 0.033); if (!held) { vx += (-x * 320 - vx * 9) * dt; vy += (-y * 320 - vy * 9) * dt; x += vx * dt; y += vy * dt; } g = Math.max(0.03 + Math.random() * 0.05, g * Math.exp(-dt * 6)); data.push(g); data.shift(); if (g > peak) { peak = g; calm = 0; } else if ((calm += dt) > 2.5) peak = 0.05;
  sbox.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(x * 0.12).toFixed(1)} 105 65)`); gnow.textContent = peak.toFixed(1) + ' g'; led.setAttribute('fill', peak > 2 ? '#D0301F' : '#1C4A45');
  const m = peak > 2 ? 'Petra in Trelleborg is ringing the driver now.' : peak > 0.5 ? 'A pothole. Noted on the docket, no harm done.' : 'Calm. The worst knock on a normal trip is 0.4 g.'; if (say.textContent !== m) say.textContent = m;
  const W = plot.width, H = plot.height; ctx.clearRect(0, 0, W, H); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(246,244,236,.4)'; ctx.setLineDash([6, 7]); ctx.beginPath(); ctx.moveTo(0, H * 0.6); ctx.lineTo(W, H * 0.6); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#FFCB62'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); data.forEach((d, i) => { const X = i / 239 * W, Y = H - 4 - Math.min(1, d / 5) * (H - 10); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); ctx.fillStyle = '#F6F4EC'; ctx.font = `600 ${14 * W / plot.clientWidth}px Overpass`; ctx.fillText('2 g', 2, H * 0.6 - 7);
});
