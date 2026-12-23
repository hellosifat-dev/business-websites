// The journey as one scene. Everything is a pure function of u (0 = factory gate, END = shop door), so it runs both ways.
import * as THREE from '../../vendor/three.min.js';
import { Kit, C, paint, fontsReady } from './kit.js';
import { loadModel } from './model.js';
import { U, SMALL, herd, makeSky, makeWaterMat } from './look.js';
import { makeBox, makeLorry, makeFerry, makeTrain, makeCrane, makePerson, BOX } from './vehicles.js';
import { ground, roads, places, roadY, smooth, clamp, mix, WATER, rnd } from './scenery.js';

export const END = 8.5;
const LANE = 1.5, RAIL = -9, WAGON = 1.24, X_CRANE = 700, X_CRANE2 = 935, X_SHOP = 986;

// where the box is at u
export function journey(u) {
  const s = { x: 0, y: BOX.deck, z: LANE, lorryA: 0, ferry: 470, train: X_CRANE, lorryB: X_CRANE2, sea: 0, on: 'road' };
  if (u < 1) s.x = mix(3, 46, u * u * 0.6 + u * 0.4);
  else if (u < 2) s.x = mix(46, 226, u - 1);
  else if (u < 3) s.x = mix(226, 392, u - 2);
  else if (u < 3.85) { const t = (u - 3) / 0.85; s.x = mix(392, 468, t * (2 - t) * 0.5 + t * 0.5); }
  else if (u < 5) {
    const t = smooth(3.85, 5, u) * 0.5 + clamp((u - 3.85) / 1.15) * 0.5;
    s.ferry = mix(470, 640, t); s.x = s.ferry - 2; s.sea = smooth(3.85, 4.1, u) * (1 - smooth(4.8, 5, u)); s.on = 'sea';
  } else { s.ferry = 640; s.x = mix(638, X_CRANE, smooth(5, 5.4, u)); }
  s.lorryA = u < 5.4 ? s.x : X_CRANE + smooth(6.05, 6.8, u) * 60;
  if (u < 5.4) return s;
  const lift = (a, b) => smooth(a, a + 0.18, u) * (1 - smooth(b - 0.18, b, u)) * 5.4;
  if (u < 6.1) { s.x = X_CRANE; s.on = 'crane'; const t = smooth(5.58, 5.84, u); s.z = mix(LANE, RAIL, t); s.y = mix(BOX.deck, WAGON, t) + lift(5.42, 6.02); return s; }
  if (u < 7.3) { const t = clamp((u - 6.1) / 1.2); s.z = RAIL; s.y = WAGON; s.on = 'rail'; s.train = s.x = mix(X_CRANE, X_CRANE2, t * 0.7 + smooth(0, 1, t) * 0.3); return s; }
  s.train = s.x = X_CRANE2;
  const t = smooth(7.42, 7.62, u); s.z = mix(RAIL, LANE, t); s.y = mix(WAGON, BOX.deck, t) + lift(7.32, 7.75); s.on = 'crane';
  if (u >= 7.78) { s.x = s.lorryB = mix(X_CRANE2, X_SHOP, smooth(7.78, 8.3, u)); s.on = 'road'; }
  return s;
}

const K = h => new THREE.Color(h);
// light and weather along the way:
// u, sky top, horizon, haze, sun, sun power, light from the ground, sun direction, haze per metre, night, rain, snow, aurora, stars, cloud colour, cloud cover, sky power, wet road
const ENV = [
  [0, '#5f92cf', '#ffc98e', '#eec39c', '#ffc08a', 4.6, '#6a5c44', [0.62, 0.34, 0.60], 0.0030, 0.45, 0, 0, 0, 0, '#ffe2cc', 0.52, 1.12, 0.62],
  [0.8, '#4d8ccc', '#f7dab2', '#d9c6a6', '#ffcf9c', 4.8, '#5c553c', [0.55, 0.48, 0.62], 0.0036, 0.2, 0, 0, 0, 0, '#fff0de', 0.50, 1.0, 0.35],
  [1.5, '#3f7fb2', '#cfdfe2', '#b9ccd2', '#fff0d4', 5.2, '#566038', [0.35, 0.85, 0.6], 0.0030, 0, 0, 0, 0, 0, '#ffffff', 0.50, 1.0, 0.12],
  [2.15, '#7c9099', '#bcc8c9', '#a6b4b6', '#e6eae2', 2.2, '#5a614a', [0.3, 0.9, 0.4], 0.0052, 0.3, 0.8, 0, 0, 0, '#b4bec0', 0.86, 0.95, 0.75],
  [2.7, '#7b8c95', '#b4c2c6', '#9dabb0', '#d6dfdf', 1.6, '#59634f', [0.3, 0.8, 0.5], 0.0064, 0.6, 1, 0, 0, 0, '#8c989c', 0.98, 0.92, 1],
  [3.25, '#4a80a6', '#efd0a0', '#cfbb98', '#ffcb8a', 4.2, '#5a5238', [-0.5, 0.45, 0.65], 0.0038, 0.1, 0, 0, 0, 0, '#fff0da', 0.55, 1.0, 0.75],
  [3.95, '#5482c2', '#ffcb9c', '#dcb59c', '#ffc194', 4.4, '#5c5348', [-0.55, 0.28, 0.6], 0.0036, 0.35, 0, 0, 0, 0, '#ffcfae', 0.55, 0.95, 0.55],
  [4.45, '#4672bc', '#ffb987', '#c0938a', '#ffbb88', 3.7, '#3a4860', [-0.62, 0.15, 0.30], 0.0028, 0.75, 0, 0, 0, 0.05, '#f0b4a4', 0.56, 1.05, 0.5],
  [4.95, '#22335f', '#5f5a80', '#3e4668', '#a3b6ea', 1.8, '#242b40', [0.4, 0.6, 0.5], 0.0042, 1, 0, 0, 0, 0.7, '#4c5478', 0.48, 1.0, 0.55],
  [5.6, '#182a50', '#3a547c', '#2a4060', '#aac2f2', 2.2, '#26344c', [0.4, 0.75, 0.55], 0.0044, 1, 0, 0.25, 0.12, 1, '#3a5074', 0.40, 1.05, 0.6],
  [6.4, '#122244', '#27506c', '#203c56', '#b4cdf6', 2.5, '#3a5068', [0.45, 0.6, 0.6], 0.0046, 1, 0, 1, 0.8, 1, '#2c4862', 0.28, 1.05, 0.3],
  [7.0, '#20396a', '#6480a4', '#4c6888', '#c0d3f2', 2.5, '#566a82', [0.4, 0.7, 0.55], 0.0046, 0.95, 0, 0.7, 0.45, 0.6, '#627ea2', 0.42, 1.05, 0.3],
  [7.5, '#5b90c8', '#ffd0b4', '#d4c4c8', '#ffc298', 3.8, '#7f8b98', [0.72, 0.34, 0.45], 0.0034, 0.6, 0, 0.35, 0, 0, '#ffdccf', 0.50, 0.95, 0.35],
  [8.5, '#4a8fd0', '#f0dccb', '#c6d2da', '#ffd2a2', 4.6, '#828e9a', [0.80, 0.36, 0.42], 0.0026, 0.4, 0, 0.12, 0, 0, '#fff2e8', 0.50, 1.0, 0.35]
].map(e => ({ u: e[0], top: K(e[1]), low: K(e[2]), fog: K(e[3]), sun: K(e[4]), sp: e[5], hg: K(e[6]), dir: new THREE.Vector3(...e[7]).normalize(), hz: e[8], night: e[9], rain: e[10], snow: e[11], aurora: e[12], stars: e[13], cloud: K(e[14]), cov: e[15], amb: e[16], wet: e[17] }));

// camera: u, offset from the box, look offset, field of view
const CAM = [
  [0, [14.5, 2.1, 14.5], [-0.6, 3.3, -2.5], 38], [0.55, [12, 3.2, 17], [1.5, 3.4, -4], 38], [1.05, [4, 5.4, 25], [3.5, 3.4, -5], 36], [1.5, [-19, 9, 19], [8, 2.6, -3], 38], [2.0, [3, 5, 25], [5, 4.2, -4], 36],
  [2.5, [15, 3.4, 13], [1, 2.8, -1], 38], [2.95, [2, 7, 28], [3, 4, -6], 36], [3.45, [-20, 17, 27], [14, 1, -5], 38], [3.9, [-5, 10, 33], [2, 3, -5], 38], [4.3, [26, 5.5, 27], [2, 3.5, -5], 38], [4.62, [1, 4.2, 37], [1, 5.2, -6], 38],
  [5.05, [-22, 9, 25], [7, 3.5, -4], 38], [5.45, [-6, 6, 25], [0, 5.2, -5], 40], [5.75, [-2.5, 7.5, 27], [0, 5.3, 0], 40], [6.1, [13, 5, 26], [3, 3, 0], 38], [6.45, [26, 4.6, 19], [7, 3.2, 0], 36], [6.8, [2, 5, 30], [4, 4.4, 0], 36], [7.15, [-21, 12, 30], [9, 5, 0], 40],
  [7.5, [-14, 7.5, 24], [2, 6.5, -6], 40], [7.85, [-9, 6, 24], [6, 5.4, -6], 40], [8.2, [3, 3.8, 20], [4.2, 3.4, -5], 38], [8.5, [6.5, 3.2, 18], [3.9, 3.2, -6], 38]
];
function camAt(u, out) {
  let i = 1; while (i < CAM.length - 1 && CAM[i][0] < u) i++;
  const p0 = CAM[Math.max(0, i - 2)], a = CAM[i - 1], b = CAM[i], p3 = CAM[Math.min(CAM.length - 1, i + 1)], len = b[0] - a[0], t = clamp((u - a[0]) / len), t2 = t * t, t3 = t2 * t;
  const h = (w, j) => {
    const y1 = a[w][j], y2 = b[w][j], m1 = (y2 - p0[w][j]) / Math.max(0.01, b[0] - p0[0]) * len, m2 = (p3[w][j] - y1) / Math.max(0.01, p3[0] - a[0]) * len;
    return (2 * t3 - 3 * t2 + 1) * y1 + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * y2 + (t3 - t2) * m2;
  };
  for (let j = 0; j < 3; j++) { out.p[j] = h(1, j); out.l[j] = h(2, j); }
  out.fov = mix(a[3], b[3], smooth(0, 1, t));
  return out;
}

const WAKE = `varying vec2 u;uniform float t,a;uniform vec3 c;uniform sampler2D nz;void main(){
  float b=1.-u.x,y=abs(u.y-.5)*2.,w=.34+b*.6;vec2 p=vec2(u.x*5.+t*.035,u.y*2.);float n=texture2D(nz,p).r*.6+texture2D(nz,p*3.1+.4).g*.4;
  float arm=exp(-pow((y-w+(n-.5)*.10)/(.05+b*.06),2.))*pow(1.-b,1.3),churn=smoothstep(.42+b*.1,.0,y)*(1.-b);
  float f=smoothstep(.50,.72,n+arm*.30+churn*.22-.12-b*.10)*(arm+churn);gl_FragColor=vec4(c,clamp(f,0.,1.)*a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const LK = new THREE.Vector3(), MN = new THREE.Vector3(), MT = new THREE.Vector3(), tmpC = new THREE.Color();

export class World {
  constructor(canvas, { mobile = false, reduced = false } = {}) {
    Object.assign(this, { canvas, mobile, reduced, u: 0, t: 0, vel: 0, pitch: 0, pitchV: 0, lean: [0, 0, 0], ptr: [0, 0], cam: { p: [0, 0, 0], l: [0, 0, 0], fov: 38 }, env: {}, q: 1, slow: 0, offX: 0 });
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    const s = this.scene = new THREE.Scene(); 
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.5, 620);
    this.sun = new THREE.DirectionalLight('#fff', 2); this.sun.castShadow = true;
    const c = this.sun.shadow, z = mobile ? 1024 : 2048; c.mapSize.set(z, z); Object.assign(c.camera, { left: -42, right: 42, top: 34, bottom: -26, near: 1, far: 190 }); c.bias = -0.0006; c.normalBias = 0.04; c.radius = mobile ? 1.5 : 2.4;
    s.add(this.sun, this.sun.target); this.sun.layers.enable(1);
    // what a wet road or the sea shows of the lorry, the ship and the train: a small second view from below
    this.mir = new THREE.WebGLRenderTarget(mobile ? 256 : 640, mobile ? 320 : 400, { type: THREE.HalfFloatType, colorSpace: THREE.SRGBColorSpace }); this.mir.isXRRenderTarget = true; /* same output as the screen, so each material keeps one programme */ this.eye = new THREE.PerspectiveCamera(); this.eye.layers.set(1); U.uMir.value = this.mir.texture;
  }
  async build() {
    await Promise.all([fontsReady(), loadModel('mill')]);
    const s = this.scene, breathe = () => new Promise(r => setTimeout(r));
    s.add(this.sky = makeSky(), await ground()); await breathe();
    s.add(roads()); this.places = places(); s.add(this.places); await breathe();
    this.lorryA = makeLorry(C.white, C.red); await breathe(); this.lorryB = makeLorry(C.spruce, C.white); await breathe(); this.box = makeBox(); await breathe(); this.ferry = makeFerry(); this.train = makeTrain();
    const fl = this.flood = new THREE.SpotLight("#FFE9C2", 0, 46, 0.62, 0.6, 1.2); s.add(fl, fl.target); this.crane = makeCrane(); this.crane.position.x = X_CRANE; this.crane2 = makeCrane(); this.crane2.position.x = X_CRANE2; await breathe();
    for (const o of [this.lorryA, this.lorryB, this.box, this.ferry, this.train]) o.traverse(q => { if (q.isMesh && q !== o.userData.under && q !== o.userData.beam) q.layers.enable(1); });
    s.add(this.lorryA, this.lorryB, this.box, this.ferry, this.train, this.crane, this.crane2);
    this.person = makePerson(C.yellow); this.person.position.set(X_SHOP + 12, 0.16, -5); this.person.rotation.y = -0.9;
    this.person2 = makePerson('#E8772E'); this.person2.position.set(24, 0, -5.6); this.person2.rotation.y = 0.5; s.add(this.person, this.person2);
    s.add(this.water = this.makeWater(), this.makeWeather()); this.makePuffs(); this.makeGulls(); this.makeWake();
    for (const o of [this.places, this.sky]) o.traverse(q => { if (!this.places.userData.live.has(q)) { q.updateMatrix(); q.matrixAutoUpdate = false; } }); this.sky.matrixAutoUpdate = true;
    this.resize(); this.set(0); this.step(0.016, 0); const back = []; s.traverse(o => { back.push([o, o.visible, o.frustumCulled]); o.visible = true; });
    try { await Promise.race([this.r.compileAsync(s, this.camera), new Promise(r => setTimeout(r, 4000))]); } catch (e) { this.r.compile(s, this.camera); } this.r.initTexture(U.uLay.value); await breathe();
    // send every shape to the graphics card now, a few at a time, so nothing stops later
    for (const b of back) b[0].frustumCulled = false; this.r.setPixelRatio(0.1); this.r.setSize(this.w, this.h, false); this.r.render(s, this.camera); await breathe(); this.env.wet = 1; this.s = { ...this.s, on: 'road' }; this.reflect(); for (const [o, v, f] of back) { o.visible = v; o.frustumCulled = f; } this.resize(); this.step(0.016, 0);
  }
  makeWater() {
    const g = new THREE.PlaneGeometry(420, 270, this.mobile ? 50 : 90, this.mobile ? 32 : 58); g.rotateX(-Math.PI / 2); const w = new THREE.Mesh(g, makeWaterMat(this.mobile)); w.receiveShadow = true; w.frustumCulled = false; return w;
  }
  makeWeather() {
    const g = new THREE.Group();
    const mk = (n, line, size) => {
      const p = [], e = [];
      for (let i = 0; i < n; i++) { const a = [rnd() * 70, rnd() * 34, rnd() * 60]; for (let j = 0; j < (line ? 2 : 1); j++) { p.push(...a); e.push(j); } }
      const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('e', new THREE.Float32BufferAttribute(e, 1));
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, o: { value: new THREE.Vector3() }, a: { value: 0 }, px: { value: size } },
        vertexShader: `uniform float t,px;uniform vec3 o;attribute float e;varying float f;void main(){vec3 p=position;${line ? 'p.y-=t*30.;p.x+=t*5.;' : 'p.y-=t*(1.8+fract(position.x)*1.4);p.x+=sin(t*.7+position.z)*1.2-t*1.5;'}
          p=mod(p-o+vec3(35.,4.,30.),vec3(70.,34.,60.))-vec3(35.,4.,30.)+o;${line ? 'p.y+=e*.85;p.x-=e*.15;' : ''}vec4 v=viewMatrix*vec4(p,1.);f=smoothstep(2.,8.,-v.z);gl_Position=projectionMatrix*v;${line ? '' : 'gl_PointSize=px*26./-v.z;'}}`,
        fragmentShader: line ? 'uniform float a;varying float f;void main(){gl_FragColor=vec4(.80,.86,.88,a*f*.22);}' : 'uniform float a;varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.86,.91,1.,a*f*.85*smoothstep(1.,.25,d));}' });
      const o = line ? new THREE.LineSegments(b, m) : new THREE.Points(b, m); o.frustumCulled = false; g.add(o);
      return o;
    };
    this.rain = mk(this.mobile ? 900 : 2600, true, 1); this.snow = mk(this.mobile ? 700 : 2000, false, this.mobile ? 4.5 : 4.2);
    return g;
  }
  // smoke, breath and road spray: soft clouds of points, shaded by noise
  makePuffs() {
    const n = this.np = this.mobile ? 70 : 130, g = new THREE.BufferGeometry(); this.pa = new Float32Array(n * 4); this.pb = new Float32Array(n * 2); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('p', new THREE.BufferAttribute(this.pa, 4)); g.setAttribute('q', new THREE.BufferAttribute(this.pb, 2));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { col: { value: new THREE.Color('#fff') }, sh: { value: new THREE.Color('#888') }, uNoi: U.uNoi, px: { value: 800 } },
      vertexShader: 'attribute vec4 p;attribute vec2 q;uniform float px;varying vec2 k;void main(){vec4 v=viewMatrix*vec4(p.xyz,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(p.w*px/-v.z,420.);k=q;}',
      fragmentShader: 'uniform vec3 col,sh;uniform sampler2D uNoi;varying vec2 k;void main(){vec2 c=gl_PointCoord-.5;float d=length(c)*2.;float n=texture2D(uNoi,gl_PointCoord*.45+k.y).r;float a=smoothstep(1.,.15,d+(n-.5)*1.1)*k.x;if(a<.004)discard;gl_FragColor=vec4(mix(sh,col,clamp(.55-c.y*.9+(n-.5)*.9,0.,1.)),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    this.puffs = new THREE.Points(g, m); this.puffs.frustumCulled = false; this.scene.add(this.puffs); this.po = new THREE.Object3D();
  }
  makeGulls() {
    const k = new Kit(), w = ['#e8e8e4', 0.8]; for (const s of [1, -1]) { k.ext([[0, 0.02], [s * 0.5, 0.22], [s * 1.05, 0.1], [s * 0.5, 0.16]], 0.2, w); k.ext([[s * 0.8, 0.165], [s * 1.12, 0.07], [s * 0.8, 0.135]], 0.12, ['#33383b', 0.8]); } k.ball(0.1, w, 0, 0.02, 0, 0.9, 0.8, 3.4, 8); k.ball(0.07, w, 0, 0.05, 0.36, 1, 1, 1.2, 8); k.cyl(0.005, 0.025, 0.1, ['#c98a2c', 0.6], 0, 0.04, 0.47, Math.PI / 2, 0, 0, 5);
    this.gulls = new THREE.InstancedMesh(k.geometry(), herd, 9); this.gulls.frustumCulled = false; this.scene.add(this.gulls);
  }
  makeWake() {
    this.wake = new THREE.Mesh(new THREE.PlaneGeometry(90, 34).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 0 }, c: { value: new THREE.Color('#fff') }, nz: U.uNoi }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: WAKE }));
    this.wake.position.y = WATER + 0.6; this.scene.add(this.wake);
  }
  resize() {
    const p = this.canvas.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return;
    this.w = w; this.h = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.mobile ? 1.5 : 1.75) * this.q); this.r.setSize(w, h, false);
    this.puffs && (this.puffs.material.uniforms.px.value = h * this.r.getPixelRatio() * 1.45); this.camera.aspect = w / h; this.tall = clamp((1.25 - w / h) / 0.8);
  }
  applyEnv(u) {
    let i = 1; while (i < ENV.length - 1 && ENV[i].u < u) i++;
    const a = ENV[i - 1], b = ENV[i], t = smooth(a.u, b.u, u), v = this.env, s = this.sky.material.uniforms;
    for (const k of ['hz', 'night', 'rain', 'snow', 'aurora', 'stars', 'sp', 'cov', 'amb', 'wet']) v[k] = mix(a[k], b[k], t);
    U.uTop.value.lerpColors(a.top, b.top, t); U.uLow.value.lerpColors(a.low, b.low, t); U.uGnd.value.lerpColors(a.hg, b.hg, t); U.uHaze.value.lerpColors(a.fog, b.fog, t); U.uHz.value.set(1, v.hz * (1 - this.tall * 0.22)); U.uAmb.value = v.amb * 1.05;
    this.sun.color.lerpColors(a.sun, b.sun, t); this.sun.intensity = v.sp; U.uSun.value.copy(this.sun.color).multiplyScalar(Math.min(1, v.sp / 4) * (1 - smooth(0.75, 0.95, v.night))); this.dir = (this.dir || new THREE.Vector3()).lerpVectors(a.dir, b.dir, t).normalize(); U.uDir.value.copy(this.dir);
    s.cloud.value.lerpColors(a.cloud, b.cloud, t); s.cov.value = v.cov; s.aur.value = v.aurora; s.star.value = v.stars; s.sunK.value = 1 - clamp(v.rain * 1.2);
    U.uWet.value = v.wet; U.uGlow.value = mix(0.35, 2.3, smooth(0.15, 1, v.night));
    const W = this.water.material.userData.u, P = this.puffs.material.uniforms; W.deep.value.set('#0c333d').multiplyScalar(mix(1, 0.4, v.night)); W.foam.value.copy(U.uLow.value).lerp(tmpC.set('#ffffff'), 0.5).multiplyScalar(v.amb * 0.8);
    this.wake.material.uniforms.c.value.lerpColors(tmpC.set('#ffffff'), U.uLow.value, 0.45).multiplyScalar(mix(0.95, 0.5, v.night)); P.col.value.copy(s.cloud.value).multiplyScalar(mix(0.95, 0.6, v.night)); P.sh.value.copy(U.uLow.value).lerp(U.uTop.value, 0.5).multiplyScalar(0.6);
  }
  set(u) { this.u = clamp(u, 0, END); }
  // one frame; dt in seconds
  step(dt, time) {
    const u = this.u, s = journey(u), px = this.s ? this.s.x : s.x, t = this.reduced ? 0 : time, sd = Math.min(dt, 0.033);
    this.s = s; this.t = t; U.uT.value = t;
    const v = clamp((s.x - px) / Math.max(dt, 0.008), -260, 260), acc = v - this.vel; this.vel += acc * Math.min(1, dt * 9);
    // springs: the cab dips when it brakes and squats when it pulls away
    this.pitchV += (-this.pitch * 130 - this.pitchV * 13 + clamp(acc, -60, 60) * 0.05) * sd; this.pitch = clamp(this.pitch + this.pitchV * sd, -0.05, 0.05);
    this.applyEnv(u);
    const E = this.env, bob = Math.sin(t * 0.9) * 0.13 * s.sea, roll = Math.sin(t * 0.7 + 1) * 0.012 * s.sea;
    this.ferry.position.set(s.ferry, bob, 0); this.ferry.rotation.set(roll, 0, Math.sin(t * 0.55) * 0.006 * s.sea); this.ferry.visible = u > 2.6 && u < 6.6;
    for (const r of this.ferry.userData.ramps) { const up = r.userData.s < 0 ? smooth(3.82, 3.95, u) : 1 - smooth(4.9, 5.0, u); r.rotation.z = r.userData.s * up * 1.25; }
    this.placeLorry(this.lorryA, s.lorryA, s.on === 'sea' ? bob + 0.06 : 0, u < 5.4, roll); this.placeLorry(this.lorryB, s.lorryB, 0, u > 7.7, 0);
    const carried = s.on === 'road' || s.on === 'sea', src = u < 6 ? this.lorryA : this.lorryB, body = src.userData.body;
    this.box.position.set(s.x, s.y + (carried ? src.position.y + body.position.y : 0), s.z); this.box.rotation.set(roll, 0, carried ? src.rotation.z + body.rotation.z : 0);
    this.flood.position.set(X_CRANE - 3, 13.5, 13); this.flood.target.position.set(X_CRANE, s.on === 'crane' ? s.y : 3, u > 5.4 && u < 6.4 ? s.z : LANE); this.flood.intensity = 170 * smooth(5.15, 5.4, u) * (1 - smooth(6.1, 6.4, u));
    if (s.on === 'crane') this.box.rotation.x = Math.sin(t * 1.6) * 0.012 * clamp((s.y - 2) / 3);
    this.train.position.set(s.train, 0, RAIL); this.train.visible = u > 4.6;
    const beams = [[this.lorryA, Math.max(E.night > 0.62 ? (E.night - 0.62) / 0.38 : E.rain * 0.45, u < 0.8 ? 0.5 * (1 - u) : 0)], [this.lorryB, u > 7.7 ? 0.25 : 0], [this.train, u > 5.9 ? E.night * 0.9 * (1 - smooth(7.2, 7.4, u)) : 0]];
    for (const [o, k] of beams) { o.userData.beam.material.uniforms.k.value = k; o.userData.beam.visible = k > 0.02; }
    this.placeCrane(this.crane, u, s, 5.4, 6.1, LANE, RAIL); this.placeCrane(this.crane2, u, s, 7.3, 7.78, RAIL, LANE);
    const P = this.places.userData; P.barrier.rotation.x = -smooth(0.06, 0.26, u) * 1.35; P.shopDoor.rotation.y = -smooth(8.26, 8.46, u) * 1.5;
    P.spin.forEach((r, i) => { r.rotation.z = -(t * 0.9 + i * 0.7 + s.x * 0.02); }); 
    this.person.userData.arm.rotation.x = 0.35 + Math.sin(t * 7) * 0.3; this.person2.userData.arm.rotation.x = 0.3 + Math.sin(t * 5) * 0.3;
    // water, weather, smoke, birds
    this.water.position.set(Math.round(s.x / 4) * 4, WATER, -70); this.water.material.userData.u.wa.value = 0.2 + s.sea * 0.28; this.water.visible = u > 2 && u < 5.8 || u > 6.7;
    const wk = this.wake; wk.visible = s.sea > 0.02; wk.position.x = s.ferry - 25; wk.material.uniforms.t.value = t + s.ferry * 0.4; wk.material.uniforms.a.value = s.sea * 0.75;
    for (const [o, a] of [[this.rain, E.rain], [this.snow, E.snow]]) { o.visible = a > 0.02; o.material.uniforms.t.value = t; o.material.uniforms.a.value = a; }
    this.smoke(t, s, u); this.birds(t, s, u); this.film(dt, u, s, t);
  }
  film(dt, u, s, t) {
    const c = camAt(u, this.cam), q = this.camera, T = this.tall, back = 1 + T * 0.75, gy = s.x < 420 ? roadY(s.x) : 0;
    const zc = u > 5.4 && u < 7.62 ? mix(LANE, RAIL, smooth(5.5, 6.1, u) * (1 - smooth(7.3, 7.6, u))) : LANE, L = this.lean;
    L[0] += (this.ptr[0] - L[0]) * Math.min(1, dt * 3); L[1] += (this.ptr[1] - L[1]) * Math.min(1, dt * 3); L[2] += (clamp(this.vel * 0.03, -2.4, 2.4) - L[2]) * Math.min(1, dt * 4);
    q.fov = c.fov + T * 5; q.position.set(s.x + c.p[0] * back - L[2] + L[0] * 1.3, gy + c.p[1] * (1 + T * 0.5) - L[1] * 0.7, zc + c.p[2] * back);
    const k = LK.set(s.x + c.l[0] * (1 - T * 0.75) - L[2], gy + c.l[1], zc + c.l[2]); q.clearViewOffset(); q.lookAt(k); this.frame(q, k, s, dt);
    this.sky.position.copy(q.position); 
    for (const o of [this.rain, this.snow]) o.material.uniforms.o.value.copy(k).lerp(q.position, 0.55);
    this.sun.target.position.set(s.x + 4, 0, zc - 4); this.sun.position.copy(this.sun.target.position).addScaledVector(this.dir, 90); if (this.dir.y < 0.25) this.sun.position.y = this.sun.target.position.y + 90 * 0.25;
  }
  // room: the part of the screen that no text covers, in pixels. The load is moved into it, and on a narrow screen the camera steps back until all of it fits
  frame(q, k, s, dt) {
    const R = this.room, W = this.w, H = this.h; q.updateProjectionMatrix(); if (!R) return;
    const a = s.x - 4.4, b = s.x + (s.on === 'road' || s.on === 'sea' ? 7 : 4.4), y = this.box.position.y - 1.25, z = s.z, m = this.ext ||= [0, 0, 0, 0];
    const see = () => { q.updateMatrixWorld(); q.matrixWorldInverse.copy(q.matrixWorld).invert(); m[0] = m[2] = 1e9; m[1] = m[3] = -1e9; for (let i = 0; i < 8; i++) { MT.set(i & 1 ? a : b, y + (i & 2 ? 0 : 4), z + (i & 4 ? 1.25 : -1.25)).project(q); const X = (MT.x + 1) / 2 * W, Y = (1 - MT.y) / 2 * H; if (X < m[0]) m[0] = X; if (X > m[1]) m[1] = X; if (Y < m[2]) m[2] = Y; if (Y > m[3]) m[3] = Y; } };
    see(); const big = Math.max((m[1] - m[0]) / (R.r - R.l), (m[3] - m[2]) / (R.b - R.t)); if (big > 1) { q.position.sub(k).multiplyScalar(Math.min(big, 1.7)).add(k); see(); }
    let x = -0.11 * W, v = 0; if (R.stack) { x = (m[0] + m[1]) / 2 - (R.l + R.r) / 2; v = (m[2] + m[3]) / 2 - (R.t + (R.b - R.t) * 0.56); } else { const lo = m[0] - R.l, hi = m[1] - R.r; if (x > lo) x = lo; if (x < hi) x = Math.min(hi, lo); }
    const o = this.off, e = !o || this.reduced ? 1 : 1 - Math.exp(-dt * 4.5); if (!o) this.off = [x, v]; else { o[0] += (x - o[0]) * e; o[1] += (v - o[1]) * e; }
    q.setViewOffset(W, H, this.off[0], this.off[1], W, H); q.updateMatrixWorld();
  }
  placeLorry(l, x, y, active, roll) {
    const land = x < 440, b = l.userData.body;
    l.position.set(x, (land ? roadY(x) : 0) + y, LANE); l.rotation.set(roll, 0, land ? Math.atan((roadY(x + 4.5) - roadY(x - 2.5)) / 7) : 0);
    b.rotation.z = active ? this.pitch : 0; b.position.y = active && !this.reduced ? Math.sin(this.t * 31) * 0.008 + Math.sin(x * 1.9) * clamp(Math.abs(this.vel) / 60) * 0.05 : 0;
    for (const w of l.userData.wheels) w.rotation.z = -x / 0.52; b.rotation.x = active ? this.sway || 0 : 0; l.visible = Math.abs(x - this.s.x) < 130;
  }
  placeCrane(c, u, s, a, b, z0, z1) {
    c.visible = Math.abs(c.position.x - s.x) < 170; if (!c.visible) return;
    if (u >= a && u <= b && s.on === 'crane') c.userData.place(s.z, mix(9.5, s.y + BOX.h - 0.1, smooth(a, a + 0.03, u) * (1 - smooth(b - 0.06, b - 0.02, u)))); else c.userData.place(u < a ? z0 : z1, 9.5);
  }
  smoke(t, s, u) {
    const A = this.pa, B = this.pb; let n = 0; const N = this.np, k = this.mobile ? 0.55 : 1;
    const put = (x, y, z, r, a, e) => { if (n >= N) return; A[n * 4] = x; A[n * 4 + 1] = y; A[n * 4 + 2] = z; A[n * 4 + 3] = r; B[n * 2] = a; B[n * 2 + 1] = e; n++; };
    const column = (cnt, x, y, z, life, dx, dy, r0, r1, al) => { cnt = cnt * k | 0; for (let i = 0; i < cnt; i++) { const h = t / life + i / cnt, a = h % 1, e = (Math.floor(h) * 7 + i * 13) * 0.137 % 1; put(x + dx * a + Math.sin(i * 5 + a * 4) * r0 * 0.4, y + dy * Math.pow(a, 0.7), z + Math.cos(i * 3) * r1 * 0.2 * a, mix(r0, r1, Math.pow(a, 0.7)), al * smooth(0, 0.06, a) * Math.pow(1 - a, 1.3), e); } };
    if (s.x < 170) column(30, 15, 24.6, -28, 9, -22, 9, 2.2, 10, 0.5); if (u > 3.3 && u < 5.3) column(24, s.ferry - 8.5, 9.2, -5.4, 6, -19, 4, 1.6, 7, 0.4);
    const l = u < 5.4 ? this.lorryA : this.lorryB, go = clamp(Math.abs(this.vel) / 26), px = l.position.x, py = l.position.y, road = s.on === 'road';
    if (u < 5.4 || u > 7.7) column(12, px + 4.0, py + 3.75, LANE - 0.95, 1.4, -2.6 * Math.max(0.4, go), 1.3, 0.2, 1.3, 0.22 + this.env.night * 0.08);
    // spray thrown up behind the wheels on a wet road
    const sp = road ? this.env.wet * go * (0.35 + this.env.rain * 0.65) : 0; if (sp > 0.05) for (const [wx, z] of [[5.0, 1.2], [-3.6, 1.1], [-3.6, -1.1]]) column(16, px + wx, py + 0.2, LANE + z, 0.8, -8, 1.1, 0.5, 3.2, 0.30 * sp);
    this.puffs.geometry.setDrawRange(0, n); this.puffs.geometry.attributes.p.needsUpdate = this.puffs.geometry.attributes.q.needsUpdate = true; this.puffs.visible = n > 0;
  }
  birds(t, s, u) {
    const g = this.gulls, o = this.po; g.visible = u > 3 && u < 5.1; if (!g.visible) return;
    for (let i = 0; i < 9; i++) {
      const a = t * (0.25 + i * 0.02) + i * 1.9, r = 12 + i * 3.1; o.position.set(s.x + 4 + Math.cos(a) * r, 9 + Math.sin(a * 1.7 + i) * 2 + i * 0.7, -8 + Math.sin(a) * r * 0.5);
      o.rotation.set(0, -a, Math.sin(a) * 0.3); o.scale.set(1.1, (0.75 + Math.sin(t * 7 + i * 2) * 0.45) * 1.5, 1.1); o.updateMatrix(); g.setMatrixAt(i, o.matrix);
    }
    g.instanceMatrix.needsUpdate = true;
  }
  // the view from under the surface, for reflections
  reflect() {
    const s = this.s, u = this.u, sea = s.sea > 0.02 || s.on === 'sea', k = sea ? 0.9 : u < 3.95 ? smooth(0.12, 0.35, this.env.wet) : s.on === 'road' ? 0.8 * smooth(0.12, 0.35, this.env.wet) : 0; U.uMirK.value = k; if (k < 0.02) return;
    const x = s.x, sl = sea || x > 440 ? 0 : (roadY(x + 4) - roadY(x - 4)) / 8, h = sea ? WATER : (x < 440 ? roadY(x) : 0) + 0.04, n = MN.set(-sl, 1, 0).normalize(), e = this.eye, c = this.camera, d = p => p.addScaledVector(n, -2 * ((p.x - x) * n.x + (p.y - h) * n.y));
    e.position.copy(c.position); d(e.position); d(MT.set(x + 1, h + 2, s.z)); e.up.set(0, 1, 0); e.lookAt(MT); e.fov = c.fov * 1.2; e.aspect = c.aspect * 1.25; e.near = 1; e.far = 160; e.updateProjectionMatrix(); e.updateMatrixWorld(); e.matrixWorldInverse.copy(e.matrixWorld).invert();
    U.uMirM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(e.projectionMatrix).multiply(e.matrixWorldInverse);
    const r = this.r, au = r.shadowMap.autoUpdate; U.uMir.value = null; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.mir); r.setClearColor(0, 0); r.clear(); r.render(this.scene, e); r.setRenderTarget(null); r.shadowMap.autoUpdate = au; U.uMir.value = this.mir.texture;
  }
  draw() { this.reflect(); if (this.mobile) { this.odd = !this.odd; this.r.shadowMap.autoUpdate = false; this.r.shadowMap.needsUpdate = this.odd; } this.r.render(this.scene, this.camera); }
  // lower the resolution when frames stay slow
  pace(ms) {
    this.slow = ms > 24 ? this.slow + 1 : Math.max(0, this.slow - 2);
    if (this.slow > 40 && this.q > 0.5) { this.slow = 0; this.q *= 0.8; this.resize(); }
  }
  // where the load is on screen, in pixels
  grabPoint() {
    const v = LK.set(this.s.x + 1, this.box.position.y + 1.2, this.s.z).project(this.camera), d = this.camera.position.distanceTo(this.box.position);
    return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h, r: this.h / d * 6.5 };
  }
}
