// The runner: one figure made of simple shapes, posed by joint angles and printed in two inks.
// A single WebGL renderer draws every stage on the page; each stage is an ordinary canvas it copies into.
import * as THREE from '../vendor/three.min.js';

const RAD = Math.PI / 180;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);

/* ---------- ink ---------- */
const shared = { uDot: { value: 5 }, uDpr: { value: 1 } };
const VERT = `varying vec3 vN;varying vec3 vP;varying vec3 vC;attribute vec3 tint;void main(){vec4 q=vec4(position,1.);vec3 m=normal;vC=vec3(1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;m=mat3(instanceMatrix)*m;vC=tint;
#endif
vN=normalize(mat3(modelMatrix)*m);vec4 w=modelMatrix*q;vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `precision highp float;varying vec3 vN;varying vec3 vP;varying vec3 vC;uniform vec3 uCol;uniform vec3 uInk;uniform float uTone,uGhost,uDot,uDpr;
void main(){vec3 n=normalize(vN);float l=dot(n,normalize(vec3(-.45,.8,.55)))*.5+.5;
 vec2 p=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/(uDot*uDpr);vec2 c=fract(p)-.5;float d=length(c);
 float shade=clamp(1.-l*1.25+uTone,0.,1.);float r=shade*.78;float w=.5/(uDot*uDpr);
 float k=1.-smoothstep(r-w,r+w,d);if(shade<.06)k=0.;
 vec3 col=mix(uCol*vC,uInk,k);if(uGhost>0.){vec2 g=floor(gl_FragCoord.xy/(uDpr*1.5));float h=fract(sin(dot(mod(g,64.),vec2(12.9898,78.233)))*43758.5453);if(h<uGhost)discard;}
 gl_FragColor=vec4(col,1.);}`;
const HULLV = `uniform float uW;void main(){vec4 q=vec4(position,1.);vec3 m=normal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;m=mat3(instanceMatrix)*m;
#endif
vec4 w=modelMatrix*q;vec3 n=normalize(mat3(modelMatrix)*m);w.xyz+=n*uW;vec4 c=projectionMatrix*viewMatrix*w;c.z+=.35;gl_Position=c;}`;
const HULLF = `precision mediump float;uniform vec3 uLine;uniform float uGhost;void main(){if(uGhost>.5)discard;gl_FragColor=vec4(uLine,1.);}`;
const col = (h) => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
export function ink(hex, inkHex, tone = 0) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...shared, uCol: { value: col(hex) }, uInk: { value: col(inkHex) }, uTone: { value: tone }, uGhost: { value: 0 } } }); }
export function hull(hex, w) { return new THREE.ShaderMaterial({ vertexShader: HULLV, fragmentShader: HULLF, side: THREE.BackSide, uniforms: { uLine: { value: col(hex) }, uW: { value: w }, uGhost: { value: 0 } } }); }

/* ---------- shapes ---------- */
const limb = (len, r0, r1) => { // tapered capsule hanging down from its joint
  const pts = [], N = 7; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI / 2; pts.push(new THREE.Vector2(Math.sin(a) * r1, -len - Math.cos(a) * r1)); }
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r0, Math.sin(a) * r0)); }
  return new THREE.LatheGeometry(pts, 18);
};
const G = {};
function shapes() {
  if (G.thigh) return G;
  G.thigh = limb(.42, .098, .084); G.shin = limb(.40, .084, .078); G.cuff = limb(.05, .05, .045);
  G.upper = limb(.27, .062, .052); G.sleeve = limb(.12, .075, .078); G.fore = limb(.25, .05, .04); G.hand = new THREE.SphereGeometry(.052, 14, 10);
  const t = []; for (const [r, y] of [[0, -.06], [.1, -.05], [.135, 0], [.128, .14], [.15, .32], [.162, .42], [.13, .50], [.06, .545], [0, .55]]) t.push(new THREE.Vector2(r, y));
  G.torso = new THREE.LatheGeometry(new THREE.SplineCurve(t).getPoints(24).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), 22); G.torso.scale(.78, 1, 1.12);
  G.hips = new THREE.SphereGeometry(.142, 18, 12); G.hips.scale(.86, .78, 1.1);
  G.neck = limb(.0, .05, .05); G.head = new THREE.SphereGeometry(.122, 20, 16); G.head.scale(.96, 1.1, .9);
  G.hair = new THREE.SphereGeometry(.134, 20, 12, 0, 7, 0, 1.75); G.hair.scale(1, 1.06, .95); G.hair.rotateZ(.55);
  G.bun = new THREE.SphereGeometry(.058, 12, 10); G.nose = new THREE.SphereGeometry(.024, 8, 6);
  // a shoe: long, flat underneath
  G.shoe = new THREE.SphereGeometry(.5, 18, 12); { const p = G.shoe.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); y = y < 0 ? Math.max(y, -.16) : y * (x > .05 ? .62 : 1.15); p.setXYZ(i, x * .31 + .055, y * .2, z * .145); } G.shoe.computeVertexNormals(); }
  G.sole = new THREE.SphereGeometry(.5, 18, 8); { const p = G.sole.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * .325 + .055, clamp(p.getY(i), -.12, .12) * .22 - .04, p.getZ(i) * .155); G.sole.computeVertexNormals(); }
  return G;
}

/* ---------- poses: degrees. N is the near side, F the far side ---------- */
const BASE = { lean: 0, spine: 0, head: 0, aN: 0, eN: 10, aF: 0, eF: 10, hN: 0, kN: 0, hF: 0, kF: 0, fN: 0, fF: 0, out: 6, yaw: 22 };
const pose = (o) => ({ ...BASE, ...o });
export const POSES = {
  stand: pose({ spine: 2, aN: -4, eN: 14, aF: 8, eF: 18, hN: 5, kN: 5, hF: -5, kF: 4, out: 10 }),
  crouch: pose({ lean: 34, spine: 26, head: -28, aN: 62, eN: 22, aF: 48, eF: 30, hN: 112, kN: 128, hF: 104, kF: 122, fN: 16, fF: 18 }),
  soft: pose({ lean: 24, spine: 18, head: -18, aN: 46, eN: 24, aF: 30, eF: 34, hN: 74, kN: 92, hF: 66, kF: 86, fN: 14, fF: 16 }),
  push: pose({ lean: 22, spine: 4, head: -10, aN: 120, eN: 30, aF: -40, eF: 40, hN: -22, kN: 10, hF: 84, kF: 86, fN: -42 }),
  push2: pose({ lean: 14, spine: 0, head: -8, aN: 148, eN: 8, aF: 140, eF: 12, hN: -8, kN: 8, hF: -14, kF: 10, fN: -46, fF: -46 }),
  fly: pose({ lean: 12, spine: 8, head: -8, aN: 92, eN: 18, aF: -50, eF: 20, hN: -24, kN: 46, hF: 82, kF: 40, fN: -20 }),
  tuck: pose({ lean: 16, spine: 30, head: -12, aN: 88, eN: 22, aF: 76, eF: 30, hN: 108, kN: 104, hF: 100, kF: 100, fN: -12, fF: -12 }),
  reach: pose({ lean: 4, spine: 12, head: 6, aN: 100, eN: 14, aF: 88, eF: 18, hN: 52, kN: 26, hF: 44, kF: 28, fN: 4, fF: 4, out: 18 }),
  dive: pose({ lean: 58, spine: -4, head: -44, aN: 138, eN: 10, aF: 128, eF: 14, hN: -8, kN: 22, hF: -18, kF: 34, fN: -40, fF: -40 }),
  plant: pose({ lean: 66, spine: 16, head: -46, aN: 74, eN: 6, aF: 66, eF: 8, hN: 118, kN: 122, hF: 112, kF: 124, fN: -24, fF: -24 }),
  shoot: pose({ lean: 12, spine: 22, head: -8, aN: -26, eN: 8, aF: -34, eF: 10, hN: 102, kN: 62, hF: 96, kF: 66 }),
  speed: pose({ lean: 50, spine: -4, head: -30, aN: 70, eN: 4, aF: -44, eF: 40, hN: 96, kN: 26, hF: 70, kF: 18, fN: -20, fF: -20, yaw: 46 }),
  ball: pose({ lean: 40, spine: 56, head: 46, aN: 96, eN: 84, aF: 88, eF: 92, hN: 128, kN: 130, hF: 122, kF: 132, fN: -8, fF: -8 }),
  hang: pose({ lean: 0, spine: 0, head: -14, aN: 174, eN: 6, aF: 168, eF: 8, hN: 4, kN: 8, hF: -4, kF: 12, fN: -24, fF: -24 }),
  swingF: pose({ lean: -44, spine: 18, head: 16, aN: 160, eN: 4, aF: 156, eF: 6, hN: 62, kN: 18, hF: 54, kF: 24, fN: -20, fF: -20 }),
  swingB: pose({ lean: 46, spine: -12, head: -32, aN: 178, eN: 4, aF: 172, eF: 6, hN: -26, kN: 30, hF: -32, kF: 40, fN: -30, fF: -30 }),
  cat: pose({ lean: -4, spine: 20, head: -22, aN: 142, eN: 28, aF: 136, eF: 34, hN: 106, kN: 88, hF: 78, kF: 72, fN: -6, fF: -14 }),
  mantle: pose({ lean: 44, spine: 18, head: -34, aN: 10, eN: 78, aF: 4, eF: 84, hN: 40, kN: 78, hF: 8, kF: 44, fN: -30, fF: -30 }),
  wallA: pose({ lean: -20, spine: 6, head: -10, aN: 120, eN: 50, aF: -30, eF: 50, hN: 98, kN: 64, hF: -2, kF: 20, fN: 24, fF: -30 }),
  wallB: pose({ lean: -8, spine: -4, head: -18, aN: 40, eN: 50, aF: 156, eF: 16, hN: 8, kN: 10, hF: 84, kF: 74, fN: -30, fF: 16 }),
  sit: pose({ lean: -10, spine: 14, head: 4, aN: -20, eN: 4, aF: -26, eF: 6, hN: 84, kN: 78, hF: 80, kF: 92, fN: -14, fF: -18 }),
  hand: pose({ lean: 180, spine: -6, head: -24, aN: 178, eN: 2, aF: 172, eF: 4, hN: -6, kN: 6, hF: 14, kF: 26, fN: -30, fF: -30 }),
  wave: pose({ spine: -2, aN: 168, eN: 20, aF: 4, eF: 16, hN: 5, kN: 4, hF: -6, kF: 5, out: 14, yaw: 50 }),
  flat: pose({ lean: -88, spine: 4, head: 10, aN: 96, eN: 10, aF: 70, eF: 20, hN: 24, kN: 30, hF: 8, kF: 12, out: 34 }),
};
const KEYS = Object.keys(BASE);
export const blend = (a, b, t, out = {}) => { for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t; return out; };
/** Running and walking come from one phase. amt 0 is standing still, .4 a walk, 1 a sprint. */
export function gait(phase, amt, out = {}) {
  const s = Math.sin(phase), c = Math.cos(phase), A = mix(26, 50, amt), K = mix(34, 88, amt), kn = (x) => 10 + K * Math.pow(clamp(x * .5 + .5), 2.2);
  const run = { lean: mix(3, 15, amt), spine: mix(1, 5, amt), head: mix(0, -8, amt), hN: mix(4, 16, amt) + A * s, hF: mix(4, 16, amt) - A * s, kN: kn(Math.cos(phase + .35)), kF: kn(-Math.cos(phase + .35)), aN: -4 - A * .95 * s, aF: -4 + A * .95 * s, eN: mix(18, 88, amt) + 14 * s, eF: mix(18, 88, amt) - 14 * s, fN: -18 * clamp(-s) - 6 * c, fF: -18 * clamp(s) + 6 * c, out: 7, yaw: 22 + 5 * s };
  return blend(POSES.stand, run, clamp(amt * 3), out);
}
/** Plays [[time, poseName], ...] at u. */
export function keys(list, u, out = {}) {
  let i = 0; while (i < list.length - 2 && u > list[i + 1][0]) i++;
  const [a, pa] = list[i], [b, pb] = list[i + 1]; const t = clamp((u - a) / (b - a || 1));
  return blend(typeof pa === 'string' ? POSES[pa] : pa, typeof pb === 'string' ? POSES[pb] : pb, smooth(t), out);
}

/* ---------- the figure ---------- */
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), DOWN = new THREE.Vector3(0, -1, 0);
export class Figure {
  constructor({ top = '#0b0b0c', legs = '#ffffff', skin = '#ffffff', hair = 'bun', shoe = '#ffffff', line = '#ffffff', w = .018 } = {}) {
    const S = shapes(); this.root = new THREE.Group(); this.mats = [];
    const K = '#0b0b0c', W = '#ffffff';
    const m = (c, t) => { const x = ink(c, c === K ? W : K, t ?? (c === K ? -.42 : -.12)); this.mats.push(x); return x; };
    const M = { top: m(top), legs: m(legs), skin: m(skin, .12), hair: m(K, -.5), shoe: m(shoe), sole: m(K, -1), legsF: m(legs, legs === K ? -.42 : .2), skinF: m(skin, .3), shoeF: m(shoe, .12) }, H = hull(line, w); this.mats.push(H); this.hull = H; this.M = M;
    const add = (p, g, mt, x = 0, y = 0, z = 0) => { const a = new THREE.Mesh(g, mt); a.position.set(x, y, z); p.add(a); const b = new THREE.Mesh(g, H); b.position.copy(a.position); b.renderOrder = -1; p.add(b); return a; };
    const J = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
    const pel = this.pel = J(this.root, 0, 0, 0); add(pel, S.hips, M.legs);
    const sp = this.sp = J(pel, 0, .05, 0); add(sp, S.torso, M.top);
    const hd = this.hd = J(sp, .01, .53, 0); add(hd, S.neck, M.skin, 0, .03); add(hd, S.head, M.skin, .025, .17); add(hd, S.hair, M.hair, .018, .185); add(hd, S.nose, M.skin, .145, .155);
    if (hair === 'bun') add(hd, S.bun, M.hair, -.12, .27); if (hair === 'tail') { add(hd, S.bun, M.hair, -.14, .17); add(hd, S.hand, M.hair, -.19, .1); } if (hair === 'puff') { add(hd, S.bun, M.hair, -.06, .31, .09); add(hd, S.bun, M.hair, -.06, .31, -.09); }
    this.L = {};
    for (const [s, z] of [['N', 1], ['F', -1]]) {
      const a = J(sp, 0, .43, z * .185), e = J(a, 0, -.27, 0), h = J(pel, 0, -.02, z * .088), k = J(h, 0, -.42, 0), f = J(k, 0, -.42, 0);
      const far = z < 0, Lg = far ? M.legsF : M.legs, Sk = far ? M.skinF : M.skin; add(a, S.upper, Sk); add(a, S.sleeve, M.top); add(e, S.fore, Sk); const hand = J(e, 0, -.285, 0); add(hand, S.hand, Sk);
      add(h, S.thigh, Lg); add(k, S.shin, Lg); add(k, S.cuff, Sk, 0, -.4); add(f, S.shoe, far ? M.shoeF : M.shoe, 0, -.035); add(f, S.sole, M.sole, 0, -.045);
      const tip = J(f, .19, -.075, 0), heel = J(f, -.09, -.075, 0); this.L[s] = { a, e, hand, h, k, f, tip, heel, z };
    }
    this.crown = J(hd, 0, .32, 0); this.back = J(sp, -.12, .4, 0); this.seat = J(pel, -.08, -.12, 0);
    this.size = 1; this.face = 1; this.turn = 1; this.x = 0; this.y = 0; this.low = new THREE.Vector3();
  }
  ghost(v) { for (const m of this.mats) m.uniforms.uGhost.value = v; }
  scale(s, kid = 0) { this.size = s; this.root.scale.setScalar(s); this.hd.scale.setScalar(1 + kid * .42); this.sp.scale.set(1 + kid * .12, 1 - kid * .04, 1 + kid * .1); }
  /** Sets every joint. Returns nothing; call place() next. */
  pose(p) {
    const z = (o, d) => { o.rotation.set(0, 0, d * RAD); };
    this.root.rotation.set(0, (1 - this.turn) * Math.PI / 2 - p.yaw * RAD * this.turn, 0);
    z(this.pel, -p.lean); z(this.sp, -p.spine); z(this.hd, -p.head);
    for (const s of ['N', 'F']) { const L = this.L[s]; L.a.rotation.set(-L.z * p.out * RAD, 0, p['a' + s] * RAD, 'ZXY'); z(L.e, p['e' + s]); L.h.rotation.set(-L.z * p.out * .5 * RAD, 0, p['h' + s] * RAD, 'ZXY'); z(L.k, -p['k' + s]); z(L.f, p['h' + s] * 0 + p['f' + s]); }
  }
  /** Puts the figure so that its lowest point (or its hands) sits at x, y. */
  place(x, y, by = 'low', lift = 0) {
    const r = this.root; r.position.set(x, 0, 0); r.updateMatrixWorld(true); let ref = 0;
    if (by === 'low') { ref = 1e9; for (const o of this.points()) { const w = _v.setFromMatrixPosition(o.matrixWorld).y; if (w < ref) ref = w; } ref -= .0; }
    else if (by === 'hands') { const a = _v.setFromMatrixPosition(this.L.N.hand.matrixWorld); const ax = a.x, ay = a.y; const b = _v.setFromMatrixPosition(this.L.F.hand.matrixWorld); ref = (ay + b.y) / 2; r.position.x += x - (ax + b.x) / 2; }
    else if (by === 'seat') ref = _v.setFromMatrixPosition(this.seat.matrixWorld).y;
    r.position.y = y - ref + lift; r.updateMatrixWorld(true);
  }
  points() { return this._p ||= [this.L.N.tip, this.L.N.heel, this.L.F.tip, this.L.F.heel, this.L.N.hand, this.L.F.hand, this.crown, this.back, this.seat]; }
  at(o, v = new THREE.Vector3()) { return v.setFromMatrixPosition(o.matrixWorld); }
  /** Bends an arm or a leg so its end reaches a world point. */
  reach(kind, s, target, pole) {
    const L = this.L[s], A = kind === 'arm' ? L.a : L.h, B = kind === 'arm' ? L.e : L.k, l1 = (kind === 'arm' ? .27 : .42), l2 = (kind === 'arm' ? .285 : .42), par = A.parent;
    par.updateWorldMatrix(true, false); const p = target.clone().applyMatrix4(_m.copy(par.matrixWorld).invert()).sub(A.position); const pl = pole.clone().applyQuaternion(par.getWorldQuaternion(_q).invert()).normalize();
    let d = clamp(p.length(), .08, l1 + l2 - .004); const dir = p.normalize(), cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), a = Math.acos(clamp(cosA, -1, 1));
    const side = pl.sub(dir.clone().multiplyScalar(pl.dot(dir))).normalize(); const knee = dir.clone().multiplyScalar(Math.cos(a) * l1).addScaledVector(side, Math.sin(a) * l1);
    A.quaternion.setFromUnitVectors(DOWN, knee.clone().normalize());
    const rest = dir.clone().multiplyScalar(d).sub(knee).normalize().applyQuaternion(A.quaternion.clone().invert()); B.quaternion.setFromUnitVectors(DOWN, rest); A.updateMatrixWorld(true);
  }
}

/* ---------- stages ---------- */
let renderer = null, failed = false, RW = 0, RH = 0;
function gl() {
  if (renderer || failed) return renderer;
  try { const c = document.createElement('canvas'); renderer = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1); renderer.setClearColor(0, 0); renderer.autoClear = false; }
  catch { failed = true; document.documentElement.classList.add('no-gl'); }
  return renderer;
}
export const hasGL = () => !!gl();
export const DPR = () => Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 1.75);
/** A canvas on the page. unit = CSS pixels for one metre. Origin: ox, oy in CSS pixels from its top left; y points up. */
export class Stage {
  constructor(canvas, { unit = 100, ox = 0, oy = 0 } = {}) { this.c = canvas; this.ctx = canvas.getContext('2d'); this.unit = unit; this.ox = ox; this.oy = oy; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(); this.cam.position.set(0, 0, 10); this.cam.near = .1; this.cam.far = 30; this.w = this.h = 0; this.passes = null; }
  size(w, h) { const d = this.d = DPR(); w = Math.round(w); h = Math.round(h); if (w === this.w && h === this.h && this.c.width === Math.round(w * d)) return; this.w = w; this.h = h; this.c.width = Math.round(w * d); this.c.height = Math.round(h * d); this.c.style.width = w + 'px'; this.c.style.height = h + 'px'; }
  /** Draws the scene. passes: a function called before each repeat, returns false to stop. */
  draw(passes) {
    const r = gl(); if (!r || !this.w) return; const W = this.c.width, H = this.c.height;
    if (W > RW || H > RH) { RW = Math.max(RW, W); RH = Math.max(RH, H); r.setSize(RW, RH, false); }
    const u = this.unit, c = this.cam; c.left = -this.ox / u; c.right = (this.w - this.ox) / u; c.top = this.oy / u; c.bottom = -(this.h - this.oy) / u; c.updateProjectionMatrix(); this.pre?.(r, W, H, RH);
    shared.uDpr.value = this.d; r.setViewport(0, RH - H, W, H); r.setScissor(0, RH - H, W, H); r.setScissorTest(true); r.clear();
    if (passes) { for (let i = 0; passes(i) !== false; i++) { r.render(this.scene, c); r.clearDepth(); } } else r.render(this.scene, c);
    this.ctx.clearRect(0, 0, W, H); this.ctx.drawImage(r.domElement, 0, 0, W, H, 0, 0, W, H);
  }
  add(o) { this.scene.add(o); return o; }
}
export const setDot = (v) => { shared.uDot.value = v; };

/** A flat-sided block with a printed face and an even outline, for walls, boxes and rails. */
export function block(w, h, d, hex, inkHex = '#0b0b0c', tone = -.3, line = null) {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), ink(hex, inkHex, tone)); g.add(m); let o = null;
  if (line) { o = new THREE.Mesh(m.geometry, new THREE.ShaderMaterial({ vertexShader: HULLV, fragmentShader: HULLF, uniforms: { uLine: { value: col(line) }, uW: { value: 0 }, uGhost: { value: 0 } } })); o.renderOrder = -1; g.add(o); }
  g.resize = (a, b) => { m.scale.set(a, b, d); if (o) o.scale.set(a + .07, b + .07, d); }; g.resize(w, h); return g;
}
/** A cube whose outline closes at the corners. */
export function cubeHull() { const g = new THREE.BoxGeometry(1, 1, 1), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const k = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)); n.setXYZ(i, p.getX(i) / k, p.getY(i) / k, p.getZ(i) / k); } return g; }
export { THREE, col };
