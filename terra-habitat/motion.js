// Small motion helpers: line-by-line text reveals, magnetic buttons and numbers that count up.
import { prefersReducedMotion } from './shared.js';

/** Wraps every word in a mask so a heading can rise line by line. Keeps inline markup such as <em>. */
export function splitWords(el) {
  if (el.dataset.splitDone) return;
  el.dataset.splitDone = '1';
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.append(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'w';
          const i = document.createElement('span');
          i.className = 'wi';
          i.textContent = p;
          w.append(i);
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  assignLines(el);
}

/** Gives each word its line number so the CSS delay staggers by line, not by word. */
export function assignLines(el) {
  let line = -1, lastTop = null;
  el.querySelectorAll('.w').forEach((w) => {
    const t = w.offsetTop;
    if (lastTop === null || Math.abs(t - lastTop) > 4) { line++; lastTop = t; }
    w.style.setProperty('--l', line);
  });
  el.style.setProperty('--lines', line + 1);
}

export function initSplits(root = document) {
  const els = [...root.querySelectorAll('[data-split]')];
  els.forEach(splitWords);
  let t;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => els.forEach(assignLines), 150); });
  document.fonts?.ready.then(() => els.forEach(assignLines));
  return els;
}

/** Headings outside the film reveal once as they enter the viewport. */
export function revealOnEnter(els) {
  if (prefersReducedMotion || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  els.forEach((e) => io.observe(e));
}

/** Buttons lean towards the pointer and spring back when it leaves. Delegated, so new buttons work too. */
export function initMagnetic(selector = '.btn') {
  if (prefersReducedMotion || !matchMedia('(pointer: fine)').matches) return;
  let cur = null;
  const release = () => { if (cur) { cur.classList.remove('is-pulled'); cur.style.translate = ''; cur = null; } };
  document.addEventListener('pointermove', (e) => {
    const b = e.target.closest?.(selector);
    if (b !== cur) release();
    if (!b) return;
    cur = b;
    const r = b.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    b.classList.add('is-pulled');
    b.style.translate = `${(dx * 0.18).toFixed(1)}px ${(dy * 0.3).toFixed(1)}px`;
  }, { passive: true });
  document.addEventListener('pointerleave', release);
  addEventListener('blur', release);
}

/** Counts the first number in an element up from zero, keeping its prefix, suffix and formatting. */
export function countUp(el, dur = 1400) {
  if (el.dataset.counted) return;
  el.dataset.counted = '1';
  const text = el.textContent;
  const m = text.match(/[\d,]+(\.\d+)?/);
  if (!m || prefersReducedMotion) return;
  const raw = m[0], target = parseFloat(raw.replace(/,/g, '')), dec = (m[1] || '').length - (m[1] ? 1 : 0);
  const pre = text.slice(0, m.index), post = text.slice(m.index + raw.length);
  const fmt = (v) => (raw.includes(',') ? Math.round(v).toLocaleString('en-GB') : v.toFixed(dec));
  el.style.minWidth = el.offsetWidth + 'px';
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
    el.textContent = pre + fmt(target * e) + post;
    if (k < 1) requestAnimationFrame(step); else { el.textContent = text; el.style.minWidth = ''; }
  };
  requestAnimationFrame(step);
}
