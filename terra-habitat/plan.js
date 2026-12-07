// Floor plans and building elevations drawn as SVG straight from the unit data.
import { LEVELS, FLOOR_H, PODIUM_TOP } from './data/units.js';

// Room layouts as fractions of the plan: [x, y, w, h, name]. y = 0 is the corridor side,
// y = 1 the main facade, with the terrace or garden drawn beyond it.
const LAYOUTS = {
  studio: { depth: 6.4, rooms: [[0, 0, 0.34, 0.38, 'Bathroom'], [0.34, 0, 0.3, 0.38, 'Entrance'], [0.64, 0, 0.36, 0.38, 'Wardrobe'], [0, 0.38, 1, 0.62, 'Living and sleeping']] },
  one: { depth: 6.8, rooms: [[0, 0, 0.3, 0.38, 'Bathroom'], [0.3, 0, 0.24, 0.38, 'Entrance'], [0.54, 0, 0.12, 0.38, 'Store'], [0.66, 0, 0.34, 1, 'Bedroom'], [0, 0.38, 0.66, 0.62, 'Living and kitchen']] },
  two: { depth: 7.2, rooms: [[0, 0, 0.21, 0.37, 'Bathroom'], [0.21, 0, 0.22, 0.37, 'Entrance'], [0.43, 0, 0.17, 0.37, 'Shower'], [0.6, 0, 0.4, 0.46, 'Bedroom 2'], [0.6, 0.46, 0.4, 0.54, 'Main bedroom'], [0, 0.37, 0.6, 0.63, 'Living and kitchen']] },
  three: { depth: 8.2, rooms: [[0, 0, 0.25, 0.4, 'Bedroom 3'], [0.25, 0, 0.17, 0.4, 'Bathroom'], [0.42, 0, 0.19, 0.4, 'Entrance'], [0.61, 0, 0.13, 0.4, 'Utility'], [0.74, 0, 0.26, 0.4, 'Bedroom 2'], [0, 0.4, 0.62, 0.6, 'Living, dining, kitchen'], [0.62, 0.4, 0.38, 0.6, 'Main bedroom']] },
  pent: { depth: 13.2, rooms: [[0, 0, 0.29, 0.27, 'Bedroom 2'], [0.29, 0, 0.16, 0.27, 'Bathroom'], [0.45, 0, 0.27, 0.27, 'Bedroom 3'], [0.72, 0, 0.28, 0.27, 'Bedroom 4'], [0, 0.27, 0.29, 0.21, 'Kitchen'], [0.29, 0.27, 0.31, 0.21, 'Hall'], [0.6, 0.27, 0.14, 0.21, 'Shower'], [0.74, 0.27, 0.26, 0.21, 'Entrance'], [0, 0.48, 0.64, 0.52, 'Living and dining'], [0.64, 0.48, 0.36, 0.52, 'Main suite']] },
};

export function layoutFor(u) {
  if (u.type === 'Penthouse') {
    const l = structuredClone(LAYOUTS.pent);
    if (u.beds < 4) l.rooms[3][4] = 'Study';
    return l;
  }
  return LAYOUTS[['studio', 'one', 'two', 'three', 'three'][u.beds]];
}

/** Rooms with their real sizes in metres, scaled so they add up to the unit's interior area. */
export function roomsFor(u) {
  const l = layoutFor(u);
  const W = u.area / l.depth;
  return l.rooms.map(([x, y, w, h, name]) => ({ name, x: x * W, y: y * l.depth, w: w * W, h: h * l.depth, area: Math.round(w * h * u.area * 10) / 10 }));
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function planSVG(u, { title } = {}) {
  const l = layoutFor(u);
  const W = u.area / l.depth, D = l.depth;
  const tD = Math.min(7, Math.max(1.4, u.terrace / W));
  const pad = 1.6;
  const vw = W + pad * 2, vh = D + tD + pad * 2 + 0.6;
  const rooms = roomsFor(u);
  const fs = Math.max(0.34, Math.min(0.5, W / 22));
  const outdoor = u.type === 'Garden apartment' ? 'Private garden' : u.type === 'Penthouse' ? 'Roof terrace' : 'Terrace';
  const id = 'h' + u.id.replace('.', '-');
  const facing = u.row === 'N' ? 'north' : 'south';
  let s = `<svg class="plan-svg" viewBox="${-pad} ${-pad} ${vw} ${vh}" role="img" aria-labelledby="${id}-t" xmlns="http://www.w3.org/2000/svg">`;
  s += `<title id="${id}-t">${esc(title || `Floor plan of residence ${u.id}, ${u.type.toLowerCase()}, ${u.area} square metres`)}</title>`;
  s += `<defs><pattern id="${id}-p" width="0.5" height="0.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="0.5" class="hatch"/></pattern></defs>`;
  s += `<rect class="plan-terrace" x="0" y="${D}" width="${W}" height="${tD}" fill="url(#${id}-p)"/>`;
  s += `<text class="plan-label" x="${W / 2}" y="${D + tD / 2}" font-size="${fs}" text-anchor="middle" dominant-baseline="middle">${outdoor}, ${u.terrace} m²</text>`;
  rooms.forEach((r) => {
    const small = r.w < 2.6 || r.h < 2;
    s += `<rect class="plan-room" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>`;
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const f = small ? fs * 0.78 : fs;
    s += `<text class="plan-label" x="${cx}" y="${cy - f * 0.35}" font-size="${f}" text-anchor="middle">${esc(r.name)}</text>`;
    s += `<text class="plan-area" x="${cx}" y="${cy + f * 0.9}" font-size="${f * 0.85}" text-anchor="middle">${r.area} m²</text>`;
  });
  s += `<rect class="plan-shell" x="0" y="0" width="${W}" height="${D}"/>`;
  // glazing line on the facade
  s += `<line class="plan-glass" x1="0.3" y1="${D}" x2="${W - 0.3}" y2="${D}"/>`;
  // dimensions
  s += `<line class="plan-dim" x1="0" y1="${-0.8}" x2="${W}" y2="${-0.8}"/><text class="plan-area" x="${W / 2}" y="${-1.0}" font-size="${fs * 0.85}" text-anchor="middle">${W.toFixed(1)} m</text>`;
  // compass: the facade faces south (or north for the north row)
  const nx = W + 0.9, ny = D + tD - 0.4;
  const rot = facing === 'south' ? 0 : 180; // the plan's top edge points north for south-facing homes
  s += `<g class="plan-north" transform="translate(${nx} ${ny}) rotate(${rot})"><circle r="0.5"/><path d="M0 -0.42 L0.2 0.2 L0 0.08 L-0.2 0.2Z"/></g>`;
  s += `<text class="plan-area" x="${nx}" y="${ny + (rot ? 1.0 : -0.7)}" font-size="${fs * 0.8}" text-anchor="middle">N</text>`;
  s += '</svg>';
  return s;
}

/** Simple south elevation of the building; one <g> per level so pages can highlight a floor or unit. */
export function elevationSVG({ level = null, unit = null, interactive = false, label = 'South elevation of Terra Habitat' } = {}) {
  const X0 = -18, X1 = 18, top = PODIUM_TOP + LEVELS.length * FLOOR_H + 1.2;
  const H = top + 2;
  const y = (v) => (top - v).toFixed(2);
  let s = `<svg class="elev-svg" viewBox="${X0} 0 ${X1 - X0} ${H}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<rect class="elev-ground" x="${X0}" y="${y(0.9)}" width="${X1 - X0}" height="2.2"/>`;
  [[-16.5, 2.2], [-12.5, 3], [13, 2.6], [16.6, 1.9]].forEach(([x, r]) => {
    s += `<circle class="elev-tree" cx="${x}" cy="${y(0.9 + r * 1.6)}" r="${r}"/><line class="elev-trunk" x1="${x}" x2="${x}" y1="${y(0.9)}" y2="${y(0.9 + r)}"/>`;
  });
  LEVELS.forEach((lv, i) => {
    const prev = LEVELS[i - 1];
    let sx0 = lv.x0 - 0.5, sx1 = lv.x1 + 0.5;
    if (prev) { sx0 = Math.min(sx0, prev.x0 - 0.5); sx1 = Math.max(sx1, prev.x1 + 0.5); }
    const cls = ['elev-level', lv.level === level ? 'is-on' : ''].join(' ');
    s += `<g class="${cls}" data-level="${lv.level}">`;
    s += `<rect class="elev-glass" x="${lv.x0}" y="${y(lv.y0 + FLOOR_H)}" width="${lv.x1 - lv.x0}" height="${FLOOR_H}"/>`;
    lv.units.forEach((u) => {
      if (u.row === 'N') return;
      const on = unit && u.id === unit;
      s += `<rect class="elev-unit${on ? ' is-unit' : ''}" x="${u.x0 + 0.2}" y="${y(lv.y0 + FLOOR_H - 0.15)}" width="${u.x1 - u.x0 - 0.4}" height="${FLOOR_H - 0.5}"/>`;
    });
    if (unit && lv.units.some((u) => u.id === unit && u.row === 'N')) {
      const u = lv.units.find((x) => x.id === unit);
      s += `<rect class="elev-unit is-unit is-back" x="${u.x0 + 0.2}" y="${y(lv.y0 + FLOOR_H - 0.15)}" width="${u.x1 - u.x0 - 0.4}" height="${FLOOR_H - 0.5}"/>`;
    }
    s += `<rect class="elev-slab" x="${sx0}" y="${y(lv.y0 + 0.34)}" width="${sx1 - sx0}" height="0.34"/>`;
    if (interactive) s += `<rect class="elev-hit" x="${sx0}" y="${y(lv.y0 + FLOOR_H)}" width="${sx1 - sx0}" height="${FLOOR_H}"/>`;
    s += '</g>';
  });
  const t = LEVELS[LEVELS.length - 1];
  s += `<rect class="elev-slab" x="${t.x0 - 0.5}" y="${y(PODIUM_TOP + LEVELS.length * FLOOR_H + 0.44)}" width="${t.x1 - t.x0 + 1}" height="0.44"/>`;
  s += '</svg>';
  return s;
}
