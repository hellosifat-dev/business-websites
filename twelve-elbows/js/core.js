// Shared by every page: helpers, the order ("our table"), menus, forms, the cloth wipe between pages.
import { DISHES, dish, house, PHONE } from './data.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const params = new URLSearchParams(location.search);
export const REEL = params.has('reel');
if (REEL) document.documentElement.classList.add('reel');
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = (n) => '£' + (n % 1 ? n.toFixed(2) : n);
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four'];
export const word = (n) => WORDS[n] || String(n);
export const cap = (s) => s[0].toUpperCase() + s.slice(1);

export const store = {
  get(k, f) { try { const v = localStorage.getItem('te:' + k); return v ? JSON.parse(v) : f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem('te:' + k, JSON.stringify(v)); } catch { /* private window */ } },
};

/* ---------- cloth: the same five patterns as the 3D table, as CSS ---------- */
const soft = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
/* Every cloth is one small woven tile, drawn as an SVG image: far cheaper to paint than layered gradients. */
export function clothBg(d, s = 56) {
  const [a, b] = d.cloth, h = soft(b, .62), R = (x, y, w, t, c) => `<rect x="${x}" y="${y}" width="${w}" height="${t}" fill="${c}"/>`, O = (x, y) => `<circle cx="${x}" cy="${y}" r="8.2" fill="${b}"/>`;
  const [k, art] = {
    gingham: [1, R(0, 0, 50, 100, h) + R(0, 0, 100, 50, h)], stripe: [1.1, R(0, 0, 50, 100, b)],
    pane: [1.3, R(0, 0, 14, 100, b) + R(0, 0, 100, 14, b)], dot: [1.1, `<g transform="scale(2)">${O(12.5, 12.5) + O(37.5, 37.5)}</g>`],
  }[d.pattern] || [1.2, `<path d="M50 0L100 50 50 100 0 50z" fill="${b}"/>`];
  const z = Math.round(s * k * 10) / 10;
  return `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${z}" height="${z}" viewBox="0 0 100 100" shape-rendering="${/dot|check/.test(d.pattern) ? 'auto' : 'crispEdges'}">${art}</svg>`).replace(/[()']/g, (c) => '%' + c.charCodeAt(0).toString(16))}') 0 0/${z}px ${z}px ${a}`;
}
export function setCloth(d) {
  const r = document.documentElement.style; r.setProperty('--a', d.cloth[0]); r.setProperty('--b', d.cloth[1]); r.setProperty('--ink', d.cloth[2]);
  document.documentElement.classList.toggle('on-dark', d.cloth[2] !== '#1B1430'); $('meta[name=theme-color]')?.setAttribute('content', d.cloth[0]);
}

/** A front door cut out of the picture of its house; the leaf is a picture of its own, so it can open. */
export const doorPic = (h) => `<img class="f" src="img/st/${h.id}.webp" alt="" width="720" height="1530" loading="lazy" decoding="async"><span class="leaf"><img src="img/st/${h.id}-door.webp" alt="" width="300" height="632" loading="lazy" decoding="async"><b>${h.no}</b><img class="knk" src="img/st/knocker.webp" alt="" width="100" height="150"></span>`;

/* ---------- toasts ---------- */
export function toast(msg) {
  const box = $('#toasts'); if (!box) return; const t = document.createElement('p'); t.textContent = msg; box.append(t);
  requestAnimationFrame(() => t.classList.add('in')); setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, 2800);
  while (box.children.length > 2) box.firstChild.remove();
}

/* ---------- our table ---------- */
export const order = {
  data: Object.assign({ items: {}, guests: 4 }, store.get('order', {})),
  get list() { return Object.entries(this.data.items).filter(([id, q]) => q > 0 && dish(id)).map(([id, qty]) => ({ d: dish(id), qty })); },
  get count() { return this.list.reduce((t, x) => t + x.qty, 0); },
  get total() { return this.list.reduce((t, x) => t + x.qty * x.d.price, 0); },
  get feeds() { return this.list.reduce((t, x) => t + x.qty * x.d.feeds, 0); },
  save() { store.set('order', this.data); paintCount(true); if ($('#ourtable')?.open) paintTable(); },
  add(id, n = 1) { this.data.items[id] = clamp((this.data.items[id] || 0) + n, 0, 12); if (!this.data.items[id]) delete this.data.items[id]; this.save(); },
  replace(items, guests) { this.data.items = Object.fromEntries(items.map((i) => [i.id, i.qty])); this.data.guests = guests; this.save(); },
  clear() { this.data.items = {}; this.save(); },
};
function paintCount(bump) { $$('[data-count]').forEach((c) => { c.textContent = order.count; if (bump && !reduced) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); } }); }
function paintTable() {
  const el = $('#ourtable'), L = order.list, g = order.data.guests;
  const plates = L.flatMap((x) => Array(x.qty).fill(x.d)), n = plates.length, ring = n > 1 ? Math.min(38, 25 + n) : 0, size = n > 8 ? 22 : n > 4 ? 27 : n > 1 ? 34 : 52;
  const f = order.feeds, say = !n ? 'Nothing on it yet.' : f < g * 1.1 ? `That is light for ${word(g)}. Add a plate or two.` : f > g * 2.4 ? `That is a lot for ${word(g)}. Bring a box.` : `A good table for ${word(g)}.`;
  el.innerHTML = `<div class="ot-head"><h2 id="ot-h">Our table</h2><button type="button" class="x" data-ot="close" aria-label="Close our table"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div>
  <div class="ot-board"><div class="ot-ring">${plates.map((d, i) => { const a = i / n * Math.PI * 2; return `<img src="img/s/${d.id}.webp" alt="" width="360" height="360" style="width:${size}%;left:${50 + Math.sin(a) * ring}%;top:${50 - Math.cos(a) * ring}%">`; }).join('')}</div>${n ? '' : '<p>Put a plate here</p>'}</div>
  <p class="ot-say">${say}</p>
  <div class="ot-guests"><span>Guests</span><button type="button" data-ot="gless" aria-label="One guest fewer">−</button><b>${g}</b><button type="button" data-ot="gmore" aria-label="One guest more">+</button></div>
  <ul>${L.map((x) => `<li><img src="img/s/${x.d.id}.webp" alt="" width="360" height="360"><a href="dish.html?id=${x.d.id}">${esc(x.d.name)}</a><span class="q"><button type="button" data-ot="less" data-id="${x.d.id}" aria-label="One ${esc(x.d.name)} fewer">−</button><b>${x.qty}</b><button type="button" data-ot="more" data-id="${x.d.id}" aria-label="One more ${esc(x.d.name)}">+</button></span><span class="p">${money(x.d.price * x.qty)}</span></li>`).join('')}</ul>
  ${n ? `<p class="ot-total"><span>${money(order.total)}</span> ${money(Math.round(order.total / g * 100) / 100)} each</p><div class="do-row"><a class="btn" href="book.html">Book with this table</a><button class="btn line" type="button" data-ot="share">Copy a link</button></div><button type="button" class="plain" data-ot="clear">Clear the table</button>` : '<div class="do-row"><a class="btn" href="menu.html">See the menu</a></div>'}`;
}
function tableDialog() {
  const el = $('#ourtable'); if (!el) return;
  const s = params.get('t'); if (s) { const items = s.split('.').map((x) => x.split('-x')).filter(([id, q]) => dish(id) && +q > 0).map(([id, q]) => ({ id, qty: Math.min(12, +q) })); if (items.length) { order.replace(items, clamp(+params.get('g') || 4, 1, 12)); history.replaceState(null, '', location.pathname); setTimeout(() => open(), 900); } }
  const btns = $$('[data-table-open]');
  const open = () => { paintTable(); el.showModal(); btns.forEach((b) => b.setAttribute('aria-expanded', 'true')); };
  btns.forEach((b) => b.addEventListener('click', open));
  el.addEventListener('close', () => btns.forEach((b) => b.setAttribute('aria-expanded', 'false')));
  el.addEventListener('click', async (e) => {
    if (e.target === el) { el.close(); return; }
    const b = e.target.closest('[data-ot]'); if (!b) return; const k = b.dataset.ot, id = b.dataset.id;
    if (k === 'close') el.close();
    if (k === 'less') order.add(id, -1); if (k === 'more') order.add(id, 1); if (k === 'clear') order.clear();
    if (k === 'gless' || k === 'gmore') { order.data.guests = clamp(order.data.guests + (k === 'gmore' ? 1 : -1), 1, 12); order.save(); }
    if (k === 'share') { const url = new URL('index.html', location.href); url.searchParams.set('t', order.list.map((x) => `${x.d.id}-x${x.qty}`).join('.')); url.searchParams.set('g', order.data.guests); try { await navigator.clipboard.writeText(url.href); b.textContent = 'Link copied'; } catch { b.textContent = 'Copying is blocked here'; } return; }
    const again = el.querySelector(`[data-ot="${k}"]${id ? `[data-id="${id}"]` : ''}`); (again || el.querySelector('[data-ot=close]'))?.focus();
  });
}
// a plate that flies from where it was to the table button
export function flyPlate(id, from) {
  const to = $('.tablebtn'); if (reduced || !from || !to) return; const b = to.getBoundingClientRect();
  const i = new Image(); i.src = `img/s/${id}.webp`; i.className = 'fly'; i.alt = ''; i.style.cssText = `left:${from.x - from.r}px;top:${from.y - from.r}px;width:${from.r * 2}px;height:${from.r * 2}px`; document.body.append(i);
  const dx = b.left + b.width / 2 - from.x, dy = b.top + b.height / 2 - from.y;
  i.animate([{ transform: 'none' }, { transform: `translate(${dx * .45}px,${dy * .75 - 60}px) scale(.55) rotate(140deg)`, offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(${20 / from.r}) rotate(300deg)` }], { duration: 620, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => i.remove();
}
export function addDish(id, from) { $('#bar').classList.remove('up'); order.add(id, 1); flyPlate(id, from); toast(`${dish(id).name} is on your table`); }

/* ---------- header and the big menu ---------- */
function header() {
  const bar = $('#bar'), burger = $('#burger'), menu = $('#bigmenu'); let last = scrollY;
  addEventListener('scroll', () => { const y = scrollY; if (!document.body.classList.contains('menu-open')) bar.classList.toggle('up', y > last && y > 300 && !REEL); last = y; }, { passive: true });
  bar.addEventListener('focusin', () => bar.classList.remove('up'));
  const set = (o) => { document.body.classList.toggle('menu-open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); menu.toggleAttribute('inert', !o); if (o) bar.classList.remove('up'); };
  burger.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); burger.focus(); } });
  matchMedia('(min-width: 921px)').addEventListener('change', (e) => e.matches && set(false));
}

/* ---------- between pages: the next cloth is pulled across ---------- */
function wipes() {
  const w = $('#wipe'), root = document.documentElement; let d = null;
  try { d = dish(sessionStorage.getItem('te:wipe')); sessionStorage.removeItem('te:wipe'); } catch { /* blocked */ }
  if (d && !reduced) { w.style.background = clothBg(d, 90); root.classList.add('wipe-off'); setTimeout(() => root.classList.remove('arriving', 'wipe-off'), 620); } else root.classList.remove('arriving');
  addEventListener('pageshow', (e) => { if (e.persisted) root.classList.remove('wipe-on', 'arriving', 'wipe-off'); });
  if (reduced) return;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault(); const id = u.searchParams.get('id'), next = dish(id) || DISHES[(DISHES.findIndex((x) => x.cloth[0] === getComputedStyle(root).getPropertyValue('--a').trim()) + 4) % DISHES.length];
    try { sessionStorage.setItem('te:wipe', next.id); } catch { /* blocked */ } w.style.background = clothBg(next, 90); root.classList.add('wipe-on'); setTimeout(() => { location.href = u.href; }, 330);
    setTimeout(() => root.classList.remove('wipe-on'), 2500);
  });
}

/* ---------- forms ---------- */
export function check(form) {
  const bad = []; $$('input,textarea,select', form).forEach((f) => {
    const v = f.value.trim(); let m = '';
    if (f.required && !v) m = 'is missing'; else if (v && f.type === 'email' && !/^\S+@\S+\.\S{2,}$/.test(v)) m = 'does not look right'; else if (v && f.type === 'tel' && v.replace(/\D/g, '').length < 7) m = 'is too short';
    f.setAttribute('aria-invalid', m ? 'true' : 'false'); if (m) { const l = f.closest('label') || $(`label[for="${f.id}"]`, form); bad.push([f, `${(l?.firstChild?.textContent || 'This').trim()} ${m}.`]); }
  });
  const err = $('.err', form); if (err) err.textContent = bad.length ? bad.map((b) => b[1]).slice(0, 3).join(' ') : ''; bad[0]?.[0].focus(); return !bad.length;
}

/* ---------- plates you can spin with a finger (plain DOM) ---------- */
export function spinnable(el, img = $('img', el)) {
  let a = 0, w = 0, id = null, a0 = 0, lt = 0, raf = 0, moved = 0;
  const ang = (e) => { const r = el.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  const set = () => { img.style.rotate = a + 'rad'; };
  const loop = () => { raf = 0; a += w; w *= .975; set(); if (Math.abs(w) > .0006) raf = requestAnimationFrame(loop); };
  el.addEventListener('pointerdown', (e) => { if (e.button) return; id = e.pointerId; a0 = ang(e); lt = performance.now(); w = 0; moved = 0; });
  addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; let d = ang(e) - a0; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; a0 = ang(e); a += d; moved += Math.abs(d); const n = performance.now(); w = w * .5 + d / Math.max(6, n - lt) * 16 * .5; lt = n; set(); });
  const up = (e) => { if (e.pointerId !== id) return; id = null; if (reduced || performance.now() - lt > 90) w = 0; w = clamp(w, -.4, .4); if (!raf && w) raf = requestAnimationFrame(loop); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  el.addEventListener('click', (e) => { if (moved > .12) { e.preventDefault(); e.stopPropagation(); } }, true);
  el.addEventListener('dragstart', (e) => e.preventDefault());
  return { push(v) { w = clamp(w + v, -.4, .4); if (!raf) raf = requestAnimationFrame(loop); } };
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', () => 0);
const pick = params.get('id') ? dish(params.get('id')) : null;
const perPage = { menu: 'paella', street: 'koftas', book: 'biryani', 404: 'carrot', home: 'shakshuka' };
setCloth(pick || dish(perPage[document.body.dataset.page]) || DISHES[0]);
header(); tableDialog(); wipes(); paintCount();
$$('[data-spin]').forEach((e) => { const s = spinnable(e); if (!reduced && fine) e.addEventListener('pointerenter', () => s.push(.05)); });
{ const f = $('.foot-cloth'); if (f) { const d = pick || dish(perPage[document.body.dataset.page]) || DISHES[0]; f.style.background = clothBg(d, 80); } }
export { DISHES, dish, house, PHONE };
