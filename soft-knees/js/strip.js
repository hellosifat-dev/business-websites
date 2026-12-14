// A move printed as a strip: every ninth of a second stays on the wall, and one live figure runs through it.
import { Figure, Stage, block, clamp } from './rig.js';
import { MOVES, setMove } from './moves.js';
import { loop, reduced } from './core.js';

export function strip(box, canvas, { ghosts = 9, look, onU, shift = 0 } = {}) {
  const st = new Stage(canvas), fig = new Figure({ line: '#ffffff', w: .02, ...look }); st.add(fig.root);
  let m = MOVES[0], u = 0, want = null, playing = false, blocks = [], bg = document.createElement('canvas'), dirty = true, n = ghosts;
  const build = () => {
    blocks.forEach((b) => st.scene.remove(b)); blocks = m.boxes.map(([x, y, w, h]) => { const b = block(w, h, .9, '#1E7482', '#0B0B0C', -.1, '#0B0B0C'); b.position.set(x + w / 2, y + h / 2, -.5); st.add(b); return b; });
    if (m.bar) { const [x, y] = m.bar; const a = block(.07, .07, 1, '#FF5233', '#0B0B0C', -.2, '#0B0B0C'); a.position.set(x, y + .02, -.3); const p = block(.07, y, .07, '#0B0B0C'); p.position.set(x, y / 2, -1.2); st.add(a); st.add(p); blocks.push(a, p); }
  };
  const fit = () => {
    const r = box.getBoundingClientRect(); if (!r.width) return; const top = Math.max(1.9, ...m.boxes.map((b) => b[1] + b[3] + 1.95), m.bar ? m.bar[1] + .35 : 0, 2.75);
    st.unit = Math.min((r.width - 40) / (m.len + .5), (r.height - 60) / top); st.ox = (r.width - m.len * st.unit) / 2 + shift * r.width; st.oy = r.height - 46; st.size(r.width, r.height); n = r.width < 700 ? Math.min(7, ghosts) : ghosts; dirty = true;
  };
  const print = () => { // the ghosts are drawn once and kept
    fig.ghost(.56); st.draw((i) => { if (i >= n) return false; blocks.forEach((b) => { b.visible = i === 0; }); setMove(fig, m, i / (n - 1)); });
    bg.width = canvas.width; bg.height = canvas.height; bg.getContext('2d').drawImage(canvas, 0, 0); fig.ghost(0); blocks.forEach((b) => { b.visible = false; }); dirty = false;
  };
  const paint = () => { if (dirty) print(); setMove(fig, m, u); st.draw(); const c = st.ctx; c.globalCompositeOperation = 'destination-over'; c.drawImage(bg, 0, 0); c.globalCompositeOperation = 'source-over'; onU?.(u); };
  const up = loop(box, (dt) => {
    if (playing) { u += dt / (m.secs * 1.25); if (u >= 1) { u = 1; playing = false; } }
    else if (want !== null) { const d = want - u; u += d * (1 - Math.exp(-dt * 16)); if (Math.abs(d) < .002) { u = want; want = null; } }
    paint(); return playing || want !== null;
  });
  const api = {
    set(id) { m = MOVES.find((x) => x.id === id) || m; build(); fit(); want = null; if (reduced) { u = .5; } else { u = 0; playing = true; } up(); return m; },
    play() { u = 0; want = null; playing = true; up(); }, scrub(v) { playing = false; want = clamp(v); up(); }, get u() { return u; }, get m() { return m; }, up,
  };
  // scrubbing: drag along the strip
  let id = null; const at = (e) => { const r = box.getBoundingClientRect(); api.scrub((e.clientX - r.left - st.ox) / (m.len * st.unit)); };
  box.addEventListener('pointerdown', (e) => { if (e.button) return; id = e.pointerId; if (e.pointerType !== 'touch') { box.setPointerCapture?.(id); at(e); } });
  box.addEventListener('pointermove', (e) => { if (id === e.pointerId || (id === null && e.pointerType === 'mouse' && !playing)) at(e); });
  const end = (e) => { if (e.pointerId === id) { if (e.type === 'pointerup') at(e); id = null; } }; box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  box.addEventListener('keydown', (e) => { const s = { ArrowRight: .06, ArrowUp: .06, ArrowLeft: -.06, ArrowDown: -.06 }[e.key]; if (s) { e.preventDefault(); api.scrub(u + s); } if (e.key === 'Home') api.scrub(0); if (e.key === 'End') api.scrub(1); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); api.play(); } });
  new ResizeObserver(() => { fit(); up(); }).observe(box); build(); fit(); return api;
}
