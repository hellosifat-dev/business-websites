// The planet: ocean and land with a day and night side, city lights built from the land mask and
// hub density, analytic atmospheric scattering, slow cloud wisps, glowing lane ribbons, instanced
// ship and aircraft tracers, hub beacons, a small satellite constellation and a starfield.
// Shared by the home page film and the hub pages.
import * as THREE from './vendor/three.min.js';
import { SimplexNoise } from './vendor/three.min.js';
import { DEG, toXYZ, landBits, landPoints } from './geo.js';
import { LAND_W, LAND_H } from './land.js';
import { lanePath } from './routes.js';

export const MODE_RGB = { sea: [1.0, 0.36, 0.12], air: [0.5, 0.74, 1.0], land: [0.98, 0.9, 0.78] };
const SIGNAL = new THREE.Color(1.0, 0.36, 0.12);

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const frame = () => new Promise(r => requestAnimationFrame(() => r()));

// Major metro areas, so the night side reads like the real planet. Weight scales the glow.
const CITIES = [
  [35.68, 139.69, 1], [34.69, 135.5, .7], [37.57, 126.98, .8], [39.9, 116.4, .9], [39.13, 117.2, .6], [31.23, 121.47, 1], [30.27, 120.15, .6],
  [32.06, 118.8, .5], [30.59, 114.3, .6], [29.56, 106.55, .6], [30.66, 104.07, .6], [34.34, 108.94, .5], [23.13, 113.26, .9], [22.54, 114.06, .8],
  [25.03, 121.56, .6], [14.6, 120.98, .7], [21.03, 105.85, .5], [10.82, 106.63, .6], [13.76, 100.5, .7], [3.14, 101.69, .5], [-6.2, 106.85, .8],
  [-7.25, 112.75, .5], [23.81, 90.41, .9], [22.57, 88.36, .8], [28.61, 77.21, 1], [31.55, 74.34, .6], [24.86, 67.0, .7], [19.08, 72.88, .9],
  [12.97, 77.59, .6], [13.08, 80.27, .6], [17.39, 78.49, .5], [23.02, 72.57, .5], [26.85, 80.95, .5], [25.6, 85.1, .5], [6.93, 79.86, .3], [16.84, 96.17, .4],
  [35.69, 51.39, .7], [24.71, 46.68, .5], [33.31, 44.36, .5], [41.01, 28.98, .8], [39.93, 32.86, .4], [30.04, 31.24, .9], [32.08, 34.78, .4],
  [51.51, -0.13, .9], [53.48, -2.24, .5], [48.86, 2.35, .9], [40.42, -3.7, .6], [41.39, 2.17, .5], [38.72, -9.14, .4], [41.9, 12.5, .6], [45.46, 9.19, .6],
  [52.52, 13.4, .6], [53.55, 9.99, .5], [48.14, 11.58, .5], [50.11, 8.68, .5], [51.45, 7.0, .6], [52.37, 4.9, .5], [50.85, 4.35, .5], [52.23, 21.01, .5],
  [48.21, 16.37, .4], [47.5, 19.04, .4], [55.76, 37.62, .8], [59.93, 30.36, .5], [50.45, 30.52, .5], [59.33, 18.07, .3], [37.98, 23.73, .4],
  [6.52, 3.38, .7], [-4.44, 15.27, .5], [-26.2, 28.05, .6], [-33.92, 18.42, .4], [-1.29, 36.82, .4], [9.03, 38.74, .4], [33.57, -7.59, .5],
  [36.75, 3.06, .4], [5.6, -0.19, .4], [15.5, 32.56, .3], [-8.84, 13.23, .3], [12.0, 8.5, .4],
  [40.71, -74.0, 1], [42.36, -71.06, .5], [39.95, -75.17, .5], [38.9, -77.04, .5], [41.88, -87.63, .8], [42.33, -83.05, .4], [43.65, -79.38, .6],
  [45.5, -73.57, .4], [33.75, -84.39, .5], [25.76, -80.19, .6], [29.76, -95.37, .6], [32.78, -96.8, .6], [39.74, -104.99, .4], [33.45, -112.07, .5],
  [34.05, -118.24, 1], [37.77, -122.42, .6], [47.61, -122.33, .5], [19.43, -99.13, .9], [20.66, -103.35, .4], [25.69, -100.32, .4], [4.71, -74.07, .6],
  [-12.05, -77.04, .6], [-33.45, -70.67, .5], [-34.6, -58.38, .8], [-23.55, -46.63, 1], [-22.91, -43.17, .7], [-19.92, -43.94, .4], [10.49, -66.88, .4],
  [-33.87, 151.21, .6], [-37.81, 144.96, .5], [-27.47, 153.03, .4], [-31.95, 115.86, .3], [-36.85, 174.76, .3],
];

// Equirect textures are laid out to match three's SphereGeometry uvs: u = (lon + 90) / 360, north at the top.
const texX = (lon, W) => ((((lon + 90) / 360) % 1) + 1) % 1 * W;
const texY = (lat, H) => ((90 - lat) / 180) * H;

function landTexture() {
  const bits = landBits();
  const img = new ImageData(LAND_W, LAND_H);
  for (let r = 0; r < LAND_H; r++) for (let c = 0; c < LAND_W; c++) {
    const v = bits[r * LAND_W + c] ? 255 : 0;
    const x = (c + LAND_W / 4 * 3) % LAND_W; // shift so lon -90 sits at u = 0
    const i = (r * LAND_W + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  const a = document.createElement('canvas'); a.width = LAND_W; a.height = LAND_H;
  a.getContext('2d').putImageData(img, 0, 0);
  const c = document.createElement('canvas'); c.width = LAND_W * 2; c.height = LAND_H * 2;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = true; ctx.filter = 'blur(1px)';
  ctx.drawImage(a, 0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

// City lights: land mask x (hub density + metro density), drawn as thousands of warm specks.
function lightsTexture(hubs, small) {
  const W = small ? 2048 : 4096, H = W / 2;
  const GW = 720, GH = 360;
  const dens = new Float32Array(GW * GH);
  const add = (lat, lon, w, sigma) => {
    const r0 = Math.floor((90 - lat) * 2), c0 = Math.floor((lon + 180) * 2), span = Math.ceil(sigma * 2 * 3);
    for (let dr = -span; dr <= span; dr++) {
      const r = r0 + dr; if (r < 0 || r >= GH) continue;
      const la = 90 - (r + 0.5) / 2, k = Math.cos(la * DEG);
      for (let dc = -span; dc <= span; dc++) {
        const c = (c0 + dc + GW) % GW;
        const dy = dr / 2, dx = (dc / 2) * k;
        dens[r * GW + c] += w * Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
      }
    }
  };
  for (const h of hubs) add(h.lat, h.lon, 1.25, 2.6);
  for (const [la, lo, w] of CITIES) { add(la, lo, w * 0.9, 1.1 + w * 0.9); add(la, lo, w * 0.5, 4.5); }
  const bits = landBits();
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  const R = rng(7);
  const N = small ? 90000 : 240000;
  const px = W / 2048;
  for (let i = 0; i < N; i++) {
    const lat = Math.asin(2 * R() - 1) / DEG, lon = R() * 360 - 180;
    const r = Math.min(GH - 1, Math.floor((90 - lat) * 2)), cc = Math.min(GW - 1, Math.floor((lon + 180) * 2));
    if (!bits[r * GW + cc]) continue;
    const d = dens[r * GW + cc] + 0.035;
    if (R() > Math.min(1, d * 0.85)) continue;
    const b = Math.min(1, 0.22 + d * 0.7) * (0.5 + R() * 0.5);
    const warm = R();
    ctx.fillStyle = warm > 0.86 ? `rgba(255,236,200,${b})` : `rgba(255,${150 + Math.floor(warm * 50)},${70 + Math.floor(warm * 40)},${b * 0.8})`;
    const s = Math.max(1, (d > 0.9 && R() > 0.5 ? 2 : 1.25) * px * 0.62);
    ctx.fillRect(texX(lon, W), texY(lat, H), s, s);
  }
  // soft metro glow
  for (const [la, lo, w] of [...CITIES, ...hubs.map(h => [h.lat, h.lon, 1.1])]) {
    const x = texX(lo, W), y = texY(la, H), rad = (6 + w * 10) * px;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(255,190,120,${0.22 * w})`); g.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // soften the square specks so close-ups read as points of light
  const c2 = document.createElement('canvas'); c2.width = W; c2.height = H;
  const g2 = c2.getContext('2d');
  g2.filter = 'blur(0.7px)'; g2.drawImage(c, 0, 0); g2.filter = 'none';
  g2.globalCompositeOperation = 'lighter'; g2.globalAlpha = 0.45; g2.drawImage(c, 0, 0);
  const t = new THREE.CanvasTexture(c2);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

// Cloud cover: two channels of stretched fbm so wisps follow latitude bands, baked in chunks.
async function cloudTexture(small, onRow) {
  const W = small ? 384 : 768, H = W / 2;
  const noise = new SimplexNoise({ random: rng(11) });
  const img = new ImageData(W, H);
  const fbm = (x, y, z, oct) => { let a = 0, f = 1, amp = 0.5; for (let o = 0; o < oct; o++) { a += amp * noise.noise3d(x * f, y * f, z * f); f *= 2.03; amp *= 0.5; } return a; };
  const oct = small ? 4 : 5;
  for (let r = 0; r < H; r++) {
    const lat = 90 - ((r + 0.5) / H) * 180, cl = Math.cos(lat * DEG), sl = Math.sin(lat * DEG);
    const band = 0.55 + 0.45 * Math.cos(lat * DEG * 3.2) ** 2; // more cloud in the tropics and mid latitudes
    for (let x = 0; x < W; x++) {
      const lon = (x / W) * 360 - 90;
      const px = cl * Math.sin(lon * DEG), pz = cl * Math.cos(lon * DEG);
      const w1 = fbm(px * 1.4 + 3.1, sl * 1.4, pz * 1.4, 2) * 0.9;
      const a = fbm(px * 2.2 + w1, sl * 5.2, pz * 2.2 - w1, oct);
      const b = fbm(px * 2.6 - 7.3, sl * 6.0 + w1, pz * 2.6 + 4.1, oct);
      const i = (r * W + x) * 4;
      img.data[i] = Math.max(0, Math.min(255, (0.5 + a * 0.95) * 255 * band));
      img.data[i + 1] = Math.max(0, Math.min(255, (0.5 + b * 0.95) * 255 * band));
      img.data[i + 2] = 0; img.data[i + 3] = 255;
    }
    if (r % 24 === 23) { onRow?.(r / H); await frame(); }
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.getContext('2d').putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

const surfaceVS = `varying vec3 vN; varying vec3 vW; varying vec2 vUv;
void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

const cloudFn = `float cloudA(vec2 uv){
  vec4 a = texture2D(uClouds, uv + vec2(uShift, 0.0));
  vec4 b = texture2D(uClouds, uv + vec2(uShift * 1.55 + 0.37, 0.0));
  float c = mix(a.r, b.g, 0.5 + 0.5 * sin(uTime * 0.035));
  return smoothstep(0.5, 0.86, c);
}`;

// Ribbon (constant pixel width) material for lanes and routes
function ribbonMaterial(laneCount) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uRes: { value: new THREE.Vector2(1, 1) }, uWidth: { value: 1.6 }, uTime: { value: 0 },
      uLane: { value: Array.from({ length: Math.max(1, laneCount) }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uAlpha: { value: 1 }, uRoute: { value: 0 }, uHead: { value: 0 }, uNow: { value: 0 },
    },
    vertexShader: `attribute vec3 aPrev; attribute vec3 aNext; attribute float aSide; attribute float aU; attribute float aLane; attribute float aLen; attribute vec3 aColor;
      uniform vec2 uRes; uniform float uWidth; uniform vec4 uLane[${Math.max(1, laneCount)}];
      varying float vU; varying float vSide; varying vec4 vSt; varying vec3 vColor; varying float vLen; varying float vFace; varying float vAlive;
      void main(){
        mat4 pm = projectionMatrix * modelViewMatrix;
        vec4 c = pm * vec4(position, 1.0); vec4 p = pm * vec4(aPrev, 1.0); vec4 n = pm * vec4(aNext, 1.0);
        vAlive = (c.w > 0.02 && p.w > 0.02 && n.w > 0.02) ? 1.0 : 0.0;
        vec2 asp = vec2(uRes.x / uRes.y, 1.0);
        vec2 a = c.xy / max(c.w, 0.02), b = p.xy / max(p.w, 0.02), e = n.xy / max(n.w, 0.02);
        vec2 d1 = (a - b) * asp, d2 = (e - a) * asp;
        if (length(d1) < 1e-6) d1 = d2; if (length(d2) < 1e-6) d2 = d1;
        vec2 t = normalize(normalize(d1 + 1e-7) + normalize(d2 + 1e-7) + 1e-7);
        vec2 nrm = vec2(-t.y, t.x) / asp;
        vSt = uLane[int(aLane + 0.5)];
        float w = uWidth * (1.0 + vSt.y * 0.9);
        c.xy += nrm * aSide * w / uRes.y * c.w;
        gl_Position = c;
        vU = aU; vSide = aSide; vColor = aColor; vLen = aLen;
        vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
        vFace = dot(normalize(wp), normalize(cameraPosition - wp));
      }`,
    fragmentShader: `uniform float uTime; uniform float uAlpha; uniform float uRoute; uniform float uHead; uniform float uNow;
      varying float vU; varying float vSide; varying vec4 vSt; varying vec3 vColor; varying float vLen; varying float vFace; varying float vAlive;
      void main(){
        if (vAlive < 0.999) discard;
        if (vU > vSt.z) discard;
        float across = 1.0 - abs(vSide);
        float core = smoothstep(0.0, 0.85, across);
        float s = vU * vLen * 14.0;
        float dash = pow(fract(s - uTime * 0.55), 10.0);
        float face = smoothstep(-0.05, 0.25, vFace);
        float a; vec3 col = vColor;
        if (uRoute > 0.5) {
          float done = step(vU, uNow);
          float ahead = (1.0 - done) * (0.35 + 0.65 * step(0.5, fract(s * 1.6)));
          float head = exp(-abs(vU - uHead) * vLen * 9.0);
          a = (done * 1.0 + ahead * 0.55 + head * 1.6) * core;
          col = mix(col, vec3(1.0, 0.92, 0.8), head * 0.6) * (1.2 + done * 0.9 + head * 2.0);
        } else {
          a = (0.28 + 0.72 * dash * (0.25 + vSt.y)) * core;
          col *= 0.8 + vSt.y * 1.6 + dash * vSt.y * 1.2;
        }
        gl_FragColor = vec4(col, a * vSt.x * face * uAlpha);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
}

function ribbonGeometry(paths) {
  // paths: [{ pts: [[x,y,z]...], lane, color: [r,g,b], len }]
  let count = 0; for (const p of paths) count += p.pts.length;
  const pos = new Float32Array(count * 6), prev = new Float32Array(count * 6), next = new Float32Array(count * 6);
  const side = new Float32Array(count * 2), u = new Float32Array(count * 2), lane = new Float32Array(count * 2), len = new Float32Array(count * 2), col = new Float32Array(count * 6);
  const idx = [];
  let v = 0;
  for (const p of paths) {
    const n = p.pts.length;
    for (let i = 0; i < n; i++) {
      const c = p.pts[i], a = p.pts[Math.max(0, i - 1)], b = p.pts[Math.min(n - 1, i + 1)];
      for (let s = 0; s < 2; s++) {
        const k = v * 2 + s;
        pos.set(c, k * 3); prev.set(a, k * 3); next.set(b, k * 3); col.set(p.color, k * 3);
        side[k] = s ? 1 : -1; u[k] = i / (n - 1); lane[k] = p.lane; len[k] = p.len;
      }
      if (i < n - 1) { const k = v * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      v++;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aPrev', new THREE.BufferAttribute(prev, 3));
  g.setAttribute('aNext', new THREE.BufferAttribute(next, 3));
  g.setAttribute('aSide', new THREE.BufferAttribute(side, 1));
  g.setAttribute('aU', new THREE.BufferAttribute(u, 1));
  g.setAttribute('aLane', new THREE.BufferAttribute(lane, 1));
  g.setAttribute('aLen', new THREE.BufferAttribute(len, 1));
  g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

// Arc-length sampler over a dense polyline
export function sampler(pts) {
  const n = pts.length;
  return (t, out = [0, 0, 0]) => {
    const f = Math.min(n - 1.0001, Math.max(0, t * (n - 1))), i = Math.floor(f), k = f - i;
    const a = pts[i], b = pts[i + 1];
    out[0] = a[0] + (b[0] - a[0]) * k; out[1] = a[1] + (b[1] - a[1]) * k; out[2] = a[2] + (b[2] - a[2]) * k;
    return out;
  };
}

export async function buildEarth(renderer, { hubs, lanes, small = false, onStep = () => {} }) {
  const group = new THREE.Group();
  const U = { uSun: { value: new THREE.Vector3(0.5, 0.3, 0.8).normalize() }, uTime: { value: 0 }, uShift: { value: 0 } };
  const disposables = [];
  const track = o => { disposables.push(o); return o; };

  onStep('Plotting the coastlines', 0.05);
  await frame();
  const landTex = track(landTexture());
  const pts = landPoints(small ? 22000 : 38000);
  onStep('Switching on the cities', 0.2);
  await frame();
  const lightsTex = track(lightsTexture(hubs, small));
  onStep('Seeding the cloud cover', 0.35);
  await frame();
  const cloudTex = track(await cloudTexture(small, f => onStep('Seeding the cloud cover', 0.35 + f * 0.3)));
  onStep(`Charting ${lanes.length} lanes`, 0.68);
  await frame();

  // Planet surface
  const surfaceMat = track(new THREE.ShaderMaterial({
    uniforms: { ...U, uLand: { value: landTex }, uLights: { value: lightsTex }, uClouds: { value: cloudTex }, uDim: { value: 1 }, uLightsK: { value: 1 } },
    vertexShader: surfaceVS,
    fragmentShader: `uniform sampler2D uLand; uniform sampler2D uLights; uniform sampler2D uClouds; uniform vec3 uSun; uniform float uDim; uniform float uLightsK; uniform float uShift; uniform float uTime;
      varying vec3 vN; varying vec3 vW; varying vec2 vUv;
      ${cloudFn}
      void main(){
        vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW);
        float ndl = dot(n, uSun);
        float day = smoothstep(-0.06, 0.3, ndl);
        float land = texture2D(uLand, vUv).r;
        vec3 oceanDay = vec3(0.012, 0.05, 0.13), landDay = vec3(0.075, 0.12, 0.19);
        vec3 oceanNight = vec3(0.003, 0.007, 0.016), landNight = vec3(0.006, 0.01, 0.019);
        vec3 dayCol = mix(oceanDay, landDay, land) * (0.32 + 1.0 * max(ndl, 0.0));
        vec3 col = mix(mix(oceanNight, landNight, land), dayCol, day);
        vec3 h = normalize(uSun + v);
        float nh = max(dot(n, h), 0.0);
        float glint = (pow(nh, 160.0) * 4.0 + pow(nh, 18.0) * 0.12) * (1.0 - land) * smoothstep(0.0, 0.12, ndl);
        col += vec3(1.0, 0.8, 0.58) * glint;
        float twi = exp(-ndl * ndl * 38.0);
        col += vec3(0.34, 0.1, 0.03) * twi * 0.16;
        float cl = cloudA(vUv);
        float night = 1.0 - smoothstep(-0.16, 0.05, ndl);
        col += texture2D(uLights, vUv).rgb * night * uLightsK * (1.0 - cl * 0.6) * 1.7;
        float mu = max(dot(n, v), 0.0);
        float fres = pow(1.0 - mu, 4.0);
        col += (vec3(0.16, 0.38, 1.0) * smoothstep(-0.25, 0.5, ndl) + vec3(0.7, 0.28, 0.08) * twi * 0.5) * fres * 0.8;
        gl_FragColor = vec4(col * uDim, 1.0);
      }`,
  }));
  const seg = small ? [96, 72] : [160, 120];
  const surface = new THREE.Mesh(track(new THREE.SphereGeometry(1, ...seg)), surfaceMat);
  group.add(surface);

  // Land dots (the brand's dotted globe), lit by the sun
  const dotsMat = track(new THREE.ShaderMaterial({
    uniforms: { ...U, uColor: { value: new THREE.Color(0.62, 0.76, 0.98) }, uDim: surfaceMat.uniforms.uDim, uK: { value: 1 } },
    vertexShader: `attribute vec3 aCenter; attribute float aShade; uniform vec3 uSun; varying float vF; varying float vS; varying float vDay;
      void main(){
        vec3 n = normalize(aCenter);
        vec3 up = abs(n.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
        vec3 t = normalize(cross(up, n)); vec3 b = cross(n, t);
        vec3 p = n * 1.0006 + t * position.x + b * position.y;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vec3 wn = normalize(mat3(modelMatrix) * n);
        vF = dot(wn, normalize(cameraPosition - wp.xyz)); vS = aShade;
        vDay = smoothstep(-0.1, 0.35, dot(wn, uSun));
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uDim; uniform float uK; varying float vF; varying float vS; varying float vDay;
      void main(){ float a = smoothstep(-0.05, 0.5, vF);
        vec3 c = mix(vec3(0.03, 0.05, 0.09), uColor * 0.55, vDay) * vS * (0.45 + 0.55 * a);
        gl_FragColor = vec4(c * uDim, uK); }`,
    transparent: true, depthWrite: false,
  }));
  {
    const n = pts.length / 2;
    const base = new THREE.CircleGeometry(small ? 0.0058 : 0.0046, 6);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = base.index;
    geo.setAttribute('position', base.getAttribute('position'));
    const centers = new Float32Array(n * 3), shade = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      centers.set(toXYZ(pts[i * 2], pts[i * 2 + 1], 1), i * 3);
      shade[i] = 0.7 + 0.3 * Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
    }
    geo.setAttribute('aCenter', new THREE.InstancedBufferAttribute(centers, 3));
    geo.setAttribute('aShade', new THREE.InstancedBufferAttribute(shade, 1));
    geo.instanceCount = n;
    track(geo); track(base);
    const dots = new THREE.Mesh(geo, dotsMat);
    dots.frustumCulled = false; dots.renderOrder = 0;
    group.add(dots);
  }

  // Clouds
  const cloudMat = track(new THREE.ShaderMaterial({
    uniforms: { ...U, uClouds: { value: cloudTex }, uAlpha: { value: 0.85 } },
    vertexShader: surfaceVS,
    fragmentShader: `uniform sampler2D uClouds; uniform vec3 uSun; uniform float uShift; uniform float uTime; uniform float uAlpha;
      varying vec3 vN; varying vec3 vW; varying vec2 vUv;
      ${cloudFn}
      void main(){
        vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW);
        float ndl = dot(n, uSun);
        float day = smoothstep(-0.12, 0.3, ndl);
        float c = cloudA(vUv);
        float twi = exp(-ndl * ndl * 30.0);
        vec3 col = mix(vec3(0.012, 0.018, 0.03), vec3(0.85, 0.9, 1.0) * (0.35 + 0.85 * max(ndl, 0.0)), day) + vec3(1.0, 0.42, 0.16) * twi * 0.45;
        float edge = smoothstep(0.0, 0.4, dot(n, v));
        gl_FragColor = vec4(col, c * uAlpha * (0.3 + 0.7 * day) * edge);
      }`,
    transparent: true, depthWrite: false,
  }));
  const clouds = new THREE.Mesh(track(new THREE.SphereGeometry(1.011, ...seg)), cloudMat);
  clouds.renderOrder = 1;
  group.add(clouds);

  // Lanes
  const byId = Object.fromEntries(hubs.map(h => [h.id, h]));
  const lanePaths = lanes.map(([a, b, mode], i) => {
    const p = lanePath(a, b, mode, mode === 'air' ? 120 : 220);
    return { a, b, mode, i, pts: p.pts, angle: p.angle, at: sampler(p.pts) };
  });
  const laneMat = track(ribbonMaterial(lanes.length));
  laneMat.uniforms.uWidth.value = small ? 1.6 : 1.5;
  const laneGeo = track(ribbonGeometry(lanePaths.map(l => ({ pts: l.pts, lane: l.i, color: MODE_RGB[l.mode], len: l.angle }))));
  const laneMesh = new THREE.Mesh(laneGeo, laneMat);
  laneMesh.frustumCulled = false; laneMesh.renderOrder = 2;
  group.add(laneMesh);
  const laneState = lanePaths.map(() => ({ op: 0, glow: 0, draw: 0, tOp: 0.5, tGlow: 0.2, tDraw: 1 }));

  // Routes (tracked shipment, quoted lane): rebuilt on demand
  const routeMat = track(ribbonMaterial(1));
  routeMat.uniforms.uRoute.value = 1; routeMat.uniforms.uWidth.value = small ? 2.6 : 2.4;
  routeMat.uniforms.uLane.value[0].set(1, 0.4, 1, 0);
  const route = new THREE.Mesh(new THREE.BufferGeometry(), routeMat);
  route.frustumCulled = false; route.renderOrder = 3; route.visible = false;
  group.add(route);
  let routeData = null;
  function setRoute(paths, color = MODE_RGB.sea) {
    route.geometry.dispose();
    if (!paths || !paths.length) { route.visible = false; routeData = null; return; }
    const all = [];
    paths.forEach((p, k) => { (k ? p.slice(1) : p).forEach(q => all.push(q)); });
    let ang = 0; for (let i = 1; i < all.length; i++) { const a = all[i - 1], b = all[i]; ang += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
    route.geometry = ribbonGeometry([{ pts: all, lane: 0, color, len: ang }]);
    route.visible = true;
    routeData = { pts: all, at: sampler(all), angle: ang };
    return routeData;
  }

  // Tracers: instanced streaks between a head and a tail point
  const TN = small ? 140 : 340;
  const quad = new THREE.InstancedBufferGeometry();
  quad.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
  quad.setIndex([0, 1, 2, 0, 2, 3]);
  const aHead = new THREE.InstancedBufferAttribute(new Float32Array(TN * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const aTail = new THREE.InstancedBufferAttribute(new Float32Array(TN * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const aCol = new THREE.InstancedBufferAttribute(new Float32Array(TN * 3), 3);
  const aW = new THREE.InstancedBufferAttribute(new Float32Array(TN), 1);
  const aA = new THREE.InstancedBufferAttribute(new Float32Array(TN), 1).setUsage(THREE.DynamicDrawUsage);
  quad.setAttribute('aHead', aHead); quad.setAttribute('aTail', aTail); quad.setAttribute('aColor', aCol); quad.setAttribute('aWidth', aW); quad.setAttribute('aAlpha', aA);
  quad.instanceCount = TN;
  track(quad);
  const tracerMat = track(new THREE.ShaderMaterial({
    uniforms: { uRes: laneMat.uniforms.uRes, uGain: { value: small ? 2.2 : 1.6 } },
    vertexShader: `attribute vec3 aHead; attribute vec3 aTail; attribute vec3 aColor; attribute float aWidth; attribute float aAlpha;
      uniform vec2 uRes; varying vec2 vQ; varying vec3 vC; varying float vA;
      void main(){
        vec4 h = projectionMatrix * viewMatrix * vec4(aHead, 1.0);
        vec4 t = projectionMatrix * viewMatrix * vec4(aTail, 1.0);
        vA = (h.w > 0.02 && t.w > 0.02) ? aAlpha : 0.0;
        vec2 asp = vec2(uRes.x / uRes.y, 1.0);
        vec2 hs = h.xy / max(h.w, 0.02), ts = t.xy / max(t.w, 0.02);
        vec2 d = (hs - ts) * asp; float L = length(d); d = L > 1e-6 ? d / L : vec2(1.0, 0.0);
        vec2 nrm = vec2(-d.y, d.x) / asp; vec2 dn = d / asp;
        float wpx = aWidth / uRes.y * 2.0;
        vec4 p = mix(t, h, position.x);
        p.xy += nrm * position.y * wpx * 0.5 * p.w + dn * (position.x * 2.0 - 1.0) * wpx * 0.6 * p.w;
        gl_Position = p;
        vQ = position.xy; vC = aColor;
        vec3 wp = aHead; vA *= smoothstep(-0.02, 0.2, dot(normalize(wp), normalize(cameraPosition - wp)));
      }`,
    fragmentShader: `uniform float uGain; varying vec2 vQ; varying vec3 vC; varying float vA;
      void main(){
        float across = exp(-vQ.y * vQ.y * 3.2);
        float along = smoothstep(0.0, 1.0, vQ.x);
        float head = exp(-(1.0 - vQ.x) * 7.0);
        vec3 col = mix(vC, vec3(1.0, 0.96, 0.9), head * 0.7) * (0.7 + head * 2.6) * uGain;
        gl_FragColor = vec4(col, across * along * vA);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  const tracerMesh = new THREE.Mesh(quad, tracerMat);
  tracerMesh.frustumCulled = false; tracerMesh.renderOrder = 4;
  group.add(tracerMesh);
  // A single bright streak, used for the container falling onto Chattogram
  const cometGeo = new THREE.InstancedBufferGeometry();
  cometGeo.setAttribute('position', quad.getAttribute('position')); cometGeo.setIndex(quad.getIndex());
  const cHead = new THREE.InstancedBufferAttribute(new Float32Array(3), 3), cTail = new THREE.InstancedBufferAttribute(new Float32Array(3), 3);
  const cA = new THREE.InstancedBufferAttribute(new Float32Array([0]), 1);
  cometGeo.setAttribute('aHead', cHead); cometGeo.setAttribute('aTail', cTail);
  cometGeo.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array([1.0, 0.62, 0.3]), 3));
  cometGeo.setAttribute('aWidth', new THREE.InstancedBufferAttribute(new Float32Array([small ? 7 : 6]), 1));
  cometGeo.setAttribute('aAlpha', cA);
  cometGeo.instanceCount = 1;
  track(cometGeo);
  const comet = new THREE.Mesh(cometGeo, tracerMat);
  comet.frustumCulled = false; comet.renderOrder = 6; comet.visible = false;
  group.add(comet);
  function setComet(head, tail, a) {
    comet.visible = a > 0.001;
    if (!comet.visible) return;
    cHead.setXYZ(0, head.x, head.y, head.z); cTail.setXYZ(0, tail.x, tail.y, tail.z); cA.setX(0, a);
    cHead.needsUpdate = cTail.needsUpdate = cA.needsUpdate = true;
  }

  const R = rng(3);
  const tracers = Array.from({ length: TN }, () => ({ lane: 0, t: R(), dir: 1, a: 0, life: 1, seed: R() }));
  const laneWeight = lanePaths.map(() => 1);
  const laneWeightT = lanePaths.map(() => 1);
  let modeFilter = null;
  const modeOK = l => !modeFilter || modeFilter === l.mode;
  function pickLane() {
    let sum = 0;
    for (const l of lanePaths) sum += modeOK(l) ? laneWeight[l.i] * (0.6 + l.angle) : 0;
    if (sum <= 0) return Math.floor(R() * lanePaths.length);
    let r = R() * sum;
    for (const l of lanePaths) { r -= modeOK(l) ? laneWeight[l.i] * (0.6 + l.angle) : 0; if (r <= 0) return l.i; }
    return lanePaths.length - 1;
  }
  function spawn(tr, anywhere) {
    tr.lane = pickLane();
    const l = lanePaths[tr.lane];
    tr.dir = R() < 0.5 ? 1 : -1;
    tr.t = anywhere ? R() : 0;
    tr.a = 0;
    const c = MODE_RGB[l.mode];
    const i = tracers.indexOf(tr);
    aCol.setXYZ(i, c[0], c[1], c[2]);
    aW.setX(i, l.mode === 'air' ? (small ? 3.2 : 2.6) : (small ? 3.6 : 3.0));
    tr.len = l.mode === 'air' ? 0.07 : 0.035;
    tr.speed = (l.mode === 'air' ? 0.16 : l.mode === 'land' ? 0.06 : 0.045) * (0.75 + tr.seed * 0.5) / Math.max(0.15, l.angle);
  }
  tracers.forEach(tr => spawn(tr, true));
  aCol.needsUpdate = true; aW.needsUpdate = true;

  // Hub beacons
  const beaconGeo = new THREE.BufferGeometry();
  const bPos = new Float32Array(16 * 3), bSel = new Float32Array(16), bPhase = new Float32Array(16), bCol = new Float32Array(16 * 3), bSize = new Float32Array(16);
  hubs.forEach((h, i) => { bPos.set(toXYZ(h.lat, h.lon, 1.004), i * 3); bPhase[i] = i * 0.37 % 1; bCol.set([1, 1, 1], i * 3); bSize[i] = 1; });
  beaconGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
  beaconGeo.setAttribute('aSel', new THREE.BufferAttribute(bSel, 1).setUsage(THREE.DynamicDrawUsage));
  beaconGeo.setAttribute('aPhase', new THREE.BufferAttribute(bPhase, 1));
  beaconGeo.setAttribute('aColor', new THREE.BufferAttribute(bCol, 3).setUsage(THREE.DynamicDrawUsage));
  beaconGeo.setAttribute('aSize', new THREE.BufferAttribute(bSize, 1).setUsage(THREE.DynamicDrawUsage));
  beaconGeo.setDrawRange(0, hubs.length);
  track(beaconGeo);
  const beaconMat = track(new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uPx: { value: 1 }, uAlpha: { value: 1 } },
    vertexShader: `attribute float aSel; attribute float aPhase; attribute vec3 aColor; attribute float aSize; uniform float uTime; uniform float uPx;
      varying float vSel; varying float vP; varying vec3 vC; varying float vF;
      void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vec4 mv = viewMatrix * wp; gl_Position = projectionMatrix * mv;
        vF = smoothstep(0.0, 0.3, dot(normalize(wp.xyz), normalize(cameraPosition - wp.xyz)));
        vSel = aSel; vP = fract(uTime * 0.5 + aPhase); vC = aColor;
        gl_PointSize = (20.0 + aSel * 26.0) * aSize * uPx; }`,
    fragmentShader: `uniform float uAlpha; varying float vSel; varying float vP; varying vec3 vC; varying float vF;
      void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q);
        float core = smoothstep(0.24 - vSel * 0.04, 0.1, r);
        float ring = smoothstep(0.07, 0.0, abs(r - (0.28 + 0.68 * vP))) * (1.0 - vP);
        float halo = exp(-r * r * 9.0) * 0.35;
        vec3 c = mix(vec3(1.0), vec3(1.0, 0.42, 0.15), vSel) * vC;
        float a = (core * 1.6 + ring * (0.6 + vSel) + halo * (0.3 + vSel)) * vF * uAlpha;
        gl_FragColor = vec4(c * a * 1.4, a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  const beacons = new THREE.Points(beaconGeo, beaconMat);
  beacons.frustumCulled = false; beacons.renderOrder = 5;
  group.add(beacons);
  const hubSel = hubs.map(() => 0), hubSelT = hubs.map(() => 0);

  // Light pillars rising from selected hubs
  const beamGeo = track(new THREE.CylinderGeometry(0.0022, 0.006, 1, 10, 1, true).translate(0, 0.5, 0));
  const beamMat = track(new THREE.ShaderMaterial({
    uniforms: { uAlpha: { value: 1 } },
    vertexShader: `varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uAlpha; varying float vY; void main(){ float a = pow(clamp(1.0 - vY, 0.0, 1.0), 2.2) * uAlpha; gl_FragColor = vec4(vec3(1.0, 0.45, 0.16) * 2.2 * a, a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }));
  const beams = hubs.map(h => {
    const n = new THREE.Vector3(...toXYZ(h.lat, h.lon, 1));
    const m = new THREE.Mesh(beamGeo, beamMat);
    m.position.copy(n);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    m.scale.set(1, 0.0001, 1); m.visible = false; m.renderOrder = 5;
    group.add(m);
    return m;
  });

  // Moving marker (tracked shipment) and event ticks
  const markGeo = new THREE.BufferGeometry();
  const mPos = new Float32Array(24 * 3), mSel = new Float32Array(24), mPh = new Float32Array(24), mCol = new Float32Array(24 * 3), mSize = new Float32Array(24);
  markGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3).setUsage(THREE.DynamicDrawUsage));
  markGeo.setAttribute('aSel', new THREE.BufferAttribute(mSel, 1).setUsage(THREE.DynamicDrawUsage));
  markGeo.setAttribute('aPhase', new THREE.BufferAttribute(mPh, 1));
  markGeo.setAttribute('aColor', new THREE.BufferAttribute(mCol, 3).setUsage(THREE.DynamicDrawUsage));
  markGeo.setAttribute('aSize', new THREE.BufferAttribute(mSize, 1).setUsage(THREE.DynamicDrawUsage));
  markGeo.setDrawRange(0, 0);
  track(markGeo);
  const markMat = beaconMat.clone(); markMat.uniforms.uTime = U.uTime; track(markMat);
  const marks = new THREE.Points(markGeo, markMat);
  marks.frustumCulled = false; marks.renderOrder = 6;
  group.add(marks);
  function setMarks(list) {
    // list: [{ p: [x,y,z], sel, color: [r,g,b], size }]
    list.slice(0, 24).forEach((m, i) => { mPos.set(m.p, i * 3); mSel[i] = m.sel ?? 0; mCol.set(m.color || [1, 1, 1], i * 3); mSize[i] = m.size ?? 0.6; mPh[i] = (i * 0.29) % 1; });
    markGeo.setDrawRange(0, Math.min(24, list.length));
    for (const k of ['position', 'aSel', 'aColor', 'aSize', 'aPhase']) markGeo.attributes[k].needsUpdate = true;
  }

  // Satellite constellation with faint orbit lines
  const sats = new THREE.Group();
  {
    const SN = small ? 24 : 54, planes = small ? 3 : 5;
    const g = new THREE.BufferGeometry();
    const pu = new Float32Array(SN * 3), pv = new Float32Array(SN * 3), pr = new Float32Array(SN), ph = new Float32Array(SN), sp = new Float32Array(SN);
    const orbitLines = [];
    for (let p = 0; p < planes; p++) {
      const inc = (25 + p * 23) * DEG, raan = p * 67 * DEG, rad = 1.16 + p * 0.09;
      const u = new THREE.Vector3(Math.cos(raan), 0, Math.sin(raan));
      const v = new THREE.Vector3(-Math.sin(raan) * Math.cos(inc), Math.sin(inc), Math.cos(raan) * Math.cos(inc));
      const line = [];
      for (let k = 0; k <= 128; k++) { const a = (k / 128) * Math.PI * 2; line.push(u.clone().multiplyScalar(Math.cos(a) * rad).addScaledVector(v, Math.sin(a) * rad)); }
      orbitLines.push(line);
      for (let s = p; s < SN; s += planes) {
        pu.set([u.x, u.y, u.z], s * 3); pv.set([v.x, v.y, v.z], s * 3); pr[s] = rad; ph[s] = (s / SN) * Math.PI * 2 * 3.1; sp[s] = 0.05 + 0.02 / rad;
      }
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SN * 3), 3));
    g.setAttribute('aU', new THREE.BufferAttribute(pu, 3)); g.setAttribute('aV', new THREE.BufferAttribute(pv, 3));
    g.setAttribute('aR', new THREE.BufferAttribute(pr, 1)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1)); g.setAttribute('aSp', new THREE.BufferAttribute(sp, 1));
    track(g);
    const mat = track(new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uPx: beaconMat.uniforms.uPx, uAlpha: { value: 1 }, uSun: U.uSun },
      vertexShader: `attribute vec3 aU; attribute vec3 aV; attribute float aR; attribute float aPh; attribute float aSp; uniform float uTime; uniform float uPx; uniform vec3 uSun; varying float vLit;
        void main(){ float a = aPh + uTime * aSp; vec3 p = (aU * cos(a) + aV * sin(a)) * aR;
          vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          vec3 n = normalize(p); float sh = dot(n, uSun) < -sqrt(1.0 - 1.0 / (aR * aR)) ? 0.25 : 1.0; vLit = sh;
          gl_PointSize = clamp(9.0 / -mv.z, 2.0, 7.0) * uPx; }`,
      fragmentShader: `uniform float uAlpha; varying float vLit; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q);
          float a = exp(-r * 5.0) * uAlpha * vLit; gl_FragColor = vec4(vec3(0.85, 0.92, 1.0) * a * 1.8, a); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    const pts3 = new THREE.Points(g, mat);
    pts3.frustumCulled = false; pts3.renderOrder = 6;
    const lineMat = track(new THREE.LineBasicMaterial({ color: 0x6f8fc0, transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending }));
    for (const l of orbitLines) { const lg = track(new THREE.BufferGeometry().setFromPoints(l)); const ll = new THREE.Line(lg, lineMat); ll.renderOrder = 1; sats.add(ll); }
    sats.add(pts3);
    sats.userData = { mat, lineMat };
  }
  group.add(sats);

  // Atmosphere: analytic single scattering through a thin shell
  const ATM_R = 1.075;
  const atmoMat = track(new THREE.ShaderMaterial({
    uniforms: { uSun: U.uSun, uK: { value: 1 } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uSun; uniform float uK; varying vec3 vW;
      void main(){
        const float R = ${ATM_R.toFixed(3)};
        vec3 o = cameraPosition; vec3 d = normalize(vW - o);
        float tc = -dot(o, d); vec3 pc = o + d * tc; float h = length(pc);
        if (h > R) discard;
        float a = sqrt(R * R - h * h);
        float t0 = max(tc - a, 0.0);
        float path; vec3 pm;
        if (h < 1.0) { float g = sqrt(1.0 - h * h); float t1 = tc - g; path = max(t1 - t0, 0.0); pm = normalize(o + d * t1); }
        else { path = max(tc + a - t0, 0.0); pm = pc / h; }
        float k = path / (2.0 * sqrt(R * R - 1.0));
        float dens = h < 1.0 ? 0.42 : exp(-(h - 1.0) / ((R - 1.0) * 0.3));
        float I = k * dens;
        float mu = dot(pm, uSun);
        float lit = smoothstep(-0.12, 0.5, mu);
        float twi = exp(-mu * mu * 12.0);
        float fwd = pow(max(dot(d, uSun), 0.0), 8.0);
        vec3 col = vec3(0.2, 0.46, 1.0) * lit * 1.5 + vec3(1.0, 0.42, 0.14) * twi * (0.45 + 3.0 * fwd) + vec3(1.0, 0.8, 0.6) * fwd * fwd * 2.5 * smoothstep(-0.4, 0.2, mu);
        gl_FragColor = vec4(col * I * uK, 1.0);
      }`,
    side: THREE.BackSide, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  }));
  const atmo = new THREE.Mesh(track(new THREE.SphereGeometry(ATM_R, 96, 64)), atmoMat);
  atmo.renderOrder = 8;
  group.add(atmo);

  // Sun flare (occluded by the planet)
  const sunMat = track(new THREE.ShaderMaterial({
    uniforms: { uK: { value: 1 } },
    vertexShader: `varying vec2 vQ; void main(){ vQ = position.xy; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += position.xy * 9.0; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uK; varying vec2 vQ; void main(){ float r = length(vQ);
      float core = exp(-r * r * 260.0) * 30.0 + exp(-r * 9.0) * 0.9;
      float streak = exp(-vQ.y * vQ.y * 2400.0) * exp(-abs(vQ.x) * 3.0) * 2.2;
      vec3 c = vec3(1.0, 0.78, 0.55) * (core + streak) * uK; gl_FragColor = vec4(c, 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  const sun = new THREE.Mesh(track(new THREE.PlaneGeometry(2, 2)), sunMat);
  sun.frustumCulled = false; sun.renderOrder = 7;

  // Stars
  const stars = (() => {
    const N = small ? 1400 : 3200, R2 = rng(21);
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(N * 3), b = new Float32Array(N), c = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const u = R2() * 2 - 1, th = R2() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      p.set([s * Math.cos(th) * 90, u * 90, s * Math.sin(th) * 90], i * 3);
      b[i] = Math.pow(R2(), 3.2);
      const w = R2(); c.set(w > 0.85 ? [1, 0.85, 0.7] : w > 0.6 ? [0.75, 0.85, 1] : [1, 1, 1], i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aB', new THREE.BufferAttribute(b, 1)); g.setAttribute('aC', new THREE.BufferAttribute(c, 3));
    track(g);
    const m = track(new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uPx: beaconMat.uniforms.uPx, uK: { value: 1 } },
      vertexShader: `attribute float aB; attribute vec3 aC; uniform float uTime; uniform float uPx; varying float vB; varying vec3 vC;
        void main(){ vB = aB * (0.75 + 0.25 * sin(uTime * (0.6 + aB * 2.0) + position.x)); vC = aC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = (1.0 + aB * 2.6) * uPx; }`,
      fragmentShader: `uniform float uK; varying float vB; varying vec3 vC; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float a = smoothstep(1.0, 0.0, dot(q, q)) * (0.25 + vB * 1.6) * uK; gl_FragColor = vec4(vC * a, a); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    const s = new THREE.Points(g, m); s.frustumCulled = false; s.renderOrder = -1;
    return s;
  })();

  onStep('Placing the hubs', 0.78);

  const tmpA = [0, 0, 0], tmpB = [0, 0, 0];
  const v3 = new THREE.Vector3();
  let lastRegroup = 0;

  function update(dt, time, camera, res, pxRatio) {
    U.uTime.value = time;
    U.uShift.value = time * 0.0016;
    laneMat.uniforms.uTime.value = time; routeMat.uniforms.uTime.value = time;
    laneMat.uniforms.uRes.value.set(res.x, res.y);
    routeMat.uniforms.uRes.value.set(res.x, res.y);
    beaconMat.uniforms.uPx.value = pxRatio;
    const k = 1 - Math.exp(-dt * 4);
    lanePaths.forEach((l, i) => {
      const s = laneState[i];
      s.op += (s.tOp - s.op) * k; s.glow += (s.tGlow - s.glow) * k;
      laneMat.uniforms.uLane.value[i].set(s.op, s.glow, s.draw, 0);
      laneWeight[i] += (laneWeightT[i] - laneWeight[i]) * Math.min(1, dt * 2);
    });
    // regroup: tracers on lanes that lost their weight move to the active formation
    lastRegroup += dt;
    const regroup = lastRegroup > 0.05;
    if (regroup) lastRegroup = 0;
    tracers.forEach((tr, i) => {
      const l = lanePaths[tr.lane];
      tr.t += dt * tr.speed;
      const unwanted = laneWeightT[tr.lane] < 0.05 || !modeOK(l);
      const target = unwanted ? 0 : 1;
      tr.a += (target - tr.a) * Math.min(1, dt * (unwanted ? 3 : 1.4));
      if (tr.t > 1 + tr.len || (unwanted && tr.a < 0.02 && regroup && R() < 0.5)) { spawn(tr, unwanted); aCol.needsUpdate = true; aW.needsUpdate = true; }
      const L = lanePaths[tr.lane];
      const th = Math.min(1, tr.t), tt = Math.max(0, tr.t - tr.len);
      const h = L.at(tr.dir > 0 ? th : 1 - th, tmpA), t = L.at(tr.dir > 0 ? tt : 1 - tt, tmpB);
      aHead.setXYZ(i, h[0], h[1], h[2]); aTail.setXYZ(i, t[0], t[1], t[2]);
      const fadeIn = Math.min(1, tr.t / 0.06), fadeOut = tr.t > 1 ? Math.max(0, 1 - (tr.t - 1) / tr.len) : 1;
      aA.setX(i, tr.a * fadeIn * fadeOut * tracerAlpha);
    });
    aHead.needsUpdate = aTail.needsUpdate = aA.needsUpdate = true;
    // beacons
    hubs.forEach((h, i) => {
      hubSel[i] += (hubSelT[i] - hubSel[i]) * Math.min(1, dt * 6);
      bSel[i] = hubSel[i];
      const b = beams[i];
      b.visible = hubSel[i] > 0.01;
      b.scale.set(1, Math.max(0.0001, hubSel[i] * beamHeight), 1);
    });
    beaconGeo.attributes.aSel.needsUpdate = true;
    // sun billboard far along the sun direction
    sun.position.copy(U.uSun.value).multiplyScalar(60);
    sun.quaternion.copy(camera.quaternion);
  }

  let tracerAlpha = 1, beamHeight = 0.16;
  const api = {
    group, stars, sun, lanePaths, laneState, U, clouds, atmo, surface, sats, route, routeMat,
    setSun(v) { U.uSun.value.copy(v).normalize(); },
    setDim(d) { surfaceMat.uniforms.uDim.value = d; },
    setLights(k) { surfaceMat.uniforms.uLightsK.value = k; },
    setClouds(a) { cloudMat.uniforms.uAlpha.value = a; },
    setAtmo(k) { atmoMat.uniforms.uK.value = k; },
    setSunK(k) { sunMat.uniforms.uK.value = k; },
    setStars(k) { stars.material.uniforms.uK.value = k; },
    setSats(k) { sats.userData.mat.uniforms.uAlpha.value = k; sats.userData.lineMat.opacity = 0.09 * k; sats.visible = k > 0.01; },
    setTracerAlpha(a) { tracerAlpha = a; },
    setBeaconAlpha(a) { beaconMat.uniforms.uAlpha.value = a; beamMat.uniforms.uAlpha.value = a; },
    setBeamHeight(h) { beamHeight = h; },
    setLaneTargets(fn) { lanePaths.forEach((l, i) => { const [op, glow, w] = fn(l); laneState[i].tOp = op; laneState[i].tGlow = glow; laneWeightT[i] = w ?? op; }); },
    setLaneDraw(fn) { lanePaths.forEach((l, i) => { laneState[i].draw = fn(l, i); }); },
    setModeFilter(m) { modeFilter = m; },
    setHubFocus(ids) { hubs.forEach((h, i) => { hubSelT[i] = ids.has(h.id) ? 1 : 0; }); },
    setRoute, getRoute: () => routeData, setMarks, setComet,
    setDots(k) { dotsMat.uniforms.uK.value = k; },
    counts() { const c = { sea: 0, air: 0, land: 0 }; tracers.forEach(t => { if (t.a > 0.5) c[lanePaths[t.lane].mode]++; }); return c; },
    hubVec: id => { const h = byId[id]; return h ? new THREE.Vector3(...toXYZ(h.lat, h.lon, 1)) : null; },
    update,
    dispose() { disposables.forEach(d => d.dispose?.()); route.geometry.dispose(); },
  };
  return api;
}
