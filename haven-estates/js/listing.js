// Listing detail: gallery + lightbox, animated floor plan, mortgage calculator,
// location map, viewing booking, related homes and prev/next.
import { listings, listingById, areaById, agentById, img, srcset, fmtMoney, fmtPrice, fmtPriceText, fmtShort } from './data.js';
import { boot, reduced, params, T, ease, clamp, lerp, esc, store, toast, heart, cardHTML, cardLight, validate, liveValidate, syncFavButtons } from './core.js';
import { buildCoast, Camera } from './coast.js';
import { planFor, floorSVG } from './plan.js';

const $ = s => document.querySelector(s);
const id = params.get('id');
const l = listingById[id];
const ARROW = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>';
const dateFmt = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });

if (!l) notFound(); else render();
boot();
cardLight();

// ---------- not found ----------
function notFound() {
  document.title = 'Home not found | Haven Estates';
  $('#lt-title').textContent = 'We could not find that home';
  $('#lt-addr').textContent = 'It may have sold, or the link may have been mistyped. These are the newest homes on our books.';
  $('#crumb-name').textContent = 'Not found';
  $('#crumb-area').closest('li').remove();
  $('.lt-pricebox').remove();
  document.querySelectorAll('.lt-body, .related, #pn').forEach(e => e.remove());
  const newest = [...listings].sort((a, b) => b.listed.localeCompare(a.listed)).slice(0, 3);
  $('#gallery').outerHTML = `<section class="not-found wrap" aria-labelledby="nf-h"><div class="sec-head"><h2 id="nf-h">Newly listed</h2><a class="btn btn-ghost magnet" href="listings.html"><span>See every home</span>${ARROW}</a></div><div class="rel-grid">${newest.map((x, i) => cardHTML(x, { i, eager: true })).join('')}</div></section>`;
}

// ---------- page ----------
function render() {
  const area = areaById[l.area], agent = agentById[l.agent];
  const isRent = l.status === 'rent';
  document.title = `${l.name}, ${area.name} | ${fmtPriceText(l)} | Haven Estates`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', `${l.name}, ${l.addr}, ${area.name}. ${l.beds} bedrooms, ${l.baths} bathrooms, ${l.sqft.toLocaleString('en-US')} sq ft. ${l.summary}`);
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'SingleFamilyResidence', name: l.name, description: l.summary, numberOfRooms: l.beds + 2, numberOfBedrooms: l.beds, numberOfBathroomsTotal: l.baths, floorSize: { '@type': 'QuantitativeValue', value: l.sqft, unitCode: 'FTK' }, yearBuilt: l.built, address: { '@type': 'PostalAddress', streetAddress: l.addr, addressLocality: area.name, addressRegion: 'Westmere' }, image: img(l.photos[0], 1600) });
  document.head.append(ld);

  // crumbs + title block
  const ca = $('#crumb-area'); ca.textContent = area.name; ca.href = `areas.html#${area.id}`;
  $('#crumb-name').textContent = l.name;
  $('#lt-badge').textContent = l.badge;
  const h1 = $('#lt-title'); h1.textContent = l.name; h1.style.viewTransitionName = 'listing-title';
  $('#lt-addr').textContent = `${l.addr}, ${area.name}`;
  $('#lt-price').innerHTML = fmtPrice(l);
  $('#lt-pricenote').textContent = (isRent ? 'Per calendar month, available from January.' : `Guide price. Listed ${dateFmt(l.listed)}.`) + (l.open ? ` Open house ${l.open}.` : '');
  $('#lt-actions').innerHTML = `<button class="fav" type="button" data-fav="${l.id}" aria-pressed="false" aria-label="Save ${esc(l.name)}">${heart}</button>
    <button class="btn btn-ghost btn-sm" type="button" data-copy>Copy link</button>
    <a class="btn btn-primary btn-sm magnet" href="#book"><span>Book a viewing</span>${ARROW}</a>`;
  $('[data-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); toast('Link copied. Send it to someone who should see this.'); }
    catch { toast('Copy the address from your browser bar to share this home.'); }
  });

  gallery();
  // key facts
  const facts = [['Bedrooms', l.beds], ['Bathrooms', l.baths], ['Square feet', l.sqft.toLocaleString('en-US')], ['Land', l.land], ['Built', l.built], ['Type', l.type]];
  $('#keyfacts').innerHTML = facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#lt-desc').innerHTML = [l.summary, ...l.body].map(p => `<p>${esc(p)}</p>`).join('');
  $('#lt-feats').innerHTML = l.features.map(f => `<li>${esc(f)}</li>`).join('');

  plan();
  // specs
  const rows = [['Reference', 'HE-' + (1000 + listings.indexOf(l) * 37)], ['Price', fmtPriceText(l)], ['Tenure', isRent ? 'Long let, 12 months minimum' : 'Freehold'], ['Property type', l.type], ['Bedrooms', l.beds], ['Bathrooms', l.baths], ['Interior', `${l.sqft.toLocaleString('en-US')} sq ft (${Math.round(l.sqft / 10.764)} m²)`], ['Land', l.land], ['Year built', l.built], ['Neighbourhood', area.name], ['Listed', dateFmt(l.listed)], ['Agent', agent.name]];
  $('#specs-table').innerHTML = `<caption class="sr">Property details for ${esc(l.name)}</caption><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join('')}</tbody>`;

  isRent ? rentCosts() : mortgage();
  locationMap(area);

  // agent
  $('#agent-card').innerHTML = `<img src="${img(agent.photo, 200)}" alt="" width="76" height="76" loading="lazy"><h3>${esc(agent.name)}</h3><p>${esc(agent.role)}</p>
    <div class="ac-btns"><a class="btn btn-ghost btn-sm" href="tel:${agent.tel}">Call ${esc(agent.name.split(' ')[0])}</a><a class="btn btn-ghost btn-sm" href="mailto:${agent.email}?subject=${encodeURIComponent(l.name + ', ' + l.addr)}">Email</a></div>`;
  booking(agent);

  // related: same neighbourhood first
  const rel = [...listings.filter(x => x.area === l.area && x.id !== l.id), ...listings.filter(x => x.area !== l.area && x.status === l.status)].slice(0, 3);
  $('#rel-h').textContent = `More homes in and around ${area.name}`;
  $('#related').innerHTML = rel.map((x, i) => cardHTML(x, { i, sizes: '(max-width: 800px) 92vw, 30vw' })).join('');
  $('#related').setAttribute('data-reveal', 'group');

  // prev / next
  const i = listings.indexOf(l), prev = listings[(i - 1 + listings.length) % listings.length], next = listings[(i + 1) % listings.length];
  const pn = (x, cls, label) => `<a class="${cls}" href="listing.html?id=${x.id}" data-vt><img src="${img(x.photos[0], 320)}" alt="" loading="lazy" data-vt-img><span><small>${label}</small><b data-vt-title>${esc(x.name)}</b></span></a>`;
  $('#pn').innerHTML = pn(prev, 'prev', 'Previous home') + pn(next, 'next', 'Next home');
  syncFavButtons();
}

// ---------- gallery + lightbox ----------
function gallery() {
  const g = $('#gallery'), ph = l.photos, show = Math.min(5, ph.length);
  g.innerHTML = ph.slice(0, show).map((p, i) => `<button class="g-item" type="button" data-i="${i}" style="--i:${i}" aria-label="Open photo ${i + 1} of ${ph.length}">
    <img src="${img(p, i ? 900 : 800)}" srcset="${srcset(p, i ? [600, 900, 1200] : [800, 1200, 1600, 2000])}" sizes="${i ? '(max-width: 800px) 46vw, 22vw' : '(max-width: 800px) 92vw, 50vw'}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">
    ${i === show - 1 && ph.length > show ? `<span class="g-more">All ${ph.length} photos</span>` : ''}</button>`).join('');
  const first = g.querySelector('img'); first.style.viewTransitionName = 'listing-photo';
  requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add('in')));

  const lb = $('#lightbox'), stage = $('#lb-stage'), count = $('#lb-count');
  let cur = 0;
  const showImg = (i, dir = 1) => {
    cur = (i + ph.length) % ph.length;
    stage.querySelectorAll('img').forEach(o => { o.classList.add('out'); o.style.setProperty('--dir', dir); setTimeout(() => o.remove(), T.base); });
    const im = new Image(); im.src = img(ph[cur], 2000); im.srcset = srcset(ph[cur], [1200, 1600, 2000, 2600]); im.sizes = '92vw';
    im.alt = `${l.name}, photo ${cur + 1} of ${ph.length}`; im.style.setProperty('--dir', dir);
    stage.append(im);
    count.textContent = `${cur + 1} / ${ph.length}`;
    new Image().src = img(ph[(cur + 1) % ph.length], 2000);
  };
  g.addEventListener('click', e => { const b = e.target.closest('.g-item'); if (!b) return; lb.showModal(); showImg(+b.dataset.i, 1); });
  lb.querySelector('.lb-close').addEventListener('click', () => lb.close());
  lb.querySelector('.lb-prev').addEventListener('click', () => showImg(cur - 1, -1));
  lb.querySelector('.lb-next').addEventListener('click', () => showImg(cur + 1, 1));
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') showImg(cur + 1, 1); if (e.key === 'ArrowLeft') showImg(cur - 1, -1); });
  lb.addEventListener('click', e => { if (e.target === lb || e.target === stage) lb.close(); });
  let sx = null;
  stage.addEventListener('pointerdown', e => { sx = e.clientX; });
  stage.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) showImg(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
  lb.addEventListener('close', () => { stage.innerHTML = ''; });
}

// ---------- floor plan ----------
function plan() {
  const floors = planFor(l), tabs = $('#plan-tabs'), svg = $('#plan-svg'), list = $('#plan-rooms');
  let f = 0;
  tabs.innerHTML = floors.map((fl, i) => `<button type="button" role="tab" id="pt-${i}" aria-controls="plan-wrap" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${fl.name}</button>`).join('');
  $('#plan-wrap').setAttribute('role', 'tabpanel'); $('#plan-wrap').setAttribute('aria-labelledby', 'pt-0');
  if (floors.length < 2) tabs.hidden = true;
  const draw = (i, animate) => {
    f = i; const fl = floors[i], out = floorSVG(fl);
    svg.setAttribute('viewBox', out.vb); svg.innerHTML = out.html; svg.style.setProperty('--n', out.count);
    svg.setAttribute('aria-label', `${fl.name} plan of ${l.name}: ${fl.rooms.map(r => r.name).join(', ')}`);
    list.innerHTML = fl.rooms.map(r => `<li><button type="button" data-key="${r.key}" aria-pressed="false">${r.name}<span>${r.w.toFixed(1)} × ${r.h.toFixed(1)} m</span></button></li>`).join('');
    tabs.querySelectorAll('button').forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
    $('#plan-wrap').setAttribute('aria-labelledby', 'pt-' + i);
    if (animate && !reduced) { svg.classList.add('redraw'); void svg.getBoundingClientRect(); svg.classList.remove('redraw'); }
  };
  draw(0, false);
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) draw([...tabs.children].indexOf(b), true); });
  tabs.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const n = (f + (e.key === 'ArrowRight' ? 1 : -1) + floors.length) % floors.length; draw(n, true); tabs.children[n].focus();
  });
  const hi = key => {
    svg.querySelectorAll('.pl-room').forEach(g => g.classList.toggle('on', g.dataset.key === key));
    list.querySelectorAll('button').forEach(b => { const on = b.dataset.key === key; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  };
  list.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b) hi(b.dataset.key); });
  list.addEventListener('focusin', e => { const b = e.target.closest('button'); if (b) hi(b.dataset.key); });
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) hi(b.dataset.key); });
  list.addEventListener('pointerleave', () => { if (!list.contains(document.activeElement)) hi(null); });
  svg.addEventListener('pointermove', e => { const g = e.target.closest('.pl-room'); hi(g ? g.dataset.key : null); });
  svg.addEventListener('pointerleave', () => hi(null));
  if (reduced) svg.classList.add('drawn');
  else new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { svg.classList.add('drawn'); io.disconnect(); } }, { threshold: .35 }).observe(svg);
}

// ---------- mortgage ----------
function mortgage() {
  const sec = $('#costs');
  const saved = store.get('calc', { dep: 25, rate: 5.4, term: 30 });
  sec.innerHTML = `<h2 id="calc-h">What it could cost each month</h2>
  <div class="calc">
    <div class="calc-in">
      ${slider('c-dep', 'Deposit', 10, 60, 1, saved.dep)}
      ${slider('c-rate', 'Interest rate', 3, 8, .05, saved.rate)}
      <fieldset class="calc-row"><legend class="cr-top">Mortgage term, in years</legend>
        <div class="seg" data-seg>${[15, 20, 25, 30].map(t => `<label><input type="radio" name="term" value="${t}"${t === saved.term ? ' checked' : ''}><span>${t}</span></label>`).join('')}<i class="seg-ink" aria-hidden="true"></i></div>
      </fieldset>
    </div>
    <div class="calc-out" aria-live="polite">
      <div class="calc-total">
        <svg class="donut" viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="60" stroke="rgba(236,231,222,.1)"/><circle class="d-pi" cx="75" cy="75" r="60" stroke="#D9BC8C"/><circle class="d-tax" cx="75" cy="75" r="60" stroke="#A9C0BF"/><circle class="d-ins" cx="75" cy="75" r="60" stroke="#ECE7DE"/></svg>
        <p><span>Estimated monthly payment</span><b id="c-total">$0</b></p>
      </div>
      <ul class="legend">
        <li><i style="background:#D9BC8C"></i>Principal and interest<b id="c-pi"></b></li>
        <li><i style="background:#A9C0BF"></i>Property tax<b id="c-tax"></b></li>
        <li><i style="background:#ECE7DE"></i>Home insurance<b id="c-ins"></b></li>
      </ul>
      <figure class="amort-fig"><figcaption class="amort-cap" id="c-cap">Loan balance over the term</figcaption>
        <svg class="amort" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path class="ar"/><path class="al"/></svg>
        <div class="amort-x"><span>Today</span><span id="c-end">30 years</span></div>
      </figure>
    </div>
    <p class="calc-note">An illustration for a repayment mortgage on the guide price of ${fmtMoney(l.price)}, with property tax at 1.1% and insurance at 0.25% a year. Your lender’s figures will differ. Your settings are kept on this device.</p>
  </div>`;
  const dep = $('#c-dep'), rate = $('#c-rate'), C = 2 * Math.PI * 60;
  const ar = sec.querySelector('.ar'), al = sec.querySelector('.al');
  let curPts = null, anim = 0, tot = null;
  const seg = sec.querySelector('[data-seg]');
  const ink = () => { const on = seg.querySelector('input:checked').closest('label'), i = seg.querySelector('.seg-ink'); i.style.width = on.offsetWidth + 'px'; i.style.transform = `translateX(${on.offsetLeft}px)`; };
  new ResizeObserver(ink).observe(seg);
  const calc = () => {
    const d = +dep.value, r = +rate.value / 1200, term = +seg.querySelector('input:checked').value, n = term * 12;
    const P = l.price * (1 - d / 100);
    const pi = P * r / (1 - Math.pow(1 + r, -n)), tax = l.price * .011 / 12, ins = l.price * .0025 / 12, total = pi + tax + ins;
    paintSlider(dep, `${d}%, ${fmtShort(l.price * d / 100)}`); paintSlider(rate, `${(+rate.value).toFixed(2)}%`);
    $('#c-pi').textContent = fmtMoney(pi); $('#c-tax').textContent = fmtMoney(tax); $('#c-ins').textContent = fmtMoney(ins);
    // donut
    let off = 0;
    [['.d-pi', pi], ['.d-tax', tax], ['.d-ins', ins]].forEach(([s, v]) => { const len = v / total * C; const c = sec.querySelector(s); c.style.strokeDasharray = `${Math.max(0, len - 2)} ${C}`; c.style.strokeDashoffset = -off; off += len; });
    // total counter
    const from = tot ?? total; tot = total;
    const el = $('#c-total');
    if (reduced || from === total) el.textContent = fmtMoney(total);
    else { const t0 = performance.now(); const st = now => { const t = clamp((now - t0) / T.slow); el.textContent = fmtMoney(lerp(from, total, ease.out(t))); if (t < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
    // balance curve, tweened point by point
    const pts = Array.from({ length: 31 }, (_, k) => { const m = k / 30 * n; return P * (Math.pow(1 + r, n) - Math.pow(1 + r, m)) / (Math.pow(1 + r, n) - 1) / (l.price * .9); });
    $('#c-end').textContent = `${term} years`;
    $('#c-cap').textContent = `Loan balance over ${term} years: ${fmtShort(P)} borrowed, ${fmtShort(pi * n - P)} interest`;
    const from2 = curPts || pts; curPts = pts;
    cancelAnimationFrame(anim);
    const t0 = performance.now();
    const step = now => {
      const t = reduced ? 1 : ease.out(clamp((now - t0) / T.slower));
      const p = pts.map((v, k) => lerp(from2[k], v, t));
      const line = p.map((v, k) => `${k ? 'L' : 'M'}${(k / 30 * 400).toFixed(1)} ${(118 - v * 110).toFixed(1)}`).join('');
      al.setAttribute('d', line); ar.setAttribute('d', line + 'L400 120L0 120Z');
      if (t < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
    store.set('calc', { dep: d, rate: +rate.value, term });
    ink();
  };
  sec.addEventListener('input', calc);
  calc();
}
function slider(id, label, min, max, step, v) {
  return `<div class="calc-row"><div class="cr-top"><label for="${id}">${label}</label><output id="${id}-o" for="${id}"></output></div>
    <div class="slider"><div class="range-track"><i class="range-fill"></i></div><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></div></div>`;
}
function paintSlider(input, text) {
  const p = (input.value - input.min) / (input.max - input.min) * 100;
  input.closest('.slider').querySelector('.range-fill').style.width = `calc(13px + ${p}% - ${p * .26}px)`;
  document.getElementById(input.id + '-o').textContent = text;
  input.setAttribute('aria-valuetext', text);
}
function rentCosts() {
  const sec = $('#costs');
  sec.innerHTML = `<h2 id="calc-h">What it costs to move in</h2>
  <div class="rent-costs">
    <dl><div><dt>Monthly rent</dt><dd>${fmtMoney(l.price)}</dd></div><div><dt>Deposit, six weeks</dt><dd>${fmtMoney(l.price * 12 / 52 * 6)}</dd></div><div><dt>Holding deposit, one week</dt><dd>${fmtMoney(l.price * 12 / 52)}</dd></div></dl>
    <p class="calc-note">No tenant fees. The holding deposit comes off your first month’s rent. Deposits are protected in a government-backed scheme.</p>
  </div>`;
}

// ---------- location ----------
function locationMap(area) {
  const svg = $('#loc-svg');
  buildCoast(svg, { pins: [l], minor: true });
  const cam = new Camera(svg);
  const pinG = svg.querySelector('.cm-pin'); pinG.classList.add('hot');
  svg.querySelectorAll('.cm-label').forEach(g => g.classList.toggle('dim', g.dataset.area !== l.area));
  const end = { x: l.pin.x, y: l.pin.y - 30, z: 2.3 };
  $('#loc-copy').innerHTML = `<h3>${area.name}</h3><p>${esc(area.line)}</p>
    <dl><div><dt>Beach</dt><dd>${area.beach}</dd></div><div><dt>Schools</dt><dd>${area.schools}</dd></div><div><dt>Commute</dt><dd>${area.commute}</dd></div><div><dt>Median price</dt><dd>$${area.median}M</dd></div></dl>
    <a class="link-u" href="areas.html#${area.id}">Read the ${area.name} guide</a>`;
  if (reduced) { cam.set(end.x, end.y, end.z); return; }
  cam.set(800, 470, 1); svg.style.setProperty('--draw', 0); svg.classList.add('pins-off');
  new IntersectionObserver((es, io) => {
    if (!es[0].isIntersecting) return; io.disconnect();
    const t0 = performance.now();
    const step = now => {
      const t = (now - t0) / 2600;
      svg.style.setProperty('--draw', ease.inOut(clamp(t / .55)).toFixed(4));
      const c = ease.inOut(clamp((t - .35) / .65));
      cam.set(lerp(800, end.x, c), lerp(470, end.y, c), lerp(1, end.z, c));
      if (t > .8) svg.classList.remove('pins-off');
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { threshold: .4 }).observe(svg);
}

// ---------- viewing booking ----------
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
function booking(agent) {
  const fm = $('#book-form');
  const days = []; const d = new Date(); d.setHours(12, 0, 0, 0);
  while (days.length < 14) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) days.push(new Date(d)); }
  const SLOTS = ['9:30', '10:15', '11:00', '11:45', '12:30', '1:15', '2:00', '2:45', '3:30', '4:15'];
  const pm = i => (i >= 5 ? ' pm' : ' am');
  const iso = x => x.toISOString().slice(0, 10);
  let day = null, slot = null;
  const existing = store.get('viewings', []).find(v => v.id === l.id);
  fm.innerHTML = `<p class="book-sub">Accompanied by ${esc(agent.name.split(' ')[0])}, about 45 minutes. In person or on a video call.</p>
    <fieldset><legend class="group-label">Choose a day</legend><div class="days" id="bk-days">${days.map((x, i) => `<button class="day" type="button" data-d="${iso(x)}" aria-pressed="false" aria-label="${x.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}"><small>${x.toLocaleDateString('en-US', { weekday: 'short' })}</small><b>${x.getDate()}</b><small>${x.toLocaleDateString('en-US', { month: 'short' })}</small></button>`).join('')}</div><p class="err block" id="bk-day-err"></p></fieldset>
    <fieldset><legend class="group-label" id="bk-slots-l">Choose a time</legend><div class="slots" id="bk-slots"><p class="book-sub" style="grid-column:1/-1">Pick a day to see the free times.</p></div><p class="err block" id="bk-slot-err"></p></fieldset>
    <fieldset><legend class="group-label">How would you like to view?</legend><div class="seg" data-seg><label><input type="radio" name="mode" value="in person" checked><span>In person</span></label><label><input type="radio" name="mode" value="on a video call"><span>Video call</span></label><i class="seg-ink" aria-hidden="true"></i></div></fieldset>
    <div class="field"><label for="bk-name">Full name</label><input id="bk-name" name="name" autocomplete="name" data-rules="required" aria-describedby="bk-name-err"><p class="err" id="bk-name-err"></p></div>
    <div class="field"><label for="bk-phone">Phone</label><input id="bk-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" data-rules="required tel" aria-describedby="bk-phone-err"><p class="err" id="bk-phone-err"></p></div>
    <div class="field"><label for="bk-email">Email</label><input id="bk-email" name="email" type="email" autocomplete="email" data-rules="required email" aria-describedby="bk-email-err"><p class="err" id="bk-email-err"></p></div>
    <button class="btn btn-primary magnet" type="submit"><span>Request this viewing</span>${ARROW}</button>
    <div class="form-success book-done" tabindex="-1" role="status"></div>`;
  const daysEl = fm.querySelector('#bk-days'), slotsEl = fm.querySelector('#bk-slots');
  const segEl = fm.querySelector('[data-seg]');
  const ink = () => { const on = segEl.querySelector('input:checked').closest('label'), i = segEl.querySelector('.seg-ink'); i.style.width = on.offsetWidth + 'px'; i.style.transform = `translateX(${on.offsetLeft}px)`; };
  new ResizeObserver(ink).observe(segEl); segEl.addEventListener('change', ink);
  daysEl.addEventListener('click', e => {
    const b = e.target.closest('.day'); if (!b) return;
    day = b.dataset.d; slot = null;
    daysEl.querySelectorAll('.day').forEach(x => x.setAttribute('aria-pressed', x === b));
    fm.querySelector('#bk-day-err').textContent = '';
    const sat = new Date(day + 'T12:00:00').getDay() === 6;
    slotsEl.innerHTML = SLOTS.map((s, i) => { const off = hash(l.id + day + s) < .3 || (sat && i > 5); return `<button class="slot" type="button" style="--i:${i}" data-s="${s}${pm(i)}" aria-pressed="false"${off ? ' disabled aria-label="' + s + pm(i) + ', taken"' : ''}>${s}</button>`; }).join('');
    slotsEl.classList.remove('swap'); void slotsEl.offsetWidth; slotsEl.classList.add('swap');
  });
  slotsEl.addEventListener('click', e => {
    const b = e.target.closest('.slot'); if (!b || b.disabled) return;
    slot = b.dataset.s; slotsEl.querySelectorAll('.slot').forEach(x => x.setAttribute('aria-pressed', x === b));
    fm.querySelector('#bk-slot-err').textContent = '';
  });
  liveValidate(fm);
  const done = (v, focus) => {
    const box = fm.querySelector('.book-done');
    fm.classList.add('sent');
    box.innerHTML = `<svg class="bd-mark" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26" pathLength="1"/><path d="M17 29l8 8 15-17" pathLength="1"/></svg>
      <h3>Viewing requested</h3><p>${esc(agent.name.split(' ')[0])} will confirm ${esc(v.when)}, ${esc(v.mode)}, by text within the hour. It is saved on this device.</p>
      <button class="btn btn-light btn-sm" type="button" data-again>Choose another time</button>`;
    box.classList.add('on'); if (focus) box.focus();
    box.querySelector('[data-again]').addEventListener('click', () => { fm.classList.remove('sent'); box.classList.remove('on'); fm.querySelector('.day')?.focus(); });
  };
  fm.addEventListener('submit', e => {
    e.preventDefault();
    fm.querySelector('#bk-day-err').textContent = day ? '' : 'Choose a day for the viewing.';
    fm.querySelector('#bk-slot-err').textContent = slot || !day ? '' : 'Choose one of the free times.';
    const okFields = validate(fm);
    if (!day) { fm.querySelector('.day').focus(); return; }
    if (!slot) { fm.querySelector('.slot:not(:disabled)')?.focus(); return; }
    if (!okFields) return;
    const when = new Date(day + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' }) + ' at ' + slot;
    const v = { id: l.id, when, mode: fm.querySelector('[name="mode"]:checked').value, at: Date.now() };
    store.set('viewings', [...store.get('viewings', []).filter(x => x.id !== l.id), v]);
    done(v, true);
    toast(`Viewing of ${l.name} requested`);
  });
  if (existing) done(existing, false);
}
