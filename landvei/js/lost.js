// Not found: the lorry stands still at the end of a road, and can be reversed out.
import { $, hasGL, whileVisible, openDoors, leave, reduced } from './core.js';
requestAnimationFrame(() => setTimeout(openDoors, 60)); let s = null, back = false, b = 0;
if (hasGL()) (async () => {
  const { NightDrive, fontsReady } = await import('./world/stage.js'); await fontsReady(); s = new NightDrive($('#lost')); s.lift = 1.5; addEventListener('resize', () => s.resize());
  whileVisible($('.lost'), (dt, t) => { if (back) b = Math.max(-1.6, b - dt * 1.2); s.boost = b; s.step(dt, t); s.lorry.position.x -= dt * b * 3; s.draw(); });
})();
$('#rev').addEventListener('click', e => { if (reduced || !s) return; e.preventDefault(); e.stopPropagation(); if (back) return; back = true; setTimeout(() => leave('./'), 1500); });
