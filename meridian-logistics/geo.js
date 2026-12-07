// Geography helpers shared by the WebGL globe and the static fallback.
import { LAND, LAND_W, LAND_H } from './land.js';

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const DEG = Math.PI / 180;

let cache = null;
export function landBits() {
  if (cache) return cache;
  const lut = new Uint8Array(128);
  for (let i = 0; i < ALPHA.length; i++) lut[ALPHA.charCodeAt(i)] = i;
  const bits = new Uint8Array(LAND_W * LAND_H);
  let p = 0;
  for (let r = 0; r < LAND_H; r++) {
    let col = 0, land = 0;
    while (col < LAND_W) {
      let n = lut[LAND.charCodeAt(p++)];
      if (n === 63) n = lut[LAND.charCodeAt(p++)] * 64 + lut[LAND.charCodeAt(p++)];
      if (land) bits.fill(1, r * LAND_W + col, r * LAND_W + col + n);
      col += n;
      land ^= 1;
    }
  }
  return (cache = bits);
}

export function isLand(lat, lon) {
  const bits = landBits();
  const c = Math.min(LAND_W - 1, Math.max(0, Math.floor(((lon + 180) / 360) * LAND_W)));
  const r = Math.min(LAND_H - 1, Math.max(0, Math.floor(((90 - lat) / 180) * LAND_H)));
  return bits[r * LAND_W + c] === 1;
}

// Unit vector for a latitude/longitude. North is +y, longitude 0 faces +z, east is +x,
// so a globe seen from +z is not mirrored.
export function toXYZ(lat, lon, r = 1) {
  const phi = lat * DEG, lam = lon * DEG;
  return [r * Math.cos(phi) * Math.sin(lam), r * Math.sin(phi), r * Math.cos(phi) * Math.cos(lam)];
}

// Evenly spread points on the sphere (Fibonacci lattice), kept where the mask says land.
export function landPoints(count) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const out = [];
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i;
    const x = Math.cos(th) * rad, z = Math.sin(th) * rad;
    const lat = Math.asin(y) / DEG;
    const lon = Math.atan2(x, z) / DEG;
    if (isLand(lat, lon)) out.push(lat, lon);
  }
  return out;
}

// Static orthographic globe as SVG, used when WebGL is not available.
export function fallbackSVG(hubs, lanes, lat0 = 18, lon0 = 92) {
  const R = 300, C = 320;
  const p0 = lat0 * DEG, l0 = lon0 * DEG;
  const proj = (lat, lon) => {
    const p = lat * DEG, l = lon * DEG;
    const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l - l0);
    return [C + R * Math.cos(p) * Math.sin(l - l0), C - R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l - l0)), cosc];
  };
  const pts = landPoints(9000);
  let dots = '';
  for (let i = 0; i < pts.length; i += 2) {
    const [x, y, v] = proj(pts[i], pts[i + 1]);
    if (v > 0) dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.1" opacity="${(0.35 + 0.65 * v).toFixed(2)}"/>`;
  }
  const byId = Object.fromEntries(hubs.map(h => [h.id, h]));
  let arcs = '';
  for (const [a, b] of lanes) {
    const A = proj(byId[a].lat, byId[a].lon), B = proj(byId[b].lat, byId[b].lon);
    if (A[2] < 0.05 || B[2] < 0.05) continue;
    const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
    const dx = mx - C, dy = my - C, len = Math.hypot(dx, dy) || 1;
    const lift = Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.35;
    arcs += `<path d="M${A[0].toFixed(1)} ${A[1].toFixed(1)} Q${(mx + (dx / len) * lift).toFixed(1)} ${(my + (dy / len) * lift).toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}"/>`;
  }
  let marks = '';
  for (const h of hubs) {
    const [x, y, v] = proj(h.lat, h.lon);
    if (v > 0.05) marks += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`;
  }
  return `<svg viewBox="0 0 640 640" role="img" aria-label="Map of the Meridian network centred on Asia" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="fb-body" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#16345c"/><stop offset="1" stop-color="#0b1d36"/></radialGradient></defs>
  <circle cx="${C}" cy="${C}" r="${R + 14}" fill="none" stroke="#3d7bff" stroke-opacity=".18" stroke-width="18"/>
  <circle cx="${C}" cy="${C}" r="${R}" fill="url(#fb-body)"/>
  <g fill="#9bbbe3">${dots}</g>
  <g fill="none" stroke="#ff6a2b" stroke-width="1.6" stroke-opacity=".8">${arcs}</g>
  <g fill="#ff6a2b" stroke="#fff" stroke-width="1.5">${marks}</g>
</svg>`;
}
