/* Übungsarten merken, damit der Elternbereich zeigen kann, was das Kind schon kann */
howMany=Fam('Zählen',howMany); fetchTask=Fam('Zählen',fetchTask); digitTask=Fam('Ziffern kennen',digitTask); moreTask=Fam('Mehr und weniger',moreTask); patternTask=Fam('Muster',patternTask);
orderTask=Fam('Der Größe nach ordnen',orderTask); calcTask=Fam('Plus und Minus',calcTask); rowTask=Fam('Zahlenreihen',rowTask); sortTask=Fam('Zahlen ordnen',sortTask); mulTask=Fam('Einmaleins',mulTask);
clockTask=Fam('Uhrzeit',clockTask); payTask=Fam('Geld',payTask); wordTask=Fam('Reime und Anlaute',wordTask); readTask=Fam('Wörter lesen',readTask); sentTask=Fam('Sätze lesen',sentTask);
/* ---------- Die Einsätze, Stufe 1 ---------- */
const W='Wir brauchen ', STOP='Jemand muss die Autos anhalten.';
const MISSIONS=[
 /* Feuerwehr */
 {right:'fw', call:'Oh je, die Mülltonne brennt!', need:W+'Wasser.', ask:'Wer kann löschen?',
  pic:()=>box('70%',ART.bin())+box('45%',ART.flame(),'align-self:flex-start'), goal:ART.bin,
  task:countTask({h:25,art:ART.flame,swap:ART.drop,bg:at(50,0,44,ART.bin()),slots:[[29,46],[50,62],[71,46],[10,62],[90,62]],
    thing:'Flammen',tip:'Tipp auf jede Flamme.',hint:'Tipp auf eine Flamme.',end:'Alle Flammen sind aus!'})},
 {right:'fw', call:'Oh je, eine Tonne qualmt!', need:W+'Wasser.', ask:'Wer kann löschen?',
  pic:()=>box('50%',ART.bin(COL.blau))+box('50%',ART.bin(COL.gelb))+box('50%',ART.bin(COL.rot)), goal:()=>ART.bin(COL.blau),
  task:colorTask(c=>ART.bin(c),{l1:c=>`Die ${c}e Tonne qualmt.`,l2:c=>`Tipp auf die ${c}e Tonne!`,w1:c=>`Das ist die ${c}e Tonne.`,w2:c=>`Wir suchen die ${c}e Tonne.`,
    right:'Zisch! Die Tonne ist gelöscht.',onRight:b=>b.innerHTML=ART.drop()})},
 {right:'fw', call:'Oh je, die Katze kommt nicht mehr runter!', need:W+'eine Leiter.', ask:'Wer hat eine Leiter?',
  pic:()=>box('100%',ART.tree())+box('30%',ART.cat(),'align-self:flex-start;margin-left:-20cqh'), goal:ART.tree,
  task:ladderTask(ART.cat,'Die Katze sitzt ganz oben. Tipp auf die Leiter und zähl mit!','Die Katze kommt runter!')},
 {right:'fw', call:'Oh nein, der Drachen hängt im Baum!', need:W+'eine Leiter.', ask:'Wer hat eine Leiter?',
  pic:()=>box('100%',ART.tree())+box('45%',ART.kite(),'align-self:flex-start;margin-left:-18cqh'), goal:ART.tree,
  task:ladderTask(ART.kite,'Der Drachen hängt ganz oben. Tipp auf die Leiter und zähl mit!','Der Drachen ist wieder da!')},
 {right:'fw', call:'Oh je, der Keller ist voll Wasser!', need:W+'eine Pumpe.', ask:'Wer hat eine Pumpe?',
  pic:()=>box('80%',ART.home())+box('40%',ART.drop()), goal:ART.home,
  task:stepsTask({btn:ART.pump,intro:'Der Keller ist voll Wasser. Tipp auf die Pumpe und zähl mit!',hint:'Tipp auf die Pumpe.',
    scene:()=>`<div class="scene s-ke">${at(50,40,48,ART.home())}<div class="cellar"><div class="water" id="wa"></div></div></div>`,
    step:(k,n)=>$('#wa').style.height=(n-k)/n*100+'%', end:'Der Keller ist trocken!'})},
 {right:'fw', call:'Ein Baum liegt auf der Straße!', need:W+'starke Helfer mit einer Säge.', ask:'Wer räumt den Baum weg?',
  pic:()=>box('22%',ART.log(110))+box('45%',ART.cone()), goal:ART.cone,
  task:sizeTask({col:true,cls:'wide',tile:k=>box('50%',ART.log({small:36,mid:66,big:100}[k])),
    line:{big:'Der Baum ist zersägt. Welches Holz ist am längsten?',small:'Der Baum ist zersägt. Welches Holz ist am kürzesten?'},
    wrong:{big:'Wir suchen das längste Holz. Schau noch mal!',small:'Wir suchen das kürzeste Holz. Schau noch mal!'},right:'Genau! Die Straße ist wieder frei.'})},
 {right:'fw', call:'Igitt, Öl auf der Straße! Das ist rutschig.', need:W+'jemanden zum Saubermachen.', ask:'Wer macht die Straße sauber?',
  pic:()=>box('35%',ART.oil())+box('50%',ART.car()), goal:ART.cone,
  task:countTask({h:19,art:ART.oil,swap:ART.shine,bg:'<div class="band" style="bottom:6%;height:74%"></div>',slots:[[15,16],[40,44],[64,14],[86,40],[18,52]],
    thing:'Flecken',tip:'Tipp auf jeden Fleck.',hint:'Tipp auf einen Fleck.',end:'Alle Flecken sind weg!'})},
 {right:'fw', call:'Piep, piep! Die Küken sitzen im Gully fest.', need:W+'starke Helfer.', ask:'Wer holt die Küken raus?',
  pic:()=>box('28%',ART.duck())+box('28%',ART.duck())+box('48%',ART.duck('#fff')), goal:()=>ART.duck('#fff'),
  task:countTask({h:16,art:ART.duck,bg:'<div class="gully"></div>'+at(90,30,34,ART.duck('#fff')),slots:[[10,10],[22,28],[32,8],[12,46],[30,46]],
    dest:i=>[50+i*6.5,6+(i%2)*15], thing:'Küken sitzen fest',tip:'Tipp auf jedes Küken.',hint:'Tipp auf ein Küken.',end:'Alle Küken sind bei Mama!'})},
 {right:'fw', call:'Das Boot treibt auf dem See!', need:W+'ein Seil.', ask:'Wer zieht das Boot ans Ufer?',
  pic:()=>box('70%',ART.boat())+box('35%',ART.drop()), goal:ART.boat,
  task:dragTask({h:32,art:ART.boat,from:[82,34],to:[26,34],bg:'<div class="lake"></div>',tgt:'<div class="dock"></div>',
    line:'Zieh das Boot ans Ufer!',end:'Geschafft! Das Boot ist am Ufer.'})},
 /* Rettung */
 {right:'rtw', call:'Aua! Das Knie ist aufgeschürft.', need:W+'ein Pflaster.', ask:'Wer hat ein Pflaster?',
  pic:()=>box('100%',ART.leg())+box('50%',ART.sad(),'align-self:flex-start'), goal:ART.sad,
  task:shapeTask(w=>`<div class="scene s-kn"><div class="leg">${ART.leg()}</div><div class="wound" id="w">${shape(w,'#ff8a80','style="stroke:#c0261c;stroke-dasharray:6 6"')}</div></div>`,
    k=>shape(k,'#fff7ea'),'pl','Welches Pflaster passt?','Das passt! Das Knie ist versorgt.',()=>$('#w').innerHTML=ART.plaster())},
 {right:'rtw', call:'Aua! Eine Beule am Kopf.', need:W+'etwas Kaltes.', ask:'Wer kann kühlen?',
  pic:()=>box('80%',ART.bump())+box('35%',ART.coolpack()), goal:ART.bump,
  task:dragTask({h:20,art:ART.coolpack,from:[80,35],to:[36,74],bg:at(28,22,56,ART.bump()),
    line:'Leg das Kühlkissen auf die Beule!',end:'Ah, das kühlt. Schon viel besser!'})},
 {right:'rtw', call:'Aua! Der Arm tut weh.', need:W+'einen Verband.', ask:'Wer hat einen Verband?',
  pic:()=>box('35%',ART.armpic())+box('50%',ART.sad(),'align-self:flex-start'), goal:ART.sad,
  task:stepsTask({btn:ART.roll,intro:'Der Arm braucht einen Verband. Tipp auf den Verband und zähl mit!',hint:'Tipp auf den Verband.',
    scene:()=>`<div class="armw" id="aw">${ART.armpic()}</div>`,
    step:k=>$('#aw').insertAdjacentHTML('beforeend',`<div class="wrap" style="left:${14+k*11}%"></div>`), end:'Der Verband sitzt!'})},
 {right:'rtw', call:'Brrr! Dem Kind ist ganz kalt.', need:W+'eine warme Decke.', ask:'Wer hat eine Decke?',
  pic:()=>box('80%',ART.sad())+box('40%',ART.blanket()), goal:ART.sad,
  task:sizeTask({only:'big',tile:k=>box({small:'32%',mid:'55%',big:'82%'}[k],ART.blanket({small:COL.gelb,mid:COL.blau,big:'#ff6b81'}[k])),
    line:{big:'Welche Decke ist die größte?'},wrong:{big:'Die ist zu klein. Wir suchen die größte Decke.'},right:'Schön warm! Danke für die große Decke.'})},
 {right:'heli', call:'Der Wanderer ist müde und sitzt oben auf dem Berg.', need:'Auf den Berg fährt kein Auto.', ask:'Wer kann fliegen?',
  pic:()=>box('50%',ART.mount())+box('50%',ART.person('#8a5a2b')), goal:ART.mount,
  task:dragTask({h:28,art:ART.heli,from:[16,76],to:[58,18],bg:at(82,30,60,ART.mount())+at(84,8,34,ART.person('#8a5a2b')),tgt:'<div class="pad"></div>',
    line:'Lande den Hubschrauber auf dem gelben Kreis!',end:'Gelandet! Der Wanderer fliegt mit nach Hause.'})},
 /* Polizei */
 {right:'pol', call:'Oh nein, der Teddy ist weg!', need:'Wir müssen suchen.', ask:'Wer hilft beim Suchen?',
  pic:()=>box('70%',ART.teddy())+box('35%',ART.foot()), goal:ART.foot,
  task:countTask({h:15,art:ART.foot,swap:()=>ART.foot(COL.grün),bg:at(91,30,32,ART.teddy()),slots:[[10,18],[26,40],[42,20],[58,42],[73,24]],
    thing:'Fußspuren',tip:'Tipp auf jede Spur.',hint:'Tipp auf eine Spur.',end:'Da ist der Teddy ja!'})},
 {right:'pol', call:'Der Hund ist weggelaufen!', need:'Wir müssen suchen.', ask:'Wer hilft beim Suchen?',
  pic:()=>box('70%',ART.hound())+box('35%',ART.foot()), goal:ART.foot,
  task:colorTask(c=>ART.hound(c),{l1:c=>`Der Hund hat ein ${c}es Halsband.`,l2:()=>'Welcher Hund ist es?',w1:c=>`Dieser Hund hat ein ${c}es Halsband.`,w2:c=>`Wir suchen das ${c}e Halsband.`,
    right:'Wuff! Der Hund ist wieder da.'})},
 {right:'pol', call:'Die Enten wollen über die Straße.', need:STOP, ask:'Wer hält die Autos an?',
  pic:()=>box('30%',ART.duck())+box('30%',ART.duck())+box('32%',ART.car(COL.rot)), goal:ART.duck,
  task:countTask({h:16,art:ART.duck,bg:'<div class="zebra"></div>',slots:[[9,4],[22,22],[9,40],[22,58],[9,76]],
    dest:i=>[78+(i%2)*13,4+i*18], thing:'Enten wollen rüber',tip:'Tipp auf jede Ente!',hint:'Tipp auf eine Ente.',end:'Alle Enten sind drüben!'})},
 {right:'pol', call:'Das Fahrradschloss klemmt!', need:W+'den richtigen Schlüssel.', ask:'Wer hilft beim Schloss?',
  pic:()=>box('80%',ART.padlock())+box('50%',ART.key('dreieck')), goal:()=>ART.padlock(),
  task:shapeTask(w=>box('70cqh',ART.padlock(w)),k=>ART.key(k),'','Welcher Schlüssel passt?','Klick! Das Schloss ist offen.')},
 {right:'pol', call:'Das Auto hat eine Panne! Das Rad ist locker.', need:'Jemand muss die Straße absichern.', ask:'Wer sichert die Straße ab?',
  pic:()=>box('55%',ART.car())+box('40%',ART.cone()), goal:()=>ART.car(),
  task:stepsTask({btn:ART.wrench,n:[3,5],intro:'Das Rad ist locker. Tipp auf den Schlüssel und zähl die Schrauben!',hint:'Tipp auf den Schraubenschlüssel.',
    scene:n=>`<div class="whl">${ART.wheel()}${Array.from({length:n},(_,i)=>{const a=i/n*6.283-1.57;return `<div class="scr" style="left:${50+19*Math.cos(a)}%;top:${50+19*Math.sin(a)}%"></div>`}).join('')}</div>`,
    step:k=>stage.querySelectorAll('.scr')[k-1].classList.add('in'), end:'Das Rad ist fest!'})},
 {right:'pol', call:'Mäh! Die Schafe laufen auf der Straße.', need:STOP, ask:'Wer hält die Autos an?',
  pic:()=>box('32%',ART.sheep())+box('32%',ART.sheep())+box('32%',ART.car(COL.gelb)), goal:ART.sheep,
  task:countTask({h:20,art:ART.sheep,bg:'<div class="meadow"></div>',slots:[[11,8],[32,34],[12,60],[44,6],[46,62]],
    dest:i=>[73+(i%2)*15,8+i*15], thing:'Schafe sind ausgebüxt',tip:'Tipp auf jedes Schaf.',hint:'Tipp auf ein Schaf.',end:'Alle Schafe sind zurück auf der Wiese!'})},
 /* Lernen fürs echte Leben */
 {special:dial}
];

/* ---------- Stufe 2 (etwa 5 bis 6 Jahre): zählen bis 10, vergleichen, Muster, Reime, Anlaute ---------- */
const SLOW=14000;   /* Hilfe kommt später als in Stufe 1, damit Zeit zum Nachdenken bleibt */
const range=()=>rnd(...[[3,6],[5,8],[6,10]][skill.ma]);
const numCard=n=>`<b>${n}</b><span class="pips">${'<i></i>'.repeat(n)}</span>`;
const near=(n,lo,hi)=>shuffle([n-2,n-1,n+1,n+2].filter(x=>x>=lo&&x<=hi)).slice(0,2);
const C2={
  recount:R('wrong','Zähl noch mal! Tipp dabei auf jedes Bild.'), look:R('wrong','Schau noch mal genau hin!'),
  few:R('wrong','Das sind noch zu wenig.'), many:R('wrong','Das sind zu viele. Tipp ins Feld, dann geht eins weg.'),
  ok:Hn('Genug? Dann tipp auf den grünen Haken.'), add:Hn('Tipp auf das Bild, dann kommt eins dazu.'),
  pat:R('task','Schau dir das Muster an. Was kommt als Nächstes?'), notyet:R('wrong','Das ist noch nicht dran.'),
  rhyme:R('praise','Das reimt sich!'), same:R('praise','Das fängt gleich an!'), more:R('task','Und noch eins!')
};
/* Wie viele sind es? Die Bilder zählen beim Antippen laut mit. */
function howMany(q,art,end){
  R('task',q); R('end',end);
  return ()=>{
    const n=range(); let k=0;
    tPick({v:true, cls:'zc', want:String(n), ms:SLOW, line:q, wrong:()=>[C2.recount], right:[NUMS[n],end],
      opts:[n,...near(n,1,10)].sort((a,b)=>a-b).map(x=>({k:String(x),html:numCard(x)})),
      left:`<div class="many">${Array.from({length:n},()=>`<button style="transform:translate(${rnd(-12,12)}%,${rnd(-8,8)}%)">${art()}</button>`).join('')}</div>`});
    stage.querySelectorAll('.many button').forEach(b=>b.onclick=()=>{
      if(b.classList.contains('out')) return; b.classList.add('out'); k++; pling(k); say(NUMS[k]);
    });
  };
}
/* Mehr oder weniger: tile(n) zeichnet eine Menge */
const cluster=art=>n=>`<div class="cl">${Array.from({length:n},()=>`<div>${art()}</div>`).join('')}</div>`;
function moreTask(more,less,tile,end,max=10){
  R('task',more); R('task',less); R('end',end);
  return ()=>{
    const d=[3,2,1][skill.ma], a=rnd(2,max-d), b=a+d, up=Math.random()<.5;
    tPick({cls:'grp', want:up?'b':'a', ms:SLOW, line:up?more:less, wrong:()=>[C2.look,up?more:less], right:end,
      opts:shuffle([['a',a],['b',b]]).map(([k,n])=>({k,html:tile(n)}))});
  };
}
/* Muster fortsetzen */
function patternTask(tiles,end){
  R('end',end);
  return ()=>{
    const t=shuffle(tiles).slice(0,3), u=pick([['AB'],['AAB','ABB'],['ABC','AAB','ABB']][skill.ma]).split('').map(c=>'ABC'.indexOf(c));
    const len=u.length*2+rnd(0,u.length-1), want=u[len%u.length];
    tPick({v:true, want:String(want), ms:SLOW, line:C2.pat, wrong:()=>[C2.look,C2.pat], right:end,
      left:`<div class="pat" style="--n:${len+2}">${Array.from({length:len},(_,i)=>`<div>${t[u[i%u.length]]()}</div>`).join('')}<div class="gap"></div></div>`,
      opts:shuffle([0,1,2]).map(i=>({k:String(i),html:t[i]()})),
      onRight:()=>{ const g=$('.gap'); g.innerHTML=t[want](); g.classList.add('in'); }});
  };
}
/* Der Größe nach antippen */
function orderTask(q,tile,end,col){
  R('task',q); R('end',end);
  return ()=>{
    const n=[3,4,4][skill.ma]; let k=0;
    show(`<div class="${col?'col':'row'} ord">${shuffle(Array.from({length:n},(_,i)=>i)).map(i=>`<button class="btn pk" data-k="${i}">${tile(i,n)}</button>`).join('')}</div>`);
    say(q); const next=()=>arm(`.pk[data-k="${k}"]`,q,SLOW); next();
    stage.querySelectorAll('.pk').forEach(b=>b.onclick=()=>{
      if(k>=n||b.classList.contains('in')) return;
      if(+b.dataset.k===k){ b.classList.add('in'); k++; pling(k); if(k<n){ say(NUMS[k]); next(); } else finish([NUMS[k],end]); }
      else { nope(); say([C2.notyet,q]); }
    });
  };
}
/* Genau so viele holen. Ein Tipp ins Feld nimmt eins wieder weg, der Haken heißt fertig. */
function fetchTask(q,art,end,draw){
  R('task',q); R('end',end);
  draw=draw||(k=>`<div class="o">${art()}</div>`.repeat(k));
  return ()=>{
    const n=range(); let k=0, done=false;
    show(`<div class="btn zc" id="soll">${numCard(n)}</div><div class="shelf" id="sh">${draw(0)}</div>
      <div class="col"><button class="btn fbtn" id="add">${art()}</button><button class="btn fbtn ok" id="ok">${ART.check()}</button></div>`);
    say([q,NUMS[n]]);
    const upd=()=>{ $('#sh').innerHTML=draw(k); k<n?arm('#add',C2.add,SLOW):arm(k>n?'#sh':'#ok',k>n?C2.many:C2.ok,k>n?SLOW:8000); };
    arm('#add',C2.add,SLOW);
    $('#soll').onclick=()=>say(NUMS[n]);
    $('#add').onclick=()=>{ if(done||k>=10) return; k++; pling(k); say(NUMS[k]); upd(); };
    $('#sh').onclick=()=>{ if(done||!k) return; k--; tone(400,0,.15,'triangle',.15); upd(); if(k) say(NUMS[k]); };
    $('#ok').onclick=()=>{ if(done) return;
      if(k===n){ done=true; fanfare(); finish([NUMS[n],end]); }
      else { nope(); say(k<n?[C2.few,q,NUMS[n]]:C2.many); } };
  };
}
/* Eine Ziffer erkennen */
function digitTask(q,left,end){
  R('task',q); R('end',end); for(let d=1;d<=9;d++) R('wrong',`Wir suchen die ${DIG[d]}.`);
  return ()=>{
    const o=shuffle([1,2,3,4,5,6,7,8,9].slice(0,[5,7,9][skill.ma])).slice(0,3), w=o[0], find=`Wir suchen die ${DIG[w]}.`;
    tPick({v:true, left:left(), cls:'zc plain', want:String(w), ms:SLOW, line:[q,find], wrong:k=>[`Das ist die ${DIG[k]}.`,find], right:end,
      opts:shuffle(o).map(d=>({k:String(d),html:`<b>${d}</b>`}))});
  };
}

/* Wörter mit Bild: a = Anlaut (so, wie er klingt), r = Reimgruppe */
const WORT={
  Haus:{p:ART.home,a:'h',r:'aus'}, Maus:{p:ART.mouse,a:'m',r:'aus'}, Boot:{p:ART.boat,a:'b',r:'ot'}, Brot:{p:ART.bread,a:'b',r:'ot'},
  Hund:{p:ART.hound,a:'h',r:'und'}, Mund:{p:ART.mouth,a:'m',r:'und'}, Tonne:{p:ART.bin,a:'t',r:'onne'}, Sonne:{p:ART.sun,a:'s',r:'onne'},
  Katze:{p:ART.cat,a:'k',r:'atze'}, Tatze:{p:ART.foot,a:'t',r:'atze'}, Decke:{p:ART.blanket,a:'d',r:'ecke'}, Schnecke:{p:ART.snail,a:'sch',r:'ecke'},
  Bein:{p:ART.leg,a:'b',r:'ein'}, Stein:{p:ART.stone,a:'sch',r:'ein',x:1}, Kopf:{p:ART.head,a:'k',r:'opf'}, Topf:{p:ART.pot,a:'t',r:'opf'},
  Berg:{p:ART.mount,a:'b',r:'erg'}, Zwerg:{p:ART.dwarf,a:'z',r:'erg'}, 'Schlüssel':{p:ART.key,a:'sch',r:'üssel'}, 'Schüssel':{p:ART.bowl,a:'sch',r:'üssel'},
  Panne:{p:()=>ART.car(COL.rot),a:'p',r:'anne',x:1,only:1}, Kanne:{p:ART.jug,a:'k',r:'anne'}, Hase:{p:ART.rabbit,a:'h',r:'ase'}, Nase:{p:ART.nose,a:'n',r:'ase'},
  Hose:{p:ART.trousers,a:'h',r:'ose'}, Dose:{p:ART.can,a:'d',r:'ose'}, Tisch:{p:ART.table,a:'t',r:'isch'}, Fisch:{p:ART.fish,a:'f',r:'isch'},
  Kuh:{p:ART.cow,a:'k',r:'uh'}, Schuh:{p:ART.shoe,a:'sch',r:'uh'}, Ohr:{p:ART.ear,a:'o',r:'or'}, Tor:{p:ART.goalnet,a:'t',r:'or'},
  Feuerwehr:{p:ART.fw,a:'f',only:1}, Flamme:{p:ART.flame,a:'f'}, Baum:{p:ART.tree,a:'b'}, Ball:{p:ART.ball,a:'b'}, Drachen:{p:ART.kite,a:'d'},
  Helm:{p:ART.helmet,a:'h'}, 'Küken':{p:ART.duck,a:'k'}, Arm:{p:ART.armpic,a:'a'}, Apfel:{p:ART.apple,a:'a'}, Affe:{p:ART.monkey,a:'a'}, Ampel:{p:ART.light,a:'a'},
  Teddy:{p:ART.teddy,a:'t'}, Schaf:{p:ART.sheep,a:'sch'}, Mond:{p:ART.moon,a:'m'}, Herz:{p:ART.heart,a:'h'}, Leiter:{p:ART.ladder,a:'l'}
};
const WORDS=Object.keys(WORT), RHYME=WORDS.filter(w=>WORT[w].r&&WORDS.some(x=>x!==w&&!WORT[x].only&&WORT[x].r===WORT[w].r));
const START=['Feuerwehr','Drachen','Baum','Helm','Küken','Arm','Teddy','Ampel','Schaf','Maus','Katze'];
WORDS.forEach(w=>R('word',w+'!'));
RHYME.forEach(w=>R('task',`Was reimt sich auf ${w}?`));
START.forEach(w=>R('task',`Was fängt so an wie ${w}?`));
/* Eine Runde: rhyme = reimen, sonst gleicher Anfang. Falsche Bilder reimen sich nicht und fangen anders an. */
function wordRound(rhyme,w,right,next){
  const A=WORT[w], fits=x=>rhyme?WORT[x].r===A.r:WORT[x].a===A.a&&!WORT[x].x;
  const good=pick(WORDS.filter(x=>x!==w&&!WORT[x].only&&fits(x)));
  const bad=shuffle(WORDS.filter(x=>x!==w&&!WORT[x].only&&WORT[x].a!==A.a&&(!A.r||WORT[x].r!==A.r)&&(rhyme||WORT[x].a!==WORT[good].a))).slice(0,skill.le?2:1);
  const opts=shuffle([good,...bad]), q=rhyme?`Was reimt sich auf ${w}?`:`Was fängt so an wie ${w}?`;
  tPick({v:true, box:'words', left:`<div class="ank">${A.p()}</div>`, want:good, ms:SLOW, line:q, names:opts.map(x=>x+'!'),
    opts:opts.map(x=>({k:x,html:WORT[x].p()})), wrong:k=>[k+'!',C2.look,q], right:[w+'!',good+'!',rhyme?C2.rhyme:C2.same].concat(right), next});
}
/* Zwei Runden: erst das Wort zum Einsatz, dann ein zufälliges */
function wordTask(rhyme,w,end){
  R('end',end);
  return ()=>wordRound(rhyme,w,C2.more,()=>{
    const r2=Math.random()<.5; wordRound(r2,pick((r2?RHYME:START).filter(x=>x!==w&&!(rhyme&&WORT[x].r===WORT[w].r))),end);
  });
}

/* Notruf ohne Vorsagen, dazu: Wo ist es? Was ist passiert? */
const N2={ a:R('call','Wir brauchen Hilfe!'), b:R('ask','Weißt du die Nummer für den Notruf?'), wo:R('ask','Wo ist es?'), was:R('ask','Was ist passiert?'),
  end:R('end','Super! Jetzt kommt Hilfe.'),
  what:{flame:R('call','Es brennt!'),sad:R('call','Ein Kind hat sich wehgetan!'),cat:R('call','Eine Katze braucht Hilfe!')} };
function dial2(){
  miss=0; area=null;
  const ort=pick(['Haus','Baum','Berg']), was=pick(Object.keys(N2.what));
  const card=`<div class="card" style="height:50cqh">${box('100%',WORT[ort].p())}${box('50%',ART[was]())}</div>`;
  dial([N2.a,N2.b],()=>
    tPick({v:true, left:card, want:ort, ms:SLOW, line:N2.wo, wrong:k=>[k+'!',C2.look,N2.wo], right:ort+'!', opts:shuffle(['Haus','Baum','Berg']).map(k=>({k,html:WORT[k].p()})),
      next:()=>tPick({v:true, left:card, want:was, ms:SLOW, line:N2.was, wrong:()=>[C2.look,N2.was], right:[N2.what[was],N2.end],
        opts:shuffle(Object.keys(N2.what)).map(k=>({k,html:ART[k]()}))})}));
}

/* Zu jedem Einsatz eine Mathe- und eine Sprachaufgabe, in derselben Reihenfolge wie MISSIONS */
const cols=(art,keys=Object.keys(COL))=>keys.map(c=>()=>art(COL[c]));
const rungs=k=>`<div class="lad">${'<div></div>'.repeat(k)}</div>`;
const STUFE2=[
 [moreTask('Welcher Eimer hat mehr Wasser?','Welcher Eimer hat weniger Wasser?',n=>ART.bucket(n),'Alle Flammen sind aus!',9), wordTask(true,'Tonne','Alle Flammen sind aus!')],
 [patternTask(cols(ART.bin),'Zisch! Die Tonne ist gelöscht.'), wordTask(false,'Feuerwehr','Zisch! Die Tonne ist gelöscht.')],
 [fetchTask('Bau die Leiter! So viele Sprossen brauchen wir:',ART.ladder,'Die Katze kommt runter!',rungs), wordTask(true,'Katze','Die Katze kommt runter!')],
 [patternTask(cols(ART.balloon),'Der Drachen ist wieder da!'), wordTask(false,'Drachen','Der Drachen ist wieder da!')],
 [fetchTask('Trag das Wasser raus! So viele Eimer brauchen wir:',ART.bucket,'Der Keller ist trocken!'), wordTask(true,'Haus','Der Keller ist trocken!')],
 [orderTask('Tipp vom kürzesten zum längsten Holz!',(i,n)=>box('9cqh',ART.log(60+i*(180/(n-1)))),'Genau! Die Straße ist wieder frei.',true), wordTask(false,'Baum','Genau! Die Straße ist wieder frei.')],
 [howMany('Wie viele Flecken sind auf der Straße?',ART.oil,'Alle Flecken sind weg!'), wordTask(false,'Helm','Alle Flecken sind weg!')],
 [howMany('Wie viele Küken sind es?',ART.duck,'Alle Küken sind bei Mama!'), wordTask(false,'Küken','Alle Küken sind bei Mama!')],
 [moreTask('Wo schwimmen mehr Fische?','Wo schwimmen weniger Fische?',cluster(ART.fish),'Geschafft! Das Boot ist am Ufer.'), wordTask(true,'Boot','Geschafft! Das Boot ist am Ufer.')],
 [patternTask(Object.keys(SHAPES).map(k=>()=>shape(k,'#f3d3a4')),'Das passt! Das Knie ist versorgt.'), wordTask(true,'Bein','Das passt! Das Knie ist versorgt.')],
 [howMany('Wie viele Sterne tanzen um den Kopf?',ART.star,'Ah, das kühlt. Schon viel besser!'), wordTask(true,'Kopf','Ah, das kühlt. Schon viel besser!')],
 [fetchTask('Wickel den Verband! So oft geht er herum:',ART.roll,'Der Verband sitzt!',k=>`<div class="armw">${ART.armpic()}${Array.from({length:k},(_,i)=>`<div class="wrap" style="left:${23+i*5.2}%"></div>`).join('')}</div>`), wordTask(false,'Arm','Der Verband sitzt!')],
 [orderTask('Tipp von der kleinsten zur größten Decke!',(i,n)=>(h=>box(`min(${h}cqh,${h*.36}cqw)`,ART.blanket(Object.values(COL)[i])))(14+i*(30/(n-1))),'Schön warm! Danke für die große Decke.'), wordTask(true,'Decke','Schön warm! Danke für die große Decke.')],
 [digitTask('Lande auf der richtigen Zahl!',()=>`<div style="height:34cqh">${ART.heli()}</div>`,'Gelandet! Der Wanderer fliegt mit nach Hause.'), wordTask(true,'Berg','Gelandet! Der Wanderer fliegt mit nach Hause.')],
 [patternTask(cols(ART.foot),'Da ist der Teddy ja!'), wordTask(false,'Teddy','Da ist der Teddy ja!')],
 [moreTask('Wo sind mehr Spuren?','Wo sind weniger Spuren?',cluster(ART.foot),'Wuff! Der Hund ist wieder da.'), wordTask(true,'Hund','Wuff! Der Hund ist wieder da.')],
 [fetchTask('Hilf den Enten rüber! So viele wollen gehen:',ART.duck,'Alle Enten sind drüben!'), wordTask(false,'Ampel','Alle Enten sind drüben!')],
 [digitTask('Welche Zahl öffnet das Schloss?',()=>box('42cqh',ART.padlock()),'Klick! Das Schloss ist offen.'), wordTask(true,'Schlüssel','Klick! Das Schloss ist offen.')],
 [fetchTask('Das Rad ist locker. So viele Schrauben brauchen wir:',ART.screw,'Das Rad ist fest!'), wordTask(true,'Panne','Das Rad ist fest!')],
 [moreTask('Wo sind mehr Schafe?','Wo sind weniger Schafe?',cluster(ART.sheep),'Alle Schafe sind zurück auf der Wiese!'), wordTask(false,'Schaf','Alle Schafe sind zurück auf der Wiese!')]
];
STUFE2.forEach(([m2,l2],i)=>Object.assign(MISSIONS[i],{m2,l2}));
/* ---------- Stufe 3 (1. Klasse): Plus und Minus bis 20, Zahlen ordnen, Buchstaben, Silben, kurze Wörter ---------- */
const SLOW3=20000;
const C3={
  dots:R('wrong','Schau auf das Punktefeld und zähl nach.'), sum:R('task','Wie viele sind es zusammen?'), there:R('task','So viele sind schon da:'),
  rowNo:R('wrong','Die passt hier nicht. Zähl der Reihe nach.'),
  small:R('wrong','Es gibt noch eine kleinere Zahl.'),
  letter:R('task','Mit welchem Buchstaben fängt das Wort an?'), listen:R('wrong','Hör noch mal genau hin.'),
  count:R('task','Klatsch das Wort mit. Wie viele Silben hat es?'), clap:R('wrong','Klatsch noch mal mit. Zu jeder Silbe gehört ein Bogen.'),
  build:R('task','Bau das Wort aus Silben!'), slow:R('wrong','Das passt noch nicht. Sprich das Wort ganz langsam.'),
  read:R('task','Lies das Wort. Welches Bild passt dazu?'), word:R('task','Welches Wort passt zum Bild?'),
  yes:R('praise','Genau richtig!'), well:R('praise','Richtig gelesen!')
};
/* Rechengeschichte x + y = s. Können 0: bis 10, 1: bis 20 ohne Zehnerübergang, 2: bis 20 mit Zehnerübergang */
function numbers(){
  if(skill.ma===0){ const s=rnd(4,10), y=rnd(1,s-1); return {s,x:s-y,y}; }
  if(skill.ma===1){ const s=rnd(12,20), y=rnd(1,s-10); return {s,x:s-y,y}; }
  const s=rnd(11,18), y=rnd(s-9,9); return {s,x:s-y,y};
}
/* Zwei Zehnerfelder; kind(i) sagt, wie Feld i aussieht: a, b, x (weggenommen), o (fehlt noch) oder leer */
const field=(s,art,kind)=>`<div class="tens">${Array.from({length:s>10?20:10},(_,i)=>{ const k=i<s?kind(i):''; return `<i class="${k}">${k&&k!=='o'?art():''}</i>`; }).join('')}</div>`;
/* how: plus (x + y = ?), minus (s − y = ?) oder miss (x + ? = s). q1 und q2 kommen vor den beiden Zahlen, q3 ist die Frage. */
function calcTask(how,art,q1,q2,q3,end){
  R('task',q1); R('task',q2); R('task',q3); R('end',end);
  return ()=>{
    const big=set.ma>3, {s,x,y}=big?numbers100():numbers(), a={plus:x,minus:s,miss:s}[how], b={plus:y,minus:y,miss:x}[how], want={plus:s,minus:x,miss:y}[how];
    const n=v=>`<b data-n="${v}">${v}</b>`, gap='<b class="gap">?</b>';
    const eq={plus:n(x)+'<u>+</u>'+n(y)+'<u>=</u>'+gap, minus:n(s)+'<u>−</u>'+n(y)+'<u>=</u>'+gap, miss:n(x)+'<u>+</u>'+gap+'<u>=</u>'+n(s)}[how];
    const kind={plus:i=>i<x?'a':'b', minus:i=>i<x?'a':'x', miss:i=>i<x?'a':'o'}[how];
    const show10=()=>$('.v3 .help').innerHTML=big?`<div class="tens2">${how==='plus'?rods(x,'a')+rods(y,'b'):how==='minus'?rods(s,'a')+rods(y,'x'):rods(x,'a')+rods(s,'b')}</div>`:field(s,art,kind);
    const line=[q1,NUMS[a],q2,NUMS[b],q3];
    tPick({v:true, box:'nums', cls:'zc plain', want:String(want), ms:SLOW3, line, right:[NUMS[want],end],
      left:`<div class="v3"><div class="help">${art()}</div><div class="eq">${eq}</div></div>`,
      opts:[want,...(big?near100(want):near(want,1,20))].sort((p,q)=>p-q).map(v=>({k:String(v),html:num(v)})),
      wrong:k=>{ show10(); return [NUMS[k],big?C4.rods:C3.dots,q3]; },
      onRight:()=>{ const g=$('.eq .gap'); g.textContent=want; g.classList.add('in'); }});
    if(!skill.ma) show10();
    stage.querySelectorAll('.eq [data-n]').forEach(e=>e.onclick=()=>say(NUMS[e.dataset.n]));
  };
}
/* Eine Zahl fehlt in der Reihe */
function rowTask(art,end,q){
  R('task',q); R('end',end);
  return ()=>{
    const L=5, big=set.ma>3, d=big?pick([[10],[5,-5,-10],[3,4,6,-3,-4]][skill.ma]):[1,pick([1,-1]),pick([2,-2])][skill.ma], e=Math.abs(d), hi=big?100:skill.ma?20:10, span=e*(L-1);
    const lo=big&&e!==10?e*rnd(1,Math.min(12,Math.floor((hi-span)/e))):rnd(!big&&skill.ma===1?4:1,hi-span);
    const row=Array.from({length:L},(_,i)=>d>0?lo+i*d:lo+span+i*d), g=rnd(1,L-1), want=row[g];
    tPick({v:true, box:'nums', cls:'zc plain', want:String(want), ms:SLOW3, line:q, right:[NUMS[want],end], wrong:k=>[NUMS[k],C3.rowNo],
      left:`<div class="nrow">${row.map((v,i)=>`<div>${art()}<b class="${i===g?'gap':''}" data-n="${i===g?'':v}">${i===g?'?':v}</b></div>`).join('')}</div>`,
      opts:shuffle([want,...big?near100(want,100,row):shuffle([want-2,want-1,want+1,want+2].filter(v=>v>0&&v<=20&&!row.includes(v)).concat(row.includes(want+1)||row.includes(want-1)?[want-3,want+3,want+4,want-4].filter(v=>v>0&&v<=20&&!row.includes(v)):[])).slice(0,2)]).map(v=>({k:String(v),html:num(v)})),
      onRight:()=>{ const e=$('.nrow .gap'); e.textContent=want; e.classList.add('in'); }});
    stage.querySelectorAll('.nrow b').forEach(e=>e.onclick=()=>{ if(e.dataset.n) say(NUMS[e.dataset.n]); });
  };
}
/* Zahlen der Reihe nach antippen, die kleinste zuerst */
function sortTask(q,art,end){
  R('task',q); R('end',end);
  return ()=>{
    const big=set.ma>3, all=Array.from({length:big?99:skill.ma?20:10},(_,i)=>i+1), t=rnd(1,8), z=pick([12,13,24,35,37,46,58,69,79]), y=z%10*10+Math.floor(z/10);
    const set4=big&&skill.ma?shuffle([z,y,...shuffle([...new Set([z+1,z-1,y+1,y-1,z+10])].filter(v=>v<100&&v!==y&&v!==z)).slice(0,2)]):skill.ma<2||big?shuffle(all).slice(0,4):shuffle([t,t+10,...shuffle(all.filter(v=>v!==t&&v!==t+10)).slice(0,2)]), ord=[...set4].sort((a,b)=>a-b); let k=0;
    show(`<div class="row nsort">${set4.map(v=>`<button class="btn pk zc plain" data-k="${v}"><span>${art()}</span>${num(v)}</button>`).join('')}</div>`);
    say(q); const next=()=>arm(`.pk[data-k="${ord[k]}"]`,q,SLOW3); next();
    stage.querySelectorAll('.pk').forEach(b=>b.onclick=()=>{
      if(k>=4||b.classList.contains('in')) return; const v=+b.dataset.k;
      if(v===ord[k]){ b.classList.add('in'); k++; pling(k); if(k<4){ say(NUMS[v]); next(); } else finish([NUMS[v],end]); }
      else { nope(); say([NUMS[v],C3.small]); }
    });
  };
}

/* Wörter in Silben. Bilder kommen aus WORT, dazu ein paar neue mit mehr Silben. */
const PIC=Object.assign(Object.fromEntries(WORDS.map(w=>[w,WORT[w].p])),{ Auto:()=>ART.car(COL.rot), Blume:ART.flower, Telefon:ART.phone,
  Luftballon:()=>ART.balloon(COL.rot), Hubschrauber:ART.heli, Regenbogen:ART.rainbow, Rettungswagen:ART.rtw,
  Zug:ART.train, Burg:ART.burg, Wal:ART.whale, Eis:ART.ice, 'Löwe':ART.lion, Igel:ART.igel, Ziege:ART.goat, Krone:ART.crown, Karotte:ART.carrot, Banane:ART.banana, Pinguin:ART.pinguin, Schlitten:ART.sledge, 'Kürbis':ART.pumpkin, Rakete:ART.rakete,
  Insel:ART.island, Koffer:ART.suitcase, Bagger:ART.bagger, Elefant:ART.elephant, Lampe:ART.lamp, Frosch:ART.frog, Fuchs:ART.fox, Vogel:ART.bird, Krebs:ART.crab, Schwein:ART.pig, Robbe:ART.seal, Schiff:ART.ship, 'Tür':ART.door, Ofen:ART.oven, Eimer:ART.bucket, Kuchen:ART.cake, Biene:ART.bee, Geschenk:ART.gift });
const SILB={};
('Haus Maus Boot Brot Hund Mund Ton-ne Son-ne Kat-ze De-cke Schne-cke Bein Stein Kopf Topf Berg Zwerg Schlüs-sel Schüs-sel Kan-ne Ha-se Na-se Ho-se Do-se '+
 'Tisch Fisch Kuh Schuh Ohr Tor Feu-er-wehr Baum Ball Dra-chen Helm Kü-ken Arm Ap-fel Af-fe Am-pel Ted-dy Schaf Mond Herz Lei-ter '+
 'Zug Burg Wal Eis Lö-we I-gel Zie-ge Kro-ne Ka-rot-te Ba-na-ne Pin-gu-in Schlit-ten Kür-bis Ra-ke-te In-sel Kof-fer Bag-ger E-le-fant Lam-pe Frosch Fuchs Vo-gel Krebs Schwein Rob-be Schiff Tür O-fen Ei-mer Ku-chen Bie-ne Ge-schenk '+
 'Au-to Blu-me Te-le-fon Luft-bal-lon Hub-schrau-ber Re-gen-bo-gen Ret-tungs-wa-gen').split(' ').forEach(s=>SILB[s.replace(/-/g,'')]=s.split('-'));
const W3=Object.keys(SILB); W3.forEach(w=>R('word',w+'!'));
/* Silben abwechselnd rot und blau, wie im Lesebuch */
const colored=w=>`<span class="wd">${SILB[w].map((s,i)=>`<span class="s${i%2}">${s}</span>`).join('')}</span>`;
/* Merkwort zu jedem Buchstaben. Nur Wörter, die so anfangen, wie der Buchstabe klingt. */
const ABC={A:'Affe',B:'Ball',D:'Dose',F:'Feuerwehr',H:'Haus',K:'Katze',L:'Leiter',M:'Maus',N:'Nase',O:'Ohr',R:'Regenbogen',S:'Sonne',T:'Tisch'};
const abc=l=>`${l} wie ${ABC[l]}!`; Object.keys(ABC).forEach(l=>R('word',abc(l)));
const SOUND={B:'D',D:'BT',T:'D',M:'N',N:'M'};   /* klingen oder sehen zu ähnlich aus */
const byLetter=W3.filter(w=>ABC[w[0]]&&!/^S[cpt]|^Au/.test(w));
const POOL={ letter:()=>byLetter, count:()=>W3.filter(w=>skill.le||SILB[w].length<4),
  build:()=>W3.filter(w=>skill.le>1?SILB[w].length>2:SILB[w].length===2),
  read:()=>W3.filter(w=>!NOPIC.includes(w)&&(skill.le||w.length<=4)), word:()=>W3.filter(w=>!NOPIC.includes(w)&&(skill.le||w.length<=4)) };
const NOPIC=['Feuerwehr'];   /* als Bild nicht eindeutig */
/* Bilder, die nicht zusammen zur Wahl stehen, weil beide passen könnten */
const CLASH=['Auto Rettungswagen','Bein Schuh','Kopf Mund','Kopf Nase','Kopf Ohr','Berg Stein','Kanne Topf','Dose Tonne','Boot Schiff','Fisch Wal','Haus Tür','Burg Haus','Fisch Robbe','Robbe Wal'];
const clash=(a,b)=>CLASH.includes([a,b].sort().join(' '));
/* Ähnliche Wörter zum Verwechseln: gleicher Anfang oder gleicher Reim */
function others(w,n){
  const rest=W3.filter(x=>x!==w&&!NOPIC.includes(x)&&!clash(x,w)), rh=x=>WORT[x]&&WORT[w]&&WORT[x].r&&WORT[x].r===WORT[w].r;
  const like=rest.filter(x=>x[0]===w[0]||rh(x)), far=rest.filter(x=>x[0]!==w[0]&&!rh(x)&&(skill.le||x.length<=5));
  return (skill.le>1?shuffle(like).concat(shuffle(far)):shuffle(far)).slice(0,n);
}
const LES={
  letter(w,right,next){
    const l=w[0], n=skill.le?2:1, low=skill.le>1, line=[C3.letter,w+'!'];
    const bad=shuffle(Object.keys(ABC).filter(x=>x!==l&&!(SOUND[l]||'').includes(x))).slice(0,n);
    tPick({v:true, box:'nums', cls:'zc plain', left:pic3(w), want:l, ms:SLOW3, line, wrong:k=>[abc(k),C3.listen,w+'!'], right:[abc(l)].concat(right), next,
      opts:shuffle([l,...bad]).map(x=>({k:x,html:`<b>${low?x.toLowerCase():x}</b>`}))});
  },
  count(w,right,next){
    const n=SILB[w].length, arcs=k=>`<span class="arcs">${'<i></i>'.repeat(k)}</span>`;
    const o=[n,...shuffle([1,2,3,4].filter(x=>x!==n&&Math.abs(x-n)<3)).slice(0,2)].sort();
    tPick({v:true, box:'nums', cls:'zc', left:pic3(w,'<span class="wd">&nbsp;</span>'), want:String(n), ms:SLOW3, line:[C3.count,w+'!'],
      wrong:()=>{ $('.pic3 .wd').outerHTML=colored(w); return [C3.clap,w+'!']; }, right:[NUMS[n],w+'!'].concat(right), next,
      onRight:()=>$('.pic3 .wd').outerHTML=colored(w), opts:o.map(k=>({k:String(k),html:`<b>${k}</b>${arcs(k)}`}))});
  },
  build(w,right,next){
    const syl=SILB[w], pool=[...new Set(W3.flatMap(x=>SILB[x]))].filter(s=>!syl.includes(s)&&!syl.some(t=>t.toLowerCase()===s.toLowerCase()));
    /* Falsche Silben: nur klein geschriebene, und sie dürfen kein anderes Wort ergeben */
    const extra=shuffle(pool.filter(s=>s[0]===s[0].toLowerCase()&&!W3.includes(syl[0]+s))).slice(0,skill.le&&syl.length<4?1:0);
    let k=0; const line=[C3.build,w+'!'];
    show(`<div class="v2">${pic3(w,`<div class="slots">${syl.map(()=>'<i></i>').join('')}</div>`)}<div class="row nums">${shuffle([...syl,...extra]).map(s=>`<button class="btn pk sy" data-k="${s}"><b>${s}</b></button>`).join('')}</div></div>`);
    hearPic(w); say(line); const next1=()=>arm(`.pk[data-k="${syl[k]}"]:not(.in)`,line,SLOW3); next1();
    stage.querySelectorAll('.pk').forEach(b=>b.onclick=()=>{
      if(k>=syl.length||b.classList.contains('in')) return;
      if(b.dataset.k!==syl[k]){ nope(); return say([C3.slow,w+'!']); }
      const i=stage.querySelectorAll('.slots i')[k]; i.textContent=syl[k]; i.className='s'+k%2; b.classList.add('in'); k++; pling(k);
      if(k<syl.length) return next1();
      const r=[w+'!'].concat(right); if(next){ hintSel=null; rearm(); then(r,next); } else finish(r);
    });
  },
  read(w,right,next){
    const o=shuffle([w,...others(w,skill.le?2:1)]);
    tPick({v:true, box:'words', left:`<div class="big">${colored(w)}</div>`, want:w, ms:SLOW3, line:C3.read, wrong:k=>[k+'!',C2.look,C3.read], right:[w+'!'].concat(right), next,
      opts:o.map(x=>({k:x,html:PIC[x]()}))});
  },
  word(w,right,next){
    const o=shuffle([w,...others(w,skill.le?2:1)]);
    tPick({v:true, col:true, cls:'wc', left:pic3(w), want:w, ms:SLOW3, line:C3.word, wrong:k=>[k+'!',C2.look,C3.word], right:[w+'!'].concat(right), next,
      opts:o.map(x=>({k:x,html:colored(x)}))});
  }
};
const pic3=(w,under='')=>`<div class="pic3"><button class="see" data-w="${w}">${PIC[w]()}</button>${under}</div>`;
const hearPic=()=>stage.querySelectorAll('.see').forEach(b=>b.onclick=()=>say(b.dataset.w+'!'));
const cheers3={letter:'yes',count:'yes',build:'yes',read:'well',word:'well'};
/* Zwei Runden: erst das Wort zum Einsatz, dann eine andere Übung mit einem zufälligen Wort */
function readTask(kind,w,end){
  R('end',end);
  return ()=>{ LES[kind](w,[C3[cheers3[kind]],C2.more],()=>{
    const k2=pick(Object.keys(LES).filter(k=>k!==kind)); LES[k2](pick(POOL[k2]().filter(x=>x!==w)),[C3[cheers3[k2]],end]); hearPic();
  }); hearPic(); };
}

/* Zu jedem Einsatz eine Rechen- und eine Leseaufgabe, in derselben Reihenfolge wie MISSIONS */
const pl=(art,q1,q2,end,q3=C3.sum)=>calcTask('plus',art,q1,q2,q3,end), mi=(...a)=>calcTask('minus',...a), fe=(...a)=>calcTask('miss',...a);
const bal=()=>ART.balloon(COL.rot), STUFE3=[
 [mi(ART.flame,'So viele Flammen brennen:','So viele sind schon aus:','Wie viele Flammen brennen noch?','Alle Flammen sind aus!'), readTask('letter','Feuerwehr','Alle Flammen sind aus!')],
 [fe(ART.bucket,'Wir brauchen so viele Eimer:',C3.there,'Wie viele Eimer fehlen noch?','Zisch! Die Tonne ist gelöscht.'), readTask('build','Tonne','Zisch! Die Tonne ist gelöscht.')],
 [sortTask('Jede Leiter hat eine Zahl. Tipp sie der Reihe nach an, die kleinste zuerst!',ART.ladder,'Die Katze kommt runter!'), readTask('read','Katze','Die Katze kommt runter!')],
 [rowTask(bal,'Der Drachen ist wieder da!','Auf einem Luftballon fehlt die Zahl. Welche gehört dahin?'), readTask('build','Drachen','Der Drachen ist wieder da!')],
 [mi(ART.bucket,'So viele Eimer Wasser sind im Keller:','So viele tragen wir raus:','Wie viele Eimer bleiben übrig?','Der Keller ist trocken!'), readTask('read','Haus','Der Keller ist trocken!')],
 [pl(()=>ART.log(60),'So viele Holzstücke liegen links:','So viele liegen rechts:','Genau! Die Straße ist wieder frei.'), readTask('letter','Baum','Genau! Die Straße ist wieder frei.')],
 [pl(ART.oil,'So viele Flecken sind auf der Straße:','So viele sind auf dem Gehweg:','Alle Flecken sind weg!'), readTask('word','Helm','Alle Flecken sind weg!')],
 [pl(ART.duck,'So viele Küken sind schon bei Mama:','So viele sitzen noch im Gully:','Alle Küken sind bei Mama!'), readTask('count','Küken','Alle Küken sind bei Mama!')],
 [rowTask(ART.fish,'Geschafft! Das Boot ist am Ufer.','Bei einem Fisch fehlt die Zahl. Welche gehört dahin?'), readTask('read','Boot','Geschafft! Das Boot ist am Ufer.')],
 [fe(ART.plaster,'So viele Pflaster gehören in den Koffer:','So viele sind schon drin:','Wie viele Pflaster fehlen noch?','Das passt! Das Knie ist versorgt.'), readTask('word','Bein','Das passt! Das Knie ist versorgt.')],
 [mi(ART.star,'So viele Sterne tanzen um den Kopf:','So viele sind schon weg:','Wie viele Sterne tanzen noch?','Ah, das kühlt. Schon viel besser!'), readTask('letter','Kopf','Ah, das kühlt. Schon viel besser!')],
 [fe(ART.roll,'So viele Verbände brauchen wir:',C3.there,'Wie viele Verbände fehlen noch?','Der Verband sitzt!'), readTask('word','Arm','Der Verband sitzt!')],
 [sortTask('Jede Decke hat eine Zahl. Tipp sie der Reihe nach an, die kleinste zuerst!',ART.blanket,'Schön warm! Danke für die große Decke.'), readTask('build','Decke','Schön warm! Danke für die große Decke.')],
 [rowTask(ART.heli,'Gelandet! Der Wanderer fliegt mit nach Hause.','Welche Zahl fehlt auf dem Landeplatz?'), readTask('count','Hubschrauber','Gelandet! Der Wanderer fliegt mit nach Hause.')],
 [rowTask(ART.foot,'Da ist der Teddy ja!','Folge den Spuren! Welche Zahl fehlt?'), readTask('build','Teddy','Da ist der Teddy ja!')],
 [pl(ART.foot,'So viele Spuren sind auf dem Weg:','So viele sind auf der Wiese:','Wuff! Der Hund ist wieder da.'), readTask('read','Hund','Wuff! Der Hund ist wieder da.')],
 [mi(ART.duck,'So viele Enten wollen rüber:','So viele sind schon drüben:','Wie viele Enten fehlen noch?','Alle Enten sind drüben!'), readTask('build','Ampel','Alle Enten sind drüben!')],
 [sortTask('Tipp die Schlüssel der Reihe nach an, die kleinste Zahl zuerst!',()=>ART.key(),'Klick! Das Schloss ist offen.'), readTask('count','Schlüssel','Klick! Das Schloss ist offen.')],
 [fe(ART.screw,'So viele Schrauben brauchen wir:','So viele sind schon fest:','Wie viele Schrauben fehlen noch?','Das Rad ist fest!'), readTask('build','Auto','Das Rad ist fest!')],
 [mi(ART.sheep,'So viele Schafe sind ausgebüxt:','So viele sind schon wieder da:','Wie viele Schafe laufen noch herum?','Alle Schafe sind zurück auf der Wiese!'), readTask('word','Schaf','Alle Schafe sind zurück auf der Wiese!')]
];
STUFE3.forEach(([m3,l3],i)=>Object.assign(MISSIONS[i],{m3,l3}));
/* ---------- Stufe 4 (2. Klasse): Rechnen bis 100, Einmaleins, Uhr, Geld, kurze Sätze ---------- */
const C4={
  rods:R('wrong','Eine Stange ist zehn, ein Punkt ist eins. Zähl noch mal nach.'),
  clock:R('task','Welche Uhr zeigt das?'), dig:R('task','Wie spät ist es? Tipp auf die passende Uhrzeit.'),
  hands:R('wrong','Der kleine Zeiger zeigt die Stunden, der große die Minuten. Schau noch mal.'),
  pay:R('task','Leg genau so viel Geld in das Feld.'), coin:Hn('Tipp auf das Geld, dann liegt es im Feld.'),
  poor:R('wrong','Das ist noch zu wenig Geld.'), rich:R('wrong','Das ist zu viel Geld. Tipp ins Feld, dann geht etwas weg.'),
  full:R('wrong','Das Feld ist voll. Tipp hinein, dann geht etwas weg.'),
  read:R('task','Lies genau. Welches Bild passt dazu?'), gap:R('task','Welches Wort fehlt im Satz?'), truth:R('task','Lies den Satz. Stimmt das?'),
  again:R('wrong','Lies noch mal ganz genau.'), no:R('praise','Genau, das stimmt nicht!'), sun:R('end','Die Sonne scheint.'), moon:R('end','Der Mond scheint.')
};
/* Rechnen bis 100. Können 0: Zehner oder ohne Zehnerübergang, 1: Einer mit Zehnerübergang oder ganze Zehner dazu, 2: zwei zweistellige Zahlen */
function numbers100(){
  let x,y;
  if(skill.ma===0){ if(Math.random()<.5){ x=rnd(1,8)*10; y=rnd(1,10-x/10)*10; } else { const e=rnd(1,8); x=rnd(2,9)*10+e; y=rnd(1,9-e); } }
  else if(skill.ma===1){ if(Math.random()<.6){ const e=rnd(3,9); x=rnd(1,8)*10+e; y=rnd(11-e,9); } else { x=rnd(1,7)*10+rnd(1,9); y=rnd(1,Math.floor((100-x)/10))*10; } }
  else { x=rnd(12,75); y=rnd(12,Math.min(80,100-x)); }
  return {s:x+y,x,y};
}
/* Falsche Antworten, die zu typischen Fehlern passen: um eins oder zehn daneben, Ziffern vertauscht */
function near100(n,hi=100,not=[]){
  const o=[n-10,n+10,n-1,n+1]; if(n>10&&n<100) o.push(n%10*10+Math.floor(n/10)); if(n<12||n>89) o.push(n-2,n+2);
  return shuffle([...new Set(o)].filter(v=>v>0&&v<=hi&&v!==n&&!not.includes(v))).slice(0,2);
}
const num=v=>`<b${set.ma>3&&v>9?` class="${v>99?'h':'z'}"`:''}>${v}</b>`;
/* Zehnerstangen und Einerpunkte */
const rods=(v,c)=>`<div class="rods ${c}">${'<i></i>'.repeat(Math.floor(v/10))}<span>${'<u></u>'.repeat(v%10)}</span></div>`;

/* Einmaleins: n Gruppen mit je m Dingen */
function mulTask(art,q1,q2,q3,end){
  R('task',q1); R('task',q2); R('task',q3); R('end',end);
  return ()=>{
    const m=pick([[2,5,10],[2,3,4,5,10],[3,4,6,7,8,9]][skill.ma]), n=rnd(2,skill.ma?10:5), want=n*m;
    const show10=()=>$('.v3 .help').innerHTML=`<div class="arr" style="--m:${m};--k:${n}">${`<div>${'<i></i>'.repeat(m)}</div>`.repeat(n)}</div>`;
    tPick({v:true, box:'nums', cls:'zc plain', want:String(want), ms:SLOW3, line:[q1,NUMS[n],q2,NUMS[m],q3], right:[NUMS[want],end],
      left:`<div class="v3"><div class="help">${art()}</div><div class="eq"><b data-n="${n}">${n}</b><u>·</u><b data-n="${m}">${m}</b><u>=</u><b class="gap">?</b></div></div>`,
      opts:[want,...shuffle([...new Set([want-m,want+m,want+n,want-n,n+m,want+1])].filter(v=>v>0&&v<=100&&v!==want)).slice(0,2)].sort((a,b)=>a-b).map(v=>({k:String(v),html:num(v)})),
      wrong:k=>{ show10(); return [NUMS[k],C3.dots,q3]; }, onRight:()=>{ const g=$('.eq .gap'); g.textContent=want; g.classList.add('in'); }});
    if(!skill.ma) show10();
    stage.querySelectorAll('.eq [data-n]').forEach(e=>e.onclick=()=>say(NUMS[e.dataset.n]));
  };
}

/* Uhr: h = 1 bis 12, q = Viertelstunden (0 volle Stunde, 1 Viertel nach, 2 halb, 3 Viertel vor) */
const HOUR=h=>NUM[(h-1)%12+1];
const timeLine=(h,q)=>[`Es ist ${h===1?'ein':NUM[h]} Uhr.`,`Es ist Viertel nach ${HOUR(h)}.`,`Es ist halb ${HOUR(h+1)}.`,`Es ist Viertel vor ${HOUR(h+1)}.`][q];
for(let h=1;h<=12;h++) for(let q=0;q<4;q++) R('end',timeLine(h,q));
ART.clock=(h,q)=>{
  const hand=(deg,len,w,c)=>{ const a=deg*Math.PI/180; return `<path d="M50 50L${(50+len*Math.sin(a)).toFixed(1)} ${(50-len*Math.cos(a)).toFixed(1)}" fill="none" style="stroke:${c};stroke-width:${w}"/>`; };
  return S('100 100',`<circle cx="50" cy="50" r="47" fill="#fff"/>${Array.from({length:12},(_,i)=>{ const a=(i+1)*Math.PI/6; return `<text class="ns" x="${(50+37*Math.sin(a)).toFixed(1)}" y="${(50-37*Math.cos(a)+4.3).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#2a2a3a">${i+1}</text>`; }).join('')}${hand(h*30+q*7.5,20,6,'#e5352b')}${hand(q*90,30,4,'#1f5fc0')}<circle cx="50" cy="50" r="3" fill="#2a2a3a"/>`);
};
/* Mit Sonne ist es 7 bis 18 Uhr, mit Mond 19 bis 6 Uhr */
const digital=(h,q,day)=>`${day?(h<7?h+12:h):h===12?0:h>6?h+12:h}:${['00','15','30','45'][q]}`;
function clockTask(end){
  R('end',end);
  return ()=>{
    const h=rnd(1,12), q=skill.ma?rnd(0,3):pick([0,2]), qs=skill.ma?[0,1,2,3]:[0,2], id=(a,b)=>a+'_'+b, t=timeLine(h,q), nx=h%12+1, pv=(h+10)%12+1;
    const o=[[h,q],...shuffle([[nx,q],[pv,q],...qs.filter(x=>x!==q).map(x=>[h,x]),...(q===3?[[nx,3]]:q===1?[[h,3]]:[])].filter((v,i,a)=>a.findIndex(w=>id(...w)===id(...v))===i)).slice(0,2)];
    if(skill.ma<2) return tPick({box:'clocks', want:id(h,q), ms:SLOW3, line:[t,C4.clock], right:[t,end], wrong:k=>[timeLine(...k.split('_').map(Number)),C4.hands,t],
      opts:shuffle(o).map(v=>({k:id(...v),html:ART.clock(...v)}))});
    const day=Math.random()<.5;
    tPick({v:true, box:'nums', cls:'dig', want:id(h,q), ms:SLOW3, line:C4.dig, right:[t,end], wrong:k=>[timeLine(...k.split('_').map(Number)),C4.hands],
      left:`<div class="bigclock">${ART.clock(h,q)}<div class="day">${day?ART.sun():ART.moon()}</div></div>`, opts:shuffle(o).map(v=>({k:id(...v),html:`<b>${digital(v[0],v[1],day)}</b>`}))});
  };
}

/* Geld: genau passend bezahlen */
ART.coin=v=>v<5
  ?S('60 60',`<circle cx="30" cy="30" r="27" fill="${v===1?'#ffd23f':'#d7dbe0'}"/><circle cx="30" cy="30" r="18" fill="${v===1?'#d7dbe0':'#ffd23f'}"/><text class="ns" x="30" y="39" text-anchor="middle" font-size="26" font-weight="800" fill="#2a2a3a">${v}</text>`)
  :S('100 60',`<rect x="3" y="5" width="94" height="50" rx="5" fill="${{5:'#b9c3c9',10:'#f2938c',20:'#7fb2ea'}[v]}"/><circle cx="76" cy="30" r="13" fill="#ffffff90"/><text class="ns" x="36" y="41" text-anchor="middle" font-size="32" font-weight="800" fill="#2a2a3a">${v}</text>`);
function payTask(q,art,end){
  R('task',q); R('end',end);
  return ()=>{
    const cash=[[1,2,5],[1,2,5,10],[1,2,10,20]][skill.ma], n=rnd(...[[4,10],[11,30],[31,79]][skill.ma]), MAX=12; let on=[], done=false;
    const sum=()=>on.reduce((a,b)=>a+b,0);
    show(`<div class="btn zc price" id="soll"><span>${art()}</span><b>${n} €</b></div><div class="shelf cash" id="sh"></div>
      <div class="till">${cash.map(v=>`<button class="btn" data-c="${v}">${ART.coin(v)}</button>`).join('')}<button class="btn ok" id="ok">${ART.check()}</button></div>`);
    say([q,NUMS[n],C4.pay]);
    const upd=()=>{ $('#sh').innerHTML=on.map(v=>`<div class="o">${ART.coin(v)}</div>`).join(''); const r=n-sum();
      r===0?arm('#ok',C2.ok):r<0?arm('#sh',C4.rich,SLOW3):on.length>=MAX?arm('#sh',C4.full,SLOW3):arm(`[data-c="${Math.max(...cash.filter(v=>v<=r))}"]`,C4.coin,SLOW3); };
    upd();
    $('#soll').onclick=()=>say([q,NUMS[n]]);
    stage.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ if(done) return; if(on.length>=MAX) return say(C4.full); on.push(+b.dataset.c); pling(on.length); if(sum()<=100) say(NUMS[sum()]); upd(); });
    $('#sh').onclick=()=>{ if(done||!on.length) return; on.pop(); tone(400,0,.15,'triangle',.15); upd(); if(on.length&&sum()<=100) say(NUMS[sum()]); };
    $('#ok').onclick=()=>{ if(done) return; const s=sum();
      if(s===n){ done=true; fanfare(); finish([NUMS[n],end]); } else { nope(); say(s<n?[C4.poor,q,NUMS[n]]:C4.rich); } };
  };
}

/* Sätze: Vorlage mit Lücke, drei Wörter und dazu je ein Bild. sc() setzt ein Bild aus Teilen zusammen: [Zeichnung, links %, unten %, Höhe %] */
const sc=(...p)=>`<div class="scn">${p.map(([a,l,b,h])=>`<div style="left:${l}%;bottom:${b}%;height:${h}%">${a}</div>`).join('')}</div>`;
const herd=(art,h,n)=>Array.from({length:n},(_,i)=>[art(),n<5?[27,73,27,73][i]:[20,50,80,20,50,80][i],i<(n<5?2:3)?56:14,h]);
const TEXT=[
 ['Vor dem Haus steht {}.',{'ein Auto':ART.car,'ein Baum':ART.tree,'ein Hund':ART.hound},x=>sc([ART.home(),42,30,64],[x(),66,2,44])],
 ['Die {} Tonne brennt.',{blaue:COL.blau,gelbe:COL.gelb,rote:COL.rot},x=>sc([ART.flame(),50,46,52],[ART.bin(x),50,2,58])],
 ['Auf dem Baum sitzt {}.',{'eine Katze':ART.cat,'ein Affe':ART.monkey,'ein Küken':ART.duck},x=>sc([ART.tree(),50,0,78],[x(),50,64,34])],
 ['Der Drachen fliegt über {}.',{'das Haus':ART.home,'den Baum':ART.tree,'den Berg':ART.mount},x=>sc([ART.kite(),50,54,44],[x(),50,2,48])],
 ['Im Keller schwimmt {}.',{'ein Schuh':ART.shoe,'ein Ball':ART.ball,'ein Topf':ART.pot},x=>sc([x(),50,34,36],['<div class="wet"></div>',50,4,44])],
 ['Auf der Straße liegen {} Äste.',{zwei:2,drei:3,vier:4},n=>sc(['<div class="strt"></div>',50,2,96],...Array.from({length:n},(_,i)=>[ART.log(110),50,8+i*22,17]))],
 ['Das {} Auto steht neben dem Öl.',{rote:COL.rot,blaue:COL.blau,gelbe:COL.gelb},x=>sc([ART.car(x),42,30,48],[ART.oil(),78,4,28])],
 ['Im Gully sitzen {} Küken.',{zwei:2,vier:4,sechs:6},n=>sc(['<div class="grate"></div>',50,2,96],...herd(ART.duck,n<5?30:22,n))],
 ['Neben dem Boot schwimmt {}.',{'eine Ente':ART.duck,'ein Fisch':ART.fish,'ein Ball':ART.ball},x=>sc(['<div class="wet"></div>',50,2,40],[ART.boat(),34,24,56],[x(),78,12,26])],
 ['Auf dem Pflaster ist {}.',{'ein Herz':ART.heart,'ein Stern':ART.star,'eine Blume':ART.flower},x=>sc(['<div class="plst"></div>',50,24,52],[x(),50,33,34])],
 ['Das Kind hat {} auf dem Kopf.',{'einen Helm':ART.helmet,'einen Topf':ART.pot,'einen Apfel':ART.apple},x=>sc([ART.head(),50,2,64],[x(),50,58,34])],
 ['Neben dem Arm liegt {}.',{'ein Teddy':ART.teddy,'ein Apfel':ART.apple,'ein Schuh':ART.shoe},x=>sc([ART.armpic(),50,58,32],[x(),50,6,42])],
 ['Das Kind bekommt eine {} Decke.',{rote:COL.rot,gelbe:COL.gelb,grüne:COL.grün},x=>sc([ART.head(),50,42,54],[ART.blanket(x),50,2,54])],
 ['Der Hubschrauber fliegt über {}.',{'das Boot':ART.boat,'das Haus':ART.home,'den Berg':ART.mount},x=>sc([ART.heli(),50,58,40],[x(),50,2,48])],
 ['Der Teddy sitzt {} dem Tisch.',{auf:0,unter:1,neben:2},i=>sc([ART.table(),i>1?33:50,4,i>1?42:52],[ART.teddy(),[50,50,82][i],[49,5,4][i],[46,34,46][i]])],
 ['Der Hund findet {}.',{'einen Ball':ART.ball,'einen Schuh':ART.shoe,'ein Brot':ART.bread},x=>sc([ART.hound(),40,30,60],[x(),76,4,32])],
 ['Hinter der Ente läuft {}.',{'ein Schaf':ART.sheep,'eine Maus':ART.mouse,'eine Katze':ART.cat},x=>sc([ART.duck(),78,18,36],[x(),28,18,34])],
 ['Der Schlüssel liegt {} dem Stein.',{auf:0,unter:1,neben:2},i=>sc([ART.stone(),i>1?35:50,[8,40,16][i],i>1?46:54],[ART.key(),[50,50,84][i],[60,2,14][i],[38,36,50][i]])],
 ['Neben dem Auto steht {}.',{'eine Leiter':ART.ladder,'ein Eimer':ART.bucket,'ein Kind':ART.person},x=>sc([ART.car(COL.rot),34,14,38],[x(),82,12,44])],
 ['Auf der Wiese stehen {} Schafe.',{zwei:2,drei:3,sechs:6},n=>sc(['<div class="lawn"></div>',50,2,96],...herd(ART.sheep,n<5?32:24,n))]
].map(([t,w,pic])=>({ words:Object.keys(w), pic:k=>pic(w[k]), text:k=>t.replace('{}',k), holes:t.split('{}') }));
TEXT.forEach(g=>g.words.forEach(k=>R('end',g.text(k))));
ART.wrongx=()=>S('60 60',`<path d="M14 14l32 32M46 14L14 46" fill="none" style="stroke:#fff;stroke-width:15"/><path d="M14 14l32 32M46 14L14 46" fill="none" style="stroke:#e5352b;stroke-width:9"/>`);
/* Nach dem zweiten Fehler liest die Stimme den Satz vor */
const reread=(...t)=>miss>1?[C4.again,...t]:C4.again;
const SENT={
  pick(g,right,next){
    const w=pick(g.words), a=shuffle(g.words.filter(x=>x!==w)), sky=skill.le>1?pick(['sun','moon']):'', other=sky==='sun'?'moon':'sun';
    const o=sky?[[w,sky],[w,other],[a[0],sky],[a[0],other]]:[w,...a].slice(0,skill.le?3:2).map(x=>[x,'']), full=[g.text(w),sky&&C4[sky]];
    tPick({v:true, box:'words sents', left:`<div class="big snt">${full.filter(Boolean).join(' ')}</div>`, want:w+'_'+sky, ms:SLOW3, line:C4.read, wrong:()=>reread(...full), right:[...full,...right], next,
      opts:shuffle(o).map(([x,s])=>({k:x+'_'+s,html:`<div class="sky">${g.pic(x)}${s?`<div class="corner">${ART[s]()}</div>`:''}</div>`}))});
  },
  gap(g,right,next){
    const w=pick(g.words), o=shuffle([w,...shuffle(g.words.filter(x=>x!==w))].slice(0,skill.le?3:2));
    tPick({v:true, box:'wordrow', cls:'wc', left:`<div class="pic4">${g.pic(w)}</div><div class="big snt">${g.holes[0]}<span class="gap">${'&nbsp;'.repeat(12)}</span>${g.holes[1]}</div>`,
      want:w, ms:SLOW3, line:C4.gap, wrong:()=>reread(g.text(w)), right:[g.text(w),...right], next, onRight:()=>{ const e=$('.snt .gap'); e.textContent=w; e.classList.add('in'); },
      opts:o.map(x=>({k:x,html:`<span class="wd">${x}</span>`}))});
  },
  truth(g,right,next){
    const w=pick(g.words), yes=Math.random()<.5, t=yes?w:pick(g.words.filter(x=>x!==w));
    tPick({v:true, box:'yesno', cls:'zc', left:`<div class="pic4">${g.pic(w)}</div><div class="big snt">${g.text(t)}</div>`, want:yes?'ja':'nein', ms:SLOW3, line:C4.truth,
      wrong:()=>reread(g.text(t)), right:[...(yes?[g.text(t),C3.yes]:[C4.no,g.text(w)]),...right.filter(x=>x!==C3.well)], next,
      opts:[{k:'ja',html:ART.check()},{k:'nein',html:ART.wrongx()}]});
  }
};
/* Zwei Runden: erst der Satz zum Einsatz, dann eine andere Übung mit einem zufälligen Satz */
function sentTask(i,end){
  R('end',end); const kinds=Object.keys(SENT), kind=kinds[i%3];
  return ()=>SENT[kind](TEXT[i],[C3.well,C2.more],()=>SENT[pick(kinds.filter(k=>k!==kind))](pick(TEXT.filter((_,j)=>j!==i)),[C3.well,end]));
}

/* Zu jedem Einsatz eine Rechen- und eine Leseaufgabe. Wo null steht, gilt die Rechengeschichte aus Stufe 3, nur mit größeren Zahlen. */
const STUFE4=[
 mulTask(ART.bucket,'So viele Feuerwehrleute kommen:','Jeder bringt so viele Eimer mit:','Wie viele Eimer sind es zusammen?','Alle Flammen sind aus!'),
 null, clockTask('Die Katze kommt runter!'), null, null, null,
 payTask('So viele Euro kostet der neue Helm:',ART.helmet,'Alle Flecken sind weg!'),
 mulTask(ART.duck,'So viele Enten-Mamas sind da:','Jede hat so viele Küken:','Wie viele Küken sind es zusammen?','Alle Küken sind bei Mama!'),
 clockTask('Geschafft! Das Boot ist am Ufer.'),
 payTask('So viele Euro kosten die Pflaster:',ART.plaster,'Das passt! Das Knie ist versorgt.'),
 null, null,
 payTask('So viele Euro kostet die warme Decke:',ART.blanket,'Schön warm! Danke für die große Decke.'),
 clockTask('Gelandet! Der Wanderer fliegt mit nach Hause.'),
 null, null,
 mulTask(ART.duck,'So viele Reihen Enten laufen los:','In jeder Reihe sind so viele Enten:','Wie viele Enten sind es zusammen?','Alle Enten sind drüben!'),
 null,
 mulTask(ART.wheel,'So viele Räder liegen da:','Jedes Rad braucht so viele Schrauben:','Wie viele Schrauben sind es zusammen?','Das Rad ist fest!'),
 null
];
const ENDE=['Alle Flammen sind aus!','Zisch! Die Tonne ist gelöscht.','Die Katze kommt runter!','Der Drachen ist wieder da!','Der Keller ist trocken!','Genau! Die Straße ist wieder frei.','Alle Flecken sind weg!',
 'Alle Küken sind bei Mama!','Geschafft! Das Boot ist am Ufer.','Das passt! Das Knie ist versorgt.','Ah, das kühlt. Schon viel besser!','Der Verband sitzt!','Schön warm! Danke für die große Decke.',
 'Gelandet! Der Wanderer fliegt mit nach Hause.','Da ist der Teddy ja!','Wuff! Der Hund ist wieder da.','Alle Enten sind drüben!','Klick! Das Schloss ist offen.','Das Rad ist fest!','Alle Schafe sind zurück auf der Wiese!'];
STUFE4.forEach((m4,i)=>Object.assign(MISSIONS[i],{m4:m4||MISSIONS[i].m3,l4:sentTask(i,ENDE[i])}));

/* ---------- Noch mehr Einsätze: jeder bringt seine Aufgaben für alle vier Stufen gleich mit ---------- */
const WASSER=W+'Wasser.', LOESCH='Wer kann löschen?', FLIEG='Wer kann fliegen?', LEIT=W+'eine Leiter.', LEITQ='Wer hat eine Leiter?', HELF=W+'starke Helfer.';
const per=()=>ART.person(pick(Object.values(COL)));
const NEU=[
 /* Feuerwehr */
 {right:'fw', call:'Oh nein, das Haus brennt!', need:WASSER, ask:LOESCH, end:'Das Haus ist gelöscht!', pic:()=>box('90%',ART.villa())+box('55%',ART.flame()), goal:ART.villa,
  task:sprayTask({line:'Spritz Wasser auf die Flammen!',end:'Das Haus ist gelöscht!',bg:at(62,0,74,ART.villa()),slots:[[44,33],[62,33],[80,33],[44,8],[80,8],[62,68]]}),
  m2:howMany('Wie viele Fenster brennen?',ART.flame,'Das Haus ist gelöscht!'), l2:[true,'Haus'], l3:['read','Haus'],
  m3:mi(ART.flame,'So viele Fenster brennen:','So viele sind schon gelöscht:','Wie viele Fenster brennen noch?','Das Haus ist gelöscht!'),
  text:['Aus dem {} kommt Rauch.',{Haus:ART.home,Topf:ART.pot,Auto:()=>ART.car(COL.rot)},x=>sc([ART.smoke(),50,52,46],[x(),50,2,54])]},
 {right:'fw', ort:'stadt', call:'Im Hochhaus ist Rauch! Die Leute stehen am Fenster.', need:LEIT, ask:LEITQ, end:'Alle sind sicher unten!', pic:()=>box('100%',ART.tower())+box('40%',ART.smoke(),'align-self:flex-start'), goal:ART.tower,
  task:countTask({h:19,art:per,bg:at(50,0,86,ART.tower()),slots:[[37.5,70],[50,42],[62.5,70],[37.5,14],[62.5,42]],dest:i=>[i%2?92-(i>2?12:0):6+i*6,0],
   thing:'Leute warten',tip:'Hol alle mit der Leiter runter!',hint:'Tipp auf einen Menschen am Fenster.',end:'Alle sind sicher unten!'}),
  m2:orderTask('Tipp vom kleinsten zum größten Haus!',(i,n)=>box(`min(${15+i*(27/(n-1))}cqh,${7+i*(9/(n-1))}cqw)`,ART.tower()),'Alle sind sicher unten!'), l2:[false,'Feuerwehr'], l3:['build','Leiter'],
  m3:fe(per,'So viele Leute wohnen im Haus:','So viele sind schon unten:','Wie viele Leute fehlen noch?','Alle sind sicher unten!'),
  m4:mulTask(ART.tower,'So viele Stockwerke hat das Haus:','In jedem wohnen so viele Leute:','Wie viele Leute sind es zusammen?','Alle sind sicher unten!'),
  text:['Am Fenster sitzt {}.',{'eine Katze':ART.cat,'ein Hase':ART.rabbit,'ein Affe':ART.monkey},x=>sc([ART.window(),50,2,96],[x(),50,8,46])]},
 {right:'fw', ort:'hof', call:'Oh je, die Scheune brennt! Die Tiere müssen raus.', need:HELF, ask:'Wer rettet die Tiere?', end:'Alle Tiere sind gerettet!', pic:()=>box('90%',ART.barn())+box('45%',ART.cow()), goal:ART.barn,
  task:countTask({h:22,art:ART.cow,bg:at(24,14,72,ART.barn())+'<div class="meadow"></div>',slots:[[12,2],[27,24],[40,2],[14,46],[36,48]],dest:i=>[73+(i%2)*16,8+i*14],
   thing:'Kühe sind noch drin',tip:'Tipp auf jede Kuh.',hint:'Tipp auf eine Kuh.',end:'Alle Tiere sind gerettet!'}),
  m2:moreTask('Wo sind mehr Kühe?','Wo sind weniger Kühe?',cluster(ART.cow),'Alle Tiere sind gerettet!'), l2:[true,'Kuh'], l3:['word','Kuh'],
  m3:pl(ART.cow,'So viele Kühe sind schon draußen:','So viele stehen noch in der Scheune:','Alle Tiere sind gerettet!'),
  text:['Vor der Scheune steht {}.',{'ein Pferd':ART.horse,'ein Schaf':ART.sheep,'ein Hund':ART.hound},x=>sc([ART.barn(),50,26,72],[x(),50,2,40])]},
 {right:'fw', ort:'stadt', call:'Oh je, aus dem Auto kommen Flammen!', need:WASSER, ask:LOESCH, end:'Das Auto ist gelöscht!', pic:()=>box('55%',ART.car(COL.blau))+box('50%',ART.flame()), goal:()=>ART.car(COL.blau),
  task:sprayTask({line:'Spritz Wasser auf die Flammen!',end:'Das Auto ist gelöscht!',bg:at(62,4,56,ART.car(COL.blau)),slots:[[42,28],[55,46],[70,46],[82,28],[62,10]]}),
  m2:patternTask(cols(ART.car),'Das Auto ist gelöscht!'), l2:[true,'Tonne'], l3:['count','Auto'],
  m3:sortTask('Jedes Auto hat eine Zahl. Tipp sie der Reihe nach an, die kleinste zuerst!',()=>ART.car(COL.blau),'Das Auto ist gelöscht!'),
  text:['Das {} Auto qualmt.',{grüne:COL.grün,blaue:COL.blau,gelbe:COL.gelb},x=>sc([ART.smoke(),50,50,46],[ART.car(x),50,4,54])]},
 {right:'fw', ort:'wald', call:'Im Wald brennt es!', need:WASSER, ask:LOESCH, end:'Der Wald ist gerettet!', pic:()=>box('90%',ART.tree())+box('45%',ART.flame())+box('70%',ART.tree()), goal:ART.tree,
  task:sprayTask({line:'Spritz Wasser auf die Flammen!',end:'Der Wald ist gerettet!',bg:at(44,0,62,ART.tree())+at(68,6,76,ART.tree())+at(89,0,60,ART.tree()),slots:[[40,26],[52,4],[62,40],[74,56],[78,6],[91,30]]}),
  m2:howMany('Wie viele Bäume stehen im Wald?',ART.tree,'Der Wald ist gerettet!'), l2:[false,'Baum'], l3:['letter','Regenbogen'],
  m3:rowTask(ART.tree,'Der Wald ist gerettet!','An einem Baum fehlt die Zahl. Welche gehört dahin?'), m4:clockTask('Der Wald ist gerettet!'),
  text:['Im Wald sitzt {} unter dem Baum.',{'ein Hase':ART.rabbit,'eine Maus':ART.mouse,'ein Zwerg':ART.dwarf},x=>sc([ART.tree(),42,4,92],[x(),74,4,34])]},
 {right:'fw', call:'Hust, hust! Der Kuchen im Ofen ist verbrannt.', need:'Der Rauch muss raus.', ask:'Wer hilft gegen den Rauch?', end:'Der Rauch ist weg!', pic:()=>box('75%',ART.oven())+box('50%',ART.smoke(),'align-self:flex-start'), goal:ART.home,
  task:countTask({h:30,art:ART.window,swap:ART.windowopen,bg:at(50,4,34,ART.oven()),slots:[[14,56],[38,56],[62,56],[86,56],[14,10]],n:[2,5],
   thing:'Fenster sind zu',tip:'Mach jedes Fenster auf!',hint:'Tipp auf ein Fenster.',end:'Der Rauch ist weg!'}),
  m2:fetchTask('Wir backen neue Kuchen! So viele brauchen wir:',ART.cake,'Der Rauch ist weg!'), l2:[true,'Brot'], l3:['read','Brot'],
  m3:fe(ART.cake,'So viele Kuchen wollen wir backen:',C3.there,'Wie viele Kuchen fehlen noch?','Der Rauch ist weg!'), m4:payTask('So viele Euro kostet der neue Kuchen:',ART.cake,'Der Rauch ist weg!'),
  text:['Auf dem Ofen steht {}.',{'ein Topf':ART.pot,'ein Kuchen':ART.cake,'eine Kanne':ART.jug},x=>sc([ART.oven(),50,2,58],[x(),50,59,36])]},
 {right:'fw', ort:'abend', call:'Das Lagerfeuer ist viel zu groß!', need:WASSER, ask:LOESCH, end:'Zisch! Das Feuer ist aus.', pic:()=>box('70%',ART.fire())+box('60%',ART.tent()), goal:ART.tent,
  task:dragTask({h:30,art:ART.bucket,from:[16,40],to:[62,28],bg:at(86,34,34,ART.tent())+at(62,12,36,ART.fire()),line:'Zieh den Eimer zum Feuer!',end:'Zisch! Das Feuer ist aus.'}),
  m2:moreTask('Wo sind mehr Zelte?','Wo sind weniger Zelte?',cluster(ART.tent),'Zisch! Das Feuer ist aus.'), l2:[true,'Stein'], l3:['letter','Mond'],
  m3:pl(ART.tent,'So viele Zelte stehen am See:','So viele stehen im Wald:','Zisch! Das Feuer ist aus.'), m4:mulTask(ART.tent,'So viele Zelte stehen da:','In jedem schlafen so viele Kinder:','Wie viele Kinder sind es zusammen?','Zisch! Das Feuer ist aus.'),
  text:['Neben dem Feuer liegt {}.',{'ein Stein':ART.stone,'ein Ball':ART.ball,'ein Schuh':ART.shoe},x=>sc([ART.fire(),34,6,64],[x(),78,6,32])]},
 {right:'fw', ort:'hof', call:'Das Pferd steckt im Graben fest!', need:HELF, ask:'Wer zieht das Pferd raus?', end:'Das Pferd ist wieder frei!', pic:()=>box('85%',ART.horse())+box('30%',ART.drop()), goal:ART.horse,
  task:dragTask({h:36,art:ART.horse,from:[20,18],to:[78,56],bg:'<div class="graben"></div>',tgt:'<div class="pad gr"></div>',line:'Zieh das Pferd auf die Wiese!',end:'Das Pferd ist wieder frei!'}),
  m2:digitTask('In welchen Stall gehört das Pferd?',()=>box('34cqh',ART.horse()),'Das Pferd ist wieder frei!'), l2:[false,'Helm'], l3:['build','Hase'],
  m3:mi(ART.apple,'So viele Äpfel haben wir für das Pferd:','So viele hat es schon gefressen:','Wie viele Äpfel sind noch da?','Das Pferd ist wieder frei!'),
  text:['Neben dem Pferd steht {}.',{'ein Eimer':ART.bucket,'ein Kind':ART.person,'ein Schaf':ART.sheep},x=>sc([ART.horse(),36,12,62],[x(),80,8,42])]},
 {right:'fw', ort:'regen', call:'Der Sturm hat ein Loch ins Dach gemacht!', need:LEIT, ask:LEITQ, end:'Das Dach ist wieder dicht!', pic:()=>box('70%',ART.roof())+box('40%',ART.drop()), goal:ART.home,
  task:shapeTask(w=>`<div class="dachl">${ART.roof()}<div id="w">${shape(w,'#3b3b4a')}</div></div>`,k=>shape(k,'#c98432'),'','Welches Brett passt auf das Loch?','Das Dach ist wieder dicht!',()=>{$('#w').style.filter='invert(.45) sepia(1) saturate(3)'}),
  m2:patternTask(Object.keys(SHAPES).map((k,i)=>()=>shape(k,Object.values(COL)[i])),'Das Dach ist wieder dicht!'), l2:[true,'Topf'], l3:['word','Haus'],
  m3:fe(()=>ART.log(60),'So viele Bretter brauchen wir:',C3.there,'Wie viele Bretter fehlen noch?','Das Dach ist wieder dicht!'), m4:payTask('So viele Euro kostet das Holz:',()=>ART.log(60),'Das Dach ist wieder dicht!'),
  text:['Auf dem Dach sitzt {}.',{'ein Küken':ART.duck,'eine Katze':ART.cat,'ein Affe':ART.monkey},x=>sc([ART.home(),50,2,62],[x(),50,56,38])]},
 /* Rettung */
 {right:'rtw', ort:'stadt', call:'Aua! Ein Kind ist vom Fahrrad gefallen.', need:W+'viele Pflaster.', ask:'Wer hat ein Pflaster?', end:'Alles verbunden! Tut gar nicht mehr weh.', pic:()=>box('60%',ART.bike())+box('50%',ART.sad()), goal:ART.bike,
  task:countTask({h:15,art:()=>S('60 40','<path d="M8 12l30-4M12 22l36-6M16 32l28-4" fill="none" style="stroke:#e5352b;stroke-width:5"/>'),swap:ART.plaster,bg:at(50,20,50,ART.armpic()),slots:[[44,48],[58,36],[69,52],[78,34],[88,48]],
   thing:'Kratzer',tip:'Kleb auf jeden Kratzer ein Pflaster!',hint:'Tipp auf einen Kratzer.',end:'Alles verbunden! Tut gar nicht mehr weh.'}),
  m2:fetchTask('Hol die Pflaster! So viele brauchen wir:',ART.plaster,'Alles verbunden! Tut gar nicht mehr weh.'), l2:[false,'Helm'], l3:['read','Schuh'],
  m3:rowTask(ART.bike,'Alles verbunden! Tut gar nicht mehr weh.','Bei einem Fahrrad fehlt die Zahl. Welche gehört dahin?'), m4:payTask('So viele Euro kostet die neue Klingel:',ART.bike,'Alles verbunden! Tut gar nicht mehr weh.'),
  text:['Neben dem Fahrrad liegt {}.',{'ein Helm':ART.helmet,'ein Apfel':ART.apple,'ein Teddy':ART.teddy},x=>sc([ART.bike(),40,32,50],[x(),76,4,36])]},
 {right:'rtw', ort:'abend', call:'Das Kind ist ganz heiß. Es hat Fieber.', need:W+'ein Thermometer.', ask:'Wer kann Fieber messen?', end:'Gemessen! Jetzt schnell ins Bett.', pic:()=>box('80%',ART.sad())+box('75%',ART.thermo(.7)), goal:ART.home,
  task:stepsTask({btn:()=>ART.thermo(.4),intro:'Miss das Fieber! Tipp auf das Thermometer und zähl mit.',hint:'Tipp auf das Thermometer.',scene:()=>`<div style="height:44cqh">${ART.sad()}</div><div id="th" style="height:78cqh">${ART.thermo(0)}</div>`,
   step:(k,n)=>$('#th').innerHTML=ART.thermo(k/n),end:'Gemessen! Jetzt schnell ins Bett.'}),
  m2:orderTask('Tipp vom kältesten zum heißesten Thermometer!',(i,n)=>box('40cqh',ART.thermo(.05+i*(.95/(n-1)))),'Gemessen! Jetzt schnell ins Bett.'), l2:[true,'Nase'], l3:['letter','Nase'],
  m3:mi(ART.cup,'So viele Tassen Tee haben wir gekocht:','So viele sind schon leer:','Wie viele Tassen sind noch voll?','Gemessen! Jetzt schnell ins Bett.'), m4:clockTask('Gemessen! Jetzt schnell ins Bett.'),
  text:['Auf dem Tisch steht {}.',{'eine Tasse':ART.cup,'eine Kanne':ART.jug,'ein Topf':ART.pot},x=>sc([ART.table(),50,2,52],[x(),50,45,42])]},
 {right:'rtw', ort:'wiese', call:'Aua! Eine Biene hat gestochen.', need:W+'etwas Kaltes.', ask:'Wer kann kühlen?', end:'Der Stich ist gekühlt!', pic:()=>box('55%',ART.bee())+box('50%',ART.sad()), goal:ART.flower,
  task:dragTask({h:20,art:ART.coolpack,from:[16,76],to:[62,30],bg:at(50,14,36,ART.armpic())+at(80,64,18,ART.bee()),tgt:`<div style="height:9cqh">${S('40 40','<circle cx="20" cy="20" r="15" fill="#ff6b5e"/>')}</div>`,line:'Leg das Kühlkissen auf den Stich!',end:'Der Stich ist gekühlt!'}),
  m2:howMany('Wie viele Bienen summen hier?',ART.bee,'Der Stich ist gekühlt!'), l2:[false,'Arm'], l3:['build','Blume'],
  m3:pl(ART.bee,'So viele Bienen sitzen auf der Blume:','So viele fliegen herum:','Der Stich ist gekühlt!'), m4:mulTask(ART.flower,'So viele Blumen blühen hier:','Auf jeder sitzen so viele Bienen:','Wie viele Bienen sind es zusammen?','Der Stich ist gekühlt!'),
  text:['Die Biene sitzt auf {}.',{'der Blume':ART.flower,'dem Apfel':ART.apple,'dem Ball':ART.ball},x=>sc([x(),50,2,58],[ART.bee(),50,58,34])]},
 {right:'rtw', call:'Aua! Das Bein ist gebrochen.', need:W+'einen Gips.', ask:'Wer bringt das Kind ins Krankenhaus?', end:'Der Gips sitzt! Bald ist alles gut.', pic:()=>box('70%',ART.cast())+box('50%',ART.sad()), goal:ART.hospital,
  task:colorTask(c=>ART.cast(c),{l1:c=>`Das Kind möchte einen ${c}en Gips.`,l2:()=>'Welcher Gips ist es?',w1:c=>`Das ist der ${c}e Gips.`,w2:c=>`Wir suchen den ${c}en Gips.`,right:'Der Gips sitzt! Bald ist alles gut.'}),
  m2:patternTask(cols(ART.cast),'Der Gips sitzt! Bald ist alles gut.'), l2:[true,'Bein'], l3:['read','Bein'],
  m3:sortTask('Tipp die Zimmer im Krankenhaus der Reihe nach an, die kleinste Zahl zuerst!',ART.hospital,'Der Gips sitzt! Bald ist alles gut.'),
  text:['Der Gips ist {}.',{rot:COL.rot,blau:COL.blau,grün:COL.grün},x=>sc([ART.cast(x),50,8,84])]},
 {right:'rtw', call:'Oh je, das Kind hat Bauchweh.', need:W+'einen warmen Tee.', ask:'Wer hilft dem Kind?', end:'Mmh, das tut gut!', pic:()=>box('80%',ART.sad())+box('55%',ART.cup()), goal:ART.home,
  task:dragTask({h:24,art:ART.cup,from:[80,28],to:[42,40],bg:at(30,20,58,ART.sad()),line:'Bring dem Kind den warmen Tee!',end:'Mmh, das tut gut!'}),
  m2:fetchTask('Koch Tee für alle! So viele Tassen brauchen wir:',ART.cup,'Mmh, das tut gut!'), l2:[true,'Mund'], l3:['build','Kanne'],
  m3:fe(ART.cup,'So viele Tassen brauchen wir:',C3.there,'Wie viele Tassen fehlen noch?','Mmh, das tut gut!'),
  text:['Neben der Tasse liegt {}.',{'ein Apfel':ART.apple,'ein Brot':ART.bread,'ein Schlüssel':()=>ART.key()},x=>sc([ART.cup(),32,14,58],[x(),76,14,40])]},
 {right:'rtw', call:'Das Baby kommt! Schnell ins Krankenhaus.', need:'Es muss ganz schnell gehen.', ask:'Wer fährt Mama ins Krankenhaus?', end:'Schlaf gut, kleines Baby!', pic:()=>box('60%',ART.baby())+box('70%',ART.hospital()), goal:ART.hospital,
  task:dragTask({h:24,art:ART.baby,from:[18,70],to:[68,30],bg:at(68,8,44,ART.crib()),line:'Leg das Baby ins Bettchen!',end:'Schlaf gut, kleines Baby!'}),
  m2:howMany('Wie viele Babys schlafen hier?',ART.baby,'Schlaf gut, kleines Baby!'), l2:[true,'Decke'], l3:['build','Decke'],
  m3:pl(ART.baby,'So viele Babys schlafen:','So viele sind wach:','Schlaf gut, kleines Baby!'), m4:clockTask('Schlaf gut, kleines Baby!'),
  text:['Neben dem Baby sitzt {}.',{'ein Teddy':ART.teddy,'ein Hase':ART.rabbit,'eine Katze':ART.cat},x=>sc([ART.baby(),36,8,48],[x(),80,10,50])]},
 /* Hubschrauber */
 {right:'heli', ort:'schnee', call:'Brrr! Jemand sitzt im Schnee auf dem Berg fest.', need:'Auf den Berg fährt kein Auto.', ask:FLIEG, end:'Gerettet! Jetzt gibt es warmen Tee.', pic:()=>box('55%',ART.snowmount())+box('50%',ART.person('#3a7bd5')), goal:ART.snowmount,
  task:dragTask({h:28,art:ART.heli,from:[14,20],to:[47,50],bg:at(62,0,56,ART.snowmount())+at(77,46,26,ART.person('#3a7bd5')),tgt:'<div class="pad"></div>',line:'Flieg auf den Berg zum gelben Kreis!',end:'Gerettet! Jetzt gibt es warmen Tee.'}),
  m2:digitTask('Auf welcher Zahl soll der Hubschrauber landen?',()=>`<div style="height:34cqh">${ART.heli()}</div>`,'Gerettet! Jetzt gibt es warmen Tee.'), l2:[true,'Berg'], l3:['word','Berg'],
  m3:mi(ART.cup,'So viele Tassen Tee haben wir gekocht:','So viele sind schon leer:','Wie viele Tassen sind noch voll?','Gerettet! Jetzt gibt es warmen Tee.'),
  text:['Auf dem Berg steht {}.',{'ein Haus':ART.home,'ein Baum':ART.tree,'ein Kind':ART.person},x=>sc([ART.snowmount(),50,0,46],[x(),50,34,44])]},
 {right:'heli', ort:'strand', call:'Hilfe! Leute sitzen auf der kleinen Insel fest.', need:'Zur Insel fährt kein Auto.', ask:FLIEG, end:'Alle sind wieder an Land!', pic:()=>box('80%',ART.island())+box('45%',ART.person('#e5352b')), goal:ART.island,
  task:countTask({h:22,art:per,bg:at(34,0,50,ART.island())+at(86,62,30,ART.heli()),slots:[[14,20],[26,24],[38,24],[50,20],[60,6]],dest:i=>[72+(i%3)*12,4+Math.floor(i/3)*28],
   thing:'Leute warten auf der Insel',tip:'Zieh alle hoch! Tipp auf jeden Menschen.',hint:'Tipp auf einen Menschen auf der Insel.',end:'Alle sind wieder an Land!'}),
  m2:moreTask('Wo sind mehr Boote?','Wo sind weniger Boote?',cluster(ART.boat),'Alle sind wieder an Land!'), l2:[true,'Fisch'], l3:['count','Hubschrauber'],
  m3:fe(per,'So viele Leute waren auf der Insel:','So viele sind schon gerettet:','Wie viele Leute fehlen noch?','Alle sind wieder an Land!'),
  m4:mulTask(ART.heli,'So oft fliegt der Hubschrauber:','Jedes Mal nimmt er so viele Leute mit:','Wie viele Leute sind es zusammen?','Alle sind wieder an Land!'),
  text:['Auf der Insel sitzt {}.',{'ein Affe':ART.monkey,'ein Hase':ART.rabbit,'ein Zwerg':ART.dwarf},x=>sc(['<div class="wet"></div>',50,2,28],[ART.island(),50,12,62],[x(),36,32,38])]},
 {right:'heli', ort:'berge', call:'Die Medizin muss schnell ins Krankenhaus!', need:'Auf der Straße ist ein langer Stau.', ask:FLIEG, end:'Danke! Die Medizin ist da.', pic:()=>box('55%',ART.medkit())+box('80%',ART.hospital()), goal:ART.hospital,
  task:dragTask({h:22,art:ART.medkit,from:[16,64],to:[72,22],bg:at(18,72,24,ART.heli())+at(72,16,70,ART.hospital()),line:'Bring den Koffer zur Tür!',end:'Danke! Die Medizin ist da.'}),
  m2:fetchTask('Pack die Koffer ein! So viele brauchen wir:',ART.medkit,'Danke! Die Medizin ist da.'), l2:[true,'Kopf'], l3:['count','Rettungswagen'],
  m3:rowTask(ART.medkit,'Danke! Die Medizin ist da.','Auf einem Koffer fehlt die Zahl. Welche gehört dahin?'), m4:clockTask('Danke! Die Medizin ist da.'),
  text:['Vor dem Krankenhaus steht {}.',{'ein Auto':()=>ART.car(COL.rot),'ein Fahrrad':ART.bike,'ein Pferd':ART.horse},x=>sc([ART.hospital(),50,28,70],[x(),50,2,38])]},
 /* Polizei */
 {right:'pol', ort:'stadt', call:'Haltet den Dieb! Der goldene Ring ist weg.', need:'Jemand muss den Dieb fangen.', ask:'Wer fängt den Dieb?', end:'Erwischt! Der Ring ist wieder da.', pic:()=>box('90%',ART.thief())+box('45%',ART.ring()), goal:()=>ART.thief(),
  task:colorTask(c=>ART.thief(c),{l1:c=>`Der Dieb hat eine ${c}e Mütze.`,l2:()=>'Welcher Dieb ist es?',w1:c=>`Dieser Mann hat eine ${c}e Mütze.`,w2:c=>`Wir suchen die ${c}e Mütze.`,right:'Erwischt! Der Ring ist wieder da.'}),
  m2:howMany('Wie viele Ringe hat der Dieb geklaut?',ART.ring,'Erwischt! Der Ring ist wieder da.'), l2:[true,'Hose'], l3:['build','Hose'],
  m3:mi(ART.ring,'So viele Ringe hat der Dieb geklaut:','So viele haben wir gefunden:','Wie viele Ringe fehlen noch?','Erwischt! Der Ring ist wieder da.'), m4:payTask('So viele Euro kostet der Ring:',ART.ring,'Erwischt! Der Ring ist wieder da.'),
  text:['Der Dieb klaut {}.',{'einen Ring':ART.ring,'einen Schuh':ART.shoe,'ein Brot':ART.bread},x=>sc([ART.thief(),34,4,88],[x(),76,24,36])]},
 {right:'pol', ort:'stadt', call:'Die Ampel ist kaputt! Alle Autos warten.', need:'Jemand muss den Verkehr regeln.', ask:'Wer zeigt den Autos, wann sie fahren dürfen?', end:'Alle Autos fahren wieder!', pic:()=>box('90%',ART.light())+box('40%',ART.car(COL.rot)), goal:ART.light,
  task:countTask({h:19,art:()=>ART.car(pick(Object.values(COL))),bg:'<div class="band" style="bottom:0;height:78%"></div>'+at(50,70,30,ART.light()),slots:[[12,2],[12,28],[12,54],[34,14],[34,42]],dest:i=>[70+(i%2)*19,4+i*14],
   thing:'Autos warten',tip:'Wink jedes Auto weiter!',hint:'Tipp auf ein Auto.',end:'Alle Autos fahren wieder!'}),
  m2:patternTask(cols(ART.car),'Alle Autos fahren wieder!'), l2:[false,'Ampel'], l3:['build','Ampel'],
  m3:pl(()=>ART.car(COL.gelb),'So viele Autos warten links:','So viele warten rechts:','Alle Autos fahren wieder!'), m4:mulTask(()=>ART.car(COL.rot),'So viele Autos kommen:','In jedem sitzen so viele Leute:','Wie viele Leute sind es zusammen?','Alle Autos fahren wieder!'),
  text:['An der Ampel wartet {}.',{'ein Auto':()=>ART.car(COL.rot),'ein Fahrrad':ART.bike,'ein Kind':ART.person},x=>sc([ART.light(),18,6,88],[x(),64,8,44])]},
 {right:'pol', ort:'stadt', call:'Ein Kind hat sich verlaufen!', need:'Wir müssen Mama und Papa finden.', ask:'Wer bringt das Kind nach Hause?', end:'Da sind Mama und Papa!', pic:()=>box('70%',ART.person('#ffd23f'))+box('45%',ART.sad()), goal:ART.home,
  task:dragTask({h:32,art:()=>ART.person('#ffd23f'),from:[14,24],to:[62,26],bg:at(84,30,46,ART.home())+at(74,4,44,ART.person('#3a7bd5'))+at(88,4,42,ART.person('#ff6b81')),line:'Bring das Kind zu Mama und Papa!',end:'Da sind Mama und Papa!'}),
  m2:digitTask('In welches Haus gehört das Kind?',()=>box('34cqh',ART.home()),'Da sind Mama und Papa!'), l2:[true,'Maus'], l3:['word','Mund'],
  m3:sortTask('Jedes Haus hat eine Zahl. Tipp sie der Reihe nach an, die kleinste zuerst!',ART.home,'Da sind Mama und Papa!'),
  text:['Neben dem Kind steht {}.',{'ein Hund':ART.hound,'ein Fahrrad':ART.bike,'ein Baum':ART.tree},x=>sc([ART.person(),24,6,70],[x(),68,6,52])]},
 {right:'pol', ort:'wald', call:'Die Affen sind aus dem Zoo weggelaufen!', need:'Wir müssen sie fangen.', ask:'Wer fängt die Affen ein?', end:'Alle Affen sind wieder im Zoo!', pic:()=>box('55%',ART.monkey())+box('55%',ART.cage())+box('35%',ART.monkey()), goal:ART.cage,
  task:countTask({h:18,art:ART.monkey,bg:at(20,8,76,ART.tree())+at(78,6,64,ART.cage()),slots:[[10,58],[24,70],[34,48],[12,6],[36,4]],dest:i=>[64+(i%3)*14,10+Math.floor(i/3)*28],
   thing:'Affen sind frei',tip:'Tipp auf jeden Affen!',hint:'Tipp auf einen Affen.',end:'Alle Affen sind wieder im Zoo!'}),
  m2:moreTask('Wo sind mehr Affen?','Wo sind weniger Affen?',cluster(ART.monkey),'Alle Affen sind wieder im Zoo!'), l2:[true,'Hase'], l3:['letter','Affe'],
  m3:mi(ART.monkey,'So viele Affen sind weggelaufen:','So viele haben wir gefangen:','Wie viele Affen sind noch frei?','Alle Affen sind wieder im Zoo!'),
  text:['Im Zoo sitzen {} Affen.',{zwei:2,vier:4,sechs:6},n=>sc([ART.cage(),50,8,80],...herd(ART.monkey,n<5?26:21,n))]},
 {right:'pol', ort:'abend', call:'Die Musik ist viel zu laut! Das Baby kann nicht schlafen.', need:'Jemand muss für Ruhe sorgen.', ask:'Wer macht die Musik leiser?', end:'Pst! Jetzt ist es schön leise.', pic:()=>box('85%',ART.speaker())+box('45%',ART.note(),'align-self:flex-start')+box('45%',ART.baby()), goal:ART.speaker,
  task:countTask({h:18,art:ART.note,swap:()=>'',bg:at(50,0,60,ART.speaker()),slots:[[14,20],[28,56],[50,72],[72,56],[86,20]],thing:'Töne sind zu laut',tip:'Tipp jeden Ton weg!',hint:'Tipp auf einen Ton.',end:'Pst! Jetzt ist es schön leise.'}),
  m2:orderTask('Tipp vom kleinsten zum größten Lautsprecher!',(i,n)=>box(`min(${15+i*(27/(n-1))}cqh,${7+i*(9/(n-1))}cqw)`,ART.speaker()),'Pst! Jetzt ist es schön leise.'), l2:[true,'Ohr'], l3:['letter','Ohr'],
  m3:rowTask(ART.note,'Pst! Jetzt ist es schön leise.','Bei einem Ton fehlt die Zahl. Welche gehört dahin?'), m4:clockTask('Pst! Jetzt ist es schön leise.'),
  text:['Neben der Box tanzt {}.',{'ein Zwerg':ART.dwarf,'ein Hund':ART.hound,'ein Affe':ART.monkey},x=>sc([ART.speaker(),26,4,84],[x(),72,6,50])]},
 {right:'pol', ort:'regen', call:'Rums! Zwei Autos sind zusammengestoßen.', need:'Jemand muss die Straße absichern.', ask:'Wer sichert die Straße ab?', end:'Gut gemacht! Alle fahren vorsichtig vorbei.', pic:()=>box('38%',ART.car(COL.rot))+box('38%',ART.crash())+box('38%',ART.car(COL.blau)), goal:ART.crash,
  task:stepsTask({btn:ART.cone,intro:'Stell die Kegel auf! Tipp auf den Kegel und zähl mit.',hint:'Tipp auf den Kegel.',scene:()=>`<div class="scene s-uf"><div class="band" style="bottom:4%;height:60%"></div>${at(26,34,28,ART.car(COL.rot))}${at(50,40,26,ART.crash())}${at(75,34,28,ART.car(COL.blau))}<div id="ke"></div></div>`,
   step:k=>$('#ke').insertAdjacentHTML('beforeend',at(-4+k*18,6,18,ART.cone())),end:'Gut gemacht! Alle fahren vorsichtig vorbei.'}),
  m2:fetchTask('Sperr die Straße! So viele Kegel brauchen wir:',ART.cone,'Gut gemacht! Alle fahren vorsichtig vorbei.'), l2:[true,'Panne'], l3:['build','Auto'],
  m3:fe(ART.cone,'So viele Kegel brauchen wir:',C3.there,'Wie viele Kegel fehlen noch?','Gut gemacht! Alle fahren vorsichtig vorbei.'),
  text:['Auf der Straße stehen {} Kegel.',{zwei:2,vier:4,sechs:6},n=>sc(['<div class="strt"></div>',50,2,96],...herd(ART.cone,n<5?30:24,n))]},
 /* Suchen: immer ein anderes Versteck */
 ...[['pol','Der kleine Hase ist verschwunden!','Wo ist der Hase? Schau in den Verstecken nach!',ART.rabbit,'Gefunden! Da ist der Hase.','So viele Hasen sind im Stall:','So viele hoppeln draußen:',[true,'Hase'],['read','Hase'],'Neben dem Hasen liegt {}.'],
     ['fw','Miau! Irgendwo ruft eine Katze um Hilfe.','Wo steckt die Katze? Schau in den Verstecken nach!',ART.cat,'Gefunden! Da ist die Katze.','So viele Katzen liegen im Korb:','So viele klettern herum:',[true,'Tatze'],['letter','Katze'],'Neben der Katze liegt {}.']
 ].map(([right,call,q,art,end,a,b,l2,l3,t],i)=>({right,call,need:'Wir müssen suchen.',ask:'Wer hilft beim Suchen?',end,pic:()=>box('60%',art())+box('55%',ART.bush())+box('40%',ART.chest()),goal:ART.bush,
   task:searchTask(q,art,end), m2:moreTask(...[['Wo sind mehr Hasen?','Wo sind weniger Hasen?'],['Wo sind mehr Katzen?','Wo sind weniger Katzen?']][i],cluster(art),end), l2, l3, m3:pl(art,a,b,end),
   text:[t,i?{'ein Fisch':ART.fish,'ein Schuh':ART.shoe,'eine Maus':ART.mouse}:{'ein Apfel':ART.apple,'ein Ball':ART.ball,'ein Stein':ART.stone},x=>sc([art(),32,10,60],[x(),76,8,36])]}))
];
NEU.forEach((m,j)=>{
  const i=TEXT.length, [t,w,pic]=m.text;
  TEXT.push({ words:Object.keys(w), pic:k=>pic(w[k]), text:k=>t.replace('{}',k), holes:t.split('{}') }); TEXT[i].words.forEach(k=>R('end',TEXT[i].text(k)));
  MISSIONS.push(Object.assign(m,{l2:wordTask(...m.l2,m.end),l3:readTask(...m.l3,m.end),l4:sentTask(i,m.end),m4:m.m4||m.m3}));
});
ENDE.forEach((e,i)=>MISSIONS[i].end=e);

