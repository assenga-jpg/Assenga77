// Linjesporing: kombinerer blikket (upresist) med det vi vet om lesing (linje for linje, venstre til høyre).
// lines: [{y, x0, x1}] i tekstens koordinater (y = midten av linja). Alt i piksler.
export class LineTracker {
  constructor(lines, { lh, errY, errX, K = 10, ty = .05, tx = .4, bias = true }) {
    this.lh = lh; this.lines = lines; this.ty = ty; this.tx = tx; this.useBias = bias;
    this.sy = Math.max(.7 * lh, errY * 1.25); const W = Math.max(...lines.map(l => l.x1 - l.x0)); this.sx = Math.max(.12 * W, errX * 1.25);
    const cy = [], cx = [], li = [], w = W / K; this.first = [];
    lines.forEach((l, i) => { this.first.push(cy.length); const n = Math.max(1, Math.round((l.x1 - l.x0) / w)); for (let k = 0; k < n; k++) { cy.push(l.y); cx.push(l.x0 + (k + .5) * (l.x1 - l.x0) / n); li.push(i); } });
    this.first.push(cy.length); this.cy = cy; this.cx = cx; this.li = li; this.n = cy.length; this.p = null; this.by = 0; this.bx = 0; this.hot = 0; this.c = 2;
  }
  reset() { this.p = null; }
  loosen() { const o = this.old?.[0]; if (o && this.hot < .5) { this.p = o[0]; this.by = o[1]; this.bx = o[2]; this.old = []; } this.hot = 1; } // tilbake til før bevegelsen, for blikket har alt hoppet når den merkes. // du byttet stilling: skjevheten er ny, men du er fortsatt på omtrent samme linje
  // y,x: blikk i tekstens koordinater. rate: ventet antall ruter per sekund. dt i sekunder.
  step(x, y, rate, dt, top, bottom) {
    const { n, cy, cx, li } = this; let q = new Float64Array(n);
    if (!this.p) { for (let j = 0; j < n; j++) q[j] = cy[j] >= top - this.lh && cy[j] <= bottom + this.lh ? 1 : 1e-6; }
    else {
      const kern = [0, 0, 0, 0, 0, 0, 0]; // framover: blanding av rolig, vanlig og rask lesing
      for (const [f, w] of [[.45, .3], [1, .45], [1.8, .25]]) { const m = rate * f * dt; let t = Math.exp(-m); for (let k = 0; k < 7; k++) { kern[k] += w * t; t *= m / (k + 1); } }
      const cool = 1 - .85 * this.hot, up = .035 * dt * cool, jump = .02 * dt * cool; let vis = 0; for (let j = 0; j < n; j++) if (cy[j] >= top && cy[j] <= bottom) vis++;
      for (let j = 0; j < n; j++) {
        const p = this.p[j]; if (p < 1e-9) continue;
        for (let k = 0; k < 7; k++) q[Math.min(n - 1, j + k)] += p * kern[k] * (1 - up * 2 - jump);
        for (const b of [1, 2]) { const i = li[j] - b; q[i < 0 ? j : this.first[i]] += p * up; } // hopper tilbake en linje eller to
      }
      for (let j = 0; j < n; j++) if (cy[j] >= top && cy[j] <= bottom) q[j] += jump / Math.max(1, vis);
    }
    if (this.hot) { this.hot *= Math.exp(-dt / 6); this.c = 6; if (this.hot < .05) this.hot = 0; }
    const wy = this.sy * (1 + 3 * this.hot); let s = 0; const gy = y + this.by, gx = x + this.bx;
    for (let j = 0; j < n; j++) { if (q[j] < 1e-12) { q[j] = 0; continue; } const a = (gy - cy[j]) / wy, b = (gx - cx[j]) / this.sx; q[j] *= Math.exp(-.5 * (this.ty * Math.min(12, a * a) + this.tx * Math.min(9, b * b))); s += q[j]; }
    if (!(s > 0)) { this.p = null; return null; }
    let my = 0, mx = 0, mc = 0; const L = new Map();
    for (let j = 0; j < n; j++) { q[j] /= s; if (!q[j]) continue; my += q[j] * cy[j]; mx += q[j] * cx[j]; mc += q[j] * j; L.set(li[j], (L.get(li[j]) || 0) + q[j]); }
    this.p = q; (this.old ??= []).push([q, this.by, this.bx]); if (this.old.length > 9) this.old.shift(); let line = 0, best = -1; for (const [i, v] of L) if (v > best) { best = v; line = i; }
    if (this.useBias) { const g = Math.min(.5, dt * (.04 + this.hot ** 2)), c = this.c * this.lh; this.by = Math.max(-c, Math.min(c, this.by + (my - gy) * g)) * (1 - dt / 90); this.bx = Math.max(-60, Math.min(60, this.bx + (mx - gx) * g)) * (1 - dt / 90); }
    const near = [line - 1, line, line + 1].reduce((a, i) => a + (L.get(i) || 0), 0);
    return { y: my, cell: mc, line, sure: near };
  }
}
