// Coaches index: cards rendered from data, program filter with FLIP.
import { $, $$, esc, reduce, tilt } from './site.js';
import { coaches, programs, img, srcset } from './data.js';

const prog = Object.fromEntries(programs.map((p) => [p.id, p]));
const grid = $('#coGrid');
const arrow = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M2 9h13M10 4l5 5-5 5"/></svg>';
grid.innerHTML = coaches.map((c) => `
  <a class="co-card tilt" href="coach.html?id=${c.id}" data-p="${c.programs.join(' ')}">
    <span class="ph"><img src="${img(c.photo, 900)}" srcset="${srcset(c.photo, [500, 900, 1300])}" sizes="(max-width: 760px) 92vw, (max-width: 1100px) 46vw, 31vw" alt="${esc(c.alt)}" loading="lazy" decoding="async" style="view-transition-name: coach-${c.id}"></span>
    <span class="co-yrs">${c.years}<small>years</small></span>
    <div class="co-b"><h2 class="x">${c.name}</h2><p>${c.role}. ${c.hook}.</p>
      <span class="chips">${c.programs.map((p) => `<span class="chip" style="--c:${prog[p].color}"><i></i>${prog[p].name}</span>`).join('')}</span></div>
    <span class="co-more">${arrow}</span>
  </a>`).join('');
tilt(grid);

const filter = $('#coFilter');
filter.innerHTML = `<button type="button" class="fchip" data-p="" aria-pressed="true" style="--c:var(--chalk)"><i></i>All coaches</button>` +
  programs.map((p) => `<button type="button" class="fchip" data-p="${p.id}" style="--c:${p.color}" aria-pressed="false"><i></i>${p.name}</button>`).join('');
filter.addEventListener('click', (e) => {
  const b = e.target.closest('.fchip'); if (!b) return;
  const p = b.dataset.p;
  $$('.fchip', filter).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  const cards = $$('.co-card', grid);
  const first = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
  cards.forEach((c) => c.classList.toggle('hide', !!p && !c.dataset.p.split(' ').includes(p)));
  const shown = cards.filter((c) => !c.classList.contains('hide'));
  $('#coCount').textContent = `${shown.length} coaches ${p ? 'teach ' + prog[p].name : 'in total'}`;
  if (reduce) return;
  shown.forEach((c, k) => {
    const a = first.get(c), b2 = c.getBoundingClientRect();
    if (a.width === 0) { c.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: k * 40, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); return; }
    const dx = a.left - b2.left, dy = a.top - b2.top;
    if (dx || dy) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' });
  });
});
