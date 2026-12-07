// The scroll film. A white massing model on a table dissolves into Terra Habitat at Alder Wharf,
// then one day passes, dawn to blue hour, while a single director maps smoothed scroll progress
// to the camera, the sun, the facade cutaway, a floor plan rising from its slab and the map pins.
import * as THREE from './vendor/three.min.js';
import { RoomEnvironment, EffectComposer, RenderPass, UnrealBloomPass, OutputPass } from './vendor/three.min.js';
import { LEVELS, SLAB_T, HALF_DEPTH, getUnit, TYPE_GROUPS, typeKey } from './data/units.js';
import { roomsFor } from './plan.js';
import { makeMaterials, buildLandscape, buildStorey, buildRoof, seeded } from './scene.js';

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;
const C = (h) => new THREE.Color(h);

// ---------------------------------------------------------------- shared shader state
const U = {
  uTime: { value: 0 }, uClay: { value: 1 }, uReveal: { value: 0 }, uNight: { value: 0 }, uWind: { value: 1 },
  uEdge: { value: 2.2 }, uEdgeCol: { value: C(0xffc58a) },
};

const NOISE = /* glsl */`
float fHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float fNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(fHash(i), fHash(i + vec3(1, 0, 0)), f.x), mix(fHash(i + vec3(0, 1, 0)), fHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(fHash(i + vec3(0, 0, 1)), fHash(i + vec3(1, 0, 1)), f.x), mix(fHash(i + vec3(0, 1, 1)), fHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`;

function patchVertex(v, full) {
  v = v.replace('#include <common>', `#include <common>
uniform float uTime; uniform float uReveal; uniform float uWind;
${full ? 'varying vec3 vFW; varying vec3 vFN;' : ''}`);
  v = v.replace('#include <begin_vertex>', `#include <begin_vertex>
#if defined(F_GROW) || defined(F_GROW_Y) || defined(F_SWAY)
  #ifdef USE_INSTANCING
    vec3 fOrg = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  #else
    vec3 fOrg = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  #endif
#endif
#if defined(F_GROW) || defined(F_GROW_Y)
  float fg = smoothstep(length(fOrg.xz) - 4.0, length(fOrg.xz) + 30.0, uReveal);
  #ifdef F_GROW_Y
    transformed.y = transformed.y * max(fg, 0.0001) - (1.0 - fg) * 6.0;
  #else
    transformed *= max(fg, 0.0001);
  #endif
#endif
#ifdef F_SWAY
  float fw = max(transformed.y + 1.0, 0.0) * F_SWAY * uWind;
  float fph = fOrg.x * 0.11 + fOrg.z * 0.07;
  transformed.x += (sin(uTime * 1.3 + fph) + 0.45 * sin(uTime * 2.9 + fph * 2.3)) * fw;
  transformed.z += cos(uTime * 1.05 + fph * 1.4) * fw * 0.6;
#endif`);
  if (full) {
    v = v.replace('#include <project_vertex>', `#include <project_vertex>
  vec4 fWP = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    fWP = instanceMatrix * fWP;
    vFN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
  #else
    vFN = normalize(mat3(modelMatrix) * objectNormal);
  #endif
  vFW = (modelMatrix * fWP).xyz;`);
  }
  return v;
}

function patchFragment(f) {
  f = f.replace('#include <common>', `#include <common>
uniform float uTime; uniform float uClay; uniform float uReveal; uniform float uNight; uniform float uEdge;
uniform vec3 uClayC; uniform float uClayA; uniform vec3 uEdgeCol;
varying vec3 vFW; varying vec3 vFN;
${NOISE}`);
  f = f.replace('#include <color_fragment>', `#include <color_fragment>
  float fEdge = 0.0;
  #ifdef F_CLAY
    float fS = mix(-3.0, 40.0, 1.0 - uClay);
    float fH = vFW.y + (fNoise(vFW * 0.45) - 0.5) * 2.6;
    float fK = smoothstep(fS - 0.2, fS + 0.2, fH);
    diffuseColor.rgb = mix(diffuseColor.rgb, uClayC, fK);
    diffuseColor.a = mix(diffuseColor.a, uClayA, fK);
    fEdge = (1.0 - smoothstep(0.0, 0.3, abs(fH - fS))) * step(0.002, uClay) * step(uClay, 0.998);
  #endif
  #ifdef F_DISCARD
    float fR = length(vFW.xz) + (fNoise(vFW * 0.045) - 0.5) * 40.0;
    if (fR > uReveal) discard;
    fEdge += (1.0 - smoothstep(0.0, 2.2, uReveal - fR)) * step(uReveal, 1500.0);
  #endif
  #ifdef F_WINDOWS
    float fWin = 0.0;
    if (abs(vFN.y) < 0.5 && vFW.y > 1.6) {
      float fA = abs(vFN.x) > 0.5 ? vFW.z : vFW.x;
      vec2 fc = vec2(fract(fA / 2.8), fract(vFW.y / 3.3));
      vec2 fcell = vec2(floor(fA / 2.8), floor(vFW.y / 3.3));
      fWin = step(0.2, fc.x) * step(fc.x, 0.8) * step(0.3, fc.y) * step(fc.y, 0.8);
      diffuseColor.rgb *= 1.0 - fWin * 0.2;
      fWin *= step(0.6, fHash(vec3(fcell, floor(vFW.x * 0.03) * 13.0 + floor(vFW.z * 0.03))));
      fWin = mix(fWin, 0.015, smoothstep(200.0, 520.0, length(cameraPosition - vFW)));
    }
  #endif`);
  f = f.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  #ifdef F_CLAY
    totalEmissiveRadiance *= 1.0 - fK;
  #endif
  #ifdef F_WINDOWS
    totalEmissiveRadiance += vec3(1.0, 0.66, 0.36) * fWin * uNight * 2.4;
  #endif
  totalEmissiveRadiance += uEdgeCol * fEdge * uEdge;`);
  return f;
}

/** Adds the film behaviours to a standard material: clay sweep, radial reveal, growth, sway, lit windows. */
function filmify(mat, { clay = null, clayAlpha = 1, discard = false, grow = null, sway = 0, windows = false } = {}) {
  const defs = {};
  if (clay !== null) defs.F_CLAY = '';
  if (discard) defs.F_DISCARD = '';
  if (grow) defs[grow === 'y' ? 'F_GROW_Y' : 'F_GROW'] = '';
  if (sway) defs.F_SWAY = sway.toFixed(4);
  if (windows) defs.F_WINDOWS = '';
  mat.defines = Object.assign({}, mat.defines, defs);
  const uClayC = { value: C(clay ?? 0xffffff) }, uClayA = { value: clayAlpha };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { uClayC, uClayA });
    sh.vertexShader = patchVertex(sh.vertexShader, true);
    sh.fragmentShader = patchFragment(sh.fragmentShader);
  };
  if (grow || sway) {
    const depth = new THREE.MeshDepthMaterial();
    depth.defines = { ...defs };
    delete depth.defines.F_CLAY; delete depth.defines.F_DISCARD; delete depth.defines.F_WINDOWS;
    depth.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = patchVertex(sh.vertexShader, false); };
    mat.userData.depth = depth;
  }
  return mat;
}

// ---------------------------------------------------------------- time of day
// tod 0 = before sunrise, 0.08 dawn, 0.55 afternoon, 0.7 golden hour, 0.8 sunset, 0.88 blue hour
const TOD = [
  { t: 0.0, hor: 0xd6a08e, zen: 0x3c5583, sun: 0xff9f70, sunI: 0.8, sky: 0x8a95bd, gnd: 0x4b423f, hemiI: 0.55, night: 0.55, exp: 1.0, fog: 0.0013 },
  { t: 0.08, hor: 0xf2c3a2, zen: 0x6c8cbe, sun: 0xffc596, sunI: 2.4, sky: 0xaeb9d6, gnd: 0x6d6157, hemiI: 0.8, night: 0.12, exp: 0.95, fog: 0.0011 },
  { t: 0.3, hor: 0xdde5ea, zen: 0x6a98cf, sun: 0xfff3e2, sunI: 3.2, sky: 0xc5d6e8, gnd: 0x7d7466, hemiI: 1.0, night: 0, exp: 0.9, fog: 0.0008 },
  { t: 0.56, hor: 0xe8e3d8, zen: 0x76a0cf, sun: 0xffecd2, sunI: 3.1, sky: 0xcad4e0, gnd: 0x7d7466, hemiI: 0.95, night: 0, exp: 0.9, fog: 0.0008 },
  { t: 0.7, hor: 0xf4ad66, zen: 0x7b8fb8, sun: 0xff9542, sunI: 3.0, sky: 0xc4b6c2, gnd: 0x6b5848, hemiI: 0.72, night: 0.08, exp: 0.95, fog: 0.001 },
  { t: 0.79, hor: 0xe4714c, zen: 0x46558a, sun: 0xff6532, sunI: 1.4, sky: 0x8783a6, gnd: 0x463a35, hemiI: 0.55, night: 0.5, exp: 1.05, fog: 0.0012 },
  { t: 0.875, hor: 0x3f5389, zen: 0x131e46, sun: 0x7086cc, sunI: 0.45, sky: 0x4b5c93, gnd: 0x1b1c24, hemiI: 0.5, night: 1, exp: 1.25, fog: 0.0011 },
  { t: 1.0, hor: 0x26315d, zen: 0x0a1130, sun: 0x5868ad, sunI: 0.35, sky: 0x2d3969, gnd: 0x121318, hemiI: 0.38, night: 1, exp: 1.3, fog: 0.001 },
].map((k) => ({ ...k, hor: C(k.hor), zen: C(k.zen), sun: C(k.sun), sky: C(k.sky), gnd: C(k.gnd) }));

const STUDIO = {
  sun: C(0xfff3e6), sunI: 1.9, sky: C(0x9ea4a6), gnd: C(0x24221f), hemiI: 0.3, exp: 0.86,
  fog: C(0x1a1d1c), fogD: 0.0042, a: C(0x151817), b: C(0x2a2f2d),
  dir: new THREE.Vector3(-0.55, 0.95, 0.62).normalize(),
};

function sampleTod(t, out) {
  let i = 0;
  while (i < TOD.length - 2 && t > TOD[i + 1].t) i++;
  const a = TOD[i], b = TOD[i + 1];
  const k = clamp01((t - a.t) / (b.t - a.t));
  for (const key of ['hor', 'zen', 'sun', 'sky', 'gnd']) out[key].copy(a[key]).lerp(b[key], k);
  for (const key of ['sunI', 'hemiI', 'night', 'exp', 'fog']) out[key] = lerp(a[key], b[key], k);
  return out;
}
function sunDirection(t, out) {
  const a = Math.PI * (t / 0.8);
  return out.set(Math.cos(a) * 0.95, Math.sin(a) * 0.8 + 0.02, 0.38 + Math.sin(a) * 0.32).normalize();
}

// ---------------------------------------------------------------- director keys
// p is chapter progress: 0 hero, 1 model to city, 2 the day, 3 terraces, 4 cutaway, 5 one home, 6 neighbourhood
// t: camera target, r/phi/th: spherical camera around it, sx: where the subject sits (-left .. +right)
const KEYS = [
  { p: 0.0, t: [0, 10.5, 1], r: 128, phi: 1.2, th: 0.62, fov: 30, sx: 0.16, tod: 0.06, clay: 1, reveal: 0, studio: 1, word: 1, cut: 0, explode: 0, lift: 0, plan: 0, pins: 0 },
  { p: 0.5, t: [0, 10.5, 1], r: 140, phi: 1.17, th: 0.78, word: 0.5 },
  { p: 1.05, t: [0, 10, -6], r: 165, phi: 1.04, th: 0.95, fov: 32, sx: -0.12, clay: 0.42, reveal: 80, studio: 0.5, word: 0 },
  { p: 1.62, t: [0, 6, -14], r: 255, phi: 0.92, th: 1.18, fov: 34, sx: -0.14, tod: 0.085, clay: 0, reveal: 1600, studio: 0 },
  { p: 2.05, t: [0, 6, -22], r: 285, phi: 0.86, th: 1.8, sx: 0.16, tod: 0.16 },
  { p: 2.75, t: [0, 6, -22], r: 300, phi: 0.8, th: 2.55, sx: 0.16, tod: 0.58 },
  { p: 3.08, t: [3, 17, 5], r: 130, phi: 1.12, th: 0.55, fov: 36, sx: -0.14, tod: 0.67 },
  { p: 3.66, t: [5.5, 19.3, 10.4], r: 25, phi: 1.36, th: 0.32, fov: 42, sx: -0.12, tod: 0.725 },
  { p: 4.05, t: [0, 17, 0], r: 128, phi: 1.14, th: 0.86, fov: 34, sx: 0.15, tod: 0.84, cut: 0.05 },
  { p: 4.62, t: [0, 20.5, 0], r: 150, phi: 1.1, th: 1.02, sx: 0.15, tod: 0.875, cut: 1, explode: 1 },
  { p: 5.05, t: [6.5, 15, 4.2], r: 46, phi: 0.62, th: 0.32, fov: 38, sx: 0.17, tod: 0.9, cut: 1, explode: 0, lift: 1, plan: 0.12 },
  { p: 5.66, t: [6.5, 15, 4.2], r: 38, phi: 0.5, th: 0.58, sx: 0.17, plan: 1 },
  { p: 6.05, t: [-26, 0, -8], r: 900, phi: 0.44, th: 0.07, fov: 34, sx: 0.25, tod: 0.87, cut: 0, explode: 0, lift: 0, plan: 0, pins: 1 },
  { p: 6.95, t: [-26, 0, -8], r: 940, phi: 0.38, th: -0.04, sx: 0.25, tod: 0.93, pins: 1 },
];
const FIELDS = ['r', 'phi', 'th', 'fov', 'sx', 'tod', 'clay', 'reveal', 'studio', 'word', 'cut', 'explode', 'lift', 'plan', 'pins'];
for (let i = 1; i < KEYS.length; i++) {
  for (const f of FIELDS) if (KEYS[i][f] === undefined) KEYS[i][f] = KEYS[i - 1][f];
  if (!KEYS[i].t) KEYS[i].t = KEYS[i - 1].t;
}
/** representative still frame for each chapter (reduced motion) */
export const CHAPTER_REST = [0, 1.62, 2.4, 3.66, 4.62, 5.66, 6.5];

// neighbourhood pins: matches the walking list on the page
const PINS = [
  { name: 'Alder Park', min: 2, x: 20, z: 150 },
  { name: 'Riverside cycle path', min: 1, x: -60, z: -44 },
  { name: 'Wharf Lane', min: 4, x: 120, z: 4 },
  { name: 'Alder Primary School', min: 5, x: -244, z: 112 },
  { name: 'Mill Square market', min: 6, x: -160, z: -6 },
  { name: 'Northbank station', min: 7, x: 196, z: -160 },
];

const TYPE_COLOURS = Object.fromEntries(TYPE_GROUPS.map((g) => [g.key, g.colour]));

const RIVER = { z0: -110, z1: -48, y: -0.85 };

// ---------------------------------------------------------------- the world
function groundTexture(maxAniso) {
  const S = 2048, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d');
  const W = (v) => ((v + 800) / 1600) * S;
  const L = (v) => (v / 1600) * S;
  const rect = (x0, z0, x1, z1, fill) => { g.fillStyle = fill; g.fillRect(W(x0), W(z0), L(x1 - x0), L(z1 - z0)); };
  rect(-800, -800, 800, 800, '#b3ada3');
  const rnd = seeded(91);
  for (let i = 0; i < 2600; i++) { // paving variation
    g.fillStyle = `rgba(${rnd() < 0.5 ? '255,250,240' : '60,55,50'},${0.03 + rnd() * 0.04})`;
    g.fillRect(rnd() * S, rnd() * S, 4 + rnd() * 30, 4 + rnd() * 30);
  }
  // park, pond and paths
  rect(-202, 36, 202, 316, '#7d8f61');
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = `rgba(${rnd() < 0.5 ? '160,175,110' : '70,90,55'},${0.12 + rnd() * 0.12})`;
    const x = W(-200 + rnd() * 400), y = W(38 + rnd() * 276);
    g.beginPath(); g.arc(x, y, 2 + rnd() * 9, 0, 7); g.fill();
  }
  g.fillStyle = '#4f6563';
  g.beginPath(); g.ellipse(W(-90), W(210), L(52), L(26), 0.3, 0, 7); g.fill();
  g.strokeStyle = '#d9cfbc'; g.lineWidth = L(4.5); g.lineCap = 'round';
  g.beginPath(); g.ellipse(W(0), W(176), L(150), L(96), 0, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(W(0), W(36)); g.bezierCurveTo(W(30), W(120), W(-60), W(200), W(10), W(316)); g.stroke();
  g.beginPath(); g.moveTo(W(-202), W(110)); g.bezierCurveTo(W(-60), W(90), W(80), W(260), W(202), W(230)); g.stroke();
  // river promenades and the square
  rect(-800, -60, 800, -40, '#cdc3b2');
  rect(-800, -122, 800, -110, '#cdc3b2');
  rect(-800, RIVER.z0, 800, RIVER.z1, '#3c4b49');
  rect(-194, -36, -126, 24, '#d3cab9');
  g.strokeStyle = 'rgba(120,110,95,0.35)'; g.lineWidth = 1;
  for (let x = -194; x < -126; x += 4) { g.beginPath(); g.moveTo(W(x), W(-36)); g.lineTo(W(x), W(24)); g.stroke(); }
  // streets: east-west and north-south, every 80 m
  const road = (x0, z0, x1, z1) => {
    rect(x0, z0, x1, z1, '#5f5e5b');
    g.strokeStyle = 'rgba(235,228,210,0.7)'; g.lineWidth = L(0.35); g.setLineDash([L(3), L(4)]);
    g.beginPath();
    if (x1 - x0 > z1 - z0) { g.moveTo(W(x0), W((z0 + z1) / 2)); g.lineTo(W(x1), W((z0 + z1) / 2)); }
    else { g.moveTo(W((x0 + x1) / 2), W(z0)); g.lineTo(W((x0 + x1) / 2), W(z1)); }
    g.stroke(); g.setLineDash([]);
  };
  road(-800, 26, 800, 36);
  road(-800, 316, 800, 326);
  for (const z of [-200, -290, -380, -470]) road(-800, z - 5, 800, z + 5);
  for (let x = -760; x <= 760; x += 80) {
    if (Math.abs(x) < 50) continue;
    road(x - 5, -40, x + 5, 26);
    road(x - 5, -800, x + 5, -122);
    if (Math.abs(x) > 205) road(x - 5, 36, x + 5, 316);
    road(x - 5, 326, x + 5, 800);
  }
  road(-45, -40, -35, 26); road(35, -40, 45, 26);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function groundPlane(mat, z0, z1) {
  const geo = new THREE.PlaneGeometry(1600, z1 - z0, 1, 1);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, (z0 + z1) / 2);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + 800) / 1600, 1 - (pos.getZ(i) + 800) / 1600);
  const m = new THREE.Mesh(geo, mat);
  m.position.y = 0.27;
  m.receiveShadow = true;
  return m;
}

/** City blocks around the site, laid out on an 80 m street grid with a park to the south and the river to the north. */
function neighbourBlocks(rnd, phone) {
  const out = [];
  const cell = (cx0, cz0, cx1, cz1, hMin, hMax) => {
    const w = cx1 - cx0, d = cz1 - cz0;
    const nx = w > 50 ? 2 : 1, nz = d > 50 ? 2 : 1;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      if (rnd() < 0.12) continue;
      const bw = w / nx - 6 - rnd() * 8, bd = d / nz - 6 - rnd() * 8;
      const x = cx0 + (i + 0.5) * (w / nx) + (rnd() - 0.5) * 4, z = cz0 + (j + 0.5) * (d / nz) + (rnd() - 0.5) * 4;
      const h = hMin + Math.pow(rnd(), 1.6) * (hMax - hMin);
      out.push({ x, z, w: bw, d: bd, h: Math.round(h / 3.3) * 3.3 + 1.2 });
    }
  };
  const xs = [];
  for (let x = -760; x < 760; x += 80) xs.push(x);
  for (const x of xs) {
    const x0 = x + 6, x1 = x + 74;
    if (x1 < -48 || x0 > 48) cell(Math.max(x0, x0), -38, x1, 24, 8, 26); // south bank, either side of the site
    if (x1 < -206 || x0 > 206) { cell(x0, 38, x1, 110, 10, 30); cell(x0, 120, x1, 210, 10, 28); cell(x0, 220, x1, 314, 10, 26); }
    for (const [z0, z1] of [[328, 400], [410, 480], [490, 560]]) cell(x0, z0, x1, z1, 10, 34);
    for (const [z0, z1] of [[-195, -126], [-285, -205], [-375, -295], [-465, -385]]) cell(x0, z0, x1, z1, 12, z0 < -300 ? 60 : 40);
    for (const [z0, z1] of [[-560, -475], [-660, -570]]) if (Math.abs(x) < 460) cell(x0, z0, x1, z1, 40, 150);
  }
  const keep = out.filter((b) => !(b.x > -200 && b.x < -120 && b.z > -40 && b.z < 28)); // Mill Square stays open
  const maxD = phone ? 520 : 900;
  return keep.filter((b) => Math.hypot(b.x, b.z) < maxD);
}

function treeSpots(rnd, phone) {
  const t = [];
  const park = phone ? 120 : 260;
  for (let i = 0, g = 0; i < park && g < 4000; g++) {
    const x = -196 + rnd() * 392, z = 42 + rnd() * 268;
    if (Math.hypot((x + 90) / 56, (z - 210) / 30) < 1) continue; // pond
    if (Math.abs(Math.hypot(x / 150, (z - 176) / 96) - 1) < 0.04) continue; // loop path
    t.push({ x, z, s: 3 + rnd() * 3.2 }); i++;
  }
  const street = (x0, z0, x1, z1, step) => {
    const n = Math.floor(Math.hypot(x1 - x0, z1 - z0) / step);
    for (let i = 0; i <= n; i++) t.push({ x: lerp(x0, x1, i / n) + (rnd() - 0.5), z: lerp(z0, z1, i / n), s: 2.4 + rnd() * 1.2 });
  };
  const sp = phone ? 26 : 15;
  street(-500, -42, 500, -42, sp);
  street(-500, -124, 500, -124, sp * 1.4);
  street(-500, 39, 500, 39, sp);
  street(-500, 23, -50, 23, sp * 1.3); street(50, 23, 500, 23, sp * 1.3);
  street(48, -36, 48, 22, sp); street(-48, -36, -48, 22, sp);
  return t;
}

// walking routes for the people: [polyline, closed]
const ROUTES = [
  [[[-420, -45], [420, -45]], false],
  [[[-420, -51], [420, -51]], false],
  [[[-420, 22], [-50, 22], [-50, 25], [50, 25], [420, 22]], false],
  [[[-420, 40], [420, 40]], false],
  [[...Array(24)].map((_, i) => [Math.sin((i / 24) * Math.PI * 2) * 150, 176 + Math.cos((i / 24) * Math.PI * 2) * 96]), true],
  [[[0, 14], [0, 26], [0, 40], [20, 110], [-30, 200], [10, 316]], false],
  [[[124, -40], [124, 25], [124, 330]], false],
  [[[-420, -116], [420, -116]], false],
  [[[-30, -26], [-30, -40], [30, -40], [30, -26]], false],
];
function routeLength(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
function routeAt(pts, s, out) {
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i];
    const L = Math.hypot(bx - ax, bz - az);
    if (s <= L || i === pts.length - 1) {
      const k = Math.min(1, s / L);
      out.x = ax + (bx - ax) * k; out.z = az + (bz - az) * k; out.dir = Math.atan2(bx - ax, bz - az);
      return out;
    }
    s -= L;
  }
  return out;
}

// ---------------------------------------------------------------- the film
export async function createFilm(canvas, { chapters, labels, reducedMotion = false, onProgress = () => {}, onFrame = () => {} } = {}) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const phone = Math.min(innerWidth, innerHeight) < 700 || (coarse && Math.min(innerWidth, innerHeight) < 900);
  const tick = () => new Promise((r) => setTimeout(r, 0));

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const maxDpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 2);
  let dpr = maxDpr;
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // r187: PCF is the soft Vogel-disk filter (PCFSoft was folded into it)
  renderer.shadowMap.autoUpdate = false;
  onProgress(0.12);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x1a1d1c, STUDIO.fogD);
  const root = new THREE.Group();
  scene.add(root);

  // ---- materials
  const M = makeMaterials();
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const phys = (o) => new THREE.MeshPhysicalMaterial(o);
  const CLAY = 0xeeece6;
  M.slab = filmify(std({ color: 0xe4e0d8, roughness: 0.82 }), { clay: CLAY });
  M.glass = filmify(phys({ color: 0x6f8c8a, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.34, envMapIntensity: 2.2, depthWrite: false, ior: 1.5, specularIntensity: 1 }), { clay: 0xe6e4de, clayAlpha: 0.94 });
  M.rail = filmify(phys({ color: 0xb8cbc6, roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false, envMapIntensity: 2 }), { clay: 0xf2f0ea, clayAlpha: 0.55 });
  M.fin = filmify(std({ color: 0x8a6440, roughness: 0.38, metalness: 0.65 }), { clay: CLAY });
  const finF = filmify(std({ color: 0x8a6440, roughness: 0.38, metalness: 0.65, transparent: true }), { clay: CLAY });
  M.base = filmify(std({ color: 0xc9c3b8, roughness: 0.9 }), { clay: 0xf1efe9 });
  M.wood = filmify(std({ color: 0xbdb6aa, roughness: 0.9 }), { clay: 0x3b2c21 });
  M.lawn = filmify(std({ color: 0x6f8a5b, roughness: 1 }), { clay: 0xe9e7e0 });
  M.water = filmify(phys({ color: 0x2d4542, roughness: 0.04, metalness: 0.1, envMapIntensity: 1.8, clearcoat: 1 }), { clay: 0xe2e0d9 });
  M.context = filmify(std({ color: 0xb4b8b7, roughness: 0.92 }), { clay: 0xf4f2ee, windows: true });
  M.planter = filmify(std({ color: 0xbfb7aa, roughness: 0.9 }), { clay: 0xeae8e1 });
  M.leaf = filmify(std({ color: 0xffffff, roughness: 0.85, flatShading: true }), { clay: 0xf1efe9, sway: 0.03 });
  M.trunk = filmify(std({ color: 0x5f4b39, roughness: 0.85 }), { clay: 0xe0ddd6 });
  M.lamp = filmify(std({ color: 0xf2e6d2, emissive: 0xffc27a, emissiveIntensity: 0 }), { clay: 0xf4f2ee });
  M.pv = filmify(std({ color: 0x27323a, roughness: 0.25, metalness: 0.6 }), { clay: 0xe4e2db });
  M.lobby = filmify(std({ color: 0x9d9385, roughness: 0.9, emissive: 0xffd29b, emissiveIntensity: 0.3 }), { clay: CLAY });

  // rooms: one material per home type, lit or dark, so windows glow at night and the cutaway colour-codes them
  const WARM = C(0xffb36b);
  const roomMats = {};
  for (const k of Object.keys(TYPE_COLOURS)) {
    for (const lit of [true, false]) {
      const m = filmify(std({ color: 0x5f5a53, roughness: 0.95, emissive: 0x000000 }), { clay: 0xe6e3dc });
      m.userData.type = C(TYPE_COLOURS[k]);
      m.userData.lit = lit;
      roomMats[k + lit] = m;
    }
  }
  const roomMat = (u) => roomMats[typeKey(u) + u.lit];

  // ---- the building on its model base
  const land = buildLandscape(root, M);
  const rnd = seeded(7);
  const MF = { ...M, fin: finF };
  const storeys = LEVELS.map((lv, i) => buildStorey(lv, LEVELS[i - 1], MF, rnd, roomMat));
  storeys.forEach((s) => {
    root.add(s.group);
    s.facade.forEach((o) => { o.userData.base = o.position.clone(); });
    s.rooms.forEach((r) => { r.userData.h = r.geometry.parameters.height; r.userData.y0 = r.position.y - r.userData.h / 2; });
  });
  const roof = buildRoof(M, rnd);
  root.add(roof);
  onProgress(0.3);
  await tick();

  // ---- studio: table, backdrop word, key spot
  const table = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), phys({ color: 0x2a2926, roughness: 0.62, clearcoat: 0.45, clearcoatRoughness: 0.32 }));
  table.rotation.x = -Math.PI / 2;
  table.position.y = -1.62;
  table.receiveShadow = true;
  scene.add(table);

  const wordCanvas = document.createElement('canvas');
  wordCanvas.width = 2048; wordCanvas.height = 760;
  try { await Promise.race([document.fonts.load('italic 300px "Instrument Serif"'), new Promise((r) => setTimeout(r, 1500))]); } catch { /* system serif */ }
  {
    const g = wordCanvas.getContext('2d');
    g.fillStyle = '#fff';
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = 'italic 640px "Instrument Serif", Georgia, serif';
    g.fillText('Terra', 1024, 600);
  }
  const wordTex = new THREE.CanvasTexture(wordCanvas);
  wordTex.colorSpace = THREE.SRGBColorSpace;
  const wordMat = new THREE.MeshBasicMaterial({ map: wordTex, color: 0x5d625f, transparent: true, opacity: 1, depthWrite: false, fog: false });
  const word = new THREE.Mesh(new THREE.PlaneGeometry(156, 156 * 760 / 2048), wordMat);
  word.renderOrder = -5;
  scene.add(word);

  const spot = new THREE.SpotLight(0xfff0dc, 0, 0, 0.36, 0.85, 0);
  spot.position.set(-40, 150, 80);
  spot.target.position.set(0, 0, 0);
  scene.add(spot, spot.target);

  // ---- sky
  const skyU = {
    uHor: { value: C(0) }, uZen: { value: C(0) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: C(0) },
    uSunVis: { value: 1 }, uStudio: { value: 1 }, uStudioA: { value: STUDIO.a.clone() }, uStudioB: { value: STUDIO.b.clone() },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform vec3 uHor, uZen, uSunCol, uStudioA, uStudioB; uniform vec3 uSunDir; uniform float uSunVis, uStudio;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = mix(uHor, uZen, smoothstep(-0.02, 0.6, h));
        col = mix(col, uHor * 0.72, smoothstep(0.0, -0.25, h));
        float sd = max(dot(d, normalize(uSunDir)), 0.0);
        col += uSunCol * (pow(sd, 6.0) * 0.22 + pow(sd, 48.0) * 0.5) * uSunVis;
        col += uSunCol * smoothstep(0.9994, 0.99975, sd) * 9.0 * uSunVis * step(-0.02, uSunDir.y);
        vec3 studio = mix(uStudioA, uStudioB, smoothstep(-0.05, 0.5, h));
        gl_FragColor = vec4(mix(col, studio, uStudio), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 40, 20), skyMat);
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);

  // ---- lights
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  const sm = phone ? 1024 : 4096;
  sun.shadow.mapSize.set(sm, sm);
  const sb = phone ? 70 : 95;
  Object.assign(sun.shadow.camera, { left: -sb, right: sb, top: sb, bottom: -sb, near: 1, far: 900 });
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = phone ? 0.08 : 0.045;
  sun.shadow.radius = phone ? 2.5 : 3.2;
  sun.target.position.set(0, 8, -4);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
  scene.add(sun, sun.target, hemi);

  // ---- world (revealed during the dissolve)
  const world = new THREE.Group();
  root.add(world);
  const groundMat = filmify(std({ map: groundTexture(renderer.capabilities.getMaxAnisotropy()), roughness: 0.94 }), { discard: true });
  world.add(groundPlane(groundMat, -800, RIVER.z0), groundPlane(groundMat, RIVER.z1, 800));
  // the site board sits a few centimetres proud of the street; patch its footprint so nothing shows through
  const wallMat = filmify(std({ color: 0x8c877d, roughness: 0.9 }), { discard: true });
  for (const z of [RIVER.z1, RIVER.z0]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(1600, 3.4, 1.2), wallMat);
    w.position.set(0, -1.45, z + (z === RIVER.z1 ? -0.6 : 0.6));
    w.receiveShadow = true;
    world.add(w);
  }
  // bridge to Northbank
  const bridgeMat = filmify(std({ color: 0xc8c2b6, roughness: 0.8 }), { discard: true });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(14, 1, RIVER.z1 - RIVER.z0 + 16), bridgeMat);
  deck.position.set(200, 1.6, (RIVER.z0 + RIVER.z1) / 2);
  deck.castShadow = deck.receiveShadow = true;
  world.add(deck);
  for (const z of [-92, -66]) { const p = new THREE.Mesh(new THREE.BoxGeometry(5, 4, 3), bridgeMat); p.position.set(200, -0.8, z); world.add(p); }

  // water with a real planar reflection on desktop
  const reflect = !phone;
  const reflRT = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType });
  const waterU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    tRefl: { value: null }, textureMatrix: { value: new THREE.Matrix4() }, uHasRefl: { value: reflect ? 1 : 0 },
    uDeep: { value: C(0x1c2b2b) }, uSkyH: { value: C(0) }, uSkyZ: { value: C(0) }, uSunDir: { value: new THREE.Vector3() },
    uSunCol: { value: C(0) }, uTime: { value: 0 }, uReveal: { value: 0 }, uNight: { value: 0 },
  }]);
  waterU.tRefl.value = reflRT.texture;
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterU, fog: true,
    vertexShader: /* glsl */`
      uniform mat4 textureMatrix; varying vec4 vRefl; varying vec3 vW;
      #include <fog_pars_vertex>
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
        vRefl = textureMatrix * vec4(position, 1.0);
        vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tRefl; uniform float uHasRefl, uTime, uReveal, uNight;
      uniform vec3 uDeep, uSkyH, uSkyZ, uSunDir, uSunCol;
      varying vec4 vRefl; varying vec3 vW;
      #include <common>
      #include <fog_pars_fragment>
      ${NOISE}
      void main() {
        float fr = length(vW.xz) + (fNoise(vW * 0.045) - 0.5) * 40.0;
        if (fr > uReveal) discard;
        vec2 p = vW.xz; float t = uTime;
        vec2 slope = vec2(
          sin(p.x * 0.21 + p.y * 0.05 + t * 1.1) * 0.03 + sin(p.x * 0.67 + p.y * 0.41 - t * 1.7) * 0.018 + (fNoise(vec3(p * 0.12, t * 0.35)) - 0.5) * 0.05,
          cos(p.y * 0.36 - p.x * 0.04 - t * 0.9) * 0.028 + (fNoise(vec3(p * 0.11 + 7.0, t * 0.3)) - 0.5) * 0.05);
        vec3 n = normalize(vec3(slope.x, 1.0, slope.y));
        vec3 V = normalize(cameraPosition - vW);
        float fres = 0.12 + 0.88 * pow(1.0 - max(dot(n, V), 0.0), 4.0);
        vec3 R = reflect(-V, n);
        vec3 refl = mix(uSkyH, uSkyZ, smoothstep(0.0, 0.6, R.y));
        if (uHasRefl > 0.5) {
          vec2 uv = vRefl.xy / vRefl.w + slope * 0.12;
          refl = mix(refl, texture2D(tRefl, uv).rgb, 0.82);
        }
        float sd = max(dot(R, normalize(uSunDir)), 0.0);
        vec3 spec = uSunCol * (pow(sd, 400.0) * 7.0 + pow(sd, 40.0) * 0.25) * step(-0.02, uSunDir.y);
        vec3 body = uDeep * (0.35 + 0.65 * (uSkyH + uSkyZ) * 0.5);
        vec3 col = mix(body, refl, clamp(fres + 0.35, 0.0, 1.0)) + spec;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1600, RIVER.z1 - RIVER.z0), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, RIVER.y, (RIVER.z0 + RIVER.z1) / 2);
  water.updateMatrixWorld();
  world.add(water);

  const wrnd = seeded(23);
  // neighbours: soft grey volumes, rising from the ground as the world appears
  const blocks = neighbourBlocks(wrnd, phone);
  const boxBase = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const blockMat = filmify(std({ color: 0xffffff, roughness: 0.93 }), { grow: 'y', windows: true });
  const blockIM = new THREE.InstancedMesh(boxBase, blockMat, blocks.length);
  const o3 = new THREE.Object3D();
  const GREYS = [0xc9cbc8, 0xbfc2c0, 0xd2d1cb, 0xb6bbba, 0xc6c2ba].map(C);
  blocks.forEach((b, i) => {
    o3.position.set(b.x, 0.27, b.z); o3.rotation.set(0, 0, 0); o3.scale.set(b.w, b.h, b.d); o3.updateMatrix();
    blockIM.setMatrixAt(i, o3.matrix);
    blockIM.setColorAt(i, GREYS[i % GREYS.length]);
  });
  blockIM.castShadow = blockIM.receiveShadow = true;
  world.add(blockIM);

  // trees with wind sway
  const trees = treeSpots(wrnd, phone);
  const trunkMat = filmify(std({ color: 0x5a4636, roughness: 0.9 }), { grow: 'all' });
  const canopyMat = filmify(std({ color: 0xffffff, roughness: 0.85, flatShading: true }), { grow: 'all', sway: 0.035 });
  const trunkIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.24, 1, 5).translate(0, 0.5, 0), trunkMat, trees.length);
  const canopyIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), canopyMat, trees.length);
  const TREE_TONES = [0x6f8a5e, 0x7c9466, 0x5f7a55, 0x8b9b6a, 0x6a8460, 0x92a070].map(C);
  trees.forEach((t, i) => {
    o3.rotation.set(0, t.x, 0);
    o3.position.set(t.x, 0.27, t.z); o3.scale.set(1, t.s * 0.9, 1); o3.updateMatrix(); trunkIM.setMatrixAt(i, o3.matrix);
    o3.position.set(t.x, 0.27 + t.s * 1.55, t.z); o3.scale.set(t.s * 0.82, t.s, t.s * 0.82); o3.updateMatrix(); canopyIM.setMatrixAt(i, o3.matrix);
    canopyIM.setColorAt(i, TREE_TONES[i % TREE_TONES.length]);
  });
  trunkIM.castShadow = canopyIM.castShadow = true;
  canopyIM.receiveShadow = true;
  world.add(trunkIM, canopyIM);

  // street lights
  const lightSpots = [];
  for (let x = -480; x <= 480; x += 30) { lightSpots.push([x, 30.5], [x, -40.5]); if (!phone) lightSpots.push([x + 15, -121]); }
  const poleMat = filmify(std({ color: 0x3a3c3b, roughness: 0.6, metalness: 0.4 }), { grow: 'all' });
  const headMat = filmify(std({ color: 0xf0e4cf, emissive: 0xffc07a, emissiveIntensity: 0 }), { grow: 'all' });
  const poleIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.1, 1, 5).translate(0, 0.5, 0), poleMat, lightSpots.length);
  const headIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.32, 8, 6), headMat, lightSpots.length);
  lightSpots.forEach(([x, z], i) => {
    o3.rotation.set(0, 0, 0);
    o3.position.set(x, 0.27, z); o3.scale.set(1, 5.2, 1); o3.updateMatrix(); poleIM.setMatrixAt(i, o3.matrix);
    o3.position.set(x, 5.6, z); o3.scale.set(1, 1, 1); o3.updateMatrix(); headIM.setMatrixAt(i, o3.matrix);
  });
  world.add(poleIM, headIM);

  // people and boats
  const routes = ROUTES.map(([pts, closed]) => { const p = closed ? [...pts, pts[0]] : pts; return { pts: p, L: routeLength(p), closed }; });
  const nPeople = reducedMotion ? 90 : phone ? 70 : 200;
  const people = [];
  for (let i = 0; i < nPeople; i++) {
    const r = Math.floor(wrnd() * routes.length);
    people.push({ r, s: wrnd() * routes[r].L, v: (0.9 + wrnd() * 0.7) * (wrnd() < 0.5 ? 1 : -1), off: (wrnd() - 0.5) * 3, ph: wrnd() * 6 });
  }
  const personGeo = new THREE.CapsuleGeometry(0.23, 1.15, 2, 6).translate(0, 0.82, 0);
  const personMat = filmify(std({ color: 0xffffff, roughness: 0.8 }), { grow: 'all' });
  const peopleIM = new THREE.InstancedMesh(personGeo, personMat, nPeople);
  const COATS = [0x34404d, 0x8a5a44, 0xd8d0c0, 0x2d3a33, 0xa47c4a, 0x666b74, 0xc3b49a, 0x4b3e5c, 0xb04f3c, 0xe6e1d6].map(C);
  people.forEach((_, i) => peopleIM.setColorAt(i, COATS[i % COATS.length]));
  peopleIM.castShadow = true;
  peopleIM.frustumCulled = false;
  world.add(peopleIM);

  const nBoats = phone ? 3 : 6;
  const boats = [...Array(nBoats)].map((_, i) => ({ x: -500 + wrnd() * 1000, z: RIVER.z0 + 14 + (i % 3) * 14, v: (4 + wrnd() * 4) * (i % 2 ? -1 : 1), len: 9 + wrnd() * 8 }));
  const hullMat = filmify(std({ color: 0xece8de, roughness: 0.5 }), { grow: 'all' });
  const cabinMat = filmify(std({ color: 0x2f3a40, roughness: 0.3, metalness: 0.3, emissive: 0xffbe7a, emissiveIntensity: 0 }), { grow: 'all' });
  const hullIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1.3, 3.1).translate(0, 0.25, 0), hullMat, nBoats);
  const cabinIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 1.3, 2.2).translate(0, 1.4, 0), cabinMat, nBoats);
  hullIM.castShadow = cabinIM.castShadow = true;
  hullIM.frustumCulled = cabinIM.frustumCulled = false;
  world.add(hullIM, cabinIM);

  // residents on the terraces, with a table here and there
  storeys.forEach((s, i) => {
    if (i === 0) return;
    const t = s.terrace, n = i === 8 ? 3 : 2;
    const im = new THREE.InstancedMesh(personGeo, personMat, n);
    const fm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), M.planter, n * 2);
    for (let k = 0; k < n; k++) {
      const x = lerp(t.x0 + 3, t.x1 - 3, (k + 0.3 + ((i * 0.37) % 0.4)) / n);
      const z = (t.z0 + t.z1) / 2 + 0.1;
      o3.rotation.set(0, (i + k) * 1.7, 0); o3.position.set(x, t.y, z); o3.scale.set(1, 1, 1); o3.updateMatrix(); im.setMatrixAt(k, o3.matrix);
      im.setColorAt(k, COATS[(i * 3 + k) % COATS.length]);
      o3.position.set(x + 1.2, t.y, z); o3.scale.set(0.8, 0.74, 0.8); o3.updateMatrix(); fm.setMatrixAt(k * 2, o3.matrix);
      o3.position.set(x + 2.1, t.y, z); o3.scale.set(0.5, 0.46, 0.5); o3.updateMatrix(); fm.setMatrixAt(k * 2 + 1, o3.matrix);
    }
    im.castShadow = fm.castShadow = true;
    fm.receiveShadow = true;
    s.group.add(im, fm);
  });
  onProgress(0.48);
  await tick();

  // ---- map pins
  const pinGroup = new THREE.Group();
  const pinMat = std({ color: 0xd6a36a, roughness: 0.35, metalness: 0.3, emissive: 0xffa24a, emissiveIntensity: 1.4 });
  const pinOn = std({ color: 0xfff0dc, roughness: 0.3, emissive: 0xffd9a8, emissiveIntensity: 3.2 });
  const stemMat = std({ color: 0xe9dccb, roughness: 0.5, emissive: 0xffc58a, emissiveIntensity: 0.6 });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffc48a, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });
  const pins = PINS.map((p) => {
    const g = new THREE.Group();
    g.position.set(p.x, 0.3, p.z);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1, 8).translate(0, 0.5, 0), stemMat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(4.2, 20, 14), pinMat);
    const ring = new THREE.Mesh(new THREE.RingGeometry(5, 6.2, 40).rotateX(-Math.PI / 2), ringMat.clone());
    g.add(stem, head, ring);
    pinGroup.add(g);
    return { ...p, g, stem, head, ring, pos: new THREE.Vector3(p.x, 0, p.z) };
  });
  scene.add(pinGroup);
  let activePin = -1;

  // ---- one home: residence 5.02 drawn from its slab
  const PU = getUnit('5.02');
  const planLv = LEVELS[PU.level - 1];
  const planStorey = storeys[PU.level - 1];
  const planRooms = roomsFor(PU);
  const pW = Math.max(...planRooms.map((r) => r.x + r.w)), pD = Math.max(...planRooms.map((r) => r.y + r.h));
  const px0 = PU.x0 + 0.3, pxk = (PU.x1 - PU.x0 - 0.6) / pW, pz0 = 0.45, pzk = (HALF_DEPTH - 0.35 - pz0) / pD;
  const floorY = planLv.y0 + SLAB_T;
  const toW = (x, y) => [px0 + x * pxk, pz0 + y * pzk];
  const planGroup = new THREE.Group();
  planStorey.group.add(planGroup);
  const FLOORS = { living: 0xb48a62, bed: 0xc9a77f, wet: 0xd8d4cc, util: 0xbfb4a2 };
  const floorKind = (n) => (/Living/.test(n) ? 'living' : /bed/i.test(n) ? 'bed' : /Bath|Shower/.test(n) ? 'wet' : 'util');
  const floorMeshes = planRooms.map((r) => {
    const [ax, az] = toW(r.x, r.y), [bx, bz] = toW(r.x + r.w, r.y + r.h);
    const m = new THREE.Mesh(new THREE.BoxGeometry(bx - ax - 0.06, 0.05, bz - az - 0.06), std({ color: FLOORS[floorKind(r.name)], roughness: 0.7 }));
    m.position.set((ax + bx) / 2, floorY + 0.03, (az + bz) / 2);
    m.receiveShadow = true;
    planGroup.add(m);
    return m;
  });
  // walls from room edges, deduplicated; the facade edge is glass
  const edges = new Map();
  const addEdge = (ax, az, bx, bz, glass) => {
    const k = [ax, az, bx, bz].map((v) => v.toFixed(2)).join(',');
    if (!edges.has(k)) edges.set(k, { ax, az, bx, bz, glass });
  };
  planRooms.forEach((r) => {
    const [ax, az] = toW(r.x, r.y), [bx, bz] = toW(r.x + r.w, r.y + r.h);
    addEdge(ax, az, bx, az, false);
    addEdge(ax, bz, bx, bz, Math.abs(r.y + r.h - pD) < 0.01);
    addEdge(ax, az, ax, bz, false);
    addEdge(bx, az, bx, bz, false);
  });
  const wallList = [...edges.values()];
  const wallsIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), std({ color: 0xf4f1ea, roughness: 0.85 }), wallList.length);
  const glassWallMat = phys({ color: 0xa8d0d4, roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false, emissive: 0x2a4a55, emissiveIntensity: 0.4 });
  const glassIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), glassWallMat, wallList.length);
  wallsIM.castShadow = true;
  planGroup.add(wallsIM, glassIM);
  // furniture
  const furnMat = std({ color: 0xece7dd, roughness: 0.75 });
  const accentMat = std({ color: 0x51624f, roughness: 0.8 });
  const furn = [];
  planRooms.forEach((r) => {
    const [ax, az] = toW(r.x, r.y), [bx, bz] = toW(r.x + r.w, r.y + r.h);
    const cx = (ax + bx) / 2, cz = (az + bz) / 2, w = bx - ax, d = bz - az;
    if (/Living/.test(r.name)) {
      furn.push({ x: cx - w * 0.18, z: bz - 1.4, w: 2.4, h: 0.78, d: 0.95, m: accentMat });
      furn.push({ x: cx - w * 0.18, z: bz - 2.6, w: 1.1, h: 0.4, d: 0.6 });
      furn.push({ x: cx + w * 0.22, z: cz, w: 1.8, h: 0.75, d: 0.95 });
      furn.push({ x: cx, z: az + 0.4, w: w * 0.7, h: 0.92, d: 0.62 });
    } else if (/bedroom/i.test(r.name)) {
      const bw = /Main/.test(r.name) ? 1.6 : 1.4;
      furn.push({ x: cx, z: cz, w: Math.min(bw, w - 0.8), h: 0.52, d: Math.min(2.0, d - 0.8) });
      furn.push({ x: cx, z: cz - Math.min(2.0, d - 0.8) / 2 + 0.25, w: Math.min(bw, w - 0.8), h: 0.62, d: 0.3, m: accentMat });
    } else if (/Bathroom/.test(r.name)) furn.push({ x: cx, z: az + 0.5, w: Math.min(1.7, w - 0.4), h: 0.55, d: 0.75 });
    else if (/Shower/.test(r.name)) furn.push({ x: cx, z: cz, w: Math.min(0.9, w - 0.3), h: 0.1, d: 0.9 });
  });
  const furnMeshes = furn.map((f) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(f.w, f.h, f.d).translate(0, f.h / 2, 0), f.m || furnMat);
    m.position.set(f.x, floorY + 0.05, f.z);
    m.castShadow = m.receiveShadow = true;
    planGroup.add(m);
    return m;
  });
  const planRoomMesh = planStorey.rooms.find((r) => r.userData.unit === PU.id);
  // a warm work light over the drawing so the plan reads at blue hour
  const planLight = new THREE.PointLight(0xffe6c8, 0, 15, 0);
  planLight.position.set(px0 + pW * pxk * 0.45, floorY + 7, 2.5);
  planLight.position.applyMatrix4(planStorey.group.matrixWorld);
  scene.add(planLight); // always in the scene: toggling a light would recompile every material
  let lastPlan = -1;
  function setPlan(k) {
    if (Math.abs(k - lastPlan) < 1e-4) return;
    lastPlan = k;
    planGroup.visible = k > 0.001;
    planLight.intensity = easeOut(clamp01(k * 1.6)) * 1.1;
    floorMeshes.forEach((m, i) => { const f = easeOut(clamp01(k * 4 - i * 0.12)); m.scale.set(1, Math.max(f, 0.001), 1); });
    wallList.forEach((w, i) => {
      const f = easeOut(clamp01((k - 0.18 - (i % 9) * 0.035) * 3));
      const len = Math.hypot(w.bx - w.ax, w.bz - w.az) + 0.12;
      o3.position.set((w.ax + w.bx) / 2, floorY, (w.az + w.bz) / 2);
      o3.rotation.set(0, Math.atan2(w.bz - w.az, w.bx - w.ax) * -1, 0);
      o3.scale.set(len, Math.max(0.001, 2.55 * f), 0.12);
      o3.updateMatrix();
      (w.glass ? glassIM : wallsIM).setMatrixAt(i, o3.matrix);
      o3.scale.set(0, 0, 0); o3.updateMatrix();
      (w.glass ? wallsIM : glassIM).setMatrixAt(i, o3.matrix);
    });
    wallsIM.instanceMatrix.needsUpdate = glassIM.instanceMatrix.needsUpdate = true;
    furnMeshes.forEach((m, i) => { const f = easeOut(clamp01((k - 0.62 - i * 0.025) * 4)); m.scale.set(Math.max(f, 0.001), Math.max(f, 0.001), Math.max(f, 0.001)); });
    // the level's own room volumes sink into the slab as the plan rises
    planStorey.rooms.forEach((r) => {
      const h = lerp(1, 0, clamp01(k * 6));
      r.scale.y = Math.max(h, 0.001);
      r.visible = h > 0.01;
      r.position.y = r.userData.y0 + (r.userData.h * h) / 2;
    });
  }

  // ---- reflection camera
  const virtualCam = new THREE.PerspectiveCamera();
  const rv = { rp: new THREE.Vector3(), cp: new THREE.Vector3(), n: new THREE.Vector3(), rot: new THREE.Matrix4(), look: new THREE.Vector3(), view: new THREE.Vector3(), tgt: new THREE.Vector3(), plane: new THREE.Plane(), clip: new THREE.Vector4(), q: new THREE.Vector4() };
  function renderReflection(camera) {
    rv.rp.setFromMatrixPosition(water.matrixWorld);
    rv.cp.setFromMatrixPosition(camera.matrixWorld);
    rv.rot.extractRotation(water.matrixWorld);
    rv.n.set(0, 0, 1).applyMatrix4(rv.rot);
    rv.view.subVectors(rv.rp, rv.cp);
    if (rv.view.dot(rv.n) > 0) return false;
    rv.view.reflect(rv.n).negate().add(rv.rp);
    rv.rot.extractRotation(camera.matrixWorld);
    rv.look.set(0, 0, -1).applyMatrix4(rv.rot).add(rv.cp);
    rv.tgt.subVectors(rv.rp, rv.look).reflect(rv.n).negate().add(rv.rp);
    virtualCam.position.copy(rv.view);
    virtualCam.up.set(0, 1, 0).applyMatrix4(rv.rot).reflect(rv.n);
    virtualCam.lookAt(rv.tgt);
    virtualCam.far = camera.far;
    virtualCam.updateMatrixWorld();
    virtualCam.projectionMatrix.copy(camera.projectionMatrix);
    const tm = waterU.textureMatrix.value;
    tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    tm.multiply(virtualCam.projectionMatrix).multiply(virtualCam.matrixWorldInverse).multiply(water.matrixWorld);
    rv.plane.setFromNormalAndCoplanarPoint(rv.n, rv.rp).applyMatrix4(virtualCam.matrixWorldInverse);
    rv.clip.set(rv.plane.normal.x, rv.plane.normal.y, rv.plane.normal.z, rv.plane.constant);
    const e = virtualCam.projectionMatrix.elements;
    rv.q.set((Math.sign(rv.clip.x) + e[8]) / e[0], (Math.sign(rv.clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    rv.clip.multiplyScalar(2 / rv.clip.dot(rv.q));
    e[2] = rv.clip.x; e[6] = rv.clip.y; e[10] = rv.clip.z + 1 - 0.003; e[14] = rv.clip.w;
    water.visible = false;
    pinGroup.visible = false;
    renderer.setRenderTarget(reflRT);
    renderer.clear();
    renderer.render(scene, virtualCam);
    renderer.setRenderTarget(null);
    water.visible = true;
    pinGroup.visible = pinsOn;
    return true;
  }

  // ---- environment maps for a few times of day
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envStudio = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), skyMat));
  const todTmp = { hor: C(0), zen: C(0), sun: C(0), sky: C(0), gnd: C(0) };
  const envKeys = [0.08, 0.35, 0.72, 0.9].map((t) => {
    sampleTod(t, todTmp);
    skyU.uHor.value.copy(todTmp.hor); skyU.uZen.value.copy(todTmp.zen); skyU.uSunCol.value.copy(todTmp.sun).multiplyScalar(0.6);
    sunDirection(t, skyU.uSunDir.value); skyU.uStudio.value = 0; skyU.uSunVis.value = 1;
    return { t, tex: pmrem.fromScene(envScene, 0.02, 0.1, 400).texture };
  });
  pmrem.dispose();
  onProgress(0.62);

  // ---- camera and post
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 4200);
  let composer = null, bloom = null;
  if (!phone) {
    const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.55, 0.92);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  scene.traverse((o) => { if (o.material?.userData?.depth) o.customDepthMaterial = o.material.userData.depth; });

  // ---- sizing
  let W = 1, H = 1;
  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(W, H); }
    reflRT.setSize(Math.round(W * dpr * 0.5), Math.round(H * dpr * 0.5));
    camera.aspect = W / H;
    measure();
    dirty = true;
  }

  // ---- scroll director
  let tops = [], lastH = 1;
  function measure() {
    const y = scrollY;
    tops = chapters.map((c) => c.getBoundingClientRect().top + y);
    const last = chapters[chapters.length - 1];
    lastH = Math.max(1, last.offsetHeight - innerHeight);
  }
  function progressAt(y) {
    if (!tops.length || y <= tops[0]) return 0;
    for (let i = 0; i < tops.length - 1; i++) if (y < tops[i + 1]) return i + (y - tops[i]) / (tops[i + 1] - tops[i]);
    return tops.length - 1 + clamp01((y - tops[tops.length - 1]) / lastH);
  }

  const S = { t: new THREE.Vector3() };
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  function stateAt(P, out) {
    let i = 0;
    while (i < KEYS.length - 2 && P > KEYS[i + 1].p) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const k = ease(clamp01((P - a.p) / (b.p - a.p)));
    for (const f of FIELDS) out[f] = lerp(a[f], b[f], k);
    out.r = a.r * Math.pow(b.r / a.r, k);
    out.reveal = a.reveal === b.reveal ? a.reveal : Math.pow(lerp(Math.sqrt(a.reveal), Math.sqrt(b.reveal), k), 2);
    out.t.set(...a.t).lerp(tmpA.set(...b.t), k);
    return out;
  }

  // ---- apply state
  const todS = { hor: C(0), zen: C(0), sun: C(0), sky: C(0), gnd: C(0) };
  const sunV = new THREE.Vector3(), lightV = new THREE.Vector3(), moonV = new THREE.Vector3(-0.4, 0.9, -0.3).normalize();
  const fogDay = C(0);
  let lastShadowKey = '', currentEnv = null, pinsOn = false;
  const sph = new THREE.Spherical();
  function apply(st, intro) {
    const studio = st.studio;
    // light and sky
    sampleTod(st.tod, todS);
    sunDirection(st.tod, sunV);
    const sunUp = clamp01((sunV.y + 0.02) / 0.12);
    lightV.copy(moonV).lerp(sunV, sunUp).normalize();
    lightV.lerp(STUDIO.dir, studio).normalize();
    // the intro swings the studio key light across the model
    if (intro < 1) lightV.applyAxisAngle(THREE.Object3D.DEFAULT_UP, (1 - easeOut(intro)) * 0.9 * studio);
    sun.position.copy(sun.target.position).addScaledVector(lightV, 300);
    sun.color.copy(todS.sun).lerp(STUDIO.sun, studio);
    sun.intensity = lerp(todS.sunI, STUDIO.sunI, studio);
    hemi.color.copy(todS.sky).lerp(STUDIO.sky, studio);
    hemi.groundColor.copy(todS.gnd).lerp(STUDIO.gnd, studio);
    hemi.intensity = lerp(todS.hemiI, STUDIO.hemiI, studio);
    spot.intensity = studio * 0.9;
    skyU.uHor.value.copy(todS.hor); skyU.uZen.value.copy(todS.zen);
    skyU.uSunCol.value.copy(todS.sun); skyU.uSunDir.value.copy(sunV); skyU.uSunVis.value = 1 - studio;
    skyU.uStudio.value = studio;
    fogDay.copy(todS.hor).lerp(todS.zen, 0.15);
    scene.fog.color.copy(fogDay).lerp(STUDIO.fog, studio);
    scene.fog.density = lerp(todS.fog, STUDIO.fogD, studio);
    renderer.toneMappingExposure = lerp(todS.exp, STUDIO.exp, studio);
    waterU.uSkyH.value.copy(todS.hor); waterU.uSkyZ.value.copy(todS.zen);
    waterU.uSunCol.value.copy(todS.sun).multiplyScalar(sunUp); waterU.uSunDir.value.copy(sunV);
    // environment: nearest prepared sky
    let env = envStudio;
    if (studio < 0.5) env = envKeys.reduce((m, k) => (Math.abs(k.t - st.tod) < Math.abs(m.t - st.tod) ? k : m)).tex;
    if (env !== currentEnv) { scene.environment = env; currentEnv = env; }
    scene.environmentIntensity = lerp(lerp(1, 0.35, todS.night), 0.28, studio);

    const night = todS.night * (1 - studio);
    U.uNight.value = night;
    U.uClay.value = st.clay;
    U.uReveal.value = st.reveal;
    waterU.uReveal.value = st.reveal;
    M.lamp.emissiveIntensity = night * 6;
    headMat.emissiveIntensity = night * 7;
    cabinMat.emissiveIntensity = night * 3;
    M.lobby.emissiveIntensity = 0.3 + night * 2.2;
    for (const m of Object.values(roomMats)) {
      const glow = (m.userData.lit ? night * 2.6 : night * 0.15) * (1 - st.cut) + st.cut * 1.7;
      m.emissive.copy(WARM).lerp(m.userData.type, st.cut);
      m.emissiveIntensity = glow;
      m.color.set(0x5f5a53).lerp(m.userData.type, st.cut * 0.5);
    }
    if (bloom) { bloom.strength = (0.22 + night * 0.42 + st.cut * 0.08) * (1 - studio * 0.6); bloom.threshold = lerp(lerp(1.7, 0.9, night), 3, studio); }

    // studio objects
    table.visible = st.reveal < 1200;
    wordMat.opacity = st.word * studio;
    word.visible = wordMat.opacity > 0.01;

    // cutaway: facades slide south and fade, storeys separate, the roof lifts
    const gap = 3.1;
    storeys.forEach((s, i) => {
      const f = ease(clamp01(st.cut * 1.6 - (8 - i) * 0.075));
      s.facade.forEach((o) => { o.position.copy(o.userData.base); o.position.z += f * 26; o.position.y += f * 1.5; o.visible = f < 0.995; });
      s.group.position.y = i * gap * st.explode + (i >= PU.level ? st.lift * (60 + i * 6) : 0);
    });
    finF.opacity = 1 - ease(clamp01(st.cut * 1.2));
    M.glass.opacity = 0.34 * (1 - ease(clamp01(st.cut * 1.4)));
    M.rail.opacity = 0.28 * (1 - ease(clamp01(st.cut * 1.4)));
    roof.position.y = 9 * gap * st.explode + st.lift * 120;
    setPlan(st.plan);

    // pins
    pinsOn = st.pins > 0.01;
    pinGroup.visible = pinsOn;
    pins.forEach((p, i) => {
      const f = easeOut(clamp01(st.pins * 2.2 - i * 0.12));
      const h = 26 + (i % 3) * 7;
      p.stem.scale.set(1, Math.max(0.001, h * f), 1);
      p.head.position.y = h * f + 3.6;
      p.head.scale.setScalar(Math.max(0.001, f * (i === activePin ? 1.35 : 1)));
      p.head.material = i === activePin ? pinOn : pinMat;
      p.pos.set(p.x, p.head.position.y + 6, p.z);
    });

    // camera
    const asp = camera.aspect;
    const portrait = asp < 0.95;
    const kAsp = portrait ? Math.min(1.75, Math.pow(1.05 / asp, 0.62)) : asp < 1.3 ? 1.12 : 1;
    let r = st.r * kAsp, phi = st.phi, th = st.th;
    if (intro < 1) {
      const e = easeOut(intro);
      r *= lerp(1.55, 1, e); phi = lerp(1.05, phi, e); th = lerp(-0.05, th, e);
    }
    sph.set(r, phi, th);
    camera.position.setFromSpherical(sph).add(st.t);
    camera.position.y = Math.max(camera.position.y, 1.4);
    camera.fov = portrait ? st.fov * 1.22 : st.fov;
    camera.lookAt(st.t);
    const sx = portrait ? 0 : st.sx;
    const sy = portrait ? 0.12 + 0.1 * st.studio : 0;
    camera.setViewOffset(W, H, -sx * W, sy * H, W, H);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);

    // the backdrop word stays behind the model, facing the hero camera
    if (word.visible) {
      tmpB.copy(st.t).sub(camera.position).setY(0).normalize();
      word.position.copy(st.t).addScaledVector(tmpB, 120);
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.aspect * (r + 120);
      tmpA.set(-tmpB.z, 0, tmpB.x); // camera right on the ground plane
      word.position.addScaledVector(tmpA, -(portrait ? 0 : st.sx) * half * 1.1);
      word.position.y = st.t.y - 6;
      word.lookAt(camera.position.x, word.position.y, camera.position.z);
      word.scale.setScalar(lerp(0.92, 1, easeOut(intro)));
    }
    const key = `${st.tod.toFixed(4)}|${studio.toFixed(3)}|${st.cut.toFixed(3)}|${st.explode.toFixed(3)}|${st.lift.toFixed(3)}|${st.plan.toFixed(3)}|${st.reveal.toFixed(0)}|${intro.toFixed(3)}`;
    if (key !== lastShadowKey) { renderer.shadowMap.needsUpdate = true; lastShadowKey = key; }
  }

  // ---- moving things
  const pt = { x: 0, z: 0, dir: 0 };
  function animateLife(time, dt) {
    if (U.uReveal.value < 30) return;
    for (let i = 0; i < people.length; i++) {
      const p = people[i], R = routes[p.r];
      if (!reducedMotion) p.s = (p.s + p.v * dt + R.L) % R.L;
      routeAt(R.pts, p.s, pt);
      const bob = reducedMotion ? 0 : Math.abs(Math.sin(time * 6 + p.ph)) * 0.05;
      o3.position.set(pt.x + Math.cos(pt.dir) * p.off, 0.27 + bob, pt.z - Math.sin(pt.dir) * p.off);
      o3.rotation.set(0, pt.dir + (p.v < 0 ? Math.PI : 0), 0);
      o3.scale.set(1, 1, 1);
      o3.updateMatrix();
      peopleIM.setMatrixAt(i, o3.matrix);
    }
    peopleIM.instanceMatrix.needsUpdate = true;
    boats.forEach((b, i) => {
      if (!reducedMotion) b.x += b.v * dt;
      if (b.x > 560) b.x = -560; if (b.x < -560) b.x = 560;
      const rock = reducedMotion ? 0 : Math.sin(time * 1.3 + i) * 0.03;
      o3.position.set(b.x, RIVER.y - 0.2, b.z); o3.rotation.set(rock, b.v > 0 ? 0 : Math.PI, 0); o3.scale.set(b.len, 1, 1); o3.updateMatrix();
      hullIM.setMatrixAt(i, o3.matrix);
      o3.scale.set(b.len, 1, 1); o3.updateMatrix(); cabinIM.setMatrixAt(i, o3.matrix);
    });
    hullIM.instanceMatrix.needsUpdate = cabinIM.instanceMatrix.needsUpdate = true;
    pins.forEach((p, i) => {
      const k = ((time * 0.45 + i * 0.17) % 1);
      p.ring.scale.setScalar(1 + k * 2.4);
      p.ring.material.opacity = (1 - k) * 0.55 * (i === activePin ? 1.6 : 1);
    });
  }

  // ---- labels (room names on the plan, places on the map)
  const labelEls = [];
  const mkLabel = (html, cls) => { const el = document.createElement('div'); el.className = 'flabel ' + cls; el.innerHTML = html; labels.append(el); labelEls.push(el); return el; };
  const roomLabels = planRooms.filter((r) => r.w * pxk > 1.6).map((r) => {
    const [ax, az] = toW(r.x, r.y), [bx, bz] = toW(r.x + r.w, r.y + r.h);
    return { el: mkLabel(`<strong>${r.name}</strong><span>${r.area} m²</span>`, 'flabel-room'), pos: new THREE.Vector3((ax + bx) / 2, floorY + 1.2, (az + bz) / 2) };
  });
  const pinLabels = pins.map((p) => ({ el: mkLabel(`<strong>${p.name}</strong><span>${p.min} min walk</span>`, 'flabel-pin'), p }));
  const homeLabel = { el: mkLabel('<strong>Terra Habitat</strong>', 'flabel-pin flabel-home'), pos: new THREE.Vector3(0, 34, 2) };
  const proj = new THREE.Vector3();
  function placeLabel(el, world, show) {
    if (!show) { if (el.dataset.on) { el.dataset.on = ''; el.style.opacity = '0'; } return; }
    proj.copy(world).project(camera);
    const x = (proj.x * 0.5 + 0.5) * W, y = (-proj.y * 0.5 + 0.5) * H;
    const vis = proj.z < 1 && x > -40 && x < W + 40 && y > -20 && y < H + 20;
    if (!el._w) el._w = el.offsetWidth || 160;
    const half = el._w / 2 + 12;
    el.style.transform = `translate(${Math.min(Math.max(x, half), W - half).toFixed(1)}px, ${y.toFixed(1)}px)`;
    el.style.opacity = vis ? '1' : '0';
    el.dataset.on = '1';
  }
  function updateLabels(st) {
    const planShow = st.plan > 0.6 && st.lift > 0.6;
    roomLabels.forEach((l) => {
      planStorey.group.localToWorld(tmpA.copy(l.pos));
      placeLabel(l.el, tmpA, planShow);
    });
    placeLabel(homeLabel.el, homeLabel.pos, st.pins > 0.6);
    pinLabels.forEach((l, i) => {
      placeLabel(l.el, l.p.pos, st.pins > 0.6 && l.p.head.scale.x > 0.6);
      l.el.classList.toggle('is-on', i === activePin);
    });
  }

  // ---- loop
  let running = false, onScreen = true, dirty = true, started = false;
  let P = 0, Ps = 0, lastPs = -1, introT = reducedMotion ? 1 : 0, introStart = 0;
  let last = performance.now(), time = 0, frames = 0, slowAcc = 0;
  const st = { t: new THREE.Vector3() };
  let scrollYv = scrollY;
  addEventListener('scroll', () => { scrollYv = scrollY; kick(); }, { passive: true });

  function renderFrame() {
    if (reflect && U.uReveal.value > 60 && renderReflection(camera)) waterU.uHasRefl.value = 1;
    else waterU.uHasRefl.value = 0;
    if (composer) composer.render(); else renderer.render(scene, camera);
  }

  function frame(now) {
    if (!onScreen || document.hidden) { running = false; return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    // adaptive resolution: step down if frames are slow for a while
    if (!reducedMotion && started) {
      frames++;
      slowAcc += dt > 0.034 ? 1 : dt < 0.02 ? -0.5 : 0;
      if (frames > 90) {
        if (slowAcc > 45 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); resize(); }
        frames = 0; slowAcc = 0;
      }
    }
    P = progressAt(scrollYv);
    let target = P;
    if (reducedMotion) {
      const ch = Math.min(CHAPTER_REST.length - 1, Math.floor(P + 0.35));
      target = CHAPTER_REST[ch];
      Ps = target;
    } else {
      Ps += (target - Ps) * (1 - Math.exp(-dt * 3.2));
      if (Math.abs(target - Ps) < 0.0004) Ps = target;
    }
    if (started && introT < 1) introT = Math.min(1, (now - introStart) / 2400);
    const settling = Ps !== target || (started && introT < 1);
    const changed = Ps !== lastPs;
    lastPs = Ps;
    stateAt(Ps, st);
    if (settling || changed || dirty || !reducedMotion) {
      apply(st, introT);
      U.uTime.value = time;
      waterU.uTime.value = time;
      U.uWind.value = reducedMotion ? 0 : 0.75 + Math.sin(time * 0.31) * 0.35;
      animateLife(time, dt);
      renderFrame();
      updateLabels(st);
      onFrame({ P: Ps, tod: st.tod, studio: st.studio, chapter: Math.min(chapters.length - 1, Math.floor(Ps + 0.3)) });
      dirty = false;
    }
    if (!reducedMotion || settling) requestAnimationFrame(frame);
    else running = false;
  }
  function kick() {
    if (running || !onScreen || document.hidden || !started) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  resize();
  addEventListener('resize', () => { resize(); kick(); });
  new ResizeObserver(() => { resize(); kick(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { dirty = true; kick(); } });

  // ---- warm up: compile every program with everything visible, then draw the first frame
  P = Ps = progressAt(scrollY);
  stateAt(Ps, st);
  apply(st, introT);
  const hiddenNow = [];
  scene.traverse((o) => { if (!o.visible) { hiddenNow.push(o); o.visible = true; } });
  planGroup.visible = true;
  // compile the variants that will really be used: on desktop the scene is drawn into the composer's target
  if (composer) renderer.setRenderTarget(composer.readBuffer);
  try { if (renderer.compileAsync) await renderer.compileAsync(scene, camera); else renderer.compile(scene, camera); } catch { renderer.compile(scene, camera); }
  renderer.setRenderTarget(null);
  onProgress(0.86);
  await tick();
  // one throwaway frame with the full world and plan visible, so every variant is linked before the curtain lifts
  U.uReveal.value = 2000; waterU.uReveal.value = 2000; setPlan(1);
  renderFrame();
  hiddenNow.forEach((o) => { o.visible = false; });
  lastPlan = -1;
  apply(st, introT);
  animateLife(0, 0);
  renderFrame();
  onProgress(1);

  return {
    /** lift-off: starts the intro choreography and the loop */
    start() {
      started = true;
      introStart = performance.now();
      dirty = true;
      const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) { dirty = true; kick(); } }, { rootMargin: '120px' });
      io.observe(canvas.parentElement);
      kick();
    },
    measure() { measure(); dirty = true; kick(); },
    setPin(i) { activePin = i; dirty = true; kick(); },
    pins: PINS,
  };
}
