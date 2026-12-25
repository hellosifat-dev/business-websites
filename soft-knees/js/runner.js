// The page is the course. Anything marked data-plat is something to run along; scrolling says how far we have got.
// data-plat="group" joins several into one stretch. data-solo hands the runner over to a stage inside that section.
import { Figure, Stage, POSES, gait, pace, step, take, blend, keys, clamp, mix, smooth, hasGL } from './rig.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IDLES = { sit: [[0, 'stand'], [.14, 'crouch'], [.24, 'sit'], [.82, 'sit'], [.92, 'crouch'], [1, 'stand']], wave: [[0, 'stand'], [.2, 'wave'], [.8, 'wave'], [1, 'stand']], hand: [[0, 'stand'], [.16, 'crouch'], [.34, 'hand'], [.7, 'hand'], [.88, 'crouch'], [1, 'stand']] };
let groups = [], cur = null, stage, fig, canvas, raf = 0, last = 0, unit = 100, H = 172;
// s.mode: run | air | hide. x, y are document pixels of the point the runner stands on.
const s = { g: 0, p: 0, x: 0, y: 0, v: 0, ph: 0, mode: 'hide', idle: 0, act: null, actT: 0, tx: null, until: 0, ready: false };
const on = {}; // callbacks by solo name
export const onSolo = (name, enter, leave) => { on[name] = { enter, leave }; };
export const runner = s;
const docTop = (r) => r.top + scrollY;

function measure() {
  const by = new Map(); H = innerWidth < 760 ? 118 : clamp(innerHeight * .2, 140, 190); unit = H / 1.74;
  for (const el of document.querySelectorAll('[data-plat]')) {
    const r = el.getBoundingClientRect(); if (!r.width) continue; const k = el.dataset.plat ? el.dataset.plat + Math.round((docTop(r) + r.height) / 40) : 'p' + by.size; // things on one floor belong together
    if (!by.has(k)) by.set(k, []);
    const cut = r.width * (+el.dataset.cut || 0);
    by.get(k).push({ el, x0: Math.max(6, r.left + cut), x1: Math.min(innerWidth - 6, r.right - cut), y: docTop(r) + (+el.dataset.in || 0) });
  }
  groups = [...by.values()].map((ps) => { ps = ps.filter((p) => p.x1 - p.x0 > 30).sort((a, b) => a.x0 - b.x0); const e = ps[0]?.el; return ps.length && { ps, y: Math.min(...ps.map((p) => p.y)), dir: e.dataset.dir === 'l' ? -1 : 1, solo: e.dataset.solo || '', stop: +e.dataset.stop || 0 }; }).filter(Boolean).sort((a, b) => a.y - b.y);
  clear();
  if (stage) { stage.unit = unit; stage.ox = unit * 1.75; stage.oy = unit * 2.35; stage.size(unit * 3.5, unit * 3.2); }
  s.put = null; if (s.ready && s.mode !== 'air') { const g = groups[s.g]; if (g) { const p = g.ps[Math.min(s.p, g.ps.length - 1)]; s.y = p.y; s.x = clamp(s.x, p.x0, p.x1); } }
}
/** Where to stand: as near as possible to the place the page asks for, with no words behind. */
function clear() {
  const T = [], w = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT), q = document.createRange();
  while (w.nextNode()) { const n = w.currentNode; if (!n.data.trim()) continue; const b = n.parentElement.closest('.btn,button'), hv = b ? 3 : n.parentElement.closest('h1') ? .08 : 1; q.selectNodeContents(n); for (const r of b ? [b.getBoundingClientRect()] : q.getClientRects()) if (r.width) T.push([r.left, docTop(r), r.right, docTop(r) + r.height, hv]); }
  for (const e of document.querySelectorAll('main input,main select')) { const r = e.getBoundingClientRect(); if (r.width) T.push([r.left, docTop(r), r.right, docTop(r) + r.height, 3]); }
  groups.forEach((G, i) => { const a = G.ps[0].x0 + H * .22, z = G.ps[G.ps.length - 1].x1 - H * .22, want = G.stop || (i ? .9 : .86); let best = 1e9, at = want; G.spots = [];
    for (let k = .04; k <= .97; k += .03) { const x = G.dir > 0 ? mix(a, z, k) : mix(z, a, k), P = G.ps[platAt(G, x)]; if (x < P.x0 + H * .2 || x > P.x1 - H * .2) continue; let c = Math.abs(k - want) * .12;
      for (const t of T) { const ox = Math.min(t[2], x + H * .25) - Math.max(t[0], x - H * .25), oy = Math.min(t[3], P.y - 3) - Math.max(t[1], P.y - H * 1.03); if (ox > 0 && oy > 0) c += (.2 + ox * oy / (H * H)) * t[4]; }
      G.spots.push([x, c - Math.abs(k - want) * .12]); if (c < best) { best = c; at = k; } }
    G.stop = at; });
}
/** Which stretch, and how far along it. */
function goal() {
  const line = scrollY + innerHeight * .74; let g = 0; while (g < groups.length - 1 && groups[g + 1].y < line) g++;
  const G = groups[g], next = groups[g + 1]?.y ?? G.y + innerHeight, a = G.y, b = Math.min(next, a + innerHeight * .62), t = g === 0 && scrollY < 40 ? (G.stop || .86) : clamp((line - a) / (b - a || 1));
  const x0 = G.ps[0].x0 + H * .22, x1 = G.ps[G.ps.length - 1].x1 - H * .22, k = g === 0 ? mix(G.stop || .86, 1, clamp(scrollY / 260)) : mix(.08, G.stop || .9, smooth(t)); return { g, x: beside(G, G.dir > 0 ? mix(x0, x1, k) : mix(x1, x0, k)) };
}
/** Passing in front of words is fine, stopping there is not: the nearest clear spot instead. */
function beside(G, x) { let near = null, free = null; for (const q of G.spots || []) { const d = Math.abs(q[0] - x); if (!near || d < Math.abs(near[0] - x)) near = q; if (q[1] < .19 && (!free || d < Math.abs(free[0] - x))) free = q; } return near && near[1] >= .19 && free ? free[0] : x; }
const platAt = (G, x) => { let b = 0, d = 1e9; G.ps.forEach((p, i) => { const q = x < p.x0 ? p.x0 - x : x > p.x1 ? x - p.x1 : 0; if (q < d) { d = q; b = i; } }); return b; };
const air = { t: 0, dur: 1, x0: 0, y0: 0, x1: 0, y1: 0, arc: 0, kind: 'leap', g: 0, p: 0 };
const TRACK = {
  leap: [[0, 'push'], [.3, 'fly'], [.62, 'tuck'], [.84, 'reach'], [1, 'soft']],
  drop: [[0, 'push2'], [.25, 'tuck'], [.7, 'reach'], [1, 'crouch']],
  up: [[0, 'push2'], [.34, 'hang'], [.46, 'cat'], [.7, 'mantle'], [1, 'crouch']],
  vault: [[0, 'push'], [.24, 'dive'], [.5, 'plant'], [.74, 'shoot'], [1, 'soft']],
};
function jump(g, p, x) {
  const P = groups[g].ps[p]; x = clamp(x, P.x0 + 14, P.x1 - 14); const dy = P.y - s.y, dx = x - s.x, d = Math.hypot(dx, dy);
  Object.assign(air, { t: 0, x0: s.x, y0: s.y, x1: x, y1: P.y, g, p, kind: dy < -H * .55 ? 'up' : dy > H * .6 ? 'drop' : 'leap', arc: clamp(d * .16, H * .16, H * .6), dur: clamp(.42 + d / 1500, .42, 1.05) });
  if (air.kind === 'up') air.dur = clamp(.8 + -dy / 1400, .8, 1.3); if (Math.abs(dx) > 4) fig.face = Math.sign(dx); s.mode = 'air'; s.act = null; s.v = 0;
}
const cP = {}, cQ = {}, cR = {}, was = {}, sum = {}; let soft = 0, kindWas = '';
/** One movement runs into the next: the last pose of the old one fades out over a tenth of a second. */
function ease(p, dt) {
  const k = s.mode === 'air' ? air.kind : s.roll ? 'roll' : s.act || 'run'; if (k !== kindWas) { if (kindWas) { blend(sum, sum, 0, was); while (was.lean - p.lean > 180) was.lean -= 360; while (was.lean - p.lean < -180) was.lean += 360; soft = 1; } kindWas = k; }
  soft = Math.max(0, soft - dt / .16); return blend(p, soft ? was : p, smooth(soft), sum);
}
const D = { x: 0, y: 0 };
/** One frame. Returns true while something moves. */
function tick(dt, now) {
  const G = groups[s.g]; if (!G) return false; let tgt = goal();
  if (s.tx && now < s.until) tgt = s.tx; else s.tx = null;
  if (still) { // no running about: she is simply there when you arrive
    if (s.put === tgt.g && s.mode === 'hide') return false; const T = groups[tgt.g]; if (s.mode === 'hide') { on[G.solo]?.leave?.(); s.mode = 'run'; }
    if (s.put !== tgt.g) { s.put = s.g = tgt.g; s.p = platAt(T, mix(T.ps[0].x0, T.ps[T.ps.length - 1].x1, .8)); s.x = clamp(mix(T.ps[0].x0, T.ps[T.ps.length - 1].x1, T.stop || .8), T.ps[s.p].x0 + H * .2, T.ps[s.p].x1 - H * .2); if (T.solo && on[T.solo]) { s.mode = 'hide'; canvas.style.visibility = 'hidden'; on[T.solo].enter(s.x, 1); return false; } }
    s.y = T.ps[s.p].y; canvas.style.visibility = 'visible'; fig.face = fig.turn = T.dir; fig.pose(gait(0, 0, cP)); fig.place(0, 0, 'low'); show(s.x, s.y); return false;
  }
  const far = Math.abs(s.y - (scrollY + innerHeight * .5)) > innerHeight * 1.15;
  if (s.mode === 'hide') {
    if (tgt.g === s.g && groups[s.g].solo) return false;
    on[G.solo]?.leave?.(); s.mode = 'run'; canvas.style.visibility = 'visible';
  }
  if (far && s.mode !== 'air' && tgt.g !== s.g) { // lost sight of each other: arrive from above
    const T = groups[tgt.g], p = platAt(T, tgt.x); s.x = clamp(tgt.x - T.dir * H * 1.5, T.ps[p].x0 + 20, T.ps[p].x1 - 20); s.y = Math.max(scrollY - H * .6, T.ps[p].y - innerHeight * .7); jump(tgt.g, p, tgt.x);
  }
  if (s.roll) { // a big drop is rolled out, shoulder to hip
    s.roll += dt / 1.15; const u = clamp(s.roll); s.x += fig.face * H * 1.25 * dt / 1.15; fig.turn = fig.face; const p = take('roll', u, cR); if (u >= 1) { s.roll = 0; s.v = fig.face * H; s.land = 0; }
    fig.pose(ease(p, dt)); fig.place(0, 0, 'low'); show(s.x, s.y); return true;
  }
  if (s.mode === 'run') {
    const P = G.ps[s.p];
    if (tgt.g !== s.g) { const T = groups[tgt.g]; jump(tgt.g, platAt(T, T.solo ? tgt.x : mix(s.x, tgt.x, .35)), T.solo ? tgt.x : mix(s.x, tgt.x, .35)); }
    else {
      const np = platAt(G, tgt.x), want = np === s.p ? clamp(tgt.x, P.x0 + 8, P.x1 - 8) : np > s.p ? P.x1 - 10 : P.x0 + 10, dx = want - s.x, vmax = H * 3.5;
      const v = clamp(dx * 5, -vmax, vmax); s.v += (v - s.v) * (1 - Math.exp(-dt * 11)); if (Math.abs(dx) < 2.5 && Math.abs(s.v) < 26) s.v = 0; s.x += s.v * dt; s.ph += Math.abs(s.v) * dt / unit * step(Math.abs(s.v) / unit);
      if (Math.abs(s.v) > 12) { fig.face = Math.sign(s.v); s.idle = 0; s.act = null; }
      if (np !== s.p && Math.abs(want - s.x) < 26) { const Q = G.ps[np > s.p ? s.p + 1 : s.p - 1]; jump(s.g, np > s.p ? s.p + 1 : s.p - 1, np > s.p ? Q.x0 + H * .24 : Q.x1 - H * .24); }
      else {
        // something standing on the ledge: over it
        for (const h of P.hurdles ||= [...P.el.querySelectorAll('[data-hurdle]')]) { const r = h.getBoundingClientRect(), a = r.left, b = r.right, dir = Math.sign(s.v); if (!dir) continue; const edge = dir > 0 ? a : b, beyond = dir > 0 ? b : a; if ((edge - s.x) * dir > 0 && (edge - s.x) * dir < H * .34 && (want - beyond) * dir > H * .2) { jump(s.g, s.p, beyond + dir * H * .42); Object.assign(air, { kind: 'vault', arc: r.height + H * .12, dur: .62 }); break; } }
      }
    }
  }
  D.x = s.x; D.y = s.y;
  fig.turn += (fig.face - fig.turn) * (1 - Math.exp(-dt * 13));
  if (s.mode === 'air') {
    air.t += dt / air.dur; const t = clamp(air.t), e = air.kind === 'drop' ? t : t;
    if (t >= 1) { s.mode = 'run'; s.x = air.x1; s.y = air.y1; s.g = air.g; s.p = air.p; s.land = .34; const G1 = groups[air.g]; if (air.kind === 'drop' && !G1.solo && (goal().x - air.x1) * fig.face > H * 1.5 && G1.ps[air.p].x1 - G1.ps[air.p].x0 > H * 2) { s.roll = .001; s.land = 0; } s.v = fig.face * (air.kind === 'leap' || air.kind === 'vault' ? H * 1.6 : 0); if (groups[s.g].solo && on[groups[s.g].solo]) { s.mode = 'hide'; canvas.style.visibility = 'hidden'; on[groups[s.g].solo].enter(s.x, fig.face); return true; } }
    fig.pose(ease(air.kind === 'leap' ? take('leap', mix(.09, .64, t), cP) : keys(TRACK[air.kind], t, cP), dt));
    if (air.kind === 'up') { // catch the edge, then over it
      const c = .42, wall = air.x1 - fig.face * H * .16; D.y = t < c ? mix(air.y0, air.y1, 1 - (1 - t / c) ** 2) : air.y1; D.x = t < c ? mix(air.x0, wall, t / c) : mix(wall, air.x1, smooth((t - c) / (1 - c)));
      fig.place(0, 0, 'low'); const lx = fig.root.position.x, ly = fig.root.position.y; fig.place(0, 0, 'hands'); const k = t < c ? smooth(clamp(t / c * 1.4)) : 1 - smooth(clamp((t - .62) / .3)); fig.root.position.x = mix(lx, fig.root.position.x, k); fig.root.position.y = mix(ly, fig.root.position.y, k); fig.root.updateMatrixWorld(true);
    } else {
      D.x = mix(air.x0, air.x1, e); const dy = air.y1 - air.y0, lift = air.arc * 4 * t * (1 - t); D.y = air.y0 + (dy > 0 ? dy * t * t * (2 - t) * 1 : dy * t) - lift; // falls gather speed
      if (air.kind === 'vault') { const k = smooth(clamp(1 - Math.abs(t - .5) / .34)); fig.place(0, 0, 'low'); const ly = fig.root.position.y, lx = fig.root.position.x; fig.place(0, 0, 'hands'); fig.root.position.set(mix(lx, fig.root.position.x, k), mix(ly, fig.root.position.y, k), 0); fig.root.updateMatrixWorld(true); }
      else fig.place(0, 0, 'low');
    }
    show(D.x, D.y); return true;
  }
  const amt = Math.abs(s.v) > 3 ? pace(Math.abs(s.v) / unit) : 0; let p = gait(s.ph, amt, cP), busy = amt > 0; let by = 'low';
  if (s.land > 0) { s.land -= dt; const k = clamp(s.land / .34); blend(p, POSES.crouch, smooth(k) * .9, p); busy = true; }
  if (!amt && !still) {
    s.idle += dt; const br = Math.sin(now / 620); p.spine += br * 1.6; p.aN += br * 2; p.aF += br * 2; p.kN += 2 + br * 1.5; p.kF += 2 + br * 1.5; p.head += Math.sin(now / 2300) * 7;
    if (s.idle > 5 && !s.act) { s.act = s.next || ['sit', 'hand', 'wave'][Math.random() * 3 | 0]; s.next = null; s.actT = 0; }
    if (s.act) { s.actT += dt / (s.act === 'sit' ? 7 : 3.2); keys(IDLES[s.act], clamp(s.actT), cQ); if (s.act === 'wave' && s.actT > .18 && s.actT < .82) cQ.aN += Math.sin(now / 95) * 16; if (s.act === 'hand') { cQ.hN += Math.sin(now / 300) * 5; cQ.hF -= Math.sin(now / 340) * 6; } p = cQ; if (s.actT >= 1) { s.act = null; s.idle = 0; } busy = true; }
  }
  fig.pose(ease(p, dt)); fig.place(0, 0, by); show(D.x, D.y); return busy || Math.abs(fig.face - fig.turn) > .01;
}
let seen = -1;
function show(x, y) { canvas.style.transform = `translate3d(${(x - stage.ox).toFixed(1)}px,${(y - stage.oy).toFixed(1)}px,0)`; stage.draw(); }
let slow = 0;
function frame(now) {
  raf = 0; const raw = (now - last) / 1000; const dt = Math.min(.04, raw || .016); last = now;
  if (document.hidden) return; const off = s.mode === 'run' && s.y - H * 2 > scrollY + innerHeight;
  const busy = tick(dt, now); s.busy = busy; if (off && !busy) return;
  if (s.mode === 'hide') return; // the next scroll wakes us
  if (busy || still) { if (busy) raf = requestAnimationFrame(frame); } else { clearTimeout(slow); slow = setTimeout(() => { raf ||= requestAnimationFrame(frame); }, 46); } // breathing needs few frames
}
export const wake = () => { if (s.ready && !raf) { last = performance.now() - 16; raf = requestAnimationFrame(frame); } };
/** Sends the runner to a point on the page for a while. */
export function send(x, y, ms = 2600) { if (!s.ready) return; let g = 0, b = 1e9; groups.forEach((G, i) => { for (const p of G.ps) { const d = Math.abs(p.y - y) + (x < p.x0 ? p.x0 - x : x > p.x1 ? x - p.x1 : 0) * 1.4; if (d < b) { b = d; g = i; } } }); s.tx = { g, x }; s.until = performance.now() + ms; wake(); }
export function start({ from = -1, delay = 0, look } = {}) {
  if (!hasGL() || !document.querySelector('[data-plat]')) return false;
  canvas = document.createElement('canvas'); canvas.className = 'runner'; canvas.setAttribute('aria-hidden', 'true'); document.body.append(canvas);
  stage = new Stage(canvas, { own: true }); stage.cast = [.07, .05, .32]; fig = new Figure(look); stage.add(fig.root); measure();
  const t = goal(), G = groups[t.g]; s.g = t.g; s.ready = true; s.mode = 'run';
  if (still) { s.x = t.x; s.p = platAt(G, t.x); s.y = G.ps[s.p].y; }
  else { const p = G.dir > 0 ? 0 : G.ps.length - 1; s.p = p; s.y = G.ps[p].y; s.x = G.dir > 0 ? G.ps[p].x0 : G.ps[p].x1; const ex = G.dir > 0 ? -H : innerWidth + H; canvas.style.visibility = 'hidden'; setTimeout(() => { const tx = s.x; s.x = ex; s.y = G.ps[p].y + (from < 0 ? H * .1 : 0); canvas.style.visibility = 'visible'; jump(t.g, p, tx + G.dir * H * .5); air.arc = H * .5; wake(); }, delay); }
  let rt = 0; const re = () => { clearTimeout(rt); rt = setTimeout(() => { measure(); wake(); }, 120); };
  addEventListener('resize', re); addEventListener('scroll', wake, { passive: true }); addEventListener('stage-ready', wake); document.addEventListener('visibilitychange', wake); document.fonts?.ready.then(re); new ResizeObserver(re).observe(document.body);
  if (still) wake(); return true;
}
export const remeasure = () => { measure(); wake(); };
