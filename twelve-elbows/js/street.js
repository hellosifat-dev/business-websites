import { $, $$, DISHES, house, reduced, esc, clothBg, check, spinnable } from './core.js';
import { HOUSES } from './data.js';
/* washing line: seven cloths on pegs, each one swings when you brush past it */
const WEEK = [['Mon', null], ['Tue', 'haddad'], ['Wed', 'tran'], ['Thu', 'nair'], ['Fri', 'rahman'], ['Sat', 'pugh'], ['Sun', 'soler']], LONG = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
const pegs = $('#pegs'), first = (id) => DISHES.find((d) => d.house === id);
pegs.innerHTML = `<svg class="line" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8Q500 62 1000 8" fill="none" stroke="#1B1430" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>` + WEEK.map(([d, h], i) => `<button type="button" class="peg${h ? '' : ' bare'}" data-d="${d}" style="--drop:${(1 - Math.pow((i - 3) / 3.6, 2)) * 42}px" aria-pressed="false"><i></i><i></i><span class="sheet"${h ? ` style="background:${clothBg(first(h), 34)};color:${first(h).cloth[2]}"` : ''}><b>${d}</b></span></button>`).join('');
const sheets = $$('.peg').map((el) => ({ el, sh: $('.sheet', el), a: 0, v: 0, x: 0 }));
let raf = 0, lx = null;
const loop = () => { raf = 0; let live = false; sheets.forEach((s) => { s.v += -s.a * .045; s.v *= .955; s.a = Math.max(-26, Math.min(26, s.a + s.v)); if (Math.abs(s.a) + Math.abs(s.v) > .05) live = true; else s.a = 0; s.sh.style.transform = `perspective(700px) rotateX(${Math.abs(s.a) * -.7}deg) skewX(${-s.a * .55}deg) rotate(${s.a * .35}deg)`; }); if (live) raf = requestAnimationFrame(loop); };
const kick = (s, v) => { if (reduced) return; s.v += v; if (!raf) raf = requestAnimationFrame(loop); };
pegs.addEventListener('pointermove', (e) => { const dx = lx === null ? 0 : e.clientX - lx; lx = e.clientX; const s = sheets.find((q) => q.el === e.target.closest('.peg')); if (s) kick(s, Math.max(-2.4, Math.min(2.4, dx * .12))); }); pegs.addEventListener('pointerleave', () => { lx = null; });
function day(d) {
  const id = WEEK.find((w) => w[0] === d)[1], h = house(id); $$('.peg').forEach((p) => p.setAttribute('aria-pressed', p.dataset.d === d)); const s = sheets.find((q) => q.el.dataset.d === d); kick(s, 4);
  const c = $('#week-card'); c.classList.remove('swap'); void c.offsetWidth; c.classList.add('swap');
  if (!h) { c.innerHTML = `<div><h3>Monday: closed</h3><p>No cloth on the line. Linh sleeps, the pans soak, and Anand cooks for himself and will not say what.</p></div>`; return; }
  const ds = DISHES.filter((x) => x.house === id); c.innerHTML = `<div><h3>${LONG[d]} belongs to ${esc(h.who)}</h3><p>${esc(h.who.split(' ')[0])} picks the cloth, and ${ds.map((x) => `<a href="dish.html?id=${x.id}">${esc(x.name.toLowerCase())}</a>`).join(' and ')} come${ds.length > 1 ? '' : 's'} out first. Everything else on the menu is still there.</p><p><a class="btn" href="book.html?day=${d}">Book a ${LONG[d]}</a></p></div><div class="wplates">${ds.map((x) => `<span class="wp"><img src="img/s/${x.id}.webp" alt="" width="360" height="360"></span>`).join('')}</div>`;
  $$('.wp', c).forEach((p) => spinnable(p));
}
pegs.addEventListener('click', (e) => { const p = e.target.closest('.peg'); if (p) day(p.dataset.d); });
{ const t = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()]; day(t === "Mon" ? "Tue" : t); }

$('#homes').innerHTML = HOUSES.map((h, i) => { const ds = DISHES.filter((d) => d.house === h.id); return `<article class="home" id="${h.id}"><button type="button" class="minidoor big" style="--door:${h.door}" aria-label="Knock at number ${h.no}" aria-expanded="false"><b>${h.no}</b></button><div class="home-t"><h3>${esc(h.who)}</h3><p class="home-q">“${esc(h.quote)}”</p><p>${esc(h.job)}. ${esc(h.since)}.</p><p class="home-k" hidden>How to knock: ${esc(h.knock)}</p></div><div class="home-p">${ds.map((d) => `<a href="dish.html?id=${d.id}"><img src="img/s/${d.id}.webp" alt="" width="360" height="360" loading="lazy"><span>${esc(d.name)}</span></a>`).join('')}</div></article>`; }).join('');
$$('.home').forEach((el) => { const b = $('.minidoor', el), k = $('.home-k', el); b.addEventListener('click', () => { const o = k.hidden; k.hidden = !o; b.setAttribute('aria-expanded', o); b.classList.toggle('ajar', o); }); $$('.home-p a', el).forEach((a) => { const s = spinnable(a); a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && !reduced && s.push(.07)); }); });
if (location.hash.length > 1) setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView(), 60);

$('[data-form=apply]').addEventListener('submit', (e) => { e.preventDefault(); const f = e.target; if (!check(f)) return; const v = new FormData(f); f.classList.add('posted'); setTimeout(() => { f.innerHTML = `<div class="wide"><h3 tabindex="-1">It is on the mat</h3><p>Thank you, ${esc(v.get('name'))}. Seven people are now arguing about ${esc(v.get('dish'))}. One of them will knock at number ${esc(v.get('door'))} this week with a fork.</p></div>`; f.classList.remove('posted'); $('h3', f).focus({ preventScroll: true }); }, reduced ? 0 : 420); });
