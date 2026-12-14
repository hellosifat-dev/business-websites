// Everyone, at the depth they live. Scrolling swims them past, a push sends them off, the filters empty the water.
import { $, $$, reduced, phone, clamp, lerp, plop, onShake } from './core.js';
const list = $$('.beast'), gauge = $('#depth'), needle = $('.gauge i'), count = $('#count'), B = list.map((el) => ({ el, pic: $('.swim', el), x: 0, y: 0, vx: 0, vy: 0, r: 0, dir: +el.dataset.face, depth: +el.dataset.depth, seen: false, drag: null, t: Math.random() * 9, away: 0 }));
let raf = 0, last = 0;
const io = new IntersectionObserver((es) => { for (const e of es) B.find((b) => b.el === e.target).seen = e.isIntersecting; wake(); }, { rootMargin: '10% 0px' }); for (const b of B) io.observe(b.el);
function tick(t) {
  const dt = Math.min(0.04, (t - last) / 1000); last = t; let any = false;
  for (const b of B) { if (!b.seen) continue; any = true; b.t += dt; const r = b.el.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (innerHeight + r.height)) - 0.5, home = p * b.dir * (phone ? 50 : innerWidth * 0.13), hy = Math.sin(b.t * 1.1) * 8;
    if (b.drag) { b.vx = lerp(b.vx, (b.drag.x - b.x) / Math.max(dt, 0.008), 0.3); b.vy = lerp(b.vy, (b.drag.y - b.y) / Math.max(dt, 0.008), 0.3); b.x = b.drag.x; b.y = b.drag.y; } else if (b.away) { b.vx += b.dir * 2600 * dt; b.x += b.vx * dt; if (Math.abs(b.x) > innerWidth * 0.95) { b.x = -b.dir * innerWidth * 0.9; b.vx = b.dir * 420; b.away = 0; } } else { b.vx += ((home - b.x) * 7 - b.vx * 2.6) * dt; b.vy += ((hy - b.y) * 9 - b.vy * 2.8) * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
    b.r = lerp(b.r, clamp(b.vy * 0.03 * b.dir, -22, 22), 0.1); b.pic.style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px) rotate(${b.r.toFixed(2)}deg)`; }
  raf = any && !document.hidden ? requestAnimationFrame(tick) : 0;
}
function wake() { if (!raf && !reduced && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } }
document.addEventListener('visibilitychange', wake);
for (const b of B) { b.pic.addEventListener('pointerdown', (e) => { b.drag = { ox: e.clientX - b.x, oy: e.clientY - b.y, x: b.x, y: b.y, m: 0 }; b.pic.setPointerCapture(e.pointerId); }); b.pic.addEventListener('pointermove', (e) => { if (!b.drag) return; b.drag.m += Math.abs(e.movementX) + Math.abs(e.movementY); b.drag.x = e.clientX - b.drag.ox; b.drag.y = e.clientY - b.drag.oy; }); for (const n of ['pointerup', 'pointercancel']) b.pic.addEventListener(n, () => { if (!b.drag) return; if (n === 'pointerup' && (b.drag.m < 6 || Math.abs(b.vx) > 900)) { if (!reduced) { b.away = 1; b.vx = b.dir * Math.max(300, Math.abs(b.vx) * 0.6); } plop(0.9); } b.drag = null; }); }
onShake(() => { for (const b of B) if (b.seen) b.away = 1; });

/* the gauge runs down the page with you */
const read = () => { let d = 0, mid = innerHeight * 0.5, a = null, z = null; for (const b of B) { if (b.el.hidden) continue; const r = b.el.getBoundingClientRect(), c = r.top + r.height / 2; if (c <= mid) a = { c, d: b.depth }; else { z = { c, d: b.depth }; break; } } if (a && z) d = lerp(a.d, z.d, (mid - a.c) / (z.c - a.c)); else if (a) d = a.d; else if (z) d = z.d * clamp(1 - (z.c - mid) / (innerHeight * 0.9)); gauge.textContent = Math.round(d); needle.style.transform = `translateY(${(Math.sqrt(d / 900) * (phone ? 0 : 1) * 100).toFixed(1)}cqh)`; };
addEventListener('scroll', read, { passive: true }); addEventListener('resize', read);

/* filters */
const f = $('#filter'); f.addEventListener('submit', (e) => e.preventDefault()); f.addEventListener('change', () => { const v = new FormData(f), zone = v.get('zone'), only = v.getAll('only'); let n = 0; for (const b of B) { const d = b.el.dataset, ok = (zone === 'all' || d.zone === zone) && only.every((o) => (o === 'touch' ? d.touch === '1' : d.awake === o)); b.el.hidden = !ok; if (ok) { n++; b.x = -b.dir * innerWidth * (0.4 + n * 0.08); b.vx = 0; } } $('#none').hidden = n > 0; count.textContent = n === 1 ? '1 kind of animal' : `${n} kinds of animal`; plop(0.6 + n * 0.05); read(); wake(); });
$('#clear').addEventListener('click', () => { f.reset(); f.dispatchEvent(new Event('change')); }); read();
