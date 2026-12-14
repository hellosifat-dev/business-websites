// One row of springs is the whole sea. Every page has a waterline, and everything that floats asks it for a height.
export class Water {
  constructor(n = 96, swell = 1) { this.n = n; this.h = new Float32Array(n); this.v = new Float32Array(n); this.tilt = 0; this.tv = 0; this.swell = swell; this.t = 0; this.left = 0; this.cap = 0.10; }
  // x runs 0 to 1 across the window, a is how hard, w is how wide
  poke(x, a, w = 0.035) { const n = this.n; for (let i = 0; i < n; i++) { const d = (i / (n - 1) - x) / w; if (d > -3 && d < 3) this.v[i] += a * Math.exp(-d * d); } }
  // tip the whole tank
  tip(a) { this.tv += a; }
  step(dt) {
    this.t += dt; this.left += Math.min(dt, 0.05); const { h, v, n } = this, s = 1 / 120;
    while (this.left >= s) {
      this.left -= s; this.tv += (-this.tilt * 17 - this.tv * 0.95) * s; this.tilt += this.tv * s;
      for (let i = 0; i < n; i++) { const a = h[i ? i - 1 : 0], b = h[i < n - 1 ? i + 1 : n - 1]; v[i] += (2100 * (a + b - 2 * h[i]) - 5 * h[i] - 1.15 * v[i]) * s; } const c = this.cap; for (let i = 0; i < n; i++) { h[i] += v[i] * s; const o = Math.abs(h[i]) - c; if (o > 0) { h[i] -= Math.sign(h[i]) * o * 0.35; v[i] *= 0.9; } }
    }
  }
  at(x) { const c = Math.min(1, Math.max(0, x)) * (this.n - 1), i = Math.min(this.n - 2, c | 0), f = c - i, t = this.t, q = this.swell; return this.h[i] * (1 - f) + this.h[i + 1] * f + this.tilt * (x - 0.5) + q * (0.010 * Math.sin(x * 7 + t * 1.15) + 0.006 * Math.sin(x * 15 - t * 1.7) + 0.003 * Math.sin(x * 31 + t * 2.6)); }
  slope(x) { return (this.at(x + 0.02) - this.at(x - 0.02)) / 0.04; }
  get busy() { let e = Math.abs(this.tilt) + Math.abs(this.tv) * 0.2; for (let i = 0; i < this.n; i += 4) e += Math.abs(this.v[i]) * 0.05; return e > 0.0008; }
}
