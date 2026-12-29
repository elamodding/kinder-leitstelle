/* ---------- Spielstand und Einstellungen (nur auf diesem Gerät) ---------- */
const STICKERS=['fw','star','rtw','dog','pol','heart','heli','cat','tree','drop','duck','boat','teddy','sheep','kite','house',
  'plaster','ladder','flame','balloon','sun','flower','hound','cone','helmet','medal','rainbow','key','phone','car','coolpack','bin',
  'villa','horse','bee','baby','barn','cake','tent','bike','island','medkit','ring','monkey','cow','hospital','rabbit','fish','snail','chest'];
STICKERS.push('elephant','lion','pinguin','frog','igel','whale','dolphin','seal','turtle','butterfly','fox','owl','crab','goat','pig','polar','train','plane','ship','bagger','boot','kran','plow','burg','rakete','leuchtturm','riesenrad','station','snowman','xmas','gift','crown','ice','pizza','carrot','banana','pumpkin','lantern','sledge','skate','astronaut','ufo','alien','planet','lifering','hydrant','helmet2','suitcase','cookie','igloo');
/* Mehrere Kinder: Jedes hat seinen eigenen Stand. Das erste Kind behält die alten Namen im Speicher. */
const lies=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)||'null'); return v===null?d:v; }catch(e){ return d; } }, merk=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
let kinder=lies('kl-kinder',null); if(!kinder||!Array.isArray(kinder.liste)||!kinder.liste.length) kinder={akt:0,next:1,liste:[{id:0,tier:'hound'}]};
const saveKinder=()=>merk('kl-kinder',kinder), kk=k=>kinder.akt?k+'-'+kinder.akt:k;
const LEER=()=>({stickers:0,orte:0,deko:{},tier:'',runde:[],stat:{}});
let state=LEER(), set={}, skill={}, streak={ma:0,le:0}, area=null, miss=0, startTs=Date.now();
function ladeKind(){
  state=LEER(); const s=lies(kk('kl-probe'),null); if(s&&typeof s==='object') Object.keys(state).forEach(k=>{ if(s[k]!==undefined&&s[k]!==null&&typeof s[k]===typeof state[k]) state[k]=s[k]; });
  if(!kinder.liste.some(k=>k.id===kinder.akt)) kinder.akt=kinder.liste[0].id;
  set=Object.assign({mins:15,vol:1,cc:false,ma:1,le:1},lies(kk('kl-set'),{})); DEKO=state.deko;
  skill={ma:0,le:0}; streak={ma:0,le:0}; const f=lies(kk('kl-koennen'),{})||{}; for(const k of ['ma','le']) if([0,1,2].includes(f[k])) skill[k]=f[k];
}
ladeKind();
const save=()=>merk(kk('kl-probe'),state), saveSet=()=>merk(kk('kl-set'),set), saveSkill=()=>merk(kk('kl-koennen'),skill);
/* Können innerhalb der Stufen 2 bis 4 (0 bis 2), getrennt für Mathe und Sprache. Passt sich unbemerkt an. */
function rate(){
  if(!area) return; const a=area; area=null;
  if(miss===0){ if(++streak[a]>=3){ streak[a]=0; skill[a]=Math.min(2,skill[a]+1); } }
  else { streak[a]=0; if(miss>=3) skill[a]=Math.max(0,skill[a]-1); }
  saveSkill();
}
/* Welche Übung läuft gerade? Fam gibt einer Aufgabe ihren Namen, notiere() merkt sich, wie es lief. */
let fam='';
const Fam=(n,f)=>(...a)=>{ const t=f(...a); return typeof t==='function'?(...b)=>{ fam=n; return t(...b); }:t; };
function notiere(){ if(!fam) return; const s=state.stat[fam]||(state.stat[fam]=[]); s.push(Math.min(9,miss)); if(s.length>12) s.shift(); fam=''; save(); }

/* ---------- Sprechzeilen: jede Zeile wird hier angemeldet, damit sie vertont werden kann ---------- */
/* v = Stimme (erz = Erzählerin, hund = Feuerwehrhund), k = Art der Zeile (bestimmt den Tonfall) */
const LINES=new Map();
function R(k,t,v='erz'){ if(!LINES.has(t)) LINES.set(t,{v,k}); return t; }
const Hn=t=>R('hint',t,'hund');
const NUMS=['','Eins!','Zwei!','Drei!','Vier!','Fünf!','Sechs!','Sieben!','Acht!','Neun!','Zehn!','Elf!','Zwölf!','Dreizehn!','Vierzehn!','Fünfzehn!','Sechzehn!','Siebzehn!','Achtzehn!','Neunzehn!','Zwanzig!'].map(t=>t&&R('num',t));
for(let n=21;n<=100;n++) NUMS[n]=R('num',Cap(NUM[n])+'!');
window.KL_LINES=()=>[...LINES].map(([t,o])=>({t,v:o.v,k:o.k}));

/* ---------- Ton ---------- */
let ac=null, master=null, sirenT=null, ringT=null;
function audio(){ try{ if(!ac){ ac=new (window.AudioContext||window.webkitAudioContext)(); master=ac.createGain(); master.gain.value=set.vol; master.connect(ac.destination); } if(ac.state==='suspended') ac.resume(); }catch(e){} }
function tone(f,t,d,type='sine',v=.15){
  if(!ac) return; try{
    const o=ac.createOscillator(), g=ac.createGain(), s=ac.currentTime+t;
    o.type=type; o.frequency.value=f; g.gain.setValueAtTime(v,s); g.gain.exponentialRampToValueAtTime(.001,s+d);
    o.connect(g).connect(master); o.start(s); o.stop(s+d+.02);
  }catch(e){}
}
const pling=i=>tone(520+80*(i||0),0,.25,'triangle',.2);
const nope=()=>{ miss++; tone(300,0,.2,'sine',.1); };
const fanfare=()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.13,.3,'triangle',.2));
function ringOn(){ ringOff(); const r=()=>{for(let i=0;i<6;i++) tone(i%2?880:700,i*.07,.07,'square',.06)}; r(); ringT=setInterval(r,1500); }
function ringOff(){ clearInterval(ringT); ringT=null; }
function sirenOn(){ if(sirenT) return; let hi=false; const s=()=>{hi=!hi; tone(hi?585:440,0,.42,'sawtooth',.07)}; s(); sirenT=setInterval(s,450); }
function sirenOff(){ clearInterval(sirenT); sirenT=null; }

/* ---------- Stimme: Aufnahmen aus voice/, sonst die Computerstimme des Geräts ---------- */
let VO=null, lastLine='', lastParts=[], sayId=0, cur=null;
const bufs=new Map();
try{ fetch('voice/manifest.json').then(r=>r.ok?r.json():null).then(j=>{ if(j&&typeof j==='object') VO=j; }).catch(()=>{}); }catch(e){}
const clip=f=>{ if(!bufs.has(f)) bufs.set(f,fetch('voice/'+f).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b))); return bufs.get(f); };
const ccOn=()=>set.cc||!('speechSynthesis' in window)&&!VO;
const setCap=()=>{ const c=$('#cap'); if(c) c.textContent=ccOn()?lastLine:''; };
function hush(){ try{ if(cur){ cur.onended=null; cur.stop(); } }catch(e){} cur=null; try{ window.speechSynthesis&&speechSynthesis.cancel(); }catch(e){} }
function tts(t){
  return new Promise(res=>{
    const t0=setTimeout(res,t.length*95+1500);
    try{
      const sy=window.speechSynthesis; if(!sy){ clearTimeout(t0); return setTimeout(res,1200); }
      const u=new SpeechSynthesisUtterance(t); u.lang='de-DE'; u.rate=.85; u.pitch=1.15; u.volume=set.vol;
      const v=sy.getVoices().find(v=>/^de/i.test(v.lang)); if(v) u.voice=v;
      u.onend=()=>{ clearTimeout(t0); res(); }; sy.speak(u);
    }catch(e){}
  });
}
/* Spricht eine Zeile oder mehrere Teile nacheinander; das Ergebnis meldet, wann fertig gesprochen ist */
async function say(p,onPart){
  const parts=[].concat(p).filter(Boolean); lastParts=parts; lastLine=parts.join(' '); setCap();
  const id=++sayId; hush();
  if(VO&&ac&&parts.every(t=>VO[t])){
    let i=0;
    try{
      for(const t of parts){
        const b=await clip(VO[t]); if(id!==sayId) return;
        onPart&&onPart(i++);
        await new Promise(res=>{ const s=ac.createBufferSource(); s.buffer=b; s.connect(master); s.onended=res; cur=s; s.start(); });
        if(id!==sayId) return;
      }
      return;
    }catch(e){ if(id!==sayId) return; }
  }
  if(!onPart) return tts(lastLine);
  for(let i=0;i<parts.length;i++){ onPart(i); await tts(parts[i]); if(id!==sayId) return; }
}
$('#ear').onclick=()=>{audio(); if(lastParts.length) say(lastParts)};

/* ---------- Hilfe, wenn länger nichts passiert ---------- */
let hintT=null, hintSel=null, hintLine='', hintMs=8000;
function arm(sel,line,ms=8000){ hintSel=sel; hintLine=line; hintMs=ms; rearm(); }
function rearm(){
  clearTimeout(hintT); document.querySelectorAll('.hint').forEach(e=>e.classList.remove('hint'));
  if(!hintSel) return;
  hintT=setTimeout(()=>{ const e=stage.querySelector(hintSel); if(e){ e.classList.add('hint'); if(hintLine) say(hintLine); } },hintMs);
}
addEventListener('pointerdown',()=>{audio(); rearm()},true);

/* Jeder Bildschirmwechsel bekommt eine Nummer; verspätete Schritte eines alten Bildschirms verfallen */
let runId=0;
function show(html){ runId++; if(typeof stille==='function') stille(); $('#app').classList.remove('busy'); lastLine=''; lastParts=[]; hintSel=null; stage.innerHTML='<div id="cap"></div>'+html+'<div id="dog">'+ART.dog()+'</div>'; }
function later(fn,ms){ const id=runId; setTimeout(()=>{ if(id===runId) fn() },ms); }
/* Erst zu Ende sprechen, dann weiter */
function then(parts,fn,ms=500){ const id=runId; say(parts).then(()=>{ if(id===runId) later(fn,ms) }); }
/* Nach der Aufgabe wird gejubelt; das freie Spiel setzt hier etwas Eigenes ein */
let danach=null;
function finish(parts){ notiere(); rate(); hintSel=null; rearm(); then(parts,danach||cheer,700); }
const portrait=()=>matchMedia('(orientation:portrait)').matches;
/* Fingerposition im Spiel, auch wenn das Spiel gedreht ist */
function gp(e,el){ const r=el.getBoundingClientRect(); return portrait()? {x:e.clientY-r.top,y:r.right-e.clientX} : {x:e.clientX-r.left,y:e.clientY-r.top}; }

/* ---------- Fahrzeuge ---------- */
const VEH={ fw:{s:'flame',n:'Feuerwehrauto'}, rtw:{s:'cross',n:'Rettungswagen'}, pol:{s:'star',n:'Polizeiauto'}, heli:{s:'cross',n:'Hubschrauber'},
  boot:{s:'lifering',n:'Rettungsboot'}, kran:{s:'hook',n:'Kranwagen'}, plow:{s:'snow',n:'Schneepflug'} };
Object.values(VEH).forEach(v=>{ R('veh',v.n+'!'); R('wrong',v.n+'?'); });
const T={
  go:R('veh','Los geht es!'), ring:Hn('Das Telefon klingelt! Tipp drauf.'),
  drive:R('task','Zieh das Auto über die Straße!'), fly:R('task','Flieg mit dem Hubschrauber los! Zieh ihn nach rechts.'), driveHint:Hn('Zieh mit dem Finger nach rechts.'),
  arrow:Hn('Tipp auf den Pfeil.'), newSticker:R('praise','Dein neuer Sticker klebt im Heft!','hund'),
  book:R('task','Das ist dein Stickerheft.','hund'), bookEmpty:R('task','Hier kommen deine Sticker hin.','hund'),
  sleep1:R('sleep','Die Sonne geht unter. Die Fahrzeuge schlafen jetzt.'), sleep2:R('sleep','Bis morgen!')
};
const PRAISE=['Super gemacht! Alle sagen danke.','Toll! Du hast geholfen.','Prima! Einsatz geschafft.','Klasse! Hier ist dein Sticker.','Bravo! Das war stark.','Juhu! Alle freuen sich.'].map(t=>R('praise',t,'hund'));
const FREU=['Wau! Das war spitze.','Juhu, wir sind ein tolles Team!','Hurra! Du bist ein echter Helfer.','Wahnsinn, wie schnell du warst!','Wuff, wuff! Das hast du super gemacht.','Ich bin stolz auf dich!'].map(t=>R('praise',t,'hund'));
const box=(h,svg,st='')=>`<div style="height:${h};${st}">${svg}</div>`;
const at=(l,b,h,svg,st='')=>`<div class="abs" style="left:${l}%;bottom:${b}%;height:${h}cqh;${st}">${svg}</div>`;

/* ---------- Aufgaben-Bausteine ---------- */
/* Zählen: jedes Ding einmal antippen */
function countTask(c){
  const lo=c.n?c.n[0]:2, hi=c.n?c.n[1]:5;
  for(let n=lo;n<=hi;n++) R('task',`${Cap(NUM[n])} ${c.thing}!`);
  R('task',c.tip); Hn(c.hint); R('end',c.end);
  return ()=>{
    const n=rnd(lo,hi); let k=0;
    show(`<div class="scene s-w">${c.bg||''}${c.slots.slice(0,n).map(s=>`<button class="it" style="left:${s[0]}%;bottom:${s[1]}%;height:${c.h}cqh">${c.art()}</button>`).join('')}</div>`);
    say([`${Cap(NUM[n])} ${c.thing}!`,c.tip]); arm('.it:not(.out)',c.hint);
    stage.querySelectorAll('.it').forEach(f=>f.onclick=()=>{
      if(f.classList.contains('out')) return;
      f.classList.add('out'); if(c.swap) f.innerHTML=c.swap();
      if(c.dest){ const d=c.dest(k); f.style.left=d[0]+'%'; f.style.bottom=d[1]+'%'; }
      k++; pling(k);
      if(k<n) say(NUMS[k]); else finish([NUMS[k],c.end]);
    });
  };
}
/* Mitzählen: eine Taste mehrmals antippen */
function stepsTask(c){
  R('task',c.intro); Hn(c.hint); R('end',c.end);
  return ()=>{
    const n=rnd(c.n?c.n[0]:3,c.n?c.n[1]:5); let k=0;
    show(`${c.scene(n)}<button class="btn tap" id="up">${c.btn()}</button>`);
    say(c.intro); arm('#up',c.hint);
    $('#up').onclick=()=>{
      if(k>=n) return;
      k++; c.step(k,n); pling(k);
      if(k<n) say(NUMS[k]); else { c.done&&c.done(); finish([NUMS[k],c.end]); }
    };
  };
}
/* Auswählen: das passende Bild antippen (line, wrong, right sind Zeilen oder Listen von Teilen) */
function tPick(c){
  let done=false;
  show(`${c.v?'<div class="v2">':''}${c.left||''}<div class="${c.col?'col':'row'} ${c.box||''}">${c.opts.map(o=>`<button class="btn pk ${c.cls||''}" data-k="${o.k}">${o.html}</button>`).join('')}</div>${c.v?'</div>':''}`);
  /* names: jedes Bild sagt nach der Frage seinen Namen und hüpft dabei */
  const pre=[].concat(c.line).length, mark=i=>stage.querySelectorAll('.pk').forEach((b,j)=>b.classList.toggle('say',i-pre===j));
  if(c.names){ const id=runId; say([].concat(c.line,c.names),mark).then(()=>{ if(id===runId) mark(-1) }); } else say(c.line);
  arm(`.pk[data-k="${c.want}"]`,c.line,c.ms);
  stage.querySelectorAll('.pk').forEach(b=>b.onclick=()=>{
    if(done) return; const k=b.dataset.k; mark(-1);
    if(k===c.want){ done=true; pling(3); c.onRight&&c.onRight(b); if(c.next){ hintSel=null; rearm(); then(c.right,c.next); } else finish(c.right); }
    else { nope(); say(c.wrong(k)); }
  });
}
/* Ziehen: ein Ding mit dem Finger zum Ziel bringen */
function dragTask(c){
  R('task',c.line); R('end',c.end);
  return ()=>{
    let done=false, down=false;
    show(`<div class="scene s-d" id="dz">${c.bg||''}<div class="tg" style="left:${c.to[0]}%;bottom:${c.to[1]}%">${c.tgt||''}</div>
      <div class="dr" id="dr" style="left:${c.from[0]}%;bottom:${c.from[1]}%;height:${c.h}cqh">${c.art()}</div></div>`);
    say(c.line); arm('#dr',c.line);
    const dz=$('#dz'), dr=$('#dr');
    const move=e=>{
      if(!down||done) return;
      const p=gp(e,dz), W=dz.clientWidth, H=dz.clientHeight;
      const x=Math.max(0,Math.min(W,p.x)), y=Math.max(0,Math.min(H,p.y));
      dr.style.left=x/W*100+'%'; dr.style.bottom=(1-y/H)*100+'%';
      if(Math.hypot(x-c.to[0]/100*W, y-(1-c.to[1]/100)*H) < H*.15){
        done=true; dr.style.left=c.to[0]+'%'; dr.style.bottom=c.to[1]+'%'; fanfare(); finish(c.end);
      }
    };
    dz.onpointerdown=e=>{ down=true; try{dz.setPointerCapture(e.pointerId)}catch(_){ } move(e); };
    dz.onpointermove=move;
    dz.onpointerup=dz.onpointercancel=()=>{ down=false };
  };
}
/* Leiter am Baum, oben sitzt eine Katze oder hängt ein Drachen */
const ladderTask=(topArt,intro,end)=>stepsTask({
  btn:ART.ladder, intro, hint:'Tipp auf die Leiter.', end,
  scene:n=>`<div class="scene s-ld"><div class="tree">${ART.tree()}</div><div class="lad" id="lad"></div><div class="top" id="top" style="bottom:${n*11+4}cqh">${topArt()}</div></div>`,
  step:()=>$('#lad').insertAdjacentHTML('beforeend','<div></div>'),
  done:()=>{ $('#top').classList.add('ab'); }
});
/* Formen zuordnen */
function shapeTask(left,tile,cls,q,right,onRight){
  const keys=Object.keys(SHAPES);
  R('task',q); R('end',right);
  keys.forEach(k=>{ R('task',`Wir suchen ${SHAPES[k].a}.`); R('wrong',`Das ist ${SHAPES[k].n}.`); });
  return ()=>{ const want=pick(keys);
    tPick({left:left(want), cls, want, opts:shuffle(keys).map(k=>({k,html:tile(k)})),
      line:[q,`Wir suchen ${SHAPES[want].a}.`], wrong:k=>[`Das ist ${SHAPES[k].n}.`,`Wir suchen ${SHAPES[want].a}.`], right, onRight}); };
}
/* Farben erkennen: l1, l2, w1, w2 bauen die Sätze aus dem Farbwort */
function colorTask(tile,o){
  const all=Object.keys(COL);
  all.forEach(c=>{ R('task',o.l1(c)); R('task',o.l2(c)); R('wrong',o.w1(c)); R('wrong',o.w2(c)); }); R('end',o.right);
  return ()=>{ const keys=shuffle(all).slice(0,3), want=pick(keys);
    tPick({want, opts:keys.map(k=>({k,html:tile(COL[k])})), line:[o.l1(want),o.l2(want)], wrong:k=>[o.w1(k),o.w2(want)], right:o.right, onRight:o.onRight}); };
}
/* Groß und klein */
function sizeTask(o){
  Object.values(o.line).forEach(t=>R('task',t)); Object.values(o.wrong).forEach(t=>R('wrong',t)); R('end',o.right);
  return ()=>{ const big=o.only||pick(['big','small']);
    tPick({left:o.left, cls:o.cls, col:o.col, want:big, opts:shuffle(['small','mid','big']).map(k=>({k,html:o.tile(k)})),
      line:o.line[big], wrong:()=>o.wrong[big], right:o.right}); };
}
/* Den Notruf 112 üben. Das Spiel ruft nie wirklich an. */
const DIG=['','Eins','Zwei','Drei','Vier','Fünf','Sechs','Sieben','Acht','Neun'];
const D112={a:R('task','Wir üben den Notruf.'),b:R('task','Tipp eins, eins, zwei!'),
  end:R('end','Eins, eins, zwei! So rufst du Hilfe, wenn es brennt oder jemand verletzt ist.')};
for(let d=1;d<=9;d++) R('wrong',`Das ist die ${DIG[d]}.`);
[1,2].forEach(d=>{ R('wrong',`Wir suchen die ${DIG[d]}.`); Hn(`Tipp auf die ${DIG[d]}.`); });
function dial(intro=[D112.a,D112.b],next2){
  const seq=[1,1,2]; let i=0;
  show(`<div style="height:56cqh">${ART.phone()}</div><div><div class="dots">${seq.map(()=>'<i></i>').join('')}</div>
    <div class="pad9">${[1,2,3,4,5,6,7,8,9].map(d=>`<button class="btn dg" data-d="${d}">${d}</button>`).join('')}</div></div>`);
  say(intro);
  const next=()=>arm(`.dg[data-d="${seq[i]}"]`,`Tipp auf die ${DIG[seq[i]]}.`,next2?14000:8000); next();
  stage.querySelectorAll('.dg').forEach(b=>b.onclick=()=>{
    if(i>=seq.length) return; const d=+b.dataset.d;
    if(d===seq[i]){ stage.querySelectorAll('.dots i')[i].textContent=d; i++; pling(i);
      if(i<seq.length){ say(NUMS[d]); next(); } else if(next2){ hintSel=null; rearm(); then([NUMS[d],D112.end],next2); } else finish(D112.end); }
    else { nope(); say([`Das ist die ${DIG[d]}.`,`Wir suchen die ${DIG[seq[i]]}.`]); }
  });
}

/* ---------- Orte und Wetter: reine Kulisse ---------- */
const ORTE={
  wiese:()=>[[ART.tree,6,30],[ART.tree,94,24],[ART.bush,70,9]],
  stadt:()=>[[ART.tower,8,34],[ART.home,24,20],[ART.tower,40,26],[ART.home,62,18],[ART.tower,82,36],[ART.home,97,20]],
  wald:()=>[4,15,27,40,54,67,80,93].map((x,i)=>[ART.tree,x,[34,26,38,28,36,27,35,30][i]]),
  berge:()=>[[ART.mount,20,30],[ART.mount,66,38],[ART.tree,94,18]],
  hof:()=>[[ART.barn,18,30],[ART.tree,42,24],[ART.sheep,62,8],[ART.cow,76,9],[ART.tree,94,28]],
  strand:()=>[[ART.boat,24,16],[ART.boat,70,11],[ART.island,92,20]],
  schnee:()=>[[ART.snowmount,24,32],[ART.snowmount,72,38],[ART.home,48,14]],
  abend:()=>[[ART.home,10,22],[ART.tree,30,30],[ART.home,68,20],[ART.tree,90,32]],
  regen:()=>[[ART.home,14,22],[ART.tree,36,30],[ART.home,74,24],[ART.bush,92,10]]
};
Object.assign(ORTE,{
  nacht:()=>[[ART.home,10,24],[ART.tree,30,30],[ART.home,70,20],[ART.tree,92,32]],
  kirmes:()=>[[ART.riesenrad,16,42],[ART.tent,40,20],[ART.tent,64,24],[ART.riesenrad,90,30]],
  zoo:()=>[[ART.tree,6,30],[ART.zoo,26,26],[ART.tree,52,24],[ART.elephant,74,16],[ART.tree,95,32]],
  hafen:()=>[[ART.hafen,16,32],[ART.ship,44,17],[ART.leuchtturm,70,36],[ART.boat,90,14]],
  burg:()=>[[ART.tree,6,30],[ART.burg,34,40],[ART.tree,62,26],[ART.tree,92,34]],
  bau:()=>[[ART.baustelle,18,38],[ART.home,46,20],[ART.tower,70,34],[ART.home,94,22]],
  gleis:()=>[[ART.bahnhof,22,28],[ART.tree,48,26],[ART.home,70,20],[ART.tree,93,30]],
  flug:()=>[[ART.flughafen,24,28],[ART.tree,56,20],[ART.tower,92,30]],
  schule:()=>[[ART.schule,24,28],[ART.tree,52,30],[ART.home,72,20],[ART.tree,94,28]],
  weltall:()=>[[ART.rakete,16,38],[ART.home,50,16],[ART.tree,90,26]]
});
let ort='';
const HELL=Object.keys(ORTE).slice(0,9), STILOF={zoo:'wiese',hafen:'strand',burg:'wiese',bau:'stadt',gleis:'wiese',flug:'wiese',schule:'stadt',weltall:'nacht',kirmes:'abend'};
/* Himmel, Hügel und Boden sind ein Bild; davor stehen die Häuser und Bäume des Ortes */
const LAND={ wiese:['#a9d98a','#8fce6c','#7ccf5a'], abend:['#e0a56a','#a9b85c','#8fbf58'], schnee:['#d5e9f5','#e8f4fb','#f4faff'], regen:['#86b37a','#7fb869','#74b85a'], strand:['#f0d48a','#f3dc98','#f6e2a6'], nacht:['#2a4a50','#2b5a44','#2f6b3a'], berge:['#9fb8a0','#8fc77a','#7ccf5a'], stadt:['#b9d3a0','#9ccf7c','#8ccb6a'] };
function himmel(stil,mehr=''){
  const l=LAND[stil]||LAND.wiese, app=$('#app'); app.className=app.className.replace(/(^|\s)o-\S+/g,'').trim(); app.classList.add('o-'+stil);
  const n=stil==='nacht', wolken=stil==='schnee'?2:stil==='regen'?4:n?0:3, fall=stil==='regen'?14:stil==='schnee'?18:0;
  return (n?`<div class="gest">${Array.from({length:16},(_,i)=>`<i style="left:${rnd(2,97)}%;top:${rnd(2,48)}%"></i>`).join('')}<div class="mond">${ART.moon()}</div></div>`:stil==='regen'||stil==='schnee'?'':`<div class="son">${ART.sonneg()}</div>`)
    +Array.from({length:wolken},(_,i)=>`<div class="cl0" style="left:${6+i*26+rnd(-5,5)}%;top:${rnd(3,16)}%;height:${rnd(9,15)}cqh;opacity:.9">${ART.cloud()}</div>`).join('')
    +`<svg class="hue" viewBox="0 0 160 60" preserveAspectRatio="none"><path d="M0 22Q20 4 46 16T96 12 160 18V60H0z" fill="${l[0]}"/><path d="M0 26Q34 14 70 24T160 22V60H0z" fill="${l[1]}"/><path d="M0 32Q50 24 90 31T160 29V60H0z" fill="${l[2]}"/></svg>`+mehr
    +Array.from({length:fall},(_,i)=>`<div class="fall" style="left:${i*(104/fall)+rnd(0,4)}%;animation-duration:${stil==='regen'?1.2+Math.random():6+Math.random()*5}s;animation-delay:-${Math.random()*9}s;${stil==='regen'?'width:.7cqh;height:5cqh;background:#5f9fd0;border-radius:1cqh':'width:2cqh;height:2cqh;background:#fff;border-radius:50%'}"></div>`).join('');
}
function kulisse(o){
  ort=ORTE[o]?o:pick(HELL.filter(x=>x!==ort)); const stil=LAND[ort]?ort:STILOF[ort]||'wiese';
  $('#bg').innerHTML=himmel(stil,(ort==='strand'||ort==='hafen'?'<div class="strip" style="top:52%;height:9%;background:#4db8ff"></div>':'')
    +ORTE[ort]().map(([a,x,h])=>`<div class="abs" style="left:${x}%;bottom:41%;height:${h}cqh">${a()}</div>`).join(''));
}

/* ---------- Weitere Spielarten ---------- */
const SP={ spray:Hn('Spritz mit dem Finger auf die Flammen.'), no:R('wrong','Hier nicht. Such weiter!'), hs:Hn('Tipp auf ein Versteck.'),
  pair:R('task','Finde immer zwei gleiche Bilder!'), pairH:Hn('Tipp auf eine Karte.'), pairNo:R('wrong','Die sind nicht gleich.'),
  shad:R('task','Welches Bild passt zum Schatten?'), odd:R('task','Eins ist anders. Findest du es?'), oddNo:R('wrong','Das ist wie die anderen. Schau noch mal!'),
  block:R('task','Da ist etwas im Weg! Tipp drauf.','hund') };
/* Löschen: mit dem Finger Wasser auf die Flammen spritzen */
countTask=Fam('Zählen',countTask); stepsTask=Fam('Zählen',stepsTask); shapeTask=Fam('Formen',shapeTask); colorTask=Fam('Farben',colorTask); sizeTask=Fam('Groß und klein',sizeTask);
function sprayTask(c){
  R('task',c.line); R('end',c.end);
  return ()=>{
    const all=shuffle(c.slots).slice(0,rnd(3,c.slots.length)), n=all.length; let k=0, down=false, at0=null; const id=0;
    show(`<div class="scene s-w spray" id="sz">${c.bg}${all.map(([x,y,h])=>`<div class="fl" style="left:${+x}%;bottom:${+y}%;height:${+h||20}cqh"><div>${(c.art||ART.flame)()}</div></div>`).join('')}
      <div class="abs" style="left:19%;bottom:0;height:22cqh;z-index:2">${ART[c.von||'fw']()}</div><svg class="jet"><path/></svg></div>`);
    const sz=$('#sz'), jet=sz.querySelector('.jet path'), fl=[...sz.querySelectorAll('.fl')], run=runId; fl.forEach(f=>f.hp=1);
    say(c.line); arm('.fl:not(.out)',SP.spray);
    const hit=(f,d)=>{ if(f.hp<=0) return; f.hp-=d;
      if(f.hp>0) return void(f.style.transform=`scale(${.35+f.hp*.65})`);
      f.classList.add('out'); f.style.transform=''; f.innerHTML=(c.weg||ART.drop)(); k++; pling(k); if(k<n) say(NUMS[k]); else { stop(); finish([NUMS[k],c.end]); } };
    const splash=d=>{ if(!at0) return; const W=sz.clientWidth, H=sz.clientHeight;
      fl.forEach(f=>{ const fx=parseFloat(f.style.left)/100*W, fy=H-parseFloat(f.style.bottom)/100*H-f.offsetHeight/2; if(Math.hypot(fx-at0.x,fy-at0.y)<H*.15) hit(f,d); }); };
    const draw=()=>{ if(!at0) return jet.removeAttribute('d'); const W=sz.clientWidth, H=sz.clientHeight, x0=W*.27, y0=H*.8;
      jet.setAttribute('d',`M${x0} ${y0}Q${(x0+at0.x)/2} ${Math.min(y0,at0.y)-H*.12} ${at0.x} ${at0.y}`); jet.style.strokeWidth=H*.035; };
    let tick=null; const stop=()=>{ down=false; at0=null; clearInterval(tick); tick=null; draw(); };
    sz.onpointerdown=e=>{ if(k>=n) return; down=true; try{sz.setPointerCapture(e.pointerId)}catch(_){ } at0=gp(e,sz); draw(); splash(.35);
      clearInterval(tick); tick=setInterval(()=>{ if(run!==runId) return clearInterval(tick); splash(.09); },60); };
    sz.onpointermove=e=>{ if(down){ at0=gp(e,sz); draw(); } };
    sz.onpointerup=sz.onpointercancel=stop;
    fl.forEach(f=>f.onclick=()=>hit(f,1));
  };
}
/* Suchen: Hinter einem der Verstecke steckt etwas */
const HIDE=[ART.bush,ART.bin,ART.tent,ART.chest,ART.home,ART.tree,ART.barn];
function searchTask(q,art,end){
  R('task',q); R('end',end);
  return ()=>{ const w=rnd(0,3); let done=false;
    show(`<div class="row">${shuffle(HIDE).slice(0,4).map((h,i)=>`<button class="btn hs" data-k="${i}">${h()}</button>`).join('')}</div>`);
    say(q); arm(`.hs[data-k="${w}"]`,SP.hs);
    stage.querySelectorAll('.hs').forEach(b=>b.onclick=()=>{ if(done||b.classList.contains('no')) return;
      if(+b.dataset.k===w){ done=true; b.classList.add('yes'); b.innerHTML=art(); fanfare(); finish(end); }
      else { b.classList.add('no'); tone(300,0,.2,'sine',.1); say(SP.no); rearm(); } });
  };
}
/* Bilder, die sich gut unterscheiden lassen, auch als Schatten */
const VAR=['fw','heli','tree','cat','hound','duck','sheep','teddy','kite','boat','bin','flower','star','heart','key','cone','horse','bee','cake','tent','bike','ladder','phone','rabbit','fish','snail','shoe','jug','monkey','barn','ring','cup'];
/* Paare finden */
function pairs(end){
  const lv=Math.max(set.ma,set.le), n=lv>1?skill.ma>1?6:4:3, big=n>3, cards=shuffle(shuffle(VAR).slice(0,n).flatMap(a=>[a,a])); let first=null, lock=false, k=0;
  show(`<div class="mem ${big?'gross':''}" style="grid-template-columns:repeat(${n===3?3:4},auto)">${cards.map((a,i)=>`<button class="btn mc" data-i="${i}" data-a="${a}" aria-label="Karte"><div>${ART[a]()}</div></button>`).join('')}</div>`);
  const hint=()=>first?arm(`.mc[data-a="${first.dataset.a}"]:not(.on)`,SP.pair,SLOW1*2):arm('.mc:not(.on)',SP.pairH,SLOW1); say(SP.pair); hint();
  stage.querySelectorAll('.mc').forEach(b=>b.onclick=()=>{
    if(lock||b.classList.contains('on')) return; b.classList.add('on');
    if(!first){ first=b; tone(600,0,.12,'triangle',.15); return hint(); }
    const a=first; first=null;
    if(a.dataset.a===b.dataset.a){ a.classList.add('ok'); b.classList.add('ok'); k++; pling(k); if(k<n){ say(NUMS[k]); hint(); } else finish([NUMS[k],end]); }
    else { lock=true; say(SP.pairNo); later(()=>{ a.classList.remove('on'); b.classList.remove('on'); lock=false; hint(); },1300); }
  });
}
const SLOW1=8000;
function shadow(end){
  const o=shuffle(VAR).slice(0,3), w=o[0];
  tPick({v:true, left:`<div class="shad">${ART[w]()}</div>`, want:w, ms:SLOW1, line:SP.shad, wrong:()=>[C2.look,SP.shad], right:end, opts:shuffle(o).map(k=>({k,html:ART[k]()})), onRight:()=>$('.shad').style.filter='none'});
}
/* Eins ist anders: andere Farbe oder anderes Ding */
const TINT=['car','balloon','bin','hound','person','blanket','thief','foot'];
function odd(end){
  const col=Math.random()<.5, a=col?pick(TINT):'', c=shuffle(Object.values(COL)), v=shuffle(VAR), w=rnd(0,5), x=()=>col?ART[a](c[0]):ART[v[0]](), y=()=>col?ART[a](c[1]):ART[v[1]]();
  tPick({box:'odd', want:String(w), ms:SLOW1, line:SP.odd, wrong:()=>SP.oddNo, right:end, opts:Array.from({length:6},(_,i)=>({k:String(i),html:i===w?y():x()}))});
}

