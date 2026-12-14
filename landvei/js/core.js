// Shared by every page: the box-door page transition, the menu, forms, the horn and small helpers.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const REEL = new URLSearchParams(location.search).has('reel');
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('landvei-' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('landvei-' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };

const root = document.documentElement;

/* the doors: two container doors that close over the page you leave and open on the next one */
let opened = false;
export function openDoors() { if (opened) return; opened = true; root.classList.add('doors-open'); try { sessionStorage.setItem('landvei-seen', '1'); } catch (e) { /* fine */ } setTimeout(() => root.classList.add('doors-gone'), 1100); }
export function leave(url) { if (reduced) { location.href = url; return; } opened = false; root.classList.remove('doors-gone'); void root.offsetWidth; root.classList.remove('doors-open'); root.classList.add('doors-shut'); setTimeout(() => { location.href = url; }, 430); }
addEventListener('pageshow', e => { if (e.persisted) { root.classList.remove('doors-shut'); root.classList.add('doors-open', 'doors-gone'); } });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target || a.hasAttribute('download')) return;
  const u = new URL(a.href, location.href); if (u.origin !== location.origin || u.pathname === location.pathname && u.search === location.search) return;
  e.preventDefault(); leave(a.href);
});

/* menu: a lorry's side curtain drawn across the window */
export function initChrome() {
  const btn = $('#menu-btn'), menu = $('#menu'), main = $('#main'), foot = $('footer');
  const set = on => {
    root.classList.toggle('menu-on', on); btn.setAttribute('aria-expanded', on); $('.mb-word', btn).textContent = on ? 'Close' : 'Menu'; menu.inert = !on;
    for (const n of [main, foot]) if (n) n.inert = on;
    if (on) setTimeout(() => $('a', menu).focus({ preventScroll: true }), 350); else btn.focus({ preventScroll: true });
  };
  menu.inert = true;
  btn.addEventListener('click', () => set(!root.classList.contains('menu-on')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-on')) set(false); });
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  const here = location.pathname.split('/').pop() || 'index.html'; $$('#menu a, .nav a').forEach(a => { const h = a.getAttribute('href'); if (h === here || h === './' && here === 'index.html' || h === 'lanes.html' && here === 'lane.html') a.setAttribute('aria-current', 'page'); });
  let last = 0; addEventListener('scroll', () => { const y = scrollY; root.classList.toggle('bar-away', y > last && y > 400 && !document.body.classList.contains('home-top')); last = y; }, { passive: true });
}

/* horn: two trumpets a third apart */
let ac;
export function horn(sec = 0.9) {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime, out = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; lp.connect(out); out.connect(ac.destination);
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(0.16, t + 0.05); out.gain.setValueAtTime(0.16, t + sec - 0.12); out.gain.exponentialRampToValueAtTime(0.001, t + sec + 0.15);
    for (const f of [233.1, 293.7, 349.2]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.94, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.09); o.connect(lp); o.start(t); o.stop(t + sec + 0.2); }
  } catch (e) { /* no sound, no matter */ }
}

/* forms: inline errors, inline confirmation, nothing is sent */
const RULES = {
  name: v => v.trim().length > 1 || 'Enter your name', email: v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) || 'Enter an email address like name@company.com', phone: v => !v.trim() || /^[+\d][\d\s()-]{6,}$/.test(v.trim()) || 'Enter a phone number with the country code',
  text: v => v.trim().length > 9 || 'Write a few words so we know what it is about', company: v => v.trim().length > 1 || 'Enter the company on the invoice', date: v => { if (!v) return 'Choose a collection day'; const d = new Date(v + 'T12:00'), n = new Date(); n.setHours(0, 0, 0, 0); return d > n && d - n < 1.5e10 && d.getDay() !== 0 || 'Choose a day from tomorrow on, not a Sunday'; }
};
export function initForm(form, done) {
  const check = el => { const r = RULES[el.dataset.rule]; if (!r) return true; const m = r(el.value), bad = m !== true, id = el.id + '-err'; let p = document.getElementById(id); if (!p) { p = document.createElement('p'); p.id = id; p.className = 'err'; el.after(p); el.setAttribute('aria-describedby', id); } p.textContent = bad ? m : ''; el.setAttribute('aria-invalid', bad); return !bad; };
  const els = $$('[data-rule]', form); els.forEach(el => { el.addEventListener('blur', () => el.value && check(el)); el.addEventListener('input', () => el.getAttribute('aria-invalid') === 'true' && check(el)); });
  form.setAttribute('novalidate', ''); form.addEventListener('submit', e => { e.preventDefault(); const bad = els.filter(el => !check(el)); if (bad.length) { bad[0].focus(); return; } done(new FormData(form)); });
}

/* run a loop only while something is on screen and the tab is visible */
export function whileVisible(el, frame, margin = '0px') {
  let on = false, id = 0, last = 0; const tick = now => { if (!on) return; id = requestAnimationFrame(tick); const ms = Math.min(100, now - last); last = now; frame(ms / 1000, now / 1000, ms); };
  const go = v => { v = v && !document.hidden; if (v === on) return; on = v; cancelAnimationFrame(id); if (on) { last = performance.now(); id = requestAnimationFrame(tick); } };
  let seen = false; new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; go(seen); }, { rootMargin: margin }).observe(el); document.addEventListener('visibilitychange', () => go(seen));
}
export const onceNear = (el, fn, margin = '700px') => { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: margin }); io.observe(el); };
export const hasGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch (e) { return false; } };

// anything spinnable with a finger: dx per move, with a little run-on after letting go
export function drag(el, { start, move, end, axis = 'x' }) {
  let id = null, x = 0, y = 0;
  el.style.touchAction = axis === 'x' ? 'pan-y' : 'none';
  el.addEventListener('pointerdown', e => { if (e.button || id !== null) return; if (start && start(e) === false) return; id = e.pointerId; x = e.clientX; y = e.clientY; try { el.setPointerCapture(id); } catch (er) { /* synthetic pointer */ } });
  el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; move(e.clientX - x, e.clientY - y, e); x = e.clientX; y = e.clientY; });
  const up = e => { if (e.pointerId !== id) return; id = null; end && end(e); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}

/* split-flap text */
const FLAPS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖØŁÓŃŚĆŹ0123456789:.,-+€';
export function flap(el, text, len = text.length, delay = 0) {
  text = text.toUpperCase().padEnd(len).slice(0, len);
  if (el.children.length !== len) el.innerHTML = Array.from({ length: len }, () => '<i> </i>').join('');
  el.setAttribute('aria-label', text.trim());
  [...el.children].forEach((c, i) => {
    const to = text[i]; if (c.textContent === to || c.dataset.to === to) return; c.dataset.to = to; if (reduced) { c.textContent = to; return; }
    let n = 3 + (i * 7 + to.charCodeAt(0)) % 6; clearInterval(c._t); clearTimeout(c._d);
    c._d = setTimeout(() => { c._t = setInterval(() => { c.textContent = n-- > 0 ? FLAPS[(Math.random() * FLAPS.length) | 0] : to; c.classList.toggle('f'); if (n < 0) { clearInterval(c._t); c.textContent = to; c.classList.remove('f'); } }, 46); }, delay + i * 14);
  });
}
initChrome();
