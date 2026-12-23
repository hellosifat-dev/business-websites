// Small modelling kit: parts with their own colour, gloss and surface merged into few meshes, so a whole ferry is one draw call.
import * as THREE from '../../vendor/three.min.js';
import { L, paint, glow, machine, dress, surfaces } from './look.js';
import { loadModel } from './model.js';
import { loadPlants } from './plants.js';
export { paint, glow, machine };

export const C = {
  red: '#C22A20', redDark: '#8E1C18', white: '#DEDBD2', spruce: '#1C4A45', ink: '#12302E', lamp: '#FFC163',
  steel: '#9AA3A5', dark: '#1B2122', tyre: '#17191A', glass: '#0E1A1E', brick: '#9C4A36', brickDark: '#6F3528',
  concrete: '#A3A49C', yellow: '#D9A021', blue: '#2C5F80', snow: '#E6EDF0', wood: '#7A5238'
};
// roughness, metal, surface of each colour; a part can bring its own as [colour, rough, metal, surface]
const FEEL = { [C.steel]: [0.42, 0.85, 0], [C.dark]: [0.7, 0.1, 0], [C.tyre]: [0.88, 0, 0], [C.glass]: [0.06, 0, 0], [C.brick]: [0.9, 0, L.brick], [C.brickDark]: [0.9, 0, L.brick], [C.concrete]: [0.88, 0, L.concrete], [C.wood]: [0.75, 0, L.wood], [C.snow]: [0.7, 0, L.snow], [C.yellow]: [0.5, 0.1, 0], [C.blue]: [0.5, 0.1, 0], [C.red]: [0.42, 0.05, 0], [C.redDark]: [0.5, 0.05, 0], [C.white]: [0.42, 0.02, 0] };
const PLAIN = [0.6, 0, 0], col = new THREE.Color();
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);

// a box with its edges broken, so they catch the light
export function chamfer(w, h, d, b) {
  const X = w / 2, Y = h / 2, Z = d / 2, pos = [], nor = [], F = [];
  const v = (sx, sy, sz, ax) => [[sx * (ax === 0 ? X : X - b), sy * (ax === 1 ? Y : Y - b), sz * (ax === 2 ? Z : Z - b)], [ax === 0 ? sx : 0, ax === 1 ? sy : 0, ax === 2 ? sz : 0]];
  const tri = (a, c, e) => { const [p, q, r] = [a[0], c[0], e[0]], u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], w2 = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], n = [u[1] * w2[2] - u[2] * w2[1], u[2] * w2[0] - u[0] * w2[2], u[0] * w2[1] - u[1] * w2[0]], m = [a[1][0] + c[1][0] + e[1][0], a[1][1] + c[1][1] + e[1][1], a[1][2] + c[1][2] + e[1][2]]; for (const k of n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0 ? [a, e, c] : [a, c, e]) { pos.push(...k[0]); nor.push(...k[1]); } };
  const quad = (a, c, e, f) => { tri(a, c, e); tri(a, e, f); };
  for (const s of [-1, 1]) { quad(v(s, -1, -1, 0), v(s, 1, -1, 0), v(s, 1, 1, 0), v(s, -1, 1, 0)); quad(v(-1, s, -1, 1), v(1, s, -1, 1), v(1, s, 1, 1), v(-1, s, 1, 1)); quad(v(-1, -1, s, 2), v(1, -1, s, 2), v(1, 1, s, 2), v(-1, 1, s, 2)); }
  for (const a of [-1, 1]) for (const c of [-1, 1]) { quad(v(a, c, -1, 0), v(a, c, 1, 0), v(a, c, 1, 1), v(a, c, -1, 1)); quad(v(a, -1, c, 0), v(a, 1, c, 0), v(a, 1, c, 2), v(a, -1, c, 2)); quad(v(-1, a, c, 1), v(1, a, c, 1), v(1, a, c, 2), v(-1, a, c, 2)); for (const e of [-1, 1]) tri(v(a, c, e, 0), v(a, c, e, 1), v(a, c, e, 2)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}

export class Kit {
  constructor(fine = false) { this.parts = []; this.fine = fine; }
  // low: how dark the foot of the part is (dirt and shade near the ground)
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, low = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo; M.compose(P.set(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz)), S); g.applyMatrix4(M);
    const a = Array.isArray(color), hex = a ? color[0] : color, f = a ? color : FEEL[hex], r = a ? [color[1] ?? 0.6, color[2] ?? 0, color[3] ?? 0] : f || PLAIN; col.set(hex);
    this.parts.push({ p: g.attributes.position.array, n: g.attributes.normal.array, c: [col.r, col.g, col.b], m: [r[0], r[1], r[2], a ? color[4] ?? 1 : 1], low }); return this;
  }
  box(w, h, d, color, x, y, z, rx, ry, rz, low) { const m = Math.min(w, h, d); return this.add(this.fine && m > 0.05 ? chamfer(w, h, d, Math.min(0.03, m * 0.16)) : new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz, low); }
  bx(w, h, d, b, color, x, y, z, rx, ry, rz, low) { return this.add(chamfer(w, h, d, b), color, x, y, z, rx, ry, rz, low); }
  cyl(r1, r2, h, color, x, y, z, rx, ry, rz, seg = 12) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), color, x, y, z, rx, ry, rz); }
  ball(r, color, x, y, z, sx = 1, sy = 1, sz = 1, seg = 10) { return this.add(new THREE.SphereGeometry(r, seg, seg * 0.7 | 0).scale(sx, sy, sz), color, x, y, z); }
  // a bent pipe through points
  pipe(pts, r, color, seg = 10, rs = 6) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.2), seg, r, rs), color); }
  // turned on a lathe around z: points as [radius, z]
  turn(pts, color, x = 0, y = 0, z = 0, seg = 28) { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); g.rotateX(Math.PI / 2); return this.add(g, color, x, y, z); }
  // profile in x/y pushed out along z and centred
  ext(points, depth, color, x = 0, y = 0, z = 0, bevel = 0, low) {
    const s = new THREE.Shape(points.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, bevelOffset: -bevel });
    g.translate(0, 0, -(depth - bevel * 2) / 2); return this.add(g, color, x, y, z, 0, 0, 0, low);
  }
  // plan in x/z pushed up along y
  plan(points, h, color, x = 0, y = 0, z = 0) {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(p => new THREE.Vector2(p[0], -p[1]))), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return this.add(g, color, x, y, z);
  }
  pack(parts) {
    let n = 0; for (const a of parts) n += a.p.length; const pos = new Float32Array(n), nor = new Float32Array(n), cl = new Float32Array(n), mt = new Float32Array(n / 3 * 4); let o = 0, q = 0;
    for (const a of parts) {
      pos.set(a.p, o); nor.set(a.n, o); let lo = 1e9, hi = -1e9; if (a.low < 1) for (let i = 1; i < a.p.length; i += 3) { if (a.p[i] < lo) lo = a.p[i]; if (a.p[i] > hi) hi = a.p[i]; }
      for (let i = 0; i < a.p.length; i += 3) { const k = a.low < 1 ? a.low + (1 - a.low) * Math.min(1, (a.p[i + 1] - lo) / (hi - lo)) : 1; cl[o + i] = a.c[0] * k; cl[o + i + 1] = a.c[1] * k; cl[o + i + 2] = a.c[2] * k; mt.set(a.m, q); q += 4; } o += a.p.length;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('mat', new THREE.BufferAttribute(mt, 4)); g.computeBoundingSphere(); return g;
  }
  geometry() { return this.pack(this.parts); }
  mesh(mat = paint, shadow = true) { const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = shadow; m.receiveShadow = shadow; return m; }
  // long scenery is cut into lengths, so only the part in view is drawn
  lengths(step, mat = paint, shadow = true) {
    const by = {}, g = new THREE.Group(); for (const a of this.parts) { let x = 0; for (let i = 0; i < a.p.length; i += 3) x += a.p[i]; (by[Math.floor(x / (a.p.length / 3) / step)] ||= []).push(a); }
    for (const l of Object.values(by)) { const m = new THREE.Mesh(this.pack(l), mat); m.castShadow = shadow; m.receiveShadow = shadow; g.add(m); } return g;
  }
}

export async function fontsReady() {
  try { await Promise.race([Promise.all([document.fonts.load('900 ultra-expanded 80px Anybody', 'ŁÓDŹ Landvei'), document.fonts.load('600 40px Overpass')]), new Promise(r => setTimeout(r, 1800))]); } catch (e) { /* falls back to the system face */ }
  await Promise.all([loadModel('lorry'), loadModel('car', true), surfaces(), loadPlants()]);
}

export function textTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
export const FACE = (px, w = 900) => `${w} ultra-expanded ${px}px Anybody, "Arial Black", sans-serif`;
export const board = map => dress(new THREE.MeshStandardMaterial({ map, roughness: 0.5 }), { key: 'board', color: 'diffuseColor.rgb*=.82+.3*texture2D(uNoi,vWp.xy*.11+vWp.z*.07).r;', rough: 'roughnessFactor=.3+.4*texture2D(uNoi,vWp.xy*.3).g;' });

// outlines of a drawn word, for letters cut from thick sheet
function outlines(g, w, h) {
  const d = g.getImageData(0, 0, w, h).data, A = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3], next = new Map(), K = (x, y) => y * 4 * (w + 2) * 2 + x, T = 128;
  const cut = (x0, y0, x1, y1) => { const a = A(x0, y0), b = A(x1, y1), t = (T - a) / (b - a); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]; };
  for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) {
    const a = A(x, y) >= T, b = A(x + 1, y) >= T, c = A(x + 1, y + 1) >= T, e = A(x, y + 1) >= T, i = a * 8 + b * 4 + c * 2 + e * 1; if (!i || i === 15) continue;
    const N = [K(x * 2 + 3, (y + 1) * 2), () => cut(x, y, x + 1, y)], E = [K(x * 2 + 4, (y + 1) * 2 + 1), () => cut(x + 1, y, x + 1, y + 1)], SS = [K(x * 2 + 3, (y + 1) * 2 + 2), () => cut(x, y + 1, x + 1, y + 1)], W = [K(x * 2 + 2, (y + 1) * 2 + 1), () => cut(x, y, x, y + 1)];
    const go = (p, q) => next.set(p[0], [q[0], p[1]()]);
    ({ 1: () => go(SS, W), 2: () => go(E, SS), 3: () => go(E, W), 4: () => go(N, E), 5: () => { go(N, W); go(SS, E); }, 6: () => go(N, SS), 7: () => go(N, W), 8: () => go(W, N), 9: () => go(SS, N), 10: () => { go(W, SS); go(E, N); }, 11: () => go(E, N), 12: () => go(W, E), 13: () => go(SS, E), 14: () => go(W, SS) })[i]();
  }
  const out = []; while (next.size) { const [s] = next.keys(); let k = s; const l = []; while (next.has(k)) { const [n, p] = next.get(k); next.delete(k); l.push(p); k = n; } if (l.length > 12) out.push(l); }
  const thin = (l, e) => { const keep = new Uint8Array(l.length); keep[0] = keep[l.length - 1] = 1; const st = [[0, l.length - 1]]; while (st.length) { const [a, b] = st.pop(); let m = 0, mi = -1; const [x0, y0] = l[a], dx = l[b][0] - x0, dy = l[b][1] - y0, q = Math.hypot(dx, dy) || 1; for (let i = a + 1; i < b; i++) { const v = q < 1e-6 ? Math.hypot(l[i][0] - x0, l[i][1] - y0) : Math.abs(dy * (l[i][0] - x0) - dx * (l[i][1] - y0)) / q; if (v > m) { m = v; mi = i; } } if (m > e) { keep[mi] = 1; st.push([a, mi], [mi, b]); } } return l.filter((_, i) => keep[i]); };
  return out.map(l => { const m = l.length >> 1; return [...thin(l.slice(0, m + 1), 0.7).slice(0, -1), ...thin(l.slice(m), 0.7)]; });
}
const area = l => l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

// A word standing in the landscape like the letters on a hillside: thick sheet with a broken edge
export function standing(word, height, face = C.white, side = '#b9b3a4', lit = false) {
  const px = 150, c = document.createElement('canvas'); let m = c.getContext('2d'); m.font = FACE(px); const tw = Math.ceil(m.measureText(word).width) + 16, th = 218; c.width = tw; c.height = th;
  m = c.getContext('2d', { willReadFrequently: true }); m.font = FACE(px); m.fillStyle = '#fff'; m.fillText(word, 8, 188); const ls = outlines(m, tw, th).map(l => ({ l, a: area(l) })), big = Math.max(...ls.map(o => Math.abs(o.a))), sg = Math.sign(ls.find(o => Math.abs(o.a) === big).a);
  const s = height / 112, flat = l => l.map(p => new THREE.Vector2((p[0] - tw / 2) * s, (188 - p[1]) * s)), shapes = ls.filter(o => Math.sign(o.a) === sg).map(o => ({ s: new THREE.Shape(flat(o.l)), l: o.l }));
  const has = (l, [x, y]) => { let r = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i][1] > y !== l[j][1] > y && x < (l[j][0] - l[i][0]) * (y - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) r = !r; return r; };
  for (const o of ls) if (Math.sign(o.a) !== sg) { const p = shapes.find(q => has(q.l, o.l[0])); if (p) p.s.holes.push(new THREE.Path(flat(o.l))); }
  const g = new THREE.ExtrudeGeometry(shapes.map(o => o.s), { depth: height * 0.15, bevelEnabled: true, bevelSize: 0.035, bevelOffset: -0.035, bevelThickness: 0.035, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, -height * 0.15);
  const parts = new Kit(), grp = new THREE.Group(), f = g.groups; // faces first, then edges
  const cutOut = i => { const t = new THREE.BufferGeometry(), a = [], b = []; for (const r of f) if (r.materialIndex === i) { a.push(...g.attributes.position.array.slice(r.start * 3, (r.start + r.count) * 3)); b.push(...g.attributes.normal.array.slice(r.start * 3, (r.start + r.count) * 3)); } t.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); t.setAttribute('normal', new THREE.Float32BufferAttribute(b, 3)); return t; };
  if (lit) { const k = new Kit(); k.add(cutOut(0), [face, 0.4, 0, 0, 1.5]); grp.add(k.mesh(glow, false)); } else parts.add(cutOut(0), [face, 0.5, 0.05, 0]);
  parts.add(cutOut(1), [side, 0.55, 0.2, 0]); grp.add(parts.mesh()); grp.userData.w = tw * s; return grp;
}
