import { $, $$, DISHES, house, reduced, money, esc, clothBg, spinnable, addDish, order, word, cap } from './core.js';
const grid = $('#mgrid'), DIET = { veg: 'Vegetarian', vegan: 'Vegan', nutfree: 'No nuts', dairyfree: 'No dairy' };
grid.innerHTML = DISHES.map((d) => `<li class="tile" data-id="${d.id}" style="background:${clothBg(d, 64)};--ink:${d.cloth[2]};--a:${d.cloth[0]}">
  <a class="tplate" href="dish.html?id=${d.id}" aria-label="${esc(d.name)}, see the dish"><img src="img/${d.id}.webp" alt="" width="800" height="800" loading="lazy"></a>
  <div class="tinfo"><h2><a href="dish.html?id=${d.id}">${esc(d.name)}</a></h2><p class="tline">${esc(d.line)}</p><p class="twho">${esc(house(d.house).who)}, number ${house(d.house).no}</p></div>
  <div class="tbuy"><b>${money(d.price)}</b><button class="plus" type="button" aria-label="Put ${esc(d.name)} on our table"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg></button></div></li>`).join('');
const tiles = new Map($$('.tile').map((t) => [t.dataset.id, t]));
tiles.forEach((t, id) => {
  const p = $('.tplate', t), s = spinnable(p); p.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && !reduced && s.push(.07));
  $('.plus', t).addEventListener('click', () => { const r = p.getBoundingClientRect(); addDish(id, { x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 }); if (!reduced) s.push(.3); });
});
let course = 'all'; const diet = new Set();
function apply() {
  const was = new Map([...tiles].map(([id, t]) => [id, t.hidden ? null : t.getBoundingClientRect()]));
  const sort = $('#sort').value, by = { table: () => 0, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, mild: (a, b) => a.spice - b.spice }[sort];
  const list = DISHES.filter((d) => (course === 'all' || d.course === course) && [...diet].every((k) => d.diet.includes(k))).sort(by), keep = new Set(list.map((d) => d.id));
  list.forEach((d) => { const t = tiles.get(d.id); t.hidden = false; grid.append(t); }); tiles.forEach((t, id) => { if (!keep.has(id)) t.hidden = true; });
  grid.classList.toggle('few', list.length < 4); const n = list.length; $('#mcount').textContent = n === 12 ? '' : n ? `${cap(word(n))} plate${n === 1 ? '' : 's'} ${n === 1 ? 'fits' : 'fit'}.` : `Nothing fits all of that. Try without ${[...diet].map((k) => DIET[k].toLowerCase()).pop() || 'a filter'}.`;
  if (reduced) return; list.forEach((d, i) => {
    const t = tiles.get(d.id), a = was.get(d.id), b = t.getBoundingClientRect(), img = $('img', t);
    if (a) { const x = a.x - b.x, y = a.y - b.y; if (x || y) t.animate([{ transform: `translate(${x}px,${y}px)`, zIndex: 1 }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' }); } else t.animate([{ clipPath: 'inset(50%)' }, { clipPath: 'inset(0)' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)', delay: i * 25, fill: 'backwards' });
    img.animate([{ transform: `rotate(${-50 - i * 6}deg)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
}
$$('[data-course]').forEach((b) => b.addEventListener('click', () => { course = b.dataset.course; $$('[data-course]').forEach((x) => x.setAttribute('aria-pressed', x === b)); apply(); }));
$$('[data-diet]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.diet, on = !diet.has(k); on ? diet.add(k) : diet.delete(k); b.setAttribute('aria-pressed', on); apply(); }));
$('#sort').addEventListener('change', apply);
