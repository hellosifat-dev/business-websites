// The quote map: two pins you can drag (or move with arrow keys), and the docket that answers while they move.
import { LAND, LAKES, BORDERS, path, project, unproject, onLand, distance, W, H } from './geo.js';
import { PLACES, LEGS, HOW, nearest, quote, euro } from './net.js';
import { $, $$, reduced, whileVisible } from './core.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };
const legPath = l => { const a = PLACES[l.a].at, b = PLACES[l.b].at; return path([...a, ...l.via, ...b], false); };
export const ICON = {
  road: '<svg viewBox="0 0 30 20" aria-hidden="true"><path d="M1 3h17v11H1z" fill="#D0301F"/><path d="M19.500 5h5L29 10v4h-9.500z" fill="#1C4A45"/><circle cx="7" cy="16" r="2.800" fill="#12302E"/><circle cx="23.500" cy="16" r="2.800" fill="#12302E"/></svg>',
  ferry: '<svg viewBox="0 0 30 20" aria-hidden="true"><path d="M1 11h28l-3 7H4z" fill="#1D6F82"/><path d="M8 6h14v4H8z" fill="#1C4A45"/><path d="M11 1h4v4h-4z" fill="#D0301F"/></svg>',
  rail: '<svg viewBox="0 0 30 20" aria-hidden="true"><path d="M2 5h20q5 0 7 9H2z" fill="#1C4A45"/><path d="M2 14h27v2H2z" fill="#D0301F"/><circle cx="8" cy="17" r="2.400" fill="#12302E"/><circle cx="21" cy="17" r="2.400" fill="#12302E"/></svg>'
};
const MINOR = new Set(['warsaw', 'wroclaw', 'brno', 'rostock', 'karlskrona', 'sundsvall', 'tampere', 'duisburg', 'vilnius', 'bodo', 'gdynia', 'swinoujscie', 'poznan', 'copenhagen', 'trelleborg']);

export class QuoteMap {
  constructor(svg, { from = 'lodz', to = 'narvik', onChange }) {
    this.svg = svg; this.onChange = onChange; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const rings = el('g', { class: 'rings' }, svg); for (const [w, c] of [[86, '#237A8D'], [52, '#2C8799'], [22, '#3C98A8']]) LAND.forEach(a => el('path', { d: path(a), stroke: c, 'stroke-width': w }, rings));
    LAND.forEach(a => el('path', { d: path(a), class: 'land' }, svg)); LAKES.forEach(a => el('path', { d: path(a), class: 'lake' }, svg)); BORDERS.forEach(a => el('path', { d: path(a, false), class: 'border' }, svg));
    LEGS.forEach(l => el('path', { d: legPath(l), class: 'net ' + l.how }, svg));
    this.way = el('g', {}, svg); this.names = {}; const t = el('g', { 'aria-hidden': 'true' }, svg);
    for (const p of Object.values(PLACES)) { const [x, y] = project(...p.at); el('circle', { cx: x, cy: y, r: 4.5, class: 'town' }, t); const n = el('text', { x: x + 9, y: y + 4, class: 'town-n' }, t); n.textContent = p.name; this.names[p.id] = n; }
    this.box = el('g', {}, svg); el('rect', { x: -13, y: -9, width: 26, height: 18, rx: 2, fill: '#D0301F', stroke: '#fff', 'stroke-width': 2.5 }, this.box);
    this.pins = [this.pin(0, from), this.pin(1, to)];
    new ResizeObserver(() => this.scale()).observe(svg); this.scale(); this.update(true); this.k = 0;
    whileVisible(svg, dt => { if (!this.len || reduced) return; this.k = (this.k + dt * 110 / this.len) % 1.06; let d = Math.min(1, this.k) * this.len; for (const p of this.paths) { if (d <= p.n || p === this.paths.at(-1)) { const q = p.e.getPointAtLength(p.flip ? p.n - d : d); this.box.setAttribute('transform', `translate(${q.x} ${q.y}) scale(${this.u})`); break; } d -= p.n; } });
  }
  scale() { const r = this.svg.getBoundingClientRect(); if (!r.width) return; const s = Math.min(r.width / W, r.height / H); this.u = 1 / s; this.svg.style.setProperty('--u', this.u); this.small = s < 0.6; this.label(); this.pins.forEach(p => this.draw(p)); }
  label() { const on = new Set(this.small ? [] : (this.res?.legs || []).flatMap(l => [l.from, l.to])); if (this.pins) this.pins.forEach(p => on.add(p.place.id)); for (const id in this.names) { const hot = on.has(id); this.names[id].classList.toggle('hot', hot); this.names[id].style.display = hot || !this.small && !MINOR.has(id) ? '' : 'none'; } }
  pin(i, id) {
    const p = { i, place: PLACES[id], at: [...PLACES[id].at], km: 0 }, name = i ? 'Delivery' : 'Collection', g = p.g = el('g', { class: 'pin', tabindex: 0, role: 'button' }, this.svg);
    p.in = el('g', {}, g); el('ellipse', { class: 'pin-s', cx: 0, cy: 0, rx: 9, ry: 4 }, p.in); const b = el('g', { class: 'pin-b' }, p.in);
    el('path', { class: 'pin-f', d: 'M0 0C-5-13-19-19-19-33a19 19 0 0 1 38 0C19-19 5-13 0 0z', fill: i ? '#1C4A45' : '#D0301F', stroke: '#fff', 'stroke-width': 3 }, b);
    el('path', { d: i ? 'M-9-34L0-42 9-34V-25H-9z' : 'M-10-25V-38l6 4v-4l6 4v-4l8 5v8z', fill: '#fff' }, b); el('circle', { class: 'pin-hit', cx: 0, cy: -26, r: 34 }, p.in);
    const say = () => g.setAttribute('aria-label', `${name} pin, at ${p.place.name}. Arrow keys move it to the next town.`); p.say = say; say();
    let held = null;
    g.addEventListener('pointerdown', e => { e.preventDefault(); held = e.pointerId; g.setPointerCapture(held); this.svg.append(g); g.classList.add('up'); p.good = [...p.at]; const q = this.at(e), c = project(...p.at); p.off = [q[0] - c[0], q[1] - c[1]]; this.onGrab && this.onGrab(); });
    g.addEventListener('pointermove', e => { if (e.pointerId !== held) return; const q = this.at(e); this.move(p, unproject(Math.min(W - 10, Math.max(10, q[0] - p.off[0])), Math.min(H - 10, Math.max(40, q[1] - p.off[1])))); });
    const up = e => { if (e.pointerId !== held) return; held = null; g.classList.remove('up'); if (p.wet) { this.back(p); } else this.update(); }; g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    g.addEventListener('keydown', e => {
      const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!d) return; e.preventDefault(); const c = project(...p.at); let best = null, v = 1e9;
      for (const t of Object.values(PLACES)) { if (t === p.place) continue; const q = project(...t.at), x = q[0] - c[0], y = q[1] - c[1], f = x * d[0] + y * d[1], s = Math.abs(x * d[1]) + Math.abs(y * d[0]); if (f > 4 && f + s * 2 < v) { v = f + s * 2; best = t; } } if (best) this.setPlace(p.i, best.id);
    });
    return p;
  }
  at(e) { const m = this.svg.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [q.x, q.y]; }
  move(p, at) { p.at = at; p.wet = !onLand(...at); p.g.classList.toggle('sea', p.wet); if (!p.wet) { p.good = [...at]; const n = nearest(at); p.place = n.place; p.km = n.km < 12 ? 0 : n.km; this.update(); } else this.onChange(null, this); this.draw(p); }
  back(p) { const a = [...p.at], b = p.good, t0 = performance.now(); p.wet = false; p.g.classList.remove('sea'); const step = now => { const k = reduced ? 1 : Math.min(1, (now - t0) / 320), e = 1 - (1 - k) ** 3; p.at = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; this.draw(p); if (k < 1) requestAnimationFrame(step); else this.update(); }; requestAnimationFrame(step); }
  setPlace(i, id) { const p = this.pins[i]; p.good = [...PLACES[id].at]; p.place = PLACES[id]; p.km = 0; this.back(p); }
  draw(p) { const [x, y] = project(...p.at); p.in.setAttribute('transform', `translate(${x} ${y}) scale(${this.u || 1})`); }
  set(o) { Object.assign(this.opt ||= {}, o); this.update(); }
  update() {
    const [a, b] = this.pins || []; if (!b) return; this.res = quote({ from: a.place.id, to: b.place.id, extraKm: a.km + b.km, ...(this.opt || {}) }); a.say(); b.say();
    const key = a.place.id + b.place.id; if (key !== this.key || a.km + b.km !== this.ek) {
      this.ek = a.km + b.km; this.way.innerHTML = ''; this.paths = []; this.len = 0;
      for (const l of this.res?.legs || []) { const d = legPath(l); el('path', { d, class: 'leg back' }, this.way); } for (const l of this.res?.legs || []) { const e = el('path', { d: legPath(l), class: 'leg ' + l.how }, this.way), n = e.getTotalLength(); this.paths.push({ e, n, flip: l.flip }); this.len += n; }
      for (const p of [a, b]) if (p.km) el('path', { d: path([...p.at, ...p.place.at], false), class: 'leg last' }, this.way);
      if (key !== this.key) this.k = 0; this.key = key; this.box.style.display = this.paths.length ? '' : 'none';
    }
    this.label(); this.onChange(this.res, this);
  }
}

// fills the docket beside the map
export function fillSlip(root, res, map) {
  const price = $('.p', root), days = $('.d', root), way = $('.way', root), c = $('.co2', root), note = $('.wet', root);
  if (map) { const [a, b] = map.pins || []; if (b) { $$('select', root).forEach((s, i) => { s.value = map.pins[i].place.id; }); } }
  if (!res) { note.textContent = map && map.pins && map.pins.some(p => p.wet) ? 'That is water. Let go and the pin goes back ashore.' : 'Both pins are in the same town. Move one of them.'; price.textContent = '€ –'; days.textContent = ''; way.innerHTML = ''; c.hidden = true; return; }
  note.textContent = ''; const to = res.price; cancelAnimationFrame(price._r); const from = price._v || to, t0 = performance.now(), run = now => { const k = reduced ? 1 : Math.min(1, (now - t0) / 380); price._v = from + (to - from) * (1 - (1 - k) ** 3); price.textContent = euro(price._v); if (k < 1) price._r = requestAnimationFrame(run); }; run(t0);
  days.innerHTML = `${res.days} ${res.days === 1 ? 'day' : 'days'}<br>${Math.round(res.km).toLocaleString('en-GB')} km`;
  const legs = []; for (const l of res.legs) { const q = legs.at(-1); if (q && q.how === l.how) { q.km += l.km; q.to = l.to; } else legs.push({ ...l }); }
  way.innerHTML = legs.map(l => `<li>${ICON[l.how]}<span>${HOW[l.how].name} to ${PLACES[l.to].name}</span><span>${l.km.toLocaleString('en-GB')} km</span></li>`).join('') || `<li>${ICON.road}<span>One lorry, door to door</span><span>${res.km} km</span></li>`;
  const save = Math.round((1 - res.co2 / Math.max(1, res.co2road)) * 100); c.hidden = false; c.style.setProperty('--v', res.co2 / Math.max(1, res.co2road)); $('span', c).textContent = save > 4 ? `${res.co2} kg of CO₂. Driving it all the way: ${res.co2road} kg.` : `${res.co2} kg of CO₂. No railway on this road yet.`;
}
export const townOptions = () => Object.values(PLACES).sort((a, b) => a.name.localeCompare(b.name)).map(p => `<option value="${p.id}">${p.name}</option>`).join('');
export { distance };
