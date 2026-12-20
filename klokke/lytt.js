/* Nattklokke: lytteboksen (som Spotify-boksen på låseskjermen).
   Bruker lyttemotoren fra Catholic Faith (TTS, MUS, libStart osv.), men med egen, mørk og rolig visning. */

/* Catholic Faith sine egne skjermer trengs ikke her: vi tegner vår egen boks */
function showMini() {}
function buildPlayer() {}
function openPlayer() {}
function closePlayer() {}
function renderListen() {}
function buildMusicPanel() { try { lyPaintSheet() } catch (e) {} }
function uiTick() {
  try { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = TTS.playing ? 'playing' : 'paused' } catch (e) {}
  if (LYS.pauseWhenReady && TTS.playing) { LYS.pauseWhenReady = false; pauseTTS(); return }
  const it = TTS.item;
  if (it && it.id !== LYS.cur) { if (LYS.cur && !LYS.skipPush) { LYS.hist.push(LYS.cur); if (LYS.hist.length > 40) LYS.hist.shift() } LYS.skipPush = false; LYS.cur = it.id; LYS.needNext = false }
  lyPaint();
}
function setMedia() {
  try {
    if (!('mediaSession' in navigator) || !TTS.item) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: TTS.item.title, artist: 'Catholic Faith', album: TTS.item.sub, artwork: [{ src: FAITH + 'assets/jesus.webp', sizes: '512x512', type: 'image/webp' }] });
    const h = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f) } catch (e) {} };
    h('play', lyPlay); h('pause', pauseTTS); h('seekbackward', () => skip(-15)); h('seekforward', () => skip(15));
    h('nexttrack', lyNext); h('previoustrack', lyPrev);
    h('seekto', d => { if (d && isFinite(d.seekTime) && curDur() > 0) seekFrac(d.seekTime / curDur()) });
  } catch (e) {}
}

/* «Stopp etter denne historien» i sov-timeren */
const _lyFinish = finishItem;
finishItem = function () {
  if (LYS.stopAtEnd) {
    LYS.stopAtEnd = false; lyTimerOff();
    try { if (TTS.item && TTS.item.lib) { libMarkHeard(TTS.item.id); libExtend() } } catch (e) {}
    TTS.playing = false; mPause(); LYS.needNext = true; saveResume(true); lyPaint(); return;
  }
  _lyFinish();
};

const LYS = { open: store.get('nk_ly_open', '0') === '1', hist: [], cur: null, skipPush: false, needNext: false, drag: false, timerEnd: 0, stopAtEnd: false, sheet: false };
const IC = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4.2" height="14" rx="1.2" fill="currentColor"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2" fill="currentColor"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><rect x="4.5" y="6" width="2.4" height="12" rx="1" fill="currentColor"/><path d="M19 6.8v10.4a.8.8 0 0 1-1.25.66L9.9 12.66a.8.8 0 0 1 0-1.32l7.85-5.2A.8.8 0 0 1 19 6.8z" fill="currentColor"/></svg>',
  next: '<svg viewBox="0 0 24 24"><rect x="17.1" y="6" width="2.4" height="12" rx="1" fill="currentColor"/><path d="M5 6.8v10.4a.8.8 0 0 0 1.25.66l7.85-5.2a.8.8 0 0 0 0-1.32L6.25 6.14A.8.8 0 0 0 5 6.8z" fill="currentColor"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.2 3.8v3.4h3.4"/><text x="12" y="15.2" font-size="7" text-anchor="middle" fill="currentColor" stroke="none" font-family="Helvetica Neue,Arial" font-weight="600">15</text></svg>',
  fwd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.8 3.8v3.4h-3.4"/><text x="12" y="15.2" font-size="7" text-anchor="middle" fill="currentColor" stroke="none" font-family="Helvetica Neue,Arial" font-weight="600">15</text></svg>',
  phones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.2" y="14" width="4.3" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4.3" height="6.5" rx="1.6"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
};

/* ---------- Bygg boksen ---------- */
const lyBtn = mk('button', 'ly-ui ly-toggle'); lyBtn.type = 'button'; lyBtn.setAttribute('aria-label', 'Lytting av/på'); lyBtn.innerHTML = IC.phones;
const ly = mk('div', 'ly-ui ly-box'); ly.setAttribute('role', 'region'); ly.setAttribute('aria-label', 'Lytting');
ly.innerHTML = `
  <div class="ly-head">
    <div class="ly-meta"><div class="ly-kind" id="lyKind">Catholic Faith</div><div class="ly-title" id="lyTitle">Uendelig lytting</div></div>
    <button class="ly-ic sm" id="lyMore" type="button" aria-label="Innstillinger">${IC.more}</button>
  </div>
  <div class="ly-tl">
    <input type="range" id="lySeek" min="0" max="1000" value="0" aria-label="Spol">
    <div class="ly-times"><span id="lyCur">0:00</span><span id="lyTimer"></span><span id="lyDur">0:00</span></div>
  </div>
  <div class="ly-ctl">
    <button class="ly-ic" id="lyPrev" type="button" aria-label="Forrige">${IC.prev}</button>
    <button class="ly-ic" id="lyBack" type="button" aria-label="15 sekunder tilbake">${IC.back}</button>
    <button class="ly-ic big" id="lyPlay" type="button" aria-label="Spill/pause">${IC.play}</button>
    <button class="ly-ic" id="lyFwd" type="button" aria-label="15 sekunder fram">${IC.fwd}</button>
    <button class="ly-ic" id="lyNext" type="button" aria-label="Neste">${IC.next}</button>
  </div>`;
const sh = mk('div', 'ly-ui ly-sheet'); sh.innerHTML = '<div class="ly-sheet-in" id="lySheetIn"></div>';
const lyDock = mk('div', 'ly-ui ly-dock'); lyDock.append(ly, lyBtn);
document.body.append(lyDock, sh);
/* kategori-raden legges inn mellom tittelen og spolelinja */
const lyCats = mk('div', 'ly-cats'); lyCats.setAttribute('role', 'tablist'); lyCats.setAttribute('aria-label', 'Velg type historier');
ly.insertBefore(lyCats, ly.querySelector('.ly-tl'));

/* ---------- Kategorier (Willy 2026-12-20): velg hva slags historier ----------
   Bare i klokka: Catholic Faith blander som før. Samme historie-id-er, så alt som er hørt og laget før gjelder fortsatt. */
const LY_CATS = [
  { id: 'all', name: 'Alt blandet', kind: 'Alt blandet · Bibelen, helgener og kirken' },
  { id: 'hist', name: 'Kirkehistorie', kind: 'Kirkehistorie · fra starten til nå' },
  { id: 'bible', name: 'Bibelen', kind: 'Bibelhistorier · fra 1. Mosebok til Johannes\' åpenbaring' },
  { id: 'gosp', name: 'Evangeliene', kind: 'Evangeliene · livet til Jesus' },
  { id: 'saint', name: 'Helgener', kind: 'Helgener · fra apostlene til i dag' },
  { id: 'ot', name: 'Gamle testamente', kind: 'Gamle testamente · i rekkefølge' },
  { id: 'faith', name: 'Troen og bønn', kind: 'Troen og bønn · forklart enkelt' }
];
/* kirkehistorie i tidsrekkefølge (samme emnetekster som i Catholic Faith, så historiene er de samme) */
const LY_HIST = ["Pentecost and the birth of the Church", "The persecution under Nero", "The catacombs of Rome", "The early Church in Africa",
  "Constantine and the Edict of Milan", "The Holy Land and its holy places", "The Council of Nicaea and the Creed", "The Desert Fathers",
  "How the Bible was gathered into one book", "The Council of Chalcedon", "The fall of Rome and the monks who kept learning alive",
  "Saint Benedict's Rule and the monasteries", "The story of Gregorian chant", "Icons and the iconoclasm controversy", "Eucharistic miracles: Lanciano",
  "How Christianity came to Norway", "The Battle of Stiklestad", "Nidaros Cathedral and the pilgrims", "The Great Schism of 1054",
  "The Crusades, told honestly", "The great cathedrals of the Middle Ages", "The story of Santiago de Compostela", "The first universities",
  "The Franciscan and Dominican friars", "The story of the Christmas crib", "The story of the Rosary", "The Avignon popes and the Western Schism",
  "The Black Death and the Church", "The Shroud of Turin, what we know and do not know", "The history of the Stations of the Cross",
  "The Swiss Guard", "Saint Peter's Basilica", "The Reformation", "Our Lady of Guadalupe", "The Church in Norway after the Reformation",
  "The Jesuits and the missions", "The Council of Trent", "The Battle of Lepanto and the Rosary", "The Church in Japan and the hidden Christians",
  "The French Revolution and the Church", "Lourdes and the apparitions of 1858", "The First Vatican Council", "The Church in Tanzania and East Africa",
  "Fatima and the miracle of the sun", "Faith and science: the Big Bang priest Georges Lemaître", "The story of the Divine Mercy devotion",
  "The Church during the Second World War", "The Second Vatican Council", "Pope John Paul II and the fall of communism", "World Youth Day",
  "How popes are elected"];
const lyById = new Map(LIB.map(e => [e.id, e]));
function lyBibleKey(ref) {   // «Matt 5:1-16» → tall som sorterer i bibelrekkefølge
  const m = /^(.+?)\s+(\d+):(\d+)/.exec(ref); if (!m) return 1e9;
  const b = ABBR.indexOf(m[1]); return (b < 0 ? 999 : b) * 1e6 + (+m[2]) * 1e3 + (+m[3]);
}
const LY_POOLS = (() => {
  const B = LIB.filter(e => e.k === 'b').sort((a, b) => lyBibleKey(a.ref) - lyBibleKey(b.ref));
  const mat = ABBR.indexOf('Matt'), joh = ABBR.indexOf('Joh');
  const bk = e => ABBR.indexOf(e.ref.split(' ')[0]);
  const hist = LY_HIST.map(t => lyById.get(libIdT('h', t))).filter(Boolean), hs = new Set(hist.map(e => e.id));
  return {
    all: LIB, hist, bible: B,
    gosp: B.filter(e => bk(e) >= mat && bk(e) <= joh),
    ot: B.filter(e => bk(e) >= 0 && bk(e) < mat),
    saint: LIB_SAINTS.map(t => lyById.get(libIdT('s', t))).filter(Boolean),
    faith: LIB.filter(e => e.k === 'h' && !hs.has(e.id))
  };
})();
LYS.cat = LY_POOLS[store.get('nk_ly_cat', 'all')] ? store.get('nk_ly_cat', 'all') : 'all';
const lyCat = () => LY_CATS.find(c => c.id === LYS.cat) || LY_CATS[0];
const lyPool = () => LY_POOLS[LYS.cat] || LIB;
const lyInCat = id => LYS.cat === 'all' || lyPool().some(e => e.id === id);
/* køen følger valgt kategori. Har han hørt alle i en kategori, spilles de på nytt fra starten */
libQueue = function (n) {
  const h = new Set(libHeard()), P = lyPool(); let L = P.filter(e => !h.has(e.id));
  if (!L.length && LYS.cat !== 'all') L = P;
  return L.slice(0, n || 30).map(libItem);
};
libLeft = function () { const h = new Set(libHeard()); return lyPool().filter(e => !h.has(e.id)).length };
libExtend = function () {
  if (!TTS.item || !TTS.item.lib) return;
  if (TTS.qi < TTS.queue.length - 4) return;
  const have = new Set(TTS.queue.map(x => x.id)), h = new Set(libHeard());
  lyPool().filter(e => !have.has(e.id) && !h.has(e.id)).slice(0, 20).forEach(e => TTS.queue.push(libItem(e)));
};
libStart = function () {
  let q = libQueue(30);
  if (!q.length) { if (!confirm(LIBT[lang].resetQ)) return; store.set('cf_lib_heard', '[]'); clearTimeout(libSyncSoon.t); libSync(true); q = libQueue(30) }
  const rs = jget('cf_resume', null); const at = rs && q[0] && rs.id === q[0].id ? rs.f : 0;
  startItem(q[0], q, at);
};
function lySetCat(id) {
  if (!LY_POOLS[id]) return;
  const same = id === LYS.cat; LYS.cat = id; store.set('nk_ly_cat', id); lyPaintCats();
  const it = TTS.item;
  if (it && it.lib && lyInCat(it.id)) {
    // historien som går passer: behold den, men resten av køen blir fra den nye kategorien
    if (!same) { TTS.queue = [it, ...libQueue(30).filter(x => x.id !== it.id)]; TTS.qi = 0 }
    if (!TTS.playing && !TTS.loading) lyPlay();
  } else {
    // ny kategori: start første historie med en gang (trykket er nok til at lyden får lov å starte)
    const q = libQueue(30); if (!q.length) return;
    LYS.needNext = false; startItem(q[0], q, 0);
  }
  lyPaint(); lyPaintSheet();
}
/* «Kirkehistorie · 3 av 51», så han ser hvor i rekka han er */
function lyItemKind(it) {
  if (LYS.cat === 'all' || !it.lib) return it.sub;
  const P = lyPool(), i = P.findIndex(e => e.id === it.id);
  if (i < 0) return it.sub;
  return lyCat().name + ' · ' + (i + 1) + ' av ' + P.length + (it.lib.ref ? ' · ' + it.lib.ref : '');
}
function lyPaintCats() {
  lyCats.innerHTML = '';
  LY_CATS.forEach(c => {
    const b = mk('button', c.id === LYS.cat ? 'on' : '', c.name); b.type = 'button'; b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', c.id === LYS.cat ? 'true' : 'false'); b.onclick = () => lySetCat(c.id); lyCats.appendChild(b);
  });
  const on = lyCats.querySelector('.on'); if (on) requestAnimationFrame(() => { try { on.scrollIntoView({ inline: 'nearest', block: 'nearest' }) } catch (e) {} });
}

/* ---------- Handlinger ---------- */
function lyPlay() {
  LYS.pauseWhenReady = false;
  if (LYS.needNext && TTS.item) { LYS.needNext = false; if (TTS.queue[TTS.qi + 1]) { goNext(false); return } }
  if (TTS.item) { if (!TTS.loading) resumeTTS(); return }
  libStart();
}
function lyToggle() { if (TTS.loading) return; TTS.playing ? pauseTTS() : lyPlay() }
function lyNext() {
  if (!TTS.item) { libStart(); return }
  try { if (TTS.item.lib) { libMarkHeard(TTS.item.id); libExtend() } } catch (e) {}
  if (TTS.queue[TTS.qi + 1]) goNext(false);
}
function lyPrev() {
  if (!TTS.item) return;
  if (curPos() > 6 || !LYS.hist.length) { seekFrac(0); return }
  const id = LYS.hist.pop(); const it = libById(id); if (!it) { seekFrac(0); return }
  const rest = TTS.queue.slice(TTS.qi).filter(x => x.id !== id);
  LYS.skipPush = true; startItem(it, [it, ...rest], 0);
}
function lySetOpen(on) {
  LYS.open = on; store.set('nk_ly_open', on ? '1' : '0');
  document.documentElement.classList.toggle('ly-open', on);
  if (!on) { if (TTS.playing) pauseTTS(); lyTimerOff(); lySheet(false) }
  lyPaint();
}
/* Knappen reagerer med en gang fingeren slippes (ikke vente på «click», som iPhone av og til dropper),
   og har stor usynlig trykkflate. click er reserve (tastatur), men teller ikke dobbelt. */
let lyBtnDown = false, lyBtnAt = 0;
lyBtn.addEventListener('pointerdown', e => { lyBtnDown = true; lyBtn.classList.add('press') });
lyBtn.addEventListener('pointerup', e => {
  lyBtn.classList.remove('press'); if (!lyBtnDown) return; lyBtnDown = false;
  lyBtnAt = Date.now(); lySetOpen(!LYS.open);
});
['pointercancel', 'pointerleave'].forEach(t => lyBtn.addEventListener(t, () => { lyBtnDown = false; lyBtn.classList.remove('press') }));
lyBtn.addEventListener('click', () => { if (Date.now() - lyBtnAt < 800) return; lySetOpen(!LYS.open) });
$('#lyPlay').onclick = lyToggle;
$('#lyNext').onclick = lyNext;
$('#lyPrev').onclick = lyPrev;
$('#lyBack').onclick = () => skip(-15);
$('#lyFwd').onclick = () => skip(15);
$('#lyMore').onclick = () => lySheet(!LYS.sheet);
const seek = $('#lySeek');
seek.addEventListener('input', () => { LYS.drag = true; $('#lyCur').textContent = fmtT(seek.value / 1000 * curDur()); seek.style.setProperty('--p', seek.value / 10 + '%') });
seek.addEventListener('change', () => { seekFrac(seek.value / 1000); setTimeout(() => { LYS.drag = false }, 350) });
seek.addEventListener('pointerup', () => setTimeout(() => { LYS.drag = false }, 350));
sh.addEventListener('click', e => { if (e.target === sh) lySheet(false) });

/* ---------- Sov-timer ---------- */
let lyTimerInt = null;
function lyTimerOff() { LYS.timerEnd = 0; LYS.stopAtEnd = false; clearInterval(lyTimerInt); lyTimerInt = null; lyPaint() }
function lyTimerSet(min) {
  lyTimerOff();
  if (min === 'end') { LYS.stopAtEnd = true }
  else if (min > 0) {
    LYS.timerEnd = Date.now() + min * 60000;
    lyTimerInt = setInterval(() => { if (Date.now() >= LYS.timerEnd) { lyTimerOff(); if (TTS.playing) pauseTTS(); else if (TTS.loading) LYS.pauseWhenReady = true } else lyPaint() }, 1000);
  }
  lyPaint(); lyPaintSheet();
}
function lyTimerText() {
  if (LYS.stopAtEnd) return 'Stopper etter denne';
  if (!LYS.timerEnd) return '';
  const s = Math.max(0, Math.round((LYS.timerEnd - Date.now()) / 1000));
  return 'Sover om ' + (s >= 60 ? Math.ceil(s / 60) + ' min' : s + ' s');
}

/* ---------- Tegn boksen ---------- */
function lyPaint() {
  document.documentElement.classList.toggle('ly-open', LYS.open);
  lyBtn.classList.toggle('on', LYS.open);
  const it = TTS.item, play = $('#lyPlay');
  play.innerHTML = TTS.loading ? '<span class="ly-spin"></span>' : (TTS.playing ? IC.pause : IC.play);
  play.classList.toggle('loading', !!TTS.loading);
  ly.classList.toggle('playing', !!TTS.playing);
  if (!it) {
    const left = libLeft(), rs = jget('cf_resume', null), q0 = libQueue(1)[0];
    const resume = rs && q0 && rs.id === q0.id && rs.f > 0.02 ? libTitles()[rs.id] || q0.title : '';
    $('#lyKind').textContent = resume ? 'Fortsett der du slapp' : lyCat().kind;
    $('#lyTitle').textContent = resume || (left ? 'Trykk play for en ny historie' : (LYS.cat === 'all' ? 'Du har hørt alle historiene' : 'Hørt alle her. Trykk play for å høre dem igjen'));
    $('#lyCur').textContent = '0:00'; $('#lyDur').textContent = '0:00'; seek.value = 0; seek.style.setProperty('--p', '0%');
  } else {
    $('#lyKind').textContent = TTS.loading ? 'Lager historien …' : lyItemKind(it);
    $('#lyTitle').textContent = it.title;
    if (!LYS.drag) {
      const fr = curFrac(); seek.value = Math.round(fr * 1000); seek.style.setProperty('--p', fr * 100 + '%');
      $('#lyCur').textContent = fmtT(curPos()); $('#lyDur').textContent = (TTS.mode === 'audio' ? '' : '≈') + fmtT(curDur());
    }
  }
  $('#lyTimer').textContent = lyTimerText();
  $('#lyPrev').disabled = !it; $('#lyBack').disabled = !it || TTS.loading; $('#lyFwd').disabled = !it || TTS.loading;
}

/* ---------- Innstillinger (sov-timer og bakgrunnsmusikk) ---------- */
function lySheet(on) { LYS.sheet = on; sh.classList.toggle('show', on); if (on) lyPaintSheet() }
function lyPaintSheet() {
  if (!LYS.sheet) return;
  const box = $('#lySheetIn'); box.innerHTML = '';
  const top = mk('div', 'ly-sh-top'); top.appendChild(mk('b', '', 'Lytting'));
  const x = mk('button', 'ly-ic sm'); x.type = 'button'; x.innerHTML = IC.close; x.setAttribute('aria-label', 'Lukk'); x.onclick = () => lySheet(false); top.appendChild(x); box.appendChild(top);

  // sov-timer
  box.appendChild(mk('div', 'ly-sh-h', 'Sov-timer'));
  const chips = mk('div', 'ly-chips');
  const cur = LYS.stopAtEnd ? 'end' : (LYS.timerEnd ? 'on' : 0);
  [[0, 'Av'], [15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '60 min'], ['end', 'Etter denne']].forEach(([v, l]) => {
    const b = mk('button', (v === cur || (cur === 'on' && v === LYS.lastMin)) ? 'on' : '', l); b.type = 'button';
    b.onclick = () => { LYS.lastMin = v; lyTimerSet(v) }; chips.appendChild(b);
  });
  box.appendChild(chips);
  if (lyTimerText()) box.appendChild(mk('div', 'ly-note', lyTimerText() + '.'));

  // bakgrunnsmusikk
  const mh = mk('div', 'ly-sh-h row'); mh.appendChild(mk('span', '', 'Bakgrunnsmusikk'));
  const sw = mk('button', 'ly-sw' + (MUS.on ? ' on' : '')); sw.type = 'button'; sw.setAttribute('aria-label', 'Musikk av/på');
  sw.onclick = () => { MUS.on = !MUS.on; MUS.save(); if (!remixCurrent()) { if (MUS.on && TTS.playing) MUS.start(); else MUS.stop() } lyPaintSheet() };
  mh.appendChild(sw); box.appendChild(mh);
  if (MUS.on) {
    const pick = v => { MUS.sel = v; store.set('cf_msel_user', '1'); MUS.save(); if (!remixCurrent()) { if (TTS.playing && MUS.on) { MUS.stop(); MUS.start() } } lyPaintSheet() };
    const list = mk('div', 'ly-mlist');
    const row = (id, name, own) => {
      const r = mk('div', 'ly-mrow' + (MUS.sel === id ? ' on' : ''));
      const nm = mk('button', 'nm', name); nm.type = 'button'; nm.onclick = () => pick(id); r.appendChild(nm);
      if (own) { const d = mk('button', 'del', '✕'); d.type = 'button'; d.setAttribute('aria-label', 'Fjern'); d.onclick = () => { if (confirm('Fjerne «' + name + '» fra klokka?')) MUS.remove(id) }; r.appendChild(d) }
      return r;
    };
    list.appendChild(row('ambient', 'Rolig ambient', false));
    MUS.tracks.forEach(t => list.appendChild(row(t.id, t.name, true)));
    if (MUS.tracks.length > 1) list.appendChild(row('shuffle', 'Tilfeldig', false));
    box.appendChild(list);
    const v = mk('label', 'ly-vol'); v.appendChild(mk('span', '', 'Volum'));
    const rg = mk('input'); rg.type = 'range'; rg.min = '0'; rg.max = '0.6'; rg.step = '0.02'; rg.value = MUS.vol;
    rg.oninput = () => { MUS.setVol(+rg.value); rg.style.setProperty('--p', (+rg.value / 0.6 * 100) + '%') }; rg.onchange = () => remixCurrent();
    rg.style.setProperty('--p', (MUS.vol / 0.6 * 100) + '%'); v.appendChild(rg); box.appendChild(v);
    const add = mk('label', 'ly-add', '+ Legg til egen musikk'); const fi = mk('input'); fi.type = 'file'; fi.accept = 'audio/*,video/*'; fi.multiple = true; fi.hidden = true;
    fi.onchange = () => { if (fi.files.length) MUS.add([...fi.files]).then(lyPaintSheet) }; add.appendChild(fi); box.appendChild(add);
  }

  // historiene
  box.appendChild(mk('div', 'ly-sh-h', 'Hva vil du høre?'));
  const cc = mk('div', 'ly-chips');
  LY_CATS.forEach(c => { const b = mk('button', c.id === LYS.cat ? 'on' : '', c.name); b.type = 'button'; b.onclick = () => lySetCat(c.id); cc.appendChild(b) });
  box.appendChild(cc);
  const left = libLeft(), tot = lyPool().length;
  box.appendChild(mk('div', 'ly-note', lyCat().kind + '. ' + left + ' av ' + tot + ' er nye. Engelsk AI-stemme, samme som i Catholic Faith.'));
}

/* ---------- Start ---------- */
MUS.load().then(() => { lyPaint() }).catch(() => {});
lyPaintCats();
lyPaint();
