import { $, $$, DISHES, dish, house, reduced, REEL, clamp, money, word, order, addDish, toast, setCloth, clothBg, check, esc } from './core.js';
import { HOUSES, DAY, REVIEWS, feast } from './data.js';
import { createTable } from './table.js';

/* ---------- the table ---------- */
const canvas = $('#table'), hero = $('#top'), h1 = $('#wood-h1'), served = $('#served'), doing = $('.servedo');
let cur = 0, h1H = 160, h1Z = -.55, spun = false;
function paintServed(i) {
  const d = DISHES[i], h = house(d.house); cur = i;
  $('#sv-name').textContent = d.name; $('#sv-line').textContent = d.line; $('#sv-who').textContent = `Cooked by ${h.who} from number ${h.no}`;
  $('#sv-price').textContent = money(d.price); $('#sv-link').href = `dish.html?id=${d.id}`; setCloth(d);
  served.classList.toggle('long', d.name.length > 16); served.classList.remove('swap', 'away'); void served.offsetWidth; served.classList.add('swap'); $('#nogl').src = `img/${d.id}.webp`;
}
const T = createTable(canvas, {
  reduced,
  onServe: (i) => { if (T.S.mode === 'hero') paintServed(i); },
  onSpin: () => { if (!spun) { spun = true; $('#hint').textContent = 'Tap a plate to bring it round.'; } },
  onPick: (i) => { if (T.S.mode === 'hero') addFrom(i); },
  onFrame: (t) => {
    if (t.S.mode !== 'hero') return;
    const c = t.toScreen(0, .45, h1Z); h1.style.transform = `translate3d(${c.x.toFixed(1)}px,${(c.y - h1H / 2).toFixed(1)}px,0)`;
    served.classList.toggle('away', t.S.served < 0 && t.S.intro > .9);
  },
});
const measure = () => { h1H = h1.offsetHeight; h1Z = innerWidth / innerHeight > 1.05 ? -.55 : -.15; };
measure(); addEventListener('resize', measure); document.fonts?.ready.then(() => { measure(); T?.wake(); });
function addFrom(i) { const c = T ? T.toScreen(0, .3, T.SERVE.z) : { x: innerWidth / 2, y: innerHeight / 2 }, e = T ? T.toScreen(T.SERVE.r, .3, T.SERVE.z) : { x: c.x + 120 }; addDish(DISHES[i].id, { x: c.x, y: c.y, r: e.x - c.x }); }
$('#sv-add').addEventListener('click', () => addFrom(cur));
if (T) {
  T.start(0, reduced ? 0 : 1.9); T.bind(hero); T.bind($('#end')); T.bind($('#lay'));
  $('#prev').addEventListener('click', () => T.step(-1)); $('#next').addEventListener('click', () => T.step(1));
  const secs = [['top', 'hero'], ['lay', 'lay'], ['end', 'end']].map(([id, m]) => ({ el: $('#' + id), m, r: 0 }));
  const pickMode = () => {
    const b = secs.reduce((a, s) => s.r > a.r ? s : a, { r: 0 }); T.setVisible(b.r > 0);
    if (!b.m || b.m === T.S.mode) return; T.setMode(b.m); T.S.served = -1;
    if (b.m === 'end') T.goTo(DISHES.findIndex((d) => d.id === 'apple-tart')); if (b.m === 'lay') lay();
  };
  const io = new IntersectionObserver((es) => { es.forEach((e) => { secs.find((s) => s.el === e.target).r = e.isIntersecting ? e.intersectionRect.height : 0; }); pickMode(); }, { threshold: [0, .05, .15, .3, .5, .7, .9, 1] });
  secs.forEach((s) => io.observe(s.el));
  hero.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') T.step(-1); if (e.key === 'ArrowRight') T.step(1); });
} else {
  document.documentElement.classList.add('no-gl'); paintServed(0); let t = 0;
  const go = (k) => { t += k * 30; document.documentElement.style.setProperty('--turn', t + 'deg'); paintServed((cur + k + DISHES.length) % DISHES.length); };
  $('#prev').addEventListener('click', () => go(-1)); $('#next').addEventListener('click', () => go(1));
}

/* ---------- the street ---------- */
const WALL = ['#8FC3D9', '#F2D27A', '#E88F7A', '#B7CFA0', '#F0B7C4', '#D9C6A5', '#9FB4DD'], row = $('#row');
const doorway = (no, label, img = '') => `<div class="frame"><div class="inside">${img}</div><button class="door" type="button" aria-expanded="false" aria-label="Knock at number ${no}${label}"><b>${no}</b><span class="knk"></span><span class="box"></span></button></div><span class="step"></span>`;
const front = (h, i) => {
  const ds = DISHES.filter((d) => d.house === h.id), bg = `<i style="background:${clothBg(ds[0], 22)}"></i>`;
  return `<article class="hs" style="--wall:${WALL[i]};--door:${h.door}" data-h="${h.id}"><span class="chim"></span><span class="win l">${bg}${bg}</span><span class="win r">${bg}${bg}</span><span class="sill"></span><span class="bay">${bg}</span>
  <div class="note"><h3>${esc(h.who)}</h3><p>“${esc(h.quote)}”</p><p>Cooks on ${h.day.replace('Most', 'most')}. ${ds.map((d) => `<a href="dish.html?id=${d.id}">${esc(d.name)}</a>`).join(', ')}</p></div>
  ${doorway(h.no, ', ' + esc(h.who), `<img src="img/s/${ds[0].id}.webp" alt="" width="360" height="360" decoding="async">`)}</article>`;
};
const kitchen = `<article class="hs kitchen" style="--wall:#EFE3D0"><span class="chim"></span><p class="sign">Twelve Elbows</p><div class="shop"><a class="glass" href="book.html" aria-label="Number 16, our kitchen. Book a table"><img src="img/s/paella.webp" alt="" width="360" height="360" decoding="async"></a><a class="kbtn" href="book.html">Number 16. Come in</a></div><span class="awn"></span></article>`;
const yours = `<article class="hs yours" style="--wall:#CFC8DB;--door:#5A4AA8"><span class="chim"></span><span class="win l"></span><span class="win r"></span><span class="sill"></span><span class="bay"></span><div class="note"><h3>Nobody yet</h3><p>Number 20 has a good oven and no dish on our table. If you live nearby and cook one thing better than anyone, it could be yours.</p><p><a href="street.html#apply">Offer your dish</a></p></div>${doorway(20, '')}</article>`;
{ const f = HOUSES.map(front); f.splice(5, 0, kitchen); f.splice(7, 0, yours); row.innerHTML = f.join(''); }
const openDoor = (hs, o) => { $$('.hs.open', row).forEach((x) => { if (x !== hs) { x.classList.remove('open'); $('.door', x)?.setAttribute('aria-expanded', 'false'); } }); hs.classList.toggle('open', o); $('.door', hs).setAttribute('aria-expanded', o); };
let rowMoved = 0;
row.addEventListener('click', (e) => {
  const b = e.target.closest('.door'); if (!b || rowMoved > 8) return; const hs = b.closest('.hs'), o = !hs.classList.contains('open'); if (!o || reduced) return openDoor(hs, o);
  hs.classList.add('knock'); setTimeout(() => { hs.classList.remove('knock'); openDoor(hs, true); }, 340);
});
{ // push the street along with the mouse; fingers use normal scrolling
  let id = null, x0 = 0, s0 = 0, v = 0, lx = 0;
  row.addEventListener('pointerdown', (e) => { rowMoved = 0; if (e.pointerType !== 'mouse' || e.button) return; id = e.pointerId; x0 = lx = e.clientX; s0 = row.scrollLeft; v = 0; });
  addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; rowMoved = Math.max(rowMoved, Math.abs(e.clientX - x0)); if (rowMoved < 5) return; row.classList.add('drag'); v = v * .6 + (lx - e.clientX) * .4; lx = e.clientX; row.scrollLeft = s0 - (e.clientX - x0); });
  const up = (e) => { if (e.pointerId !== id) return; id = null; const glide = () => { if (id !== null) return; if (Math.abs(v) < .6) { row.classList.remove('drag'); return; } row.scrollLeft += v; v *= .94; requestAnimationFrame(glide); }; if (reduced) row.classList.remove('drag'); else glide(); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); row.addEventListener('dragstart', (e) => e.preventDefault());
  row.addEventListener('click', (e) => { if (rowMoved > 8) { e.preventDefault(); e.stopPropagation(); } }, true);
}

/* ---------- how many are you ---------- */
const range = $('#g-range'); range.value = order.count ? clamp(order.data.guests, 2, 12) : 6;
let plan = null;
function lay() {
  const n = +range.value, prefs = Object.fromEntries($$('.prefs input').map((i) => [i.name, i.checked])); plan = feast(n, prefs);
  $('#g-n').textContent = n; $('#g-elbows').textContent = `That makes ${word(n * 2)} elbows${n === 6 ? ', exactly right' : n > 6 ? '. We will squeeze in' : ''}.`; range.setAttribute('aria-valuetext', `${n} guests`);
  $('#lay-list').innerHTML = plan.items.map((i) => `<li>${esc(dish(i.id).name)}${i.qty > 1 ? ` ×${i.qty}` : ''}</li>`).join('');
  $('#lay-per').textContent = money(plan.per); $('#lay-total').textContent = plan.total; $('#g-less').disabled = n <= 2; $('#g-more').disabled = n >= 12; T?.setGuests(n, plan.items);
}
range.addEventListener('input', lay); $$('.prefs input').forEach((i) => i.addEventListener('change', lay));
$('#g-less').addEventListener('click', () => { range.value = +range.value - 1; lay(); }); $('#g-more').addEventListener('click', () => { range.value = +range.value + 1; lay(); });
$('#lay-take').addEventListener('click', () => { order.replace(plan.items, +range.value); toast(`Table laid for ${word(+range.value)}`); $('.tablebtn').click(); }); lay();

/* ---------- mop your plate ---------- */
const mops = $('#mops'), bread = $('#bread');
mops.innerHTML = REVIEWS.map((r, i) => `<figure class="mp" data-i="${i}"><div><blockquote>${esc(r.q)}</blockquote><figcaption>${esc(r.who)}</figcaption></div><canvas width="640" height="640" aria-hidden="true"></canvas></figure>`).join('');
const brush = document.createElement('canvas'); brush.width = brush.height = 150;
{ const g = brush.getContext('2d'); for (let i = 0; i < 70; i++) { const a = Math.random() * 6.3, r = Math.random() * 46; g.fillStyle = `rgba(0,0,0,${.25 + Math.random() * .5})`; g.beginPath(); g.arc(75 + Math.cos(a) * r, 75 + Math.sin(a) * r, 8 + Math.random() * 18, 0, 7); g.fill(); } }
const plates = $$('.mp').map((el, i) => {
  const c = $('canvas', el), g = c.getContext('2d'), cells = new Set(); let total = 0;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (Math.hypot(x - 7.5, y - 7.5) < 7.4) total++;
  const im = new Image(); const fill = () => { g.save(); g.beginPath(); g.arc(320, 320, 318, 0, 7); g.clip(); g.drawImage(im, 0, 0, 640, 640); g.restore(); }; im.onload = fill; im.src = `img/${REVIEWS[i].dish}.webp`;
  const done = () => { if (el.classList.contains('clean')) return; el.classList.add('clean'); bread.classList.remove('on'); if ($$('.mp.clean').length === 3) $('#mop-all').textContent = 'Serve them again'; };
  const wipe = (x0, y0, x1, y1) => {
    g.globalCompositeOperation = 'destination-out'; const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 18));
    for (let k = 1; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; g.drawImage(brush, x - 85, y - 85, 170, 170); const cx = x / 40 | 0, cy = y / 40 | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (Math.hypot(cx + a - 7.5, cy + b - 7.5) < 7.4) cells.add((cx + a) + ',' + (cy + b)); }
    g.globalCompositeOperation = 'source-over'; if (cells.size / total > .72) done();
  };
  let last = null; const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 640, (e.clientY - r.top) / r.height * 640]; };
  const show = (e) => { bread.classList.add('on'); bread.style.transform = `translate(${e.clientX - bread.offsetWidth / 2}px,${e.clientY - bread.offsetHeight / 2}px) rotate(${clamp((e.movementX || 0) * 1.4, -24, 24)}deg)`; };
  c.addEventListener('pointerdown', (e) => { last = at(e); c.setPointerCapture(e.pointerId); wipe(...last, ...last); show(e); });
  c.addEventListener('pointermove', (e) => { if (el.classList.contains('clean')) return; show(e); if (e.pointerType === 'touch' && !last) return; const p = at(e); if (last) wipe(...last, ...p); last = p; });
  const off = () => { last = null; bread.classList.remove('on'); }; c.addEventListener('pointerleave', off); c.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') off(); }); c.addEventListener('pointercancel', off);
  return { el, done, wipe, again() { cells.clear(); g.clearRect(0, 0, 640, 640); fill(); el.classList.remove('clean'); } };
});
$('#mop-all').addEventListener('click', (e) => { if ($$('.mp.clean').length === 3) { plates.forEach((p) => p.again()); e.target.textContent = 'Wipe all three'; } else plates.forEach((p, i) => setTimeout(p.done, reduced ? 0 : i * 160)); });

/* ---------- the plate clock ---------- */
const clock = $('#clock'), SKY = [[0, '#1E1740'], [5, '#3B2A63'], [6.5, '#F29C86'], [9, '#FFD27A'], [13, '#A9DCF0'], [16.5, '#FFD08A'], [18.5, '#F2925A'], [20.5, '#5B3470'], [22.5, '#241B4A'], [24, '#1E1740']];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const KNIFE = 'M-8 40V-60c-14-60-12-150 6-190 12 40 14 130 10 190V40c0 60-2 70-8 70s-8-10-8-70z', FORK = 'M-7 110c-5 0-7-8-7-30l8-120c-20-10-24-24-24-44v-62a5 5 0 0 1 10 0v50h6v-50a5 5 0 0 1 10 0v50h6v-50a5 5 0 0 1 10 0v50h6v-50a5 5 0 0 1 10 0v62c0 20-4 34-24 44L12 80c0 22-2 30-7 30z';
clock.innerHTML = `<svg viewBox="-300 -300 600 600" aria-hidden="true"><defs><radialGradient id="pg"><stop offset=".58" stop-color="#fffdf8"/><stop offset=".62" stop-color="#e6dccb"/><stop offset=".68" stop-color="#fffaf0"/><stop offset="1" stop-color="#f2e9da"/></radialGradient><clipPath id="pc"><circle r="150"/></clipPath><linearGradient id="st" x1="0" x2="1"><stop offset="0" stop-color="#9aa0ab"/><stop offset=".4" stop-color="#f7f8fa"/><stop offset="1" stop-color="#8d93a0"/></linearGradient></defs>
<ellipse cx="14" cy="26" rx="286" ry="284" fill="#1B1430" opacity=".25"/><circle r="286" fill="url(#pg)"/><circle r="272" fill="none" stroke="#C93524" stroke-width="7"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<text x="${(Math.sin(a) * 226).toFixed(0)}" y="${(-Math.cos(a) * 226 + 15).toFixed(0)}" text-anchor="middle" font-family="Bagel Fat One" font-size="${i % 3 ? 30 : 46}" fill="#1B1430">${i || 12}</text>`; }).join('')}
<g clip-path="url(#pc)"><image id="ck-a" x="-150" y="-150" width="300" height="300"/><image id="ck-b" x="-150" y="-150" width="300" height="300" opacity="0"/></g>
<g id="ck-k"><path d="${KNIFE}" fill="#1B1430" opacity=".22" transform="translate(7 11)"/><path d="${KNIFE}" fill="url(#st)" stroke="#6d7280" stroke-width="1.5"/></g>
<g id="ck-f"><path d="${FORK}" fill="#1B1430" opacity=".22" transform="translate(6 10)"/><path d="${FORK}" fill="url(#st)" stroke="#6d7280" stroke-width="1.5"/></g><circle r="11" fill="#C93524"/></svg>`;
let mins = REEL ? 560 : (() => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); })(), shownPart = null, flip = 0;
function paintClock() {
  mins = ((mins % 1440) + 1440) % 1440; const h = mins / 60, hh = Math.floor(h), mm = Math.floor(mins % 60), txt = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, part = DAY.find((d) => h >= d.from && h < d.to);
  $('#ck-f').setAttribute('transform', `rotate(${h * 30})`); $('#ck-k').setAttribute('transform', `rotate(${mins * 6})`); $('#day-time').textContent = txt; clock.setAttribute('aria-valuenow', Math.round(mins)); clock.setAttribute('aria-valuetext', `${txt}, ${part.t}`);
  let i = 0; while (SKY[i + 1][0] < h) i++; const k = (h - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]), A = hex(SKY[i][1]), B = hex(SKY[i + 1][1]), c = A.map((v, j) => Math.round(v + (B[j] - v) * k));
  const d = $('#day'); d.style.setProperty('--sky', `rgb(${c})`); d.style.setProperty('--dayink', c[0] * .3 + c[1] * .59 + c[2] * .11 < 128 ? '#FFF6E3' : '#1B1430');
  const arc = (p) => `translate(${Math.sin((p - .5) * Math.PI) * 46}vw,${-Math.cos((p - .5) * Math.PI) * 84}vh)`; $('.sun').style.transform = arc(clamp((h - 5.5) / 14.5, -.3, 1.3)); $('.moon').style.transform = arc(clamp(((h + 5.5) % 24 - .5) / 11, -.3, 1.3));
  if (part !== shownPart) {
    shownPart = part; $('#day-t').textContent = part.t; $('#day-d').textContent = part.d; $('#day-open').textContent = part.open ? 'The door is open.' : 'The door is shut. We open at seven.';
    flip = 1 - flip; const on = $(flip ? '#ck-b' : '#ck-a'), off = $(flip ? '#ck-a' : '#ck-b'); on.setAttribute('href', `img/s/${part.plate}.webp`); on.style.cssText = 'opacity:1;transition:opacity .35s'; off.style.cssText = 'opacity:0;transition:opacity .35s';
  }
}
paintClock();
{
  let a0 = null; const ang = (e) => { const r = clock.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)); };
  clock.addEventListener('pointerdown', (e) => { a0 = ang(e); clock.setPointerCapture(e.pointerId); });
  clock.addEventListener('pointermove', (e) => { if (a0 === null) return; const a = ang(e); let d = a - a0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; a0 = a; mins += d / (2 * Math.PI) * 720; paintClock(); });
  const up = () => { a0 = null; }; clock.addEventListener('pointerup', up); clock.addEventListener('pointercancel', up);
  clock.addEventListener('keydown', (e) => { const k = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 60, PageDown: -60 }[e.key]; if (k) { e.preventDefault(); mins += k; paintClock(); } });
}

/* ---------- the last slice ---------- */
let bites = 0; const SAY = ['Good. That is the spirit.', 'There is a bit of crust left.', 'Thank you. Somebody had to.'];
$('#bite').addEventListener('click', () => { const tell = () => { $('#end').dataset.bites = bites; };
  const i = DISHES.findIndex((d) => d.id === 'apple-tart'); if (T && T.S.mode === 'end' && T.S.served !== i) { T.goTo(i); return; }
  if (bites >= 3) { bites = 0; tell(); T?.bite(0); $('#bite').textContent = 'Go on, have it'; $('#end-p').textContent = 'Rhian has cut another one. It has been sitting there for a minute now.'; return; }
  bites++; tell(); T?.bite(bites > 2 ? 4 : bites); $('#end-p').textContent = SAY[bites - 1]; $('#bite').textContent = bites === 3 ? 'Cut another slice' : 'Another bite';
});
$('[data-form=tart]').addEventListener('submit', (e) => { e.preventDefault(); const f = e.target; if (!check(f)) return; f.innerHTML = '<h3 tabindex="-1">You are on the tart list</h3><p>One short email when the oven door opens. Run.</p>'; $('h3', f).focus(); });

/* ---------- filming: ?reel plays the page by itself ---------- */
if (REEL) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const run = (ms, f) => new Promise((r) => { const t0 = performance.now(); const k = (n) => { const p = clamp((n - t0) / ms); f(ease(p)); if (p < 1) requestAnimationFrame(k); else r(); }; requestAnimationFrame(k); });
  document.documentElement.style.scrollBehavior = 'auto'; const to = (sel, ms, off = 0) => { const y0 = scrollY, y1 = $(sel).getBoundingClientRect().top + scrollY + off; return run(ms, (p) => scrollTo(0, y0 + (y1 - y0) * p)); };
  addEventListener('load', async () => {
    await wait(2300); T?.goTo(5); await wait(2300); T?.goTo(2); await wait(2100);
    await to('#street', 1100, innerHeight * .2); row.style.scrollSnapType = 'none'; const s0 = row.scrollLeft; run(2600, (p) => { row.scrollLeft = s0 + 700 * p; }); await wait(700); $('.hs[data-h=soler] .door')?.click(); await wait(2300);
    await to('#lay', 1000); for (let n = 2; n <= 8; n++) { range.value = n; lay(); await wait(230); } await wait(900);
    await to('#mop', 900, 40); const p = plates[0]; bread.classList.add('on'); let lx = null, ly = null;
    await run(1900, (k) => { const r = p.el.getBoundingClientRect(), a = k * 22, q = k * 270, x = 320 + Math.cos(a) * q, y = 320 + Math.sin(a) * q; p.wipe(lx ?? x, ly ?? y, x, y); lx = x; ly = y; bread.style.transform = `translate(${r.left + x / 640 * r.width - 60}px,${r.top + y / 640 * r.height - 55}px) rotate(${Math.sin(a) * 20}deg)`; }); p.done(); await wait(800);
    await to('#day', 900); await run(2400, (k) => { mins = 560 + 800 * k; paintClock(); }); await wait(300);
    await to('#end', 1100); await wait(1300); for (let i = 0; i < 3; i++) { $('#bite').click(); await wait(600); }
  });
}
