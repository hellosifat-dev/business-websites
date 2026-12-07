// The Westmere coast, drawn in code: coastline, bathymetry swell, contours, river, roads, pins.
// Map space is 1600 x 1000. The SVG's viewBox matches its own pixel size and a camera
// transform (translate + scale) frames the map, so it works in any aspect ratio.
import { areas } from './data.js';

const COAST = [[-400, 300], [-40, 330], [90, 345], [170, 385], [230, 440], [292, 458], [322, 418], [348, 378], [392, 362], [432, 388], [444, 440], [474, 492], [540, 522], [600, 556], [680, 548], [780, 562], [880, 602], [968, 660], [1040, 738], [1100, 800], [1142, 830], [1186, 814], [1262, 800], [1352, 832], [1452, 870], [1640, 900], [2100, 930]];
const RIVER = [[770, -60], [748, 40], [716, 120], [660, 200], [640, 260], [600, 318], [540, 352], [470, 372], [420, 376]];
const ROADS = [
  [[-60, 280], [120, 300], [260, 318], [400, 318], [520, 410], [640, 492], [800, 512], [960, 586], [1110, 700], [1260, 744], [1660, 800]],
  [[800, 512], [900, 470], [1040, 440], [1160, 410], [1280, 360], [1460, 300], [1660, 250]],
  [[400, 318], [520, 270], [640, 214], [720, 150], [800, 60], [860, -60]]
];
const BEACH = [[612, 548], [680, 540], [780, 554], [880, 594], [966, 650], [1030, 724]];
const HILLS = [
  { x: 1190, y: 360, r: 175, n: 7, k: 1.3 }, { x: 1390, y: 270, r: 150, n: 6, k: 2.1 }, { x: 930, y: 170, r: 120, n: 5, k: 0.4 },
  { x: 470, y: 150, r: 130, n: 5, k: 3.2 }, { x: 150, y: 260, r: 90, n: 4, k: 4.4 }, { x: 1500, y: 560, r: 110, n: 4, k: 5.1 }
];

export function spline(pts, closed = false) {
  const p = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${p[1][0].toFixed(1)} ${p[1][1].toFixed(1)}`;
  for (let i = 1; i < p.length - 2; i++) {
    const [a, b, c, e] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return closed ? d + 'Z' : d;
}
function blob(cx, cy, r, k) {
  const pts = [];
  for (let i = 0; i < 28; i++) {
    const t = i / 28 * Math.PI * 2;
    const rr = r * (1 + 0.13 * Math.sin(3 * t + k) + 0.07 * Math.sin(5 * t + 2 * k) + 0.04 * Math.cos(7 * t - k));
    pts.push([cx + Math.cos(t) * rr * 1.25, cy + Math.sin(t) * rr * 0.8]);
  }
  return spline(pts, true);
}

const coastD = spline(COAST);
const seaD = coastD + 'L2100 2600L-400 2600Z';
const landD = coastD + 'L2100 -1600L-400 -1600Z';

export const PIN = 'M0 0C-2.6-7-10-12-10-20.5a10 10 0 1 1 20 0C10-12 2.6-7 0 0Z';

let uid = 0;
export function buildCoast(svg, { pins = [], labels = true, minor = true } = {}) {
  const id = 'cm' + (++uid);
  const bathy = [];
  for (let i = 1; i <= 9; i++) bathy.push(`<path class="cm-bathy" style="--i:${i}" d="${coastD}" transform="translate(${-i * 9} ${i * 15})" opacity="${(1 - i / 11).toFixed(2)}"/>`);
  const contours = HILLS.map((h, hi) => Array.from({ length: h.n }, (_, i) => `<path class="cm-contour" style="--i:${hi + i}" pathLength="1" d="${blob(h.x, h.y, h.r * (1 - i / (h.n + 0.6)), h.k + i * 0.35)}"/>`).join('')).join('');
  const lab = labels ? areas.map(a => `<g class="cm-label" data-area="${a.id}" transform="translate(${a.label.x} ${a.label.y})"><g class="cm-ls"><text text-anchor="middle">${a.name}</text></g></g>`).join('') : '';
  const minorLab = minor ? `
    <g class="cm-minor" transform="translate(470 860)"><g class="cm-ls"><text text-anchor="middle" class="cm-sea">Westmere Sound</text></g></g>
    <g class="cm-minor" transform="translate(120 470)"><g class="cm-ls"><text text-anchor="middle">West Head</text></g></g>
    <g class="cm-minor" transform="translate(1150 880)"><g class="cm-ls"><text text-anchor="middle">Marlow Point</text></g></g>
    <g class="cm-minor" transform="translate(608 285) rotate(-52)"><g class="cm-ls"><text text-anchor="middle">River Cedar</text></g></g>` : '';
  const pinsSvg = pins.map((p, i) => `<g class="cm-pin" data-id="${p.id}" data-area="${p.area}" transform="translate(${p.pin.x} ${p.pin.y})" style="--i:${i}"><g class="cm-ps"><g class="cm-drop"><ellipse class="cm-shadow" cx="0" cy="1" rx="5" ry="2"/><path d="${PIN}"/><circle cx="0" cy="-20.5" r="3.6"/></g></g></g>`).join('');
  svg.innerHTML = `
    <defs>
      <clipPath id="${id}-sea"><path d="${seaD}"/></clipPath>
      <clipPath id="${id}-land"><path d="${landD}"/></clipPath>
    </defs>
    <g class="cm-cam">
      <rect class="cm-landfill" x="-2000" y="-2000" width="5600" height="5000"/>
      <g clip-path="url(#${id}-land)">${contours}</g>
      ${ROADS.map(r => `<path class="cm-road" d="${spline(r)}"/>`).join('')}
      <path class="cm-river" pathLength="1" d="${spline(RIVER)}"/>
      <path class="cm-seafill" d="${seaD}"/>
      <g clip-path="url(#${id}-sea)">${bathy.join('')}</g>
      <path class="cm-beach" d="${spline(BEACH)}"/>
      <path class="cm-coast" pathLength="1" d="${coastD}"/>
      <g class="cm-quay"><path d="M300 466L352 452" /><circle cx="352" cy="452" r="4"/></g>
      ${minorLab}${lab}
      <g class="cm-pins">${pinsSvg}</g>
    </g>`;
  return svg;
}

// Camera: frames map point (x, y) at zoom z, scaled to the element's size.
export class Camera {
  constructor(svg) {
    this.svg = svg; this.cam = svg.querySelector('.cm-cam');
    this.cur = { x: 800, y: 470, z: 1 }; this.resize();
    new ResizeObserver(() => { this.resize(); this.apply(); }).observe(svg);
  }
  resize() {
    const r = this.svg.getBoundingClientRect();
    this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    this.svg.setAttribute('viewBox', `0 0 ${this.w.toFixed(0)} ${this.h.toFixed(0)}`);
    const portrait = this.h > this.w * 1.1;
    this.base = portrait ? this.w / 1600 * 1.55 : Math.max(this.w / 1600, this.h / 1000) * 1.02;
  }
  set(x, y, z) { this.cur = { x, y, z }; this.apply(); }
  apply() {
    const { x, y, z } = this.cur; const s = this.base * z;
    this.cam.setAttribute('transform', `translate(${(this.w / 2 - x * s).toFixed(2)} ${(this.h / 2 - y * s).toFixed(2)}) scale(${s.toFixed(4)})`);
    this.svg.style.setProperty('--ps', (1 / s).toFixed(4));
    this.svg.style.setProperty('--ls', (1 / Math.sqrt(s * 1.6)).toFixed(4));
  }
  // map point -> pixel within the svg
  toPx(x, y) { const s = this.base * this.cur.z; return [this.w / 2 + (x - this.cur.x) * s, this.h / 2 + (y - this.cur.y) * s]; }
}
