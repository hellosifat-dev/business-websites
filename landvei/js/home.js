// Home page: the drive, the load planner, the map, the board, the seals.
import { $, $$, reduced, fine, REEL, clamp, whileVisible, onceNear, hasGL, openDoors, flap, drag, esc, leave, store } from './core.js';
import { STAGES, LOG, GOODS, MAX_PALLETS, MAX_KG, SHIPMENTS, SEALS } from './data.js';
import { QuoteMap, fillSlip, townOptions } from './map.js';
import { findShipment, nextDepartures } from './times.js';

const root = document.documentElement, body = document.body, END = 8.5, J = $('.journey'), V = $('.road-view');
const phone = matchMedia('(max-width: 700px)').matches;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DARK = u => u > 4.62 && u < 7.25; // stretches where the header needs light lettering

/* ---------- the journey ---------- */
const span = () => J.offsetHeight - innerHeight, toU = y => clamp((y - J.offsetTop) / span()) * END, toY = u => J.offsetTop + u / END * span();
const sheets = $$('.sheet'), range = $('#drive'), stops = $$('.drive li'), facts = $$('.facts dd'), stampBox = $('.stamps'), hint = $('.hint');
const docket = $('.docket'), pile = $('.sheets');
let world = null, u = 0, cur = -1, wasDriven = false;
const at = (v, k) => { let i = 1; while (i < LOG.length - 1 && LOG[i][0] < v) i++; const a = LOG[i - 1], b = LOG[i], t = clamp((v - a[0]) / (b[0] - a[0])); return a[k] + (b[k] - a[k]) * t; };
STAGES.forEach((s, i) => { const e = document.createElement('div'); e.className = 'stamp'; e.style.setProperty('--r', [-9, 12, -15, 8, -6, 14, -11, 6][i] + 'deg'); e.innerHTML = `<b>${esc(s.stamp)}</b>${esc(s.place)}`; stampBox.append(e); });
const stamps = $$('.stamp');

// write to the page only when a value has changed: style and layout are what a slow phone pays for
const put = (e, s) => { if (e._s !== s) { e._s = s; e.textContent = s; } }; let lastV = -1, lastTop = null, lastDark = null; const heroH = $('.hero-h');
function paint(v) {
  const top = scrollY < J.offsetTop + J.offsetHeight - 80, dark = top && DARK(v); if (top !== lastTop) { lastTop = top; body.classList.toggle('home-top', top); } if (dark !== lastDark) { lastDark = dark; root.style.setProperty('--hd', dark ? '#F6F4EC' : '#12302E'); root.classList.toggle('ink-light', dark); }
  if (v === lastV) return; lastV = v;
  let n = STAGES.findIndex(s => v >= s.u[0] && v < s.u[1]) + 1; if (v >= STAGES.at(-1).u[0]) n = STAGES.length;
  if (n !== cur) {
    const old = sheets[cur], fwd = n > cur; cur = n;
    if (old) { old.classList.remove('on'); old.inert = true; if (fwd) { old.classList.add('torn'); setTimeout(() => old.classList.remove('torn'), 560); } }
    sheets[n].classList.remove('torn'); sheets[n].classList.add('on'); sheets[n].inert = false; stamps.forEach((s, i) => s.classList.toggle('on', i === n - 1));
    stops.forEach((s, i) => { s.classList.toggle('on', i === Math.max(0, n - 1)); s.classList.toggle('past', i < n - 1); }); fold(); V.dataset.still = v < 3.2 ? 1 : v < 5.2 ? 2 : v < 7.2 ? 3 : 4;
  }
  const h = at(v, 2), d = Math.floor(h / 24), m = Math.floor(h % 1 * 60 / 5) * 5; put(facts[0], `${DAYS[d]} ${String(Math.floor(h % 24)).padStart(2, '0')}:${String(m).padStart(2, '0')}`); put(facts[1], `${Math.round(at(v, 1)).toLocaleString('en-GB')} km`); put(facts[2], `${Math.round(at(v, 3)).toString().replace('-', '−')} °C`);
  if (document.activeElement !== range || !range.matches(':active')) range.value = v; range.setAttribute('aria-valuetext', `${STAGES[Math.max(0, cur - 1)].place}, ${facts[0].textContent}`);
  const h1 = heroH; if (v < 0.6 || h1.style.visibility !== 'hidden') { h1.style.opacity = 1 - clamp((v - 0.16) / 0.22); h1.style.transform = `translateY(${-v * 120}px)`; h1.style.visibility = v > 0.4 ? 'hidden' : ''; } hint.classList.toggle('off', v > 0.3 || wasDriven);
}

// the docket is as tall as what it says; the picture gets the rest
let room = null;
function fold() {
  if (cur < 0) return; const h = sheets[cur].offsetHeight; pile.style.height = h + 'px';
  const W = V.clientWidth, H = V.clientHeight, stack = W / H < 1, top = H - parseFloat(getComputedStyle(docket).bottom) - (docket.offsetHeight - pile.offsetHeight + h), head = stack && cur === 0 ? heroH.offsetTop + heroH.offsetHeight + 4 : stack ? 84 : 76;
  room = stack ? { stack, l: W * 0.045, r: W * 0.955, t: head, b: top - 12 } : { l: docket.offsetLeft + docket.offsetWidth + 72, r: W - 36, t: head, b: H - 96 }; if (world) world.room = room;
}
document.fonts && document.fonts.ready.then(fold);

async function startWorld() {
  if (!hasGL()) throw new Error('no webgl');
  const { World } = await import('./world/world.js'); const w = new World($('#world'), { mobile: phone, reduced }); w.room = room; await w.build(); w.room = room; world = w; u = toU(scrollY); world.set(u); world.step(0.016, 0); world.draw(); root.classList.add('gl-on');
}
// the first picture is a photograph of the same scene, so the doors need not wait for it to be built
requestAnimationFrame(() => setTimeout(openDoors, 40));
startWorld().catch(() => { world = null; root.classList.add('no-gl'); $$('.still[data-src]').forEach(i => { i.src = i.dataset.src; }); }).finally(() => setTimeout(bootReel, 900));

let fling = 0, held = false;
whileVisible(J, (dt, t, ms) => {
  const want = toU(scrollY); if (fling && !held) { scrollBy(0, fling * dt); fling *= Math.exp(-dt * 3.2); if (Math.abs(fling) < 20) fling = 0; }
  u = reduced ? want : u + (want - u) * (1 - Math.exp(-dt * (held ? 14 : 7))); if (Math.abs(want - u) < 0.0004) u = want; paint(u);
  if (world) { world.set(u); world.step(dt, t); world.draw(); if (t > 4) world.pace(ms); }
});
paint(toU(scrollY));
addEventListener('resize', () => { lastV = -1; fold(); world && world.resize(); });

// take hold of the lorry: drag it forwards or back and the page follows
const canvas = $('#world'); let vx = 0, lastT = 0;
const near = e => { if (!world || !world.s) return false; const r = canvas.getBoundingClientRect(), g = world.grabPoint(); return Math.hypot(e.clientX - r.left - g.x, (e.clientY - r.top - g.y) * 1.3) < g.r; };
drag(canvas, {
  start: e => { if (e.pointerType === 'mouse' && !near(e)) return false; held = true; fling = 0; vx = 0; lastT = performance.now(); V.classList.add('held'); },
  move: dx => { const px = dx * (phone ? 5 : 3.2), now = performance.now(), v = px / Math.max(8, now - lastT) * 1000; vx += (v - vx) * 0.4; lastT = now; wasDriven = true; scrollBy(0, px); },
  end: () => { held = false; V.classList.remove('held'); fling = reduced || performance.now() - lastT > 90 ? 0 : clamp(vx, -5200, 5200); }
});
canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !world) return; const r = canvas.getBoundingClientRect(); world.ptr = [((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1]; if (!held) V.classList.toggle('can', near(e)); });
addEventListener('wheel', () => { fling = 0; }, { passive: true }); addEventListener('touchstart', () => { fling = 0; }, { passive: true });
range.addEventListener('input', () => { wasDriven = true; scrollTo(0, toY(+range.value)); });

/* ---------- fill the box ---------- */
const L = $('.load-stage'), say = $('.load-say'), list = $('.goods');
list.innerHTML = GOODS.map(g => `<li><span><b>${g.name}</b><small>${g.kg} kg a pallet</small></span><span class="count"><button type="button" data-take="${g.id}" aria-label="Take out one pallet of ${g.one}">−</button><output id="n-${g.id}">0</output><button type="button" data-add="${g.id}" aria-label="Load one pallet of ${g.one}">+</button></span></li>`).join('');
const load = { slots: [], kg: 0, n: 0 };
function showLoad(s) {
  Object.assign(load, s); GOODS.forEach(g => { $('#n-' + g.id).textContent = s.slots.filter(x => x === g.id).length; }); $('#sc-n').textContent = `${s.n} of ${MAX_PALLETS}`; $('#sc-kg').textContent = (s.kg / 1000).toFixed(1) + ' t';
  const a = Math.abs(s.lean), way = s.lean > 0 ? 'front' : 'back';
  say.textContent = s.note === 'full' ? 'The box is full. Eighteen pallets is all there is.' : s.note === 'heavy' ? 'That would be over 13.2 tonnes. Take something heavy out first.' : !s.n ? 'The box is empty. Drag a pallet in from the dock.' : a > 0.55 ? `Too heavy at the ${way}. A driver would refuse this. Move a heavy pallet across the middle.` : a > 0.22 ? `A little heavy at the ${way}. It may travel, but it can be better.` : s.n >= 16 ? 'Full and level. You pay for the whole box, and it is worth it.' : 'Level. This load can go tonight.';
}
let loader = null; const queue = [];
const act = f => { if (loader) f(loader); else queue.push(f); };
list.addEventListener('click', e => { const a = e.target.closest('[data-add]'), t = e.target.closest('[data-take]'); if (a) act(l => l.add(a.dataset.add)); if (t) act(l => l.take(t.dataset.take)); });
$('#load-clear').addEventListener('click', () => act(l => l.clear()));
$('#load-price').addEventListener('click', e => { e.preventDefault(); leave(`quote.html?pallets=${Math.max(1, load.n)}&kg=${load.kg || 190}`); });
onceNear(L, async () => {
  if (!hasGL()) { L.classList.add('none'); let slots = []; loader = { add(g) { if (slots.length >= MAX_PALLETS) return showLoad({ ...st(), note: 'full' }); slots.push(g); if (st().kg > MAX_KG) { slots.pop(); return showLoad({ ...st(), note: 'heavy' }); } showLoad(st()); }, take(g) { const i = slots.lastIndexOf(g); if (i > -1) slots.splice(i, 1); showLoad(st()); }, clear() { slots = []; showLoad(st()); } }; const st = () => ({ slots, n: slots.length, lean: 0, kg: slots.reduce((s, g) => s + GOODS.find(x => x.id === g).kg, 0), note: '' }); queue.forEach(f => f(loader)); showLoad(st()); return; }
  const { Loader, fontsReady } = await import('./world/stage.js'); await fontsReady(); const l = await new Loader($('#loader'), showLoad).build(), c = l.canvas;
  for (const [g, s] of [['wool', 2], ['wool', 5], ['bikes', 8], ['tiles', 10], ['juice', 7], ['wool', 13]]) l.put(g, s); loader = l; queue.forEach(f => f(l)); if (location.hostname === "site.test") window.__loader = l;
  addEventListener('resize', () => l.resize()); whileVisible(L, (dt, t) => { l.step(dt, t); l.draw(t); }); let mv = 0, turn = false;
  c.style.touchAction = 'pan-y'; c.addEventListener('touchstart', e => { const q = e.touches[0]; if (l.pick(q)) e.preventDefault(); }, { passive: false });
  c.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) { const p = l.pick(e); l.over = p && p.userData.sample ? p : null; c.style.cursor = p ? 'grab' : 'default'; const r = c.getBoundingClientRect(); l.yawT = ((e.clientX - r.left) / r.width - 0.5) * 0.35; } });
  drag(c, { start: e => { mv = 0; turn = !l.grab(e); if (turn && e.pointerType === 'mouse') return false; L.classList.toggle('held', !turn); }, move: (dx, dy, e) => { mv += Math.abs(dx) + Math.abs(dy); if (turn) l.yawT = clamp(l.yawT - dx * 0.006, -0.6, 0.6); else l.aim(e); }, end: () => { L.classList.remove('held'); if (!turn) l.release(mv < 6); } });
});

/* ---------- two pins and a price ---------- */
const slip = $('.quote .slip'); $$('select', slip).forEach(s => { s.innerHTML = townOptions(); });
const map = new QuoteMap($('.quote svg'), { from: 'lodz', to: 'narvik', onChange: (r, m) => fillSlip(slip, r, m) });
$$('select', slip).forEach((s, i) => s.addEventListener('change', () => map.setPlace(i, s.value)));
$('#book').addEventListener('click', e => { e.preventDefault(); leave(`quote.html?from=${map.pins[0].place.id}&to=${map.pins[1].place.id}`); });

/* ---------- the board ---------- */
const board = $('.board'), rows = $$('a.row', board), found = $('.found');
const cell = (r, i, text, len, d) => flap(r.children[i], text, len, d);
function departures() { nextDepartures(6).forEach((d, i) => { const r = rows[i]; r.href = `lane.html?id=${d.lane.id}`; r.style.display = ''; cell(r, 0, d.to, 11, i * 90); cell(r, 1, d.from, 10, i * 90 + 60); cell(r, 2, d.when, 11, i * 90 + 120); cell(r, 3, String(d.free), 2, i * 90 + 160); r.setAttribute('aria-label', `${d.from} to ${d.to}, ${d.when}, ${d.free} places free`); }); $('.row.head').innerHTML = '<span>To</span><span>From</span><span>Leaves</span><span>Places</span>'; found.innerHTML = '<p>Press a line to see the route, the price and the next departures.</p><a class="plain" href="lanes.html">The whole timetable</a>'; }
function showShipment(no) {
  const s = findShipment(no), err = $('#home-no-err'); if (!s) { err.textContent = 'We have no box with that number. It looks like LV 2048 117.'; return; } err.textContent = ''; store.set('last', s.no);
  $('.row.head').innerHTML = '<span>Box</span><span>Load</span><span>Last seen</span><span></span>'; const ev = [...s.events].reverse().slice(0, 6);
  rows.forEach((r, i) => { const e = ev[i]; cell(r, 0, i ? '' : s.no, 11, i * 70); cell(r, 1, i ? '' : s.goods.replace(/[^\w ]/g, ''), 10, i * 70); cell(r, 2, e ? e[0] : '', 11, i * 70); cell(r, 3, '', 2, 0); r.href = `track.html?no=${encodeURIComponent(s.no)}`; r.setAttribute('aria-label', e ? `${e[0]}: ${e[1]}` : 'Open this box'); });
  found.innerHTML = `<p><b>${esc(s.goods)}</b> for ${esc(s.receiver)}. ${esc(ev[0][1])}. ${s.done ? '' : 'Due '}${esc(s.eta)}.</p><span style="display:flex;gap:22px;align-items:center;flex-wrap:wrap"><a class="btn" href="track.html?no=${encodeURIComponent(s.no)}">See it on the way</a><button type="button" class="plain" id="back-board">Back to departures</button></span>`; $('#back-board').addEventListener('click', departures);
}
onceNear(board, departures, '-80px');
$('#home-track').addEventListener('submit', e => { e.preventDefault(); showShipment($('#home-no').value); });
$('.trackbox .try').innerHTML = 'Try ' + SHIPMENTS.slice(0, 3).map(s => `<button type="button">${s.no}</button>`).join(''); $$('.trackbox .try button').forEach(b => b.addEventListener('click', () => { $('#home-no').value = b.textContent; showShipment(b.textContent); }));

/* ---------- seals on a wire ---------- */
const wire = $('.wire'); wire.innerHTML = SEALS.map((s, i) => `<button type="button" class="tag c-${s.tone}" aria-pressed="false" style="--dip:${[4, 13, 17, 13, 4][i]}" aria-label="Seal ${s.no}, ${esc(s.who)}"><span class="tag-in"><span class="tag-f"><span class="cc">${s.no.slice(0, 2)}</span><span class="no">${s.no.slice(3).replace(' ', '<br>')}</span></span><span class="tag-f b"><q>${esc(s.text)}</q><span class="who"><b>${esc(s.who)}</b>${esc(s.job)}</span></span></span></button>`).join('');
const tags = $$('.tag').map(e => ({ e, a: 0, v: 0 }));
tags.forEach(t => t.e.addEventListener('click', () => { t.e.setAttribute('aria-pressed', t.e.getAttribute('aria-pressed') !== 'true'); t.v += 60; }));
if (!reduced) {
  let px = null; wire.addEventListener('pointermove', e => { if (px !== null) { const d = clamp(e.clientX - px, -40, 40); for (const t of tags) { const r = t.e.getBoundingClientRect(), k = 1 - Math.min(1, Math.abs(e.clientX - r.left - r.width / 2) / r.width); if (k > 0) t.v -= d * k * 2.4; } } px = e.clientX; }); wire.addEventListener('pointerleave', () => { px = null; });
  let sl = 0; wire.addEventListener('scroll', () => { const d = wire.scrollLeft - sl; sl = wire.scrollLeft; for (const t of tags) t.v += clamp(d, -40, 40) * 0.9; }, { passive: true });
  let sy = scrollY; whileVisible(wire, (dt, t) => { dt = Math.min(dt, 0.033); const d = scrollY - sy; sy = scrollY; tags.forEach((g, i) => { g.v += clamp(d, -60, 60) * (i % 2 ? 0.16 : -0.16); g.v += (-g.a * 46 - g.v * 1.5) * dt; g.a = clamp(g.a + g.v * dt, -28, 28); g.e.style.transform = `rotate(${(g.a + Math.sin(t * 1.1 + i) * 0.5).toFixed(2)}deg)`; }); });
}

/* ---------- unattended demo for filming ---------- */
function bootReel() {
  if (!REEL) return; root.classList.add('reel'); hint.style.display = 'none'; const t0 = performance.now(), S = $('.load').offsetTop, Q = $('.quote').offsetTop, B = $('.board-s').offsetTop;
  const keys = [[0, 0], [1.1, 0], [3.4, toY(1.5)], [5, toY(2.55)], [6.6, toY(3.75)], [8.2, toY(4.5)], [9.8, toY(5.72)], [11.6, toY(6.75)], [13.4, toY(8.5)], [14.4, toY(8.5)], [15.4, S], [16.8, S], [17.6, Q], [19.2, Q], [20, B], [21.6, B]];
  const step = now => { const t = (now - t0) / 1000; let i = 1; while (i < keys.length - 1 && keys[i][0] < t) i++; const a = keys[i - 1], b = keys[i], k = clamp((t - a[0]) / (b[0] - a[0])), long = b[1] <= toY(8.5), e = long ? k : k * k * (3 - 2 * k); scrollTo(0, a[1] + (b[1] - a[1]) * e); if (t < keys.at(-1)[0]) requestAnimationFrame(step); }; requestAnimationFrame(step);
  setTimeout(() => act(l => ['juice', 'wool', 'tiles'].forEach((g, i) => setTimeout(() => l.add(g), i * 260))), 15700); setTimeout(() => map.setPlace(1, 'oslo'), 18300);
}
if (location.hostname === "site.test") Object.assign(window, { __world: () => world, __toY: toY });
