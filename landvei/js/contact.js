// The clock: turn the hand and see who answers at that hour.
import { $, $$, esc, initForm, clamp, reduced } from './core.js';
import { PEOPLE } from './data.js';
const svg = $('#dial'), sec = $('.clock-s'), crew = $('.crew'), P = (r, h) => { const a = h / 24 * Math.PI * 2 + Math.PI; return [Math.sin(a) * r, -Math.cos(a) * r]; };
const arc = (r, a, b) => { const l = (b - a + 24) % 24, [x, y] = P(r, a), [X, Y] = P(r, b); return `M${x.toFixed(1)} ${y.toFixed(1)}A${r} ${r} 0 ${l > 12 ? 1 : 0} 1 ${X.toFixed(1)} ${Y.toFixed(1)}`; };
const COL = ['#D0301F', '#1D6F82', '#24479A', '#12302E', '#8A5A2B', '#3F8F6B'];
svg.innerHTML = `<circle r="252" fill="#F6F4EC"/>${Array.from({ length: 24 }, (_, h) => { const [x, y] = P(224, h), [a, b] = P(244, h), [c, d] = P(232, h); return h % 3 ? `<path d="M${a} ${b}L${c} ${d}" stroke="#12302E" stroke-width="3"/>` : `<text x="${x}" y="${y + 9}" text-anchor="middle" font-family="Anybody" font-weight="850" font-size="26" fill="#12302E">${h}</text>`; }).join('')}${PEOPLE.map((p, i) => `<path class="sh" d="${arc(190 - i * 21, ...p.on)}" fill="none" stroke="${COL[i]}" stroke-width="15" stroke-linecap="round"/>`).join('')}<g id="hand"><path d="M0 0V-206" stroke="#12302E" stroke-width="7" stroke-linecap="round"/><g transform="translate(0 -158)"><rect x="-27" y="-18" width="54" height="36" rx="3" fill="#D0301F" stroke="#F6F4EC" stroke-width="3"/><path d="M-26-9h52M-26 9h52" stroke="#F6F4EC" stroke-width="2"/></g></g><circle r="58" fill="#12302E"/><text id="hh" y="10" text-anchor="middle" font-family="Anybody" font-weight="850" font-size="31" fill="#F6F4EC"></text>`;
crew.innerHTML = PEOPLE.map((p, i) => `<li><h2><svg width="22" height="14" aria-hidden="true"><rect width="22" height="14" rx="3" fill="${COL[i]}" stroke="#F6F4EC"/></svg>${p.name}</h2><span class="st"></span><span>${p.role}, ${p.city}</span><a class="tel" href="tel:${p.tel.replace(/\s/g, '')}">${p.tel}</a><p class="say">${p.say}</p></li>`).join('');

const SKY = [[0, '#16294A', 1], [4, '#274468', 1], [6, '#F3A77E', 0], [8, '#F9BD97', 0], [11, '#A9D3DC', 0], [16, '#BBDCE0', 0], [19, '#F2A36F', 0], [21, '#2B4470', 1], [24.01, '#16294A', 1]], hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), WORDS = ['nobody', 'one of us', 'two of us', 'three of us', 'four of us', 'five of us', 'all six of us']; let hour = 0;
function set(h) {
  hour = ((h % 24) + 24) % 24; const H = Math.floor(hour), clock = `${H}:${String(Math.floor((hour % 1) * 4) * 15).padStart(2, '0')}`; $('#hand').setAttribute('transform', `rotate(${hour * 15 + 180})`); $('#hh').textContent = clock;
  let i = 1; while (SKY[i][0] < hour) i++; const a = SKY[i - 1], b = SKY[i], t = (hour - a[0]) / (b[0] - a[0]), A = hex(a[1]), B = hex(b[1]), flip = a[2] !== b[2], side = t < 0.5 ? a : b, c = flip ? hex(side[1]) : A.map((v, k) => Math.round(v + (B[k] - v) * t));
  sec.style.setProperty('--bg', `rgb(${c})`); sec.style.setProperty('--fg', side[2] ? '#F6F4EC' : '#12302E');
  const on = PEOPLE.map(p => (p.on[0] < p.on[1] ? hour >= p.on[0] && hour < p.on[1] : hour >= p.on[0] || hour < p.on[1])); [...crew.children].forEach((li, k) => { li.classList.toggle('off', !on[k]); $('.st', li).textContent = on[k] ? 'Awake' : `From ${PEOPLE[k].on[0]}:00`; }); $$('.sh', svg).forEach((s, k) => { s.style.opacity = on[k] ? 1 : 0.28; });
  const s = `At ${clock}, ${WORDS[on.filter(Boolean).length]} will pick up.`; if ($('#c-say').textContent !== s) $('#c-say').textContent = s; svg.setAttribute('aria-valuenow', H); svg.setAttribute('aria-valuetext', s);
}
let id = null, off = 0, touched = false; const ang = e => { const r = svg.getBoundingClientRect(); return (Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) / Math.PI / 2 * 24 + 36) % 24; };
svg.addEventListener('pointerdown', e => { touched = true; id = e.pointerId; try { svg.setPointerCapture(id); } catch (er) { /* synthetic */ } const a = ang(e), d = ((a - hour + 36) % 24) - 12; off = Math.abs(d) < 2 ? d : 0; if (!off) set(a); }); svg.addEventListener('pointermove', e => { if (e.pointerId === id) set(ang(e) - off); });
const up = () => { id = null; }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
svg.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); touched = true; set(Math.floor(hour) + d); } });
const n = new Date(), now = n.getHours() + n.getMinutes() / 60; if (reduced) set(now); else { set(now - 7); const t0 = performance.now(), run = t => { if (touched) return; const k = clamp((t - t0 - 500) / 1100); set(now - 7 * (1 - k) ** 3); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); }

initForm($('#c-form'), f => {
  const out = $('#c-done'); $('#c-form').hidden = true; out.hidden = false;
  out.innerHTML = `<div class="done" style="background:var(--snow)"><h3>Thank you, ${esc(f.get('name'))}</h3><p style="margin-top:10px">Someone who is awake will answer ${esc(f.get('email'))} within two hours, day or night. This is a demonstration site, so nothing was sent.</p><p style="margin-top:14px"><button type="button" class="plain" id="c-again">Write another message</button></p></div>`;
  out.focus(); $('#c-again').addEventListener('click', () => { out.hidden = true; $('#c-form').hidden = false; $('#c-form').reset(); $('#name').focus(); });
});
