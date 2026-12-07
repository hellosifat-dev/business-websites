// Home: intro, live ECG hero, the scroll-driven class graph, kinetic reps, results, reel mode.
import { $, $$, clamp, lerp, esc, reduce, fine, isReel, store, wireForm, toast, tilt, magnetic, pulsePath } from './site.js';
import { programs, coaches, stories, plans, timetable, zones, session, sessionCurve, squatCurve, img, srcset, days, dayNames } from './data.js';

const MAXHR = 190;
const zoneOf = (bpm) => { const p = (bpm / MAXHR) * 100; return p < 60 ? 0 : p < 70 ? 1 : p < 80 ? 2 : p < 90 ? 3 : 4; };
const zc = zones.map((z) => z.color);
const arrow = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M2 9h13M10 4l5 5-5 5"/></svg>';

/* ================= intro ================= */
const hero = $('.hero');
const INTRO_MS = 2300;
const t0 = performance.now();
if (reduce) { hero.classList.add('done'); document.body.classList.add('intro-done'); }
else {
  document.body.classList.add('intro-on');
  hero.classList.add('play');
  setTimeout(() => { hero.classList.add('done'); document.body.classList.add('intro-done'); }, INTRO_MS);
  // parallax fallback for browsers without scroll timelines
  if (!CSS.supports('animation-timeline: scroll()')) {
    const im = $('.hero-img img');
    addEventListener('scroll', () => { if (hero.classList.contains('done') && scrollY < innerHeight) im.style.transform = `translateY(${scrollY * 0.14}px) scale(${1 + scrollY / innerHeight * 0.06})`; }, { passive: true });
  }
}

/* ================= ECG hero canvas ================= */
const ecg = (() => {
  const cv = $('#ecg');
  const ctx = cv.getContext('2d');
  const bpmEl = $('#bpm'), zEl = $('#hrZone'), heart = $('.hr-top svg'), bars = $$('#zbar i');
  const STEP = 1.5;
  let W = 0, H = 0, cols = 0, ys, zs, valid, pen = 0, penX = 0, phase = -0.69, bpm = 400 / 3, target = 138, shown = 138, running = false, visible = true, last = 0;
  let speedEMA = 0, lastPX = null, lastPY = null, lastBeatFrac = 0;
  const g = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
  const wave = (t) => 0.07 * g(t, 0.12, 0.03) - 0.13 * g(t, 0.27, 0.012) + 1.0 * g(t, 0.31, 0.02) - 0.3 * g(t, 0.35, 0.016) + 0.2 * g(t, 0.56, 0.055);

  function size() {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / STEP) + 1;
    ys = new Float32Array(cols); zs = new Uint8Array(cols); valid = new Uint8Array(cols);
    pen = 0; penX = 0;
    if (reduce) staticTrace();
  }
  function staticTrace() {
    let ph = 0;
    for (let i = 0; i < cols; i++) { ph += (STEP / (W / 4.2)) * (138 / 60); ys[i] = wave(ph % 1); zs[i] = 2; valid[i] = 1; }
    pen = cols - 1; draw(true);
  }
  function step(dt, now) {
    const intro = now - t0 < INTRO_MS + 300 && !reduce;
    const speed = intro ? W / 1.9 : W / (innerWidth < 760 ? 3 : 4.4);
    // heart-rate model: cursor speed pushes the target up, it settles back down
    speedEMA *= Math.exp(-dt * 1.6);
    const idle = 138 + Math.sin(now / 4000) * 10;
    const reelBoost = isReel && now - t0 > INTRO_MS ? Math.min(1, (now - t0 - INTRO_MS) / 2600) * 34 : 0;
    target = intro ? 400 / 3 : clamp(idle + Math.min(48, speedEMA * 0.045) + reelBoost, 100, 188);
    bpm = intro ? 400 / 3 : lerp(bpm, target, 1 - Math.exp(-dt * 0.9));
    const amp = intro ? clamp((now - t0 - 260) / 120) * 1.15 : 1;
    let dist = speed * dt;
    const zoneNow = zoneOf(bpm);
    while (dist > 0) {
      const d = Math.min(dist, STEP);
      dist -= d; penX += d;
      const prev = phase % 1;
      phase += (d / speed) * (bpm / 60);
      const fr = ((phase % 1) + 1) % 1;
      if ((prev + 1) % 1 < 0.31 && fr >= 0.31 && amp > 0.5) onBeat();
      if (penX >= STEP) {
        penX -= STEP;
        pen = (pen + 1) % cols;
        ys[pen] = wave(fr) * amp; zs[pen] = zoneNow; valid[pen] = 1;
        const gap = Math.round(46 / STEP);
        for (let k = 1; k <= gap; k++) valid[(pen + k) % cols] = 0;
      }
    }
  }
  function onBeat() {
    shown = Math.round(bpm + (Math.random() - 0.5) * 3);
    bpmEl.textContent = shown;
    const z = zoneOf(shown);
    bpmEl.style.setProperty('--hz', zc[z]);
    zEl.textContent = `Zone ${z + 1}, ${zones[z].name.toLowerCase()}`;
    bars.forEach((b, i) => { b.classList.toggle('on', i <= z); b.classList.toggle('cur', i === z); });
    heart.classList.add('beat'); setTimeout(() => heart.classList.remove('beat'), 90);
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const mid = H * 0.56, amp = H * 0.42;
    const chunk = 10;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const pass of [0, 1]) {
      for (let s = 0; s < cols; s += chunk) {
        let started = false;
        const age = ((pen - s + cols) % cols) / cols;
        const alpha = pass ? 1 - age * 0.82 : (1 - age) * 0.26;
        if (alpha <= 0.02) continue;
        ctx.beginPath();
        for (let i = s; i <= Math.min(cols - 1, s + chunk); i++) {
          if (!valid[i]) { started = false; continue; }
          const x = i * STEP, y = mid - ys[i] * amp;
          if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = zc[zs[s]];
        ctx.globalAlpha = alpha;
        ctx.lineWidth = pass ? 2.6 : 11;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    if (valid[pen] && !reduce) {
      const x = pen * STEP, y = mid - ys[pen] * amp;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, 26);
      grad.addColorStop(0, 'rgba(243,243,238,.55)'); grad.addColorStop(1, 'rgba(243,243,238,0)');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F3F3EE'; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    step(dt, now); draw();
    requestAnimationFrame(frame);
  }
  const start = () => { if (running || reduce || !visible || document.hidden) return; running = true; last = performance.now(); requestAnimationFrame(frame); };
  const stop = () => { running = false; };
  size();
  addEventListener('resize', () => { size(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(cv);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  if (fine) addEventListener('pointermove', (e) => {
    if (lastPX !== null) speedEMA = Math.max(speedEMA, Math.hypot(e.clientX - lastPX, e.clientY - lastPY) * 60);
    lastPX = e.clientX; lastPY = e.clientY;
  }, { passive: true });
  else hero.addEventListener('touchmove', () => (speedEMA = 900), { passive: true });
  start();
  if (reduce) onBeat();
})();

/* ================= tickers ================= */
const glyph = `<svg viewBox="0 0 44 28"><path d="${pulsePath}"/></svg>`;
$$('.track').forEach((t) => { const s = t.dataset.words.split('|').map((w) => `<span class="x">${esc(w)}${glyph}</span>`).join(''); t.innerHTML = s + s; });
const tk = $('.tickers');
new IntersectionObserver(([e]) => tk.classList.toggle('paused', !e.isIntersecting)).observe(tk);

/* ================= programs ================= */
$('#progGrid').innerHTML = programs.map((p) => `
  <a class="prog tilt" href="classes.html?program=${p.id}" style="--c:${p.color}">
    <img srcset="${srcset(p.photo, [480, 800, 1100])}" sizes="(max-width: 1100px) 78vw, 19vw" src="${img(p.photo, 800)}" alt="${esc(p.alt)}" loading="lazy" decoding="async">
    <span class="tag"><i></i>${p.perWeek} classes a week</span>
    <div class="prog-b"><h3 class="x">${p.name}</h3><p>${p.line}</p><span class="meta"><span class="chip">${p.length}</span><span class="chip">${p.level}</span></span></div>
    <span class="bar"></span>
  </a>`).join('');
tilt();

/* ================= pinned scenes: one loop, smoothed progress ================= */
const scenes = [];
function pinned(el, render) {
  const s = { el, render, target: 0, cur: 0, active: false };
  const measure = () => { const r = el.getBoundingClientRect(); s.target = clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  s.measure = measure;
  scenes.push(s);
  new IntersectionObserver(([e]) => { s.active = e.isIntersecting; if (s.active) kick(); }, { rootMargin: '10% 0px' }).observe(el);
  measure(); s.cur = s.target; render(reduce ? 1 : s.cur);
  return s;
}
let looping = false, lastT = 0;
function kick() { if (!looping && !reduce) { looping = true; lastT = performance.now(); requestAnimationFrame(loop); } }
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  let any = false;
  for (const s of scenes) {
    if (!s.active) continue;
    any = true;
    s.measure();
    const k = 1 - Math.exp(-dt * 9);
    const next = Math.abs(s.target - s.cur) < 0.0004 ? s.target : lerp(s.cur, s.target, k);
    if (next !== s.cur || !s.drawn) { s.cur = next; s.render(next); s.drawn = true; }
  }
  if (any && !document.hidden) requestAnimationFrame(loop); else looping = false;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

/* ================= session graph ================= */
const sessionScene = (() => {
  const svg = $('#sessionSvg');
  const curve = sessionCurve();
  const n = curve.length - 1;
  const NS = 'http://www.w3.org/2000/svg';
  const phaseColor = [1, 2, 3, 4, 0];
  // cumulative calories and time-in-zone
  const kc = [0]; const tz = [[0, 0, 0, 0, 0]];
  curve.forEach(([, p], i) => {
    if (!i) return;
    kc.push(kc[i - 1] + (p / 100) ** 3 * 2.3);
    const row = tz[i - 1].slice(); row[zoneOf((p / 100) * MAXHR)]++; tz.push(row);
  });
  const kScale = 560 / kc[n];
  let geo = null;
  const tiz = $('#tiz');
  tiz.innerHTML = zones.map((z, i) => `<div style="--c:${z.color}"><b>Z${i + 1} <span>${z.name}</span></b><i></i><em class="tnum" style="font-style:normal">0:00</em></div>`).join('');
  const tizBars = $$('i', tiz), tizTxt = $$('em', tiz);

  function build() {
    const r = svg.getBoundingClientRect();
    const w = Math.max(300, r.width), h = Math.max(200, r.height);
    const L = 0, R = w - (innerWidth < 760 ? 34 : 70), T = 34, B = h - 30;
    const x = (m) => L + (m / session.minutes) * (R - L);
    const y = (p) => B - ((p - 45) / 55) * (B - T);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    let out = `<defs><linearGradient id="sGrad" gradientUnits="userSpaceOnUse" x1="0" y1="${y(45)}" x2="0" y2="${y(100)}">`;
    zones.forEach((z) => { out += `<stop offset="${(z.pct[0] - 45) / 55}" stop-color="${z.color}"/><stop offset="${(z.pct[1] - 45) / 55}" stop-color="${z.color}"/>`; });
    out += `</linearGradient><clipPath id="sClip"><rect id="sClipR" x="0" y="0" width="0" height="${h}"/></clipPath></defs>`;
    zones.forEach((z, i) => {
      const y0 = y(i === 0 ? 45 : z.pct[0]), y1 = y(z.pct[1]);
      out += `<rect class="s-band" x="${L}" y="${y1}" width="${R - L}" height="${y0 - y1}" fill="${z.color}"/>`;
      out += `<line class="s-bandline" x1="${L}" x2="${R}" y1="${y1}" y2="${y1}"/>`;
      out += `<text class="s-zl" data-z="${i}" x="${R + 10}" y="${(y0 + y1) / 2 + 5}">Z${i + 1}</text>`;
    });
    for (let m = 0; m <= 50; m += 10) out += `<line class="s-grid" x1="${x(m)}" x2="${x(m)}" y1="${T}" y2="${B}"/><text class="s-tl" x="${x(m) + (m === 50 ? -24 : 4)}" y="${B + 22}">${m}:00</text>`;
    session.phases.forEach((p, i) => {
      out += `<line class="s-pmark" x1="${x(p.from)}" x2="${x(p.from)}" y1="${T - 26}" y2="${T}"/>`;
      if (innerWidth > 760 || i % 2 === 0) out += `<text class="s-phase" data-p="${i}" x="${x(p.from) + 6}" y="${T - 12}">${p.name}</text>`;
    });
    const d = curve.map(([m, p], i) => `${i ? 'L' : 'M'}${x(m).toFixed(1)} ${y(p).toFixed(1)}`).join('');
    out += `<path class="s-ghost" d="${d}"/>`;
    out += `<g clip-path="url(#sClip)"><path class="s-glow" stroke="url(#sGrad)" d="${d}"/><path class="s-line" stroke="url(#sGrad)" d="${d}"/></g>`;
    out += `<circle class="s-ring" id="sRing" r="9" cx="0" cy="0"/><circle class="s-head" id="sHead" r="6" cx="0" cy="0"/>`;
    svg.innerHTML = out;
    geo = { x, y, clip: $('#sClipR', svg), head: $('#sHead', svg), ring: $('#sRing', svg), zl: $$('.s-zl', svg), ph: $$('.s-phase', svg) };
  }
  let lastPhase = -1, lastZone = -1;
  const nameEl = $('#phaseName'), textEl = $('#phaseText'), minEl = $('#sMin'), bpmEl = $('#sBpm'), kEl = $('#sKcal');
  const copy = $('.session-copy');
  function render(raw) {
    if (!geo) build();
    const p = clamp((raw - 0.03) / 0.92);
    const f = p * n, i = Math.floor(f), t = f - i;
    const m = p * session.minutes;
    const pct = i >= n ? curve[n][1] : lerp(curve[i][1], curve[i + 1][1], t);
    const cx = geo.x(m), cy = geo.y(pct);
    geo.clip.setAttribute('width', cx);
    geo.head.setAttribute('cx', cx); geo.head.setAttribute('cy', cy);
    geo.ring.setAttribute('cx', cx); geo.ring.setAttribute('cy', cy);
    const bpm = Math.round((pct / 100) * MAXHR);
    const z = zoneOf(bpm);
    const mm = Math.floor(m), ss = Math.floor((m - mm) * 60);
    minEl.textContent = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    bpmEl.textContent = bpm;
    kEl.textContent = Math.round(kc[Math.min(n, i)] * kScale);
    if (z !== lastZone) { geo.zl.forEach((e, k) => e.classList.toggle('on', k === z)); geo.head.style.fill = zc[z]; lastZone = z; }
    const ph = session.phases.findIndex((q) => m < q.to) === -1 ? 4 : session.phases.findIndex((q) => m < q.to);
    if (ph !== lastPhase) {
      lastPhase = ph;
      nameEl.textContent = session.phases[ph].name;
      textEl.textContent = session.phases[ph].text;
      copy.style.setProperty('--pc', zc[phaseColor[ph]]);
      nameEl.classList.remove('swap'); void nameEl.offsetWidth; if (!reduce) nameEl.classList.add('swap');
      geo.ph.forEach((e) => e.classList.toggle('on', +e.dataset.p === ph));
    }
    const row = tz[Math.min(n, i)];
    row.forEach((c, k) => {
      tizBars[k].style.setProperty('--w', (c / (n * 0.42)).toFixed(3));
      const sec = c * 10; tizTxt[k].textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    });
  }
  addEventListener('resize', () => { build(); render(s.cur); });
  const s = pinned($('#session'), render);
  return s;
})();

/* ================= kinetic reps ================= */
(() => {
  const el = $('#last-rep');
  const lines = $$('.rl', el), repN = $('#repN'), pin = $('.reps-pin', el);
  pinned(el, (raw) => {
    let count = 1;
    lines.forEach((ln, i) => {
      const f = clamp((raw * 4.4 - i * 1.02 - 0.12) / 0.95);
      ln.style.setProperty('--f', f.toFixed(4));
      if (f > 0.02) count = i + 1;
    });
    repN.textContent = count;
    const lastF = clamp((raw * 4.4 - 3 * 1.02 - 0.12) / 0.95);
    pin.style.setProperty('--flash', (lastF > 0.98 ? 1 - clamp((raw - 0.92) / 0.08) * 0.5 : lastF * 0.3).toFixed(3));
  });
})();

/* ================= results: counters + squat chart ================= */
function countUp(el) {
  const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
  if (reduce) { el.textContent = end.toFixed(dec); return; }
  const t1 = performance.now();
  const tick = (now) => { const k = Math.min(1, (now - t1) / 1400), e = 1 - Math.pow(1 - k, 4); el.textContent = (end * e).toFixed(dec); if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
const once = (els, fn, margin = '0px 0px -15% 0px') => { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } }), { rootMargin: margin }); els.forEach((e) => io.observe(e)); };
once($$('[data-count]'), countUp);

(() => {
  const svg = $('#squatSvg');
  const w = 640, h = 340, L = 44, R = 620, T = 20, B = 300;
  const x = (i) => L + (i / 12) * (R - L), y = (v) => B - ((v - 40) / 50) * (B - T);
  let o = `<defs><linearGradient id="qFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6FF00" stop-opacity=".28"/><stop offset="1" stop-color="#E6FF00" stop-opacity="0"/></linearGradient></defs>`;
  for (let v = 40; v <= 90; v += 10) o += `<line class="q-grid" x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}"/><text class="q-lab" x="0" y="${y(v) + 5}">${v}</text>`;
  [0, 6, 12].forEach((wk) => (o += `<text class="q-lab" x="${x(wk) - (wk === 12 ? 40 : wk ? 22 : 0)}" y="${h - 12}">${wk ? 'Week ' + wk : 'Day one'}</text>`));
  const pts = squatCurve.map((v, i) => [x(i), y(v)]);
  const d = pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join('');
  o += `<path class="q-area" d="${d}L${R} ${B}L${L} ${B}Z"/>`;
  o += `<path class="q-line" id="qLine" d="${d}"/>`;
  pts.forEach(([a, b], i) => { if (i % 2 === 0 || i === 12) o += `<circle class="q-dot" style="--i:${i}" cx="${a}" cy="${b}" r="${i % 6 === 0 ? 7 : 4.5}"/>`; });
  const [ex, ey] = pts[12];
  o += `<rect class="q-pill" x="${ex - 92}" y="${ey - 46}" width="84" height="30" rx="4"/><text class="q-test q-pilltext" x="${ex - 82}" y="${ey - 26}">+27 kg</text>`;
  svg.innerHTML = o;
  const line = $('#qLine', svg); svg.parentElement.style.setProperty('--len', line.getTotalLength().toFixed(0));
  if (reduce) svg.parentElement.classList.add('in'); else once([svg.parentElement], (f) => f.classList.add('in'), '0px 0px -25% 0px');
})();

/* ================= up next ================= */
(() => {
  const now = new Date();
  const di = (now.getDay() + 6) % 7, mins = now.getHours() * 60 + now.getMinutes();
  const booked = store.get('bookings', []);
  const ordered = [];
  for (let k = 0; k < 7 && ordered.length < 4; k++) {
    const d = (di + k) % 7;
    timetable.filter((c) => c.dayIndex === d).sort((a, b) => a.time.localeCompare(b.time)).forEach((c) => {
      const [hh, mm] = c.time.split(':').map(Number);
      if (k === 0 && hh * 60 + mm < mins) return;
      if (ordered.length < 4) ordered.push({ ...c, k });
    });
  }
  const label = (k, d) => (k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : dayNames[d]);
  const prog = Object.fromEntries(programs.map((p) => [p.id, p]));
  const co = Object.fromEntries(coaches.map((c) => [c.id, c]));
  $('#nextList').innerHTML = ordered.map((c) => {
    const left = 14 - c.booked, mine = booked.includes(c.id);
    return `<li class="next" style="--c:${prog[c.program].color};--fill:${(c.booked / 14).toFixed(2)}">
      <p class="next-t x tnum">${c.time}<small>${label(c.k, c.dayIndex)}</small></p>
      <p class="next-n x">${c.name}<small><span class="dot"></span>${prog[c.program].name}, ${c.min} min</small></p>
      <p class="next-c"><b>${co[c.coach].name}</b>${left ? left + ' of 14 spots left' : 'Full, waitlist open'}</p>
      <p class="cap"><span>${c.booked} booked</span><i></i></p>
      <a class="btn ${mine ? 'btn-volt' : 'btn-line'} btn-sm" href="classes.html?day=${c.day}#${c.id}">${mine ? 'Booked' : left ? 'Book spot' : 'Join waitlist'}</a>
    </li>`;
  }).join('');
})();

/* ================= coaches ================= */
$('#coachRow').innerHTML = coaches.map((c) => `
  <a class="c-card" href="coach.html?id=${c.id}">
    <span class="c-ph"><img src="${img(c.photo, 700)}" srcset="${srcset(c.photo, [400, 700, 1000])}" sizes="(max-width: 760px) 45vw, (max-width: 1280px) 30vw, 15vw" alt="${esc(c.alt)}" loading="lazy" decoding="async" style="view-transition-name: coach-${c.id}">
      <span class="c-yrs"><span><b>${c.years}</b>years</span></span><span class="c-hook">${c.hook}</span></span>
    <h3 class="x">${c.name}</h3><p>${c.role}</p>
  </a>`).join('') ;
$('#coachRow').insertAdjacentHTML('afterend', `<a class="btn btn-line c-all" href="coaches.html">Meet every coach ${arrow}</a>`);

/* ================= voices ================= */
$('#voiceGrid').innerHTML = stories.slice(1).map((s) => `
  <figure class="voice"><blockquote>&ldquo;${esc(s.quote)}&rdquo;</blockquote>
    <figcaption class="meta"><span><b>${s.name}</b>${s.since}, ${s.program}</span><span class="res">${s.result.map((r) => `<span class="chip">${r}</span>`).join('')}</span></figcaption></figure>`).join('');

/* ================= plans ================= */
const planGrid = $('#planGrid');
let bill = store.get('bill', 'm');
function drawPlans(animate) {
  planGrid.innerHTML = plans.map((p) => {
    const v = String(p[bill]);
    return `<article class="pt${p.hot ? ' hot' : ''}">
      <h3 class="x">${p.name}</h3>${p.hot ? '<span class="badge">Most picked</span>' : ''}
      <p class="price"><b class="x tnum${animate ? ' roll' : ''}" aria-label="$${v}">${['$', ...v].map((ch, i) => `<span style="--i:${i}" aria-hidden="true">${ch}</span>`).join('')}</b><span>/ month</span></p>
      <p class="note">${bill === 'm' ? 'Billed monthly' : `$${(p.y * 12).toLocaleString('en-US')} billed yearly`}</p>
      <p>${p.blurb}</p>
      <a class="btn ${p.hot ? 'btn-volt magnetic' : 'btn-line'}" href="membership.html?plan=${p.id}#signup">${p.cta} ${arrow}</a>
    </article>`;
  }).join('');
  magnetic(planGrid);
}
const billBox = $('.bill');
function placeBill() {
  const on = $('button.on', billBox);
  billBox.style.setProperty('--bw', on.offsetWidth + 'px');
  billBox.style.setProperty('--bx', on.offsetLeft - 5 + 'px');
}
$$('button', billBox).forEach((b) => {
  b.classList.toggle('on', b.dataset.b === bill); b.setAttribute('aria-pressed', String(b.dataset.b === bill));
  b.addEventListener('click', () => {
    if (bill === b.dataset.b) return;
    bill = b.dataset.b; store.set('bill', bill);
    $$('button', billBox).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    placeBill(); drawPlans(!reduce);
  });
});
drawPlans(false);
document.fonts?.ready.then(placeBill); placeBill();
addEventListener('resize', placeBill);

/* ================= trial form ================= */
const trial = $('form[data-form="trial"]');
wireForm(trial, (f) => {
  f.classList.add('sent');
  const b = $('button[type="submit"]', f); b.disabled = true; b.textContent = 'Claimed';
  store.set('trial', { name: f.name.value.trim(), program: f.program.value });
  toast(`Claimed. See you soon, ${f.name.value.trim()}.`);
});

/* ================= reel mode: an unattended, eased tour for screen recording ================= */
if (isReel) {
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  const glide = (to, ms, fn = ease) => new Promise((res) => {
    const from = scrollY, t1 = performance.now();
    const f = (now) => { const k = Math.min(1, (now - t1) / ms); scrollTo(0, from + (to - from) * fn(k)); k < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  document.documentElement.style.scrollBehavior = 'auto';
  scrollTo(0, 0);
  (async () => {
    await wait(reduce ? 400 : INTRO_MS + 1100);
    await glide(top($('#programs')) - 24, 1300);
    await wait(700);
    const ses = $('#session');
    await glide(top(ses), 1000);
    await glide(top(ses) + ses.offsetHeight - innerHeight, 4600, (t) => 0.5 - Math.cos(Math.PI * t) / 2);
    await wait(500);
    const reps = $('#last-rep');
    await glide(top(reps) + reps.offsetHeight - innerHeight, 3100);
    await wait(500);
    await glide(top($('#results')) - 10, 1300);
    await wait(900);
    document.documentElement.classList.add('reel-done');
  })();
}
