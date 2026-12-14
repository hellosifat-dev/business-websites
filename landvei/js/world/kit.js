// Small modelling kit: coloured boxes, cylinders and extruded profiles merged into one mesh, so a whole ferry is one draw call.
import * as THREE from '../../vendor/three.min.js';

export const C = {
  red: '#D9362B', redDark: '#A8231F', white: '#F2EFE6', spruce: '#1C4A45', ink: '#12302E', lamp: '#FFD27A',
  steel: '#8FA0A3', dark: '#22302F', tyre: '#1B2021', glass: '#24424C', brick: '#A9523C', brickDark: '#7C3A2E',
  concrete: '#A9ABA3', yellow: '#F0B429', blue: '#2F6E93', snow: '#EEF4F5', wood: '#8A5A3C'
};
const col = new THREE.Color();
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);

export class Kit {
  constructor() { this.pos = []; this.nor = []; this.col = []; }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    M.compose(P.set(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz)), S);
    g.applyMatrix4(M);
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    col.set(color);
    for (let i = 0; i < p.length; i++) { this.pos.push(p[i]); this.nor.push(n[i]); }
    for (let i = 0; i < p.length; i += 3) this.col.push(col.r, col.g, col.b);
    return this;
  }
  box(w, h, d, color, x, y, z, rx, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz); }
  cyl(r1, r2, h, color, x, y, z, rx, ry, rz, seg = 12) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), color, x, y, z, rx, ry, rz); }
  // profile in x/y pushed out along z and centred
  ext(points, depth, color, x = 0, y = 0, z = 0, bevel = 0) {
    const s = new THREE.Shape(points.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
    g.translate(0, 0, -(depth - bevel * 2) / 2);
    return this.add(g, color, x, y, z);
  }
  // plan in x/z pushed up along y
  plan(points, h, color, x = 0, y = 0, z = 0) {
    const s = new THREE.Shape(points.map(p => new THREE.Vector2(p[0], -p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return this.add(g, color, x, y, z);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeBoundingSphere();
    return g;
  }
  mesh(mat = paint, shadow = true) { const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = shadow; m.receiveShadow = shadow; return m; }
}

export const paint = new THREE.MeshLambertMaterial({ vertexColors: true });
// windows and lamps: plain colour that the world dims by day and lights at night
export const glow = new THREE.MeshBasicMaterial({ vertexColors: true });

export async function fontsReady() {
  try { await Promise.race([Promise.all([document.fonts.load('900 ultra-expanded 80px Anybody', 'ŁÓDŹ Landvei'), document.fonts.load('600 40px Overpass')]), new Promise(r => setTimeout(r, 1800))]); } catch (e) { /* falls back to the system face */ }
}

export function textTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
export const FACE = (px, w = 900) => `${w} ultra-expanded ${px}px Anybody, "Arial Black", sans-serif`;

// A word standing in the landscape like the letters on a hillside
export function standing(word, height, face = C.white, side = '#b9b3a4', lit = false) {
  const px = 200, m = document.createElement('canvas').getContext('2d'); m.font = FACE(px);
  const tw = Math.ceil(m.measureText(word).width) + 20, th = 290;
  const tex = textTexture(tw, th, g => { g.font = FACE(px); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(word, 10, 250); });
  const H = height * th / 150, W = H * tw / th, grp = new THREE.Group(); grp.userData.w = W; const geo = new THREE.PlaneGeometry(W, H);
  const mk = c => new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, color: c, side: THREE.DoubleSide });
  const a = lit ? new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, color: face }) : mk(face), b = mk(side);
  for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(geo, i ? b : a); p.position.set(0, H / 2 - H * 40 / th, -i * height * 0.035); p.castShadow = i === 0; grp.add(p); }
  return grp;
}
