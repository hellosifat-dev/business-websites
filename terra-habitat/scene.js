// Procedural architect's model of Terra Habitat: a landscaped base board, a podium and nine
// stacked, slightly offset storeys with glazing, bronze fins, terraces and planters.
import * as THREE from './vendor/three.min.js';
import { OrbitControls, RoomEnvironment, RoundedBoxGeometry } from './vendor/three.min.js';
import { LEVELS, FLOOR_H, SLAB_T, PODIUM_TOP, HALF_DEPTH } from './data/units.js';

const TOP = PODIUM_TOP + LEVELS.length * FLOOR_H;
const TARGET_Y = 13.5;

export function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function makeMaterials() {
  const std = (o) => new THREE.MeshStandardMaterial(o);
  return {
    slab: std({ color: 0xedebe6, roughness: 0.8 }),
    glass: std({ color: 0x9db3ad, roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.46, envMapIntensity: 1.6, depthWrite: false }),
    rail: std({ color: 0xc4d2cd, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.32, depthWrite: false }),
    fin: std({ color: 0x94704b, roughness: 0.45, metalness: 0.4 }),
    room: std({ color: 0x8e938c, roughness: 0.95 }),
    roomLit: std({ color: 0x8e938c, roughness: 0.95, emissive: 0xffb469, emissiveIntensity: 0 }),
    lobby: std({ color: 0xa79d90, roughness: 0.9, emissive: 0xffd29b, emissiveIntensity: 0.25 }),
    base: std({ color: 0xdedad3, roughness: 0.92 }),
    wood: std({ color: 0x5e4937, roughness: 0.7 }),
    lawn: std({ color: 0xa8b59d, roughness: 1 }),
    water: std({ color: 0x35514a, roughness: 0.06, metalness: 0.3, envMapIntensity: 1.4 }),
    context: std({ color: 0xf4f2ee, roughness: 0.9 }),
    planter: std({ color: 0xd3cec5, roughness: 0.9 }),
    leaf: std({ color: 0xffffff, roughness: 0.9, flatShading: true }),
    trunk: std({ color: 0x6d5843, roughness: 0.8 }),
    lamp: std({ color: 0xf2e6d2, emissive: 0xffc27a, emissiveIntensity: 0 }),
    pv: std({ color: 0x2f3b3c, roughness: 0.3, metalness: 0.5 }),
    band: std({ color: 0xc08c57, emissive: 0xa4672f, emissiveIntensity: 0.55, transparent: true, opacity: 0.5, depthWrite: false }),
    hover: std({ color: 0xd8b48c, emissive: 0x8a5a2c, emissiveIntensity: 0.35, transparent: true, opacity: 0.28, depthWrite: false }),
    unit: std({ color: 0xf0c48e, emissive: 0xd88a3c, emissiveIntensity: 0.9, transparent: true, opacity: 0.72, depthWrite: false }),
    line: new THREE.LineBasicMaterial({ color: 0x7a4c22, transparent: true, opacity: 0.9 }),
    hit: new THREE.MeshBasicMaterial({ visible: false }),
  };
}

export function addMesh(parent, geo, mat, x, y, z, { cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

// axis-aligned box from min/max corners
export function boxMesh(parent, mat, x0, y0, z0, x1, y1, z1, opts) {
  return addMesh(parent, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, opts);
}

export function instanced(parent, geo, mat, items, { cast = true, receive = true, colors = null } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, items.length);
  const o = new THREE.Object3D();
  items.forEach((it, i) => {
    o.position.set(it.x, it.y, it.z);
    o.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
    o.rotation.set(it.rx ?? 0, it.ry ?? 0, 0);
    o.updateMatrix();
    im.setMatrixAt(i, o.matrix);
    if (colors) im.setColorAt(i, new THREE.Color(colors[i % colors.length]));
  });
  im.castShadow = cast;
  im.receiveShadow = receive;
  parent.add(im);
  return im;
}

export const LEAF_TONES = [0x8d9f86, 0x9caf93, 0x7d9278, 0xadba9f, 0x93a48a];

export function buildLandscape(root, M) {
  const g = new THREE.Group();
  root.add(g);
  // model base: dark timber edge with a pale board on top
  g.userData.edge = boxMesh(g, M.wood, -33, -1.6, -25, 33, 0, 25, { cast: false });
  g.userData.board = addMesh(g, new RoundedBoxGeometry(65.6, 0.3, 49.6, 2, 0.12), M.base, 0, 0.15, 0, { cast: false });
  // podium
  addMesh(g, new RoundedBoxGeometry(34, 0.6, 24, 2, 0.1), M.base, 0, 0.6, 1, { cast: true });

  const G = 0.3;
  const lawns = [
    [-31, 15, -5.5, 23.5], [5.5, 15, 31, 23.5], // south gardens
    [-31, -9, -19, 13], [19, -7, 31, 13],        // side lawns
    [-17, -23.5, 17, -13],                         // north garden
  ];
  lawns.forEach(([x0, z0, x1, z1]) => boxMesh(g, M.lawn, x0, G, z0, x1, G + 0.08, z1, { cast: false }));
  // reflecting pool and a paved bench edge
  boxMesh(g, M.water, -26, G + 0.08, 18, -9, G + 0.14, 20.6, { cast: false });
  boxMesh(g, M.planter, -26, G + 0.08, 20.9, -9, G + 0.5, 21.4);
  // neighbouring buildings as plain white massing, the way a model maker shows context
  g.userData.context = [
    boxMesh(g, M.context, -31, G, -23.5, -20, G + 9.5, -11.5),
    boxMesh(g, M.context, 21, G, -23.5, 31, G + 14, -9.5),
    boxMesh(g, M.context, 23, G, -9, 31, G + 6, -8.6 + 0.01), // low wing
  ];

  // podium planters on the south terrace
  [[-15.8, 11.8], [15.8, 11.8], [-15.8, -9.5], [15.8, -9.5]].forEach(([x, z]) => boxMesh(g, M.planter, x - 0.9, PODIUM_TOP, z - 0.9, x + 0.9, PODIUM_TOP + 0.6, z + 0.9));

  // trees, placed deterministically on the lawns
  const rnd = seeded(41);
  const spots = [];
  const tryPlace = (x0, z0, x1, z1, n) => {
    let guard = 0;
    while (n > 0 && guard++ < 400) {
      const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0);
      if (z > 17.3 && z < 21.9 && x > -27 && x < -8) continue; // keep the pool clear
      if (spots.some((s) => Math.hypot(s.x - x, s.z - z) < 4.6)) continue;
      spots.push({ x, z, s: 1.6 + rnd() * 1.3 });
      n--;
    }
  };
  tryPlace(-29.5, 15.8, -7, 22.7, 4);
  tryPlace(7, 15.8, 29.5, 22.7, 5);
  tryPlace(-29.5, -7.5, -20.5, 12, 4);
  tryPlace(20.5, -5.5, 29.5, 12, 4);
  tryPlace(-15.5, -22.5, 15.5, -14, 5);
  spots.push({ x: -15.8, z: 11.8, s: 1.2, y: PODIUM_TOP + 0.6 }, { x: 15.8, z: 11.8, s: 1.2, y: PODIUM_TOP + 0.6 });
  const trunkGeo = new THREE.CylinderGeometry(0.12, 0.17, 1, 6);
  const canopyGeo = new THREE.IcosahedronGeometry(1, 1);
  instanced(g, trunkGeo, M.trunk, spots.map((p) => ({ x: p.x, y: (p.y ?? G) + p.s * 0.9, z: p.z, sy: p.s * 1.8 })));
  instanced(g, canopyGeo, M.leaf, spots.map((p) => ({ x: p.x, y: (p.y ?? G) + p.s * 2.15, z: p.z, sx: p.s, sy: p.s * 1.15, sz: p.s, ry: p.x })), { colors: LEAF_TONES });

  // lamp posts along the entrance path and pool
  const lamps = [[-3.6, 15], [3.6, 15], [-3.6, 19.5], [3.6, 19.5], [-3.6, 23.6], [3.6, 23.6], [-17, 22.4], [-9.5, 17.2], [17.5, 14.2]];
  instanced(g, new THREE.CylinderGeometry(0.06, 0.06, 1, 5), M.trunk, lamps.map(([x, z]) => ({ x, y: G + 0.8, z, sy: 1.6 })), { cast: false });
  instanced(g, new THREE.SphereGeometry(0.2, 10, 8), M.lamp, lamps.map(([x, z]) => ({ x, y: G + 1.7, z })), { cast: false });
  return g;
}

export function buildStorey(lv, prev, M, rnd, roomMat = null) {
  const g = new THREE.Group();
  g.userData.level = lv.level;
  const y0 = lv.y0;
  const gx0 = lv.x0, gx1 = lv.x1;
  let sx0 = gx0 - 0.5, sx1 = gx1 + 0.5;
  if (prev) { sx0 = Math.min(sx0, prev.x0 - 0.5); sx1 = Math.max(sx1, prev.x1 + 0.5); }
  const sz0 = -HALF_DEPTH - 0.6, sz1 = HALF_DEPTH + lv.south;
  const floorY = y0 + SLAB_T;
  const ceilY = y0 + FLOOR_H;

  const slab = addMesh(g, new RoundedBoxGeometry(sx1 - sx0, SLAB_T, sz1 - sz0, 2, 0.07), M.slab, (sx0 + sx1) / 2, y0 + SLAB_T / 2, (sz0 + sz1) / 2);

  // glazed volume
  const glass = boxMesh(g, M.glass, gx0, floorY, -HALF_DEPTH, gx1, ceilY, HALF_DEPTH, { cast: false, receive: false });
  glass.renderOrder = 2;

  // rooms behind the glass, one per residence (plus the lobby on the ground floor)
  const roomBoxes = {};
  const rooms = [];
  const zr = { S: [0.45, HALF_DEPTH - 0.35], N: [-HALF_DEPTH + 0.35, -0.45], F: [-HALF_DEPTH + 0.35, HALF_DEPTH - 0.35] };
  lv.units.forEach((u) => {
    const [z0, z1] = zr[u.row];
    const b = { x0: u.x0 + 0.3, x1: u.x1 - 0.3, y0: floorY, y1: ceilY - 0.02, z0, z1 };
    const m = boxMesh(g, roomMat ? roomMat(u) : u.lit ? M.roomLit : M.room, b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, { cast: false });
    m.userData = { level: lv.level, unit: u.id };
    rooms.push(m);
    roomBoxes[u.id] = b;
  });
  if (lv.level === 1) boxMesh(g, M.lobby, -2.7, floorY, -7.6, 2.7, ceilY - 0.02, 7.6, { cast: false });

  // bronze fins around the glass line
  const fins = [];
  const fh = ceilY - floorY, fy = (floorY + ceilY) / 2;
  for (let x = gx0; x <= gx1 + 0.01; x += (gx1 - gx0) / Math.round((gx1 - gx0) / 3.4)) {
    fins.push({ x, y: fy, z: HALF_DEPTH + 0.1, sx: 0.08, sy: fh, sz: 0.2 });
    fins.push({ x, y: fy, z: -HALF_DEPTH - 0.1, sx: 0.08, sy: fh, sz: 0.2 });
  }
  for (let z = -HALF_DEPTH + 4; z < HALF_DEPTH - 0.1; z += 4) {
    fins.push({ x: gx0 - 0.1, y: fy, z, sx: 0.2, sy: fh, sz: 0.08 });
    fins.push({ x: gx1 + 0.1, y: fy, z, sx: 0.2, sy: fh, sz: 0.08 });
  }
  const finMesh = instanced(g, new THREE.BoxGeometry(1, 1, 1), M.fin, fins, { receive: false });

  // balustrades and planters on the south terrace (and side terraces where the floor steps in)
  const rails = [], railTops = [], planters = [], bushes = [];
  const railH = 1.05;
  const addRail = (x0, z0, x1, z1) => {
    const w = Math.max(0.06, x1 - x0), d = Math.max(0.06, z1 - z0);
    rails.push({ x: (x0 + x1) / 2, y: floorY + railH / 2, z: (z0 + z1) / 2, sx: w, sy: railH, sz: d });
    railTops.push({ x: (x0 + x1) / 2, y: floorY + railH, z: (z0 + z1) / 2, sx: w + 0.02, sy: 0.05, sz: d + 0.02 });
  };
  const addPlanter = (x, z, alongX = true) => {
    const len = 1.5 + rnd() * 0.6;
    planters.push({ x, y: floorY + 0.24, z, sx: alongX ? len : 0.5, sy: 0.48, sz: alongX ? 0.5 : len });
    const n = 2 + Math.floor(rnd() * 2);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n - 0.5;
      const s = 0.34 + rnd() * 0.22;
      bushes.push({ x: x + (alongX ? t * len : 0), y: floorY + 0.55 + s * 0.4, z: z + (alongX ? 0 : t * len), sx: s, sy: s * 1.1, sz: s, ry: rnd() * 3 });
    }
  };
  if (lv.level > 1) {
    addRail(sx0 + 0.05, sz1 - 0.08, sx1 - 0.05, sz1 - 0.03);
    const step = 4.2 + (lv.level % 3) * 0.6;
    for (let x = sx0 + 1.6 + (lv.level % 2) * 1.4; x < sx1 - 1.2; x += step) addPlanter(x, sz1 - 0.5);
    if (gx0 - sx0 > 1.2) {
      addRail(sx0 + 0.03, sz0 + 0.05, sx0 + 0.08, sz1 - 0.05);
      addRail(sx1 - 0.08, sz0 + 0.05, sx1 - 0.03, sz1 - 0.05);
      for (let z = sz0 + 1.6; z < sz1 - 2; z += 3.6) { addPlanter(sx0 + 0.5, z, false); addPlanter(sx1 - 0.5, z, false); }
    }
  }
  const facade = [glass, finMesh];
  if (rails.length) {
    const r = instanced(g, new THREE.BoxGeometry(1, 1, 1), M.rail, rails, { cast: false, receive: false });
    r.renderOrder = 3;
    facade.push(r, instanced(g, new THREE.BoxGeometry(1, 1, 1), M.fin, railTops, { receive: false }));
  }
  if (planters.length) {
    instanced(g, new THREE.BoxGeometry(1, 1, 1), M.planter, planters);
    instanced(g, new THREE.IcosahedronGeometry(1, 0), M.leaf, bushes, { colors: LEAF_TONES });
  }

  // invisible pick volume covering the whole storey
  const hit = boxMesh(g, M.hit, sx0, y0, sz0, sx1, ceilY, sz1, { cast: false, receive: false });
  hit.userData.level = lv.level;

  return { group: g, hit, rooms, roomBoxes, slab, facade, terrace: { x0: sx0, x1: sx1, z0: HALF_DEPTH, z1: sz1, y: floorY }, glassBox: { x0: gx0, x1: gx1, y0: floorY, y1: ceilY, z0: -HALF_DEPTH, z1: HALF_DEPTH } };
}

export function buildRoof(M, rnd) {
  const g = new THREE.Group();
  const top = LEVELS[LEVELS.length - 1];
  const x0 = top.x0 - 0.5, x1 = top.x1 + 0.5;
  addMesh(g, new RoundedBoxGeometry(x1 - x0, SLAB_T + 0.1, 2 * HALF_DEPTH + 1.2, 2, 0.07), M.slab, (x0 + x1) / 2, TOP + 0.22, 0);
  // parapet and plant room
  boxMesh(g, M.slab, x0 + 3.5, TOP + 0.44, -6.5, x1 - 4.5, TOP + 2.2, -2.8);
  // photovoltaic panels
  const pv = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) pv.push({ x: x0 + 2.6 + i * 2.5, y: TOP + 0.8, z: 0.6 + j * 2.6, sx: 2.1, sy: 0.06, sz: 1.9, rx: -0.3 });
  instanced(g, new THREE.BoxGeometry(1, 1, 1), M.pv, pv, { receive: false });
  // roof garden beds with low planting
  const beds = [], tufts = [];
  for (let i = 0; i < 3; i++) {
    const x = x0 + 3 + i * 4.6, z = 6.6;
    beds.push({ x, y: TOP + 0.6, z, sx: 3.6, sy: 0.32, sz: 1.2 });
    for (let k = 0; k < 3; k++) tufts.push({ x: x - 1.1 + k * 1.1, y: TOP + 0.95, z, sx: 0.5, sy: 0.42, sz: 0.5, ry: rnd() * 3 });
  }
  instanced(g, new THREE.BoxGeometry(1, 1, 1), M.planter, beds);
  instanced(g, new THREE.IcosahedronGeometry(1, 0), M.leaf, tufts, { colors: LEAF_TONES });
  // timber pergola over the west penthouse terrace (on top of level 9's slab)
  const t9 = LEVELS[8].y0 + SLAB_T;
  const px0 = LEVELS[8].x0 - 3.2, px1 = LEVELS[8].x0 - 0.4;
  const posts = [], slats = [];
  [[px0, -5], [px0, 5], [px1, -5], [px1, 5]].forEach(([x, z]) => posts.push({ x, y: t9 + 1.35, z, sx: 0.14, sy: 2.7, sz: 0.14 }));
  for (let z = -5; z <= 5.01; z += 0.9) slats.push({ x: (px0 + px1) / 2, y: t9 + 2.75, z, sx: px1 - px0 + 0.4, sy: 0.12, sz: 0.1 });
  instanced(g, new THREE.BoxGeometry(1, 1, 1), M.fin, posts.concat(slats));
  // a couple of terrace trees on the penthouse level
  instanced(g, new THREE.IcosahedronGeometry(1, 1), M.leaf, [
    { x: LEVELS[8].x1 + 1.8, y: t9 + 1.6, z: 6.5, sx: 1.1, sy: 1.25, sz: 1.1 },
    { x: LEVELS[8].x1 + 1.8, y: t9 + 1.4, z: -5.5, sx: 0.9, sy: 1.05, sz: 0.9 },
  ], { colors: [0x8d9f86, 0x9caf93] });
  return g;
}

const DAY = {
  sun: new THREE.Vector3(-30, 48, 40).normalize(), sunColor: new THREE.Color(0xfff2e2), sunI: 2.7,
  sky: new THREE.Color(0xe8eef0), ground: new THREE.Color(0xb7ae9f), hemiI: 1.0, env: 0.62, room: new THREE.Color(0x8e938c), glassO: 0.46,
};
const EVE = {
  sun: new THREE.Vector3(-62, 11, 30).normalize(), sunColor: new THREE.Color(0xff9a5c), sunI: 1.35,
  sky: new THREE.Color(0x4a5d78), ground: new THREE.Color(0x2c2822), hemiI: 0.55, env: 0.16, room: new THREE.Color(0x3e4441), glassO: 0.34,
};

/**
 * mode 'hero': gentle self-running presentation with an assembly intro.
 * mode 'explorer': orbit controls, floor picking, unit highlight and a day/evening toggle.
 */
export function createScene(canvas, { mode = 'hero', reducedMotion = false, onHover, onPick } = {}) {
  const small = Math.min(innerWidth, innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const M = makeMaterials();
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 220 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 4.5; // r187 PCF: Vogel-disk kernel scaled by radius
  sun.target.position.set(0, 8, 0);
  scene.add(sun, sun.target);

  const root = new THREE.Group();
  scene.add(root);
  buildLandscape(root, M);
  const rnd = seeded(7);
  const storeys = LEVELS.map((lv, i) => buildStorey(lv, LEVELS[i - 1], M, rnd));
  storeys.forEach((s) => root.add(s.group));
  const roof = buildRoof(M, rnd);
  root.add(roof);
  const hits = storeys.map((s) => s.hit);
  const roomBoxes = Object.assign({}, ...storeys.map((s) => s.roomBoxes));
  const roomMeshes = storeys.flatMap((s) => s.rooms);

  // highlight volumes
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const edges = new THREE.EdgesGeometry(unitBox);
  const makeHighlight = (mat, withLines) => {
    const grp = new THREE.Group();
    const m = new THREE.Mesh(unitBox, mat);
    m.renderOrder = 5;
    grp.add(m);
    if (withLines) grp.add(new THREE.LineSegments(edges, M.line));
    grp.visible = false;
    scene.add(grp);
    return grp;
  };
  const band = makeHighlight(M.band, true);
  const hoverBand = makeHighlight(M.hover, false);
  const unitMark = makeHighlight(M.unit, true);
  const unitHover = makeHighlight(M.hover, true);
  const placeBox = (obj, b, pad = 0.12) => {
    obj.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
    obj.scale.set(b.x1 - b.x0 + pad * 2, b.y1 - b.y0 + pad, b.z1 - b.z0 + pad * 2);
    obj.visible = true;
  };

  // lighting state: t = 0 day, 1 evening
  let timeT = 0, timeTarget = 0;
  const tmpV = new THREE.Vector3();
  function applyTime(t) {
    tmpV.copy(DAY.sun).lerp(EVE.sun, t).normalize().multiplyScalar(95);
    sun.position.copy(sun.target.position).add(tmpV);
    sun.color.copy(DAY.sunColor).lerp(EVE.sunColor, t);
    sun.intensity = THREE.MathUtils.lerp(DAY.sunI, EVE.sunI, t);
    hemi.color.copy(DAY.sky).lerp(EVE.sky, t);
    hemi.groundColor.copy(DAY.ground).lerp(EVE.ground, t);
    hemi.intensity = THREE.MathUtils.lerp(DAY.hemiI, EVE.hemiI, t);
    scene.environmentIntensity = THREE.MathUtils.lerp(DAY.env, EVE.env, t);
    M.room.color.copy(DAY.room).lerp(EVE.room, t);
    M.roomLit.color.copy(DAY.room).lerp(EVE.room, t);
    M.roomLit.emissiveIntensity = t * 2.3;
    M.lobby.emissiveIntensity = 0.25 + t * 1.6;
    M.lamp.emissiveIntensity = t * 5;
    M.glass.opacity = THREE.MathUtils.lerp(DAY.glassO, EVE.glassO, t);
    renderer.shadowMap.needsUpdate = true;
  }
  applyTime(0);

  // camera
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 600);
  const target = new THREE.Vector3(0, TARGET_Y, 1);
  const home = { phi: mode === 'hero' ? 1.16 : 1.12, theta: mode === 'hero' ? 0.6 : 0.62 };
  let fitDist = 100;
  const sph = new THREE.Spherical();
  function fit(aspect) {
    const vf = THREE.MathUtils.degToRad(camera.fov) / 2;
    const hf = Math.atan(Math.tan(vf) * aspect);
    const rV = mode === 'hero' ? 21 : 23, rH = mode === 'hero' ? 27 : 29;
    return Math.max(rV / Math.tan(vf), rH / Math.tan(hf));
  }
  function placeCamera(phi, theta, r) {
    sph.set(r, phi, theta);
    camera.position.setFromSpherical(sph).add(target);
    camera.lookAt(target);
  }

  let controls = null;
  if (mode === 'explorer') {
    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.enableZoom = false; // wheel scrolls the page; zoom has its own buttons
    controls.rotateSpeed = 0.6;
    controls.minPolarAngle = 0.32;
    controls.maxPolarAngle = 1.42;
    controls.target.copy(target);
    canvas.style.touchAction = 'pan-y'; // vertical swipes keep scrolling the page
  }

  // sizing
  let width = 1, height = 1;
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    width = Math.max(1, Math.round(r.width));
    height = Math.max(1, Math.round(r.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const prev = fitDist;
    fitDist = fit(camera.aspect);
    if (controls) {
      controls.minDistance = fitDist * 0.5;
      controls.maxDistance = fitDist * 1.3;
      const off = camera.position.clone().sub(controls.target);
      if (off.lengthSq() < 1e-6) placeCamera(home.phi, home.theta, fitDist);
      else { off.setLength(off.length() * (fitDist / prev)); camera.position.copy(controls.target).add(off); }
      controls.update();
    }
    dirty = true;
    kick();
  }

  // explorer state
  let selected = null, hovered = null, focusY = TARGET_Y, zoomTo = null, resetting = false;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pickAt(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const room = ray.intersectObjects(roomMeshes, false)[0];
    const hit = ray.intersectObjects(hits, false)[0];
    if (!hit) return { level: null, unit: null };
    // a room counts only if it is on the storey the ray enters first
    const unit = room && room.object.userData.level === hit.object.userData.level ? room.object.userData.unit : null;
    return { level: hit.object.userData.level, unit };
  }
  function setHover(level) {
    if (level === hovered) return;
    hovered = level;
    if (level && level !== selected) placeBox(hoverBand, storeys[level - 1].glassBox, 0.1);
    else hoverBand.visible = false;
    dirty = true;
    kick();
  }
  let hoveredUnit = null;
  function setUnitHover(id) {
    if (id === hoveredUnit) return;
    hoveredUnit = id;
    const b = id && roomBoxes[id];
    if (b) placeBox(unitHover, b, 0.06);
    else unitHover.visible = false;
    dirty = true;
    kick();
  }

  if (controls) {
    let down = null, dragging = false;
    canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    canvas.addEventListener('pointermove', (e) => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) dragging = true;
      if (e.pointerType !== 'mouse' || dragging) return;
      const p = pickAt(e.clientX, e.clientY);
      setHover(p.level);
      setUnitHover(p.unit);
      canvas.style.cursor = p.level ? 'pointer' : 'grab';
      onHover && onHover(p.level, p.unit, e.clientX, e.clientY);
    });
    canvas.addEventListener('pointerleave', () => { setHover(null); setUnitHover(null); onHover && onHover(null, null); });
    canvas.addEventListener('pointerup', (e) => {
      const d = down; down = null;
      const wasDrag = dragging; dragging = false;
      if (!d || wasDrag || performance.now() - d.t > 600) return;
      const p = pickAt(e.clientX, e.clientY);
      if (p.level) onPick && onPick(p.level, p.unit);
    });
    canvas.addEventListener('pointercancel', () => { down = null; dragging = false; });
    controls.addEventListener('start', () => { resetting = false; zoomTo = null; });
  }

  // render loop, paused when hidden or off-screen
  let onScreen = true, running = false, dirty = true, last = performance.now();
  const t0 = performance.now();
  const animated = mode === 'hero' && !reducedMotion;
  const introDur = 3200;
  let introDone = !animated;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  if (mode === 'hero' && !reducedMotion) {
    addEventListener('pointermove', (e) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  }

  function heroFrame(now) {
    const el = now - t0;
    // assembly: storeys settle onto each other from the ground up, then the roof
    storeys.forEach((s, i) => {
      const k = THREE.MathUtils.clamp((el - 250 - i * 150) / 900, 0, 1);
      s.group.position.y = (1 - easeOut(k)) * 14;
    });
    const kr = THREE.MathUtils.clamp((el - 250 - 9 * 150) / 900, 0, 1);
    roof.position.y = (1 - easeOut(kr)) * 14;
    if (el > introDur && !introDone) introDone = true;
    renderer.shadowMap.needsUpdate = !introDone || renderer.shadowMap.needsUpdate;
    const swing = easeInOut(THREE.MathUtils.clamp(el / introDur, 0, 1));
    pointer.sx += (pointer.x - pointer.sx) * 0.04;
    pointer.sy += (pointer.y - pointer.sy) * 0.04;
    const theta = home.theta - 0.55 * (1 - swing) + Math.sin(el / 9000) * 0.22 * swing + pointer.sx * 0.08;
    const phi = home.phi - 0.05 * (1 - swing) + pointer.sy * 0.03;
    placeCamera(phi, theta, fitDist);
    return true;
  }

  function explorerFrame(dt) {
    let moving = false;
    const k = reducedMotion ? 1 : Math.min(1, dt * 5);
    // ease the orbit target towards the selected storey
    const dy = focusY - controls.target.y;
    if (Math.abs(dy) > 0.01) {
      const step = dy * k;
      controls.target.y += step;
      camera.position.y += step;
      moving = true;
    }
    if (zoomTo !== null) {
      const off = camera.position.clone().sub(controls.target);
      const len = off.length();
      const nl = len + (zoomTo - len) * k;
      off.setLength(nl);
      camera.position.copy(controls.target).add(off);
      if (Math.abs(zoomTo - nl) < 0.05) zoomTo = null;
      moving = true;
    }
    if (resetting) {
      const off = camera.position.clone().sub(controls.target);
      const s = new THREE.Spherical().setFromVector3(off);
      let dth = home.theta - s.theta;
      dth = Math.atan2(Math.sin(dth), Math.cos(dth));
      s.theta += dth * k;
      s.phi += (home.phi - s.phi) * k;
      s.radius += (fitDist - s.radius) * k;
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));
      if (Math.abs(dth) < 0.002 && Math.abs(home.phi - s.phi) < 0.002 && Math.abs(fitDist - s.radius) < 0.05) resetting = false;
      moving = true;
    }
    if (Math.abs(timeTarget - timeT) > 0.001) {
      timeT += (timeTarget - timeT) * (reducedMotion ? 1 : Math.min(1, dt * 3.2));
      if (Math.abs(timeTarget - timeT) < 0.002) timeT = timeTarget;
      applyTime(timeT);
      moving = true;
    }
    const changed = controls.update();
    return moving || changed;
  }

  function frame(now) {
    if (!(onScreen && !document.hidden)) { running = false; return; }
    const dt = THREE.MathUtils.clamp((now - last) / 1000, 0, 0.05);
    last = now;
    let draw = dirty;
    if (mode === 'hero') { if (animated) draw = heroFrame(now) || draw; }
    else draw = explorerFrame(dt) || draw;
    if (draw) { renderer.render(scene, camera); dirty = false; }
    const keepGoing = animated || mode === 'explorer';
    if (keepGoing) requestAnimationFrame(frame);
    else running = false;
  }
  function kick() {
    if (running || !onScreen || document.hidden) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) { dirty = true; kick(); } }, { rootMargin: '80px' });
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { dirty = true; kick(); } });
  new ResizeObserver(resize).observe(canvas.parentElement);

  // initial pose
  resize();
  if (mode === 'hero') {
    if (reducedMotion) placeCamera(home.phi, home.theta, fitDist);
    else heroFrame(t0);
  } else {
    placeCamera(home.phi, home.theta, fitDist);
    controls.update();
  }
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  dirty = true;
  kick();

  return {
    setLevel(level) {
      selected = level || null;
      if (selected) {
        placeBox(band, storeys[selected - 1].glassBox, 0.14);
        focusY = THREE.MathUtils.clamp(LEVELS[selected - 1].y0 + FLOOR_H / 2, 8, 22);
      } else {
        band.visible = false;
        focusY = TARGET_Y;
      }
      if (hovered === selected) hoverBand.visible = false;
      dirty = true;
      kick();
    },
    setUnit(id) {
      const b = id && roomBoxes[id];
      if (b) placeBox(unitMark, b, 0.08);
      else unitMark.visible = false;
      dirty = true;
      kick();
    },
    hoverUnit(id) { setUnitHover(id || null); },
    setEvening(on) { timeTarget = on ? 1 : 0; kick(); },
    zoom(dir) {
      if (!controls) return;
      const cur = zoomTo ?? camera.position.distanceTo(controls.target);
      zoomTo = THREE.MathUtils.clamp(cur * (dir > 0 ? 0.82 : 1.22), controls.minDistance, controls.maxDistance);
      kick();
    },
    reset() { resetting = true; zoomTo = null; kick(); },
    canvas,
  };
}
