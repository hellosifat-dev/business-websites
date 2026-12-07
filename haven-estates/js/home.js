import { listings, listingById, areas, sold, testimonials, img, srcset, fmtMoney } from './data.js';
import { boot, reduced, REEL, cardHTML, reveal, cardLight, seg, clamp, lerp, ease, scrollScene, esc } from './core.js';
import { buildCoast, Camera, spline } from './coast.js';
import { planFor, floorSVG } from './plan.js';

const $ = s => document.querySelector(s);
const root = document.documentElement;

// ---------- hero contours (decorative line drawing behind the hero) ----------
(() => {
  const svg = $('.hero-topo'); if (!svg) return;
  const rings = [];
  const hill = (cx, cy, r, n, k, i0) => {
    for (let j = 0; j < n; j++) {
      const rr = r * (1 - j / (n + .5)), pts = [];
      for (let a = 0; a < 30; a++) {
        const t = a / 30 * Math.PI * 2;
        const q = rr * (1 + .14 * Math.sin(3 * t + k + j * .3) + .06 * Math.sin(5 * t + 2 * k));
        pts.push([cx + Math.cos(t) * q * 1.5, cy + Math.sin(t) * q * .7]);
      }
      rings.push(`<path pathLength="1" style="--i:${i0 + j}" d="${spline(pts, true)}"/>`);
    }
  };
  hill(180, 980, 520, 11, .8, 0); hill(1500, 120, 300, 7, 2.4, 6);
  svg.innerHTML = rings.join('');
})();

// ---------- intro ----------
const hero = $('.hero');
document.querySelectorAll('.hero-title .ln').forEach((l, i) => l.style.setProperty('--n', i));
function runIntro() {
  if (!root.classList.contains('intro')) return Promise.resolve();
  const im = $('.hero-img');
  const ready = im.complete ? Promise.resolve() : Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 1400))]);
  return ready.then(() => new Promise(res => {
    requestAnimationFrame(() => {
      root.classList.add('intro-run');
      setTimeout(() => { root.classList.remove('intro', 'intro-run'); res(); }, 2500);
    });
  }));
}
const introDone = runIntro();

// parallax fallback where CSS scroll timelines are missing
if (!reduced && !CSS.supports('animation-timeline: scroll()')) {
  const arch = $('.hero-arch'); let t = false;
  addEventListener('scroll', () => { if (t) return; t = true; requestAnimationFrame(() => { t = false; const y = Math.min(scrollY, innerHeight); arch.style.translate = `0 ${(y * .12).toFixed(1)}px`; }); }, { passive: true });
}

// ---------- hero search ----------
const hs = { area: $('#hs-area'), status: $('#hs-status'), beds: $('#hs-beds'), go: $('#hs-go'), n: $('#hs-n') };
function hsUpdate(animate) {
  const a = hs.area.value, st = hs.status.value, b = +hs.beds.value;
  const n = listings.filter(l => (!a || l.area === a) && l.status === st && l.beds >= b).length;
  const q = new URLSearchParams({ status: st }); if (a) q.set('area', a); if (b) q.set('beds', b);
  hs.go.href = 'listings.html?' + q;
  if (hs.n.textContent !== String(n)) { hs.n.textContent = n; if (animate && !reduced) { hs.n.classList.remove('tick'); void hs.n.offsetWidth; hs.n.classList.add('tick'); } }
  hs.go.querySelector('span').lastChild.textContent = n === 1 ? ' home' : ' homes';
}
[hs.area, hs.status, hs.beds].forEach(s => s.addEventListener('change', () => hsUpdate(true)));
hsUpdate(false);

// ---------- ticker ----------
const tk = sold.map(([a, n, p, d]) => `<span class="tk"><em>Sold</em><b>${esc(a)}</b><span>${n}</span><span>${fmtMoney(p)}</span><span>in ${d} days</span></span>`).join('');
$('#ticker').innerHTML = tk + tk.replace(/class="tk"/g, 'class="tk" aria-hidden="true"');

// ---------- featured ----------
const featured = ['casa-linea', 'ridgeview', 'seabright-11', 'harbourmasters-house', 'villa-serena'].map(id => listingById[id]);
$('#feat-grid').innerHTML = featured.map((l, i) => cardHTML(l, { i, size: i ? 1200 : 1600, sizes: i ? '(max-width: 560px) 92vw, (max-width: 1100px) 46vw, 26vw' : '(max-width: 1100px) 92vw, 36vw' })).join('');

// ---------- voices ----------
$('#voices').innerHTML = testimonials.map(t => `<figure class="voice" data-reveal>
  <blockquote>${esc(t.quote)}</blockquote>
  <footer>${t.photo ? `<img src="${img(t.photo, 160)}" alt="" loading="lazy" width="56" height="56">` : ''}<figcaption><cite>${esc(t.name)}</cite><span class="ctx">${esc(t.context)}</span><span class="vstat">${esc(t.stat)}</span></figcaption></footer>
</figure>`).join('');

// ---------- room by room (pinned scroll timeline) ----------
const casa = listingById['casa-linea'];
const ROOMS = [
  { key: 'terrace', photo: '1613490493576-7fde63acd811', text: 'A 25-metre reflecting pool runs the length of the house. Every ground-floor room slides open onto it.' },
  { key: 'living', photo: '1600607687939-ce8a6c25118c', text: 'Oak floors, a timber feature wall and four metres of glass facing the water.' },
  { key: 'kitchen', photo: '1600585152220-90363fe7e115', text: 'Honed travertine and oak by Varga, with a twelve-seat table under the skylight.' },
  { key: 'primary', photo: '1616594039964-ae9021a400a0', text: 'The primary suite sits at the quiet end, with its own door to the terrace.' },
  { key: 'bath', photo: '1600566752355-35792bedcfea', text: 'Dark slate, a freestanding tub and a window you can see the sea from in the bath.' }
];
const floor0 = planFor(casa)[0];
const byKey = Object.fromEntries(floor0.rooms.map(r => [r.key, r]));
const plan = floorSVG(floor0, { dims: true });
const rsvg = $('#rooms-svg');
rsvg.setAttribute('viewBox', plan.vb); rsvg.innerHTML = plan.html; rsvg.style.setProperty('--n', plan.count);
const rphoto = $('#rooms-photo');
rphoto.innerHTML = ROOMS.map((r, i) => `<img src="${img(r.photo, 1200)}" srcset="${srcset(r.photo, [600, 900, 1200, 1600])}" sizes="(max-width: 1000px) 92vw, 34vw" alt="${esc(byKey[r.key].name)} at Casa Linea" loading="${i ? 'lazy' : 'eager'}" decoding="async" style="z-index:${i}">`).join('');
const rimgs = [...rphoto.querySelectorAll('img')];
$('#rooms-steps').innerHTML = ROOMS.map(r => `<li>${byKey[r.key].name}</li>`).join('');
const rsteps = [...document.querySelectorAll('#rooms-steps li')];
const cap = $('#rooms-cap');
let roomIdx = -1;
function setRoom(i) {
  if (i === roomIdx) return; roomIdx = i;
  const r = ROOMS[i], room = byKey[r.key];
  rsvg.querySelectorAll('.pl-room').forEach(g => g.classList.toggle('on', g.dataset.key === r.key));
  const html = `<p class="rc-name">${room.name}</p><p class="rc-dim">${room.w.toFixed(1)} × ${room.h.toFixed(1)} m, ${Math.round(room.w * room.h * 10.764)} sq ft</p><p class="rc-text">${r.text}</p>`;
  if (reduced || !cap.innerHTML) { cap.innerHTML = html; return; }
  cap.classList.add('swap');
  clearTimeout(setRoom.t); setRoom.t = setTimeout(() => { cap.innerHTML = html; cap.classList.remove('swap'); }, 130);
}
const R0 = .2, RL = (1 - R0 - .04) / ROOMS.length;
function roomsFrame(p) {
  rsvg.style.setProperty('--draw', ease.inOut(seg(p, 0, R0)).toFixed(4));
  rimgs.forEach((im, j) => {
    const a = R0 + j * RL - .06, t = j === 0 ? ease.out(seg(p, .02, R0 - .02)) : ease.inOut(seg(p, a, a + .07));
    im.style.clipPath = `inset(0 0 0 ${((1 - t) * 100).toFixed(2)}%)`;
    im.style.transform = `scale(${(1.12 - .12 * t).toFixed(4)})`;
  });
  rsteps.forEach((li, j) => { const f = seg(p, R0 + j * RL, R0 + (j + 1) * RL); li.style.setProperty('--f', j === 0 ? Math.max(f, seg(p, R0 - .04, R0)) : f); li.classList.toggle('on', p >= R0 + j * RL - .06); });
  setRoom(clamp(Math.floor((p - R0 + .025) / RL), 0, ROOMS.length - 1));
}
if (reduced) roomsFrame(R0 + RL * 1.2); else scrollScene($('#rooms'), roomsFrame);

// ---------- the coast (pinned scroll timeline) ----------
const csvg = $('#coast-svg');
buildCoast(csvg, { pins: listings });
const cam = new Camera(csvg);
const OVER = { x: 800, y: 470, z: 1 };
const STOPS = [OVER, ...areas.map(a => a.cam)];
$('#coast-cards').innerHTML = `<article class="coast-card on" data-k="0"><h3>The Westmere coast</h3><p>From the clifftop at West Head to the hills above Marlow Bay. Keep scrolling to visit each neighbourhood.</p><dl><div><dt>Homes listed</dt><dd>${listings.length}</dd></div><div><dt>Places</dt><dd>4</dd></div><div><dt>End to end</dt><dd>40 min</dd></div></dl></article>` +
  areas.map((a, i) => `<article class="coast-card" data-k="${i + 1}"><h3>${a.name}</h3><p>${esc(a.line)}</p><dl><div><dt>Median price</dt><dd>$${a.median}M</dd></div><div><dt>Homes listed</dt><dd>${listings.filter(l => l.area === a.id).length}</dd></div><div><dt>Days to sell</dt><dd>${a.dom}</dd></div></dl><a href="listings.html?status=all&amp;area=${a.id}">Homes in ${a.name}</a></article>`).join('');
$('#coast-steps').innerHTML = areas.map(a => `<li>${a.name}</li>`).join('');
const ccards = [...document.querySelectorAll('.coast-card')], csteps = [...document.querySelectorAll('#coast-steps li')];
const cpins = [...csvg.querySelectorAll('.cm-pin')], clabels = [...csvg.querySelectorAll('.cm-label')];
let cK = -1, pinsIn = null;
const C0 = .22, CL = (1 - C0 - .03) / areas.length;
function coastFrame(p) {
  csvg.style.setProperty('--draw', ease.inOut(seg(p, .0, .17)).toFixed(4));
  const pin = p > .13; if (pin !== pinsIn) { pinsIn = pin; csvg.classList.toggle('pins-off', !pin); }
  let k = 0, from = OVER, to = OVER, t = 0;
  if (p >= C0) { const s = Math.min(areas.length - 1, Math.floor((p - C0) / CL)); k = s + 1; from = STOPS[s]; to = STOPS[s + 1]; t = ease.inOut(seg(p, C0 + s * CL, C0 + s * CL + CL * .55)); }
  else { const t2 = ease.inOut(seg(p, .1, C0)); from = { x: 800, y: 480, z: .92 }; to = OVER; t = t2; }
  const dip = Math.sin(Math.PI * t) * .28 * (k > 1 ? 1 : 0);
  cam.set(lerp(from.x, to.x, t), lerp(from.y, to.y, t), Math.max(.8, lerp(from.z, to.z, t) - dip));
  if (k !== cK) {
    cK = k;
    ccards.forEach((c, i) => c.classList.toggle('on', i === k));
    csteps.forEach((li, i) => li.classList.toggle('on', i === k - 1));
    const id = k ? areas[k - 1].id : null;
    cpins.forEach(g => { g.classList.toggle('hot', g.dataset.area === id); g.classList.toggle('dim', !!id && g.dataset.area !== id); });
    clabels.forEach(g => g.classList.toggle('dim', !!id && g.dataset.area !== id));
  }
}
if (reduced) { csvg.style.setProperty('--draw', 1); cam.set(OVER.x, OVER.y, OVER.z); }
else scrollScene($('#coast'), coastFrame);

boot();
cardLight();

// ---------- reel mode: an unattended, eased tour for screen recording ----------
if (REEL) {
  document.body.classList.add('reel-on');
  history.scrollRestoration = 'manual'; scrollTo(0, 0);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const tween = (to, dur, fn = ease.inOut) => new Promise(res => {
    const from = scrollY, t0 = performance.now();
    const step = now => { const t = clamp((now - t0) / dur); scrollTo(0, from + (to - from) * fn(t)); t < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  });
  const top = el => el.getBoundingClientRect().top + scrollY;
  (async () => {
    const t0 = performance.now();
    await introDone; await wait(500);
    const feat = $('#featured'), rooms = $('#rooms'), coast = $('#coast'), story = $('.story');
    await tween(top(feat) - 40, 1300); await wait(700);
    await tween(top(rooms), 1000);
    await tween(top(rooms) + rooms.offsetHeight - innerHeight, 4200, ease.sine); await wait(300);
    await tween(top(coast), 700);
    await tween(top(coast) + coast.offsetHeight - innerHeight, 4200, ease.sine);
    await tween(top(story) + 40, 1000); await wait(600);
    document.body.dataset.reelDone = String(Math.round(performance.now() - t0));
  })();
}
