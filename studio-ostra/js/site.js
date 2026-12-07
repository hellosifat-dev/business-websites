// Shared behaviour for every page: header, menu, reveals, motion responses, toasts, forms.
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const reel = new URLSearchParams(location.search).has('reel');
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const clamp =(v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const store = {
  get(k, d) { try { const v = localStorage.getItem('ostra:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ostra:' + k, JSON.stringify(v)); } catch { /* private mode */ } }
};
document.documentElement.classList.add('js');
if (reel) document.documentElement.classList.add('reel');

/* ---------- header: sticky, hides on scroll down, progress ---------- */
const header = $('.site-header');
let lastY = scrollY, hdrTick = false;
const onScroll = () => {
  const y = scrollY;
  header?.classList.toggle('is-scrolled', y > 8);
  const menuOpen = document.body.classList.contains('menu-open');
  if (!menuOpen) header?.classList.toggle('is-hidden', y > 320 && y > lastY + 2 && !reel);
  if (y < lastY - 2) header?.classList.remove('is-hidden');
  lastY = y; hdrTick = false;
  if (!CSS.supports('animation-timeline: scroll()')) {
    const max = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);
  }
};
addEventListener('scroll', () => { if (!hdrTick) { hdrTick = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* ---------- mobile menu ---------- */
const burger = $('#burger'), menu = $('#menu');
if (burger && menu) {
  const set = open => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.toggleAttribute('inert', !open);
    if (open) header.classList.remove('is-hidden');
  };
  menu.setAttribute('inert', '');
  burger.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); burger.focus(); } });
  matchMedia('(min-width: 961px)').addEventListener('change', e => { if (e.matches) set(false); });
}

/* ---------- split text into masked lines ---------- */
export function splitLines(el) {
  if (el.dataset.splitDone) return;
  const text = el.textContent.trim().replace(/\s+/g, ' ');
  el.setAttribute('aria-label', text);
  const words = text.split(' ');
  el.innerHTML = words.map(w => `<span class="sw" aria-hidden="true">${esc(w)}</span>`).join(' ');
  const spans = $$('.sw', el); const lines = []; let top = null;
  spans.forEach(s => { const t = s.offsetTop; if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; } lines[lines.length - 1].push(s.textContent); });
  el.innerHTML = lines.map((l, i) => `<span class="ln" aria-hidden="true"><span class="ln-i" style="--li:${i}">${esc(l.join(' '))}</span></span>`).join(' ');
  el.dataset.splitDone = 1;
}
const splitEls = $$('[data-split]');
const doSplit = () => splitEls.forEach(el => { if (el.dataset.splitDone) { el.textContent = el.getAttribute('aria-label'); delete el.dataset.splitDone; } splitLines(el); });
document.fonts?.ready.then(doSplit) ?? doSplit();
let rsT; let lastW = innerWidth;
addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { if (innerWidth !== lastW) { lastW = innerWidth; doSplit(); } }, 200); });

/* ---------- reveal on enter ---------- */
const countUp = el => {
  if (el.dataset.done) return; el.dataset.done = 1;
  const end = +el.dataset.count, start = end > 1000 ? end - 30 : 0;
  if (reduce) { el.textContent = el.dataset.fmt ? end.toLocaleString('en-GB') : end; return; }
  const t0 = performance.now(), dur = 1400;
  const tick = now => { const k = clamp((now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
    const v = Math.round(start + (end - start) * e); el.textContent = el.dataset.fmt ? v.toLocaleString('en-GB') : v;
    if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
};
export const reveal = el => { el.classList.add('in'); $$('[data-count]', el).forEach(countUp); if (el.dataset.count) countUp(el); };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
export const observe = el => (reduce ? reveal(el) : io.observe(el));
$$('[data-split], .rv, .mask, [data-count], .rule').forEach(observe);

/* ---------- images fade in when loaded (skeleton beneath) ---------- */
export const imgLoad = root => $$('img.lz', root).forEach(i => { if (i.complete && i.naturalWidth) i.classList.add('ld'); else { i.addEventListener('load', () => i.classList.add('ld'), { once: true }); i.addEventListener('error', () => i.classList.add('ld'), { once: true }); } });
imgLoad(document);

/* ---------- magnetic primary buttons ---------- */
export function magnet(root = document) {
  if (!fine || reduce) return;
  $$('.btn:not(.no-mag)', root).forEach(b => {
    if (b.dataset.mag) return; b.dataset.mag = 1;
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) / r.width, dy = (e.clientY - r.top - r.height / 2) / r.height;
      b.style.setProperty('--mx', (dx * 10).toFixed(1) + 'px'); b.style.setProperty('--my', (dy * 8).toFixed(1) + 'px'); b.classList.add('is-mag'); });
    b.addEventListener('pointerleave', () => { b.classList.remove('is-mag'); b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
  });
}
magnet();

/* ---------- cursor-follow label on project cards ---------- */
export function cardFollow(root = document) {
  if (!fine) return;
  $$('.card-follow', root).forEach(c => {
    if (c.dataset.cf) return; c.dataset.cf = 1;
    const tag = c.querySelector('.follow');
    if (!tag) return;
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); tag.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`; });
  });
}
cardFollow();

/* ---------- toasts ---------- */
let toastWrap;
export function toast(msg, kind = 'ok') {
  if (!toastWrap) { toastWrap = document.createElement('div'); toastWrap.className = 'toasts'; toastWrap.setAttribute('role', 'status'); toastWrap.setAttribute('aria-live', 'polite'); document.body.append(toastWrap); }
  const t = document.createElement('div'); t.className = 'toast ' + kind;
  t.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${kind === 'ok' ? 'M3 8.5l3 3 7-7' : 'M8 3v6M8 12v1'}"/></svg><span></span>`;
  t.querySelector('span').textContent = msg;
  toastWrap.append(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 3200);
}

/* ---------- forms: inline validation, success state, never sends ---------- */
const msgs = {
  name: 'Enter your name.',
  email: 'Enter an email address like name@example.com.',
  message: 'Tell us a little more: at least 20 characters.',
  address: 'Enter a delivery address.',
  required: 'This field is required.',
  choice: 'Choose at least one option.'
};
export function bindForm(form, onSuccess) {
  const fields = $$('[data-v]', form);
  const check = el => {
    const v = (el.value || '').trim(), rule = el.dataset.v; let bad = false;
    if (rule === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    else if (rule === 'message') bad = v.length < 20;
    else if (rule === 'check') bad = !el.checked;
    else bad = v.length < (rule === 'name' ? 2 : 1);
    const box = el.closest('.field') || el.parentElement; const err = box.querySelector('.err');
    box.classList.toggle('bad', bad); el.setAttribute('aria-invalid', String(bad));
    if (err) err.textContent = bad ? (msgs[rule] || msgs.required) : '';
    return !bad;
  };
  fields.forEach(el => {
    el.addEventListener('blur', () => { if (el.value) check(el); });
    el.addEventListener('input', () => { if ((el.closest('.field') || el.parentElement).classList.contains('bad')) check(el); });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = fields.map(check).every(Boolean);
    if (!ok) { const first = fields.find(f => f.getAttribute('aria-invalid') === 'true'); first?.focus(); return; }
    const data = Object.fromEntries(new FormData(form));
    form.classList.add('sent');
    onSuccess?.(data, form);
  });
}
// newsletter form in footer (every page)
$$('form[data-form="newsletter"]').forEach(f => bindForm(f, (d, form) => {
  const done = form.querySelector('.done'); done.hidden = false; done.textContent = `Subscribed. The next letter goes to ${d.email} in March.`;
  toast('Subscribed to the studio letter');
}));

/* ---------- drafting crosshair over drawings ---------- */
import { toMetres } from './drawing.js';
if (fine && !reel) {
  const ch = document.createElement('div'); ch.className = 'crosshair'; ch.setAttribute('aria-hidden', 'true');
  ch.innerHTML = '<i class="chx"></i><i class="chy"></i><b class="chr"></b>'; document.body.append(ch);
  const chr = ch.querySelector('.chr');
  document.addEventListener('pointermove', e => {
    const host = e.target.closest?.('[data-crosshair]');
    ch.classList.toggle('on', !!host);
    if (!host) return;
    ch.style.setProperty('--x', e.clientX + 'px'); ch.style.setProperty('--y', e.clientY + 'px');
    const svg = host.querySelector('svg.plan-svg');
    if (svg && svg.getBoundingClientRect().width) {
      const [mx, my] = toMetres(svg, e.clientX, e.clientY);
      const isSec = svg.classList.contains('sec-svg');
      chr.textContent = isSec ? `x ${mx.toFixed(2)} m   z ${(-my).toFixed(2)} m` : `x ${mx.toFixed(2)} m   y ${my.toFixed(2)} m`;
    } else chr.textContent = host.dataset.crosshair || '';
  }, { passive: true });
  document.addEventListener('pointerleave', () => ch.classList.remove('on'));
}

/* ---------- view transitions: name the clicked project image ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[data-vt]'); if (!a) return;
  $$('[style*="view-transition-name"]').forEach(n => { if (n.dataset.vtKeep == null) n.style.viewTransitionName = ''; });
  const im = a.querySelector('.vt-img'); if (im) im.style.viewTransitionName = 'proj-hero';
  const t = a.querySelector('.vt-title'); if (t) t.style.viewTransitionName = 'proj-title';
  try { sessionStorage.setItem('ostra:last', a.dataset.vt); } catch { /* ignore */ }
});
addEventListener('pagereveal', e => {
  if (!e.viewTransition) return;
  let last; try { last = sessionStorage.getItem('ostra:last'); } catch { /* ignore */ }
  const a = last && document.querySelector(`a[data-vt="${last}"]`);
  if (!a) return;
  const im = a.querySelector('.vt-img'), t = a.querySelector('.vt-title');
  if (im) im.style.viewTransitionName = 'proj-hero'; if (t) t.style.viewTransitionName = 'proj-title';
  e.viewTransition.finished.finally(() => { if (im) im.style.viewTransitionName = ''; if (t) t.style.viewTransitionName = ''; });
});
addEventListener('pageshow', () => { $$('a[data-vt] .vt-img, a[data-vt] .vt-title').forEach(n => (n.style.viewTransitionName = '')); });

/* ---------- smoothed scroll scenes for pinned sections ---------- */
export function scene(el, onProgress, { smooth = 0.14 } = {}) {
  let target = 0, cur = 0, raf = 0, visible = false;
  const measure = () => { const r = el.getBoundingClientRect(); const d = r.height - innerHeight; target = d > 0 ? clamp(-r.top / d) : (r.top < innerHeight / 2 ? 1 : 0); };
  const loop = () => {
    cur += (target - cur) * (reduce ? 1 : smooth);
    if (Math.abs(target - cur) < 0.0004) cur = target;
    onProgress(cur);
    raf = cur !== target ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => { measure(); if (!raf) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; if (visible) kick(); }), { rootMargin: '20% 0px' }).observe(el);
  addEventListener('scroll', () => { if (visible) kick(); }, { passive: true });
  addEventListener('resize', kick);
  measure(); cur = target; onProgress(cur);
  return { kick, get progress() { return cur; } };
}

/* ---------- copy link buttons ---------- */
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href); toast('Link copied'); } catch { toast('Copy the address from the address bar', 'warn'); }
}));
