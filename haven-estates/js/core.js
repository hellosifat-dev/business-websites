// Shared behaviour for every page: header, menu, favourites, toasts, reveals,
// counters, magnetic buttons, card light, scroll-timeline helper, view transitions.
import { img, srcset, fmtPrice, areaById, listingById } from './data.js';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const params = new URLSearchParams(location.search);
export const REEL = params.has('reel');
const root = document.documentElement;
root.classList.add('js');
if (REEL) root.classList.add('reel');

// Motion tokens mirrored from CSS (ms)
export const T = { fast: 120, base: 220, slow: 400, slower: 700, cine: 1100 };
export const ease = {
  out: t => 1 - Math.pow(1 - t, 4),
  expo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inOut: t => (t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2),
  sine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  spring: t => 1 - Math.exp(-6.5 * t) * Math.cos(8.5 * t)
};
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- storage ----------
export const store = {
  get(k, d) { try { const v = localStorage.getItem('haven.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('haven.' + k, JSON.stringify(v)); } catch { /* private mode */ } }
};

// ---------- favourites ----------
export const favs = {
  all() { return store.get('saved', []).filter(id => listingById[id]); },
  has(id) { return this.all().includes(id); },
  toggle(id) {
    const s = new Set(this.all()); const on = !s.has(id);
    on ? s.add(id) : s.delete(id);
    store.set('saved', [...s]);
    dispatchEvent(new CustomEvent('favs:change', { detail: { id, on } }));
    return on;
  }
};
function syncFavButtons() {
  const all = favs.all();
  document.querySelectorAll('[data-fav]').forEach(b => {
    const on = all.includes(b.dataset.fav);
    b.setAttribute('aria-pressed', on);
    const name = listingById[b.dataset.fav]?.name || 'home';
    b.setAttribute('aria-label', on ? `Remove ${name} from saved homes` : `Save ${name}`);
  });
  document.querySelectorAll('[data-saved-count]').forEach(el => { el.textContent = all.length; el.closest('.saved-link')?.classList.toggle('has', all.length > 0); });
}
addEventListener('favs:change', syncFavButtons);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fav]'); if (!b) return;
  e.preventDefault();
  const id = b.dataset.fav; const on = favs.toggle(id);
  b.classList.remove('pop'); void b.offsetWidth; if (on) b.classList.add('pop');
  const l = listingById[id];
  toast(on ? `Saved ${l.name} to your shortlist` : `Removed ${l.name}`, { label: 'Undo', run: () => favs.toggle(id) });
});

// ---------- toasts ----------
let toastWrap;
export function toast(msg, action) {
  if (!toastWrap) { toastWrap = document.createElement('div'); toastWrap.className = 'toasts'; toastWrap.setAttribute('role', 'status'); toastWrap.setAttribute('aria-live', 'polite'); document.body.append(toastWrap); }
  const t = document.createElement('div'); t.className = 'toast';
  const span = document.createElement('span'); span.textContent = msg; t.append(span);
  if (action) { const b = document.createElement('button'); b.type = 'button'; b.textContent = action.label; b.addEventListener('click', () => { action.run(); close(); }); t.append(b); }
  toastWrap.append(t);
  requestAnimationFrame(() => t.classList.add('in'));
  const close = () => { t.classList.remove('in'); t.classList.add('out'); setTimeout(() => t.remove(), 260); };
  setTimeout(close, 4200);
  while (toastWrap.children.length > 3) toastWrap.firstChild.remove();
}

// ---------- header ----------
const header = document.querySelector('.site-header');
if (header) {
  let lastY = scrollY, ticking = false;
  const upd = () => {
    ticking = false; const y = scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    const hide = y > 520 && y > lastY + 2 && !document.body.classList.contains('menu-open');
    if (y < lastY - 2 || y < 520) header.classList.remove('is-hidden'); else if (hide) header.classList.add('is-hidden');
    lastY = y;
    if (bar) bar.style.transform = `scaleX(${clamp(y / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`;
  };
  const bar = document.querySelector('.read-progress span');
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
  const burger = header.querySelector('.burger'); const sheet = document.getElementById('menu');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    sheet.inert = !open;
    if (open) sheet.querySelector('a')?.focus({ preventScroll: true });
  };
  if (burger && sheet) {
    sheet.inert = true;
    burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    sheet.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
    matchMedia('(min-width: 1001px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }
  // active nav for listings status
  const st = params.get('status');
  if (location.pathname.endsWith('listings.html') && st) {
    document.querySelectorAll('.nav-main a, .menu-sheet a').forEach(a => {
      const on = a.getAttribute('href').includes('status=' + st);
      if (a.getAttribute('href').startsWith('listings.html')) on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
  }
}

// ---------- card template ----------
const ico = {
  bed: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 15V6m0 5h16v4M2 9h6v2M18 11a2 2 0 0 0-2-2H8"/></svg>',
  bath: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14v2a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-2zM5 10V4a2 2 0 0 1 4 0M6 16l-1 2m10-2l1 2"/></svg>',
  area: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h14v14H3zM3 8h5V3M12 17v-5h5"/></svg>'
};
export const icons = ico;
export const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="h-fill" d="M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 9 2.2C21 15 12 20.5 12 20.5z"/><g class="h-burst"><path d="M12 2v2.5M4 4.5l1.6 1.6M20 4.5l-1.6 1.6M1.5 11h2.4M20.1 11h2.4"/></g></svg>';
export function specLine(l) {
  return `<span>${ico.bed}${l.beds} bd</span><span>${ico.bath}${l.baths} ba</span><span>${ico.area}${l.sqft.toLocaleString('en-US')} sq ft</span>`;
}
export function cardHTML(l, { size = '1200', sizes = '(max-width: 700px) 92vw, (max-width: 1200px) 46vw, 30vw', eager = false, i = 0, tag = 'h3' } = {}) {
  return `<article class="card" data-id="${l.id}" style="--i:${i}">
    <a class="card-link" href="listing.html?id=${l.id}">
      <span class="card-ph">
        <img src="${img(l.photos[0], 800)}" srcset="${srcset(l.photos[0], [480, 800, +size])}" sizes="${sizes}" alt="" ${eager ? '' : 'loading="lazy"'} decoding="async">
        <span class="card-badge${l.badge === 'Under offer' ? ' dark' : ''}">${esc(l.badge)}</span>
        <span class="card-light" aria-hidden="true"></span>
      </span>
      <span class="card-body">
        <span class="card-price">${fmtPrice(l)}</span>
        <${tag} class="card-title">${esc(l.name)}</${tag}>
        <span class="card-addr">${esc(l.addr)}, ${areaById[l.area].name}</span>
        <span class="specs">${specLine(l)}</span>
      </span>
    </a>
    <button class="fav" type="button" data-fav="${l.id}" aria-pressed="false" aria-label="Save ${esc(l.name)}">${heart}</button>
  </article>`;
}

// ---------- reveals (IO fallback; CSS scroll timelines take over where supported) ----------
export function splitLines(el) {
  if (el.dataset.split) return;
  el.dataset.split = '1';
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label', el.textContent.trim());
  el.innerHTML = words.map(w => `<span class="w" aria-hidden="true"><span>${esc(w)}</span></span>`).join(' ');
  const relayout = () => {
    let top = null, line = -1;
    el.querySelectorAll('.w').forEach(w => { const t = w.offsetTop; if (t !== top) { top = t; line++; } w.style.setProperty('--line', line); });
  };
  relayout();
  new ResizeObserver(relayout).observe(el);
}
export function reveal(scope = document) {
  scope.querySelectorAll('[data-split]:not([data-split="1"])').forEach(splitLines);
  const els = scope.querySelectorAll('[data-reveal]:not(.in), [data-split]:not(.in)');
  if (reduced) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  els.forEach(e => io.observe(e));
}

// ---------- counters ----------
export function counters(scope = document) {
  const els = scope.querySelectorAll('[data-count]');
  const run = el => {
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    const out = v => pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    if (reduced) { el.textContent = out(to); return; }
    const t0 = performance.now(), dur = 1600;
    const step = now => { const t = clamp((now - t0) / dur); el.textContent = out(to * ease.expo(t)); if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: 0.6 });
  els.forEach(el => io.observe(el));
}

// ---------- pointer responses ----------
export function magnetic(scope = document) {
  if (!fine || reduced) return;
  scope.querySelectorAll('.magnet').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      b.style.setProperty('--tx', (x * 10).toFixed(1) + 'px'); b.style.setProperty('--ty', (y * 8).toFixed(1) + 'px');
    });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
  });
}
export function cardLight(scope = document) {
  if (!fine) return;
  scope.querySelectorAll('.card, .tilt').forEach(c => {
    if (c.dataset.lit) return; c.dataset.lit = 1;
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      if (!reduced && c.classList.contains('tilt')) { c.style.setProperty('--rx', ((0.5 - y) * 3).toFixed(2) + 'deg'); c.style.setProperty('--ry', ((x - 0.5) * 4).toFixed(2) + 'deg'); }
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
}

// ---------- pause loops when hidden ----------
export function loops() {
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-paused', !e.isIntersecting)));
  document.querySelectorAll('[data-loop]').forEach(el => io.observe(el));
  document.addEventListener('visibilitychange', () => root.classList.toggle('tab-hidden', document.hidden));
}

// ---------- scroll timeline helper for pinned sections ----------
// cb(p) receives smoothed progress 0..1 while the section is near the viewport.
export function scrollScene(el, cb, { smooth = 0.14 } = {}) {
  let target = 0, cur = -1, active = false, raf = 0;
  const measure = () => { const r = el.getBoundingClientRect(); const len = Math.max(1, r.height - innerHeight); target = clamp(-r.top / len); };
  const loop = () => {
    measure();
    const k = reduced || REEL ? 1 : smooth;
    cur = cur < 0 ? target : cur + (target - cur) * k;
    if (Math.abs(target - cur) < 0.0004) cur = target;
    cb(cur);
    raf = active || Math.abs(target - cur) > 0.0004 ? requestAnimationFrame(loop) : 0;
  };
  new IntersectionObserver(es => { active = es[0].isIntersecting; if (active && !raf) raf = requestAnimationFrame(loop); }, { rootMargin: '20% 0px' }).observe(el);
  measure(); cur = target; cb(cur);
  return { get p() { return cur; } };
}

// ---------- view transitions between list and detail ----------
export function vtNames() {
  // Name the clicked card's photo so it morphs into the detail hero.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="listing.html?id="]'); if (!a) return;
    document.querySelectorAll('[style*="view-transition-name"]').forEach(x => { if (x.dataset.vtKeep == null) x.style.viewTransitionName = ''; });
    const card = a.closest('.card, [data-vt]');
    const ph = card?.querySelector('.card-ph img, [data-vt-img]'); const tt = card?.querySelector('.card-title, [data-vt-title]');
    if (ph) ph.style.viewTransitionName = 'listing-photo';
    if (tt) tt.style.viewTransitionName = 'listing-title';
  });
  // Coming back from a detail page: name the matching card while the old page snapshot animates in.
  addEventListener('pagereveal', e => {
    if (!e.viewTransition) return;
    let from; try { from = new URL(navigation.activation.from.url); } catch { return; }
    const id = from.searchParams.get('id'); if (!id || !from.pathname.endsWith('listing.html')) return;
    const card = document.querySelector(`.card[data-id="${CSS.escape(id)}"]`); if (!card) return;
    const ph = card.querySelector('.card-ph img'), tt = card.querySelector('.card-title');
    if (ph) ph.style.viewTransitionName = 'listing-photo'; if (tt) tt.style.viewTransitionName = 'listing-title';
    e.viewTransition.finished.finally(() => { if (ph) ph.style.viewTransitionName = ''; if (tt) tt.style.viewTransitionName = ''; });
  });
  addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.card-ph img, .card-title').forEach(x => x.style.viewTransitionName = ''); });
}

// ---------- forms ----------
const rules = {
  required: v => v.trim() !== '' || 'This field is required.',
  email: v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Enter an email address like name@example.com.',
  tel: v => !v || v.replace(/\D/g, '').length >= 7 || 'Enter a phone number with at least 7 digits.'
};
export function validate(form) {
  let first = null;
  form.querySelectorAll('[data-rules]').forEach(f => {
    const msgs = f.dataset.rules.split(' ').map(r => rules[r]?.(f.value)).filter(m => m !== true && m);
    const err = form.querySelector(`#${f.id}-err`);
    f.setAttribute('aria-invalid', msgs.length ? 'true' : 'false');
    f.closest('.field')?.classList.toggle('has-error', !!msgs.length);
    if (err) err.textContent = msgs[0] || '';
    if (msgs.length && !first) first = f;
  });
  if (first) first.focus();
  return !first;
}
export function liveValidate(form) {
  form.querySelectorAll('[data-rules]').forEach(f => f.addEventListener('blur', () => {
    if (!f.value && !f.dataset.touched) return; f.dataset.touched = 1;
    const msgs = f.dataset.rules.split(' ').map(r => rules[r]?.(f.value)).filter(m => m !== true && m);
    f.setAttribute('aria-invalid', msgs.length ? 'true' : 'false');
    f.closest('.field')?.classList.toggle('has-error', !!msgs.length);
    const err = form.querySelector(`#${f.id}-err`); if (err) err.textContent = msgs[0] || '';
  }));
}

// ---------- footer form + boot ----------
export function boot() {
  syncFavButtons();
  reveal(); counters(); magnetic(); cardLight(); loops(); vtNames();
  document.querySelectorAll('[data-year]').forEach(e => e.textContent = new Date().getFullYear());
  const news = document.querySelector('form[data-form="newsletter"]');
  if (news) {
    liveValidate(news);
    news.addEventListener('submit', e => {
      e.preventDefault(); if (!validate(news)) return;
      news.classList.add('is-done');
      news.querySelector('.form-done').textContent = 'You are on the list. New homes arrive on Thursday mornings.';
    });
  }
}
export { syncFavButtons };
