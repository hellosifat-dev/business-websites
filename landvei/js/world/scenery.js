// The land between Łódź and Narvik: ground, road, railway and everything that stands beside them.
import * as THREE from '../../vendor/three.min.js';
import { SimplexNoise } from '../../vendor/three.min.js';
import { Kit, C, paint, glow, standing, textTexture, board } from './kit.js';
import { SMALL, L, Cards, foliage, land, road, herd } from './look.js';
import { tank } from './lorry.js';

let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
export function curve(x, pts) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x < pts[i][0]) return mix(pts[i - 1][1], pts[i][1], smooth(pts[i - 1][0], pts[i][0], x));
  return pts[pts.length - 1][1];
}

const N = new SimplexNoise({ random: rnd });
const fbm = (x, z) => N.noise(x * 0.013, z * 0.016) * 0.62 + N.noise(x * 0.037 + 9, z * 0.041) * 0.28 + N.noise(x * 0.1, z * 0.1 + 4) * 0.1;

export const SEA_A = 446, SEA_B = 663, WATER = -1.7;
// the road itself rolls a little, so the springs have something to do
export const roadY = x => (Math.sin(x * 0.043) * 1.1 + Math.sin(x * 0.021 + 1.2) * 1.3 + 1.6) * smooth(66, 105, x) * (1 - smooth(352, 405, x));
const riverAt = z => 322 + Math.sin(z * 0.045) * 9;

export function height(x, z) {
  const d = Math.max(0, z > 0 ? z - 7 : -z - 15), k = smooth(0, 46, d), n = fbm(x, z);
  const amp = curve(x, [[-60, 5], [70, 4], [230, 8], [300, 24], [405, 13], [440, 3], [664, 3], [720, 11], [860, 24], [925, 13], [1060, 9]]);
  let h = roadY(x) * (1 - k * 0.6) + k * amp * (0.42 + n * 0.85);
  if (z > 7) h = roadY(x) * (1 - smooth(7, 24, z)) - smooth(7, 30, z) * 1.2 + n * smooth(12, 30, z) * 0.8;
  h -= 0.06;
  const river = 1 - smooth(4, 8.5, Math.abs(x - riverAt(z)));
  h = mix(h, -4.2, river * (x > 290 && x < 360 ? 1 : 0));
  const wob = k * n * 14, sea = smooth(SEA_A - 1 + wob, SEA_A + 5 + wob, x) * (1 - smooth(SEA_B - 5 - wob, SEA_B + 1 - wob, x));
  h = mix(h, -7, sea);
  if (x > 880) { // the fjord and the mountains behind it
    const f = smooth(884, 925, x), far = -z + n * 12, wet = smooth(27, 40, far) * (1 - smooth(84, 104, far));
    const rg = f => 1 - Math.abs(N.noise(x * f + 3, z * f * 0.8)), r1 = rg(0.016), r2 = rg(0.043), r3 = rg(0.11), peak = smooth(84, 170, far) * (20 + r1 * r1 * 52 + r1 * r2 * r2 * 24 + r2 * r3 * 7 + n * 12);
    h = mix(h, mix(h, -6, wet) * (1 - smooth(84, 104, far)) + peak, f);
  }
  return h;
}

const K = h => new THREE.Color(h);
const FIELD = [['#66753a', 0.3], ['#8d8a48', 0.8], ['#b79c58', 0.9], ['#5b6d38', 0.2], ['#7a6040', 1], ['#78803f', 0.6]].map(f => [K(f[0]), f[1]]);
const G = { grass: K('#5f6d38'), moor: K('#5d5f3c'), dark: K('#48503a'), sand: K('#a3906a'), bed: K('#4c5344') };
const tmp = new THREE.Color();
// colour of the soil and what lies on it: snow, bare earth, plough lines, rock where it is steep
function cover(x, z, h, out) {
  const n = fbm(x * 1.7, z * 1.7); let crop = 0, bare = 0; tmp.copy(G.grass);
  if (x < 250 && z < -17) { const i = Math.floor((x + z * 0.35) / 17) * 7 + Math.floor(z / 26) * 3, f = FIELD[((i % 6) + 6) % 6]; tmp.copy(f[0]); crop = f[1] * smooth(-17, -21, z) * smooth(250, 235, x); }
  tmp.lerp(G.moor, smooth(235, 290, x) * 0.9); if (x > 660) tmp.copy(G.dark);
  const snow = smooth(708, 800, x + n * 46);
  if (h < WATER + 1.1 && x < 880 && (z < -14 || x > 300 && x < 345 || x > 425)) { tmp.copy(G.sand); bare = 0.7; } if (h < WATER - 0.6) { tmp.copy(G.bed); bare = 1; }
  tmp.multiplyScalar(1 + n * 0.16); out[0] = snow; out[1] = bare; out[2] = crop; out[3] = x > 880 ? 1 : x > 290 && x < 440 ? 0.8 : 0; return tmp;
}
const rest = () => new Promise(r => setTimeout(r));
export async function ground() {
  const g = new THREE.Group(), st = SMALL ? 5.4 : 3.3, zs = [], w = [0, 0, 0, 0]; for (let z = 62; z > 28; z -= SMALL ? 9 : 5) zs.push(z); for (let z = 28; z > -30; z -= SMALL ? 3.6 : 2.2) zs.push(z); for (let z = -30; z > -216; z -= SMALL ? 6.5 + (-30 - z) * 0.04 : 3.6 + (-30 - z) * 0.012) zs.push(z); zs.push(-216);
  const nz = zs.length, nx = Math.ceil(1146 / st) + 1, H = new Float32Array(nx * nz), X = i => -70 + i * st;
  for (let i = 0; i < nx; i++) { for (let j = 0; j < nz; j++) H[i * nz + j] = height(X(i), zs[j]); if (i % 60 === 59) await rest(); }
  const per = Math.round(95 / st);
  for (let a = 0; a < nx - 1; a += per) {
    const b = Math.min(nx - 1, a + per), m = b - a + 1, pos = new Float32Array(m * nz * 3), nor = new Float32Array(m * nz * 3), col = new Float32Array(m * nz * 3), mx = new Float32Array(m * nz * 4), idx = [];
    for (let i = a; i <= b; i++) for (let j = 0; j < nz; j++) {
      const q = (i - a) * nz + j, h = H[i * nz + j], il = Math.max(0, i - 1), ir = Math.min(nx - 1, i + 1), ju = Math.max(0, j - 1), jd = Math.min(nz - 1, j + 1);
      const dx = (H[ir * nz + j] - H[il * nz + j]) / ((ir - il) * st), dz = (H[i * nz + jd] - H[i * nz + ju]) / (zs[jd] - zs[ju]), l = Math.hypot(dx, 1, dz), c = cover(X(i), zs[j], h, w);
      pos.set([X(i), h, zs[j]], q * 3); nor.set([-dx / l, 1 / l, -dz / l], q * 3); col.set([c.r, c.g, c.b], q * 3); mx.set(w, q * 4);
      if (i < b && j < nz - 1) { const e = q + nz; if ((i + j) % 2) idx.push(q, e, e + 1, q, e + 1, q + 1); else idx.push(q, e, q + 1, e, e + 1, q + 1); }
    }
    const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.BufferAttribute(pos, 3)); t.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); t.setAttribute('color', new THREE.BufferAttribute(col, 3)); t.setAttribute('mix4', new THREE.BufferAttribute(mx, 4)); t.setIndex(idx); t.computeBoundingSphere();
    const o = new THREE.Mesh(t, land); o.receiveShadow = true; g.add(o); await rest();
  }
  return g;
}

// one length of road; everything on it (lines, tracks, cracks, puddles) is drawn by its material
function strip(x0, x1, snow) {
  const pos = [], nor = [], rs = [], idx = [], n = Math.round((x1 - x0) / 3), W = [5.9, 2, -2, -5.7];
  for (let i = 0; i <= n; i++) { const x = mix(x0, x1, i / n), h = roadY(x), d = (roadY(x + 1) - roadY(x - 1)) / 2, l = Math.hypot(1, d); W.forEach((z, j) => { pos.push(x, h + (j === 0 || j === 3 ? -0.035 : 0.045), z); nor.push(-d / l, 1 / l, 0); rs.push(snow, 0); if (i < n && j < 3) { const a = i * 4 + j; idx.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('rs', new THREE.Float32BufferAttribute(rs, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, road); m.receiveShadow = true; return m;
}

export function roads() {
  const g = new THREE.Group(), k = new Kit(!SMALL), QU = ['#8f8d84', 0.85, 0, L.concrete], RS = ['#5b4436', 0.8, 0.2];
  for (const [a, b, sn] of [[-70, 110, 0], [110, 290, 0], [290, SEA_A, 0], [SEA_B, 775, 0.3], [893, 1075, 1]]) g.add(strip(a, b, sn));
  // marker posts, quays, the river bridge
  for (let x = 46; x < 420; x += 14) for (const z of [4.9, -4.8]) { k.ext([[-0.06, -0.2], [0.06, -0.2], [0.055, 0.92], [0.0, 1.02], [-0.055, 0.96]], 0.13, ['#d4d2c8', 0.5], x, roadY(x), z, 0.015, 0.6); k.box(0.118, 0.2, 0.135, ['#16191a', 0.5], x, roadY(x) + 0.78, z); k.box(0.125, 0.15, 0.06, ['#a8281c', 0.15, 0.3], x, roadY(x) + 0.78, z); }
  k.box(16, 6, 34, QU, SEA_A - 8, -3.0, -6, 0, 0, 0, 0.5); k.box(16, 6, 34, QU, SEA_B + 8, -3.0, -6, 0, 0, 0, 0.5); for (const x of [SEA_A + 0.12, SEA_B - 0.12]) for (let i = 0; i < 9; i++) if (Math.abs(9 - i * 4 - 0.5) > 4.5) { k.cyl(0.42, 0.42, 0.35, ['#0d0f0f', 0.95], x, -0.75, 9 - i * 4, 0, 0, Math.PI / 2, 16); k.cyl(0.2, 0.2, 0.36, '#2a2d2d', x, -0.75, 9 - i * 4, 0, 0, Math.PI / 2, 12); }
  k.box(0.7, 0.3, 34, C.yellow, SEA_A - 0.4, 0.05, -6); k.box(0.7, 0.3, 34, C.yellow, SEA_B + 0.4, 0.05, -6);
  for (const z of [10, 5.4, -5.4, -12, -20]) for (const x of [SEA_A - 2, SEA_B + 2]) { k.cyl(0.24, 0.3, 0.6, C.dark, x, 0.3, z, 0, 0, 0, 14); k.cyl(0.38, 0.34, 0.16, C.dark, x, 0.62, z, 0, 0, 0, 14); k.cyl(0.45, 0.45, 0.06, C.dark, x, 0.03, z, 0, 0, 0, 14); }
  const by = roadY(322);
  k.box(34, 0.8, 10.2, C.concrete, 322, by - 0.55, 0);
  for (const z of [5, -5]) { k.cyl(0.055, 0.055, 34, C.red, 322, by + 1.08, z, 0, 0, Math.PI / 2, 10); k.ext([[-17, 0.42], [17, 0.42], [17, 0.54], [-17, 0.54]], 0.09, C.steel, 322, by, z, 0.02); k.ext([[-17, 0.62], [17, 0.62], [17, 0.74], [-17, 0.74]], 0.09, C.steel, 322, by, z, 0.02); k.box(34, 0.2, 0.5, QU, 322, by - 0.05, z); for (let i = -8; i <= 8; i++) { k.box(0.1, 1.2, 0.12, C.steel, 322 + i * 2, by + 0.5, z); k.box(0.22, 0.03, 0.24, C.steel, 322 + i * 2, by + 0.07, z); } }
  for (const x of [313, 331]) k.box(1.4, 8, 8, C.concrete, x, by - 4.8, 0);
  // railway
  for (let x = 662; x < 1062; x += 40) k.ext([[-2.7, -0.15], [2.7, -0.15], [1.9, 0.2], [-1.9, 0.2]], 40, ['#77736c', 0.95, 0, L.gravel], 0, 0, 0).parts.at(-1).p.forEach((v, i, p) => { if (i % 3 === 0) { const X = p[i]; p[i] = p[i + 2] + x + 20; p[i + 2] = -X - 9; } }), k.parts.at(-1).n.forEach((v, i, p) => { if (i % 3 === 0) { const X = p[i]; p[i] = p[i + 2]; p[i + 2] = -X; } });
  for (let x = 664; x < 1060; x += 1.5) { k.box(0.26, 0.12, 2.5, ['#6f665c', 0.9, 0, L.wood], x, 0.22, -9); for (const z of [-8.28, -9.72]) k.box(0.2, 0.035, 0.3, RS, x, 0.29, z); }
  for (const z of [-8.28, -9.72]) for (let x = 663; x < 1061; x += 39.8) { k.box(39.8, 0.13, 0.05, RS, x + 19.9, 0.35, z); k.box(39.8, 0.035, 0.075, ['#c9cdcd', 0.18, 1], x + 19.9, 0.425, z); k.box(39.8, 0.02, 0.14, RS, x + 19.9, 0.3, z); }
  k.box(0.6, 1.2, 2.8, C.red, 967, 1.1, -9); k.box(0.64, 0.3, 2.8, C.white, 967, 1.2, -9);
  for (let x = 668; x < 964; x += 26) { const M = ['#8b9496', 0.5, 0.7]; for (const q of [-0.13, 0.13]) k.box(0.06, 7.6, 0.1, M, x + q, 3.8, -11.6); for (let i = 0; i < 12; i++) k.box(0.3, 0.035, 0.03, M, x, 0.6 + i * 0.6, -11.6, 0, 0, i % 2 ? 0.7 : -0.7); k.box(0.7, 0.4, 0.7, QU, x, 0.2, -11.6); k.cyl(0.035, 0.035, 2.9, M, x, 6.95, -10.2, Math.PI / 2 + 0.06, 0, 0, 8); k.cyl(0.03, 0.03, 2.8, M, x, 6.45, -10.2, Math.PI / 2 - 0.28, 0, 0, 8); for (let i = 0; i < 4; i++) k.cyl(0.07, 0.07, 0.04, ['#5a2f22', 0.25], x, 6.98, -11.3 + i * 0.08, Math.PI / 2, 0, 0, 10); k.cyl(0.025, 0.025, 1.0, M, x, 6.45, -9, 0, 0, 0, 6); }
  for (let x = 668; x < 964; x += 26) { k.box(26, 0.025, 0.025, C.dark, x + 13, 5.98, -9); for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6, y = t => 6.92 - Math.sin(t * Math.PI) * 0.42; k.box(26 / 6 + 0.02, 0.022, 0.022, C.dark, x + (a + b) * 13, (y(a) + y(b)) / 2, -9, 0, 0, Math.atan((y(b) - y(a)) / (26 / 6))); if (i) k.box(0.012, y(a) - 5.98, 0.012, C.dark, x + a * 26, (y(a) + 5.98) / 2, -9); } }
  g.add(k.lengths(90));
  return g;
}

export function instanced(geo, mat, list, shadow = true) {
  const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(), c = new THREE.Color();
  list.forEach(([x, y, z, s = 1, sy = s], i) => { o.position.set(x, y, z); o.rotation.set((x * 7.1 % 1) * 0.05, (x * 3.7 + z) % 6.28, (z * 5.3 % 1) * 0.05); o.scale.set(s, sy, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const v = 0.8 + Math.abs(x * 12.9898 + z * 78.233) % 1 * 0.42; m.setColorAt(i, c.setRGB(v * (0.94 + Math.abs(z * 3.3) % 1 * 0.2), v, v * 0.94)); });
  m.castShadow = shadow; m.receiveShadow = true; m.computeBoundingSphere(); return m;
}
// long rows are split so that only the part in view is drawn
function rows(geo, mat, list, shadow, step = 90) {
  const g = new THREE.Group(), by = {}; for (const p of list) (by[Math.floor(p[0] / step)] ||= []).push(p); for (const b of Object.values(by)) g.add(instanced(geo, mat, b, shadow)); return g;
}
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }, lin = h => { const c = K(h); return [c.r, c.g, c.b]; }, dim = (c, k) => c.map(v => v * k);
function trunk(c, h, r, col, bend = 0) { const n = SMALL ? 4 : 6, k = dim(lin(col), 1.1); for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, m = (a + b) / 2; c.card('bark', [Math.cos(m) * r * 0.87, -0.3, Math.sin(m) * r * 0.87], [Math.cos(m) * r * 0.2 + bend, h, Math.sin(m) * r * 0.2], [-Math.sin(m) * r * 0.5, 0, Math.cos(m) * r * 0.5], [Math.cos(m), 0.1, Math.sin(m)], dim(k, 0.6), k); } }
// a spruce: whorls of drooping branches, older and wider towards the ground
export function pine(snowy) {
  const c = new Cards(), lv = SMALL ? 8 : 13, kind = snowy ? 'snowpine' : 'pine', tip = snowy ? [0.36, 0.43, 0.40] : lin('#647f50'), H = 6.6; trunk(c, H - 0.3, 0.2, '#6a5444');
  for (let l = 0; l < lv; l++) {
    const t = l / (lv - 1), y = 0.7 + t * (H - 1.1), R = 1.95 * (1 - t) ** 0.82 + 0.22, n = Math.round((SMALL ? 5 : 7) - t * 2.5), o = l * 2.4;
    for (let i = 0; i < n; i++) {
      const a = o + i / n * 6.283 + (rnd() - 0.5) * 0.5, r = R * (0.82 + rnd() * 0.3), dx = Math.cos(a), dz = Math.sin(a), droop = r * (0.30 + rnd() * 0.14) - t * 0.3, A = [dx * 0.06, y, dz * 0.06], B = [dx * r, y - droop, dz * r], hw = r * 0.40 + 0.12, sh = 0.34 + t * 0.2, roll = (i % 2 ? 1 : -1) * (0.45 + rnd() * 0.35);
      const nr = unit([dx * 0.75, 0.75, dz * 0.75]), w = [-dz * Math.cos(roll) * hw, Math.sin(roll) * hw, dx * Math.cos(roll) * hw]; c.card(kind, A, B, w, [unit([dx * 0.4, 0.9, dz * 0.4]), nr], dim(tip, sh), dim(tip, 0.92 + rnd() * 0.25), i % 2);
      if (!SMALL) { const r2 = roll - Math.sign(roll) * 1.35; c.card(kind, A, [B[0], B[1] - 0.06, B[2]], [-dz * Math.cos(r2) * hw * 0.85, Math.sin(r2) * hw * 0.85, dx * Math.cos(r2) * hw * 0.85], nr, dim(tip, sh * 0.85), dim(tip, 0.8)); }
    }
  }
  for (let i = 0; i < 2; i++) c.card(kind, [0, H - 1.0, 0], [0, H + 0.5, 0], [Math.cos(i * 1.57) * 0.22, 0, Math.sin(i * 1.57) * 0.22], [0, 1, 0], tip, tip);
  return c.geometry();
}
// leaves in clumps over the crown; a: half width, b: half height, y: middle
function crown(c, n, a, b, y, size, hex, x0 = 0, z0 = 0) {
  const k = lin(hex); for (let i = 0; i < n; i++) {
    const v = 0.94 - 1.88 * (i + 0.5) / n, ph = i * 2.39996, q = Math.sqrt(1 - v * v), r = 0.62 + rnd() * 0.42, d = [Math.cos(ph) * q, v, Math.sin(ph) * q], P = [x0 + d[0] * a * r, y + d[1] * b * r, z0 + d[2] * a * r], s = size * (0.75 + rnd() * 0.5);
    const f = rnd() * 6.28, e = (rnd() - 0.5) * 1.2, w = [Math.cos(f) * s, Math.sin(e) * s * 0.4, Math.sin(f) * s], u = unit([(rnd() - 0.5) * 0.9, 1, (rnd() - 0.5) * 0.9]), nr = unit([d[0], d[1] * 0.8 + 0.35, d[2]]), sh = (0.42 + 0.58 * smooth(0.62, 1.0, r)) * (0.62 + 0.38 * smooth(-0.8, 0.7, v)) * (0.85 + rnd() * 0.3);
    c.card('leaf', P.map((p, j) => p - u[j] * s), P.map((p, j) => p + u[j] * s), w, nr, dim(k, sh * 0.86), dim(k, sh));
  }
}
function poplar() { const c = new Cards(); trunk(c, 8, 0.24, '#8a7a66'); crown(c, SMALL ? 44 : 190, 1.1, 4.4, 5.5, SMALL ? 0.85 : 0.5, '#5d7440'); return c.geometry(); }
function lime() { const c = new Cards(); trunk(c, 4.5, 0.26, '#7d6c5a'); const m = SMALL ? 0.35 : 1; crown(c, 84 * m | 0, 2.3, 2.0, 4.6, SMALL ? 1.2 : 0.72, '#586d3a'); crown(c, 36 * m | 0, 1.4, 1.3, 6.2, SMALL ? 1.1 : 0.66, '#63783f', 0.5, 0.2); crown(c, 30 * m | 0, 1.3, 1.0, 3.9, SMALL ? 1 : 0.62, '#536836', -1.6, 0.5); return c.geometry(); }
function bush() { const c = new Cards(); crown(c, SMALL ? 10 : 34, 0.85, 0.6, 0.5, SMALL ? 0.46 : 0.36, '#586b39'); crown(c, SMALL ? 4 : 9, 0.5, 0.4, 0.35, 0.36, '#7d8a45', 0.8, 0.2); return c.geometry(); }
function birch() {
  const c = new Cards(); trunk(c, 5.6, 0.12, '#d9d4c8', 0.25); const k = [0.42, 0.36, 0.34]; for (let i = 0; i < (SMALL ? 9 : 18); i++) { const a = i * 2.4, y = 1.9 + i / (SMALL ? 9 : 18) * 3.4, l = 2.1 - (y - 1.9) * 0.28, dx = Math.cos(a), dz = Math.sin(a), q = rnd() * 3.1, w = 0.75 * l / 2; c.card('twig', [0.1, y, 0], [dx * l * 0.72, y + l * 0.72, dz * l * 0.72], [-dz * Math.cos(q) * w, Math.sin(q) * w, dx * Math.cos(q) * w], unit([dx, 0.6, dz]), k, dim(k, 1.5)); } return c.geometry();
}
function tuft(hex, h = 0.62) { const c = new Cards(), k = lin(hex); for (let i = 0; i < 3; i++) { const a = i * 1.047 + 0.2, w = 0.42; c.card('grass', [Math.sin(a) * 0.1, -0.04, 0], [Math.sin(a) * 0.1 + 0.05, h, 0.04], [Math.cos(a) * w, 0, Math.sin(a) * w], [0, 1, 0.12], dim(k, 0.42), k); } return c.geometry(); }

function gable(d, w, h) { // ridge runs along x
  const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2);
  return g;
}
const WIN = ['#dcd9cf', 0.5, 0.02], TILE = L.tile;
// a window with frame, bars and sill, standing a little out of the wall
function pane(k, gl, x, y, z, w, h, on, bars = 1) {
  k.bx(w + 0.22, h + 0.24, 0.09, 0.015, WIN, x, y, z); (gl).box(w, h, 0.1, [on ? C.lamp : '#3a4440', 0.1, 0, 0, on || 0.1], x, y, z + 0.006); for (let i = 1; i <= bars; i++) k.box(0.05, h, 0.125, WIN, x - w / 2 + w * i / (bars + 1), y, z); k.box(w, 0.045, 0.125, WIN, x, y + h * 0.16, z); k.bx(w + 0.36, 0.06, 0.2, 0.012, WIN, x, y - h / 2 - 0.13, z + 0.05);
}
function house(k, gl, x, z, w, h, d, wall, roof, y = null, wood = false) {
  const gy = y === null ? Math.max(0, height(x, z)) - 0.3 : y, snowy = roof === C.snow, WL = [wall, 0.85, 0, wood ? L.plank : L.plaster];
  k.box(w, h, d, WL, x, gy + h / 2, z, 0, 0, 0, 0.6); k.box(w + 0.12, 0.5, d + 0.12, ['#6f6c66', 0.9, 0, L.concrete], x, gy + 0.2, z); k.add(gable(d, w - 0.02, d * 0.48 - 0.1), WL, x, gy + h, z);
  // roof slabs with thickness, ridge, gutters and pipes
  const a = Math.atan(0.48 * 2), sl = (d / 2 + 0.42) / Math.cos(a), R = snowy ? [C.snow, 0.7, 0, L.snow] : [roof, 0.8, 0, TILE]; for (const s of [1, -1]) { const my = gy + h + d * 0.48 - Math.sin(a) * sl / 2 + 0.06, mz = z + s * Math.cos(a) * sl / 2; k.bx(w + 0.6, snowy ? 0.3 : 0.12, sl, snowy ? 0.1 : 0.02, R, x, my + (snowy ? 0.1 : 0), mz, s * a, 0, 0); if (snowy) k.box(w + 0.62, 0.1, sl + 0.02, ['#3a3430', 0.7, 0, L.wood], x, my - 0.08, mz, s * a, 0, 0); k.cyl(0.065, 0.065, w + 0.6, ['#767d7c', 0.4, 0.7], x, gy + h - 0.2, z + s * (d / 2 + 0.5), 0, 0, Math.PI / 2, 8); }
  if (!snowy) k.cyl(0.1, 0.1, w + 0.6, R, x, gy + h + d * 0.48 + 0.1, z, 0, 0, Math.PI / 2, 8); k.cyl(0.045, 0.045, h, ['#767d7c', 0.4, 0.7], x - w / 2 + 0.12, gy + h / 2, z + d / 2 + 0.07, 0, 0, 0, 8); if (wood) for (const s of [-1, 1]) k.box(0.16, h, 0.05, WIN, x + s * (w / 2 - 0.08), gy + h / 2, z + d / 2 + 0.02);
  const cols = Math.max(2, Math.round(w / 2)), fl = Math.max(1, Math.round(h / 2.6));
  for (let f = 0; f < fl; f++) for (let i = 0; i < cols; i++) { const wx = x - w / 2 + (i + 0.5) * w / cols, wy = gy + 1.5 + f * 2.5; if (wy > gy + h - 0.4) continue; if (!f && i === cols - 1 && cols > 2) { k.bx(1.0, 2.0, 0.1, 0.02, [wood ? '#3b2a22' : '#4b3527', 0.6, 0, L.plank], wx, gy + 1.15, z + d / 2 + 0.02); k.box(1.2, 0.2, 0.7, ['#8a8780', 0.9, 0, L.concrete], wx, gy + 0.2, z + d / 2 + 0.3); continue; } pane(k, gl, wx, wy, z + d / 2 + 0.02, 0.74, 1.0, rnd() > 0.35 ? 0.5 + rnd() * 0.5 : 0); }
  k.box(0.7, 1.5, 0.7, C.brickDark, x + w * 0.25, gy + h + d * 0.4, z - d * 0.12); k.box(0.84, 0.12, 0.84, ['#8a8780', 0.9, 0, L.concrete], x + w * 0.25, gy + h + d * 0.4 + 0.78, z - d * 0.12); if (snowy) k.bx(0.8, 0.14, 0.8, 0.05, C.snow, x + w * 0.25, gy + h + d * 0.4 + 0.9, z - d * 0.12);
}

function mill(g, k, gl) {
  const bay = [[0, 0], [7, 0], [7, 5.2], [0, 8.4]], QC = ['#bcb6a6', 0.85, 0, L.concrete]; k.box(66, 0.08, 11.3, ['#6f6d68', 0.9, 0, L.concrete], -13, 0.0, -10.7);
  for (let i = 0; i < 6; i++) {
    const x = -32 + i * 7;
    k.ext(bay, 17, C.brick, x, 0, -25);
    k.ext([[0, 5.1], [0.3, 5.1], [0.3, 8.3], [0, 8.3]], 16, C.glass, x - 0.12, 0, -25);
    k.ext([[0, 8.4], [7.1, 5.2], [7.1, 5.38], [0, 8.62]], 17.6, [C.spruce, 0.5, 0.2, L.seam], x, 0, -25); k.ext([[0, 8.3], [7.1, 5.06], [7.1, 5.22], [0, 8.46]], 17.3, ['#c9c4b6', 0.8, 0, L.plaster], x, 0, -25); k.box(0.55, 5.1, 0.3, C.brick, x, 2.55, -16.45); k.cyl(0.06, 0.06, 5, ['#4d5553', 0.5, 0.6], x + 0.42, 2.6, -16.38, 0, 0, 0, 8);
    for (let j = 0; j < 3; j++) { const wx = x + 1.5 + j * 2; if (i === 4 && j < 2) { if (!j) { k.bx(3.4, 3.5, 0.12, 0.03, ['#51615d', 0.5, 0.3, L.seam], wx + 1, 1.75, -16.46); k.box(3.8, 0.24, 0.3, QC, wx + 1, 3.6, -16.4); } continue; } k.box(1.5, 0.16, 0.3, QC, wx, 1.2, -16.4); k.box(1.6, 0.26, 0.16, C.brickDark, wx, 3.85, -16.44); k.box(1.36, 2.5, 0.1, ['#2b3433', 0.5, 0.4], wx, 2.5, -16.49); gl.box(1.24, 2.38, 0.1, [C.lamp, 0.1, 0, 0, 0.55 + (i * 3 + j) % 4 * 0.12], wx, 2.5, -16.475); for (const q of [-0.31, 0, 0.31]) k.box(0.035, 2.4, 0.12, ['#2b3433', 0.5, 0.4], wx + q, 2.5, -16.46); for (let q = 1; q < 5; q++) k.box(1.3, 0.035, 0.12, ['#2b3433', 0.5, 0.4], wx, 1.31 + q * 0.48, -16.46); }
  }
  k.box(43, 0.34, 0.34, QC, -11, 4.72, -16.4); k.box(43, 0.5, 0.2, ['#5b5852', 0.9, 0, L.concrete], -11, 0.25, -16.42);
  k.cyl(1.1, 1.9, 24, C.brick, 15, 12, -28, 0, 0, 0, 28); k.cyl(1.35, 1.15, 0.8, C.brickDark, 15, 24.0, -28, 0, 0, 0, 28); k.cyl(1.0, 1.0, 0.1, ['#050505', 1], 15, 24.42, -28, 0, 0, 0, 20); for (const y of [4, 8, 12, 16]) k.cyl(1.9 - y * 0.0333 + 0.03, 1.9 - y * 0.0333 + 0.04, 0.12, ['#4a4340', 0.7, 0.4], 15, y, -28, 0, 0, 0, 28);
  for (const y of [19.5, 21.2]) k.cyl(1.35, 1.42, 0.7, C.white, 15, y, -28, 0, 0, 0, 14);
  // gatehouse, gateposts, wall, barrier
  k.box(5.2, 3.4, 4, C.brick, 13.6, 1.7, -8.6, 0, 0, 0, 0.7); k.bx(6, 0.22, 4.8, 0.04, [C.spruce, 0.5, 0.2], 13.6, 3.5, -8.6); k.box(5.5, 0.3, 4.3, QC, 13.6, 0.15, -8.6); k.bx(3.7, 1.6, 0.08, 0.02, WIN, 13.6, 2, -6.6); for (const q of [-0.85, 0, 0.85]) k.box(0.07, 1.4, 0.14, WIN, 13.6 + q, 2, -6.55); k.bx(0.08, 1.6, 2.7, 0.02, WIN, 16.2, 2, -8.6); k.box(0.14, 1.4, 0.07, WIN, 16.25, 2, -8.6);
  gl.box(3.4, 1.3, 0.1, C.lamp, 13.6, 2, -6.56); gl.box(0.1, 1.3, 2.4, C.lamp, 16.24, 2, -8.6);
  for (const z of [-5.3, 5.6]) { k.box(1.1, 4.4, 1.1, C.brick, 18.4, 2.2, z, 0, 0, 0, 0.65); k.bx(1.46, 0.2, 1.46, 0.04, QC, 18.4, 4.45, z); k.bx(1.26, 0.16, 1.26, 0.04, QC, 18.4, 4.62, z); k.box(1.3, 0.5, 1.3, QC, 18.4, 0.25, z); k.cyl(0.16, 0.2, 0.18, C.dark, 18.4, 4.78, z, 0, 0, 0, 14); gl.add(new THREE.SphereGeometry(0.34, 18, 12), ['#FFF3CF', 0.1, 0, 0, 0.9], 18.4, 5.16, z); }
  for (let i = 0; i < 9; i++) { const y = roadY(22 + i * 7) * 0.9; k.box(7, 3.2, 0.36, C.brick, 22.4 + i * 7.2, 0.6 + y, -14.4, 0, 0, 0, 0.6); k.box(0.6, 3.5, 0.56, C.brick, 18.9 + i * 7.2, 0.7 + y, -14.4, 0, 0, 0, 0.6); k.bx(7.1, 0.12, 0.56, 0.03, QC, 22.4 + i * 7.2, 2.26 + y, -14.4); k.bx(0.8, 0.14, 0.76, 0.03, QC, 18.9 + i * 7.2, 2.5 + y, -14.4); }
  const bar = new THREE.Group(), bk = new Kit();
  for (let i = 0; i < 9; i++) bk.bx(0.07, 0.13, 1.002, 0.02, [i % 2 ? C.white : C.red, 0.35], 0, 0, 0.5 + i);
  bk.bx(0.4, 0.5, 0.7, 0.04, [C.dark, 0.6, 0.3], 0, 0, -0.5);
  bar.add(bk.mesh()); bar.position.set(19.6, 1.15, -4.7); g.add(bar); g.userData.barrier = bar;
  k.bx(0.42, 1.25, 0.42, 0.04, C.yellow, 19.6, 0.62, -4.7); k.box(0.6, 0.1, 0.6, QC, 19.6, 0.06, -4.7);
  for (let i = 0; i < 7; i++) { // blankets waiting on the dock
    const x = -2 - i * 3.1, z = -8.5 - (i % 2) * 2.4; for (const q of [-0.36, 0, 0.36]) k.box(1.2, 0.1, 0.1, C.wood, x, 0.09, z + q); for (let q = 0; q < 6; q++) k.box(0.15, 0.025, 0.84, C.wood, x - 0.5 + q * 0.2, 0.155, z);
    ['#8f2a22', '#c9c4b4', '#24504a', '#b8893a'].forEach((c, j) => { for (const q of [-0.28, 0.28]) k.bx(0.53, 0.26, 0.78, 0.07, [c, 0.95, 0, L.plaster], x + q, 0.31 + j * 0.265, z); });
  }
}

function plain(g, k, gl, spin) {
  for (const [x, z, w, h, d, c, r] of [[104, -32, 7, 3, 6, '#d8ccb2', '#95492f'], [113, -38, 6, 3.4, 6, '#c2b08d', '#86402c'], [121, -31, 8, 3, 6, C.white, '#95492f'], [131, -40, 6, 3, 6, '#cbb592', '#743a2b'], [139, -33, 7, 3.2, 6, '#d6cdb8', '#95492f'], [150, -42, 7, 3, 6, '#c4ae8c', '#86402c'], [96, -44, 6, 3, 5, '#d8ccb2', '#743a2b']]) house(k, gl, x, z, w, h, d, c, r);
  const cy = height(126, -54) - 0.4;
  const CH = ['#d9d0bd', 0.85, 0, L.plaster], cz = ['#9a968c', 0.9, 0, L.concrete]; k.box(5, 12, 5, CH, 126, cy + 6, -54, 0, 0, 0, 0.6); for (const y of [4.2, 8.2, 11.9]) k.bx(5.3, 0.22, 5.3, 0.05, cz, 126, cy + y, -54); for (const y of [2.6, 6.4]) { k.bx(0.9, 1.9, 0.1, 0.02, cz, 126, cy + y, -51.47); k.box(0.6, 1.6, 0.12, C.glass, 126, cy + y, -51.45); } for (let i = 0; i < 4; i++) { k.bx(1.0, 2.6, 0.1, 0.02, cz, 130.4 + i * 2.7, cy + 3, -50.97); k.box(0.7, 2.3, 0.12, C.glass, 130.4 + i * 2.7, cy + 3, -50.95); } k.cyl(0.04, 0.05, 2.2, ['#b58a3a', 0.3, 0.9], 126, cy + 22, -54, 0, 0, 0, 6); k.box(0.7, 0.07, 0.07, ['#b58a3a', 0.3, 0.9], 126, cy + 22.5, -54); k.add(new THREE.ConeGeometry(3.9, 9, 4, 1).toNonIndexed(), ['#3f6b5f', 0.5, 0.5, L.seam], 126, cy + 16.5, -54, 0, Math.PI / 4);
  k.box(13, 6, 6, CH, 135, cy + 3, -54, 0, 0, 0, 0.6); k.add(gable(7, 13.4, 3.6), ['#8f4432', 0.8, 0, L.tile], 135, cy + 6, -54); gl.cyl(1, 1, 0.1, '#FFF3CF', 126, cy + 9.6, -51.4, Math.PI / 2, 0, 0, 14);
  const TW = ['#d8d9d6', 0.45, 0.02, 0];
  for (const [x, z, s] of [[176, -62, 1], [204, -78, 1.2], [236, -66, 1.05], [262, -88, 1.2]]) {
    const y = height(x, z);
    k.cyl(0.4 * s, 0.8 * s, 24 * s, TW, x, y + 12 * s, z, 0, 0, 0, 22); k.add(new THREE.CapsuleGeometry(0.62, 1.9, 5, 12).rotateX(Math.PI / 2), TW, x, y + 24.1 * s, z + 0.3);
    const r = new THREE.Group(), q = new Kit();
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const bl = (y0, y1, c) => { const g0 = new THREE.ExtrudeGeometry(new THREE.Shape([[-0.16, 0.3], [0.2, 0.3], [0.62, 2.0], [0.46, 4], [0.12, 10], [-0.02, 10], [-0.18, 2]].filter(p => p).map(p => new THREE.Vector2(p[0] * s, p[1] * s))), { depth: 0.06, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }); q.add(g0, c, 0, 0, 0, 0, 0, a); }; bl(0, 1, TW); }
    q.add(new THREE.SphereGeometry(0.62, 16, 10).scale(1, 1, 1.3), TW, 0, 0, 0.1);
    r.add(q.mesh(paint, false)); r.position.set(x, y + 24 * s, z + 1.9); g.add(r); spin.push(r);
  }
  const bales = [], bl = new Kit(); bl.cyl(0.75, 0.75, 1.2, ['#a98f4e', 0.95, 0, L.grass], 0, 0, 0, Math.PI / 2, 0, 0, 22); for (const z of [-0.3, 0, 0.3]) bl.cyl(0.756, 0.756, 0.05, ['#7d6c3c', 0.9], 0, 0, z, Math.PI / 2, 0, 0, 22);
  for (let i = 0; i < 26; i++) { const x = 70 + rnd() * 170, z = -22 - rnd() * 34; bales.push([x, height(x, z) + 0.6, z]); }
  g.add(instanced(bl.geometry(), herd, bales));
  for (const [x, a, b] of [[254, 'Szczecin', '86 km'], [392, 'Port', 'Promy / Ferries']]) { // motorway signs
    const y = roadY(x);
    for (const z of [5.6, -5.4]) { k.cyl(0.16, 0.18, 7.6, C.steel, x, y + 3.8, z, 0, 0, 0, 14); k.box(0.7, 0.3, 0.7, ['#8f8d84', 0.85, 0, L.concrete], x, y + 0.1, z); }
    for (const q of [5.5, 7.1]) k.bx(0.16, 0.16, 11.2, 0.02, C.steel, x + 0.14, y + q, 0.1); for (let i = 0; i < 9; i++) k.box(0.08, 1.9, 0.08, C.steel, x + 0.14, y + 6.3, -4.4 + i * 1.1, i % 2 ? 0.6 : -0.6); k.bx(0.07, 3, 7.5, 0.02, ['#8e9795', 0.4, 0.8], x, y + 6.3, 0.2);
    const t = textTexture(768, 300, (c, w, h) => { c.fillStyle = '#17573f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 9; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#fff'; c.font = '700 110px Overpass, sans-serif'; c.fillText(a, 50, 135); c.font = '600 70px Overpass, sans-serif'; c.fillText(b, 50, 240); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.9), board(t)); p.position.set(x - 0.05, y + 6.3, 0.2); p.rotation.y = -Math.PI / 2; g.add(p);
  }
}

function ports(k, gl) {
  for (const [b, s] of [[SEA_A, -1], [SEA_B, 1]]) {
    for (let i = 0; i < 18; i++) {
      const x = b + s * (5 + (i % 6) * 8.8), z = -20 - Math.floor(i / 6) * 4, n = 1 + Math.floor(rnd() * 3); if (Math.abs(x - 700) < 8 && z > -22) continue;
      for (let y = 0; y < n; y++) { const c = ['#3a6179', '#b0883a', '#8f4c37', '#4b6a5c', '#6c7877', C.red][Math.floor(rnd() * 6)]; if (i < 6) tank(k, c, x, 0.1 + y * 2.65, z); else k.box(8, 2.6, 2.5, [c, 0.6, 0.1, L.seam], x, 1.4 + y * 2.65, z, 0, 0, 0, 0.8); }
    }
    for (const [x, z, h] of [[b + s * 18, -36, 24], [b + s * 44, -42, 28]]) {
      for (const q of [-3, 3]) { k.box(0.7, h, 0.7, C.blue, x + q, h / 2, z - 3); k.box(0.7, h, 0.7, C.blue, x + q, h / 2, z + 3); }
      k.bx(7, 3, 7, 0.1, [C.blue, 0.5, 0.1, L.plate], x, h, z); for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) k.box(0.16, 0.16, 30, C.blue, x + a, h + 6 + b, z + 6, -0.5); for (let i = 0; i < 22; i++) for (const a of [-0.5, 0.5]) k.box(0.08, 1.6, 0.08, C.blue, x + a, h + 6 + (i - 10.5) * 0.655, z + 6 + (i - 10.5) * 1.2, (i % 2 ? 0.75 : -0.75) - 0.5); k.box(0.3, 14, 0.3, C.blue, x, h + 7, z - 2, 0.2); for (let i = 0; i < 5; i++) for (const q of [-3, 3]) k.box(6, 0.16, 0.16, C.blue, x, 2 + i * h / 5.4, z + q, 0, 0, i % 2 ? 0.55 : -0.55); k.box(0.05, 0.05, 22, C.dark, x, h + 13.2, z + 8, -0.06);
      gl.box(0.6, 0.6, 0.6, '#FF5B40', x, h + 14.6, z + 18); gl.box(5, 0.8, 0.1, C.lamp, x, h + 0.6, z + 3.55);
    }
    for (let i = 0; i < 4; i++) { const x = b + s * (4 + i * 15); k.cyl(0.07, 0.12, 9, C.steel, x, 4.5, 6.6, 0, 0, 0, 12); k.cyl(0.2, 0.2, 0.5, ['#8f8d84', 0.85, 0, L.concrete], x, 0.2, 6.6, 0, 0, 0, 12); k.cyl(0.045, 0.05, 1.8, C.steel, x, 9.05, 5.8, Math.PI / 2 - 0.08, 0, 0, 8); k.bx(0.34, 0.12, 0.8, 0.04, C.steel, x, 9.06, 5); gl.box(0.26, 0.05, 0.6, ['#FFE9B8', 0.1, 0, 0, 1.8], x, 8.98, 5); }
    const hz = s > 0 ? -18 : -14.5;
    const tx = b + s * 24; k.box(15, 4.4, 7, ['#c9c8be', 0.5, 0.2, L.seam], tx, 2.2, hz, 0, 0, 0, 0.75); k.bx(16, 0.36, 8, 0.06, [C.spruce, 0.5, 0.2], tx, 4.5, hz); k.box(15.1, 0.4, 7.1, ['#6f6c66', 0.9, 0, L.concrete], tx, 0.2, hz); k.bx(13.2, 1.66, 0.08, 0.02, ['#39413f', 0.4, 0.5], tx, 2.4, hz + 3.5); for (let i = 0; i < 8; i++) gl.box(1.5, 1.46, 0.1, [C.lamp, 0.1, 0, 0, 0.5 + i * 3 % 5 * 0.12], tx - 5.6 + i * 1.6, 2.4, hz + 3.52); for (let i = 0; i < 3; i++) k.bx(1.2, 0.7, 0.9, 0.05, ['#a9aca6', 0.5, 0.4], tx - 5 + i * 4.4, 5, hz);
  }
  // lighthouse at the harbour mouth
  k.box(9, 4, 9, C.concrete, 470, -2.4, -52); k.cyl(1.9, 2.8, 22, C.brick, 470, 9, -52, 0, 0, 0, 30); k.cyl(2.28, 2.42, 3.4, [C.white, 0.7, 0, L.brick], 470, 8, -52, 0, 0, 0, 30); k.cyl(2.75, 2.2, 0.6, ['#8f8d84', 0.85, 0, L.concrete], 470, 20, -52, 0, 0, 0, 30); for (const y of [20.6, 21, 21.35]) k.add(new THREE.TorusGeometry(2.62, 0.035, 5, 30).rotateX(Math.PI / 2), C.white, 470, y, -52); for (let i = 0; i < 18; i++) k.cyl(0.03, 0.03, 1.1, C.white, 470 + Math.cos(i * 0.349) * 2.62, 20.8, -52 + Math.sin(i * 0.349) * 2.62, 0, 0, 0, 5);
  gl.cyl(1.3, 1.3, 2.3, ['#FFF3CF', 0.1, 0, 0, 1.2], 470, 21.5, -52, 0, 0, 0, 16); for (let i = 0; i < 8; i++) k.box(0.07, 2.3, 0.07, C.dark, 470 + Math.cos(i * 0.785) * 1.33, 21.5, -52 + Math.sin(i * 0.785) * 1.33); k.add(new THREE.SphereGeometry(1.6, 20, 10, 0, 6.3, 0, 1.57).scale(1, 0.85, 1), [C.red, 0.45, 0.1, L.seam], 470, 22.6, -52); k.cyl(0.04, 0.06, 1.6, C.dark, 470, 24.6, -52); for (const y of [3, 13, 17]) { k.box(0.6, 1.2, 0.2, C.glass, 470, y, -52 + 2.75 - y * 0.041); }
  for (const [x, z, s] of [[530, -44, 1], [585, -70, 1.5], [612, -38, 0.9]]) { // sailing boats
    const y = WATER + s; k.ext([[-3 * s, 0], [3.4 * s, 0], [2.4 * s, -1.2 * s], [-2.4 * s, -1.2 * s]], 1.7 * s, [C.white, 0.2], x, y, z, 0.22 * s); k.box(3 * s, 0.4 * s, 0.9 * s, ['#8b6a48', 0.4, 0, L.plank], x - 0.4 * s, y + 0.15 * s, z); k.box(0.12, 7 * s, 0.12, C.wood, x, y + 3.4 * s, z);
    k.ext([[0.2, 0], [2.8 * s, 0], [0.2, 6 * s]], 0.04, ['#d9d6cb', 0.8], x, y + 0.5 * s, z); k.ext([[-0.2, 0.4], [-2.4 * s, 0.4], [-0.2, 5.4 * s]], 0.08, C.red, x, y + 0.5 * s, z);
  }
  for (let i = 0; i < 5; i++) { const x = 486 + i * 36, z = i % 2 ? 13 : -15; const bc = [i % 2 ? C.red : C.spruce, 0.5, 0.1, L.plate]; k.cyl(1.0, 1.0, 0.5, bc, x, WATER + 0.3, z, 0, 0, 0, 20); k.cyl(0.24, 0.6, 2.0, bc, x, WATER + 1.4, z, 0, 0, 0, 16); k.cyl(0.14, 0.14, 0.3, C.dark, x, WATER + 2.5, z, 0, 0, 0, 10); gl.cyl(0.12, 0.12, 0.2, [C.lamp, 0.1, 0, 0, 1.6], x, WATER + 2.7, z, 0, 0, 0, 10); }
}

function north(g, k, gl) {
  for (const [x, z, c] of [[792, -24, C.red], [868, -27, '#8B3A2E'], [884, -36, '#b48f45']]) house(k, gl, x, z, 6, 2.8, 5, c, C.snow, null, true);
  for (const [x, z, f] of [[826, -19, 1], [829.5, -20.5, 1], [833, -18.6, -1], [838, -21, 1]]) { // reindeer
    const y = height(x, z), B = ['#66503f', 0.95, 0, L.grass], D = ['#4a382d', 0.95, 0, L.grass], P = ['#b3a48d', 0.95, 0, L.grass], H = ['#8d7b64', 0.6];
    k.ball(0.42, B, x, y + 1.18, z, 1.75, 0.82, 0.72, 16); k.ball(0.34, B, x + f * 0.42, y + 1.24, z, 1.1, 0.95, 0.72, 14); k.ball(0.22, P, x - f * 0.74, y + 1.25, z, 0.7, 0.9, 0.9, 10);
    for (const a of [-0.5, 0.5]) for (const b of [-0.14, 0.14]) { k.cyl(0.085, 0.05, 0.55, B, x + a, y + 0.82, z + b, 0, 0, 0, 8); k.cyl(0.042, 0.04, 0.6, D, x + a + 0.02, y + 0.32, z + b, 0, 0, 0.05, 7); }
    k.add(new THREE.CapsuleGeometry(0.16, 0.5, 5, 10), P, x + f * 0.78, y + 1.52, z, 0, 0, -f * 0.75); k.ball(0.15, B, x + f * 1.1, y + 1.82, z, 1.5, 0.9, 0.85, 12); k.ball(0.09, D, x + f * 1.32, y + 1.76, z, 1.1, 0.9, 0.9, 10);
    for (const b of [-1, 1]) { k.pipe([[x + f * 1.0, y + 1.95, z + b * 0.06], [x + f * 0.82, y + 2.25, z + b * 0.24], [x + f * 0.92, y + 2.6, z + b * 0.36], [x + f * 1.15, y + 2.82, z + b * 0.3]], 0.022, H, 8, 5); k.pipe([[x + f * 0.85, y + 2.4, z + b * 0.3], [x + f * 0.66, y + 2.6, z + b * 0.34]], 0.016, H, 3, 4); k.pipe([[x + f * 0.98, y + 2.02, z + b * 0.08], [x + f * 1.22, y + 2.18, z + b * 0.16]], 0.016, H, 3, 4); k.ball(0.05, B, x + f * 0.98, y + 1.9, z + b * 0.15, 1, 0.6, 1.8, 8); }
  }
  // Narvik
  for (const [x, w, h, c] of [[978, 6.5, 5, '#b98a35'], [985.2, 6, 5.6, '#9c3a2a'], [1001.5, 7, 5.8, '#41697a'], [1009.4, 7, 5, '#d5cebf'], [1017.4, 7, 6, '#5a7560'], [1026, 8, 5, '#9c3a2a'], [1035, 7, 5.6, '#b98a35'], [1044, 8, 5, '#d5cebf']]) house(k, gl, x, -10.5, w, h, 7, c, C.snow, 0, true);
  for (let i = 0; i < 16; i++) house(k, gl, 972 + i * 6 + rnd() * 2, -20 - rnd() * 4, 5, 3.4 + rnd() * 2, 5, ['#9c3a2a', '#b98a35', '#41697a', '#d5cebf', '#5a7560'][i % 5], C.snow, 0.2, true);
  const sx = 993.4; // the shop
  const SW = [C.spruce, 0.75, 0, L.plank]; k.box(8.6, 5.6, 7, SW, sx, 2.8, -10.5, 0, 0, 0, 0.7); k.add(gable(7, 8.58, 3.2), SW, sx, 5.6, -10.5); { const a = Math.atan(3.4 / 3.9), sl = 3.95 / Math.cos(a); for (const q of [1, -1]) { k.bx(9.2, 0.34, sl, 0.12, C.snow, sx, 7.42, -10.5 + q * 1.97, q * a); k.box(9.24, 0.12, sl + 0.04, ['#3a3430', 0.7, 0, L.wood], sx, 7.2, -10.5 + q * 1.97, q * a); } }
  for (const q of [-4.22, 4.22]) k.box(0.18, 5.6, 0.08, WIN, sx + q, 2.8, -6.97); k.box(8.7, 0.16, 0.12, WIN, sx, 3.98, -6.95); k.box(8.8, 0.5, 0.2, ['#5d5a55', 0.9, 0, L.concrete], sx, 0.25, -6.96);
  for (let i = 0; i < 24; i++) { const x = sx - 4.5 + (i + 0.5) * 0.375, c = [i % 4 < 2 ? C.red : '#e2ddd0', 0.85, 0, L.plaster]; k.box(0.377, 0.035, 1.5, c, x, 3.5, -6.3, 0.28); k.ball(0.19, c, x, 3.27, -5.58, 1, 1, 0.12, 10); } for (const q of [-4.4, 4.4]) k.cyl(0.025, 0.025, 1.5, C.steel, sx + q, 3.3, -6.3, Math.PI / 2 + 0.28, 0, 0, 6);
  k.bx(4.9, 2.6, 0.1, 0.03, WIN, sx - 1.5, 1.75, -6.99); gl.box(4.6, 2.3, 0.1, ['#FFD890', 0.1, 0, 0, 1.25], sx - 1.5, 1.75, -6.975); for (const q of [-0.77, 0.77]) k.box(0.07, 2.3, 0.16, WIN, sx - 1.5 + q, 1.75, -6.96); k.bx(5.1, 0.12, 0.6, 0.03, WIN, sx - 1.5, 0.55, -6.8);
  for (let i = 0; i < 5; i++) ['#D9362B', '#F2EFE6', '#2F6E93', '#E3B04B'].forEach((c, j) => k.bx(0.74, 0.19, 0.34, 0.06, [(i + j) % 2 ? c : ['#1C4A45', '#A9523C', '#d9d5c8', '#B0281d'][j], 0.95, 0, L.plaster], sx - 3.3 + i * 0.9, 0.72 + j * 0.195, -6.76));
  gl.box(1.5, 2.6, 0.06, '#FFD890', sx + 2.7, 1.3, -6.98);
  const sd = new THREE.Group(), dk = new Kit(); dk.bx(1.5, 2.6, 0.08, 0.02, [C.red, 0.4], 0.75, 1.3, 0); dk.bx(1.04, 1.34, 0.1, 0.02, [C.redDark, 0.4], 0.75, 1.75, 0); dk.box(0.9, 1.2, 0.11, C.glass, 0.75, 1.75, 0); dk.bx(1.0, 0.6, 0.1, 0.03, [C.redDark, 0.4], 0.75, 0.55, 0); dk.pipe([[1.36, 1.0, 0.06], [1.36, 1.05, 0.13], [1.36, 1.45, 0.13], [1.36, 1.5, 0.06]], 0.016, ['#c9a24a', 0.25, 0.9], 8, 6);
  sd.add(dk.mesh()); sd.position.set(sx + 1.95, 0, -6.9); g.add(sd); g.userData.shopDoor = sd;
  const sign = textTexture(900, 130, (c, w, h) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); c.fillStyle = C.ink; c.font = '800 expanded 84px Anybody, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Ull og Varme', w / 2, h / 2 + 4); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.07), board(sign)); sp.position.set(sx, 4.75, -6.87); k.bx(7.6, 1.24, 0.1, 0.03, [C.ink, 0.5], sx, 4.75, -6.935); g.add(sp);
  for (let x = 971; x < 1101; x += 13) { k.box(13, 0.16, 2.2, ['#b9c0c4', 0.8, 0, L.snow], x + 6.5, 0.1, -5.6); k.box(13, 0.17, 0.16, ['#77777a', 0.9, 0, L.concrete], x + 6.5, 0.1, -4.46); for (let i = 0; i < 5; i++) k.ball(0.5, C.snow, x + rnd() * 13, 0.1, -4.3 - rnd() * 0.2, 1.5 + rnd(), 0.45 + rnd() * 0.35, 0.8, 10); }
  for (let i = 0; i < 8; i++) { const x = 970.5 + i * 14; k.cyl(0.05, 0.075, 4.4, C.dark, x, 2.4, -4.7, 0, 0, 0, 12); k.cyl(0.11, 0.14, 0.9, C.dark, x, 0.55, -4.7, 0, 0, 0, 12); for (const y of [1.0, 4.3]) k.cyl(0.1, 0.1, 0.07, C.dark, x, y, -4.7, 0, 0, 0, 12); gl.cyl(0.21, 0.13, 0.46, ['#FFE3A6', 0.1, 0, 0, 1.4], x, 4.8, -4.7, 0, 0, 0, 14); for (let j = 0; j < 4; j++) k.box(0.022, 0.5, 0.022, C.dark, x + Math.cos(j * 1.57) * 0.18, 4.8, -4.7 + Math.sin(j * 1.57) * 0.18, 0, 0, 0); k.cyl(0.05, 0.28, 0.2, C.dark, x, 5.12, -4.7, 0, 0, 0, 14); k.ball(0.25, C.snow, x, 5.15, -4.7, 1, 0.6, 1, 12); }
}

function woods(g) {
  const F = foliage(), pop = [], lm = [], bs = [], p1 = [], p2 = [], b1 = [], gr = [], dry = [], m = SMALL ? 0.6 : 1;
  for (let x = 88; x < 246; x += 7.5) if (x < 180 || x > 232) pop.push([x, roadY(x) - 0.2, -6.9 - rnd() * 0.5, 0.9 + rnd() * 0.2, 0.85 + rnd() * 0.4]);
  for (let i = 0; i < 130 * m; i++) { const x = -60 + rnd() * 320, z = -44 - rnd() * 100; (i % 4 ? lm : pop).push([x, height(x, z) - 0.4, z, 0.9 + rnd() * 0.6, 0.8 + rnd() * 0.5]); }
  for (let i = 0; i < 190 * m; i++) { const x = 24 + rnd() * 410, z = rnd() > 0.5 ? 8 + rnd() * 12 : -17 - rnd() * 22; if (Math.abs(x - 322) > 18) bs.push([x, height(x, z) - 0.1, z, 0.5 + rnd() * 0.9]); }
  for (let i = 0; i < 420 * m; i++) { const x = 250 + rnd() * 184, z = -20 - rnd() * 104, y = height(x, z); if (y > 0.4) p1.push([x, y - 0.3, z, 0.75 + rnd() * 0.95]); }
  for (let i = 0; i < 900 * m; i++) {
    const x = 716 + rnd() * 250, z = rnd() > 0.45 ? -16 - rnd() * 22 : -38 - rnd() * 80, y = height(x, z);
    if (y < 0 || x > 905 && z < -24 || Math.abs(x - 833) < 13 && z > -30 || Math.abs(x - 856) < 19 && z > -29 || x > 730 && x < 800 && z > -31 || x > 922 && z > -26 || Math.abs(x - 792) < 7 || Math.abs(x - 868) < 6) continue;
    p2.push([x, y - 0.3, z, 0.65 + rnd() * 1.0]);
  }
  for (let x = 776; x < 890; x += 17) p2.push([x + rnd() * 5, -0.5, 9.5 + rnd() * 5, 0.8 + rnd() * 0.3]);
  for (let i = 0; i < 70; i++) { const x = 740 + rnd() * 200, z = -14.5 - rnd() * 9; if (x > 800 && Math.abs(x - 833) > 13 && Math.abs(x - 856) > 17) b1.push([x, height(x, z) - 0.2, z, 0.9 + rnd() * 0.4]); }
  // grass along the verge, thick beside the road and thinner away from it
  for (let i = 0; i < (SMALL ? 2600 : 12000); i++) { const x = -60 + rnd() * 496, r = rnd(), near = rnd() > 0.42, z = near ? 5.1 + r * r * 17 : -5.1 - r * r * 13; if (Math.abs(x - 322) < 19 || !near && x < 62 || x > 428) continue; gr.push([x, Math.abs(z) < 7 ? roadY(x) - 0.06 : height(x, z), z, 0.8 + rnd() * 0.9, (0.28 + rnd() * rnd() * 0.75) * (Math.abs(z) < 6 ? 0.8 : 1)]); }
  for (let i = 0; i < (SMALL ? 260 : 900); i++) { const x = 668 + rnd() * 290, z = rnd() > 0.4 ? 5.4 + rnd() * 14 : -12.5 - rnd() * 7; dry.push([x, height(x, z) - 0.03, z, 0.6 + rnd() * 0.6, 0.5 + rnd() * 0.7]); }
  g.add(rows(poplar(), F, pop), rows(lime(), F, lm), rows(bush(), F, bs, false), rows(pine(false), F, p1), rows(pine(true), F, p2), rows(birch(), F, b1), rows(tuft('#79793a'), F, gr, false, 45), rows(tuft('#a08a58', 0.5), F, dry, false, 60));
}

export function places() {
  const g = new THREE.Group(), k = new Kit(), gl = new Kit(), spin = [];
  mill(g, k, gl); plain(g, k, gl, spin); ports(k, gl); north(g, k, gl); woods(g);
  g.add(k.lengths(80), gl.lengths(160, glow, false));
  // place names, on scaffolding where something stands in front of them
  const sk = new Kit();
  const put = (w, x, z, h, lift, f, s, ry = 0, y = null, lit = false) => {
    const t = standing(w, h, f, s, lit), y0 = (y === null ? Math.max(height(x, z), height(x - 8, z), height(x + 8, z)) : y) - 0.15, W = t.userData.w;
    t.position.set(x, y0 + lift, z); t.rotation.y = ry; g.add(t);
    if (lift > 0.5) { const at = (a, b) => [x + Math.cos(ry) * a - Math.sin(ry) * -b, z - Math.sin(ry) * a + b]; for (let i = 0; i <= 8; i++) { const a = (i / 8 - 0.5) * W * 0.94; for (const b of [-0.3, -1.5]) { const p = at(a, b); sk.cyl(0.05, 0.05, lift + (b < -1 ? h * 0.8 : 1.4), C.steel, p[0], y0 + lift / 2 - 0.3 + (b < -1 ? h * 0.4 - 0.7 : 0), p[1], 0, 0, 0, 8); } if (i < 8) { const q = at(a + W * 0.94 / 16, -1.5); sk.box(Math.hypot(W * 0.1175, lift), 0.05, 0.05, C.steel, q[0], y0 + lift / 2, q[1], 0, ry, (i % 2 ? 1 : -1) * Math.atan2(lift, W * 0.1175)); } } const c = at(0, -0.9); sk.bx(W * 0.97, 0.12, 1.5, 0.02, ['#7a5f48', 0.9, 0, L.plank], c[0], y0 + lift - 0.06, c[1], 0, ry, 0); }
  };
  put('Łódź', 50, -24, 5.4, 2.6, C.red, C.redDark, 0.1); put('Poznań', 206, -32, 5.4, 2.4, C.white, '#C2B99F'); put('Świnoujście', 418, -30, 4, 2, C.white, '#9CA79C', 0, 7.5);
  put('Baltic', 523, -36, 6, 0, C.white, '#E2A98C', 0, WATER - 0.4); put('Trelleborg', 752, -27, 4, 4.2, C.lamp, '#8A6A3A', 0.08, null, true); put('Kiruna', 856, -25, 4.6, 4, C.lamp, '#8A6A3A', 0, null, true); put('Narvik', 944, -24, 4.6, 4.8, C.red, C.redDark, 0.08, 0);
  g.add(sk.lengths(90));
  g.userData.spin = spin; g.userData.live = new Set([g.userData.barrier, g.userData.shopDoor, ...spin]);
  return g;
}
