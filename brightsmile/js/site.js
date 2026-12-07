// Shared behaviour for every page: header, menu, reveals, split text, toasts,
// magnetic buttons, image skeletons, footer hours. Imported by each page module.
import { studio } from './data.js';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const params = new URLSearchParams(location.search);
export const reel = params.has('reel');
export const bot = navigator.webdriver === true && !reel;
const root = document.documentElement;
root.classList.remove('no-js');
if (reel) root.classList.add('reel');

/* header: shadow + shrink once scrolled */
const head = document.querySelector('.site-head');
const onScroll = () => head && head.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* mobile menu */
const burger = document.querySelector('.burger');
const menu = document.getElementById('mmenu');
function setMenu(open, focusBack) {
  document.body.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.toggleAttribute('inert', !open);
  if (open) menu.querySelector('a')?.focus({ preventScroll: true });
  else if (focusBack) burger.focus();
}
if (burger && menu) {
  menu.setAttribute('inert', '');
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false, true); });
  matchMedia('(min-width: 1025px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* split headings into masked words */
export function split(el, base = 0) {
  if (!el || el.dataset.split) return el;
  el.dataset.split = '1';
  const label = el.textContent.replace(/\s+/g, ' ').trim();
  const words = label.split(' ');
  el.setAttribute('aria-label', label);
  el.innerHTML = words.map((w, i) => `<span class="ln" aria-hidden="true"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
  el.classList.add('split');
  el.style.setProperty('--base', base + 'ms');
  return el;
}

/* reveal on enter: one observer for everything with .reveal/.fade/.split[data-reveal] */
const showAll = reduced || bot || !('IntersectionObserver' in window);
// clip-path hides an element from IntersectionObserver, so clipped reveals are observed through their parent
const waiting = new Map();
const io = showAll ? null : new IntersectionObserver((es) => es.forEach((en) => {
  if (!en.isIntersecting) return;
  io.unobserve(en.target);
  (waiting.get(en.target) || []).forEach((el) => { el.classList.add('in'); el.dispatchEvent(new CustomEvent('enter')); });
  waiting.delete(en.target);
}), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
export function watch(el) {
  if (!el || el.dataset.watched) return;
  el.dataset.watched = '1';
  if (showAll) { el.classList.add('in'); requestAnimationFrame(() => el.dispatchEvent(new CustomEvent('enter'))); return; }
  const t = el.classList.contains('reveal') ? el.parentElement : el;
  if (!waiting.has(t)) { waiting.set(t, []); io.observe(t); }
  waiting.get(t).push(el);
}
export function initReveals(scope = document) {
  scope.querySelectorAll('[data-split]').forEach((el) => { split(el); watch(el); });
  scope.querySelectorAll('.reveal, .fade, .reveal-img, .foot-quote, [data-watch]').forEach(watch);
}

/* count up numbers when they enter */
export function countUp(el, dur = 1400) {
  const to = parseFloat(el.dataset.to), dec = (el.dataset.to.split('.')[1] || '').length, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
  const fmt = (v) => pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
  if (reduced || bot) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  (function f(now) { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(f); })(t0);
}
export function initCounters(scope = document) {
  scope.querySelectorAll('[data-to]').forEach((el) => { el.addEventListener('enter', () => countUp(el)); watch(el); });
}

/* toasts */
let toastBox;
export function toast(msg) {
  if (!toastBox) { toastBox = document.createElement('div'); toastBox.className = 'toasts'; toastBox.setAttribute('role', 'status'); toastBox.setAttribute('aria-live', 'polite'); document.body.append(toastBox); }
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = '<i aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></i><span></span>';
  t.querySelector('span').textContent = msg;
  toastBox.append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, 3200);
}

/* magnetic primary buttons + cursor light */
export function magnetic(scope = document) {
  if (!fine || reduced) return;
  scope.querySelectorAll('.btn').forEach((b) => {
    if (b.dataset.mag) return; b.dataset.mag = '1';
    const strong = b.classList.contains('mag');
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      b.style.setProperty('--mx', x + 'px'); b.style.setProperty('--my', y + 'px');
      if (strong) b.style.transform = `translate(${(x - r.width / 2) * 0.18}px, ${(y - r.height / 2) * 0.28}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
}

/* image skeletons */
export function skeletons(scope = document) {
  scope.querySelectorAll('.ph img').forEach((img) => {
    const done = () => img.closest('.ph').classList.add('loaded');
    if (img.complete && img.naturalWidth) done(); else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
  });
}

/* tactile tilt + light on cards */
export function tilt(scope = document) {
  if (!fine || reduced) return;
  scope.querySelectorAll('[data-tilt]').forEach((c) => {
    if (c.dataset.tiltOn) return; c.dataset.tiltOn = '1';
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--tx', ((y - 0.5) * -5).toFixed(2) + 'deg'); c.style.setProperty('--ty', ((x - 0.5) * 6).toFixed(2) + 'deg');
      c.style.setProperty('--lx', x * 100 + '%'); c.style.setProperty('--ly', y * 100 + '%');
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--tx', '0deg'); c.style.setProperty('--ty', '0deg'); });
  });
}

/* footer: highlight today's hours and say if we are open */
function hoursNow() {
  const now = new Date(), d = now.getDay(), h = now.getHours() + now.getMinutes() / 60, today = studio.hours[d];
  document.querySelectorAll('[data-day]').forEach((li) => li.classList.toggle('today', +li.dataset.day === d || (li.dataset.day === '1-4' && d >= 1 && d <= 4)));
  document.querySelectorAll('.open-now').forEach((el) => {
    const open = today && h >= today[0] && h < today[1];
    el.classList.toggle('closed', !open);
    el.querySelector('span').textContent = open ? `Open now, until ${today[1] > 12 ? today[1] - 12 : today[1]} pm` : 'Closed right now. Book online any time';
  });
}
hoursNow();

/* scroll progress fallback where CSS scroll timelines are missing */
const prog = document.querySelector('.progress');
if (prog && !CSS.supports('animation-timeline: scroll()')) {
  const set = () => { const max = document.documentElement.scrollHeight - innerHeight; prog.style.setProperty('--sp', max > 0 ? (scrollY / max).toFixed(4) : 0); };
  addEventListener('scroll', set, { passive: true }); set();
}

/* demo forms never submit anywhere */
export function onForm(form, handler) {
  form.setAttribute('novalidate', '');
  form.addEventListener('submit', (e) => { e.preventDefault(); handler(form); });
}
export function validate(form) {
  let first = null;
  form.querySelectorAll('[data-rule]').forEach((input) => {
    const f = input.closest('.field'), v = input.value.trim(), rule = input.dataset.rule;
    let msg = '';
    if (rule.includes('req') && !v) msg = input.dataset.msg || 'Please fill this in.';
    else if (rule.includes('email') && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'That email looks incomplete, for example jamie@example.com.';
    else if (rule.includes('phone') && v && v.replace(/\D/g, '').length < 10) msg = 'Add the full number, including the area code.';
    f.classList.toggle('bad', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const err = f.querySelector('.err'); if (err) err.textContent = msg;
    if (msg && !first) first = input;
  });
  if (first) first.focus();
  return !first;
}
document.addEventListener('input', (e) => {
  const f = e.target.closest?.('.field.bad'); if (f) { f.classList.remove('bad'); e.target.setAttribute('aria-invalid', 'false'); }
});

export function init() { initReveals(); initCounters(); magnetic(); skeletons(); tilt(); }

export const store = {
  get(k, d) { try { const v = localStorage.getItem('bs:' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bs:' + k, JSON.stringify(v)); } catch { /* private mode */ } },
  del(k) { try { localStorage.removeItem('bs:' + k); } catch { /* ignore */ } },
};

/* pause helper for rAF loops: runs fn(t) only while the element is visible and the tab is shown */
export function loop(el, fn) {
  let vis = false, raf = 0;
  const tick = (t) => { fn(t); raf = requestAnimationFrame(tick); };
  const sync = () => { cancelAnimationFrame(raf); raf = 0; if (vis && !document.hidden) raf = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; sync(); }).observe(el);
  document.addEventListener('visibilitychange', sync);
}
