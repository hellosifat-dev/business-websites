// The home page film: one fixed full-bleed canvas, one "director" that maps smoothed scroll progress
// through the page's chapters to camera moves, light, lanes, labels and the Chattogram diorama.
import * as THREE from './vendor/three.min.js';
import { EffectComposer, RenderPass, UnrealBloomPass, OutputPass } from './vendor/three.min.js';
import { buildEarth, MODE_RGB, sampler } from './earth.js';
import { buildPort } from './port.js';
import { lanePath } from './routes.js';
import { DEG, toXYZ } from './geo.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = t => { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const vec = (lat, lon, r = 1) => V(...toXYZ(lat, lon, r));

const ASIA = ['SIN', 'CTG', 'SHA', 'PUS', 'NSA', 'SYD'];
const EUROPE = ['RTM', 'JEA', 'DUR'];
const AMERICAS = ['LAX', 'EWR', 'SSZ'];
const FX_KEYS = ['word', 'dim', 'lights', 'clouds', 'stars', 'sats', 'tracers', 'atmo', 'sunK', 'beacons', 'dots', 'route', 'port', 'haze', 'q', 'comet', 'beam', 'bloom'];

function makePose(L) {
  return {
    dir: V(0, 0, 1), r: 3, target: V(), up: V(0, 1, 0), tx: 0, ty: 0, fov: 34, sun: V(0.6, 0.4, -0.7),
    word: 0, dim: 1, lights: 1, clouds: 0.8, stars: 1, sats: 0.6, tracers: 1, atmo: 1, sunK: 1, beacons: 0.9, dots: 0.6,
    route: 0, port: 0, haze: 0, q: 0, comet: 0, beam: 0.16, bloom: 1,
    lane: new Float32Array(L * 3), labels: null, cities: false, focus: null, routeKey: null, head: 0, now: 0,
    pcam: null, tags: true,
  };
}

function copyPose(o, a) {
  o.dir.copy(a.dir); o.r = a.r; o.target.copy(a.target); o.up.copy(a.up); o.tx = a.tx; o.ty = a.ty; o.fov = a.fov; o.sun.copy(a.sun);
  for (const k of FX_KEYS) o[k] = a[k];
  o.lane.set(a.lane); o.labels = a.labels; o.cities = a.cities; o.focus = a.focus; o.routeKey = a.routeKey; o.head = a.head; o.now = a.now; o.tags = a.tags;
  return o;
}

const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), ZV = V(0, 0, 1);
function blendPose(o, b, t) {
  if (t <= 0) return o;
  if (t >= 1) return copyPose(o, b);
  qa.setFromUnitVectors(ZV, o.dir); qb.setFromUnitVectors(ZV, b.dir);
  qa.slerp(qb, t); o.dir.copy(ZV).applyQuaternion(qa);
  o.r = lerp(o.r, b.r, t); o.target.lerp(b.target, t); o.up.lerp(b.up, t).normalize();
  o.tx = lerp(o.tx, b.tx, t); o.ty = lerp(o.ty, b.ty, t); o.fov = lerp(o.fov, b.fov, t);
  o.sun.lerp(b.sun, t).normalize();
  for (const k of FX_KEYS) o[k] = lerp(o[k], b[k], t);
  for (let i = 0; i < o.lane.length; i++) o.lane[i] = lerp(o.lane[i], b.lane[i], t);
  if (t > 0.5) { o.labels = b.labels; o.cities = b.cities; o.focus = b.focus; o.routeKey = b.routeKey; o.head = b.head; o.now = b.now; o.tags = b.tags; }
  return o;
}

function wordTexture() {
  const c = document.createElement('canvas'); c.width = 2400; c.height = 520;
  const g = c.getContext('2d');
  g.font = '700 430px "Schibsted Grotesk", system-ui, sans-serif';
  if ('letterSpacing' in g) g.letterSpacing = '-18px';
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const grd = g.createLinearGradient(0, 40, 0, 470);
  grd.addColorStop(0, 'rgba(236,242,255,1)'); grd.addColorStop(0.55, 'rgba(160,184,226,.85)'); grd.addColorStop(1, 'rgba(90,120,180,.18)');
  g.fillStyle = grd;
  g.fillText('MERIDIAN', c.width / 2, 440);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export async function createFilm({ canvas, hubs, lanes, reduced = false, small = false, onStep = () => {}, els = {} }) {
  const byId = Object.fromEntries(hubs.map(h => [h.id, h]));
  const L = lanes.length;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  renderer.setClearColor(0x010309, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !small;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const maxDpr = small ? 1.5 : 1.6;
  let dpr = Math.min(devicePixelRatio || 1, maxDpr);
  renderer.setPixelRatio(dpr);

  onStep('Loading the engine', 0.03);
  try { await Promise.race([Promise.all([document.fonts.load('700 200px "Schibsted Grotesk"'), document.fonts.load('500 40px "IBM Plex Mono"')]), new Promise(r => setTimeout(r, 1500))]); } catch {}

  const earth = await buildEarth(renderer, { hubs, lanes, small, onStep });
  const port = await buildPort(renderer, { small, onStep });

  // Earth scene: deep navy-to-black space, stars, planet, sun, a giant word behind the planet
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 400);
  scene.add(camera);
  const space = new THREE.Mesh(new THREE.SphereGeometry(160, 32, 16), new THREE.ShaderMaterial({
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vD; void main(){ vec3 d = normalize(vD);
      float band = exp(-pow(dot(d, normalize(vec3(0.3, 0.85, -0.4))), 2.0) * 3.0);
      vec3 col = mix(vec3(0.0015, 0.003, 0.008), vec3(0.012, 0.024, 0.06), band * 0.8) + vec3(0.03, 0.012, 0.004) * pow(max(dot(d, normalize(vec3(-0.6, -0.3, 0.7))), 0.0), 6.0);
      gl_FragColor = vec4(col, 1.0); }`,
    side: THREE.BackSide, depthWrite: false,
  }));
  space.renderOrder = -20;
  scene.add(space, earth.stars, earth.group, earth.sun);

  const wordMat = new THREE.MeshBasicMaterial({ map: wordTexture(), transparent: true, depthWrite: false, opacity: 0, color: new THREE.Color(0.5, 0.58, 0.74) });
  const word = new THREE.Mesh(new THREE.PlaneGeometry(1, 520 / 2400), wordMat);
  word.renderOrder = -5;
  camera.add(word);

  // Dust in camera space, drifting and parallaxing with the cursor
  const DN = small ? 110 : 260;
  const dust = (() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(DN * 3), s = new Float32Array(DN);
    for (let i = 0; i < DN; i++) { p.set([(Math.random() * 2 - 1) * 1.4, (Math.random() * 2 - 1) * 0.9, -(0.35 + Math.random() * 2.6)], i * 3); s[i] = Math.random(); }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uMouse: { value: new THREE.Vector2() }, uPx: { value: 1 }, uK: { value: 1 }, uTan: { value: 0.3 }, uAsp: { value: 1 } },
      vertexShader: `attribute float aS; uniform float uTime; uniform vec2 uMouse; uniform float uPx; uniform float uTan; uniform float uAsp; varying float vA;
        void main(){ vec3 p = position; float z = -p.z;
          p.x = (fract((p.x / (z * uTan * uAsp) * 0.5 + 0.5) + uTime * 0.004 * (0.5 + aS) + uMouse.x * 0.03 / z) - 0.5) * 2.0 * z * uTan * uAsp;
          p.y = (fract((p.y / (z * uTan) * 0.5 + 0.5) + uTime * 0.0025 * (aS - 0.3) + uMouse.y * 0.03 / z) - 0.5) * 2.0 * z * uTan;
          vec4 mv = vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          vA = (0.25 + 0.75 * aS) * smoothstep(0.3, 0.8, z);
          gl_PointSize = (1.2 + aS * 2.2) * uPx * (1.4 / z + 0.4); }`,
      fragmentShader: `uniform float uK; varying float vA; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float a = exp(-dot(q, q) * 3.0) * vA * uK * 0.5; gl_FragColor = vec4(vec3(0.7, 0.8, 1.0) * a, a); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const d = new THREE.Points(g, m); d.frustumCulled = false; d.renderOrder = 9;
    return d;
  })();
  camera.add(dust);

  // Post: bloom on desktop, tone mapping and sRGB in the output pass
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: small ? 0 : 4 });
  const composer = new EffectComposer(renderer, target);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);
  let bloom = null;
  if (!small) { bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.8, 0.55, 0.62); composer.addPass(bloom); }
  composer.addPass(new OutputPass());

  /* ---------- Layout and DOM ---------- */
  const sections = [...document.querySelectorAll('[data-shot]')].map(el => ({
    el, shot: el.dataset.shot, chapter: el.dataset.chapter, pin: el.classList.contains('ch-pin'), top: 0, h: 0, pose: makePose(L), a: 0, p: 0,
    beats: [...el.querySelectorAll('[data-beat]')].map(b => ({ el: b, r: b.dataset.beat.split(',').map(Number), on: false })),
  }));
  let W = 1, H = 1, vh = innerHeight;
  function measure() {
    vh = innerHeight;
    for (const s of sections) { const r = s.el.getBoundingClientRect(); s.top = r.top + scrollY; s.h = s.el.offsetHeight; }
  }
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    if (Math.abs(w - W) < 1 && Math.abs(h - H) < 140 && W > 1) { measure(); return; }
    W = w; H = h;
    renderer.setSize(W, H, false);
    composer.setPixelRatio(dpr); composer.setSize(W, H);
    port.camera.aspect = W / H;
    measure();
    dirty = true;
  }
  let dirty = true;
  addEventListener('resize', resize);
  new ResizeObserver(() => { measure(); dirty = true; }).observe(document.body);

  // Hub labels that resolve in like a decoder
  const tagsEl = els.tags;
  const GLYPHS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
  const tags = hubs.map(h => {
    const el = document.createElement('span');
    el.className = 'tag';
    el.dataset.id = h.id;
    el.innerHTML = `<b></b><i></i>`;
    tagsEl?.append(el);
    return { h, el, code: el.querySelector('b'), city: el.querySelector('i'), on: false, t: 0, v: vec(h.lat, h.lon, 1.006) };
  });
  const portTag = document.createElement('span');
  portTag.className = 'tag tag-box';
  portTag.innerHTML = '<b>MRDU 482719 3</b><i>Loaded for Rotterdam</i>';
  tagsEl?.append(portTag);
  let onTag = null;
  tagsEl?.addEventListener('click', e => { const t = e.target.closest('.tag[data-id]'); if (t && onTag) onTag(t.dataset.id); });

  /* ---------- State from the page ---------- */
  const state = { hub: 'SIN', service: null, track: null, quote: null };
  const routes = { track: null, quote: null };
  let routeShown = null;

  function buildRoute(legs, colorMode) {
    const paths = legs.map(([a, b, mode]) => lanePath(a, b, mode, mode === 'air' ? 120 : 220).pts);
    const all = [];
    paths.forEach((p, k) => (k ? p.slice(1) : p).forEach(q => all.push(q)));
    const at = sampler(all);
    const mid = V();
    all.forEach(q => mid.add(V(q[0], q[1], q[2])));
    mid.normalize();
    let ang = 0;
    all.forEach(q => { ang = Math.max(ang, mid.angleTo(V(q[0], q[1], q[2]))); });
    const stops = [legs[0][0], ...legs.map(l => l[1])];
    return { paths, all, at, mid, ang, color: MODE_RGB[colorMode] || MODE_RGB.sea, stops };
  }

  /* ---------- Shots ---------- */
  const T1 = V(), T2 = V(), T3 = V(), NORTH = V(0, 1, 0);
  const ctx = { time: 0, portrait: false, intro: 1, mouse: { x: 0, y: 0 } };
  const laneFill = (P, f) => { lanes.forEach((l, i) => { const v = f(l, i); P.lane[i * 3] = v[0]; P.lane[i * 3 + 1] = v[1]; P.lane[i * 3 + 2] = v[2] ?? v[0]; }); };
  function base(P) {
    P.word = 0; P.dim = 1; P.lights = 1; P.clouds = 0.8; P.stars = 1; P.sats = 0.6; P.tracers = 1; P.atmo = 1; P.sunK = 1; P.beacons = 0.9; P.dots = 0.6;
    P.route = 0; P.port = 0; P.haze = 0; P.q = 0; P.comet = 0; P.beam = 0.16; P.bloom = 1;
    P.labels = null; P.cities = false; P.focus = null; P.routeKey = null; P.head = 0; P.now = 0; P.tags = true; P.target.set(0, 0, 0);
  }
  function orbit(P, lat, lon, cx, cy, rad, fov, sun) {
    P.dir.set(...toXYZ(lat, lon, 1));
    P.r = 1 / Math.sin(Math.atan(rad * Math.tan((fov * DEG) / 2)));
    P.target.set(0, 0, 0);
    P.up.copy(NORTH).addScaledVector(P.dir, -P.dir.y).normalize();
    P.tx = cx; P.ty = cy; P.fov = fov; P.sun.set(sun[0], sun[1], sun[2]).normalize();
  }
  const all = l => [1, 0.4, 1];
  const touches = ids => l => (ids.includes(l[0]) || ids.includes(l[1]) ? [1, 1, 1] : [0.12, 0, 0.06]);
  const SUN_SIDE = [0.78, 0.34, 0.5];

  const SHOTS = {
    hero(P, p) {
      base(P);
      const pt = ctx.portrait, drift = Math.sin(ctx.time * 0.04) * 2.5 + ctx.mouse.x * 1.2;
      orbit(P, 6 + ctx.mouse.y * 0.8, 88 + drift + p * 8, pt ? 0 : 0.04, (pt ? -1.12 : -1.98) + p * 0.12, (pt ? 1.24 : 2.2) * (1 + p * 0.04), pt ? 44 : 34, [0.62, 0.42, -0.66]);
      if (ctx.intro < 1) {
        const far = makePoseCache.far;
        base(far);
        orbit(far, 4, 62, pt ? 0 : 0.04, pt ? -0.1 : 0.0, pt ? 0.42 : 0.5, pt ? 44 : 34, [0.62, 0.42, -0.66]);
        far.lane.set(P.lane);
        const k = easeInOut(ctx.intro);
        const keep = copyPose(makePoseCache.tmp, P);
        copyPose(P, far); blendPose(P, keep, k);
      }
      P.word = smooth(0.35, 1, ctx.intro) * (1 - p * 0.6);
      P.dots = 0.35; P.sats = 0.8; P.beacons = 0.7; P.bloom = 0.72;
      laneFill(P, () => [0.6, 0.3, 1]);
    },
    network(P, p) {
      base(P);
      const pt = ctx.portrait;
      orbit(P, 18, 48 + p * 62, pt ? 0 : 0.3, pt ? -0.45 : -0.02, pt ? 0.6 : 0.86, pt ? 44 : 34, SUN_SIDE);
      P.sats = 1; laneFill(P, all); P.labels = hubs.map(h => h.id);
    },
    asia(P, p) { region(P, p, ASIA, 12, 104, 1.22); },
    europe(P, p) { region(P, p, EUROPE, 24, 26, 1.12); },
    americas(P, p) { region(P, p, AMERICAS, 8, -80, 1.08); },
    explorer(P) {
      base(P);
      const h = byId[state.hub] || byId.SIN, pt = ctx.portrait;
      orbit(P, Math.max(-35, Math.min(42, h.lat)) * 0.85, h.lon - (pt ? 0 : 10), pt ? 0 : 0.42, pt ? -0.42 : 0, pt ? 0.6 : 0.9, pt ? 44 : 34, SUN_SIDE);
      laneFill(P, l => (l[0] === h.id || l[1] === h.id ? [1, 1, 1] : [0.2, 0.05, 0.25]));
      P.labels = hubs.map(x => x.id); P.cities = false; P.focus = new Set([h.id]); P.beam = 0.2;
    },
    port(P, p) {
      base(P);
      const ctg = byId.CTG;
      const d = smooth(0, 0.3, p);
      const pt = ctx.portrait;
      orbit(P, lerp(4, 18.5, d), ctg.lon + lerp(-14, 0, d), lerp(pt ? 0 : 0.2, 0, d), lerp(pt ? -0.3 : 0, 0, d), 0.9, pt ? 44 : 34, [0.7, 0.24, -0.66]);
      P.r = lerp(2.6, 1.2, easeInOut(d));
      P.target.copy(vec(ctg.lat, ctg.lon, 1)).multiplyScalar(easeInOut(d));
      P.fov = lerp(pt ? 44 : 34, 52, d);
      P.up.copy(NORTH).addScaledVector(P.dir, -P.dir.y).normalize();
      laneFill(P, l => (l[0] === 'CTG' || l[1] === 'CTG' ? [1, 1, 1] : [0.15, 0, 0.1]));
      P.focus = new Set(['CTG']); P.beam = 0.3; P.labels = ['CTG']; P.cities = true;
      P.comet = smooth(0.08, 0.14, p) * (1 - smooth(0.27, 0.3, p));
      P.haze = Math.max(smooth(0.17, 0.29, p) * (1 - smooth(0.3, 0.37, p)), smooth(0.9, 0.945, p) * (1 - smooth(0.955, 1, p)));
      P.port = p >= 0.29 && p < 0.95 ? 1 : 0;
      P.q = clamp01((p - 0.3) / 0.6);
      P.dots = lerp(0.6, 0, d); P.clouds = lerp(0.8, 1, d);
      if (p >= 0.95) {
        // hand back to orbit over the Bay of Bengal, lined up with the tracking chapter
        orbit(P, 14, 82, pt ? 0 : 0.2, pt ? -0.3 : -0.05, pt ? 0.62 : 0.95, pt ? 44 : 34, SUN_SIDE);
        P.comet = 0; P.labels = ['CTG', 'RTM']; P.focus = null;
      }
    },
    track(P, p) {
      base(P);
      const R = routes.track, pt = ctx.portrait;
      if (!R) { orbit(P, 20, 60, 0.3, 0, 0.9, 34, SUN_SIDE); laneFill(P, all); return; }
      const ov = makePoseCache.ov;
      base(ov);
      const mlat = Math.asin(R.mid.y) / DEG, mlon = Math.atan2(R.mid.x, R.mid.z) / DEG;
      orbit(ov, mlat, mlon, pt ? 0 : 0.2, pt ? -0.3 : -0.05, pt ? 0.62 : Math.min(1.1, 0.72 / Math.max(Math.sin(Math.min(R.ang, 1.4)), 0.4)), pt ? 44 : 34, SUN_SIDE);
      const f = clamp01((p - 0.08) / 0.82);
      const m = T1.set(...R.at(f)), ah = T2.set(...R.at(Math.min(1, f + 0.012))), bh = T3.set(...R.at(Math.max(0, f - 0.012)));
      const heading = ah.sub(bh).normalize();
      const up = m.clone().normalize();
      const pos = m.clone().addScaledVector(up, pt ? 0.6 : 0.5).addScaledVector(heading, pt ? -0.55 : -0.62);
      P.dir.copy(pos).normalize(); P.r = pos.length();
      P.target.copy(m).addScaledVector(heading, 0.3);
      P.up.copy(up); P.tx = pt ? 0 : 0.3; P.ty = pt ? -0.2 : 0.05; P.fov = pt ? 50 : 42;
      P.sun.set(0.7, 0.45, -0.55).normalize();
      const w = smooth(0.0, 0.1, p) * (1 - smooth(0.92, 1, p));
      const keep = copyPose(makePoseCache.tmp, P);
      copyPose(P, ov); blendPose(P, keep, w);
      laneFill(P, () => [0.16, 0, 0.12]);
      P.route = 1; P.routeKey = 'track'; P.head = f; P.now = state.track ? state.track.s.progress : 0;
      P.labels = R.stops; P.cities = true; P.dots = 0.45; P.tracers = 0.6;
    },
    services(P, p) {
      base(P);
      const pt = ctx.portrait;
      orbit(P, 22, 40 + p * 50, pt ? 0 : 0.45, pt ? -0.45 : 0, pt ? 0.58 : 0.92, pt ? 44 : 34, SUN_SIDE);
      const mode = { sea: 'sea', air: 'air', road: 'land' }[state.service];
      laneFill(P, l => (!mode ? [0.45, 0.3, 1] : l[2] === mode ? [1, 1, 1] : [0.08, 0, 0]));
      P.focus = state.service === 'warehousing' || state.service === 'customs' ? new Set(hubs.filter(h => h.services.includes(state.service === 'warehousing' ? 'Warehousing' : 'Customs')).map(h => h.id)) : null;
      P.beam = 0.08; P.dim = 0.85;
    },
    perf(P, p) {
      base(P);
      const pt = ctx.portrait;
      orbit(P, 26, 86 + p * 22, 0, pt ? -1.5 : -1.72, pt ? 1.3 : 1.85, pt ? 44 : 34, [0.06, 0.3, -0.95]);
      laneFill(P, () => [0.4, 0.2, 0.6]); P.lights = 1.5; P.dots = 0.25; P.sats = 0.9; P.clouds = 0.6;
    },
    industries(P, p) {
      base(P);
      const pt = ctx.portrait;
      orbit(P, -6, 20 + p * 30, pt ? 0 : 0.72, pt ? -0.6 : 0.05, pt ? 0.55 : 0.95, pt ? 44 : 34, SUN_SIDE);
      laneFill(P, () => [0.4, 0.2, 0.8]); P.dim = 0.75;
    },
    quote(P, p) {
      base(P);
      const R = routes.quote, pt = ctx.portrait;
      if (!R) { orbit(P, 20, 60, pt ? 0 : -0.48, 0, 0.8, 34, SUN_SIDE); laneFill(P, () => [0.3, 0, 0.3]); return; }
      const mlat = Math.asin(R.mid.y) / DEG, mlon = Math.atan2(R.mid.x, R.mid.z) / DEG;
      const fit = Math.min(1.25, Math.max(0.7, 0.66 / Math.max(Math.sin(Math.min(R.ang, Math.PI / 2)), 0.3)));
      orbit(P, mlat + (p - 0.5) * 4, mlon + (p - 0.5) * 8, pt ? 0 : -0.46, pt ? 0.38 : -0.08, pt ? Math.min(fit, 0.55) : fit, pt ? 44 : 34, SUN_SIDE);
      laneFill(P, () => [0.12, 0, 0.12]);
      P.route = 1; P.routeKey = 'quote'; P.head = 1; P.now = 1; P.labels = R.stops; P.cities = true; P.focus = new Set(R.stops); P.beam = 0.12; P.tracers = 0.5;
    },
    careers(P, p) {
      base(P);
      const pt = ctx.portrait;
      orbit(P, 18, -40 + p * 60, pt ? 0 : 0.48, pt ? -0.55 : -0.35, pt ? 0.42 : 0.55, pt ? 44 : 34, [0.9, 0.3, 0.3]);
      laneFill(P, all); P.sats = 1;
    },
  };
  function region(P, p, ids, lat, lon, rad) {
    base(P);
    const pt = ctx.portrait;
    orbit(P, lat, lon + (p - 0.5) * 16, pt ? 0 : 0.3, pt ? -0.42 : -0.02, pt ? 0.72 : rad, pt ? 44 : 34, SUN_SIDE);
    laneFill(P, touches(ids)); P.labels = ids; P.cities = true; P.focus = new Set(ids); P.beam = 0.1;
  }
  const makePoseCache = { far: makePose(L), tmp: makePose(L), ov: makePose(L) };

  /* ---------- Director ---------- */
  const cur = makePose(L);
  let sY = scrollY, lastShot = null, introT = reduced ? 1 : 0, introOn = false;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => { mouse.tx = (e.clientX / innerWidth) * 2 - 1; mouse.ty = -((e.clientY / innerHeight) * 2 - 1); }, { passive: true });
  addEventListener('scroll', () => { dirty = true; }, { passive: true });

  function direct(y) {
    const n = sections.length;
    let k = 0;
    for (let i = 0; i < n; i++) {
      const s = sections[i];
      s.a = i === 0 ? 1 : reduced ? (y >= s.top - vh * 0.5 ? 1 : 0) : smooth(s.top - vh * 0.85, s.top - vh * 0.18, y);
      s.p = reduced ? 0.6 : s.pin ? clamp01((y - s.top) / Math.max(1, s.h - vh)) : clamp01((y - s.top + vh) / (s.h + vh));
      if (s.a >= 1) k = i;
    }
    if (reduced) { const s = sections[k]; if (s.shot === 'port') s.p = 0.78; if (s.shot === 'track') s.p = 0.5; }
    SHOTS[sections[k].shot](sections[k].pose, sections[k].p);
    copyPose(cur, sections[k].pose);
    let dom = k;
    for (let i = k + 1; i < n; i++) {
      const s = sections[i];
      if (s.a <= 0) break;
      SHOTS[s.shot](s.pose, s.p);
      blendPose(cur, s.pose, s.a);
      if (s.a > 0.5) dom = i;
    }
    return dom;
  }

  const tmpM = new THREE.Matrix4(), RIGHT = V(), UPV = V(), BACK = V(), SUNW = V(), PV = V();
  function applyCamera(P) {
    camera.fov = P.fov; camera.aspect = W / H; camera.updateProjectionMatrix();
    const e = camera.projectionMatrix.elements;
    e[8] -= P.tx + mouse.x * 0.012; e[9] -= P.ty + mouse.y * 0.01;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.position.copy(P.dir).multiplyScalar(P.r);
    camera.up.copy(P.up);
    camera.lookAt(P.target);
    camera.updateMatrixWorld();
    tmpM.extractRotation(camera.matrixWorld);
    RIGHT.setFromMatrixColumn(tmpM, 0); UPV.setFromMatrixColumn(tmpM, 1); BACK.setFromMatrixColumn(tmpM, 2);
    SUNW.set(0, 0, 0).addScaledVector(RIGHT, P.sun.x).addScaledVector(UPV, P.sun.y).addScaledVector(BACK, P.sun.z).normalize();
  }

  function placeWord(P) {
    const pt = ctx.portrait;
    const d = 9, hh = d * Math.tan((P.fov * DEG) / 2), hw = hh * (W / H);
    const ndcW = pt ? 1.9 : 1.86, cyN = pt ? 0.5 : 0.36;
    const w = ndcW * hw;
    word.scale.set(w, w, 1);
    word.position.set((0 - P.tx) * hw, (cyN - P.ty) * hh, -d);
    wordMat.opacity = P.word * 0.95;
    word.visible = P.word > 0.003;
  }

  function scramble(t, text, k) {
    let s = '';
    for (let i = 0; i < text.length; i++) s += i < k * text.length || text[i] === ' ' ? text[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    return s;
  }

  function updateTags(P, show) {
    const set = show && P.tags && P.labels ? new Set(P.labels) : null;
    const camDir = PV.copy(camera.position).normalize();
    for (const t of tags) {
      let vis = false;
      if (set && set.has(t.h.id)) {
        const facing = t.v.clone().normalize().dot(camDir);
        const camToP = t.v.clone().sub(camera.position);
        const occl = t.v.clone().normalize().dot(camToP.normalize()) < -0.08;
        if (occl && facing > -0.2) {
          T1.copy(t.v).project(camera);
          if (Math.abs(T1.x) < 1.05 && Math.abs(T1.y) < 1.05 && T1.z < 1) {
            vis = true;
            t.el.style.transform = `translate3d(${((T1.x + 1) / 2) * W}px, ${((1 - T1.y) / 2) * H}px, 0)`;
          }
        }
      }
      if (vis && !t.on) { t.on = true; t.t = 0; t.el.classList.add('is-on'); }
      if (!vis && t.on) { t.on = false; t.el.classList.remove('is-on'); }
      t.el.classList.toggle('is-focus', !!(P.focus && P.focus.has(t.h.id)));
      t.el.classList.toggle('show-city', !!P.cities || !!(P.focus && P.focus.has(t.h.id)));
      if (t.on && t.t < 1) {
        t.t = Math.min(1, t.t + 0.05);
        t.code.textContent = scramble(0, t.h.id, t.t);
        t.city.textContent = scramble(0, t.h.city, t.t * 1.2 - 0.2);
      }
    }
    tagsEl?.classList.toggle('is-live', !!(lastShot === 'explorer' || lastShot === 'network'));
  }

  // HUD
  const hud = els.hud;
  const hudLat = hud?.querySelector('[data-hud="lat"]'), hudLon = hud?.querySelector('[data-hud="lon"]'), hudAlt = hud?.querySelector('[data-hud="alt"]'), hudUtc = hud?.querySelector('[data-hud="utc"]');
  const rail = hud ? [...hud.querySelectorAll('[data-rail]')] : [];
  const live = { sea: document.querySelector('[data-live="sea"]'), air: document.querySelector('[data-live="air"]'), land: document.querySelector('[data-live="land"]') };
  let hudT = 0;
  function updateHud(dt, dom) {
    hudT += dt;
    if (hudT < 0.12) return;
    hudT = 0;
    if (hud) {
      const p = camera.position, r = p.length();
      const lat = Math.asin(p.y / r) / DEG, lon = Math.atan2(p.x, p.z) / DEG;
      const portOn = cur.port >= 0.5;
      hudLat.textContent = portOn ? '22.31 N' : `${Math.abs(lat).toFixed(2).padStart(5, '0')} ${lat >= 0 ? 'N' : 'S'}`;
      hudLon.textContent = portOn ? '091.80 E' : `${Math.abs(lon).toFixed(2).padStart(6, '0')} ${lon >= 0 ? 'E' : 'W'}`;
      hudAlt.textContent = portOn ? `${Math.max(0, Math.round(port.camera.position.y))} m` : `${Math.round((r - 1) * 6371).toLocaleString('en-GB')} km`;
      hudUtc.textContent = new Date().toISOString().slice(11, 19);
      const ch = sections[dom].chapter;
      rail.forEach(li => li.classList.toggle('is-on', li.dataset.rail === ch));
    }
    if (live.sea) {
      const c = earth.counts();
      live.sea.textContent = (1180 + c.sea * 3).toLocaleString('en-GB');
      live.air.textContent = String(64 + c.air);
      live.land.textContent = String(12 + c.land);
    }
  }

  // Scrubbed tracking readout
  const scrub = els.scrub;
  const sc = scrub ? { fill: scrub.querySelector('[data-scrub-fill]'), head: scrub.querySelector('[data-scrub-head]'), now: scrub.querySelector('[data-scrub-now]'), ticks: scrub.querySelector('[data-scrub-ticks]'), title: scrub.querySelector('[data-scrub-title]'), meta: scrub.querySelector('[data-scrub-meta]'), state: scrub.querySelector('[data-scrub-state]'), code: scrub.querySelector('[data-scrub-code]') } : null;
  let scrubIdx = -2;
  function updateScrub(f) {
    const T = state.track;
    if (!sc || !T) return;
    sc.fill.style.transform = `scaleX(${Math.min(f, T.s.progress)})`;
    sc.head.style.left = `${f * 100}%`;
    let idx = -1;
    T.fr.forEach((x, i) => { if (x <= f + 1e-4) idx = i; });
    if (idx !== scrubIdx) {
      scrubIdx = idx;
      const e = T.s.events[Math.max(0, idx)];
      const planned = e[0] > 0;
      sc.title.textContent = idx < 0 ? 'Departure' : e[1];
      sc.meta.textContent = `${e[2]}, ${T.fmt(e)}`;
      sc.state.textContent = idx < 0 ? 'Ready' : planned ? 'Planned' : 'Logged';
      sc.state.className = `scrub-state ${planned ? 'is-plan' : 'is-done'}`;
      [...sc.ticks.children].forEach((t, i) => t.classList.toggle('is-past', i <= idx));
    }
  }

  // Pinned chapter beats
  function updateBeats() {
    for (const s of sections) {
      if (!s.beats.length) continue;
      for (const b of s.beats) {
        const on = reduced || (s.p >= b.r[0] && s.p < b.r[1]);
        if (on !== b.on) { b.on = on; b.el.classList.toggle('is-on', on); }
      }
    }
  }

  /* ---------- Frame ---------- */
  let last = performance.now(), time = 8, slow = 0, frames = 0;
  const res = new THREE.Vector2();
  const COMET_H = V(), COMET_T = V();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduced) time += dt;
    if (introOn && introT < 1) { introT = Math.min(1, introT + dt / 2.2); dirty = true; }
    sY = reduced ? scrollY : sY + (scrollY - sY) * (1 - Math.exp(-dt * 7));
    mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-dt * 3)); mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-dt * 3));
    ctx.time = time; ctx.portrait = W / H < 0.9; ctx.intro = introT; ctx.mouse = mouse;
    const dom = direct(sY);
    const domShot = sections[dom].shot;
    lastShot = domShot;
    const P = cur;
    updateBeats();

    // route geometry follows the chapter that owns it
    if (P.routeKey && P.routeKey !== routeShown && routes[P.routeKey]) {
      routeShown = P.routeKey;
      const R = routes[routeShown];
      earth.setRoute(R.paths, R.color);
    }

    const portOn = P.port >= 0.5;
    res.set(W, H);
    if (portOn) {
      port.update(dt, time, P.q, mouse, ctx.portrait);
      renderPass.scene = port.scene; renderPass.camera = port.camera;
      if (bloom) { bloom.strength = 0.55; bloom.threshold = 0.7; }
    } else {
      applyCamera(P);
      earth.setSun(SUNW);
      earth.setDim(P.dim); earth.setLights(P.lights); earth.setClouds(P.clouds); earth.setStars(P.stars); earth.setSats(P.sats);
      earth.setTracerAlpha(P.tracers); earth.setAtmo(P.atmo); earth.setSunK(P.sunK); earth.setBeaconAlpha(P.beacons); earth.setDots(P.dots);
      earth.setBeamHeight(P.beam);
      earth.setHubFocus(P.focus || new Set());
      earth.setLaneTargets(l => [P.lane[l.i * 3], P.lane[l.i * 3 + 1], P.lane[l.i * 3 + 2]]);
      earth.setLaneDraw((l, i) => clamp01(introT * 1.7 - (i / L) * 0.7));
      earth.routeMat.uniforms.uAlpha.value = P.route;
      earth.routeMat.uniforms.uHead.value = P.head;
      earth.routeMat.uniforms.uNow.value = P.now;
      earth.route.visible = P.route > 0.01 && !!routeShown;
      // marks: tracked box and stops
      const marks = [];
      if (P.route > 0.05 && routeShown && routes[routeShown]) {
        const R = routes[routeShown];
        R.stops.forEach(id => { const h = byId[id]; marks.push({ p: toXYZ(h.lat, h.lon, 1.005), sel: 0.4, color: [1, 1, 1], size: 0.8 }); });
        if (routeShown === 'track') marks.push({ p: R.at(P.head), sel: 1, color: [1, 0.9, 0.8], size: 1.1 });
      }
      earth.setMarks(marks);
      if (domShot === 'track') updateScrub(P.head);
      // the falling container
      if (P.comet > 0.001) {
        const ctg = vec(byId.CTG.lat, byId.CTG.lon, 1);
        const s = sections.find(x => x.shot === 'port');
        const k = smooth(0.1, 0.29, s ? s.p : 0);
        COMET_H.copy(ctg).multiplyScalar(lerp(1.7, 1.02, k * k));
        COMET_T.copy(ctg).multiplyScalar(lerp(1.7, 1.02, k * k) + 0.05 + 0.08 * (1 - k));
        earth.setComet(COMET_H, COMET_T, P.comet * 1.6);
      } else earth.setComet(COMET_H, COMET_T, 0);
      earth.update(dt, time, camera, res, renderer.getPixelRatio());
      placeWord(P);
      dust.material.uniforms.uTime.value = time;
      dust.material.uniforms.uMouse.value.set(mouse.x, mouse.y);
      dust.material.uniforms.uPx.value = renderer.getPixelRatio();
      dust.material.uniforms.uTan.value = Math.tan((P.fov * DEG) / 2);
      dust.material.uniforms.uAsp.value = W / H;
      dust.material.uniforms.uK.value = 1 - P.haze;
      renderPass.scene = scene; renderPass.camera = camera;
      if (bloom) { bloom.strength = 0.85 * P.bloom; bloom.threshold = 0.62; }
    }
    composer.render(dt);

    if (els.haze) els.haze.style.opacity = P.haze.toFixed(3);
    updateTags(P, !portOn && P.haze < 0.5);
    if (portOn && P.q > 0.52 && P.haze < 0.4) {
      T1.copy(port.tag()).project(port.camera);
      portTag.style.transform = `translate3d(${((T1.x + 1) / 2) * W}px, ${((1 - T1.y) / 2) * H}px, 0)`;
      portTag.classList.add('is-on', 'is-focus', 'show-city');
    } else portTag.classList.remove('is-on');
    updateHud(dt, dom);

    // keep phones and older GPUs smooth: step the resolution down if frames run long
    frames++;
    if (!reduced && frames > 30) {
      slow = dt > 0.024 ? slow + dt : Math.max(0, slow - dt * 0.5);
      if (slow > 1.5 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); renderer.setPixelRatio(dpr); composer.setPixelRatio(dpr); composer.setSize(W, H); slow = 0; }
    }
    dirty = false;
  }

  let running = false, raf = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (reduced && !dirty && introT >= 1) return;
    frame(now);
  }

  resize();
  onStep('Warming up the shaders', 0.93);
  ctx.portrait = W / H < 0.9;
  try {
    direct(scrollY); applyCamera(cur);
    await renderer.compileAsync(scene, camera);
    await renderer.compileAsync(port.scene, port.camera);
  } catch {}
  // draw both worlds once so every pass and material is ready before the curtain lifts
  port.update(0.016, time, 0.6, mouse, ctx.portrait);
  renderPass.scene = port.scene; renderPass.camera = port.camera; composer.render(0.016);
  frame(performance.now());
  await new Promise(r => requestAnimationFrame(() => r()));
  onStep('First light', 1);

  const api = {
    renderer,
    start() { if (running) return; running = true; introOn = true; last = performance.now(); raf = requestAnimationFrame(loop); },
    skipIntro() { introT = 1; },
    setHub(id) { state.hub = id; dirty = true; },
    setService(m) { state.service = m; earth.setModeFilter({ sea: 'sea', air: 'air', road: 'land' }[m] || null); dirty = true; },
    setTrack(s, code, fmtEvent) {
      const hmin = s.events[0][0], hmax = Math.max(1, s.events[s.events.length - 1][0]);
      const fr = s.events.map(e => (e[0] <= 0 ? s.progress * ((e[0] - hmin) / Math.max(1, -hmin)) : s.progress + (1 - s.progress) * (e[0] / hmax)));
      const legs = s.legs.map(([a, b]) => { const l = lanes.find(x => (x[0] === a && x[1] === b) || (x[0] === b && x[1] === a)); return [a, b, l ? l[2] : 'sea']; });
      routes.track = buildRoute(legs, 'sea');
      state.track = { s, code, fr, fmt: fmtEvent };
      if (routeShown === 'track') routeShown = null;
      if (sc) {
        sc.code.textContent = code;
        sc.ticks.innerHTML = fr.map((x, i) => `<i style="left:${(x * 100).toFixed(2)}%" class="${s.events[i][0] > 0 ? 'is-plan' : ''}"></i>`).join('');
        sc.now.style.left = `${s.progress * 100}%`;
        scrubIdx = -2;
      }
      dirty = true;
    },
    setQuote(q) {
      if (!q) { routes.quote = null; if (routeShown === 'quote') { routeShown = null; earth.route.visible = false; } dirty = true; return; }
      const legs = q.legs.map(l => [l.a, l.b, l.mode === 'road' ? 'land' : l.mode]);
      routes.quote = buildRoute(legs, legs[0][2]);
      if (routeShown === 'quote') routeShown = null;
      dirty = true;
    },
    onTag(fn) { onTag = fn; },
    measure() { measure(); dirty = true; },
  };
  return api;
}
