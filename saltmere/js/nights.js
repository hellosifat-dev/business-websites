// After hours. Anything that moves in this water lights up, including you.
import { $, $$, reduced, phone, clamp, lerp, plop, form, onShake, tank } from './core.js';
import { NIGHTS, pounds } from './data.js';
const c = $('#glow'), x = c.getContext('2d'), N = phone ? 420 : 1100;
const G = { w: 0, h: 0, d: 1, raf: 0, last: 0, seen: true, px: null };
const P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), z: 0.3 + Math.random() * 0.7, vx: 0, vy: 0, g: 0, k: Math.random() }));
const dots = ['#7df9ff', '#4be3d0', '#b7fff0'].map((col) => {
  const s = document.createElement('canvas'); s.width = s.height = 48; const q = s.getContext('2d'), r = q.createRadialGradient(24, 24, 0, 24, 24, 24);
  r.addColorStop(0, '#fff'); r.addColorStop(0.16, col); r.addColorStop(0.4, col + '55'); r.addColorStop(1, col + '00'); q.fillStyle = r; q.fillRect(0, 0, 48, 48); return s;
});
function size() { G.d = Math.min(devicePixelRatio || 1, 1.5); G.w = c.clientWidth; G.h = c.clientHeight; c.width = G.w * G.d; c.height = G.h * G.d; paint(0); }
function paint(dt) {
  x.setTransform(G.d, 0, 0, G.d, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, G.w, G.h); const t = G.last / 1000; if (!reduced) pass(dt, t); x.globalCompositeOperation = 'lighter';
  for (const p of P) {
    if (dt) {
      p.vx += (Math.sin(t * 0.3 + p.y * 7 + p.k * 3) * 6 - p.vx) * dt * 0.8; p.vy += (Math.cos(t * 0.24 + p.x * 8) * 5 - p.vy) * dt * 0.8; p.x += p.vx * p.z * dt / G.w; p.y += p.vy * p.z * dt / G.h;
      if (p.x < -0.02) p.x = 1.02; if (p.x > 1.02) p.x = -0.02; if (p.y < -0.02) p.y = 1.02; if (p.y > 1.02) p.y = -0.02; p.g *= Math.exp(-dt * (0.7 + p.k * 0.9));
    }
    const tw = 0.20 + p.k * 0.25 + 0.16 * Math.sin(t * 1.4 + p.k * 60), s = (5 + p.z * 7) * (1 + p.g * 1.5); x.globalAlpha = Math.min(1, tw + p.g); x.drawImage(dots[Math.floor(p.k * 2.99)], p.x * G.w - s / 2, p.y * G.h - s / 2, s, s);
  }
  x.globalAlpha = 1;
}
/* somebody is out there. You only see her because the water lights up round her. */
const her = new Image(); her.src = 'img/a-turtle.webp'; const E = { x: -0.25 };
function pass(dt, t) { if (!her.complete || !her.naturalWidth) return; const w = Math.min(560, G.w * (phone ? 0.72 : 0.36)), h = w * 0.7; E.x += dt * (phone ? 0.075 : 0.05); if (E.x > 1.3) E.x = -0.45; const X = E.x * G.w, Y = G.h * (phone ? 0.27 : 0.36) + Math.sin(t * 0.5) * G.h * 0.05, fl = Math.sin(t * 2.2) * h * 0.22; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 0.30; x.save(); x.translate(X, Y); x.rotate(Math.cos(t * 0.5) * 0.06); x.drawImage(her, -w / 2, -h / 2, w, h); x.restore(); x.globalAlpha = 1; if (dt) for (const [a, b, R] of [[0.42, -0.06, 0.12], [0.16, -0.20, 0.12], [-0.10, -0.24, 0.12], [-0.34, -0.12, 0.12], [-0.44, 0.02, 0.08], [0.10, 0.16, 0.12], [-0.14, 0.24 + fl / h, 0.10], [-0.30, 0.34 + fl / h, 0.09]]) stir(X + a * w, Y + b * h, 5, -1.5, R * w, 0.16); }
const tick = (t) => { const dt = Math.min(0.04, (t - G.last) / 1000); G.last = t; paint(dt); G.raf = G.seen && !document.hidden ? requestAnimationFrame(tick) : 0; };
const wake = () => { if (!G.raf && G.seen && !document.hidden && !reduced) { G.last = performance.now(); G.raf = requestAnimationFrame(tick); } };
function stir(X, Y, dx, dy, R = phone ? 80 : 120, k = 1) {
  for (const p of P) { const ax = p.x * G.w - X, ay = p.y * G.h - Y, d2 = ax * ax + ay * ay; if (d2 > R * R) continue; const f = 1 - Math.sqrt(d2) / R; p.g = Math.min(1.1, p.g + f * 0.5 * k); p.vx += dx * f * 9 - ay * f * dx * 0.02; p.vy += dy * f * 9 + ax * f * dx * 0.02; }
  if (reduced) paint(0);
}
const hero = $('.glow');
const mv = (e) => { const r = c.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top; if (G.px) { const dx = clamp(X - G.px.x, -60, 60), dy = clamp(Y - G.px.y, -60, 60); if (Math.abs(dx) + Math.abs(dy) > 1) stir(X, Y, dx, dy); } G.px = { x: X, y: Y }; };
hero.addEventListener('pointermove', mv, { passive: true }); hero.addEventListener('pointerdown', (e) => { G.px = null; mv(e); stir(G.px.x, G.px.y, 14, -8, 190, 2); });
const wave = () => {
  if (reduced) { stir(G.w * 0.6, G.h * 0.5, 2, 0, G.w * 0.5, 2); return; }
  const t0 = performance.now(), go = (t) => { const k = (t - t0) / 1500; if (k > 1) return; stir(k * G.w * 1.1, G.h * (0.5 + 0.3 * Math.sin(k * 8)), 24, Math.cos(k * 8) * 18, 170); requestAnimationFrame(go); }; requestAnimationFrame(go);
};
$('#stir').addEventListener('click', () => { plop(0.8); wave(); }); onShake(wave);
let sy = scrollY; addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; if (G.seen) for (let i = 0; i < 3; i++) stir(Math.random() * G.w, Math.random() * G.h, 0, clamp(-d, -30, 30), 130, 0.6); }, { passive: true });
size(); new ResizeObserver(size).observe(c); new IntersectionObserver((e) => { G.seen = e[0].isIntersecting; wake(); }).observe(c); document.addEventListener('visibilitychange', wake); wake(); setTimeout(() => { if (!reduced) wave(); }, 500);

/* the torch: what it touches, you can see */
const tor = $('.torch'), L = { x: 0.64, y: 0.5, tx: 0.64, ty: 0.5, raf: 0, seen: false, held: 0 };
const put = (a, b) => { tor.style.setProperty('--x', (a * 100).toFixed(2) + '%'); tor.style.setProperty('--y', (b * 100).toFixed(2) + '%'); };
const beam = (t) => { if (t > L.held) { L.tx = 0.62 + Math.sin(t / 1700) * 0.26; L.ty = 0.5 + Math.sin(t / 1100) * 0.24; } L.x = lerp(L.x, L.tx, 0.09); L.y = lerp(L.y, L.ty, 0.09); put(L.x, L.y); L.raf = L.seen && !document.hidden ? requestAnimationFrame(beam) : 0; };
const aim = (e) => { const r = tor.getBoundingClientRect(); L.tx = (e.clientX - r.left) / r.width; L.ty = (e.clientY - r.top) / r.height; L.held = performance.now() + 2500; if (reduced) put(L.tx, L.ty); };
const shine = () => { if (!reduced && !L.raf && L.seen && !document.hidden) L.raf = requestAnimationFrame(beam); };
tor.addEventListener('pointermove', aim, { passive: true }); tor.addEventListener('pointerdown', aim); new IntersectionObserver((e) => { L.seen = e[0].isIntersecting; shine(); }).observe(tor); document.addEventListener('visibilitychange', shine);

/* the bay at eight in the evening, with somebody in it already */
const bay = tank($('#night-bay'), { line: phone ? 0.62 : 0.56, sky: ['#0c1538', '#3550a0'], sea: ['#12718c', '#062a48'], floats: [{ sel: '.swimmer', sink: 0.60 }], draw(q, S, W, y) { const X = S.w * (phone ? 0.28 : 0.24); q.fillStyle = 'rgba(255,244,207,.75)'; for (let i = 0; i < 9; i++) { const Y = y(X / S.w) + 16 + i * i * 3.4, w = (70 - i * 4) * (0.6 + 0.4 * Math.sin(W.t * 2 + i * 1.7)); q.globalAlpha = 0.7 - i * 0.07; q.fillRect(X - w, Y, w * 2, 4); } q.globalAlpha = 1; } }); bay.back = (q, S) => { const X = S.w * (phone ? 0.28 : 0.24), Y = S.h * (phone ? 0.20 : 0.22), R = phone ? 44 : 74; q.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 60; i++) q.fillRect((i * 137.5 * 7.3) % S.w, (i * 61.8 * 3.1) % (S.h * 0.42), i % 3 ? 2 : 3, i % 3 ? 2 : 3); q.fillStyle = '#fff4cf'; q.beginPath(); q.arc(X, Y, R, 0, 7); q.fill(); }; bay.paint();

/* sharks doing laps of whoever is asleep */
const bag = $('.sleep'), laps = $$('.lap'), Q = { raf: 0, seen: false, a: 0.6, v: 0.35, last: 0 };
function lap(t) {
  const dt = Math.min(0.04, (t - Q.last) / 1000); Q.last = t; Q.v += (0.35 - Q.v) * dt; Q.a += Q.v * dt; const w = bag.clientWidth, h = bag.clientHeight;
  laps.forEach((el, i) => {
    const a = Q.a + i * 2.1, X = Math.cos(a), Z = Math.sin(a), s = 0.62 + (Z + 1) * 0.26, turn = (Z > 0 ? -1 : 1) * Math.max(0.35, Math.min(1, Math.abs(Z) * 2));
    el.style.transform = `translate(${(w * 0.5 + X * w * 0.40 - el.offsetWidth / 2).toFixed(1)}px,${(h * (phone ? 0.24 : 0.42) + Z * h * (phone ? 0.10 : 0.22) - el.offsetHeight / 2).toFixed(1)}px) scale(${(turn * s).toFixed(3)},${s.toFixed(3)})`; el.style.zIndex = Z > 0 ? 2 : 0; el.style.opacity = (0.45 + (Z + 1) * 0.275).toFixed(2);
  });
  Q.raf = Q.seen && !document.hidden && !reduced ? requestAnimationFrame(lap) : 0;
}
const swim = () => { if (!Q.raf && Q.seen && !document.hidden) { Q.last = performance.now(); Q.raf = requestAnimationFrame(lap); } };
new IntersectionObserver((e) => { Q.seen = e[0].isIntersecting; swim(); }).observe(bag); document.addEventListener('visibilitychange', swim); bag.addEventListener('pointerdown', (e) => { if (e.target.closest('a')) return; Q.v = 2.6; plop(1.5); });

/* booking */
const f = $('#night'), n = $('#n-many');
const say = () => { const t = NIGHTS.find((q) => q.id === new FormData(f).get('night')), k = clamp(+n.value || 1, 1, t.left); $('#n-sum').textContent = `${t.name}, ${t.when[0].toLowerCase()}${t.when.slice(1)}. ${k} ${k === 1 ? 'person' : 'people'}, ${pounds(k * t.price)}.`; n.max = t.left; return [t, k]; };
f.addEventListener('input', say); for (const a of $$('[data-night]')) a.addEventListener('click', () => { $(`[name=night][value=${a.dataset.night}]`).checked = true; say(); }); say();
form(f, (v) => {
  const [t, k] = say(), m = $('#n-many-e'); if (+n.value > t.left || +n.value < 1) { m.textContent = +n.value < 1 ? 'Somebody has to come.' : `Only ${t.left} places left on that one.`; n.setAttribute('aria-invalid', true); n.focus(); return ''; }
  return `Saved, ${v.name.split(' ')[0]}. ${k} for ${t.name.toLowerCase()}. The night keeper will write with a date and what to wear. This is a demo, so nothing has been sent.`;
});
