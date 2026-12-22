// Pace øyestyring (beta). Frontkamera + MediaPipe Face Landmarker.
// Alt kjører på enheten: ingen bilder lagres eller sendes noe sted.
import { FaceLandmarker, FilesetResolver } from './mp/vision_bundle.mjs';

const A = window.PaceAPI;
const SIM = location.hash === '#sim';            // testmodus uten kamera
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const TX = {
 no: {
  btn: 'Øyestyring', introH: 'Finn din måte å lese på',
  introP: 'Tre korte tester, ca. 5 minutter til sammen. Etterpå følger teksten øynene dine i ditt tempo.',
  plan: [['Øyetest', 'Du ser på prikker, så Pace lærer hvor du ser. Ca. 1 minutt.'], ['Lesefart', 'Du leser to korte tekster og svarer på spørsmål. Ca. 3 minutter.'], ['Les med øynene', 'Du leser én tekst mens kameraet følger med. Da ser Pace hvordan du faktisk leser.']],
  tips: ['Sett telefonen fast mot noe. Den må stå stille.', 'Ha lys på ansiktet, ikke sterkt lys bak deg.', 'Ca. 30–40 cm fra ansiktet.', 'Finn stillingen du skal lese i før du starter.'],
  privacy: 'Kameraet brukes bare her på telefonen. Ingen bilder lagres eller sendes.',
  start: 'Start kamera', cancel: 'Avbryt', loading: 'Laster øyesporing… (ca. 19 MB første gang)',
  camErr: 'Fikk ikke tilgang til kameraet. Sjekk at du tillot kamera for denne siden i Safari (aA-menyen › Nettstedinnstillinger › Kamera).',
  loadErr: 'Klarte ikke å laste øyesporingen. Sjekk nettet og prøv igjen.',
  tag1: 'Test 1 av 3: øyetest', tag3: 'Test 3 av 3: les med øynene',
  posH: 'Plasser telefonen', posP: 'Sett telefonen slik du skal lese. Ansiktet skal være midt i bildet.',
  faceOk: 'Ansiktet er funnet', faceNo: 'Finner ikke ansiktet ennå', calGo: 'Start øyetesten',
  look: 'Se på prikken', lookV: 'Se på prikken (sjekker treffsikkerhet)', follow: 'Følg prikken med øynene', lost: 'Finner ikke ansiktet, hold telefonen stille',
  nod: 'Fortsett å se på prikken, og nikk sakte litt opp og ned', turn: 'Fortsett å se på prikken, og flytt hodet litt rundt', few: 'Mistet ansiktet for ofte. Prøv igjen med mer lys på ansiktet.', camEnd: 'Kameraet ble stoppet',
  resH: 'Øyetesten er ferdig', lines: 'linjer',
  resWhat: 'Når du ser på en linje, bommer Pace i snitt med {n} linjer opp eller ned{cm}. Jo lavere tall, jo bedre.',
  cm: ', altså ca. {c} cm på skjermen',
  pic: 'Tydelig linje: der du ser. Lilla felt: der Pace kan tro at du ser.',
  scale: ['Veldig bra', 'Bra', 'Grovt', 'For upresist'],
  qH: 'Hva det betyr når du leser',
  q: [[1.2, 'Veldig bra. Pace vet nesten hvilken linje du er på, og teksten kan følge deg tett.'], [2.2, 'Bra. Pace ser hvilken del av skjermen du leser i. Det holder til å styre farten, men ikke til å vite nøyaktig linje.'], [3.5, 'Grovt. Pace merker om du er øverst, i midten eller nederst. Teksten følger deg, men litt tregt.'], [1e9, 'For upresist til å stole på. Ta testen på nytt med rådene under.']],
  bestP: 'Null er ikke mulig. Selv i forskning med telefonen på stativ er bommen rundt en halv centimeter, altså ca. én linje.',
  chkH: 'Forholdene under testen',
  chk: { light: 'Lys', dist: 'Avstand', head: 'Hodet', lightOk: 'Nok lys på ansiktet.', lightLow: 'Litt mørkt. Mer lys på ansiktet gjør tallet bedre.', lightHigh: 'Veldig lyst. Unngå sol rett på ansiktet.', distOk: 'Ca. {d} cm, passe.', distFar: 'Ca. {d} cm. Kom litt nærmere, helst 30–40 cm.', distNear: 'Ca. {d} cm. Flytt telefonen litt lenger unna.', headOk: 'Du satt rolig.', headMove: 'Hodet flyttet seg ca. {d} cm mellom prikkene. Følg prikkene bare med øynene.' },
  next2: 'Neste: lesefart', use2: 'Bruk lesefarten jeg har ({w} ord/min)', redo: 'Ta øyetesten på nytt',
  t3H: 'Les med øynene', t3P: 'Først ser du på tre prikker. Så kommer en kort tekst. Les den som vanlig, og trykk «Ferdig lest» når du er ferdig.',
  t3Why: 'Pace måler hvor fort øynene går nedover, og om du hopper tilbake. Lesingen brukes også til å stille inn øyestyringen bedre.', t3Go: 'Start', done: 'Ferdig lest',
  r3H: 'Slik leser du',
  r3Speed: 'Fart med øynene', r3SpeedP: 'Øynene brukte {t} på {n} ord. ', r3Cmp: ['Det er omtrent likt som i lesetesten ({b}).', 'Det er raskere enn i lesetesten ({b}). Pace går midt imellom.', 'Det er roligere enn i lesetesten ({b}). Pace går midt imellom.'], r3NoCmp: 'Du hoppet over lesetesten, så Pace bruker bare dette tallet.',
  r3Fol: 'Følger øynene teksten?', fol: [[.55, 'Utydelig', 'Pace så ikke klart at blikket gikk nedover. Farten styres derfor mest av lesetesten, og lite av øynene. En ny øyetest med mer lys kan hjelpe.'], [.85, 'Delvis', 'Pace så retningen, men med en del støy. Øynene styrer farten forsiktig.'], [2, 'Tydelig', 'Pace så blikket gå jevnt nedover linje for linje. Øynene får styre farten.']],
  r3Back: 'Tilbakeblikk', back: ['Du leste rett fram uten å gå tilbake.', 'Du gikk litt tilbake i teksten. Det er helt vanlig, og teksten venter når du gjør det.', 'Du gikk en del tilbake. Det kan bety at farten bør være rolig, så teksten venter på deg.'], backNo: 'Øyesporingen var for grov til å telle dette.',
  r3Set: 'Startfart', r3SetP: '{a} ord/min i snitt, ganger {m} for hukommelse og 0,9 for Bibeltempo. De første sekundene går enda roligere.',
  r3End: 'Når du leser, trenger du ikke følge noe merke. Teksten venter når du leser øverst, og går fortere når du nærmer deg bunnen.',
  readGo: 'Begynn å lese', redo3: 'Ta test 3 på nytt', cont: 'Fortsett å lese',
  chipOn: 'Følger øynene', chipAway: 'Pause: du så bort', chipClosed: 'Pause: øynene lukket', chipNoFace: 'Finner ikke ansiktet', chipMoved: 'Flyttet deg? Trykk her',
  mAdj: 'Juster (3 prikker, 5 sek)', mRes: 'Se resultatet av øyetesten', mDot: 'Vis blikkpunkt', mDotOff: 'Skjul blikkpunkt', mRedo: 'Ta alle testene på nytt', mOff: 'Slå av øyestyring',
  adj: 'Se på prikken', adjDone: 'Justert', adjFail: 'Fant ikke øynene, prøv igjen', off: 'Øyestyring av'
 },
 en: {
  btn: 'Eye control', introH: 'Find the way you read',
  introP: 'Three short tests, about 5 minutes in total. After that the text follows your eyes at your pace.',
  plan: [['Eye test', 'You look at dots so Pace learns where you look. About 1 minute.'], ['Reading speed', 'You read two short passages and answer questions. About 3 minutes.'], ['Read with your eyes', 'You read one passage while the camera follows. That shows Pace how you actually read.']],
  tips: ['Lean the phone against something. It has to stay still.', 'Light on your face, not a bright light behind you.', 'About 30–40 cm from your face.', 'Get into the position you will read in before you start.'],
  privacy: 'The camera is only used here on the phone. No images are saved or sent.',
  start: 'Start camera', cancel: 'Cancel', loading: 'Loading eye tracking… (about 19 MB the first time)',
  camErr: 'Could not access the camera. Check that you allowed the camera for this site in Safari (aA menu › Website Settings › Camera).',
  loadErr: 'Could not load eye tracking. Check your connection and try again.',
  tag1: 'Test 1 of 3: eye test', tag3: 'Test 3 of 3: read with your eyes',
  posH: 'Place the phone', posP: 'Set the phone the way you will read. Your face should be in the middle of the picture.',
  faceOk: 'Face found', faceNo: 'No face found yet', calGo: 'Start the eye test',
  look: 'Look at the dot', lookV: 'Look at the dot (checking accuracy)', follow: 'Follow the dot with your eyes', lost: 'Face lost, keep the phone still',
  nod: 'Keep looking at the dot and slowly nod a little up and down', turn: 'Keep looking at the dot and move your head around a little', few: 'Lost your face too often. Try again with more light on your face.', camEnd: 'The camera was stopped',
  resH: 'Eye test done', lines: 'lines',
  resWhat: 'When you look at a line, Pace misses by {n} lines up or down on average{cm}. Lower is better.',
  cm: ', about {c} cm on the screen',
  pic: 'Strong line: where you look. Purple area: where Pace may think you look.',
  scale: ['Very good', 'Good', 'Rough', 'Too rough'],
  qH: 'What it means when you read',
  q: [[1.2, 'Very good. Pace almost knows which line you are on, so the text can follow you closely.'], [2.2, 'Good. Pace sees which part of the screen you are reading. Enough to steer the speed, but not to know the exact line.'], [3.5, 'Rough. Pace can tell if you are at the top, middle or bottom. The text follows you, but a bit slowly.'], [1e9, 'Too rough to trust. Take the test again with the tips below.']],
  bestP: 'Zero is not possible. Even in research with the phone on a stand, the miss is around half a centimetre, about one line.',
  chkH: 'Conditions during the test',
  chk: { light: 'Light', dist: 'Distance', head: 'Head', lightOk: 'Enough light on your face.', lightLow: 'A bit dark. More light on your face improves the number.', lightHigh: 'Very bright. Avoid sun straight on your face.', distOk: 'About {d} cm, just right.', distFar: 'About {d} cm. Come a little closer, ideally 30–40 cm.', distNear: 'About {d} cm. Move the phone a little further away.', headOk: 'You sat still.', headMove: 'Your head moved about {d} cm between the dots. Follow the dots with your eyes only.' },
  next2: 'Next: reading speed', use2: 'Use the speed I have ({w} words/min)', redo: 'Retake the eye test',
  t3H: 'Read with your eyes', t3P: 'First you look at three dots. Then a short passage appears. Read it as usual and tap “Done reading” when you finish.',
  t3Why: 'Pace measures how fast your eyes move down, and whether you jump back. The reading also helps fine-tune the eye control.', t3Go: 'Start', done: 'Done reading',
  r3H: 'How you read',
  r3Speed: 'Speed with your eyes', r3SpeedP: 'Your eyes spent {t} on {n} words. ', r3Cmp: ['That is about the same as in the reading test ({b}).', 'That is faster than in the reading test ({b}). Pace goes in between.', 'That is calmer than in the reading test ({b}). Pace goes in between.'], r3NoCmp: 'You skipped the reading test, so Pace only uses this number.',
  r3Fol: 'Do your eyes follow the text?', fol: [[.55, 'Unclear', 'Pace could not clearly see your gaze moving down. The speed is therefore set mostly by the reading test and only a little by your eyes. A new eye test with more light may help.'], [.85, 'Partly', 'Pace saw the direction, but with some noise. Your eyes steer the speed gently.'], [2, 'Clearly', 'Pace saw your gaze move steadily down, line by line. Your eyes get to steer the speed.']],
  r3Back: 'Look-backs', back: ['You read straight ahead without going back.', 'You went back a little. That is completely normal, and the text waits when you do.', 'You went back quite a bit. That can mean the speed should be calm, so the text waits for you.'], backNo: 'The eye tracking was too rough to count this.',
  r3Set: 'Starting speed', r3SetP: '{a} words/min on average, times {m} for memory and 0.9 for Bible pace. The first seconds go even calmer.',
  r3End: 'You do not need to follow any marker when you read. The text waits while you read near the top and speeds up as you get close to the bottom.',
  readGo: 'Start reading', redo3: 'Retake test 3', cont: 'Keep reading',
  chipOn: 'Following your eyes', chipAway: 'Paused: you looked away', chipClosed: 'Paused: eyes closed', chipNoFace: 'No face found', chipMoved: 'Moved? Tap here',
  mAdj: 'Adjust (3 dots, 5 sec)', mRes: 'See the eye test result', mDot: 'Show gaze point', mDotOff: 'Hide gaze point', mRedo: 'Retake all the tests', mOff: 'Turn off eye control',
  adj: 'Look at the dot', adjDone: 'Adjusted', adjFail: 'Could not find your eyes, try again', off: 'Eye control off'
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
#eyeChip.mini{width:44px;padding:0;justify-content:center;background:none;border-color:transparent;box-shadow:none}#eyeChip.mini span{display:none}
#eyeChip i{width:10px;height:10px;border-radius:50%;background:#1f8a4c;flex:none}
#eyeChip.warn i{background:#d9a21b}#eyeChip.bad i{background:#b3261e}
#eyeMenu{position:absolute;right:12px;top:60px;z-index:6;display:none;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:6px;box-shadow:0 8px 24px rgba(0,0,0,.15);min-width:220px}
#eyeMenu.on{display:flex}
#eyeMenu button{border:0;background:none;text-align:left;min-height:44px;padding:0 12px;border-radius:10px;font-size:15px}
#eyeMenu button:hover{background:var(--line)}
#gazeDot{position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:3px solid #d9a21b;background:rgba(217,162,27,.18);pointer-events:none;z-index:15;display:none}
.accPic{position:relative;height:172px;margin:0 0 8px;overflow:hidden}
.accPic i{position:absolute;left:12px;height:10px;border-radius:5px;background:var(--line)}
.accPic i.me{background:light-dark(#5b2350,#f0cbe6)}
.accPic s{position:absolute;left:0;right:0;border-radius:12px;background:light-dark(rgba(122,58,108,.16),rgba(231,185,220,.18))}
.cap{font-size:14px;color:var(--soft);margin:0 0 22px}
.accSc{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:0 0 22px;padding-top:16px}
.accSc span{border-top:6px solid var(--line);padding-top:6px;font-size:13px;line-height:1.25;color:var(--soft)}
.accSc span.me{border-color:var(--plum2);color:var(--ink);font-weight:700}
.accSc u{position:absolute;top:0;width:0;height:0;margin-left:-7px;border:7px solid transparent;border-top:10px solid light-dark(#5b2350,#f0cbe6)}
.rx.wide{grid-template-columns:1fr}
#rdBox{position:fixed;inset:0;padding:max(56px,calc(env(safe-area-inset-top) + 48px)) 20px 20px;display:flex;flex-direction:column;align-items:center;gap:36px;background:var(--bg)}
#rdTxt{max-width:380px;font:19px/1.7 Literata,Georgia,serif}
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
const E = window.paceEye = { on: false, hold: false, flow: null, speed: (dt, tv) => tv };
let lm = null, stream = null, running = false, lastDet = 0, lastTs = 0;
let model = A.store.get('eyeModel3', null);
let raw = null;             // siste råprediksjon {x,y}
let gaze = null;            // filtrert {x,y}
let feat = null, blink = 0, faceAt = 0, faceOk = false;
let sink = null;            // samler data under kalibrering/justering
let showDot = A.store.get('eyeDot', false);
let holdReason = '', badSince = 0, goodSince = 0;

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
// w = vekt per rad, så hver prikk teller likt uansett hvor mange bilder den ga
function fit(rows, ys, lam, set, wt) {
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
function predict1(m, f) {
  const x = expand(f, m.set);
  return m.w.map((w, k) => m.b[k] + w.reduce((a, wj, j) => a + wj * Math.max(-5, Math.min(5, (x[j] - m.mu[j]) / m.sd[j])), 0));
}
function predict(M, f) { // snitt av flere modeller, pluss justering (skala og forskyvning opp/ned)
  let x = 0, y = 0; for (const m of M.ms) { const p = predict1(m, f); x += p[0] / M.ms.length; y += p[1] / M.ms.length; }
  return [x + M.ox, M.sy * y + M.oy];
}
function line(px, ty) { // robust rett linje: ty = s*px + o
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
function pearson(a, b) { const n = a.length, ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let s = 0, p = 0, q = 0; for (let i = 0; i < n; i++) { s += (a[i] - ma) * (b[i] - mb); p += (a[i] - ma) ** 2; q += (b[i] - mb) ** 2; } return s / Math.sqrt(p * q || 1); }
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
  const n = s => (Math.random() + Math.random() + Math.random() - 1.5) * 2 * s * (window.__simNoise || 1);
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
  stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, audio: false });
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
    raw = { x, y };
    gaze = { x: fx.f(raw.x, now), y: fy.f(raw.y, now) };
  }
  if (E.on) { holdLogic(now); drawGaze(); }
}

/* ---------------- kalibrering ---------------- */
const CAL = [[.5, .5], [.15, .1], [.85, .1], [.5, .2], [.15, .32], [.85, .32], [.5, .42], [.15, .55], [.85, .55], [.5, .66], [.15, .78], [.85, .78], [.5, .9]];
const VAL = [[.3, .16], [.7, .28], [.4, .38], [.65, .5], [.3, .6], [.7, .72], [.4, .85]];
const BLK = 6;
const wait = ms => new Promise(r => setTimeout(r, ms));
const n1 = x => x.toFixed(1).replace('.', A.st.lang === 'no' ? ',' : '.');
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const tag = k => '<p class="lead" style="margin:0 0 8px;font-weight:600">' + esc(tx(k)) + '</p>';

function showOv(html) { ov.classList.add('on'); inEl.innerHTML = html; ov.scrollTop = 0; }
function hideOv() { ov.classList.remove('on'); inEl.innerHTML = ''; dot.style.display = 'none'; msg.style.display = 'none'; }
const stopX = () => '<button class="x" id="calStop" style="position:fixed;z-index:32" aria-label="' + esc(tx('cancel')) + '">✕</button>';

function intro() {
  A.setPlaying(false);
  showOv('<h1>' + esc(tx('introH')) + '</h1><p class="lead">' + esc(tx('introP')) + '</p>' + tx('plan').map((p, i) => '<div class="rx"><b>' + (i + 1) + '</b><div><h3>' + esc(p[0]) + '</h3><p>' + esc(p[1]) + '</p></div></div>').join('') + '<div class="good"><ul>' + tx('tips').map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div><p style="font-size:14px;color:var(--soft)">' + esc(tx('privacy')) + '</p><p class="warn" id="eyeErr" hidden></p><div class="acts"><button class="btn" id="eyeStart">' + esc(tx('start')) + '</button><button class="btn alt" id="eyeCancel">' + esc(tx('cancel')) + '</button></div>');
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
  showOv(tag('tag1') + '<h1>' + esc(tx('posH')) + '</h1><p class="lead">' + esc(tx('posP')) + '</p>' + (err ? '<p class="warn">' + esc(err) + '</p>' : '') + '<video id="eyePrev" playsinline muted autoplay></video><p class="eyeStat no" id="eyeStat">' + esc(tx('faceNo')) + '</p><div class="acts"><button class="btn" id="calGo" disabled>' + esc(tx('calGo')) + '</button><button class="btn alt" id="eyeCancel">' + esc(tx('cancel')) + '</button></div>');
  const pv = $('eyePrev'); if (SIM) { pv.style.display = 'none'; } else { pv.srcObject = stream; pv.play().catch(() => {}); }
}
let calRun = 0;
function clean(got) { // fjerner halvveis blunk og bilder der blikket ennå var på vei
  if (got.length < 8) return got;
  const mo = median(got.map(f => f[4] + f[5])), my = median(got.map(f => f[1] + f[3])), sy = 1.4826 * median(got.map(f => Math.abs(f[1] + f[3] - my))) + .01;
  const k = got.filter(f => f[4] + f[5] > .72 * mo && Math.abs(f[1] + f[3] - my) < 3 * sy);
  return k.length >= 6 ? k : got;
}
function putDot(px, py, label) {
  dot.style.left = px + 'px'; dot.style.top = py + 'px';
  msg.style.top = (py < innerHeight / 2 ? Math.min(innerHeight - 60, py + 60) : Math.max(20, py - 80)) + 'px';
  msg.style.display = 'block'; if (label) msg.textContent = label;
}
async function look(px, py, label, ms = 900) { // viser en prikk og samler data
  putDot(px, py, label); simT = { x: px, y: py };
  dot.classList.remove('small'); dot.style.display = 'block'; void dot.offsetWidth; dot.classList.add('small');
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
  return ms > 2000 ? got.filter(f => f[4] + f[5] > .6 * median(got.map(g => g[4] + g[5]))) : clean(got);
}
async function pursue(px, y0, y1, ms, run) { // prikken glir, øynene følger: tett måling av hele høyden
  putDot(px, y0, tx('follow')); dot.style.display = 'block'; simT = { x: px, y: y0 };
  await wait(700); if (run !== calRun) return [];
  const got = [], t0 = performance.now(), at = t => y0 + (y1 - y0) * Math.max(0, Math.min(1, t / ms));
  let k = 0;
  sink = (f, now) => { const t = now - t0; if (f && !closed(f) && t > 350 && t < ms && k++ % 2 === 0) got.push([f.slice(), at(t - 110)]); }; // øynene ligger ca. 0,1 s bak
  while (performance.now() - t0 < ms && run === calRun) { const y = at(performance.now() - t0); dot.style.top = y + 'px'; simT = { x: px, y: at(performance.now() - t0 - 110) }; await wait(16); }
  sink = null; return got;
}
async function calibrate() {
  const run = ++calRun; showOv(stopX());
  const rows = [], xs = [], ys = [], grp = [], lum = []; const W = innerWidth, H = innerHeight;
  // Snitt av BLK bilder på rad: mindre kamerastøy i det modellen lærer av
  const add = (list, g) => { for (let i = 0; i + 1 < list.length || i === 0 && list.length; i += BLK) { const b = list.slice(i, i + BLK); if (b.length < BLK / 2 && i) break; rows.push(b[0][0].map((_, j) => b.reduce((a, q) => a + q[0][j], 0) / b.length)); xs.push(b[0][1]); ys.push(b.reduce((a, q) => a + q[2], 0) / b.length); grp.push(typeof g === 'function' ? g(ys[ys.length - 1]) : g); } };
  for (let i = 0; i < CAL.length; i++) {
    const px = CAL[i][0] * W, py = CAL[i][1] * H, got = await look(px, py, tx('look') + ' · ' + (i + 1) + '/' + CAL.length);
    if (run !== calRun) return;
    lum.push(brightness()); add(got.map(f => [f, px, py]), i);
  }
  let g = CAL.length;
  for (const [x, a, b] of [[.3, .1, .92], [.7, .92, .1]]) {
    const got = await pursue(x * W, a * H, b * H, 7000, run); if (run !== calRun) return;
    const g0 = g; add(got.map(([f, y]) => [f, x * W, y]), y => g0 + Math.floor(y / H * 4)); g += 4;
  }
  // Samme blikkpunkt mens hodet beveger seg: lærer modellen å skille hode og øyne
  for (const [x, y, k] of [[.5, .3, 'nod'], [.5, .7, 'turn']]) {
    const got = await look(x * W, y * H, tx(k), 4500); if (run !== calRun) return;
    add(got.map(f => [f, x * W, y * H]), g); g++;
  }
  if (new Set(grp.filter(v => v < CAL.length)).size < CAL.length - 2 || rows.length < 40) { dot.style.display = msg.style.display = 'none'; position(tx('few')); return; }
  const cnt = {}; grp.forEach(v => cnt[v] = (cnt[v] || 0) + 1); const wt = grp.map(v => (v >= g - 2 ? 2 : 1) / cnt[v]);
  // Test alle innstillinger med «la-ett-punkt-ut», og bruk snittet av de tre beste
  const cand = [];
  for (const set of [0, 1]) for (const lam of [0.0005, 0.003, 0.01, 0.05, 0.2]) {
    const errs = [];
    for (let q = 0; q < CAL.length; q++) {
      const te = [], tr = [], yq = CAL[q][1] * H;
      rows.forEach((r, i) => { if (grp[i] === q) te.push(i); else if (grp[i] < CAL.length || grp[i] >= g - 2 || Math.abs(ys[i] - yq) > .07 * H) tr.push(i); });
      if (!te.length) continue;
      const m = fit(tr.map(i => rows[i]), [tr.map(i => xs[i]), tr.map(i => ys[i])], lam, set, tr.map(i => wt[i])), pr = te.map(i => predict1(m, rows[i]));
      errs.push(2 * Math.abs(median(pr.map(p => p[1])) - yq) + .5 * Math.abs(median(pr.map(p => p[0])) - CAL[q][0] * W));
    }
    cand.push({ set, lam, score: errs.reduce((a, v) => a + v, 0) / errs.length }); await wait(0);
  }
  cand.sort((a, b) => a.score - b.score);
  const M = { ms: [], ox: 0, oy: 0, sy: 1 };
  for (const c of cand.slice(0, 3)) {
    const m0 = fit(rows, [xs, ys], c.lam, c.set, wt), res = rows.map((r, i) => Math.abs(predict1(m0, r)[1] - ys[i])), lim = 4 * 1.4826 * median(res) + 4;
    const ix = rows.map((_, i) => i).filter(i => res[i] < lim);
    M.ms.push(fit(ix.map(i => rows[i]), [ix.map(i => xs[i]), ix.map(i => ys[i])], c.lam, c.set, ix.map(i => wt[i])));
  }
  M.open = median(rows.map(r => (r[4] + r[5]) / 2));
  // treffsikkerhet på nye punkter
  const vp = [];
  for (let i = 0; i < VAL.length; i++) {
    const px = VAL[i][0] * W, py = VAL[i][1] * H, got = await look(px, py, tx('lookV') + ' · ' + (i + 1) + '/' + VAL.length);
    if (run !== calRun) return;
    if (got.length < 5) continue;
    const pr = got.map(f => predict(M, f)); vp.push([median(pr.map(p => p[0])), median(pr.map(p => p[1])), px, py]);
  }
  dot.style.display = 'none'; msg.style.display = 'none';
  if (vp.length >= 5) {
    // ærlig mål: hvert punkt sjekkes med justering laget av de ANDRE punktene
    const loo = f => vp.reduce((a, v, i) => a + Math.abs(f(vp.filter((_, k) => k !== i))(v[1]) - v[3]), 0) / vp.length;
    const off = vs => { const o = median(vs.map(v => v[3] - v[1])); return y => y + o; };
    const lin = vs => { const [s, o] = line(vs.map(v => v[1]), vs.map(v => v[3])); return y => s * y + o; };
    const e0 = loo(off), e1 = loo(lin); M.ox = median(vp.map(v => v[2] - v[0]));
    if (e1 < e0 * .85) { [M.sy, M.oy] = line(vp.map(v => v[1]), vp.map(v => v[3])); M.err = e1; } else { M.oy = median(vp.map(v => v[3] - v[1])); M.err = e0; }
    M.err *= 1.3; // små hodebevegelser under lesing gjør bommen litt større enn i testen
  } else M.err = 999;
  const cen = []; for (let q = 0; q < CAL.length; q++) { const r = rows.filter((_, i) => grp[i] === q); if (r.length) cen.push([15, 16, 17].map(j => median(r.map(f => f[j] * 10)))); }
  const span = j => Math.max(...cen.map(c => c[j])) - Math.min(...cen.map(c => c[j]));
  M.info = { light: median(lum), dist: Math.abs(median(cen.map(c => c[2]))), head: Math.max(span(0), span(1)) };
  M.w0 = W; M.trust = .6; model = M; A.store.set('eyeModel3', M); resetFilters();
  result();
}
function resetFilters() { fx = new OneEuro(0.5, 0.004); fy = new OneEuro(0.5, 0.004); gs = null; hist = []; }
const bc = document.createElement('canvas'); bc.width = 16; bc.height = 12;
function brightness() { // snittlys midt i bildet, 0–255
  if (SIM) return 130;
  try { const c = bc.getContext('2d', { willReadFrequently: true }), w = cam.videoWidth, h = cam.videoHeight; c.drawImage(cam, w * .25, h * .2, w * .5, h * .6, 0, 0, 16, 12); const d = c.getImageData(0, 0, 16, 12).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; return s / 192; } catch (e) { return 130; }
}
const rx = (big, h, ...ps) => '<div class="rx"><b>' + esc(big) + '</b><div><h3>' + esc(h) + '</h3>' + ps.map(p => '<p>' + esc(p) + '</p>').join('') + '</div></div>';
function result(view) {
  const ln = model.err / A.lineH(), qi = tx('q').findIndex(([lim]) => ln < lim), c = tx('chk'), I = model.info || {};
  const cm = innerWidth < 500 ? fill(tx('cm'), { c: n1(model.err * .0166) }) : '';
  const z = Math.min(ln, 3.4) * 22, bars = [-3, -2, -1, 0, 1, 2, 3].map(i => '<i style="top:' + (86 + i * 22 - 5) + 'px;width:' + [88, 80, 92, 86, 78, 90, 60][i + 3] + '%"' + (i ? '' : ' class="me"') + '></i>').join('');
  const pos = Math.min(98, Math.max(2, ln < 1.2 ? ln / 1.2 * 25 : ln < 2.2 ? 25 + (ln - 1.2) * 25 : ln < 3.5 ? 50 + (ln - 2.2) / 1.3 * 25 : 75 + (ln - 3.5) / 2 * 25));
  const d5 = Math.round((I.dist || 35) / 5) * 5, chk = (ok, a, b) => '<li><span class="' + (ok ? 'ok">✓' : 'no">!') + '</span> <b>' + esc(a) + ':</b> ' + esc(b) + '</li>';
  const checks = chk(I.light >= 60 && I.light <= 225, c.light, I.light < 60 ? c.lightLow : I.light > 225 ? c.lightHigh : c.lightOk) +
    chk(d5 >= 25 && d5 <= 45, c.dist, fill(d5 > 45 ? c.distFar : d5 < 25 ? c.distNear : c.distOk, { d: d5 })) +
    chk(I.head < 2.5, c.head, I.head < 2.5 ? c.headOk : fill(c.headMove, { d: Math.round(I.head) }));
  const bad = qi === 3, b = (id, k, alt, o) => '<button class="btn' + (alt ? ' alt' : '') + '" id="' + id + '">' + esc(o ? fill(tx(k), o) : tx(k)) + '</button>';
  const acts = view ? b('eyeCont', 'cont') + b('calRedo', 'redo', 1) :
    (bad ? b('calRedo', 'redo') : '') + b('go2', 'next2', bad) + (A.st.tested && A.store.get('res', null) ? b('go3', 'use2', 1, { w: Math.round(A.store.get('res').base) }) : '') + (bad ? '' : b('calRedo', 'redo', 1));
  showOv(tag('tag1') + '<h1>' + esc(tx('resH')) + '</h1><div class="accBig">± ' + n1(ln) + ' ' + esc(tx('lines')) + '</div><p class="lead">' + esc(fill(tx('resWhat'), { n: n1(ln), cm })) + '</p>' +
    '<div class="accPic" aria-hidden="true"><s style="top:' + (86 - z - 8) + 'px;height:' + (2 * z + 16) + 'px"></s>' + bars + '</div><p class="cap">' + esc(tx('pic')) + '</p>' +
    '<div class="accSc" aria-hidden="true"><u style="left:' + pos + '%"></u>' + tx('scale').map((t, i) => '<span' + (i === qi ? ' class="me"' : '') + '>' + esc(t) + '</span>').join('') + '</div>' +
    '<div class="good"><h3>' + esc(tx('qH')) + '</h3><p style="margin:0 0 8px">' + esc(tx('q')[qi][1]) + '</p><p style="margin:0;color:var(--soft);font-size:15px">' + esc(tx('bestP')) + '</p></div>' +
    '<h3 style="margin:0 0 4px;font-size:17px">' + esc(tx('chkH')) + '</h3><ul class="qs" style="font-size:15px;margin-bottom:22px">' + checks + '</ul><div class="acts">' + acts + '</div>');
}

/* ---------------- test 2: lesefart (bruker lesetesten i Pace) ---------------- */
let speed2 = null;
function test2() { hideOv(); E.flow = r => { E.flow = null; speed2 = r; test3(); }; A.openTest(); }

/* ---------------- 3 prikker: rask justering ---------------- */
async function quick(run) {
  showOv(stopX()); const pr = [], ref = [], W = innerWidth, H = innerHeight;
  for (const y of [.2, .5, .8]) {
    const got = await look(W / 2, y * H, tx('adj'), 800); if (run !== calRun) return false;
    if (got.length >= 6) { const p = got.map(f => predict(model, f)); pr.push([median(p.map(q => q[0])), median(p.map(q => q[1])), y * H]); ref.push(...got); }
  }
  dot.style.display = msg.style.display = 'none';
  if (pr.length < 2) return null;
  let s = 1; if (pr.length === 3) { s = line(pr.map(p => p[1]), pr.map(p => p[2]))[0]; s = 1 + .5 * (Math.max(.8, Math.min(1.25, s)) - 1); }
  shift(s, pr.reduce((a, p) => a + p[2] - s * p[1], 0) / pr.length); model.ox += W / 2 - median(pr.map(p => p[0]));
  quickPts = pr.map(p => [s * p[1] + pr.reduce((a, q) => a + q[2] - s * q[1], 0) / pr.length, p[2]]);
  posRef = [15, 16, 17].map(j => median(ref.map(f => f[j]))); movedSince = 0;
  A.store.set('eyeModel3', model); resetFilters(); return true;
}
let quickPts = [], posRef = null, movedSince = 0;
function shift(s, o) { model.sy *= s; model.oy = model.oy * s + o; }
async function adjust() {
  menu.classList.remove('on'); const was = A.st.playing, run = ++calRun; A.setPlaying(false);
  const ok = await quick(run); if (run !== calRun) return; hideOv(); A.toast(tx(ok ? 'adjDone' : 'adjFail')); if (was) A.setPlaying(true);
}

/* ---------------- test 3: les med øynene ---------------- */
// Mark 4,35–41, World English Bible (fri bruk)
const T3 = 'On that day, when evening had come, he said to them, “Let’s go over to the other side.” Leaving the multitude, they took him with them, even as he was, in the boat. Other small boats were also with him. A big wind storm arose, and the waves beat into the boat, so much that the boat was already filled. He himself was in the stern, asleep on the cushion, and they woke him up, and told him, “Teacher, don’t you care that we are dying?” He awoke, and rebuked the wind, and said to the sea, “Peace! Be still!” The wind ceased, and there was a great calm.';
function test3() {
  showOv(tag('tag3') + '<h1>' + esc(tx('t3H')) + '</h1><p class="lead">' + esc(tx('t3P')) + '</p><p>' + esc(tx('t3Why')) + '</p><div class="acts"><button class="btn" id="t3Go">' + esc(tx('t3Go')) + '</button><button class="btn alt" id="eyeCancel">' + esc(tx('cancel')) + '</button></div>');
}
let t3 = null;
async function runT3() {
  const run = ++calRun; await quick(run); if (run !== calRun) return;
  showOv('<div id="rdBox"><div id="rdTxt">' + esc(T3) + '</div><button class="btn" id="rdDone">' + esc(tx('done')) + '</button></div>' + stopX());
  const el = $('rdTxt'); let fs = 19; while (el.offsetHeight > innerHeight - 170 && fs > 13) el.style.fontSize = (--fs) + 'px';
  const t0 = performance.now(), smp = []; t3 = { t0, smp };
  sink = (f, now) => { if (f && !closed(f)) smp.push([(now - t0) / 1000, predict(model, f)[1]]); };
}
// Ren regning, så den kan testes for seg
function analyse(smp, top, h, lh, T, err) {
  const s = []; for (let a = 0; a < T; a += .4) { const w = smp.filter(q => q[0] >= a && q[0] < a + .4).map(q => q[1]); if (w.length > 2) s.push([a + .2, median(w)]); }
  if (s.length < 12) return { r: 0, Te: T, back: null, s: 1, o: 0 };
  const ex = s.map(q => top + lh / 2 + (h - lh) * q[0] / T);
  let [k, o] = line(s.map(q => q[1]), ex);
  // tilbakeblikk skal ikke telle som dårlig sporing: mål sammenhengen uten de få punktene som hopper
  const rs = s.map((q, i) => Math.abs(k * q[1] + o - ex[i])), lm = Math.max(2 * lh, 3 * 1.4826 * median(rs)), inn = s.map((_, i) => i).filter(i => rs[i] < lm);
  const r = inn.length > s.length * .7 ? pearson(inn.map(i => s[i][1]), inn.map(i => ex[i])) : pearson(s.map(q => q[1]), ex); const k2 = Math.max(.75, Math.min(1.33, k)); if (k2 !== k) o = median(s.map((q, i) => ex[i] - k2 * q[1])); k = k2;
  const c = s.map(q => k * q[1] + o);
  let i0 = c.findIndex(y => Math.abs(y - top) < 2.5 * lh); if (i0 < 0) i0 = 0;
  let i1 = c.findIndex((y, i) => s[i][0] > .6 * T && y > top + h + 1.2 * lh && (c[i + 1] ?? y) > top + h + 1.2 * lh); if (i1 < 0) i1 = s.length - 1;
  const Te = Math.max(.8 * T, i1 === s.length - 1 && i0 === 0 ? T : s[i1][0] - s[i0][0]);
  let back = 0, mx = -1e9, low = 0, out = false; const lim = Math.max(1.8 * lh, 1.3 * err);
  for (let i = i0; i <= i1; i++) { const m = median(c.slice(Math.max(0, i - 1), i + 2)); if (m < mx - lim) { if (++low === 2 && !out) { back++; out = true; } } else { low = 0; if (m > mx - .8 * lh) out = false; } mx = Math.max(mx, m); }
  return { r, Te, back: err / lh > 2.5 || r < .55 ? null : back, s: k, o };
}
function endT3() {
  sink = null; const T = (performance.now() - t3.t0) / 1000, b = $('rdTxt').getBoundingClientRect(), lh = parseFloat(getComputedStyle($('rdTxt')).lineHeight);
  const a = analyse(t3.smp, b.top, b.height, lh, Math.max(1, T), model.err), [n, h] = A.cost(T3), sv = speed2 || (A.st.tested ? A.store.get('res', null) : null);
  // Lesingen finjusterer øyestyringen, men bare hvis de tre prikkene ikke blir dårligere
  if (a.r > .7 && quickPts.length) { const e = f => quickPts.reduce((q, p) => q + Math.abs(f(p[0]) - p[1]), 0) / quickPts.length, ks = 1 + .5 * (a.s - 1), mid = innerHeight / 2, ko = .5 * (a.s * mid + a.o - mid) + mid - ks * mid; if (e(y => ks * y + ko) < e(y => y) + 4) { shift(ks, ko); a.tuned = true; } }
  const hx = sv ? sv.hx : .6, ew = Math.max(70, Math.min(450, (n + h * hx) * 60 / a.Te)), base = sv ? sv.base : ew, memF = sv ? sv.memF : .95, avg = (base + ew) / 2;
  model.trust = Math.max(.25, Math.min(1, (a.r - .35) / .5)); A.store.set('eyeModel3', model);
  A.st.hx = hx; A.st.wpm = Math.max(60, avg * memF * .9); A.st.tested = true; A.store.set('eyeBase', A.st.wpm); A.save(); A.st.p = 0; A.render(); resetFilters();
  const d = ew / base, sec = Math.round(a.Te), cmp = !sv ? tx('r3NoCmp') : fill(tx('r3Cmp')[d > 1.12 ? 1 : d < .89 ? 2 : 0], { b: Math.round(base) }), fo = tx('fol').find(q => a.r < q[0]);
  showOv(tag('tag3') + '<h1>' + esc(tx('r3H')) + '</h1>' + rx(Math.round(ew), tx('r3Speed'), fill(tx('r3SpeedP'), { t: sec + ' s', n }) + cmp) +
    '<div class="rx wide"><b>' + esc(fo[1]) + '</b><div><h3>' + esc(tx('r3Fol')) + '</h3><p>' + esc(fo[2]) + '</p></div></div>' +
    rx(a.back == null ? '–' : a.back, tx('r3Back'), a.back == null ? tx('backNo') : tx('back')[a.back === 0 ? 0 : a.back < 4 ? 1 : 2]) +
    rx(Math.round(A.st.wpm), tx('r3Set'), fill(tx('r3SetP'), { a: Math.round(avg), m: memF.toFixed(2).replace('.', A.st.lang === 'no' ? ',' : '.') })) +
    '<div class="good"><p style="margin:0">' + esc(tx('r3End')) + '</p></div><div class="acts"><button class="btn" id="eyeRead">' + esc(tx('readGo')) + '</button><button class="btn alt" id="go3">' + esc(tx('redo3')) + '</button></div>');
  lastA = a;
}
let lastA = null;

/* ---------------- styring av farten ---------------- */
// Teksten følger øynene: (1) farten øynene går nedover i teksten, (2) hvor på skjermen du leser.
let gs = null, hist = [], fv = 1, onFor = 0, lastTop = null;
E.speed = (dt, tv) => {
  const r = A.read.getBoundingClientRect(), H = r.height, tr = model?.trust ?? .6; onFor += dt;
  const ramp = Math.min(1, .8 + onFor * .2 / 15);
  if (!gaze || !model) return tv * ramp;
  const y = gaze.y - r.top, top = A.read.scrollTop, now = performance.now() / 1000;
  gs = gs == null ? y : gs + (y - gs) * Math.min(1, dt / 1);
  if (lastTop != null && Math.abs(top - lastTop) > 60) hist = []; lastTop = top; // du scrollet selv
  if (!hist.length || now - hist[hist.length - 1][0] > .25) { hist.push([now, top + y]); while (now - hist[0][0] > 16) hist.shift(); }
  if (now - hist[0][0] > 9 && hist.length > 20) { const [v] = line(hist.map(q => q[0] - now), hist.map(q => q[1])); fv += (Math.max(.5, Math.min(1.4, v / tv)) - fv) * Math.min(1, dt / 14) * tr; }
  const goal = A.lineY() + .08 * H, dead = Math.max(.07 * H, Math.min(.16 * H, model.err * .6));
  let e = gs - goal; e = Math.abs(e) < dead ? 0 : (e - Math.sign(e) * dead) / H;
  const cor = e > 0 ? Math.min(.6, e * 2.2) * tr : Math.max(-1, e * 5.5) * Math.max(.9, tr);
  const base = A.store.get('eyeBase', A.st.wpm); // lær farten sakte, så den blir riktig også uten øynene
  A.st.wpm = Math.max(base * .65, Math.min(base * 1.35, A.st.wpm * (1 + (fv - 1) * dt * .01)));
  return tv * ramp * Math.max(0, Math.min(1.8, fv * (1 + cor)));
};
E.debug = () => ({ fv, gs, trust: model?.trust, a: lastA });
function holdLogic(now) {
  const r = A.read.getBoundingClientRect();
  let reason = ''; const mg = Math.min(120, model?.err || 0);
  if (now - faceAt > 900) reason = 'noface';
  else if (closed(feat)) reason = 'closed';
  else if (gaze && (gaze.y < r.top - 90 - mg || gaze.y > r.bottom + 90 + mg || gaze.x < -120 - mg || gaze.x > innerWidth + 120 + mg)) reason = 'away';
  // har du flyttet deg mer enn ca. 5 cm siden sist justering?
  if (posRef && feat && [15, 16, 17].some((j, i) => Math.abs(feat[j] - posRef[i]) > .5)) { if (!movedSince) movedSince = now; } else movedSince = 0;
  if (reason) { goodSince = 0; if (!badSince) badSince = now; }
  else { badSince = 0; if (!goodSince) goodSince = now; }
  const limit = reason === 'closed' ? 1300 : reason === 'away' ? 1500 : 900;
  if (!E.hold && reason && now - badSince > limit) {
    E.hold = true; holdReason = reason;
  } else if (E.hold && !reason && now - goodSince > 600) {
    E.hold = false; holdReason = ''; hist = [];
  }
  updChip();
}
let chipTxt = '';
function updChip(force) {
  if (!E.on) { chip.classList.remove('on'); return; }
  const mv = !E.hold && movedSince && performance.now() - movedSince > 5000;
  const k = mv ? 'chipMoved' : !E.hold ? 'chipOn' : holdReason === 'closed' ? 'chipClosed' : holdReason === 'noface' ? 'chipNoFace' : 'chipAway';
  const t = tx(k);
  if (t !== chipTxt || force) { chipTxt = t; chip.querySelector('span').textContent = t; chip.setAttribute('aria-label', t); chip.className = 'on' + (k === 'chipOn' ? ' mini' : '') + (E.hold ? (holdReason === 'noface' ? ' bad' : ' warn') : mv ? ' warn' : ''); }
}
function drawGaze() {
  if (!showDot || !gaze) { gDot.style.display = 'none'; return; }
  gDot.style.display = 'block'; gDot.style.transform = 'translate(' + gaze.x + 'px,' + gaze.y + 'px)';
}
function drawMenu() {
  menu.innerHTML = '<button data-a="adj">' + esc(tx('mAdj')) + '</button><button data-a="res">' + esc(tx('mRes')) + '</button><button data-a="dot">' + esc(showDot ? tx('mDotOff') : tx('mDot')) + '</button><button data-a="redo">' + esc(tx('mRedo')) + '</button><button data-a="off">' + esc(tx('mOff')) + '</button>';
}

/* ---------------- hold skjermen våken ---------------- */
let wl = null;
async function wake(on) { try { if (on && !wl) { wl = await navigator.wakeLock?.request('screen'); wl?.addEventListener('release', () => wl = null); } else if (!on) { await wl?.release(); wl = null; } } catch (e) { wl = null; } }

/* ---------------- på/av ---------------- */
function turnOn() {
  hideOv(); E.on = true; E.hold = false; onFor = 0; fv = 1; resetFilters(); $('rw').classList.add('eye'); btn.setAttribute('aria-pressed', 'true'); updChip(true); wake(true);
  A.setPlaying(true);
}
function turnOff() {
  const was = E.on; E.on = false; E.hold = false; $('rw').classList.remove('eye'); menu.classList.remove('on'); chip.classList.remove('on'); gDot.style.display = 'none';
  btn.setAttribute('aria-pressed', 'false'); stopCam(); wake(false); A.save(); if (was) A.toast(tx('off'));
}
async function resumeSaved() { // har tatt testene før: start kamera, 3 prikker, så les
  const run = ++calRun; A.setPlaying(false);
  showOv('<h1>' + esc(tx('btn')) + '</h1><p class="lead">' + esc(tx('loading')) + '</p>');
  try { await loadLm(); await startCam(); } catch (e) { intro(); const er = $('eyeErr'); er.hidden = false; er.textContent = tx('camErr'); return; }
  if (run !== calRun) { stopCam(); return; }
  await wait(800); const ok = await quick(run); if (run !== calRun) return;
  if (!ok) { position(tx('few')); return; }
  turnOn();
}

btn.addEventListener('click', () => {
  if (E.on) { turnOff(); return; }
  if (model && model.w0 === innerWidth && A.store.get('eyeBase', 0)) resumeSaved(); else intro();
});
ov.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'eyeStart') begin();
  else if (b.id === 'eyeCancel' || b.id === 'calStop') { calRun++; sink = null; E.flow = null; hideOv(); if (E.on && b.id === 'calStop' && model) return; if (E.on) turnOff(); else stopCam(); }
  else if (b.id === 'calGo') calibrate();
  else if (b.id === 'calRedo') position();
  else if (b.id === 'eyeRead') turnOn();
  else if (b.id === 'go2') test2();
  else if (b.id === 'go3') test3();
  else if (b.id === 't3Go') runT3();
  else if (b.id === 'rdDone') endT3();
  else if (b.id === 'eyeCont') { hideOv(); A.setPlaying(true); }
});
chip.addEventListener('click', e => { e.stopPropagation(); drawMenu(); menu.classList.toggle('on'); });
menu.addEventListener('click', e => {
  e.stopPropagation();
  const a = e.target.closest('button')?.dataset.a; if (!a) return;
  menu.classList.remove('on');
  if (a === 'adj') adjust();
  else if (a === 'res') { A.setPlaying(false); result(true); }
  else if (a === 'dot') { showDot = !showDot; A.store.set('eyeDot', showDot); drawGaze(); }
  else if (a === 'redo') { E.on = false; $('rw').classList.remove('eye'); chip.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); gDot.style.display = 'none'; A.setPlaying(false); position(); }
  else if (a === 'off') turnOff();
});
document.addEventListener('click', e => { if (!e.target.closest('#eyeMenu,#eyeChip')) menu.classList.remove('on'); });
document.addEventListener('visibilitychange', () => { if (!E.on) return; if (document.hidden) { E.hold = true; holdReason = 'away'; } else { wake(true); if (!SIM) cam.play().catch(() => {}); } });

// testkrok
if (SIM) window.__eyeSim = { set: (x, y) => simT = { x, y }, head: h => Object.assign(simHead, h), closed: v => simClosed = v, face: v => simFace = v, get model() { return model; }, get gaze() { return gaze; }, E, analyse, headOf: () => simHead };
