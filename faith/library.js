/* ---------- Uendelig lytting: stort bibliotek (engelsk lyd). Bibel + helgener + kirkehistorie, blandet.
   Hver historie lages av AI første gang (lagres på serveren for alltid) og leses av AI-stemmen.
   Appen husker hvilke du har hørt (cf_lib_heard), så du får alltid nye. ---------- */
const LIB_BIBLE=[...new Set([...(typeof STORY_REFS!=='undefined'?STORY_REFS:[]),
"1Mos 1:1-31","1Mos 2:4-25","1Mos 9:8-17","1Mos 19:15-29","1Mos 21:1-21","1Mos 24:1-27","1Mos 24:28-67","1Mos 27:1-29","1Mos 29:1-30","1Mos 33:1-11",
"1Mos 40:1-23","1Mos 42:1-25","1Mos 43:1-34","1Mos 44:1-34","1Mos 50:15-26","2Mos 1:1-22","2Mos 2:11-25","2Mos 4:1-17","2Mos 5:1-23","2Mos 7:1-13",
"2Mos 12:1-14","2Mos 12:21-42","2Mos 15:1-21","2Mos 19:1-25","2Mos 20:1-21","2Mos 33:12-23","2Mos 34:1-10","4Mos 13:17-33","4Mos 14:1-25","4Mos 20:1-13",
"4Mos 22:21-35","5Mos 6:1-9","5Mos 34:1-12","Jos 1:1-9","Jos 2:1-24","Jos 24:1-28","Dom 4:1-24","Dom 6:11-24","Dom 6:33-40","Dom 13:1-25",
"Dom 16:4-30","Rut 3:1-18","Rut 4:1-17","1Sam 2:1-11","1Sam 8:1-22","1Sam 15:10-35","1Sam 18:1-16","1Sam 24:1-22","1Sam 26:1-25","2Sam 6:1-23",
"2Sam 7:1-17","2Sam 9:1-13","2Sam 11:1-27","2Sam 18:1-33","1Kong 10:1-13","1Kong 21:1-29","2Kong 2:1-15","2Kong 4:1-7","2Kong 4:8-37","2Kong 6:8-23",
"2Kong 22:1-20","Esra 3:1-13","Neh 2:1-20","Neh 8:1-12","Tob 5:1-28","Tob 6:1-22","Tob 11:1-21","Tob 12:1-22","Jdt 8:1-36","Jdt 13:1-31",
"Est 4:1-17","Est 5:1-14","Est 7:1-10","Job 2:1-13","Job 38:1-41","Job 42:1-17","Jes 6:1-13","Jes 53:1-12","Jer 1:4-19","Jer 18:1-12",
"Esek 37:1-14","Dan 1:1-21","Dan 2:1-49","Dan 3:1-30","Dan 5:1-31","Dan 6:1-28","Dan 13:1-64","Dan 14:1-42","Jona 2:1-11","Jona 4:1-11",
"1Makk 1:1-64","1Makk 2:1-28","1Makk 4:36-61","2Makk 6:18-31","2Makk 12:38-46",
"Matt 1:18-25","Matt 2:13-23","Matt 3:1-17","Matt 5:1-16","Matt 6:5-15","Matt 7:24-29","Matt 9:9-13","Matt 13:1-23","Matt 13:24-43","Matt 13:44-52",
"Matt 15:21-28","Matt 16:13-20","Matt 19:16-30","Matt 20:1-16","Matt 21:1-11","Matt 21:12-17","Matt 22:1-14","Matt 25:31-46","Matt 26:14-30","Matt 26:36-56",
"Matt 27:11-26","Matt 28:16-20","Mark 1:21-28","Mark 1:40-45","Mark 7:31-37","Mark 9:14-29","Mark 10:13-16","Mark 12:41-44","Mark 14:3-9","Luk 1:5-25",
"Luk 1:57-80","Luk 2:1-20","Luk 2:22-40","Luk 4:14-30","Luk 7:1-10","Luk 7:36-50","Luk 9:10-17","Luk 10:25-37","Luk 11:1-13","Luk 12:13-21",
"Luk 13:10-17","Luk 14:15-24","Luk 17:11-19","Luk 18:1-8","Luk 23:39-43","Luk 24:36-53","Joh 1:1-18","Joh 1:35-51","Joh 6:1-15","Joh 6:22-40",
"Joh 6:41-71","Joh 9:1-41","Joh 10:1-18","Joh 12:1-11","Joh 15:1-17","Joh 17:1-26","Joh 18:1-27","Joh 19:16-30","Joh 19:31-42","Joh 21:15-25",
"ApG 2:1-13","ApG 2:14-41","ApG 4:1-22","ApG 5:1-11","ApG 5:17-42","ApG 6:8-15","ApG 7:51-60","ApG 9:1-19","ApG 9:36-43","ApG 13:1-12",
"ApG 14:8-20","ApG 15:1-21","ApG 17:16-34","ApG 20:7-12","ApG 27:13-44","ApG 28:1-10","Åp 21:1-7"])];

const LIB_SAINTS=["Saint Peter the Apostle","Saint Paul the Apostle","Saint Andrew the Apostle","Saint James the Greater","Saint John the Apostle","Saint Thomas the Apostle","Saint Bartholomew","Saint Matthew","Saint Mary Magdalene","Saint Joseph",
"Saint Joachim and Saint Anne","Saint John the Baptist","Saint Stephen, the first martyr","Saint Ignatius of Antioch","Saint Polycarp of Smyrna","Saint Justin Martyr","Saints Perpetua and Felicity","Saint Agnes of Rome","Saint Cecilia","Saint Lawrence of Rome",
"Saint Sebastian","Saint George","Saint Blaise","Saint Lucy of Syracuse","Saint Agatha","Saint Anthony the Great","Saint Athanasius","Saint Helena","Saint Nicholas of Myra","Saint Martin of Tours",
"Saint Basil the Great","Saint Gregory of Nazianzus","Saint John Chrysostom","Saint Ambrose of Milan","Saint Monica","Saint Augustine of Hippo","Saint Jerome","Saint Patrick of Ireland","Saint Brigid of Kildare","Saint Columba",
"Saint Benedict of Nursia","Saint Scholastica","Pope Saint Gregory the Great","Saint Augustine of Canterbury","Saint Bede the Venerable","Saint Boniface","Saint Cyril and Saint Methodius","Saint Olaf of Norway","Saint Sunniva","Saint Hallvard",
"Saint Ansgar, apostle of the North","Saint Edward the Confessor","Saint Anselm of Canterbury","Saint Bernard of Clairvaux","Saint Hildegard of Bingen","Saint Thomas Becket","Saint Dominic","Saint Francis of Assisi","Saint Clare of Assisi","Saint Anthony of Padua",
"Saint Elizabeth of Hungary","Saint Louis IX of France","Saint Thomas Aquinas","Saint Bonaventure","Saint Albert the Great","Saint Bridget of Sweden","Saint Catherine of Siena","Saint Joan of Arc","Saint Rita of Cascia","Saint Thomas More",
"Saint John Fisher","Saint Ignatius of Loyola","Saint Francis Xavier","Saint Teresa of Avila","Saint John of the Cross","Saint Philip Neri","Saint Charles Borromeo","Saint Rose of Lima","Saint Martin de Porres","Saint Peter Claver",
"Saint Francis de Sales","Saint Vincent de Paul","Saint Louise de Marillac","Saint Juan Diego and Our Lady of Guadalupe","Saint Isaac Jogues and the North American martyrs","Saint Kateri Tekakwitha","Saint Margaret Mary Alacoque","Saint Alphonsus Liguori","Saint John Vianney, the Curé of Ars","Saint Bernadette and Lourdes",
"Saint John Bosco","Saint Dominic Savio","Saint Damien of Molokai","Saint Thérèse of Lisieux","Saint Charles Lwanga and the Uganda martyrs","Saint Josephine Bakhita","Saint Frances Xavier Cabrini","Saint Katharine Drexel","Saint Pius X","Saint Gemma Galgani",
"Saint Faustina Kowalska and Divine Mercy","Saint Maximilian Kolbe","Saint Edith Stein (Teresa Benedicta of the Cross)","Saint Padre Pio","Saint Gianna Beretta Molla","Saint Teresa of Calcutta","Saint John Paul II","Saint Oscar Romero","Saint John XXIII","Saint Carlo Acutis",
"Blessed Pier Giorgio Frassati","Saint Francisco and Saint Jacinta of Fatima","Saint Andrew Kim Taegon and the Korean martyrs","Saint Paul Miki and the Japanese martyrs","Saint Elizabeth Ann Seton","Saint John Henry Newman","Saint Benedict Joseph Labre","Saint Zita","Saint Isidore the Farmer","Saint Hedwig"];

const LIB_HISTORY=["Pentecost and the birth of the Church","The persecution under Nero","The catacombs of Rome","Constantine and the Edict of Milan","The Council of Nicaea and the Creed","The Desert Fathers","How the Bible was gathered into one book","The Council of Chalcedon","The fall of Rome and the monks who kept learning alive","Saint Benedict's Rule and the monasteries",
"How Christianity came to Norway","The Battle of Stiklestad","Nidaros Cathedral and the pilgrims","The Great Schism of 1054","The Crusades, told honestly","The great cathedrals of the Middle Ages","The first universities","The Franciscan and Dominican friars","The Black Death and the Church","The Avignon popes and the Western Schism",
"The Reformation","The Council of Trent","The Jesuits and the missions","The Battle of Lepanto and the Rosary","The Church in Japan and the hidden Christians","Our Lady of Guadalupe","The French Revolution and the Church","The Church in Norway after the Reformation","The First Vatican Council","Lourdes and the apparitions of 1858",
"Fatima and the miracle of the sun","The Church during the Second World War","The Second Vatican Council","Pope John Paul II and the fall of communism","World Youth Day","The story of the Rosary","The story of the Divine Mercy devotion","The story of the Christmas crib","The history of the Stations of the Cross","The story of Santiago de Compostela",
"Eucharistic miracles: Lanciano","The Shroud of Turin, what we know and do not know","How popes are elected","The Swiss Guard","Saint Peter's Basilica","The Holy Land and its holy places","The story of Gregorian chant","Icons and the iconoclasm controversy","The early Church in Africa","The Church in Tanzania and East Africa",
"The Mass explained step by step","Why Catholics have seven sacraments","The Real Presence in the Eucharist","Confession: what happens and why","The Communion of Saints","Why Catholics honor Mary","Purgatory explained simply","Angels and guardian angels","The Holy Trinity explained simply","Grace and how God helps us",
"Prayer: how to begin","Lectio Divina: praying with Scripture","The Our Father, line by line","The Hail Mary, line by line","The Beatitudes","The Ten Commandments for a young person today","The works of mercy","Faith and reason","Faith and science: the Big Bang priest Georges Lemaître","Why there is suffering, and where God is",
"The liturgical year","Advent","Lent and fasting","Holy Week and the Triduum","Easter and the Resurrection","The Ascension and Pentecost","All Saints and All Souls","Vocations: priests, religious and marriage","How to discern God's will","Living as a young Catholic in a secular world"];

function libIdB(ref){return 'lib-b-'+ref.replace(/\s+/g,'_').replace(/:/g,'.')}
function libIdT(k,topic){return 'lib-'+k+'-'+fnv(topic)}
/* blandingsrekkefølge: bibel, helgen, bibel, historie/tro, ... (fast, så den er lik på alle enheter) */
const LIB=(()=>{
  const B=LIB_BIBLE.map(r=>({id:libIdB(r),k:'b',ref:r})), S=LIB_SAINTS.map(q=>({id:libIdT('s',q),k:'s',topic:q})), H=LIB_HISTORY.map(q=>({id:libIdT('h',q),k:'h',topic:q}));
  // stokk hver liste med fast frø, så rekkefølgen føles variert men er stabil
  const sh=(a,seed)=>{let s=seed;const r=()=>(s=(s*1103515245+12345)%2147483648)/2147483648;for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  sh(B,7);sh(S,11);sh(H,13);
  const out=[],pat=['b','s','b','h'];let i=0;const P={b:B,s:S,h:H};
  while(B.length||S.length||H.length){const k=pat[i++%pat.length];const L=P[k].length?P[k]:(B.length?B:S.length?S:H);out.push(L.shift())}
  return out;
})();
const LIBT={
  no:{hero:"Uendelig lytting",heroSub:n=>n+" nye · engelsk",heard:n=>n+" hørt",kinds:{b:"Bibelhistorie",s:"Helgen",h:"Kirken og troen"},making:"Lager historien …",reset:"Nullstill hørte",resetQ:"Starte på nytt med alle historiene?",all:"Du har hørt alle! Trykk for å starte på nytt.",tab:"Uendelig"},
  en:{hero:"Endless listening",heroSub:n=>n+" new stories",heard:n=>n+" heard",kinds:{b:"Bible story",s:"Saint",h:"Church & faith"},making:"Making the story …",reset:"Reset heard",resetQ:"Start over with all the stories?",all:"You've heard them all! Tap to start over.",tab:"Endless"}
};
const libHeard=()=>jget('cf_lib_heard',[]);
const libTitles=()=>jget('cf_lib_titles',{});
function libMarkHeard(id){if(!id||!id.startsWith('lib-'))return;const h=libHeard();if(!h.includes(id)){h.push(id);store.set('cf_lib_heard',JSON.stringify(h))}libSyncSoon()}
/* Hørt-listen synkes via serveren, så Catholic Faith og Nattklokka (egne hjemskjerm-apper på iPhone) vet om hverandre.
   gen øker når noen nullstiller, så en enhet med gammel liste ikke legger alt tilbake. */
const HEARD_KEY=location.hostname==='localhost'?'localtest01':'wm7k2q9xhv';   // lokal testing rører ikke Willys ekte liste
function libSyncSoon(){clearTimeout(libSyncSoon.t);libSyncSoon.t=setTimeout(()=>libSync(),400)}
function libSync(reset){
  try{
    return fetch(WORKER_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({heard:HEARD_KEY,add:reset?[]:libHeard(),reset:!!reset,gen:+store.get('cf_lib_gen',0)||0})})
      .then(r=>r.ok?r.json():null).then(j=>{
        if(!j||!Array.isArray(j.ids))return;
        const myGen=+store.get('cf_lib_gen',0)||0, before=libHeard();
        const h=j.gen>myGen?new Set(j.ids):new Set([...before,...j.ids]);
        store.set('cf_lib_gen',String(j.gen)); store.set('cf_lib_heard',JSON.stringify([...h]));
        if(h.size!==before.length||j.gen!==myGen)libSynced();
      }).catch(()=>{});
  }catch(e){return Promise.resolve()}
}
function libSynced(){try{
  if(typeof lyPaint==='function'){lyPaint();if(typeof lyPaintSheet==='function'&&LYS.sheet)lyPaintSheet();return}
  const o=document.querySelector('.hero.lib'); if(o&&typeof libHero==='function')o.replaceWith(libHero());
}catch(e){}}
libSync();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')libSync()});
function libItem(e){
  const t=LIBT[lang], tt=libTitles()[e.id];
  const it={id:e.id,kind:'lib',lib:e,lang:'en',title:tt||(e.k==='b'?t.kinds.b+' · '+e.ref:e.topic),sub:t.kinds[e.k]+(e.ref?' · '+e.ref:'')};
  it.text=async()=>{
    const c=await libGet(e);
    it.title=c.title; return [e.k==='b'?storyIntro(c.title,e.ref,'en','story'):(c.title+'.'),...c.body];
  };
  return it;
}
async function libGet(e){
  const ck='lib1|'+e.id; const st=jget('cf_lib_txt',{}); if(st[ck])return st[ck];
  const payload={lib:e.id,k:e.k,lang:'en'};
  if(e.k==='b'){payload.ref=e.ref;payload.passage=(await refText(e.ref,true)).join(' ')}else payload.topic=e.topic;
  let last='fail';
  for(let a=0;a<3;a++){
    try{
      const r=await fetch(WORKER_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      if(r.ok){const j=await r.json(); if(j.title&&Array.isArray(j.body)){
        const s2=jget('cf_lib_txt',{}); s2[ck]={title:j.title,body:j.body}; const ks=Object.keys(s2); while(ks.length>40)delete s2[ks.shift()];
        store.set('cf_lib_txt',JSON.stringify(s2)); const T=libTitles(); T[e.id]=j.title; store.set('cf_lib_titles',JSON.stringify(T)); return s2[ck]}}
      last=r.status===429?'busy':'fail';
    }catch(x){last='fail'}
    await new Promise(r=>setTimeout(r,1500*(a+1)));
  }
  throw new Error(last);
}
function libQueue(n){const h=new Set(libHeard());return LIB.filter(e=>!h.has(e.id)).slice(0,n||30).map(libItem)}
function libLeft(){const h=new Set(libHeard());return LIB.filter(e=>!h.has(e.id)).length}
/* fyll på køen når vi nærmer oss slutten, så det aldri stopper */
function libExtend(){
  if(!TTS.item||!TTS.item.lib)return;
  if(TTS.qi<TTS.queue.length-4)return;
  const have=new Set(TTS.queue.map(x=>x.id)), h=new Set(libHeard());
  LIB.filter(e=>!have.has(e.id)&&!h.has(e.id)).slice(0,20).forEach(e=>TTS.queue.push(libItem(e)));
}
function libStart(){
  let q=libQueue(30);
  if(!q.length){if(!confirm(LIBT[lang].resetQ))return;store.set('cf_lib_heard','[]');clearTimeout(libSyncSoon.t);libSync(true);q=libQueue(30)}
  const rs=jget('cf_resume',null); const at=rs&&q[0]&&rs.id===q[0].id?rs.f:0;
  startItem(q[0],q,at);
}
function libHero(){
  const t=LIBT[lang], left=libLeft(), heard=libHeard().length;
  const b=mk('button','hero lib'); const x=mk('div');
  x.appendChild(mk('small','',left?t.heroSub(left)+(heard?' · '+t.heard(heard):''):t.all)); x.appendChild(mk('b','',t.hero));
  b.appendChild(x); b.appendChild(mk('div','pl',TTS.item&&TTS.item.lib&&TTS.playing?'❚❚':'∞'));
  b.onclick=()=>{if(TTS.item&&TTS.item.lib){openPlayer();return}libStart()};
  return b;
}
function libById(id){const e=LIB.find(x=>x.id===id);return e?libItem(e):null}
