// Treatment detail (?id=): hero with a shared-element view transition, scroll-drawn steps, facts, team, FAQ.
import { treatments, dentists, coverLabels, U, fmtMoney, byId } from './data.js';
import { init, reduced, bot, esc, params, watch } from './site.js';

const $ = (s) => document.querySelector(s);
const t = byId(treatments, params.get('id') || '');
const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const tick = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#c9ecdf"/><path d="M7.5 12.5l3 3 6-6.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

if (!t) {
  $('#tx').remove();
  $('#tx-missing').hidden = false;
  document.title = 'Treatment not found | BrightSmile Dental Studio';
  init();
} else render();

function card(x) {
  return `<li class="tcard"><a href="treatment.html?id=${x.id}">
    <span class="tc-cat">${esc(x.cat)}</span>
    <span class="tc-img ph"><img src="${U(x.img, 760, '&h=520')}" alt="${esc(x.alt)}" width="760" height="520" decoding="async" style="view-transition-name:tx-${x.id}"></span>
    <span class="tc-body"><h3 style="view-transition-name:tt-${x.id}">${esc(x.name)}</h3><p>${esc(x.short)}</p>
    <span class="tc-foot"><span class="tc-price num">${fmtMoney(x.min)}–${fmtMoney(x.max)}<small>${esc(x.unit)}</small></span><span class="tc-go" aria-hidden="true">${arrow}</span></span></span></a></li>`;
}

function render() {
  $('#tx-missing').remove();
  document.title = `${t.name}: steps and prices | BrightSmile Dental Studio`;
  document.querySelector('meta[name="description"]').setAttribute('content', `${t.name} at BrightSmile in Maple Hill: ${t.short} ${fmtMoney(t.min)} to ${fmtMoney(t.max)} ${t.unit}.`);
  $('#crumb').textContent = t.name;
  $('#tx-cat').textContent = t.cat;
  const h1 = $('#tx-title'); h1.textContent = t.name; h1.style.viewTransitionName = `tt-${t.id}`; h1.setAttribute('data-split', '');
  $('#tx-short').textContent = t.short;
  $('#tx-meta').innerHTML = [['Takes', t.duration], ['Visits', t.visits], ['Insurance', coverLabels[t.cover].replace('Usually covered', 'Covered')]]
    .map(([k, v]) => `<li><span>${k}</span><b>${esc(v)}</b></li>`).join('');
  $('#tx-book').href = `book.html?t=${t.id}`;
  $('#tx-est').href = `costs.html?add=${t.id}`;
  const img = $('#tx-img img');
  img.src = U(t.img, 1100, '&h=968'); img.alt = t.alt; img.style.viewTransitionName = `tx-${t.id}`;
  const price = $('#tx-price');
  const setP = (k) => { price.textContent = `${fmtMoney(t.min * k)}–${fmtMoney(t.max * k)}`; };
  if (reduced || bot) setP(1); else { setP(0); const t0 = performance.now(); (function f(n) { const k = Math.min(1, (n - t0) / 1400); setP(1 - Math.pow(1 - k, 4)); if (k < 1) requestAnimationFrame(f); })(t0); }

  $('#tx-intro').innerHTML = t.intro.map((p) => `<p class="fade">${esc(p)}</p>`).join('');
  $('#tx-good').innerHTML = t.goodFor.map((g) => `<li>${tick}<span>${esc(g)}</span></li>`).join('');
  const mins = t.steps.every((x) => / min$/.test(x[2])) ? t.steps.reduce((s, x) => s + parseInt(x[2], 10), 0) : 0;
  $('#tx-total').textContent = mins ? `About ${mins} minutes in the chair` : t.duration;
  $('#tx-steps').innerHTML = t.steps.map(([h, p, time], i) => `<li class="step"><span class="sn" aria-hidden="true">${i + 1}</span><h3>${esc(h)}<small>${esc(time)}</small></h3><p>${esc(p)}</p></li>`).join('');

  const docs = t.team.map((id) => byId(dentists, id)).filter(Boolean);
  $('#tx-specs').innerHTML = [['Price range', `${fmtMoney(t.min)} to ${fmtMoney(t.max)}`], ['Charged', t.unit], ['Time in the chair', t.duration], ['Visits', t.visits], ['Numbing', t.numbing], ['Recovery', t.recovery], ['Insurance', coverLabels[t.cover]], ['Payment plan', t.max >= 500 ? '0% over 6 to 18 months' : 'Pay on the day']]
    .map(([k, v]) => `<div class="fade"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#tx-gallery').innerHTML = t.gallery.map(([id, alt], i) => `<figure class="ph reveal" style="--rd:${i * 120}ms"><img src="${U(id, i ? 700 : 1100, i ? '&h=600' : '&h=760')}" alt="${esc(alt)}" width="${i ? 700 : 1100}" height="${i ? 600 : 760}" decoding="async"></figure>`).join('');
  $('#tx-who').innerHTML = docs.map((d) => `<a class="who" href="about.html#${d.id}"><img src="${U(d.img, 160, '&h=160')}" alt="" width="76" height="76"><span><b>${esc(d.name)}</b><span>${esc(d.role)}</span></span><span class="tc-go" aria-hidden="true">${arrow}</span></a>`).join('');
  $('#tx-faq').innerHTML = t.faq.map(([q, a]) => `<details><summary>${esc(q)}<i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('');

  const byRank = [...treatments].sort((a, b) => a.rank - b.rank);
  const others = byRank.filter((x) => x.id !== t.id);
  const rel = [...others.filter((x) => x.cat === t.cat), ...others.filter((x) => x.cat !== t.cat)].slice(0, 3);
  $('#tx-rel').innerHTML = rel.map(card).join('');
  const i = byRank.indexOf(t), prev = byRank[(i - 1 + byRank.length) % byRank.length], next = byRank[(i + 1) % byRank.length];
  $('#tx-pn').innerHTML = `<a class="prev" href="treatment.html?id=${prev.id}"><span>Previous</span><b>${esc(prev.name)}</b></a><a class="next" href="treatment.html?id=${next.id}"><span>Next</span><b>${esc(next.name)}</b></a>`;

  init();
  rail();
}

/* steps: the rail fills as you scroll and each number lights up when it passes the middle of the screen */
function rail() {
  const ol = $('#tx-steps'), steps = [...ol.children];
  const css = CSS.supports('animation-timeline: view()') && !reduced;
  if (css) ol.classList.add('css-tl');
  if (reduced || bot) { steps.forEach((s) => s.classList.add('lit')); return; }
  let raf = 0;
  const upd = () => {
    raf = 0;
    const r = ol.getBoundingClientRect(), mid = innerHeight * 0.6;
    if (!css) ol.style.setProperty('--rail', Math.min(1, Math.max(0, (mid - r.top) / r.height)).toFixed(3));
    steps.forEach((s) => s.classList.toggle('lit', s.getBoundingClientRect().top < mid));
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  upd();
  steps.forEach(watch);
}
