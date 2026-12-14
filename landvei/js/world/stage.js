// A small stage for single objects: the open box on its scale, the vehicles on the fleet page, the lorry in the footer.
import * as THREE from '../../vendor/three.min.js';
import { Kit, C, glow, fontsReady, standing } from './kit.js';
import { makeBox, makeLorry, makeFerry, makeTrain, BOX } from './vehicles.js';
import { GOODS, MAX_PALLETS, MAX_KG } from '../data.js';
import { reduced, clamp } from '../core.js';

const mix = (a, b, t) => a + (b - a) * t;
class Stage {
  constructor(canvas, { fov = 32, size = 14, floor = 0.22, sun = [6, 12, 8], power = 2.6, fill = 1.7, sky = '#E8F2F4', earth = '#9A9486' } = {}) {
    this.canvas = canvas; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.setClearColor(0, 0);
    const s = this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 300);
    this.sun = new THREE.DirectionalLight('#FFF1DA', power); this.sun.position.set(...sun); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); Object.assign(this.sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 60 }); this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.04;
    s.add(this.sun, this.sun.target, this.hemi = new THREE.HemisphereLight(sky, earth, fill));
    if (floor) { const f = this.floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: floor, color: '#0b2a2c' })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f); }
    this.resize();
  }
  resize() { const p = this.canvas.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 1.75)); this.r.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.onSize && this.onSize(w / h); }
  draw() { this.r.render(this.scene, this.camera); }
  toScreen(v) { const p = v.clone().project(this.camera); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h]; }
}

export function makePallet(g) {
  const k = new Kit(), n = g.tone.length, lh = (g.h - 0.16) / n;
  for (const z of [-0.34, 0, 0.34]) k.box(1.16, 0.1, 0.1, C.wood, 0, 0.05, z); k.box(1.16, 0.05, 0.78, '#A9713F', 0, 0.13, 0);
  g.tone.forEach((c, i) => { if (g.id === 'juice') { for (let x = 0; x < 6; x++) for (let z = 0; z < 4; z++) { k.cyl(0.075, 0.085, lh * 0.72, c, -0.46 + x * 0.185, 0.17 + lh * (i + 0.4), -0.28 + z * 0.187, 0, 0, 0, 7); k.cyl(0.035, 0.035, lh * 0.2, C.white, -0.46 + x * 0.185, 0.17 + lh * (i + 0.84), -0.28 + z * 0.187, 0, 0, 0, 6); } }
    else if (g.id === 'parts' && i === 1) { k.cyl(0.36, 0.36, 1.0, c, 0, 0.16 + lh * 1.5, 0, 0, 0, Math.PI / 2, 10); k.cyl(0.14, 0.14, 1.12, C.yellow, 0, 0.16 + lh * 1.5, 0, 0, 0, Math.PI / 2, 8); }
    else if (g.id === 'bikes') { for (let z = 0; z < 4; z++) k.box(1.1, lh - 0.03, 0.17, (z + i) % 2 ? c : '#C59A68', 0, 0.16 + lh * (i + 0.5), -0.29 + z * 0.193); }
    else k.box(1.12 - (i % 2) * 0.03, lh - 0.025, 0.76 - (i % 2) * 0.03, c, 0, 0.16 + lh * (i + 0.5), 0); });
  if (g.id === 'wool') for (const x of [-0.3, 0.3]) { k.box(0.05, g.h - 0.12, 0.79, C.ink, x, 0.14 + g.h / 2, 0); }
  const m = k.mesh(); m.userData.good = g.id; return m;
}

// The load planner: an open box balanced on a beam. Pallets can be dragged in, moved and taken out.
export class Loader extends Stage {
  constructor(canvas, onChange) {
    super(canvas, { fov: 30, size: 9, floor: 0.2 }); this.onChange = onChange; this.slots = Array(MAX_PALLETS).fill(null); this.tilt = 0; this.tiltV = 0; this.want = 0; this.yaw = 0; this.yawT = 0;
    const rig = this.rig = new THREE.Group(); rig.position.y = 1.2; this.scene.add(rig); this.boxG = makeBox({ open: true }); rig.add(this.boxG);
    const b = new Kit(); b.ext([[-0.75, 0], [0.75, 0], [0.14, 1.1], [-0.14, 1.1]], 2.3, C.spruce); b.cyl(0.16, 0.16, 2.6, C.steel, 0, 1.08, 0, Math.PI / 2, 0, 0, 12); b.box(2.6, 0.14, 2.7, C.ink, 0, 0.07, 0); this.scene.add(b.mesh());
    const q = new Kit(); q.box(8.1, 0.12, 0.16, C.spruce, 0, -0.07, 0.9); q.box(8.1, 0.12, 0.16, C.spruce, 0, -0.07, -0.9); rig.add(q.mesh());
    const line = new Kit(); for (let i = 0; i <= 6; i++) line.box(0.03, 0.012, 2.36, C.white, -3.6 + i * 1.2, 0.146, 0); for (const z of [-0.4, 0.4]) line.box(7.2, 0.012, 0.03, C.white, 0, 0.146, z); rig.add(line.mesh(undefined, false));
    this.protos = Object.fromEntries(GOODS.map(g => [g.id, makePallet(g)])); this.items = []; this.samples = GOODS.map((g, i) => { const m = this.protos[g.id].clone(); m.position.set(-3.5 + i * 1.75, 0, 3.6); m.userData = { good: g.id, sample: true }; this.scene.add(m); return m; });
    this.ray = new THREE.Raycaster(); this.ghost = null; this.hoverSlot = -1; const mk = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.76).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C.lamp, transparent: true, opacity: 0.85 })); mk.visible = false; rig.add(mk); this.mark = mk;
    this.onSize = a => { this.tall = a < 1 ? clamp((1.1 - a) / 0.25) : 0; this.samples.forEach((s, i) => { s.position.x = -3.5 + i * 1.75; if (this.tall > 0.3) { s.position.x *= 0.74; s.position.z = 3.9; } }); }; this.onSize(this.w / this.h);
  }
  slotPos(i) { return [-3 + Math.floor(i / 3) * 1.2, 0.15, (1 - i % 3) * 0.8]; }
  ndc(e) { const r = this.canvas.getBoundingClientRect(); return new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); }
  pick(e) { this.ray.setFromCamera(this.ndc(e), this.camera); const h = this.ray.intersectObjects([...this.samples, ...this.items.map(i => i.m)], false)[0]; return h ? h.object : null; }
  onPlane(e, y) { this.ray.setFromCamera(this.ndc(e), this.camera); const o = this.ray.ray, t = (y - o.origin.y) / o.direction.y; return o.origin.clone().addScaledVector(o.direction, t); }
  grab(e) {
    const m = this.pick(e); if (!m) return false;
    if (m.userData.sample) { this.ghost = { good: m.userData.good, from: -1, m: this.protos[m.userData.good].clone() }; this.scene.add(this.ghost.m); this.ghost.m.position.copy(m.position); this.ghost.m.position.y = 0.6; }
    else { const it = this.items.find(i => i.m === m); this.ghost = { good: it.good, from: it.slot, m: it.m }; this.slots[it.slot] = null; this.items.splice(this.items.indexOf(it), 1); this.rig.remove(m); this.scene.add(m); m.position.y += 1.6; this.changed(); }
    this.moved = 0; this.aim(e); return true;
  }
  aim(e) {
    const g = this.ghost; if (!g) return; const p = this.onPlane(e, 1.75), x = clamp(p.x, -6, 6), z = clamp(p.z, -2, 5); g.to = [x, 1.9, z]; this.hoverSlot = -1;
    if (Math.abs(x) < 4.2 && z < 2.1) { let d = 9; for (let i = 0; i < MAX_PALLETS; i++) if (!this.slots[i]) { const s = this.slotPos(i), k = Math.hypot(s[0] - x, s[2] - z); if (k < d) { d = k; this.hoverSlot = i; } } }
  }
  release(tap) {
    const g = this.ghost; if (!g) return; this.ghost = null; let s = this.hoverSlot; if (tap) s = g.from < 0 ? this.best(g.good) : g.from; this.scene.remove(g.m);
    if (s >= 0) { if (this.weight() + this.kg(g.good) > MAX_KG) { this.onChange(this.state('heavy')); return; } this.put(g.good, s, g.m); } else this.changed(g.from >= 0 ? 'out' : '');
  }
  kg(id) { return GOODS.find(g => g.id === id).kg; }
  weight() { return this.slots.reduce((s, i) => s + (i ? this.kg(i) : 0), 0); }
  moment(sl = this.slots) { return sl.reduce((s, i, n) => s + (i ? this.kg(i) * this.slotPos(n)[0] : 0), 0); }
  best(id) { let b = -1, v = 1e9; this.slots.forEach((s, i) => { if (s) return; const t = [...this.slots]; t[i] = id; const k = Math.abs(this.moment(t)) + Math.abs(this.slotPos(i)[0]) * 10 + i * 0.01; if (k < v) { v = k; b = i; } }); return b; }
  add(id) { const s = this.best(id); if (s < 0) return this.onChange(this.state('full')); if (this.weight() + this.kg(id) > MAX_KG) return this.onChange(this.state('heavy')); this.put(id, s); }
  put(id, slot, mesh) { const m = mesh || this.protos[id].clone(), p = this.slotPos(slot); m.userData = { good: id }; m.position.set(p[0], mesh ? Math.max(p[1], m.position.y - 1.2) : 2.4, p[2]); m.rotation.set(0, 0, 0); this.rig.add(m); this.slots[slot] = id; this.items.push({ good: id, slot, m, v: 0 }); this.changed(); }
  take(id) { for (let i = this.items.length - 1; i >= 0; i--) if (this.items[i].good === id) { const it = this.items[i]; this.rig.remove(it.m); this.slots[it.slot] = null; this.items.splice(i, 1); this.changed(); return; } }
  clear() { this.items.forEach(i => this.rig.remove(i.m)); this.items = []; this.slots.fill(null); this.changed(); }
  state(note = '') { const kg = this.weight(); return { slots: [...this.slots], kg, n: this.items.length, lean: this.moment() / 9000, note }; }
  changed(note) { this.want = -clamp(this.moment() / 9000, -1, 1) * 0.12; this.onChange(this.state(note)); }
  step(dt, t) {
    dt = Math.min(dt, 0.033); this.tiltV += ((this.want - this.tilt) * 46 - this.tiltV * 4.2) * dt; this.tilt += this.tiltV * dt; if (reduced) this.tilt = this.want; this.rig.rotation.z = this.tilt;
    for (const it of this.items) { const y = this.slotPos(it.slot)[1]; if (it.m.position.y > y || it.v) { it.v -= 22 * dt; it.m.position.y += it.v * dt; if (it.m.position.y <= y) { it.m.position.y = y; if (it.v < -1.5) { this.tiltV += -Math.sign(it.m.position.x || 1) * Math.min(0.12, this.kg(it.good) / 6000); it.v *= -0.22; } else it.v = 0; } } }
    const g = this.ghost; if (g && g.to) { const p = g.m.position, k = 1 - Math.exp(-dt * 18), dx = g.to[0] - p.x; p.x += dx * k; p.y += (g.to[1] - p.y) * k; p.z += (g.to[2] - p.z) * k; g.m.rotation.z = clamp(-dx * 0.25, -0.4, 0.4); }
    const sl = this.hoverSlot; this.mark.visible = !!g && sl >= 0; if (this.mark.visible) { const s = this.slotPos(sl); this.mark.position.set(s[0], 0.17, s[2]); }
    this.samples.forEach((s, i) => { const h = this.over === s ? 0.18 : 0; s.position.y += (h - s.position.y) * 0.18; });
    this.yaw += (this.yawT - this.yaw) * Math.min(1, dt * 5); const T = this.tall, d = mix(16.6, 19, T), a = 0.1 + this.yaw; this.camera.position.set(Math.sin(a) * d, mix(8.2, 13.5, T), Math.cos(a) * d + 1); this.camera.lookAt(0, mix(1.45, 1.2, T), mix(0.9, 1.2, T));
  }
}

// The fleet page: one vehicle at a time, turned by hand
export class Showroom extends Stage {
  constructor(canvas) {
    super(canvas, { fov: 28, size: 26, floor: 0.2, sun: [14, 30, 22], power: 2.7 }); this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.camera.far = 90; this.yaw = -0.5; this.v = 0; this.swap = 1; this.cur = null; this.open = 0; this.openT = 0;
    const box = makeBox({ doors: true }), boxG = new THREE.Group(); box.position.y = 1.1; boxG.add(box); const legs = new Kit(); for (const x of [-3, 3]) for (const z of [-1.1, 1.1]) { legs.box(0.14, 1.12, 0.14, C.steel, x, 0.56, z); legs.box(0.4, 0.06, 0.4, C.dark, x, 0.03, z); } boxG.add(legs.mesh());
    const cargo = new THREE.Group(); [GOODS[0], GOODS[2], GOODS[3]].forEach((g, i) => { for (let z = -1; z < 2; z++) { const p = makePallet(g); p.position.set(-3.3 + i * 1.22, 1.25, z * 0.8); cargo.add(p); } }); boxG.add(cargo); this.cargo = cargo; cargo.visible = false; this.box = box;
    const lorry = new THREE.Group(), L = makeLorry(C.white, C.red), b2 = makeBox(); b2.position.y = BOX.deck; L.userData.beam.visible = false; L.userData.body.add(b2); lorry.add(L); this.lorry = L; lorry.position.x = -1.2;
    const ferry = new THREE.Group(), F = makeFerry(), l3 = makeLorry(), b3 = makeBox(); b3.position.y = BOX.deck; l3.add(b3); l3.userData.beam.visible = false; l3.position.set(-2, 0.06, 1.5); F.add(l3); F.position.y = 2.4; for (const r of F.userData.ramps) r.rotation.z = r.userData.s * 1.25; ferry.add(F); this.ferry = F;
    const sea = new THREE.Mesh(new THREE.CircleGeometry(31, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#2E8FA2' })); sea.position.y = 0.5; sea.receiveShadow = true; ferry.add(sea);
    const train = new THREE.Group(), T = makeTrain(), b4 = makeBox(); b4.position.y = 1.24; T.add(b4); T.userData.beam.visible = false; T.position.x = 4; train.add(T); const tr = new Kit(); tr.box(112, 0.2, 4, '#7B7F80', -26, -0.02, 0); for (let i = 0; i < 70; i++) tr.box(0.3, 0.1, 2.6, '#5A4A42', -80 + i * 1.6, 0.14, 0); for (const z of [0.72, -0.72]) tr.box(112, 0.16, 0.09, '#DDE5E7', -26, 0.24, z); train.add(tr.mesh()); T.position.y = -0.1;
    this.set = { box: [boxG, 15, 2.5, 5], lorry: [lorry, 19, 2.1, 5.5], ferry: [ferry, 68, 6, 22], train: [train, 34, 2.6, 8] }; for (const k in this.set) { this.set[k][0].visible = false; this.scene.add(this.set[k][0]); }
    this.camV = [19, 2.1, 5.5]; this.onSize = a => { this.far = a < 1.1 ? clamp(1.5 / a, 1, 1.9) : 1.1; if (this.w > 1060) this.camera.setViewOffset(this.w, this.h, -0.15 * this.w, -0.07 * this.h, this.w, this.h); else this.camera.clearViewOffset(); }; this.onSize(this.w / this.h);
  }
  show(id) { if (id === this.cur) return; this.next = id; this.swap = this.cur ? 0 : 0.5; if (!this.cur) this.use(id); }
  use(id) { if (this.cur) this.set[this.cur][0].visible = false; this.cur = id; this.set[id][0].visible = true; this.camV = this.set[id].slice(1); this.yaw = id === 'box' ? -2.2 : id === 'train' ? 0.75 : 0.55; this.openT = 0; }
  step(dt, t) {
    dt = Math.min(dt, 0.04); if (this.swap < 1) { const b = this.swap; this.swap = Math.min(1, b + dt * (reduced ? 9 : 1.7)); if (b < 0.5 && this.swap >= 0.5) this.use(this.next); } const s = this.swap, off = s < 0.5 ? s * s * 4 : -((1 - s) ** 2) * 4, g = this.set[this.cur]; const ob = g[0]; ob.position.x = (this.cur === 'lorry' ? -1.2 : 0) + off * g[1] * 0.9;
    this.yaw += this.v * dt; this.v *= Math.exp(-dt * 3); const roll = ob.position.x; this.lorry.userData.wheels.forEach(w => { w.rotation.z = -roll / 0.52 - this.yaw * 3; }); this.ferry.rotation.z = reduced ? 0 : Math.sin(t * 0.8) * 0.012; this.ferry.position.y = 2.4 + (reduced ? 0 : Math.sin(t) * 0.16);
    if (this.openT > 0.02 && this.cur === 'box') { const w = -1.86, d = Math.atan2(Math.sin(w - this.yaw), Math.cos(w - this.yaw)); if (!this.held) this.yaw += d * Math.min(1, dt * 3) * (this.aim ? 1 : 0); } this.open += (this.openT - this.open) * Math.min(1, dt * 4); this.box.userData.doors.forEach(d => { d.rotation.y = d.userData.s * this.open * 2.75; }); this.cargo.visible = this.open > 0.01; this.box.children.at(-1).visible = this.open < 0.01;
    const d = g[1] * this.far, a = this.yaw; this.camera.position.set(Math.sin(a) * d, g[3], Math.cos(a) * d); this.camera.lookAt(0, g[2], 0);
  }
}

// The footer: the lorry on its way home at night
export class NightDrive extends Stage {
  constructor(canvas) {
    super(canvas, { fov: 30, size: 18, floor: 0, sun: [-6, 12, 14], power: 2.1, fill: 1.5, sky: '#6C8FD0', earth: '#2A3A4E' }); glow.color.setScalar(1.1); this.x = 0; this.flash = 0; this.boost = 1; this.bounce = 0; this.bv = 0;
    const s = this.scene, plane = (w, d, c, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: c })); m.position.set(0, y, z); m.receiveShadow = true; s.add(m); };
    plane(240, 120, '#8FB0CC', -0.04, -50); plane(240, 9, '#39464F', 0, 0); plane(240, 0.16, C.white, 0.01, 3.7); plane(240, 0.16, C.white, 0.01, -3.7);
    this.lorry = makeLorry(C.white, C.red); this.box = makeBox(); this.box.position.y = BOX.deck; this.lorry.userData.body.add(this.box); this.lorry.position.set(-1, 0, 1); this.lorry.rotation.y = Math.PI; s.add(this.lorry); this.lorry.userData.beam.material.uniforms.k.value = 1;
    const k = new Kit(); for (let i = 0; i < 16; i++) k.box(3, 0.02, 0.16, C.white, i * 10 - 80, 0.02, 0); this.dash = k.mesh(undefined, false); s.add(this.dash);
    const t = new Kit(); let q = 5; const rn = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; for (let i = 0; i < 60; i++) { const x = rn() * 160 - 80, z = -7 - rn() * 30, f = 0.8 + rn() * 0.8; for (let c = 0; c < 2; c++) { const X = x + c * 160; t.cyl(0.16 * f, 0.22 * f, 1.4 * f, C.wood, X, 0.7 * f, z, 0, 0, 0, 5); for (const [r, h, y] of [[1.9, 2.6, 2.2], [1.5, 2.4, 3.6], [1, 2.2, 5]]) { t.add(new THREE.ConeGeometry(r * f, h * f, 6), '#2E5650', X, y * f, z); t.add(new THREE.ConeGeometry(r * f * 0.72, h * f * 0.56, 6), '#DDE9F2', X, (y + h * 0.25) * f, z); } } } this.trees = t.mesh(undefined, false); s.add(this.trees);
    const n = new Float32Array(900); for (let i = 0; i < 900; i += 3) { n[i] = rn() * 50 - 25; n[i + 1] = rn() * 14; n[i + 2] = rn() * 20 - 8; } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(n, 3)); this.snow = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#fff', size: 0.09 })); this.snow.frustumCulled = false; s.add(this.snow);
    this.onSize = a => { this.far = a < 1.4 ? 1.5 : 1; }; this.onSize(this.w / this.h);
  }
  hoot() { this.flash = 1; this.boost = 3; this.bv = 2.6; }
  step(dt, t) {
    dt = Math.min(dt, 0.04); this.boost += (1 - this.boost) * dt * 0.9; this.x += dt * 11 * this.boost * (reduced ? 0 : 1); this.flash = Math.max(0, this.flash - dt * 0.9); this.bv += (-this.bounce * 120 - this.bv * 7) * dt; this.bounce += this.bv * dt;
    const w = this.lorry.userData; w.body.position.y = this.bounce * 0.4 + (reduced ? 0 : Math.sin(t * 30) * 0.008); w.body.rotation.z = this.bounce * 0.05; w.wheels.forEach(q => { q.rotation.z = -this.x / 0.52; }); w.beam.material.uniforms.k.value = 1 + (this.flash > 0 && Math.sin(this.flash * 26) > 0 ? 1.4 : 0);
    this.dash.position.x = this.x % 10; this.trees.position.x = this.x % 160 - 160; const a = this.snow.geometry.attributes.position; if (!reduced) { for (let i = 0; i < a.count; i++) { let x = a.getX(i) + dt * (9 * this.boost), y = a.getY(i) - dt * 1.6; if (x > 25) x -= 50; if (y < 0) y += 14; a.setXY(i, x, y); } a.needsUpdate = true; }
    this.camera.position.set(-3, 3.4, 23 * this.far); this.camera.lookAt(-2.6, 4.7 + (this.lift ?? 0.7) + (this.far - 1) * 4, 0);
  }
}
export { fontsReady, standing, THREE };
