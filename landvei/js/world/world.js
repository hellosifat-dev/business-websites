// The journey as one scene. Everything is a pure function of u (0 = factory gate, END = shop door), so it runs both ways.
import * as THREE from '../../vendor/three.min.js';
import { Kit, C, paint, glow, fontsReady } from './kit.js';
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
// u, sky top, horizon, fog, sun, sun power, fill sky, fill ground, fill power, sun angle, fog near, far, night, rain, snow, aurora, stars, cloud, sun disc
const ENV = [
  [0, '#5F86C6', '#FFC68F', '#EDBE9C', '#FFC08A', 2.5, '#BBD7DC', '#8A7464', 1.5, [0.7, 0.42, 0.5], 45, 250, 0.55, 0, 0, 0, 0, '#FFE2C8', [0.45, 0.1]],
  [0.8, '#4A93C4', '#FFE0B0', '#E9D0AC', '#FFD9A4', 2.9, '#C4E2E4', '#8F8767', 1.5, [0.6, 0.6, 0.6], 60, 280, 0.2, 0, 0, 0, 0, '#FFF1DC', [0.4, 0.2]],
  [1.5, '#2E93AE', '#DDF0DC', '#C7E2D2', '#FFF0CB', 3.1, '#CDEBF0', '#8B9468', 1.55, [0.35, 0.9, 0.55], 80, 310, 0, 0, 0, 0, 0, '#FFFFFF', [0.2, 0.8]],
  [2.15, '#5A7F8A', '#B9CBC6', '#A9BFBB', '#E3E9DC', 1.6, '#BBD0D4', '#6E7C68', 1.5, [0.3, 0.9, 0.4], 45, 210, 0.3, 0.8, 0, 0, 0, '#B9C6C8', [0.2, 0.9]],
  [2.7, '#49636D', '#9DB2B2', '#8FA5A6', '#CFDADA', 1.05, '#A5BCC2', '#5C6B5E', 1.45, [0.2, 0.9, 0.4], 28, 150, 0.6, 1, 0, 0, 0, '#93A5A9', [0.2, 0.9]],
  [3.25, '#3C8FA0', '#FFE0A6', '#E4CFA4', '#FFD894', 2.8, '#BFDDDD', '#8C8466', 1.45, [-0.5, 0.55, 0.65], 60, 270, 0.1, 0, 0, 0, 0, '#FFF0D2', [0.5, 0.3]],
  [3.95, '#4A6F98', '#FFB476', '#EBA77C', '#FFB070', 2.6, '#B9C6DC', '#7E6E70', 1.3, [-0.55, 0.36, 0.6], 70, 290, 0.35, 0, 0, 0, 0, '#FFD5B0', [0.12, 0.1]],
  [4.45, '#373D7C', '#FF7E52', '#CF746C', '#FF9560', 2.2, '#8E93C8', '#70586E', 1.25, [-0.35, 0.32, 0.3], 70, 290, 0.7, 0, 0, 0, 0.25, '#E98B78', [0.06, 0.035]],
  [4.95, '#16224E', '#5E4C7C', '#3A3D6B', '#8FA0E0', 1.1, '#5767A5', '#333A5C', 1.35, [0.4, 0.6, 0.5], 60, 240, 1, 0, 0, 0, 0.8, '#4A4A7C', [0, -0.3]],
  [5.6, '#0C1838', '#2E4A74', '#1F3458', '#9DB6EE', 1.35, '#5672A8', '#2C3850', 1.45, [0.4, 0.8, 0.55], 50, 210, 1, 0, 0.25, 0.1, 1, '#34486E', [0, -0.3]],
  [6.4, '#081430', '#1C4462', '#17304C', '#A9C6F2', 1.4, '#4F73A4', '#31465A', 1.5, [0.35, 0.85, 0.5], 45, 190, 1, 0, 1, 1, 1, '#2A4260', [0, -0.3]],
  [7.0, '#132A52', '#5A7396', '#3F5C7E', '#BBD0F0', 1.4, '#6F92BC', '#51667C', 1.5, [0.35, 0.8, 0.5], 50, 220, 0.95, 0, 0.7, 0.55, 0.7, '#5F7C9C', [0, -0.3]],
  [7.5, '#5C93BC', '#FFCDB8', '#D9C9CC', '#FFC7A0', 2.2, '#BCD6E8', '#8E98A6', 1.45, [0.6, 0.45, 0.6], 70, 320, 0.6, 0, 0.35, 0, 0, '#FFE1D4', [0.3, 0.1]],
  [8.5, '#4FA0CE', '#FFE3C8', '#DCE2E2', '#FFDDB2', 2.7, '#CBE4F2', '#A0A6AC', 1.45, [0.5, 0.6, 0.7], 80, 340, 0.4, 0, 0.12, 0, 0, '#FFF4EA', [0.3, 0.18]]
].map(e => ({ u: e[0], top: K(e[1]), low: K(e[2]), fog: K(e[3]), sun: K(e[4]), sp: e[5], hs: K(e[6]), hg: K(e[7]), hp: e[8], dir: new THREE.Vector3(...e[9]), n: e[10], f: e[11], night: e[12], rain: e[13], snow: e[14], aurora: e[15], stars: e[16], cloud: K(e[17]), disc: e[18] }));

// camera: u, offset from the box, look offset, field of view
const CAM = [
  [0, [14.5, 2.1, 14.5], [-0.6, 3.3, -2.5], 38], [0.55, [12, 3.2, 17], [1.5, 3.4, -4], 38], [1.05, [4, 5.4, 25], [3.5, 3.4, -5], 36], [1.5, [-19, 9, 19], [8, 2.6, -3], 38], [2.0, [3, 5, 25], [5, 4.2, -4], 36],
  [2.5, [15, 3.4, 13], [1, 2.8, -1], 38], [2.95, [2, 7, 28], [3, 4, -6], 36], [3.45, [-20, 17, 27], [14, 1, -5], 38], [3.9, [-5, 10, 33], [2, 3, -5], 38], [4.3, [26, 5.5, 27], [2, 3.5, -5], 38], [4.62, [1, 4.2, 37], [1, 5.2, -6], 38],
  [5.05, [-22, 9, 25], [7, 3.5, -4], 38], [5.45, [-13, 6.5, 21], [0, 5.5, -5], 40], [5.75, [-10, 10, 23], [0, 5.5, 2], 40], [6.1, [13, 5, 26], [3, 3, 0], 38], [6.45, [26, 4.6, 19], [7, 3.2, 0], 36], [6.8, [2, 5, 30], [4, 4.4, 0], 36], [7.15, [-21, 12, 30], [9, 5, 0], 40],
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

const SKY = `varying vec3 d;uniform vec3 top,low,sun;uniform vec2 disc;uniform float aur,star,t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec3 v=normalize(d);float e=v.y;
  // flat bands of colour, like a screen print
  float g=clamp((e+.02)/.62,0.,1.),q=g*11.,band=(floor(q)+smoothstep(.44,.56,fract(q)))/11.;g=mix(g,band,.75);
  vec3 c=mix(low,top,pow(g,.62));
  vec2 sv=vec2(atan(v.x,-v.z),e);float sd=length(sv-disc),on=step(-.2,disc.y);
  c=mix(c,mix(low,vec3(1.,.97,.86),.72),(1.-smoothstep(.083,.0855,sd))*on);c+=sun*.10*(1.-smoothstep(.08,.5,sd))*on;
  if(star>.01){vec2 p=sv*vec2(70.,80.),i=floor(p);float r=h(i),s=step(.955,r)*(1.-smoothstep(.04,.16,length(fract(p)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.6)));c+=s*star*(.45+.55*sin(t*1.4+r*400.))*smoothstep(.02,.25,e);}
  if(aur>.01){float a=0.;for(int k=0;k<3;k++){float f=float(k),w=.17+f*.085+.075*sin(sv.x*2.4+f*1.7+t*.11)+.03*sin(sv.x*7.-t*.2+f),dy=e-w,ray=.55+.45*n(vec2(sv.x*26.+f*9.,t*.35));a+=smoothstep(0.,.015,dy)*exp(-dy*(9.+f*3.))*ray*(.9-f*.2);}c+=a*aur*mix(vec3(.12,.85,.55),vec3(.45,.25,.75),smoothstep(.2,.55,e))*.75;}
  c+=(h(gl_FragCoord.xy)-.5)*.018;gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;
const WAKE = `varying vec2 u;uniform float t,a;uniform vec3 c;void main(){
  float b=1.-u.x,y=abs(u.y-.5)*2.,w=.40+b*.55,n=sin(u.x*70.+t*5.)*.5+sin(u.x*31.-u.y*40.+t*3.)*.5;
  float arm=smoothstep(.10,.0,abs(y-w+n*.018))*(1.-b),churn=smoothstep(.34,.05,y)*step(.35,fract(n*.5+b*9.-t*.6))*(1.-b);
  gl_FragColor=vec4(c,(arm*.85+churn*.5)*a);}`;

const LK = new THREE.Vector3(), tmpC = new THREE.Color();

export class World {
  constructor(canvas, { mobile = false, reduced = false } = {}) {
    Object.assign(this, { canvas, mobile, reduced, u: 0, t: 0, vel: 0, pitch: 0, pitchV: 0, lean: [0, 0, 0], ptr: [0, 0], cam: { p: [0, 0, 0], l: [0, 0, 0], fov: 38 }, env: {}, q: 1, slow: 0, offX: 0 });
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    const s = this.scene = new THREE.Scene(); s.fog = new THREE.Fog('#fff', 50, 260);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.5, 620);
    this.sun = new THREE.DirectionalLight('#fff', 2); this.sun.castShadow = true;
    const c = this.sun.shadow, z = mobile ? 1024 : 2048; c.mapSize.set(z, z); Object.assign(c.camera, { left: -42, right: 42, top: 34, bottom: -26, near: 1, far: 190 }); c.bias = -0.0006; c.normalBias = 0.05;
    this.hemi = new THREE.HemisphereLight('#fff', '#888', 1.4);
    s.add(this.sun, this.sun.target, this.hemi);
  }
  async build() {
    await fontsReady();
    const s = this.scene, breathe = () => new Promise(r => setTimeout(r));
    s.add(this.sky = this.makeSky(), ground()); await breathe();
    s.add(roads()); this.places = places(); s.add(this.places); await breathe();
    this.lorryA = makeLorry(C.white, C.red); this.lorryB = makeLorry(C.spruce, C.white); this.box = makeBox(); this.ferry = makeFerry(); this.train = makeTrain();
    this.crane = makeCrane(); this.crane.position.x = X_CRANE; this.crane2 = makeCrane(); this.crane2.position.x = X_CRANE2;
    s.add(this.lorryA, this.lorryB, this.box, this.ferry, this.train, this.crane, this.crane2);
    this.person = makePerson(C.yellow); this.person.position.set(X_SHOP + 12, 0.16, -5); this.person.rotation.y = -0.9;
    this.person2 = makePerson('#E8772E'); this.person2.position.set(24, 0, -5.6); this.person2.rotation.y = 0.5; s.add(this.person, this.person2);
    s.add(this.water = this.makeWater(), this.makeWeather()); this.makePuffs(); this.makeGulls(); this.makeWake();
    this.resize(); this.set(0); this.step(0.016, 0); s.traverse(o => { o._v = o.visible; o.visible = true; }); this.r.compile(s, this.camera); s.traverse(o => { o.visible = o._v; }); this.step(0.016, 0);
  }
  makeSky() {
    const V = v => ({ value: v });
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { top: V(new THREE.Color()), low: V(new THREE.Color()), sun: V(new THREE.Color()), disc: V(new THREE.Vector2(0, 0.1)), aur: V(0), star: V(0), t: V(0) }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SKY });
    const k = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), m); k.renderOrder = -10; k.frustumCulled = false;
    return k;
  }
  makeWater() {
    const g = new THREE.PlaneGeometry(420, 270, this.mobile ? 60 : 110, this.mobile ? 38 : 70); g.rotateX(-Math.PI / 2);
    const m = new THREE.MeshPhongMaterial({ color: '#2E7F90', flatShading: true, shininess: 22 }), u = this.wu = { wt: { value: 0 }, wa: { value: 0.3 } };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'uniform float wt,wa;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;vec4 wp0=modelMatrix*vec4(position,1.);transformed.y+=wa*(sin(wp0.x*.21+wt*1.1)+sin(wp0.z*.33-wt*.8+wp0.x*.12)*.8+sin((wp0.x-wp0.z)*.62+wt*1.7)*.35);');
    };
    const w = new THREE.Mesh(g, m); w.receiveShadow = true; w.frustumCulled = false;
    return w;
  }
  makeWeather() {
    const g = new THREE.Group();
    const mk = (n, line, size) => {
      const p = [], e = [];
      for (let i = 0; i < n; i++) { const a = [rnd() * 70, rnd() * 34, rnd() * 60]; for (let j = 0; j < (line ? 2 : 1); j++) { p.push(...a); e.push(j); } }
      const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('e', new THREE.Float32BufferAttribute(e, 1));
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, o: { value: new THREE.Vector3() }, a: { value: 0 }, px: { value: size } },
        vertexShader: `uniform float t,px;uniform vec3 o;attribute float e;varying float f;void main(){vec3 p=position;${line ? 'p.y-=t*30.;p.x+=t*5.;' : 'p.y-=t*(1.8+fract(position.x)*1.4);p.x+=sin(t*.7+position.z)*1.2-t*1.5;'}
          p=mod(p-o+vec3(35.,4.,30.),vec3(70.,34.,60.))-vec3(35.,4.,30.)+o;${line ? 'p.y+=e*1.15;p.x-=e*.2;' : ''}vec4 v=viewMatrix*vec4(p,1.);f=smoothstep(2.,8.,-v.z);gl_Position=projectionMatrix*v;${line ? '' : 'gl_PointSize=px*26./-v.z;'}}`,
        fragmentShader: line ? 'uniform float a;varying float f;void main(){gl_FragColor=vec4(.88,.95,.96,a*f*.42);}' : 'uniform float a;varying float f;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(1.,1.,1.,a*f*.9);}' });
      const o = line ? new THREE.LineSegments(b, m) : new THREE.Points(b, m); o.frustumCulled = false; g.add(o);
      return o;
    };
    this.rain = mk(this.mobile ? 700 : 1500, true, 1); this.snow = mk(this.mobile ? 500 : 1100, false, 5.5);
    return g;
  }
  makePuffs() {
    this.puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#fff', emissive: '#555', transparent: true, opacity: 0.9, flatShading: true }), 46);
    this.puffs.frustumCulled = false; this.scene.add(this.puffs); this.po = new THREE.Object3D();
  }
  makeGulls() {
    const k = new Kit(); k.ext([[-1, 0.28], [-0.5, 0.42], [0, 0.1], [0.5, 0.42], [1, 0.28], [0.5, 0.3], [0, 0], [-0.5, 0.3]], 0.22, C.white); k.box(0.16, 0.14, 0.8, C.white, 0, 0.05, 0);
    this.gulls = new THREE.InstancedMesh(k.geometry(), paint, 9); this.gulls.frustumCulled = false; this.scene.add(this.gulls);
  }
  makeWake() {
    this.wake = new THREE.Mesh(new THREE.PlaneGeometry(90, 34).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 0 }, c: { value: new THREE.Color('#fff') } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: WAKE }));
    this.wake.position.y = WATER + 0.6; this.scene.add(this.wake);
  }
  resize() {
    const p = this.canvas.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return;
    this.w = w; this.h = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.mobile ? 1.5 : 1.75) * this.q); this.r.setSize(w, h, false);
    this.camera.aspect = w / h; this.tall = clamp((1.25 - w / h) / 0.8);
  }
  applyEnv(u) {
    let i = 1; while (i < ENV.length - 1 && ENV[i].u < u) i++;
    const a = ENV[i - 1], b = ENV[i], t = smooth(a.u, b.u, u), v = this.env, s = this.sky.material.uniforms;
    for (const k of ['n', 'f', 'night', 'rain', 'snow', 'aurora', 'stars', 'sp', 'hp']) v[k] = mix(a[k], b[k], t);
    s.top.value.lerpColors(a.top, b.top, t); s.low.value.lerpColors(a.low, b.low, t); s.disc.value.set(mix(a.disc[0], b.disc[0], t), mix(a.disc[1], b.disc[1], t)); s.aur.value = v.aurora; s.star.value = v.stars;
    this.scene.fog.color.lerpColors(a.fog, b.fog, t); this.scene.fog.near = v.n; this.scene.fog.far = v.f * (1 + this.tall * 0.35);
    this.sun.color.lerpColors(a.sun, b.sun, t); s.sun.value.copy(this.sun.color); this.sun.intensity = v.sp; this.dir = (this.dir || new THREE.Vector3()).lerpVectors(a.dir, b.dir, t).normalize();
    this.hemi.color.lerpColors(a.hs, b.hs, t); this.hemi.groundColor.lerpColors(a.hg, b.hg, t); this.hemi.intensity = v.hp;
    const c = this.places.userData.clouds.material; c.color.lerpColors(a.cloud, b.cloud, t); c.emissive.copy(c.color).multiplyScalar(0.45); this.puffs.material.emissive.copy(c.color).multiplyScalar(0.35);
    glow.color.setScalar(mix(0.62, 1.12, v.night));
    const dusk = smooth(3.6, 4.4, u) * (1 - smooth(4.7, 5, u)), W = this.water.material;
    W.color.set('#2E8FA2').lerp(tmpC.set('#4A3F9C'), dusk * 0.85).lerp(tmpC.set('#14406A'), v.night * 0.45 * (1 - dusk)); W.specular.copy(this.sun.color).multiplyScalar(0.28 + dusk * 0.5);
    this.wake.material.uniforms.c.value.lerpColors(tmpC.set('#ffffff'), s.low.value, 0.35);
  }
  set(u) { this.u = clamp(u, 0, END); }
  // one frame; dt in seconds
  step(dt, time) {
    const u = this.u, s = journey(u), px = this.s ? this.s.x : s.x, t = this.reduced ? 0 : time, sd = Math.min(dt, 0.033);
    this.s = s; this.t = t;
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
    if (s.on === 'crane') this.box.rotation.x = Math.sin(t * 1.6) * 0.012 * clamp((s.y - 2) / 3);
    this.train.position.set(s.train, 0, RAIL); this.train.visible = u > 4.6;
    const beams = [[this.lorryA, Math.max(E.night > 0.62 ? (E.night - 0.62) / 0.38 : E.rain * 0.45, u < 0.8 ? 0.5 * (1 - u) : 0)], [this.lorryB, u > 7.7 ? 0.25 : 0], [this.train, u > 5.9 ? E.night * 0.9 * (1 - smooth(7.2, 7.4, u)) : 0]];
    for (const [o, k] of beams) { o.userData.beam.material.uniforms.k.value = k; o.userData.beam.visible = k > 0.02; }
    this.placeCrane(this.crane, u, s, 5.4, 6.1, LANE, RAIL); this.placeCrane(this.crane2, u, s, 7.3, 7.78, RAIL, LANE);
    const P = this.places.userData; P.barrier.rotation.x = -smooth(0.06, 0.26, u) * 1.35; P.shopDoor.rotation.y = -smooth(8.26, 8.46, u) * 1.5;
    P.spin.forEach((r, i) => { r.rotation.z = -(t * 0.9 + i * 0.7 + s.x * 0.02); }); P.clouds.position.x = (t * 0.5) % 24;
    this.person.userData.arm.rotation.x = 0.35 + Math.sin(t * 7) * 0.3; this.person2.userData.arm.rotation.x = 0.3 + Math.sin(t * 5) * 0.3;
    // water, weather, smoke, birds
    this.water.position.set(Math.round(s.x / 4) * 4, WATER, -70); this.wu.wt.value = t; this.wu.wa.value = 0.22 + s.sea * 0.3; this.water.visible = u > 2 && u < 5.8 || u > 6.7;
    const wk = this.wake; wk.visible = s.sea > 0.02; wk.position.x = s.ferry - 25; wk.material.uniforms.t.value = t + s.ferry * 0.4; wk.material.uniforms.a.value = s.sea * 0.75;
    for (const [o, a] of [[this.rain, E.rain], [this.snow, E.snow]]) { o.visible = a > 0.02; o.material.uniforms.t.value = t; o.material.uniforms.a.value = a; }
    this.smoke(t, s, u); this.birds(t, s, u); this.film(dt, u, s, t);
  }
  film(dt, u, s, t) {
    const c = camAt(u, this.cam), q = this.camera, T = this.tall, back = 1 + T * 0.75, gy = s.x < 420 ? roadY(s.x) : 0;
    const zc = u > 5.4 && u < 7.62 ? mix(LANE, RAIL, smooth(5.5, 6.1, u) * (1 - smooth(7.3, 7.6, u))) : LANE, L = this.lean;
    L[0] += (this.ptr[0] - L[0]) * Math.min(1, dt * 3); L[1] += (this.ptr[1] - L[1]) * Math.min(1, dt * 3); L[2] += (clamp(this.vel * 0.03, -2.4, 2.4) - L[2]) * Math.min(1, dt * 4);
    q.fov = c.fov + T * 5; q.position.set(s.x + c.p[0] * back - L[2] + L[0] * 1.3, gy + c.p[1] * (1 + T * 0.5) - L[1] * 0.7, zc + c.p[2] * back);
    const k = LK.set(s.x + c.l[0] * (1 - T * 0.75) - L[2], gy + c.l[1] - T * 2.6, zc + c.l[2]); q.lookAt(k);
    if (this.offX || this.offY) q.setViewOffset(this.w, this.h, this.offX * this.w, (this.offY || 0) * this.h, this.w, this.h);
    q.updateProjectionMatrix(); this.sky.position.copy(q.position); this.sky.material.uniforms.t.value = t;
    for (const o of [this.rain, this.snow]) o.material.uniforms.o.value.copy(k).lerp(q.position, 0.55);
    this.sun.target.position.set(s.x + 4, 0, zc - 4); this.sun.position.copy(this.sun.target.position).addScaledVector(this.dir, 90);
  }
  placeLorry(l, x, y, active, roll) {
    const land = x < 440, b = l.userData.body;
    l.position.set(x, (land ? roadY(x) : 0) + y, LANE); l.rotation.set(roll, 0, land ? Math.atan((roadY(x + 4.5) - roadY(x - 2.5)) / 7) : 0);
    b.rotation.z = active ? this.pitch : 0; b.position.y = active && !this.reduced ? Math.sin(this.t * 31) * 0.008 + Math.sin(x * 1.9) * clamp(Math.abs(this.vel) / 60) * 0.05 : 0;
    for (const w of l.userData.wheels) w.rotation.z = -x / 0.52; l.visible = Math.abs(x - this.s.x) < 130;
  }
  placeCrane(c, u, s, a, b, z0, z1) {
    c.visible = Math.abs(c.position.x - s.x) < 170; if (!c.visible) return;
    if (u >= a && u <= b && s.on === 'crane') c.userData.place(s.z, mix(9.5, s.y + BOX.h - 0.1, smooth(a, a + 0.03, u) * (1 - smooth(b - 0.06, b - 0.02, u)))); else c.userData.place(u < a ? z0 : z1, 9.5);
  }
  smoke(t, s, u) {
    const o = this.po, m = this.puffs; m.visible = u < 5.6 || u > 7.3; if (!m.visible) return;
    let n = 0;
    const put = (x, y, z, k) => { o.position.set(x, y, z); o.scale.setScalar(Math.max(0.001, k)); o.rotation.set(n, n * 2, 0); o.updateMatrix(); m.setMatrixAt(n++, o.matrix); };
    const column = (cnt, x, y, z, life, dx, dy, r0, r1, f) => { for (let i = 0; i < cnt; i++) { const a = (t / life + i / cnt) % 1; put(x + dx * a + Math.sin(i * 5 + a * 4) * 0.3, y + dy * a, z + Math.cos(i * 3) * 0.4 * a, mix(r0, r1, a) * smooth(0, 0.1, a) * (1 - smooth(0.7, 1, a)) * f); } };
    column(16, 15, 25, -28, 7, -17, 9, 1, 2.6, s.x < 160 ? 1 : 0); column(12, s.ferry - 8.5, 9.4, -5.4, 5, -15, 4, 0.6, 1.8, u > 3.3 && u < 5.3 ? 1 : 0);
    const ex = u < 5.4 ? this.lorryA : this.lorryB; column(8, ex.position.x + 4.3, ex.position.y + 3.5, LANE - 1, 1.1, -3.2 * clamp(Math.abs(this.vel) / 30, 0.35, 1), 1.5, 0.1, 0.42, u < 5.4 || u > 7.7 ? 1 : 0);
    while (n < m.count) put(0, -50, 0, 0.001);
    m.instanceMatrix.needsUpdate = true;
  }
  birds(t, s, u) {
    const g = this.gulls, o = this.po; g.visible = u > 3 && u < 5.1; if (!g.visible) return;
    for (let i = 0; i < 9; i++) {
      const a = t * (0.25 + i * 0.02) + i * 1.9, r = 12 + i * 3.1; o.position.set(s.x + 4 + Math.cos(a) * r, 9 + Math.sin(a * 1.7 + i) * 2 + i * 0.7, -8 + Math.sin(a) * r * 0.5);
      o.rotation.set(0, -a, Math.sin(a) * 0.3); o.scale.set(1.1, (0.75 + Math.sin(t * 7 + i * 2) * 0.45) * 1.5, 1.1); o.updateMatrix(); g.setMatrixAt(i, o.matrix);
    }
    g.instanceMatrix.needsUpdate = true;
  }
  draw() { this.r.render(this.scene, this.camera); }
  // lower the resolution when frames stay slow
  pace(ms) {
    this.slow = ms > 24 ? this.slow + 1 : Math.max(0, this.slow - 2);
    if (this.slow > 40 && this.q > 0.5) { this.slow = 0; this.q *= 0.8; if (this.q < 0.7) this.sun.castShadow = false; this.resize(); }
  }
  // where the load is on screen, in pixels
  grabPoint() {
    const v = LK.set(this.s.x + 1, this.box.position.y + 1.2, this.s.z).project(this.camera), d = this.camera.position.distanceTo(this.box.position);
    return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h, r: this.h / d * 6.5 };
  }
}
