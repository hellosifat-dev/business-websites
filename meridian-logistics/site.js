// Shared page chrome: header, mobile menu, text reveals, magnetic buttons, counters,
// view-transition names for hub links, and globe mounting with a static fallback.
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(pointer: fine)').matches;

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function initChrome() {
  const header = document.querySelector('[data-header]');
  const btn = document.querySelector('[data-menu]');
  const nav = document.getElementById('site-nav');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const setOpen = open => {
    header.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
  };
  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); }
  });
  matchMedia('(min-width: 1001px)').addEventListener('change', e => { if (e.matches) setOpen(false); });
  initHubTransitions();
  initMagnetic();
}

// Cross-document view transitions: the clicked hub name morphs into the hub page title.
function initHubTransitions() {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="hub.html"]');
    if (!a) return;
    document.querySelectorAll('[style*="view-transition-name: hub-title"]').forEach(el => { el.style.viewTransitionName = ''; });
    // a hub page already names its own title; hand the name to the clicked link instead
    document.querySelectorAll('.vt-title').forEach(el => { el.style.viewTransitionName = 'none'; });
    const name = a.querySelector('[data-vt-name]') || a;
    name.style.viewTransitionName = 'hub-title';
  });
  addEventListener('pageshow', () => document.querySelectorAll('[data-vt-name], .vt-title').forEach(el => { el.style.viewTransitionName = ''; }));
}

// Buttons lean toward the cursor and spring back
function initMagnetic() {
  if (!finePointer || reducedMotion) return;
  document.addEventListener('pointermove', e => {
    const b = e.target.closest?.('[data-magnetic]');
    if (!b) return;
    const r = b.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / r.width, y = (e.clientY - (r.top + r.height / 2)) / r.height;
    b.style.setProperty('--mx', `${(x * 10).toFixed(1)}px`);
    b.style.setProperty('--my', `${(y * 8).toFixed(1)}px`);
    b.classList.add('is-pulled');
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    const b = e.target.closest?.('[data-magnetic]');
    if (b && !b.contains(e.relatedTarget)) { b.classList.remove('is-pulled'); b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); }
  });
}

// Split text into lines that slide up one after another when their chapter arrives.
export function initReveals(root = document) {
  const els = [...root.querySelectorAll('[data-reveal]')];
  if (reducedMotion) { els.forEach(el => el.classList.add('is-in')); return; }
  const split = el => {
    const text = el.dataset.text || el.textContent.trim().replace(/\s+/g, ' ');
    el.dataset.text = text;
    el.innerHTML = `<span class="sr-only">${esc(text)}</span><span class="lines" aria-hidden="true">${text.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ')}</span>`;
    const words = [...el.querySelectorAll('.w')];
    const lines = [];
    let top = null;
    words.forEach(w => { const t = w.offsetTop; if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; } lines[lines.length - 1].push(w.textContent); });
    el.querySelector('.lines').innerHTML = lines.map((l, i) => `<span class="line"><span class="line-in" style="--i:${i}">${esc(l.join(' '))}</span></span>`).join('');
  };
  els.forEach(split);
  let w = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - w) > 40) { w = innerWidth; els.forEach(split); } });
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -12% 0px', threshold: 0.1 });
  els.forEach(el => { if (!el.closest('[data-hold-reveal]')) io.observe(el); });
  return { release: root2 => root2.querySelectorAll('[data-reveal]').forEach(el => io.observe(el)) };
}

// Numbers count up from zero when they scroll in. The final value is already in the HTML.
export function initCounters() {
  const els = [...document.querySelectorAll('[data-count]')];
  if (reducedMotion) return;
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target, final = el.textContent.trim(), n = parseFloat(final.replace(/,/g, ''));
    const dec = (final.split('.')[1] || '').length;
    const t0 = performance.now(), dur = 1600;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = k < 1 ? (n * e).toFixed(dec) : final;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  els.forEach(el => io.observe(el));
}

export async function mountGlobe(container, opts) {
  try {
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('WebGL unavailable');
    const { createGlobe } = await import('./globe.js');
    return await createGlobe(container, { ...opts, reducedMotion });
  } catch (err) {
    const { fallbackSVG } = await import('./geo.js');
    const focus = opts.hubs.find(h => h.id === opts.selected);
    const box = document.createElement('div');
    box.className = 'globe-fallback';
    box.innerHTML = fallbackSVG(opts.hubs, opts.lanes, focus ? Math.max(-30, Math.min(45, focus.lat)) : 18, focus ? focus.lon : 92);
    container.append(box);
    container.closest('.hub-globe')?.classList.add('no-webgl', 'is-ready');
    return null;
  }
}

export function localTime(tz, date = new Date()) {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(date);
}
export function localDay(tz, date = new Date()) {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: tz }).format(date);
}
