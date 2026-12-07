// Lane geometry. Sea lanes follow real shipping corridors (Malacca, Bab el-Mandeb, Suez, Gibraltar,
// the Channel) through named waypoints; air lanes are great-circle arcs lifted off the surface;
// the rail lane follows the Los Angeles to New York corridor.
import { hubById } from './data/network.js';
import { DEG, toXYZ } from './geo.js';

const WP = {
  MAL1: [2.45, 101.3], MAL2: [4.75, 99.2], MAL25: [5.85, 97.4], MAL3: [6.4, 95.5], AND: [5.9, 88.0],
  DON: [5.45, 80.6], LKW: [7.0, 76.2], ARB: [12.0, 62.0], SOC: [13.25, 52.0], ADN: [12.0, 46.0],
  BAB: [12.6, 43.4], RS1: [15.5, 41.3], RS2: [20.5, 38.5], RS3: [25.0, 35.9], RS4: [27.3, 34.0],
  GSZ: [28.8, 32.9], SUZ: [29.95, 32.56], PSD: [31.45, 32.35], MED1: [33.5, 28.0], MED2: [35.4, 19.0],
  MED3: [37.3, 11.8], MED4: [37.7, 6.0], MED5: [36.7, 0.0], ALB: [36.1, -4.0], GIB: [35.95, -5.65],
  STV: [36.8, -9.7], FIN: [43.2, -10.0], USH: [48.4, -6.0], CH1: [50.1, -2.0], CH2: [51.0, 1.6], NS1: [51.8, 3.3],
  BB1: [21.0, 91.3], BB2: [16.0, 89.0], BB3: [8.0, 84.6], SLS: [5.6, 82.2], TEN: [10.0, 92.4],
  OMN: [22.8, 60.8], GOO: [24.6, 58.3], HOR: [26.6, 56.55], HOW: [26.5, 55.9], JEW: [25.45, 55.35],
  NSW: [19.5, 70.5], KER: [15.0, 72.5], KE2: [9.0, 75.2], COM: [7.2, 77.8],
  SCS0: [2.6, 105.4], SCS1: [8.0, 109.5], SCS2: [14.0, 112.5], SCS3: [20.0, 115.6], TWS: [24.3, 119.4],
  ECS1: [27.5, 121.6], ECS2: [30.6, 122.9], SHE: [31.0, 122.5],
  YS1: [32.5, 126.0], KST: [34.2, 128.6],
  KYU: [29.8, 131.6], BOS: [34.2, 141.0], NP1: [40.5, 160.0], NP2: [44.0, 180.0], NP3: [44.5, -175.0],
  NP4: [43.0, -155.0], NP5: [38.0, -135.0], SCB: [34.4, -122.6],
  SJ1: [36.6, 130.6], SJ2: [40.0, 135.5], TSU: [41.55, 140.6], TSE: [41.7, 142.2], NPN: [43.5, 155.0], NPM: [45.5, 175.0],
  DU1: [-29.5, 33.0], MDG: [-27.5, 45.0], IO1: [-20.0, 65.0], IO2: [-9.0, 92.0], SUN: [-6.0, 105.85],
  JVS: [-4.5, 107.0], GAS: [-2.45, 107.2], RIA: [0.0, 105.5], SGE: [1.1, 104.3],
  DU2: [-32.6, 30.0], DU3: [-34.2, 27.0], AGU0: [-34.5, 25.0], AGU: [-35.4, 20.0], CPT: [-34.8, 17.5], NAM: [-25.0, 11.5],
  GOG: [-10.0, 2.0], LIB: [5.0, -12.0], DAK: [14.7, -18.6], WSA: [26.0, -16.3], MAD: [34.0, -14.0],
  NA1: [49.5, -6.5], NA2: [48.0, -20.0], NA3: [44.0, -42.0], NA4: [40.5, -65.0], NYB: [40.3, -72.8],
  SA1: [30.0, -20.0], SA2: [15.0, -27.0], SA3: [0.0, -31.5], BR1: [-8.5, -34.0], BR2: [-14.0, -38.0],
  BR3: [-21.5, -39.9], BR35: [-22.85, -41.0], BR4: [-23.45, -42.5], BR5: [-24.2, -45.5],
  WA1: [36.0, -70.0], WA2: [20.0, -58.0], WA3: [5.0, -42.0], WA4: [-3.0, -35.5],
  RR1: [34.9, -116.9], RR2: [35.1, -106.6], RR3: [37.7, -97.3], RR4: [39.1, -94.6], RR5: [41.9, -87.6], RR6: [40.4, -80.0],
};

const SUEZ_WEST = 'LKW ARB SOC ADN BAB RS1 RS2 RS3 RS4 GSZ SUZ PSD MED1 MED2 MED3 MED4 MED5 ALB GIB STV FIN USH CH1 CH2 NS1 RTM';
const MALACCA_OUT = 'SIN SGE MAL1 MAL2 MAL25 MAL3 AND DON';
const CHAINS = {
  'SIN-RTM': `${MALACCA_OUT} ${SUEZ_WEST}`,
  'SIN-SHA': 'SIN SCS0 SCS1 SCS2 SCS3 TWS ECS1 ECS2 SHE SHA',
  'SIN-CTG': 'SIN SGE MAL1 MAL2 MAL25 MAL3 TEN BB2 BB1 CTG',
  'SIN-JEA': `${MALACCA_OUT} LKW OMN GOO HOR HOW JEW JEA`,
  'CTG-RTM': `CTG BB1 BB2 BB3 SLS DON ${SUEZ_WEST}`,
  'CTG-JEA': 'CTG BB1 BB2 BB3 SLS DON LKW OMN GOO HOR HOW JEW JEA',
  'SHA-PUS': 'SHA SHE YS1 KST PUS',
  'SHA-LAX': 'SHA SHE KYU BOS NP1 NP2 NP3 NP4 NP5 SCB LAX',
  'PUS-LAX': 'PUS SJ1 SJ2 TSU TSE NPN NPM NP3 NP4 NP5 SCB LAX',
  'NSA-JEA': 'NSA NSW OMN GOO HOR HOW JEW JEA',
  'NSA-SIN': 'NSA KER KE2 COM DON AND MAL3 MAL25 MAL2 MAL1 SGE SIN',
  'RTM-EWR': 'RTM NS1 CH2 CH1 NA1 NA2 NA3 NA4 NYB EWR',
  'RTM-SSZ': 'RTM NS1 CH2 CH1 USH FIN SA1 SA2 SA3 BR1 BR2 BR3 BR35 BR4 BR5 SSZ',
  'EWR-SSZ': 'EWR NYB WA1 WA2 WA3 WA4 BR1 BR2 BR3 BR35 BR4 BR5 SSZ',
  'DUR-SIN': 'DUR DU1 MDG IO1 IO2 SUN JVS GAS RIA SGE SIN',
  'DUR-RTM': 'DUR DU2 DU3 AGU0 AGU CPT NAM GOG LIB DAK WSA MAD STV FIN USH CH1 CH2 NS1 RTM',
  'LAX-EWR': 'LAX RR1 RR2 RR3 RR4 RR5 RR6 EWR',
};

// Places worth naming when a route passes near them
export const CHOKEPOINTS = [
  { name: 'Strait of Malacca', lat: 3.6, lon: 100.2 },
  { name: 'Bab el-Mandeb', lat: 12.6, lon: 43.4 },
  { name: 'Suez Canal', lat: 30.6, lon: 32.4 },
  { name: 'Strait of Gibraltar', lat: 35.95, lon: -5.6 },
  { name: 'Strait of Hormuz', lat: 26.5, lon: 56.5 },
  { name: 'Cape of Good Hope', lat: -34.6, lon: 18.5 },
  { name: 'Taiwan Strait', lat: 24.3, lon: 119.4 },
  { name: 'Dover Strait', lat: 51.0, lon: 1.5 },
  { name: 'Sunda Strait', lat: -6.0, lon: 105.85 },
];

const ll = id => (WP[id] ? WP[id] : [hubById[id].lat, hubById[id].lon]);
const unit = ([lat, lon]) => toXYZ(lat, lon, 1);
const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// Great-circle interpolation between two unit vectors
function slerp(a, b, t) {
  const ang = Math.acos(Math.min(1, Math.max(-1, dot(a, b))));
  if (ang < 1e-6) return a.slice();
  const s = Math.sin(ang), k0 = Math.sin((1 - t) * ang) / s, k1 = Math.sin(t * ang) / s;
  return [a[0] * k0 + b[0] * k1, a[1] * k0 + b[1] * k1, a[2] * k0 + b[2] * k1];
}

function chaikin(pts, iterations) {
  let p = pts;
  for (let it = 0; it < iterations; it++) {
    const out = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i], b = p[i + 1];
      out.push(norm([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25, a[2] * 0.75 + b[2] * 0.25]));
      out.push(norm([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75, a[2] * 0.25 + b[2] * 0.75]));
    }
    out.push(p[p.length - 1]);
    p = out;
  }
  return p;
}

// Resample a unit-vector polyline to n points spaced evenly by arc length
function resample(pts, n) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.acos(Math.min(1, dot(pts[i - 1], pts[i]))));
  const total = cum[cum.length - 1];
  const out = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const d = (k / (n - 1)) * total;
    while (j < cum.length - 2 && cum[j + 1] < d) j++;
    const seg = cum[j + 1] - cum[j] || 1;
    out.push(slerp(pts[j], pts[j + 1], Math.min(1, (d - cum[j]) / seg)));
  }
  return { pts: out, angle: total };
}

export function laneKey(a, b) {
  return CHAINS[`${a}-${b}`] ? `${a}-${b}` : `${b}-${a}`;
}

// Points for one lane, from hub a to hub b: { pts: [[x,y,z]...] (with altitude), angle (radians), kind }
export function lanePath(a, b, mode, samples = 160) {
  if (mode === 'air') {
    const va = unit(ll(a)), vb = unit(ll(b));
    const ang = Math.acos(Math.min(1, dot(va, vb)));
    const lift = 0.035 + ang * 0.13;
    const pts = [];
    for (let k = 0; k < samples; k++) {
      const t = k / (samples - 1);
      const v = slerp(va, vb, t), r = 1.004 + lift * Math.sin(Math.PI * t);
      pts.push([v[0] * r, v[1] * r, v[2] * r]);
    }
    return { pts, angle: ang, kind: 'air' };
  }
  const key = laneKey(a, b);
  let ids = (CHAINS[key] || `${a} ${b}`).split(' ');
  if (ids[0] !== a) ids = ids.reverse();
  const coarse = ids.map(id => unit(ll(id)));
  const dense = [coarse[0]];
  for (let i = 0; i < coarse.length - 1; i++) {
    const ang = Math.acos(Math.min(1, dot(coarse[i], coarse[i + 1])));
    const steps = Math.max(2, Math.ceil(ang / (1.2 * DEG)));
    for (let s = 1; s <= steps; s++) dense.push(slerp(coarse[i], coarse[i + 1], s / steps));
  }
  const { pts, angle } = resample(chaikin(dense, 3), samples);
  const r = mode === 'land' ? 1.0028 : 1.0024;
  return { pts: pts.map(v => [v[0] * r, v[1] * r, v[2] * r]), angle, kind: mode };
}

// Coarse waypoint list (lat/lon) for a lane, used by tests and the fallback map
export function laneWaypoints(a, b) {
  let ids = (CHAINS[laneKey(a, b)] || `${a} ${b}`).split(' ');
  if (ids[0] !== a) ids = ids.reverse();
  return ids.map(ll);
}
