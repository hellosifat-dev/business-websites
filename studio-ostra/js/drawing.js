// Architectural line drawings (plans and sections) generated from project data.
// Every stroke has pathLength="1" so it can be drawn with stroke-dashoffset.

const S = 40; // svg units per metre
const f = n => +(n * S).toFixed(2);
const m2 = (w, h) => Math.round(w * h);
const SMALL = /bath|wc|store|core|garage|sauna|pantry/i;

// 1D interval helpers for wall segments
const merge = iv => { iv.sort((a, b) => a[0] - b[0]); const out = []; for (const [a, b] of iv) { const l = out[out.length - 1]; if (l && a <= l[1] + 1e-6) l[1] = Math.max(l[1], b); else out.push([a, b]); } return out; };
const subtract = (iv, cut) => { let res = iv; for (const [c0, c1] of cut) { const next = []; for (const [a, b] of res) { if (c1 <= a || c0 >= b) { next.push([a, b]); continue; } if (c0 > a) next.push([a, c0]); if (c1 < b) next.push([c1, b]); } res = next; } return res.filter(([a, b]) => b - a > 0.05); };

export function renderPlan(plan, { title = '', sheet = 'A-101', idp = 'p' } = {}) {
  const { w, h } = plan;
  const ext = plan.ext || [[0, 0], [w, 0], [w, h], [0, h]];
  const P = 78, B = 96; // padding, bottom band
  const W = f(w) + P * 2, H = f(h) + P + B;
  const groups = { ext: [], walls: [], open: [], furn: [], labels: [], dims: [], sun: [] };
  const add = (g, s) => groups[g].push(s);
  const dr = (g, tag, attrs, cls = '') => add(g, `<${tag} class="dr ${cls}" pathLength="1" ${attrs}/>`);

  // exterior shell
  dr('ext', 'path', `d="M${ext.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')} Z"`, 'w-ext');

  // interior walls from room edges, minus exterior, open edges and door gaps
  const lines = {}; // key -> intervals
  const push = (k, a, b) => (lines[k] ||= []).push([Math.min(a, b), Math.max(a, b)]);
  for (const [, x, y, rw, rh] of plan.rooms) { push('h' + y, x, x + rw); push('h' + (y + rh), x, x + rw); push('v' + x, y, y + rh); push('v' + (x + rw), y, y + rh); }
  const cuts = {};
  const cut = (k, a, b) => (cuts[k] ||= []).push([Math.min(a, b), Math.max(a, b)]);
  ext.forEach((p, i) => { const q = ext[(i + 1) % ext.length]; if (p[1] === q[1]) cut('h' + p[1], p[0], q[0]); else cut('v' + p[0], p[1], q[1]); });
  for (const [x1, y1, x2, y2] of plan.open || []) { if (y1 === y2) cut('h' + y1, x1, x2); else cut('v' + x1, y1, y2); }
  const doors = plan.doors || [];
  for (const [hx, hy, r, a] of doors) { if (a % 180 === 0) cut('h' + hy, hx, hx + r * Math.sign(Math.cos(a * Math.PI / 180))); else cut('v' + hx, hy, hy + r * Math.sign(Math.sin(a * Math.PI / 180))); }
  for (const k of Object.keys(lines)) {
    const c = +k.slice(1);
    for (const [a, b] of subtract(merge(lines[k]), cuts[k] || [])) {
      if (k[0] === 'h') dr('walls', 'line', `x1="${f(a)}" y1="${f(c)}" x2="${f(b)}" y2="${f(c)}"`, 'w-int');
      else dr('walls', 'line', `x1="${f(c)}" y1="${f(a)}" x2="${f(c)}" y2="${f(b)}"`, 'w-int');
    }
  }

  // windows (auto: centred on exterior room edges)
  let win = plan.win;
  if (!win) {
    win = [];
    for (const [n, x, y, rw, rh] of plan.rooms) {
      const k = SMALL.test(n) ? 0.22 : 0.5;
      if (y === 0) win.push([x + rw * (1 - k) / 2, 0, x + rw * (1 + k) / 2, 0]);
      if (y + rh === h) win.push([x + rw * (1 - k) / 2, h, x + rw * (1 + k) / 2, h]);
      if (x === 0) win.push([0, y + rh * (1 - k) / 2, 0, y + rh * (1 + k) / 2]);
      if (x + rw === w) win.push([w, y + rh * (1 - k) / 2, w, y + rh * (1 + k) / 2]);
    }
  }
  for (const [x1, y1, x2, y2] of win) {
    add('open', `<line class="gap" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`);
    const hz = y1 === y2, o = 3.2;
    const a = hz ? `x1="${f(x1)}" y1="${f(y1) - o}" x2="${f(x2)}" y2="${f(y2) - o}"` : `x1="${f(x1) - o}" y1="${f(y1)}" x2="${f(x2) - o}" y2="${f(y2)}"`;
    const b = hz ? `x1="${f(x1)}" y1="${f(y1) + o}" x2="${f(x2)}" y2="${f(y2) + o}"` : `x1="${f(x1) + o}" y1="${f(y1)}" x2="${f(x2) + o}" y2="${f(y2)}"`;
    dr('open', 'line', a, 'glz'); dr('open', 'line', b, 'glz');
  }
  // doors: hinge, width, closed angle, swing
  for (const [hx, hy, r, a, s] of doors) {
    const ra = a * Math.PI / 180, c = [Math.cos(ra), Math.sin(ra)], o = [-c[1] * s, c[0] * s];
    const onExt = ext.some((p, i) => { const q = ext[(i + 1) % ext.length]; return (p[0] === q[0] && p[0] === hx) || (p[1] === q[1] && p[1] === hy); });
    if (onExt) add('open', `<line class="gap" x1="${f(hx)}" y1="${f(hy)}" x2="${f(hx + c[0] * r)}" y2="${f(hy + c[1] * r)}"/>`);
    dr('open', 'line', `x1="${f(hx)}" y1="${f(hy)}" x2="${f(hx + o[0] * r)}" y2="${f(hy + o[1] * r)}"`, 'leaf');
    const sweep = s > 0 ? 1 : 0;
    dr('open', 'path', `d="M${f(hx + c[0] * r)} ${f(hy + c[1] * r)} A${f(r)} ${f(r)} 0 0 ${sweep} ${f(hx + o[0] * r)} ${f(hy + o[1] * r)}"`, 'swing');
  }

  // furniture and stair
  for (const it of plan.furn || []) {
    if (it[0] === 'r') dr('furn', 'rect', `x="${f(it[1])}" y="${f(it[2])}" width="${f(it[3])}" height="${f(it[4])}"`, 'fn');
    else dr('furn', 'circle', `cx="${f(it[1])}" cy="${f(it[2])}" r="${f(it[3])}"`, 'fn');
  }
  if (plan.stair) {
    const [x, y, sw, sh, n] = plan.stair;
    dr('furn', 'rect', `x="${f(x)}" y="${f(y)}" width="${f(sw)}" height="${f(sh)}"`, 'fn');
    for (let i = 1; i < n; i++) dr('furn', 'line', `x1="${f(x + sw * i / n)}" y1="${f(y)}" x2="${f(x + sw * i / n)}" y2="${f(y + sh)}"`, 'fn');
    dr('furn', 'path', `d="M${f(x + 0.15)} ${f(y + sh / 2)} H${f(x + sw - 0.3)} m-6 -5 l6 5 l-6 5"`, 'fn');
  }

  // labels
  const labels = plan.labels || plan.rooms.map(([n, x, y, rw, rh]) => [n, x + rw / 2, y + rh / 2, m2(rw, rh)]);
  for (const [n, x, y, a] of labels) {
    add('labels', `<text class="tx rl" x="${f(x)}" y="${f(y) - 2}" text-anchor="middle">${n}</text>`);
    if (a) add('labels', `<text class="tx ra" x="${f(x)}" y="${f(y) + 13}" text-anchor="middle">${a} m²</text>`);
  }

  // dimensions: chain + overall on top, overall on left
  const xs = [...new Set(plan.rooms.flatMap(([, x, y, rw]) => (y === 0 ? [x, x + rw] : [])))].sort((a, b) => a - b);
  const dimH = (x1, x2, y, txt) => {
    dr('dims', 'line', `x1="${f(x1)}" y1="${y}" x2="${f(x2)}" y2="${y}"`, 'dm');
    for (const x of [x1, x2]) dr('dims', 'line', `x1="${f(x) - 4}" y1="${y + 4}" x2="${f(x) + 4}" y2="${y - 4}"`, 'tk');
    add('dims', `<text class="tx dt" x="${(f(x1) + f(x2)) / 2}" y="${y - 6}" text-anchor="middle">${txt}</text>`);
  };
  const dimV = (y1, y2, x, txt) => {
    dr('dims', 'line', `x1="${x}" y1="${f(y1)}" x2="${x}" y2="${f(y2)}"`, 'dm');
    for (const y of [y1, y2]) dr('dims', 'line', `x1="${x - 4}" y1="${f(y) + 4}" x2="${x + 4}" y2="${f(y) - 4}"`, 'tk');
    const cy = (f(y1) + f(y2)) / 2;
    add('dims', `<text class="tx dt" x="${x - 7}" y="${cy}" text-anchor="middle" transform="rotate(-90 ${x - 7} ${cy})">${txt}</text>`);
  };
  for (let i = 0; i < xs.length - 1; i++) if (xs[i + 1] - xs[i] >= 1.5) dimH(xs[i], xs[i + 1], -26, (xs[i + 1] - xs[i]).toFixed(2));
  dimH(0, w, -54, w.toFixed(2));
  dimV(0, h, -30, h.toFixed(2));

  // sun patches
  for (const poly of plan.sun || []) {
    const pts = []; for (let i = 0; i < poly.length; i += 2) pts.push(`${f(poly[i])},${f(poly[i + 1])}`);
    add('sun', `<polygon class="sunp" points="${pts.join(' ')}" fill="url(#${idp}-hatch)"/>`);
  }

  // title band: scale bar, north arrow, title block
  const by = f(h) + 46;
  let band = `<g class="band tx">`;
  for (let i = 0; i < 5; i++) band += `<rect x="${i * S}" y="${by}" width="${S}" height="6" class="${i % 2 ? 'sb1' : 'sb0'}"/>`;
  band += `<text class="dt" x="0" y="${by + 22}">0</text><text class="dt" x="${5 * S}" y="${by + 22}" text-anchor="middle">5 m</text>`;
  band += `<g transform="translate(${f(w) - 14} ${by + 4})"><circle r="15" class="na"/><path d="M0 -13 L6 9 L0 4 L-6 9 Z" class="nf"/><text class="dt" y="-21" text-anchor="middle">N</text></g>`;
  if (title) band += `<text class="dt tb" x="${f(w) / 2}" y="${by + 10}" text-anchor="middle">${title}  ·  ${sheet}  ·  1:100</text>`;
  band += `</g>`;

  const g = (k, i) => `<g data-g="${k}" style="--gi:${i}">${groups[k].map((s, j) => s.replace('class="', `style="--i:${j}" class="`)).join('')}</g>`;
  return `<svg class="plan-svg" viewBox="${-P} ${-P} ${W} ${H}" role="img" aria-label="${title ? title + ' floor plan' : 'Floor plan'}" data-s="${S}">
<defs><pattern id="${idp}-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" class="hl"/></pattern></defs>
${g('sun', 5)}${g('furn', 3)}${g('walls', 1)}${g('ext', 0)}${g('open', 2)}${g('labels', 4)}${g('dims', 6)}${band}</svg>`;
}

export function renderSection(sec, width = 16, { title = '', idp = 's' } = {}) {
  const n = sec.storeys, fh = n > 3 ? 3.0 : 3.2, w = Math.min(width, 30);
  const P = 78, top = n * fh + (sec.roof === 'pitched' ? 2.6 : sec.roof === 'vault' ? 3.4 : sec.roof === 'sawtooth' ? 1.8 : 0.6);
  const W = f(w) + P * 2, H = f(top) + P + 110;
  const Y = y => -f(y); // up is positive
  const out = { ground: [], struct: [], open: [], roof: [], dims: [], fig: [] };
  const dr = (g, tag, attrs, cls = '') => out[g].push(`<${tag} class="dr ${cls}" pathLength="1" ${attrs}/>`);
  dr('ground', 'line', `x1="${-60}" y1="0" x2="${f(w) + 60}" y2="0"`, 'gl');
  for (let x = -50; x < f(w) + 50; x += 14) out.ground.push(`<line class="eh" x1="${x}" y1="4" x2="${x - 10}" y2="16"/>`);
  dr('struct', 'line', `x1="-6" y1="${f(0.25)}" x2="${f(w) + 6}" y2="${f(0.25)}"`, 'w-ext');
  for (let i = 0; i <= n; i++) if (i > 0) dr('struct', 'line', `x1="0" y1="${Y(i * fh)}" x2="${f(w)}" y2="${Y(i * fh)}"`, 'w-ext');
  for (let i = 0; i < n; i++) {
    const y0 = i * fh;
    dr('struct', 'line', `x1="0" y1="${Y(y0)}" x2="0" y2="${Y(y0 + 0.9)}"`, 'w-ext');
    dr('struct', 'line', `x1="0" y1="${Y(y0 + 2.2)}" x2="0" y2="${Y(y0 + fh)}"`, 'w-ext');
    dr('struct', 'line', `x1="${f(w)}" y1="${Y(y0)}" x2="${f(w)}" y2="${Y(y0 + 0.1)}"`, 'w-ext');
    dr('struct', 'line', `x1="${f(w)}" y1="${Y(y0 + 2.6)}" x2="${f(w)}" y2="${Y(y0 + fh)}"`, 'w-ext');
    dr('open', 'line', `x1="${f(w)}" y1="${Y(y0 + 0.1)}" x2="${f(w)}" y2="${Y(y0 + 2.6)}"`, 'glz');
    dr('open', 'line', `x1="0" y1="${Y(y0 + 0.9)}" x2="0" y2="${Y(y0 + 2.2)}"`, 'glz');
    if (n > 1 && i < n - 1) dr('struct', 'line', `x1="${f(w * 0.62)}" y1="${Y(y0 + fh)}" x2="${f(w * 0.62)}" y2="${Y(y0)}"`, 'w-int');
    // stair flight
    if (n > 1 && i < n - 1) dr('open', 'path', `d="M${f(w * 0.36)} ${Y(y0)} ${Array.from({ length: 9 }, (_, k) => `h${f(0.28)} v${-f(fh / 9)}`).join(' ')}"`, 'fn');
  }
  const R = n * fh;
  if (sec.roof === 'flat') { dr('roof', 'path', `d="M${-f(0.6)} ${Y(R)} H${f(w + 1.2)}"`, 'w-ext'); dr('roof', 'path', `d="M0 ${Y(R)} V${Y(R + 0.6)} M${f(w)} ${Y(R)} V${Y(R + 0.6)}"`, 'w-int'); }
  if (sec.roof === 'pitched') dr('roof', 'path', `d="M${-f(0.5)} ${Y(R - 0.3)} L${f(w / 2)} ${Y(R + 2.6)} L${f(w + 0.5)} ${Y(R - 0.3)}"`, 'w-ext');
  if (sec.roof === 'vault') dr('roof', 'path', `d="M0 ${Y(R)} Q${f(w / 2)} ${Y(R + 6.8)} ${f(w)} ${Y(R)}"`, 'w-ext');
  if (sec.roof === 'sawtooth') { const k = Math.max(3, Math.round(w / 6)), sw = w / k; let d = `M0 ${Y(R)}`; for (let i = 0; i < k; i++) d += ` L${f(i * sw + sw)} ${Y(R + 1.8)} L${f(i * sw + sw)} ${Y(R)}`; dr('roof', 'path', `d="${d}"`, 'w-ext'); for (let i = 0; i < k; i++) dr('open', 'line', `x1="${f(i * sw + sw) - 3}" y1="${Y(R + 0.2)}" x2="${f(i * sw + sw) - 3}" y2="${Y(R + 1.6)}"`, 'glz'); }
  // levels
  for (let i = 0; i <= n; i++) {
    const y = Y(i * fh);
    out.dims.push(`<g class="tx"><path class="lv" d="M${-30} ${y} l-6 -8 h12 z"/><text class="dt" x="${-44}" y="${y - 3}" text-anchor="end">+${(i * fh).toFixed(2)}</text></g>`);
  }
  // figure for scale, 1.75 m
  const fx = f(w * 0.2);
  out.fig.push(`<g class="tx fig"><circle cx="${fx}" cy="${-f(1.62)}" r="${f(0.12)}"/><path d="M${fx} ${-f(1.5)} V${-f(0.85)} M${fx} ${-f(0.85)} L${fx - 6} 0 M${fx} ${-f(0.85)} L${fx + 6} 0 M${fx} ${-f(1.35)} L${fx - 8} ${-f(0.95)} M${fx} ${-f(1.35)} L${fx + 8} ${-f(0.95)}"/></g>`);
  const g = (k, i) => `<g data-g="${k}" style="--gi:${i}">${out[k].map((s, j) => s.replace('class="', `style="--i:${j}" class="`)).join('')}</g>`;
  return `<svg class="plan-svg sec-svg" viewBox="${-P - 20} ${-f(top) - 40} ${W + 20} ${H}" role="img" aria-label="${title ? title + ' section' : 'Section'}" data-s="${S}">
${g('ground', 0)}${g('struct', 1)}${g('open', 2)}${g('roof', 3)}${g('dims', 4)}${g('fig', 5)}
<text class="tx dt tb" x="${f(w) / 2}" y="60" text-anchor="middle">${title ? title + '  ·  ' : ''}Section A–A  ·  1:100</text></svg>`;
}

// Scrub a drawing by progress 0..1, groups drawn in the order given.
export function scrubber(svg, order) {
  const groups = order.map(([k, a, b]) => ({ a, b, els: [...svg.querySelectorAll(`[data-g="${k}"] > *`)] }));
  let last = -1;
  return p => {
    if (Math.abs(p - last) < 0.0005) return; last = p;
    for (const { a, b, els } of groups) {
      const n = els.length || 1, local = Math.min(1, Math.max(0, (p - a) / (b - a)));
      els.forEach((el, i) => {
        const span = 0.5, t = Math.min(1, Math.max(0, (local * (1 + span) - (i / n)) / span));
        if (el.classList.contains('dr')) el.style.strokeDashoffset = (1 - t).toFixed(3);
        else el.style.opacity = t.toFixed(3);
      });
    }
  };
}

// Convert a pointer position into drawing metres
export function toMetres(svg, x, y) {
  const pt = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse());
  const s = +svg.dataset.s || 40;
  return [pt.x / s, pt.y / s];
}
