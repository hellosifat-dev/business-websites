// The climbing wall. Tap a hold: the nearer hand goes for it, and both feet find something to stand on.
import { Figure, Stage, POSES, gait, blend, clamp, mix, smooth, THREE, ink, hull } from './rig.js';
import { loop, reduced } from './core.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const COL = { yellow: '#FFC72E', white: '#FFFFFF', coral: '#FF5233' }, NAME = { yellow: 'Yellow', white: 'White', coral: 'Coral' };
// x from the middle of the wall, y up from the mat, in metres
const HOLDS = [
  ['yellow', -.95, .55], ['yellow', -.5, .82], ['yellow', -.98, 1.3], ['yellow', -.38, 1.55], ['yellow', -.9, 1.98], ['yellow', -.3, 2.3], ['yellow', -.72, 2.72], ['yellow', -.12, 3.02], ['yellow', -.5, 3.42], ['yellow', -.02, 3.78],
  ['white', .5, .6], ['white', .95, .95], ['white', .42, 1.36], ['white', 1.02, 1.72], ['white', .55, 2.16], ['white', 1.1, 2.5], ['white', .6, 2.95], ['white', .95, 3.4], ['white', .42, 3.72],
  ['coral', -1.5, .9], ['coral', -1.42, 1.7], ['coral', -1.55, 2.5], ['coral', -1.12, 3.2], ['coral', .12, 1.12], ['coral', .1, 1.95], ['coral', 1.5, 1.3], ['coral', 1.52, 2.2], ['coral', 1.45, 3.1],
].map(([c, x, y], i) => ({ c, x, y, i, r: c === 'coral' ? .075 : c === 'white' ? .095 : .12 }));
const TOP = 4.25, BELL = { x: .2, y: 4.28, bell: true, i: -1 };

export function crag(box, canvas, holdsEl, say) {
  const st = new Stage(canvas), fig = new Figure({ line: '#ffffff', w: .018 }); st.add(fig.root);
  const meshes = HOLDS.map((h) => { // a hold is a pebble with a bolt in it
    const g = new THREE.IcosahedronGeometry(h.r, 3), p = g.attributes.position, s = h.i * 7.3; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const k = 1 + .2 * Math.sin(v.x * 19 + s) + .16 * Math.cos(v.y * 23 + s * 2); p.setXYZ(i, v.x * k * 1.2, v.y * k * .82, Math.max(-.01, v.z * k * .9)); } g.computeVertexNormals();
    const m = new THREE.Mesh(g, ink(COL[h.c], '#0B0B0C', -.04)); m.position.set(h.x, h.y, 0); const o = new THREE.Mesh(g, hull('#0B0B0C', .017)); m.add(o); const b = new THREE.Mesh(new THREE.SphereGeometry(h.r * .2, 8, 6), ink('#0B0B0C', '#0B0B0C', -1)); b.position.z = h.r * .85; m.add(b); st.add(m); return m;
  });
  const bell = new THREE.Group(); { const pts = [[0, .16], [.05, .155], [.075, .1], [.085, 0], [.135, -.07], [.13, -.085], [0, -.08]].map((a) => new THREE.Vector2(...a)); const g = new THREE.LatheGeometry(pts, 24); bell.add(new THREE.Mesh(g, ink('#FFC72E', '#0B0B0C', -.05)), new THREE.Mesh(g, hull('#0B0B0C', .017))); const t = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), ink('#0B0B0C', '#FFFFFF', -.6)); t.position.y = -.1; bell.add(t); bell.position.set(BELL.x, BELL.y, .05); st.add(bell); }
  // hands and feet: where they are, where they were, where they are going
  const L = {}; for (const k of ['hN', 'hF', 'fN', 'fF']) L[k] = { p: V(0, 0), a: V(0, 0), b: V(0, 0), t: 1, hold: null };
  const hip = V(0, .9, .3), hv = V(0, 0, 0), ht = V(0, .9, .3); let mode = 'out', mt = 0, light = 'all', ring = 0, fallV = 0, auto = null, autoT = 0, x0 = 0, from = 0, climbed = 0, queue = null;
  const now = { x: 0 };
  const fit = () => { const r = box.getBoundingClientRect(); if (!r.width) return; st.unit = Math.min(r.width / 3.7, (r.height - 40) / 4.75); st.ox = r.width / 2; st.oy = r.height - 34; st.size(r.width, r.height); place(); };
  const place = () => { HOLDS.concat(BELL).forEach((h) => { h.el.style.left = st.ox + h.x * st.unit + 'px'; h.el.style.top = st.oy - h.y * st.unit + 'px'; }); };
  for (const h of HOLDS.concat(BELL)) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', h.bell ? 'The bell at the top' : `${NAME[h.c]} hold, ${h.y.toFixed(1)} metres up`); b.addEventListener('click', () => { auto = null; grab(h); }); holdsEl.append(b); h.el = b; }
  const under = (c) => { // painted straight on the tiles: lane line, mat
    const u = st.unit * st.d, W = canvas.width, H = canvas.height, oy = st.oy * st.d, ox = st.ox * st.d; c.globalCompositeOperation = 'destination-over';
    c.fillStyle = '#0B0B0C'; c.fillRect(ox - u * 1.86, oy - u * 4.62, u * 3.72, u * .06); const X = ox - u * 1.86; c.fillRect(X, oy - u * 4.62, u * .05, u * 4.62); c.fillRect(ox + u * 1.81, oy - u * 4.62, u * .05, u * 4.62);
    c.fillStyle = 'rgba(255,255,255,.16)'; for (let y = .5; y < 4.5; y += .5) for (let x = -1.65; x < 1.8; x += .33) { c.beginPath(); c.arc(ox + x * u, oy - y * u, u * .014, 0, 7); c.fill(); }
    c.fillStyle = '#0D4656'; c.fillRect(X, oy - u * 4.6, u * 3.7, u * 4.6); c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#FF5233'; c.strokeStyle = '#0B0B0C'; c.lineWidth = 4 * st.d; const s = squash * u * .09; c.beginPath(); c.roundRect(ox - u * 1.95, oy + s * .5, u * 3.9, H - oy + 20, 8 * st.d); c.fill(); c.stroke();
  };
  let squash = 0, squashV = 0;
  const pose = {};
  function body() { // from the hips out: arms and legs solve for their holds
    fig.pose(blend(POSES.stand, POSES.stand, 0, pose)); const sway = clamp((hip.x - (L.hN.p.x + L.hF.p.x) / 2) * .8, -.5, .5);
    fig.root.rotation.set(0, Math.PI / 2, 0); fig.root.position.copy(hip); fig.pel.rotation.set(sway * .6, 0, -.1); fig.sp.rotation.set(-sway * .3, 0, -.12); fig.hd.rotation.set(0, clamp(((now.look?.x ?? hip.x) - hip.x) * -.9, -.7, .7), .3); fig.root.updateMatrixWorld(true);
    fig.reach('arm', 'N', L.hN.p, V(.9, -.7, .5)); fig.reach('arm', 'F', L.hF.p, V(-.9, -.7, .5)); fig.reach('leg', 'N', L.fN.p, V(.9, .4, .3)); fig.reach('leg', 'F', L.fF.p, V(-.9, .4, .3));
    for (const k of ['N', 'F']) fig.L[k].f.rotation.set(k === 'N' ? -.5 : .5, 0, -.55); fig.root.updateMatrixWorld(true);
  }
  const to = (k, x, y, z, hold) => { const q = L[k]; q.a.copy(q.p); q.b.set(x, y, z); q.t = 0; q.hold = hold; };
  function feet() { // each foot takes the best hold below the hips, or just the wall
    const cx = ht.x, cy = ht.y; let used = null; for (const [k, s] of [['fN', 1], ['fF', -1]]) {
      const wx = cx + s * .2, wy = Math.max(.1, cy - .62); let best = null, bd = .42; for (const h of HOLDS) { if (h === used || h === L.hN.hold || h === L.hF.hold) continue; const d = Math.hypot(h.x - wx, (h.y - wy) * .9); if (d < bd && h.y < cy - .2) { bd = d; best = h; } }
      used = best; const x = best ? best.x : wx, y = best ? best.y + .12 : wy; if (Math.hypot(L[k].b.x - x, L[k].b.y - y) > .05) to(k, x, y, .12, best);
    }
  }
  function aim() { const a = L.hN.b, b = L.hF.b, top = Math.max(a.y, b.y), lo = Math.min(a.y, b.y); ht.set((a.x + b.x) / 2, Math.max(.82, Math.min(lo - .42, top - .78)), .27); }
  function grab(h) {
    if (mode === 'out') { enter(0, 1); } if (mode === 'walk') { queue = h; mt = 0; goX = clamp(h.x, -1.2, 1.2); say.textContent = 'On her way.'; up(); return; } if (mode === 'fall') { queue = h; return; }
    const N = L.hN, F = L.hF; const dn = N.b.distanceTo(V(h.x, h.y, .08)), df = F.b.distanceTo(V(h.x, h.y, .08)); if (h === N.hold || h === F.hold) return;
    // the free hand is the lower one, unless the other is much closer
    const lowN = N.b.y < F.b.y; let k = (lowN ? dn - .28 : dn) < (lowN ? df : df - .28) ? 'hN' : 'hF'; const other = k === 'hN' ? F : N; if (k === 'hN' && h.x < other.b.x - .32) k = 'hF'; else if (k === 'hF' && h.x > other.b.x + .32) k = 'hN';
    const keep = k === 'hN' ? F : N, span = Math.hypot(h.x - keep.b.x, (h.y - keep.b.y) * .95); now.look = h; from = climbed;
    if (span > 1.16) { to(k, mix(keep.b.x, h.x, .86), mix(keep.b.y, h.y, .86), .12, null); slip = .34; say.textContent = 'Too far. Off she comes, and that is what the mat is for.'; up(); return; }
    to(k, h.x, h.y + (h.bell ? -.1 : .03), .1, h); aim(); feet(); climbed = Math.max(climbed, h.y);
    if (h.bell) { ring = 1.6; say.textContent = 'Rung it. The whole room has to clap, house rule.'; } else say.textContent = h.y > 3.2 ? 'Nearly. The bell is right there.' : h.y > 1.9 ? 'Higher than the diving board used to be.' : h.c === 'coral' ? 'Coral already? Brave.' : 'Good. Straight arms, push from the legs.'; up();
  }
  let slip = 0, goX = 0, gx = -2.4, face = 1, ph = 0, stay = 0;
  function enter(px = 0, f = 1) { if (mode !== 'out') return; mode = 'walk'; const r = box.getBoundingClientRect(); gx = reduced ? -.6 : clamp((px - r.left - st.ox) / st.unit, -1.4, 1.4) || -1.2; hip.set(gx, 4.9, .4); drop = reduced ? 0 : 3.2; dv = 0; goX = -.6; face = f; climbed = 0; up(); }
  let drop = 0, dv = 0;
  const leave = () => { mode = 'out'; auto = null; queue = null; up(); };
  function mount() { // from the mat onto the first holds
    mode = 'climb'; for (const [k, s] of [['hN', 1], ['hF', -1]]) { L[k].p.set(gx + s * .2, 1.25, .1); L[k].b.copy(L[k].p); L[k].hold = null; L[k].t = 1; } for (const [k, s] of [['fN', 1], ['fF', -1]]) { L[k].p.set(gx + s * .12, .1, .12); L[k].b.copy(L[k].p); L[k].t = 1; } hip.set(gx, .95, .27); ht.copy(hip); hv.set(0, 0, 0);
  }
  function frame(dt, t) {
    const n = t / 1000; let busy = false;
    meshes.forEach((m, i) => { const h = HOLDS[i], on = light === 'all' || light === h.c, k = on ? 1 : .42; m.scale.setScalar(m.scale.x + (k - m.scale.x) * (1 - Math.exp(-dt * 12))); if (light !== 'all' && on && !reduced) m.rotation.z = Math.sin(n * 3 + i) * .12; if (Math.abs(m.scale.x - k) > .01) busy = true; });
    if (ring > 0) { ring -= dt; bell.rotation.z = Math.sin(n * 34) * .5 * clamp(ring); busy = true; } else bell.rotation.z = 0;
    squashV += (-squash * 190 - squashV * 13) * dt; squash += squashV * dt; if (Math.abs(squash) + Math.abs(squashV) > .004) busy = true; else squash = squashV = 0;
    if (mode === 'walk') {
      if (drop > 0) { dv += 11 * dt; drop -= dv * dt; if (drop <= 0) { drop = 0; squashV = 6; stay = .3; } fig.turn = face; blend(POSES.reach, POSES.tuck, clamp(drop), pose); fig.pose(pose); fig.place(gx, drop, 'low'); busy = true; }
      else { const d = goX - gx, v = clamp(d * 4, -1.6, 1.6); if (Math.abs(d) > .02) { gx += v * dt; ph += Math.abs(v) * dt * 3; face = Math.sign(v); busy = true; } stay = Math.max(0, stay - dt); fig.turn += (face - fig.turn) * .2; const p = gait(ph, clamp(Math.abs(v) / 3), pose); if (Math.abs(d) < .05) { p.aN = 8 + Math.sin(n * 2) * 4; p.head = 22; } if (stay) blend(p, POSES.crouch, smooth(stay / .3), p); fig.pose(p); fig.place(gx, -squash * .06, 'low'); if (queue && Math.abs(d) < .06) { const q = queue; queue = null; mount(); grab(q); } if (!reduced) busy = true; }
    } else if (mode === 'climb') {
      for (const k in L) { const q = L[k]; if (q.t < 1) { q.t = Math.min(1, q.t + dt / (k[0] === 'h' ? .3 : .36)); const e = smooth(q.t); q.p.lerpVectors(q.a, q.b, e); q.p.z += Math.sin(e * Math.PI) * .16; busy = true; } }
      for (const a of ['x', 'y', 'z']) { hv[a] += ((ht[a] - hip[a]) * 74 - hv[a] * 13) * dt; hip[a] += hv[a] * dt; } if (hv.length() > .01) busy = true;
      const b = reduced ? 0 : Math.sin(n * 1.9) * .008; hip.y += b * dt; body(); if (!reduced) busy = true;
      if (slip > 0) { slip -= dt; busy = true; if (slip <= 0) { mode = 'fall'; mt = 0; fallV = 1.1; x0 = hip.y; } }
      if (auto && !slip) { autoT -= dt; if (autoT <= 0) { const h = auto.shift(); if (h) { grab(h); autoT = .62; } if (!auto.length) auto = null; } busy = true; }
    } else if (mode === 'fall') {
      mt += dt; fallV -= 11 * dt; x0 += fallV * dt; const floor = .34; blend(POSES.reach, POSES.flat, smooth(clamp(mt * 2.2)), pose); pose.aN += Math.sin(n * 22) * 24; pose.aF -= Math.sin(n * 20) * 24; fig.turn = 1; fig.pose(pose);
      if (x0 < floor) { if (fallV < -1.2) { squashV = -fallV * 1.5; fallV *= -.34; x0 = floor; } else { x0 = floor; fallV = 0; } } fig.root.position.set(hip.x, x0 - squash * .06, .4); fig.root.updateMatrixWorld(true); busy = true;
      if (mt > 1.9) { mode = 'walk'; gx = clamp(hip.x, -1.2, 1.2); goX = queue ? clamp(queue.x, -1.2, 1.2) : gx; drop = 0; stay = .3; }
    }
    fig.root.visible = mode !== 'out'; st.draw(); under(st.ctx); return busy;
  }
  const up = loop(box, frame); new ResizeObserver(() => { fit(); up(); }).observe(box); fit();
  return { enter, leave, light(c) { light = c; HOLDS.forEach((h) => h.el.classList.toggle('dim', c !== 'all' && h.c !== c)); up(); }, auto() { if (mode === 'out') enter(0, 1); if (mode === 'climb') { mode = 'fall'; mt = 1.2; fallV = 0; x0 = hip.y; } const ys = HOLDS.filter((h) => h.c === 'yellow'); auto = [...ys.slice(3), BELL]; autoT = .7; const first = ys[2]; queue = first; if (mode === 'walk') goX = first.x; up(); }, get state() { return { mode, climbed }; } };
}
