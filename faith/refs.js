/* Catholic Faith: felles leser for bibelhenvisninger (brukes av appen og av serveren).
   Forstår norske og engelske boknavn/forkortelser, «Joh 3:16», «John 3,16», «1 Cor 13:4-7», «Ps 23», «Rom 8:28, 31», «Joh 3:16; 4:1» osv.
   Nummerering: standard (hebraisk) som i NKJV/ESV/BSB, f.eks. Sal 23 = Herren er min hyrde. */
(function(G){
const ABBR="1Mos 2Mos 3Mos 4Mos 5Mos Jos Dom Rut 1Sam 2Sam 1Kong 2Kong 1Krøn 2Krøn Esra Neh Tob Jdt Est Job Sal Ordsp Fork Høys Visd Sir Jes Jer Klag Bar Esek Dan Hos Joel Am Ob Jona Mi Nah Hab Sef Hag Sak Mal 1Makk 2Makk Matt Mark Luk Joh ApG Rom 1Kor 2Kor Gal Ef Fil Kol 1Tess 2Tess 1Tim 2Tim Tit Filem Hebr Jak 1Pet 2Pet 1Joh 2Joh 3Joh Jud Åp".split(' ');
const COUNTS=[[31,25,24,26,32,22,24,22,29,32,32,20,18,24,21,16,27,33,38,18,34,24,20,67,34,35,46,22,35,43,55,32,20,31,29,43,36,30,23,23,57,38,34,34,28,34,31,22,33,26],[22,25,22,31,23,30,25,32,35,29,10,51,22,31,27,36,16,27,25,26,36,31,33,18,40,37,21,43,46,38,18,35,23,35,35,38,29,31,43,38],[17,16,17,35,19,30,38,36,24,20,47,8,59,57,33,34,16,30,37,27,24,33,44,23,55,46,34],[54,34,51,49,31,27,89,26,23,36,35,16,34,45,41,50,13,32,22,30,35,41,30,25,18,65,23,31,40,17,54,42,56,29,34,13],[46,37,29,49,33,25,26,20,29,22,32,32,18,29,23,22,20,22,21,20,23,30,25,22,19,19,26,68,29,20,30,52,29,12],[18,24,17,25,16,27,26,35,27,43,23,24,33,15,63,10,18,28,51,9,45,34,16,33],[36,23,31,24,32,40,25,35,57,18,40,15,25,20,20,31,13,31,30,48,25],[22,23,18,22],[28,36,21,22,12,21,17,22,27,27,15,25,23,52,35,23,58,30,24,43,15,23,29,23,44,25,12,25,11,31,13],[27,32,39,12,25,23,29,18,13,19,27,31,39,33,37,23,29,33,43,26,22,51,39,25],[53,46,28,34,18,38,51,66,28,29,43,33,34,31,34,34,24,46,21,43,29,54],[18,25,27,44,27,33,20,29,37,36,21,21,25,29,38,20,41,37,37,21,26,20,37,20,30],[54,55,24,43,26,81,40,40,44,14,47,40,14,17,29,43,27,17,19,8,30,19,32,31,31,32,34,21,30],[17,18,17,22,14,42,22,18,31,19,23,16,22,15,19,14,19,34,11,37,20,12,21,27,28,23,9,27,36,27,21,33,25,33,27,23],[11,70,13,24,17,22,28,36,15,44],[11,20,32,23,19,19,73,18,38,39,36,47,31],[25,23,25,23,28,22,20,24,12,13,21,22,23,17],[16,28,15,17,29,21,32,36,19,23,23,20,31,19,15,31],[22,23,15,47,14,14,10,17,32,14,12,6,18,19,19,24],[22,13,26,21,27,30,21,22,35,22,20,25,28,22,35,23,16,21,29,29,34,30,17,25,6,14,23,28,25,31,40,22,33,37,16,33,24,41,35,28,34,17],[6,12,8,8,12,10,17,9,20,18,7,8,6,7,5,11,15,50,14,9,13,31,6,10,22,12,14,9,11,12,24,11,22,22,28,12,40,22,13,17,13,11,5,26,17,11,9,14,20,23,19,9,6,7,23,13,11,11,17,12,8,12,11,10,13,20,7,35,36,5,24,20,28,23,10,12,20,72,13,19,16,8,18,12,13,17,7,18,52,17,16,15,5,23,11,13,12,9,9,5,8,28,22,35,45,48,43,13,31,7,10,10,9,8,18,19,2,29,176,7,8,9,4,8,5,6,5,6,8,8,3,18,3,3,21,26,9,8,24,13,10,7,12,15,21,10,20,14,9,6],[33,22,35,27,23,35,27,36,18,32,31,28,25,35,33,33,28,24,29,30,31,29,35,34,28,28,27,28,27,33,31],[18,26,22,17,20,12,30,17,18,20,10,14],[17,17,11,16,17,13,13,14],[16,25,19,20,24,27,30,21,19,21,27,27,19,31,19,29,21,25,22],[40,23,34,36,18,37,40,22,25,34,36,19,32,27,22,31,32,33,30,33,31,33,38,47,36,29,33,30,35,27,42,28,33,31,26,28,34,39,41,32,28,26,37,27,31,23,31,28,19,31,38],[31,22,26,6,30,13,25,22,21,34,16,6,22,32,9,14,14,7,25,6,17,25,18,23,12,21,13,29,24,33,9,20,24,17,10,22,38,22,8,31,29,25,28,28,26,13,15,22,26,11,23,15,12,17,13,12,21,14,21,22,11,12,19,12,25,24],[19,37,25,31,31,30,34,22,26,25,23,17,27,22,21,21,27,23,15,18,14,30,40,10,38,24,22,17,32,24,40,44,26,22,19,32,21,28,18,16,18,22,13,30,5,28,7,47,39,46,64,34],[22,22,66,22,22],[22,35,38,37,9,73],[28,10,27,17,17,14,27,18,11,22,25,28,23,23,8,63,24,32,14,49,32,31,49,27,17,21,36,26,21,26,18,32,33,31,15,38,28,23,29,49,26,20,27,31,25,24,23,35],[21,49,100,37,31,28,28,27,27,21,45,13,65,42],[11,24,5,19,15,11,16,14,17,15,12,14,16,10],[20,32,21],[15,16,15,13,27,15,17,14,15],[21],[17,11,10,11],[16,13,12,13,15,16,20],[15,13,19],[17,20,19],[18,15,20],[15,24],[21,13,10,14,11,15,14,23,17,12,17,14,9,21],[14,17,18,6],[67,70,60,61,68,63,50,32,73,89,74,54,54,49,41,24],[36,33,40,50,27,31,42,36,29,38,38,46,26,46,40],[25,23,17,25,48,34,29,34,38,42,30,50,58,36,39,28,27,35,30,34,46,46,39,51,46,75,66,20],[45,28,35,41,43,56,37,39,50,52,33,44,37,72,47,20],[80,52,38,44,39,49,50,56,62,42,54,59,35,35,32,31,37,43,48,47,38,71,56,53],[51,25,36,54,47,72,53,59,41,42,57,50,38,31,27,33,26,40,42,31,25],[26,47,26,37,42,15,60,40,43,48,30,25,52,28,41,40,34,28,41,38,40,30,35,27,27,32,44,31],[32,29,31,25,21,23,25,39,33,21,36,21,14,26,33,27],[31,16,23,21,13,20,40,13,27,33,34,31,13,40,58,24],[24,17,18,18,21,18,16,24,15,18,33,21,14],[24,21,29,31,26,18],[23,22,21,32,33,24],[30,30,21,23],[29,23,25,18],[10,20,13,18,28],[12,17,18],[20,15,16,16,25,21],[18,26,17,22],[16,15,15],[25],[14,18,19,16,14,20,28,13,28,39,40,29,25],[27,26,18,17,20],[25,25,22,19,14],[21,22,18],[10,29,24,21,21],[13],[15],[25],[20,29,22,11,14,17,17,13,21,11,19,18,18,20,8,21,18,24,21,15,27,21]];
const A={
1:"gen ge gn genesis 1mos 1mosebok 1mose",2:"exo ex exod exodus 2mos 2mosebok 2mose",3:"lev le lv leviticus 3mos 3mosebok 3mose",4:"num nu nm numbers 4mos 4mosebok 4mose",
5:"deu deut dt deuteronomy 5mos 5mosebok 5mose",6:"jos josh joshua josva josue",7:"judg jdg jg jdgs judges dom dommerne dommer",8:"rut ruth ru rth",
9:"1sam 1sa 1sm 1samuel 1samuelsbok 1kingdoms",10:"2sam 2sa 2sm 2samuel 2samuelsbok 2kingdoms",11:"1kgs 1ki 1kg 1kin 1kings 1kong 1kongebok 1kongebøker 3kingdoms",12:"2kgs 2ki 2kg 2kin 2kings 2kong 2kongebok 2kongebøker 4kingdoms",
13:"1chr 1ch 1chron 1chronicles 1krøn 1krønikebok 1paralipomenon 1par",14:"2chr 2ch 2chron 2chronicles 2krøn 2krønikebok 2paralipomenon 2par",15:"esr esra ezr ezra",16:"neh ne nehemiah nehemja",
17:"tob tb tobit tobias tobits",18:"jdt jth judith judit",19:"est esth esther ester",20:"job jb",
21:"ps psa psm pss psalm psalms psalmene sal salme salmer salmene salmenesbok sl",22:"prov pro prv pr proverbs ordsp ordspr ordspråk ordspråkene ordsprakene",23:"eccl ecc eccles ecclesiastes qoh qoheleth fork forkynneren predikeren",24:"song sng sos songofsongs songofsolomon canticles canticleofcanticles cant høys høysangen hoysangen",
25:"wis wisd wisdom wisdomofsolomon visd visdom visdommensbok salomosvisdom",26:"sir sirach ecclesiasticus ecclus sirak siraksbok sirachsbok",27:"isa is isaiah jes jesaja",28:"jer je jeremiah jeremia",
29:"lam la lamentations klag klagesangene klagesang",30:"bar baruch baruk",31:"ezek eze ezk ezekiel esek esekiel hesekiel",32:"dan da dn daniel",
33:"hos ho hosea",34:"joel jl",35:"am amos",36:"ob obad oba obadiah obadja",37:"jon jona jonah jnh",38:"mic mi micah mika",39:"nah na nahum",40:"hab habakkuk",
41:"zeph zep zephaniah sef sefanja",42:"hag haggai",43:"zech zec zechariah sak sakarja",44:"mal malachi malaki",
45:"1macc 1mac 1ma 1mak 1makk 1maccabees 1makkabeerbok 1makkabeer",46:"2macc 2mac 2ma 2mak 2makk 2maccabees 2makkabeerbok 2makkabeer",
47:"matt mt mat matthew matteus matt",48:"mark mk mrk mr markus",49:"luk lk luke lukas",50:"joh jn jhn john johannes",51:"acts act ac apg apostlenesgjerninger apostelgjerningene",
52:"rom ro rm romans romerne romerbrevet",53:"1cor 1co 1corinthians 1kor 1korinter 1korinterbrev",54:"2cor 2co 2corinthians 2kor 2korinter 2korinterbrev",55:"gal ga galatians galaterne galaterbrevet",
56:"eph ef ephesians efeserne efeserbrevet",57:"phil php phi philippians fil filipperne filipperbrevet",58:"col kol colossians kolosserne kolosserbrevet",
59:"1thess 1th 1thes 1thessalonians 1tess 1tessalonikerbrev 1tessalonikerne",60:"2thess 2th 2thes 2thessalonians 2tess 2tessalonikerbrev 2tessalonikerne",
61:"1tim 1ti 1timothy 1timoteus 1timoteusbrev",62:"2tim 2ti 2timothy 2timoteus 2timoteusbrev",63:"tit titus",64:"phlm phm philem philemon filem filemon",
65:"heb hebr hebrews hebreerne hebreerbrevet",66:"jas jam jak james jakob jakobsbrev",67:"1pet 1pe 1pt 1peter 1petersbrev",68:"2pet 2pe 2pt 2peter 2petersbrev",
69:"1john 1jn 1jo 1joh 1johannes 1johannesbrev",70:"2john 2jn 2jo 2joh 2johannes 2johannesbrev",71:"3john 3jn 3jo 3joh 3johannes 3johannesbrev",72:"jude jud judas judasbrev",
73:"rev re rv revelation revelations apocalypse apoc åp ap åpenbaringen apenbaringen johannesåpenbaring"};
const MAP={}, ONE=new Set([36,64,70,71,72]);
for(const k in A)A[k].split(' ').forEach(a=>{MAP[a]=+k});
ABBR.forEach((a,i)=>{MAP[nb(a)]=i+1});
function nb(s){ // normaliser boknavn
  s=String(s).toLowerCase().trim().replace(/^(the\s+)?(book|gospel|letter|epistle)\s+(of\s+)?(st\.?\s+|saint\s+)?/,'').replace(/^(første|1st|first)\s+/,'1 ').replace(/^(andre|2nd|second)\s+/,'2 ').replace(/^(tredje|3rd|third)\s+/,'3 ');
  s=s.replace(/^(iii|ii|i)[\s.]+(?=[a-zæøå])/,m=>({iii:'3 ',ii:'2 ',i:'1 '})[m.trim().replace('.','')]);
  s=s.replace(/^according\s+to\s+/,'').replace(/\s+according\s+to\s+.*/,'');
  return s.replace(/[\s.'’]/g,'').replace(/^(\d)\./,'$1');
}
function findBookId(name,extra){
  let n=nb(name); if(!n)return 0; if(MAP[n])return MAP[n];
  if(extra){const e=extra(n); if(e)return e}
  for(const suf of ['evangeliet','sevangeliet','sbrev','brev','sbok','bok','ene','en','s']) if(n.endsWith(suf)&&MAP[n.slice(0,-suf.length)])return MAP[n.slice(0,-suf.length)];
  return 0;
}
const BOOK_RE="((?:[1-3]|i{1,3})?\\.?\\s?[A-Za-zÆØÅæøå][A-Za-zÆØÅæøå.'’]*(?:\\s(?:of\\s)?[A-Za-zÆØÅæøå][A-Za-zÆØÅæøå.'’]*){0,3}?)";
/* parseRef("Joh 3:16-18, 20; 4:1") -> [{id,ch,vs:[[16,18],[20,20]]},{id,ch:4,vs:[[1,1]]}] (vs tom = hele kapitlet) */
function parseRef(raw,extra){
  const out=[]; let id=0;
  const s=String(raw).replace(/[\u2013\u2014\u2012]/g,'-').replace(/\s+/g,' ').replace(/\b(?:vv?\.\s*|vv?(?=\s*\d)\s*|vers(?:es?)?\b\.?\s*)/gi,'').trim();
  for(let part of s.split(/\s*;\s*/)){
    if(!part)continue;
    const m=part.match(new RegExp('^'+BOOK_RE+'\\s*(\\d+.*)$'));
    let rest=part;
    if(m&&findBookId(m[1],extra)){id=findBookId(m[1],extra); rest=m[2]}
    else if(!/^\d/.test(part)||!id) {
      const m2=part.match(/^(.*?)\s*(\d+.*)$/); if(!m2)continue; const b=findBookId(m2[1],extra); if(!b)continue; id=b; rest=m2[2];
    }
    // rest: "3:16-18, 20" | "3,16" | "3" | "3:16-4:2" | "3.16" | "3:16a"
    rest=rest.replace(/(\d)[a-c]\b/g,'$1').replace(/\s*ff?\.?$/,'').trim();
    let cur=null, ch=0;
    const toks=rest.split(/\s*,\s*/);
    // norsk «Joh 3,16» = kapittel 3 vers 16 (bare når det ikke finnes kolon)
    if(!/[:.]/.test(rest)&&toks.length>=2&&/^\d+$/.test(toks[0])){ ch=+toks[0]; cur={id,ch,vs:[]}; out.push(cur); toks.shift(); toks.forEach(t=>{const r=t.match(/^(\d+)(?:\s*-\s*(\d+))?$/); if(r)cur.vs.push([+r[1],+(r[2]||r[1])])}); continue }
    for(const t of toks){
      let r;
      if((r=t.match(/^(\d+)\s*[:.]\s*(\d+)\s*-\s*(\d+)\s*[:.]\s*(\d+)$/))){ cur={id,ch:+r[1],vs:[[+r[2],999]]}; out.push(cur); ch=+r[1]; continue }  // over kapittelgrense: til slutten av kapitlet
      if((r=t.match(/^(\d+)\s*[:.]\s*(\d+)(?:\s*-\s*(\d+))?$/))){ ch=+r[1]; cur={id,ch,vs:[[+r[2],+(r[3]||r[2])]]}; out.push(cur); continue }
      if((r=t.match(/^(\d+)(?:\s*-\s*(\d+))?$/))){
        if(cur&&cur.vs.length){cur.vs.push([+r[1],+(r[2]||r[1])])}
        else if(!cur&&ONE.has(id)&&toks.length===1){ cur={id,ch:1,vs:[[+r[1],+(r[2]||r[1])]]}; out.push(cur) }   // «Jud 3» = vers 3 (bok med ett kapittel)
        else { ch=+r[1]; cur={id,ch,vs:[]}; out.push(cur) }
      }
    }
  }
  return out.filter(x=>x.id>0&&x.ch>0);
}
/* sjekk mot verstall; retter små feil (vers over slutten blir kuttet), returnerer null hvis ugyldig */
function fixRef(r){
  const c=COUNTS[r.id-1]; if(!c||r.ch<1||r.ch>c.length)return null; const n=c[r.ch-1];
  const vs=r.vs.map(([a,b])=>[a,Math.min(Math.max(a,b),n)]).filter(([a,b])=>a>=1&&a<=n);
  if(r.vs.length&&!vs.length)return null;
  return {id:r.id,ch:r.ch,vs};
}
function fmtRef(r){return ABBR[r.id-1]+' '+r.ch+(r.vs.length?':'+r.vs.map(([a,b])=>b>a?a+'-'+b:String(a)).join(','):'')}
G.CFREF={ABBR,COUNTS,parseRef,fixRef,fmtRef,findBookId,BOOK_RE};
})(typeof globalThis!=='undefined'?globalThis:self);
