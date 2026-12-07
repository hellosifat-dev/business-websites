// Start a project: fee and timeline estimator (remembered), a validated brief form that never sends, and the FAQ.
import { $, $$, esc, reduce, store, bindForm, toast } from './site.js';
import { types, faqs } from './data.js';

/* ---------- estimator ---------- */
const COST = { House: 2400, Interior: 1300, Workplace: 1800, Cultural: 3000, Housing: 1700 }; // € per m², considered finish
const FEE = { House: 12, Interior: 14, Workplace: 10, Cultural: 11, Housing: 9 };              // % of construction
const SITE = { new: [1, 0, 0], old: [1.12, 1, 1], listed: [1.3, 2, 3] };                         // cost factor, fee points, extra permit months
const FIN = [0.82, 1, 1.35];
const saved = store.get('est', {});
const st = { type: types.includes(saved.type) ? saved.type : 'House', area: saved.area || 220, site: saved.site || 'new', fin: saved.fin ?? 1 };
const area = $('#eArea'), areaO = $('#eAreaO');
$('#eType').innerHTML = types.map(t => `<button class="chip" type="button" data-v="${t}" aria-pressed="${t === st.type}">${t}</button>`).join('');
area.value = st.area;
const pressGroup = (sel, val) => $$(`${sel} .chip`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(val))));
pressGroup('#eSite', st.site); pressGroup('#eFin', st.fin);

const money = v => (v >= 1e6 ? `€${(v / 1e6).toFixed(v >= 1e7 ? 0 : 1)}M` : `€${Math.round(v / 1000)}k`);
let est = {};
function calc() {
  const [cf, fp, pm] = SITE[st.site];
  const build = st.area * COST[st.type] * cf * FIN[st.fin];
  const feePct = FEE[st.type] + fp + (st.fin === 2 ? 1 : 0) - (st.area > 1500 ? 1 : 0);
  const fee = build * feePct / 100 * 1.23;
  const inter = st.type === 'Interior';
  const stages = [
    ['Listen', 1],
    ['Survey and sketch', Math.round(2 + st.area / 600)],
    ['Detail and permit', Math.round((inter ? 2 : 5) + pm + st.area / 700)],
    ['Build and hand over', Math.round(inter ? 3 + st.area / 70 : Math.min(30, 7 + st.area / 45))]
  ];
  const months = stages.reduce((a, [, m]) => a + m, 0);
  est = { build, fee, feePct, stages, months };
  areaO.textContent = `${st.area.toLocaleString('en-GB')} m²`;
  $('#oBuild').textContent = money(build);
  $('#oFee').textContent = money(fee);
  $('#oTime').textContent = `${months} months`;
  $('#oNote').textContent = `${st.type}, ${st.area.toLocaleString('en-GB')} m², ${{ new: 'new build', old: 'existing building', listed: 'listed building' }[st.site]}. Fee at ${feePct} % of construction, plus VAT. Construction at about €${Math.round(build / st.area).toLocaleString('en-GB')} per m².`;
  // timeline bar
  let x = 0;
  const W = 600, unit = W / months;
  $('#oBar').innerHTML = stages.map(([n, m], i) => {
    const w = m * unit, s = `<g class="eb" style="--i:${i}"><rect x="${x.toFixed(1)}" y="34" width="${Math.max(2, w - 3).toFixed(1)}" height="26" class="eb${i}"/>${w > 70 ? `<text x="${(x + 6).toFixed(1)}" y="52">${m} mo</text>` : ''}<text class="ebn" x="${(x + 2).toFixed(1)}" y="${i % 2 ? 92 : 24}">${n}</text></g>`;
    x += w; return s;
  }).join('') + `<line x1="0" y1="66" x2="${W}" y2="66" class="eax"/><text class="ebn" x="${W}" y="${months > 0 ? 112 : 0}" text-anchor="end">${months} months</text>`;
  $('#bEst').value = `${st.type}, ${st.area} m², ${st.site}, finish ${['simple', 'considered', 'exceptional'][st.fin]}: ${money(build)} build, ${money(fee)} fee, ${months} months`;
  store.set('est', st);
}
const onChips = (sel, key, cast = v => v) => $(sel).addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; st[key] = cast(b.dataset.v); pressGroup(sel, st[key]); calc(); });
onChips('#eType', 'type'); onChips('#eSite', 'site'); onChips('#eFin', 'fin', Number);
area.addEventListener('input', () => { st.area = +area.value; calc(); });
calc();
$('#estForm').addEventListener('submit', e => e.preventDefault());

/* ---------- brief form (never sends) ---------- */
const done = $('#briefDone');
bindForm($('#briefForm'), d => {
  const ref = 'OS-' + String(Date.now()).slice(-5);
  done.hidden = false;
  done.innerHTML = `<p class="h3">Thank you, ${esc(d.name.split(' ')[0])}.</p>
  <p>This is a demo, so nothing was sent. In the studio, a partner would read your brief for ${esc(d.where)} and reply to <b>${esc(d.email)}</b> within two working days to arrange a site visit.</p>
  <dl class="sent-dl"><div><dt>Reference</dt><dd class="num">${ref}</dd></div><div><dt>Your estimate</dt><dd>${esc(d.estimate)}</dd></div></dl>`;
  done.focus();
  toast('Brief checked. Nothing was sent from this demo');
});

/* ---------- FAQ ---------- */
$('#faqs').innerHTML = faqs.map(([q, a], i) => `<details class="fq"${i ? '' : ' open'}><summary><span>${esc(q)}</span><i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('');
if (!reduce) $$('#faqs details').forEach(d => d.addEventListener('toggle', () => { if (d.open) d.querySelector('p').animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' }); }));
