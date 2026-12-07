import { HUBS, LANES, MODE_LABEL, hubById, lanesFor, SHIPMENTS, DEMO_CODES, TRACK_FORMAT, normalizeCode, estimateQuote, VOL_RULE, fmt } from './data/network.js';
import { JOBS } from './data/careers.js';
import { initChrome, esc, reducedMotion, localTime, initReveals, initCounters } from './site.js';

initChrome();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const smoothTo = (el, block = 'start') => el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block });

/* ---------- The film (or its still fallback) ---------- */
let film = null;
const pending = { hub: 'SIN', service: 'sea', track: null, quote: null };
const curtain = $('[data-curtain]');
let reveals = null;

function liftCurtain() {
  if (!curtain || curtain.classList.contains('is-up')) return;
  curtain.classList.add('is-up');
  setTimeout(() => curtain.remove(), reducedMotion ? 0 : 1400);
  reveals?.release($('#top'));
  root.classList.add('is-live');
}

function stillFallback() {
  root.classList.add('no-gl', 'static');
  import('./geo.js').then(({ fallbackSVG }) => { $('[data-fallback]').innerHTML = `<div class="globe-fallback">${fallbackSVG(HUBS, LANES, 18, 92)}</div>`; });
  liftCurtain();
}

async function bootFilm() {
  if (root.classList.contains('no-gl')) return stillFallback();
  const bar = $('[data-curtain-bar]'), stepEl = $('[data-curtain-step]'), pct = $('[data-curtain-pct]');
  const onStep = (label, k) => {
    if (bar) bar.style.transform = `scaleX(${k})`;
    if (pct) pct.textContent = `${Math.round(k * 100)}%`;
    if (stepEl && label) stepEl.textContent = label;
  };
  try {
    const { createFilm } = await import('./film.js');
    const small = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
    film = await createFilm({
      canvas: $('[data-film]'), hubs: HUBS, lanes: LANES, reduced: reducedMotion, small, onStep,
      els: { tags: $('[data-tags]'), haze: $('[data-haze]'), hud: $('[data-hud]'), scrub: $('[data-scrub]') },
    });
    film.setHub(pending.hub);
    film.setService(pending.service);
    if (pending.track) film.setTrack(...pending.track);
    film.setQuote(pending.quote);
    film.onTag(id => selectHub(id, true));
    film.start();
    root.classList.add('has-film');
    liftCurtain();
  } catch (err) {
    console.warn('Film unavailable, showing the still version.', err);
    stillFallback();
  }
}

/* ---------- Hub explorer ---------- */
let currentHub = 'SIN';
const hubList = $('[data-hub-list]');
const hubDetail = $('[data-hub-detail]');

hubList.innerHTML = HUBS.map(h => `<button type="button" class="hub-btn" data-hub="${h.id}" aria-pressed="false" aria-controls="hub-detail"><span class="hub-code">${h.id}</span><span class="hub-city">${esc(h.city)}</span></button>`).join('');
hubList.addEventListener('click', e => { const b = e.target.closest('[data-hub]'); if (b) selectHub(b.dataset.hub); });

function renderHub(h) {
  const lanes = lanesFor(h.id);
  hubDetail.innerHTML = `
    <div class="hd-top">
      <div><h3>${esc(h.city)} <span class="hd-country">${esc(h.country)}</span></h3><p class="hd-role">${esc(h.role)}</p></div>
      <p class="hd-time"><strong data-localtime="${h.tz}">${localTime(h.tz)}</strong>local time</p>
    </div>
    <p class="hd-facility">${esc(h.facility)}</p>
    <ul class="hd-services" aria-label="Services at ${esc(h.city)}">${h.services.map(s => `<li>${s}</li>`).join('')}</ul>
    <table class="lanes">
      <caption>Lanes from ${esc(h.city)}</caption>
      <thead><tr><th scope="col">To</th><th scope="col">Mode</th><th scope="col">Transit</th><th scope="col">Departures</th></tr></thead>
      <tbody>${lanes.map(l => `<tr><td>${esc(l.to.city)}</td><td><span class="mode mode-${l.mode}">${MODE_LABEL[l.mode]}</span></td><td>${l.transit}</td><td>${l.departures}</td></tr>`).join('')}</tbody>
    </table>
    <div class="hd-contact"><a class="btn btn-light" href="hub.html?id=${h.id}" data-magnetic>Open the <span data-vt-name>${esc(h.city)}</span> hub page</a><a href="tel:${h.tel}">${h.phone}</a></div>`;
}

function selectHub(id, fromGlobe = false) {
  const h = hubById[id];
  if (!h) return;
  currentHub = id;
  $$('[data-hub]', hubList).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hub === id)));
  renderHub(h);
  pending.hub = id;
  film?.setHub(id);
  if (fromGlobe) {
    const r = $('#hubs').getBoundingClientRect();
    if (r.top > innerHeight * 0.6 || r.bottom < innerHeight * 0.4) smoothTo($('#hubs'));
  }
}
hubDetail.id = 'hub-detail';
selectHub('SIN');
setInterval(() => $$('[data-localtime]').forEach(el => { el.textContent = localTime(el.dataset.localtime); }), 20000);

/* ---------- Shipment tracking ---------- */
const trackForm = $('[data-form="track"]');
const trackInput = $('#track-code');
const trackError = $('#track-error');
const trackResult = $('[data-track-result]');
const trackSummary = $('[data-track-summary]');
$('[data-demo-codes]').innerHTML = DEMO_CODES.map(c => `<button type="button" class="chip" data-sample="${c}">${c}</button>`).join('');

const dtf = tz => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: tz });
const dayf = tz => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz });
const anchor = () => Math.floor(Date.now() / 36e5) * 36e5;
const eventTime = e => dtf(e[3]).format(new Date(anchor() + e[0] * 36e5));

function showTrackOnFilm(code) {
  const s = SHIPMENTS[code];
  pending.track = [s, code, eventTime];
  film?.setTrack(s, code, eventTime);
}
showTrackOnFilm('MRD-4827-1093');

function trackError_(msg) {
  trackError.textContent = msg;
  trackInput.setAttribute('aria-invalid', 'true');
  trackResult.innerHTML = '';
  trackSummary.innerHTML = '';
}

function track(raw, { focus = true } = {}) {
  const input = String(raw || '').trim();
  const code = normalizeCode(input);
  if (!input) return trackError_('Enter a tracking number, for example MRD-4827-1093.');
  if (!TRACK_FORMAT.test(code)) return trackError_(`“${input.slice(0, 40)}” is not in the Meridian format. Tracking numbers are MRD followed by two groups of four digits, like MRD-4827-1093.`);
  const s = SHIPMENTS[code];
  if (!s) return trackError_(`We could not find ${code}. Check the number on your booking confirmation, or try one of the demo numbers below.`);
  trackError.textContent = '';
  trackInput.removeAttribute('aria-invalid');
  trackInput.value = code;

  const at = h => new Date(anchor() + h * 36e5);
  const first = hubById[s.legs[0][0]], last = hubById[s.legs[s.legs.length - 1][1]];
  const final = s.events[s.events.length - 1];
  const lastDone = s.events.reduce((k, e, i) => (e[0] <= 0 ? i : k), -1);
  const delivered = s.state === 'delivered';
  const etaText = delivered ? `Delivered ${dayf(final[3]).format(at(final[0]))}` : `ETA ${dayf(final[3]).format(at(final[0]))}`;
  const stops = [first.id, ...s.legs.map(l => l[1])];

  trackSummary.innerHTML = `<p class="ts-code">${code}</p><p class="ts-status is-${s.state}">${esc(s.status)}</p><p class="ts-eta">${etaText}. ${esc(first.city)} to ${esc(last.city)}.</p><a class="text-link" href="#track-detail">Full scan timeline</a>`;
  trackResult.innerHTML = `
    <div class="tr-head">
      <div><p class="tr-code">${code}</p><p class="tr-status is-${s.state}">${esc(s.status)}</p></div>
      <p class="tr-eta"><strong>${etaText}</strong>${delivered ? 'Proof of delivery on file' : `${esc(final[2])}`}</p>
    </div>
    <div class="route" style="--p:${Math.round(s.progress * 100)}%">
      <p class="route-end">${first.id}<span>${esc(first.city)}</span></p>
      <div class="route-bar" role="img" aria-label="${Math.round(s.progress * 100)}% of the journey complete"><i></i><b></b>${stops.slice(1, -1).map((id, i) => `<em style="left:${((i + 1) / (stops.length - 1)) * 100}%" title="${hubById[id].city}"></em>`).join('')}</div>
      <p class="route-end">${last.id}<span>${esc(last.city)}</span></p>
    </div>
    <dl class="tr-meta">
      <div><dt>Service</dt><dd>${esc(s.service)}</dd></div>
      <div><dt>${s.container.startsWith('AWB') ? 'Air waybill' : 'Container'}</dt><dd>${esc(s.container.replace('AWB ', ''))}</dd></div>
      <div><dt>Cargo</dt><dd>${esc(s.cargo)}</dd></div>
      <div><dt>Weight</dt><dd>${esc(s.weight)}</dd></div>
      <div><dt>Shipper</dt><dd>${esc(s.shipper)}</dd></div>
      <div><dt>Consignee</dt><dd>${esc(s.consignee)}</dd></div>
    </dl>
    <h3 class="tl-head">Scan events <span>in local time</span></h3>
    <ol class="timeline">${s.events.map((e, i) => {
      const cls = i < lastDone ? 'is-done' : i === lastDone ? (delivered ? 'is-done' : 'is-now') : 'is-next';
      return `<li class="${cls}"><p class="tl-title">${esc(e[1])}${i > lastDone ? ' <span class="tl-plan">Planned</span>' : ''}</p><p class="tl-meta">${esc(e[2])}, <time datetime="${at(e[0]).toISOString()}">${dtf(e[3]).format(at(e[0]))}</time></p></li>`;
    }).join('')}</ol>
    <div class="tr-actions">
      <button type="button" class="btn btn-light" data-copy-link>Copy share link</button>
      <button type="button" class="btn btn-ghost" data-show-globe>Fly the route again</button>
      <p class="tr-copied" role="status"></p>
    </div>`;

  history.replaceState(null, '', `?track=${encodeURIComponent(code)}#track`);
  showTrackOnFilm(code);
  if (focus) trackSummary.focus?.({ preventScroll: true });
}
trackSummary.tabIndex = -1;

trackForm.addEventListener('submit', e => { e.preventDefault(); track(trackInput.value); });
$('[data-demo-codes]').addEventListener('click', e => {
  const b = e.target.closest('[data-sample]');
  if (b) { trackInput.value = b.dataset.sample; track(b.dataset.sample); }
});
trackResult.addEventListener('click', async e => {
  if (e.target.closest('[data-copy-link]')) {
    const msg = $('.tr-copied', trackResult);
    try { await navigator.clipboard.writeText(location.href); msg.textContent = 'Link copied. Anyone with it sees this timeline.'; }
    catch { msg.textContent = `Copy this link: ${location.href}`; }
  }
  if (e.target.closest('[data-show-globe]')) smoothTo($('#track'));
});

const heroForm = $('[data-form="hero-track"]');
heroForm.addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#hero-code').value.trim();
  const hint = $('#hero-hint');
  if (!v) { hint.textContent = 'Enter a tracking number first, for example MRD-4827-1093.'; hint.classList.add('is-error'); $('#hero-code').focus(); return; }
  hint.classList.remove('is-error');
  hint.textContent = 'Demo numbers: MRD-4827-1093 or MRD-7715-0042.';
  trackInput.value = v;
  track(v, { focus: false });
  smoothTo($('#track'));
});

$$('[data-follow]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  trackInput.value = a.dataset.follow;
  track(a.dataset.follow, { focus: false });
  smoothTo($('#track'));
}));

const startCode = new URLSearchParams(location.search).get('track');
if (startCode) {
  trackInput.value = startCode;
  track(startCode, { focus: false });
  requestAnimationFrame(() => $('#track').scrollIntoView({ block: 'start' }));
}

/* ---------- Services: the globe shows where each one runs ---------- */
const services = $$('[data-service]');
services.forEach(row => {
  const on = () => {
    services.forEach(r => r.classList.toggle('is-active', r === row));
    pending.service = row.dataset.service;
    film?.setService(row.dataset.service);
  };
  row.addEventListener('mouseenter', on);
  row.addEventListener('focusin', on);
  row.addEventListener('click', on);
});
if (!matchMedia('(pointer: fine)').matches) {
  // on touch screens the service in the middle of the screen drives the globe
  const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) en.target.dispatchEvent(new Event('mouseenter')); }), { rootMargin: '-45% 0px -45% 0px' });
  services.forEach(s => io.observe(s));
}

/* ---------- Quote calculator ---------- */
const calc = $('[data-form="calc"]');
const calcOut = $('[data-calc-result]');
const laneReadout = $('[data-lane-readout]');
const C = calc.elements;
const hubOptions = HUBS.map(h => `<option value="${h.id}">${esc(h.city)}, ${esc(h.country)} (${h.id})</option>`).join('');
C.origin.innerHTML = hubOptions;
C.destination.innerHTML = hubOptions;
C.origin.value = 'CTG';
C.destination.value = 'RTM';
{
  const qp = new URLSearchParams(location.search);
  const from = (qp.get('from') || '').toUpperCase(), to = (qp.get('to') || '').toUpperCase(), mode = qp.get('mode');
  if (hubById[from]) C.origin.value = from;
  if (hubById[to]) C.destination.value = to;
  if (['sea', 'air', 'road'].includes(mode)) C.mode.value = mode;
}
let lastQuote = null;

const calcRules = {
  weight: v => (v > 0 && v <= 500000 ? '' : 'Enter the gross weight in kg, between 1 and 500,000.'),
  pieces: v => (Number.isInteger(v) && v >= 1 && v <= 9999 ? '' : 'Enter a whole number of pieces, at least 1.'),
  length: v => (v > 0 && v <= 1350 ? '' : 'Length must be between 1 and 1,350 cm.'),
  width: v => (v > 0 && v <= 300 ? '' : 'Width must be between 1 and 300 cm.'),
  height: v => (v > 0 && v <= 300 ? '' : 'Height must be between 1 and 300 cm.'),
};

function fieldMsg(input, msg) {
  const box = document.getElementById(`${input.id}-msg`);
  if (box) box.textContent = msg;
  if (msg) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

function hours(h) {
  return h < 48 ? `${Math.round(h)} hours` : `${Math.round(h / 24)} days`;
}

function setQuoteLane(q) {
  pending.quote = q;
  film?.setQuote(q);
  laneReadout.innerHTML = q
    ? `<span class="lr-route">${q.A.id} <i></i> ${q.B.id}</span><span class="lr-meta">${esc(q.A.city)} to ${esc(q.B.city)}, ${q.mode === 'road' ? 'road' : q.mode}, ${fmt(q.km)} km, ${q.door[0]} to ${q.door[1]} days</span>`
    : '';
}

function runCalc(show = true) {
  const vals = {};
  let bad = null;
  for (const [name, rule] of Object.entries(calcRules)) {
    const el = C.namedItem(name);
    const v = Number(el.value);
    const msg = el.value === '' ? 'Required.' : rule(v);
    if (show || !msg) fieldMsg(el, msg);
    if (msg && !bad) bad = el;
    vals[name] = v;
  }
  if (bad) {
    calcOut.innerHTML = `<p class="calc-empty">Fix the highlighted fields to see a price.</p>`;
    lastQuote = null;
    return bad;
  }
  const mode = C.mode.value;
  const q = estimateQuote({ from: C.origin.value, to: C.destination.value, mode, weight: vals.weight, pieces: vals.pieces, l: vals.length, w: vals.width, h: vals.height });
  if (q.error) {
    calcOut.innerHTML = `<p class="calc-empty calc-warn" role="status">${esc(q.error)}</p>`;
    lastQuote = null;
    setQuoteLane(null);
    return null;
  }
  const A = hubById[C.origin.value], B = hubById[C.destination.value];
  const cutKey = mode === 'air' ? 'Air' : mode === 'sea' ? 'Sea' : 'Road';
  const cut = A.cutoffs.find(c => c[0].startsWith(cutKey));
  lastQuote = { ...q, A, B, mode, vals };
  setQuoteLane(lastQuote);
  const legs = q.legs.map(l => `<li><span class="mode mode-${l.mode === 'road' ? 'land' : l.mode}">${esc(hubById[l.a].city)} to ${esc(hubById[l.b].city)}</span><span>${hours(l.hours)}${l.scheduled ? '' : ', partner carrier'}</span></li>`).join('');
  calcOut.innerHTML = `
    <p class="calc-product">${esc(q.product)}</p>
    <p class="calc-price"><span class="sr-only">Estimated cost </span>USD ${fmt(q.total[0])} to ${fmt(q.total[1])}</p>
    <p class="calc-sub">All-in estimate, door to door ${q.door[0]} to ${q.door[1]} days. Excludes duties and taxes.</p>
    <dl class="calc-weights">
      <div><dt>Actual weight</dt><dd>${fmt(vals.weight)} kg</dd></div>
      <div><dt>Volume</dt><dd>${fmt(q.cbm, 2)} m³</dd></div>
      <div><dt>Volumetric weight</dt><dd>${fmt(q.volumetric)} kg</dd></div>
      <div><dt>Charged on</dt><dd>${esc(q.basis)}</dd></div>
    </dl>
    <p class="calc-rule">${VOL_RULE[mode].text}. We charge on whichever is greater, actual or volumetric.</p>
    <h3 class="calc-h">Route, ${fmt(q.km)} km</h3>
    <ul class="calc-legs">${legs}</ul>
    ${cut ? `<p class="calc-cut">Next cut-off in ${esc(A.city)}: ${esc(cut[1])} (${esc(cut[0])}).</p>` : ''}
    <h3 class="calc-h">Breakdown</h3>
    <table class="calc-table"><tbody>${q.lines.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>USD ${fmt(v)}</td></tr>`).join('')}</tbody></table>`;
  return null;
}

calc.addEventListener('input', () => runCalc(true));
calc.addEventListener('change', () => runCalc(true));
calc.addEventListener('submit', e => { e.preventDefault(); const bad = runCalc(true); if (bad) bad.focus(); });
runCalc(false);

/* ---------- Request this quote ---------- */
const req = $('[data-form="quote"]');
const reqDone = $('[data-quote-done]');
const R = req.elements;
const reqRules = {
  name: v => (v.trim().length >= 2 ? '' : 'Enter your full name.'),
  company: v => (v.trim().length >= 2 ? '' : 'Enter your company name.'),
  email: v => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a work email like name@company.com.'),
  phone: v => (!v.trim() || /^[+()\d\s-]{7,20}$/.test(v.trim()) ? '' : 'Use digits, spaces and + only, or leave it empty.'),
  ready: v => {
    if (!v) return 'Choose the date your cargo is ready.';
    const d = new Date(`${v}T00:00:00`), today = new Date(); today.setHours(0, 0, 0, 0);
    return d < today ? 'The ready date cannot be in the past.' : '';
  },
};
R.ready.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
for (const name of Object.keys(reqRules)) {
  R.namedItem(name).addEventListener('blur', () => { if (R.namedItem(name).value) fieldMsg(R.namedItem(name), reqRules[name](R.namedItem(name).value)); });
  R.namedItem(name).addEventListener('input', () => { if (R.namedItem(name).getAttribute('aria-invalid')) fieldMsg(R.namedItem(name), reqRules[name](R.namedItem(name).value)); });
}
req.addEventListener('submit', e => {
  e.preventDefault();
  let first = null;
  for (const [name, rule] of Object.entries(reqRules)) {
    const msg = rule(R.namedItem(name).value);
    fieldMsg(R.namedItem(name), msg);
    if (msg && !first) first = R.namedItem(name);
  }
  const calcBad = runCalc(true);
  if (!lastQuote) {
    $('#req-summary-msg').textContent = 'The calculator above needs a valid shipment before we can send this request.';
    if (!first) first = calcBad || C.origin;
  } else $('#req-summary-msg').textContent = '';
  if (first) { first.focus(); return; }
  const q = lastQuote;
  const ref = `Q-${String(Date.now()).slice(-6)}`;
  reqDone.innerHTML = `
    <h3>Request ${ref} is with our ${esc(q.A.city)} desk.</h3>
    <p>Thanks, ${esc(R.name.value.trim().split(' ')[0])}. A lane specialist will email <strong>${esc(R.email.value.trim())}</strong> within two business hours with firm rates for ${esc(q.product)}, from ${esc(q.A.city)} to ${esc(q.B.city)}.</p>
    <p class="done-est">Your estimate: USD ${fmt(q.total[0])} to ${fmt(q.total[1])}, door to door ${q.door[0]} to ${q.door[1]} days, cargo ready ${esc(new Date(`${R.ready.value}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}.</p>
    <button type="button" class="btn btn-ghost" data-req-again>Send another request</button>`;
  req.hidden = true;
  reqDone.hidden = false;
  reqDone.focus();
});
reqDone.addEventListener('click', e => {
  if (!e.target.closest('[data-req-again]')) return;
  req.reset();
  req.hidden = false;
  reqDone.hidden = true;
  R.name.focus();
});

/* ---------- Careers ---------- */
const jobsForm = $('[data-form="jobs"]');
const jobsList = $('[data-jobs]');
const jobsCount = $('[data-jobs-count]');
const J = jobsForm.elements;
const uniq = arr => [...new Set(arr)];
const fill = (sel, items, label) => { sel.innerHTML = `<option value="">${label}</option>` + items.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join(''); };
fill(J.team, uniq(JOBS.map(j => j.team)).sort().map(t => [t, t]), 'All teams');
fill(J.hub, uniq(JOBS.map(j => j.hub)).map(id => [id, hubById[id].city]).sort((a, b) => a[1].localeCompare(b[1])), 'All locations');
fill(J.type, uniq(JOBS.map(j => j.type)).map(t => [t, t]), 'All types');

function renderJobs() {
  const f = { team: J.team.value, hub: J.hub.value, type: J.type.value, q: J.q.value.trim().toLowerCase() };
  const list = JOBS.filter(j => (!f.team || j.team === f.team) && (!f.hub || j.hub === f.hub) && (!f.type || j.type === f.type) && (!f.q || `${j.title} ${j.summary}`.toLowerCase().includes(f.q)))
    .sort((a, b) => a.posted - b.posted);
  jobsCount.textContent = `${list.length} open role${list.length === 1 ? '' : 's'}${f.team || f.hub || f.type || f.q ? ' match your filters' : ''}`;
  jobsList.innerHTML = list.length ? list.map(j => {
    const h = hubById[j.hub];
    return `<li class="job"><details>
      <summary><span class="job-title">${esc(j.title)}</span><span class="job-meta"><span>${esc(j.team)}</span><span>${esc(h.city)}</span><span>${esc(j.type)}</span><span class="job-age">${j.posted === 1 ? 'Posted yesterday' : `Posted ${j.posted} days ago`}</span></span></summary>
      <div class="job-body">
        <p>${esc(j.summary)}</p>
        <p class="job-sub">What you bring</p>
        <ul>${j.needs.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
        <div class="job-actions"><a class="btn btn-light" href="mailto:careers@meridianfreight.co?subject=${encodeURIComponent(`Application: ${j.title} (${h.city})`)}">Apply by email</a><a class="text-link" href="hub.html?id=${h.id}">About the <span data-vt-name>${esc(h.city)}</span> hub</a></div>
      </div></details></li>`;
  }).join('') : `<li class="job-none">No roles match those filters right now. <button type="button" class="text-btn" data-jobs-reset>Clear filters</button></li>`;
}
jobsForm.addEventListener('input', renderJobs);
jobsForm.addEventListener('submit', e => { e.preventDefault(); renderJobs(); });
jobsForm.addEventListener('reset', () => setTimeout(renderJobs));
jobsList.addEventListener('click', e => { if (e.target.closest('[data-jobs-reset]')) { jobsForm.reset(); } });
renderJobs();

/* ---------- Micro-craft, then the film ---------- */
(async () => {
  try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]); } catch {}
  reveals = initReveals();
  initCounters();
  bootFilm();
})();
