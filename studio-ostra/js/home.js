// Home: hero index and frames, work cards, the plan drawn by scroll, the daylight study,
// the process timeline, the project strip, recognition and the ?reel tour.
import { $, $$, esc, clamp, reduce, reel, scene, imgLoad, observe, cardFollow, magnet } from './site.js';
import { projects, img, srcset, awards, press, testimonial, byId } from './data.js';
import { renderPlan, scrubber } from './drawing.js';

const ARR = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 11L11 3M5 3h6v6"/></svg>';
const pad = n => String(n).padStart(2, '0');

/* ---------- hero title: letters for the intro ---------- */
const title = $('#heroTitle');
title.setAttribute('aria-label', 'Rooms shaped by daylight, mass and time.');
let c = 0;
$$('.hl', title).forEach(hl => {
  hl.setAttribute('aria-hidden', 'true');
  const inner = $('.hl-i', hl);
  inner.innerHTML = inner.textContent.split(' ').map(w => `<span class="wd">${[...w].map(ch => `<span class="ch" style="--c:${c++}">${esc(ch)}</span>`).join('')}</span>`).join(' ');
});
setTimeout(() => document.documentElement.classList.remove('intro'), reduce ? 0 : 3600);

/* ---------- hero: index drives frames, caption and coordinates ---------- */
const heroSet = projects.slice(0, 6);
const frames = $('#frames'), index = $('#heroIndex'), cap = $('#cap'), coord = $('#coord');
frames.innerHTML = heroSet.map((p, i) => `<figure class="${i ? '' : 'on'}"><img src="${img(p.hero, 1400)}" srcset="${srcset(p.hero, [700, 1100, 1600])}" sizes="(max-width: 960px) 100vw, 50vw" alt="${esc(p.heroAlt)}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}></figure>`).join('');
index.innerHTML = heroSet.map((p, i) => `<li><button type="button" class="${i ? '' : 'on'}" data-i="${i}" aria-pressed="${!i}"><span class="n">${pad(i + 1)}</span><span class="t">${esc(p.name)}</span><span class="y">${p.year}</span></button></li>`).join('');
let cur = 0, timer = 0;
function show(i, user) {
  const p = heroSet[i];
  cap.innerHTML = `<div><b>${esc(p.name)}</b><span>${esc(p.type)}, ${esc(p.city)}</span></div><div><b>${p.year}</b><span>${p.area} m², ${esc(p.status.toLowerCase())}</span></div><a href="project.html?id=${p.id}"><b>Open project</b><span>Plans, photos, materials</span>${ARR}</a>`;
  coord.textContent = p.coords;
  if (i === cur && !user) return;
  const figs = $$('figure', frames);
  figs.forEach(f => f.classList.remove('prev'));
  figs[cur].classList.remove('on', 'wipe'); figs[cur].classList.add('prev');
  figs[i].classList.add('on'); if (!reduce) { figs[i].classList.remove('wipe'); void figs[i].offsetWidth; figs[i].classList.add('wipe'); }
  $$('button', index).forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', String(k === i)); });
  cur = i;
}
show(0);
index.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; show(+b.dataset.i, true); restart(); });
const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => show((cur + 1) % heroSet.length), reel ? 3000 : 5200); };
const media = $('.hero-media');
media.addEventListener('pointerenter', () => clearInterval(timer));
media.addEventListener('pointerleave', restart);
index.addEventListener('focusin', () => clearInterval(timer));
restart();

/* ---------- work cards ---------- */
$('#workGrid').innerHTML = projects.slice(0, 4).map((p, i) => `<a class="proj p${i + 1} card-follow rv" style="--rd:${(i % 2) * 120}ms" href="project.html?id=${p.id}" data-vt="${p.id}">
  <span class="ph"><span class="pxi"><img class="lz vt-img" src="${img(p.hero, 1200)}" srcset="${srcset(p.hero)}" sizes="(max-width: 960px) 100vw, 55vw" alt="${esc(p.heroAlt)}" loading="lazy"></span></span>
  <span class="follow">Open ${esc(p.name)}</span>
  <span class="pc"><span class="n">${pad(i + 1)}</span><b class="vt-title">${esc(p.name)}</b><span>${esc(p.type)}, ${esc(p.city)}, ${p.year}</span></span></a>`).join('');
imgLoad($('#workGrid')); $$('#workGrid .rv').forEach(observe); cardFollow($('#workGrid'));

/* ---------- plan drawn by scroll ---------- */
const lume = byId('casa-lume');
$('#planHost').innerHTML = renderPlan(lume.plan, { title: 'Casa Lume, ground floor', idp: 'hp' });
const planSvg = $('#planHost svg');
const band = $('.band', planSvg);
const scrub = scrubber(planSvg, [['ext', 0, .17], ['walls', .15, .33], ['open', .33, .5], ['furn', .5, .66], ['labels', .66, .82], ['sun', .82, .98], ['dims', .82, .98]]);
const steps = $$('#planSteps li'), pct = $('#planPct');
scene($('#planScene'), p => {
  const q = reduce ? 1 : clamp(p * 1.08 - .02);
  scrub(q);
  band.style.opacity = clamp((q - .9) * 10).toFixed(2);
  const k = Math.min(5, Math.floor(q * 6));
  steps.forEach((li, i) => { li.classList.toggle('on', i === k); li.classList.toggle('done', i < k); });
  pct.textContent = Math.round(q * 100) + ' %';
});

/* ---------- daylight study (section, 40 px per metre) ---------- */
const sunSvg = $('#sunSvg');
const G = 440, GL = 250, EX = 194, EY = 320, WALL = 620, R = 190;
const SEASON = { winter: { noon: 25.5, rise: 7.7, set: 16.3, label: '21 December' }, summer: { noon: 72.5, rise: 5.2, set: 18.8, label: '21 June' } };
let season = 'winter', t = 0.5;
let hatch = ''; for (let x = 0; x < 900; x += 14) hatch += `<line class="eh" x1="${x}" y1="${G + 4}" x2="${x - 10}" y2="${G + 16}"/>`;
sunSvg.innerHTML = `<defs><pattern id="shHatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="rgba(239,235,227,.4)" stroke-width="1"/></pattern></defs>
<path class="arc" d="M${EX - R} ${EY} A${R} ${R} 0 0 1 ${EX} ${EY - R}"/>
<path class="trail" id="sTrail"/>
<polygon class="shadow" id="sShadow"/>
<polygon class="beam" id="sBeam"/>
<line class="ray" id="sRay1"/><line class="ray" id="sRay2"/>
<line class="gnd" x1="0" y1="${G}" x2="900" y2="${G}"/>${hatch}
<path class="slab" d="M${EX} ${EY} H${WALL + 4}"/>
<path class="wall" d="M${WALL} ${EY} V${G}"/>
<path class="slab" d="M${GL} ${G + 4} H${WALL}"/>
<line class="thin" x1="${GL}" y1="${EY}" x2="${GL}" y2="330"/>
<line class="glass" x1="${GL}" y1="330" x2="${GL}" y2="${G}"/>
<path class="thin" d="M${EX} ${EY - 10} H${WALL + 4} V${EY}"/>
<line class="patch" id="sPatch"/><line class="patch" id="sPatchW"/>
<circle class="sunh" id="sHalo" r="22"/><circle class="sunc" id="sSun" r="11"/>
<line class="dim" x1="${EX}" y1="${EY - 34}" x2="${GL}" y2="${EY - 34}"/><line class="dim" x1="${EX}" y1="${EY - 40}" x2="${EX}" y2="${EY - 28}"/><line class="dim" x1="${GL}" y1="${EY - 40}" x2="${GL}" y2="${EY - 28}"/>
<text x="${(EX + GL) / 2}" y="${EY - 42}" text-anchor="middle">1.40 m eave</text>
<line class="dim" x1="${GL}" y1="${G + 40}" x2="${WALL}" y2="${G + 40}"/><line class="dim" x1="${GL}" y1="${G + 34}" x2="${GL}" y2="${G + 46}"/><line class="dim" x1="${WALL}" y1="${G + 34}" x2="${WALL}" y2="${G + 46}"/>
<text x="${(GL + WALL) / 2}" y="${G + 62}" text-anchor="middle">Living room, ${((WALL - GL) / 40).toFixed(2)} m deep</text>
<text class="tl" x="${WALL - 8}" y="${EY + 26}" text-anchor="end">Living</text>
<text x="${GL + 10}" y="${G - 12}">Glazing</text>
<text x="24" y="${G + 62}">South</text><text x="876" y="${G + 62}" text-anchor="end">North</text>
<text class="tl" id="sLabel" x="-24" y="128">21 December</text>`;
const S = id => sunSvg.getElementById(id);
const roTime = $('#roTime'), roAlt = $('#roAlt'), roPatch = $('#roPatch'), range = $('#sunRange');
const fmtH = h => `${Math.floor(h)}:${pad(Math.round((h % 1) * 60) % 60)}`;
function drawSun() {
  const s = SEASON[season], hour = s.rise + (s.set - s.rise) * t;
  const alt = Math.max(0.5, s.noon * Math.sin(Math.PI * t));
  const a = alt * Math.PI / 180, ta = Math.tan(a);
  const sx = EX - R * Math.cos(a), sy = EY - R * Math.sin(a);
  S('sSun').setAttribute('cx', sx); S('sSun').setAttribute('cy', sy); S('sHalo').setAttribute('cx', sx); S('sHalo').setAttribute('cy', sy);
  const maxA = Math.min(a, Math.PI / 2 * .999);
  S('sTrail').setAttribute('d', `M${EX - R} ${EY} A${R} ${R} 0 0 1 ${(EX - R * Math.cos(maxA)).toFixed(1)} ${(EY - R * Math.sin(maxA)).toFixed(1)}`);
  // ray through the eave edge, and where it lands
  let xe = EX + (G - EY) / ta, wallY = null;
  if (xe > WALL) { wallY = EY + (WALL - EX) * ta; xe = WALL; }
  const yAtGlass = Math.min(G, Math.max(330, EY + (GL - EX) * ta));
  const lit = xe > GL;
  const end = wallY != null ? [WALL, wallY] : [xe, G];
  S('sRay1').setAttribute('x1', sx); S('sRay1').setAttribute('y1', sy); S('sRay1').setAttribute('x2', end[0]); S('sRay1').setAttribute('y2', end[1]);
  const gx = GL, gy = G; S('sRay2').setAttribute('x1', sx); S('sRay2').setAttribute('y1', sy); S('sRay2').setAttribute('x2', gx); S('sRay2').setAttribute('y2', gy);
  S('sBeam').setAttribute('points', lit ? (wallY != null ? `${GL},${yAtGlass} ${WALL},${wallY} ${WALL},${G} ${GL},${G}` : `${GL},${yAtGlass} ${xe},${G} ${GL},${G}`) : '');
  // shade cast by the eave on the terrace and glass
  const xs = EX + (G - EY) / ta;
  S('sShadow').setAttribute('points', xs < GL ? `${EX},${EY} ${GL},${EY} ${GL},${G} ${Math.max(xs, EX - 400)},${G}` : `${EX},${EY} ${GL},${EY} ${GL},${yAtGlass}`);
  S('sPatch').setAttribute('x1', GL); S('sPatch').setAttribute('y1', G - 3); S('sPatch').setAttribute('x2', lit ? xe : GL); S('sPatch').setAttribute('y2', G - 3);
  S('sPatchW').setAttribute('x1', WALL - 3); S('sPatchW').setAttribute('y1', wallY ?? G); S('sPatchW').setAttribute('x2', WALL - 3); S('sPatchW').setAttribute('y2', G);
  S('sLabel').textContent = s.label;
  roTime.textContent = fmtH(hour);
  roAlt.textContent = Math.round(alt) + '°';
  roPatch.textContent = lit ? (((wallY != null ? WALL : xe) - GL) / 40).toFixed(1) + ' m' + (wallY != null ? ', up the wall' : '') : 'none';
}
const sunScene = scene($('#sunScene'), p => { if (reduce) return; t = clamp(.04 + p * .92); range.value = Math.round(t * 1000); drawSun(); });
range.addEventListener('input', () => { t = range.value / 1000; drawSun(); });
$$('[data-season]').forEach(b => b.addEventListener('click', () => {
  season = b.dataset.season;
  $$('[data-season]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  drawSun();
}));
drawSun();

/* ---------- process: gantt filled by scroll ---------- */
const rows = $$('#gantt .g-row:not(.g-after)'), after = $('#gantt .g-after .g-bar'), gds = $$('#gDetail .gd');
const track = $('#gantt .g-track'), gantt = $('#gantt'), gCur = $('#gCur');
const SPANS = [[0, 1], [1, 4], [4, 10], [10, 22]];
let lastK = -1;
scene($('#procScene'), p => {
  const m = (reduce ? 1 : clamp(p * 1.06)) * 22;
  SPANS.forEach(([a, b], i) => $('.g-bar', rows[i]).style.setProperty('--f', clamp((m - a) / (b - a)).toFixed(3)));
  after.style.setProperty('--f', clamp((m - 20.5) / 1.5).toFixed(3));
  const k = SPANS.findIndex(([a, b]) => m < b || b === 22);
  rows.forEach((r, i) => r.classList.toggle('on', i === k));
  if (k !== lastK) { gds.forEach((d, i) => d.classList.toggle('on', i === k)); lastK = k; }
  gantt.style.setProperty('--cx', (track.clientWidth * m / 22).toFixed(1) + 'px');
  gCur.classList.toggle('flip', m > 17);
  gCur.textContent = m < 0.5 ? 'Month 0' : `Month ${Math.round(m)}`;
});

/* ---------- strip of every project ---------- */
const set = projects.map(p => `<a class="sfig" href="project.html?id=${p.id}"><span class="sph ph"><img class="lz" src="${img(p.hero, 600, 75)}" alt="${esc(p.heroAlt)}" loading="lazy"></span><span class="scap"><b>${esc(p.name)}</b><span class="meta">${esc(p.city)}, ${p.year}</span></span></a>`).join('');
$('#stripTrack').innerHTML = `<div class="strip-set">${set}</div><div class="strip-set" aria-hidden="true" inert>${set}</div>`;
imgLoad($('#stripTrack'));
const strip = $('#strip');
const pause = document.createElement('button');
pause.type = 'button'; pause.className = 'chip strip-pause'; pause.setAttribute('aria-pressed', 'false'); pause.textContent = 'Pause the strip';
pause.addEventListener('click', () => { const on = strip.classList.toggle('paused'); pause.setAttribute('aria-pressed', String(on)); pause.textContent = on ? 'Play the strip' : 'Pause the strip'; });
$('.strip-head').append(pause);

/* ---------- recognition ---------- */
$('#testiText').textContent = testimonial.text;
$('#testiBy').innerHTML = `${esc(testimonial.by)}<span>${esc(testimonial.role)}</span>`;
$('#awards').innerHTML = awards.map(([y, a, r, p]) => `<div class="aw rv"><span class="y num">${y}</span><span class="a">${esc(a)}</span><span class="r"><i class="${r === 'Winner' ? 'win' : ''}">${esc(r)}</i></span><span class="p">${esc(p)}</span></div>`).join('');
$('#press').innerHTML = press.map(([q, s]) => `<figure class="rv"><blockquote>${esc(q)}</blockquote><figcaption>${esc(s)}</figcaption></figure>`).join('');
$$('#awards .rv, #press .rv').forEach(observe);
magnet();

/* ---------- ?reel: an unattended tour, about 17 seconds ---------- */
if (reel && !reduce) {
  const ease = k => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const go = (y, ms) => new Promise(res => { const y0 = scrollY, t0 = performance.now();
    const f = now => { const k = clamp((now - t0) / ms); scrollTo(0, y0 + (y - y0) * ease(k)); if (k < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const top = sel => $(sel).getBoundingClientRect().top + scrollY;
  const endOf = sel => top(sel) + $(sel).offsetHeight - innerHeight;
  document.documentElement.style.scrollBehavior = 'auto';
  (async () => {
    await wait(3000);
    await go(top('#work') + 120, 1300); await wait(700);
    await go(top('#planScene'), 900); await go(endOf('#planScene'), 3000); await wait(300);
    await go(top('#sunScene'), 800); await go(endOf('#sunScene'), 2600);
    await go(top('#procScene'), 700); await go(endOf('#procScene'), 2000); await wait(300);
    await go(top('.cta') - 40, 1500);
    sunScene.kick();
  })();
}
