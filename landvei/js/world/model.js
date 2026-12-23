// Reads the packed models (model/*.bin): positions in 16 bits, folded normals, one material number and one shade value per point.
import * as THREE from '../../vendor/three.min.js';
import { SMALL } from './look.js';

const got = {};
export const model = name => got[name];
export async function loadModel(name, one) { // one: the same file for every screen
  if (got[name]) return got[name];
  const res = await fetch(new URL(`../../model/${name}${SMALL && !one ? '-s' : ''}.bin`, import.meta.url)); if (!res.ok) throw new Error('model ' + name + ' ' + res.status);
  let raw = new Uint8Array(await res.arrayBuffer()); if (raw[0] === 31 && raw[1] === 139) raw = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const len = new DataView(raw.buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + len))), out = { mats: head.mats, parts: {} }; let o = 4 + len;
  for (const p of head.parts) {
    const n = p.v, pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), id = raw.slice(o + n * 8, o + n * 9), ao = raw.slice(o + n * 9, o + n * 10), idx = new (n < 65536 ? Uint16Array : Uint32Array)(p.i);
    for (let a = 0, q = o; a < 3; a++, q += n) { let v = 0; for (let i = 0; i < n; i++) { v = v + raw[q + i] + raw[q + i + n * 3] * 256 & 65535; pos[i * 3 + a] = p.lo[a] + v / 65535 * p.sc[a]; } }
    for (let i = 0, q = o + n * 6; i < n; i++) { let x = (raw[q + i] << 24 >> 24) / 127, y = (raw[q + i + n] << 24 >> 24) / 127; const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0); x += x >= 0 ? -t : t; y += y >= 0 ? -t : t; const l = Math.hypot(x, y, z) || 1; nor[i * 4] = x / l * 127; nor[i * 4 + 1] = y / l * 127; nor[i * 4 + 2] = z / l * 127; }
    o += n * 10; let v = 0; for (let i = 0, m = p.i; i < m; i++) { v = v + (raw[o + i] | raw[o + i + m] << 8 | raw[o + i + m * 2] << 16 | raw[o + i + m * 3] << 24) | 0; idx[i] = v; } o += p.i * 4;
    out.parts[p.name] = { pos, nor, id, ao, idx };
  }
  return got[name] = out;
}
// one drawable shape out of a part; paint: other colours for some materials, by name
const made = new Map(), c = new THREE.Color();
export function shape(m, name, paint = {}) {
  const key = name + JSON.stringify(paint); if (made.has(key)) return made.get(key);
  const p = m.parts[name], n = p.id.length, col = new Uint16Array(n * 4), mt = new Float32Array(n * 4), T = m.mats.map(([k, hex, ...f]) => { c.set(paint[k] || hex); return [c.r * 65535, c.g * 65535, c.b * 65535, ...f]; });
  for (let i = 0; i < n; i++) { const t = T[p.id[i]]; col[i * 4] = t[0]; col[i * 4 + 1] = t[1]; col[i * 4 + 2] = t[2]; col[i * 4 + 3] = 65535; mt[i * 4] = t[3]; mt[i * 4 + 1] = t[4]; mt[i * 4 + 2] = t[5]; mt[i * 4 + 3] = t[6]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(p.nor, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('mat', new THREE.BufferAttribute(mt, 4)); g.setAttribute('ao', new THREE.BufferAttribute(p.ao, 1, true)); g.setIndex(new THREE.BufferAttribute(p.idx, 1)); g.computeBoundingSphere(); made.set(key, g); return g;
}
