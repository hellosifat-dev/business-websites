// Studio: team, history, and the materials library (filter by category, sort, pick a swatch to read it).
import { $, $$, esc, reduce, store, observe, imgLoad } from './site.js';
import { team, teamMore, history, materials, materialCats, projects, img } from './data.js';
import { swatch } from './swatch.js';

/* ---------- team ---------- */
$('#team').innerHTML = team.map((t, i) => `<article class="tm rv" style="--rd:${(i % 4) * 90}ms">
  <span class="ph tm-ph"><img class="lz" src="${img(t.photo, 600, 75, 750)}" alt="Portrait of ${esc(t.name)}" loading="lazy"></span>
  <h3>${esc(t.name)}</h3><p class="meta">${esc(t.role)}, ${esc(t.base)}, since ${t.since}</p><p>${esc(t.bio)}</p></article>`).join('');
$('#teamMore').textContent = `Also in the studio: ${teamMore.join('; ')}.`;
imgLoad($('#team')); $$('#team .rv').forEach(observe);

/* ---------- history ---------- */
$('#hist').innerHTML = history.map(([y, t]) => `<li class="rv"><span class="num hy">${y}</span><p>${esc(t)}</p></li>`).join('');
$$('#hist .rv').forEach(observe);
const hist = $('#hist');
if (!reduce) {
  const onS = () => { const r = hist.getBoundingClientRect(); const k = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height)); hist.style.setProperty('--hp', k.toFixed(3)); };
  addEventListener('scroll', onS, { passive: true }); onS();
} else hist.style.setProperty('--hp', 1);

/* ---------- materials library ---------- */
const grid = $('#mGrid'), card = $('#mCard');
const used = id => projects.filter(p => p.materials.includes(id));
const qsM = new URLSearchParams(location.search).get('m');
const saved = store.get('mat', {});
const st = { cat: saved.cat || 'All', sort: saved.sort || 'name', pick: (qsM && materials.some(m => m.id === qsM)) ? qsM : (saved.pick || 'lime') };
if (qsM) st.cat = 'All';

$('#mCats').innerHTML = ['All', ...materialCats].map(c => `<button class="chip" type="button" data-c="${c}" aria-pressed="${c === st.cat}">${c} <span class="ct">${c === 'All' ? materials.length : materials.filter(m => m.cat === c).length}</span></button>`).join('');
$$('[data-ms]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ms === st.sort)));

const maxKm = 400, maxC = 30;
function showCard(m) {
  const u = used(m.id);
  const kmW = Math.min(1, m.km / maxKm), cW = Math.abs(m.carbon) / maxC;
  card.innerHTML = `<div class="mc-sw">${swatch(m, 'big-' + m.id)}</div>
  <div class="mc-b"><p class="meta">${esc(m.cat)}</p><h3 class="h3">${esc(m.name)}</h3><p>${esc(m.note)}</p>
  <dl class="mc-dl">
    <div><dt>From</dt><dd>${esc(m.origin)}</dd></div>
    <div class="bar"><dt>Distance to Porto</dt><dd><span class="num">${m.km.toLocaleString('en-GB')} km${m.km > maxKm ? ', by sea' : ''}</span><i style="--w:${kmW}"></i></dd></div>
    <div class="bar ${m.carbon < 0 ? 'neg' : ''}"><dt>Embodied carbon</dt><dd><span class="num">${m.carbon > 0 ? '+' : ''}${m.carbon} kg CO₂e per m²${m.carbon < 0 ? ', stored' : ''}</span><i style="--w:${cW}"></i></dd></div>
    <div><dt>Finish</dt><dd>${esc(m.finish)}</dd></div>
    <div><dt>Care</dt><dd>${esc(m.care)}</dd></div>
  </dl>
  <p class="meta mc-used">${u.length ? `Used in ${u.map(p => `<a class="tlink" href="project.html?id=${p.id}">${esc(p.name)}</a>`).join(', ')}` : 'In the library, waiting for the right project.'}</p></div>`;
  if (!reduce) card.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.15,1)' });
}
function render() {
  let list = materials.filter(m => st.cat === 'All' || m.cat === st.cat);
  const by = { name: (a, b) => a.name.localeCompare(b.name), km: (a, b) => a.km - b.km, carbon: (a, b) => a.carbon - b.carbon }[st.sort];
  list = list.slice().sort(by);
  if (!list.some(m => m.id === st.pick)) st.pick = list[0].id;
  grid.innerHTML = list.map(m => `<button type="button" class="mt" data-m="${m.id}" aria-pressed="${m.id === st.pick}"><span class="mt-sw">${swatch(m)}</span><b>${esc(m.name)}</b><span class="meta num">${st.sort === 'carbon' ? `${m.carbon > 0 ? '+' : ''}${m.carbon} kg CO₂e` : `${m.km.toLocaleString('en-GB')} km`}</span></button>`).join('');
  showCard(materials.find(m => m.id === st.pick));
  store.set('mat', st);
}
$('#mCats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; st.cat = b.dataset.c; $$('[data-c]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); render(); });
$$('[data-ms]').forEach(b => b.addEventListener('click', () => { st.sort = b.dataset.ms; $$('[data-ms]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); render(); }));
grid.addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (!b) return;
  st.pick = b.dataset.m; $$('[data-m]', grid).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  showCard(materials.find(m => m.id === st.pick)); store.set('mat', st);
  if (matchMedia('(max-width: 960px)').matches) card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
});
render();
