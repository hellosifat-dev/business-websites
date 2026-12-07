// Material swatches drawn in SVG from each material's grain settings (noise, specks, tiles, seams).
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const seedOf = str => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export function swatch(m, uid = m.id) {
  const s = m.sw, id = `sw-${uid}`, [r, g, b] = hex(s.tint), k = (s.a * 2.4).toFixed(2), seed = seedOf(m.id);
  const rnd = rng(seed);
  let extra = '';
  if (s.speck) for (let i = 0; i < 90; i++) extra += `<circle cx="${(rnd() * 200).toFixed(1)}" cy="${(rnd() * 200).toFixed(1)}" r="${(0.5 + rnd() * 1.8).toFixed(1)}" fill="${i % 3 ? s.tint : '#F4F0E8'}" opacity="${(0.3 + rnd() * 0.5).toFixed(2)}"/>`;
  if (s.tile) for (let i = 50; i < 200; i += 50) extra += `<path d="M${i} 0V200M0 ${i}H200" stroke="${s.light ? '#9AA2A0' : '#F1E6DA'}" stroke-width="3" opacity=".7"/>`;
  if (s.strata) { let y = 0; while (y < 200) { const h = 6 + rnd() * 16; extra += `<rect y="${y.toFixed(1)}" width="200" height="${h.toFixed(1)}" fill="${s.tint}" opacity="${(0.04 + rnd() * 0.16).toFixed(2)}"/>`; y += h + 1; } }
  if (s.seam) for (let x = 38; x < 200; x += 46) extra += `<rect x="${x}" width="4" height="200" fill="${s.tint}" opacity=".55"/><rect x="${x + 4}" width="1.5" height="200" fill="#C9CCCC" opacity=".6"/>`;
  if (s.weave) for (let i = 0; i < 200; i += 4) extra += `<path d="M${i} 0V200" stroke="${s.tint}" stroke-width="1" opacity="${(0.08 + rnd() * 0.12).toFixed(2)}"/><path d="M0 ${i}H200" stroke="${s.tint}" stroke-width="1" opacity="${(0.06 + rnd() * 0.1).toFixed(2)}"/>`;
  if (s.reed) for (let x = 0; x < 200; x += 12) extra += `<rect x="${x}" width="12" height="200" fill="url(#${id}-r)"/>`;
  const defs = s.reed ? `<linearGradient id="${id}-r"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${s.tint}" stop-opacity=".35"/></linearGradient>` : '';
  return `<svg class="sw" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>${defs}<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${s.freq}" numOctaves="${s.oct}" seed="${seed % 97}" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 ${r.toFixed(3)} 0 0 0 0 ${g.toFixed(3)} 0 0 0 0 ${b.toFixed(3)} ${k} 0 0 0 ${(-s.a).toFixed(2)}"/></filter></defs><rect width="200" height="200" fill="${s.base}"/><rect width="200" height="200" filter="url(#${id})"/>${extra}</svg>`;
}
