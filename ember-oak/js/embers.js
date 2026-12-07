// Generative embers and smoke on a 2D canvas. The cursor acts as a draft:
// it pushes smoke aside, swirls the embers and throws fresh sparks when moved quickly.
import { reduced, visibleLoop, clamp } from './core.js';

function sprite(size, stops) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => grd.addColorStop(o, col));
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  return c;
}

export function embers(canvas, opts = {}) {
  const host = opts.host || canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const small = innerWidth < 700;
  const dpr = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5);
  const MAX = Math.round((opts.density || 1) * (small ? 70 : 150));
  const SMOKE = opts.smoke ?? (small ? 10 : 18);
  let W = 0, H = 0;

  const S_HOT = sprite(64, [[0, 'rgba(255,240,200,1)'], [.18, 'rgba(255,200,120,.9)'], [.45, 'rgba(255,130,50,.35)'], [1, 'rgba(255,90,20,0)']]);
  const S_EMB = sprite(64, [[0, 'rgba(255,190,110,1)'], [.2, 'rgba(255,120,45,.8)'], [.5, 'rgba(230,80,20,.25)'], [1, 'rgba(200,50,10,0)']]);
  const S_SMK = sprite(128, [[0, 'rgba(120,104,92,.55)'], [.5, 'rgba(80,68,60,.25)'], [1, 'rgba(60,50,44,0)']]);
  const S_GLOW = sprite(256, [[0, 'rgba(255,140,60,.55)'], [.4, 'rgba(232,103,42,.18)'], [1, 'rgba(232,103,42,0)']]);

  const sparks = [], smoke = [];
  const ptr = { x: -9999, y: -9999, vx: 0, vy: 0, px: 0, py: 0, active: false, heat: 0 };

  function resize() {
    const r = host.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnSpark(x, y, vx = 0, vy = 0, hot = false) {
    if (sparks.length >= MAX * 1.4) return;
    sparks.push({
      x, y, px: x, py: y,
      vx: vx + (Math.random() - .5) * .6,
      vy: vy - (0.6 + Math.random() * 1.4),
      life: 0, max: 140 + Math.random() * 260,
      size: (hot ? 1.4 : 0.8) + Math.random() * 1.8,
      seed: Math.random() * 1000,
      flick: Math.random() * Math.PI * 2,
    });
  }
  function spawnFromBed() {
    // the coal bed sits along the bottom; more embers rise right of centre where the fire is
    const u = Math.random();
    const x = u < .65 ? W * (.35 + Math.random() * .6) : Math.random() * W;
    spawnSpark(x, H + 10 - Math.random() * H * .12);
  }
  function spawnSmoke(initial) {
    smoke.push({
      x: W * (.25 + Math.random() * .75), y: initial ? H * (.3 + Math.random() * .8) : H + 60,
      vx: (Math.random() - .5) * .2, vy: -(.25 + Math.random() * .35),
      r: 90 + Math.random() * 140, life: initial ? Math.random() * 600 : 0, max: 700 + Math.random() * 500,
      seed: Math.random() * 1000,
    });
  }

  function step(t) {
    // pointer decay
    ptr.heat = clamp(ptr.heat * .96 + Math.hypot(ptr.vx, ptr.vy) * .004, 0, 1);
    const fast = Math.hypot(ptr.vx, ptr.vy);
    if (ptr.active && fast > 6) {
      const n = Math.min(4, fast / 10);
      for (let i = 0; i < n; i++) spawnSpark(ptr.x, ptr.y, ptr.vx * .12, ptr.vy * .12 - .4, true);
    }
    ptr.vx *= .8; ptr.vy *= .8;

    // keep the bed supplied
    if (sparks.length < MAX && Math.random() < .9) spawnFromBed();
    if (sparks.length < MAX * .6) spawnFromBed();
    while (smoke.length < SMOKE) spawnSmoke(false);

    const R = 180, R2 = R * R;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.px = p.x; p.py = p.y;
      p.life++;
      // drift: layered sines give a cheap curl-like wander
      const n = Math.sin(p.y * .011 + t * .0011 + p.seed) + Math.sin(p.x * .007 - t * .0007 + p.seed * .5) * .6;
      p.vx += n * .028;
      p.vy -= .012;
      const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
      if (d2 < R2) {
        const d = Math.sqrt(d2) || 1, f = (1 - d / R);
        // push out and swirl around the cursor, plus ride the cursor's draft
        p.vx += (dx / d) * f * .55 + (-dy / d) * f * .35 + ptr.vx * f * .05;
        p.vy += (dy / d) * f * .55 + (dx / d) * f * .35 + ptr.vy * f * .05;
      }
      p.vx *= .982; p.vy *= .985;
      p.x += p.vx; p.y += p.vy;
      if (p.life > p.max || p.y < -40 || p.x < -60 || p.x > W + 60) sparks.splice(i, 1);
    }
    for (let i = smoke.length - 1; i >= 0; i--) {
      const s = smoke[i];
      s.life++;
      s.vx += Math.sin(s.y * .004 + t * .0004 + s.seed) * .006;
      const dx = s.x - ptr.x, dy = s.y - ptr.y, d2 = dx * dx + dy * dy, RR = 260;
      if (d2 < RR * RR) { const d = Math.sqrt(d2) || 1, f = 1 - d / RR; s.vx += (dx / d) * f * .12; s.vy += (dy / d) * f * .08; }
      s.vx *= .99; s.vy = s.vy * .995 - .002;
      s.x += s.vx; s.y += s.vy; s.r += .18;
      if (s.life > s.max || s.y < -s.r) smoke.splice(i, 1);
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    // smoke
    ctx.globalCompositeOperation = 'source-over';
    for (const s of smoke) {
      const a = Math.sin(Math.PI * clamp(s.life / s.max)) * .5;
      ctx.globalAlpha = a;
      ctx.drawImage(S_SMK, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    }
    ctx.globalCompositeOperation = 'lighter';
    // breathing coal bed
    const breathe = .55 + Math.sin(t * .0021) * .12 + Math.sin(t * .0057) * .08;
    ctx.globalAlpha = breathe * .55;
    ctx.drawImage(S_GLOW, W * .45, H - W * .2, W * .6, W * .4);
    // cursor heat
    if (ptr.active) {
      ctx.globalAlpha = .25 + ptr.heat * .5;
      const g = 200 + ptr.heat * 140;
      ctx.drawImage(S_GLOW, ptr.x - g, ptr.y - g, g * 2, g * 2);
    }
    // embers: glow sprite plus a short bright streak for motion blur
    for (const p of sparks) {
      const k = p.life / p.max;
      const fade = k < .08 ? k / .08 : 1 - Math.pow((k - .08) / .92, 1.6);
      const fl = .75 + Math.sin(p.flick + p.life * .3) * .25;
      const a = clamp(fade * fl);
      const sz = p.size * (6 + (1 - k) * 4);
      ctx.globalAlpha = a * .9;
      ctx.drawImage(k < .35 ? S_HOT : S_EMB, p.x - sz / 2, p.y - sz / 2, sz, sz);
      ctx.globalAlpha = a;
      ctx.strokeStyle = k < .3 ? '#fff1d6' : k < .6 ? '#ffb46a' : '#e8672a';
      ctx.lineWidth = Math.max(.6, p.size * .7);
      ctx.beginPath(); ctx.moveTo(p.px - p.vx * 1.5, p.py - p.vy * 1.5); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function setPointer(x, y) {
    if (ptr.active) { ptr.vx = x - ptr.x; ptr.vy = y - ptr.y; }
    ptr.x = x; ptr.y = y; ptr.active = true;
  }
  function leave() { ptr.active = false; ptr.x = ptr.y = -9999; }

  resize();
  addEventListener('resize', resize);
  for (let i = 0; i < SMOKE; i++) spawnSmoke(true);
  // pre-warm so the first frame is already full
  for (let i = 0; i < 260; i++) step(i * 16);

  const onMove = (e) => { const r = canvas.getBoundingClientRect(); setPointer(e.clientX - r.left, e.clientY - r.top); };
  if (!opts.noPointer) {
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', leave);
  }

  if (reduced) { draw(0); return { setPointer() {}, leave() {}, burst() {} }; }
  let t = 0;
  visibleLoop(canvas, (now) => { t = now; step(now); draw(now); });

  return {
    setPointer, leave,
    burst(x, y, n = 40) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 5; spawnSpark(x, y, Math.cos(a) * s, Math.sin(a) * s - 1, true); } },
    get t() { return t; },
  };
}
