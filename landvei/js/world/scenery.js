// The land between Łódź and Narvik: ground, road, railway and everything that stands beside them.
import * as THREE from '../../vendor/three.min.js';
import { SimplexNoise } from '../../vendor/three.min.js';
import { Kit, C, paint, glow, standing, textTexture } from './kit.js';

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
    const ridge = 1 - Math.abs(N.noise(x * 0.016 + 3, z * 0.013)), peak = smooth(84, 170, far) * (26 + ridge * ridge * 58 + n * 12);
    h = mix(h, mix(h, -6, wet) * (1 - smooth(84, 104, far)) + peak, f);
  }
  return h;
}

const K = h => new THREE.Color(h);
const FIELD = ['#8FB26A', '#A9BC62', '#D9BE5F', '#7BA06A', '#C6C877', '#93A85A'].map(K);
const G = { grass: K('#7FA467'), moor: K('#6E8A64'), dark: K('#46664F'), rock: K('#6C7479'), snow: K('#EAF1F3'), shade: K('#B9CBD6'), sand: K('#D8C9A0'), bed: K('#5E6B5E') };
const tmp = new THREE.Color();
function colour(x, z, h, slope) {
  const n = fbm(x * 1.7, z * 1.7);
  tmp.copy(G.grass);
  if (x < 250 && z < -17) { const i = Math.floor((x + z * 0.35) / 17) * 7 + Math.floor(z / 26) * 3; tmp.copy(FIELD[((i % 6) + 6) % 6]); }
  tmp.lerp(G.moor, smooth(235, 290, x) * 0.9);
  if (x > 660) tmp.copy(G.dark);
  const snow = smooth(735, 850, x + n * 46);
  if (snow > 0.02) tmp.lerp(G.snow, snow);
  if (x > 884 && h > 8) { if (slope > 1.15) tmp.copy(G.rock); else if (slope > 0.7) tmp.copy(G.shade); }
  if (h < WATER + 1.1 && x < 880 && (z < -14 || x > 300 && x < 345 || x > 425)) tmp.copy(G.sand);
  if (h < WATER - 0.6) tmp.copy(G.bed);
  return tmp.multiplyScalar(1 + n * 0.09);
}

export function ground() {
  const xs = [], zs = [62, 48, 36, 27, 20, 14, 10, 7.2, 4.6, 0, -4.6, -8, -12, -15.5, -19, -24, -30, -37, -45, -54, -64, -75, -87, -100, -114, -130, -148, -168, -190, -214];
  for (let x = -70; x <= 1075; x += 5.2) xs.push(x);
  const pos = [], col = [], nor = [];
  const grid = xs.map((x0, i) => zs.map((z, j) => { const x = x0 + (i && i < xs.length - 1 && j > 13 ? Math.sin(i * 12.9 + j * 78.2) * 1.7 : 0); return [x, height(x, z), z]; }));
  const tri = (a, b, c) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const c0 = colour((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3, (a[1] + b[1] + c[1]) / 3, Math.sqrt(1 - ny * ny) / Math.max(0.05, ny));
    for (const p of [a, b, c]) { pos.push(...p); nor.push(nx, ny, nz); col.push(c0.r, c0.g, c0.b); }
  };
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1];
    if ((i + j) % 2) { tri(a, b, c); tri(a, c, d); } else { tri(a, b, d); tri(b, c, d); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, paint); m.receiveShadow = true;
  return m;
}

function strip(x0, x1, z0, z1, color, y) {
  const pos = [], nor = [], idx = [], n = Math.round((x1 - x0) / 3);
  for (let i = 0; i <= n; i++) {
    const x = mix(x0, x1, i / n), h = roadY(x) + y;
    pos.push(x, h, z0, x, h, z1); nor.push(0, 1, 0, 0, 1, 0);
    if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color })); m.receiveShadow = true;
  return m;
}

export function roads() {
  const g = new THREE.Group(), k = new Kit();
  for (const [a, b] of [[-70, SEA_A], [SEA_B, 775], [893, 1075]]) {
    const north = a > 800;
    g.add(strip(a, b, 4.6, -4.4, north ? '#C9D4DA' : '#9A9A86', 0.01), strip(a, b, 3.9, -3.7, north ? '#7F8C94' : '#5C686A', 0.04), strip(a, b, 3.55, 3.4, C.white, 0.06), strip(a, b, -3.2, -3.35, C.white, 0.06));
    for (let x = a + 3; x < b - 3; x += 9) k.box(3.4, 0.02, 0.16, C.white, x, roadY(x) + 0.065, 0.1, 0, 0, Math.atan(roadY(x + 1) - roadY(x)));
  }
  // marker posts, quays, the river bridge
  for (let x = 46; x < 420; x += 14) for (const z of [4.9, -4.8]) { k.box(0.14, 1, 0.14, C.white, x, roadY(x) + 0.5, z); k.box(0.16, 0.2, 0.16, C.red, x, roadY(x) + 0.8, z); }
  k.box(16, 6, 34, C.concrete, SEA_A - 8, -3.0, -6); k.box(16, 6, 34, C.concrete, SEA_B + 8, -3.0, -6);
  k.box(0.7, 0.3, 34, C.yellow, SEA_A - 0.4, 0.05, -6); k.box(0.7, 0.3, 34, C.yellow, SEA_B + 0.4, 0.05, -6);
  for (const z of [10, 5.4, -5.4, -12, -20]) { k.cyl(0.35, 0.45, 0.8, C.dark, SEA_A - 2, 0.4, z); k.cyl(0.35, 0.45, 0.8, C.dark, SEA_B + 2, 0.4, z); }
  const by = roadY(322);
  k.box(34, 0.8, 10.2, C.concrete, 322, by - 0.55, 0);
  for (const z of [5, -5]) { k.box(34, 0.16, 0.16, C.red, 322, by + 1.1, z); k.box(34, 0.1, 0.1, C.white, 322, by + 0.6, z); for (let i = -8; i <= 8; i++) k.box(0.14, 1.2, 0.14, C.white, 322 + i * 2, by + 0.5, z); }
  for (const x of [313, 331]) k.box(1.4, 8, 8, C.concrete, x, by - 4.8, 0);
  // railway
  k.box(400, 0.3, 4.4, '#7B7F80', 862, 0.05, -9);
  for (let x = 664; x < 1060; x += 1.5) k.box(0.3, 0.12, 2.6, '#5A4A42', x, 0.24, -9);
  for (const z of [-8.28, -9.72]) k.box(398, 0.16, 0.09, '#B9C4C8', 862, 0.36, z);
  k.box(0.6, 1.2, 2.8, C.red, 967, 1.1, -9); k.box(0.64, 0.3, 2.8, C.white, 967, 1.2, -9);
  for (let x = 668; x < 964; x += 26) { k.cyl(0.11, 0.16, 7.4, '#6F7E82', x, 3.7, -11.6, 0, 0, 0, 6); k.box(0.1, 0.1, 3.2, '#6F7E82', x, 6.9, -10.2); k.box(0.1, 1.2, 0.1, C.brickDark, x, 6.4, -9); }
  k.box(300, 0.035, 0.035, C.dark, 816, 5.98, -9); k.box(300, 0.03, 0.03, C.dark, 816, 6.9, -9);
  g.add(k.mesh());
  return g;
}

function instanced(kit, list, shadow = true) {
  const m = new THREE.InstancedMesh(kit.geometry(), paint, list.length), o = new THREE.Object3D();
  list.forEach(([x, y, z, s = 1, sy = s], i) => { o.position.set(x, y, z); o.rotation.y = (x * 3.7 + z) % 6.28; o.scale.set(s, sy, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.castShadow = shadow; m.computeBoundingSphere();
  return m;
}
// long rows are split so that only the part in view is drawn
function rows(kit, list, shadow) {
  const g = new THREE.Group(), by = {};
  for (const p of list) (by[Math.floor(p[0] / 90)] ||= []).push(p);
  for (const b of Object.values(by)) g.add(instanced(kit, b, shadow));
  return g;
}

function pine(snowy) {
  const k = new Kit(), c = snowy ? '#2E5650' : '#2F5E4B';
  k.cyl(0.14, 0.22, 1.4, C.wood, 0, 0.6, 0, 0, 0, 0, 5);
  for (const [r, h, y] of [[1.9, 2.6, 2.2], [1.5, 2.4, 3.6], [1.0, 2.2, 5.0]]) {
    k.add(new THREE.ConeGeometry(r, h, 6), c, 0, y, 0, 0, y);
    if (snowy) k.add(new THREE.ConeGeometry(r * 0.72, h * 0.56, 6), C.snow, 0, y + h * 0.25, 0, 0, y);
  }
  return k;
}
function poplar() {
  const k = new Kit(); k.cyl(0.16, 0.24, 2, C.wood, 0, 1, 0, 0, 0, 0, 5);
  k.add(new THREE.SphereGeometry(1, 7, 6).scale(1.15, 4.4, 1.15), '#5E8C4E', 0, 5.4, 0);
  k.add(new THREE.SphereGeometry(1, 6, 5).scale(0.8, 3, 0.8), '#79A45A', 0.35, 5.8, 0.35);
  return k;
}
function bush() { const k = new Kit(); k.add(new THREE.IcosahedronGeometry(0.8, 0), '#5F8A55', 0, 0.5, 0); k.add(new THREE.IcosahedronGeometry(0.55, 0), '#7BA25C', 0.7, 0.35, 0.2); return k; }
function birch() {
  const k = new Kit(); k.cyl(0.09, 0.15, 5.4, '#E9E6DC', 0, 2.7, 0, 0, 0, 0, 5);
  for (const y of [1, 2.1, 3.1, 4]) k.box(0.26, 0.08, 0.26, C.dark, 0, y, 0);
  for (let i = 0; i < 6; i++) k.cyl(0.02, 0.05, 1.8, '#8C7C74', Math.cos(i * 1.9) * 0.5, 4 + i * 0.28, Math.sin(i * 1.9) * 0.5, Math.sin(i * 1.9) * 0.7, 0, -Math.cos(i * 1.9) * 0.7, 4);
  return k;
}

function gable(d, w, h) { // ridge runs along x
  const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2);
  return g;
}
function house(k, gl, x, z, w, h, d, wall, roof, y = null) {
  const gy = y === null ? Math.max(0, height(x, z)) - 0.3 : y;
  k.box(w, h, d, wall, x, gy + h / 2, z);
  k.add(gable(d + 0.7, w + 0.5, d * 0.48), roof, x, gy + h, z);
  const cols = Math.max(2, Math.round(w / 2)), fl = Math.max(1, Math.round(h / 2.6));
  for (let f = 0; f < fl; f++) for (let i = 0; i < cols; i++) {
    const wx = x - w / 2 + (i + 0.5) * w / cols, wy = gy + 1.5 + f * 2.5; if (wy > gy + h - 0.4) continue;
    k.box(0.95, 1.2, 0.08, C.white, wx, wy, z + d / 2 + 0.02);
    const on = rnd() > 0.3; (on ? gl : k).box(0.7, 0.95, 0.1, on ? C.lamp : C.glass, wx, wy, z + d / 2 + 0.04);
  }
  k.box(0.7, 1.4, 0.7, C.brickDark, x + w * 0.25, gy + h + d * 0.34, z - d * 0.12);
}

function mill(g, k, gl) {
  const bay = [[0, 0], [7, 0], [7, 5.2], [0, 8.4]];
  for (let i = 0; i < 6; i++) {
    const x = -32 + i * 7;
    k.ext(bay, 17, C.brick, x, 0, -25);
    k.ext([[0, 5.1], [0.3, 5.1], [0.3, 8.3], [0, 8.3]], 16, C.glass, x - 0.12, 0, -25);
    k.ext([[0, 8.4], [7.1, 5.2], [7.1, 5.5], [0, 8.75]], 17.6, C.spruce, x, 0, -25);
    for (let j = 0; j < 3; j++) { k.box(1.6, 2.4, 0.12, C.white, x + 1.4 + j * 2.1, 2.5, -16.5); gl.box(1.3, 2.1, 0.14, C.lamp, x + 1.4 + j * 2.1, 2.5, -16.45); }
  }
  k.box(43, 0.5, 0.3, C.white, -11, 4.6, -16.4);
  k.cyl(1.1, 1.9, 24, C.brick, 15, 12, -28, 0, 0, 0, 14); k.cyl(1.35, 1.2, 1, C.brickDark, 15, 24.2, -28, 0, 0, 0, 14);
  for (const y of [19.5, 21.2]) k.cyl(1.35, 1.42, 0.7, C.white, 15, y, -28, 0, 0, 0, 14);
  // gatehouse, gateposts, wall, barrier
  k.box(5.2, 3.4, 4, C.brick, 13.6, 1.7, -8.6); k.box(6, 0.3, 4.8, C.spruce, 13.6, 3.5, -8.6);
  gl.box(3.4, 1.3, 0.1, C.lamp, 13.6, 2, -6.56); gl.box(0.1, 1.3, 2.4, C.lamp, 16.24, 2, -8.6);
  for (const z of [-5.3, 5.6]) { k.box(1.1, 4.4, 1.1, C.brick, 18.4, 2.2, z); k.box(1.5, 0.35, 1.5, C.white, 18.4, 4.5, z); gl.add(new THREE.IcosahedronGeometry(0.36, 1), '#FFF3CF', 18.4, 5.0, z); }
  for (let i = 0; i < 9; i++) { const y = roadY(22 + i * 7) * 0.9; k.box(7, 2.2, 0.4, C.brick, 22.4 + i * 7.2, 1.1 + y, -14.4); k.box(7, 0.2, 0.6, C.white, 22.4 + i * 7.2, 2.3 + y, -14.4); }
  const bar = new THREE.Group(), bk = new Kit();
  for (let i = 0; i < 9; i++) bk.box(0.16, 0.16, 1, i % 2 ? C.white : C.red, 0, 0, 0.5 + i);
  bk.box(0.5, 0.6, 0.9, C.dark, 0, 0, -0.3);
  bar.add(bk.mesh()); bar.position.set(19.6, 1.15, -4.7); g.add(bar); g.userData.barrier = bar;
  k.box(0.5, 1.2, 0.5, C.yellow, 19.6, 0.6, -4.7);
  for (let i = 0; i < 7; i++) { // blankets waiting on the dock
    const x = -2 - i * 3.1, z = -8.5 - (i % 2) * 2.4; k.box(1.2, 0.16, 0.9, C.wood, x, 0.1, z);
    [C.red, C.white, C.spruce, '#E3B04B'].forEach((c, j) => k.box(1.1, 0.26, 0.8, c, x, 0.34 + j * 0.28, z));
  }
}

function plain(g, k, gl, spin) {
  for (const [x, z, w, h, d, c, r] of [[104, -32, 7, 3, 6, '#EFE3CC', '#B4553F'], [113, -38, 6, 3.4, 6, '#D9C7A4', '#A34B38'], [121, -31, 8, 3, 6, C.white, '#B4553F'], [131, -40, 6, 3, 6, '#E7CFAF', '#8C4436'], [139, -33, 7, 3.2, 6, '#F0E7D5', '#B4553F'], [150, -42, 7, 3, 6, '#DFC9A8', '#A34B38'], [96, -44, 6, 3, 5, '#EFE3CC', '#8C4436']]) house(k, gl, x, z, w, h, d, c, r);
  const cy = height(126, -54) - 0.4;
  k.box(5, 12, 5, C.white, 126, cy + 6, -54); k.add(new THREE.ConeGeometry(3.9, 9, 4), C.spruce, 126, cy + 16.5, -54, 0, Math.PI / 4);
  k.box(13, 6, 6, C.white, 135, cy + 3, -54); k.add(gable(7, 13.4, 3.6), '#A34B38', 135, cy + 6, -54); gl.cyl(1, 1, 0.1, '#FFF3CF', 126, cy + 9.6, -51.4, Math.PI / 2, 0, 0, 14);
  for (const [x, z, s] of [[176, -62, 1], [204, -78, 1.2], [236, -66, 1.05], [262, -88, 1.2]]) {
    const y = height(x, z);
    k.cyl(0.4 * s, 0.8 * s, 24 * s, C.white, x, y + 12 * s, z, 0, 0, 0, 8); k.box(1, 1, 2.4, C.white, x, y + 24 * s, z + 0.4);
    const r = new THREE.Group(), q = new Kit();
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; q.box(0.7 * s, 10 * s, 0.14, C.white, -Math.sin(a) * 5 * s, Math.cos(a) * 5 * s, 0, 0, 0, a); q.box(0.72 * s, 1.4 * s, 0.16, C.red, -Math.sin(a) * 9 * s, Math.cos(a) * 9 * s, 0, 0, 0, a); }
    q.cyl(0.6, 0.6, 1, C.white, 0, 0, 0, Math.PI / 2, 0, 0, 8);
    r.add(q.mesh(paint, false)); r.position.set(x, y + 24 * s, z + 1.9); g.add(r); spin.push(r);
  }
  const bales = [], bl = new Kit(); bl.cyl(0.75, 0.75, 1.2, '#E2C56B', 0, 0, 0, Math.PI / 2, 0, 0, 12);
  for (let i = 0; i < 26; i++) { const x = 70 + rnd() * 170, z = -22 - rnd() * 34; bales.push([x, height(x, z) + 0.6, z]); }
  g.add(instanced(bl, bales));
  for (const [x, a, b] of [[254, 'Szczecin', '86 km'], [392, 'Port', 'Promy / Ferries']]) { // motorway signs
    const y = roadY(x);
    for (const z of [5.6, -5.4]) k.cyl(0.14, 0.18, 7, C.steel, x, y + 3.5, z, 0, 0, 0, 8);
    k.box(0.2, 0.3, 11.4, C.steel, x, y + 6.8, 0); k.box(0.14, 3, 7.5, C.spruce, x, y + 6.3, 0.2);
    const t = textTexture(768, 300, (c, w, h) => { c.fillStyle = '#1F6B4F'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 9; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#fff'; c.font = '700 110px Overpass, sans-serif'; c.fillText(a, 50, 135); c.font = '600 70px Overpass, sans-serif'; c.fillText(b, 50, 240); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.9), new THREE.MeshLambertMaterial({ map: t })); p.position.set(x - 0.2, y + 6.3, 0.2); p.rotation.y = -Math.PI / 2; g.add(p);
  }
}

function ports(k, gl) {
  for (const [b, s] of [[SEA_A, -1], [SEA_B, 1]]) {
    for (let i = 0; i < 18; i++) {
      const x = b + s * (5 + (i % 6) * 8.8), z = -20 - Math.floor(i / 6) * 4, n = 1 + Math.floor(rnd() * 3); if (Math.abs(x - 700) < 8 && z > -22) continue;
      for (let y = 0; y < n; y++) k.box(8, 2.6, 2.5, ['#3E6F8C', '#C79A3A', '#A9593F', '#577A6A', '#7C8B8A', C.red][Math.floor(rnd() * 6)], x, 1.4 + y * 2.65, z);
    }
    for (const [x, z, h] of [[b + s * 18, -36, 24], [b + s * 44, -42, 28]]) {
      for (const q of [-3, 3]) { k.box(0.7, h, 0.7, C.blue, x + q, h / 2, z - 3); k.box(0.7, h, 0.7, C.blue, x + q, h / 2, z + 3); }
      k.box(7, 3, 7, C.blue, x, h, z); k.box(1, 1, 30, C.blue, x, h + 6, z + 6, -0.5); k.box(0.3, 14, 0.3, C.blue, x, h + 7, z - 2, 0.2);
      gl.box(0.6, 0.6, 0.6, '#FF5B40', x, h + 14.6, z + 18); gl.box(5, 0.8, 0.1, C.lamp, x, h + 0.6, z + 3.55);
    }
    for (let i = 0; i < 4; i++) { const x = b + s * (4 + i * 15); k.cyl(0.12, 0.2, 9, C.steel, x, 4.5, 6.6, 0, 0, 0, 6); k.box(0.2, 0.2, 2, C.steel, x, 9, 5.8); gl.box(0.8, 0.16, 0.5, '#FFE9B8', x, 8.9, 5); }
    const hz = s > 0 ? -18 : -14.5;
    k.box(15, 4.4, 7, C.white, b + s * 24, 2.2, hz); k.box(16, 0.4, 8, C.spruce, b + s * 24, 4.5, hz); gl.box(13, 1.5, 0.1, C.lamp, b + s * 24, 2.4, hz + 3.55);
  }
  // lighthouse at the harbour mouth
  k.box(9, 4, 9, C.concrete, 470, -2.4, -52); k.cyl(1.9, 2.8, 22, C.brick, 470, 9, -52); k.cyl(2.45, 2.6, 3, C.white, 470, 8, -52); k.cyl(2.6, 2.6, 0.6, C.white, 470, 20, -52);
  gl.cyl(1.4, 1.4, 2.4, '#FFF3CF', 470, 21.6, -52, 0, 0, 0, 10); k.cyl(0.2, 1.9, 1.8, C.red, 470, 23.7, -52);
  for (const [x, z, s] of [[530, -44, 1], [585, -70, 1.5], [612, -38, 0.9]]) { // sailing boats
    const y = WATER + s; k.ext([[-3 * s, 0], [3.4 * s, 0], [2.4 * s, -1.2 * s], [-2.4 * s, -1.2 * s]], 1.6 * s, C.white, x, y, z); k.box(0.12, 7 * s, 0.12, C.wood, x, y + 3.4 * s, z);
    k.ext([[0.2, 0], [2.8 * s, 0], [0.2, 6 * s]], 0.08, C.white, x, y + 0.5 * s, z); k.ext([[-0.2, 0.4], [-2.4 * s, 0.4], [-0.2, 5.4 * s]], 0.08, C.red, x, y + 0.5 * s, z);
  }
  for (let i = 0; i < 5; i++) { const x = 486 + i * 36, z = i % 2 ? 13 : -15; k.cyl(0.3, 0.9, 2.2, i % 2 ? C.red : C.spruce, x, WATER + 0.9, z, 0, 0, 0, 8); gl.box(0.3, 0.3, 0.3, C.lamp, x, WATER + 2.2, z); }
}

function north(g, k, gl) {
  for (const [x, z, c] of [[792, -24, C.red], [868, -27, '#8B3A2E'], [884, -36, '#D9B05A']]) house(k, gl, x, z, 6, 2.8, 5, c, C.snow);
  for (const [x, z, f] of [[826, -19, 1], [829.5, -20.5, 1], [833, -18.6, -1], [838, -21, 1]]) { // reindeer
    const y = height(x, z); k.box(1.5, 0.62, 0.5, '#7A5A48', x, y + 1.2, z);
    for (const a of [-0.55, 0.55]) for (const b of [-0.16, 0.16]) k.box(0.11, 0.95, 0.11, '#5E4437', x + a, y + 0.5, z + b);
    k.box(0.3, 0.75, 0.28, '#8F6E58', x + f * 0.8, y + 1.65, z, 0, 0, -f * 0.5); k.box(0.55, 0.26, 0.26, '#7A5A48', x + f * 1.12, y + 2.0, z);
    for (const b of [-0.2, 0.2]) { k.box(0.06, 0.9, 0.06, '#D8C9B0', x + f * 0.85, y + 2.5, z + b, b * 1.6, 0, f * 0.3); k.box(0.06, 0.45, 0.06, '#D8C9B0', x + f * 1.05, y + 2.7, z + b * 1.6, b * 2, 0, -f * 0.8); }
    k.box(0.2, 0.25, 0.3, C.snow, x - f * 0.8, y + 1.35, z);
  }
  // Narvik
  for (const [x, w, h, c] of [[978, 6.5, 5, '#E2B23F'], [985.2, 6, 5.6, '#C84A35'], [1001.5, 7, 5.8, '#4E8296'], [1009.4, 7, 5, '#EFE8DA'], [1017.4, 7, 6, '#6E8F76'], [1026, 8, 5, '#C84A35'], [1035, 7, 5.6, '#E2B23F'], [1044, 8, 5, '#EFE8DA']]) house(k, gl, x, -10.5, w, h, 7, c, C.snow, 0);
  for (let i = 0; i < 16; i++) house(k, gl, 972 + i * 6 + rnd() * 2, -20 - rnd() * 4, 5, 3.4 + rnd() * 2, 5, ['#C84A35', '#E2B23F', '#4E8296', '#EFE8DA', '#6E8F76'][i % 5], C.snow, 0.2);
  const sx = 993.4; // the shop
  k.box(8.6, 5.6, 7, C.spruce, sx, 2.8, -10.5); k.add(gable(7.8, 9, 3.4), C.snow, sx, 5.6, -10.5);
  k.box(9, 0.26, 1.5, C.red, sx, 3.5, -6.5, 0.18); for (let i = 0; i < 6; i++) k.box(0.75, 0.28, 1.52, C.white, sx - 3.75 + i * 1.5, 3.505, -6.5, 0.18);
  gl.box(4.6, 2.3, 0.1, '#FFD890', sx - 1.5, 1.75, -6.98); k.box(5, 0.2, 0.5, C.white, sx - 1.5, 0.55, -6.8);
  for (let i = 0; i < 5; i++) ['#D9362B', '#F2EFE6', '#2F6E93', '#E3B04B'].forEach((c, j) => k.box(0.74, 0.2, 0.3, (i + j) % 2 ? c : ['#1C4A45', '#A9523C', '#F2EFE6', '#D9362B'][j], sx - 3.3 + i * 0.9, 0.78 + j * 0.22, -6.82));
  gl.box(1.5, 2.6, 0.06, '#FFD890', sx + 2.7, 1.3, -6.98);
  const sd = new THREE.Group(), dk = new Kit(); dk.box(1.5, 2.6, 0.1, C.red, 0.75, 1.3, 0); dk.box(0.9, 1.2, 0.12, C.glass, 0.75, 1.75, 0);
  sd.add(dk.mesh()); sd.position.set(sx + 1.95, 0, -6.9); g.add(sd); g.userData.shopDoor = sd;
  const sign = textTexture(900, 130, (c, w, h) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); c.fillStyle = C.ink; c.font = '800 expanded 84px Anybody, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Ull og Varme', w / 2, h / 2 + 4); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.07), new THREE.MeshLambertMaterial({ map: sign })); sp.position.set(sx, 4.75, -6.96); g.add(sp);
  k.box(130, 0.16, 2.2, '#D3DCE1', 1036, 0.1, -5.6);
  for (let i = 0; i < 8; i++) { const x = 970.5 + i * 14; k.cyl(0.08, 0.12, 4.6, C.dark, x, 2.3, -4.7, 0, 0, 0, 6); gl.add(new THREE.IcosahedronGeometry(0.3, 1), '#FFE3A6', x, 4.8, -4.7); k.add(new THREE.SphereGeometry(0.34, 8, 4, 0, 6.3, 0, 1.5), C.snow, x, 4.95, -4.7); }
}

function woods(g) {
  const pop = [], bs = [], p1 = [], p2 = [], b1 = [];
  for (let x = 88; x < 246; x += 7.5) if (x < 180 || x > 232) pop.push([x, roadY(x) - 0.2, -6.9 - rnd() * 0.5, 0.9 + rnd() * 0.2, 0.85 + rnd() * 0.4]);
  for (let i = 0; i < 60; i++) { const x = -60 + rnd() * 320, z = -44 - rnd() * 90; pop.push([x, height(x, z) - 0.4, z, 1 + rnd() * 0.6, 0.7 + rnd() * 0.5]); }
  for (let i = 0; i < 190; i++) { const x = 24 + rnd() * 410, z = rnd() > 0.5 ? 6.4 + rnd() * 9 : -17 - rnd() * 22; if (Math.abs(x - 322) > 18) bs.push([x, height(x, z) - 0.1, z, 0.5 + rnd() * 0.9]); }
  for (let i = 0; i < 260; i++) { const x = 250 + rnd() * 184, z = -20 - rnd() * 100, y = height(x, z); if (y > 0.4) p1.push([x, y - 0.3, z, 0.8 + rnd() * 0.8]); }
  for (let i = 0; i < 640; i++) {
    const x = 716 + rnd() * 250, z = rnd() > 0.45 ? -16 - rnd() * 22 : -38 - rnd() * 80, y = height(x, z);
    if (y < 0 || x > 905 && z < -24 || Math.abs(x - 833) < 13 && z > -30 || Math.abs(x - 856) < 19 && z > -29 || Math.abs(x - 752) < 19 && z > -31 || x > 922 && z > -26 || Math.abs(x - 792) < 7 || Math.abs(x - 868) < 6) continue;
    p2.push([x, y - 0.3, z, 0.7 + rnd() * 0.9]);
  }
  for (let x = 776; x < 890; x += 17) p2.push([x + rnd() * 5, -0.5, 9.5 + rnd() * 5, 0.8 + rnd() * 0.3]);
  for (let i = 0; i < 70; i++) { const x = 740 + rnd() * 200, z = -14.5 - rnd() * 9; if (Math.abs(x - 833) > 13 && Math.abs(x - 856) > 17) b1.push([x, height(x, z) - 0.2, z, 0.9 + rnd() * 0.4]); }
  g.add(rows(poplar(), pop), rows(bush(), bs, false), rows(pine(false), p1), rows(pine(true), p2), rows(birch(), b1));
}

export function places() {
  const g = new THREE.Group(), k = new Kit(), gl = new Kit(), spin = [];
  mill(g, k, gl); plain(g, k, gl, spin); ports(k, gl); north(g, k, gl); woods(g);
  g.add(k.mesh(), gl.mesh(glow, false));
  const ck = new Kit(), o = new THREE.Object3D(), n = 46; // clouds
  for (const [x, y, z, r] of [[0, 0, 0, 3.4], [3.6, -0.6, 0.4, 2.6], [-3.8, -0.7, 0, 2.7], [1.4, 1.5, -0.4, 2.4], [-6.4, -1.3, 0.2, 1.7], [6.4, -1.2, 0, 1.6]]) ck.add(new THREE.IcosahedronGeometry(r, 1).scale(1.25, 0.62, 0.8), '#ffffff', x, y, z);
  const cm = new THREE.InstancedMesh(ck.geometry(), new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#777', transparent: true }), n);
  for (let i = 0; i < n; i++) { o.position.set(-60 + i * 24 + rnd() * 12, 34 + rnd() * 22, -90 - rnd() * 90); o.scale.setScalar(1.3 + rnd() * 1.5); o.updateMatrix(); cm.setMatrixAt(i, o.matrix); }
  cm.frustumCulled = false; g.add(cm); g.userData.clouds = cm;
  // place names
  // place names, on scaffolding where something stands in front of them
  const sk = new Kit();
  const put = (w, x, z, h, lift, f, s, ry = 0, y = null, lit = false) => {
    const t = standing(w, h, f, s, lit), y0 = (y === null ? Math.max(height(x, z), height(x - 8, z), height(x + 8, z)) : y) - 0.15, W = t.userData.w;
    t.position.set(x, y0 + lift, z); t.rotation.y = ry; g.add(t);
    if (lift > 0.5) { for (let i = 0; i <= 8; i++) { const a = (i / 8 - 0.5) * W * 0.94; sk.box(0.16, lift + 1.4, 0.16, C.steel, x + Math.cos(ry) * a, y0 + lift / 2 - 0.3, z - Math.sin(ry) * a - 0.7); } sk.box(W * 0.96, 0.18, 0.5, C.steel, x, y0 + lift - 0.05, z - 0.5, 0, ry, 0); }
  };
  put('Łódź', 50, -24, 5.4, 2.6, C.red, C.redDark, 0.1); put('Poznań', 206, -32, 5.4, 2.4, C.white, '#C2B99F'); put('Świnoujście', 418, -30, 4, 2, C.white, '#9CA79C', 0, 7.5);
  put('Baltic', 523, -36, 6, 0, C.white, '#E2A98C', 0, WATER - 0.4); put('Trelleborg', 752, -27, 4, 4.2, C.lamp, '#8A6A3A', 0.08, null, true); put('Kiruna', 856, -25, 4.6, 4, C.lamp, '#8A6A3A', 0, null, true); put('Narvik', 944, -24, 4.6, 4.8, C.red, C.redDark, 0.08, 0);
  g.add(sk.mesh());
  g.userData.spin = spin;
  return g;
}
