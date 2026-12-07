// About: timeline, process steps, team and an FAQ whose answers open with a measured height.
import { timeline, process, agents, faq, img } from './data.js';
import { boot, reduced, T, esc } from './core.js';

const $ = s => document.querySelector(s);
const tel = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 2.5l2 4-1.6 1.4a10 10 0 0 0 5.2 5.2l1.4-1.6 4 2-.8 3.2C10 16.5 3.5 10 3.3 3.3z"/></svg>';
const mail = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 4.5h15v11h-15zM2.5 5l7.5 6 7.5-6"/></svg>';

$('#timeline').insertAdjacentHTML('beforeend', timeline.map((t, i) => `<li class="tl-item" style="--i:${i}"><span class="yr">${t.year}</span><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></li>`).join(''));
$('#steps').innerHTML = process.map((s, i) => `<li class="step" style="--i:${i}"><span class="n" aria-hidden="true">${i + 1}</span><h3><span class="sr">Step ${i + 1}: </span>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('');
$('#team-grid').innerHTML = agents.map((a, i) => `<article class="member" data-reveal style="--delay:${(i % 3) * 90}ms">
  <div class="ph"><img src="${img(a.photo, 800)}" alt="${esc(a.name)}" loading="lazy" decoding="async"></div>
  <h3>${esc(a.name)}</h3><p class="role">${esc(a.role)}, with us since ${a.since}</p><p class="bio">${esc(a.bio)}</p>
  <div class="links"><a class="icon-btn" href="tel:${a.tel}" aria-label="Call ${esc(a.name)} on ${a.phone}">${tel}</a><a class="icon-btn" href="mailto:${a.email}" aria-label="Email ${esc(a.name)}">${mail}</a></div>
</article>`).join('');

// FAQ: details/summary keeps it accessible; we animate the answer's height between states.
$('#faq').innerHTML = faq.map((f, i) => `<details${i === 0 ? ' open' : ''}><summary><span>${esc(f.q)}</span><i aria-hidden="true"></i></summary><div class="ans"><p>${esc(f.a)}</p></div></details>`).join('');
document.querySelectorAll('.faq details').forEach(d => {
  const sum = d.querySelector('summary'), ans = d.querySelector('.ans');
  sum.addEventListener('click', e => {
    if (reduced) return;
    e.preventDefault();
    if (d.dataset.busy) return; d.dataset.busy = 1;
    if (d.open) {
      const a = ans.animate([{ height: ans.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: T.base + 60, easing: 'cubic-bezier(.55, 0, .75, .2)' });
      a.onfinish = () => { d.open = false; delete d.dataset.busy; };
    } else {
      d.open = true;
      const h = ans.offsetHeight;
      const a = ans.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: T.slow + 60, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      a.onfinish = () => delete d.dataset.busy;
    }
  });
});

boot();
