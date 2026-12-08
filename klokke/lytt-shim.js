/* Nattklokke + Catholic Faith-lytting.
   Denne filen lager de små hjelperne som lyttemotoren i Catholic Faith (../faith/listen.js og library.js) trenger,
   og laster så motoren. Bare på telefon (PC får ren klokke). Test på PC: legg til ?lytt=1 i adressen. */
var LY_ON = /[?&]lytt=1/.test(location.search) || matchMedia('(hover: none) and (pointer: coarse)').matches;
const FAITH = '../faith/';
const WORKER_URL = 'https://catholic-faith-ai.williammonsen08.workers.dev';
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v } catch (e) { return d } }, set(k, v) { try { localStorage.setItem(k, v) } catch (e) {} } };
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
function mk(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e }
let lang = 'no';
const today = new Date(), dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 864e5);
const GUIDES = [];
const KV = { db: null,
  open() { return this.db ? Promise.resolve(this.db) : new Promise((res, rej) => { const r = indexedDB.open('cf_kv', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { this.db = r.result; res(r.result) }; r.onerror = () => rej(r.error) }) },
  async get(k) { try { const d = await this.open(); return await new Promise(res => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(undefined) }) } catch (e) { return undefined } },
  async set(k, v) { try { const d = await this.open(); return await new Promise(res => { const q = d.transaction('kv', 'readwrite').objectStore('kv').put(v, k); q.onsuccess = () => res(); q.onerror = () => res() }) } catch (e) {} }
};
const fnv = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) } return (h >>> 0).toString(36) + str.length };
/* Bibelen (Douay-Rheims, engelsk) hentes fra Catholic Faith */
let BIDX = null; const BCACHE = {};
const bname = b => lang === 'no' ? b.no : b.en;
const ABBR = "1Mos 2Mos 3Mos 4Mos 5Mos Jos Dom Rut 1Sam 2Sam 1Kong 2Kong 1Krøn 2Krøn Esra Neh Tob Jdt Est Job Sal Ordsp Fork Høys Visd Sir Jes Jer Klag Bar Esek Dan Hos Joel Am Ob Jona Mi Nah Hab Sef Hag Sak Mal 1Makk 2Makk Matt Mark Luk Joh ApG Rom 1Kor 2Kor Gal Ef Fil Kol 1Tess 2Tess 1Tim 2Tim Tit Filem Hebr Jak 1Pet 2Pet 1Joh 2Joh 3Joh Jud Åp".split(' ');
const norm = s => s.toLowerCase().replace(/[\s.]/g, '');
function findBook(name) { const n = norm(name); let i = ABBR.findIndex(a => norm(a) === n); if (i >= 0) return i + 1; const b = BIDX && BIDX.find(b => norm(b.no) === n || norm(b.en) === n); return b ? b.id : 0 }
async function loadBookT(tr, id) { const k = 'drc' + id; if (BCACHE[k]) return { data: BCACHE[k], tr: 'drc' }; const r = await fetch(FAITH + 'bible/' + id + '.json'); if (!r.ok) throw new Error('x'); BCACHE[k] = await r.json(); return { data: BCACHE[k], tr: 'drc' } }
async function passage(id, ch, v1, v2) { const D = await loadBookT('drc', id); return { vs: (D.data[ch - 1] || []).slice(v1 - 1, v2).filter(Boolean), tr: 'drc' } }
function toast(msg) { const h = document.getElementById('hint'); if (!h) return; h.textContent = msg; h.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => h.classList.remove('show'), 2600) }

if (LY_ON) {
  document.documentElement.classList.add('ly-phone');
  fetch(FAITH + 'bible/index.json').then(r => r.json()).then(j => { BIDX = j }).catch(() => {});
  const V = '20261208c';
  [FAITH + 'plan.js', FAITH + 'listen.js', FAITH + 'library.js', 'lytt.js'].forEach(src => {
    const s = document.createElement('script'); s.src = src + '?v=' + V; s.async = false; document.head.appendChild(s);
  });
}
