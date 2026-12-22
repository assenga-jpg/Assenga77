// Pace øyestyring (beta). Frontkamera + MediaPipe Face Landmarker.
// Alt kjører på enheten: ingen bilder lagres eller sendes noe sted.
import { FaceLandmarker, FilesetResolver } from './mp/vision_bundle.mjs';

const A = window.PaceAPI;
const SIM = location.hash === '#sim';            // testmodus uten kamera
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const TX = {
 no: {
  btn: 'Øyestyring',
  introH: 'Øyestyring (beta)',
  introP: 'Frontkameraet følger blikket ditt. Leser du foran, går teksten fortere. Henger du etter, går den saktere. Ser du bort eller lukker øynene, stopper den.',
  tips: ['Legg telefonen fast mot noe, slik du leser til frokost. Den må stå stille.', 'Ha lys på ansiktet, ikke sterkt lys bak deg.', 'Ca. 30–45 cm fra ansiktet.', 'Kalibreringen tar ca. 50 sekunder: du ser på prikker som dukker opp.'],
  privacy: 'Kameraet brukes bare her på telefonen. Ingen bilder lagres eller sendes.',
  start: 'Start kamera', cancel: 'Avbryt', loading: 'Laster øyesporing… (ca. 19 MB første gang)',
  camErr: 'Fikk ikke tilgang til kameraet. Sjekk at du tillot kamera for denne siden i Safari (aA-menyen › Nettstedinnstillinger › Kamera).',
  loadErr: 'Klarte ikke å laste øyesporingen. Sjekk nettet og prøv igjen.',
  posH: 'Plasser telefonen', posP: 'Hold telefonen slik du leser. Ansiktet skal være midt i bildet.',
  faceOk: 'Ansiktet er funnet', faceNo: 'Finner ikke ansiktet ennå', calGo: 'Start kalibrering',
  look: 'Se på prikken', lookV: 'Se på prikken (sjekker treffsikkerhet)', lost: 'Finner ikke ansiktet, hold telefonen stille',
  nod: 'Fortsett å se på prikken, og nikk sakte litt opp og ned', turn: 'Fortsett å se på prikken, og flytt hodet litt rundt', few: 'Mistet ansiktet for ofte. Prøv igjen med mer lys på ansiktet.', camEnd: 'Kameraet ble stoppet',
  resH: 'Kalibrering ferdig', resAcc: 'Treffsikkerhet opp og ned', lines: 'linjer',
  q: [[1.2, 'Veldig bra. Pace vet nesten hvilken linje du leser.'], [2.2, 'Bra. Pace ser omtrent hvor på skjermen du leser.'], [3.5, 'Greit nok til å styre farten, men litt grovt.'], [1e9, 'Upresist. Prøv igjen med bedre lys og telefonen helt i ro.']],
  readGo: 'Begynn å lese', redo: 'Kalibrer på nytt',
  chipOn: 'Øyestyrt', chipAway: 'Pause: du så bort', chipClosed: 'Pause: øynene lukket', chipNoFace: 'Finner ikke ansiktet',
  mAdj: 'Juster (se på båndet)', mDot: 'Vis blikkpunkt', mDotOff: 'Skjul blikkpunkt', mRedo: 'Kalibrer på nytt', mOff: 'Slå av øyestyring',
  adj: 'Se på midten av det gule båndet', adjDone: 'Justert', off: 'Øyestyring av', resumed: 'Fortsetter', awayT: 'Pause, du så bort',
  speed: { up: 'Du leser foran, går fortere', down: 'Du henger etter, går saktere' }
 },
 en: {
  btn: 'Eye control',
  introH: 'Eye control (beta)',
  introP: 'The front camera follows your gaze. If you read ahead, the text speeds up. If you fall behind, it slows down. Look away or close your eyes and it stops.',
  tips: ['Lean the phone against something, the way you read at breakfast. It has to stay still.', 'Light on your face, not a bright light behind you.', 'About 30–45 cm from your face.', 'Calibration takes about 50 seconds: you look at dots as they appear.'],
  privacy: 'The camera is only used here on the phone. No images are saved or sent.',
  start: 'Start camera', cancel: 'Cancel', loading: 'Loading eye tracking… (about 19 MB the first time)',
  camErr: 'Could not access the camera. Check that you allowed the camera for this site in Safari (aA menu › Website Settings › Camera).',
  loadErr: 'Could not load eye tracking. Check your connection and try again.',
  posH: 'Place the phone', posP: 'Hold the phone the way you read. Your face should be in the middle of the picture.',
  faceOk: 'Face found', faceNo: 'No face found yet', calGo: 'Start calibration',
  look: 'Look at the dot', lookV: 'Look at the dot (checking accuracy)', lost: 'Face lost, keep the phone still',
  nod: 'Keep looking at the dot and slowly nod a little up and down', turn: 'Keep looking at the dot and move your head around a little', few: 'Lost your face too often. Try again with more light on your face.', camEnd: 'The camera was stopped',
  resH: 'Calibration done', resAcc: 'Accuracy up and down', lines: 'lines',
  q: [[1.2, 'Very good. Pace almost knows which line you are reading.'], [2.2, 'Good. Pace sees roughly where on the screen you read.'], [3.5, 'Good enough to steer the speed, but a bit rough.'], [1e9, 'Not accurate. Try again with better light and the phone completely still.']],
  readGo: 'Start reading', redo: 'Calibrate again',
  chipOn: 'Eye control', chipAway: 'Paused: you looked away', chipClosed: 'Paused: eyes closed', chipNoFace: 'No face found',
  mAdj: 'Adjust (look at the band)', mDot: 'Show gaze point', mDotOff: 'Hide gaze point', mRedo: 'Calibrate again', mOff: 'Turn off eye control',
  adj: 'Look at the middle of the yellow band', adjDone: 'Adjusted', off: 'Eye control off', resumed: 'Resuming', awayT: 'Paused, you looked away',
  speed: { up: 'You are reading ahead, speeding up', down: 'You are behind, slowing down' }
 }
};
const tx = k => TX[A.st.lang][k];

/* ---------------- UI ---------------- */
const css = document.createElement('style');
css.textContent = `
#eyeBtn{width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--card);display:grid;place-items:center}
#eyeBtn svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2}
#eyeBtn[aria-pressed=true]{background:var(--plum);color:#fff;border-color:var(--plum)}
#eyeCam{position:fixed;left:0;top:0;width:4px;height:3px;opacity:.01;pointer-events:none;z-index:-1}
#eyeOv{position:fixed;inset:0;z-index:30;background:var(--bg);display:none;overflow:hidden}
#eyeOv.on{display:block}
#eyeOv .in{position:relative;z-index:2}
#eyePrev{display:block;width:min(240px,60vw);aspect-ratio:4/3;object-fit:cover;border-radius:16px;transform:scaleX(-1);background:#000;margin:0 0 14px;border:3px solid var(--line)}
#eyePrev.ok{border-color:#1f8a4c}
.eyeStat{font-weight:600;margin:0 0 18px}.eyeStat.ok{color:#1f8a4c}.eyeStat.no{color:#b3261e}
#eyeDot{position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:var(--plum2);display:none;z-index:31;transition:width .75s ease-out,height .75s ease-out,margin .75s ease-out}
#eyeDot::after{content:"";position:absolute;inset:0;margin:auto;width:8px;height:8px;border-radius:50%;background:#fff}
#eyeDot.small{width:16px;height:16px;margin:-8px 0 0 -8px}
#eyeMsg{position:fixed;left:0;right:0;text-align:center;font:600 16px/1.4 Inter,sans-serif;color:var(--soft);z-index:31;display:none;padding:0 20px;pointer-events:none}
#eyeChip{position:absolute;right:12px;top:10px;z-index:5;display:none;align-items:center;gap:8px;height:44px;padding:0 16px 0 14px;border-radius:22px;border:1px solid var(--line);background:var(--card);font:600 13px Inter,sans-serif;color:var(--ink);box-shadow:0 2px 10px rgba(0,0,0,.08)}
#eyeChip.on{display:flex}
#rw:has(#eyeChip.on) #banner{padding-top:48px}
#eyeChip i{width:10px;height:10px;border-radius:50%;background:#1f8a4c;flex:none}
#eyeChip.warn i{background:#d9a21b}#eyeChip.bad i{background:#b3261e}
#eyeMenu{position:absolute;right:12px;top:60px;z-index:6;display:none;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:6px;box-shadow:0 8px 24px rgba(0,0,0,.15);min-width:220px}
#eyeMenu.on{display:flex}
#eyeMenu button{border:0;background:none;text-align:left;min-height:44px;padding:0 12px;border-radius:10px;font-size:15px}
#eyeMenu button:hover{background:var(--line)}
#gazeDot{position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:3px solid #d9a21b;background:rgba(217,162,27,.18);pointer-events:none;z-index:15;display:none}
.accBig{font:700 54px/1 Inter,sans-serif;color:light-dark(#5b2350,#f0cbe6);margin:6px 0 4px}
`;
document.head.appendChild(css);

const EYE_SVG = '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const btn = document.createElement('button');
btn.id = 'eyeBtn'; btn.innerHTML = EYE_SVG; btn.setAttribute('aria-pressed', 'false');
$('thm').before(btn);

document.body.insertAdjacentHTML('beforeend',
 '<video id="eyeCam" playsinline muted autoplay></video>' +
 '<section id="eyeOv" role="dialog" aria-modal="true"><div class="in" id="eyeIn"></div></section>' +
 '<div id="eyeDot"></div><div id="eyeMsg"></div><div id="gazeDot"></div>');
$('rw').insertAdjacentHTML('beforeend', '<button id="eyeChip"><i></i><span></span></button><div id="eyeMenu"></div>');

const cam = $('eyeCam'), ov = $('eyeOv'), inEl = $('eyeIn'), dot = $('eyeDot'), msg = $('eyeMsg'), chip = $('eyeChip'), menu = $('eyeMenu'), gDot = $('gazeDot');
function setLabels() { btn.setAttribute('aria-label', tx('btn')); }
setLabels();
['lnNo', 'lnEn'].forEach(id => $(id).addEventListener('click', () => { setLabels(); updChip(true); }));

/* ---------------- state ---------------- */
const E = window.paceEye = { on: false, hold: false, factor: () => 1 };
let lm = null, stream = null, running = false, lastDet = 0, lastTs = 0;
let model = A.store.get('eyeModel2', null);
let raw = null;             // siste råprediksjon {x,y}
let gaze = null;            // filtrert {x,y}
let feat = null, blink = 0, faceAt = 0, faceOk = false;
let sink = null;            // samler data under kalibrering/justering
let showDot = A.store.get('eyeDot', false);
let fac = 1, holdReason = '', badSince = 0, goodSince = 0, lastSpeedToast = 0;

/* ---------------- matte ---------------- */
function solve(M, b) { // Gauss med delvis pivotering
  const n = b.length; M = M.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c] || 1e-12;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / d; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((r, i) => r[n] / (r[i] || 1e-12));
}
function expand(f, set) { // set 0: lineær, 1: + kvadrater av øyetrekk
  if (!set) return f;
  const q = []; for (let i = 0; i < 8; i++) q.push(f[i] * f[i]);
  q.push(f[1] * f[3], f[0] * f[2], f[8] * f[13]);
  return f.concat(q);
}
// Minste naturlige spredning per trekk. Uten dette ville bittesmå hodebevegelser gitt store utslag.
const FLOOR = [.02,.02,.02,.02, .03,.03,.02,.02, .06,.06,.08,.08, .05,.05,.05, .15,.15,.25, .03,.03,.012];
function fit(rows, ys, lam, set) {
  const X = rows.map(r => expand(r, set)), n = X.length, d = X[0].length;
  const mu = Array(d).fill(0), sd = Array(d).fill(0);
  X.forEach(r => r.forEach((v, j) => mu[j] += v / n));
  X.forEach(r => r.forEach((v, j) => sd[j] += (v - mu[j]) ** 2 / n));
  const fl = set ? expand(FLOOR, 1).map((v, j) => j < 21 ? v : .006) : FLOOR;
  for (let j = 0; j < d; j++) sd[j] = Math.max(Math.sqrt(sd[j]), fl[j]);
  const Z = X.map(r => r.map((v, j) => (v - mu[j]) / sd[j]));
  const out = { set, lam, mu, sd, w: [], b: [] };
  for (const y of ys) {
    const ym = y.reduce((a, v) => a + v, 0) / n;
    const G = Array.from({ length: d }, () => Array(d).fill(0)), g = Array(d).fill(0);
    for (let i = 0; i < n; i++) { const z = Z[i], yc = y[i] - ym; for (let a = 0; a < d; a++) { g[a] += z[a] * yc; for (let b = a; b < d; b++) G[a][b] += z[a] * z[b]; } }
    for (let a = 0; a < d; a++) { for (let b = 0; b < a; b++) G[a][b] = G[b][a]; G[a][a] += lam * n; }
    out.w.push(solve(G, g)); out.b.push(ym);
  }
  return out;
}
function predict(m, f) {
  const x = expand(f, m.set);
  return m.w.map((w, k) => m.b[k] + w.reduce((a, wj, j) => a + wj * Math.max(-5, Math.min(5, (x[j] - m.mu[j]) / m.sd[j])), 0));
}
function closed(f) { // lukkede øyne: høy blunk-verdi OG øyelokkene mye mindre åpne enn vanlig
  if (!f) return false; const o = (f[4] + f[5]) / 2;
  return model?.open ? (blink > 0.45 && o < model.open * 0.55) : blink > 0.6;
}
const median = a => { const s = [...a].sort((p, q) => p - q), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };

class OneEuro { // jevner ut blikket uten mye forsinkelse
  constructor(mc, beta) { this.mc = mc; this.beta = beta; this.x = null; this.dx = 0; this.t = 0; }
  a(c, dt) { const r = 2 * Math.PI * c * dt; return r / (r + 1); }
  f(v, t) {
    if (this.x == null) { this.x = v; this.t = t; return v; }
    const dt = Math.max(1e-3, (t - this.t) / 1000); this.t = t;
    const dx = (v - this.x) / dt; this.dx += this.a(1, dt) * (dx - this.dx);
    const c = this.mc + this.beta * Math.abs(this.dx);
    this.x += this.a(c, dt) * (v - this.x); return this.x;
  }
}
let fx = new OneEuro(0.5, 0.004), fy = new OneEuro(0.5, 0.004);

/* ---------------- trekk fra ansiktet ---------------- */
function features(res) {
  const p = res.faceLandmarks?.[0]; if (!p) return null;
  const W = cam.videoWidth || 640, H = cam.videoHeight || 480;
  const P = i => [p[i].x * W, p[i].y * H];
  // øyne: hjørner fra venstre til høyre i bildet, så aksene peker likt
  function eye(l, r, up, lo, ir) {
    const a = P(l), b = P(r), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const dx = b[0] - a[0], dy = b[1] - a[1], w = Math.hypot(dx, dy) || 1, ux = dx / w, uy = dy / w, vx = -uy, vy = ux;
    const I = P(ir), U = P(up), D = P(lo), rx = I[0] - c[0], ry = I[1] - c[1];
    return { x: (rx * ux + ry * uy) / w, y: (rx * vx + ry * vy) / w, open: Math.hypot(U[0] - D[0], U[1] - D[1]) / w, up: ((I[0] - U[0]) * vx + (I[1] - U[1]) * vy) / w, w };
  }
  const R = eye(33, 133, 159, 145, 468), L = eye(362, 263, 386, 374, 473);
  const bs = {}; (res.faceBlendshapes?.[0]?.categories || []).forEach(c => bs[c.categoryName] = c.score);
  const m = res.facialTransformationMatrixes?.[0]?.data;
  let pitch = 0, yaw = 0, roll = 0, tx_ = 0, ty_ = 0, tz_ = 0;
  if (m) { pitch = Math.atan2(m[6], m[10]); yaw = Math.asin(Math.max(-1, Math.min(1, -m[2]))); roll = Math.atan2(m[1], m[0]); tx_ = m[12]; ty_ = m[13]; tz_ = m[14]; }
  const nose = P(1);
  blink = ((bs.eyeBlinkLeft || 0) + (bs.eyeBlinkRight || 0)) / 2;
  return [
    R.x, R.y, L.x, L.y,                                   // 0-3 irisposisjon i øyet
    R.open, L.open, R.up, L.up,                           // 4-7 øyelokk
    ((bs.eyeLookDownLeft || 0) + (bs.eyeLookDownRight || 0)) / 2,  // 8
    ((bs.eyeLookUpLeft || 0) + (bs.eyeLookUpRight || 0)) / 2,      // 9
    (bs.eyeLookOutLeft || 0) - (bs.eyeLookInLeft || 0),            // 10
    (bs.eyeLookInRight || 0) - (bs.eyeLookOutRight || 0),          // 11
    pitch, yaw, roll,                                     // 12-14 hodets vinkel
    tx_ / 10, ty_ / 10, tz_ / 10,                         // 15-17 hodets posisjon
    nose[0] / W, nose[1] / H, (R.w + L.w) / W             // 18-20 plassering i bildet
  ];
}

/* ---------------- simulering (bare #sim) ---------------- */
let simT = { x: innerWidth / 2, y: innerHeight / 2 }, simHead = { p: 0, y: 0, ty: 0 }, simClosed = false, simFace = true;
function simFeatures(T = simT, H = simHead, W = innerWidth, HH = innerHeight) {
  // Skjerm 7 x 15 cm, 40 cm unna. Blikkvinkel = hodets vinkel + øyets vinkel, pluss målestøy.
  const n = s => (Math.random() + Math.random() + Math.random() - 1.5) * 2 * s;
  const av = Math.atan((T.y / HH * 15 + 1 - H.ty) / 40), ah = Math.atan((T.x / W - .5) * 7 / 40);
  const ev = av - H.p, eh = ah - H.y, iy = .42 * Math.sin(ev), ix = .42 * Math.sin(eh);
  blink = simClosed ? .9 : .15 + Math.max(0, ev) * .8; const o = simClosed ? .04 : .3 - ev * .25;
  return [ix + n(.01), iy + n(.01), ix + n(.01), iy + n(.01), o + n(.01), o + n(.01), .12 + iy * .6 + n(.01), .12 + iy * .6 + n(.01),
    Math.max(0, ev * 2) + n(.03), Math.max(0, -ev * 2) + n(.03), eh * 2 + n(.03), -eh * 2 + n(.03),
    H.p + n(.006), H.y + n(.006), n(.004), n(.01), H.ty / 10 + n(.01), -4 + n(.02), .5 + H.y * .3 + n(.002), .5 + H.p * .3 + H.ty * .015 + n(.002), .12 + n(.0008)];
}

/* ---------------- kamera og løkke ---------------- */
async function loadLm() {
  if (lm || SIM) return;
  const fs = await FilesetResolver.forVisionTasks(new URL('./mp/wasm', import.meta.url).href);
  const opts = d => ({ baseOptions: { modelAssetPath: new URL('./mp/face_landmarker.task', import.meta.url).href, delegate: d }, runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true });
  try { lm = await FaceLandmarker.createFromOptions(fs, opts('GPU')); }
  catch (e) { lm = await FaceLandmarker.createFromOptions(fs, opts('CPU')); }
}
async function startCam() {
  if (SIM) { running = true; requestAnimationFrame(loop); return; }
  if (stream) return;
  stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } }, audio: false });
  cam.srcObject = stream; await cam.play();
  stream.getVideoTracks()[0].addEventListener('ended', () => { if (E.on) { turnOff(); A.toast(tx('camEnd')); } });
  running = true; requestAnimationFrame(loop);
}
function stopCam() {
  running = false; stream?.getTracks().forEach(t => t.stop()); stream = null; cam.srcObject = null;
  const pv = $('eyePrev'); if (pv) pv.srcObject = null;
}
function loop() {
  if (!running) return;
  const now = performance.now();
  if (now - lastDet >= 33) {
    lastDet = now;
    let f = null;
    if (SIM) f = simFace ? simFeatures() : null;
    else if (cam.readyState >= 2) {
      const ts = Math.max(lastTs + 1, Math.round(now)); lastTs = ts;
      try { f = features(lm.detectForVideo(cam, ts)); } catch (e) { f = null; }
    }
    onFrame(f, now);
  }
  requestAnimationFrame(loop);
}
function onFrame(f, now) {
  feat = f; faceOk = !!f; if (f) faceAt = now;
  const pv = $('eyePrev'); if (pv) { pv.classList.toggle('ok', faceOk); const st = $('eyeStat'); if (st) { st.className = 'eyeStat ' + (faceOk ? 'ok' : 'no'); st.textContent = faceOk ? '✓ ' + tx('faceOk') : tx('faceNo'); } const g = $('calGo'); if (g) g.disabled = !faceOk; }
  if (sink) sink(f, now);
  if (f && model && !closed(f)) {
    const [x, y] = predict(model, f);
    raw = { x: x + (model.off?.[0] || 0), y: y + (model.off?.[1] || 0) };
    gaze = { x: fx.f(raw.x, now), y: fy.f(raw.y, now) };
  }
  if (E.on) { holdLogic(now); drawGaze(); }
}

/* ---------------- kalibrering ---------------- */
const CAL = []; for (const y of [.1, .3, .5, .7, .9]) for (const x of [.15, .5, .85]) CAL.push([x, y]);
const VAL = [[.3, .2], [.7, .42], [.5, .62], [.3, .8], [.7, .92]];
const wait = ms => new Promise(r => setTimeout(r, ms));

function showOv(html) { ov.classList.add('on'); inEl.innerHTML = html; }
function hideOv() { ov.classList.remove('on'); dot.style.display = 'none'; msg.style.display = 'none'; }

function intro() {
  A.setPlaying(false);
  showOv('<h1>' + esc(tx('introH')) + '</h1><p class="lead">' + esc(tx('introP')) + '</p><ul class="how">' + tx('tips').map(t => '<li>' + esc(t) + '</li>').join('') + '</ul><p style="font-size:14px;color:var(--soft)">' + esc(tx('privacy')) + '</p><p class="warn" id="eyeErr" hidden></p><div class="acts"><button class="btn" id="eyeStart">' + esc(tx('start')) + '</button><button class="btn alt" id="eyeCancel">' + esc(tx('cancel')) + '</button></div>');
}
async function begin() {
  const run = ++calRun;
  const b = $('eyeStart'), err = $('eyeErr'); b.disabled = true; b.textContent = tx('loading');
  try { await loadLm(); } catch (e) { err.hidden = false; err.textContent = tx('loadErr'); b.disabled = false; b.textContent = tx('start'); return; }
  try { await startCam(); } catch (e) { err.hidden = false; err.textContent = tx('camErr'); b.disabled = false; b.textContent = tx('start'); return; }
  if (run !== calRun) { stopCam(); return; }
  position();
}
function position(err) {
  showOv('<h1>' + esc(tx('posH')) + '</h1><p class="lead">' + esc(tx('posP')) + '</p>' + (err ? '<p class="warn">' + esc(err) + '</p>' : '') + '<video id="eyePrev" playsinline muted autoplay></video><p class="eyeStat no" id="eyeStat">' + esc(tx('faceNo')) + '</p><div class="acts"><button class="btn" id="calGo" disabled>' + esc(tx('calGo')) + '</button><button class="btn alt" id="eyeCancel">' + esc(tx('cancel')) + '</button></div>');
  const pv = $('eyePrev'); if (SIM) { pv.style.display = 'none'; } else { pv.srcObject = stream; pv.play().catch(() => {}); }
}
let calRun = 0;
async function look(px, py, label, ms = 1100) { // viser en prikk og samler data
  dot.style.left = px + 'px'; dot.style.top = py + 'px'; simT = { x: px, y: py };
  dot.classList.remove('small'); dot.style.display = 'block'; void dot.offsetWidth; dot.classList.add('small');
  msg.style.top = (py < innerHeight / 2 ? Math.min(innerHeight - 60, py + 60) : Math.max(20, py - 80)) + 'px';
  msg.style.display = 'block'; msg.textContent = label;
  const got = [];
  for (let tries = 0; tries < 3 && got.length < 10; tries++) {
    await wait(750);                       // øynene rekker å hoppe dit
    const t0 = performance.now();
    sink = (f, now) => {
      if (!f) { msg.textContent = tx('lost'); return; }
      msg.textContent = label;
      if (!closed(f) && now - t0 < ms) got.push(f.slice());
    };
    if (ms > 2000 && SIM) { const h0 = performance.now(), iv = setInterval(() => { const q = (performance.now() - h0) / 1000; simHead.p = .1 * Math.sin(q * 2); simHead.ty = .8 * Math.sin(q * 1.3); }, 30); setTimeout(() => { clearInterval(iv); simHead.p = simHead.ty = 0; }, ms); }
    await wait(ms); sink = null;
  }
  return got;
}
async function calibrate() {
  const run = ++calRun; inEl.innerHTML = '<button class="x" id="calStop" style="position:fixed;z-index:32" aria-label="' + esc(tx('cancel')) + '">✕</button>'; ov.classList.add('on'); ov.scrollTop = 0;
  const rows = [], xs = [], ys = [], grp = [];
  for (let i = 0; i < CAL.length; i++) {
    const [cx, cy] = CAL[i], px = cx * innerWidth, py = cy * innerHeight;
    const got = await look(px, py, tx('look') + ' · ' + (i + 1) + '/' + CAL.length);
    if (run !== calRun) return;
    got.forEach(f => { rows.push(f); xs.push(px); ys.push(py); grp.push(i); });
  }
  // Samme blikkpunkt mens hodet beveger seg: lærer modellen å skille hode og øyne
  const MOVE = [[.5, .3, 'nod'], [.5, .7, 'turn']];
  for (let i = 0; i < MOVE.length; i++) {
    const px = MOVE[i][0] * innerWidth, py = MOVE[i][1] * innerHeight;
    const got = await look(px, py, tx(MOVE[i][2]), 5000);
    if (run !== calRun) return;
    got.forEach(f => { rows.push(f); xs.push(px); ys.push(py); grp.push(CAL.length + i); });
  }
  if (new Set(grp).size < CAL.length - 2 || rows.length < 100) { dot.style.display = msg.style.display = 'none'; position(tx('few')); return; }
  // Velg modell med "la-ett-punkt-ut"-test, så den tåler nye blikkpunkter
  let best = null;
  for (const set of [0, 1]) for (const lam of [0.0005, 0.003, 0.01, 0.05, 0.2]) {
    const errs = [];
    for (let g = 0; g < CAL.length; g++) {
      const tr = [], tx_ = [], ty_ = [], te = [];
      rows.forEach((r, i) => grp[i] === g ? te.push(i) : (tr.push(r), tx_.push(xs[i]), ty_.push(ys[i])));
      if (!te.length || tr.length < 30) continue;
      const m = fit(tr, [tx_, ty_], lam, set);
      const py = median(te.map(i => predict(m, rows[i])[1])), px = median(te.map(i => predict(m, rows[i])[0]));
      errs.push(2 * Math.abs(py - ys[te[0]]) + 0.5 * Math.abs(px - xs[te[0]]));
    }
    const score = median(errs);
    if (!best || score < best.score) best = { set, lam, score };
  }
  // tilpass på alt, fjern uteliggere, tilpass igjen
  let m = fit(rows, [xs, ys], best.lam, best.set);
  const res = rows.map((r, i) => Math.abs(predict(m, r)[1] - ys[i])), mad = median(res) * 1.4826 + 1;
  const keep = rows.map((_, i) => res[i] < 3 * mad);
  m = fit(rows.filter((_, i) => keep[i]), [xs.filter((_, i) => keep[i]), ys.filter((_, i) => keep[i])], best.lam, best.set);
  m.off = [0, 0];
  m.open = median(rows.map(r => (r[4] + r[5]) / 2));
  // treffsikkerhet på nye punkter
  const vErr = [], vOff = [];
  for (let i = 0; i < VAL.length; i++) {
    const px = VAL[i][0] * innerWidth, py = VAL[i][1] * innerHeight;
    const got = await look(px, py, tx('lookV') + ' · ' + (i + 1) + '/' + VAL.length);
    if (run !== calRun) return;
    if (got.length < 5) continue;
    const pr = got.map(f => predict(m, f));
    const my = median(pr.map(p => p[1])), mx = median(pr.map(p => p[0]));
    vErr.push(Math.abs(my - py)); vOff.push([px - mx, py - my]);
  }
  dot.style.display = 'none'; msg.style.display = 'none';
  // lik forskyvning på alle punkter = drift: trekk den fra
  if (vOff.length >= 3) {
    m.off = [median(vOff.map(o => o[0])), median(vOff.map(o => o[1]))];
    // ærlig mål: hvert punkt sjekkes med justering fra de ANDRE punktene
    m.err = vOff.reduce((a, o, i) => a + Math.abs(o[1] - median(vOff.filter((_, k) => k !== i).map(q => q[1]))), 0) / vOff.length;
  } else m.err = vErr.length ? median(vErr) : 999;
  m.w0 = innerWidth; m.h0 = innerHeight;
  model = m; A.store.set('eyeModel2', m);
  fx = new OneEuro(0.5, 0.004); fy = new OneEuro(0.5, 0.004);
  result();
}
function result() {
  const lh = A.lineH(), ln = model.err / lh;
  const q = tx('q').find(([lim]) => ln < lim)[1];
  showOv('<h1>' + esc(tx('resH')) + '</h1><p class="lead" style="margin-bottom:0">' + esc(tx('resAcc')) + '</p><div class="accBig">± ' + ln.toFixed(1).replace('.', A.st.lang === 'no' ? ',' : '.') + ' ' + esc(tx('lines')) + '</div><p style="color:var(--soft);margin:0 0 14px">≈ ' + Math.round(model.err) + ' px</p><p class="lead">' + esc(q) + '</p><div class="acts"><button class="btn" id="eyeRead">' + esc(tx('readGo')) + '</button><button class="btn alt" id="calRedo">' + esc(tx('redo')) + '</button></div>');
}

/* ---------------- justering mot båndet ---------------- */
async function adjust() {
  menu.classList.remove('on');
  const wasPlaying = A.st.playing; A.setPlaying(false);
  const r = A.read.getBoundingClientRect(), py = r.top + A.lineY() + 27, px = innerWidth / 2;
  simT = { x: px, y: py };
  A.toast(tx('adj'));
  await wait(900);
  const got = [];
  sink = (f) => { if (f && !closed(f)) got.push(f.slice()); };
  await wait(1500); sink = null;
  if (got.length >= 8) {
    const pr = got.map(f => predict(model, f));
    model.off = [px - median(pr.map(p => p[0])), py - median(pr.map(p => p[1]))];
    A.store.set('eyeModel2', model); fx = new OneEuro(0.5, 0.004); fy = new OneEuro(0.5, 0.004);
    A.toast(tx('adjDone'));
  }
  if (wasPlaying) A.setPlaying(true);
}

/* ---------------- styring av farten ---------------- */
E.factor = dt => {
  if (!gaze || E.hold) return fac;
  const r = A.read.getBoundingClientRect(), lh = A.lineH();
  const band = r.top + A.lineY() + 27;              // midten av det gule båndet
  let err = (gaze.y - band) / lh;                   // + = du leser under båndet (foran)
  const dz = Math.max(0.8, (model?.err || 40) / lh * 0.8); // ignorer det som er innenfor usikkerheten
  err = Math.abs(err) < dz ? 0 : err - Math.sign(err) * dz;
  const tgt = Math.max(0.35, Math.min(2.2, 1 + err * 0.35));
  fac += (tgt - fac) * Math.min(1, dt / 1.5);
  // lær farten sakte, så den blir riktig også uten øynene
  A.st.wpm = Math.max(60, Math.min(600, A.st.wpm * (1 + (fac - 1) * dt * 0.006)));
  const now = performance.now();
  if (now - lastSpeedToast > 9000 && Math.abs(fac - 1) > 0.35) { lastSpeedToast = now; A.toast(fac > 1 ? tx('speed').up : tx('speed').down); A.save(); }
  return fac;
};
function holdLogic(now) {
  const r = A.read.getBoundingClientRect();
  let reason = '';
  if (now - faceAt > 900) reason = 'noface';
  else if (closed(feat)) reason = 'closed';
  else if (gaze && (gaze.y < r.top - 90 || gaze.y > r.bottom + 90 || gaze.x < -120 || gaze.x > innerWidth + 120)) reason = 'away';
  if (reason) { goodSince = 0; if (!badSince) badSince = now; }
  else { badSince = 0; if (!goodSince) goodSince = now; }
  const limit = reason === 'closed' ? 1300 : reason === 'away' ? 1500 : 900;
  if (!E.hold && reason && now - badSince > limit) {
    E.hold = true; holdReason = reason; if (A.st.playing) A.toast(tx('awayT'));
  } else if (E.hold && !reason && now - goodSince > 600) {
    E.hold = false; holdReason = ''; if (A.st.playing) A.toast(tx('resumed'));
  }
  updChip();
}
let chipTxt = '';
function updChip(force) {
  if (!E.on) { chip.classList.remove('on'); return; }
  const k = !E.hold ? 'chipOn' : holdReason === 'closed' ? 'chipClosed' : holdReason === 'noface' ? 'chipNoFace' : 'chipAway';
  const t = tx(k);
  if (t !== chipTxt || force) { chipTxt = t; chip.querySelector('span').textContent = t; chip.className = 'on' + (E.hold ? (holdReason === 'noface' ? ' bad' : ' warn') : ''); }
}
function drawGaze() {
  if (!showDot || !gaze) { gDot.style.display = 'none'; return; }
  gDot.style.display = 'block'; gDot.style.transform = 'translate(' + gaze.x + 'px,' + gaze.y + 'px)';
}
function drawMenu() {
  menu.innerHTML = '<button data-a="adj">' + esc(tx('mAdj')) + '</button><button data-a="dot">' + esc(showDot ? tx('mDotOff') : tx('mDot')) + '</button><button data-a="redo">' + esc(tx('mRedo')) + '</button><button data-a="off">' + esc(tx('mOff')) + '</button>';
}

/* ---------------- hold skjermen våken ---------------- */
let wl = null;
async function wake(on) { try { if (on && !wl) { wl = await navigator.wakeLock?.request('screen'); wl?.addEventListener('release', () => wl = null); } else if (!on) { await wl?.release(); wl = null; } } catch (e) { wl = null; } }

/* ---------------- på/av ---------------- */
function turnOn() {
  hideOv(); E.on = true; E.hold = false; fac = 1; btn.setAttribute('aria-pressed', 'true'); updChip(true); wake(true);
  A.setPlaying(true);
}
function turnOff() {
  E.on = false; E.hold = false; menu.classList.remove('on'); chip.classList.remove('on'); gDot.style.display = 'none';
  btn.setAttribute('aria-pressed', 'false'); stopCam(); wake(false); A.toast(tx('off'));
}
async function resumeSaved() { // har kalibrering fra før: start kamera og juster mot båndet
  showOv('<h1>' + esc(tx('introH')) + '</h1><p class="lead">' + esc(tx('loading')) + '</p>');
  try { await loadLm(); await startCam(); } catch (e) { intro(); const er = $('eyeErr'); er.hidden = false; er.textContent = tx('camErr'); return; }
  hideOv(); E.on = true; btn.setAttribute('aria-pressed', 'true'); updChip(true); wake(true);
  await wait(800); await adjust(); A.setPlaying(true);
}

btn.addEventListener('click', () => {
  if (E.on) { turnOff(); return; }
  if (model && (model.w0 === innerWidth)) resumeSaved(); else intro();
});
ov.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'eyeStart') begin();
  else if (b.id === 'eyeCancel' || b.id === 'calStop') { calRun++; sink = null; hideOv(); if (E.on) turnOff(); else stopCam(); }
  else if (b.id === 'calGo') calibrate();
  else if (b.id === 'calRedo') position();
  else if (b.id === 'eyeRead') turnOn();
});
chip.addEventListener('click', e => { e.stopPropagation(); drawMenu(); menu.classList.toggle('on'); });
menu.addEventListener('click', e => {
  e.stopPropagation();
  const a = e.target.closest('button')?.dataset.a; if (!a) return;
  menu.classList.remove('on');
  if (a === 'adj') adjust();
  else if (a === 'dot') { showDot = !showDot; A.store.set('eyeDot', showDot); drawGaze(); }
  else if (a === 'redo') { A.setPlaying(false); position(); ov.classList.add('on'); }
  else if (a === 'off') turnOff();
});
document.addEventListener('click', e => { if (!e.target.closest('#eyeMenu,#eyeChip')) menu.classList.remove('on'); });
document.addEventListener('visibilitychange', () => { if (!E.on) return; if (document.hidden) { E.hold = true; holdReason = 'away'; } else { wake(true); if (!SIM) cam.play().catch(() => {}); } });

// testkrok
if (SIM) window.__eyeSim = { set: (x, y) => simT = { x, y }, head: h => Object.assign(simHead, h), closed: v => simClosed = v, face: v => simFace = v, get model() { return model; }, get gaze() { return gaze; }, E };
