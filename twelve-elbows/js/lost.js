import { $, DISHES, spinnable, reduced } from './core.js';
const r = $('#lost'), n = DISHES.length; r.innerHTML = `<div class="lost-turn">${DISHES.map((d, i) => { const a = i / n * Math.PI * 2, s = `left:${50 + Math.sin(a) * 38}%;top:${50 - Math.cos(a) * 38}%`; return i === 4 ? `<b style="${s}">404</b>` : `<a href="dish.html?id=${d.id}" style="${s}" aria-label="${d.name}"><img src="img/s/${d.id}.webp" alt="" width="360" height="360"></a>`; }).join('')}</div>`;
const s = spinnable(r, $('.lost-turn')); if (!reduced) setTimeout(() => s.push(.09), 500);
