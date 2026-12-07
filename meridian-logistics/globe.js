// Hub page globe: the same planet as the home film (day and night, city lights, clouds, lanes,
// tracers), framed on one hub. Drag to turn it, click a hub label to open that hub.
import * as THREE from './vendor/three.min.js';
import { buildEarth } from './earth.js';
import { DEG, toXYZ } from './geo.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const GLYPHS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';

export async function createGlobe(container, { hubs, lanes, selected = null, reducedMotion = false, onSelect = () => {} }) {
  const small = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const stage = container.closest('.hub-globe') || container;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x030811, 1);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'globe-canvas';
  container.prepend(canvas);

  const earth = await buildEarth(renderer, { hubs, lanes, small });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 200);
  scene.add(earth.group);
  earth.setStars(0); earth.setSunK(0); earth.setSats(0.5); earth.setDots(0.55); earth.setClouds(0.75);
  earth.setLights(1.25); earth.setBeamHeight(0.12);
  earth.setLaneDraw(() => 1);

  // Labels
  const labels = document.createElement('div');
  labels.className = 'globe-labels';
  labels.setAttribute('aria-hidden', 'true');
  container.append(labels);
  const tags = hubs.map(h => {
    const el = document.createElement('span');
    el.className = 'tag';
    el.dataset.id = h.id;
    el.innerHTML = '<b></b><i></i>';
    labels.append(el);
    return { h, el, b: el.querySelector('b'), i: el.querySelector('i'), v: new THREE.Vector3(...toXYZ(h.lat, h.lon, 1.006)), on: false, t: 0 };
  });
  labels.addEventListener('click', e => { const t = e.target.closest('.tag[data-id]'); if (t) onSelect(t.dataset.id); });

  // View: camera orbits the planet; drag offsets the view, then it settles back on the hub
  let current = selected;
  const view = { lat: 18, lon: 92 }, goal = { lat: 18, lon: 92 };
  let drag = null, velLon = 0, idle = 0, fly = null;
  let time = 0, last = performance.now(), intro = reducedMotion ? 1 : 0, dirty = true, visible = true, raf = 0, ready = false;
  const viewFor = h => ({ lat: clamp(h.lat * 0.85 - 6, -28, 42), lon: h.lon });

  function setFocus() {
    const link = new Set(current ? [current] : []);
    lanes.forEach(([a, b]) => { if (a === current) link.add(b); if (b === current) link.add(a); });
    earth.setHubFocus(current ? new Set([current]) : new Set());
    earth.setLaneTargets(l => (!current ? [0.75, 0.3, 1] : l.a === current || l.b === current ? [1, 0.95, 1] : [0.16, 0.04, 0.2]));
    tags.forEach(t => { t.link = link.has(t.h.id); });
  }

  function focus(lat, lon, animate = true) {
    const to = { lat: clamp(lat, -50, 60), lon };
    let d = ((to.lon - view.lon + 540) % 360) - 180;
    if (!animate || reducedMotion) { view.lat = goal.lat = to.lat; view.lon = goal.lon = view.lon + d; fly = null; dirty = true; return; }
    fly = { t: 0, dur: 1.4, from: { ...view }, to: { lat: to.lat, lon: view.lon + d } };
    goal.lat = to.lat; goal.lon = view.lon + d;
    dirty = true;
  }
  function select(id, animate = true) {
    const h = hubs.find(x => x.id === id);
    if (!h) return;
    current = id;
    setFocus();
    const v = viewFor(h);
    focus(v.lat, v.lon, animate);
  }
  function showRoute() {}

  setFocus();
  if (current) { const v = viewFor(hubs.find(h => h.id === current)); view.lat = goal.lat = v.lat; view.lon = goal.lon = v.lon; }

  // Size
  let W = 1, H = 1;
  const res = new THREE.Vector2();
  function resize() {
    const r = container.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    res.set(W, H);
    dirty = true;
  }
  new ResizeObserver(resize).observe(container);
  resize();

  // Pointer: horizontal drag turns the planet (vertical stays page scroll on touch), click picks a hub
  const T = new THREE.Vector3(), C = new THREE.Vector3();
  canvas.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, lat: view.lat, lon: view.lon, moved: false, t: performance.now(), lx: e.clientX };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 4) { drag.moved = true; canvas.classList.add('is-dragging'); }
    if (!drag.moved) return;
    const k = 150 / Math.max(240, H);
    view.lon = drag.lon - dx * k;
    if (e.pointerType === 'mouse') view.lat = clamp(drag.lat + dy * k, -50, 60);
    const now = performance.now();
    velLon = -(e.clientX - drag.lx) * k / Math.max(0.008, (now - drag.t) / 1000);
    drag.t = now; drag.lx = e.clientX;
    fly = null; idle = 0; dirty = true;
  });
  const end = e => {
    if (!drag) return;
    canvas.classList.remove('is-dragging');
    if (!drag.moved) pick(e);
    else { goal.lat = view.lat; goal.lon = view.lon; }
    drag = null;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', () => { drag = null; canvas.classList.remove('is-dragging'); });
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 30;
    for (const t of tags) {
      if (!t.visible) continue;
      const d = Math.hypot(t.sx - x, t.sy - y);
      if (d < bd) { bd = d; best = t; }
    }
    if (best) onSelect(best.h.id);
  }

  // Sun sits to the upper right of the camera so the far limb falls into night and the cities show
  const SUN_CAM = new THREE.Vector3(0.82, 0.38, 0.42).normalize();
  const M = new THREE.Matrix4(), R = new THREE.Vector3(), Up = new THREE.Vector3(), B = new THREE.Vector3(), S = new THREE.Vector3();

  function placeCamera() {
    const aspect = W / H;
    const rad = Math.min(0.76, 0.76 * aspect);
    const fov = 30;
    const r = 1 / Math.sin(Math.atan(rad * Math.tan((fov * DEG) / 2)));
    const ie = easeInOut(intro);
    const lat = view.lat, lon = view.lon - (1 - ie) * 50;
    camera.fov = fov; camera.aspect = aspect; camera.updateProjectionMatrix();
    camera.position.set(...toXYZ(lat, lon, r * (1 + (1 - ie) * 0.9)));
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    M.extractRotation(camera.matrixWorld);
    R.setFromMatrixColumn(M, 0); Up.setFromMatrixColumn(M, 1); B.setFromMatrixColumn(M, 2);
    S.set(0, 0, 0).addScaledVector(R, SUN_CAM.x).addScaledVector(Up, SUN_CAM.y).addScaledVector(B, SUN_CAM.z);
    earth.setSun(S);
  }

  function updateTags() {
    C.copy(camera.position);
    for (const t of tags) {
      T.copy(t.v);
      const n = T.clone().normalize();
      const facing = n.dot(T.clone().sub(C).normalize()) < -0.1;
      T.project(camera);
      t.sx = ((T.x + 1) / 2) * W; t.sy = ((1 - T.y) / 2) * H;
      t.visible = facing && Math.abs(T.x) < 0.98 && Math.abs(T.y) < 0.98 && intro > 0.6;
      if (t.visible) t.el.style.transform = `translate3d(${t.sx.toFixed(1)}px, ${t.sy.toFixed(1)}px, 0)`;
      if (t.visible !== t.on) { t.on = t.visible; t.t = t.on ? 0 : t.t; t.el.classList.toggle('is-on', t.on); }
      t.el.classList.toggle('is-focus', t.h.id === current);
      t.el.classList.toggle('show-city', t.h.id === current || !!t.link);
      if (t.on && t.t < 1) {
        t.t = reducedMotion ? 1 : Math.min(1, t.t + 0.06);
        let s = '';
        for (let i = 0; i < t.h.id.length; i++) s += i < t.t * t.h.id.length ? t.h.id[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        t.b.textContent = s;
        t.i.textContent = t.t >= 1 ? t.h.city : t.h.city.slice(0, Math.floor(t.h.city.length * t.t));
      }
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reducedMotion) {
      time += dt;
      intro = Math.min(1, intro + dt / 1.8);
      if (fly) {
        fly.t = Math.min(1, fly.t + dt / fly.dur);
        const k = easeInOut(fly.t);
        view.lat = fly.from.lat + (fly.to.lat - fly.from.lat) * k;
        view.lon = fly.from.lon + (fly.to.lon - fly.from.lon) * k;
        if (fly.t >= 1) fly = null;
      } else if (!drag) {
        // inertia, then a slow drift; after a pause the view eases home to the hub
        view.lon += velLon * dt; velLon *= Math.exp(-dt * 3);
        idle += dt;
        if (current && idle > 4) {
          const h = viewFor(hubs.find(x => x.id === current));
          const d = ((h.lon - view.lon + 540) % 360) - 180;
          view.lon += d * Math.min(1, dt * 0.8); view.lat += (h.lat - view.lat) * Math.min(1, dt * 0.8);
        } else if (!current) view.lon += dt * 3;
      }
    }
    placeCamera();
    earth.update(dt, time, camera, res, renderer.getPixelRatio());
    renderer.render(scene, camera);
    updateTags();
    if (!ready) { ready = true; stage.classList.add('is-ready'); }
    dirty = false;
  }

  function loop(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    if (reducedMotion && !dirty) { raf = requestAnimationFrame(loop); return; }
    frame(now);
    raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); }, { rootMargin: '80px' }).observe(container);
  document.addEventListener('visibilitychange', kick);
  try { await renderer.compileAsync(scene, camera); } catch {}
  kick();

  return { select, showRoute, focus, canvas };
}
