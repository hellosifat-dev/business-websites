// Shared by every page: helpers, header, phone menu, the water between pages, forms, and the runner.
import { start, wake, onSolo, send, runner, remeasure } from './runner.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const params = new URLSearchParams(location.search);
export const REEL = params.has('reel');
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const store = {
  get(k, f) { try { const v = localStorage.getItem('sk:' + k); return v ? JSON.parse(v) : f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem('sk:' + k, JSON.stringify(v)); } catch { /* private window */ } },
};
/** Runs fn every frame while el is on screen and fn asks for more. Returns a function that wakes it. */
export function loop(el, fn) {
  let raf = 0, vis = false, last = 0;
  const go = (n) => { raf = 0; if (!vis || document.hidden) return; const dt = Math.min(.04, (n - last) / 1000 || .016); last = n; if (fn(dt, n) !== false) raf = requestAnimationFrame(go); };
  const up = () => { if (!raf && vis) { last = performance.now() - 16; raf = requestAnimationFrame(go); } };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) el.primed = true; up(); }, { rootMargin: '60px' }).observe(el); document.addEventListener('visibilitychange', up); addEventListener('stage-ready', up);
  PRIME.push({ el, fn }); primeSoon(); return up;
}
/* The first frame of a stage is the slow one. Each stage draws it once, in turn, while the page is idle. */
const PRIME = []; let priming = 0;
const idle = (f) => setTimeout(() => requestAnimationFrame(() => setTimeout(f, 0)), 220);
function primeSoon() {
  if (priming) return; priming = 1;
  const next = () => { const p = PRIME.filter((q) => !q.el.primed).sort((x, y) => x.el.getBoundingClientRect().top - y.el.getBoundingClientRect().top)[0]; if (!p) { priming = 0; return; } p.el.primed = true; try { p.fn(0.001, performance.now()); } catch { /* it will draw when seen */ } idle(next); };
  const go = () => setTimeout(() => idle(next), 600); if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
}

/* ---------- header and menu ---------- */
{
  const bar = $('#bar'), burger = $('#burger'), menu = $('#menu'); let last = scrollY;
  addEventListener('scroll', () => { const y = scrollY; if (!document.body.classList.contains('menu-open')) bar.classList.toggle('up', y > last && y > 260 && !REEL); last = y; }, { passive: true });
  bar.addEventListener('focusin', () => bar.classList.remove('up'));
  const set = (o) => { document.body.classList.toggle('menu-open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); menu.toggleAttribute('inert', !o); if (o) bar.classList.remove('up'); };
  burger.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); burger.focus(); } });
  matchMedia('(min-width: 921px)').addEventListener('change', (e) => e.matches && set(false));
}

/* ---------- the water: it drains when you arrive and fills when you leave ---------- */
{
  const root = document.documentElement, w = $('#water');
  w.addEventListener('animationend', () => root.classList.remove('full', 'first'));
  try { sessionStorage.setItem('sk:wet', '1'); } catch { /* blocked */ }
  addEventListener('pageshow', (e) => { if (e.persisted) root.classList.remove('rising', 'full', 'first'); });
  if (!reduced) document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault(); try { sessionStorage.setItem('sk:wipe', '1'); } catch { /* blocked */ } root.classList.add('rising'); setTimeout(() => { location.href = u.href; }, 380); setTimeout(() => root.classList.remove('rising'), 2600);
  });
}

/* ---------- forms ---------- */
export function check(form) {
  const bad = []; $$('input,select,textarea', form).forEach((f) => {
    if (f.type === 'radio' || f.closest('[hidden]')) return; const v = f.type === 'checkbox' ? (f.checked ? 'y' : '') : f.value.trim(); let m = '';
    if (f.required && !v) m = f.dataset.miss || 'is missing'; else if (v && f.type === 'email' && !/^\S+@\S+\.\S{2,}$/.test(v)) m = 'does not look right'; else if (v && f.type === 'tel' && v.replace(/\D/g, '').length < 7) m = 'is too short'; else if (v && f.type === 'number' && (+v < +f.min || +v > +f.max)) m = `has to be between ${f.min} and ${f.max}`;
    f.setAttribute('aria-invalid', m ? 'true' : 'false'); if (m) { const l = f.closest('label') || $(`label[for="${f.id}"]`, form); bad.push([f, `${f.dataset.name || (l?.firstChild?.textContent || 'This').trim()} ${m}.`]); }
  });
  const err = $('.err', form); if (err) err.textContent = bad.map((b) => b[1]).slice(0, 3).join(' '); bad[0]?.[0].focus(); return !bad.length;
}
$$('form[data-mini]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); if (check(f)) { const p = document.createElement('p'); p.className = 'done'; p.setAttribute('role', 'status'); p.textContent = f.dataset.mini; f.replaceWith(p); } }));

/* ---------- the runner ---------- */
const root = document.documentElement;
export const boot = (o) => start({ delay: root.classList.contains('first') ? 560 : root.classList.contains('full') ? 260 : 80, ...o });
export { wake, onSolo, send, runner, remeasure };
