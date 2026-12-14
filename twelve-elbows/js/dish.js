import { $, $$, DISHES, dish, house, reduced, money, esc, clothBg, spinnable, addDish, params, clamp, setCloth, store, word } from './core.js';
const d = dish(params.get('id')) || DISHES[0], h = house(d.house), i = DISHES.indexOf(d), prev = DISHES[(i + 11) % 12], next = DISHES[(i + 1) % 12];
setCloth(d); document.title = `${d.name} | Twelve Elbows`; $('meta[name=description]').content = d.line; $('link[rel=canonical]').href = `https://twelve-elbows.sifat.codes/dish.html?id=${d.id}`;
const spice = ['Not spicy', 'A little warm', 'Properly warm'][d.spice], DIET = { veg: 'Vegetarian', vegan: 'Vegan', nutfree: 'No nuts', dairyfree: 'No dairy' };
$('#dish').innerHTML = `
<section class="dhero" style="background:${clothBg(d, 110)}">
  <div class="dtext"><h1>${esc(d.name)}</h1><p class="dline">${esc(d.line)}</p>
  <p class="dfacts">Feeds ${word(d.feeds)} with other plates. ${spice}. ${d.kcal} kcal.<br>${esc(d.when)}.</p>
  <div class="do-row dbuy"><b>${money(d.price)}</b><button class="btn" type="button" id="add">Put it on our table</button></div></div>
  <div class="dplate" id="dplate"><img src="img/${d.id}.webp" alt="${esc(d.name)}, seen from above" width="800" height="800"></div>
</section>
<section class="dstory"><div class="dhouse" style="--door:${h.door}"><span class="minidoor" aria-hidden="true"><b>${h.no}</b></span><div><h2>${esc(h.who)} at number ${h.no}</h2><p>${esc(d.story)}</p><p><a href="street.html#${h.id}">Meet the household</a></p></div></div>
<div class="dall"><h2>What is in it</h2><p>Contains ${d.allergens.map((a) => a.toLowerCase()).join(', ')}.${d.diet.length ? ' ' + d.diet.map((x) => DIET[x]).filter(Boolean).join(', ') + '.' : ''}</p><p>Our kitchen handles nuts, gluten and shellfish every day. Tell us when you book.</p></div></section>
<section class="recipe" aria-labelledby="rc-h"><div class="rcard"><div class="rtop"><h2 id="rc-h">Make it at home</h2><div class="guests"><button type="button" id="r-less" aria-label="One person fewer">−</button><output id="r-n">4</output><button type="button" id="r-more" aria-label="One person more">+</button><span>people</span></div></div>
<ul class="ings" id="ings"></ul></div>
<ol class="steps">${d.steps.map((s) => `<li><p>${esc(s)}</p></li>`).join('')}</ol><p class="rtime">${d.time >= 180 ? `Allow ${Math.round(d.time / 60)} hours, most of it asleep.` : `Allow ${d.time} minutes.`}</p></section>
<nav class="pass" aria-label="Other dishes"><a href="dish.html?id=${prev.id}" style="background:${clothBg(prev, 70)};color:${prev.cloth[2]}"><img src="img/s/${prev.id}.webp" alt="" width="360" height="360" loading="lazy"><span>Pass to the left<b>${esc(prev.name)}</b></span></a><a href="dish.html?id=${next.id}" style="background:${clothBg(next, 70)};color:${next.cloth[2]}"><span>Pass to the right<b>${esc(next.name)}</b></span><img src="img/s/${next.id}.webp" alt="" width="360" height="360" loading="lazy"></a></nav>`;
const plate = $('#dplate'), s = spinnable(plate);
$('#add').addEventListener('click', () => { const r = plate.getBoundingClientRect(); addDish(d.id, { x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 }); if (!reduced) s.push(.2); });
if (!reduced) { let last = scrollY; addEventListener('scroll', () => { if (last < innerHeight * 1.2) s.push(clamp((scrollY - last) * .00045, -.05, .05)); last = scrollY; }, { passive: true }); $$('.pass a').forEach((a) => { const q = spinnable(a, $('img', a)); a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && q.push(.07)); }); }
/* the recipe, scaled; tick things off as you find them */
let n = store.get('people', 4); const got = new Set();
const nice = (q, u) => { if (u === 'g' || u === 'ml') { const r = q < 50 ? 5 : q < 300 ? 10 : 25; return Math.round(q / r) * r || Math.round(q); } const w = Math.floor(q + .04), f = q - w, F = [[.25, '¼'], [.33, '⅓'], [.5, '½'], [.67, '⅔'], [.75, '¾']]; if (u === 'kg' || u === 'litres') return Math.round(q * 10) / 10; if (f < .13) return w || '¼'; if (f > .87) return w + 1; return (w || '') + F.reduce((a, b) => Math.abs(b[0] - f) < Math.abs(a[0] - f) ? b : a)[1]; };
function paint() {
  store.set('people', n); $('#r-n').textContent = n; $('#r-less').disabled = n <= 1; $('#r-more').disabled = n >= 12;
  $('#ings').innerHTML = d.ing.map(([q, u, t], k) => { const v = nice(q * n / 4, u); return `<li><label><input type="checkbox" data-k="${k}"${got.has(k) ? ' checked' : ''}><b>${v}${u ? ' ' + u : ''}</b><span>${esc(t)}</span></label></li>`; }).join('');
}
$('#ings').addEventListener('change', (e) => { const k = +e.target.dataset.k; e.target.checked ? got.add(k) : got.delete(k); });
$('#r-less').addEventListener('click', () => { n = clamp(n - 1, 1, 12); paint(); }); $('#r-more').addEventListener('click', () => { n = clamp(n + 1, 1, 12); paint(); }); paint();
