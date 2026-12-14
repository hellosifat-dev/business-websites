// The price page: the same map, every part of the sum, and a booking that ends in a stamped docket.
import { $, $$, initForm, esc, reduced, store } from './core.js';
import { QuoteMap, fillSlip, townOptions } from './map.js';
import { PLACES, euro } from './net.js';
import { MAX_KG } from './data.js';
import { fmtDate } from './times.js';

const q = new URLSearchParams(location.search), num = (k, d, a, b) => { const v = parseInt(q.get(k), 10); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const slip = $('#slip'), form = $('#book-form'), P = $('#pallets'), K = $('#kg'); let last = null;
$$('select', slip).forEach(s => { s.innerHTML = townOptions(); }); P.value = num('pallets', 18, 1, 18); K.value = num('kg', 4000, 100, MAX_KG);
const soon = () => { const d = new Date(); d.setDate(d.getDate() + 2); if (d.getDay() === 0) d.setDate(d.getDate() + 1); return iso(d); };
$('#date').value = /^\d{4}-\d\d-\d\d$/.test(q.get('date') || '') ? q.get('date') : soon();
const pick = (k, d) => (Object.hasOwn(PLACES, q.get(k)) ? q.get(k) : d);
const map = new QuoteMap($('.map svg'), { from: pick('from', 'lodz'), to: pick('to', 'narvik'), onChange: (r, m) => { last = r; fillSlip(slip, r, m); $('.bits', slip).innerHTML = r ? r.parts.map(p => `<div><dt>${p[0]}</dt><dd>${euro(p[1])}</dd></div>`).join('') : ''; } });
const sync = () => { $('#pallets-o').textContent = P.value; $('#kg-o').textContent = (K.value / 1000).toFixed(1) + ' tonnes'; map.set({ pallets: +P.value, weight: +K.value, cold: $('#cold').checked, tail: $('#tail').checked }); };
[P, K, $('#cold'), $('#tail')].forEach(e => e.addEventListener('input', sync)); $$('select', slip).forEach((s, i) => s.addEventListener('change', () => map.setPlace(i, s.value))); sync();

initForm(form, f => {
  if (!last) { $('.wet', slip).textContent = 'Collection and delivery are in the same town. Move one of the pins.'; slip.scrollIntoView({ block: 'center' }); return; }
  const no = `LV ${2060 + (Date.now() % 900)} ${String((Date.now() >> 4 & 1023) % 1000).padStart(3, '0')}`, d = new Date(f.get('date') + 'T12:00'), e = new Date(d); e.setDate(e.getDate() + last.days); if (e.getDay() === 0) e.setDate(e.getDate() + 1);
  const a = map.pins[0].place.name, b = map.pins[1].place.name, out = $('#q-done'); $('#q-live').hidden = true; out.hidden = false;
  out.innerHTML = `<div class="done" style="margin-top:50px"><div class="big-stamp" aria-hidden="true">Booked<br>${d.getDate()}.${d.getMonth() + 1}</div><h1>Your box is booked</h1><p>Docket <b>${no}</b>. We will send it to ${esc(f.get('email'))} with the driver’s name and phone number the evening before.</p><dl class="bits" style="padding:18px 0 0"><div><dt>Load</dt><dd>${esc(f.get('goods'))}, ${esc(f.get('pallets'))} ${f.get('pallets') === '1' ? 'pallet' : 'pallets'}</dd></div><div><dt>Collected in ${a}</dt><dd>${fmtDate(d)}</dd></div><div><dt>Delivered in ${b}</dt><dd>${fmtDate(e)}</dd></div><div><dt>Price, paid after delivery</dt><dd>${euro(last.price)}</dd></div><div><dt>Booked by</dt><dd>${esc(f.get('name'))}, ${esc(f.get('company'))}</dd></div></dl><p style="margin-top:18px;font-size:16px">This is a demonstration site, so nothing was sent and no lorry is on its way.</p></div><p style="margin-top:26px;display:flex;gap:20px;flex-wrap:wrap"><button type="button" class="btn" id="again">Price another load</button><button type="button" class="plain" id="print">Print the docket</button></p>`;
  store.set('booked', no); out.focus({ preventScroll: true }); scrollTo({ top: $('.q-form').getBoundingClientRect().top + scrollY, behavior: reduced ? 'auto' : 'smooth' });
  $('#again').addEventListener('click', () => { out.hidden = true; $('#q-live').hidden = false; form.reset(); $('#date').value = soon(); sync(); scrollTo(0, 0); }); $('#print').addEventListener('click', () => print());
});
