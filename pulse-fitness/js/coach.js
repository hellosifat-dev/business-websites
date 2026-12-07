// Coach detail, rendered from data by ?id=.
import { $, esc, params, reduce, reveal, magnetic, tilt } from './site.js';
import { coaches, programs, timetable, dayNames, rooms, img, srcset } from './data.js';

const root = $('#coachRoot');
const idx = coaches.findIndex((c) => c.id === params.get('id'));
const prog = Object.fromEntries(programs.map((p) => [p.id, p]));
const arrow = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M2 9h13M10 4l5 5-5 5"/></svg>';

if (idx < 0) {
  document.title = 'Coach not found · Pulse Fitness';
  root.innerHTML = `<section class="missing">
    <p class="crumbs"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="coaches.html">Coaches</a></p>
    <h1 class="x">No coach by that name.</h1>
    <p class="lead">The link may be old, or the coach may have a new profile. All six of our coaches are on the coaches page.</p>
    <div class="ch-actions">${coaches.map((c) => `<a class="btn btn-line btn-sm" href="coach.html?id=${c.id}">${c.name}</a>`).join('')}</div>
  </section>`;
} else {
  const c = coaches[idx];
  const prev = coaches[(idx + coaches.length - 1) % coaches.length], next = coaches[(idx + 1) % coaches.length];
  const first = c.name.split(' ')[0];
  document.title = `${c.name}, ${c.role} · Pulse Fitness`;
  $('meta[name="description"]').setAttribute('content', `${c.name} coaches ${c.programs.map((p) => prog[p].name.toLowerCase()).join(' and ')} at Pulse Fitness in Brooklyn. ${c.quote}`);
  const week = timetable.filter((t) => t.coach === c.id).sort((a, b) => a.dayIndex - b.dayIndex || a.time.localeCompare(b.time));
  const others = coaches.filter((o) => o.id !== c.id && o.programs.some((p) => c.programs.includes(p))).slice(0, 3);
  root.innerHTML = `
  <section class="ch">
    <figure class="ch-ph"><img src="${img(c.photo, 1200)}" srcset="${srcset(c.photo, [600, 1000, 1500])}" sizes="(max-width: 1100px) 92vw, 46vw" alt="${esc(c.alt)}" fetchpriority="high" style="view-transition-name: coach-${c.id}"><span class="yrs">${c.years} years coaching</span></figure>
    <div class="ch-in">
      <p class="crumbs"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="coaches.html">Coaches</a></p>
      <p class="ch-role">${c.role}</p>
      <h1 class="x" data-split>${c.name}</h1>
      <p class="chips" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:18px">${c.programs.map((p) => `<span class="chip" style="--c:${prog[p].color}"><i></i>${prog[p].name}</span>`).join('')}</p>
      <blockquote class="ch-quote follow">&ldquo;${esc(c.quote)}&rdquo;</blockquote>
      <dl class="ch-stats">${c.stats.map(([n, l]) => `<div><dt class="sr">${l}</dt><dd><b class="tnum">${n}</b><span>${l}</span></dd></div>`).join('')}</dl>
      <div class="ch-actions"><a class="btn btn-volt magnetic" href="#week">Train with ${first} ${arrow}</a><a class="btn btn-line" href="coaches.html">All coaches</a></div>
    </div>
  </section>

  <section class="sec bio" aria-labelledby="bioTitle">
    <div class="bio-text"><h2 class="x" id="bioTitle" data-split>About ${first}.</h2>${c.bio.map((p) => `<p>${esc(p)}</p>`).join('')}
      <div class="certs">${c.certs.map((x) => `<span class="chip">${x}</span>`).join('')}</div></div>
    <div><h3 style="font-size:22px;margin-bottom:22px">Coaching style</h3>
      <div class="style-bars" id="styleBars">${c.style.map(([l, v], k) => `<div style="--k:${k};--v:${v}"><b>${l}<span class="tnum">${v}</span></b><i role="img" aria-label="${l}: ${v} out of 100"></i></div>`).join('')}</div>
      <p class="muted" style="margin-top:18px;font-size:15px">Scored by ${first}&rsquo;s members in our 2025 coaching survey, out of 100.</p></div>
  </section>

  <section class="sec" aria-label="Photos">
    <div class="gal">${c.gallery.map((g, i) => `<figure class="wipe"><img src="${img(g, i ? 800 : 1400)}" alt="${i === 0 ? `A session from ${first}'s classes` : 'Training on the Pulse floor'}" loading="lazy" decoding="async"></figure>`).join('')}</div>
  </section>

  <section class="sec" id="week" aria-labelledby="wkTitle">
    <div class="sec-head"><h2 class="x" id="wkTitle" data-split>This week with ${first}.</h2><p class="follow">${week.length} classes on the timetable. Book from here and the spot is held on the timetable page.</p></div>
    <ul class="wk-coach">${week.map((t) => `<li><p class="d">${dayNames[t.dayIndex].slice(0, 3)} ${t.time}<small>${t.min} min</small></p><div><h3>${t.name}</h3><p>${prog[t.program].name}, ${rooms[t.room].name}</p></div><p>${14 - t.booked > 0 ? `${14 - t.booked} of 14 spots left` : 'Full, waitlist open'}</p><a class="btn btn-line btn-sm" href="classes.html?day=${t.day}#${t.id}">${14 - t.booked > 0 ? 'Book spot' : 'Join waitlist'}</a></li>`).join('')}</ul>
  </section>

  <section class="sec" aria-label="Member review">
    <figure class="review"><blockquote>&ldquo;${esc(c.review.text)}&rdquo;</blockquote><figcaption><p>${esc(c.review.who)}</p></figcaption></figure>
  </section>

  ${others.length ? `<section class="sec" aria-labelledby="alsoTitle"><h2 class="x h2" id="alsoTitle" style="margin-bottom:var(--s4)">Also in the corner.</h2>
    <div class="co-grid">${others.map((o) => `<a class="co-card tilt" href="coach.html?id=${o.id}"><span class="ph"><img src="${img(o.photo, 800)}" alt="${esc(o.alt)}" loading="lazy" decoding="async" style="view-transition-name: coach-${o.id}"></span><span class="co-yrs">${o.years}<small>years</small></span><div class="co-b"><h3 class="x" style="font-size:clamp(40px,3.4vw,58px)">${o.name}</h3><p>${o.role}</p></div><span class="co-more">${arrow}</span></a>`).join('')}</div></section>` : ''}

  <nav class="sec pn" aria-label="More coaches">
    <a href="coach.html?id=${prev.id}"><img src="${img(prev.photo, 300)}" alt=""><span><small>Previous coach</small><b>${prev.name}</b></span></a>
    <a href="coach.html?id=${next.id}"><img src="${img(next.photo, 300)}" alt=""><span><small>Next coach</small><b>${next.name}</b></span></a>
  </nav>`;
  const bars = $('#styleBars');
  if (reduce) bars.classList.add('in');
  else new IntersectionObserver(([e], io) => { if (e.isIntersecting) { bars.classList.add('in'); io.disconnect(); } }, { rootMargin: '0px 0px -15% 0px' }).observe(bars);
}
reveal(root); magnetic(root); tilt(root);
