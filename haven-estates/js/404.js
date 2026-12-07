// 404: the coast map, drawn in, with one lost pin bobbing out at sea.
import { boot, reduced, ease, clamp } from './core.js';
import { buildCoast, Camera, PIN } from './coast.js';

const svg = document.getElementById('nf-svg');
buildCoast(svg, { pins: [], minor: true });
const cam = new Camera(svg);
cam.set(900, 760, 1.05);
svg.querySelector('.cm-pins').innerHTML = `<g class="cm-pin lost-pin hot" transform="translate(1330 950)"><g class="cm-ps"><circle class="lost-ring" r="26" pathLength="1"/><g class="cm-drop"><ellipse class="cm-shadow" cx="0" cy="1" rx="5" ry="2"/><path d="${PIN}"/><circle cx="0" cy="-20.5" r="3.6"/></g></g></g>`;
if (reduced) cam.set(900, 740, 1.15);
else {
  svg.style.setProperty('--draw', 0); svg.classList.add('pins-off');
  const t0 = performance.now();
  const step = now => {
    const t = clamp((now - t0) / 2200);
    svg.style.setProperty('--draw', ease.inOut(t).toFixed(4));
    cam.set(900, 760 - 20 * ease.out(t), 1.05 + .1 * ease.out(t));
    if (t > .75) svg.classList.remove('pins-off');
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
boot();
