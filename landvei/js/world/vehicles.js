// The vehicles. Local origin: ground level, centre of the load. Forward is +x.
import * as THREE from '../../vendor/three.min.js';
import { Kit, C, paint, glow, textTexture, FACE } from './kit.js';

function wheelMesh(r = 0.52, w = 0.36) {
  const k = new Kit();
  k.cyl(r, r, w, C.tyre, 0, 0, 0, Math.PI / 2, 0, 0, 18);
  k.cyl(r * 0.6, r * 0.6, w + 0.03, C.white, 0, 0, 0, Math.PI / 2, 0, 0, 10);
  k.cyl(r * 0.22, r * 0.22, w + 0.1, C.red, 0, 0, 0, Math.PI / 2, 0, 0, 6);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; k.box(0.09, 0.09, w + 0.07, C.dark, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, 0); }
  return k.mesh();
}

export const BOX = { l: 8, w: 2.5, h: 2.7, deck: 1.25 };

let sideTex;
function livery() {
  if (sideTex) return sideTex;
  sideTex = textTexture(1536, 518, (g, w, h) => {
    g.fillStyle = C.red; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 24) { g.fillStyle = 'rgba(70,0,0,.16)'; g.fillRect(x, 0, 9, h); g.fillStyle = 'rgba(255,190,160,.10)'; g.fillRect(x + 9, 0, 4, h); }
    g.fillStyle = C.white; g.font = FACE(100); g.textAlign = 'center'; g.textBaseline = 'middle';
    let px = 100; px = Math.floor(100 * (w * 0.86) / g.measureText('Landvei').width); g.font = FACE(px);
    g.fillText('Landvei', w / 2, h * 0.47);
    g.fillRect(0, h * 0.86, w, 12); g.fillRect(0, h * 0.91, w, 5);
    g.font = '600 34px Overpass, sans-serif'; g.textAlign = 'left'; g.fillText('LV 2048 117', 46, h * 0.1);
    g.textAlign = 'right'; g.fillText('18 pallets, 7.45 m', w - 46, h * 0.1);
  });
  return sideTex;
}

// The red swap body: the one thing that goes all the way
export function makeBox({ doors = false, open = false } = {}) {
  const g = new THREE.Group(), { l, w, h } = BOX, k = new Kit();
  if (doors) { k.box(l, 0.1, w, C.wood, 0, 0.05, 0); k.box(l, 0.08, w, C.redDark, 0, h - 0.04, 0); for (const z of [-1, 1]) k.box(l, h, 0.07, C.red, 0, h / 2, z * (w / 2 - 0.035)); k.box(0.07, h, w, C.redDark, l / 2 - 0.035, h / 2, 0); }
  else if (!open) k.box(l, h, w, C.red, 0, h / 2, 0);
  else { // cut away on the near side and top, for the load planner
    k.box(l, 0.14, w, C.wood, 0, 0.07, 0); k.box(l, h, 0.1, C.red, 0, h / 2, -w / 2 + 0.05); k.box(0.1, h, w, C.red, l / 2 - 0.05, h / 2, 0);
    for (let i = 0; i < 9; i++) k.box(0.08, h - 0.2, 0.06, C.redDark, -l / 2 + 0.6 + i * 0.85, h / 2, -w / 2 + 0.13);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) if (!open || sz < 0) k.box(0.16, h + 0.06, 0.16, C.redDark, sx * (l / 2 - 0.06), h / 2, sz * (w / 2 - 0.05));
  for (const sz of open ? [-1] : [-1, 1]) { k.box(l, 0.12, 0.12, C.redDark, 0, 0.05, sz * w / 2); k.box(l, 0.1, 0.12, C.redDark, 0, h, sz * w / 2); }
  if (!open) { k.box(l - 0.3, 0.04, w - 0.3, C.white, 0, h + 0.03, 0); for (let i = 0; i < 4; i++) k.box(0.12, 0.09, w - 0.2, C.red, -3 + i * 2, h + 0.03, 0); }
  for (const x of [-2.9, 2.9]) k.box(0.1, 0.16, w + 0.1, C.steel, x, -0.04, 0);
  g.add(k.mesh());
  if (!open) for (const s of [1, -1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(l - 0.22, h - 0.16), new THREE.MeshLambertMaterial({ map: livery() }));
    p.position.set(0, h / 2, s * (w / 2 + 0.012)); if (s < 0) p.rotation.y = Math.PI; p.receiveShadow = true; g.add(p);
  }
  if (doors) {
    g.userData.doors = [1, -1].map(s => {
      const hinge = new THREE.Group(); hinge.position.set(-l / 2 - 0.02, 0, s * w / 2);
      const d = new Kit(); d.box(0.07, h, w / 2 - 0.02, C.red, 0, h / 2, -s * w / 4);
      for (const o of [0.35, 0.85]) { d.cyl(0.035, 0.035, h - 0.1, C.steel, -0.07, h / 2, -s * o, 0, 0, 0, 6); d.box(0.06, 0.05, 0.4, C.white, -0.1, 1, -s * (o + 0.1)); }
      hinge.add(d.mesh()); hinge.userData.s = s; g.add(hinge); return hinge;
    });
    const inside = new Kit(); inside.box(0.05, h - 0.2, w - 0.2, C.dark, -l / 2 - 0.004, h / 2, 0);
    g.add(inside.mesh());
  }
  return g;
}

export function makeLorry(cab = C.white, band = C.red) {
  const g = new THREE.Group(), body = new THREE.Group(), k = new Kit(), gl = new Kit();
  g.add(body);
  // chassis
  k.box(11, 0.24, 0.9, C.dark, 0.9, 0.98, 0); for (let i = -3; i <= 3; i++) k.box(0.16, 0.12, 2.2, C.steel, i * 1.2, 1.12, 0);
  k.box(1.5, 0.62, 2.3, C.spruce, 1.2, 0.78, 0); k.cyl(0.3, 0.3, 1.1, C.steel, 2.6, 0.74, 1.02, 0, 0, Math.PI / 2, 12);
  k.box(0.1, 0.18, 2.3, C.white, -4.25, 0.72, 0); k.box(0.12, 0.3, 2.35, C.dark, -4.2, 0.95, 0);
  for (const z of [1.14, -1.14]) { k.box(3.1, 0.07, 0.42, C.dark, -2.45, 1.12, z); }
  // cab
  const X = 4.45;
  k.ext([[0, 0.55], [2.35, 0.55], [2.55, 1.35], [2.36, 2.98], [2.0, 3.28], [0, 3.28]], 2.46, cab, X, 0, 0, 0.1);
  k.ext([[-0.02, 1.12], [2.52, 1.12], [2.56, 1.36], [2.53, 1.52], [-0.02, 1.52]], 2.5, band, X, 0, 0, 0.02);
  k.ext([[2.58, 1.78], [2.44, 2.82], [2.5, 2.82], [2.66, 1.78]], 2.12, C.glass, X, 0, 0);
  k.ext([[1.02, 1.8], [2.2, 1.8], [2.07, 2.74], [1.02, 2.74]], 2.53, C.glass, X, 0, 0);
  k.ext([[0.25, 2.1], [0.75, 2.1], [0.75, 2.6], [0.25, 2.6]], 2.53, C.glass, X, 0, 0);
  k.box(0.05, 1.04, 0.06, cab, X + 2.62, 2.3, 0, 0, 0, 0.12);
  k.ext([[2.1, 2.98], [2.86, 2.9], [2.86, 2.97], [2.1, 3.12]], 2.3, C.spruce, X, 0, 0);
  k.box(0.14, 0.5, 1.5, C.dark, X + 2.5, 0.92, 0); for (let i = 0; i < 4; i++) k.box(0.18, 0.04, 1.4, C.steel, X + 2.52, 0.76 + i * 0.11, 0);
  k.box(0.26, 0.34, 2.5, C.white, X + 2.42, 0.5, 0);
  for (const s of [1, -1]) {
    k.box(0.06, 0.62, 0.3, C.dark, X + 2.5, 2.35, s * 1.52); k.box(0.05, 0.04, 0.4, C.dark, X + 2.46, 2.66, s * 1.36);
    k.box(0.4, 0.05, 0.1, C.steel, X + 1.2, 1.66, s * 1.27); k.box(0.5, 0.09, 0.2, C.dark, X + 1.55, 0.52, s * 1.14); k.cyl(0.14, 0.14, 0.06, C.white, X + 2.56, 0.92, s * 0.96, 0, 0, Math.PI / 2, 14);
    gl.cyl(0.115, 0.115, 0.08, '#FFF3CF', X + 2.57, 0.92, s * 0.96, 0, 0, Math.PI / 2, 14);
    gl.box(0.06, 0.1, 0.28, '#FF4A34', -4.32, 0.76, s * 0.95);
    k.ext([[0.55, 0.5], [0.62, 1.0], [0.9, 1.18], [1.42, 1.18], [1.7, 1.0], [1.78, 0.5]], 2.52, C.dark, X, 0, 0);
  }
  for (const z of [-0.8, -0.4, 0, 0.4, 0.8]) gl.box(0.1, 0.07, 0.15, C.lamp, X + 2.1, 3.36, z);
  k.cyl(0.05, 0.1, 0.6, C.yellow, X + 1.2, 3.42, 0.5, 0, 0, Math.PI / 2, 8); k.cyl(0.05, 0.1, 0.6, C.yellow, X + 1.2, 3.42, 0.8, 0, 0, Math.PI / 2, 8);
  k.cyl(0.07, 0.07, 2.2, C.steel, X - 0.14, 2.3, -1.0, 0, 0, 0, 8);
  body.add(k.mesh(), gl.mesh(glow, false));
  // wheels
  const proto = wheelMesh(), wheels = [];
  for (const [x, z] of [[5.61, 1.06], [5.61, -1.06], [-1.75, 1.02], [-1.75, -1.02], [-3.1, 1.02], [-3.1, -1.02]]) { const w = proto.clone(); w.position.set(x, 0.52, z); g.add(w); wheels.push(w); }
  // headlight beams
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 15, 18, 1, true).translate(0, -7.5, 0).rotateZ(Math.PI / 2), beamMat());
  beam.position.set(X + 2.6, 0.95, 0); beam.rotation.z = -0.045; beam.scale.z = 1.3; body.add(beam);
  g.userData = { body, wheels, beam };
  return g;
}

function beamMat() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } },
    vertexShader: 'varying float d;void main(){d=position.x/15.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float d;uniform float k;void main(){float a=pow(1.-clamp(d,0.,1.),2.2)*.34*k;gl_FragColor=vec4(1.,.86,.56,a);}'
  });
}

export function makeFerry() {
  const g = new THREE.Group(), k = new Kit(), gl = new Kit();
  const hull = s => [[-23 * s, -3.5], [-18, -7.2], [18, -7.2], [23 * s, -3.5], [23 * s, 3.5 + 1], [18, 7.2], [-18, 7.2], [-23 * s, 3.5 + 1]];
  k.plan(hull(0.94), 1.2, C.redDark, 0, -3.6, 0); k.plan(hull(0.98), 1.5, C.spruce, 0, -2.5, 0); k.plan(hull(1), 1.0, C.white, 0, -1.0, 0);
  k.plan(hull(1), 0.06, '#4F6664', 0, 0, 0);
  for (const s of [1, -1]) { k.box(36, 1.0, 0.22, C.white, 0, 0.5, s * 7.1); k.box(36, 0.1, 0.36, C.red, 0, 1.04, s * 7.1); }
  for (let i = -8; i <= 8; i++) k.box(1.3, 0.02, 0.12, C.white, i * 2.4, 0.08, 3.6), k.box(1.3, 0.02, 0.12, C.white, i * 2.4, 0.08, -0.7);
  // cabins along the far side, the wheelhouse on top
  k.box(27, 3.0, 3.6, C.white, 0, 1.5, -5.2); k.box(22, 2.5, 3.4, C.white, 0, 4.2, -5.2); k.box(28, 0.14, 4.2, C.spruce, 0, 3.0, -5.1); k.box(23, 0.14, 4.0, C.spruce, 0, 5.5, -5.1);
  k.ext([[-3.2, 0], [3.2, 0], [3.8, 2.1], [-3.8, 2.1]], 6.0, C.white, 0, 5.6, -3.9); k.ext([[-3.42, 0.8], [3.42, 0.8], [3.76, 1.7], [-3.76, 1.7]], 6.06, C.glass, 0, 5.6, -3.9); k.box(8.4, 0.16, 6.6, C.red, 0, 7.8, -3.9);
  for (let i = 0; i < 13; i++) gl.box(0.95, 0.7, 0.06, C.lamp, -11.4 + i * 1.9, 1.8, -3.38);
  for (let i = 0; i < 11; i++) gl.box(0.8, 0.7, 0.06, C.lamp, -9.2 + i * 1.84, 4.4, -3.48);
  k.ext([[-2, 0], [2, 0], [1.5, 3.2], [-2.2, 3.2]], 2.0, C.red, -8.2, 5.5, -5.4); k.ext([[-2.04, 1.5], [1.78, 1.5], [1.68, 2.3], [-2.1, 2.3]], 2.06, C.white, -8.2, 5.5, -5.4); k.box(3.9, 0.4, 2.1, C.dark, -8.5, 8.8, -5.4);
  for (const x of [5.6, 9]) { k.ext([[-1.5, 0], [1.5, 0], [1.2, -0.7], [-1.2, -0.7]], 1.0, '#E8772E', x, 6.8, -4.4); k.box(0.12, 1.6, 0.12, C.steel, x - 1, 6.4, -4.4); k.box(0.12, 1.6, 0.12, C.steel, x + 1, 6.4, -4.4); }
  k.cyl(0.08, 0.14, 4.6, C.white, 1, 10, -4.4, 0, 0, 0, 8); k.box(0.1, 0.1, 2.2, C.white, 1, 10.8, -4.4); gl.box(0.22, 0.22, 0.22, '#FFF3CF', 1, 12.3, -4.4);
  for (const x of [-17, -9, 9, 17]) { k.cyl(0.06, 0.08, 4.4, C.steel, x, 2.2, 6.8, 0, 0, 0, 6); gl.box(0.5, 0.14, 0.3, '#FFF3CF', x, 4.4, 6.6); }
  // other passengers
  k.box(4.4, 1.1, 1.8, C.blue, 14.4, 0.98, 1.6); k.box(2.8, 0.9, 1.7, C.blue, 13.8, 1.9, 1.6); k.box(2.2, 0.6, 1.74, C.glass, 13.9, 1.95, 1.6);
  k.box(3.8, 0.7, 1.7, '#D8B15A', -12.6, 0.75, 5.2); k.box(2, 0.6, 1.5, C.glass, -12.8, 1.3, 5.2); k.box(1.9, 0.1, 1.5, '#D8B15A', -12.8, 1.62, 5.2);
  k.box(4, 0.75, 1.7, '#7E9AA0', 7.8, 0.75, 5.2); k.box(2.1, 0.6, 1.5, C.glass, 7.6, 1.32, 5.2); k.box(2, 0.1, 1.5, '#7E9AA0', 7.6, 1.64, 5.2);
  for (const [x, z] of [[13, 2.5], [15.8, 2.5], [-13.9, 6.05], [-11.4, 6.05], [6.5, 6.05], [9.1, 6.05]]) k.cyl(0.34, 0.34, 0.2, C.tyre, x, 0.36, z, Math.PI / 2, 0, 0, 12);
  const body = new THREE.Group(); body.add(k.mesh(), gl.mesh(glow, false)); g.add(body);
  // bow and stern ramps
  g.userData.ramps = [1, -1].map(s => { const r = new THREE.Group(); r.position.set(s * 22.4, 0.02, 0.5); const q = new Kit(); q.box(6, 0.16, 7, C.steel, s * 3, 0, 0); for (let i = 1; i < 6; i++) q.box(0.12, 0.06, 6.6, C.yellow, s * i, 0.1, 0); r.add(q.mesh()); r.userData.s = s; body.add(r); return r; });
  g.userData.body = body;
  return g;
}

function bogie(k, x) { k.box(2.6, 0.3, 1.9, C.dark, x, 0.75, 0); for (const dx of [-0.85, 0.85]) for (const z of [0.78, -0.78]) k.cyl(0.46, 0.46, 0.16, '#39464A', x + dx, 0.46, z, Math.PI / 2, 0, 0, 14); }

export function makeTrain() {
  const g = new THREE.Group();
  // engine
  const k = new Kit(), gl = new Kit(), E = 13.6;
  k.ext([[-6.6, 1.0], [6.6, 1.0], [7.1, 1.9], [6.2, 3.9], [5.6, 4.1], [-5.6, 4.1], [-6.2, 3.9], [-7.1, 1.9]], 2.8, C.spruce, E, 0, 0, 0.12);
  k.ext([[-7.1, 1.55], [7.0, 1.55], [7.12, 1.9], [7.0, 2.1], [-7.0, 2.1], [-7.12, 1.9]], 2.84, C.yellow, E, 0, 0);
  k.ext([[6.84, 2.5], [6.38, 3.5], [6.46, 3.5], [6.94, 2.5]], 2.2, C.glass, E, 0, 0); k.ext([[5.0, 2.5], [6.1, 2.5], [5.75, 3.4], [5.0, 3.4]], 2.86, C.glass, E, 0, 0); k.ext([[-5.0, 2.5], [-6.1, 2.5], [-5.75, 3.4], [-5.0, 3.4]], 2.86, C.glass, E, 0, 0);
  for (let i = 0; i < 5; i++) k.box(1.2, 0.6, 2.86, C.ink, E - 3.4 + i * 1.7, 3.1, 0);
  k.box(0.5, 0.6, 2.6, C.red, E + 6.95, 0.95, 0); k.box(9, 0.4, 2, C.dark, E, 0.85, 0); k.box(10, 0.16, 1.6, C.steel, E, 4.2, 0);
  bogie(k, E + 4.2); bogie(k, E - 4.2);
  for (const z of [0.95, -0.95]) gl.cyl(0.15, 0.15, 0.1, '#FFF6DC', E + 7.08, 1.75, z, 0, 0, Math.PI / 2, 12); gl.cyl(0.13, 0.13, 0.1, '#FFF6DC', E + 6.35, 3.8, 0, 0, 0, Math.PI / 2, 12);
  for (const s of [1, -1]) { k.box(1.9, 0.07, 0.07, C.steel, E - 3 + 0.2, 4.7, s * 0.4, 0, 0, 0.6); k.box(1.9, 0.07, 0.07, C.steel, E - 3 + 0.2, 5.5, s * 0.3, 0, 0, -0.55); } k.box(0.2, 0.08, 1.9, C.dark, E - 3.7 + 0.2, 5.98, 0);
  // wagons: the first is left empty for the box
  const cols = [null, '#3E6F8C', '#C79A3A', '#7C8B8A', '#3E6F8C', '#A9593F', '#577A6A', '#C79A3A'];
  cols.forEach((c, i) => {
    const x = -i * 10.6;
    k.box(9.6, 0.34, 2.3, C.dark, x, 1.06, 0); k.box(1.2, 0.2, 0.4, C.steel, x + 5, 0.95, 0); bogie(k, x + 3); bogie(k, x - 3);
    if (c) { k.box(8, 2.6, 2.5, c, x, 2.55, 0); for (let r = 0; r < 13; r++) k.box(0.12, 2.4, 2.58, new THREE.Color(c).multiplyScalar(0.8).getStyle(), x - 3.7 + r * 0.62, 2.55, 0); }
  });
  g.add(k.mesh(), gl.mesh(glow, false));
  const beam = new THREE.Mesh(new THREE.ConeGeometry(4, 34, 18, 1, true).translate(0, -17, 0).rotateZ(Math.PI / 2).scale(0.44, 0.6, 0.6), beamMat());
  beam.position.set(E + 7.1, 2.1, 0); beam.rotation.z = -0.05; beam.scale.set(2.2, 1, 1.2); g.add(beam);
  g.userData = { beam };
  return g;
}

export function makeCrane() {
  const g = new THREE.Group(), k = new Kit(), gl = new Kit();
  for (const z of [6.5, -14]) { for (const x of [-5.6, 5.6]) { k.box(0.8, 13, 0.7, C.yellow, x, 6.5, z); k.box(1.6, 0.8, 1.2, C.dark, x, 0.4, z); } k.box(12, 0.7, 0.6, C.yellow, 0, 12.6, z); k.box(11, 0.4, 0.4, C.yellow, 0, 3.4, z); }
  for (const x of [-4, 4]) k.box(0.8, 1.1, 27, C.yellow, x, 13.5, -3.7); k.box(0.3, 0.8, 27, C.red, 4.5, 13.5, -3.7);
  for (let i = 0; i < 6; i++) gl.box(0.5, 0.15, 0.5, '#FFF3CF', i % 2 ? 4 : -4, 12.85, 4 - i * 3.2);
  g.add(k.mesh(), gl.mesh(glow, false));
  const t = new THREE.Group(), q = new Kit(); q.box(9, 0.8, 2.4, C.spruce, 0, 14.3, 0); q.box(2, 1.5, 1.8, C.white, 5.4, 12.6, 0.2); q.box(1.5, 0.8, 1.9, C.glass, 5.7, 12.7, 0.2); t.add(q.mesh());
  const sp = new THREE.Group(), s = new Kit(); s.box(7.6, 0.3, 0.8, C.yellow, 0, 0.3, 0); for (const x of [-3.6, 3.6]) s.box(0.35, 0.4, 2.6, C.yellow, x, 0.2, 0); sp.add(s.mesh());
  const cables = [], cg = new THREE.CylinderGeometry(0.04, 0.04, 1, 5), cm = new THREE.MeshLambertMaterial({ color: C.dark });
  for (const x of [-3, 3]) for (const z of [-0.5, 0.5]) { const c = new THREE.Mesh(cg, cm); c.position.set(x, 0, z); t.add(c); cables.push(c); }
  t.add(sp); g.add(t);
  g.userData.place = (z, topY) => { t.position.z = z; sp.position.y = topY; for (const c of cables) { c.scale.y = 14 - topY; c.position.y = (14 + topY) / 2; } };
  g.userData.place(-3, 9);
  return g;
}

export function makePerson(coat = C.yellow) {
  const g = new THREE.Group(), k = new Kit();
  k.box(0.2, 0.8, 0.24, C.ink, 0, 0.4, 0.14); k.box(0.2, 0.8, 0.24, C.ink, 0, 0.4, -0.14); k.ext([[-0.24, 0], [0.24, 0], [0.2, 0.78], [-0.2, 0.78]], 0.6, coat, 0, 0.72, 0, 0.04);
  k.add(new THREE.IcosahedronGeometry(0.2, 1), '#D9A483', 0, 1.7, 0); k.cyl(0.21, 0.23, 0.2, C.red, 0, 1.84, 0, 0, 0, 0, 10); k.box(0.16, 0.6, 0.16, coat, 0, 1.15, -0.38);
  g.add(k.mesh());
  const arm = new THREE.Group(), a = new Kit(); a.box(0.16, 0.66, 0.16, coat, 0, 0.3, 0); a.add(new THREE.IcosahedronGeometry(0.1, 0), '#D9A483', 0, 0.68, 0); arm.add(a.mesh()); arm.position.set(0, 1.4, 0.38); g.add(arm);
  g.userData.arm = arm;
  return g;
}
