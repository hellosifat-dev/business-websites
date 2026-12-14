import { $, $$, order, reduced, clamp, word, cap, esc, money, check, params, store, toast } from './core.js';
import { TABLES, SLOTS, ADDRESS } from './data.js';
let n = order.count ? order.data.guests : 2, day = null, slot = null, table = null;
const SLEEVE = ['#E2503C', '#2A4EC2', '#E79A0C', '#1C6B4B', '#C41F58', '#5A4AA8', '#FF9248', '#1B1430'], SKIN = ['#8d5a3b', '#e2b08c', '#c98d62', '#5d3a28', '#f0c7a6', '#a86f48'];
const dates = []; { const t = new Date(); t.setHours(0, 0, 0, 0); for (let i = 0; dates.length < 12; i++) { const d = new Date(t); d.setDate(t.getDate() + i); dates.push(d); } }
const key = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const past = (d, s) => { const x = new Date(d); x.setHours(...s.split(':').map(Number)); return x < new Date(); };
const taken = (t) => { if (!day || !slot) return 0; const h = hash(key(day) + slot + t.id), busy = [5, 6, 0].includes(day.getDay()) && slot > '17' ? .55 : .3; return t.shared ? Math.floor(h * 8) : h < busy ? t.seats : 0; };
const free = (t) => t.seats - taken(t), fits = (t) => free(t) >= n && (t.shared || t.seats - n <= 3 || t.seats <= 4);
const fmt = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
$('#days').innerHTML = dates.map((d, i) => `<button type="button" data-i="${i}" aria-pressed="false"${d.getDay() === 1 ? ' disabled' : ''}><span>${d.toLocaleDateString('en-GB', { weekday: 'short' })}</span><b>${d.getDate()}</b></button>`).join('');
$('#times').innerHTML = SLOTS.map((s) => `<button type="button" data-s="${s}" aria-pressed="false">${s}</button>`).join('');

const plan = $('#plan'), NS = 'http://www.w3.org/2000/svg';
plan.innerHTML = `<defs><pattern id="fl" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M0 0h28v28H0zM28 28h28v28H28z" fill="#1B1430" opacity=".06"/></pattern></defs><rect x="6" y="6" width="988" height="628" rx="20" fill="#FFF6E3" stroke="#1B1430" stroke-width="10"/><rect x="11" y="11" width="770" height="618" rx="14" fill="url(#fl)"/><path d="M786 10v160M786 250v380" stroke="#1B1430" stroke-width="10"/><path d="M786 170a80 80 0 0 1 78 80" fill="none" stroke="#1B1430" stroke-width="3" stroke-dasharray="5 8"/>
<g fill="#A3CFEC" stroke="#1B1430" stroke-width="4"><rect x="1" y="70" width="14" height="110"/><rect x="1" y="250" width="14" height="110"/><rect x="1" y="440" width="14" height="110"/></g><path d="M400 634h120" stroke="#FFF6E3" stroke-width="12"/><path d="M400 628a118 118 0 0 1 118-108" fill="none" stroke="#1B1430" stroke-width="3" stroke-dasharray="5 8"/>
<g font-family="Gabarito" font-weight="600" font-size="20" fill="#1B1430"><text x="30" y="42">Pearl Row</text><text x="530" y="612">Door</text><text x="810" y="60">The yard</text></g><rect x="430" y="14" width="340" height="38" rx="8" fill="#C93524"/><text x="600" y="40" text-anchor="middle" font-family="Bagel Fat One" font-size="22" fill="#FFF6E3">Kitchen</text>`;
TABLES.forEach((t) => {
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'tb'); g.dataset.id = t.id; g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
  const chairs = Array.from({ length: t.seats }, (_, i) => { const a = i / t.seats * Math.PI * 2 + (t.seats === 2 ? Math.PI / 2 : Math.PI / t.seats), r = t.r + 17; return `<circle class="ch" cx="${t.x + Math.sin(a) * r}" cy="${t.y - Math.cos(a) * r}" r="13"/>`; }).join('');
  g.innerHTML = `<circle cx="${t.x}" cy="${t.y}" r="${t.r + 34}" fill="transparent"/>${chairs}<g class="who"></g><circle class="top" cx="${t.x}" cy="${t.y}" r="${t.r}"/>${t.shared ? `<circle cx="${t.x}" cy="${t.y}" r="58" class="sus"/>` : ''}<g class="arms"></g><text x="${t.x}" y="${t.y + 9}" text-anchor="middle" font-family="Bagel Fat One" font-size="${t.shared ? 34 : 26}">${t.seats}</text>`; plan.append(g);
});
/* two elbows on the table for every guest */
function arms(t) {
  let heads = '', out = ''; for (let i = 0; i < n; i++) { const deg = i / n * 360 + (n === 2 ? 90 : 0), r = t.r, k = r < 45 ? .72 : r > 100 ? 1 : .86, c = SLEEVE[i % 8], s = SKIN[i % 6];
    heads += `<g transform="translate(${t.x} ${t.y}) rotate(${deg}) translate(0 ${-r - 17})"><g class="sit" style="--i:${i}"><ellipse rx="${25 * k}" ry="13" fill="${c}"/><circle cy="-3" r="${12 * k}" fill="#33201a"/></g></g>`;
    out += `<g transform="translate(${t.x} ${t.y}) rotate(${deg}) translate(0 ${-r})"><g class="sit" style="--i:${i}">${[-1, 1].map((q) => `<g transform="translate(${q * 15 * k} 2) rotate(${q * 24}) scale(${k})"><rect x="-6" y="-8" width="12" height="27" rx="6" fill="${c}"/><circle cy="22" r="6" fill="${s}"/></g>`).join('')}</g></g>`; }
  return [heads, out];
}
function paint() {
  $('#b-n').textContent = n; $('#b-less').disabled = n <= 1; $('#b-more').disabled = n >= 12;
  $$('#days button').forEach((b) => b.setAttribute('aria-pressed', dates[b.dataset.i] === day)); $$('#times button').forEach((b) => { const p = day && past(day, b.dataset.s); b.disabled = !!p; if (p && slot === b.dataset.s) slot = null; b.setAttribute('aria-pressed', b.dataset.s === slot); });
  if (table && !fits(table)) { $('#plan-note').textContent = `${table.name} does not work for ${word(n)} at that time. Pick another.`; table = null; }
  TABLES.forEach((t) => {
    const g = $(`[data-id=${t.id}]`, plan), ok = fits(t), full = free(t) < n, me = t === table; g.classList.toggle('no', !ok); g.classList.toggle('me', me); g.setAttribute('aria-disabled', !ok); g.setAttribute('aria-pressed', me);
    g.setAttribute('aria-label', `${t.name}, seats ${t.seats}${t.shared ? `, ${free(t)} free` : ''}${ok ? '' : full ? ', taken or too small' : ', too big for you'}`); const tk = taken(t); $$('.ch', g).forEach((c, i) => c.classList.toggle('busy', i < tk)); const [a, b] = me ? arms(t) : ['', '']; $('.who', g).innerHTML = a; $('.arms', g).innerHTML = b;
  });
  const o = order.count; $('#b-sum').innerHTML = `${cap(word(n))} guest${n === 1 ? '' : 's'}${day ? `, ${fmt(day)}` : ''}${slot ? ` at ${slot}` : ''}${table ? `, ${table.name.toLowerCase()}` : ''}.${o ? ` We will have ${word(o)} plate${o === 1 ? '' : 's'} ready, ${money(order.total)}.` : ''}`;
}
$('#b-less').addEventListener('click', () => { n = clamp(n - 1, 1, 12); paint(); }); $('#b-more').addEventListener('click', () => { n = clamp(n + 1, 1, 12); paint(); });
$('#days').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { day = dates[b.dataset.i]; paint(); } }); $('#times').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { slot = b.dataset.s; paint(); } });
const choose = (g) => { const t = TABLES.find((x) => x.id === g.dataset.id); if (!fits(t)) { $('#plan-note').textContent = free(t) < n ? (t.seats < n ? `${t.name} seats ${word(t.seats)}. You are ${word(n)}.` : `${t.name} is taken at that time.`) : `${t.name} is kept for bigger groups. You would rattle.`; if (!reduced) g.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], 220); return; } table = t; $('#plan-note').textContent = `${t.name}. ${t.note}`; paint(); };
plan.addEventListener('click', (e) => { const g = e.target.closest('.tb'); if (g) choose(g); }); plan.addEventListener('keydown', (e) => { const g = e.target.closest('.tb'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(g); } });
{ const want = params.get('day'), W = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']; day = dates.find((d) => d.getDay() !== 1 && (want ? W[d.getDay()] === want : true) && !past(d, '20:00')); slot = past(day, '18:45') ? '20:00' : '18:45'; }
paint(); { const f = TABLES.find((t) => fits(t) && !t.shared) || TABLES.find(fits); if (f) { table = f; $('#plan-note').textContent = `${f.name}. ${f.note}`; paint(); } }

$('[data-form=book]').addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target; if (!check(f)) return; if (!day || !slot || !table) { $('.err', f).textContent = !table ? 'Pick a table on the floor plan.' : 'Pick a day and a time.'; return; }
  const v = new FormData(f), ref = 'TE' + Math.floor(1000 + hash(key(day) + slot + v.get('email')) * 8999), t = $('#ticket'); store.set('booking', { ref, n, day: key(day), slot, table: table.id });
  const plates = order.list.flatMap((x) => Array(x.qty).fill(x.d)).slice(0, 7);
  t.innerHTML = `<div class="tk"><h2>See you ${fmt(day).split(' ')[0]}, ${esc(v.get('name').split(' ')[0])}</h2><p class="tk-big">${slot}</p><p>${fmt(day)}. ${cap(word(n))} guest${n === 1 ? '' : 's'}, ${word(n * 2)} elbows, ${esc(table.name.toLowerCase())}.<br>${esc(ADDRESS)}</p><p>Your reference is <b>${ref}</b>. We hold the table for fifteen minutes.</p><button class="btn line" type="button" id="again">Change the booking</button></div><div class="tk-p">${plates.map((d, i) => `<img src="img/s/${d.id}.webp" alt="" width="360" height="360" style="--i:${i}">`).join('') || '<img src="img/biryani.webp" alt="" width="800" height="800" style="--i:0">'}</div>`;
  f.hidden = true; t.hidden = false; t.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); $('#again').addEventListener('click', () => { t.hidden = true; f.hidden = false; }); toast('Your table is booked');
});
