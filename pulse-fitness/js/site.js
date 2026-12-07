// Shared behaviour for every page: header, menu, reveals, tactile responses, toasts, forms, storage.
import { club } from './data.js';

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const params = new URLSearchParams(location.search);
export const isReel = params.has('reel');
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pulsePath = 'M2 15h9l4-10 6 19 5-14 3 5h13';

export const store = {
  get(k, d) { try { const v = localStorage.getItem('pulse.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('pulse.' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};

document.documentElement.classList.add('js');
if (isReel) document.documentElement.classList.add('reel');

/* ---------- header: solid after 40px, hides going down, returns going up ---------- */
const head = $('.site-head');
let lastY = scrollY;
function onScroll() {
  const y = scrollY;
  if (head) {
    head.classList.toggle('is-solid', y > 40);
    const down = y > lastY + 4, up = y < lastY - 4;
    if (down && y > 320 && !document.body.classList.contains('menu-open')) head.classList.add('is-hidden');
    else if (up || y < 320) head.classList.remove('is-hidden');
  }
  lastY = y;
  if (!CSS.supports('animation-timeline: scroll()')) {
    const max = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);
  }
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
head?.addEventListener('focusin', () => head.classList.remove('is-hidden'));

/* ---------- desktop nav: the active pill slides to whatever you hover ---------- */
const menu = $('.menu');
if (menu) {
  const pill = document.createElement('span');
  pill.className = 'pill'; pill.setAttribute('aria-hidden', 'true');
  menu.prepend(pill);
  const current = $('a[aria-current="page"]', menu);
  const place = (a, show = true) => {
    if (!a) { pill.style.opacity = 0; return; }
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
    pill.style.opacity = show ? 1 : 0;
  };
  requestAnimationFrame(() => { pill.style.transition = 'none'; place(current); requestAnimationFrame(() => (pill.style.transition = '')); });
  $$('a', menu).forEach((a) => {
    a.addEventListener('pointerenter', () => { place(a); $$('a', menu).forEach((b) => (b.style.color = b === a ? 'var(--ink)' : '')); });
    a.addEventListener('focus', () => place(a));
  });
  menu.addEventListener('pointerleave', () => { place(current); $$('a', menu).forEach((b) => (b.style.color = '')); });
  addEventListener('resize', () => place(current));
}

/* ---------- mobile menu ---------- */
const burger = $('.burger');
const setMenu = (open) => {
  document.body.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  $('#sheet').toggleAttribute('inert', !open);
};
if (burger) {
  $('#sheet').setAttribute('inert', '');
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('#sheet a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
  addEventListener('resize', () => { if (innerWidth > 1100 && document.body.classList.contains('menu-open')) setMenu(false); });
}

/* ---------- open now (footer + club page) ---------- */
export function openState(d = new Date()) {
  const di = (d.getDay() + 6) % 7, m = d.getHours() * 60 + d.getMinutes();
  const [o, c] = club.hours[di];
  const fmt = (v) => `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
  if (m >= o && m < c) return { open: true, text: `Open now, until ${fmt(c)}` };
  const next = m < o ? o : club.hours[(di + 1) % 7][0];
  return { open: false, text: `Closed, opens ${m < o ? 'today' : 'tomorrow'} at ${fmt(next)}` };
}
$$('[data-open-now]').forEach((el) => { const s = openState(); el.classList.toggle('closed', !s.open); el.querySelector('span').textContent = s.text; });

/* ---------- split headlines into lines ---------- */
export function split(el) {
  if (el.dataset.splitDone) return;
  el.dataset.splitDone = 1;
  const words = [];
  const walk = (node, wrapStack) => {
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach((w) => { if (w.trim()) words.push({ w, wrap: wrapStack }); });
      else if (n.nodeName === 'BR') words.push({ br: true });
      else walk(n, [...wrapStack, n]);
    });
  };
  walk(el, []);
  el.textContent = '';
  const spans = words.map((o) => {
    if (o.br) { const b = document.createElement('br'); el.append(b); return b; }
    let inner = document.createTextNode(o.w);
    for (let i = o.wrap.length - 1; i >= 0; i--) { const c = o.wrap[i].cloneNode(false); c.append(inner); inner = c; }
    const s = document.createElement('span'); s.style.display = 'inline-block'; s.append(inner);
    el.append(s, document.createTextNode(' '));
    return s;
  });
  const lines = [];
  let top = null;
  spans.forEach((s) => {
    if (s.nodeName === 'BR') { top = null; return; }
    const t = s.offsetTop;
    if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
    lines[lines.length - 1].push(s);
  });
  el.textContent = '';
  lines.forEach((ws, i) => {
    const ln = document.createElement('span'); ln.className = 'ln';
    const inn = document.createElement('span'); ln.style.setProperty('--li', i);
    ws.forEach((w, k) => { inn.append(...w.childNodes); if (k < ws.length - 1) inn.append(' '); });
    ln.append(inn); el.append(ln);
  });
}

/* ---------- reveals: one observer for lines, followers, wipes ---------- */
export function reveal(root = document) {
  const targets = $$('[data-split], .follow, .wipe, [data-reveal]', root);
  if (reduce) { targets.forEach((t) => t.classList.add('in')); return; }
  $$('[data-split]', root).forEach(split);
  $$('.wipe', root).forEach((w) => { if (!CSS.supports('animation-timeline: view()')) w.classList.add('pre'); });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.dispatchEvent(new CustomEvent('reveal'));
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px' });
  targets.forEach((t) => io.observe(t));
}
document.fonts?.ready.then(() => reveal());
if (!document.fonts) reveal();

/* ---------- magnetic primary buttons ---------- */
export function magnetic(root = document) {
  if (!fine || reduce) return;
  $$('.magnetic', root).forEach((b) => {
    if (b.dataset.mag) return; b.dataset.mag = 1;
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.28, y = (e.clientY - r.top - r.height / 2) * 0.38;
      b.style.transform = `translate(${x}px, ${y}px)`;
    });
    b.addEventListener('pointerleave', () => (b.style.transform = ''));
  });
}
magnetic();

/* ---------- tilt + cursor light ---------- */
export function tilt(root = document) {
  if (!fine || reduce) return;
  $$('.tilt', root).forEach((c) => {
    if (c.dataset.tilt) return; c.dataset.tilt = 1;
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.classList.add('is-tilting');
      c.style.setProperty('--ry', ((px - 0.5) * 7).toFixed(2) + 'deg');
      c.style.setProperty('--rx', ((0.5 - py) * 6).toFixed(2) + 'deg');
      c.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      c.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    });
    c.addEventListener('pointerleave', () => { c.classList.remove('is-tilting'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
}
tilt();

/* ---------- toasts ---------- */
let toastBox;
export function toast(msg) {
  if (!toastBox) { toastBox = document.createElement('div'); toastBox.className = 'toasts'; toastBox.setAttribute('role', 'status'); toastBox.setAttribute('aria-live', 'polite'); document.body.append(toastBox); }
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<svg viewBox="0 0 44 28" aria-hidden="true"><path d="${pulsePath}"/></svg><span>${esc(msg)}</span>`;
  toastBox.append(t);
  while (toastBox.children.length > 3) toastBox.firstElementChild.remove();
  setTimeout(() => { t.classList.add('out'); t.addEventListener('animationend', () => t.remove(), { once: true }); }, 3600);
}

/* ---------- forms: inline validation, never sends ---------- */
const rules = {
  required: (v) => v.trim() !== '' || 'This field is required.',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter an email like name@example.com.',
  name: (v) => v.trim().length >= 2 || 'Enter at least 2 letters.',
  phone: (v) => v.trim() === '' || /^[+()\d\s-]{7,}$/.test(v) || 'Use digits, spaces and + only.',
  message: (v) => v.trim().length >= 10 || 'Tell us a little more (10 characters or more).',
};
export function checkField(input) {
  const field = input.closest('.field');
  const list = (input.dataset.rules || '').split(' ').filter(Boolean);
  let msg = '';
  for (const r of list) { const ok = rules[r]?.(input.value); if (ok !== true) { msg = ok; break; } }
  if (field) {
    field.classList.toggle('bad', !!msg);
    let err = field.querySelector('.err');
    if (!err) { err = document.createElement('span'); err.className = 'err'; err.id = (input.id || input.name) + '-err'; field.append(err); }
    err.textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) input.setAttribute('aria-describedby', err.id); else input.removeAttribute('aria-describedby');
  }
  return !msg;
}
export function validate(scope) {
  const inputs = $$('[data-rules]', scope);
  const bad = inputs.filter((i) => !checkField(i));
  if (bad.length) bad[0].focus();
  return !bad.length;
}
export function wireForm(form, onOk) {
  form.noValidate = true;
  $$('[data-rules]', form).forEach((i) => {
    i.addEventListener('blur', () => { if (i.value) checkField(i); });
    i.addEventListener('input', () => { if (i.closest('.field')?.classList.contains('bad')) checkField(i); });
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    onOk?.(form);
  });
}
// generic forms marked data-form="simple"
$$('form[data-form="simple"]').forEach((f) => wireForm(f, (form) => {
  form.classList.add('sent');
  const b = $('button[type="submit"]', form);
  if (b) { b.disabled = true; b.textContent = b.dataset.done || 'Sent'; }
  toast(form.dataset.toast || 'Sent. We reply within one hour.');
}));
