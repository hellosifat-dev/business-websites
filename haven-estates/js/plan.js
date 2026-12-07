// Measured floor plans, drawn in code. Units are metres; 1 m = 40 svg units.
// Each wall is a path with pathLength=1 so CSS can "draw" it with --draw (0..1).
const M = 40;

// kind: bed | flex | out (outdoor) | wet | room
export const PLANS = {
  villa: [
    { name: 'Ground floor', w: 22, h: 13, rooms: [
      { key: 'living', name: 'Living room', x: 0, y: 0, w: 9, h: 7 },
      { key: 'kitchen', name: 'Kitchen and dining', x: 9, y: 0, w: 7, h: 6 },
      { key: 'study', name: 'Study', x: 16, y: 0, w: 6, h: 4.5, kind: 'flex' },
      { key: 'hall', name: 'Hall', x: 9, y: 6, w: 4, h: 4 },
      { key: 'wc', name: 'WC', x: 13, y: 6, w: 3, h: 2, kind: 'wet' },
      { key: 'utility', name: 'Utility', x: 13, y: 8, w: 3, h: 2 },
      { key: 'primary', name: 'Primary suite', x: 16, y: 4.5, w: 6, h: 5.5, kind: 'bed' },
      { key: 'bath', name: 'Primary bath', x: 16, y: 10, w: 6, h: 3, kind: 'wet' },
      { key: 'garage', name: 'Garage', x: 9, y: 10, w: 7, h: 3 },
      { key: 'terrace', name: 'Pool terrace', x: 0, y: 7, w: 9, h: 6, kind: 'out', pool: [0.8, 8.2, 7.4, 3.2] }
    ], doors: [[9, 3.2, 'v', 1], [11, 6, 'h', 1], [13, 6.8, 'v', 1], [13, 8.8, 'v', -1], [16, 6.2, 'v', 1], [18, 10, 'h', 1], [16, 2, 'v', -1], [11, 13, 'h', -1], [12, 10, 'h', -1]],
      windows: [[1, 0, 7, 'h'], [10, 0, 5, 'h'], [17, 0, 4, 'h'], [22, 5, 4, 'v'], [3, 7, 5, 'h'], [0, 1.5, 4, 'v']] },
    { name: 'First floor', w: 22, h: 10, rooms: [
      { key: 'bed2', name: 'Bedroom', x: 0, y: 0, w: 6, h: 5, kind: 'bed' },
      { key: 'bed3', name: 'Bedroom', x: 6, y: 0, w: 5, h: 5, kind: 'bed' },
      { key: 'bed4', name: 'Bedroom', x: 11, y: 0, w: 5, h: 5, kind: 'bed' },
      { key: 'bed5', name: 'Bedroom', x: 16, y: 0, w: 6, h: 5.5, kind: 'bed' },
      { key: 'bath2', name: 'Bathroom', x: 0, y: 5, w: 4, h: 3, kind: 'wet' },
      { key: 'landing', name: 'Landing', x: 4, y: 5, w: 12, h: 3 },
      { key: 'bath3', name: 'Shower room', x: 16, y: 5.5, w: 6, h: 2.5, kind: 'wet' },
      { key: 'balcony', name: 'Balcony', x: 0, y: 8, w: 22, h: 2, kind: 'out' }
    ], doors: [[2, 5, 'h', -1], [8, 5, 'h', -1], [13, 5, 'h', -1], [16, 6.6, 'v', 1], [4, 6.4, 'v', -1], [18, 5.5, 'h', -1]],
      windows: [[1, 0, 4, 'h'], [7, 0, 3, 'h'], [12, 0, 3, 'h'], [17, 0, 4, 'h'], [22, 1, 3, 'v'], [0, 1, 3, 'v']] }
  ],
  house: [
    { name: 'Ground floor', w: 15, h: 10, rooms: [
      { key: 'living', name: 'Living room', x: 0, y: 0, w: 7, h: 6 },
      { key: 'kitchen', name: 'Kitchen and dining', x: 7, y: 0, w: 8, h: 6 },
      { key: 'study', name: 'Study', x: 0, y: 6, w: 5, h: 4, kind: 'flex' },
      { key: 'hall', name: 'Hall', x: 5, y: 6, w: 4, h: 4 },
      { key: 'wc', name: 'WC', x: 9, y: 6, w: 2, h: 2, kind: 'wet' },
      { key: 'utility', name: 'Utility', x: 9, y: 8, w: 2, h: 2 },
      { key: 'garden', name: 'Garden room', x: 11, y: 6, w: 4, h: 4 }
    ], doors: [[5, 6, 'h', -1], [7, 6, 'h', -1], [5, 7.6, 'v', -1], [9, 6.6, 'v', 1], [9, 8.6, 'v', 1], [11, 7.2, 'v', 1], [6.4, 10, 'h', -1]],
      windows: [[1, 0, 5, 'h'], [8.5, 0, 5, 'h'], [0, 1.5, 3, 'v'], [15, 1.5, 3, 'v'], [15, 6.5, 3, 'v'], [1, 10, 3, 'h'], [11.5, 10, 3, 'h']] },
    { name: 'First floor', w: 15, h: 10, rooms: [
      { key: 'bed1', name: 'Primary bedroom', x: 0, y: 0, w: 6, h: 5, kind: 'bed' },
      { key: 'ensuite', name: 'En suite', x: 6, y: 0, w: 3, h: 3, kind: 'wet' },
      { key: 'bed2', name: 'Bedroom', x: 9, y: 0, w: 6, h: 5, kind: 'bed' },
      { key: 'landing', name: 'Landing', x: 5, y: 5, w: 5, h: 2 },
      { key: 'bed3', name: 'Bedroom', x: 0, y: 5, w: 5, h: 5, kind: 'bed' },
      { key: 'bath', name: 'Bathroom', x: 5, y: 7, w: 5, h: 3, kind: 'wet' },
      { key: 'bed4', name: 'Bedroom', x: 10, y: 5, w: 5, h: 5, kind: 'bed' },
      { key: 'store', name: 'Linen', x: 6, y: 3, w: 3, h: 2 }
    ], doors: [[6, 1.2, 'v', 1], [5, 5.6, 'v', -1], [10, 5.6, 'v', 1], [7.5, 7, 'h', 1], [5.4, 5, 'h', -1], [9.2, 5, 'h', -1], [7, 5, 'h', -1]],
      windows: [[1, 0, 4, 'h'], [10, 0, 4, 'h'], [0, 6, 3, 'v'], [15, 6, 3, 'v'], [6, 10, 3, 'h'], [6.5, 0, 2, 'h']] }
  ],
  cottage: [
    { name: 'Ground floor', w: 12, h: 8, rooms: [
      { key: 'living', name: 'Sitting room', x: 0, y: 0, w: 6, h: 5 },
      { key: 'kitchen', name: 'Kitchen', x: 6, y: 0, w: 6, h: 4 },
      { key: 'snug', name: 'Garden room', x: 6, y: 4, w: 3, h: 4, kind: 'flex' },
      { key: 'hall', name: 'Hall', x: 9, y: 4, w: 3, h: 4 },
      { key: 'garden', name: 'Garden', x: 0, y: 5, w: 6, h: 3, kind: 'out' }
    ], doors: [[6, 1.6, 'v', 1], [9, 5, 'v', -1], [10, 4, 'h', -1], [2, 5, 'h', 1], [10, 8, 'h', -1]],
      windows: [[1, 0, 4, 'h'], [7, 0, 4, 'h'], [0, 1.2, 2.6, 'v'], [12, 1, 2, 'v']] },
    { name: 'First floor', w: 12, h: 5, rooms: [
      { key: 'bed1', name: 'Bedroom', x: 0, y: 0, w: 5, h: 5, kind: 'bed' },
      { key: 'bed2', name: 'Bedroom', x: 7, y: 0, w: 5, h: 5, kind: 'bed' },
      { key: 'bath', name: 'Bathroom', x: 5, y: 0, w: 2, h: 3, kind: 'wet' },
      { key: 'landing', name: 'Landing', x: 5, y: 3, w: 2, h: 2 }
    ], doors: [[5, 3.6, 'v', -1], [7, 3.6, 'v', 1], [5.4, 3, 'h', 1]],
      windows: [[1, 0, 3, 'h'], [8, 0, 3, 'h'], [0, 1, 3, 'v'], [12, 1, 3, 'v']] }
  ],
  penthouse: [
    { name: 'Top floor', w: 19, h: 10, rooms: [
      { key: 'living', name: 'Living and dining', x: 0, y: 0, w: 10, h: 6 },
      { key: 'kitchen', name: 'Kitchen', x: 10, y: 0, w: 4, h: 6 },
      { key: 'terrace', name: 'Roof terrace', x: 14, y: 0, w: 5, h: 10, kind: 'out', pool: [14.8, 6.2, 3.4, 3] },
      { key: 'bed1', name: 'Primary bedroom', x: 0, y: 6, w: 5, h: 4, kind: 'bed' },
      { key: 'bath', name: 'Bathroom', x: 5, y: 6, w: 2.5, h: 4, kind: 'wet' },
      { key: 'bed2', name: 'Bedroom', x: 7.5, y: 6, w: 3.5, h: 4, kind: 'bed' },
      { key: 'bed3', name: 'Bedroom', x: 11, y: 6, w: 3, h: 4, kind: 'bed' }
    ], doors: [[2.5, 6, 'h', 1], [5.6, 6, 'h', 1], [8.6, 6, 'h', 1], [12, 6, 'h', 1], [14, 2, 'v', 1]],
      windows: [[1, 0, 8, 'h'], [10.5, 0, 3, 'h'], [0, 1.5, 3, 'v'], [0, 7, 2.4, 'v'], [1, 10, 3, 'h'], [8, 10, 2.5, 'h']] }
  ]
};

// Rename rooms so the plan agrees with the listing's bedroom count.
export function planFor(listing) {
  const floors = JSON.parse(JSON.stringify(PLANS[listing.plan] || PLANS.house));
  const all = floors.flatMap(f => f.rooms);
  let beds = all.filter(r => r.kind === 'bed');
  const flex = all.filter(r => r.kind === 'flex');
  while (beds.length < listing.beds && flex.length) { const r = flex.shift(); r.kind = 'bed'; r.name = 'Bedroom'; beds.push(r); }
  if (beds.length > listing.beds) beds.slice(listing.beds).reverse().forEach((r, i) => { r.kind = 'room'; r.name = i === 0 ? 'Study' : 'Snug'; });
  beds = all.filter(r => r.kind === 'bed');
  let n = 2; beds.forEach(r => { if (r.name === 'Bedroom') r.name = 'Bedroom ' + n++; });
  return floors;
}

const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const rectPath = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;

// Returns svg markup for one floor. Elements carry --i (draw order) for staggered drawing.
export function floorSVG(floor, { labels = true, dims = true } = {}) {
  const pad = 70, W = floor.w * M, H = floor.h * M;
  let i = 0;
  const rooms = floor.rooms.map(r => {
    const x = r.x * M, y = r.y * M, w = r.w * M, h = r.h * M;
    const pool = r.pool ? `<rect class="pl-pool" x="${r.pool[0] * M}" y="${r.pool[1] * M}" width="${r.pool[2] * M}" height="${r.pool[3] * M}" rx="4"/>` : '';
    return `<g class="pl-room pl-${r.kind || 'room'}" data-key="${r.key}"><rect class="pl-fill" x="${x}" y="${y}" width="${w}" height="${h}"/>${pool}</g>`;
  }).join('');
  const walls = floor.rooms.map(r => `<path class="pl-wall${r.kind === 'out' ? ' pl-wall-out' : ''}" pathLength="1" style="--i:${i++}" d="${rectPath(r.x * M, r.y * M, r.w * M, r.h * M)}"/>`).join('');
  const outer = `<path class="pl-outer" pathLength="1" d="${rectPath(0, 0, W, H)}"/>`;
  const wins = (floor.windows || []).map(([x, y, len, o]) => o === 'h'
    ? `<g class="pl-win" style="--i:${i++}"><rect x="${x * M}" y="${y * M - 4}" width="${len * M}" height="8"/><path d="M${x * M} ${y * M}h${len * M}"/></g>`
    : `<g class="pl-win" style="--i:${i++}"><rect x="${x * M - 4}" y="${y * M}" width="8" height="${len * M}"/><path d="M${x * M} ${y * M}v${len * M}"/></g>`).join('');
  const D = 0.9 * M;
  const doors = (floor.doors || []).map(([x, y, o, s]) => {
    const X = x * M, Y = y * M;
    if (o === 'h') {
      const ey = Y + s * D;
      return `<g class="pl-door" style="--i:${i++}"><rect class="pl-gap" x="${X}" y="${Y - 5}" width="${D}" height="10"/><path class="pl-leaf" d="M${X} ${Y}L${X} ${ey}"/><path class="pl-swing" pathLength="1" d="M${X} ${ey}A${D} ${D} 0 0 ${s > 0 ? 0 : 1} ${X + D} ${Y}"/></g>`;
    }
    const ex = X + s * D;
    return `<g class="pl-door" style="--i:${i++}"><rect class="pl-gap" x="${X - 5}" y="${Y}" width="10" height="${D}"/><path class="pl-leaf" d="M${X} ${Y}L${ex} ${Y}"/><path class="pl-swing" pathLength="1" d="M${ex} ${Y}A${D} ${D} 0 0 ${s > 0 ? 1 : 0} ${X} ${Y + D}"/></g>`;
  }).join('');
  const labs = labels ? floor.rooms.map(r => {
    const cx = (r.x + r.w / 2) * M, cy = (r.y + r.h / 2) * M, small = r.w < 3.2 || r.h < 2.6;
    return `<g class="pl-label${small ? ' pl-small' : ''}" data-key="${r.key}" transform="translate(${cx} ${cy})"><text class="pl-name" y="${small ? 4 : -3}">${r.name}</text>${small ? '' : `<text class="pl-dim" y="17">${f1(r.w)} × ${f1(r.h)} m</text>`}</g>`;
  }).join('') : '';
  const dim = dims ? `<g class="pl-dims"><path d="M0 ${-34}h${W}M0 ${-42}v16M${W} ${-42}v16"/><text x="${W / 2}" y="${-44}">${f1(floor.w)} m</text><path d="M${-34} 0v${H}M${-42} 0h16M${-42} ${H}h16"/><text transform="translate(${-44} ${H / 2}) rotate(-90)">${f1(floor.h)} m</text></g>` : '';
  return { vb: `${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2}`, count: i, html: `<g class="pl-rooms">${rooms}</g>${dim}<g class="pl-walls">${walls}${outer}</g>${wins}${doors}<g class="pl-labels">${labs}</g>` };
}
