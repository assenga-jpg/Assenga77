// Pace øyestyring (beta). Frontkamera + MediaPipe Face Landmarker.
// Alt kjører på enheten: ingen bilder lagres eller sendes noe sted.
import { FaceLandmarker, FilesetResolver } from './mp/vision_bundle.mjs';
import { LineTracker } from './track.js?v=14';
import { median, line, pearson, norm, geo, ray, Seer, Blinker, learn, train, predict1, PW, PH } from './model.js?v=14';

const A = window.PaceAPI;
const SIM = location.hash === '#sim';            // testmodus uten kamera
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const TX = {
 no: {
  btn: 'Øyestyring', isOn: 'På', isOff: 'Av', skip: 'Hopp over, bare les', banner: 'Teksten kan følge øynene dine. Testene tar ca. 9 minutter, og du gjør dem én gang.', noCam: 'Kameraet virker ikke i dette vinduet. Åpne lenken i Safari.', slowFace: 'Se rett inn i kameraet, med lys på ansiktet. Hold telefonen ca. en halv meter unna eller nærmere.', introH: 'La teksten følge øynene dine',
  introP: 'Tre tester, ca. 9 minutter til sammen. Du gjør dem bare én gang. Etterpå følger teksten øynene dine i ditt tempo.',
  plan: [['Øyetest', 'Du ser på prikker, så Pace lærer akkurat dine øyne. Ca. 5 minutter, med forklaring før hver del.'], ['Lesefart', 'Du leser to korte tekster og svarer på spørsmål. Ca. 3 minutter.'], ['Les med øynene', 'Du leser én tekst mens kameraet følger med. Da ser Pace hvordan du faktisk leser.']],
  tips: ['Sett telefonen fast mot noe. Den må stå stille.', 'Ha lys på ansiktet, ikke sterkt lys bak deg.', 'Hold telefonen så langt unna som du pleier. 40–55 cm er fint.', 'Finn stillingen du skal lese i før du starter.'],
  privacy: 'Kameraet brukes bare her på telefonen. Ingen bilder lagres eller sendes.',
  start: 'Start øyetesten', cancel: 'Avbryt', loading: 'Laster øyesporing… (ca. 19 MB første gang)',
  camErr: 'Fikk ikke tilgang til kameraet. Sjekk at du tillot kamera for denne siden i Safari (aA-menyen › Nettstedinnstillinger › Kamera).',
  loadErr: 'Klarte ikke å laste øyesporingen. Sjekk nettet og prøv igjen.',
  tag1: 'Test 1 av 3: øyetest', tag3: 'Test 3 av 3: les med øynene',
  parts: { dots: ['Se på prikkene', 'Det kommer 13 prikker, én om gangen. Se rett på midten av hver prikk til du får tommel opp. Må du klø deg eller hvile øynene, trykk hvor som helst for pause.'], glide: ['Følg prikken', 'Prikken glir sakte nedover, og så oppover. Følg den med øynene hele veien.'], line: ['Følg linjene', 'Prikken går bortover seks linjer, som når du leser. Følg den med øynene.'], near: ['Kom nærmere', 'Flytt deg eller telefonen ca. 8 cm nærmere, og bli der. Så kommer 5 prikker.'], far: ['Gå lenger unna', 'Flytt deg eller telefonen ca. 8 cm lenger unna enn i starten, og bli der. Så kommer 5 prikker.'], tilt: ['Synk litt ned', 'Skli litt ned i stolen, eller løft telefonen noen cm, og bli der. Så kommer 5 prikker.'], side: ['Vri telefonen litt på skrå', 'Vri telefonen litt, som når du ligger skjevt og leser, og bli der. Så kommer 5 prikker.'], back: ['Tilbake til vanlig', 'Hold telefonen rett igjen, like langt unna som i starten.'], nod: ['Nikk sakte', 'Se på prikken hele tiden, og nikk sakte litt opp og ned.'], turn: ['Beveg hodet litt', 'Se på prikken hele tiden, og flytt hodet sakte litt rundt.'], more: ['12 prikker til', 'Samme som i starten. Sitt slik du skal lese, og se rett på hver prikk.'], check: ['Sjekken', 'Nå måler Pace hvor godt den treffer. Se rett på hver prikk.'], check2: ['Siste del: ny vinkel', 'Flytt deg eller telefonen til en annen stilling du pleier å lese i. Begge deler teller, for Pace ser bare vinkelen mellom ansiktet og telefonen.'], lost: ['Et lite stopp', ''], quick: ['Tre raske prikker', 'Pace stiller seg inn på hvor du sitter nå. Se på hver prikk til du får tommel opp.'] },
  wbH: 'Øyetesten din er lagret', wbP: 'Pace husker øynene dine (± {n} linjer), så du slipper å ta testen på nytt. Se på 3 prikker, så begynner teksten.', readNow: 'Les nå', dotOpt: 'Vis blikkpunkt', dotOptP: 'En ring viser hvor Pace tror du ser. Sjekk om den treffer linja du leser.', savedP: 'Testen er lagret her. Du kan lukke siden og fortsette senere med samme lenke.', quickFail: '{t}. {f} Trykk «Les nå» for å prøve igjen. Øyetesten er fortsatt lagret.',
  tapGo: 'Trykk her for å starte', partNr: 'Del {i} av {n}', noted: 'Registrert', posWait: 'Litt til …', posOk: '✓ Fint, hold det sånn', stDist: 'Avstand nå: {d} cm. Målet er {m} cm.', stRoll: 'Vinkel nå: {d}°. Målet er 8° eller mer.', stBack: 'Avstand {d} cm (målet er {m}). Vinkel {r}°.', pause: 'Pause', pauseP: 'Ta den tiden du trenger. Prikken starter på nytt når du fortsetter.', pauseP2: 'Tiden står stille. Teksten kommer tilbake når du fortsetter.', resume: 'Fortsett', sawBlink: 'Så at du blunket. Fortsett å se på prikken', waitEyes: 'Venter på øynene dine …', waitFace: 'Venter på ansiktet ditt …', waitCover: 'Noe dekker et øye. Venter …', tapPause: 'Trykk hvor som helst for pause', rs: {
    bl: ['Du blunket flere ganger', 'Hvil øynene litt, og se på prikken igjen.'],
    bort: ['Blikket traff {r} prikken', 'Se midt på den. Har du flyttet telefonen, rett den mot ansiktet igjen.'],
    dir: ['til venstre for', 'til høyre for', 'over', 'under'],
    retning: ['Øynene flyttet seg ikke sammen med prikken', 'Se rett på midten av den. Gjorde du det, hold hodet og telefonen mer i ro.'],
    glid: ['Øynene fulgte ikke prikken hele veien', 'Hold blikket på den til den stopper.'],
    uro: ['Blikket flyttet seg mens prikken sto stille', 'Hold øynene midt på prikken til den forsvinner.'],
    ansikt: ['Kameraet så ikke ansiktet ditt', 'Flytt telefonen så hele ansiktet er foran den.'],
    dekket: ['Noe dekket et øye', 'Ta bort hånden eller håret, og se på prikken igjen.'],
    lukket: ['Øynene så lukket ut', 'Åpne dem litt mer. Så du ned, løft telefonen litt høyere.'],
    kamera: ['Kameraet sluttet å sende bilder', 'Lukk andre apper som bruker kameraet, og prøv igjen.'],
    nikk: ['Hodet beveget seg for lite', 'Beveg det litt mer mens du ser på prikken.'],
    fort: ['Det gikk for fort til å være lesing', 'Les hele teksten i vanlig tempo.'],
    vekk: ['Du så bort fra teksten, eller øynene var lukket', 'Se på teksten til du er ferdig. Trenger du en pause, trykk på skjermen.'],
    linjer: ['Øynene fulgte ikke linjene nedover', 'Les hver linje i vanlig tempo, og hold telefonen i ro.'],
    dark: 'Det er mørkt på ansiktet. Snu deg mot lyset.', bright: 'Lyset på ansiktet er for sterkt. Snu deg litt bort fra det.', far: 'Du er ca. {d} cm unna. Kom litt nærmere.' }, poseErr: 'I en ny vinkel bommet Pace med {n} linjer.', first: 'Ta øyetesten', good: 'Bra', again: 'Én gang til, se på prikken', nearer: 'Kom litt nærmere. Du er ca. {d} cm unna, og 40–55 cm er fint.', rEye: 'Øynene dine', rEyeP: 'Når du leser, bommer Pace i snitt med {n} linjer på ett enkelt blikk. Den følger også linjene i teksten, så den treffer bedre mens du leser.', rdTop: 'Les i ditt vanlige tempo', known: 'Lesefarten din fra før er {w} ord/min, så du kan gå rett videre.', redo2: 'Mål lesefarten på nytt',
  partIn: 'Fortsetter om {s}', calc: 'Finner modellen som passer øynene dine best …', copy: 'Kopier tallene', copied: 'Kopiert. Lim det inn til Claude.',
  modeH: { sit: 'Øyetest', lie: 'Øyetest når du ligger', walk: 'Øyetest for når du går' },
  modeP: { sit: 'Sett telefonen slik du skal lese. Ansiktet skal være midt i bildet.', lie: 'Legg deg slik du pleier å lese, og hold telefonen som vanlig. Støtt gjerne armene. Slå på rotasjonslåsen hvis du ligger på siden.', walk: 'Stå stille nå, og hold telefonen slik du gjør når du går. Støtt albuene mot kroppen.' },
  modeShort: 'Pace kjenner øynene dine fra før. Denne korte testen (ca. 1 minutt) lærer den stillingen, og du trenger bare gjøre den én gang.',
  posH: 'Plasser telefonen', posP: 'Sett telefonen slik du skal lese. Ansiktet skal være midt i bildet.',
  faceOk: 'Ansiktet er funnet', faceNo: 'Finner ikke ansiktet ennå', calGo: 'Jeg er klar',
  look: 'Se på prikken', lookV: 'Se på prikken (sjekker treffsikkerhet)', follow: 'Følg prikken med øynene', lost: 'Finner ikke ansiktet, hold telefonen stille',
  nod: 'Fortsett å se på prikken, og nikk sakte litt opp og ned', turn: 'Fortsett å se på prikken, og flytt hodet litt rundt', few: 'Pace fikk ikke nok gode målinger. Dette skjedde oftest: {t}. {f}', camEnd: 'Kameraet ble stoppet',
  resH: 'Øyetesten er ferdig', lines: 'linjer',
  resWhat: 'Når du ser på en linje, bommer Pace i snitt med {n} linjer opp eller ned{cm}. Jo lavere tall, jo bedre.',
  cm: ', altså ca. {c} cm på skjermen',
  pic: 'Tydelig linje: der du ser. Lilla felt: der Pace kan tro at du ser.',
  scale: ['Veldig bra', 'Bra', 'Grovt', 'For upresist'],
  qH: 'Hva det betyr når du leser',
  q: [[1.2, 'Veldig bra. Pace vet nesten hvilken linje du er på, og teksten kan følge deg tett.'], [2.2, 'Bra. Pace ser hvilken del av skjermen du leser i. Det holder til å styre farten, men ikke til å vite nøyaktig linje.'], [3.5, 'Grovt. Pace merker om du er øverst, i midten eller nederst. Teksten følger deg, men litt tregt.'], [1e9, 'For upresist til å stole på. Ta testen på nytt med rådene under.']],
  bestP: 'Null er ikke mulig. Selv i forskning med telefonen på stativ er bommen rundt en halv centimeter, altså ca. én linje.',
  chkH: 'Forholdene under testen',
  chk: { light: 'Lys', dist: 'Avstand', head: 'Hodet', lightOk: 'Nok lys på ansiktet.', lightLow: 'Litt mørkt. Mer lys på ansiktet gjør tallet bedre.', lightHigh: 'Veldig lyst. Unngå sol rett på ansiktet.', distOk: 'Ca. {d} cm, passe.', distFar: 'Ca. {d} cm. Kom litt nærmere, 40–55 cm er fint.', distNear: 'Ca. {d} cm. Flytt telefonen litt lenger unna.', headOk: 'Du satt rolig.', headMove: 'Hodet flyttet seg ca. {d} cm mellom prikkene. Følg prikkene bare med øynene.' },
  next2: 'Neste: lesefart', use2: 'Neste: les med øynene', redo: 'Ta øyetesten på nytt',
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
  mAdj: 'Juster (3 prikker, 5 sek)', mRes: 'Se resultatet av øyetesten', mDot: 'Vis blikkpunkt', mDotOff: 'Skjul blikkpunkt', mOff: 'Slå av øyestyring',
  adj: 'Se på prikken', adjDone: 'Justert', adjFail: 'Ikke justert. {t}. {f}', off: 'Øyestyring av'
 },
 en: {
  btn: 'Eye control', isOn: 'On', isOff: 'Off', skip: 'Skip, just read', banner: 'The text can follow your eyes. The tests take about 9 minutes, and you do them once.', noCam: 'The camera does not work in this window. Open the link in Safari.', slowFace: 'Look straight at the camera, with light on your face. Hold the phone about half a metre away or closer.', introH: 'Let the text follow your eyes',
  introP: 'Three tests, about 9 minutes in total. You only do them once. After that the text follows your eyes at your pace.',
  plan: [['Eye test', 'You look at dots so Pace learns your eyes. About 5 minutes, explained before each part.'], ['Reading speed', 'You read two short passages and answer questions. About 3 minutes.'], ['Read with your eyes', 'You read one passage while the camera follows. That shows Pace how you actually read.']],
  tips: ['Lean the phone against something. It has to stay still.', 'Light on your face, not a bright light behind you.', 'Hold the phone as far away as you usually do. 40–55 cm is fine.', 'Get into the position you will read in before you start.'],
  privacy: 'The camera is only used here on the phone. No images are saved or sent.',
  start: 'Start the eye test', cancel: 'Cancel', loading: 'Loading eye tracking… (about 19 MB the first time)',
  camErr: 'Could not access the camera. Check that you allowed the camera for this site in Safari (aA menu › Website Settings › Camera).',
  loadErr: 'Could not load eye tracking. Check your connection and try again.',
  tag1: 'Test 1 of 3: eye test', tag3: 'Test 3 of 3: read with your eyes',
  parts: { dots: ['Look at the dots', 'You get 13 dots, one at a time. Look straight at the middle of each dot until you get a thumbs up. Need to scratch or rest your eyes? Tap anywhere to pause.'], glide: ['Follow the dot', 'The dot glides slowly down, then up. Follow it with your eyes all the way.'], line: ['Follow the lines', 'The dot moves across six lines, like when you read. Follow it with your eyes.'], near: ['Come closer', 'Move yourself or the phone about 8 cm closer, and stay there. Then you get 5 dots.'], far: ['Move back', 'Move yourself or the phone about 8 cm further away than at the start, and stay there. Then you get 5 dots.'], tilt: ['Sink down a little', 'Slide down a little in your chair, or lift the phone a few cm, and stay there. Then you get 5 dots.'], side: ['Turn the phone a little', 'Turn the phone slightly, like when you lie crooked and read, and stay there. Then you get 5 dots.'], back: ['Back to normal', 'Hold the phone straight again, as far away as at the start.'], nod: ['Nod slowly', 'Keep looking at the dot and slowly nod a little up and down.'], turn: ['Move your head a little', 'Keep looking at the dot and slowly move your head around a little.'], more: ['12 more dots', 'Same as in the beginning. Sit the way you will read and look straight at each dot.'], check: ['The check', 'Now Pace measures how well it hits. Look straight at each dot.'], check2: ['Last part: a new angle', 'Move yourself or the phone to another position you usually read in. Both count, because Pace only sees the angle between your face and the phone.'], lost: ['A short stop', ''], quick: ['Three quick dots', 'Pace adjusts to how you sit right now. Look at each dot until you get a thumbs up.'] },
  wbH: 'Your eye test is saved', wbP: 'Pace remembers your eyes (± {n} lines), so you do not have to take the test again. Look at 3 dots, then the text starts.', readNow: 'Read now', dotOpt: 'Show gaze point', dotOptP: 'A ring shows where Pace thinks you look. Check if it is on the line you are reading.', savedP: 'The test is saved here. You can close the page and continue later with the same link.', quickFail: '{t}. {f} Tap “Read now” to try again. Your eye test is still saved.',
  tapGo: 'Tap here to start', partNr: 'Part {i} of {n}', noted: 'Noted', posWait: 'A little more …', posOk: '✓ Good, keep it like that', stDist: 'Distance now: {d} cm. The goal is {m} cm.', stRoll: 'Angle now: {d}°. The goal is 8° or more.', stBack: 'Distance {d} cm (the goal is {m}). Angle {r}°.', pause: 'Pause', pauseP: 'Take the time you need. The dot starts over when you continue.', pauseP2: 'The clock is stopped. The text comes back when you continue.', resume: 'Continue', sawBlink: 'Saw you blink. Keep looking at the dot', waitEyes: 'Waiting for your eyes …', waitFace: 'Waiting for your face …', waitCover: 'Something covers an eye. Waiting …', tapPause: 'Tap anywhere to pause', rs: {
    bl: ['You blinked several times', 'Rest your eyes a little, then look at the dot again.'],
    bort: ['Your gaze landed {r} the dot', 'Look at the middle of it. If you moved the phone, point it at your face again.'],
    dir: ['to the left of', 'to the right of', 'above', 'below'],
    retning: ['Your eyes did not move with the dot', 'Look straight at the middle of it. If you did, keep your head and phone more still.'],
    glid: ['Your eyes did not follow the dot all the way', 'Keep your eyes on it until it stops.'],
    uro: ['Your gaze moved while the dot was still', 'Keep your eyes on the middle of the dot until it disappears.'],
    ansikt: ['The camera could not see your face', 'Move the phone so your whole face is in front of it.'],
    dekket: ['Something covered an eye', 'Move your hand or hair away, then look at the dot again.'],
    lukket: ['Your eyes looked closed', 'Open them a little more. If you looked down, lift the phone a bit higher.'],
    kamera: ['The camera stopped sending pictures', 'Close other apps that use the camera, and try again.'],
    nikk: ['Your head moved too little', 'Move it a bit more while you look at the dot.'],
    fort: ['That was too fast to be reading', 'Read the whole text at your normal pace.'],
    vekk: ['You looked away from the text, or your eyes were closed', 'Look at the text until you finish. If you need a break, tap the screen.'],
    linjer: ['Your eyes did not follow the lines down', 'Read each line at your normal pace, and keep the phone still.'],
    dark: 'Your face is in the dark. Turn towards the light.', bright: 'The light on your face is too strong. Turn away from it a little.', far: 'You are about {d} cm away. Come a little closer.' }, poseErr: 'At a new angle, Pace missed by {n} lines.', first: 'Take the eye test', good: 'Good', again: 'Once more, look at the dot', nearer: 'Come a little closer. You are about {d} cm away, and 40–55 cm is fine.', rEye: 'Your eyes', rEyeP: 'When you read, Pace misses by {n} lines on average for a single glance. It also follows the lines of the text, so it hits better while you read.', rdTop: 'Read at your normal pace', known: 'Your reading speed from before is {w} words/min, so you can go straight on.', redo2: 'Measure the speed again',
  partIn: 'Continues in {s}', calc: 'Finding the model that fits your eyes best …', copy: 'Copy the numbers', copied: 'Copied.',
  modeH: { sit: 'Eye test', lie: 'Eye test for lying down', walk: 'Eye test for walking' },
  modeP: { sit: 'Set the phone the way you will read. Your face should be in the middle of the picture.', lie: 'Lie down the way you usually read and hold the phone as normal. Support your arms if you can. Turn on rotation lock if you lie on your side.', walk: 'Stand still for now, and hold the phone the way you do when you walk. Keep your elbows against your body.' },
  modeShort: 'Pace already knows your eyes. This short test (about 1 minute) teaches it this position, and you only need to do it once.',
  posH: 'Place the phone', posP: 'Set the phone the way you will read. Your face should be in the middle of the picture.',
  faceOk: 'Face found', faceNo: 'No face found yet', calGo: 'I’m ready',
  look: 'Look at the dot', lookV: 'Look at the dot (checking accuracy)', follow: 'Follow the dot with your eyes', lost: 'Face lost, keep the phone still',
  nod: 'Keep looking at the dot and slowly nod a little up and down', turn: 'Keep looking at the dot and move your head around a little', few: 'Pace did not get enough good measurements. This happened most: {t}. {f}', camEnd: 'The camera was stopped',
  resH: 'Eye test done', lines: 'lines',
  resWhat: 'When you look at a line, Pace misses by {n} lines up or down on average{cm}. Lower is better.',
  cm: ', about {c} cm on the screen',
  pic: 'Strong line: where you look. Purple area: where Pace may think you look.',
  scale: ['Very good', 'Good', 'Rough', 'Too rough'],
  qH: 'What it means when you read',
  q: [[1.2, 'Very good. Pace almost knows which line you are on, so the text can follow you closely.'], [2.2, 'Good. Pace sees which part of the screen you are reading. Enough to steer the speed, but not to know the exact line.'], [3.5, 'Rough. Pace can tell if you are at the top, middle or bottom. The text follows you, but a bit slowly.'], [1e9, 'Too rough to trust. Take the test again with the tips below.']],
  bestP: 'Zero is not possible. Even in research with the phone on a stand, the miss is around half a centimetre, about one line.',
  chkH: 'Conditions during the test',
  chk: { light: 'Light', dist: 'Distance', head: 'Head', lightOk: 'Enough light on your face.', lightLow: 'A bit dark. More light on your face improves the number.', lightHigh: 'Very bright. Avoid sun straight on your face.', distOk: 'About {d} cm, just right.', distFar: 'About {d} cm. Come a little closer, 40–55 cm is fine.', distNear: 'About {d} cm. Move the phone a little further away.', headOk: 'You sat still.', headMove: 'Your head moved about {d} cm between the dots. Follow the dots with your eyes only.' },
  next2: 'Next: reading speed', use2: 'Next: read with your eyes', redo: 'Retake the eye test',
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
  mAdj: 'Adjust (3 dots, 5 sec)', mRes: 'See the eye test result', mDot: 'Show gaze point', mDotOff: 'Hide gaze point', mOff: 'Turn off eye control',
  adj: 'Look at the dot', adjDone: 'Adjusted', adjFail: 'Not adjusted. {t}. {f}', off: 'Eye control off'
 }
};
const tx = k => TX[A.st.lang][k];

/* ---------------- UI ---------------- */
const css = document.createElement('style');
css.textContent = `
#eyeBtn[aria-pressed=true]{background:var(--plum);color:#fff;border-color:var(--plum)}
#eyeCam{position:fixed;left:0;top:0;width:4px;height:3px;opacity:.01;pointer-events:none;z-index:-1}
#eyeOv{position:fixed;inset:0;z-index:30;background:var(--bg);display:none;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
#eyeOv .acts{position:sticky;bottom:0;margin:0 -20px -40px;padding:12px 20px max(16px,env(safe-area-inset-bottom));background:var(--bg);border-top:1px solid var(--line)}
#eyeOv .big{width:100%;height:60px;border-radius:30px;font-size:19px}
#eyeOv .link{border:0;background:none;width:100%;height:46px;font-size:16px;color:var(--soft);text-decoration:underline;text-underline-offset:3px}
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
#gazeDot{transition:transform .18s linear;position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:3px solid #d9a21b;background:rgba(217,162,27,.18);pointer-events:none;z-index:15;display:none}
#gazeDot.dim{opacity:.4;border-style:dashed}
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
#eyeOk small{display:block;margin-top:6px;font:500 16px/1.4 Inter,sans-serif;color:var(--ink)}.tapH{position:fixed;z-index:31;top:max(14px,env(safe-area-inset-top));left:64px;right:64px;height:44px;margin:0;display:grid;place-content:center;text-align:center;font:500 14px/1.25 Inter,sans-serif;color:var(--soft);pointer-events:none}#partBox~.tapH,#partBox~#calPause,#eyeOv.busy .tapH,#eyeOv.busy #calPause{display:none}#eyeDot,#eyeOk{pointer-events:none}#partBox.pz{z-index:33}#partBox{position:fixed;inset:0;display:grid;place-content:center;text-align:center;padding:24px;background:var(--bg)}#partBox h1{font-size:30px}#partBox .in2{max-width:360px}#partBox .btn{width:100%;margin-top:10px}
#eyeOk{position:fixed;left:0;top:0;width:64px;margin:-24px 0 0 -32px;z-index:32;display:none;text-align:center;color:light-dark(#1f8a4c,#5fd08d);font:700 16px/1.2 Inter,sans-serif;pointer-events:none}#eyeOk .r{display:none}#eyeOk.bad{width:min(320px,calc(100vw - 32px));margin:0 0 0 calc(min(320px,100vw - 32px)/-2);text-wrap:balance;font-size:19px;color:light-dark(#8a5a00,#f0c057)}#eyeOk.bad .g{display:none}#eyeOk.bad .r{display:block}#eyeOk.mid{width:120px;margin-left:-60px;color:var(--soft)}#eyeOk.mid .g{display:none}#eyeOk.on{display:block;animation:okIn .22s ease-out}#eyeOk svg{display:block;width:44px;height:44px;margin:0 auto 2px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}@keyframes okIn{from{transform:scale(.7);opacity:0}}
#eyeOv .dotRow{display:flex;gap:14px;align-items:center;min-height:56px;padding:12px 14px;margin:0 0 18px;border:1px solid var(--line);border-radius:14px;background:var(--card)}#eyeOv .dotRow input{width:24px;height:24px;flex:none;margin:0;accent-color:var(--plum2)}#eyeOv .dotRow small{display:block;font-size:14px;line-height:1.4;color:var(--soft)}
#rdTop{margin:0;color:var(--soft);font-weight:600}
#rdBox{position:fixed;inset:0;padding:max(56px,calc(env(safe-area-inset-top) + 48px)) 20px 20px;display:flex;flex-direction:column;align-items:center;gap:22px;background:var(--bg)}
#rdTxt{max-width:380px;font:19px/1.7 Literata,Georgia,serif}
.accBig{font:700 54px/1 Inter,sans-serif;color:light-dark(#5b2350,#f0cbe6);margin:6px 0 4px}
`;
document.head.appendChild(css);

const EYE_SVG = '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const btn = document.createElement('button');
btn.id = 'eyeBtn'; btn.className = 'mrow'; btn.setAttribute('aria-pressed', 'false'); setLabels();
$('modeBtn').before(btn);
const tstE = document.createElement('button'); tstE.id = 'eyeTst'; tstE.className = 'mrow'; $('tst').before(tstE);

document.body.insertAdjacentHTML('beforeend',
 '<video id="eyeCam" playsinline muted autoplay></video>' +
 '<section id="eyeOv" role="dialog" aria-modal="true"><div class="in" id="eyeIn"></div></section>' +
 '<div id="eyeOk"><svg class="g" viewBox="0 0 24 24"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg><svg class="r" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span></span></div><div id="eyeDot"></div><div id="eyeMsg"></div><div id="gazeDot"></div>');
$('rw').insertAdjacentHTML('beforeend', '<button id="eyeChip"><i></i><span></span></button><div id="eyeMenu"></div>');

tstE.addEventListener('click', () => { A.closeMenu(); retake(); });
function retake() { if (E.on) turnOff(true); A.setPlaying(false); intro(); }
const cam = $('eyeCam'), ov = $('eyeOv'), inEl = $('eyeIn'), dot = $('eyeDot'), msg = $('eyeMsg'), chip = $('eyeChip'), menu = $('eyeMenu'), gDot = $('gazeDot');
function setLabels() { btn.innerHTML = EYE_SVG + '<span>' + esc(tx('btn')) + '</span><small>' + esc(tx(btn.getAttribute('aria-pressed') === 'true' ? 'isOn' : 'isOff')) + '</small>'; }
setLabels();
['lnNo', 'lnEn'].forEach(id => $(id).addEventListener('click', () => { setLabels(); drawTst(); updChip(true); }));

/* ---------------- state ---------------- */
const E = window.paceEye = { on: false, hold: false, flow: null, speed: (dt, tv) => tv };
let lm = null, stream = null, running = false, lastDet = 0, lastTs = 0;
const MODES = ['sit', 'lie', 'walk'];
const mode = () => A.st.mode || 'sit';
const loadM = k => { const m = A.store.get('eyeM4.' + k, null); return m && m.w0 === innerWidth ? m : null; };
let model = null;           // bygges fra lagrede data når matten under er klar
let raw = null;             // siste råprediksjon {x,y}
let gaze = null;            // filtrert {x,y}
let feat = null, blink = 0, faceAt = 0, faceOk = false;
let sink = null;            // samler data under kalibrering/justering
let showDot = A.store.get('eyeDot', false);
let holdReason = '', badSince = 0, goodSince = 0;

/* ---------------- modellen (matten ligger i model.js) ---------------- */
const build = M => {
  M.ms = M.cf.map(c => train(M.D, c));
  const c = M.D.X.map(f => ray(geo(f))), rg = k => { const v = c.map(q => q[k]).sort((a, b) => a - b); return [v[Math.floor(v.length * .02)], v[Math.ceil(v.length * .98) - 1]]; };
  M.rg = [rg(0), rg(1)]; return M;
};
// Peker øynene minst 6 cm utenfor alt du så på i øyetesten? Regnet i cm, så det holder også når du sitter annerledes.
const outside = f => !!model?.rg && !!f && ray(geo(f)).some((v, k) => v < model.rg[k][0] - 6 || v > model.rg[k][1] + 6);
const saveM = () => { const { ms, rg, ...o } = model; A.store.set('eyeM4.' + model.mode, o); };
function useMode() { const m = loadM(mode()); model = m ? build(m) : null; }
function predict(M, f) { // snitt av flere modeller, pluss justering (skala og forskyvning opp/ned)
  let x = 0, y = 0; for (const m of M.ms) { const p = predict1(m, f); x += p[0] / M.ms.length; y += p[1] / M.ms.length; }
  return [x + M.ox, M.sy * y + M.oy];
}
function closed(f) { // lukkede øyne: høy blunk-verdi OG øyelokkene mye mindre åpne enn vanlig
  if (!f) return false; const o = (f[4] + f[5]) / 2;
  return model?.open ? (blink > 0.45 && o < model.open * 0.55) : blink > 0.6;
}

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
const pc = document.createElement('canvas'); pc.width = PW * 6; pc.height = PH * 3; let pcx = null;
function patches(R, L) { // to rette, små gråtonebilder av øynene, uavhengig av lys og hodets helling
  pcx = pcx || pc.getContext('2d', { willReadFrequently: true });
  const w = PW * 3, h = PH * 3, out = [];
  [R, L].forEach((e, k) => {
    const sc = w / (e.w * 1.25); pcx.save(); pcx.beginPath(); pcx.rect(k * w, 0, w, h); pcx.clip();
    pcx.translate(k * w + w / 2, h / 2); pcx.scale(sc, sc); pcx.rotate(-e.ang); pcx.drawImage(cam, -e.c[0], -e.c[1], cam.videoWidth, cam.videoHeight); pcx.restore();
  });
  const d = pcx.getImageData(0, 0, w * 2, h).data;
  for (let k = 0; k < 2; k++) {
    const v = []; for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { let s = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const o = ((y * 3 + j) * w * 2 + k * w + x * 3 + i) * 4; s += .3 * d[o] + .59 * d[o + 1] + .11 * d[o + 2]; } v.push(s / 9); }
    out.push(...norm(v));
  }
  return out;
}
function features(res) {
  const p = res.faceLandmarks?.[0]; if (!p) return null;
  const W = cam.videoWidth || 640, H = cam.videoHeight || 480;
  const P = i => [p[i].x * W, p[i].y * H];
  // øyne: hjørner fra venstre til høyre i bildet, så aksene peker likt
  function eye(l, r, up, lo, ir) {
    const a = P(l), b = P(r), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const dx = b[0] - a[0], dy = b[1] - a[1], w = Math.hypot(dx, dy) || 1, ux = dx / w, uy = dy / w, vx = -uy, vy = ux;
    const I = P(ir), U = P(up), D = P(lo), rx = I[0] - c[0], ry = I[1] - c[1];
    return { x: (rx * ux + ry * uy) / w, y: (rx * vx + ry * vy) / w, open: Math.hypot(U[0] - D[0], U[1] - D[1]) / w, up: ((I[0] - U[0]) * vx + (I[1] - U[1]) * vy) / w, w, c, ang: Math.atan2(dy, dx) };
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
    nose[0] / W, nose[1] / H, (R.w + L.w) / W,            // 18-20 plassering i bildet
    ...patches(R, L)                                      // 21- øyebildene
  ];
}

/* ---------------- simulering (bare #sim) ---------------- */
let simT = { x: innerWidth / 2, y: innerHeight / 2 }, simClosed = false, simFace = true;
const SH0 = { p: 0, y: 0, r: 0, tx: 0, ty: 0, d: 48 }, simHead = { ...SH0 };
function simFeatures(T = simT, H = simHead, W = innerWidth, HH = innerHeight) {
  // Skjerm 7 x 15 cm. Blikkvinkel = hodets vinkel + øyets vinkel, pluss målestøy. Bildet er ikke speilvendt: høyre på skjermen er venstre i bildet.
  const n = s => (Math.random() + Math.random() + Math.random() - 1.5) * 2 * s * (window.__simNoise || 1);
  const pc = W >= 600, cy = pc ? T.y / 38 : T.y / HH * 15, cx = pc ? (T.x - W / 2) / 38 : (T.x / W - .5) * 7;
  const ev = Math.atan((cy + 1 - H.ty) / H.d) - H.p, eh = Math.atan((-cx - H.tx) / H.d) - H.y, ex = .42 * Math.sin(eh), ey = .42 * Math.sin(ev);
  let ix = ex * Math.cos(H.r) - ey * Math.sin(H.r), iy = ey * Math.cos(H.r) + ex * Math.sin(H.r);
  const q = performance.now(), z = window.__simBlink ?? 3700, shut = simClosed || (z && T === simT && q % z < 190); // blunker av og til, som folk gjør
  blink = shut ? .9 : .15 + Math.max(0, ev) * .8; const o = shut ? .04 : .3 - ev * .25; if (shut) iy += .09;
  if (window.__simCover && T === simT) return simFeatures({ ...T }).map((v, i) => i === 4 ? .03 : v);
  return [ix + n(.01), iy + n(.01), ix + n(.01), iy + n(.01), o + n(.01), o + n(.01), .12 + iy * .6 + n(.01), .12 + iy * .6 + n(.01),
    Math.max(0, ev * 2) + n(.03), Math.max(0, -ev * 2) + n(.03), eh * 2 + n(.03), -eh * 2 + n(.03),
    H.p + n(.006), H.y + n(.006), H.r + n(.004), H.tx / 10 + n(.01), -H.ty / 10 + n(.01), -H.d / 10 + n(.02), .5 + H.tx / H.d + n(.002), .5 + H.ty / H.d + n(.002), .12 * 40 / H.d + n(.0008), ...simEye(ix, iy, o, n), ...simEye(ix, iy, o, n)];
}

function simEye(ix, iy, o, n) { // tegnet øye: mørk iris, hvitt øye, hud over og under øyelokket
  const v = []; for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const X = ((x + .5) / PW - .5) * 1.25, Y = ((y + .5) / PH - .5) * .75, r = Math.hypot(X - ix, Y - iy), lid = Math.abs(Y) > o * (.55 - X * X); v.push((lid ? 140 : 210 - 160 / (1 + Math.exp((r - .16) * 30))) + n(6)); } return norm(v);
}

/* ---------------- kamera og løkke ---------------- */
let dst = 0, gpu = true, posAt = 0, bad = 0;
async function toCpu() { if (!gpu || SIM) return; gpu = false; const o = lm; lm = null; try { await loadLm(); } catch (e) { lm = o; } }
async function loadLm() {
  if (lm || SIM) return;
  const fs = await FilesetResolver.forVisionTasks(new URL('./mp/wasm', import.meta.url).href);
  const opts = d => ({ baseOptions: { modelAssetPath: new URL('./mp/face_landmarker.task', import.meta.url).href, delegate: d }, runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true });
  try { if (!gpu) throw 0; lm = await FaceLandmarker.createFromOptions(fs, opts('GPU')); }
  catch (e) { gpu = false; lm = await FaceLandmarker.createFromOptions(fs, opts('CPU')); }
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
  if (now - lastDet >= (E.on && !sink ? 60 : 33)) { // roligere når du leser: mindre batteri og varme
    lastDet = now;
    let f = null;
    if (SIM) f = simFace ? simFeatures() : null;
    else if (lm && cam.readyState >= 2) {
      const ts = Math.max(lastTs + 1, Math.round(now)); lastTs = ts;
      try { f = features(lm.detectForVideo(cam, ts)); bad = 0; } catch (e) { f = null; if (++bad === 10) toCpu(); }
      if (gpu && !f && !faceAt && posAt && now - posAt > 7000 && $('calGo')) toCpu();
    }
    onFrame(f, now);
  }
  requestAnimationFrame(loop);
}
const blk = new Blinker(); let bk = { shut: false, cover: false, ok: true, n: 0 };
function onFrame(f, now) {
  feat = f; bk = blk.step(f, blink, now); faceOk = !!f; if (f) faceAt = now;
  if (f) dst += (Math.abs(f[17] * 10) - dst) * (dst ? .1 : 1);
  const pv = $('eyePrev'); if (pv) { pv.classList.toggle('ok', faceOk); const st = $('eyeStat'); if (st) { st.className = 'eyeStat ' + (faceOk ? 'ok' : 'no'); st.textContent = faceOk ? (dst > 62 ? fill(tx('nearer'), { d: Math.round(dst / 5) * 5 }) : '✓ ' + tx('faceOk')) : now - posAt > 6000 ? tx('slowFace') : tx('faceNo'); } const g = $('calGo'); if (g) g.disabled = now - faceAt > 700 || !faceAt; }
  if (sink) sink(f, now);
  if (f && model && !closed(f) && bk.ok) { // bilder midt i et blunk peker feil vei, så de brukes ikke
    const [x, y] = predict(model, f);
    raw = { x, y };
    gaze = { x: fx.f(raw.x, now), y: fy.f(raw.y, now) };
    if (E.on && !E.hold && A.st.playing) track(now);
  }
  if (E.on) { holdLogic(now); drawGaze(); }
}

/* ---------------- kalibrering ---------------- */
const CAL = [[.5, .5], [.15, .1], [.85, .1], [.5, .2], [.15, .32], [.85, .32], [.5, .42], [.15, .55], [.85, .55], [.5, .66], [.15, .78], [.85, .78], [.5, .9]];
const CAL2 = [[.3, .14], [.7, .14], [.5, .26], [.2, .37], [.8, .37], [.35, .48], [.65, .48], [.2, .61], [.8, .61], [.5, .72], [.3, .84], [.7, .84]];
const POSE = [[.5, .15], [.2, .35], [.8, .5], [.2, .65], [.5, .85]];
const VAL = [[.3, .16], [.7, .28], [.4, .38], [.65, .5], [.3, .6], [.7, .72], [.4, .85], [.6, .11], [.25, .45], [.75, .58], [.5, .78], [.55, .33]];
const BLK = 6;
const wait = ms => new Promise(r => setTimeout(r, ms));
const n1 = x => x.toFixed(1).replace('.', A.st.lang === 'no' ? ',' : '.');
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const tag = k => '<p class="lead" style="margin:0 0 8px;font-weight:600">' + esc(tx(k)) + '</p>';

function showOv(html) { ov.classList.add('on'); ov.classList.remove('busy'); inEl.innerHTML = html; ov.scrollTop = 0; }
function hideOv() { live = false; ov.classList.remove('on'); inEl.innerHTML = ''; dot.style.display = 'none'; msg.style.display = 'none'; okEl.classList.remove('on'); }
// Pause: knappen øverst til venstre, eller et trykk hvor som helst mens prikkene går
let paused = null, live = false;
const pauseX = () => '<button class="x" id="calPause" style="position:fixed;z-index:32;left:12px;right:auto" aria-label="' + esc(tx('pause')) + '"><svg viewBox="0 0 24 24" width="20" height="20" style="display:block;margin:auto"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg></button>';
function pauseNow() {
  if (paused || !live) return; let go; const run = calRun, el = document.createElement('div'); el.id = 'partBox'; el.className = 'pz';
  el.innerHTML = '<div class="in2"><h1>' + esc(tx('pause')) + '</h1>' + (okEl.classList.contains('on') && okEl.classList.contains('bad') ? '<p class="lead"><b>' + esc(lastWhy[0]) + '.</b> ' + esc(lastWhy[1]) + '</p>' : '') + '<p class="lead">' + esc(tx('pauseP')) + '</p><button class="btn big" id="pauseGo">' + esc(tx('resume')) + '</button></div>';
  paused = new Promise(r => go = r); dot.style.visibility = msg.style.visibility = okEl.style.visibility = 'hidden'; inEl.prepend(el);
  const done = () => { clearInterval(iv); el.remove(); dot.style.visibility = msg.style.visibility = okEl.style.visibility = ''; paused = null; go(); }, iv = setInterval(() => { if (run !== calRun) done(); }, 100); el.querySelector('button').onclick = done;
}
const stopX = () => pauseX() + '<p class="tapH">' + esc(tx('tapPause')) + '</p><button class="x" id="calStop" style="position:fixed;z-index:32" aria-label="' + esc(tx('cancel')) + '">✕</button>';

function intro() {
  A.setPlaying(false);
  showOv('<h1>' + esc(tx('introH')) + '</h1><p class="lead" style="margin-bottom:14px">' + esc(tx('banner')) + '</p><ul style="margin:0 0 14px;padding-left:20px">' + tx('tips').slice(mode() === 'sit' ? 0 : 1, 3).map(t => '<li style="margin-bottom:6px">' + esc(t) + '</li>').join('') + '</ul><p style="font-size:14px;color:var(--soft);margin:0 0 14px">' + esc(tx('privacy')) + '</p><p class="warn" id="eyeErr" hidden></p><div class="acts" style="border:0"><button class="btn big" id="eyeStart">' + esc(tx('start')) + '</button><button class="link" id="eyeCancel">' + esc(tx('skip')) + '</button></div>');
}
// Øyetesten er lagret så snart den er ferdig, også hvis lesetestene mangler
const usable = () => !!model && model.err / A.lineH() < 3.5;
const dotRow = () => '<label class="dotRow"><input type="checkbox" id="dotOpt"' + (showDot ? ' checked' : '') + '><span><b>' + esc(tx('dotOpt')) + '</b><small>' + esc(tx('dotOptP')) + '</small></span></label>';
function welcome(err) {
  A.setPlaying(false);
  showOv('<h1>' + esc(tx('wbH')) + '</h1><p class="lead">' + esc(fill(tx('wbP'), { n: n1(model.err / A.lineH()) })) + '</p>' + (err ? '<p class="warn">' + esc(err) + '</p>' : '') + dotRow() + '<div class="acts" style="border:0"><button class="btn big" id="eyeNow">' + esc(tx('readNow')) + '</button><button class="link" id="eyeRedo">' + esc(tx('redo')) + '</button><button class="link" id="eyeCancel">' + esc(tx('skip')) + '</button></div>');
}
async function begin() {
  const run = ++calRun;
  const b = $('eyeStart'), err = $('eyeErr'); b.disabled = true; b.textContent = tx('loading');
  const fail = k => { stopCam(); if (run !== calRun) return; err.hidden = false; err.textContent = tx(k); b.disabled = false; b.textContent = tx('start'); err.scrollIntoView({ block: 'center' }); };
  if (!SIM && !navigator.mediaDevices?.getUserMedia) return fail('noCam');
  try { await startCam(); } catch (e) { return fail('camErr'); }
  try { await loadLm(); } catch (e) { return fail('loadErr'); }
  if (run !== calRun) { stopCam(); return; }
  position();
}
function position(err) {
  live = false; dot.style.display = msg.style.display = 'none';
  showOv((baseOf() ? '' : tag('tag1')) + '<h1>' + esc(tx('modeH')[mode()]) + '</h1><p class="lead">' + esc(tx('modeP')[mode()]) + '</p>' + (baseOf() ? '<p>' + esc(tx('modeShort')) + '</p>' : '') + (err ? '<p class="warn">' + esc(err) + '</p>' : '') + '<video id="eyePrev" playsinline muted autoplay></video><p class="eyeStat no" id="eyeStat">' + esc(tx('faceNo')) + '</p><div class="acts"><button class="btn big" id="calGo" disabled>' + esc(tx('calGo')) + '</button><button class="link" id="eyeCancel">' + esc(tx('cancel')) + '</button></div>');
  posAt = performance.now(); const pv = $('eyePrev'); if (SIM) { pv.style.display = 'none'; } else { pv.srcObject = stream; pv.play().catch(() => {}); }
}
let calRun = 0;
// Full test i en annen stilling fra før? Da holder det med en kort test her, bygget oppå den.
const baseOf = () => { for (const k of MODES) if (k !== mode()) { const m = loadM(k); if (m?.full) return m; } return null; };
let partI = 0, partN = 0;
async function part(k, run, cond, stat, why) { // forklarer neste del, og venter til du trykker. cond: har du flyttet deg som teksten sier?
  live = false; dot.style.display = msg.style.display = 'none'; let [h, t] = tx('parts')[k]; if (why) [h, t] = why; else if (k !== 'back') partI++;
  const el = document.createElement('div'); el.id = 'partBox';
  el.innerHTML = '<div class="in2">' + (partN && k !== 'lost' ? '<p class="lead" style="margin:0 0 6px;font-weight:600">' + esc(fill(tx('partNr'), { i: partI, n: partN })) + '</p>' : '') + '<h1>' + esc(h) + '</h1><p class="lead">' + esc(t) + '</p>' + (cond ? '<p class="eyeStat no" id="posStat" role="status">' + esc(tx('posWait')) + '</p>' : '') + '<button class="btn big" id="partGo"' + (cond ? ' disabled' : '') + '>' + esc(tx(why ? 'resume' : 'tapGo')) + '</button></div>';
  inEl.prepend(el); const go = el.querySelector('#partGo'), t0 = performance.now();
  // etter 20 sekunder kan du gå videre uansett, så ingen blir sittende fast
  const iv = cond && setInterval(() => { const ok = !!feat && cond(feat), st = $('posStat'); if (!st) return clearInterval(iv); st.className = 'eyeStat ' + (ok ? 'ok' : 'no'); st.textContent = (ok ? tx('posOk') + '. ' : '') + (stat && feat ? stat(feat) : ok ? '' : tx('posWait')); go.disabled = !ok && performance.now() - t0 < 20000; }, 150);
  await new Promise(r => { go.onclick = r; }); clearInterval(iv);
  el.remove(); if (run === calRun) await wait(500);
}
const okEl = $('eyeOk');
async function thumb(px, py, bad, first) { // first: ingen prikk å sammenligne med ennå, så Pace kan ikke si «Bra»
  // tommel opp bare når Pace faktisk så at du så på prikken. Ellers: hva som må gjøres
  dot.style.display = 'none'; msg.style.display = 'none'; okEl.lastChild.innerHTML = bad ? esc(bad[0]) + '<small>' + esc(bad[1]) + '</small>' : esc(tx(first ? 'noted' : 'good')); okEl.classList.toggle('mid', !!first); okEl.style.left = (bad ? innerWidth / 2 : Math.max(40, Math.min(innerWidth - 40, px))) + 'px'; okEl.style.top = Math.max(30, Math.min(innerHeight - 60, py)) + 'px';
  okEl.classList.toggle('bad', !!bad); okEl.classList.add('on'); if (bad) okEl.style.top = Math.max(76, Math.min(innerHeight - okEl.offsetHeight - 20, py - 24)) + 'px'; await wait(bad ? 2800 : 550); okEl.classList.remove('on'); // grunnen må rekke å bli lest
}
const settled = g => { const h = g.length >> 1, m = a => median(a.map(f => (f[1] + f[3]) / 2)); return Math.abs(m(g.slice(0, h)) - m(g.slice(h))) < .04; }; // lå blikket i ro hele tiden?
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
// Så du faktisk på prikken? (Seer i model.js) Sjekkes mot geometrien, mot de forrige prikkene, og mot det Pace har lært om øynene dine så langt.
const CMP = innerWidth < 600 ? 60 : 38; // omtrent hvor mange piksler det er på en cm
const seer = new Seer(CMP); const resetSeen = () => seer.reset(innerWidth, innerHeight), lookedAt = (g, x, y) => seer.ok(g, x, y);
let tal = {}, lastWhy = ['', ''], whys = {}; const tell = k => { tal[k] = (tal[k] || 0) + 1; };
// Hvorfor ble det ikke godkjent, og hva kan du gjøre? Ut fra det Pace faktisk målte: [grunn, råd]
const MISS = { waitFace: 'ansikt', waitCover: 'dekket', waitEyes: 'lukket' };
function explain(k, f = feat) {
  const R = tx('rs'); let [t, fix] = R[k] || R.retning; const lys = brightness(), d = f ? Math.abs(f[17] * 10) : 0;
  if (k === 'bort') { const [x, y] = seer.gap; t = fill(t, { r: R.dir[Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 0) : y > 0 ? 3 : 2] }); }
  if (!['bl', 'dekket', 'nikk', 'kamera', 'fort'].includes(k)) fix = lys < 60 ? R.dark : lys > 225 ? R.bright : d > 72 ? fill(R.far, { d: Math.round(d / 5) * 5 }) : fix; // det som mest sannsynlig er årsaken
  tell(k); whys[k] = { n: (whys[k]?.n || 0) + 1, r: [t, fix] }; return lastWhy = [t, fix];
}
const topWhy = key => { const w = Object.values(whys).sort((a, b) => b.n - a.n)[0], [t, f] = w ? w.r : tx('rs').ansikt; return fill(tx(key), { t, f }); };
// Samler bilder til det er nok med åpne øyne. Blunk teller ikke, så klokka venter. Er øynene borte lenge, tas prikken på nytt når de er tilbake.
function collect(ms, label, run, most = 25000) {
  return new Promise(res => {
    let got = [], acc = 0, last = performance.now(), used = 0, gone = 0, warm = 0, blinks = 0, was = false, saw = -1e9, miss = '';
    const end = why => { clearInterval(iv); sink = null; res({ got: got.map(q => q[1]), why, miss: MISS[miss] || 'kamera' }); };
    const clear = () => { got = []; acc = 0; blinks = 0; };
    const iv = setInterval(async () => { if (run !== calRun) return end('stopp'); if (paused) { sink = null; clearInterval(iv); await paused; res({ got: [], why: 'pause' }); } else if (performance.now() - last > 4000) end('ingen'); }, 60);
    sink = (f, now) => {
      if (paused) return; const dt = Math.min(80, now - last); last = now;
      const bad = !f ? 'waitFace' : bk.cover ? 'waitCover' : bk.shut || closed(f) ? 'waitEyes' : '';
      if (bad) {
        if (!gone) gone = now; if (bad === 'waitEyes' && !was) { was = true; blinks++; tell('blunk'); got = got.filter(q => q[0] < now - 110); saw = now; } // de siste bildene før blunket er på vei ned
        if (now - gone > 700) { msg.textContent = tx(bad); clear(); miss = bad; } if (now - gone > most) end('borte'); return;
      }
      if (gone && now - gone > 700) warm = now + 600; gone = 0; was = false;
      if (now < warm) { msg.textContent = label; return; }
      msg.textContent = now - saw < 1200 ? tx('sawBlink') : label;
      if (blinks >= 3) return end('bl'); if (!bk.ok) return;
      got.push([now, f.slice()]); acc += dt; used += dt; if (acc >= ms) end('');
    };
  });
}

// test: egen sjekk (true, eller teksten som sier hva som må gjøres). keep: gi tilbake målingen selv om sjekken feilet, så tallet blir ærlig
async function look(px, py, label, ms = 900, test = lookedAt, keep = false, most = 25000) { // viser en prikk og samler data
  const run0 = calRun; live = true;
  let got = [], ok = false, kept = [], extra = 0;
  for (let tries = 0; tries < 3 && !ok; tries++) {
    simT = window.__simAway || { x: px, y: py };
    putDot(px, py, label); dot.classList.remove('small'); dot.style.display = 'block'; void dot.offsetWidth; dot.classList.add('small');
    await wait(750); if (paused) await paused; if (run0 !== calRun) return [];  // øynene rekker å hoppe dit
    const nod = ms > 2000 && SIM && !window.__simStill && { ...simHead }, h0 = performance.now(), iv = nod && setInterval(() => { const q = (performance.now() - h0) / 1000; simHead.p = nod.p + .1 * Math.sin(q * 2); simHead.ty = nod.ty + .8 * Math.sin(q * 1.3); simHead.y = nod.y + .08 * Math.sin(q * 1.7); }, 30);
    const c = await collect(ms, label, run0, most); if (nod) { clearInterval(iv); Object.assign(simHead, nod); } if (run0 !== calRun) return [];
    if (c.why === 'pause') { tries--; continue; } // pause teller ikke som et forsøk
    got = c.got.length < 8 ? [] : ms > 2000 ? c.got : clean(c.got);
    let v = c.why || (got.length < 8 ? 'uro' : ms < 2000 && !settled(got) ? 'uro' : test(got, px, py)); if (v === false) v = 'retning'; ok = v === true;
    const why = ok ? (tell('bra'), '') : explain(v === 'ingen' || v === 'borte' ? c.miss : v, got[0]);
    if (got.length >= 8 && !c.why) kept = got;
    if (v === 'borte') tries = 3; // øynene var borte lenge: ikke vent like lenge tre ganger til
    if (v === 'bl' && extra++ < 2) tries--; // blunking er ikke feil, så det koster ikke et forsøk
    await thumb(px, py, why, ok && test === lookedAt && !seer.prov && !seer.here().length); if (paused) await paused; if (run0 !== calRun) return [];
  }
  if (ok && ms < 2000 && test === lookedAt) seer.add(got, px, py);
  if (!ok) got = keep ? kept : []; got.ok = ok; return got;
}
const span = (a, k) => { const v = a.map(f => f[k]).sort((p, q) => p - q); return v[Math.floor(v.length * .9)] - v[Math.floor(v.length * .1)]; };
const movedHead = got => { const g = got.map(f => ray(geo(f))), o = seer.off(), on = g.filter(q => Math.abs(q[0] - o[0]) < 11 && Math.abs(q[1] - o[1] - innerHeight / CMP / 2) < 16).length; return on < g.length * .7 ? false : span(got, 12) > .05 || span(got, 13) > .05 || span(got, 15) > .08 || span(got, 16) > .08 ? true : 'nikk'; };
async function pursue(x0, y0, x1, y1, ms, run) { // prikken glir, øynene følger: tett måling
  live = true; for (let tries = 0; tries < 3; tries++) {
    putDot(x0, y0, tx('follow')); dot.classList.add('small'); dot.style.display = 'block'; simT = window.__simAway || { x: x0, y: y0 };
    await wait(700); if (paused) await paused; if (run !== calRun) return [];
    let n = 0, seen = 0, brk = false; const mis = {}; const b0 = blk.n; const got = [], t0 = performance.now(), at = t => { const q = Math.max(0, Math.min(1, t / ms)); return [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q]; };
    sink = (f, now) => { const t = now - t0; n++; if (f && !bk.shut && !bk.cover) seen++; else { const k = !f ? 'ansikt' : bk.cover ? 'dekket' : 'lukket'; mis[k] = (mis[k] || 0) + 1; } if (f && !closed(f) && bk.ok && t > 350 && t < ms) got.push([f.slice(), ...at(t - 110)]); }; // øynene ligger ca. 0,1 s bak
    while (performance.now() - t0 < ms && run === calRun) { if (paused) { brk = true; break; } const t = performance.now() - t0, [x, y] = at(t), g = at(t - 110); dot.style.left = x + 'px'; dot.style.top = y + 'px'; simT = window.__simAway || { x: g[0], y: g[1] }; await wait(16); }
    sink = null; if (brk) { await paused; tries--; } if (run !== calRun) return []; if (brk) continue;
    // fulgte øynene prikken hele veien? Glatter litt og sammenligner blikkets vei med prikkens
    const k = x0 === x1 ? 1 : 0, r = got.map(q => ray(geo(q[0]))[k]), sm = r.map((_, i) => median(r.slice(Math.max(0, i - 3), i + 4)));
    const why = seen < n * .6 || got.length < 12 ? Object.keys(mis).sort((a, b) => mis[b] - mis[a])[0] || 'kamera' : blk.n - b0 > ms / 1100 ? 'bl' : pearson(sm, got.map(q => q[1 + k])) > (k ? .65 : .5) ? '' : 'glid', ok = !why; if (ok) tell('bra');
    await thumb(x1, y1, ok ? '' : explain(why, got[0]?.[0])); if (paused) await paused; if (run !== calRun) return []; if (ok) return got;
  }
  return [];
}
async function calibrate() {
  const run = ++calRun, base = baseOf(), full = !base; showOv(stopX());
  const X = [], xs = [], ys = [], grp = [], kind = [], pose = [], lum = [], cenR = []; resetSeen(); tal = {}; whys = {}; let ps = 0, lostN = 0; const W = innerWidth, H = innerHeight; let g = 0;
  // Snitt av noen bilder på rad: mindre kamerastøy i det modellen lærer av
  const add = (list, k, id = () => 0, blk = BLK) => {
    const g0 = g; let top = 0;
    for (let i = 0; i < list.length; i += blk) { const b = list.slice(i, i + blk); if (b.length < blk / 2 && i) break; const m = j => b.reduce((a, q) => a + q[j], 0) / b.length, u = id(m(2)); X.push(b[0][0].map((_, j) => +(b.reduce((a, q) => a + q[0][j], 0) / b.length).toFixed(4))); xs.push(m(1)); ys.push(m(2)); grp.push(g0 + u); kind.push(k); pose.push(ps); top = Math.max(top, u); }
    g = g0 + top + 1;
  };
  partI = 0; partN = full ? 12 : 4; const total = CAL.length + (full ? CAL2.length + 4 * POSE.length : 0); let nr = 0, hit = 0;
  // En prikk Pace ikke så at du så på, brukes ikke. Den kommer én gang til på slutten av delen.
  const dots = async (pts, first) => {
    const Q = pts.map(p => [...p, 0]); let row = 0;
    while (Q.length) {
      const [x, y, re] = Q.shift(); if (!re) nr++; const got = await look(x * W, y * H, tx('look') + ' · ' + nr + '/' + total, 1200); if (run !== calRun) return;
      if (!got.length) { row++; if (!re) Q.push([x, y, 1]); if (row >= 2) { if (++lostN > 3) { calRun++; position(topWhy('few')); return; } row = 0; if (first) seer.reset(W, H); else seer.pose(); await part('lost', run, null, null, lastWhy); if (run !== calRun) return; } continue; }
      row = 0; hit++; lum.push(brightness()); if (first) cenR.push([12, 13, 14, 15, 16, 17].map(j => median(got.map(f => f[j])))); add(got.map(f => [f, x * W, y * H]), 'd');
    }
  };
  const sweep = async (x0, y0, x1, y1, ms, blk) => { const got = await pursue(x0 * W, y0 * H, x1 * W, y1 * H, ms, run); if (run === calRun && got.length) add(got, 's', y => Math.floor(y / H * 4), blk); };
  const stop = () => run !== calRun;
  await part('dots', run); if (stop()) return; await dots(CAL, true); if (stop()) return;
  await part('glide', run); if (stop()) return;
  await sweep(.3, .1, .3, .92, 7000); if (stop()) return; await sweep(.7, .92, .7, .1, 7000); if (stop()) return;
  if (full) {
    await part('line', run); if (stop()) return;
    for (const y of [.12, .27, .42, .57, .72, .87]) { await sweep(.08, y, .92, y, 3200, 10); if (stop()) return; }
    const c0 = [0, 1, 2, 3, 4, 5].map(j => median(cenR.map(c => c[j]))), cm = f => Math.abs(f[17]) * 10, d0 = Math.abs(c0[5]) * 10, rol = f => Math.round(Math.abs(f[14] - c0[2]) * 57.3), dist = m => f => fill(tx('stDist'), { d: Math.round(cm(f)), m: Math.round(d0 + m) });
    for (const [k, h, c, st] of [['near', { d: 39 }, f => cm(f) < d0 - 5, dist(-8)], ['far', { d: 57 }, f => cm(f) > d0 + 5, dist(8)], ['tilt', { ty: 4, p: -.1 }, f => (c0[4] - f[16]) * 10 > 1.8 || Math.abs(f[12] - c0[0]) > .1], ['side', { tx: 5, y: -.1, r: .2 }, f => rol(f) >= 8, f => fill(tx('stRoll'), { d: rol(f) })]]) { Object.assign(simHead, h); ps++; seer.pose(); await part(k, run, c, st); if (stop()) return; await dots(POSE); Object.assign(simHead, SH0); if (stop()) return; }
    ps = 0; seer.pose(); await part('back', run, f => rol(f) < 6 && Math.abs(cm(f) - d0) < 6, f => fill(tx('stBack'), { d: Math.round(cm(f)), m: Math.round(d0), r: rol(f) })); if (stop()) return;
    // Samme blikkpunkt mens hodet beveger seg: lærer modellen å skille hode og øyne
    for (const [x, y, k] of [[.5, .3, 'nod'], [.5, .7, 'turn']]) { await part(k, run); if (stop()) return; const got = await look(x * W, y * H, tx(k), 4500, movedHead); if (stop()) return; if (got.length) add(got.map(f => [f, x * W, y * H]), 'h'); }
    await part('more', run); if (stop()) return;
    await dots(CAL2); if (stop()) return;
  }
  if (hit < total * .85 || X.length < 30) { dot.style.display = msg.style.display = 'none'; position(topWhy('few')); return; }
  msg.style.display = 'block'; dot.style.display = 'none'; msg.textContent = tx('calc'); msg.style.top = '45%'; live = false; ov.classList.add('busy'); await wait(60);
  const cnt = {}; grp.forEach(v => cnt[v] = (cnt[v] || 0) + 1);
  const D = { X, x: xs, y: ys, w: grp.map((v, i) => (kind[i] === 'h' ? 2 : 1) / cnt[v]) };
  // Målinger fra før blir med videre: fra en annen stilling, eller fra forrige øyetest hvis den var god
  const prev = full ? loadM(mode()) : base, take = prev && (base || (prev.full && prev.v >= 13 && prev.err / A.lineH() < 1.6)) ? prev.D.X.length : 0, every = Math.max(1, Math.ceil(take / (base ? 200 : 110)));
  for (let i = 0; i < take; i += every) { D.X.push(prev.D.X[i]); D.x.push(prev.D.x[i]); D.y.push(prev.D.y[i]); D.w.push(prev.D.w[i] * every * (base ? .4 : .25)); grp.push(-1); kind.push('b'); pose.push(0); }
  const cand = await learn(D, grp, kind, pose, H, { pause: () => wait(0), stop }); if (!cand) return;
  const strip = c => { const { score, ...o } = c; return o; };
  const m0 = train(D, cand[0]), res = X.map((r, i) => Math.abs(predict1(m0, r)[1] - ys[i])), lim = 4 * 1.4826 * median(res) + .03 * H, ok = X.map((_, i) => i).filter(i => res[i] < lim);
  const Df = { X: ok.map(i => X[i]), x: ok.map(i => Math.round(xs[i])), y: ok.map(i => Math.round(ys[i])), w: ok.map(i => +D.w[i].toFixed(3)) };
  // Tre forslag: med geometri, uten (metoden før v12), og snittet av dem. Sjekken til slutt avgjør hvilket som treffer deg best.
  const mk = cf => build({ D: Df, cf: cf.map(strip), ox: 0, oy: 0, sy: 1 }), cO = cand.filter(c => !c.geo).slice(0, 3), alt = [cand.slice(0, 3), cO, [...cand.filter(c => c.geo).slice(0, 2), ...cO.slice(0, 2)]].map(mk);
  let M = alt[0]; const O = alt[1];
  alt[0].open = median(ok.filter(i => kind[i] !== 'b').map(i => (X[i][4] + X[i][5]) / 2));
  // Treffsikkerhet på nye punkter
  ov.classList.remove('busy');
  await part('check', run); if (stop()) return;
  // Bare helt tydelig feil blikk avvises her. Står målingen der etter tre forsøk, teller den med, så tallet ikke pyntes på.
  const near = (got, px, py) => { const p = got.map(f => predict(alt[2], f)); return Math.abs(median(p.map(q => q[1])) - py) < .3 * H && Math.abs(median(p.map(q => q[0])) - px) < .7 * W; };
  const vr = [], val = full ? VAL : VAL.slice(0, 7), pts = [], at = (m, q) => { const p = q.got.map(f => predict(m, f)); return [median(p.map(v => v[0])), median(p.map(v => v[1])), q.px, q.py]; };
  for (let i = 0; i < val.length; i++) {
    const px = val[i][0] * W, py = val[i][1] * H, got = await look(px, py, tx('lookV') + ' · ' + (i + 1) + '/' + val.length, 900, near, true);
    if (stop()) return; if (got.length >= 5) { pts.push({ got, px, py }); vr.push(...got); }
  }
  dot.style.display = 'none'; msg.style.display = 'none'; let bad = pts.length < 5; const pp = [];
  if (!bad) {
    setRef(vr);
    // Samme måling i en ny stilling, uten å stille inn på nytt først: det er slik det blir i sofaen
    const c0 = PR.map(j => median(vr.map(f => f[j]))); Object.assign(simHead, { d: 55, r: .12, tx: 2, ty: 1.5 });
    await part('check2', run, f => PR.some((j, i) => Math.abs(f[j] - c0[i]) > [.08, .08, .07, .25, .25, .4][i])); if (stop()) return;
    for (const [i, [x, y]] of [[.4, .2], [.65, .4], [.3, .55], [.6, .75], [.5, .3]].entries()) { const got = await look(x * W, y * H, tx('lookV') + ' · ' + (i + 1) + '/5', 900, near, true); if (stop()) return; if (got.length >= 5) pp.push({ got, px: x * W, py: y * H }); }
    dot.style.display = msg.style.display = 'none'; Object.assign(simHead, SH0);
  }
  // ærlig mål: hvert punkt sjekkes med justering laget av de ANDRE punktene
  const off = vs => { const o = median(vs.map(v => v[3] - v[1])); return y => y + o; }, lin = vs => { const [q, o] = line(vs.map(v => v[1]), vs.map(v => v[3])); return y => q * y + o; };
  const loo = (V, f) => V.reduce((a, v, i) => a + Math.abs(f(V.filter((_, k) => k !== i))(v[1]) - v[3]), 0) / V.length;
  if (!bad) {
    for (const m of alt) { // små hodebevegelser under lesing gjør bommen litt større enn i testen, derfor 1,3
      const v = pts.map(q => at(m, q)), e0 = loo(v, off), e1 = loo(v, lin); m.ox = median(v.map(q => q[2] - q[0])); m.err = 1.3 * Math.min(e0, e1);
      if (e1 < e0 * .85) [m.sy, m.oy] = line(v.map(q => q[1]), v.map(q => q[3])); else { m.oy = median(v.map(q => q[3] - q[1])); m.err = 1.3 * e0; }
      m.errX = 1.3 * median(v.map(q => Math.abs(q[0] + m.ox - q[2])));
      if (pp.length > 2) m.errP = 1.3 * pp.reduce((a, q) => a + Math.abs(at(m, q)[1] - q.py), 0) / pp.length;
    }
    const sc = m => m.err + .5 * (m.errP || 0); M = [...alt].sort((a, b) => sc(a) - sc(b))[0]; M.old = O.err; M.oldP = O.errP; M.alt = alt.map(m => [m.err, m.errP || 0].map(Math.round));
  } else M.err = 999;
  M.open = alt[0].open; M.mode = mode(); M.full = full; M.v = 14; M.tal = { ...tal };
  const wid = j => 10 * (Math.max(...cenR.map(c => c[j])) - Math.min(...cenR.map(c => c[j])));
  M.info = { light: median(lum), dist: 10 * Math.abs(median(cenR.map(c => c[5]))), head: Math.max(wid(3), wid(4)) };
  M.w0 = W; M.trust = .6; model = M; saveM(); try { navigator.storage?.persist?.()?.catch(() => {}); } catch (e) {} resetFilters();
  result();
}
function resetFilters() { fx = new OneEuro(0.5, 0.004); fy = new OneEuro(0.5, 0.004); gs = null; hist = []; LT = null; pos = null; buf = []; }
const bc = document.createElement('canvas'); bc.width = 16; bc.height = 12;
function brightness() { // snittlys midt i bildet, 0–255
  if (SIM) return window.__simLight ?? 130;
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
    chk(d5 >= 25 && d5 <= 60, c.dist, fill(d5 > 60 ? c.distFar : d5 < 25 ? c.distNear : c.distOk, { d: d5 })) +
    chk(I.head < 2.5, c.head, I.head < 2.5 ? c.headOk : fill(c.headMove, { d: Math.round(I.head) }));
  const bad = qi === 3, short = !model.full, known = A.st.tested && A.store.get('res', null), b = (id, k, alt, o) => '<button class="btn' + (alt ? ' alt' : '') + '" id="' + id + '">' + esc(o ? fill(tx(k), o) : tx(k)) + '</button>';
  const acts = view ? b('eyeCont', 'cont') + b('calRedo', 'redo', 1) :
    (bad ? b('calRedo', 'redo') : '') + (short ? b('eyeRead', 'readGo', bad) : known ? b('go3', 'use2', bad) + (bad ? '' : b('eyeRead', 'readNow', 1)) : b('go2', 'next2', bad)) + (bad ? '' : b('calRedo', 'redo', 1));
  showOv((model.full ? tag('tag1') : '') + '<h1>' + esc(tx('resH')) + '</h1><div class="accBig">± ' + n1(ln) + ' ' + esc(tx('lines')) + '</div><p class="lead">' + esc(fill(tx('resWhat'), { n: n1(ln), cm }) + (model.errP ? ' ' + fill(tx('poseErr'), { n: n1(model.errP / A.lineH()) }) : '')) + '</p>' +
    '<div class="accPic" aria-hidden="true"><s style="top:' + (86 - z - 8) + 'px;height:' + (2 * z + 16) + 'px"></s>' + bars + '</div><p class="cap">' + esc(tx('pic')) + '</p>' +
    '<div class="accSc" aria-hidden="true"><u style="left:' + pos + '%"></u>' + tx('scale').map((t, i) => '<span' + (i === qi ? ' class="me"' : '') + '>' + esc(t) + '</span>').join('') + '</div>' +
    '<div class="good"><h3>' + esc(tx('qH')) + '</h3><p style="margin:0 0 8px">' + esc(tx('q')[qi][1]) + '</p><p style="margin:0;color:var(--soft);font-size:15px">' + esc(tx('bestP')) + '</p></div>' +
    '<h3 style="margin:0 0 4px;font-size:17px">' + esc(tx('chkH')) + '</h3><ul class="qs" style="font-size:15px;margin-bottom:22px">' + checks + '</ul>' + (known && !short && !view ? '<p class="lead">' + esc(fill(tx('known'), { w: Math.round(A.store.get('res').final || A.st.wpm) })) + '</p>' : '') + (view || bad ? '' : dotRow() + '<p class="lead">' + esc(tx('savedP')) + '</p>') + '<div class="acts">' + acts + b('calCopy', 'copy', 1) + '</div>');
}

/* ---------------- test 2: lesefart (bruker lesetesten i Pace) ---------------- */
let speed2 = null;
function test2() { hideOv(); E.flow = r => { E.flow = null; speed2 = r; test3(); }; A.openTest(); }

/* ---------------- 3 prikker: rask justering ---------------- */
async function quick(run, card = true) {
  showOv(stopX()); if (card) { partI = partN = 0; await part('quick', run); if (run !== calRun) return false; } const pr = [], ref = [], W = innerWidth, H = innerHeight;
  whys = {}; resetSeen(); // modellen kjenner øynene, så her holder det å sjekke at blikket flytter seg som prikken
  const moved = (got, px, py) => { const v = median(got.map(f => predict(model, f)[1])); return Math.abs(v - py) < .45 * H && pr.every(p => (v - p[1]) / (py - p[2]) > .3 && (v - p[1]) / (py - p[2]) < 2.2); };
  for (const y of [.2, .5, .8]) {
    const got = await look(W / 2, y * H, tx('adj'), 800, moved, false, 7000); if (run !== calRun) return false;
    if (got.length >= 6) { const p = got.map(f => predict(model, f)); pr.push([median(p.map(q => q[0])), median(p.map(q => q[1])), y * H]); ref.push(...got); }
  }
  dot.style.display = msg.style.display = 'none';
  if (pr.length < 2) return null;
  let s = 1; if (pr.length === 3) { s = line(pr.map(p => p[1]), pr.map(p => p[2]))[0]; s = 1 + .5 * (Math.max(.8, Math.min(1.25, s)) - 1); }
  shift(s, pr.reduce((a, p) => a + p[2] - s * p[1], 0) / pr.length); model.ox += W / 2 - median(pr.map(p => p[0]));
  quickPts = pr.map(p => [s * p[1] + pr.reduce((a, q) => a + q[2] - s * q[1], 0) / pr.length, p[2]]);
  setRef(ref);
  saveM(); resetFilters(); return true;
}
let quickPts = [], posRef = null, movedSince = 0; const PR = [12, 13, 14, 15, 16, 17], PL = [.1, .1, .08, .25, .25, .3];
const setRef = fs => { posRef = PR.map(j => median(fs.map(f => f[j]))); movedSince = 0; };
function shift(s, o) { model.sy *= s; model.oy = model.oy * s + o; }
async function adjust() {
  menu.classList.remove('on'); const was = A.st.playing, run = ++calRun; A.setPlaying(false);
  const ok = await quick(run); if (run !== calRun) return; hideOv(); A.toast(ok ? tx('adjDone') : topWhy('adjFail')); if (was) A.setPlaying(true);
}

/* ---------------- test 3: les med øynene ---------------- */
// Mark 4,35–41, World English Bible (fri bruk)
const T3 = 'On that day, when evening had come, he said to them, “Let’s go over to the other side.” Leaving the multitude, they took him with them, even as he was, in the boat. Other small boats were also with him. A big wind storm arose, and the waves beat into the boat, so much that the boat was already filled. He himself was in the stern, asleep on the cushion, and they woke him up, and told him, “Teacher, don’t you care that we are dying?” He awoke, and rebuked the wind, and said to the sea, “Peace! Be still!” The wind ceased, and there was a great calm.';
function test3(err) {
  showOv(tag('tag3') + '<h1>' + esc(tx('t3H')) + '</h1><p class="lead">' + esc(tx('t3P')) + '</p>' + (err ? '<p class="warn">' + esc(err) + '</p>' : '') + '<p>' + esc(tx('t3Why')) + '</p><div class="acts"><button class="btn" id="t3Go">' + esc(tx('t3Go')) + '</button><button class="btn alt" id="eyeCancel">' + esc(tx('cancel')) + '</button></div>');
}
let t3 = null;
async function runT3() {
  const run = ++calRun; await quick(run, false); if (run !== calRun) return;
  showOv('<div id="rdBox"><p id="rdTop">' + esc(tx('rdTop')) + '</p><div id="rdTxt">' + esc(T3) + '</div><div style="display:flex;gap:10px"><button class="btn" id="rdDone">' + esc(tx('done')) + '</button><button class="btn alt" id="rdPause">' + esc(tx('pause')) + '</button></div></div>' + stopX().slice(pauseX().length));
  live = false;
  const el = $('rdTxt'); let fs = 19; while (el.offsetHeight > innerHeight - 215 && fs > 13) el.style.fontSize = (--fs) + 'px';
  const t0 = performance.now(), smp = []; t3 = { t0, smp, n: 0, on: 0, no: 0, tries: t3?.again ? t3.tries + 1 : 0 };
  sink = (f, now) => { if (t3.pz) return; t3.n++; if (!f) t3.no++; if (f && !closed(f) && !outside(f)) t3.on++; if (f && !closed(f) && bk.ok) smp.push([(now - t3.t0) / 1000, predict(model, f)[1]]); };
}
// Ren regning, så den kan testes for seg
function analyse(smp, top, h, lh, T, err) {
  const s = []; for (let a = 0; a < T; a += .4) { const w = smp.filter(q => q[0] >= a && q[0] < a + .4).map(q => q[1]); if (w.length > 2) s.push([a + .2, median(w)]); }
  if (s.length < 12) return { r: 0, Te: T, back: null, s: 1, o: 0 };
  const ex = s.map(q => top + lh / 2 + (h - lh) * q[0] / T);
  // regn blikk ut fra tekst (ikke omvendt), ellers ser støy ut som feil skala
  const [k0, o0] = line(ex, s.map(q => q[1])); let k = k0 > .3 ? 1 / k0 : 1, o = k0 > .3 ? -o0 / k0 : 0;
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
  const a = analyse(t3.smp, b.top, b.height, lh, Math.max(1, T), model.err), saw = t3.on > .6 * t3.n && a.r > .35 && T > 11;
  A.okMark(saw); if (!saw && t3.tries < 2) { t3.again = true; const w = explain(T <= 11 ? 'fort' : t3.on > .6 * t3.n ? 'linjer' : t3.no > .3 * t3.n ? 'ansikt' : 'vekk'); test3(w[0] + '. ' + w[1]); return; } t3.again = false;
  const [n, h] = A.cost(T3), sv = speed2 || (A.st.tested ? A.store.get('res', null) : null);
  // Lesingen finjusterer øyestyringen, men bare hvis de tre prikkene ikke blir dårligere
  if (a.r > .7 && quickPts.length) { const e = f => quickPts.reduce((q, p) => q + Math.abs(f(p[0]) - p[1]), 0) / quickPts.length, ks = 1 + .5 * (a.s - 1), mid = innerHeight / 2, ko = .5 * (a.s * mid + a.o - mid) + mid - ks * mid; if (e(y => ks * y + ko) < e(y => y) + 4) { shift(ks, ko); a.tuned = true; } }
  const hx = sv ? sv.hx : .6, ew = Math.max(70, Math.min(450, (n + h * hx) * 60 / a.Te)), base = sv ? sv.base : ew, memF = sv ? sv.memF : .95, avg = (base + ew) / 2;
  model.trust = Math.max(.25, Math.min(1, (a.r - .35) / .5)); saveM();
  A.st.hx = hx; A.st.wpm = Math.max(60, avg * memF * .9); A.st.tested = true; A.store.set('eyeBase', A.st.wpm); A.save(); A.st.p = 0; A.render(); resetFilters();
  const d = ew / base, sec = Math.round(a.Te), cmp = !sv ? tx('r3NoCmp') : fill(tx('r3Cmp')[d > 1.12 ? 1 : d < .89 ? 2 : 0], { b: Math.round(base) }), fo = tx('fol').find(q => a.r < q[0]);
  showOv(tag('tag3') + '<h1>' + esc(tx('r3H')) + '</h1>' + rx('± ' + n1(model.err / A.lineH()), tx('rEye'), fill(tx('rEyeP'), { n: n1(model.err / A.lineH()) })) + rx(Math.round(ew), tx('r3Speed'), fill(tx('r3SpeedP'), { t: sec + ' s', n }) + cmp) +
    '<div class="rx wide"><b>' + esc(fo[1]) + '</b><div><h3>' + esc(tx('r3Fol')) + '</h3><p>' + esc(fo[2]) + '</p></div></div>' +
    rx(a.back == null ? '–' : a.back, tx('r3Back'), a.back == null ? tx('backNo') : tx('back')[a.back === 0 ? 0 : a.back < 4 ? 1 : 2]) +
    rx(Math.round(A.st.wpm), tx('r3Set'), fill(tx('r3SetP'), { a: Math.round(avg), m: memF.toFixed(2).replace('.', A.st.lang === 'no' ? ',' : '.') })) +
    '<div class="good"><p style="margin:0">' + esc(tx('r3End')) + '</p></div><div class="acts"><button class="btn" id="eyeRead">' + esc(tx('readGo')) + '</button><button class="btn alt" id="go3">' + esc(tx('redo3')) + '</button></div>');
  lastA = a;
}
let lastA = null;

/* ---------------- linjesporing ---------------- */
let LT = null, ltKey = '', pos = null, buf = [], ltAt = 0;
function textLines() { // hvor hver linje ligger, i tekstens egne koordinater
  const rt = A.read.getBoundingClientRect(), top = A.top(), lh = A.lineH(), out = [];
  A.read.querySelectorAll('.v').forEach(v => { const g = document.createRange(); g.selectNodeContents(v); for (const q of g.getClientRects()) { if (q.width < 3) continue; const y = q.top + q.height / 2 - rt.top + top, l = out.find(o => Math.abs(o.y - y) < lh * .55); if (l) { l.x0 = Math.min(l.x0, q.left); l.x1 = Math.max(l.x1, q.right); if (q.height > l.h) { l.y = y; l.h = q.height; } } else out.push({ y, h: q.height, x0: q.left, x1: q.right }); } });
  return out.sort((a, b) => a.y - b.y);
}
function track(now) {
  buf.push([raw.x, raw.y]); if (now - ltAt < 100) return;
  const dt = Math.min(.5, (now - ltAt) / 1000), key = [A.st.ch, A.st.tr, mode(), innerWidth, $('text').offsetHeight].join();
  if (key !== ltKey || !LT) { ltKey = key; const L = textLines(); if (L.length < 3) { LT = null; return; } LT = new LineTracker(L, { lh: A.lineH(), errY: model.err, errX: model.errX || model.err }); pos = null; }
  ltAt = now; const r = A.read.getBoundingClientRect(), top = A.top(), x = median(buf.map(q => q[0])), y = median(buf.map(q => q[1])) - r.top + top; buf = [];
  const o = LT.step(x, y, LT.n / Math.max(5, A.secs()) * fv, dt, top, top + r.height);
  pos = o && { ...o, at: now };
}
const tracked = () => pos && pos.sure > .45 && performance.now() - pos.at < 700;

/* ---------------- styring av farten ---------------- */
// Teksten følger øynene: (1) farten øynene går nedover i teksten, (2) hvor på skjermen du leser.
let gs = null, hist = [], fv = 1, onFor = 0, lastTop = null;
E.speed = (dt, tv) => {
  const r = A.read.getBoundingClientRect(), H = r.height, walk = mode() === 'walk', tr = (model?.trust ?? .6) * (walk ? .7 : 1); onFor += dt; // går du, skjelver bildet mer: litt roligere styring
  const ramp = Math.min(1, .8 + onFor * .2 / 15);
  if (!gaze || !model) return tv * ramp;
  const top = A.top(), good = tracked(), y = good ? pos.y - top : gaze.y - r.top, now = performance.now() / 1000;
  gs = gs == null ? y : gs + (y - gs) * Math.min(1, dt / (good ? .7 : walk ? 1.8 : 1));
  if (lastTop != null && Math.abs(top - lastTop) > 60) { hist = []; LT?.reset(); } lastTop = top; // du scrollet selv
  if (!hist.length || now - hist[hist.length - 1][0] > .25) { hist.push([now, top + y]); while (now - hist[0][0] > (good ? 11 : 16)) hist.shift(); }
  if (now - hist[0][0] > (good ? 5 : 9) && hist.length > (good ? 14 : 20)) { const [v] = line(hist.map(q => q[0] - now), hist.map(q => q[1])); fv += (Math.max(.5, Math.min(2.2, v / tv)) - fv) * Math.min(1, dt / (good ? (v > tv * fv ? 5 : 7) : 14)) * (good ? 1 : tr); }
  const goal = A.lineY() + .08 * H, dead = good ? .05 * H : Math.max(.07 * H, Math.min(.16 * H, model.err * .6));
  let e = gs - goal; e = Math.abs(e) < dead ? 0 : (e - Math.sign(e) * dead) / H;
  const cor = e > 0 ? (good ? Math.min(1.2, e * 4) : Math.min(.6, e * 2.2) * tr) : Math.max(-1, e * 5.5) * Math.max(.9, tr);
  const base = A.store.get('eyeBase', A.st.wpm); // lær farten sakte, så den blir riktig også uten øynene
  A.st.wpm = Math.max(base * .65, Math.min(base * 1.35, A.st.wpm * (1 + (fv - 1) * dt * .01)));
  return tv * ramp * Math.max(0, Math.min(good ? 2.8 : 1.8, fv * (1 + cor)));
};
E.feat = () => feat; E.debug = () => ({ pos, by: LT?.by, fv, gs, trust: model?.trust, a: lastA });
let fAvg = null; // snitt av noen bilder, så ett rart bilde ikke stopper teksten
function holdLogic(now) {
  if (feat) fAvg = fAvg ? fAvg.map((v, i) => v + (feat[i] - v) * .3) : feat.slice(0, 21);
  const r = A.read.getBoundingClientRect();
  let reason = ''; const mg = Math.min(120, model?.err || 0);
  if (now - faceAt > 900) reason = 'noface';
  else if (closed(feat)) reason = 'closed';
  else if (outside(fAvg)) reason = 'away';
  else if (gaze && (gaze.y < r.top - 90 - mg || gaze.y > r.bottom + 90 + mg || gaze.x < -120 - mg || gaze.x > innerWidth + 120 + mg)) reason = 'away';
  // Byttet stilling? Da finner linjesporingen ut den nye skjevheten selv, ut fra linja du var på. Du får bare beskjed hvis det ikke går.
  if (posRef && fAvg && feat && PR.some((j, i) => Math.abs(fAvg[j] - posRef[i]) > PL[i] * (mode() === 'sit' ? 1 : 1.5))) { posRef = PR.map(j => fAvg[j]); LT?.loosen(); if (!movedSince) movedSince = now; }
  if (movedSince && now - movedSince > 3000 && tracked()) movedSince = 0;
  if (reason) { goodSince = 0; if (!badSince) badSince = now; }
  else { badSince = 0; if (!goodSince) goodSince = now; }
  const limit = reason === 'closed' ? 1300 : reason === 'away' ? (mode() === 'walk' ? 700 : 1500) : mode() === 'walk' ? 500 : 900;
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
  const mv = !E.hold && movedSince && performance.now() - movedSince > 9000;
  const k = mv ? 'chipMoved' : !E.hold ? 'chipOn' : holdReason === 'closed' ? 'chipClosed' : holdReason === 'noface' ? 'chipNoFace' : 'chipAway';
  const t = tx(k);
  if (t !== chipTxt || force) { chipTxt = t; chip.querySelector('span').textContent = t; chip.setAttribute('aria-label', t); chip.className = 'on' + (k === 'chipOn' ? ' mini' : '') + (E.hold ? (holdReason === 'noface' ? ' bad' : ' warn') : mv ? ' warn' : ''); }
}
function drawGaze() {
  if (!showDot || !gaze) { gDot.style.display = 'none'; return; }
  gDot.style.display = 'block'; const L = tracked() && LT.lines[pos.line], y = L ? L.y - A.top() + A.read.getBoundingClientRect().top + A.lineH() * .1 : gaze.y, x = L ? Math.max(L.x0, Math.min(L.x1, gaze.x + LT.bx)) : gaze.x;
  gDot.classList.toggle('dim', !L); // svak ring: Pace er usikker
  gDot.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
}
function drawMenu() {
  menu.innerHTML = '<button data-a="adj">' + esc(tx('mAdj')) + '</button><button data-a="res">' + esc(tx('mRes')) + '</button><button data-a="dot">' + esc(showDot ? tx('mDotOff') : tx('mDot')) + '</button><button data-a="redo">' + esc(tx('redo')) + '</button><button data-a="off">' + esc(tx('mOff')) + '</button>';
}

/* ---------------- hold skjermen våken ---------------- */
let wl = null;
async function wake(on) { try { if (on && !wl) { wl = await navigator.wakeLock?.request('screen'); wl?.addEventListener('release', () => wl = null); } else if (!on) { await wl?.release(); wl = null; } } catch (e) { wl = null; } }

/* ---------------- på/av ---------------- */
function turnOn() {
  hideOv(); E.on = true; E.hold = false; onFor = 0; fv = 1; resetFilters(); $('rw').classList.add('eye'); btn.setAttribute('aria-pressed', 'true'); setLabels(); updChip(true); wake(true);
  A.setPlaying(true);
}
function turnOff(quiet) {
  const was = E.on; E.on = false; E.hold = false; $('rw').classList.remove('eye'); menu.classList.remove('on'); chip.classList.remove('on'); gDot.style.display = 'none';
  btn.setAttribute('aria-pressed', 'false'); setLabels(); stopCam(); wake(false); A.save(); if (was && quiet !== true) A.toast(tx('off'));
}
async function resumeSaved() { // har tatt testene før: start kamera, 3 prikker, så les
  const run = ++calRun; A.setPlaying(false);
  showOv('<h1>' + esc(tx('btn')) + '</h1><p class="lead">' + esc(tx('loading')) + '</p>');
  try { await startCam(); await loadLm(); } catch (e) { const k = stream ? 'loadErr' : 'camErr'; stopCam(); if (run === calRun) welcome(tx(k)); return; }
  if (run !== calRun) { stopCam(); return; }
  const ok = await quick(run); if (run !== calRun) return;
  if (!ok) { stopCam(); welcome(topWhy('quickFail')); return; }
  turnOn();
}

btn.addEventListener('click', () => {
  A.closeMenu();
  if (E.on) { turnOff(); return; }
  startEye();
});
function drawTst() { tstE.innerHTML = EYE_SVG + '<span>' + esc(tx(loadM(mode()) ? 'redo' : 'first')) + '</span>'; }
$('menuBtn').addEventListener('click', drawTst);
// Så du på teksten i lesetesten? Bare når kameraet er på og øynene er kjent
let wt = null; E.watch = on => { if (on === 'pause') { if (wt) wt.off = !wt.off; return null; } if (on) { wt = running && model ? { n: 0, on: 0, t0: performance.now() + 1200, sh: 0 } : null; if (wt) sink = (f, now) => { if (f && bk.ok) wt.sh = now; if (wt.off || now < wt.t0 || (f && !bk.ok && now - wt.sh < 450)) return; // vanlige blunk teller verken for eller imot
    wt.n++; if (f && !closed(f) && !outside(f)) wt.on++; }; return null; } if (!wt) return null; sink = null; const r = wt.n > 20 ? wt.on / wt.n : null; wt = null; return r; };
function startEye() { useMode(); if (usable()) resumeSaved(); else if (baseOf()) { intro(); begin(); } else intro(); }
E.modeChanged = () => { if (E.on) { turnOff(true); startEye(); } };
ov.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) { if ($('rdPause')) $('rdPause').click(); else if (!e.target.closest('#partBox')) pauseNow(); return; } // trykk hvor som helst: pause
  if (b.id === 'calPause') pauseNow();
  else if (b.id === 'eyeStart') begin();
  else if (b.id === 'eyeNow') resumeSaved();
  else if (b.id === 'eyeRedo') intro();
  else if (b.id === 'eyeCancel' || b.id === 'calStop') { calRun++; sink = null; E.flow = null; hideOv(); if (E.on && b.id === 'calStop' && model) return; if (E.on) turnOff(); else stopCam(); }
  else if (b.id === 'calGo') calibrate();
  else if (b.id === 'calRedo') position();
  else if (b.id === 'calCopy') { const I = model.info, lh = A.lineH(); navigator.clipboard?.writeText(['Pace', mode(), 'ny ' + (model.err / lh).toFixed(2), 'gammel ' + (model.old / lh).toFixed(2), 'ny stilling ' + (model.errP ? (model.errP / lh).toFixed(2) + ' (gammel ' + (model.oldP / lh).toFixed(2) + ')' : '-'), 'linjer', 'bortover ' + Math.round(model.errX || 0) + ' px', 'lys ' + Math.round(I.light), 'avstand ' + Math.round(I.dist), 'hode ' + I.head.toFixed(1), 'skala ' + model.sy.toFixed(2), 'rader ' + model.D.X.length, 'v' + (model.v || 12), Object.entries(model.tal || {}).map(([k, v]) => k + ' ' + v).join(', '), JSON.stringify(model.cf), innerWidth + 'x' + innerHeight, cam.videoWidth + 'x' + cam.videoHeight, 'fart ' + Math.round(A.st.wpm)].join(' | ')).then(() => A.toast(tx('copied')), () => {}); }
  else if (b.id === 'eyeRead') turnOn();
  else if (b.id === 'go2') test2();
  else if (b.id === 'go3') test3();
  else if (b.id === 't3Go') runT3();
  else if (b.id === 'rdPause') { // teksten skjules, så tiden er rettferdig
    const on = !t3.pz, x = $('rdTxt'); if (on) t3.pz = performance.now(); else { t3.t0 += performance.now() - t3.pz; t3.pz = 0; }
    x.style.visibility = on ? 'hidden' : ''; $('rdDone').disabled = on; b.textContent = tx(on ? 'resume' : 'pause'); $('rdTop').textContent = tx(on ? 'pauseP2' : 'rdTop'); }
  else if (b.id === 'rdDone') endT3();
  else if (b.id === 'eyeCont') { hideOv(); A.setPlaying(true); }
});
ov.addEventListener('change', e => { if (e.target.id === 'dotOpt') { showDot = e.target.checked; A.store.set('eyeDot', showDot); drawGaze(); } });
chip.addEventListener('click', e => { e.stopPropagation(); drawMenu(); menu.classList.toggle('on'); });
menu.addEventListener('click', e => {
  e.stopPropagation();
  const a = e.target.closest('button')?.dataset.a; if (!a) return;
  menu.classList.remove('on');
  if (a === 'adj') adjust();
  else if (a === 'res') { A.setPlaying(false); result(true); }
  else if (a === 'dot') { showDot = !showDot; A.store.set('eyeDot', showDot); drawGaze(); }
  else if (a === 'redo') retake();
  else if (a === 'off') turnOff();
});
document.addEventListener('click', e => { if (!e.target.closest('#eyeMenu,#eyeChip')) menu.classList.remove('on'); });
document.addEventListener('visibilitychange', () => { if (!E.on) return; if (document.hidden) { E.hold = true; holdReason = 'away'; } else { wake(true); if (!SIM) cam.play().catch(() => {}); } });

useMode(); drawTst();
E.start = startEye; E.banner = () => tx('banner'); A.renderBanner();
if (usable()) welcome(); // testen er tatt før: rett til lesing
else if (!A.store.get('eyeBase', 0) && !baseOf()) intro(); // første gang: rett til én tydelig startknapp
// testkrok
if (SIM) window.__eyeSim = { set: (x, y) => simT = { x, y }, get line() { return LT; }, head: h => Object.assign(simHead, h), closed: v => simClosed = v, face: v => simFace = v, get model() { return model; }, predict: f => predict(model, f), simFeatures, get gaze() { return gaze; }, E, analyse, headOf: () => simHead };
