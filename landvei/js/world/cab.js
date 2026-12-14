// The cab of the lorry: one curved shell, skinned with drawn doors, glass, seams and dirt.
import * as THREE from '../../vendor/three.min.js';
import { Kit, C, FACE } from './kit.js';
import { dress, SMALL } from './look.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// plan of the shell at height y: how far the front stands out, and half the width
const FRONT = [[0.3, 2.50], [0.55, 2.57], [0.95, 2.56], [1.3, 2.53], [1.72, 2.48], [2.4, 2.31], [2.95, 2.12], [3.2, 2.0], [3.45, 1.86]], HALF = [[0.3, 1.21], [0.6, 1.245], [1.75, 1.245], [2.95, 1.16], [3.45, 1.1]];
const lin = (y, p) => { if (y <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (y <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (y - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[p.length - 1][1]; };
function ring(y, x0, inset = 0, out = 0) {
  const F = lin(y, FRONT) - inset + out, W = lin(y, HALF) - inset * 0.8 + out, R = Math.max(0.12, 0.34 - inset * 0.3), bow = 0.11, p = [], N = SMALL ? 5 : 8;
  for (let i = 0; i < 3; i++) p.push([x0 + (F - bow - R - x0) * i / 3, W]);
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI / 2; p.push([F - bow - R + Math.sin(a) ** 0.85 * R, W - R + Math.cos(a) ** 0.85 * R]); }
  const side = p.map(([x, z]) => [x, -z]).reverse(), h = W - R; for (let i = 1; i < 8; i++) { const z = h * (1 - i / 4); p.push([F - bow * (z / h) ** 2, z]); }
  p.push(...side); return p;
}
function shell(levels, x0, inset = () => 0, out = 0, cap = false) {
  const rs = levels.map(y => ring(y, x0, inset(y), out).map(p => [p[0], y, p[1]])), n = rs[0].length, pos = rs.flat(2), idx = [];
  for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, b, c, b, d, c); }
  if (cap) { const b = pos.length / 3, l = (rs.length - 1) * n; pos.push(0.9, levels[levels.length - 1] + 0.012, 0); for (let i = 0; i < n; i++) idx.push(l + i, l + (i + 1) % n, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// turn a surface inside out
function inside(geo) { const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.normal.array, p = g.attributes.position.array, sw = (a, i) => { for (let j = 0; j < 3; j++) { const t = a[i + 3 + j]; a[i + 3 + j] = a[i + 6 + j]; a[i + 6 + j] = t; } }; for (let i = 0; i < n.length; i++) n[i] *= -1; for (let i = 0; i < p.length; i += 9) { sw(p, i); sw(n, i); } return g; }

// the drawn sheet has three squares: left side, right side, front
const Y0 = 0.3, Y1 = 3.62, XL = 2.66, ZW = 1.33;
function unfold(g0) {
  const g = g0.toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let t = 0; t < p.count; t += 3) {
    let nx = 0, nz = 0; for (let k = 0; k < 3; k++) { nx += n.getX(t + k); nz += n.getZ(t + k); } const side = Math.abs(nz) > Math.abs(nx) * 1.15;
    for (let k = 0; k < 3; k++) { const i = t + k, x = p.getX(i), z = p.getZ(i), u = side ? (nz > 0 ? 0 : 1) + clamp(x / XL, 0.002, 0.998) : 2 + (ZW - z) / (2 * ZW); uv[i * 2] = u / 3; uv[i * 2 + 1] = clamp((p.getY(i) - Y0) / (Y1 - Y0)); }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}

const skins = {};
function skin(cab, band) {
  const id = cab + band; if (skins[id]) return skins[id];
  const T = SMALL ? 512 : 1024, cs = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = T * 3; c.height = T; return c; }), g = cs.map(c => c.getContext('2d')), sy = T / (Y1 - Y0);
  let q = 5; const rn = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, each = f => g.forEach(f);
  // sheets: 0 colour, 1 gloss (green rough, blue metal), 2 height
  g[0].fillStyle = cab; g[1].fillStyle = 'rgb(0,74,10)'; g[2].fillStyle = '#808080'; each(c => c.fillRect(0, 0, T * 3, T));
  let k = 0; const sx = () => k < 2 ? T / XL : T / (2 * ZW), off = () => k < 2 ? 0 : ZW, at = (x, y) => [(x + off()) * sx(), -(y - Y0) * sy];
  const panel = (i, fn) => { k = i; each(c => { c.save(); c.beginPath(); c.rect(k * T, 0, T, T); c.clip(); c.translate(k * T, T); }); fn(); each(c => c.restore()); };
  const path = (c, pts, r) => { const P = pts.map(p => at(p[0], p[1])); c.beginPath(); P.forEach((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; if (!i) c.moveTo((a[0] + p[0]) / 2, (a[1] + p[1]) / 2); c.arcTo(p[0], p[1], b[0], b[1], r * sy); }); c.closePath(); };
  const shape = (pts, r, colr, orm, h) => { [colr, `rgb(0,${orm[0]},${orm[1]})`, h === undefined ? null : `rgb(${h},${h},${h})`].forEach((f, i) => { if (!f) return; path(g[i], pts, r); g[i].fillStyle = f; g[i].fill(); }); };
  const seam = (pts, r, w = 0.014) => { const st = (c, p, s, l) => { path(c, p, r); c.strokeStyle = s; c.lineWidth = l * sy; c.stroke(); }; st(g[0], pts.map(p => [p[0] + 0.012, p[1] - 0.012]), 'rgba(255,255,255,.25)', 0.008); st(g[0], pts, 'rgba(8,10,11,.92)', w); st(g[2], pts, '#101010', w * 1.2); };
  const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const stripes = w => { shape(rect(-w, 1.2, w, 1.52), 0, band, [80, 5]); shape(rect(-w, 1.145, w, 1.17), 0, band, [80, 5]); };
  const glass = (pts, r, see) => {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    shape(pts.map(p => [p[0] + Math.sign(p[0] - cx) * 0.035, p[1] + Math.sign(p[1] - cy) * 0.035]), r + 0.03, '#0b0d0e', [170, 0], 70); shape(pts, r, '#10181b', [10, 0], 96);
    g[0].save(); path(g[0], pts, r); g[0].clip(); see(g[0]); g[0].restore();
  };
  const fade = (c, a, b, stops) => { const l = c.createLinearGradient(0, at(0, a)[1], 0, at(0, b)[1]); stops.forEach(s => l.addColorStop(s[0], s[1])); c.fillStyle = l; c.fillRect(0, -T, T, T); }, oval = (c, x, y, a, b, f) => { const [X, Y] = at(x, y); c.fillStyle = f; c.beginPath(); c.ellipse(X, Y, a * sy, b * sy, 0, 0, 7); c.fill(); };
  for (const i of [0, 1]) panel(i, () => {
    stripes(3);
    glass([[1.02, 1.80], [1.98, 1.72], [2.10, 1.86], [1.92, 2.83], [1.02, 2.83]], 0.07, c => { fade(c, 2.83, 1.7, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(70,84,88,.35)']]); oval(c, 1.34, 2.2, 0.2, 0.36, '#05080a'); oval(c, 1.34, 2.62, 0.11, 0.12, '#05080a'); });
    seam([[0.96, 1.06], [2.0, 1.06], [2.2, 1.7], [1.99, 2.93], [0.96, 2.93]], 0.09); seam(rect(0.16, 1.62, 0.8, 2.3), 0.05, 0.01); // door, locker
    for (let j = 0; j < 5; j++) shape(rect(0.24, 2.5 + j * 0.055, 0.72, 2.525 + j * 0.055), 0.01, '#0c0f10', [170, 0], 40);
    shape(rect(1.06, 1.585, 1.36, 1.655), 0.03, '#14191a', [120, 0], 60); shape(rect(1.08, 1.60, 1.34, 1.64), 0.02, '#2b3234', [80, 40], 200);
    shape(rect(0.06, 1.0, 0.9, 1.12), 0.02, '#15191a', [170, 0], 90);
    shape(rect(1.87, 0.2, 2.8, 1.03), 0.04, '#171b1c', [165, 0], 100); // steps in front of the wheel
    for (const y of [0.42, 0.72]) { shape(rect(1.93, y, 2.36, y + 0.2), 0.03, '#030405', [200, 0], 30); shape(rect(1.93, y, 2.36, y + 0.035), 0.005, '#798184', [90, 200], 210); }
    shape(rect(-0.1, 0.2, 0.46, 1.0), 0.02, '#171b1c', [165, 0], 100);
  });
  panel(2, () => {
    stripes(1.33);
    glass([[-1.16, 1.80], [1.16, 1.80], [1.07, 2.88], [-1.07, 2.88]], 0.12, c => {
      fade(c, 2.9, 1.8, [[0, 'rgba(20,52,50,.95)'], [0.14, 'rgba(10,22,24,.6)'], [0.7, 'rgba(16,22,24,.2)'], [1, 'rgba(96,104,104,.55)']]);
      for (const z of [-0.62, 0.62]) { oval(c, z, 2.12, 0.24, 0.4, '#06090a'); oval(c, z, 2.55, 0.13, 0.13, '#06090a'); }
      oval(c, 0.62, 2.44, 0.1, 0.13, '#33221b'); oval(c, 0.62, 2.1, 0.23, 0.24, '#7b2a20'); c.strokeStyle = '#020303'; c.lineWidth = 0.035 * sy; c.beginPath(); c.ellipse(...at(0.62, 1.93), 0.22 * sy, 0.12 * sy, 0, 0, 7); c.stroke();
      c.fillStyle = '#1b2122'; c.fillRect(...at(-1.3, 1.92), 2.6 * sy, 0.16 * sy); c.fillStyle = 'rgba(230,226,210,.5)'; c.fillRect(...at(-0.5, 1.97), 0.3 * sy, 0.05 * sy);
    });
    seam(rect(-1.14, 1.06, 1.14, 1.70), 0.06); shape(rect(-0.98, 1.08, 0.98, 1.47), 0.05, '#0a0c0d', [190, 0], 30);
    shape(rect(-1.33, 0.2, 1.33, 1.03), 0, '#1a1f20', [160, 0], 110); shape(rect(-1.33, 0.55, 1.33, 0.60), 0, cab, [80, 5], 150);
    shape(rect(-0.62, 0.64, 0.62, 0.98), 0.05, '#050607', [200, 0], 20); shape(rect(-0.27, 0.40, 0.27, 0.52), 0.01, '#e9e6da', [90, 0], 170);
    g[0].textAlign = 'center'; g[0].fillStyle = '#15191a'; g[0].font = `700 ${0.1 * sy}px Overpass, sans-serif`; g[0].fillText('LV 48117', ...at(0, 0.425)); g[0].fillStyle = band; g[0].font = FACE(0.12 * sy); g[0].fillText('Landvei', ...at(0, 1.56));
    for (const s of [-1, 1]) { shape([[s * 0.70, 0.63], [s * 1.30, 0.66], [s * 1.30, 1.0], [s * 0.74, 0.96]], 0.05, '#07090a', [20, 0], 60); shape(rect(s * 1 - 0.14, 0.39, s * 1 + 0.14, 0.50), 0.04, '#0a0c0d', [60, 0], 50); }
  });
  // splashes from the road, streaks under the seams
  const d = g[0], e = T / 1024; for (let i = 0; i < 1500; i++) { d.fillStyle = `rgba(${70 + rn() * 30 | 0},${60 + rn() * 24 | 0},46,${0.05 + rn() * 0.13})`; d.beginPath(); d.ellipse(rn() * T * 3, T - rn() ** 2.4 * T * 0.42, (2 + rn() * 12) * e, (1 + rn() * 5) * e, 0, 0, 7); d.fill(); }
  for (let i = 0; i < 130; i++) { const x = rn() * T * 2, y = T * (0.2 + rn() * 0.5), h = T * (0.03 + rn() * 0.14), l = d.createLinearGradient(0, y, 0, y + h); l.addColorStop(0, `rgba(60,52,42,${0.10 + rn() * 0.12})`); l.addColorStop(1, 'rgba(60,52,42,0)'); d.fillStyle = l; d.fillRect(x, y, (1 + rn() * 4) * e, h); }
  // the round cut for the wheel
  d.globalCompositeOperation = 'destination-out'; d.fillStyle = '#000'; for (const i of [0, 1]) { d.beginPath(); d.ellipse((i + 1.16 / XL) * T, T - (0.56 - Y0) * sy, 0.69 / XL * T, 0.69 * sy, 0, 0, 7); d.fill(); }
  const tx = cs.map((c, i) => { const t = new THREE.CanvasTexture(c); if (!i) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = SMALL ? 4 : 8; return t; });
  const o = { map: tx[0], roughnessMap: tx[1], metalnessMap: tx[1], roughness: 1, metalness: 1, alphaTest: 0.5, side: THREE.DoubleSide }, m = SMALL ? new THREE.MeshStandardMaterial(o) : new THREE.MeshPhysicalMaterial({ ...o, bumpMap: tx[2], bumpScale: 2.2, clearcoat: 0.55, clearcoatRoughness: 0.06 });
  return skins[id] = dress(m, { key: 'cab', color: 'float dr=smoothstep(1.7,.35,vOp.y)*(.3+.7*smoothstep(.35,.7,texture2D(uNoi,vOp.xy*.23+vOp.z*.31).r))*.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.085,.065),dr);if(!gl_FrontFacing)diffuseColor.rgb=vec3(.008);', rough: 'roughnessFactor=mix(roughnessFactor,.8,dr);if(!gl_FrontFacing)roughnessFactor=1.;' });
}

// the shell at x = X, and into k and gl everything that is bolted to it
export function makeCab(cab, band, X, k, gl) {
  const lv = [0.36, 0.5, 0.75, 0.97, 1.15, 1.45, 1.75, 2.1, 2.5, 2.9, 3.1, 3.2, 3.28, 3.36, 3.42, 3.46, 3.48], ins = y => y < 3.1 ? (y < 0.45 ? 0.04 : 0) : 0.62 * (1 - Math.sqrt(Math.max(0, 1 - ((y - 3.1) / 0.385) ** 2)));
  const m = new THREE.Mesh(unfold(shell(lv, 0, ins, 0, true)), skin(cab, band)); m.position.x = X; m.castShadow = m.receiveShadow = true;
  const K = [cab, 0.4, 0.03, 0], D = [C.dark, 0.62, 0.05, 0], CH = ['#c9cdcd', 0.16, 1, 0], MI = ['#8f9ca0', 0.03, 1, 0];
  k.box(0.06, 2.35, 2.2, D, X + 0.02, 2.05, 0); k.box(0.07, 0.5, 1.2, ['#2a3234', 0.6], X - 0.02, 2.2, 0);
  for (const s of [1, -1]) {
    // wheel arch: lip and liner
    const a = []; for (let i = 0; i <= 14; i++) { const t = -0.1 + i / 14 * (Math.PI + 0.2); a.push([X + 1.16 + Math.cos(t) * 0.69, 0.56 + Math.sin(t) * 0.69, s * 1.235]); } k.pipe(a, 0.032, D, 22, 6);
    k.add(inside(new THREE.CylinderGeometry(0.67, 0.67, 0.62, 18, 1, true, Math.PI / 2 - 0.1, Math.PI + 0.2).rotateX(Math.PI / 2)), ['#0a0c0d', 0.95], X + 1.16, 0.56, s * 0.92);
    // mirrors: arms, two housings, glass at the back
    k.pipe([[X + 2.16, 2.78, s * 1.12], [X + 2.36, 2.84, s * 1.3], [X + 2.36, 2.7, s * 1.42]], 0.022, D, 8); k.pipe([[X + 2.3, 1.95, s * 1.2], [X + 2.38, 1.98, s * 1.36], [X + 2.36, 2.1, s * 1.42]], 0.02, D, 8);
    k.bx(0.15, 0.5, 0.27, 0.05, D, X + 2.35, 2.47, s * 1.44); k.bx(0.14, 0.23, 0.25, 0.045, D, X + 2.35, 2.07, s * 1.44); k.box(0.012, 0.42, 0.2, MI, X + 2.27, 2.47, s * 1.44); k.box(0.012, 0.17, 0.19, MI, X + 2.275, 2.07, s * 1.44);
    // headlamps: two lenses, running light, indicator, fog lamp
    for (const [z, r] of [[0.86, 0.085], [1.05, 0.07]]) { const x = X + 2.49 - (z - 0.86) * 0.35; k.cyl(r + 0.014, r + 0.014, 0.05, CH, x + 0.005, 0.82, s * z, 0, -s * 0.25, Math.PI / 2, 20); gl.add(new THREE.SphereGeometry(r, 14, 8, 0, 6.3, 0, 1.5).scale(1, 0.5, 1).rotateZ(-Math.PI / 2), ['#FFF0CF', 0.1, 0, 0, 1.6], x + 0.03, 0.82, s * z); }
    gl.box(0.03, 0.022, 0.42, ['#EAF3FF', 0.1, 0, 0, 1.4], X + 2.505, 0.94, s * 0.94, 0, -s * 0.2, 0); gl.box(0.03, 0.14, 0.035, ['#FF8A1C', 0.1, 0, 0, 0.5], X + 2.4, 0.82, s * 1.17, 0, -s * 0.7, 0); gl.cyl(0.045, 0.045, 0.03, ['#FFE9C0', 0.1, 0, 0, 0.8], X + 2.48, 0.445, s * 1.0, 0, 0, Math.PI / 2, 12);
    gl.box(0.1, 0.035, 0.02, ['#FF8A1C', 0.1, 0, 0, 0.7], X + 0.5, 1.08, s * 1.25);
    k.pipe([[X + 0.93, 1.75, s * 1.27], [X + 0.93, 1.8, s * 1.31], [X + 0.93, 2.6, s * 1.27], [X + 0.93, 2.66, s * 1.21]], 0.017, D, 10, 6); // grab rail
    k.ext([[-0.3, 1.06], [0.04, 1.06], [0.04, 3.3], [-0.3, 3.3]], 0.03, K, X, 0, s * 1.215, 0.01); k.box(0.01, 2.2, 0.034, ['#0a0c0d', 0.8], X + 0.02, 2.2, s * 1.216); // wind wing
  }
  // radiator bars, wipers
  for (let i = 0; i < 6; i++) { const y = 1.11 + i * 0.064; k.pipe(ring(y, 0, 0, 0.012).filter(p => p[0] > 1.8 && Math.abs(p[1]) < 0.97).map(p => [X + p[0], y, p[1]]), 0.015, i === 5 ? CH : ['#2a3032', 0.4, 0.3, 0], 12, 5); }
  for (let i = 0; i < 4; i++) k.box(0.03, 0.03, 1.2, ['#24292a', 0.5], X + 2.54, 0.69 + i * 0.08, 0);
  for (const [z, w] of [[-0.95, 0.72], [0, 0.78]]) { const p = (a, y) => [X + lin(y, FRONT) - 0.11 * (a / 0.9) ** 2 + 0.035, y, a]; k.pipe([p(z, 1.80), p(z + w * 0.5, 1.93), p(z + w * 0.62, 1.98)], 0.013, D, 6, 5); k.pipe([p(z + w * 0.12, 1.88), p(z + w * 0.62, 1.98), p(z + w * 1.12, 2.06)], 0.011, ['#050606', 0.8], 6, 4); }
  // tinted visor, roof lamps, horns, wind shield over the cab
  const vz = () => shell([2.93, 3.0, 3.1], 1.75, () => 0, 0.13); k.add(vz(), ['#123330', 0.12, 0, 0], X, 0, 0); k.add(inside(vz()), ['#0b1c1b', 0.4], X, 0, 0);
  for (const z of [-0.8, -0.4, 0, 0.4, 0.8]) { k.bx(0.16, 0.07, 0.17, 0.025, D, X + 1.63, 3.46, z); gl.box(0.05, 0.05, 0.13, [C.lamp, 0.1, 0, 0, 1.3], X + 1.71, 3.465, z); }
  for (const z of [0.5, 0.72]) { k.add(new THREE.LatheGeometry([[0.1, 0.28], [0.09, 0.27], [0.045, 0.16], [0.03, 0], [0.03, -0.3], [0.001, -0.3]].reverse().map(p => new THREE.Vector2(...p)), 14).rotateZ(-Math.PI / 2), CH, X + 1.2, 3.6, z); k.box(0.05, 0.1, 0.05, D, X + 1.1, 3.53, z); }
  k.ext([[-0.02, 3.4], [1.0, 3.45], [0.86, 3.62], [0.5, 3.86], [0.2, 3.98], [-0.02, 4.0]], 2.0, K, X, 0, 0, 0.07);
  return m;
}
