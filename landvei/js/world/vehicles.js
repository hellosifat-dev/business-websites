// Ferry, night train, crane and people; the lorry and its box live in lorry.js.
import * as THREE from '../../vendor/three.min.js';
import { Kit, C, glow, machine } from './kit.js';
import { SMALL, L } from './look.js';
import { tank, beamMat } from './lorry.js';
export { BOX, makeBox, makeLorry } from './lorry.js';

const W = [C.white, 0.42, 0.02, L.plate], rail = (k, x0, x1, y, z, n, c = ['#e4e1d8', 0.4, 0.2]) => { for (const q of [0.35, 0.7, 1.05]) k.box(x1 - x0, 0.035, 0.035, c, (x0 + x1) / 2, y + q, z); for (let i = 0; i <= n; i++) k.box(0.045, 1.08, 0.045, c, x0 + (x1 - x0) * i / n, y + 0.54, z); };
// a parked car: lower body, cabin with glass, wheels, lamps
function car(k, gl, x, z, c, van = 0) {
  const P = [c, 0.28, 0.25, 0], G = [C.glass, 0.05, 0, 0], l = 2.15;
  k.ext([[-l, 0.32], [l - 0.05, 0.3], [l, 0.5], [l - 0.06, 0.72], [1.25, 0.92], [-l + 0.06, 0.98], [-l - 0.03, 0.7]], 1.74, P, x, 0.06, z, 0.09);
  k.ext(van ? [[-2.05, 0.9], [1.3, 0.9], [0.75, 1.7], [0.5, 1.82], [-2.0, 1.82]] : [[-1.75, 0.9], [1.15, 0.88], [0.35, 1.36], [0.1, 1.42], [-1.0, 1.4]], 1.56, G, x, 0.06, z, 0.06); k.ext(van ? [[-2.03, 1.7], [0.62, 1.7], [0.45, 1.86], [-2.0, 1.86]] : [[-1.12, 1.34], [0.36, 1.32], [0.08, 1.45], [-0.98, 1.44]], 1.5, P, x, 0.06, z, 0.03);
  if (van) k.box(1.6, 0.75, 1.6, P, x - 1.15, 1.36, z);
  for (const a of [-1.32, 1.32]) for (const b of [-0.8, 0.8]) { k.cyl(0.33, 0.33, 0.2, C.tyre, x + a, 0.36, z + b, Math.PI / 2, 0, 0, 18); k.cyl(0.2, 0.2, 0.21, ['#a9aeae', 0.35, 0.8], x + a, 0.36, z + b, Math.PI / 2, 0, 0, 12); }
  for (const b of [-0.62, 0.62]) { gl.box(0.05, 0.11, 0.3, ['#FFF3DC', 0.1, 0, 0, 0.5], x + l - 0.02, 0.68, z + b); gl.box(0.05, 0.12, 0.26, ['#FF2A18', 0.1, 0, 0, 0.6], x - l, 0.82, z + b); }
}

export function makeFerry() {
  const g = new THREE.Group(), k = new Kit(), gl = new Kit(), RU = ['#8d4a3a', 0.7, 0.1, L.plate];
  const hull = s => [[-23 * s, -3.5], [-18, -7.2], [18, -7.2], [23 * s, -3.5], [23 * s, 3.5 + 1], [18, 7.2], [-18, 7.2], [-23 * s, 3.5 + 1]];
  k.plan(hull(0.94), 1.2, ['#6e231b', 0.8, 0.05, L.plate], 0, -3.6, 0); k.plan(hull(0.98), 1.5, [C.spruce, 0.4, 0.05, L.plate], 0, -2.5, 0); k.plan(hull(1), 1.0, W, 0, -1.0, 0); k.plan(hull(1.004), 0.1, ['#c9c5b8', 0.5], 0, -1.02, 0);
  for (let i = -8; i <= 8; i++) { k.cyl(0.13, 0.13, 0.06, ['#161b1c', 0.3], i * 2.1, -1.9, 7.2, Math.PI / 2, 0, 0, 12); if (i % 3 === 0) k.box(0.05, 0.4, 0.012, RU, i * 2.1 + 0.5, -0.8, 7.2); }
  k.plan(hull(1), 0.06, ['#37423f', 0.75, 0.1, L.asphalt], 0, 0, 0);
  for (const s of [1, -1]) { k.box(36, 1.0, 0.16, W, 0, 0.5, s * 7.1); k.bx(36, 0.09, 0.3, 0.03, C.red, 0, 1.04, s * 7.1); for (let i = -14; i <= 14; i++) k.box(0.07, 0.94, 0.2, W, i * 1.25, 0.5, s * 6.98); }
  for (let i = -8; i <= 8; i++) k.box(1.3, 0.02, 0.12, C.white, i * 2.4, 0.08, 3.6), k.box(1.3, 0.02, 0.12, C.white, i * 2.4, 0.08, -0.7);
  // cabins along the far side, the wheelhouse on top
  k.bx(27, 3.0, 3.6, 0.12, W, 0, 1.5, -5.2); k.bx(22, 2.5, 3.4, 0.12, W, 0, 4.2, -5.2); k.box(28, 0.12, 4.6, C.spruce, 0, 3.0, -4.95); k.box(23, 0.12, 4.4, C.spruce, 0, 5.5, -4.95); rail(k, -14, 14, 3.06, -2.72, 22); rail(k, -11.4, 11.4, 5.56, -2.8, 18);
  for (const x of [-12.2, 12.2, -4, 4]) { k.bx(0.9, 2.0, 0.06, 0.02, ['#cfcabb', 0.4, 0.1], x, 1.1, -3.39); k.box(0.12, 0.05, 0.05, C.dark, x + 0.32, 1.1, -3.33); } for (const x of [-6.4, 7.4]) { k.add(new THREE.TorusGeometry(0.34, 0.085, 8, 18), ['#D8562A', 0.6], x, 4.2, -2.74); k.bx(0.5, 0.7, 0.2, 0.03, [C.red, 0.4], x + 1.1, 0.95, -3.3); }
  for (let i = 0; i < 7; i++) k.bx(0.8, 0.5, 0.7, 0.05, ['#b9bab2', 0.5, 0.3], -10 + i * 3.1, 5.85, -5.8);
  k.ext([[-3.2, 0], [3.2, 0], [3.8, 2.1], [-3.8, 2.1]], 6.0, W, 0, 5.6, -3.9, 0.1); for (let i = 0; i < 6; i++) k.box(0.07, 0.95, 0.07, C.white, -3 + i * 1.2, 6.85, -0.88); k.cyl(0.5, 0.5, 0.5, W, -2.4, 8.2, -4.6, 0, 0, 0, 16); k.ball(0.5, W, -2.4, 8.45, -4.6, 1, 0.7, 1, 16); k.ext([[-3.42, 0.8], [3.42, 0.8], [3.76, 1.7], [-3.76, 1.7]], 6.06, C.glass, 0, 5.6, -3.9); k.box(8.4, 0.16, 6.6, C.red, 0, 7.8, -3.9);
  for (let i = 0; i < 13; i++) if (![4, 8].includes(i)) { k.bx(1.06, 0.82, 0.05, 0.02, ['#8f9592', 0.4, 0.6], -11.4 + i * 1.9, 1.8, -3.39); gl.box(0.9, 0.66, 0.06, [C.lamp, 0.1, 0, 0, 0.5 + (i * 7 % 5) * 0.14], -11.4 + i * 1.9, 1.8, -3.375); }
  for (let i = 0; i < 11; i++) { k.bx(0.9, 0.8, 0.05, 0.02, ['#8f9592', 0.4, 0.6], -9.2 + i * 1.84, 4.4, -3.49); gl.box(0.76, 0.66, 0.06, [C.lamp, 0.1, 0, 0, 0.45 + (i * 5 % 7) * 0.1], -9.2 + i * 1.84, 4.4, -3.475); }
  k.ext([[-2, 0], [2, 0], [1.5, 3.2], [-2.2, 3.2]], 2.0, C.red, -8.2, 5.5, -5.4); k.ext([[-2.04, 1.5], [1.78, 1.5], [1.68, 2.3], [-2.1, 2.3]], 2.06, C.white, -8.2, 5.5, -5.4); k.box(3.9, 0.4, 2.1, C.dark, -8.5, 8.8, -5.4);
  for (const x of [5.6, 9]) { k.add(new THREE.CapsuleGeometry(0.5, 1.9, 6, 14).rotateZ(Math.PI / 2).scale(1, 0.95, 1), ['#D8622A', 0.4], x, 6.5, -4.2); k.box(2.5, 0.06, 1.06, ['#e6e2d8', 0.5], x, 6.42, -4.2); for (let j = 0; j < 3; j++) k.box(0.3, 0.16, 1.02, [C.glass, 0.05], x - 0.6 + j * 0.6, 6.72, -4.2); k.box(0.12, 1.6, 0.12, C.steel, x - 1, 6.4, -4.4); k.box(0.12, 1.6, 0.12, C.steel, x + 1, 6.4, -4.4); }
  k.cyl(0.08, 0.14, 4.6, C.white, 1, 10, -4.4, 0, 0, 0, 8); k.box(0.1, 0.1, 2.2, C.white, 1, 10.8, -4.4); gl.box(0.22, 0.22, 0.22, '#FFF3CF', 1, 12.3, -4.4);
  for (const x of [-17, -9, 9, 17]) { k.cyl(0.06, 0.08, 4.4, C.steel, x, 2.2, 6.8, 0, 0, 0, 6); gl.box(0.5, 0.14, 0.3, '#FFF3CF', x, 4.4, 6.6); }
  // other passengers
  car(k, gl, 14.2, 1.6, '#2C5F80', 1); car(k, gl, -12.6, 5.2, '#b98f3c'); car(k, gl, 7.8, 5.2, '#7d8f95'); car(k, gl, 14.6, 5.2, '#e4e2da'); car(k, gl, -7.2, 5.2, '#5b2622');
  for (const x of [-16, -5, 6, 16]) { k.cyl(0.26, 0.3, 0.5, C.dark, x, 0.25, 6.3, 0, 0, 0, 12); k.cyl(0.34, 0.34, 0.07, C.dark, x, 0.5, 6.3, 0, 0, 0, 12); }
  const body = new THREE.Group(); body.add(k.mesh(machine), gl.mesh(glow, false)); g.add(body);
  // bow and stern ramps
  g.userData.ramps = [1, -1].map(s => { const r = new THREE.Group(); r.position.set(s * 22.4, 0.02, 0.5); const q = new Kit(); q.box(6, 0.16, 7, C.steel, s * 3, 0, 0); for (let i = 1; i < 6; i++) q.box(0.12, 0.06, 6.6, C.yellow, s * i, 0.1, 0); r.add(q.mesh(machine)); r.userData.s = s; body.add(r); return r; });
  g.userData.body = body;
  return g;
}

function bogie(k, x) {
  const F = ['#2a2624', 0.8, 0.2]; for (const s of [1, -1]) { k.ext([[-1.3, 0.62], [-0.5, 0.5], [0.5, 0.5], [1.3, 0.62], [1.3, 0.86], [0.5, 0.92], [-0.5, 0.92], [-1.3, 0.86]], 0.12, F, x, 0, s * 0.98, 0.02); for (const q of [-0.16, 0.16]) k.cyl(0.07, 0.07, 0.3, ['#4d4036', 0.6, 0.4], x + q, 0.72, s * 1.06, 0, 0, 0, 10); }
  for (const dx of [-0.85, 0.85]) { for (const s of [1, -1]) { k.turn([[0.46, -0.06], [0.46, 0.05], [0.4, 0.06], [0.34, 0.03], [0.14, 0.05], [0.1, 0.12], [0.001, 0.12]].map(p => [p[0], p[1]]), ['#6b5c50', 0.45, 0.7], x + dx, 0.46, s * 0.78, 22); k.cyl(0.13, 0.13, 0.16, F, x + dx, 0.5, s * 1.04, Math.PI / 2, 0, 0, 12); } k.cyl(0.07, 0.07, 1.6, F, x + dx, 0.46, 0, Math.PI / 2, 0, 0, 8); }
}

export function makeTrain() {
  const g = new THREE.Group();
  // engine
  const k = new Kit(), gl = new Kit(), E = 13.6;
  k.ext([[-6.6, 1.0], [6.6, 1.0], [7.1, 1.9], [6.2, 3.9], [5.6, 4.1], [-5.6, 4.1], [-6.2, 3.9], [-7.1, 1.9]], 2.8, [C.spruce, 0.34, 0.05, L.plate], E, 0, 0, 0.14);
  k.ext([[-7.1, 1.55], [7.0, 1.55], [7.12, 1.9], [7.0, 2.1], [-7.0, 2.1], [-7.12, 1.9]], 2.83, [C.yellow, 0.4, 0.05], E, 0, 0);
  k.ext([[6.84, 2.5], [6.38, 3.5], [6.46, 3.5], [6.94, 2.5]], 2.2, C.glass, E, 0, 0); k.ext([[5.0, 2.5], [6.1, 2.5], [5.75, 3.4], [5.0, 3.4]], 2.86, C.glass, E, 0, 0); k.ext([[-5.0, 2.5], [-6.1, 2.5], [-5.75, 3.4], [-5.0, 3.4]], 2.86, C.glass, E, 0, 0);
  for (const s of [1, -1]) { for (let i = 0; i < 5; i++) { const x = E - 3.4 + i * 1.7; k.bx(1.34, 0.84, 0.05, 0.02, ['#173b37', 0.5, 0.3], x, 3.02, s * 1.4); k.box(1.2, 0.7, 0.03, ['#070a0a', 0.9], x, 3.02, s * 1.415); for (let j = 0; j < 7; j++) k.box(1.2, 0.04, 0.05, ['#5c6b68', 0.4, 0.7], x, 2.73 + j * 0.097, s * 1.425, s * 0.5); }
    for (const x of [E - 5.9, E + 5.6]) { k.bx(0.72, 1.9, 0.03, 0.01, [C.spruce, 0.36, 0.05], x, 2.35, s * 1.405); for (const q of [-0.46, 0.46]) k.cyl(0.02, 0.02, 1.5, ['#c8ccca', 0.3, 0.8], x + q, 2.2, s * 1.47, 0, 0, 0, 6); for (let j = 0; j < 3; j++) k.box(0.5, 0.04, 0.22, C.steel, x, 0.5 + j * 0.3, s * 1.4); } for (let i = 0; i < 12; i++) k.box(0.02, 2.0, 0.02, ['#0c1f1d', 0.8], E - 4.9 + i * 0.9, 2.9, s * 1.402); }
  for (let i = 0; i < 5; i++) { k.bx(1.2, 0.3, 1.5, 0.05, ['#4d5956', 0.6, 0.4], E - 4.4 + i * 1.9, 4.22, 0); k.cyl(0.36, 0.36, 0.06, ['#161a1a', 0.7], E - 4.4 + i * 1.9, 4.39, 0, 0, 0, 0, 18); } for (const s of [1, -1]) { k.cyl(0.21, 0.24, 0.12, ['#4a4542', 0.5, 0.6], E + 7.4, 1.08, s * 0.88, 0, 0, Math.PI / 2, 14); k.cyl(0.08, 0.08, 0.4, ['#4a4542', 0.5, 0.6], E + 7.2, 1.08, s * 0.88, 0, 0, Math.PI / 2, 10); } k.ext([[6.6, 0.2], [7.2, 0.2], [7.1, 0.75], [6.6, 0.75]], 2.5, ['#1c2020', 0.7], E, 0, 0, 0.03);
  k.box(0.5, 0.6, 2.6, C.red, E + 6.95, 0.95, 0); k.box(9, 0.4, 2, C.dark, E, 0.85, 0); k.box(10, 0.16, 1.6, C.steel, E, 4.2, 0);
  bogie(k, E + 4.2); bogie(k, E - 4.2);
  for (const z of [0.95, -0.95]) gl.cyl(0.15, 0.15, 0.1, '#FFF6DC', E + 7.08, 1.75, z, 0, 0, Math.PI / 2, 12); gl.cyl(0.13, 0.13, 0.1, '#FFF6DC', E + 6.35, 3.8, 0, 0, 0, Math.PI / 2, 12);
  for (const s of [1, -1]) { k.box(1.9, 0.07, 0.07, C.steel, E - 3 + 0.2, 4.7, s * 0.4, 0, 0, 0.6); k.box(1.9, 0.07, 0.07, C.steel, E - 3 + 0.2, 5.5, s * 0.3, 0, 0, -0.55); } k.box(0.2, 0.08, 1.9, C.dark, E - 3.7 + 0.2, 5.98, 0);
  // wagons: the first is left empty for the box
  const cols = [null, '#3E6F8C', '#C79A3A', '#7C8B8A', '#3E6F8C', '#A9593F', '#577A6A', '#C79A3A'];
  cols.forEach((c, i) => {
    const x = -i * 10.6;
    k.box(9.6, 0.14, 0.3, ['#3b342f', 0.75, 0.2], x, 0.98, 0); for (const s of [1, -1]) { k.ext([[-4.8, 0.95], [-3, 0.86], [-1.6, 0.66], [1.6, 0.66], [3, 0.86], [4.8, 0.95], [4.8, 1.2], [-4.8, 1.2]], 0.1, ['#4a3a32', 0.75, 0.15], x, 0, s * 1.08, 0.015); for (const q of [4.85, -4.85]) k.cyl(0.19, 0.19, 0.3, ['#3a3633', 0.6, 0.5], x + q, 1.05, s * 0.85, 0, 0, Math.PI / 2, 12); } for (const q of [-3.7, -1.2, 1.2, 3.7]) k.box(0.2, 0.12, 2.2, ['#4a3a32', 0.75, 0.15], x + q, 1.17, 0); k.box(1.2, 0.2, 0.4, C.steel, x + 5, 0.95, 0); bogie(k, x + 3); bogie(k, x - 3);
    if (c) tank(k, c, x, 1.24, 0);
  });
  g.add(k.mesh(machine), gl.mesh(glow, false));
  const beam = new THREE.Mesh(new THREE.ConeGeometry(4, 34, 18, 1, true).translate(0, -17, 0).rotateZ(Math.PI / 2).scale(0.44, 0.6, 0.6), beamMat());
  beam.position.set(E + 7.1, 2.1, 0); beam.rotation.z = -0.05; beam.scale.set(2.2, 1, 1.2); g.add(beam);
  g.userData = { beam };
  return g;
}

export function makeCrane() {
  const g = new THREE.Group(), k = new Kit(), gl = new Kit(), Y = [C.yellow, 0.5, 0.08, L.plate];
  for (const z of [6.5, -14]) { for (const x of [-5.6, 5.6]) { k.bx(0.8, 13, 0.7, 0.05, Y, x, 6.5, z); k.bx(0.96, 0.1, 0.86, 0.02, Y, x, 6.4, z); k.bx(2.2, 0.6, 0.9, 0.06, Y, x, 1.0, z); for (const q of [-0.7, 0, 0.7]) k.cyl(0.3, 0.3, 0.3, C.dark, x + q, 0.34, z, Math.PI / 2, 0, 0, 16); for (let i = 0; i < 24; i++) k.box(0.04, 0.04, 0.4, C.steel, x + Math.sign(x) * 0.5, 1.2 + i * 0.46, z); } k.bx(12, 0.7, 0.6, 0.05, Y, 0, 12.6, z); k.bx(11, 0.4, 0.4, 0.04, Y, 0, 3.4, z); for (const s of [1, -1]) k.box(0.2, 7.2, 0.2, Y, s * 2.9, 8.2, z, 0, 0, s * 0.82); }
  for (const x of [-4, 4]) { k.bx(0.8, 1.1, 27, 0.05, Y, x, 13.5, -3.7); rail(k, x - 0.4, x + 0.4, 14.05, 9.7, 1); for (let i = 0; i < 13; i++) k.box(0.84, 1.14, 0.06, Y, x, 13.5, -16 + i * 2.1); } k.box(0.3, 0.8, 27, C.red, 4.5, 13.5, -3.7);
  for (let i = 0; i < 6; i++) gl.box(0.5, 0.15, 0.5, '#FFF3CF', i % 2 ? 4 : -4, 12.85, 4 - i * 3.2);
  g.add(k.mesh(machine), gl.mesh(glow, false));
  const t = new THREE.Group(), q = new Kit(); q.box(9, 0.8, 2.4, C.spruce, 0, 14.3, 0); q.box(2, 1.5, 1.8, C.white, 5.4, 12.6, 0.2); q.box(1.5, 0.8, 1.9, C.glass, 5.7, 12.7, 0.2); q.cyl(0.4, 0.4, 2.6, C.dark, -1.6, 15.1, 0, 0, 0, Math.PI / 2, 16); q.cyl(0.4, 0.4, 2.6, C.dark, 2, 15.1, 0, 0, 0, Math.PI / 2, 16); q.bx(1.4, 1.2, 1.4, 0.06, ['#c9cac2', 0.5, 0.1], -3.6, 15.2, 0); t.add(q.mesh(machine));
  const sp = new THREE.Group(), s = new Kit(); s.box(7.6, 0.3, 0.8, C.yellow, 0, 0.3, 0); for (const x of [-3.6, 3.6]) { s.bx(0.35, 0.4, 2.6, 0.04, Y, x, 0.2, 0); for (const z of [-1.2, 1.2]) { s.box(0.3, 0.5, 0.06, C.dark, x, -0.1, z * 1.08); s.cyl(0.06, 0.06, 0.3, C.steel, x, 0, z, 0, 0, 0, 8); } } for (const x of [-3, 3]) s.cyl(0.3, 0.3, 0.16, C.dark, x, 0.62, 0, Math.PI / 2, 0, 0, 14); sp.add(s.mesh(machine));
  const cables = [], cg = new THREE.CylinderGeometry(0.04, 0.04, 1, 5), ck = new Kit(); ck.add(cg, C.dark); const cm = machine, cgeo = ck.geometry();
  for (const x of [-3, 3]) for (const z of [-0.5, 0.5]) { const c = new THREE.Mesh(cgeo, cm); c.position.set(x, 0, z); t.add(c); cables.push(c); }
  t.add(sp); g.add(t);
  g.userData.place = (z, topY) => { t.position.z = z; sp.position.y = topY; for (const c of cables) { c.scale.y = 14 - topY; c.position.y = (14 + topY) / 2; } };
  g.userData.place(-3, 9);
  return g;
}

export function makePerson(coat = C.yellow) {
  const g = new THREE.Group(), k = new Kit(), J = [coat, 0.8, 0, L.plaster], B = ['#1b2730', 0.85, 0, L.plaster], F = ['#b98566', 0.6], R = ['#d8dcd4', 0.25, 0.4], limb = (r, l, c, x, y, z, rx = 0, rz = 0) => k.add(new THREE.CapsuleGeometry(r, l, 5, 10), c, x, y, z, rx, 0, rz);
  for (const s of [1, -1]) { limb(0.088, 0.36, B, 0, 0.66, s * 0.1, s * 0.04); limb(0.07, 0.34, B, -0.01, 0.28, s * 0.115); k.ball(0.09, ['#17100c', 0.6], 0.05, 0.06, s * 0.12, 1.6, 0.75, 1); }
  k.ball(0.25, J, 0, 1.16, 0, 0.72, 1.35, 0.92, 16); k.ball(0.22, J, 0, 1.36, 0, 0.7, 0.62, 1.12, 14); k.cyl(0.185, 0.2, 0.06, R, 0, 1.0, 0, 0, 0, 0, 16); k.cyl(0.16, 0.185, 0.2, J, 0, 0.86, 0, 0, 0, 0, 14);
  k.cyl(0.06, 0.07, 0.12, F, 0, 1.56, 0, 0, 0, 0, 10); k.ball(0.115, F, 0.01, 1.69, 0, 0.95, 1.2, 0.85, 14); k.ball(0.125, [C.red, 0.9, 0, L.plaster], -0.005, 1.755, 0, 1, 0.8, 0.95, 14); k.cyl(0.122, 0.122, 0.06, [C.redDark, 0.9], -0.005, 1.73, 0, 0, 0, 0, 14);
  limb(0.065, 0.26, J, 0, 1.24, -0.29, 0.14); limb(0.055, 0.24, J, 0.04, 0.96, -0.32, 0.04, 0.25); k.ball(0.055, F, 0.08, 0.8, -0.33); g.add(k.mesh());
  const arm = new THREE.Group(), a = new Kit(); a.add(new THREE.CapsuleGeometry(0.062, 0.26, 5, 10), J, 0, 0.17, 0); a.add(new THREE.CapsuleGeometry(0.052, 0.22, 5, 10), J, 0.02, 0.44, 0, 0, 0, -0.1); a.ball(0.055, F, 0.04, 0.62, 0, 1, 1.4, 0.7); arm.add(a.mesh()); arm.position.set(0, 1.4, 0.25); g.add(arm); g.userData.arm = arm; return g;
}
