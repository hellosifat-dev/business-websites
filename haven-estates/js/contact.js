// Contact: instant home estimate with a gauge, call-back request, offices with live opening status.
import { areas, areaById, sold, office, fmtMoney, fmtShort } from './data.js';
import { boot, reduced, T, ease, clamp, lerp, esc, store, toast, validate, liveValidate } from './core.js';

const $ = s => document.querySelector(s);
const ARROW = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>';

// ---------- estimator ----------
const TYPES = { House: 1, Villa: 1.16, Cottage: .9, Penthouse: 1.06, 'Apartment': .82 };
const COND = [['work', 'Needs work', .86], ['good', 'Good', 1], ['excellent', 'Excellent', 1.1]];
const EXTRAS = [['sea', 'Sea view', .12], ['pool', 'Pool', .05], ['garden', 'Large garden', .04], ['garage', 'Garage', .02]];
const saved = store.get('estimate', { area: 'marlow', type: 'House', beds: 4, size: 3200, cond: 'good', extras: ['garden'] });
const ef = $('#est-form');
ef.innerHTML = `
  <div class="field"><label for="e-area">Neighbourhood</label><select id="e-area" name="area">${areas.map(a => `<option value="${a.id}"${a.id === saved.area ? ' selected' : ''}>${a.name}</option>`).join('')}</select></div>
  <div class="field"><label for="e-type">Type of home</label><select id="e-type" name="type">${Object.keys(TYPES).map(t => `<option${t === saved.type ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
  <div class="field"><label for="e-beds">Bedrooms</label><select id="e-beds" name="beds">${[1, 2, 3, 4, 5, 6].map(b => `<option value="${b}"${b === saved.beds ? ' selected' : ''}>${b === 6 ? '6 or more' : b}</option>`).join('')}</select></div>
  <fieldset class="field"><legend>Condition</legend><div class="seg" data-seg>${COND.map(([v, t]) => `<label><input type="radio" name="cond" value="${v}"${v === saved.cond ? ' checked' : ''}><span>${t}</span></label>`).join('')}<i class="seg-ink" aria-hidden="true"></i></div></fieldset>
  <div class="field field-full calc-row est-size"><div class="cr-top"><label for="e-size">Interior size</label><output id="e-size-o" for="e-size"></output></div>
    <div class="slider"><div class="range-track"><i class="range-fill"></i></div><input type="range" id="e-size" name="size" min="800" max="8000" step="50" value="${saved.size}"></div></div>
  <fieldset class="field field-full"><legend>Anything that adds value</legend><div class="chips">${EXTRAS.map(([v, t]) => `<label><input type="checkbox" name="extras" value="${v}"${saved.extras.includes(v) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
  <div class="field-full est-submit"><button class="btn btn-primary magnet" type="submit"><span>Send this to an agent</span>${ARROW}</button><p class="est-done" role="status"></p></div>`;

const out = $('#est-out');
const R = 160, CX = 200, CY = 200, LO = Math.log(.6e6), HI = Math.log(12e6);
const pos = v => clamp((Math.log(v) - LO) / (HI - LO));
const ticks = [1e6, 2e6, 4e6, 8e6].map(v => { const a = Math.PI * (1 - pos(v)); return `<path class="g-tick" d="M${CX + Math.cos(a) * (R - 22)} ${CY - Math.sin(a) * (R - 22)}L${CX + Math.cos(a) * (R - 32)} ${CY - Math.sin(a) * (R - 32)}"/><text x="${CX + Math.cos(a) * (R - 50)}" y="${CY - Math.sin(a) * (R - 50) + 4}" text-anchor="middle">${fmtShort(v)}</text>`; }).join('');
out.innerHTML = `<svg class="gauge" viewBox="0 0 400 230" aria-hidden="true">
    <path class="g-bg" d="M${CX - R} ${CY}A${R} ${R} 0 0 1 ${CX + R} ${CY}" pathLength="100"/>
    <path class="g-band" d="M${CX - R} ${CY}A${R} ${R} 0 0 1 ${CX + R} ${CY}" pathLength="100" stroke-dasharray="0 100"/>
    ${ticks}
    <g class="g-needle"><path d="M${CX - 5} ${CY}L${CX} ${CY - R + 30}L${CX + 5} ${CY}Z"/><circle cx="${CX}" cy="${CY}" r="11"/></g>
  </svg>
  <p class="est-val"><small>Estimated value</small><b id="e-val">$0</b><span id="e-range"></span></p>
  <div class="comps"><h3 id="comps-h">Recent sales nearby</h3><ul id="e-comps"></ul></div>`;
const band = out.querySelector('.g-band'), needle = out.querySelector('.g-needle'), valEl = $('#e-val');
let shown = null;
function estimate() {
  const area = areaById[ef.area.value], type = ef.type.value, beds = +ef.beds.value, size = +ef.size.value;
  const cond = COND.find(c => c[0] === ef.querySelector('[name="cond"]:checked').value);
  const extras = [...ef.querySelectorAll('[name="extras"]:checked')].map(c => c.value);
  const ppsf = area.median * 1e6 / 3600;
  let v = ppsf * size * TYPES[type] * cond[2] * (1 + EXTRAS.filter(e => extras.includes(e[0])).reduce((s, e) => s + e[2], 0)) * (1 + (beds - 3) * .02);
  v = Math.round(v / 5000) * 5000;
  const lo = Math.round(v * .92 / 5000) * 5000, hi = Math.round(v * 1.08 / 5000) * 5000;
  // slider
  const p = (size - 800) / 7200 * 100;
  ef.querySelector('.range-fill').style.width = `calc(13px + ${p}% - ${p * .26}px)`;
  $('#e-size-o').textContent = `${size.toLocaleString('en-US')} sq ft`; ef.size.setAttribute('aria-valuetext', `${size.toLocaleString('en-US')} square feet`);
  // gauge
  const a = pos(lo) * 100, b = pos(hi) * 100;
  band.setAttribute('stroke-dasharray', `${(b - a).toFixed(2)} 100`); band.setAttribute('stroke-dashoffset', (-a).toFixed(2));
  needle.style.transform = `rotate(${(-90 + pos(v) * 180).toFixed(2)}deg)`;
  // number
  const from = shown ?? v; shown = v;
  if (reduced || from === v) valEl.textContent = fmtMoney(v);
  else { const t0 = performance.now(); const st = now => { const t = clamp((now - t0) / T.slower); valEl.textContent = fmtMoney(Math.round(lerp(from, v, ease.out(t)) / 1000) * 1000); if (t < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
  $('#e-range').textContent = `Likely range ${fmtShort(lo)} to ${fmtShort(hi)}`;
  const comps = sold.filter(s => s[1] === area.name);
  $('#comps-h').textContent = `Recent sales in ${area.name}`;
  $('#e-comps').innerHTML = (comps.length ? comps : sold.slice(0, 2)).map(s => `<li><span>${esc(s[0])}, ${s[3]} days</span><span>${fmtMoney(s[2])}</span></li>`).join('');
  store.set('estimate', { area: area.id, type, beds, size, cond: cond[0], extras });
  return { area, type, beds, size, cond, extras, v, lo, hi };
}
const seg = ef.querySelector('[data-seg]');
const ink = () => { const on = seg.querySelector('input:checked').closest('label'), i = seg.querySelector('.seg-ink'); i.style.width = on.offsetWidth + 'px'; i.style.transform = `translateX(${on.offsetLeft}px)`; };
new ResizeObserver(ink).observe(seg);
ef.addEventListener('input', () => { estimate(); ink(); });
ef.addEventListener('change', ink);
ef.addEventListener('submit', e => {
  e.preventDefault();
  const r = estimate();
  const msg = $('#cb-msg');
  msg.value = `My ${r.beds}-bedroom ${r.type.toLowerCase()} in ${r.area.name}, about ${r.size.toLocaleString('en-US')} sq ft, ${r.cond[1].toLowerCase()} condition. Your estimate was ${fmtShort(r.lo)} to ${fmtShort(r.hi)}. Please book a valuation.`;
  $('#cb-form [name="topic"][value="valuation"]').checked = true;
  ef.querySelector('.est-done').textContent = 'Added to the call-back request below. Add your name and number and we will call.';
  $('#valuation').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  setTimeout(() => $('#cb-name').focus({ preventScroll: true }), reduced ? 0 : 600);
});
estimate();

// ---------- call back ----------
const cb = $('#cb-form');
liveValidate(cb);
cb.addEventListener('submit', e => {
  e.preventDefault();
  if (!validate(cb)) return;
  const name = cb.name.value.trim().split(/\s+/)[0], when = cb.when.value.split(',')[0].toLowerCase();
  const topic = cb.querySelector('[name="topic"]:checked').nextElementSibling.textContent.toLowerCase();
  store.set('callback', { name: cb.name.value.trim(), when: cb.when.value, topic, at: Date.now() });
  const box = cb.querySelector('.form-success');
  box.innerHTML = `<h3>Thank you, ${esc(name)}</h3><p>A senior agent will call you about ${esc(topic)}, ${esc(when === 'saturday morning' ? 'on Saturday morning' : 'tomorrow ' + when)}. If it is urgent, ring us on ${office.phone}.</p><button class="btn btn-light btn-sm" type="button" data-again>Send another request</button>`;
  cb.classList.add('sent'); box.classList.add('on'); box.focus();
  box.querySelector('[data-again]').addEventListener('click', () => { cb.reset(); cb.classList.remove('sent'); box.classList.remove('on'); cb.querySelectorAll('[data-touched]').forEach(f => delete f.dataset.touched); $('#cb-name').focus(); });
  toast('Call-back requested');
});

// ---------- offices ----------
const HOURS = {
  'Old Harbour': [null, [9, 18], [9, 18], [9, 18], [9, 18], [9, 18], [9, 18]],
  'Marlow Bay': [[10, 17], null, [10, 17], [10, 17], [10, 17], [10, 17], [10, 17]]
};
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const h12 = h => `${h > 12 ? h - 12 : h}${h >= 12 ? 'pm' : 'am'}`;
function status(hours, now = new Date()) {
  const d = now.getDay(), h = now.getHours() + now.getMinutes() / 60, today = hours[d];
  if (today && h >= today[0] && h < today[1]) return { open: true, text: `Open now, until ${h12(today[1])}` };
  for (let k = 0; k < 7; k++) {
    const dd = (d + k) % 7, x = hours[dd];
    if (!x || (k === 0 && h >= x[0])) continue;
    return { open: false, text: `Closed. Opens ${k === 0 ? 'today' : k === 1 ? 'tomorrow' : DAYS[dd]} at ${h12(x[0])}` };
  }
  return { open: false, text: 'Closed' };
}
function offices() {
  const d = new Date().getDay();
  $('#offices').innerHTML = office.offices.map(o => {
    const hrs = HOURS[o.name], s = status(hrs);
    const order = [1, 2, 3, 4, 5, 6, 0];
    return `<article class="office"><h3>${o.name}</h3><address>${esc(o.addr)}</address>
      <p class="now${s.open ? '' : ' closed'}"><i aria-hidden="true"></i>${s.text}</p>
      <table><caption class="sr">Opening hours, ${o.name}</caption><tbody>${order.map(k => `<tr${k === d ? ' class="today"' : ''}><th scope="row">${DAYS[k]}</th><td>${hrs[k] ? `${h12(hrs[k][0])} to ${h12(hrs[k][1])}` : 'Closed'}</td></tr>`).join('')}</tbody></table>
      <div class="o-links"><a class="link-u" href="tel:${o.tel}">${o.phone}</a><a class="link-u" href="mailto:${office.email}?subject=${encodeURIComponent('For the ' + o.name + ' office')}">${office.email}</a></div>
    </article>`;
  }).join('');
}
offices();
setInterval(offices, 60000);

boot();
