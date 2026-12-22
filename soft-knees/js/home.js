// Home: the towers, the strip of moves, the class finder, the climbing wall, the length and the foam pit.
import { $, $$, reduced, REEL, esc, store, loop, boot, onSolo, send, runner, remeasure, wake } from './core.js';
import { Figure, Stage, POSES, gait, blend, keys, clamp, mix, smooth, THREE, hasGL } from './rig.js';
import { MOVES, setMove } from './moves.js';
import { strip } from './strip.js';
import { crag } from './climb.js';
import { pic, boxArt, tiles, shade, speckle, foam } from './stuff.js';
import { DEPTHS, CLASSES, DAYS, COACHES, VOICES, clock, agesText } from './data.js';

/* ---------- what people said ---------- */
$('#boards').innerHTML = VOICES.map((v) => `<figure class="kb" data-plat="boards" data-cut=".2" data-in="2"><blockquote>${v.q}</blockquote><figcaption>${v.by}</figcaption></figure>`).join('');
$$('.kb').forEach((k) => { // push a board and it rocks back
  let a = 0, v = 0, id = null, x0 = 0, raf = 0; const go = () => { raf = 0; if (id === null) { v += -a * .05; v *= .93; a += v; } k.style.transform = `rotate(${a.toFixed(2)}deg)`; if (id !== null || Math.abs(a) + Math.abs(v) > .03) raf = requestAnimationFrame(go); }; const up = () => { raf ||= requestAnimationFrame(go); };
  if (reduced) return; k.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { v += 1.6; up(); return; } id = e.pointerId; x0 = e.clientX; k.setPointerCapture(id); up(); }); k.addEventListener('pointermove', (e) => { if (id === e.pointerId) a = clamp((e.clientX - x0) / 12, -13, 13); }); const end = () => { id = null; up(); }; k.addEventListener('pointerup', end); k.addEventListener('pointercancel', end);
});

/* ---------- the runner crosses the towers ---------- */
$('.towers').addEventListener('pointerdown', (e) => { const t = e.target.closest('.tw'); if (!t) return; const r = t.getBoundingClientRect(); send(clamp(e.clientX, r.left + 20, r.right - 20), r.top + scrollY, 3200); });

/* ---------- four moves ---------- */
const mvBox = $('#mv-stage'), ST = hasGL() ? strip(mvBox, $('#mv'), { onU: (u) => mvBox.setAttribute('aria-valuenow', Math.round(u * 100)) }) : null;
const pickMove = (id) => { const m = MOVES.find((x) => x.id === id); $$('.mv-tabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === id)); $('#mv-line').textContent = m.line; $('#mv-tell').textContent = m.tell; ST?.set(id); };
$('.mv-tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pickMove(b.dataset.m); });
pickMove('land'); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { ST?.play(); o.disconnect(); } }, { threshold: .55 }).observe(mvBox);

/* ---------- how deep ---------- */
const CONC = speckle(300, 5200, 'rgba(2,24,32,.20)', 'rgba(190,225,225,.11)', 3.4); document.documentElement.style.setProperty('--eva', `url(${speckle(240, 9000, 'rgba(30,14,0,.07)', 'rgba(255,255,255,.12)')})`);
const slope = $('#slope'), you = { x: .16, w: .16, z: 0, age: 9, ph: 0, face: 1 };
const prof = (x) => { const a = .46, b = .61, c = .77; return x < .3 ? a : x < .37 ? mix(a, b, smooth((x - .3) / .07)) : x < .63 ? b : x < .71 ? mix(b, c, smooth((x - .63) / .08)) : c; };
function drawSlope() { const r = slope.getBoundingClientRect(), W = r.width, H = r.height; let d = `M0 ${H}V${prof(0) * H}`; for (let i = 1; i <= 80; i++) d += `L${(i / 80 * W).toFixed(1)} ${(prof(i / 80) * H).toFixed(1)}`; const s = $('#slope-svg'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); const edge = d.slice(d.indexOf('V') + 1); s.innerHTML = `<defs><pattern id="conc" width="300" height="300" patternUnits="userSpaceOnUse"><image href="${CONC}" width="300" height="300"/></pattern><linearGradient id="deep" x2="0" y2="1"><stop offset=".45" stop-color="#1b5a6b"/><stop offset="1" stop-color="#0a3440"/></linearGradient></defs><path d="${d}V${H}z" fill="url(#deep)"/><path d="${d}V${H}z" fill="url(#conc)"/><path d="M0 ${edge}" fill="none" stroke="#04222b" stroke-opacity=".28" stroke-width="22" transform="translate(0 12)"/><path d="M0 ${edge}" fill="none" stroke="#6f8f92" stroke-width="13" transform="translate(0 6)"/><path d="M0 ${edge}" fill="none" stroke="#dfeeea" stroke-width="12" stroke-dasharray="42 2" transform="translate(0 5)"/><path d="M0 ${edge}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="39 5" stroke-dashoffset="-1.5" transform="translate(0 1.5)"/>` + DEPTHS.map((z, i) => { const x = [.012, .385, .725][i] * W, y = prof([.16, .5, .85][i]) * H - 36 - clamp(W / 70, 13, 21) * 1.7; return `<g font-family="Dela Gothic One" font-size="${clamp(W / 70, 13, 21)}"><rect x="${x}" y="${y + 22}" width="${clamp(W / 70, 13, 21) * 3.9}" height="${clamp(W / 70, 13, 21) * 1.7}" fill="#fff" stroke="#0B0B0C" stroke-width="3"/><text x="${x + 8}" y="${y + 22 + clamp(W / 70, 13, 21) * 1.2}">${z.m}</text></g>`; }).join(''); }
let YS, YF, upYou = () => {};
const tall = (a) => a >= 18 ? (a > 65 ? .96 : 1) : mix(.58, 1, smooth(clamp((a - 3) / 15)));
if (hasGL()) {
  YS = new Stage($('#you')); YF = new Figure({ hair: 'tail', top: '#FF5233', line: '#ffffff', w: .022 }); YS.add(YF.root); YS.cast = [.07, .05, .3]; let cur = tall(9), kid = .6;
  const fit = () => { const r = slope.getBoundingClientRect(); YS.unit = r.height * .4 / 1.74; YS.ox = 0; YS.oy = 0; YS.size(r.width, r.height); drawSlope(); };
  upYou = loop(slope, (dt, n) => {
    const r = YS, d = you.w - you.x, W = r.w / r.unit, v = clamp(d * W * 4, -4.4, 4.4); if (Math.abs(d * W) > .02) { you.x += v * dt / W; you.ph += Math.abs(v) * dt * 2.7 / cur; you.face = Math.sign(v); } else you.x = you.w;
    const T = tall(you.age); cur += (T - cur) * (1 - Math.exp(-dt * 9)); const K = clamp((16 - you.age) / 13); kid += (K - kid) * (1 - Math.exp(-dt * 9)); YF.scale(cur, kid); YF.turn += (you.face - YF.turn) * (1 - Math.exp(-dt * 12));
    const amt = clamp(Math.abs(v) / 4.4), p = gait(you.ph, Math.abs(d * W) > .02 ? amt : 0, P1), still = you.x === you.w; if (you.age > 62) { p.spine += 9; p.lean += 3; p.head -= 8; } if (still) { p.spine += Math.sin(n / 600) * 1.6; if (you.hi > 0) { you.hi -= dt; blend(p, POSES.wave, smooth(clamp(you.hi * 2.4)) * smooth(clamp((1.6 - you.hi) * 4)), p); p.aN += Math.sin(n / 90) * 14 * clamp(you.hi); } }
    YF.pose(p); YF.place(you.x * W, -prof(you.x) * r.h / r.unit + .02, 'low'); YF.M.hair.uniforms.uCol.value.set(...(you.age > 58 ? [.78, .77, .75] : [.11, .086, .07])); YF.M.hair.uniforms.uInk.value.set(...(you.age > 58 ? [.04, .04, .05] : [1, 1, 1])); YF.M.hair.uniforms.uTone.value = you.age > 58 ? .05 : -.5; YS.draw(); return !still || Math.abs(T - cur) > .002 || !reduced;
  }); const P1 = {}; new ResizeObserver(() => { fit(); upYou(); }).observe(slope); fit();
} else { drawSlope(); addEventListener('resize', drawSlope); }
const A = $('#age');
function find() {
  you.age = +A.value; $('#age-out').textContent = you.age; const z = you.z, fits = CLASSES.filter((c) => you.age >= c.ages[0] && you.age <= c.ages[1]), hit = fits.filter((c) => c.depth === z).sort((a, b) => a.day - b.day || a.at - b.at);
  $$('.zones button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.z === z)); const h = $('#found-h'), L = $('#lockers'), n = hit.length, where = ['the shallow end', 'the middle', 'the deep end'][z];
  h.textContent = n ? `${n === 1 ? 'One class' : n + ' classes'} a week for a ${you.age}-year-old in ${where}` : `Nothing in ${where} for a ${you.age}-year-old yet`;
  L.innerHTML = hit.map((c) => `<li><a class="lk" href="trial.html?class=${c.id}"><b>${esc(c.name)}</b><span class="when">${DAYS[c.day]}, ${clock(c.at)}</span><span>${c.mins} minutes with ${COACHES[c.coach].name.split(' ')[0]}</span><span class="pr"><span>£${c.price}</span><span>Try it for £6</span></span></a></li>`).join('') || `<li class="none">${z === 2 && you.age < 13 ? 'The deep end starts at 13, when growth plates and good sense have had a bit longer.' : 'Start one step shallower.'} There ${fits.length === 1 ? 'is one class' : `are ${fits.length} classes`} at this age further up the slope.</li>`;
}
A.addEventListener('input', () => { find(); you.hi = 1.6; upYou(); });
$('.zones').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; you.z = +b.dataset.z; you.w = [.16, .5, .85][you.z]; you.hi = 1.6; find(); upYou(); });
find();

/* ---------- the wall ---------- */
if (hasGL()) {
  const K = crag($('#crag'), $('#cl'), $('#holds'), $('#climb-say')); onSolo('climb', (x, f) => K.enter(x, f), K.leave); window.__crag = K;
  $('.grades').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('.grades button').forEach((x) => x.setAttribute('aria-pressed', x === b)); K.light(b.dataset.c); });
  $('#climb-auto').addEventListener('click', () => { $$('.grades button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.c === 'yellow')); K.light('yellow'); K.auto(); });
}

/* ---------- run a length ---------- */
const lapEl = $('#lap-stage'); let lapGo = () => {};
if (hasGL()) {
  const st = new Stage($('#lp')), f = new Figure({ line: '#ffffff', w: .02 }); st.add(f.root); const P = {}, Q = {};
  const pool = Array.from({ length: 7 }, (_, i) => { return { on: false, art: ['b-white', 'b-coral', 'b-float'][i % 3] }; });
  let mode = 'off', d = 0, v = 0, y = 0, vy = 0, air = 0, next = 9, best = store.get('lap', 0), gx = 1.6, t = 0, hold = false, land = 0, over = 0, ent = 0; $('#lap-best').textContent = best;
  const say = $('#lap-say'), num = $('#lap-n'); const fit = () => { const r = lapEl.getBoundingClientRect(); st.unit = clamp(r.height / 3.5, 80, 118); st.ox = clamp(r.width * .2, 70, 320); st.oy = r.height - 44; st.size(r.width, r.height); };
  const begin = () => { mode = 'run'; d = 0; v = 5.2; y = vy = 0; next = 8; pool.forEach((b) => { b.on = false; }); say.classList.add('off'); gx = 0; };
  const spawn = () => { const b = pool.find((q) => !q.on); if (!b) return; const k = Math.random(), hard = clamp(d / 260); b.w = k < .5 ? .5 : k < .8 ? 1.1 + hard * .6 : .4; b.h = k < .5 ? .55 + Math.random() * .3 : k < .8 ? .5 : .95 + hard * .25; b.x = d + st.w / st.unit + 1; b.on = true; next = d + st.w / st.unit * 0 + 5.4 + v * .5 + Math.random() * (5 - hard * 2.4); };
  const jump = () => { if (mode === 'off' || mode === 'ready') { begin(); return; } if (mode === 'down') { if (over > .7) begin(); return; } if (y <= .02) { vy = 5.5; air = 0; hold = true; y = .03; } };
  const floor = (c) => { // lane lines, tiles and depth marks slide under the feet
    const u = st.unit * st.d, W = c.canvas.width, oy = st.oy * st.d, H = c.canvas.height; c.globalCompositeOperation = 'destination-over'; const off = (d * u) % (u * 25);
    for (const b of pool) if (b.on) boxArt(c, b.art, st.ox * st.d + (b.x - d - b.w / 2) * u, oy - b.h * u - u * .03, b.w * u, b.h * u + u * .05, u);
    shade(c, u * .16, u * .10, .42); const soft = c.createLinearGradient(0, oy - u * .5, 0, oy); soft.addColorStop(0, 'rgba(4,40,50,0)'); soft.addColorStop(1, 'rgba(4,40,50,.34)'); c.fillStyle = soft; c.fillRect(0, oy - u * .5, W, u * .5);
    c.fillStyle = '#0B0B0C'; for (let m = Math.floor(d / 5) * 5; m < d + W / u + 5; m += 5) { const x = st.ox * st.d + (m - d) * u; c.fillRect(x, oy + 7 * st.d, 5 * st.d, H); if (m % 25 === 0 && m >= 0) { c.font = `${20 * st.d}px "Dela Gothic One"`; c.fillText(m / 25 + (m === 25 ? ' length' : ' lengths'), x + 14 * st.d, oy + 32 * st.d); } }
    const g = u * .42, slide = -d * u * .7; c.fillStyle = 'rgba(9,14,16,.88)'; for (let i = 0; i < 3; i++) { const w = g * 21, x = ((i * w + slide) % (w * 3) + w * 3) % (w * 3) - g * 3, t = (oy - g * 5) - (oy % g) * 0; c.fillRect(x, 0, g, t); c.fillRect(x - g, t, g * 3, g); }
    if (!tiles(c, 'w2', g, slide, 0, W, oy, oy % g)) { c.fillStyle = '#7FCBC6'; c.fillRect(0, 0, W, oy); } const lip = c.createLinearGradient(0, oy, 0, oy + 9 * st.d); lip.addColorStop(0, '#fff'); lip.addColorStop(.6, '#dfe8e5'); lip.addColorStop(1, '#5f8f8f'); c.fillStyle = lip; c.fillRect(0, oy, W, 8 * st.d); if (!tiles(c, 'w1', H - oy, -d * u, oy, W, H - oy)) { c.fillStyle = '#A4DDD6'; c.fillRect(0, oy, W, H); } c.globalCompositeOperation = 'source-over';
  };
  const up = loop(lapEl, (dt, n) => {
    t += dt; let busy = true; f.root.visible = mode !== 'off';
    if (mode === 'ready') { ent = Math.min(1, ent + dt * 1.7); gait(n / 260, 0, P); P.lean += 10; P.kN += 16 + Math.sin(n / 260) * 5; P.kF += 14; P.hN += 12; P.aN = 30; P.aF = -30; P.eN = P.eF = 80; f.turn = 1; f.pose(P); f.place(0, (1 - ent) * (1 - ent) * 3, 'low'); }
    if (mode === 'run') {
      v = Math.min(10.6, v + dt * .115); d += v * dt; if (d > next) spawn();
      if (y > 0) { air += dt; vy -= (hold && vy > 0 ? 11.5 : 19) * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; land = .2; } const k = clamp(.5 - vy / 11); keys([[0, 'push'], [.3, 'fly'], [.55, 'tuck'], [.85, 'reach'], [1, 'soft']], k, P); } else { gait(d * 2.45, 1, P); if (land > 0) { land -= dt; blend(P, POSES.soft, clamp(land / .2) * .7, P); } }
      f.turn = 1; f.pose(P); f.place(0, y, 'low', y ? 0 : Math.max(0, Math.sin(d * 4.9 + 1.1)) * .07); num.textContent = Math.floor(d);
      for (const b of pool) if (b.on) { const l = b.x - d - b.w / 2, r = l + b.w; if (l < .17 && r > -.2) { if (y < b.h - .16) { mode = 'down'; over = 0; vy = 2.6; say.textContent = d < 25 ? 'Jump a little earlier. Tap to go again' : `${Math.floor(d)} metres. Tap to go again`; if (d > best) { best = Math.floor(d); store.set('lap', best); $('#lap-best').textContent = best; say.textContent = `${best} metres, your best yet. Tap to go again`; } say.classList.remove('off'); } } if (r < -st.ox / st.unit - 1) b.on = false; }
    }
    if (mode === 'down') { over += dt; v = Math.max(0, v - dt * 9); const s = clamp(over / .95); keys([[0, 'tuck'], [.3, 'ball'], [.62, 'ball'], [.8, 'crouch'], [1, 'sit']], s, P); P.lean += 360 * smooth(clamp((s - .12) / .55)); f.pose(P); y = Math.max(0, y + vy * dt); vy -= 12 * dt; f.place(0, y, 'low'); d += v * dt * .35; busy = over < 1.4; }
    if (mode === 'off') busy = false;
    st.draw(); floor(st.ctx); return busy && !(mode === 'ready' && reduced);
  });
  ['w1', 'w2', 'b-white', 'b-coral', 'b-float'].forEach((n) => pic(n, () => up())); lapGo = () => { jump(); up(); };
  lapEl.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); lapEl.focus({ preventScroll: true }); jump(); up(); }); addEventListener('pointerup', () => { hold = false; });
  lapEl.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { jump(); up(); } } }); lapEl.addEventListener('keyup', () => { hold = false; });
  onSolo('lap', () => { if (mode === 'off') { mode = 'ready'; ent = reduced ? 1 : 0; } up(); }, () => { if (mode !== 'run') { mode = 'off'; pool.forEach((b) => { b.on = false; }); d = 0; y = 0; say.textContent = 'Tap or press space to start, and again to jump'; say.classList.remove('off'); } up(); });
  new ResizeObserver(() => { fit(); up(); }).observe(lapEl); fit();
  lapGo.state = () => ({ mode, d, next: pool.filter((b) => b.on && b.x > d).map((b) => b.x - b.w / 2 - d).sort((a, b) => a - b)[0] ?? 99, v });
}

/* ---------- the pit ---------- */
const pitEl = $('#pit-stage');
if (hasGL()) {
  const st = new Stage($('#pt')), f = new Figure({ line: '#ffffff', w: .02 }), P = {}; st.add(f.root); let N = 0, im, C = [], W = 10, mode = 'off', t = 0, x = 0, y = 0, fx = 0, sink = 0, dirty = true, auto = !reduced;
  const stuff = foam(st, innerWidth < 760), geo = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), COLS = [[.95, .30, .19], [.96, .74, .17], [.46, .74, .72], [.90, .90, .87], [.10, .40, .47], [.93, .28, .17]], SURF = 1.5, EDGE = 1.35;
  const R = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  function fit() {
    const r = pitEl.getBoundingClientRect(), small = r.width < 760; st.unit = small ? 74 : 104; st.ox = 0; st.oy = r.height; st.size(r.width, r.height); W = r.width / st.unit; const size = .36, cols = Math.ceil((W - EDGE) / (size * .93)) + 1, rows = 5; if (im) { st.scene.remove(im); im.dispose(); im.geometry.dispose(); }
    N = cols * rows; C = []; const g = geo.clone(), tint = new Float32Array(N * 3); im = new THREE.InstancedMesh(g, stuff, N); im.frustumCulled = false;
    for (let i = 0; i < N; i++) { const c = i % cols, w = i / cols | 0, hx = EDGE + .2 + c * size * .93 + (R(i) - .5) * .16 + (w % 2) * .15, hy = SURF - .14 - (rows - 1 - w) * .32 + (R(i + 900) - .5) * .16; C.push({ hx, hy, hz: (R(i + 50) - .5) * 1.3 - (w < 4 ? .3 : 0), x: hx, y: hy, vx: 0, vy: 0, r: [R(i + 1) * 6, R(i + 2) * 6, R(i + 3) * 6], w: [0, 0, 0], s: size * mix(.86, 1.12, R(i + 7)) }); const k = COLS[R(i + 31) * COLS.length | 0]; tint.set(k, i * 3); }
    g.setAttribute('tint', new THREE.InstancedBufferAttribute(tint, 3)); st.add(im); dirty = true;
  }
  const DK = 2.5, board = { x: 0, y: 0, a: 0 }; ['wh', 'b-float', 'cop'].forEach((n) => pic(n, () => { ready++; dirty = true; up(); })); let back = null, ready = 0; const tight = innerWidth < 760;
  const behind = (c) => { // the poolside and the springboard
    const u = st.unit * st.d, H = c.canvas.height, X = (x) => x * u, Y = (y) => H - y * u, o = c.globalCompositeOperation; c.globalCompositeOperation = 'destination-over';
    c.save(); c.translate(X(board.x), Y(board.y)); c.rotate(-board.a); const b = pic('b-float'); if (b.naturalWidth) c.drawImage(b, 40, 4, 320, 48, -.95 * u, -.06 * u, 1.9 * u, .12 * u); c.restore();
    c.fillStyle = '#3c4245'; c.fillRect(X(EDGE - .42), Y(DK - .09), u * .16, u * .12);
    if (back && back.k === ready + '/' + c.canvas.width + '/' + H) { if (!tight) shade(c, u * .1, u * .16, .45); c.drawImage(back, 0, 0); c.globalCompositeOperation = o; return; } if (!tight) shade(c, u * .1, u * .16, .45);
    back = document.createElement('canvas'); back.width = Math.ceil(X(EDGE + .5)); back.height = H; back.k = ready + '/' + c.canvas.width + '/' + H; const main = c; c = back.getContext('2d'); c.globalCompositeOperation = 'destination-over'; const cp = pic('cop'); if (cp.naturalWidth) for (let x = EDGE - .9; x > -1; x -= .9) c.drawImage(cp, 0, 0, 240, 70, X(x), Y(DK - .11), .9 * u + 1, .24 * u); if (!tiles(c, 'wh', u * .34, X(EDGE) % (u * .34 * 12), Y(DK - .2), X(EDGE), H - Y(DK - .2))) { c.fillStyle = '#fff'; c.fillRect(0, Y(DK - .2), X(EDGE), H); }
    const g = c.createLinearGradient(X(EDGE), 0, X(EDGE + .5), 0); g.addColorStop(0, 'rgba(2,20,27,.55)'); g.addColorStop(1, 'rgba(2,20,27,0)'); c.fillStyle = g; c.fillRect(X(EDGE), Y(DK - .2), u * .5, H); main.drawImage(back, 0, 0); main.globalCompositeOperation = o;
  };
  const boom = (bx, pow) => { for (const c of C) { const dx = c.x - bx, k = Math.max(0, 1 - Math.abs(dx) / 2) * clamp((c.hy - .2) / SURF); if (k <= 0) continue; c.vy += pow * k * mix(.5, 1.25, Math.random()); c.vx += Math.sign(dx || 1) * pow * k * .34 * Math.random(); c.w = [0, 1, 2].map(() => (Math.random() - .5) * 9 * k); c.live = true; } };
  const go = () => { if (mode === 'off') enter(); if (mode === 'wait' || mode === 'in') { if (mode === 'in' && t < 1) return; mode = 'run'; t = 0; } up(); };
  const enter = () => { if (mode !== 'off') return; mode = 'wait'; t = 0; y = DK; x = .5; up(); };
  let bend = 0, bendV = 0;
  const up = loop(pitEl, (dt, n) => {
    t += dt; let busy = false; const bx = EDGE + .75; bendV += (-bend * 260 - bendV * 9) * dt; bend += bendV * dt; if (Math.abs(bend) + Math.abs(bendV) > .01) busy = true; board.x = bx - .45; board.y = DK - .05 - Math.max(-.2, bend) * .5; board.a = -bend * .34;
    for (let i = 0; i < N; i++) { const c = C[i]; if (c.live) { c.vy -= 10 * dt; c.x += c.vx * dt; c.y += c.vy * dt; for (let k = 0; k < 3; k++) c.r[k] += c.w[k] * dt; if (c.y < c.hy && c.vy < 0) { c.vy *= -.22; c.y = c.hy; c.vx *= .4; for (let k = 0; k < 3; k++) c.w[k] *= .3; if (c.vy < .25) c.live = false; } busy = true; } else if (Math.abs(c.x - c.hx) > .004) { c.x += (c.hx - c.x) * (1 - Math.exp(-dt * 4)); busy = true; } if (c.live || dirty || busy) { const pr = mode === 'in' ? Math.max(0, 1 - Math.hypot(c.x - x, 0) / .62) * .3 * sink : 0; e.set(c.r[0], c.r[1], c.r[2]); M.compose(p3.set(c.x, c.y - pr, c.hz), q.setFromEuler(e), s3.setScalar(c.s)); im.setMatrixAt(i, M); } }
    if (busy || dirty) { im.instanceMatrix.needsUpdate = true; st.moved = true; dirty = false; }
    f.root.visible = mode !== 'off'; f.turn = 1;
    if (mode === 'wait') { const w = gait(0, 0, P); w.spine += Math.sin(n / 600) * 2; x += (.7 - x) * .1; w.aN = 20 + Math.sin(n / 300) * 14; w.aF = 10 - Math.sin(n / 300) * 14; f.pose(w); f.place(x, DK, 'low'); if (auto && t > .9) { auto = false; go(); } busy = !reduced || busy; }
    if (mode === 'run') { // three steps, the end of the board, one turn in the air
      busy = true; if (t < .52) { x = .7 + t * 2.1; gait(x * 2.9, .7, P); f.pose(P); f.place(x, DK - .04 - bend * .3, 'low'); if (t > .4 && !bendV) bendV = 5; fx = x; }
      else { const k = clamp((t - .52) / 1.02), land = Math.min(W - 1.1, EDGE + (W < 6 ? 2.1 : 3.6)); keys([[0, 'push2'], [.2, 'tuck'], [.66, 'tuck'], [.86, 'reach'], [1, 'reach']], k, P); P.lean += 360 * smooth(clamp((k - .1) / .68)) * -1; x = mix(fx, land, k); f.pose(P); f.place(x, 0, 'low'); const yy = mix(DK, SURF - .55, k * k * .55 + k * .45) + 1.25 * 4 * k * (1 - k); f.root.position.set(x, yy + .9, .1); f.root.updateMatrixWorld(true); if (k >= 1) { mode = 'in'; t = 0; boom(x, 7.6); sink = 1; } }
    }
    if (mode === 'in') { const r = smooth(clamp((t - .75) / .5)); keys([[0, 'reach'], [1, 'wave']], r, P); P.aN += r * Math.sin(n / 95) * 16; P.yaw = mix(22, 60, r); f.pose(P); f.place(x, 0, 'low'); f.root.position.set(x, mix(.85, 1.3, r), -1.25); f.root.updateMatrixWorld(true); busy = !reduced || t < 1.5; }
    st.draw(); behind(st.ctx); return busy;
  });
  onSolo('pit', () => enter(), () => { mode = 'off'; auto = !reduced; up(); }); $('#jump').addEventListener('click', () => { if (reduced) { mode = 'in'; t = 1.5; x = 4; up(); return; } go(); });
  pitEl.addEventListener('pointerdown', (ev) => { const r = pitEl.getBoundingClientRect(); boom((ev.clientX - r.left) / st.unit, 5); up(); });
  new ResizeObserver(() => { fit(); up(); }).observe(pitEl); fit();
}

/* ---------- filming: ?reel plays the page by itself ---------- */
if (REEL && !reduced) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), top = (q, o = 0) => $(q).getBoundingClientRect().top + scrollY + o, ease = (t) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  const to = (y, ms) => new Promise((r) => { const a = scrollY, b = Math.min(y, document.documentElement.scrollHeight - innerHeight), t0 = performance.now(); const f = (n) => { const t = clamp((n - t0) / ms); scrollTo(0, mix(a, b, ease(t))); t < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
  const age = (a) => { A.value = a; A.dispatchEvent(new Event('input')); };
  document.documentElement.style.scrollBehavior = 'auto';
  (async () => {
    await wait(3400); await to(top('#facts'), 1500); await wait(1500); await to(top('#moves', 30), 1100); pickMove('kong'); await wait(1900);
    await to(top('#depth'), 1000); for (let a = 9; a <= 34; a += 1) { age(a); await wait(22); } $('.zones button[data-z="2"]').click(); await wait(1700);
    await to(top('#wall'), 1000); await wait(300); $('#climb-auto').click(); await wait(4600);
    await to(top('#lap', -40), 1000); await wait(500); lapGo(); const t0 = performance.now(); while (performance.now() - t0 < 3000) { const g = lapGo.state?.(); if (g && g.next < g.v * .3) lapGo(); await wait(30); }
    await to(top('#pit'), 1700);
  })();
}

boot();

// The first time the browser paints a new kind of gradient, mask or soft shadow it builds a small program for the graphics card, and on
// the way down the page that can stop everything for a moment. So once, while the page is idle, a copy of the sections below is painted
// where nobody can see it (almost fully transparent, no pictures, nothing to click or read), and taken away a second later.
function primePaint() {
  const box = document.createElement('div'); box.setAttribute('aria-hidden', 'true'); box.inert = true;
  box.style.cssText = 'position:fixed;inset:0;overflow:hidden;opacity:.004;pointer-events:none;z-index:2147483646;contain:strict';
  for (const s of document.querySelectorAll('main > section:not(.hero), body > footer')) for (let y = 0; y < Math.min(s.offsetHeight, innerHeight * 4); y += innerHeight) { const c = s.cloneNode(true); c.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id')); c.removeAttribute('id'); c.querySelectorAll('canvas, img, video').forEach((e) => e.replaceWith()); c.style.position = 'absolute'; c.style.inset = `${-y}px 0 auto`; box.append(c); } // each section in screen-high slices
  document.body.append(box); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { box.replaceWith(); r(); }, 1000))));
}
{ const go = () => setTimeout(() => (window.requestIdleCallback || setTimeout)(() => primePaint(), { timeout: 1500 }), 900); if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true }); }
