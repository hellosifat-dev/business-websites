// The last scene of every page: the lorry driving home, and a cord that sounds its horn. Also opens the doors on inner pages.
import { $, reduced, whileVisible, onceNear, hasGL, horn, openDoors, clamp } from './core.js';
if (!$('#journey')) requestAnimationFrame(() => setTimeout(openDoors, 60));
const box = $('.night'), cord = $('.cord'), svg = $('svg', cord); let scene = null, pull = 0, v = 0, sway = 0, sv = 0, held = null, done = false;
svg.style.transformOrigin = '50% 0';
onceNear(box, async () => {
  whileVisible(box, (dt, t) => {
    dt = Math.min(dt, 0.033); if (!held) { v += (-pull * 260 - v * 12) * dt; pull += v * dt; } sv += (-sway * 30 - sv * 2) * dt; sway += sv * dt;
    svg.style.transform = `translateY(${pull.toFixed(1)}px) rotate(${(sway + (reduced ? 0 : Math.sin(t * 1.3) * 1.2)).toFixed(2)}deg)`; if (scene) { scene.step(dt, t); scene.draw(t); }
  });
  if (hasGL()) { const { NightDrive, fontsReady } = await import('./world/stage.js'); await fontsReady(); const n = await new NightDrive($('#night')).build(); scene = n; addEventListener('resize', () => scene.resize()); }
}, '1100px');
const hoot = () => { horn(); scene && scene.hoot(); };
cord.addEventListener('pointerdown', e => { held = { y: e.clientY, x: e.clientX }; done = false; try { cord.setPointerCapture(e.pointerId); } catch (er) { /* synthetic */ } });
cord.addEventListener('pointermove', e => { if (!held) return; pull = clamp(e.clientY - held.y, -10, 90); sway = clamp((held.x - e.clientX) * 0.12, -14, 14); if (pull > 46 && !done) { done = true; hoot(); } });
const up = () => { held = null; v = 0; }; cord.addEventListener('pointerup', up); cord.addEventListener('pointercancel', up);
cord.addEventListener('click', () => { if (done) { done = false; return; } pull = 50; hoot(); });
