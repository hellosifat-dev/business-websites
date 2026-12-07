// Shared behaviour for every page: header, menu, reveals, split text, magnetic buttons,
// tilt cards, counters, toasts, open-now status, newsletter form, small helpers.
import { HOURS, DISHES } from './data.js';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const params = new URLSearchParams(location.search);
export const REEL = params.has('reel');
if (REEL) document.documentElement.classList.add('reel');

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = (n) => '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0 });

export const store = {
  get(k, fallback) { try { const v = localStorage.getItem('eo:' + k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem('eo:' + k, JSON.stringify(v)); } catch { /* private mode */ } },
  del(k) { try { localStorage.removeItem('eo:' + k); } catch { /* ignore */ } },
};

export const ICON = {
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.8 5 5.6 5 10.4a5 5 0 11-10 0c0-2.5 1.2-4 2.6-5.3.2 1.8.8 2.9 1.9 3.4C11 7.8 10.8 4.8 12 2z"/></svg>',
  arrow: '<svg class="go" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>',
  check: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 8.5l3.2 3L13 5"/></svg>',
  plus: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg>',
};

/* ---------- header: solid after scroll, hides on scroll down ---------- */
function header() {
  const head = $('.site-head');
  if (!head) return;
  let last = scrollY;
  const onScroll = () => {
    const y = scrollY;
    head.classList.toggle('solid', y > 40);
    const menuOpen = document.body.classList.contains('menu-open');
    if (!menuOpen && !REEL) head.classList.toggle('hide', y > last && y > 400);
    if (REEL) head.classList.remove('hide');
    last = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('.burger');
  const drawer = $('#drawer');
  if (!burger || !drawer) return;
  const set = (open) => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.toggleAttribute('inert', !open);
    if (open) head.classList.remove('hide');
  };
  drawer.setAttribute('inert', '');
  burger.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
  $$('a', drawer).forEach((a) => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); burger.focus(); } });
  matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) set(false); });
}

/* ---------- nav active state ---------- */
function activeNav() {
  const page = document.body.dataset.page;
  $$('[data-nav]').forEach((a) => { if (a.dataset.nav === page) a.setAttribute('aria-current', 'page'); });
}

/* ---------- open now ---------- */
export function openStatus(now = new Date()) {
  const d = now.getDay();
  const h = now.getHours() + now.getMinutes() / 60;
  const fmt = (x) => { const hh = x % 24; return (hh === 0 ? 12 : hh > 12 ? hh - 12 : hh) + (hh >= 12 ? 'pm' : 'am'); };
  const today = HOURS[d];
  const y = HOURS[(d + 6) % 7];
  if (y.close && y.close > 24 && h < y.close - 24) return { open: true, text: `Open now until ${fmt(y.close)}` };
  if (today.open !== null && h >= today.open && h < today.close) return { open: true, text: `Open now until ${fmt(today.close)}` };
  if (today.open !== null && h < today.open) return { open: false, text: `Opens today at ${fmt(today.open)}` };
  for (let i = 1; i < 8; i++) {
    const n = HOURS[(d + i) % 7];
    if (n.open !== null) return { open: false, text: `Opens ${i === 1 ? 'tomorrow' : n.day} at ${fmt(n.open)}` };
  }
  return { open: false, text: '' };
}
function openNow() {
  const s = openStatus();
  $$('[data-open-now]').forEach((el) => {
    el.classList.toggle('is-open', s.open);
    const t = el.querySelector('span') || el;
    t.textContent = s.text;
  });
  const d = new Date().getDay();
  $$('.hours-list li').forEach((li) => li.classList.toggle('today', (li.dataset.days || '').split(' ').includes(String(d))));
}

/* ---------- split text into words; lines indexed after layout ---------- */
export function split(el) {
  if (el.dataset.splitDone) return el;
  el.dataset.splitDone = '1';
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.append(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.textContent = p;
          w.append(i); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
    });
  };
  walk(el);
  el.classList.add('split');
  indexLines(el);
  return el;
}
function indexLines(el) {
  let line = -1, top = null;
  $$('.w', el).forEach((w) => {
    const t = Math.round(w.offsetTop);
    if (top === null || Math.abs(t - top) > 4) { line++; top = t; }
    w.style.setProperty('--l', line);
  });
}

/* ---------- reveal on enter ---------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -10% 0px' }) : null;

export function reveal(root = document) {
  $$('[data-split]', root).forEach((el) => { split(el); if (io && !reduced) io.observe(el); else el.classList.add('in'); });
  $$('[data-reveal]', root).forEach((el) => { if (io && !reduced) io.observe(el); else el.classList.add('in'); });
}
// re-index lines on resize so stagger follows the new wrap
let rt;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => $$('.split').forEach(indexLines), 200); });

/* ---------- images: skeleton until loaded ---------- */
export function images(root = document) {
  $$('.ph img', root).forEach((img) => {
    const ph = img.closest('.ph');
    const done = () => ph.classList.add('loaded');
    if (img.complete && img.naturalWidth) done();
    else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
  });
}

/* ---------- counters ---------- */
export function counters(root = document) {
  const els = $$('[data-count]', root);
  const run = (el) => {
    const to = parseFloat(el.dataset.count);
    const dec = (el.dataset.count.split('.')[1] || '').length;
    if (reduced) { el.textContent = to.toFixed(dec); return; }
    const t0 = performance.now(), dur = +(el.dataset.dur || 1600);
    const tick = (t) => {
      const p = clamp((t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = (to * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (!io) return els.forEach(run);
  const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { run(e.target); cio.unobserve(e.target); } }), { threshold: .6 });
  els.forEach((el) => cio.observe(el));
}

/* ---------- magnetic buttons (fine pointers) ---------- */
export function magnetic(root = document) {
  if (!finePointer || reduced) return;
  $$('.btn', root).forEach((b) => {
    if (b.dataset.mag) return; b.dataset.mag = '1';
    const strength = b.classList.contains('btn-ember') ? 0.28 : 0.16;
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      b.style.setProperty('--mx', ((x - r.width / 2) * strength).toFixed(1) + 'px');
      b.style.setProperty('--my', ((y - r.height / 2) * strength).toFixed(1) + 'px');
      b.style.setProperty('--lx', x + 'px'); b.style.setProperty('--ly', y + 'px');
    });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
  });
}

/* ---------- tilt cards with cursor light ---------- */
export function tilt(root = document) {
  if (!finePointer || reduced) return;
  $$('[data-tilt]', root).forEach((c) => {
    if (c.dataset.tiltOn) return; c.dataset.tiltOn = '1';
    const max = +(c.dataset.tilt || 5);
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.classList.add('tilting');
      c.style.setProperty('--ry', ((px - .5) * max * 2).toFixed(2) + 'deg');
      c.style.setProperty('--rx', ((.5 - py) * max * 2).toFixed(2) + 'deg');
      c.style.setProperty('--lx', (px * 100).toFixed(1) + '%');
      c.style.setProperty('--ly', (py * 100).toFixed(1) + '%');
    });
    c.addEventListener('pointerleave', () => { c.classList.remove('tilting'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
}

/* ---------- toasts ---------- */
export function toast(msg, action) {
  let box = $('.toasts');
  if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.append(box); }
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = ICON.flame + `<span>${esc(msg)}</span>`;
  if (action) {
    const a = document.createElement(action.href ? 'a' : 'button');
    if (action.href) a.href = action.href; else a.type = 'button';
    a.textContent = action.label;
    if (action.onClick) a.addEventListener('click', () => { action.onClick(); close(); });
    t.append(a);
  }
  box.append(t);
  while (box.children.length > 3) box.firstElementChild.remove();
  function close() { t.classList.add('out'); setTimeout(() => t.remove(), 260); }
  setTimeout(close, 4200);
}

/* ---------- form validation ---------- */
const RULES = {
  required: (v) => v.trim() ? '' : 'This is needed to hold your table.',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email like name@example.com.',
  phone: (v) => v.replace(/\D/g, '').length >= 7 ? '' : 'Enter a phone number with at least 7 digits.',
};
function checkInput(input) {
  const field = input.closest('.field');
  const err = field && field.querySelector('.err');
  let msg = '';
  for (const r of input.dataset.rules.split(' ')) {
    if (r === 'required') { if (!input.value.trim()) { msg = input.dataset.msg || RULES.required(''); break; } continue; }
    if (r.startsWith('min:')) { if (+input.value < +r.slice(4)) { msg = input.dataset.msgRange; break; } continue; }
    if (r.startsWith('max:')) { if (+input.value > +r.slice(4)) { msg = input.dataset.msgRange; break; } continue; }
    if (RULES[r] && input.value.trim()) { msg = RULES[r](input.value); if (msg) break; }
  }
  if (field) field.classList.toggle('bad', !!msg);
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (err) err.textContent = msg;
  return !msg;
}
export function validate(form) {
  let first = null;
  $$('[data-rules]', form).forEach((input) => { if (!checkInput(input) && !first) first = input; });
  if (first) first.focus();
  return !first;
}
export function liveValidate(form) {
  $$('[data-rules]', form).forEach((input) => {
    input.addEventListener('blur', () => { if (input.value) checkInput(input); });
    input.addEventListener('input', () => { if (input.closest('.field')?.classList.contains('bad')) checkInput(input); });
  });
}
/* ---------- newsletter (footer, every page) ---------- */
function newsletter() {
  $$('form[data-form="form-news"]').forEach((f) => {
    liveValidate(f);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = f.parentElement.querySelector('.form-ok');
      if (!validate(f)) return;
      const email = f.email.value.trim();
      ok.textContent = `You are on the list. The next Ember letter goes to ${email} on the first Tuesday of the month.`;
      f.reset();
      toast('Subscribed to the Ember letter');
    });
  });
}

/* ---------- footer wordmark: ember follows the cursor ---------- */
function footWord() {
  const w = $('.foot-word');
  if (!w || !finePointer) return;
  w.addEventListener('pointermove', (e) => {
    const r = w.getBoundingClientRect();
    w.style.setProperty('--fx', (e.clientX - r.left) + 'px');
    w.style.setProperty('--fy', (e.clientY - r.top) + 'px');
  });
  w.addEventListener('pointerleave', () => w.style.setProperty('--fy', '140%'));
}

/* ---------- scroll progress fallback ---------- */
function progressFallback() {
  const bar = $('.progress');
  if (!bar || CSS.supports('animation-timeline: scroll()')) return;
  const set = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--progress', h > 0 ? scrollY / h : 0); };
  addEventListener('scroll', set, { passive: true }); set();
}

/* ---------- loop helper: rAF that only runs while element is on screen and tab visible ---------- */
export function visibleLoop(el, fn) {
  let on = false, vis = true, id = 0;
  const step = (t) => { fn(t); id = requestAnimationFrame(step); };
  const sync = () => {
    const run = on && vis;
    if (run && !id) id = requestAnimationFrame(step);
    if (!run && id) { cancelAnimationFrame(id); id = 0; }
  };
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { on = es[0].isIntersecting; sync(); }, { rootMargin: '100px' }).observe(el);
  else on = true;
  document.addEventListener('visibilitychange', () => { vis = !document.hidden; sync(); });
  sync();
  return { kick() { on = true; sync(); } };
}

/* progress of a tall section with a sticky child: 0 when its top hits viewport top, 1 when its bottom hits viewport bottom */
export function sectionProgress(sec) {
  const r = sec.getBoundingClientRect();
  const total = r.height - innerHeight;
  return total > 0 ? clamp(-r.top / total) : clamp(1 - r.top / innerHeight);
}

/* view-transition name helper */
export const vtName = (id) => 'dish-' + id.replace(/[^a-z0-9-]/gi, '');

/* the "your table" order plan, shared by menu and dish pages */
export const plan = {
  get() { return store.get('plan', { items: {}, guests: 2 }); },
  save(p) { store.set('plan', p); document.dispatchEvent(new CustomEvent('plan:change', { detail: p })); },
  add(id, n = 1) { const p = plan.get(); p.items[id] = (p.items[id] || 0) + n; if (p.items[id] <= 0) delete p.items[id]; plan.save(p); return p; },
  count(p = plan.get()) { return Object.values(p.items).reduce((a, b) => a + b, 0); },
  total(p = plan.get()) { return Object.entries(p.items).reduce((a, [id, n]) => a + (DISHES.find((d) => d.id === id)?.price || 0) * n, 0); },
};

export function init() {
  document.documentElement.classList.add('js');
  header();
  activeNav();
  openNow();
  reveal();
  images();
  counters();
  magnetic();
  tilt();
  newsletter();
  footWord();
  progressFallback();
}
