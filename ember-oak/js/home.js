import { init, $, $$, reduced, finePointer, REEL, clamp, lerp, esc, visibleLoop, sectionProgress, vtName, reveal, images, tilt, magnetic, ICON } from './core.js';
import { DISHES, HEARTH_DAY, HOURS, img, srcset } from './data.js';
import { embers } from './embers.js';

init();

/* ---------------- wordmark: split into letters ---------------- */
const wm = $('.wordmark');
let letters = [];
$$('span', wm).forEach((part) => {
  const txt = part.textContent;
  part.textContent = '';
  [...txt].forEach((c) => {
    const s = document.createElement('span');
    s.className = 'ch';
    s.textContent = c;
    part.append(s);
    letters.push(s);
  });
});
letters.forEach((l, i) => l.style.setProperty('--ci', i));

/* ---------------- intro sequence ---------------- */
const body = document.body;
function runIntro() {
  if (reduced) { body.classList.remove('intro'); return Promise.resolve(); }
  return new Promise((res) => {
    requestAnimationFrame(() => requestAnimationFrame(() => body.classList.add('intro-run')));
    setTimeout(() => { body.classList.remove('intro', 'intro-run'); res(); }, 2300);
  });
}
const heroImg = $('.hero-media img');
// start once the hero photo is ready (or after a short wait) so the wipe reveals a real image
const ready = new Promise((r) => { if (heroImg.complete) r(); else { heroImg.addEventListener('load', r, { once: true }); heroImg.addEventListener('error', r, { once: true }); setTimeout(r, 1200); } });
const introDone = (async () => { await ready; await document.fonts?.ready; return runIntro(); })();

/* ---------------- hero canvas + letter heat ---------------- */
const hero = $('.hero');
const fire = embers($('.hero-embers'), { host: hero, noPointer: REEL });
const heat = letters.map(() => 0);
let centers = [];
const measure = () => { centers = letters.map((l) => { const r = l.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + scrollY + r.height * .55, w: r.width }; }); };
measure();
addEventListener('resize', measure);
document.fonts?.ready.then(measure);
const pointer = { x: -9999, y: -9999 };
hero.addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY + scrollY; });
hero.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; });

const media = $('.hero-media');
const shade = $('.hero-shade');
visibleLoop(hero, () => {
  // letters warm up near the cursor like metal near a flame
  for (let i = 0; i < letters.length; i++) {
    const c = centers[i]; if (!c) continue;
    const dx = (pointer.x - c.x) / (c.w * 1.6), dy = (pointer.y - c.y) / (c.w * 2.2);
    const target = Math.exp(-(dx * dx + dy * dy));
    const h = heat[i] + (target - heat[i]) * (target > heat[i] ? .22 : .06);
    if (Math.abs(h - heat[i]) > .002) { heat[i] = h; letters[i].style.setProperty('--heat', h.toFixed(3)); }
  }
  // gentle depth on scroll
  if (!reduced) {
    const y = Math.min(scrollY, innerHeight);
    media.style.transform = `translate3d(0, ${(y * .28).toFixed(1)}px, 0) scale(${1 + y * .00012})`;
    wm.style.transform = `translate3d(0, ${(y * -.12).toFixed(1)}px, 0)`;
    shade.style.opacity = (1 + y / innerHeight * .6).toFixed(3);
  }
});

/* ---------------- fire to plate (pinned, scroll-driven) ---------------- */
(() => {
  const sec = $('#fire-to-plate');
  const steps = $$('.f2p-steps li', sec);
  const groups = $$('.st', sec);
  const paths = groups.map((g) => $$('.d', g));
  const fills = groups.map((g) => $$('.fill', g));
  const gFill = $('.g-fill', sec), gNum = $('.g-num', sec);
  const railI = $('.rail-line i', sec), railLi = $$('.f2p-rail li', sec);
  const temps = [20, 480, 300, 650, 62];
  let cur = 0, stage = -1;
  paths.flat().forEach((p) => { p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = '1'; });
  const smooth = (t) => t * t * (3 - 2 * t);

  function setDraw(i, amt) {
    paths[i].forEach((p, k) => {
      // paths in a group draw one after another with overlap
      const n = paths[i].length, s = (k / n) * .55;
      const a = clamp((amt - s) / .45);
      p.style.strokeDashoffset = (1 - a).toFixed(4);
    });
    fills[i].forEach((f) => { f.style.fillOpacity = (clamp((amt - .8) / .2) * .22).toFixed(3); });
    groups[i].classList.toggle('done', amt > .98);
  }
  function frame() {
    const r = sec.getBoundingClientRect();
    const target = sectionProgress(sec);
    const entry = clamp(1 - r.top / innerHeight);
    cur = reduced ? target : lerp(cur, target, .12);
    const pos = cur * 5;
    const st = Math.min(4, Math.floor(pos));
    const u = clamp(pos - st);
    if (st !== stage) {
      groups.forEach((g, i) => g.classList.toggle('on', i === st));
      steps.forEach((li, i) => { li.classList.toggle('on', i === st); li.classList.toggle('past', i < st); });
      railLi.forEach((li, i) => li.classList.toggle('on', i <= st));
      // groups that are not current are reset after they fade out
      const prev = stage; stage = st;
      if (prev >= 0) setTimeout(() => { if (stage !== prev) setDraw(prev, 0); }, 260);
    }
    const draw = st === 0 ? clamp(entry * .55 + u * 1.2) : clamp(u / .55);
    setDraw(st, reduced ? 1 : (st === 4 ? clamp(u / .45) : draw));
    const nxt = temps[Math.min(4, st + 1)];
    const T = st === 4 ? temps[4] : temps[st] + (nxt - temps[st]) * smooth(clamp((u - .72) / .28));
    gFill.style.strokeDashoffset = (1 - T / 700).toFixed(4);
    gNum.textContent = Math.round(T);
    sec.style.setProperty('--t', (T / 700).toFixed(3));
    railI.style.transform = `scaleX(${cur.toFixed(4)})`;
  }
  visibleLoop(sec, frame);
  frame();
})();

/* ---------------- signature dishes ---------------- */
(() => {
  const grid = $('#sig-grid');
  const sig = DISHES.filter((d) => d.signature);
  grid.innerHTML = sig.map((d, i) => `
    <a class="sig-card" href="dish.html?id=${d.id}" data-tilt="${i === 0 ? 3 : 5}" data-reveal="fade" style="--delay:${i * 90}ms">
      <span class="ph"><img src="${img(d.img, i === 0 ? 1400 : 900)}" srcset="${srcset(d.img, i === 0 ? [800, 1200, 1600] : [480, 800, 1000])}" sizes="${i === 0 ? '(max-width: 900px) 92vw, 46vw' : '(max-width: 900px) 92vw, 23vw'}" alt="${esc(d.name)}" loading="lazy" decoding="async" style="view-transition-name:${vtName(d.id)}"></span>
      <span class="light"></span>
      ${d.tag ? `<span class="sig-tag">${esc(d.tag)}</span>` : ''}
      <span class="sig-body"><span class="sig-name">${esc(d.name)}</span><span class="sig-short">${esc(d.short)}</span></span>
      <span class="sig-price num">$${d.price}</span>
    </a>`).join('');
  reveal(grid); images(grid); tilt(grid);
})();

/* ---------------- drinks list ---------------- */
(() => {
  const ul = $('#drinks');
  const list = ['hearth-old-fashioned', 'ash-ember', 'orchard-spritz', 'pinot-noir'].map((id) => DISHES.find((d) => d.id === id));
  ul.innerHTML = list.map((d, i) => `<li data-reveal="fade" style="--delay:${i * 80}ms"><a href="dish.html?id=${d.id}" class="drink"><span class="dk-name">${esc(d.name)}</span><span class="dk-short">${esc(d.short)}</span><span class="dk-price num">$${d.price}</span></a></li>`).join('');
  reveal(ul);
})();

/* ---------------- a day in the life of the fire (scroll-drawn chart) ---------------- */
(() => {
  const host = $('#day-svg');
  const NS = 'http://www.w3.org/2000/svg';
  let len = 0, line, head, headGlow, areaClip, anns = [], W = 0, H = 0, X0 = 0, X1 = 0;
  const fmtH = (h) => (h === 12 ? 'Noon' : h > 12 ? (h - 12) + 'pm' : h + 'am');

  function build() {
    W = Math.round(host.clientWidth); if (!W) return;
    const mobile = W < 640;
    H = mobile ? 360 : Math.round(Math.min(520, W * .38));
    const fs = mobile ? 13 : 15;
    const m = { l: mobile ? 44 : 64, r: mobile ? 12 : 24, t: mobile ? 56 : 64, b: 40 };
    X0 = m.l; X1 = W - m.r;
    const x = (h) => m.l + (h - 6) / 17 * (W - m.l - m.r);
    const y = (T) => m.t + (1 - T / 700) * (H - m.t - m.b);
    const pts = HEARTH_DAY.map(([h, T]) => [x(h), y(T)]);
    // Catmull-Rom to cubic Bezier
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    const grid = [0, 200, 400, 600].map((T) => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(T)}" y2="${y(T)}" class="dc-grid"/><text x="${m.l - 10}" y="${y(T) + 5}" text-anchor="end" class="dc-ax" font-size="${fs}">${T}°</text>`).join('');
    const hours = (mobile ? [6, 12, 17, 23] : [6, 9, 12, 15, 18, 21, 23]).map((h) => `<text x="${x(h)}" y="${H - 12}" text-anchor="middle" class="dc-ax" font-size="${fs}">${fmtH(h)}</text>`).join('');
    const notes = HEARTH_DAY.filter((p) => p[2]).map(([h, T, label], i) => {
      const px = x(h), py = y(T);
      const k = HEARTH_DAY.findIndex((p) => p[0] === h);
      const peak = T >= (HEARTH_DAY[k - 1]?.[1] ?? 0) && T >= (HEARTH_DAY[k + 1]?.[1] ?? 0);
      const above = peak;
      const anchor = above ? (px > W * .8 ? 'end' : 'middle') : (px > W * .7 ? 'end' : 'start');
      const ax = above ? px : px + (anchor === 'end' ? -14 : 14);
      const ty = above ? py - 20 : py + 34;
      const short = mobile ? label.split(':')[0].replace('Coffee roasts in the last embers', 'Coffee roasts').replace('Vegetables into the embers', 'Vegetables in') : label;
      return `<g class="dc-ann" data-x="${((px - m.l) / (W - m.l - m.r)).toFixed(3)}" style="--i:${i}">
        <line x1="${px}" x2="${px}" y1="${py}" y2="${H - m.b}" class="dc-drop"/>
        <circle cx="${px}" cy="${py}" r="6" class="dc-dot"/>
        <text x="${ax}" y="${ty}" text-anchor="${anchor}" class="dc-label" font-size="${fs + 1}">${esc(short)}</text>
        <text x="${ax}" y="${ty + (above ? -fs - 4 : fs + 4)}" text-anchor="${anchor}" class="dc-temp" font-size="${fs}">${T}°C, ${fmtH(h)}</text>
      </g>`;
    }).join('');
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
      <defs>
        <linearGradient id="dc-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8672a" stop-opacity=".42"/><stop offset=".7" stop-color="#e8672a" stop-opacity=".06"/><stop offset="1" stop-color="#e8672a" stop-opacity="0"/></linearGradient>
        <linearGradient id="dc-line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a8401a"/><stop offset=".3" stop-color="#f5a04e"/><stop offset=".55" stop-color="#e8672a"/><stop offset=".72" stop-color="#ffc98a"/><stop offset="1" stop-color="#a8401a"/></linearGradient>
        <clipPath id="dc-clip"><rect x="0" y="0" width="0" height="${H}"/></clipPath>
        <radialGradient id="dc-glow"><stop offset="0" stop-color="#ffc98a" stop-opacity=".9"/><stop offset=".4" stop-color="#e8672a" stop-opacity=".35"/><stop offset="1" stop-color="#e8672a" stop-opacity="0"/></radialGradient>
      </defs>
      ${grid}${hours}
      <path d="${d} L${pts.at(-1)[0]},${H - m.b} L${pts[0][0]},${H - m.b} Z" fill="url(#dc-area)" clip-path="url(#dc-clip)"/>
      <path d="${d}" class="dc-line" stroke="url(#dc-line)"/>
      ${notes}
      <circle r="34" class="dc-headglow" fill="url(#dc-glow)"/>
      <circle r="5.5" class="dc-head"/>
    </svg>`;
    line = $('.dc-line', host); head = $('.dc-head', host); headGlow = $('.dc-headglow', host);
    areaClip = $('#dc-clip rect', host); anns = $$('.dc-ann', host);
    len = line.getTotalLength();
    line.style.strokeDasharray = `${len} ${len}`;
    cur = -1; frame(true);
  }
  let cur = 0;
  const fig = $('.day-chart');
  function frame(force) {
    if (!line) return;
    const r = fig.getBoundingClientRect();
    const target = clamp((innerHeight * .92 - r.top) / (innerHeight * .7));
    const next = reduced ? 1 : (cur < 0 ? target : lerp(cur, target, .1));
    if (!force && Math.abs(next - cur) < .0005) return;
    cur = next;
    line.style.strokeDashoffset = (len * (1 - cur)).toFixed(1);
    const pt = line.getPointAtLength(len * cur);
    head.setAttribute('cx', pt.x); head.setAttribute('cy', pt.y);
    headGlow.setAttribute('cx', pt.x); headGlow.setAttribute('cy', pt.y);
    head.style.opacity = headGlow.style.opacity = cur > .002 && cur < .998 ? 1 : 0;
    areaClip.setAttribute('width', (pt.x).toFixed(1));
    const fx = (pt.x - X0) / (X1 - X0);
    anns.forEach((a) => a.classList.toggle('on', fx >= +a.dataset.x - .002));
  }
  build();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 180); });
  visibleLoop(fig, () => frame());
})();

/* ---------------- quick booking picker ---------------- */
(() => {
  const party = $('#quick-party'), day = $('#quick-day'), go = $('#quick-go');
  let n = 2, date = null;
  const sizes = [1, 2, 3, 4, 5, 6, 7, 8];
  party.innerHTML = sizes.map((s) => `<button type="button" class="chip" aria-pressed="${s === n}" data-n="${s}">${s}</button>`).join('');
  const days = [];
  const d0 = new Date(); d0.setHours(12, 0, 0, 0);
  for (let i = 0; days.length < 6 && i < 14; i++) {
    const d = new Date(d0); d.setDate(d0.getDate() + i);
    if (HOURS[d.getDay()].open === null) continue;
    days.push(d);
  }
  date = days[0];
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const short = (d, i) => i === 0 && d.toDateString() === new Date().toDateString() ? 'Tonight' : d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
  day.innerHTML = days.map((d, i) => `<button type="button" class="chip" aria-pressed="${i === 0}" data-i="${i}">${short(d, i)}</button>`).join('');
  const update = () => {
    go.href = `book.html?party=${n}&date=${iso(date)}`;
    go.firstChild.textContent = `Find a table for ${n}, ${date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })} `;
  };
  party.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; n = +b.dataset.n; $$('button', party).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); update(); });
  day.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; date = days[+b.dataset.i]; $$('button', day).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); update(); });
  update();
})();

/* ---------------- reel mode: unattended, eased tour for screen recording ---------------- */
if (REEL) {
  body.classList.add('is-reel');
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const scrollTo = (y, ms) => new Promise((res) => {
    const from = scrollY, t0 = performance.now();
    const tick = (t) => { const p = clamp((t - t0) / ms); window.scrollTo(0, from + (y - from) * ease(p)); p < 1 ? requestAnimationFrame(tick) : res(); };
    requestAnimationFrame(tick);
  });
  const top = (el, off = 0) => el.getBoundingClientRect().top + scrollY + off;
  // a virtual hand drifting across the fire so the letters and embers react on camera
  const sweep = (ms) => new Promise((res) => {
    const t0 = performance.now(), hr = hero.getBoundingClientRect();
    const tick = (t) => {
      const p = clamp((t - t0) / ms), e = ease(p);
      const x = hr.width * (.12 + e * .78), y = hr.height * (.62 + Math.sin(p * Math.PI * 2) * .07);
      fire.setPointer(x, y); pointer.x = x; pointer.y = y + scrollY;
      p < 1 ? requestAnimationFrame(tick) : (fire.leave(), pointer.x = pointer.y = -9999, res());
    };
    requestAnimationFrame(tick);
  });
  (async () => {
    scrollTo(0, 1);
    await introDone;
    await sweep(1600);
    await wait(200);
    const f2p = $('#fire-to-plate');
    await scrollTo(top(f2p), 1500);
    await scrollTo(top(f2p) + f2p.offsetHeight - innerHeight, 4600);
    await wait(500);
    await scrollTo(top($('.sig .sec-head'), -110), 1500);
    await wait(1100);
    await scrollTo(top($('.day-chart'), -innerHeight * .2), 1500);
    await wait(1300);
    await scrollTo(top($('.cta-book'), -40), 1500);
    body.classList.add('reel-done');
  })();
}

magnetic();
