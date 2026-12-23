// A small stage for single objects: the open box on its scale, the vehicles on the fleet page, the lorry in the footer.
import * as THREE from '../../vendor/three.min.js';
import { Kit, C, glow, machine, fontsReady, standing } from './kit.js';
import { U, L, SMALL, light, land, road, makeWaterMat } from './look.js';
import { plants } from './plants.js';
import { makeBox, makeLorry, makeFerry, makeTrain, BOX } from './vehicles.js';
import { GOODS, MAX_PALLETS, MAX_KG } from '../data.js';
import { reduced, clamp } from '../core.js';

const mix = (a, b, t) => a + (b - a) * t;
const K = h => new THREE.Color(h), rest = () => new Promise(r => setTimeout(r, 12));
// light of a bright loading hall, of a clear day and of a northern night
const DAY = { uTop: K('#a9c4d6'), uLow: K('#f4efe4'), uGnd: K('#8d877c'), uSun: K('#ffe9c8'), uDir: new THREE.Vector3(6, 12, 8), amb: 1.0, glow: 0.35 };
const NIGHT = { uTop: K('#1c305e'), uLow: K('#4a6a9c'), uGnd: K('#55708f'), uSun: K('#000000'), uHaze: K('#2b4672'), uDir: new THREE.Vector3(-6, 12, 14), amb: 1.15, glow: 1.9, hazeK: 1, haze: 0.007, wet: 0.25 };
class Stage {
  constructor(canvas, { fov = 32, size = 14, floor = 0.22, sun = [6, 12, 8], power = 3.6, look = DAY, map = 1024 } = {}) {
    this.canvas = canvas; this.look = { ...look }; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.setClearColor(0, 0);
    const s = this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 300); if (SMALL) map = 1024;
    this.sun = new THREE.DirectionalLight('#FFF1DA', power); this.sun.position.set(...sun); this.sun.castShadow = true; this.sun.shadow.mapSize.set(map, map); this.sun.shadow.radius = 2.5; Object.assign(this.sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 60 }); this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.03;
    s.add(this.sun, this.sun.target);
    if (floor) { const f = this.floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: floor, color: '#14201f' })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f); }
    this.resize();
  }
  // compile and send everything to the graphics card in short steps, so that the page never stops
  async ready() {
    light(this.look); const s = this.scene, back = []; s.traverse(o => { back.push([o, o.visible, o.frustumCulled]); o.visible = true; });
    const seen = new Set(); let c = 0; for (const [o] of back) { if (!o.material) continue; const k = o.material.uuid + !!o.isInstancedMesh; if (seen.has(k)) continue; seen.add(k); this.r.compile(o, this.camera, s); if (++c % 2 === 0) await rest(); light(this.look); }
    try { await Promise.race([this.r.compileAsync(s, this.camera), new Promise(r => setTimeout(r, 5000))]); } catch (e) { /* drawn anyway */ } if (U.uLay.value) this.r.initTexture(U.uLay.value); await rest(); if (U.uNoi.value) this.r.initTexture(U.uNoi.value); await rest();
    const ms = back.filter(b => b[0].isMesh || b[0].isPoints).map(b => b[0]); for (const b of back) b[0].frustumCulled = false; const big = [this.w, this.h, this.r.getPixelRatio()]; this.r.setPixelRatio(1); this.r.setSize(64, 64, false);
    for (let i = 0; i < ms.length; i += 5) { ms.forEach((m, j) => { m.visible = j >= i && j < i + 5; }); light(this.look); this.r.render(s, this.camera); await rest(); }
    this.r.setPixelRatio(big[2]); if (big[0]) this.r.setSize(big[0], big[1], false); for (const [o, v, f] of back) { o.visible = v; o.frustumCulled = f; } return this;
  }
  resize() { const p = this.canvas.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 1.75) * (this.q || 1)); this.r.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.onSize && this.onSize(w / h); }
  draw(t = 0) {
    light({ ...this.look, t }); this.r.render(this.scene, this.camera);
    const n = performance.now(), ms = n - (this.last || n); this.last = n; if (ms < 200) this.slow = ms > 24 ? (this.slow || 0) + 1 : Math.max(0, (this.slow || 0) - 2); if (this.slow > 30 && (this.q || 1) > 0.55) { this.slow = 0; this.q = (this.q || 1) * 0.8; this.resize(); light({ ...this.look, t }); this.r.render(this.scene, this.camera); }
  }
  toScreen(v) { const p = v.clone().project(this.camera); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h]; }
}

export function makePallet(g) {
  const k = new Kit(!SMALL), n = g.tone.length, lh = (g.h - 0.16) / n, W = ['#a5825a', 0.85, 0, L.wood], card = c => [c, 0.8, 0, L.plain], ply = SMALL ? 10 : 18;
  for (const z of [-0.34, 0, 0.34]) { k.box(1.18, 0.022, 0.1, W, 0, 0.011, z); for (const x of [-0.52, 0, 0.52]) k.box(0.14, 0.078, 0.1, W, x, 0.061, z); } for (const x of [-0.52, 0, 0.52]) k.box(0.14, 0.02, 0.8, W, x, 0.11, 0); for (let i = 0; i < 7; i++) k.bx(0.1, 0.022, 0.8, 0.004, [i % 3 ? '#a5825a' : '#b8946a', 0.85, 0, L.wood], -0.53 + i * 0.1767, 0.131, 0);
  g.tone.forEach((c, i) => {
    const y = 0.145 + lh * (i + 0.5);
    if (g.id === 'juice') { for (let x = 0; x < 6; x++) for (let z = 0; z < 4; z++) { const X = -0.46 + x * 0.185, Z = -0.28 + z * 0.187, b = 0.16 + lh * i; k.cyl(0.078, 0.078, lh * 0.56, [c, 0.08], X, b + lh * 0.3, Z, 0, 0, 0, ply); k.cyl(0.03, 0.078, lh * 0.16, [c, 0.08], X, b + lh * 0.66, Z, 0, 0, 0, ply); k.cyl(0.03, 0.03, lh * 0.1, ['#d8d2c0', 0.3], X, b + lh * 0.79, Z, 0, 0, 0, 10); k.cyl(0.0795, 0.0795, lh * 0.26, ['#e6dfcc', 0.7], X, b + lh * 0.3, Z, 0, 0, 0, ply); } k.box(1.16, 0.05, 0.8, ['#7d8f8a', 0.6], 0, 0.165 + lh * i, 0); }
    else if (g.id === 'parts' && i === 1) { k.cyl(0.36, 0.36, 0.9, [c, 0.35, 0.8], 0, 0.16 + lh * 1.5, 0, 0, 0, Math.PI / 2, 28); for (const x of [-0.45, 0.45]) k.cyl(0.4, 0.4, 0.07, ['#5d686b', 0.4, 0.8], x, 0.16 + lh * 1.5, 0, 0, 0, Math.PI / 2, 28); k.cyl(0.13, 0.13, 1.12, [C.yellow, 0.4], 0, 0.16 + lh * 1.5, 0, 0, 0, Math.PI / 2, 20); for (let j = 0; j < 8; j++) for (const x of [-0.49, 0.49]) k.cyl(0.025, 0.025, 0.03, ['#c3c9c9', 0.3, 0.9], x, 0.16 + lh * 1.5 + Math.cos(j * 0.785) * 0.3, Math.sin(j * 0.785) * 0.3, 0, 0, Math.PI / 2, 6); }
    else if (g.id === 'bikes') { for (let z = 0; z < 4; z++) { const Z = -0.29 + z * 0.193; k.bx(1.1, lh - 0.02, 0.182, 0.008, card((z + i) % 2 ? c : '#b48d5f'), 0, y, Z); k.box(1.102, 0.05, 0.05, ['#8d6b42', 0.35], 0, y + lh / 2 - 0.034, Z); if (z === 3) { k.box(0.34, 0.16, 0.004, ['#24504a', 0.7], -0.3, y + 0.06, Z + 0.092); k.box(0.16, 0.12, 0.004, ['#e6dfcc', 0.7], 0.38, y - 0.1, Z + 0.092); } } }
    else if (g.id === 'wool') { for (const x of [-0.285, 0.285]) for (const z of [-0.19, 0.19]) k.bx(0.555, lh - 0.012, 0.372, Math.min(0.06, lh * 0.3), [c, 1, 0, L.plaster], x * (1 - (i % 2) * 0.02), y, z); }
    else { for (const x of [-0.275, 0.275]) k.bx(0.54, lh - 0.016, 0.76, 0.01, card(c), x, y, 0); k.box(1.104, 0.03, 0.06, ['#c9b285', 0.3], 0, y + lh / 2 - 0.016, 0); }
  });
  if (g.id === 'wool') for (const x of [-0.3, 0.3]) { for (const z of [-0.385, 0.385]) k.box(0.035, g.h - 0.14, 0.006, C.ink, x, 0.145 + (g.h - 0.16) / 2, z); k.box(0.035, 0.006, 0.772, C.ink, x, g.h - 0.018, 0); }
  const m = k.mesh(); m.userData.good = g.id; return m;
}

// The load planner: an open box balanced on a beam. Pallets can be dragged in, moved and taken out.
export class Loader extends Stage {
  constructor(canvas, onChange) {
    super(canvas, { fov: 30, size: 9, floor: 0.2 }); this.onChange = onChange; this.slots = Array(MAX_PALLETS).fill(null); this.tilt = 0; this.tiltV = 0; this.want = 0; this.yaw = 0; this.yawT = 0;
  }
  // put together in short steps
  async build() {
    await rest(); const rig = this.rig = new THREE.Group(); rig.position.y = 1.2; this.scene.add(rig); this.boxG = makeBox({ open: true }); await rest(); rig.add(this.boxG);
    const b = new Kit(); const G = [C.spruce, 0.45, 0.2, L.plate], Y = ['#c98f2a', 0.45]; for (const z of [-0.95, 0.95]) { b.ext([[-0.75, 0.12], [0.75, 0.12], [0.17, 1.16], [-0.17, 1.16]], 0.1, G, 0, 0, z, 0.02); b.cyl(0.3, 0.3, 0.16, G, 0, 1.08, z, Math.PI / 2, 0, 0, 28); for (let i = 0; i < 6; i++) b.cyl(0.03, 0.03, 0.2, C.steel, Math.cos(i * 1.047) * 0.22, 1.08 + Math.sin(i * 1.047) * 0.22, z, Math.PI / 2, 0, 0, 6); } b.bx(0.7, 0.5, 1.8, 0.03, G, 0, 0.36, 0); b.cyl(0.13, 0.13, 2.5, ['#c8cccb', 0.2, 0.95], 0, 1.08, 0, Math.PI / 2, 0, 0, 24); b.bx(2.6, 0.14, 2.7, 0.03, ['#3a4644', 0.6, 0.3, L.plate], 0, 0.07, 0); for (const z of [-1.25, 1.25]) b.box(2.4, 0.01, 0.1, Y, 0, 0.145, z); for (const x of [-1.15, 1.15]) for (const z of [-1.05, 1.05]) b.cyl(0.05, 0.05, 0.05, C.steel, x, 0.16, z, 0, 0, 0, 6); this.scene.add(b.mesh(machine));
    const q = new Kit(); for (const z of [-0.9, 0.9]) { q.bx(8.1, 0.025, 0.2, 0.005, G, 0, -0.02, z); q.bx(8.1, 0.025, 0.2, 0.005, G, 0, -0.13, z); q.box(8.08, 0.1, 0.03, G, 0, -0.07, z); for (let i = -6; i <= 6; i++) q.box(0.02, 0.09, 0.15, G, i * 0.62, -0.075, z); } rig.add(q.mesh(machine));
    const line = new Kit(); for (let i = 0; i <= 6; i++) line.box(0.03, 0.012, 2.36, C.white, -3.6 + i * 1.2, 0.146, 0); for (const z of [-0.4, 0.4]) line.box(7.2, 0.012, 0.03, C.white, 0, 0.146, z); rig.add(line.mesh(undefined, false));
    this.protos = {}; for (const g of GOODS) { await rest(); this.protos[g.id] = makePallet(g); } await rest(); this.items = []; this.samples = GOODS.map((g, i) => { const m = this.protos[g.id].clone(); m.position.set(-3.5 + i * 1.75, 0, 3.6); m.userData = { good: g.id, sample: true }; this.scene.add(m); return m; });
    this.ray = new THREE.Raycaster(); this.ghost = null; this.hoverSlot = -1; const mk = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.76).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C.lamp, transparent: true, opacity: 0.85 })); mk.visible = false; rig.add(mk); this.mark = mk;
    this.onSize = a => { this.tall = a < 1 ? clamp((1.1 - a) / 0.25) : 0; this.samples.forEach((s, i) => { s.position.x = -3.5 + i * 1.75; if (this.tall > 0.3) { s.position.x *= 0.74; s.position.z = 3.9; } }); }; this.onSize(this.w / this.h); this.step(0.016, 0); return this.ready();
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
    super(canvas, { fov: 28, size: 26, floor: 0.26, sun: [14, 30, 22], power: 3.8, map: 2048 }); this.sun.shadow.camera.far = 90; this.yaw = -0.5; this.v = 0; this.swap = 1; this.cur = null; this.open = 0; this.openT = 0;
    const box = makeBox({ doors: true }), boxG = new THREE.Group(); box.position.y = 1.1; boxG.add(box); const legs = new Kit(); for (const x of [-3, 3]) for (const z of [-1.1, 1.1]) { legs.bx(0.13, 1.12, 0.13, 0.015, C.steel, x, 0.56, z); legs.bx(0.4, 0.04, 0.4, 0.01, C.dark, x, 0.02, z); legs.box(0.05, 0.9, 0.05, C.steel, x - Math.sign(x) * 0.35, 0.68, z, 0, 0, Math.sign(x) * 0.8); legs.cyl(0.03, 0.03, 0.3, ['#c9a23a', 0.4], x, 0.5, z, Math.PI / 2, 0, 0, 8); } boxG.add(legs.mesh(machine));
    const cargo = new THREE.Group(); [GOODS[0], GOODS[2], GOODS[3]].forEach((g, i) => { for (let z = -1; z < 2; z++) { const p = makePallet(g); p.position.set(-3.3 + i * 1.22, 1.25, z * 0.8); cargo.add(p); } }); boxG.add(cargo); this.cargo = cargo; cargo.visible = false; this.box = box;
    const lorry = new THREE.Group(), L = makeLorry(C.white, C.red), b2 = makeBox(); b2.position.y = BOX.deck; L.userData.beam.visible = false; L.userData.body.add(b2); lorry.add(L); this.lorry = L; lorry.position.x = -1.2;
    const ferry = new THREE.Group(), F = makeFerry(), l3 = makeLorry(), b3 = makeBox(); b3.position.y = BOX.deck; l3.add(b3); l3.userData.beam.visible = false; l3.position.set(-2, 0.06, 1.5); F.add(l3); F.position.y = 2.4; for (const r of F.userData.ramps) r.rotation.z = r.userData.s * 1.25; ferry.add(F); this.ferry = F;
    const sea = new THREE.Mesh(new THREE.CircleGeometry(31, 72).rotateX(-Math.PI / 2), makeWaterMat(SMALL)); sea.material.userData.u.wa.value = 0.12; sea.position.y = 0.5; sea.receiveShadow = true; ferry.add(sea);
    const train = new THREE.Group(), T = makeTrain(), b4 = makeBox(); b4.position.y = 1.24; T.add(b4); T.userData.beam.visible = false; T.position.x = 4; train.add(T); const tr = new Kit(); tr.box(112, 0.2, 4.4, ['#77736c', 0.95, 0, L.gravel], -26, -0.05, 0); for (let i = 0; i < 160; i++) tr.bx(0.26, 0.1, 2.5, 0.01, ['#6f665c', 0.9, 0, L.wood], -81 + i * 0.7, 0.07, 0); for (const z of [0.72, -0.72]) { tr.box(112, 0.13, 0.05, ['#5b4436', 0.8, 0.2], -26, 0.19, z); tr.box(112, 0.035, 0.075, ['#c9cdcd', 0.18, 1], -26, 0.272, z); tr.box(112, 0.02, 0.14, ['#5b4436', 0.8, 0.2], -26, 0.13, z); } train.add(tr.mesh()); T.position.y = -0.1;
    this.set = { box: [boxG, 16.5, 1.75, 5], lorry: [lorry, 20.5, 1.9, 5.5], ferry: [ferry, 78, 5, 25], train: [train, 34, 2.6, 8] }; for (const k in this.set) { this.set[k][0].visible = false; this.scene.add(this.set[k][0]); }
    this.camV = [19, 2.1, 5.5]; this.onSize = a => { this.far = a < 1.1 ? clamp(1.5 / a, 1, 1.9) : 1.1; if (this.w > 1060) this.camera.setViewOffset(this.w, this.h, -0.15 * this.w, -0.07 * this.h, this.w, this.h); else this.camera.clearViewOffset(); }; this.onSize(this.w / this.h);
  }
  show(id) { if (id === this.cur) return; this.next = id; this.swap = this.cur ? 0 : 0.5; if (!this.cur) this.use(id); }
  use(id) { if (this.cur) this.set[this.cur][0].visible = false; this.cur = id; this.set[id][0].visible = true; this.camV = this.set[id].slice(1); this.yaw = id === 'box' ? -2.2 : id === 'train' ? 0.75 : 0.55; this.openT = 0; }
  step(dt, t) {
    dt = Math.min(dt, 0.04); if (this.swap < 1) { const b = this.swap; this.swap = Math.min(1, b + dt * (reduced ? 9 : 1.7)); if (b < 0.5 && this.swap >= 0.5) this.use(this.next); } const s = this.swap, off = s < 0.5 ? s * s * 4 : -((1 - s) ** 2) * 4, g = this.set[this.cur]; const ob = g[0]; ob.position.x = (this.cur === 'lorry' ? -1.2 : 0) + off * g[1] * 0.9;
    this.yaw += this.v * dt; this.v *= Math.exp(-dt * 3); const roll = ob.position.x; this.lorry.userData.wheels.forEach(w => { w.rotation.z = -roll / 0.52 - this.yaw * 3; }); this.ferry.rotation.z = reduced ? 0 : Math.sin(t * 0.8) * 0.012; this.ferry.position.y = 2.4 + (reduced ? 0 : Math.sin(t) * 0.16);
    if (this.openT > 0.02 && this.cur === 'box') { const w = -1.86, d = Math.atan2(Math.sin(w - this.yaw), Math.cos(w - this.yaw)); if (!this.held) this.yaw += d * Math.min(1, dt * 3) * (this.aim ? 1 : 0); } this.open += (this.openT - this.open) * Math.min(1, dt * 4); this.box.userData.doors.forEach(d => { d.rotation.y = d.userData.s * this.open * 2.75; }); this.cargo.visible = this.open > 0.01; this.box.children.at(-1).visible = this.open < 0.01;
    const d = g[1] * (this.cur === 'box' && this.w < 1061 ? Math.max(1, this.far * 0.7) : this.far), a = this.yaw; this.camera.position.set(Math.sin(a) * d, g[3], Math.cos(a) * d); this.camera.lookAt(0, g[2], 0);
  }
}

// The footer: the lorry on its way home at night
const sheet = (x0, x1, z0, z1, nx, nz, put) => {
  const pos = [], nor = [], idx = [], at = {}; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { pos.push(mix(x0, x1, i / nx), 0, mix(z0, z1, j / nz)); nor.push(0, 1, 0); if (i < nx && j < nz) { const a = i * (nz + 1) + j; idx.push(a, a + 1, a + nz + 1, a + 1, a + nz + 2, a + nz + 1); } }
  const g = new THREE.BufferGeometry(), n = pos.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); for (const k in put) g.setAttribute(k, new THREE.Float32BufferAttribute(Array.from({ length: n }, () => put[k]).flat(), put[k].length)); g.setIndex(idx); return g;
};
export class NightDrive extends Stage {
  constructor(canvas) {
    super(canvas, { fov: 30, size: 18, floor: 0, sun: [-6, 12, 14], power: 1.9, look: NIGHT }); this.sun.color.set('#a9c4f4'); this.x = 0; this.flash = 0; this.boost = 1; this.bounce = 0; this.bv = 0;
    const s = this.scene, w = this.way = new THREE.Group(); s.add(w); this.off = new THREE.Vector3(...[-6, 12, 14]);
    const a = new THREE.Mesh(sheet(-120, 120, -150, 18, 30, 24, { color: [0.15, 0.17, 0.12], mix4: [1, 0, 0, 0] }), land), b = new THREE.Mesh(sheet(-120, 120, -5.4, 5.6, 40, 1, { rs: [0.55, 0] }), road); a.position.y = -0.06; a.receiveShadow = b.receiveShadow = true; w.add(a, b);
  }
  async build() {
    const s = this.scene; await rest(); this.lorry = makeLorry(C.white, C.red); await rest(); this.box = makeBox(); await rest(); this.box.position.y = BOX.deck; this.lorry.userData.body.add(this.box); this.lorry.position.set(-1, 0, 1.85); this.lorry.rotation.y = Math.PI; s.add(this.lorry);
    let q = 5; const rn = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, list = []; for (let i = 0; i < (SMALL ? 60 : 110); i++) { const x = rn() * 160 - 80, z = -8.5 - rn() * rn() * 46, f = 0.7 + rn() * 0.8; list.push([x, -0.2, z, f], [x + 160, -0.2, z, f]); }
    this.trees = plants(list, ['snow0', 'snow1', 'snow2', 'snow3'], 9, { shadow: false }); this.trees.frustumCulled = false; s.add(this.trees); await rest();
    const n = new Float32Array(SMALL ? 900 : 1800); for (let i = 0; i < n.length; i += 3) { n[i] = rn() * 50 - 25; n[i + 1] = rn() * 14; n[i + 2] = rn() * 22 - 8; } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(n, 3)); const fl = document.createElement('canvas'); fl.width = fl.height = 32; const fc = fl.getContext('2d'), gr = fc.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); fc.fillStyle = gr; fc.fillRect(0, 0, 32, 32);
    this.snow = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#dfe9ff', size: 0.11, map: new THREE.CanvasTexture(fl), transparent: true, depthWrite: false })); this.snow.frustumCulled = false; s.add(this.snow);
    this.onSize = a => { this.far = a < 1.4 ? Math.max(1.5, 1.06 / a) : 1; }; this.onSize(this.w / this.h); this.step(0.016, 0); return this.ready();
  }
  hoot() { this.flash = 1; this.boost = 3; this.bv = 2.6; }
  step(dt, t) {
    dt = Math.min(dt, 0.04); this.boost += (1 - this.boost) * dt * 0.9; this.x += dt * 11 * this.boost * (reduced ? 0 : 1); this.flash = Math.max(0, this.flash - dt * 0.9); this.bv += (-this.bounce * 120 - this.bv * 7) * dt; this.bounce += this.bv * dt;
    const w = this.lorry.userData; w.body.position.y = this.bounce * 0.4 + (reduced ? 0 : Math.sin(t * 30) * 0.008); w.body.rotation.z = this.bounce * 0.05; w.wheels.forEach(q => { q.rotation.z = -this.x / 0.52; }); w.beam.material.uniforms.k.value = 1 + (this.flash > 0 && Math.sin(this.flash * 26) > 0 ? 1.4 : 0);
    const X = -this.x % 9999; this.lorry.position.x = X - 1 + (this.shift || 0); this.way.position.x = X; this.trees.position.x = -160 * Math.ceil((-X - 35) / 160); this.snow.position.x = X; this.sun.target.position.x = X; this.sun.position.copy(this.off).setX(X - 6);
    const a = this.snow.geometry.attributes.position, v = a.array; if (!reduced) { for (let i = 0; i < v.length; i += 3) { v[i] += dt * (9 * this.boost); v[i + 1] -= dt * 1.6; if (v[i] > 25) v[i] -= 50; if (v[i + 1] < 0) v[i + 1] += 14; } a.needsUpdate = true; }
    this.camera.position.set(X - 3, 3.0, 23 * this.far); this.camera.lookAt(X - 2.6, 4.5 + (this.lift ?? 0.7) + (this.far - 1) * 4, 0);
  }
}
export { fontsReady, standing, THREE };
