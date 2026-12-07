// Dish detail: dish.html?id=<dish id>. Gallery, specs, heat bar, steps, pairing, related, prev/next.
import { init, $, $$, esc, params, plan, toast, vtName, images, tilt, magnetic, reveal, reduced, ICON } from './core.js';
import { DISHES, COURSES, DIETS, WOODS, FARMS, img, srcset, byId } from './data.js';

init();

const root = $('#dish-root');
const d = byId(params.get('id') || '');
const fmtTime = (m) => !m ? 'Served cold' : m >= 60 ? `${+(m / 60).toFixed(1)} hours` : `${m} minute${m === 1 ? '' : 's'}`;

function setMeta(title, desc) {
  document.title = title;
  $('meta[name="description"]').setAttribute('content', desc);
  $$('meta[property="og:title"], meta[name="twitter:title"]').forEach((m) => m.setAttribute('content', title));
  $$('meta[property="og:description"], meta[name="twitter:description"]').forEach((m) => m.setAttribute('content', desc));
}

function miniCard(x) {
  const w = WOODS[x.wood];
  return `<article class="dcard" data-tilt="3">
    <a class="dcard-link" href="dish.html?id=${x.id}">
      <span class="ph"><img src="${img(x.img, 700)}" srcset="${srcset(x.img, [400, 700])}" sizes="(max-width: 600px) 92vw, 340px" alt="${esc(x.name)}" loading="lazy" decoding="async" style="view-transition-name:${vtName(x.id)}"></span>
      <span class="dc-body">
        <span class="dc-top"><h3 class="dc-name">${esc(x.name)}</h3><span class="dc-price num">$${x.price}</span></span>
        <span class="dc-short">${esc(x.short)}</span>
        <span class="dc-fire"><span style="--wood:${w.colour}"><i></i>${w.name}</span>${x.heat > 60 ? `<span>${x.heat}°C</span>` : ''}</span>
      </span>
    </a>
    <span class="light"></span>
  </article>`;
}

function notFound() {
  setMeta('Dish not found | Ember & Oak', 'That dish is not on the Ember & Oak menu right now.');
  const picks = DISHES.filter((x) => x.signature).slice(0, 3);
  root.innerHTML = `
    <section class="notfound">
      <p class="label">Off the menu</p>
      <h1 data-split>That dish is not on the fire</h1>
      <p class="lede">The menu changes with the farms, so it may have gone for the season. These three never leave.</p>
      <h2 class="sr-only">Dishes that never leave the menu</h2>
      <div class="related" style="width:100%;text-align:left;margin-top:24px">${picks.map(miniCard).join('')}</div>
      <a class="btn btn-ember" href="menu.html">See the full menu ${ICON.arrow}</a>
    </section>`;
  root.removeAttribute('aria-busy');
  reveal(root); images(root); tilt(root); magnetic(root);
}

function render() {
  const w = WOODS[d.wood];
  const farm = d.farm && FARMS[d.farm];
  const course = COURSES[d.course];
  const photos = [d.img, ...(d.gallery || [])];
  const idx = DISHES.indexOf(d);
  const prev = DISHES[(idx - 1 + DISHES.length) % DISHES.length];
  const next = DISHES[(idx + 1) % DISHES.length];
  const pair = d.pairing && byId(d.pairing);
  let related = DISHES.filter((x) => x.course === d.course && x.id !== d.id);
  if (related.length < 3) related = related.concat(DISHES.filter((x) => x.signature && x.id !== d.id && !related.includes(x)));
  related = related.slice(0, 3);
  const heatPct = Math.min(100, (d.heat / 700) * 100);

  setMeta(`${d.name} | Ember & Oak`, `${d.name}, $${d.price}. ${d.short} ${w.name} fire, ${d.heat}°C.`);
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'MenuItem', name: d.name, description: d.long, image: img(d.img, 1200), offers: { '@type': 'Offer', price: d.price, priceCurrency: 'USD' }, suitableForDiet: d.diet.includes('vg') ? 'https://schema.org/VeganDiet' : d.diet.includes('v') ? 'https://schema.org/VegetarianDiet' : undefined });
  document.head.append(ld);

  root.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="menu.html">Menu</a><span aria-hidden="true">/</span><a href="menu.html?course=${d.course}">${course.label}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(d.name)}</span></nav>
    <div class="dish-top">
      <div class="dish-gallery">
        <div class="dish-main ph"><img id="main-img" src="${img(d.img, 1400)}" srcset="${srcset(d.img, [700, 1000, 1400, 1800])}" sizes="(max-width: 900px) 92vw, 54vw" alt="${esc(d.name)}" style="view-transition-name:${vtName(d.id)}" fetchpriority="high"></div>
        ${photos.length > 1 ? `<div class="thumbs" role="group" aria-label="Photos">${photos.map((p, i) => `<button type="button" data-photo="${p}" aria-pressed="${i === 0}" aria-label="Show photo ${i + 1} of ${photos.length}"><img src="${img(p, 200, 160)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
      </div>
      <div class="dish-info">
        <p class="label">${course.label}${d.tag ? ` · ${esc(d.tag)}` : ''}</p>
        <h1 data-split style="margin-top:14px">${esc(d.name)}</h1>
        <div class="dish-price"><b class="num">$${d.price}</b><span>${esc(d.serves)}</span></div>
        <ul class="diets" aria-label="Dietary">${d.diet.map((k) => `<li class="diet ${k}">${DIETS[k].label}</li>`).join('') || '<li class="diet">Contains meat or fish</li>'}</ul>
        <p class="dish-long">${esc(d.long)}</p>
        <div class="dish-actions">
          <button type="button" class="btn btn-ember" id="add">${ICON.plus}<span id="add-label">Add to your table</span></button>
          <a class="btn btn-ghost" href="book.html">Book a table ${ICON.arrow}</a>
        </div>
        <div class="heat-bar">
          <p>Cooked at <b class="num">${d.heat}°C</b> over ${w.name.toLowerCase()}</p>
          <div class="hb-track" role="img" aria-label="Heat: ${d.heat} degrees out of a hearth maximum of 700"><span class="hb-mark" id="hb-mark"></span></div>
          <div class="hb-scale" aria-hidden="true"><span>Cold</span><span>Embers</span><span>Coals</span><span>Open flame</span></div>
        </div>
        <table class="specs">
          <caption class="sr-only">How ${esc(d.name)} is cooked</caption>
          <tbody>
            <tr><th scope="row">Wood</th><td>${w.name}. ${esc(w.flavour)}.</td></tr>
            <tr><th scope="row">Method</th><td>${esc(d.method)}</td></tr>
            <tr><th scope="row">Time on the fire</th><td>${fmtTime(d.minutes)}</td></tr>
            <tr><th scope="row">Serves</th><td>${esc(d.serves)}</td></tr>
            ${farm ? `<tr><th scope="row">From</th><td>${farm.name}, ${farm.miles} miles away. ${farm.what}.</td></tr>` : ''}
            <tr><th scope="row">Allergens</th><td>${d.allergens.length ? d.allergens.join(', ') : 'None of the main fourteen'}</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <section class="dish-sec" aria-labelledby="h-steps">
      <h2 id="h-steps" data-split>From fire to plate</h2>
      <ol class="steps" data-reveal="steps">${d.steps.map((s, i) => `<li style="--i:${i}"><p>${esc(s)}</p></li>`).join('')}</ol>
    </section>

    ${pair ? `<section class="dish-sec" aria-labelledby="h-pair">
      <h2 id="h-pair" data-split>${d.course === 'drinks' ? 'Good with' : 'Pour with it'}</h2>
      <a class="pairing" href="dish.html?id=${pair.id}">
        <span class="ph"><img src="${img(pair.img, 400, 300)}" alt="" loading="lazy"></span>
        <span><b>${esc(pair.name)}</b><p>${esc(pair.short)}</p></span>
        <span class="pp num">$${pair.price}</span>
      </a>
    </section>` : ''}

    <section class="dish-sec" aria-labelledby="h-rel">
      <h2 id="h-rel" data-split>More ${course.label.toLowerCase()}</h2>
      <div class="related">${related.map(miniCard).join('')}</div>
    </section>

    <nav class="prevnext" aria-label="Previous and next dish">
      <a href="dish.html?id=${prev.id}" rel="prev"><span>Previous</span><b>${esc(prev.name)}</b></a>
      <a href="dish.html?id=${next.id}" rel="next"><span>Next</span><b>${esc(next.name)}</b></a>
    </nav>`;
  root.removeAttribute('aria-busy');

  reveal(root); images(root); tilt(root); magnetic(root);

  // heat marker slides in once the bar is on screen
  const mark = $('#hb-mark');
  const go = () => { mark.style.left = heatPct + '%'; };
  if (reduced) go();
  else new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { setTimeout(go, 200); o.disconnect(); } }).observe(mark);

  // gallery swap
  const main = $('#main-img');
  $$('.thumbs button', root).forEach((b) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    $$('.thumbs button', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const p = b.dataset.photo;
    main.srcset = srcset(p, [700, 1000, 1400, 1800]);
    main.src = img(p, 1400);
    main.classList.remove('swap'); void main.offsetWidth; main.classList.add('swap');
  }));

  // add to table
  const label = $('#add-label');
  const sync = () => { const n = plan.get().items[d.id] || 0; label.textContent = n ? `On your table (${n}), add another` : 'Add to your table'; };
  sync();
  document.addEventListener('plan:change', sync);
  $('#add').addEventListener('click', () => {
    plan.add(d.id);
    toast(`${d.name} added to your table`, { label: 'View', href: 'menu.html#table' });
  });
}

if (d) render(); else notFound();
