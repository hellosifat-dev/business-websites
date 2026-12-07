// Residence data for Terra Habitat. Geometry values are in metres and drive the 3D model,
// so the table, the side panel and the model are always describing the same homes.

export const FLOOR_H = 3.3;        // storey height
export const SLAB_T = 0.34;        // slab thickness
export const PODIUM_TOP = 0.9;     // height of the landscaped podium the building stands on
export const HALF_DEPTH = 8;       // glass line runs from z = -8 (north) to z = 8 (south)

// width of the glazed volume, x-offset of each storey and depth of its south terrace
const SHAPE = {
  1: { w: 28, off: 0, south: 0.6 },
  2: { w: 28, off: 0.5, south: 2.3 },
  3: { w: 28, off: -0.35, south: 1.8 },
  4: { w: 28, off: 0.7, south: 2.3 },
  5: { w: 28, off: -0.5, south: 1.8 },
  6: { w: 28, off: 0.35, south: 2.3 },
  7: { w: 28, off: -0.2, south: 1.8 },
  8: { w: 22, off: 0.4, south: 2.6 },
  9: { w: 16, off: 0, south: 2.6 },
};

export const LEVEL_NOTES = {
  1: 'Garden apartments with private lawns',
  2: 'Six homes, south terraces over the garden',
  3: 'Six homes, south terraces over the garden',
  4: 'Six homes, south terraces over the garden',
  5: 'Larger homes with deep corner terraces',
  6: 'Larger homes with deep corner terraces',
  7: 'Larger homes with deep corner terraces',
  8: 'Set-back floor with wraparound terraces',
  9: 'Two penthouses with roof gardens',
};

// [row, x0, x1, type, bedrooms, interior m², outdoor m²]; rows: S = south, N = north, F = full depth
const PATTERN_A = [
  ['S', -14, -5, 'Two bedroom', 2, 82, 14], ['S', -5, 4, 'One bedroom', 1, 57, 10], ['S', 4, 14, 'Three bedroom', 3, 108, 18],
  ['N', -14, -4, 'Two bedroom', 2, 79, 8], ['N', -4, 3, 'Studio', 0, 44, 5], ['N', 3, 14, 'One bedroom', 1, 61, 7],
];
const PATTERN_B = [
  ['S', -14, 0, 'Three bedroom', 3, 116, 22], ['S', 0, 14, 'Two bedroom', 2, 92, 18],
  ['N', -14, -5, 'One bedroom', 1, 60, 7], ['N', -5, 3, 'Studio', 0, 46, 5], ['N', 3, 14, 'Two bedroom', 2, 84, 8],
];
const LAYOUT = {
  1: [
    ['S', -14, -3, 'Garden apartment', 3, 112, 68], ['S', 3, 14, 'Garden apartment', 2, 86, 54],
    ['N', -14, -3, 'One bedroom', 1, 58, 8], ['N', 3, 14, 'Two bedroom', 2, 80, 10],
  ],
  2: PATTERN_A, 3: PATTERN_A, 4: PATTERN_A,
  5: PATTERN_B, 6: PATTERN_B, 7: PATTERN_B,
  8: [
    ['S', -11, 0, 'Three bedroom', 3, 124, 34], ['S', 0, 11, 'Three bedroom', 3, 120, 30],
    ['N', -11, 0, 'Two bedroom', 2, 88, 16], ['N', 0, 11, 'Two bedroom', 2, 86, 14],
  ],
  9: [['F', -8, 0, 'Penthouse', 4, 186, 96], ['F', 0, 8, 'Penthouse', 3, 172, 88]],
};

// A = available, R = reserved, S = sold (in the unit order above)
const STATUS = { 1: 'SASA', 2: 'SSARSA', 3: 'ASSAAR', 4: 'SAASAA', 5: 'RAASA', 6: 'ASARA', 7: 'AASAR', 8: 'SAAR', 9: 'RA' };
const STATUS_NAME = { A: 'available', R: 'reserved', S: 'sold' };

function orientation(row, x0, x1, w) {
  if (row === 'F') return x0 < 0 ? 'West, south and north' : 'East, south and north';
  const side = row === 'S' ? 'South' : 'North';
  if (x0 <= -w / 2) return side + '-west';
  if (x1 >= w / 2) return side + '-east';
  return side;
}

function price(level, row, type, area, corner) {
  let rate = 8100 + (level - 1) * 240;
  if (type === 'Garden apartment') rate = 8650;
  if (type === 'Penthouse') rate = 12400;
  if (row === 'S') rate *= 1.06;
  if (corner) rate *= 1.03;
  return Math.round((area * rate) / 5000) * 5000;
}

export const LEVELS = [];
export const UNITS = [];

for (let level = 1; level <= 9; level++) {
  const s = SHAPE[level];
  const units = LAYOUT[level].map(([row, x0, x1, type, beds, area, terrace], i) => {
    const corner = x0 <= -s.w / 2 || x1 >= s.w / 2;
    const id = `${level}.${String(i + 1).padStart(2, '0')}`;
    const u = {
      id, level, row, type, beds, area, terrace,
      x0: x0 + s.off, x1: x1 + s.off,
      orientation: orientation(row, x0, x1, s.w),
      price: price(level, row, type, area, corner),
      status: STATUS_NAME[STATUS[level][i]],
      lit: ((level * 7 + i * 13) % 10) < 6,
    };
    UNITS.push(u);
    return u;
  });
  LEVELS.push({
    level, ...s,
    x0: -s.w / 2 + s.off, x1: s.w / 2 + s.off,
    y0: PODIUM_TOP + (level - 1) * FLOOR_H,
    note: LEVEL_NOTES[level],
    units,
  });
}

export const money = (n) => '£' + Math.round(n).toLocaleString('en-GB');
export const bedsLabel = (b) => (b === 0 ? 'Studio' : b === 1 ? '1 bedroom' : `${b} bedrooms`);
export const statusLabel = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const BY_ID = Object.fromEntries(UNITS.map((u) => [u.id, u]));
export const getUnit = (id) => BY_ID[id] || null;

// What you see from the windows, written per aspect and height
export function viewsFor(u) {
  const out = [];
  const high = u.level >= 6;
  if (u.row === 'S' || u.row === 'F') out.push(high ? 'Across the residents\' garden to the treetops of Alder Park' : 'Over the residents\' garden and its orchard trees');
  if (u.row === 'N' || u.row === 'F') out.push(high ? 'North over the river to the city skyline' : 'Towards the river path and the quiet north garden');
  if (/west/i.test(u.orientation)) out.push('Evening sun from the west');
  if (/east/i.test(u.orientation)) out.push('Morning sun from the east');
  if (u.row === 'S' && !/west|east/i.test(u.orientation)) out.push('Sun from late morning until evening');
  return out;
}

export function similarTo(u, n = 3) {
  return UNITS.filter((o) => o.id !== u.id && o.beds === u.beds && o.status !== 'sold')
    .sort((a, b) => Math.abs(a.price - u.price) - Math.abs(b.price - u.price))
    .slice(0, n);
}

export const PRICE_MIN = Math.min(...UNITS.map((u) => u.price));
export const PRICE_MAX = Math.max(...UNITS.map((u) => u.price));
export const AVAILABLE_COUNT = UNITS.filter((u) => u.status === 'available').length;

// Off-plan payment schedule used across the site
export const SCHEDULE = [
  { label: 'On exchange of contracts', when: 'Within 28 days of reserving', pct: 10 },
  { label: 'At topping out', when: 'Spring 2027', pct: 10 },
  { label: 'On completion', when: 'Summer 2028, usually with a mortgage', pct: 80 },
];

// Home types as grouped in the cutaway film chapter, with the colour each one glows in
export const TYPE_GROUPS = [
  { key: 'studio', name: 'Studios', colour: '#8fd0bd' },
  { key: 'one', name: 'One bedroom', colour: '#f2c66d' },
  { key: 'two', name: 'Two bedroom', colour: '#ef9a62' },
  { key: 'three', name: 'Three bedroom and garden', colour: '#d47c9a' },
  { key: 'pent', name: 'Penthouses', colour: '#f6efe2' },
];
export const typeKey = (u) => (u.type === 'Penthouse' ? 'pent' : ['studio', 'one', 'two', 'three', 'three'][u.beds]);
