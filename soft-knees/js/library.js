// The move library: a film strip of stills, and one big strip to scrub.
import { $, $$, reduced, boot } from './core.js';
import { MOVES, setMove } from './moves.js';
import { strip } from './strip.js';
import { Figure, Stage, hasGL } from './rig.js';
import { boxArt, pic } from './stuff.js';
import { DEPTHS } from './data.js';

const reel = $('#reel'), box = $('#lb-stage'); let i = Math.max(0, MOVES.findIndex((m) => m.id === location.hash.slice(1)));
reel.innerHTML = MOVES.map((m) => `<button type="button" data-m="${m.id}" aria-pressed="false"><canvas aria-hidden="true"></canvas>${m.name}</button>`).join('');
const S = hasGL() ? strip(box, $('#lb'), { ghosts: 12, onU: (u) => box.setAttribute('aria-valuenow', Math.round(u * 100)) }) : null;
const AT = { land: .74, kong: .5, cat: .52, roll: .68, speed: .5, wallrun: .4, lache: .36, hand: .5 };
let sitter = null;
function stills() { // one figure sits for all eight portraits
  if (!S) return; const f = sitter ||= new Figure(); if (!f.live) { f.loaded.then(stills); return; }
  $$('#reel button').forEach((b) => {
    const m = MOVES.find((x) => x.id === b.dataset.m), st = Object.assign(new Stage($('canvas', b)), { sync: true }), w = b.clientWidth - 10, h = w * .95; st.unit = w / 2.5; st.size(w, h); st.add(f.root);
    setMove(f, m, AT[m.id]); const p = f.root.position; st.ox = w / 2 - p.x * st.unit; st.oy = h * .5 + (p.y + .05) * st.unit; st.cast = [.06, .05, .3]; st.draw(); st.scene.remove(f.root);
    const c = st.ctx, k = st.unit * st.d; c.globalCompositeOperation = 'destination-over'; for (const [x, y, a, hh] of m.boxes) boxArt(c, 'b-teal', st.ox * st.d + x * k, st.oy * st.d - (y + hh) * k - k * .035, a * k, hh * k + k * .035, k); c.globalCompositeOperation = 'source-over';
  });
}
function set(n, play = true) {
  i = (n + MOVES.length) % MOVES.length; const m = MOVES[i]; $$('#reel button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === m.id));
  $('#lb-name').textContent = m.name; $('#lb-line').textContent = m.line; $('#lb-tell').textContent = m.tell; $('#lb-home').textContent = m.home; $('#lb-depth').textContent = `${DEPTHS[m.depth].name}, ${DEPTHS[m.depth].m}`; S?.set(m.id); if (play) history.replaceState(null, '', '#' + m.id);
}
reel.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) set(MOVES.findIndex((m) => m.id === b.dataset.m)); });
$('#lb-play').addEventListener('click', () => { if (reduced) S?.scrub(S.u > .9 ? 0 : S.u + .15); else S?.play(); }); $('#lb-next').addEventListener('click', () => set(i + 1));
set(i, false); stills(); pic('b-teal', () => stills()); let t = 0, lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(t); t = setTimeout(stills, 160); });
boot();
