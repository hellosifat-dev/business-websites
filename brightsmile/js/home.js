import { treatments, dentists, reviews, faqs, U, slotsFor, nextDays, iso, fmtTime, fmtMoney, byId } from './data.js';
import { init, reduced, fine, reel, bot, esc, store, watch, loop, magnetic, skeletons, tilt, countUp } from './site.js';

const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const arrow = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* ---------- quick booking card in the hero ---------- */
function quickBook() {
  const card = $('#quick-book'); if (!card) return;
  const saved = store.get('booking');
  if (saved && saved.date && new Date(saved.date + 'T23:59') > new Date()) {
    const d = new Date(saved.date + 'T12:00'), doc = byId(dentists, saved.dentist), t = byId(treatments, saved.treatment);
    card.classList.add('booked');
    card.innerHTML = `<p class="bc-title"><span>Your next visit</span><small>Confirmed</small></p>
      <p class="bc-booked"><b>${DAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}, ${fmtTime(saved.time)}</b>${esc(t ? t.name : 'Visit')} with ${esc(doc ? doc.name : 'the first free dentist')}</p>
      <a href="book.html" class="btn bc-go">Change or book another</a>`;
    return;
  }
  const days = nextDays(21).filter((d) => slotsFor(d, 'ortiz').some((s) => s.free)).slice(0, 4);
  const dayBox = $('.bc-days', card), slotBox = $('.bc-slots', card), go = $('.bc-go', card);
  let day = days[0], slot = null;
  const renderSlots = () => {
    const all = slotsFor(day, 'ortiz'), first = Math.max(0, all.findIndex((s) => s.free) - 1);
    const slots = all.slice(first, first + 6);
    slot = slots.find((s) => s.free) || null;
    slotBox.innerHTML = slots.map((s, i) => `<button type="button" class="bc-slot" style="--i:${i}" data-m="${s.m}" ${s.free ? `aria-pressed="${s === slot}"` : 'disabled'} aria-label="${fmtTime(s.m)}${s.free ? '' : ', taken'}">${fmtTime(s.m).replace(' ', '')}</button>`).join('');
    label();
  };
  const label = () => {
    if (!slot) { go.textContent = 'See all openings'; go.href = 'book.html?d=ortiz'; return; }
    go.textContent = `Hold ${DAY[day.getDay()]} ${fmtTime(slot.m)}`;
    go.href = `book.html?t=checkup&d=ortiz&date=${iso(day)}&time=${slot.m}`;
  };
  dayBox.innerHTML = days.map((d, i) => `<button type="button" class="bc-day" data-i="${i}" aria-pressed="${i === 0}" aria-label="${DAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}">${DAY[d.getDay()]}<b>${d.getDate()}</b></button>`).join('');
  dayBox.addEventListener('click', (e) => {
    const b = e.target.closest('.bc-day'); if (!b) return;
    day = days[+b.dataset.i];
    dayBox.querySelectorAll('.bc-day').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    renderSlots();
  });
  slotBox.addEventListener('click', (e) => {
    const b = e.target.closest('.bc-slot'); if (!b || b.disabled) return;
    slot = { m: +b.dataset.m };
    slotBox.querySelectorAll('.bc-slot:not(:disabled)').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    label();
  });
  renderSlots();
}

/* ---------- treatment rows + cursor peek ---------- */
function rows() {
  const list = $('#trows'); if (!list) return;
  const top = [...treatments].sort((a, b) => a.rank - b.rank).slice(0, 7);
  list.innerHTML = top.map((t, i) => `<li class="trow reveal" style="--i:${i}"><a href="treatment.html?id=${t.id}" data-img="${t.img}">
    <span class="thumb ph"><img src="${U(t.img, 200, '&h=200')}" alt="" decoding="async" width="72" height="72"></span>
    <span class="tcol"><span class="tn">${esc(t.name)}</span><span class="tmeta">From ${fmtMoney(t.min)} ${t.unit}</span></span>
    <span class="ts">${esc(t.short)}</span>
    <span class="tp num">${fmtMoney(t.min)}–${fmtMoney(t.max)}<small>${t.unit}, ${t.duration.toLowerCase()}</small></span>
    <span class="tg" aria-hidden="true">${arrow}</span></a></li>`).join('');
  list.querySelectorAll('.trow').forEach(watch);
  skeletons(list);
  if (!fine || reduced) return;
  const peek = document.createElement('div'); peek.className = 'peek'; peek.setAttribute('aria-hidden', 'true'); peek.innerHTML = '<img alt="">'; document.body.append(peek);
  const img = peek.firstChild; let x = 0, y = 0, cx = 0, cy = 0, raf = 0, lastX = 0;
  const step = () => { cx += (x - cx) * 0.18; cy += (y - cy) * 0.18; const r = clamp((x - lastX) * 0.4, -8, 8); lastX = cx; peek.style.setProperty('--x', cx + 'px'); peek.style.setProperty('--y', cy + 'px'); peek.style.setProperty('--r', (-3 + r).toFixed(2) + 'deg'); raf = Math.abs(x - cx) + Math.abs(y - cy) > .5 ? requestAnimationFrame(step) : 0; };
  list.addEventListener('pointermove', (e) => { x = e.clientX + 24; y = e.clientY - 120; if (!raf) raf = requestAnimationFrame(step); });
  list.addEventListener('pointerover', (e) => { const a = e.target.closest('a[data-img]'); if (!a) return; img.src = U(a.dataset.img, 520, '&h=390'); peek.classList.add('on'); });
  list.addEventListener('pointerleave', () => peek.classList.remove('on'));
}

/* ---------- the dental arch: built once, driven by scroll ---------- */
const NS = 'http://www.w3.org/2000/svg';
function roundRect(w, h, r) { const x = -w / 2, y = -h / 2; return `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`; }
function buildArch() {
  const g = $('#teeth'), pg = $('#plaque'), gg = $('#glints'); if (!g) return null;
  const sizes = [[34, 26], [29, 25], [31, 30], [33, 33], [33, 33], [46, 42], [43, 40]];
  const a = 205, b = 236, gap = 6.5;
  // arc-length lookup for the ellipse quarter
  const table = []; let s = 0, px = 0, py = 0;
  for (let t = 0; t <= Math.PI / 2; t += 0.002) { const x = a * Math.sin(t), y = -b * Math.cos(t); if (t) s += Math.hypot(x - px, y - py); table.push([t, s]); px = x; py = y; }
  const thetaAt = (len) => (table.find((r) => r[1] >= len) || table[table.length - 1])[0];
  const teeth = [];
  for (const jaw of ['upper', 'lower']) {
    const k = jaw === 'lower' ? 0.92 : 1, cy = jaw === 'upper' ? 292 : 308, dir = jaw === 'upper' ? -1 : 1;
    for (const side of [-1, 1]) {
      let len = gap / 2;
      sizes.forEach(([w, d], i) => {
        w *= k; d *= k;
        const th = thetaAt(len + w / 2); len += w + gap;
        const x = 300 + side * a * Math.sin(th), y = cy + dir * b * Math.cos(th);
        const ang = Math.atan2(b * Math.sin(th) * -dir, a * Math.cos(th) * side) * 180 / Math.PI;
        teeth.push({ jaw, side, i, x, y, w, d, ang });
      });
    }
  }
  // drawing order: upper left back -> front -> upper right back, then lower right -> lower left
  const order = [
    ...teeth.filter((t) => t.jaw === 'upper' && t.side === -1).reverse(), ...teeth.filter((t) => t.jaw === 'upper' && t.side === 1),
    ...teeth.filter((t) => t.jaw === 'lower' && t.side === 1).reverse(), ...teeth.filter((t) => t.jaw === 'lower' && t.side === -1)];
  order.forEach((t, n) => {
    const grp = document.createElementNS(NS, 'g');
    grp.setAttribute('transform', `translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${t.ang.toFixed(1)})`);
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', roundRect(t.w, t.d, Math.min(t.w, t.d) * 0.44)); p.setAttribute('class', 'tooth'); p.setAttribute('pathLength', '1');
    grp.append(p);
    if (t.i >= 3) { const c = document.createElementNS(NS, 'path'); const q = t.i >= 5 ? 0.22 : 0.18; c.setAttribute('d', t.i >= 5 ? `M${-t.w * q} ${-t.d * q}L${t.w * q} ${t.d * q}M${-t.w * q} ${t.d * q}L${t.w * q} ${-t.d * q}` : `M${-t.w * q} 0H${t.w * q}`); c.setAttribute('class', 'tooth-cusp'); c.style.opacity = 0; grp.append(c); t.cusp = c; }
    g.append(grp); t.el = p; t.n = n;
  });
  // plaque specks near the gum line, glints for the clean
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const specks = [];
  order.forEach((t) => { for (let j = 0; j < 2; j++) { const c = document.createElementNS(NS, 'circle'); const off = (rnd() - .5) * t.w * .7; const rad = (t.ang * Math.PI) / 180; c.setAttribute('cx', (t.x + Math.cos(rad + Math.PI / 2) * off + (rnd() - .5) * 6).toFixed(1)); c.setAttribute('cy', (t.y + Math.sin(rad + Math.PI / 2) * off + (rnd() - .5) * 6).toFixed(1)); c.setAttribute('r', (2 + rnd() * 2.4).toFixed(1)); c.style.opacity = 0; pg.append(c); specks.push({ c, y: t.y, n: specks.length }); } });
  pg.setAttribute('class', 'plaque');
  const glints = [3, 9, 16, 22, 26].map((n) => { const t = order[n]; const s = document.createElementNS(NS, 'path'); s.setAttribute('d', 'M0-11C1.4-3 3-1.4 11 0C3 1.4 1.4 3 0 11C-1.4 3-3 1.4-11 0C-3-1.4-1.4-3 0-11Z'); s.setAttribute('class', 'glint'); const w = document.createElementNS(NS, 'g'); w.setAttribute('transform', `translate(${(t.x + 16).toFixed(1)} ${(t.y - 16).toFixed(1)})`); w.append(s); gg.append(w); return s; });
  const target = order.find((t) => t.jaw === 'lower' && t.side === -1 && t.i === 5);
  return { order, specks, glints, target };
}

function sequence() {
  const sec = $('.seq'); if (!sec) return;
  const arch = buildArch(); if (!arch) return;
  const steps = [...sec.querySelectorAll('.seq-steps li')], details = [...sec.querySelectorAll('.sd')];
  const beam = $('.beam', sec), smile = $('.big-smile', sec), badgeK = $('.sb-k', sec), badgeV = $('.sb-v', sec);
  const c1 = $('.callout.c1', sec), c2 = $('.callout.c2', sec), list = $('.seq-steps', sec);
  const mint = [201, 236, 223], white = [255, 255, 255];
  let cur = -1, target = 0, shown = 0, lastStep = -1;
  function render(p) {
    const seg = (i) => clamp((p - i * 0.2) / 0.2);
    const draw = clamp(p / 0.16), scan = seg(1), clean = seg(2), plan = seg(3), end = seg(4);
    const beamY = 30 + scan * 560;
    beam.style.opacity = scan > 0 && scan < 1 ? Math.min(1, scan * 8, (1 - scan) * 8) : 0;
    beam.setAttribute('transform', `translate(0 ${beamY.toFixed(1)})`);
    arch.order.forEach((t) => {
      const f = clamp((draw * 36 - t.n) / 8);
      t.el.style.strokeDashoffset = (1 - f).toFixed(3);
      const scanned = scan >= 1 ? 1 : clamp((beamY - t.y + 20) / 40);
      const mix = clean;
      const col = mint.map((c, k) => Math.round(c + (white[k] - c) * mix));
      let fill = `rgb(${col.join(',')})`, stroke = '';
      if (t === arch.target && plan > 0.1 && end < 0.6) { fill = '#fff1cc'; stroke = '#d89a00'; }
      t.el.style.fill = fill; t.el.style.fillOpacity = scanned.toFixed(3); t.el.style.stroke = stroke;
      if (t.cusp) t.cusp.style.opacity = (scanned * (1 - end * 0.7)).toFixed(2);
    });
    arch.specks.forEach((s) => {
      const vis = scan >= 1 ? 1 : clamp((beamY - s.y + 10) / 30);
      const gone = clamp((clean * 1.15 * arch.specks.length - s.n) / 6);
      s.c.style.opacity = (vis * (1 - gone)).toFixed(2);
    });
    arch.glints.forEach((g, i) => { const k = clamp(clean * 1.5 - i * 0.1); g.style.transform = `scale(${(Math.sin(k * Math.PI) * (1 - plan)).toFixed(3)}) rotate(${(k * 90).toFixed(1)}deg)`; });
    smile.style.strokeDashoffset = (1 - clamp(end * 1.4)).toFixed(3);
    c1.classList.toggle('on', plan > 0.12 && end < 0.25);
    c2.classList.toggle('on', plan > 0.42 && end < 0.25);
    sec.classList.toggle('at-end', p > 0.86);
    list.style.setProperty('--fill', clamp(p * 1.06).toFixed(3));
    const step = Math.min(4, Math.floor(p * 5 + 0.0001));
    if (step !== lastStep) {
      lastStep = step;
      steps.forEach((li, i) => { li.classList.toggle('on', i === step); li.classList.toggle('done', i < step); });
      details.forEach((d, i) => d.classList.toggle('on', i === step));
    }
    const badge = [['Checked in', '5 min'], ['3D scan', Math.round(scan * 100) + '%'], ['Clean', Math.round(clean * 100) + '%'], ['Your plan', '2 notes'], ['Next checkup', '6 months']][step];
    if (badgeK.textContent !== badge[0]) badgeK.textContent = badge[0];
    if (badgeV.textContent !== badge[1]) badgeV.textContent = badge[1];
  }
  if (reduced || bot) { sec.classList.add('static'); render(0.7); c1.classList.add('on'); c2.classList.add('on'); steps.forEach((li) => li.classList.remove('done')); return; }
  const measure = () => { const r = sec.getBoundingClientRect(); target = clamp(-r.top / (r.height - innerHeight)); };
  addEventListener('scroll', measure, { passive: true }); addEventListener('resize', measure);
  measure(); shown = target; render(shown);
  loop(sec, () => { if (Math.abs(target - shown) < 0.0004) { if (cur !== shown) { cur = shown; render(shown); } return; } shown += (target - shown) * 0.12; cur = shown; render(shown); });
}

/* ---------- before / after whitening ---------- */
const SHADES = [['A3.5', '#dcc08c'], ['A3', '#e3caa0'], ['B3', '#e8d3ad'], ['A2', '#eedcbb'], ['D2', '#f2e4c9'], ['B2', '#f5ebd7'], ['A1', '#f8f1e5'], ['B1', '#fcf8f1']];
function beforeAfter() {
  const fr = $('#baFrame'); if (!fr) return;
  const range = $('.ba-range', fr), row = $('#shadeRow'), name = $('#shadeName');
  row.innerHTML = SHADES.map(([n, c]) => `<li style="--c:${c}" title="${n}"></li>`).join('');
  const lis = [...row.children];
  const set = (v) => {
    fr.style.setProperty('--pos', v + '%');
    const k = Math.round((v / 100) * 7);
    lis.forEach((li, i) => li.classList.toggle('on', i === k));
    name.textContent = SHADES[k][0];
  };
  range.addEventListener('input', () => set(+range.value));
  range.addEventListener('pointerdown', () => fr.classList.add('drag'));
  addEventListener('pointerup', () => fr.classList.remove('drag'));
  set(50);
  const sweep = (keys, dur, done) => {
    const t0 = performance.now();
    const f = (now) => {
      const k = clamp((now - t0) / dur), seg = k * (keys.length - 1), i = Math.min(keys.length - 2, Math.floor(seg)), q = seg - i, e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      const v = keys[i] + (keys[i + 1] - keys[i]) * e; range.value = v; set(v);
      if (k < 1) requestAnimationFrame(f); else done && done();
    };
    requestAnimationFrame(f);
  };
  fr.sweep = sweep;
  if (!reduced && !reel) {
    let hinted = false;
    fr.addEventListener('enter', () => { if (hinted) return; hinted = true; setTimeout(() => sweep([50, 74, 34, 50], 1700), 500); });
    watch(fr);
  }
}

/* ---------- waffle of 100 visits ---------- */
function waffle() {
  const w = $('#waffle'); if (!w) return;
  const late = new Set([17, 38, 52, 71, 86, 99]);
  const tooth = 'M7.5 3C4.6 3 3 5.2 3 8.2c0 2.6 1 4.2 1.6 6.6.6 2.6 1 6.2 2.9 6.2 1.7 0 1.9-4.6 4.5-4.6s2.8 4.6 4.5 4.6c1.9 0 2.3-3.6 2.9-6.2.6-2.4 1.6-4 1.6-6.6C21 5.2 19.4 3 16.5 3c-1.9 0-2.8 1.1-4.5 1.1S9.4 3 7.5 3z';
  w.innerHTML = Array.from({ length: 100 }, (_, i) => `<svg class="${late.has(i) ? 'late' : 'ok'}" viewBox="0 0 24 24" aria-hidden="true"><path d="${tooth}" style="--i:${(i % 10) + Math.floor(i / 10) * 2}"/></svg>`).join('');
  watch(w);
}

/* ---------- team, reviews, faq ---------- */
function lists() {
  const team = $('#teamRow');
  if (team) {
    team.innerHTML = dentists.map((d, i) => `<a class="doc" href="about.html#${d.id}">
      <span class="doc-ph ph reveal" style="--rd:${i * 90}ms"><img src="${U(d.img, 700)}" alt="${esc(d.alt)}" decoding="async" width="700" height="875"><span class="langs">${d.langs.map((l) => `<span>${l}</span>`).join('')}</span></span>
      <h3>${d.name}</h3><p>${esc(d.role)}</p></a>`).join('');
    team.querySelectorAll('.reveal').forEach(watch);
  }
  const star = '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8z"/></svg>';
  const rl = $('#revList');
  if (rl) {
    rl.innerHTML = reviews.slice(0, 4).map((r) => `<figure class="rev" data-tilt><div class="stars" role="img" aria-label="5 out of 5 stars">${star.repeat(5)}</div><blockquote>“${esc(r.text)}”</blockquote><figcaption class="who"><img src="${U(r.img, 120, '&h=120')}" alt="" width="46" height="46" loading="lazy"><span><b>${esc(r.name)}</b><small>${esc(r.ctx)}</small></span></figcaption></figure>`).join('');
  }
  const fl = $('#faqList');
  if (fl) fl.innerHTML = faqs.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q)}<i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('');
}

/* ---------- hero depth + pause when off screen ---------- */
function heroDepth() {
  const hero = $('.hero'); if (!hero) return;
  new IntersectionObserver(([e]) => hero.classList.toggle('paused', !e.isIntersecting)).observe(hero);
  document.addEventListener('visibilitychange', () => hero.classList.toggle('paused', document.hidden));
  if (reduced) return;
  const els = [...hero.querySelectorAll('[data-depth]')];
  let raf = 0;
  const upd = () => { raf = 0; const y = Math.min(scrollY, innerHeight * 1.2); els.forEach((el) => { el.style.translate = `0 ${(-y * +el.dataset.depth * 2.2).toFixed(1)}px`; }); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
}

/* ---------- reel mode: an unattended 16 second tour for screen recording ---------- */
function tour() {
  document.documentElement.style.scrollBehavior = 'auto';
  scrollTo(0, 0);
  const ease = (q) => (q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2);
  const glide = (to, dur, fn = ease) => new Promise((res) => { const from = scrollY, t0 = performance.now(); const f = (now) => { const k = clamp((now - t0) / dur); scrollTo(0, from + (to - from) * fn(k)); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const top = (sel, off = 0) => $(sel).getBoundingClientRect().top + scrollY + off;
  (async () => {
    await wait(2300);
    await glide(top('#treatments-list', -40), 1300); await wait(450);
    const seq = $('.seq');
    await glide(top('.seq'), 1000);
    await glide(top('.seq') + seq.offsetHeight - innerHeight, 5600, (q) => q < .08 ? ease(q / .16) * .08 : q); await wait(400);
    const fr = $('#baFrame');
    await glide(top('#whitening', -(innerHeight - $('#whitening .ba-grid').offsetHeight) / 2 + 30), 1200);
    await new Promise((r) => fr.sweep([50, 88, 18, 62], 1900, r));
    await glide(top('.ontime', -60), 1200); await wait(1200);
  })();
}

init(); quickBook(); rows(); sequence(); beforeAfter(); waffle(); lists(); heroDepth();
magnetic(); skeletons(); tilt();
if (reel) addEventListener('load', () => setTimeout(tour, 50), { once: true });
