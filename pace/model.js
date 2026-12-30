// Pace: regnemodellen bak øyestyringen. Ren matte uten skjerm og kamera, så den kan testes for seg (test/stilling.mjs).
export const median = a => { const s = [...a].sort((p, q) => p - q), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
export function solve(M, b) { // Gauss med delvis pivotering
  const n = b.length; M = M.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c] || 1e-12;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / d; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((r, i) => r[n] / (r[i] || 1e-12));
}
export const NL = 21, PW = 10, PH = 6, NP = PW * PH * 2; // 21 mål fra ansiktet, så et lite bilde av hvert øye
function expand(f, set) { // set 0: lineær, 1: + kvadrater av øyetrekk
  if (f.length > NL) f = f.slice(0, NL);
  if (!set) return f;
  const q = []; for (let i = 0; i < 8; i++) q.push(f[i] * f[i]);
  q.push(f[1] * f[3], f[0] * f[2], f[8] * f[13]);
  return f.concat(q);
}
// Minste naturlige spredning per trekk. Uten dette ville bittesmå hodebevegelser gitt store utslag.
const FLOOR = [.02,.02,.02,.02, .03,.03,.02,.02, .06,.06,.08,.08, .05,.05,.05, .15,.15,.25, .03,.03,.012];
// w = vekt per rad, så hver prikk teller likt uansett hvor mange bilder den ga
export function fit(rows, ys, lam, set, wt) {
  const X = rows.map(r => expand(r, set)), n = X.length, d = X[0].length;
  wt = wt || Array(n).fill(1); const sw = wt.reduce((a, v) => a + v, 0);
  const mu = Array(d).fill(0), sd = Array(d).fill(0);
  X.forEach((r, i) => r.forEach((v, j) => mu[j] += wt[i] * v / sw));
  X.forEach((r, i) => r.forEach((v, j) => sd[j] += wt[i] * (v - mu[j]) ** 2 / sw));
  const fl = set ? expand(FLOOR, 1).map((v, j) => j < 21 ? v : .006) : FLOOR;
  for (let j = 0; j < d; j++) sd[j] = Math.max(Math.sqrt(sd[j]), fl[j]);
  const G = Array.from({ length: d }, () => Array(d).fill(0)), gs = ys.map(() => Array(d).fill(0));
  const b = ys.map(y => y.reduce((a, v, i) => a + wt[i] * v, 0) / sw);
  for (let i = 0; i < n; i++) {
    const z = X[i].map((v, j) => (v - mu[j]) / sd[j]);
    for (let a = 0; a < d; a++) { const q = wt[i] * z[a]; for (let k = 0; k < ys.length; k++) gs[k][a] += q * (ys[k][i] - b[k]); for (let c = a; c < d; c++) G[a][c] += q * z[c]; }
  }
  for (let a = 0; a < d; a++) { for (let c = 0; c < a; c++) G[a][c] = G[c][a]; G[a][a] += lam * sw; }
  return { set, mu, sd, w: gs.map(g => solve(G, g)), b };
}

/* Geometri: hvor på skjermen peker øynene, regnet ut fra hodets plass, hodets vinkel, avstanden og irisens plass i øyet.
   Alt i cm ved skjermen, så avstand, helling og skjev stilling er med i selve regnestykket. */
const EYE = .42; // hvor langt iris flytter seg i øyet per radian, delt på øyets bredde
export function geo(f) {
  const d = Math.max(15, Math.abs(f[17] * 10)), p = f[12], y = f[13], r = f[14], cr = Math.cos(r), sr = Math.sin(r), cp = Math.cos(p), sp = Math.sin(p), sy = Math.sin(y);
  const fz = Math.max(.3, Math.cos(y) * cp), hx = d * (cr * sy * cp + sr * sp) / fz, hy = -d * (sr * sy * cp - cr * sp) / fz;
  const ix = (f[0] + f[2]) / 2, iy = (f[1] + f[3]) / 2, ex = d * (ix * cr + iy * sr), ey = d * (iy * cr - ix * sr);
  return [hx, hy, ex, ey, f[15] * 10, -f[16] * 10, d * (f[4] + f[5]) / 2, d * (f[6] + f[7]) / 2, d * (f[8] - f[9]), d * (f[10] - f[11]) / 2, d];
}
// Treffpunkt i cm fra kameraet, før Pace kjenner øynene dine: x mot høyre på skjermen, y nedover
export const ray = g => [-(g[4] + g[0] + g[2] / EYE), g[5] + g[1] + g[3] / EYE];
const GFL = [.6, .6, .4, .4, .7, .7, .8, .6, 2, 2, 3];
export function gfit(rows, ys, lam, prior, wt) { // lineær i geometrien. prior: starter fra geometrien, og lærer bare avviket ditt
  const G = rows.map(geo), P = G.map(ray), sw = wt.reduce((a, v) => a + v, 0); let s = 0, off = [0, 0];
  if (prior) { const m = k => P.reduce((a, q, i) => a + wt[i] * q[k], 0) / sw, my = m(1), ty = ys[1].reduce((a, v, i) => a + wt[i] * v, 0) / sw; let a = 0, b = 0; P.forEach((q, i) => { a += wt[i] * (q[1] - my) * (ys[1][i] - ty); b += wt[i] * (q[1] - my) ** 2; }); s = Math.max(15, Math.min(90, a / (b || 1))); }
  const m = ridge(G, ys.map((y, k) => y.map((v, i) => v - s * P[i][k])), lam, GFL, wt); m.s = s; return m;
}
function ridge(X, ys, lam, fl, wt) {
  const n = X.length, d = X[0].length, sw = wt.reduce((a, v) => a + v, 0), mu = Array(d).fill(0), sd = Array(d).fill(0);
  X.forEach((r, i) => r.forEach((v, j) => mu[j] += wt[i] * v / sw)); X.forEach((r, i) => r.forEach((v, j) => sd[j] += wt[i] * (v - mu[j]) ** 2 / sw));
  for (let j = 0; j < d; j++) sd[j] = Math.max(Math.sqrt(sd[j]), fl[j]);
  const G = Array.from({ length: d }, () => Array(d).fill(0)), gs = ys.map(() => Array(d).fill(0)), b = ys.map(y => y.reduce((a, v, i) => a + wt[i] * v, 0) / sw);
  for (let i = 0; i < n; i++) { const z = X[i].map((v, j) => (v - mu[j]) / sd[j]); for (let a = 0; a < d; a++) { const q = wt[i] * z[a]; ys.forEach((y, k) => gs[k][a] += q * (y[i] - b[k])); for (let c = 0; c < d; c++) G[a][c] += q * z[c]; } }
  for (let a = 0; a < d; a++) G[a][a] += lam * sw;
  return { mu, sd, w: gs.map(g => solve(G, g)), b };
}
export function gpred(m, f) { const g = geo(f), P = m.s ? ray(g) : [0, 0]; return m.w.map((w, k) => { let o = m.b[k] + m.s * P[k]; for (let j = 0; j < w.length; j++) o += w[j] * Math.max(-8, Math.min(8, (g[j] - m.mu[j]) / m.sd[j])); return o; }); }

// Personlig modell som også ser på selve øyebildet. p = vekt på bildet, r = hvor mye buet sammenheng som tillates.
const near = (a, b) => { let q = 0; for (let i = 0; i < a.length; i++) q += (a[i] - b[i]) ** 2; return Math.exp(-q / 2); };
const kernL = (a, b, r) => { let d = 0, q = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; q += (a[i] - b[i]) ** 2; } return d + (r ? r * Math.exp(-q / 2) : 0); };
function scaler(rows, p) {
  const n = rows.length, d = rows[0].length, mu = Array(d).fill(0), sd = Array(d).fill(0);
  rows.forEach(r => r.forEach((v, j) => mu[j] += v / n)); rows.forEach(r => r.forEach((v, j) => sd[j] += (v - mu[j]) ** 2 / n));
  const k = sd.map((v, j) => (j < NL ? 1 / Math.sqrt(NL) : Math.sqrt(p / NP)) / Math.max(Math.sqrt(v), j < NL ? FLOOR[j] : .25));
  const D = p ? d : NL;
  return f => { const z = new Float64Array(D); for (let j = 0; j < D; j++) { const lim = j < NL ? 5 / Math.sqrt(NL) : 5 * Math.sqrt(p / NP); z[j] = Math.max(-lim, Math.min(lim, (f[j] - mu[j]) * k[j])); } return z; };
}
function chol(K, n, bs) { // løser K a = b for symmetrisk K (Float64Array n*n, ødelegges)
  for (let j = 0; j < n; j++) {
    const jn = j * n; let v = K[jn + j]; for (let k = 0; k < j; k++) v -= K[jn + k] ** 2; const q = Math.sqrt(Math.max(v, 1e-9)); K[jn + j] = q;
    for (let i = j + 1; i < n; i++) { const N = i * n; let t = K[N + j]; for (let k = 0; k < j; k++) t -= K[N + k] * K[jn + k]; K[N + j] = t / q; }
  }
  return bs.map(b => { const a = Float64Array.from(b); for (let i = 0; i < n; i++) { let t = a[i]; for (let k = 0; k < i; k++) t -= K[i * n + k] * a[k]; a[i] = t / K[i * n + i]; } for (let i = n - 1; i >= 0; i--) { let t = a[i]; for (let k = i + 1; k < n; k++) t -= K[k * n + i] * a[k]; a[i] = t / K[i * n + i]; } return a; });
}
function gram(Z, r) { const kern = r === 'n' ? near : kernL; const n = Z.length, G = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) G[i * n + j] = G[j * n + i] = kern(Z[i], Z[j], r); return G; }
function ksolve(G, n0, ix, ys, lam, wt) { // G for alle rader, ix = radene det skal læres av
  const n = ix.length, K = new Float64Array(n * n), sw = ix.reduce((a, i) => a + wt[i], 0);
  for (let a = 0; a < n; a++) { for (let c = 0; c <= a; c++) K[a * n + c] = G[ix[a] * n0 + ix[c]]; K[a * n + a] += lam * sw / n / wt[ix[a]]; }
  const b = ys.map(y => ix.reduce((a, i) => a + wt[i] * y[i], 0) / sw);
  return { b, al: chol(K, n, ys.map((y, k) => ix.map(i => y[i] - b[k]))) };
}
export function train(D, c) { // én modell av typen c ut fra lagrede data
  const ix = D.X.map((_, i) => i);
  if (c.geo) { const g = gfit(D.X, [D.x, D.y], c.lam, c.prior, D.w); if (!c.k) return { g }; const zf = scaler(D.X, 1), Z = D.X.map(zf), P = D.X.map(f => gpred(g, f)), q = ksolve(gram(Z, 'n'), Z.length, ix, [D.x.map((v, i) => v - P[i][0]), D.y.map((v, i) => v - P[i][1])], c.k, D.w); return { g, zf, Z, b: q.b, al: q.al }; }
  if (c.set != null) return fit(D.X, [D.x, D.y], c.lam, c.set, D.w);
  const zf = scaler(D.X, c.p), Z = D.X.map(zf), q = ksolve(gram(Z, c.r), Z.length, ix, [D.x, D.y], c.lam, D.w);
  return { zf, Z, r: c.r, b: q.b, al: q.al };
}
export function predict1(m, f) {
  if (m.g) { const o = gpred(m.g, f); if (m.al) { const z = m.zf(f); o[0] += m.b[0]; o[1] += m.b[1]; for (let i = 0; i < m.Z.length; i++) { const k = near(z, m.Z[i]); o[0] += k * m.al[0][i]; o[1] += k * m.al[1][i]; } } return o; }
  if (m.al) { const z = m.zf(f), o = [...m.b]; for (let i = 0; i < m.Z.length; i++) { const k = kernL(z, m.Z[i], m.r); o[0] += k * m.al[0][i]; o[1] += k * m.al[1][i]; } return o; }
  const x = expand(f, m.set);
  return m.w.map((w, k) => m.b[k] + w.reduce((a, wj, j) => a + wj * Math.max(-5, Math.min(5, (x[j] - m.mu[j]) / m.sd[j])), 0));
}
// Prøver alle innstillinger på prikker modellen ikke har fått se, og på hele stillinger den ikke har fått se. Best først.
// D: {X,x,y,w}, grp: hvilken prikk, kind: d prikk, s glid, h hode, b/o eldre data, pose: hvilken stilling
export async function learn(D, grp, kind, pose, H, { pause = async () => {}, stop = () => false, geoOn = true } = {}) {
  const { X, x: xs, y: ys } = D, all = X.map((_, i) => i);
  const dg = [...new Set(grp.filter((_, i) => kind[i] === 'd'))], nf = Math.min(7, dg.length), at = new Map(); all.forEach(i => { if (!at.has(grp[i])) at.set(grp[i], i); });
  const mk = (fo, w, out) => { const yy = fo.map(q => ys[at.get(q)]); return { fo, w, te: all.filter(i => fo.includes(grp[i])), tr: all.filter(i => !fo.includes(grp[i]) && !(out != null && pose[i] === out) && (kind[i] === 'd' || kind[i] === 'h' || out != null || yy.every(v => Math.abs(ys[i] - v) > .05 * H))) }; };
  const spl = Array.from({ length: nf }, (_, k) => mk(dg.filter((_, i) => i % nf === k), 1));
  const ps = [...new Set(pose.filter((p, i) => p && kind[i] === 'd'))]; for (const p of ps) spl.push(mk(dg.filter(g => pose[at.get(g)] === p), 1.5, p));
  const cand = [], score = async (c, pred) => {
    let e = 0, n = 0;
    for (const q of spl) { const P = pred(q); q.fo.forEach(v => { const ii = q.te.map((r, k) => [r, k]).filter(([r]) => grp[r] === v), r0 = ii[0][0]; e += q.w * (2 * Math.abs(median(ii.map(([, k]) => P[k][1])) - ys[r0]) + .5 * Math.abs(median(ii.map(([, k]) => P[k][0])) - xs[r0])); n += q.w; }); }
    cand.push({ ...c, score: e / n }); await pause();
  };
  const sub = (q, a) => q.tr.map(i => a[i]);
  for (const set of [0, 1]) for (const lam of [.0005, .003, .01, .05, .2]) { await score({ set, lam }, q => { const m = fit(sub(q, X), [sub(q, xs), sub(q, ys)], lam, set, sub(q, D.w)); return q.te.map(i => predict1(m, X[i])); }); if (stop()) return null; }
  if (geoOn) {
    const zf = scaler(X, 1), Z = X.map(zf), G = gram(Z, 'n'), n = Z.length;
    for (const prior of [0, 1]) for (const lam of [.001, .01, .05, .2]) {
      const fits = spl.map(q => { const g = gfit(sub(q, X), [sub(q, xs), sub(q, ys)], lam, prior, sub(q, D.w)); return X.map(f => gpred(g, f)); });
      await score({ geo: 1, prior, lam }, q => { const P = fits[spl.indexOf(q)]; return q.te.map(i => P[i]); });
      for (const k of [.05, .4]) { await score({ geo: 1, prior, lam, k }, q => { const P = fits[spl.indexOf(q)], m = ksolve(G, n, q.tr, [xs.map((v, i) => v - P[i][0]), ys.map((v, i) => v - P[i][1])], k, D.w); return q.te.map(i => { const o = [P[i][0] + m.b[0], P[i][1] + m.b[1]]; q.tr.forEach((t, j) => { o[0] += G[i * n + t] * m.al[0][j]; o[1] += G[i * n + t] * m.al[1][j]; }); return o; }); }); if (stop()) return null; }
    }
  }
  for (const p of [1, 3]) {
    const zf = scaler(X, p), Z = X.map(zf);
    for (const r of [0, 1]) { const G = gram(Z, r), n = Z.length; for (const lam of [.01, .05, .3]) { await score({ p, r, lam }, q => { const m = ksolve(G, n, q.tr, [xs, ys], lam, D.w); return q.te.map(i => { const o = [...m.b]; q.tr.forEach((t, k) => { o[0] += G[i * n + t] * m.al[0][k]; o[1] += G[i * n + t] * m.al[1][k]; }); return o; }); }); if (stop()) return null; } }
  }
  return cand.sort((a, b) => a.score - b.score);
}
export function line(px, ty) { // robust rett linje: ty = s*px + o
  let ix = px.map((_, i) => i), s = 1, o = 0;
  for (let k = 0; k < 3; k++) {
    const mx = ix.reduce((a, i) => a + px[i], 0) / ix.length, my = ix.reduce((a, i) => a + ty[i], 0) / ix.length;
    let a = 0, b = 0; ix.forEach(i => { a += (px[i] - mx) * (ty[i] - my); b += (px[i] - mx) ** 2; });
    s = b ? a / b : 1; o = my - s * mx;
    const r = px.map((v, i) => Math.abs(s * v + o - ty[i])), lim = 3 * 1.4826 * median(r) + 1, nx = px.map((_, i) => i).filter(i => r[i] <= lim);
    if (nx.length < px.length * .6) break; ix = nx;
  }
  return [s, o];
}
export function pearson(a, b) { const n = a.length, ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let s = 0, p = 0, q = 0; for (let i = 0; i < n; i++) { s += (a[i] - ma) * (b[i] - mb); p += (a[i] - ma) ** 2; q += (b[i] - mb) ** 2; } return s / Math.sqrt(p * q || 1); }
export function norm(v) { const m = v.reduce((a, q) => a + q, 0) / v.length, s = Math.sqrt(v.reduce((a, q) => a + (q - m) ** 2, 0) / v.length) + 3; return v.map(q => Math.round((q - m) / s * 100) / 100); }

// Merker blunk og tildekket øye ut fra hvor åpne øynene er akkurat nå, sammenlignet med sekundet før
export class Blinker {
  constructor() { this.h = []; this.last = -1e9; this.big = 0; this.n = 0; this.was = false; }
  step(f, bl, t) {
    if (!f) { this.last = t; return { shut: false, cover: false, ok: false, n: this.n }; }
    const o = (f[4] + f[5]) / 2, h = this.h; h.push([o, bl, t]); while (h.length && t - h[0][2] > 1300) h.shift();
    const q = (k, p) => { const v = h.map(a => a[k]).sort((a, b) => a - b); return v[Math.floor((v.length - 1) * p)]; }, ref = q(0, .7), rb = q(1, .3), big = this.big || ref;
    const shut = o < .64 * ref || (bl - rb > .35 && o < .85 * ref) || (bl > .55 && o < .55 * big) || o < .35 * big;
    const cover = !shut && Math.min(f[4], f[5]) < .4 * Math.max(f[4], f[5]);
    if (shut && !this.was) this.n++; this.was = shut; if (shut || cover) this.last = t; else this.big = big + (Math.max(ref, .6 * big) - big) * .02;
    return { shut, cover, ok: t - this.last > 130, n: this.n };
  }
}

// Avgjør om du faktisk så på prikken. cmp: piksler per cm på skjermen. Svarer true, 'bort' eller 'retning'.
export class Seer {
  constructor(cmp) { this.cmp = cmp; this.reset(400, 700); }
  reset(W, H) { this.seen = []; this.prov = null; this.gap = [0, 0]; this.W = W; this.H = H; this.ps = 0; }
  pose() { this.ps++; } // ny stilling: skjevheten er ny, så prikkene sammenlignes bare med dem i samme stilling
  mid(got) { const r = got.map(f => ray(geo(f))); return [0, 1].map(k => median(r.map(q => q[k]))); }
  here() { return this.seen.filter(q => q.ps === this.ps); }
  off() { const s = this.here(), v = s.length ? s : this.seen; return v.length ? [0, 1].map(k => median(v.map(q => q.m[k] - q.t[k]))) : [0, 0]; }
  ok(got, px, py) {
    const { prov, W, H, cmp } = this, S = this.here(), m = this.mid(got), t = [(px - W / 2) / cmp, py / cmp], o = this.off(), far = Math.max(1, median(got.map(f => Math.abs(f[17]))) / 4.5); // samme lille vinkelfeil blir flere cm når telefonen er langt unna
    const lim = !this.seen.length ? [14, 25] : S.length < 2 ? [8, 11] : [6.5, 9], b = this.seen.length ? o : [0, 0];
    this.gap = [0, 1].map(k => (m[k] - t[k] - b[k]) / lim[k]); // hvor blikket traff i forhold til prikken, så Pace kan si hvilken vei
    if (Math.abs(m[0] - t[0] - b[0]) > lim[0] * far || Math.abs(m[1] - t[1] - b[1]) > lim[1] * far) return 'bort';
    // øynene må ha flyttet seg samme vei som prikken
    const pr = S.slice(-4).map(q => { const d = [t[0] - q.t[0], t[1] - q.t[1]], l = Math.hypot(...d); return l > 2 ? ((m[0] - q.m[0]) * d[0] + (m[1] - q.m[1]) * d[1]) / l / l : null; }).filter(v => v != null);
    if (pr.length && median(pr) < (pr.length < 2 ? .3 : PR0)) /* bare én å sammenligne med: litt strengere */ return 'retning';
    if (prov && !S.length) { const p = got.map(f => gpred(prov, f)); if (Math.abs(median(p.map(q => q[1])) - py) > .36 * H) return 'retning'; } // første prikk i en ny stilling: litt romsligere
    if (prov && S.length) { const at = f => gpred(prov, f), e = S.map(q => { const p = at(q.f); return [q.px - p[0], q.py - p[1]]; }), p = got.map(at), k = i => median(p.map(q => q[i])) + median(e.map(q => q[i])); if (Math.abs(k(1) - py) > PRY * H || Math.abs(k(0) - px) > .55 * W) return 'retning'; } // mot det Pace har lært så langt
    return true;
  }
  add(got, px, py) {
    this.seen.push({ ps: this.ps, m: this.mid(got), t: [(px - this.W / 2) / this.cmp, py / this.cmp], f: got[0].slice(0, NL).map((_, j) => median(got.map(f => f[j]))), px, py });
    const S = this.seen; if (S.length >= 6) this.prov = gfit(S.map(q => q.f), [S.map(q => q.px), S.map(q => q.py)], .1, 1, S.map(() => 1));
  }
}
const PR0 = .15, PRY = .26;
