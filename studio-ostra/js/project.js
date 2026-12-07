// Project detail (?id=): photographs with a lightbox, the plan and section drawn on arrival with layer toggles,
// materials, the stage timeline, the quote, and links to the next and related projects.
import { $, $$, esc, reduce, observe, imgLoad, cardFollow, magnet, toast } from './site.js';
import { projects, byId, img, srcset, materialById } from './data.js';
import { renderPlan, renderSection } from './drawing.js';
import { swatch } from './swatch.js';

const ARR = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 11L11 3M5 3h6v6"/></svg>';
const root = $('#proj');
const id = new URLSearchParams(location.search).get('id');
const p = byId(id);

const setMeta = (title, desc) => {
  document.title = title;
  $('meta[name="description"]').setAttribute('content', desc);
  $('meta[property="og:title"]').setAttribute('content', title);
  $('link[rel="canonical"]').setAttribute('href', `https://studio-ostra.sifat.codes/project.html${p ? `?id=${p.id}` : ''}`);
};

if (!p) {
  setMeta('Project not found | Studio Ostra', 'That project is not in the Studio Ostra index. Browse all twelve projects instead.');
  root.innerHTML = `<section class="wrap"><div class="page-head g12">
    <p class="label rule"><span>Project</span><span>Not in the index</span></p>
    <h1 class="display">No project by that name.</h1>
    <p class="lead">The link may be old, or the project was renamed. Here is everything we have built.</p></div>
    <ul class="missing">${projects.map(x => `<li><a href="project.html?id=${x.id}"><b>${esc(x.name)}</b><span class="meta">${esc(x.type)}, ${esc(x.city)}, ${x.year}</span>${ARR}</a></li>`).join('')}</ul></section>`;
  $$('.rule', root).forEach(observe);
} else {
  setMeta(`${p.name}, ${p.city} | Studio Ostra`, `${p.summary} ${p.type}, ${p.area} m², ${p.year}.`);
  const i = projects.indexOf(p), prev = projects[(i - 1 + projects.length) % projects.length], next = projects[(i + 1) % projects.length];
  const related = projects.filter(x => x !== p && x.type === p.type).concat(projects.filter(x => x !== p && x.type !== p.type)).slice(0, 3);
  const mons = s => { const [y, m] = s.split('-').map(Number); return y * 12 + m - 1; };
  const t0 = mons(p.stages[0][1]), t1 = mons(p.stages[p.stages.length - 1][2]) + 1, span = t1 - t0;
  const mname = s => new Date(s + '-01T12:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  const facts = [['Location', `${p.city}, ${p.country === 'US' ? 'United States' : 'Portugal'}`], ['Coordinates', p.coords], ['Year', p.year], ['Status', p.status], ['Floor area', `${p.area.toLocaleString('en-GB')} m²`], ['Site', `${p.site.toLocaleString('en-GB')} m²`], ['Storeys', p.storeys], ['Budget', p.budget], ['Client', p.client], ['Lead architect', p.lead], ['Team', p.team.join(', ')], ['Engineer', p.engineer], ['Builder', p.builder]];

  root.innerHTML = `
<section class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="work.html">Work</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
  <div class="page-head ph-proj g12">
    <p class="label rule"><span>${esc(p.type)}, ${esc(p.city)}</span><span class="num">${p.year}</span></p>
    <h1 class="display vt-title" style="view-transition-name: proj-title">${esc(p.name)}</h1>
    <p class="lead rv">${esc(p.summary)}</p>
  </div>
  <figure class="proj-hero"><img class="vt-img" style="view-transition-name: proj-hero" src="${img(p.hero, 2000)}" srcset="${srcset(p.hero, [800, 1200, 1600, 2400])}" sizes="96vw" alt="${esc(p.heroAlt)}" fetchpriority="high"><figcaption class="meta">${esc(p.heroAlt)}</figcaption></figure>
</section>

<section class="wrap" aria-labelledby="aboutH">
  <div class="pbody g12">
    <dl class="facts-list">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="ptext"><h2 class="h3" id="aboutH">About the project</h2>${p.body.map(t => `<p class="rv">${esc(t)}</p>`).join('')}
      <figure class="pquote rv"><blockquote><p>${esc(p.quote.text)}</p></blockquote><figcaption>${esc(p.quote.by)}<span>${esc(p.quote.role)}</span></figcaption></figure>
      <div class="row"><button class="btn ghost" type="button" id="copyLink">Copy link to this project</button><a class="btn" href="contact.html">Start a similar project ${ARR}</a></div>
    </div>
  </div>
</section>

<section class="wrap" aria-labelledby="drawH">
  <div class="sec-head2 g12"><h2 class="h2 display" id="drawH">Drawings</h2><p class="lead rv">Drawn from the project file at 1:100. Move over a drawing to read positions in metres.</p></div>
  <div class="draw-tools">
    <div class="seg" role="tablist" aria-label="Drawing">
      <button type="button" role="tab" id="tPlan" aria-selected="true" aria-controls="dPlan">Plan</button>
      <button type="button" role="tab" id="tSec" aria-selected="false" aria-controls="dSec" tabindex="-1">Section</button>
    </div>
    <div class="chips" role="group" aria-label="Layers" id="layers">
      <button class="chip" type="button" data-layer="furn" aria-pressed="true">Furniture</button>
      <button class="chip" type="button" data-layer="dims" aria-pressed="true">Dimensions</button>
      <button class="chip" type="button" data-layer="labels" aria-pressed="true">Room names</button>
      <button class="chip" type="button" id="redraw">Draw again</button>
    </div>
  </div>
  <figure class="dwg drawing" id="dPlan" role="tabpanel" aria-labelledby="tPlan" data-crosshair="${esc(p.name)}, plan">${renderPlan(p.plan, { title: p.name, idp: 'pp' })}</figure>
  <figure class="dwg drawing" id="dSec" role="tabpanel" aria-labelledby="tSec" data-crosshair="${esc(p.name)}, section" hidden>${renderSection(p.section, p.plan.w, { title: p.name, idp: 'ps' })}</figure>
</section>

<section class="wrap" aria-labelledby="galH">
  <div class="sec-head2 g12"><h2 class="h2 display" id="galH">Photographs</h2><p class="lead rv">Select a photograph to see it full screen. Arrow keys move between them.</p></div>
  <div class="gal gal-${p.gallery.length}">${p.gallery.map(([gid, alt], k) => `<button type="button" class="gph mask" style="--rd:${k * 120}ms" data-k="${k}" aria-label="Open photograph: ${esc(alt)}"><span class="ph"><img class="lz" src="${img(gid, 1200)}" srcset="${srcset(gid, [600, 900, 1400])}" sizes="(max-width: 960px) 100vw, 50vw" alt="" loading="lazy"></span><span class="gcap meta">${esc(alt)}</span></button>`).join('')}</div>
</section>

<section class="wrap" aria-labelledby="matPH">
  <div class="sec-head2 g12"><h2 class="h2 display" id="matPH">Built from ${p.materials.length} materials</h2><p class="lead rv">Each one is in the <a class="tlink" href="studio.html#materials">materials library</a>, with where it comes from and how it ages.</p></div>
  <ul class="pmats">${p.materials.map(mid => { const m = materialById(mid); return `<li class="rv"><a href="studio.html?m=${m.id}#materials"><span class="pm-sw">${swatch(m, 'p-' + m.id)}</span><b>${esc(m.name)}</b><span class="meta">${esc(m.origin)}, ${m.km} km away</span></a></li>`; }).join('')}</ul>
</section>

<section class="wrap" aria-labelledby="stH">
  <div class="sec-head2 g12"><h2 class="h2 display" id="stH">From first visit to keys</h2><p class="lead rv">${span} months in four stages, ${mname(p.stages[0][1])} to ${mname(p.stages[p.stages.length - 1][2])}.</p></div>
  <ol class="ptime" id="ptime">${p.stages.map(([n, a, b], k) => { const s = mons(a) - t0, l = mons(b) - mons(a) + 1; return `<li style="--s:${s / span};--l:${l / span};--k:${k}"><span class="pt-n"><b>${esc(n.replace('&', 'and'))}</b><span class="meta num">${mname(a)} to ${mname(b)}, ${l} month${l > 1 ? 's' : ''}</span></span><span class="pt-track"><i></i></span></li>`; }).join('')}</ol>
</section>

<nav class="wrap pnav" aria-label="More projects">
  <a class="pn prev" href="project.html?id=${prev.id}" data-vt="${prev.id}"><span class="meta">Previous</span><b class="vt-title">${esc(prev.name)}</b></a>
  <a class="pn next" href="project.html?id=${next.id}" data-vt="${next.id}"><span class="meta">Next</span><b class="vt-title">${esc(next.name)}</b></a>
</nav>
<section class="wrap" aria-labelledby="relH">
  <div class="sec-head2 g12"><h2 class="h2 display" id="relH">Related work</h2></div>
  <div class="related">${related.map(x => `<a class="wcard card-follow" href="project.html?id=${x.id}" data-vt="${x.id}"><span class="ph"><img class="lz vt-img" src="${img(x.hero, 800)}" alt="${esc(x.heroAlt)}" loading="lazy"></span><span class="follow">Open ${esc(x.name)}</span><span class="wc-t"><b class="vt-title">${esc(x.name)}</b><span class="num">${x.year}</span></span><span class="wc-m"><span>${esc(x.type)}</span><span>${esc(x.city)}</span></span></a>`).join('')}</div>
</section>
<dialog class="lb" id="lb" aria-label="Photograph"><figure><img id="lbImg" alt=""><figcaption><span id="lbCap"></span><span class="num meta" id="lbN"></span></figcaption></figure>
  <div class="lb-ctl"><button type="button" class="btn ghost" id="lbPrev">Previous</button><button type="button" class="btn ghost" id="lbNext">Next</button><button type="button" class="btn" id="lbClose">Close</button></div></dialog>`;

  // after-render wiring
  imgLoad(root); cardFollow(root); magnet(root);
  $$('.rv, .mask, .rule', root).forEach(observe);

  /* drawings: draw on arrival, tabs, layers */
  const panels = { plan: $('#dPlan'), sec: $('#dSec') };
  const draw = el => { el.classList.remove('is-drawn'); void el.offsetWidth; el.classList.add('is-drawn'); };
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { draw(panels.plan); io.disconnect(); } }, { threshold: 0.3 }).observe(panels.plan);
  if (reduce) panels.plan.classList.add('is-drawn');
  const tabs = [$('#tPlan'), $('#tSec')];
  const select = t => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
    const plan = t.id === 'tPlan'; panels.plan.hidden = !plan; panels.sec.hidden = plan;
    draw(plan ? panels.plan : panels.sec);
  };
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tabs[(k + 1) % 2]; n.focus(); select(n); } });
  });
  $('#layers').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'redraw') { draw(panels.plan.hidden ? panels.sec : panels.plan); return; }
    const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on));
    $$(`[data-g="${b.dataset.layer}"]`, root).forEach(g => g.classList.toggle('off', !on));
  });

  /* timeline */
  const pt = $('#ptime');
  if (reduce) pt.classList.add('in'); else new IntersectionObserver(([e], io) => { if (e.isIntersecting) { pt.classList.add('in'); io.disconnect(); } }, { threshold: 0.3 }).observe(pt);

  /* lightbox */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), lbN = $('#lbN');
  let k = 0, opener = null;
  const showK = n => { k = (n + p.gallery.length) % p.gallery.length; const [gid, alt] = p.gallery[k]; lbImg.src = img(gid, 2000); lbImg.alt = alt; lbCap.textContent = alt; lbN.textContent = `${k + 1} of ${p.gallery.length}`; };
  $$('.gph', root).forEach(b => b.addEventListener('click', () => { opener = b; showK(+b.dataset.k); lb.showModal(); $('#lbClose').focus(); }));
  $('#lbPrev').addEventListener('click', () => showK(k - 1));
  $('#lbNext').addEventListener('click', () => showK(k + 1));
  $('#lbClose').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') showK(k + 1); if (e.key === 'ArrowLeft') showK(k - 1); });
  lb.addEventListener('close', () => opener?.focus());

  $('#copyLink').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); toast('Link copied'); } catch { toast('Copy the address from the address bar', 'warn'); }
  });
}
