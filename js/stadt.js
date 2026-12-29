/* ---------- Die Stadt ---------- */
/* Fünf Seiten, auf jeder ein paar Orte: Name, Bild, links, unten, Höhe. Mit jedem zweiten Einsatz kommt ein neuer Ort dazu. */
const SEITEN=[
  {stil:'stadt', o:[['krankenhaus','hospital',24,45,33],['hochhaus','tower',50,47,40],['schule','schule',77,45,33],['wache','station',17,3,36],['spielplatz','rutsche',80,4,32]]},
  {stil:'wiese', o:[['wald','tree',24,40,38],['berg','mount',50,46,38],['burg','burg',76,43,38],['haus','villa',19,2,33],['hof','barn',79,3,33]]},
  {stil:'strand', o:[['hafen','hafen',24,43,34],['leuchtturm','leuchtturm',50,45,40],['insel','island',76,44,28],['strand','boat',19,4,29],['bad','bad',79,5,27]]},
  {stil:'wiese', o:[['bahnhof','bahnhof',24,44,31],['flughafen','flughafen',50,47,33],['jahrmarkt','riesenrad',76,42,42],['zoo','zoo',19,3,32],['baustelle','baustelle',79,3,35]]},
  {stil:'schnee', o:[['schneeberg','skilift',24,45,34],['rakete','rakete',50,44,42],['dorf','huette',76,44,31],['eisbahn','eisbahn',19,5,26]]}
];
/* In dieser Reihenfolge gehen die Orte auf */
const REIHE_ORTE=['krankenhaus','haus','hof','hochhaus','wald','strand','schule','bahnhof','zoo','burg','baustelle','berg','hafen','bad','jahrmarkt','schneeberg','leuchtturm','flughafen','insel','dorf','eisbahn','rakete'], ANFANG=7;
const KULISSE={ krankenhaus:'stadt', haus:'wiese', hof:'hof', hochhaus:'stadt', wald:'wald', strand:'strand', schule:'schule', bahnhof:'gleis', zoo:'zoo', burg:'burg', baustelle:'bau', berg:'berge', hafen:'hafen', bad:'strand', jahrmarkt:'kirmes', schneeberg:'schnee', leuchtturm:'hafen', flughafen:'flug', insel:'strand', dorf:'schnee', eisbahn:'schnee', rakete:'weltall' };
const seiteVon=k=>Math.max(0,SEITEN.findIndex(s=>s.o.some(o=>o[0]===k)));
const soll=()=>Math.min(REIHE_ORTE.length,ANFANG+Math.floor(state.stickers/2)), offenOrte=()=>REIHE_ORTE.slice(0,Math.max(ANFANG,state.orte));
const B={
  neuOrt:R('praise','Ein neuer Ort! Tipp auf das Geschenk.'), da:R('praise','Schau mal, was hier gebaut wurde!'), bau:R('task','Hier wird noch gebaut. Hilf weiter, dann ist es bald fertig!'),
  tel:R('task','Ring, ring! Jemand braucht Hilfe.'), telH:Hn('Tipp auf das Telefon!'), wache:R('task','Das ist deine Wache! Tipp auf ein Fahrzeug und mach es schön.','hund'), wahl:R('task','Such dir ein Bild für dein Fahrzeug aus!','hund'),
  tier:R('task','Wer soll dein Freund sein?','hund'), schoen:R('praise','Das sieht toll aus!','hund'), zu:R('task','Das bekommst du später. Hilf weiter!','hund'),
  platz:R('task','Auf dem Spielplatz darfst du spielen, was du möchtest!'), gesch:R('praise','Ein Geschenk für dich! Tipp drauf.','hund'), fuer:R('praise','Das ist für deine Wache!','hund'), freund:R('praise','Ein neuer Freund für dich!','hund'),
  zug:R('task','Stopp! Der Zug kommt.'), frei:R('task','Der Zug ist weg. Weiter geht es!'), rot:R('task','Die Ampel ist rot. Wir warten!'), gruen:R('task','Grün! Jetzt darfst du fahren.'),
  wer:R('task','Wer spielt heute? Tipp auf dein Tier!'), boot:R('task','Fahr mit dem Boot los! Zieh es nach rechts.'), klein:R('praise','Das hat Spaß gemacht! Was spielst du jetzt?','hund')
};
MISSIONS.forEach(m=>{ if(m.call){ R('call',m.call); R('ask',m.ask); R('need',m.need); } });

/* Welche Aufgabe kommt dran? Ab Stufe 2 in Sprache wechseln sich Mathe und Sprache ab. */
let turn=0;
function runTask(){ task1(); $('#app').classList.add('busy'); }
function task1(){
  miss=0; area=null; fam='';
  /* Zwischendurch ein Spiel ohne Rechnen und Lesen, passend zum Einsatz */
  if(M.end&&Math.random()<(set.ma>1||set.le>1?.3:M.spiele?.12:.3)) return M.spiele&&Math.random()<.7?pick(M.spiele)():pick([pairs,shadow,odd,puzzleTask(M.end),simonTask(M.end)])(M.end);
  area=set.ma>1?'ma':null;
  const math=set.ma>1?M['m'+set.ma]:M.task;
  if(set.le>1 && turn++%2){ area='le'; return M['l'+set.le](); }
  math();
}
let M=null, wartet=false, seite=0;
/* Jeder Einsatz kommt einmal dran, bevor sich einer wiederholt. Eigene Einsätze aus dem Baukasten zuerst. */
const monat=()=>new Date().getMonth()+1;
function moeglich(platz){ const o=offenOrte(); return MISSIONS.filter(m=>(platz?m.platz===platz:o.includes(m.platz)||m.neu)&&(!m.monate||m.monate.includes(monat()))); }
function waehle(platz){
  const alle=moeglich(platz); if(!alle.length) return waehle(); let frisch=alle.filter(m=>!state.runde.includes(m.id));
  if(!frisch.length){ const weg=alle.map(m=>m.id), letzte=state.runde[state.runde.length-1]; state.runde=state.runde.filter(id=>!weg.includes(id)); frisch=alle.filter(m=>m.id!==letzte); if(!frisch.length) frisch=alle; }
  const neu=frisch.filter(m=>m.neu||m.monate); M=pick(neu.length&&Math.random()<.5?neu:frisch); wartet=true;
}
const zeitUm=()=>set.mins&&Date.now()-startTs>=set.mins*60000;

/* Schritt 1: In der Stadt klingelt das Telefon, und der Ort des Einsatzes leuchtet */
function ring(){
  sirenOff(); ringOff(); danach=null; fam='';
  if(zeitUm()) return sleep();
  $('#app').classList.remove('night');
  if(!state.orte) state.orte=Math.max(ANFANG,soll()-(state.stickers?1:0));
  if(!wartet||!M) waehle();
  stadt(state.orte<soll()?seiteVon(REIHE_ORTE[state.orte]):seiteVon(M.platz),true);
}
function stadt(n,anfang){
  seite=n; const p=SEITEN[n], auf=offenOrte(), neuer=state.orte<soll()?REIHE_ORTE[state.orte]:'';
  $('#bg').innerHTML=himmel(p.stil,p.stil==='strand'?'<div class="strip meer"></div>':'');
  const klingelt=!neuer;
  show(`<div class="stadt">${p.o.map(([k,a,l,b,h],i)=>{ const da=k==='wache'||k==='spielplatz'||auf.includes(k), ruft=klingelt&&M.platz===k;
      return `<button class="ort ${da?'':k===neuer?'neuo':'zu'} ${ruft?'ruft':''}" data-o="${k}" style="left:${l}%;bottom:${b}%;height:${da||k===neuer?h:20}cqh" aria-label="${k}">${da?ART[a]():k===neuer?ART.gift():ART.baustelle()}${ruft?`<i class="alarm">${ART.phone()}</i>`:''}</button>`; }).join('')}
    ${n===0?`<div class="freund">${tier()}</div>`:''}
    <button class="btn pf li" id="pl" aria-label="Zurück">${ART.arrow()}</button><button class="btn pf" id="pr" aria-label="Weiter">${ART.arrow()}</button>
    ${klingelt?`<button class="telefon" id="ph" aria-label="Telefon">${ART.phone()}</button>`:''}</div>`);
  const blaettern=d=>()=>{ tone(500,0,.1,'triangle',.12); stadt((n+d+SEITEN.length)%SEITEN.length); };
  $('#pl').onclick=blaettern(-1); $('#pr').onclick=blaettern(1);
  if(neuer){ if(anfang) say(B.neuOrt); arm('.neuo',B.neuOrt); } else { if(ac) ringOn(); if(anfang) say(B.tel); arm('#ph',B.telH); $('#ph').onclick=los; }
  stage.querySelectorAll('.ort').forEach(b=>b.onclick=()=>{ const k=b.dataset.o; ringOff();
    if(k==='wache') return garage(); if(k==='spielplatz') return spielplatz();
    if(k===neuer){ state.orte++; save(); fanfare(); b.classList.remove('neuo'); b.innerHTML=ART[p.o.find(o=>o[0]===k)[1]](); b.classList.add('da'); hintSel=null; waehle(k); return then(B.da,ring,900); }
    if(!auf.includes(k)){ nope(); if(klingelt&&ac) later(ringOn,4000); return say(B.bau); }
    if(M.platz!==k) waehle(k); los(); });
}
function los(){
  audio(); ringOff(); pling(); danach=null; kulisse(M.ort||KULISSE[M.platz]);
  if(M.id==='wissen'){ miss=0; area=null; fam='Richtig handeln'; $('#app').classList.add('busy'); return M.special(); }
  if(M.special){ miss=0; area=null; fam='Notruf 112'; return set.ma>1||set.le>1?dial2():M.special(); }
  choose();
}

/* Schritt 2 und 3: Bild zeigen, Fahrzeug wählen */
function choose(){
  const ARZTAUTO=['rtw','heli'], others=Object.keys(VEH).filter(k=>k!==M.right&&!(M.nicht||[]).includes(k)&&!(ARZTAUTO.includes(k)&&ARZTAUTO.includes(M.right)));
  const order=shuffle([M.right,...shuffle(others).slice(0,2)]); let done=false;
  show(`<div class="wahl"><div class="card">${M.pic()}</div>
    <div class="row">${order.map(k=>`<button class="btn veh ${k}" data-k="${k}" aria-label="${VEH[k].n}">${ART[k]()}<i>${ART[VEH[k].s]()}</i></button>`).join('')}</div></div>`);
  say([M.call,M.ask]);
  arm(`.veh.${M.right}`, M.ask);
  stage.querySelectorAll('.veh').forEach(b=>b.onclick=()=>{
    if(done) return; const k=b.dataset.k, v=VEH[k];
    if(k===M.right){ done=true; pling(2); then([v.n+'!',T.go],drive,200); }
    else { nope(); say([v.n+'?',M.need,M.ask]); }
  });
}

/* Schritt 4: Losfahren. Die Strecke ist länger als der Bildschirm und läuft mit; unterwegs kann etwas dazwischenkommen. */
const IMWEG={ heli:['cloud','kite','balloon','bird'], boot:['duck','log','whale','turtle'], plow:['snowman','snow','stone'], x:['cone','duck','log','ball','snail','stone','hound','igel','frog','pig'] };
function drive(probe){
  const v=M.right, fly=v==='heli', nass=v==='boot', schnee=v==='plow'||ort==='schnee', L=2.3, frei=fly||nass;
  const was=probe!==undefined?probe:frei?pick(['weg','weg','']):pick(['weg','weg','zug','ampel','']), deco=fly?['cloud','cloud','cloud']:nass?['boat','island','fish','ship']:schnee?['tree','huette','snowman','snowmount']:({wald:['tree','bush','tree'],hof:['tree','cow','barn'],stadt:['home','tower','tree','villa'],strand:['boat','island','tree']})[ort]||['tree','home','bush','villa','tree'];
  show(`<div id="welt"><div class="deko" id="dk">${Array.from({length:9},(_,i)=>`<div style="left:${i*12+4}%;height:${fly?rnd(12,20):deco[i%deco.length]==='bush'?11:rnd(17,28)}cqh;bottom:${fly?rnd(0,16):0}cqh">${ART[deco[i%deco.length]]()}</div>`).join('')}</div>
      ${was==='zug'?`<div class="gleis" style="left:52%"><div class="zug" id="zug">${ART.zugoben()}</div></div>`:''}
      <div id="road" class="${fly?'luft':nass?'nass':schnee?'weiss':''}"></div><div id="goal">${M.goal()}</div>
      ${[22,36,64,78].map(l=>`<div class="star0" style="left:${l}%">${ART.star()}</div>`).join('')}
      ${was==='weg'?`<button class="block ${fly?'fly':''}" id="block" style="left:52%" aria-label="Hindernis">${ART[pick(IMWEG[v]||IMWEG.x)]()}</button>`:''}
      ${was==='ampel'?`<div class="amp" id="amp" style="left:54%"><i class="r"></i><i class="g"></i></div>`:''}${was==='zug'?`<div class="schr" id="schr" style="left:52%"><i></i></div>`:''}
      <div id="car" class="${fly?'fly':nass?'swim':''}">${ART[v]()}</div><div id="finger">${ART.arrow()}</div></div>
    <div id="fang"></div>`);
  say(fly?T.fly:nass?B.boot:T.drive);
  const welt=$('#welt'), car=$('#car'), fang=$('#fang'), block=$('#block'), stars=[...stage.querySelectorAll('.star0')], W=()=>stage.clientWidth*L;
  welt.style.width=L*100+'%';
  let x=0, ziel=0, done=false, down=false, stopp=was?W()*.52-car.offsetWidth-(block?block.offsetWidth/2:W()*.012):1e9, gesagt=false, alt=0; const run=runId, ende=()=>W()-car.offsetWidth-$('#goal').offsetWidth*.7;
  const weiter=()=>arm('#car',T.driveHint); weiter();
  const offen=()=>{ stopp=1e9; pling(2); weiter(); };
  const warte=()=>{ if(gesagt) return; gesagt=true; sirenOff(); car.classList.remove('on');
    if(was==='weg'){ down=false; say(SP.block); arm('#block',SP.block); }
    else if(was==='zug'){ say(B.zug); klang('zug',.5); $('#zug').classList.add('los'); later(()=>{ $('#schr').classList.add('auf'); say(B.frei); offen(); },4200); }
    else { say(B.rot); later(()=>{ $('#amp').classList.add('gr'); say(B.gruen); offen(); },3000); } };
  if(block) block.onclick=()=>{ if(block.classList.contains('off')) return; block.classList.add('off'); gesagt=true; offen(); };
  const bild1=t=>{ if(run!==runId||done) return; const dt=Math.min(50,t-(alt||t)); alt=t; const S=stage.clientWidth, cw=car.offsetWidth;
    if(down){ const grenze=Math.min(ende(),stopp), hin=Math.min(grenze,ziel-cw/2-parseFloat(welt.dataset.k||0)), v0=S*.00062*dt; if(hin>x) x=Math.min(hin,x+v0*(.6+Math.min(1.4,(hin-x)/(S*.25)))); if(x>=stopp-2&&hin>=stopp-2) warte(); }
    const kam=Math.max(-(W()-S),Math.min(0,S*.3-x)); welt.dataset.k=kam; welt.style.transform=`translateX(${kam}px)`; $('#dk').style.transform=`translateX(${-kam*.25}px)`; car.style.left=x+'px';
    stars.forEach((s,i)=>{ if(!s.classList.contains('in')&&x+cw*.7>s.offsetLeft){ s.classList.add('in'); pling(i+1); } });
    if(x>=ende()-2){ done=true; sirenOff(); car.classList.remove('on'); fanfare(); return later(runTask,600); }
    requestAnimationFrame(bild1); };
  requestAnimationFrame(bild1);
  const an=e=>{ ziel=gp(e,fang).x; };
  fang.onpointerdown=e=>{ if(done) return;
    if(block&&!block.classList.contains('off')){ const p=gp(e,fang), k=parseFloat(welt.dataset.k||0), rand=parseFloat(getComputedStyle(block).marginLeft), bx=block.offsetLeft+k-(rand<0?0:block.offsetWidth/2)   /* alte Browser verschieben mit margin statt translate */, by=block.offsetTop, m=block.offsetWidth*.12;
      if(p.x>bx-m&&p.x<bx+block.offsetWidth+m&&p.y>by-m&&p.y<by+block.offsetHeight+m) return block.onclick(); }
    down=true; const f=$('#finger'); if(f) f.remove(); car.classList.add('on'); if(!gesagt||stopp>1e8) sirenOn(); try{fang.setPointerCapture(e.pointerId)}catch(_){ } an(e); };
  fang.onpointermove=e=>{ if(down) an(e); };
  fang.onpointerup=fang.onpointercancel=()=>{ down=false; sirenOff(); car.classList.remove('on'); };
}

/* ---------- Belohnungen: Bilder für die Fahrzeuge und Tierfreunde ---------- */
const GABEN=[[1,'m','stern'],[3,'m','herz'],[5,'t','pinguin'],[7,'m','blume'],[10,'m','blitz'],[13,'t','igel'],[16,'m','pfote'],[20,'m','krone'],[24,'t','fox'],[28,'m','sonne'],[33,'t','turtle'],[38,'m','bogen'],[45,'t','lion'],[55,'t','elephant']];
const FREUNDE=['cat','rabbit','duck','monkey',...GABEN.filter(g=>g[1]==='t').map(g=>g[2])], hatG=k=>{ const g=GABEN.find(x=>x[2]===k); return !g||state.stickers>=g[0]; };
const tier=()=>ART[bildDa(state.tier)?state.tier:'cat']();

/* Schritt 6: Freuen */
const konfetti=f=>Array.from({length:14},(_,i)=>`<i class="conf" style="left:${i*7+rnd(0,5)}%;background:${pick(f)};animation-delay:-${(Math.random()*3).toFixed(1)}s"></i>`).join('');
const BUNT=['#3a7bd5','#ff6b81','#4fae3c','#f58a1f','#9b6bd6','#e5352b','#2aa7a0'];
function cheer(){
  const s=STICKERS[state.stickers%STICKERS.length]; state.stickers++; if(M){ state.runde=state.runde.filter(i=>i!==M.id).concat(M.id); } wartet=false; save();
  const f=shuffle(BUNT);
  show(`${konfetti(f)}<div class="crowd"><div>${ART.person(f[0])}</div><div class="mi">${tier()}</div><div>${ART.person(f[2])}</div></div>
    <div class="stick">${ART[s]()}</div><button class="btn go" id="go" aria-label="Weiter">${ART.arrow()}</button>`);
  fanfare(); say(pick([...PRAISE,...FREU])); arm('#go',T.arrow);
  const g=GABEN.find(x=>x[0]===state.stickers);
  $('#go').onclick=()=>g?gabe(g):wache(true);
}
function gabe([,art,k]){
  let auf=false; const f=shuffle(BUNT);
  show(`${konfetti(f)}<button class="gabe" id="ga" aria-label="Geschenk">${ART.gift(f[0])}</button>`); say(B.gesch); arm('#ga',B.gesch);
  $('#ga').onclick=()=>{ if(auf) return; auf=true; hintSel=null; $('#ga').innerHTML=art==='m'?ART.muster(k):ART[k](); $('#ga').classList.add('auf'); fanfare(); then(art==='m'?B.fuer:B.freund,()=>wache(true),900); };
}

/* Das Stickerheft: 50 Sticker auf jeder Seite */
function wache(fresh,sei){
  ringOff(); sirenOff(); danach=null; wartet=wartet&&!fresh;
  const got=Math.min(state.stickers,STICKERS.length), PRO=50, nS=Math.ceil(STICKERS.length/PRO), n=sei===undefined?Math.min(nS-1,Math.max(0,Math.ceil(got/PRO)-1)):sei;
  show(`<div class="heft"><div class="wall">${STICKERS.slice(n*PRO,(n+1)*PRO).map((s,j)=>{ const i=n*PRO+j; return `<span class="${i<got?'':'e'}${fresh===true&&i===got-1&&state.stickers<=STICKERS.length?' new':''}">${ART[s]()}</span>`; }).join('')}</div>
    <div class="punkte">${Array.from({length:nS},(_,i)=>`<button data-s="${i}" class="${i===n?'da':''}" aria-label="Seite"></button>`).join('')}</div></div>
    <button class="btn go" id="go" aria-label="Weiter">${ART.arrow()}</button>`);
  if(sei===undefined) say(fresh===true?T.newSticker:state.stickers?T.book:[T.book,T.bookEmpty]);
  arm('#go',T.arrow); $('#go').onclick=ring;
  stage.querySelectorAll('.punkte button').forEach(b=>b.onclick=()=>wache(fresh,+b.dataset.s));
}

/* ---------- Meine Wache: Fahrzeuge verschönern, einen Tierfreund aussuchen ---------- */
function garage(still){
  ringOff(); $('#bg').innerHTML=himmel('stadt');
  show(`<div class="gar"><div class="tore">${Object.keys(VEH).map(k=>`<button class="tor2" data-k="${k}" aria-label="${VEH[k].n}">${ART[k]()}</button>`).join('')}<button class="tor2 fr" id="fr" aria-label="Freund">${tier()}</button></div></div><button class="btn go" id="go" aria-label="Weiter">${ART.arrow()}</button>`);
  if(!still) say(B.wache); arm('.tor2',B.wache,12000); $('#go').onclick=ring;
  stage.querySelectorAll('.tor2[data-k]').forEach(b=>b.onclick=()=>schmuecke(b.dataset.k)); $('#fr').onclick=freund;
}
const kachel=(k,html,an)=>`<button class="btn mu ${hatG(k)?'':'zu2'} ${an?'wahl1':''}" data-m="${k}" aria-label="${k}">${hatG(k)?html:ART.gift('#c9ced8')}</button>`;
function schmuecke(k){
  const mal=()=>{ $('#gross').innerHTML=ART[k](); stage.querySelectorAll('.mu').forEach(b=>b.classList.toggle('wahl1',(state.deko[k]||'')===b.dataset.m)); };
  show(`<div class="v2"><div id="gross" style="height:40cqh"></div><div class="mus">${Object.keys(MUSTER).map(m=>kachel(m,ART.muster(m))).join('')}<button class="btn mu" data-m="" aria-label="Ohne"></button></div></div><button class="btn go" id="go" aria-label="Fertig">${ART.check()}</button>`);
  mal(); say([VEH[k].n+'!',B.wahl]); arm('.mu:not(.zu2)',B.wahl,14000);
  stage.querySelectorAll('.mu').forEach(b=>b.onclick=()=>{ const m=b.dataset.m; if(m&&!hatG(m)){ nope(); return say(B.zu); } if(m) state.deko[k]=m; else delete state.deko[k]; save(); pling(3); mal(); if(m) say(B.schoen); });
  $('#go').onclick=()=>garage(true);
}
function freund(){
  show(`<div class="v2"><div class="mus gr">${FREUNDE.map(m=>kachel(m,ART[m](),(state.tier||'cat')===m)).join('')}</div></div><button class="btn go" id="go" aria-label="Fertig">${ART.check()}</button>`);
  say(B.tier); arm('.mu:not(.zu2)',B.tier,14000);
  stage.querySelectorAll('.mu').forEach(b=>b.onclick=()=>{ const m=b.dataset.m; if(!hatG(m)){ nope(); return say(B.zu); } state.tier=m; save(); pling(3); stage.querySelectorAll('.mu').forEach(x=>x.classList.toggle('wahl1',x===b)); say(B.schoen); });
  $('#go').onclick=()=>garage(true);
}

/* ---------- Der Spielplatz: einfach so spielen ---------- */
const FANG=R('task','Fang die frechen Frösche!'), BLASEN=R('task','Tipp auf alle Seifenblasen!'), LADEN=R('task','Was fährt und was ist ein Tier?'), PARK=R('task','Fahr zum Tannenbaum!');
const FREI=[['palette',()=>malen()],['xylo',()=>musik()],['cards',()=>pairs(G.fertig)],['puzzle',puzzleTask(G.fertig)],['bulbs',simonTask(G.fertig)],['speaker',hoerTask(G.fertig)],['net',fangTask({line:FANG,art:'frog',end:G.fertig})],['bubble',fliegTask({line:BLASEN,art:'bubble',end:G.fertig})],
  ['pencil',zeichenTask('123',G.fertig)],['swirl',wegeTask({art:'fw',ziel:'station',end:G.fertig})],['shadowico',()=>shadow(G.fertig)],['baskets',kistenTask({line:LADEN,a:{bild:'light',dinge:['fw','car:#3a7bd5','train','bike','scooter']},b:{bild:'zoo',dinge:['cat','lion','duck','elephant','frog']},end:G.fertig})]];
const abcSpiel=zeichenTask('abc',G.fertig);
function spielplatz(still){
  ringOff(); sirenOff(); if(zeitUm()) return sleep(); danach=()=>{ fanfare(); spielplatz(true); };
  $('#bg').innerHTML=himmel('wiese'); $('#app').classList.remove('busy');
  show(`<div class="menue">${FREI.map(([b],i)=>`<button class="btn sp2" data-i="${i}" style="background:${['#ffd9d6','#fff0b8','#d8f3cf','#d3e8ff'][i%4]}" aria-label="Spiel">${ART[b]()}</button>`).join('')}</div><button class="btn go" id="go" aria-label="Weiter">${ART.arrow()}</button>`);
  say(still?B.klein:B.platz); arm('.sp2',B.platz,15000); $('#go').onclick=ring;
  stage.querySelectorAll('.sp2').forEach(b=>b.onclick=()=>{ pling(2); miss=0; area=null; fam=''; $('#app').classList.add('busy'); const i=+b.dataset.i; if(FREI[i][0]==='pencil'&&set.le>1&&Math.random()<.6) abcSpiel(); else FREI[i][1](); });
}

/* Leiste links */
$('#home').innerHTML=ART.hausico(); $('#buch').innerHTML=ART.book(); $('#ear').innerHTML=ART.ear();
$('#home').onclick=()=>{ audio(); ring(); }; $('#buch').onclick=()=>{ audio(); wache(); };

/* Mehrere Kinder: Wer spielt heute? */
function wer(){
  $('#bg').innerHTML=himmel('wiese');
  show(`<div class="mus gr">${kinder.liste.map(k=>`<button class="btn kd2" data-i="${k.id}" aria-label="Kind">${ART[k.tier]()}</button>`).join('')}</div>`); say(B.wer); arm('.kd2',B.wer);
  stage.querySelectorAll('.kd2').forEach(b=>b.onclick=()=>{ audio(); kinder.akt=+b.dataset.i; saveKinder(); wechsle(); ring(); });
}
function wechsle(){ ladeKind(); wartet=false; M=null; if(master) master.gain.value=set.vol; }

/* Die Spielzeit ist um: Die Sonne geht unter, die Fahrzeuge schlafen */
function sleep(){
  ringOff(); danach=null; $('#bg').innerHTML=himmel('nacht'); $('#app').classList.add('night'); $('#app').classList.remove('busy');
  show(`<div style="height:24cqh;align-self:flex-end;margin-bottom:10cqh">${ART.fw()}</div><div style="height:30cqh;align-self:flex-end;margin-bottom:4cqh">${tier()}</div><div style="height:24cqh;align-self:flex-end;margin-bottom:10cqh">${ART.rtw()}</div>`);
  say([T.sleep1,T.sleep2]);
}

/* ---------- Elternbereich: zwei Sekunden halten, dann eine Rechenaufgabe. Nur hier steht Text. ---------- */
const ov=$('#ov'); let holdT=null;
const par=$('#par'); par.innerHTML=ART.gear();
par.onpointerdown=()=>{ par.classList.add('hold'); holdT=setTimeout(gate,2000); };
par.onpointerup=par.onpointerleave=par.onpointercancel=()=>{ par.classList.remove('hold'); clearTimeout(holdT); };
const closeOv=()=>{ ov.hidden=true; ov.innerHTML=''; };
const imEltern=()=>!ov.hidden;
function gate(){
  par.classList.remove('hold'); hush();
  const a=rnd(6,9), b=rnd(6,9), opts=shuffle([a+b,a+b+rnd(1,3),a+b-rnd(1,3)]);
  ov.hidden=false;
  ov.innerHTML=`<h2>Elternbereich</h2><p>Wie viel ist ${a} + ${b}?</p><div class="orow">${opts.map(o=>`<button data-o="${o}">${o}</button>`).join('')}</div><div class="orow"><button data-x>Zurück zum Spiel</button></div>`;
  ov.querySelectorAll('[data-o]').forEach(x=>x.onclick=()=>+x.dataset.o===a+b?parents():closeOv());
  ov.querySelector('[data-x]').onclick=closeOv;
}
const LEVELS=[[1,'★ 3 bis 4 Jahre'],[2,'★★ 5 bis 6 Jahre'],[3,'★★★ 1. Klasse'],[4,'★★★★ 2. Klasse']];
/* ---------- Android-App: Die Hülle stellt KLApp bereit, im Browser fehlt es ---------- */
const APP=window.KLApp||null;
const appInfo=()=>{ try{ return JSON.parse(APP.info()); }catch(e){ return {}; } };
function appRows(){
  if(!APP) return ''; const i=appInfo(), d=String(i.inhalt||'').replace(/^(\d{4})(\d\d)(\d\d).*/,'$3.$2.$1');
  return `<div class="oline"><b>Updates</b><div class="orow"><button data-a="wlan" class="${i.nurWlan?'sel':''}">nur im WLAN</button><button data-a="immer" class="${i.nurWlan?'':'sel'}">immer</button><button data-a="suche">Jetzt suchen</button><span id="appst">${i.status||''}</span></div></div>
    <div class="oline"><b>Version</b><div class="orow"><span>App ${i.app}, Inhalt vom ${d}</span>${i.appNeu?'<button data-a="appneu" class="sel">App aktualisieren</button>':''}</div></div>`;
}
/* Die Hülle ruft das auf, wenn sich der Stand der Updates ändert */
const punkt=()=>par.classList.toggle('neu',!!(APP&&appInfo().appNeu));
window.KL_APP=()=>{ punkt(); const e=document.getElementById('appst'); if(!e||ov.hidden) return; if(appInfo().appNeu&&!ov.querySelector('[data-a="appneu"]')) parents(); else e.textContent=appInfo().status||''; };
/* Im Hintergrund ist Ruhe */
document.addEventListener('visibilitychange',()=>{ if(ac) try{ document.hidden?ac.suspend():ac.resume(); }catch(e){} });

/* Was das Kind schon kann: aus den letzten zwölf Malen jeder Übung */
const urteil=l=>{ if(l.length<3) return ['probiert es gerade aus','']; const f=l.reduce((a,b)=>a+b,0)/l.length; return f<.4?['kann es','gut']:f<1.3?['wird immer sicherer','mittel']:['übt noch','']; };
function koennen(){
  const l=Object.entries(state.stat).filter(e=>Array.isArray(e[1])&&e[1].length);
  ov.innerHTML=`<div class="ohead"><h2>Das kann das Kind schon</h2><button data-a="zur" class="sel">Zurück</button></div>${l.length?`<div class="kann">${l.map(([n,w])=>{ const u=urteil(w); return `<div><b>${n}</b><span class="${u[1]}">${u[0]}</span><small>${w.filter(x=>!x).length} von ${w.length} ohne Fehler</small></div>`; }).join('')}</div>`:'<p>Hier steht nach den ersten Einsätzen, was schon gut klappt.</p>'}`;
  ov.querySelector('[data-a="zur"]').onclick=parents;
}
const KTIER=['hound','cat','rabbit','duck','monkey','sheep'];
function kinderSeite(){
  const frei=KTIER.filter(t=>!kinder.liste.some(k=>k.tier===t));
  ov.innerHTML=`<div class="ohead"><h2>Kinder</h2><button data-a="zur" class="sel">Zurück</button></div><p>Jedes Kind hat sein Tier und eigene Sticker, Stufen und Orte. Bei mehreren Kindern fragt das Spiel am Anfang, wer spielt.</p>
    ${kinder.liste.map(k=>`<div class="oline"><span class="kt">${ART[k.tier]()}</span><div class="orow">${k.id===kinder.akt?'<span>spielt gerade</span>':`<button data-w="${k.id}">Dieses Kind spielt</button>`}${kinder.liste.length>1?`<button data-l="${k.id}">Löschen</button>`:''}</div></div>`).join('')}
    ${kinder.liste.length<4?`<div class="oline"><b>Neues Kind</b><div class="orow">${frei.map(t=>`<button data-n="${t}" class="kt">${ART[t]()}</button>`).join('')}</div></div>`:''}`;
  ov.querySelector('[data-a="zur"]').onclick=parents;
  ov.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{ kinder.akt=+b.dataset.w; saveKinder(); wechsle(); ring(); kinderSeite(); });
  ov.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{ const id=Math.max(...kinder.liste.map(k=>k.id),(kinder.next||1)-1)+1; kinder.next=id+1; kinder.liste.push({id,tier:b.dataset.n}); kinder.akt=id; saveKinder(); wechsle(); ring(); kinderSeite(); });
  ov.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{ if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Wirklich löschen?'; return; } const id=+b.dataset.l; ['kl-probe','kl-set','kl-koennen'].forEach(k=>{ try{ localStorage.removeItem(id?k+'-'+id:k); }catch(e){} });
    kinder.liste=kinder.liste.filter(k=>k.id!==id); if(kinder.akt===id) kinder.akt=kinder.liste[0].id; saveKinder(); wechsle(); ring(); kinderSeite(); });
}
function parents(){
  const mins=Math.floor((Date.now()-startTs)/60000);
  const grp=(key,list)=>list.map(([v,l])=>`<button data-set="${key}" data-v="${v}" class="${set[key]===v?'sel':''}">${l}</button>`).join('');
  ov.innerHTML=`<div class="ohead"><h2>Elternbereich</h2><button data-a="close" class="sel">Fertig</button></div>
    <div class="oline"><b>Mathe</b><div class="orow">${grp('ma',LEVELS)}</div></div>
    <div class="oline"><b>Sprache</b><div class="orow">${grp('le',LEVELS)}</div></div>
    <div class="oline"><b>Spielzeit</b><div class="orow">${grp('mins',[[10,'10 Min.'],[15,'15 Min.'],[20,'20 Min.'],[30,'30 Min.'],[0,'ohne Grenze']])}</div></div>
    <div class="oline"><b>Lautstärke</b><div class="orow">${grp('vol',[[.35,'leise'],[.7,'mittel'],[1,'laut']])}</div></div>
    <div class="oline"><b>Untertitel</b><div class="orow">${grp('cc',[[false,'aus'],[true,'an']])}</div></div>
    <div class="oline"><b>Heute</b><div class="orow"><span>${mins} Min. gespielt</span><button data-a="time">Zeit neu starten</button></div></div>
    <div class="oline"><b>Kind</b><div class="orow"><span class="kt">${ART[(kinder.liste.find(k=>k.id===kinder.akt)||kinder.liste[0]).tier]()}</span><button data-a="kann">Das kann es schon</button><button data-a="kinder">Kinder verwalten</button></div></div>
    <div class="oline"><b>Sticker</b><div class="orow"><span>${state.stickers} gesammelt</span><button data-a="reset">Neu anfangen</button></div></div>
    <div class="oline"><b>Stimme</b><div class="orow"><span>${VO?'Aufnahmen geladen':'Computerstimme des Geräts (keine Aufnahmen gefunden)'}</span></div></div>${appRows()}`;
  if(APP){ const on=(k,f)=>{ const e=ov.querySelector(`[data-a="${k}"]`); if(e) e.onclick=f; };
    on('wlan',()=>{ APP.setzeNurWlan(true); parents(); }); on('immer',()=>{ APP.setzeNurWlan(false); parents(); });
    on('suche',()=>APP.suche()); on('appneu',()=>APP.installiere()); }
  ov.querySelectorAll('[data-set]').forEach(x=>x.onclick=()=>{
    const k=x.dataset.set, v=x.dataset.v;
    if(k in skill&&set[k]!==+v){ skill[k]=0; streak[k]=0; saveSkill(); }   /* neue Stufe beginnt leicht */
    set[k]=k==='cc'?v==='true':+v; saveSet();
    if(master) master.gain.value=set.vol; setCap(); parents();
  });
  ov.querySelector('[data-a="time"]').onclick=()=>{ startTs=Date.now(); const night=$('#app').classList.contains('night'); parents(); if(night){ closeOv(); ring(); } };
  const rs=ov.querySelector('[data-a="reset"]');
  rs.onclick=()=>{ if(rs.dataset.sure){ state=LEER(); DEKO=state.deko; wartet=false; save(); ring(); parents(); } else { rs.dataset.sure=1; rs.textContent='Wirklich löschen?'; } };
  ov.querySelector('[data-a="close"]').onclick=closeOv; ov.querySelector('[data-a="kann"]').onclick=koennen; ov.querySelector('[data-a="kinder"]').onclick=kinderSeite;
}

/* ---------- Start ---------- */
/* Eigene Einsätze aus dem Baukasten laden. Fehlt die Datei oder ist sie kaputt, spielt alles wie sonst. */
try{ fetch('level/level.json').then(r=>r.ok?r.json():null).then(l=>eigene(l)).catch(()=>{}); }catch(e){}
/* Der Baukasten zeigt einen Einsatz zur Probe: ?probe in der Adresse, die Daten kommen vom umgebenden Fenster */
const PROBE=/[?&]probe\b/.test(location.search)&&window.parent!==window;
if(PROBE) addEventListener('message',e=>{ if(e.source!==window.parent||!e.data||!e.data.klProbe) return;
  try{ const d=e.data.klProbe, m=baue(Object.assign({},d,{id:'probe'})); set=Object.assign({},set,{ma:+e.data.ma||1,le:+e.data.le||1,mins:0}); M=m; wartet=true; $('#app').classList.remove('night'); los(); if(e.data.nur!==undefined&&m.spiele[e.data.nur]){ kulisse(M.ort||KULISSE[M.platz]); $('#app').classList.add('busy'); m.spiele[e.data.nur](); }
    e.source.postMessage({klOk:true},'*'); }catch(x){ e.source.postMessage({klFehler:x.message},'*'); } });
function start(d){ if(d&&typeof d.stickers==='number'&&d.stickers>state.stickers) state.stickers=d.stickers; if(PROBE) return setTimeout(()=>parent.postMessage({klBereit:true,veh:Object.keys(VEH).map(k=>[k,VEH[k].n]),orte:Object.keys(KULISSE),kulissen:Object.keys(ORTE),dinge:Object.keys(DINGE).map(k=>[k,DINGE[k].n,DINGE[k].a]),woerter:Object.keys(SILB),reime:RHYME,spiele:Object.keys(SPIEL),aufnahmen:VO?Object.keys(VO):null},'*'),900); if(kinder.liste.length>1) wer(); else ring(); }
const HOT=window.claude&&window.claude.hot;
if(HOT&&HOT.snapshot) HOT.snapshot(()=>({stickers:state.stickers}));
if(HOT&&HOT.ready) HOT.ready(start); else start(HOT&&HOT.data||{});
if(APP) try{ APP.bereit(); }catch(e){}   /* bis hierher ohne Fehler: Die Hülle behält diesen Inhalt */
