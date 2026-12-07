// Chattogram at dusk: a low-poly container terminal with a berthed ship, ship-to-shore cranes,
// yard stacks, light masts and a skyline, plus the one Meridian box that drops in from orbit.
import * as THREE from './vendor/three.min.js';
import { mergeGeometries, RoomEnvironment } from './vendor/three.min.js';
import { rng } from './earth.js';

const frame = () => new Promise(r => requestAnimationFrame(() => r()));
const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

const PALETTE = [
  ['#8e3427', 5], ['#244f7c', 5], ['#2f6a52', 3], ['#c9c4ba', 4], ['#b2652a', 3], ['#3b3f47', 4],
  ['#d3a33f', 2], ['#1b3456', 4], ['#6d2e2a', 2], ['#5a6b78', 3], ['#0f2a4a', 3],
];

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Corrugated steel: pale stripes multiplied by each container's colour
function corrugation() {
  return canvasTex(256, 64, (g, w, h) => {
    g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) {
      const grd = g.createLinearGradient(x, 0, x + 8, 0);
      grd.addColorStop(0, '#9a9a9a'); grd.addColorStop(0.35, '#f2f2f2'); grd.addColorStop(0.7, '#c4c4c4'); grd.addColorStop(1, '#8a8a8a');
      g.fillStyle = grd; g.fillRect(x, 0, 8, h);
    }
    g.fillStyle = 'rgba(40,40,40,.55)'; g.fillRect(0, 0, w, 4); g.fillRect(0, h - 5, w, 5);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h);
  });
}

function brandSide() {
  return canvasTex(2048, 440, (g, w, h) => {
    g.fillStyle = '#0d2747'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 22) {
      const grd = g.createLinearGradient(x, 0, x + 22, 0);
      grd.addColorStop(0, 'rgba(0,0,0,.35)'); grd.addColorStop(0.4, 'rgba(255,255,255,.08)'); grd.addColorStop(1, 'rgba(0,0,0,.3)');
      g.fillStyle = grd; g.fillRect(x, 0, 22, h);
    }
    g.fillStyle = '#081a31'; g.fillRect(0, 0, w, 18); g.fillRect(0, h - 22, w, 22); g.fillRect(0, 0, 26, h); g.fillRect(w - 26, 0, 26, h);
    // logo
    const cx = 250, cy = h / 2 + 6, r = 118;
    g.lineWidth = 22; g.strokeStyle = '#e9eef6'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#ff6a2b'; g.beginPath(); g.ellipse(cx, cy, r * 0.42, r, 0, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(233,238,246,.55)'; g.lineWidth = 14; g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.stroke();
    g.fillStyle = '#e9eef6';
    g.font = '700 210px "Schibsted Grotesk", system-ui, sans-serif'; g.textBaseline = 'middle';
    g.fillText('MERIDIAN', 430, cy + 8);
    g.font = '500 44px "IBM Plex Mono", ui-monospace, monospace'; g.fillStyle = '#c9d6e8';
    g.textAlign = 'right'; g.fillText('MRDU 482719 3', w - 70, 76); g.fillText('45G1', w - 70, 130);
    g.fillStyle = '#ff6a2b'; g.fillRect(w - 420, h - 92, 350, 10);
  });
}

function brandEnd() {
  return canvasTex(512, 544, (g, w, h) => {
    g.fillStyle = '#0d2747'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#081a31'; g.fillRect(0, 0, w, 22); g.fillRect(0, h - 26, w, 26); g.fillRect(w / 2 - 4, 0, 8, h);
    g.strokeStyle = '#6f84a3'; g.lineWidth = 9;
    for (const x of [70, 175, 337, 442]) { g.beginPath(); g.moveTo(x, 28); g.lineTo(x, h - 30); g.stroke(); }
    g.fillStyle = '#e9eef6'; g.font = '500 34px "IBM Plex Mono", ui-monospace, monospace';
    g.fillText('MRDU 482719 3', 120, 90);
    g.fillStyle = '#ff6a2b'; g.fillRect(120, 110, 160, 8);
  });
}

function asphalt() {
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#23272f'; g.fillRect(0, 0, w, h);
    const R = rng(5);
    for (let i = 0; i < 9000; i++) { const v = 30 + R() * 22; g.fillStyle = `rgba(${v},${v + 2},${v + 6},.5)`; g.fillRect(R() * w, R() * h, 2, 2); }
    g.strokeStyle = 'rgba(226,226,214,.55)'; g.lineWidth = 3;
    for (let y = 40; y < h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = 'rgba(232,186,60,.55)'; g.lineWidth = 4; g.setLineDash([26, 22]);
    g.beginPath(); g.moveTo(0, 104); g.lineTo(w, 104); g.stroke();
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function radial(color) {
  return canvasTex(128, 128, (g, w) => {
    const grd = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    grd.addColorStop(0, color); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, w);
  });
}

function windowsTex() {
  const t = canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#05070c'; g.fillRect(0, 0, w, h);
    const R = rng(9);
    for (let y = 6; y < h; y += 10) for (let x = 6; x < w; x += 10) {
      const r = R();
      if (r > 0.72) { g.fillStyle = r > 0.95 ? '#ffe7b8' : r > 0.84 ? '#ffb768' : '#8fb2e8'; g.globalAlpha = 0.5 + R() * 0.5; g.fillRect(x, y, 5, 6); }
    }
    g.globalAlpha = 1;
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export async function buildPort(renderer, { small = false, onStep = () => {} } = {}) {
  const disposables = [];
  const track = o => { disposables.push(o); return o; };
  const scene = new THREE.Scene();
  const SUN = new THREE.Vector3(0.28, 0.07, 0.96).normalize();
  const FOG = new THREE.Color(0x1c2438);
  scene.fog = new THREE.FogExp2(FOG, small ? 0.0042 : 0.0034);
  const R = rng(17);

  onStep('Stacking the Chattogram yard', 0.82);
  await frame();

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose(); track(env);
  scene.environment = env;
  scene.environmentIntensity = 0.22;

  // Sky dome with a low sun behind the yard
  const skyMat = track(new THREE.ShaderMaterial({
    uniforms: { uSun: { value: SUN }, uTime: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 uSun; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
      void main(){
        vec3 d = normalize(vD); float y = d.y;
        float s = max(dot(d, uSun), 0.0);
        vec3 zen = vec3(0.006, 0.012, 0.035), mid = vec3(0.03, 0.05, 0.11), hor = vec3(0.16, 0.12, 0.16);
        vec3 col = mix(hor, mid, smoothstep(0.0, 0.18, y)); col = mix(col, zen, smoothstep(0.15, 0.7, y));
        float band = exp(-max(y, 0.0) * 9.0);
        col += vec3(1.0, 0.36, 0.12) * pow(s, 6.0) * band * 1.6 + vec3(1.0, 0.55, 0.25) * pow(s, 60.0) * 1.2 + vec3(1.0, 0.85, 0.6) * pow(s, 900.0) * 18.0;
        col += vec3(0.5, 0.18, 0.1) * band * 0.35;
        vec3 q = floor(d * 520.0); float hq = h(q); float st = step(0.9982, hq) * smoothstep(0.12, 0.5, y) * (0.2 + 0.8 * fract(hq * 731.0));
        col += vec3(0.8, 0.86, 1.0) * st * 0.55;
        if (y < 0.0) col = mix(hor * 0.6, vec3(0.02, 0.03, 0.05), smoothstep(0.0, -0.1, y));
        gl_FragColor = vec4(col, 1.0);
      }`,
    side: THREE.BackSide, depthWrite: false,
  }));
  const sky = new THREE.Mesh(track(new THREE.SphereGeometry(900, 48, 24)), skyMat);
  sky.renderOrder = -10;
  scene.add(sky);

  // Lights
  scene.add(new THREE.HemisphereLight(0x5b77a6, 0x0b0d12, 0.55));
  const sunLight = new THREE.DirectionalLight(0xff9c62, 1.5);
  sunLight.position.copy(SUN).multiplyScalar(300);
  scene.add(sunLight);
  const fill = new THREE.DirectionalLight(0x7d98ff, 0.35);
  fill.position.set(60, 40, 120);
  scene.add(fill);
  const key = new THREE.SpotLight(0xfff0d8, 5200, 0, 0.42, 0.65, 2);
  key.position.set(-16, 46, -20);
  key.target.position.set(0, 0, 2);
  scene.add(key, key.target);
  if (!small) {
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 10; key.shadow.camera.far = 120;
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  }

  // Ground, quay and water
  const asph = track(asphalt());
  asph.repeat.set(60, 60);
  const ground = new THREE.Mesh(track(new THREE.PlaneGeometry(1600, 1600)), track(new THREE.MeshStandardMaterial({ color: 0x9aa3b2, map: asph, roughness: 0.93, metalness: 0 })));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -770);
  ground.receiveShadow = !small;
  scene.add(ground);
  const quay = new THREE.Mesh(track(new THREE.BoxGeometry(900, 3.2, 3)), track(new THREE.MeshStandardMaterial({ color: 0x5c6470, roughness: 0.85 })));
  quay.position.set(0, -1.6, 31.5);
  scene.add(quay);
  // fender strip
  const fender = new THREE.Mesh(track(new THREE.BoxGeometry(900, 0.5, 0.4)), track(new THREE.MeshStandardMaterial({ color: 0xd8b03c, roughness: 0.6 })));
  fender.position.set(0, -0.2, 33.1);
  scene.add(fender);

  const waterMat = track(new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSun: { value: SUN }, uFog: { value: FOG }, uDensity: { value: scene.fog.density } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uTime; uniform vec3 uSun; uniform vec3 uFog; uniform float uDensity; varying vec3 vW;
      float n(vec2 p){ return sin(p.x) * sin(p.y); }
      void main(){
        vec2 p = vW.xz;
        vec3 nn = normalize(vec3(
          0.06 * (n(p * 0.21 + vec2(uTime * 0.7, 0.0)) + 0.6 * n(p * 0.57 + vec2(0.0, uTime * 0.9)) + 0.3 * n(p * 1.7 - uTime)),
          1.0,
          0.06 * (n(p.yx * 0.19 + vec2(0.0, uTime * 0.6)) + 0.6 * n(p.yx * 0.61 - vec2(uTime * 0.8, 0.0)) + 0.3 * n(p.yx * 1.9 + uTime))));
        vec3 v = normalize(cameraPosition - vW);
        float fres = pow(1.0 - max(dot(nn, v), 0.0), 4.0);
        vec3 r = reflect(-v, nn);
        float s = max(dot(r, uSun), 0.0);
        vec3 col = vec3(0.004, 0.012, 0.026) + vec3(0.12, 0.1, 0.16) * fres;
        col += vec3(1.0, 0.45, 0.18) * pow(s, 80.0) * 3.0 + vec3(1.0, 0.6, 0.3) * pow(s, 12.0) * 0.08;
        // reflected quay lights
        float lanes = pow(max(0.0, sin(vW.x * 0.11) * 0.5 + 0.5), 30.0) * smoothstep(120.0, 34.0, vW.z) * (0.6 + 0.4 * nn.x * 10.0);
        col += vec3(1.0, 0.7, 0.35) * lanes * 0.35;
        float d = length(cameraPosition - vW);
        float f = 1.0 - exp(-uDensity * uDensity * d * d);
        gl_FragColor = vec4(mix(col, uFog, f), 1.0);
      }`,
  }));
  const water = new THREE.Mesh(track(new THREE.PlaneGeometry(2400, 1200)), waterMat);
  water.rotation.x = -Math.PI / 2; water.position.set(0, -2.4, 630);
  scene.add(water);

  // Containers: one instanced mesh for the yard and the ship's deck
  const corr = track(corrugation());
  const boxGeo = track(new THREE.BoxGeometry(12.19, 2.59, 2.44));
  const boxMat = track(new THREE.MeshStandardMaterial({ map: corr, roughness: 0.62, metalness: 0.25 }));
  const slots = [];
  const pick = (() => { const tot = PALETTE.reduce((s, p) => s + p[1], 0); return () => { let r = R() * tot; for (const [c, w] of PALETTE) { r -= w; if (r <= 0) return c; } return PALETTE[0][0]; }; })();
  const addStack = (x, z, tiers, yaw = 0, y0 = 0) => { for (let t = 0; t < tiers; t++) slots.push([x, y0 + 1.295 + t * 2.62, z, yaw]); };
  // yard blocks
  const bx = small ? [-150, -70, 70, 150] : [-230, -150, -70, 70, 150, 230];
  const bz = small ? [-26, -62, -98] : [-26, -62, -98, -134, -170];
  for (const x0 of bx) for (const z0 of bz) {
    const bays = 6, rows = 7;
    for (let b = 0; b < bays; b++) for (let r = 0; r < rows; r++) {
      const tiers = Math.max(0, Math.round(1 + R() * 4.2 - (r === 0 || r === rows - 1 ? 1 : 0)));
      addStack(x0 + (b - bays / 2 + 0.5) * 12.9, z0 + (r - rows / 2 + 0.5) * 2.62, tiers);
    }
  }
  // a row of boxes waiting on the apron
  for (const [x, t] of [[-52.8, 1], [-39.6, 2], [-26.4, 1], [-13.2, 2], [13.2, 1], [26.4, 2], [39.6, 1]]) addStack(x, 2, t);
  // the ship's deck stacks
  const SHIP_X = -10, SHIP_Z = 50, DECK = 11.2;
  for (let b = 0; b < 13; b++) {
    const x = SHIP_X - 62 + b * 13.0;
    const bow = Math.max(0, (x - SHIP_X - 70) / 32);
    const rows = Math.round(12 * (1 - bow * 0.6));
    for (let r = 0; r < rows; r++) {
      const edge = Math.abs(r - (rows - 1) / 2) / (rows / 2);
      const tiers = Math.max(1, Math.round(5.5 - edge * 2.5 - R() * 1.6));
      addStack(x, SHIP_Z + (r - (rows - 1) / 2) * 2.56, tiers, 0, DECK);
    }
  }
  const boxes = new THREE.InstancedMesh(boxGeo, boxMat, slots.length);
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s1 = new THREE.Vector3(1, 1, 1), col = new THREE.Color();
  slots.forEach(([x, y, z, yaw], i) => {
    q4.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    m4.compose(new THREE.Vector3(x, y, z), q4, s1);
    boxes.setMatrixAt(i, m4);
    col.set(pick()).offsetHSL(0, 0, (R() - 0.5) * 0.06);
    boxes.setColorAt(i, col);
  });
  boxes.castShadow = !small; boxes.receiveShadow = !small;
  scene.add(boxes);

  onStep('Raising the cranes', 0.88);
  await frame();

  // Ship hull, tapered at the bow
  {
    const g = new THREE.BoxGeometry(228, 14, 32, 40, 1, 4);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      let k = 1;
      if (x > 70) k = Math.max(0.05, 1 - Math.pow((x - 70) / 44, 1.7));
      if (x < -104) k = 0.9 + 0.1 * Math.max(0, 1 - (-104 - x) / 10);
      p.setZ(i, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    track(g);
    const hull = new THREE.Mesh(g, track(new THREE.MeshStandardMaterial({ color: 0x172b47, roughness: 0.55, metalness: 0.35 })));
    hull.position.set(SHIP_X, DECK - 7, SHIP_Z);
    hull.castShadow = !small;
    scene.add(hull);
    const band = new THREE.Mesh(g, track(new THREE.MeshStandardMaterial({ color: 0x7a2318, roughness: 0.7 })));
    band.scale.set(1.002, 0.2, 1.01); band.position.set(SHIP_X, -2.0, SHIP_Z);
    scene.add(band);
    const white = track(new THREE.MeshStandardMaterial({ color: 0xd9dee6, roughness: 0.55 }));
    const acc = new THREE.Mesh(track(new THREE.BoxGeometry(12, 20, 26)), white);
    acc.position.set(SHIP_X - 92, DECK + 10, SHIP_Z); acc.castShadow = !small;
    scene.add(acc);
    const win = new THREE.Mesh(track(new THREE.BoxGeometry(12.2, 1.2, 26.2)), track(new THREE.MeshBasicMaterial({ color: 0xffc98a })));
    win.position.set(SHIP_X - 92, DECK + 17.5, SHIP_Z);
    scene.add(win);
    const funnel = new THREE.Mesh(track(new THREE.BoxGeometry(7, 9, 7)), track(new THREE.MeshStandardMaterial({ color: 0x1b2434, roughness: 0.6 })));
    funnel.position.set(SHIP_X - 100, DECK + 24, SHIP_Z);
    scene.add(funnel);
  }

  // Ship-to-shore gantry cranes (orange legs, white boom)
  {
    const orange = [], white = [], dark = [];
    const box = (arr, w, h, d, x, y, z) => arr.push(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
    for (const lx of [-9, 9]) for (const lz of [-2, 28]) box(orange, 1.8, 44, 1.8, lx, 22, lz);
    box(orange, 20, 2.4, 2.4, 0, 44, -2); box(orange, 20, 2.4, 2.4, 0, 44, 28);
    box(orange, 20, 1.6, 1.6, 0, 14, -2); box(orange, 20, 1.6, 1.6, 0, 14, 28);
    for (const lx of [-9, 9]) { box(orange, 1.8, 2.4, 32, lx, 44, 13); box(orange, 1.2, 1.2, 30, lx, 30, 13); }
    for (const lx of [-5, 5]) box(white, 1.8, 3.2, 120, lx, 47.5, 22);
    box(white, 12, 1.2, 1.2, 0, 47.5, -36); box(white, 12, 1.2, 1.2, 0, 47.5, 80);
    for (const lx of [-5, 5]) { box(orange, 1.4, 24, 1.4, lx, 60, 2); box(orange, 1.4, 24, 1.4, lx, 60, 24); }
    box(orange, 12, 1.6, 1.6, 0, 72, 13);
    // tie bars toward the boom tip (rotated thin boxes)
    for (const [z0, z1] of [[13, 78], [13, -34]]) {
      const len = Math.hypot(z1 - z0, 72 - 48), ang = Math.atan2(72 - 48, z1 - z0);
      for (const lx of [-5, 5]) orange.push(new THREE.BoxGeometry(0.6, 0.6, len).rotateX(ang).translate(lx, 60, (z0 + z1) / 2));
    }
    box(dark, 6, 3, 5, 0, 44.4, 42); // trolley
    box(dark, 4, 3.4, 4, 3, 43, 40); // cab
    box(dark, 22, 1.2, 4, 0, 0.6, -2); box(dark, 22, 1.2, 4, 0, 0.6, 28);
    const gO = track(mergeGeometries(orange)), gW = track(mergeGeometries(white)), gD = track(mergeGeometries(dark));
    [...orange, ...white, ...dark].forEach(g => g.dispose());
    const mO = track(new THREE.MeshStandardMaterial({ color: 0xff6a2b, roughness: 0.5, metalness: 0.3 }));
    const mW = track(new THREE.MeshStandardMaterial({ color: 0xe3e7ee, roughness: 0.5, metalness: 0.2 }));
    const mD = track(new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.6, metalness: 0.4 }));
    for (const cx of [-150, -96, -44, 56, 112, 170]) {
      for (const [g, m] of [[gO, mO], [gW, mW], [gD, mD]]) {
        const mesh = new THREE.Mesh(g, m);
        mesh.position.set(cx, 0, 0);
        mesh.castShadow = !small;
        scene.add(mesh);
      }
    }
  }

  // Rubber-tyred gantries over the yard blocks
  {
    const parts = [];
    for (const lx of [-6, 6]) for (const lz of [-11, 11]) parts.push(new THREE.BoxGeometry(1.2, 20, 1.2).translate(lx, 10, lz));
    parts.push(new THREE.BoxGeometry(14, 1.6, 1.6).translate(0, 20, -11), new THREE.BoxGeometry(14, 1.6, 1.6).translate(0, 20, 11));
    for (const lx of [-6, 6]) parts.push(new THREE.BoxGeometry(1.4, 1.8, 24).translate(lx, 20.6, 0));
    parts.push(new THREE.BoxGeometry(4, 2.4, 3).translate(0, 18.6, 3));
    const g = track(mergeGeometries(parts)); parts.forEach(p => p.dispose());
    const m = track(new THREE.MeshStandardMaterial({ color: 0xd7dce4, roughness: 0.55, metalness: 0.3 }));
    const list = [];
    for (const x0 of bx) for (const z0 of bz) if (R() > 0.45) list.push([x0 + (R() - 0.5) * 40, z0]);
    const inst = new THREE.InstancedMesh(g, m, list.length);
    list.forEach(([x, z], i) => { m4.makeTranslation(x, 0, z); inst.setMatrixAt(i, m4); });
    inst.castShadow = !small;
    scene.add(inst);
  }

  // Light masts with sodium pools on the ground
  const glowTex = track(radial('rgba(255,190,110,1)'));
  {
    const pos = [];
    for (let x = -280; x <= 280; x += 56) for (const z of [-8, -80, -152, -220]) { const px = x + (z % 3) * 6; if (Math.abs(px) < 24 && z > -60) continue; pos.push([px, z]); }
    const poleG = track(new THREE.CylinderGeometry(0.35, 0.5, 36, 6).translate(0, 18, 0));
    const poles = new THREE.InstancedMesh(poleG, track(new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.7 })), pos.length);
    pos.forEach(([x, z], i) => { m4.makeTranslation(x, 0, z); poles.setMatrixAt(i, m4); });
    scene.add(poles);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos.flatMap(([x, z]) => [x, 36.5, z]), 3));
    track(g);
    const lamps = new THREE.Points(g, track(new THREE.PointsMaterial({ map: glowTex, size: 9, color: 0xffd6a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false })));
    scene.add(lamps);
    const poolG = track(new THREE.PlaneGeometry(46, 46).rotateX(-Math.PI / 2));
    const poolM = track(new THREE.MeshBasicMaterial({ map: glowTex, color: 0x7a4a1c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const pools = new THREE.InstancedMesh(poolG, poolM, pos.length);
    pos.forEach(([x, z], i) => { m4.makeTranslation(x, 0.06, z); pools.setMatrixAt(i, m4); });
    scene.add(pools);
  }

  // Skyline beyond the terminal
  {
    const winTex = track(windowsTex());
    const g = track(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
    const N = small ? 70 : 140;
    const mat = track(new THREE.MeshBasicMaterial({ map: winTex, color: 0x5d6678, fog: false }));
    const sky2 = new THREE.InstancedMesh(g, mat, N);
    for (let i = 0; i < N; i++) {
      const x = (R() - 0.5) * 1400, z = 460 + R() * 260, h = 10 + Math.pow(R(), 2) * 70, w = 14 + R() * 26;
      m4.compose(new THREE.Vector3(x, 0, z), q4.identity(), new THREE.Vector3(w, h, 10 + R() * 20));
      sky2.setMatrixAt(i, m4);
    }
    scene.add(sky2);
  }

  // The Meridian container
  const sideT = track(brandSide()), endT = track(brandEnd());
  const hullM = track(new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: sideT, roughness: 0.42, metalness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.35 }));
  const endM = track(new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: endT, roughness: 0.45, metalness: 0.35, clearcoat: 0.5 }));
  const topM = track(new THREE.MeshStandardMaterial({ color: 0x0d2747, map: corr, roughness: 0.5, metalness: 0.35 }));
  const hero = new THREE.Group();
  const heroBox = new THREE.Mesh(track(new THREE.BoxGeometry(12.19, 2.59, 2.44)), [endM, endM, topM, topM, hullM, hullM]);
  heroBox.castShadow = !small; heroBox.receiveShadow = !small;
  hero.add(heroBox);
  {
    const cm = track(new THREE.MeshStandardMaterial({ color: 0x3a4250, roughness: 0.5, metalness: 0.6 }));
    const cg = track(new THREE.BoxGeometry(0.3, 0.2, 0.28));
    for (const x of [-6.05, 6.05]) for (const y of [-1.2, 1.2]) for (const z of [-1.13, 1.13]) { const c = new THREE.Mesh(cg, cm); c.position.set(x, y, z); hero.add(c); }
  }
  const heat = new THREE.Mesh(track(new THREE.PlaneGeometry(16, 6)), track(new THREE.MeshBasicMaterial({ map: track(radial('rgba(255,140,60,1)')), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  heat.rotation.x = -Math.PI / 2; heat.position.y = -1.5;
  hero.add(heat);
  scene.add(hero);
  const LAND = new THREE.Vector3(0, 1.3, 2);

  // Re-entry trail above the falling box
  const trailMat = track(new THREE.ShaderMaterial({
    uniforms: { uA: { value: 0 } },
    vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uA; varying vec2 vU; void main(){ float x = 1.0 - abs(vU.x - 0.5) * 2.0; float a = pow(max(x, 0.0), 2.5) * pow(clamp(1.0 - vU.y, 0.0, 1.0), 1.6) * uA;
      vec3 c = mix(vec3(1.0, 0.85, 0.6), vec3(1.0, 0.36, 0.12), vU.y) * 3.0; gl_FragColor = vec4(c * a, a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  const trail = new THREE.Mesh(track(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0)), trailMat);
  trail.frustumCulled = false;
  scene.add(trail);

  // Dust ring and puff on impact
  const ringMat = track(new THREE.MeshBasicMaterial({ map: track(canvasTex(256, 256, (g, w) => {
    const grd = g.createRadialGradient(w / 2, w / 2, w * 0.3, w / 2, w / 2, w / 2);
    grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(0.6, 'rgba(200,190,170,.9)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, w);
  })), color: 0x9c907c, transparent: true, depthWrite: false, opacity: 0 }));
  const ring = new THREE.Mesh(track(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), ringMat);
  ring.position.set(LAND.x, 0.1, LAND.z);
  scene.add(ring);
  const PN = small ? 90 : 220;
  const puffG = new THREE.BufferGeometry();
  const puffDir = new Float32Array(PN * 3);
  for (let i = 0; i < PN; i++) { const a = R() * Math.PI * 2, s = 0.4 + R(); puffDir.set([Math.cos(a) * s, 0.15 + R() * 0.5, Math.sin(a) * s], i * 3); }
  puffG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PN * 3), 3).setUsage(THREE.DynamicDrawUsage));
  track(puffG);
  const puffM = track(new THREE.PointsMaterial({ map: track(radial('rgba(210,200,180,1)')), size: 2.2, color: 0x8a8070, transparent: true, depthWrite: false, opacity: 0 }));
  const puff = new THREE.Points(puffG, puffM);
  puff.frustumCulled = false;
  scene.add(puff);

  const camera = new THREE.PerspectiveCamera(46, 1, 0.5, 2200);
  const tmp = new THREE.Vector3(), tgt = new THREE.Vector3();
  let shake = 0;

  // q: 0..1 within the port part of the chapter. 0-0.5 fall, 0.5 impact, then a slow orbit.
  function update(dt, time, q, mouse = { x: 0, y: 0 }, portrait = false) {
    waterMat.uniforms.uTime.value = time;
    const LANDQ = 0.5;
    const fall = clamp01(q / LANDQ);
    const ease = fall * fall * (1.6 - 0.6 * fall);
    const y = lerp(150, LAND.y, ease);
    hero.position.set(LAND.x, y, LAND.z);
    hero.rotation.set(0, (1 - ease) * 0.9 + 0.18, (1 - ease) * 0.35);
    const speed = q < LANDQ ? 1 : 0;
    trailMat.uniforms.uA.value = speed * smooth(0.0, 0.12, q) * (1 - smooth(0.42, 0.5, q));
    trail.position.set(LAND.x, y + 1.2, LAND.z);
    trail.scale.set(3.4 + 5 * (1 - fall), 40 + 110 * (1 - fall), 1);
    camera.getWorldPosition(tmp);
    trail.rotation.y = Math.atan2(tmp.x - LAND.x, tmp.z - LAND.z);
    heat.material.opacity = (1 - smooth(0.4, 0.62, q)) * 0.9;
    // impact
    const k = clamp01((q - LANDQ) / 0.22);
    ringMat.opacity = q > LANDQ ? (1 - k) * 0.55 : 0;
    ring.scale.setScalar(6 + k * 42);
    puffM.opacity = q > LANDQ ? (1 - k) * 0.45 : 0;
    const pa = puffG.attributes.position;
    for (let i = 0; i < PN; i++) {
      const r = 6 + k * 26 * puffDir[i * 3 + 1] * 2;
      pa.setXYZ(i, LAND.x + puffDir[i * 3] * r, 0.6 + puffDir[i * 3 + 1] * k * 7 * (1 - k * 0.5), LAND.z + puffDir[i * 3 + 2] * r);
    }
    pa.needsUpdate = true;
    if (q > LANDQ && q < LANDQ + 0.03) shake = 1;
    shake *= Math.exp(-dt * 6);
    // camera: look up for the fall, follow it down, then circle the box
    const orbitT = smooth(LANDQ, 1, q);
    const az = lerp(lerp(-0.55, 0.45, orbitT), 0.06, 1 - smooth(0.28, 0.5, q)) + mouse.x * 0.05;
    const wide = 1 - smooth(0.28, 0.5, q);
    const dist = lerp((portrait ? 30 : 25) - orbitT * 6, portrait ? 90 : 72, wide);
    const h = lerp(lerp(6.5, 4.6, orbitT), 14, wide) + mouse.y * 0.8;
    camera.position.set(LAND.x + Math.sin(az) * dist, h, LAND.z - Math.cos(az) * dist);
    const lookY = q < LANDQ ? Math.max(2.2, Math.min(y * 0.85, 70)) : lerp(2.2, 1.8, orbitT);
    tgt.set(LAND.x + (portrait ? 0 : -1.5) * orbitT, lookY, LAND.z);
    camera.lookAt(tgt);
    if (shake > 0.001) { camera.position.x += (Math.random() - 0.5) * shake * 0.35; camera.position.y += (Math.random() - 0.5) * shake * 0.25; }
    camera.fov = portrait ? 60 : lerp(lerp(52, 40, orbitT), 58, wide);
    camera.updateProjectionMatrix();
  }

  const tagPoint = new THREE.Vector3();
  return {
    scene, camera, update,
    tag: () => tagPoint.copy(hero.position).add(new THREE.Vector3(0, 2.4, 0)),
    dispose() { disposables.forEach(d => d.dispose?.()); },
  };
}
