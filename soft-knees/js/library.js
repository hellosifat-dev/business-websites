// The move library: a film strip of stills, and one big strip to scrub.
import { $, $$, reduced, boot } from './core.js';
import { MOVES, setMove } from './moves.js';
import { strip } from './strip.js';
import { Figure, Stage, block, hasGL } from './rig.js';
import { DEPTHS } from './data.js';

const reel = $('#reel'), box = $('#lb-stage'); let i = Math.max(0, MOVES.findIndex((m) => m.id === location.hash.slice(1)));
reel.innerHTML = MOVES.map((m) => `<button type="button" data-m="${m.id}" aria-pressed="false"><canvas aria-hidden="true"></canvas>${m.name}</button>`).join('');
const S = hasGL() ? strip(box, $('#lb'), { ghosts: 12, onU: (u) => box.setAttribute('aria-valuenow', Math.round(u * 100)) }) : null;
const AT = { land: .74, kong: .5, cat: .52, roll: .68, speed: .5, wallrun: .4, lache: .36, hand: .5 };
function stills() { // one figure sits for all eight portraits
  if (!S) return; const f = new Figure({ w: .03 });
  $$('#reel button').forEach((b) => {
    const m = MOVES.find((x) => x.id === b.dataset.m), st = new Stage($('canvas', b)), w = b.clientWidth - 10, h = w * .95; st.unit = w / 2.5; st.size(w, h); st.add(f.root);
    for (const [x, y, a, c] of m.boxes) { const k = block(a, c, .9, '#1E7482', '#0B0B0C', -.1, '#0B0B0C'); k.position.set(x + a / 2, y + c / 2, -.5); st.add(k); }
    setMove(f, m, AT[m.id]); const p = f.root.position; st.ox = w / 2 - p.x * st.unit; st.oy = h * .5 + (p.y + .05) * st.unit; st.draw(); st.scene.remove(f.root);
  });
}
function set(n, play = true) {
  i = (n + MOVES.length) % MOVES.length; const m = MOVES[i]; $$('#reel button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === m.id));
  $('#lb-name').textContent = m.name; $('#lb-line').textContent = m.line; $('#lb-tell').textContent = m.tell; $('#lb-home').textContent = m.home; $('#lb-depth').textContent = `${DEPTHS[m.depth].name}, ${DEPTHS[m.depth].m}`; S?.set(m.id); if (play) history.replaceState(null, '', '#' + m.id);
}
reel.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) set(MOVES.findIndex((m) => m.id === b.dataset.m)); });
$('#lb-play').addEventListener('click', () => { if (reduced) S?.scrub(S.u > .9 ? 0 : S.u + .15); else S?.play(); }); $('#lb-next').addEventListener('click', () => set(i + 1));
set(i, false); stills(); let t = 0, lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(t); t = setTimeout(stills, 160); });
boot();
