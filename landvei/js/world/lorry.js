// The lorry and the box it carries, part by part. Local origin: ground level, centre of the load. Forward is +x.
import * as THREE from '../../vendor/three.min.js';
import { Kit, C, glow, machine, textTexture, FACE } from './kit.js';
import { dress, SMALL, L } from './look.js';
import { makeCab } from './cab.js';

// tyre with grooves and shoulders, dished steel rim, ten holes, ten nuts
function wheel(k, z, side, r = 0.52, w = 0.31) {
  const T = [C.tyre, 0.9, 0, 0], h = w / 2, d = r - 0.014, seg = SMALL ? 20 : 30, up = [[0.57, 0.82], [0.64, 0.98], [0.82, 1.04], [0.93, 0.97], [0.985, 0.84]], pts = up.map(p => [p[0] * r, -p[1] * h]);
  for (const g of SMALL ? [0] : [-0.42, 0, 0.42]) pts.push([r, (g - 0.07) * h], [d, (g - 0.05) * h], [d, (g + 0.05) * h], [r, (g + 0.07) * h]); pts.push(...up.map(p => [p[0] * r, p[1] * h]).reverse()); k.turn(pts, T, 0, 0, z, seg);
  const lugs = SMALL ? 0 : 36; for (let i = 0; i < lugs; i++) for (const s of [1, -1]) { const a = (i + (s > 0 ? 0.5 : 0)) / lugs * Math.PI * 2; k.add(new THREE.BoxGeometry(0.05, 0.022, w * 0.16), T, Math.cos(a) * (r - 0.004), Math.sin(a) * (r - 0.004), z + s * h * 0.86, 0, 0, a + Math.PI / 2); }
  const S = ['#b9bdbb', 0.36, 0.75, 0], e = side * h; k.turn([[r * 0.6, h * 0.8], [r * 0.6, -h * 0.8]], ['#5d6364', 0.6, 0.5], 0, 0, z, seg);
  const disc = [[0.62, 0.92], [0.585, 0.94], [0.555, 0.72], [0.5, 0.56], [0.44, 0.5], [0.34, 0.52], [0.31, 0.6], [0.2, 0.62], [0.185, 0.95], [0.15, 1.02], [0.001, 1.04]].map(p => [p[0] * r, p[1] * e]); if (side < 0) disc.reverse(); k.turn(disc, S, 0, 0, z, seg);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; k.cyl(0.028, 0.028, 0.012, ['#050606', 0.95], Math.cos(a) * r * 0.47, Math.sin(a) * r * 0.47, z + e * 0.55, Math.PI / 2, 0, 0, 9); k.cyl(0.014, 0.016, 0.035, ['#8d9290', 0.35, 0.9], Math.cos(a + 0.3) * r * 0.255, Math.sin(a + 0.3) * r * 0.255, z + e * 0.66, Math.PI / 2, 0, 0, 6); }
}
function axle(single) { const k = new Kit(), o = single ? 1.06 : 1.1; for (const s of [1, -1]) { wheel(k, s * o, s); if (!single) wheel(k, s * (o - 0.35), s); } k.cyl(0.1, 0.1, 1.6, C.dark, 0, 0, 0, Math.PI / 2, 0, 0, 10); if (!single) k.ball(0.25, C.dark, 0, 0, 0, 1, 1, 0.9); return k.mesh(wheelMat); }
const wheelMat = machine;

export const BOX = { l: 8, w: 2.5, h: 2.7, deck: 1.25 };

let boards;
function livery() {
  if (boards) return boards;
  const k = SMALL ? 0.5 : 1, mk = (w, h, end) => textTexture(w * k, h * k, g => {
    g.scale(k, k); g.fillStyle = C.red; g.fillRect(0, 0, w, h); let q = 9; const rn = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, f = w / 1536;
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${rn() > 0.5 ? '255,200,180' : '60,0,0'},${0.02 + rn() * 0.05})`; g.fillRect(rn() * w, rn() * h, 60 + rn() * 420, 30 + rn() * 220); }
    if (!end) {
      g.fillStyle = C.white; g.font = FACE(100); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FACE(Math.floor(100 * w * 0.86 / g.measureText('Landvei').width)); g.fillText('Landvei', w / 2, h * 0.47);
      g.fillRect(0, h * 0.86, w, 12 * f); g.fillRect(0, h * 0.91, w, 5 * f);
    }
    // scratches through the paint, rust that runs down, film from the road
    for (let i = 0; i < 46; i++) { const x = rn() * w, y = rn() * h, l = 20 + rn() * 170, a = (rn() - 0.5) * 0.5; g.strokeStyle = rn() > 0.4 ? 'rgba(226,190,176,.42)' : 'rgba(70,24,18,.55)'; g.lineWidth = 0.8 + rn() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < 40; i++) { const x = rn() * w, y = rn() > 0.45 ? h * 0.015 : h * rn() * 0.8, l = h * (0.05 + rn() * 0.25), d = 2 + rn() * 6, r = g.createLinearGradient(0, y, 0, y + l); r.addColorStop(0, `rgba(86,38,20,${0.25 + rn() * 0.4})`); r.addColorStop(1, 'rgba(86,38,20,0)'); g.fillStyle = r; g.fillRect(x, y, d, l); g.fillStyle = 'rgba(74,32,18,.8)'; g.beginPath(); g.ellipse(x + d / 2, y, d * 0.9, d * 0.7, 0, 0, 7); g.fill(); }
    const r = g.createLinearGradient(0, h, 0, h * 0.45); r.addColorStop(0, 'rgba(64,54,42,.62)'); r.addColorStop(0.3, 'rgba(64,54,42,.22)'); r.addColorStop(1, 'rgba(64,54,42,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(58,48,38,${0.04 + rn() * 0.14})`; g.beginPath(); g.ellipse(rn() * w, h - rn() ** 2 * h * 0.5, 2 + rn() * 16, 1 + rn() * 5, 0, 0, 7); g.fill(); }
  });
  const mat = t => dress(new THREE.MeshStandardMaterial({ map: t, roughness: 0.46, metalness: 0.05 }), { key: 'hull', color: 'vec3 w0=texture2D(uNoi,vOp.xy*.21+vOp.z*.3).rgb,w1=texture2D(uNoi,vOp.xy*1.3+vOp.z).rgb;diffuseColor.rgb*=.86+.26*w0.r;', rough: 'roughnessFactor=clamp(.24+.42*w0.g+.16*w1.r+.25*smoothstep(1.2,0.,vOp.y),.1,.95);', normal: SMALL ? '' : 'normal=bend(normal,0.,dFdx(w0.r),dFdy(w0.r),.02);' });
  return boards = { side: mat(mk(2048, 691)), end: mat(mk(640, 691, true)) };
}
const plates = {}, plate = (t, w) => plates[t] ||= dress(new THREE.MeshStandardMaterial({ roughness: 0.45, map: textTexture(w * 256 | 0, 70, (g, W, H) => { g.fillStyle = '#b3271d'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(60,8,6,.6)'; g.lineWidth = 3; g.strokeRect(1, 1, W - 2, H - 2); g.fillStyle = '#dad6ca'; g.font = '700 44px Overpass, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(t, W / 2, H / 2 + 3); }) }), { key: 'plate' });
// pressed steel sheet with real waves. Runs along x, faces +z
function waves(l, h, pitch, deep, y0 = 0) {
  const n = Math.round(l / pitch), P = l / n, pos = [], uv = [], nor = [], pr = []; for (let i = 0; i < n; i++) { const x = i * P; pr.push([x, 0], [x + P * 0.28, 0], [x + P * 0.42, -deep], [x + P * 0.82, -deep], [x + P * 0.96, 0]); } pr.push([l, 0]);
  for (let i = 0; i < pr.length - 1; i++) { const [a, za] = pr[i], [b, zb] = pr[i + 1], q = Math.hypot(b - a, zb - za), nx = -(zb - za) / q, nz = (b - a) / q; for (const [x, z, y] of [[a, za, 0], [b, zb, 0], [b, zb, 1], [a, za, 0], [b, zb, 1], [a, za, 1]]) { pos.push(x - l / 2, y0 + y * h, z); nor.push(nx, 0, nz); uv.push(x / l, y); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
}
const join = gs => { const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(gs.flatMap(q => [...q.attributes[k].array]), n)); return g; };
// frame: posts, rails, corner castings with their holes
function frame(k, l, w, h, c, near = true) {
  const zs = near ? [-1, 1] : [-1], hole = ['#080303', 1], cast = [c[0], 0.5, 0.3, 0];
  for (const sx of [-1, 1]) for (const sz of zs) { k.bx(0.15, h - 0.2, 0.13, 0.018, c, sx * (l / 2 - 0.07), h / 2, sz * (w / 2 - 0.055)); for (const y of [0.055, h - 0.045]) { k.bx(0.19, 0.13, 0.175, 0.02, cast, sx * (l / 2 - 0.08), y, sz * (w / 2 - 0.075)); k.cyl(0.038, 0.038, 0.004, hole, sx * (l / 2 - 0.08), y, sz * (w / 2 + 0.0135), Math.PI / 2, 0, 0, 10); k.cyl(0.034, 0.034, 0.004, hole, sx * (l / 2 + 0.0165), y, sz * (w / 2 - 0.075), 0, 0, Math.PI / 2, 10); } }
  for (const sz of zs) { k.bx(l - 0.3, 0.14, 0.09, 0.014, c, 0, 0.07, sz * (w / 2 - 0.035)); k.bx(l - 0.3, 0.09, 0.07, 0.014, c, 0, h - 0.05, sz * (w / 2 - 0.03)); for (const q of [-0.9, 0.9]) k.box(0.34, 0.09, 0.02, ['#120505', 1], q, 0.07, sz * (w / 2 + 0.005)); }
  for (const sx of [-1, 1]) { k.bx(0.09, 0.12, w - 0.3, 0.014, c, sx * (l / 2 - 0.04), 0.07, 0); k.bx(0.08, 0.1, w - 0.3, 0.014, c, sx * (l / 2 - 0.04), h - 0.05, 0); }
}
// one door leaf with lock rods, cams, handles and hinges, seen from -x; s = the side it hangs on
function leaf(k, s, w, h, c, x = 0, z = 0) {
  const R = ['#b6bbbb', 0.32, 0.85], m = z - s * w / 4, ph = (h - 0.5) / 4; k.bx(0.05, h - 0.26, w / 2 - 0.1, 0.012, c, x, h / 2, m); for (let i = 0; i < 4; i++) k.bx(0.035, ph - 0.1, w / 2 - 0.26, 0.016, c, x - 0.018, 0.25 + ph * (i + 0.5), m); k.box(0.02, h - 0.22, 0.02, ['#0a0b0b', 0.9], x - 0.02, h / 2, z - s * (w / 2 - 0.035));
  for (const o of [0.36, 0.86]) { const hy = 1.02 + (o > 0.5 ? 0.12 : 0); k.cyl(0.018, 0.018, h - 0.16, R, x - 0.062, h / 2, z - s * o, 0, 0, 0, 8); for (const y of [0.14, 0.55, h * 0.5, h - 0.55, h - 0.14]) k.bx(0.05, 0.05, 0.11, 0.01, R, x - 0.05, y, z - s * o); k.bx(0.022, 0.035, 0.3, 0.008, R, x - 0.09, hy, z - s * (o + 0.13)); k.bx(0.03, 0.09, 0.07, 0.01, R, x - 0.07, hy, z - s * (o + 0.26)); }
  for (let i = 0; i < 4; i++) k.bx(0.07, 0.1, 0.11, 0.015, c, x - 0.01, 0.32 + i * (h - 0.64) / 3, z - s * 0.04);
}
// a second one of the same machine shares its shapes: only the moving parts are new
export function twin(src) {
  const m = new Map(), go = o => { const u = o.userData; o.userData = {}; const c = o.clone(false); o.userData = u; m.set(o, c); for (const k of o.children) c.add(go(k)); return c; }, r = go(src), to = v => Array.isArray(v) ? v.map(to) : m.get(v) || v;
  m.forEach((c, o) => { for (const k in o.userData) c.userData[k] = to(o.userData[k]); if (o.material && o.material.uniforms && o.material.uniforms.k) c.material = beamMat(); }); return r;
}
const made = {}, once = (key, f) => twin(made[key] ||= f());
// The red swap body: the one thing that goes all the way
export const makeBox = (o = {}) => once('box' + !!o.doors + !!o.open, () => newBox(o));
function newBox({ doors = false, open = false } = {}) {
  const g = new THREE.Group(), { l, w, h } = BOX, k = new Kit(), R = [C.red, 0.45, 0.08, 0], B = livery(), D = 0.036, sheet = (gs, m) => { const q = new THREE.Mesh(join(gs), m); q.castShadow = q.receiveShadow = true; g.add(q); };
  if (doors || open) { k.box(l - 0.1, 0.1, w - 0.1, [C.wood, 0.7, 0, L.plank], 0, 0.09, 0); if (doors) { k.box(l - 0.1, 0.03, w - 0.1, C.redDark, 0, h - 0.06, 0); for (const z of [-1, 1]) k.box(l - 0.2, h - 0.2, 0.02, ['#8c8f8c', 0.6, 0.2, L.seam], 0, h / 2, z * (w / 2 - 0.1)); } }
  else k.box(l - 0.2, h - 0.12, w - 0.22, ['#1a0605', 1], 0, h / 2, 0);
  frame(k, l, w, h, [C.redDark, 0.5, 0.1, 0], !open);
  if (!open) k.add(waves(l - 0.24, w - 0.2, 0.34, 0.03).rotateX(-Math.PI / 2).translate(0, h - 0.005, (w - 0.2) / 2), ['#CFCBC0', 0.5, 0.05, L.plate]); else for (let i = 0; i < 22; i++) k.box(0.05, h - 0.26, 0.04, [C.redDark, 0.5, 0.1], -l / 2 + 0.3 + i * 0.355, h / 2, -w / 2 + 0.1);
  for (const x of [-2.9, 2.9]) k.bx(0.1, 0.12, w - 0.06, 0.015, C.steel, x, -0.05, 0);
  if (!doors && !open) for (const s of [1, -1]) leaf(k, s, w, h, R, -l / 2 - 0.012, s * (w / 2 - 0.06));
  g.add(k.mesh(machine));
  const wv = () => waves(l - 0.28, h - 0.2, 0.278, D, 0.11), ev = () => waves(w - 0.24, h - 0.2, 0.25, D, 0.11);
  sheet([...(open ? [-1] : [1, -1]).map(s => (s < 0 ? wv().rotateY(Math.PI) : wv()).translate(0, 0, s * (w / 2 - 0.012))), ...(open ? [wv().translate(0, 0, -w / 2 + 0.06)] : [])], B.side);
  sheet([ev().rotateY(Math.PI / 2).translate(l / 2 - 0.012, 0, 0), ...(open || doors ? [ev().rotateY(-Math.PI / 2).translate(l / 2 - 0.06, 0, 0)] : [])], B.end);
  // markings on flat plates, so the waves do not cut the figures
  if (!open) for (const s of [1, -1]) for (const [x, t, w2] of [[-2.95, 'LV 2048 117', 1.5], [2.72, '18 pallets, 7.45 m', 1.95]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w2, 0.27), plate(t, w2)); p.position.set(s * x, h - 0.3, s * (w / 2 + 0.002)); if (s < 0) p.rotation.y = Math.PI; g.add(p); }
  if (doors) {
    g.userData.doors = [1, -1].map(s => { const hinge = new THREE.Group(); hinge.position.set(-l / 2 - 0.02, 0, s * (w / 2 - 0.05)); const d = new Kit(); leaf(d, s, w, h, R); hinge.add(d.mesh(machine)); hinge.userData.s = s; g.add(hinge); return hinge; });
    const dark = new Kit(); dark.box(0.02, h - 0.2, w - 0.2, ['#0b0e0e', 1], -l / 2 + 0.05, h / 2, 0); g.add(dark.mesh(machine));
  }
  return g;
}
// other people's containers, for trains and quays
export function tank(k, c, x, y, z, l = 8, w = 2.5, h = 2.6) {
  const d = new THREE.Color(c).multiplyScalar(0.72).getStyle(), F = [c, 0.5, 0.1, L.plate]; k.box(l - 0.2, h - 0.1, w - 0.16, [d, 0.7], x, y + h / 2, z);
  for (const s of [1, -1]) { const a = waves(l - 0.3, h - 0.2, SMALL ? 0.5 : 0.36, 0.045, 0.1); if (s < 0) a.rotateY(Math.PI); k.add(a, F, x, y, z + s * (w / 2 - 0.01)); k.add(waves(w - 0.24, h - 0.2, 0.36, 0.045, 0.1).rotateY(s * Math.PI / 2), F, x + s * (l / 2 - 0.01), y, z); for (const yy of [0.06, h - 0.04]) k.box(l - 0.3, 0.12, 0.08, [d, 0.5, 0.15], x, y + yy, z + s * (w / 2 - 0.03)); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.box(0.16, h, 0.14, [d, 0.5, 0.15], x + sx * (l / 2 - 0.07), y + h / 2, z + sz * (w / 2 - 0.06)); for (const yy of [0.06, h - 0.06]) k.box(0.2, 0.14, 0.19, [d, 0.5, 0.3], x + sx * (l / 2 - 0.08), y + yy, z + sz * (w / 2 - 0.08)); }
  k.box(l - 0.2, 0.04, w - 0.2, [c, 0.6, 0.05, L.seam], x, y + h, z);
}

export const makeLorry = (cab = C.white, band = C.red) => once(cab + band, () => newLorry(cab, band));
function newLorry(cab, band) {
  const g = new THREE.Group(), body = new THREE.Group(), k = new Kit(!SMALL), gl = new Kit(), D = [C.dark, 0.65, 0.15, 0], X = 4.4, A = ['#b4b8b7', 0.34, 0.85, 0], under = [cab === C.white ? C.spruce : '#20282a', 0.5, 0.1]; g.add(body);
  // two frame rails with cross beams, and what the box stands on
  for (const s of [1, -1]) { k.box(10.6, 0.27, 0.08, D, 0.75, 0.92, s * 0.42); k.box(10.6, 0.025, 0.2, D, 0.75, 1.05, s * 0.38); k.box(7.9, 0.1, 0.09, under, 0, 1.11, s * 0.42); }
  for (let i = 0; i < 9; i++) k.box(0.09, 0.16, 0.8, D, -4.2 + i * 1.2, 0.93, 0);
  for (const x of [-3.8, -2.9, 0, 2.9, 3.8]) { k.box(0.16, 0.12, 2.44, under, x, 1.13, 0); for (const s of [1, -1]) { k.cyl(0.05, 0.06, 0.09, A, x, 1.21, s * 1.14, 0, 0, 0, 8); k.box(0.2, 0.1, 0.1, D, x, 1.09, s * 1.2); } }
  for (const s of [1, -1]) {
    // fuel tank with straps and cap, battery box, air tanks
    const [tx, tl] = s > 0 ? [1.95, 1.35] : [2.1, 1.0], rz = Math.PI / 2; k.cyl(0.31, 0.31, tl, A, tx, 0.74, s * 0.88, 0, 0, rz, 26); for (const e of [-1, 1]) { k.add(new THREE.SphereGeometry(0.31, 22, 6, 0, 6.3, 0, 1.57).scale(1, 0.22, 1).rotateZ(-e * rz), A, tx + e * tl / 2, 0.74, s * 0.88); k.add(new THREE.CylinderGeometry(0.318, 0.318, 0.06, 26, 1, true).rotateZ(rz), D, tx + e * tl * 0.31, 0.74, s * 0.88); } k.cyl(0.055, 0.055, 0.06, D, tx + 0.1, 1.0, s * 1.02, s * 0.5, 0, 0, 12);
    k.bx(0.5, 0.46, 0.5, 0.04, D, 0.9, 0.74, s * 0.92); k.box(0.4, 0.03, 0.02, A, 0.9, 0.9, s * 1.18); for (const x of [0.74, 1.06]) k.box(0.03, 0.14, 0.03, A, x, 0.86, s * 1.18); for (const z of [0.7, 1.0]) k.cyl(0.11, 0.11, 0.8, D, -0.1, 0.78, s * z, 0, 0, rz, 12);
    // side guard, mudguards over both axles, flap
    for (const y of [0.52, 0.84]) k.bx(1.5, 0.1, 0.035, 0.012, A, -0.18, y, s * 1.2); for (const x of [-0.8, 0.45]) k.box(0.05, 0.55, 0.05, D, x, 0.76, s * 1.16);
    for (const x of [-1.75, -3.1]) { const a = []; for (let i = 0; i <= 12; i++) { const t = 0.35 + i / 12 * (Math.PI - 0.7); a.push([x + Math.cos(t) * 0.6, 0.52 + Math.sin(t) * 0.6]); } k.ext([...a, ...a.map(p => [x + (p[0] - x) * 0.965, 0.52 + (p[1] - 0.52) * 0.965]).reverse()], 0.62, D, 0, 0, s * 0.93); }
    k.box(0.025, 0.42, 0.6, ['#0c0e0e', 0.9], -3.82, 0.5, s * 0.93); k.box(0.026, 0.12, 0.5, C.white, -3.835, 0.42, s * 0.93);
    // tail lamps
    k.bx(0.09, 0.17, 0.56, 0.02, D, -4.36, 0.86, s * 0.9); for (const [z, c, e] of [[0.72, '#FF2A18', 1.1], [0.86, '#FF2A18', 1.3], [1.0, '#FF7A12', 0.5], [1.11, '#FF2A18', 0.8]]) gl.cyl(0.055, 0.055, 0.03, [c, 0.1, 0, 0, e], -4.41, 0.86, s * z, 0, 0, rz, 14); gl.box(0.05, 0.05, 0.02, ['#FF7A12', 0.1, 0, 0, 0.8], -0.6, 0.98, s * 1.2);
  }
  k.bx(0.1, 0.14, 2.36, 0.02, A, -4.38, 0.55, 0); for (const s of [1, -1]) k.box(0.3, 0.34, 0.06, D, -4.24, 0.72, s * 0.5); for (let i = 0; i < 8; i++) k.box(0.012, 0.13, 0.145, [i % 2 ? C.red : C.white, 0.5], -4.434, 0.55, -1.03 + i * 0.294); k.box(0.02, 0.12, 0.52, ['#e6e2d4', 0.5], -4.42, 0.74, 0);
  // shaft and springs; the gap behind the cab: intake, exhaust, hoses
  k.cyl(0.06, 0.06, 5.6, D, 2.2, 0.66, 0, 0, 0, Math.PI / 2, 8); for (const x of [-1.75, -3.1, 5.56]) for (const s of [1, -1]) { k.cyl(0.11, 0.11, 0.2, ['#0d0f0f', 0.9], x + 0.28, 0.76, s * 0.48, 0, 0, 0, 12); k.box(0.9, 0.06, 0.08, D, x, 0.62, s * 0.5); }
  k.bx(1.5, 0.55, 0.8, 0.08, D, 5.3, 0.75, 0); k.bx(0.2, 1.5, 0.3, 0.05, D, X - 0.16, 2.4, 0.86); k.cyl(0.075, 0.075, 2.3, A, X - 0.18, 2.35, -0.92, 0, 0, 0, 14); k.cyl(0.11, 0.11, 1.2, A, X - 0.18, 2.0, -0.92, 0, 0, 0, 16); k.pipe([[X - 0.18, 3.46, -0.92], [X - 0.2, 3.6, -0.92], [X - 0.34, 3.7, -0.92]], 0.072, A, 6, 12);
  if (!SMALL) ['#C22A20', '#D9A021', '#15191a'].forEach((c, i) => { const p = []; for (let j = 0; j <= 26; j++) p.push([X - 0.14 + Math.cos(j * 1.5) * 0.06, 1.55 + j * 0.026, -0.3 + i * 0.22 + Math.sin(j * 1.5) * 0.06]); k.pipe(p, 0.013, [c, 0.5], 70, 4); });
  body.add(makeCab(cab, band, X, k, gl), k.mesh(machine), gl.mesh(glow, false));
  const wheels = [[5.56, true], [-1.75, false], [-3.1, false]].map(([x, s]) => { const w = axle(s); w.position.set(x, 0.52, 0); g.add(w); return w; });
  // the soft dark under the lorry, where no sky light gets
  const under3 = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 4.6).rotateX(-Math.PI / 2), shade()); under3.position.set(1.25, 0.06, 0); under3.renderOrder = 1; g.add(under3);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 15, 18, 1, true).translate(0, -7.5, 0).rotateZ(Math.PI / 2), beamMat()); beam.position.set(X + 2.55, 0.82, 0); beam.rotation.z = -0.045; beam.scale.z = 1.3; body.add(beam);
  g.userData = { body, wheels, beam, under: under3 };
  return g;
}
let shadeMat; const shade = () => shadeMat ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){vec2 q=smoothstep(vec2(1.),vec2(.72,.38),abs(u));gl_FragColor=vec4(0.,0.,0.,q.x*q.y*.72);}' });

export function beamMat() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } },
    vertexShader: 'varying float d;varying vec3 n,v;void main(){d=position.x/15.;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying float d;varying vec3 n,v;uniform float k;void main(){float e=abs(dot(normalize(n),normalize(v)));float a=pow(1.-clamp(d,0.,1.),2.6)*.20*k*smoothstep(0.,.75,e);gl_FragColor=vec4(1.,.88,.64,a);}'
  });
}
