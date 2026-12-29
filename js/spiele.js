/* ---------- Neue Spielarten. Jede bekommt ihre Zeilen selbst und meldet sie für die Vertonung an. ---------- */
const lvM=()=>set.ma, lvMax=()=>Math.max(set.ma,set.le);
const G={
  bilder:Hn('Tipp auf die Bilder, eins nach dem anderen.'), knopf:Hn('Tipp auf den großen Knopf.'), ziel:Hn('Tipp auf ein Bild.'),
  spur:Hn('Fahr mit dem Finger auf dem Weg entlang.'), weg:R('task','Nur ein Weg führt zum Ziel. Welcher ist es?'), wegNo:R('wrong','Der Weg führt woanders hin. Schau noch mal!'),
  horch:R('task','Hör gut zu! Wer macht dieses Geräusch?'), horchNo:R('wrong','Das klingt anders. Hör noch mal!'), horchH:Hn('Tipp auf das große Ohr, dann hörst du es noch mal.'),
  kiste:R('wrong','Das gehört in die andere Kiste.'), kisteH:Hn('Tipp auf die richtige Kiste.'),
  simon:R('task','Schau gut zu. Dann mach es genau so nach!'), simonNo:R('wrong','Fast! Ich zeig es dir noch mal.'), simonDu:R('task','Jetzt du!'),
  teil:R('task','Ein Stück fehlt. Welches passt?'), teilNo:R('wrong','Das Stück passt nicht. Schau noch mal!'),
  fang:Hn('Schnell, tipp drauf!'), reihe:R('task','Tipp der Reihe nach, fang bei der kleinsten Zahl an!'),
  gross:R('task','Was ist am größten?'), klein:R('task','Was ist am kleinsten?'), grossNo:R('wrong','Es gibt noch etwas Größeres.'), kleinNo:R('wrong','Es gibt noch etwas Kleineres.'),
  ordnen:R('task','Tipp der Größe nach, das Kleinste zuerst!'),
  mal:R('task','Mal das Bild an! Such dir eine Farbe aus.'), malH:Hn('Tipp auf eine Farbe und dann auf das Bild.'),
  musik:R('task','Mach Musik! Tipp auf die bunten Stäbe.'),
  zeichen:R('task','Fahr die Linie mit dem Finger nach!'), fertig:R('praise','Das hast du toll gemacht!')
};
const FARBE={rot:'Rot',blau:'Blau',gelb:'Gelb',grün:'Grün'};
Object.values(FARBE).forEach(f=>{ R('task',`Wir suchen die Farbe ${f}.`); R('wrong',`Das ist ${f}.`); });

/* ---------- Geräusche: echte Aufnahmen aus klang/, sonst ein einfacher Ersatzton ---------- */
let KLANG={}; const kbuf=new Map();
try{ fetch('klang/manifest.json').then(r=>r.ok?r.json():null).then(j=>{ if(j) KLANG=j; }).catch(()=>{}); }catch(e){}
let kl=null;
function stille(){ try{ if(kl) kl.stop(); }catch(e){} kl=null; }
async function klang(k,v=1){
  if(!ac||!KLANG[k]) return false;
  try{ if(!kbuf.has(k)) kbuf.set(k,fetch('klang/'+KLANG[k]).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>{ const p=ac.decodeAudioData(b,ok,no); if(p&&p.catch) p.catch(()=>{}); })));
    const id=runId, b=await kbuf.get(k); if(id!==runId) return false;
    stille(); const s=ac.createBufferSource(), g=ac.createGain(); g.gain.value=v; s.buffer=b; s.connect(g); g.connect(master); s.start(); kl=s; return true;
  }catch(e){ return false; }
}
/* Tier oder Ding zu jedem Geräusch */
const GERAEUSCH={ kuh:'cow', schaf:'sheep', hund:'hound', katze:'cat', ente:'duck', pferd:'horse', loewe:'lion', schwein:'pig', frosch:'frog', biene:'bee', elefant:'elephant', eule:'owl',
  zug:'train', hubschrauber:'heli', telefon:'phone', baby:'baby', feuer:'fire', flugzeug:'plane' };

/* Nachspuren: ein Weg im Feld 160 mal 90 */
const WEGE=['M14 72C40 10 66 86 88 40S130 20 146 24','M14 20Q60 14 60 48T100 74Q140 78 146 26','M14 50Q30 10 52 40T94 46Q116 14 146 60','M14 74H56V22H104V70H146','M14 24Q80 0 78 44T146 72','M14 70L46 22 80 70 112 22 146 60'];
function malWeg(o){   /* o: strokes, w, h, tol, mover, onDone */
  const W=o.w, H=o.h, svg=o.svg, bahnen=o.strokes.map(d=>{ const p=document.createElementNS('http://www.w3.org/2000/svg','path'); p.setAttribute('d',d); const L=p.getTotalLength(), n=Math.max(8,Math.round(L/4));
    return {L,pts:Array.from({length:n+1},(_,i)=>{ const q=p.getPointAtLength(L*i/n); return [q.x,q.y]; })}; });
  let b=0, i=0, down=false, done=false;
  const zeig=()=>{ const s=bahnen[b], q=s?s.pts[i]:null; svg.querySelectorAll('.sp1').forEach((e,k)=>{ const L=bahnen[k].L, an=k<b?1:k===b?i/(bahnen[k].pts.length-1):0; e.style.strokeDasharray=L+' '+(L+9); e.style.strokeDashoffset=L*(1-an); e.style.opacity=an?1:0; }); if(q&&o.mover) o.mover(q[0]/W,q[1]/H); };
  const move=e=>{ if(!down||done) return; const g=gp(e,o.feld), x=g.x/o.feld.clientWidth*W, y=g.y/o.feld.clientHeight*H, s=bahnen[b]; let vor=false;
    for(let k=Math.min(s.pts.length-1,i+5);k>=i;k--) if(Math.hypot(s.pts[k][0]-x,s.pts[k][1]-y)<o.tol){ if(k>i){ i=k; vor=true; } break; }
    if(vor){ rearm(); zeig(); if(i>=s.pts.length-1){ pling(b); b++; i=0; if(b>=bahnen.length){ done=true; zeig(); fanfare(); o.onDone(); } else zeig(); } } };
  o.feld.onpointerdown=e=>{ down=true; try{o.feld.setPointerCapture(e.pointerId)}catch(_){ } move(e); }; o.feld.onpointermove=move; o.feld.onpointerup=o.feld.onpointercancel=()=>{ down=false; };
  zeig();
  /* für die automatischen Tests */
  window.KL_SPUR=()=>bahnen.map(s=>s.pts.map(([x,y])=>[x/W,y/H]));
}
function spurTask(c){
  R('task',c.line); R('end',c.end);
  return ()=>{ const d=pick(WEGE), p=d.match(/^M(\d+) (\d+)/), zi=d.match(/(\d+) (\d+)$|H(\d+)$/), z=zi[3]?[146,70]:[+zi[1],+zi[2]];
    show(`<div class="scene spurf" id="dz"><svg viewBox="0 0 160 90"><path class="sp0" d="${d}"/><path class="spm" d="${d}"/><path class="sp1" d="${d}"/></svg>
      <div class="zi" style="left:${z[0]/1.6}%;top:${z[1]/.9}%">${bild(c.ziel)}</div><div class="mv" id="mv" style="left:${p[1]/1.6}%;top:${p[2]/.9}%">${bild(c.art)}</div></div>`);
    say(c.line); arm('#mv',G.spur);
    const mv=$('#mv'); malWeg({strokes:[d],w:160,h:90,tol:15,feld:$('#dz'),svg:$('#dz svg'),mover:(x,y)=>{ mv.style.left=x*100+'%'; mv.style.top=y*100+'%'; },onDone:()=>finish(c.end)}); };
}
/* Zahlen und Buchstaben nachfahren, Feld 100 mal 100 */
const ZEI={ 1:['M34 32L54 12V90'],2:['M32 32Q34 10 52 10 72 12 70 34 66 54 32 90H72'],3:['M34 18Q52 4 66 18 74 38 50 46 78 52 70 76 54 98 32 82'],4:['M58 10L28 62H78','M62 42V92'],5:['M66 12H38L36 46Q66 34 72 62 68 94 32 84'],
  6:['M66 12Q34 26 32 66 38 94 58 88 78 78 66 56 48 46 34 64'],7:['M32 12H72L44 90'],8:['M52 48Q28 34 40 16 54 4 66 18 74 34 52 48 26 62 36 82 52 98 68 82 78 62 52 48'],9:['M70 30Q60 6 42 14 28 28 40 44 58 52 70 30 74 62 50 90'],
  A:['M50 10L24 90','M50 10L76 90','M34 60H66'],E:['M30 10V90H72','M30 10H70','M30 50H62'],F:['M32 90V10H72','M32 48H62'],H:['M28 10V90','M72 10V90','M28 50H72'],I:['M50 10V90'],K:['M30 10V90','M70 10L31 52 72 90'],L:['M32 10V90H72'],
  M:['M22 10V90','M22 10L50 56 78 10V90'],N:['M28 10V90','M28 10L72 90V10'],O:['M50 10Q22 12 22 50T50 90 78 50 50 10'],S:['M70 22Q52 0 34 18 26 42 52 50 78 62 66 82 46 98 28 80'],T:['M50 10V90','M22 10H78'],U:['M28 10V60Q30 90 50 90T72 60V10'],V:['M24 10L50 90 76 10'],W:['M16 10L34 90 50 36 66 90 84 10'],Z:['M26 10H74L26 90H76'] };
const ZAHLWORT=d=>NUMS[+d];
function zeichenTask(satz,end){
  R('end',end||G.fertig);
  return ()=>{ const buch=satz==='abc', k=pick(Object.keys(ZEI).filter(x=>buch?/[A-Z]/.test(x)&&ABC[x]:/\d/.test(x))), st=ZEI[k], sag=buch?abc(k):ZAHLWORT(k), p=st[0].match(/^M(\d+) (\d+)/);
    show(`<div class="scene zeif" id="dz"><svg viewBox="0 0 100 100">${st.map(d=>`<path class="sp0" d="${d}"/>`).join('')}${st.map(d=>`<path class="spm" d="${d}"/>`).join('')}${st.map(d=>`<path class="sp1" d="${d}"/>`).join('')}</svg><div class="mv" id="mv" style="left:${p[1]}%;top:${p[2]}%">${ART.pencil()}</div></div>
      ${buch?`<div style="height:46cqh">${PIC[ABC[k]]()}</div>`:`<div class="btn zc" style="height:46cqh">${numCard(+k)}</div>`}`);
    say([sag,G.zeichen]); arm('#mv',G.spur); const mv=$('#mv');
    malWeg({strokes:st,w:100,h:100,tol:13,feld:$('#dz'),svg:$('#dz svg'),mover:(x,y)=>{ mv.style.left=x*100+'%'; mv.style.top=y*100+'%'; },onDone:()=>finish([sag,end||G.fertig])}); };
}
/* Welcher Weg führt zum Ziel? */
function wegeTask(c){
  R('end',c.end);
  return ()=>{ const Y=[18,50,82], bunt=lvMax()<2, f=bunt?shuffle([COL.rot,COL.blau,COL.grün]):['#7b8494','#7b8494','#7b8494'], a=shuffle([0,1,2]); let b=shuffle([0,1,2]); if(b.every((x,i)=>x===a[i])) b=b.slice().reverse();
    const z=rnd(0,2), d=[0,1,2].map(i=>`M22 ${Y[i]}C52 ${Y[i]} 52 ${Y[a[i]]} 84 ${Y[a[i]]}S122 ${Y[b[i]]} 158 ${Y[b[i]]}`), want=b.indexOf(z); let fertig=false;
    show(`<div class="scene wege"><svg viewBox="0 0 180 100" preserveAspectRatio="none">${shuffle([0,1,2]).map(i=>`<path d="${d[i]}" class="wr"/><path d="${d[i]}" class="wi" style="stroke:${f[i]}"/>`).join('')}<path class="wz" d="${d[want]}"/></svg>
      ${Y.map((y,i)=>`<button class="btn pk wg" data-k="${i}" style="top:${y}%">${bild(c.art)}</button>`).join('')}${Y.map((y,i)=>`<div class="we" style="top:${y}%">${i===z?bild(c.ziel):ART[c.falsch||'bush']()}</div>`).join('')}</div>`);
    say(G.weg); arm(`.wg[data-k="${want}"]`,G.weg,SLOW1*1.5);
    stage.querySelectorAll('.wg').forEach(e=>e.onclick=()=>{ if(fertig) return; if(+e.dataset.k===want){ fertig=true; $('.wz').classList.add('an'); fanfare(); finish(c.end); } else { nope(); say(G.wegNo); } }); };
}
/* Hören und zuordnen */
function hoerTask(end,nur){
  R('end',end);
  return ()=>{ const alle=Object.keys(GERAEUSCH).filter(k=>KLANG[k]); if(!ac||alle.length<3) return shadow(end);
    const w=nur&&KLANG[nur]?nur:pick(alle), o=shuffle([w,...shuffle(alle.filter(k=>k!==w)).slice(0,2)]); let fertig=false; const id=()=>runId;
    show(`<button class="btn ohr" id="oh" aria-label="Noch mal hören">${ART.ear()}</button><div class="row words">${o.map(k=>`<button class="btn pk" data-k="${k}">${ART[GERAEUSCH[k]]()}</button>`).join('')}</div>`);
    const r=runId; say(G.horch).then(()=>{ if(r===runId&&!fertig) klang(w); }); arm('#oh',G.horchH,SLOW1*1.4);
    $('#oh').onclick=()=>{ hush(); sayId++; klang(w); arm(`.pk[data-k="${w}"]`,'',SLOW1); };
    stage.querySelectorAll('.pk').forEach(b=>b.onclick=()=>{ if(fertig) return; stille(); if(b.dataset.k===w){ fertig=true; b.classList.add('in'); pling(3); klang(w,.7); later(()=>finish(end),900); } else { nope(); klang(b.dataset.k,.8); later(()=>say(G.horchNo),1500); } }); };
}
/* In zwei Kisten sortieren */
function kistenTask(c){
  R('task',c.line); R('end',c.end);
  return ()=>{ const n=lvMax()>1?6:4, da=shuffle([...shuffle(c.a.dinge).slice(0,n/2).map(k=>[k,'a']),...shuffle(c.b.dinge).slice(0,n/2).map(k=>[k,'b'])]); let i=0, z={a:'',b:''};
    show(`<div class="v2"><div class="kd" id="kd"></div><div class="row">${['a','b'].map(k=>`<button class="btn ki" data-k="${k}"><div class="kb">${bild(c[k].bild)}</div><div class="kr" id="k${k}"></div></button>`).join('')}</div></div>`);
    const neu=()=>{ $('#kd').innerHTML=bild(da[i][0]); $('#kd').className='kd'; void $('#kd').offsetWidth; $('#kd').className='kd an'; arm(`.ki[data-k="${da[i][1]}"]`,G.kisteH,SLOW1*1.4); }; say(c.line); neu();
    stage.querySelectorAll('.ki').forEach(b=>b.onclick=()=>{ if(i>=da.length) return; const k=b.dataset.k; if(k!==da[i][1]){ nope(); return say(G.kiste); }
      z[k]+=`<span>${bild(da[i][0])}</span>`; $('#k'+k).innerHTML=z[k]; i++; pling(i); if(i<da.length){ say(NUMS[i]); neu(); } else { $('#kd').innerHTML=''; finish(c.end); } }); };
}
/* Lichter nachmachen */
function simonTask(end){
  R('end',end);
  return ()=>{ const n=[2,3,3,4][lvMax()-1]+(lvMax()>1&&skill.ma>1?1:0), f=Object.values(COL), folge=Array.from({length:n},()=>rnd(0,3)), ton=[392,523,659,784]; let i=0, dran=false;
    show(`<div class="simon">${f.map((c,k)=>`<button class="btn si" data-k="${k}" style="background:${c}" aria-label="Licht"></button>`).join('')}</div>`);
    const blink=k=>{ const e=stage.querySelector(`.si[data-k="${k}"]`); e.classList.add('an'); tone(ton[k],0,.35,'triangle',.22); setTimeout(()=>e.classList.remove('an'),420); };
    const vor=()=>{ dran=false; i=0; hintSel=null; rearm(); folge.forEach((k,j)=>later(()=>blink(k),500+j*750)); later(()=>{ dran=true; say(G.simonDu); arm(`.si[data-k="${folge[0]}"]`,G.simonDu,SLOW1); },600+folge.length*750); };
    const r=runId; say(G.simon).then(()=>{ if(r===runId) vor(); });
    stage.querySelectorAll('.si').forEach(b=>b.onclick=()=>{ if(!dran) return; const k=+b.dataset.k; blink(k); if(k===folge[i]){ i++; if(i>=folge.length){ dran=false; fanfare(); finish(end); } else arm(`.si[data-k="${folge[i]}"]`,G.simonDu,SLOW1); }
      else { miss++; dran=false; if(miss>1&&folge.length>2) folge.pop();   /* wird leichter, wenn es nicht klappt */
        const r2=runId; say(G.simonNo).then(()=>{ if(r2===runId) vor(); }); } }); };
}
/* Ein Bild mit einer Lücke */
const PUZ=['fw','rtw','kran','villa','barn','burg','station','schule','zoo','elephant','whale','train','ship','bagger','lion','heli','plane','horse','turtle','cake','bahnhof','polar'];
function puzzleTask(end,wahl){
  R('end',end);
  return ()=>{ const k=wahl||pick(PUZ), l=rnd(0,3), f=shuffle(PUZ.filter(x=>x!==k)).slice(0,2), st=(a,q)=>`<div class="pzs"><div style="left:${q%2?-100:0}%;top:${q>1?-100:0}%">${ART[a]()}</div></div>`;
    tPick({left:`<div class="puz">${[0,1,2,3].map(q=>q===l?'<div class="pzl" id="pzl"></div>':st(k,q)).join('')}</div>`, cls:'pzo', col:true, want:k, ms:SLOW1*1.5, line:G.teil, wrong:()=>G.teilNo, right:end,
      opts:shuffle([k,...f]).map(x=>({k:x,html:st(x,l)})), onRight:()=>{ $('#pzl').outerHTML=st(k,l); }}); };
}
/* Fangen: Mal hier, mal da schaut etwas heraus */
function fangTask(c){
  R('task',c.line); R('end',c.end);
  return ()=>{ const n=rnd(3,5), wo=c.wo||'hole'; let k=0, a=-1, t=null; const r=runId+1;
    show(`<div class="fang">${Array.from({length:6},(_,i)=>`<button class="fg" data-i="${i}" aria-label="Loch"><div class="fa">${bild(c.art)}</div><div class="fh">${ART[wo]()}</div></button>`).join('')}</div>`);
    const E=[...stage.querySelectorAll('.fg')], neu=()=>{ if(r!==runId) return clearInterval(t); E.forEach(e=>e.classList.remove('on')); let b; do b=rnd(0,5); while(b===a); a=b; E[b].classList.add('on'); };
    say(c.line); later(neu,700); t=setInterval(neu,[2600,2300,2000,1800][lvMax()-1]); arm('.fg.on',G.fang);
    E.forEach(e=>e.onclick=()=>{ if(!e.classList.contains('on')||k>=n) return; k++; pling(k); e.classList.remove('on'); clearInterval(t); if(k<n){ say(NUMS[k]); later(neu,500); t=setInterval(neu,2300); } else finish([NUMS[k],c.end]); }); };
}
/* Fliegende Dinge antippen. Ab Stufe 2 tragen sie Zahlen und wollen der Reihe nach getippt werden. */
function fliegTask(c){
  R('task',c.line); R('end',c.end);
  return ()=>{ const zahl=lvM()>1, n=zahl?rnd(4,6):rnd(3,6), st=!zahl?0:lvM()===2?0:rnd(0,lvM()===3?14:90), pl=shuffle([[14,58],[38,66],[62,60],[86,66],[24,16],[50,22],[76,14]]).slice(0,n); let k=0;
    show(`<div class="scene s-w">${pl.map(([x,y],i)=>`<button class="it fl2" data-k="${i}" style="left:${x}%;bottom:${y}%;height:26cqh;animation-duration:${(2.4+Math.random()*1.6).toFixed(1)}s;animation-delay:-${(Math.random()*2).toFixed(1)}s">${bild(c.art)}${zahl?`<b>${st+i+1}</b>`:''}</button>`).join('')}</div>`);
    const next=()=>arm(zahl?`.fl2[data-k="${k}"]`:'.fl2:not(.weg)',zahl?G.reihe:G.bilder); say(zahl?G.reihe:c.line); next();
    stage.querySelectorAll('.fl2').forEach(b=>b.onclick=()=>{ if(b.classList.contains('weg')||k>=n) return;
      if(zahl&&+b.dataset.k!==k){ nope(); return say(C3.small); }
      b.classList.add('weg'); k++; pling(k); if(k<n){ say(NUMS[zahl?st+k:k]); next(); } else finish([NUMS[zahl?st+k:k],c.end]); }); };
}
/* Frage fürs echte Leben mit Bildern */
function quizTask(c){
  R('task',c.line); R('wrong',c.no); R('end',c.ok); R('end',c.end);
  return ()=>tPick({box:'words', want:'0', ms:SLOW1*1.5, line:c.line, wrong:()=>[c.no,c.line], right:c.ok===c.end?c.ok:[c.ok,c.end], left:c.bild?`<div style="height:52cqh">${bild(c.bild)}</div>`:'',
    opts:shuffle([[c.gut,'0'],...c.schlecht.map((x,i)=>[x,String(i+1)])]).map(([x,k])=>({k,html:bild(x)}))});
}
/* Freies Spiel: Malen und Musik */
const MALBILD=['fw','rtw','pol','heli','boot','kran','plow','villa','burg','elephant','lion','turtle','butterfly','whale','train','ship','snowman','rakete','cake','frog','igel','station','ufo','bird','crab','pig'];
const PAL=['#e5352b','#f58a1f','#ffd23f','#4fae3c','#8fd6ff','#3a7bd5','#9b6bd6','#ff8fc0','#8a5a2b','#ffffff'];
let malZu='';
function malen(){
  malZu=pick(MALBILD.filter(x=>x!==malZu)); let f=PAL[0]; const alt=DEKO; DEKO={}; const b=ART[malZu](); DEKO=alt;
  show(`<div class="malb" id="mb">${b}</div><div class="pal">${PAL.map((c,i)=>`<button class="btn" data-c="${c}" style="background:${c}" aria-label="Farbe"></button>`).join('')}<button class="btn ok" id="ok" aria-label="Fertig">${ART.check()}</button></div>`);
  stage.querySelectorAll('#mb svg *').forEach(e=>{ const x=e.getAttribute('fill'); if(!x||x==='none'||e.tagName==='g') return; e.setAttribute('fill','#fff'); e.style.stroke='#2a2a3a'; e.style.strokeWidth='2'; e.style.pointerEvents='all'; e.onclick=()=>{ e.setAttribute('fill',f); pling(PAL.indexOf(f)%5); }; });
  const pal=[...stage.querySelectorAll('.pal [data-c]')], w=()=>pal.forEach(x=>x.classList.toggle('wahl1',x.dataset.c===f)); w();
  pal.forEach(x=>x.onclick=()=>{ f=x.dataset.c; w(); tone(660,0,.1,'triangle',.15); }); say(G.mal); arm('.pal [data-c]',G.malH,15000); $('#ok').onclick=()=>finish(G.fertig);
}
function musik(){
  const N=[523,587,659,698,784,880,988,1047], f=['#e5352b','#f58a1f','#ffd23f','#8fdc6e','#4fae3c','#4db8ff','#3a7bd5','#9b6bd6'];
  show(`<div class="xylo">${N.map((n,i)=>`<button class="btn" data-n="${n}" style="background:${f[i]};height:${74-i*4}cqh" aria-label="Ton"></button>`).join('')}</div><button class="btn go" id="ok" style="background:#8fdc6e" aria-label="Fertig">${ART.check()}</button>`);
  say(G.musik); stage.querySelectorAll('.xylo button').forEach(b=>b.onpointerdown=()=>{ hush(); sayId++; tone(+b.dataset.n,0,.9,'triangle',.28); tone(b.dataset.n*2,0,.4,'sine',.07); b.classList.remove('kl'); void b.offsetWidth; b.classList.add('kl'); }); $('#ok').onclick=()=>finish(G.fertig);
}

/* ---------- Bausteine: Ein Einsatz besteht nur aus Text und Zahlen. So arbeitet auch der Level-Baukasten. ---------- */
/* DINGE: Mehrzahl und Bild. Daraus entstehen Zähl- und Rechenaufgaben für alle Stufen. */
const DINGE={}; const Ding=(k,n,a)=>{ DINGE[k]={n,a:a||k}; };
const feld=(l,b,h,a)=>at(l,b,h,bild(a));
const zeilen=b=>(b||[]).map(([l,u,h,a])=>feld(+l,+u,+h,a)).join('');
const PLATZE={ rechts:[[12,6],[30,28],[12,50],[36,4],[36,56]], unten:[[14,56],[34,66],[54,56],[74,66],[90,54]], boden:[[10,8],[30,24],[50,8],[70,24],[90,8]] };
const SPIEL={
  zaehlen:(c,e)=>{ const d=DINGE[c.ding]; return countTask({h:c.h||20,art:()=>bild(c.art||d.a),bg:zeilen(c.bg),slots:PLATZE[c.wo||'boden'],thing:d.n,tip:c.line,hint:G.bilder,end:e,
      swap:c.dann!==undefined?()=>c.dann?bild(c.dann):'':null, dest:c.wohin==='rechts'?i=>[68+(i%2)*20,4+i*15]:c.wohin==='unten'?i=>[12+i*19,2]:null}); },
  spritzen:(c,e)=>sprayTask({line:c.line,end:e,bg:zeilen(c.bg||[[62,0,74,'villa']]),slots:c.slots||[[44,30],[62,34],[80,30],[50,6],[76,6],[62,62]],art:c.art&&(()=>bild(c.art)),weg:c.dann&&(()=>bild(c.dann)),von:c.von}),
  ziehen:(c,e)=>dragTask({h:c.h||28,art:()=>bild(c.art),from:c.von||[14,26],to:c.nach||[76,28],bg:zeilen(c.bg),tgt:c.kreis===false?'':'<div class="pad"></div>',line:c.line,end:e}),
  schritte:(c,e)=>stepsTask({btn:()=>bild(c.knopf||c.art),intro:c.line,hint:G.knopf,end:e,scene:n=>`${c.bild?`<div style="height:46cqh">${bild(c.bild)}</div>`:''}<div class="shelf reg" id="rg">${'<div class="o leer"></div>'.repeat(n)}</div>`,step:k=>{ const o=stage.querySelectorAll('#rg .o')[k-1]; o.className='o'; o.innerHTML=bild(c.art); }}),
  suchen:(c,e)=>searchTask(c.line,()=>bild(c.art),e), spur:(c,e)=>spurTask({line:c.line,art:c.art,ziel:c.ziel,end:e}), wege:(c,e)=>wegeTask({art:c.art,ziel:c.ziel,falsch:c.falsch,end:e}),
  hoeren:(c,e)=>hoerTask(e,c.was), kisten:(c,e)=>kistenTask({line:c.line,a:c.a,b:c.b,end:e}), lichter:(c,e)=>simonTask(e), puzzle:(c,e)=>puzzleTask(e,c.art),
  fangen:(c,e)=>fangTask({line:c.line,art:c.art,wo:c.wo,end:e}), fliegen:(c,e)=>fliegTask({line:c.line,art:c.art,end:e}), quiz:(c,e)=>quizTask(Object.assign({end:e,ok:e},c)),
  farbe:(c,e)=>{ R('task',c.line); R('end',e); return ()=>{ const o=shuffle(Object.keys(COL)).slice(0,3), w=o[0]; tPick({want:w,line:[c.line,`Wir suchen die Farbe ${FARBE[w]}.`],wrong:k=>[`Das ist ${FARBE[k]}.`,`Wir suchen die Farbe ${FARBE[w]}.`],right:e,opts:shuffle(o).map(k=>({k,html:ART[c.art](COL[k])}))}); }; },
  groesse:(c,e)=>sizeTask({tile:k=>`<div style="height:100%;transform:scale(${{small:.42,mid:.72,big:1.08}[k]})">${bild(c.art)}</div>`,line:{big:G.gross,small:G.klein},wrong:{big:G.grossNo,small:G.kleinNo},right:e}),
  ordnen:(c,e)=>orderTask(G.ordnen,(i,n)=>box(`min(${13+i*(27/(n-1))}cqh,${6+i*(9/(n-1))}cqw)`,bild(c.art)),e),
  notruf:()=>()=>(set.ma>1||set.le>1?dial2():dial())
};
const REIHE=R('task','In der Reihe fehlt eine Zahl. Welche gehört dahin?'), REIH2=R('task','Tipp die Zahlen der Reihe nach an, die kleinste zuerst!');
const misch=(...t)=>()=>pick(t)();
/* Zähl- und Rechenaufgaben zu einem Ding; gleiche Dinge teilen sich ihre Sprechzeilen */
function rechne(ding,e,euro){
  const {n,a}=DINGE[ding], x=()=>bild(a);
  /* Nur eine Zeile nennt das Ding beim Namen, die anderen teilen sich alle: Das Bild zeigt ja, worum es geht */
  const m2=misch(howMany(`Wie viele ${n} sind das?`,x,e), moreTask('Wo sind mehr?','Wo sind weniger?',cluster(x),e), fetchTask('Hol genau so viele:',x,e));
  const m3=[pl(x,'So viele sind links:','So viele sind rechts:',e), mi(x,'So viele waren da:','So viele sind schon weg:','Wie viele sind noch da?',e), fe(x,'So viele brauchen wir:','So viele sind schon da:','Wie viele fehlen noch?',e), rowTask(x,e,REIHE), sortTask(REIH2,x,e)];
  const m4=[...m3, mulTask(x,'So viele Kisten stehen hier:','In jeder sind so viele:','Wie viele sind es zusammen?',e), clockTask(e), payTask(euro||'So viele Euro kostet das:',x,e)];
  return {m2,m3:misch(...m3),m4:misch(...m4)};
}
/* Ein Einsatz aus Daten. Fehlt etwas oder stimmt etwas nicht, gibt es eine verständliche Fehlermeldung. */
function baue(d){
  const nein=t=>{ throw new Error(`${d.id||d.ruf||'Einsatz'}: ${t}`); }, txt=k=>typeof d[k]==='string'&&d[k].trim()||nein(`Der Satz „${k}“ fehlt.`);
  if(!VEH[d.fahrzeug]) nein('Das Fahrzeug gibt es nicht.'); ['ruf','brauchen','frage','ende'].forEach(txt);
  if(!DINGE[d.ding]) nein('Das Ding zum Rechnen gibt es nicht.'); if(!Array.isArray(d.bild)||!d.bild.length) nein('Das Bild zum Notruf fehlt.');
  [...d.bild.map(b=>b[0]),d.ziel].forEach(b=>bildDa(b)||nein(`Das Bild „${b}“ gibt es nicht.`));
  const sp=d.spiele||[]; if(!sp.length) nein('Es fehlt ein Spiel.');
  const t=sp.map(s=>{ if(!SPIEL[s.art]) nein(`Das Spiel „${s.art}“ gibt es nicht.`); const c=Object.assign({},s,{art:s.bild});
    for(const k of ['bild','ziel','dann','knopf','bg1','gut']) if(typeof s[k]==='string'&&s[k]&&!bildDa(s[k])) nein(`Das Bild „${s[k]}“ gibt es nicht.`);
    if(s.ding&&!DINGE[s.ding]) nein(`Das Ding „${s.ding}“ gibt es nicht.`); if(['zaehlen','spritzen','ziehen','schritte','suchen','spur','kisten','fangen','fliegen','quiz','farbe'].includes(s.art)&&!s.line) nein('Dem Spiel fehlt der Satz.');
    if(s.neben) c.bild=s.neben; else delete c.bild; return SPIEL[s.art](c,d.ende); });
  const r=rechne(d.ding,d.ende), hoch=set=>misch(...set), w1=d.reim&&WORT[d.reim]&&RHYME.includes(d.reim)?[true,d.reim]:[false,START.includes(d.reim)?d.reim:pick(START)], lese=SILB[d.wort]?d.wort:pick(W3);
  const arten=['read','word',...(SILB[lese].length===2?['build']:[]),'count',...(byLetter.includes(lese)?['letter']:[])].filter(k=>!(NOPIC.includes(lese)&&(k==='read'||k==='word')));
  return Object.assign({ id:d.id, platz:d.platz, ort:d.kulisse, monate:d.monate, right:d.fahrzeug, call:d.ruf, need:d.brauchen, ask:d.frage, end:d.ende, nicht:d.nicht||[], goal:()=>bild(d.ziel),
    pic:()=>d.bild.map(([b,h])=>box((h||70)+'%',bild(b))).join(''), task:hoch(t), spiele:t, l2:wordTask(...w1,d.ende), l3:()=>readTask(pick(arten),lese,d.ende)(), l4:()=>sentTask(rnd(0,TEXT.length-1),d.ende)() },r);
}
/* Übungsarten für „Das kann das Kind schon“ */
spurTask=Fam('Linien nachfahren',spurTask); zeichenTask=Fam('Zahlen und Buchstaben schreiben',zeichenTask); wegeTask=Fam('Wege finden',wegeTask); hoerTask=Fam('Gut zuhören',hoerTask); kistenTask=Fam('Sortieren',kistenTask);
simonTask=Fam('Merken',simonTask); puzzleTask=Fam('Genau hinsehen',puzzleTask); quizTask=Fam('Richtig handeln',quizTask);
