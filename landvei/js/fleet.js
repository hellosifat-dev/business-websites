// The fleet: four machines to turn by hand.
import { $, $$, whileVisible, hasGL, drag, reduced, clamp } from './core.js';
import { FLEET } from './data.js';
const BG = { box: '#FFCB62', lorry: '#F9BD97', ferry: '#A9D3DC', train: '#DCE7EA' }, hero = $('.fleet'), big = $('.fleet .big'), tabs = $$('.fleet-tabs button'), doors = $('#doors-r'); let room = null, cur = '';
function show(id) {
  if (id === cur) return; cur = id; const f = FLEET.find(x => x.id === id); hero.style.setProperty('--bg', BG[id]); big.textContent = f.name; big.classList.toggle('long', f.name.length > 10); $('#fl-line').textContent = f.line; $('.specs').innerHTML = f.specs.map(s => `<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('');
  tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); $('#doors-c').hidden = id !== 'box'; doors.value = 0; if (room) { room.show(id); room.openT = 0; } history.replaceState(null, '', '#' + id);
}
tabs.forEach(b => b.addEventListener('click', () => show(b.dataset.id)));
show(FLEET.some(f => '#' + f.id === location.hash) ? location.hash.slice(1) : 'box');
doors.addEventListener('input', () => { if (room) { room.openT = doors.value / 100; room.aim = true; room.v = 0; } });
(async () => {
  if (!hasGL()) { $('.fleet-c').innerHTML = '<img src="img/still-1.jpg" alt="A Landvei lorry with its red box on the road" style="width:100%;height:100%;object-fit:cover;opacity:.9">'; return; }
  const { Showroom, fontsReady } = await import('./world/stage.js'); await fontsReady(); const c = $('#show'); const rm = new Showroom(c); await rm.ready(); room = rm; room.show(cur); addEventListener('resize', () => room.resize());
  drag(c, { start: () => { room.v = 0; room.aim = false; }, move: dx => { room.yaw -= dx * 0.008; room.v = room.v * 0.5 - dx * 0.25; }, end: () => { room.v = clamp(room.v, -5, 5); } });
  c.tabIndex = 0; c.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') room.v = -1.6; if (e.key === 'ArrowRight') room.v = 1.6; });
  if (!reduced) room.v = 1.5; whileVisible(hero, (dt, t) => { room.step(dt, t); room.draw(t); });
})();
