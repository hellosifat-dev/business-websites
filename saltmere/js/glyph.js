// A letter drawn on a canvas, traced round its edge, and cut out as a solid block.
import { THREE } from './sea.js';
export function glyph(ch, font, deep = 0.24) {
  const n = 150, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.font = font(n * 0.98); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const adv = x.measureText(ch).width / n; x.filter = 'blur(0.8px)'; x.fillText(ch, n / 2, n * 0.85);
  const d = x.getImageData(0, 0, n, n).data, at = (i, j) => (i < 0 || j < 0 || i >= n || j >= n ? 0 : d[(j * n + i) * 4 + 3]), next = new Map(), pt = new Map(), K = (a) => `${a[0].toFixed(3)},${a[1].toFixed(3)}`;
  // marching squares, always walking with the ink on the same side
  for (let j = -1; j < n; j++) for (let i = -1; i < n; i++) {
    const a = at(i, j), b = at(i + 1, j), e = at(i + 1, j + 1), f = at(i, j + 1), T = 127.5, k = (a > T) | (b > T) << 1 | (e > T) << 2 | (f > T) << 3; if (k === 0 || k === 15) continue; const m = (p, q) => (T - p) / (q - p), N = [i + m(a, b), j], E = [i + 1, j + m(b, e)], S = [i + m(f, e), j + 1], W = [i, j + m(a, f)];
    const seg = { 1: [[W, N]], 2: [[N, E]], 3: [[W, E]], 4: [[E, S]], 5: [[W, N], [E, S]], 6: [[N, S]], 7: [[W, S]], 8: [[S, W]], 9: [[S, N]], 10: [[N, E], [S, W]], 11: [[S, E]], 12: [[E, W]], 13: [[E, N]], 14: [[N, W]] }[k]; for (const [p, q] of seg) { next.set(K(p), K(q)); pt.set(K(p), p); pt.set(K(q), q); }
  }
  const loops = []; while (next.size) { const s = next.keys().next().value, l = []; let k = s; while (next.has(k)) { l.push(pt.get(k)); const q = next.get(k); next.delete(k); k = q; } if (l.length > 12) loops.push(l); }
  const far = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); }, thin = (l) => { if (l.length < 3) return l; let m = 0, w = 0; for (let i = 1; i < l.length - 1; i++) { const q = far(l[i], l[0], l[l.length - 1]); if (q > m) { m = q; w = i; } } return m > 0.22 ? [...thin(l.slice(0, w + 1)).slice(0, -1), ...thin(l.slice(w))] : [l[0], l[l.length - 1]]; };
  const area = (l) => l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2, V = (l) => { const h = l.length >> 1; return [...thin(l.slice(0, h + 1)).slice(0, -1), ...thin([...l.slice(h), l[0]]).slice(0, -1)].map((p) => new THREE.Vector2((p[0] + 0.5) / n - 0.5, 0.5 - (p[1] + 0.5) / n)); };
  loops.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a))); const sign = Math.sign(area(loops[0])), shapes = loops.filter((l) => Math.sign(area(l)) === sign).map((l) => new THREE.Shape(V(l))); for (const l of loops) if (Math.sign(area(l)) !== sign) shapes[0].holes.push(new THREE.Path(V(l)));
  const g = new THREE.ExtrudeGeometry(shapes, { depth: deep, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.014, bevelSegments: 2, steps: 1 }), p = g.attributes.position, u = g.attributes.uv; g.translate(0, 0, -deep / 2); for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) + 0.5, p.getY(i) + 0.5); return { geo: g, adv };
}
