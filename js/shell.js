// Runs one game at a time: canvas, fixed-step loop, input, pause, results and gold payout.
// Also: how-to-play intros, personal-best banners, two players on one screen, tournaments and sounds.
(()=>{
const A=Arcade,W=A.W,$=id=>document.getElementById(id);
const hub=$('hub'),play=$('play'),fig=$('fig'),cv=$('cv'),ctx=cv.getContext('2d'),ov=$('ov'),card=$('card'),pad=$('pad'),pad2=$('pad2'),statsEl=$('stats');
let def=null,inst=null,state='idle',acc=0,last=0,dpr=1,scale=1,viewH=600,edge=false,edge2=false,hudKey='',introT=null;
const pedge={ice:false,storm:false,turbo:false,zap:false,mega:false,ink:false,whirl:false};
const keys={left:false,right:false,up:false,down:false,jump:false,pet:false},keys2={left:false,right:false,up:false,down:false,jump:false,pet:false};
const isTwo=()=>!!(def&&def.twoP&&(A.S.two[def.id]||mirrorOn())&&!A.seq);
// Online "mirror" games (def.online==='mirror'): the host runs the game in its 2-player mode with player 2's buttons coming from the friend,
// and sends inst.netGet() snapshots; the friend's screen only draws them (inst.netSet). See mirrorHost/mirrorGuest below.
const mirrorOn=()=>!!(def&&def.online==='mirror'&&A.net&&A.net.game===def.id);
const localTwo=()=>isTwo()&&!mirrorOn();
// "Take turns": any game without a side-by-side 2-player mode can be played by two people one after the other
const canTurns=()=>!!(def&&!def.twoP&&!A.seq&&!(A.net&&A.net.game===def.id));
const isTurns=()=>canTurns()&&!!(A.S.turns&&A.S.turns[def.id]);
let turn=null;// {p:1|2, r1}
// In 2-player games nobody gets upgrades or power-ups, so it is a fair fight.
const FAIR=()=>{const s=A.stats(),o={};for(const k in s)o[k]=0;o.jump=o.speed=o.luck=1;return o};
const HIT={};const env={hit(k){const e=HIT[k];HIT[k]=false;return!!e},taps:[],ptr:{down:false,x:0,y:0},keys,keys2,W,get turns(){return isTurns()},get viewH(){return viewH},get two(){return isTwo()},pressed(){const e=edge;edge=false;return e},pressed2(){const e=edge2;edge2=false;return e},used(k){const e=pedge[k];pedge[k]=false;return e},finish,get stats(){return isTwo()||isTurns()?FAIR():A.stats()},get look(){return turn&&turn.p===2?A.P2LOOK:mirrorOn()&&A.net.role==='guest'?(A.net.friendLook||P2DEF):A.S.look},get best(){return A.S.best[def.id]||0}};
const P2DEF={body:'#5b7fd1',hat:'cap',face:'smile'};
// Player 2's look: the friend's climber when playing a mirror game online (your own on the friend's screen).
Object.defineProperty(A,'P2LOOK',{get(){if(mirrorOn())return A.net.role==='guest'?A.S.look:(A.net.friendLook||P2DEF);return P2DEF}});

function resize(){const r=fig.getBoundingClientRect();if(!r.width)return;dpr=Math.min(devicePixelRatio||1,2);
  cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);scale=cv.width/W;viewH=cv.height/scale}
const ro=new ResizeObserver(()=>{resize();draw()});ro.observe(fig);

const LABEL={left:['◀','Move left'],right:['▶','Move right'],up:['▲','Move up'],down:['▼','Move down'],pet:['\u{1F43E} Pet','Pet attack']};
function jumpSound(){if(state!=='play')return;A.sfx(!def.jumpLabel||def.jumpLabel==='Jump'?'jump':'click')}
function bindKeys(root,K,two){
  for(const btn of root.querySelectorAll('button[data-k]')){const k=btn.dataset.k;
    const on=e=>{e.preventDefault();if(state==='intro'){begin();return}if(k==='jump'&&!K.jump){if(two)edge2=true;else edge=true;jumpSound()}if(K===keys)HIT[k]=true;K[k]=true;btn.classList.add('on');try{btn.setPointerCapture(e.pointerId)}catch(_){}};
    const off=()=>{K[k]=false;btn.classList.remove('on')};
    btn.addEventListener('pointerdown',on);btn.addEventListener('pointerup',off);btn.addEventListener('pointercancel',off);
    btn.addEventListener('lostpointercapture',off);btn.addEventListener('contextmenu',e=>e.preventDefault())}}
// game-controller layout: arrows in a cross on the left, action buttons on the right
const ARROWS=['up','left','right','down'];
function padHTML(list,lbl,pl){const btn=k=>k==='pet'?`<button data-k="pet" class="petb" aria-label="${pl||'Pet attack'}">${pl||LABEL.pet[0]}</button>`:k==='jump'?`<button data-k="jump" class="jump">${lbl||'Jump'}</button>`:`<button data-k="${k}" class="ar-${k}" aria-label="${LABEL[k][1]}">${LABEL[k][0]}</button>`;
  const ar=list.filter(k=>ARROWS.includes(k)),act=list.filter(k=>!ARROWS.includes(k)),cross=ar.includes('up')||ar.includes('down');
  return (ar.length?`<div class="dpad${cross?' cross':' lr'}">${ar.map(btn).join('')}</div>`:'')+(act.length?`<div class="acts${act.length===1?' one':''}">${act.map(btn).join('')}</div>`:'')}
function buildPad(){
  const two=localTwo(),st=A.stats(),pw=def.powers&&!isTwo()?['ice','storm','turbo','zap','mega','ink','whirl'].filter(k=>st[k]>0):[],PN={ice:'Ice',storm:'Storm',turbo:'Turbo',zap:'Zap',mega:'Mega',ink:'Ink',whirl:'Whirl'};
  pad.innerHTML=(two?'<div class="plbl">Player 1</div>':'')+(pw.length?`<div class="pwrow">${pw.map(k=>`<button data-p="${k}" class="pw">${PN[k]}</button>`).join('')}</div>`:'')+padHTML(def.pad,def.jumpLabel,def.petLabel);
  for(const btn of pad.querySelectorAll('button[data-p]'))btn.addEventListener('pointerdown',e=>{e.preventDefault();pedge[btn.dataset.p]=true});
  bindKeys(pad,keys,false);
  pad2.innerHTML=two?'<div class="plbl">Player 2</div>'+padHTML(def.pad,def.jumpLabel,def.petLabel):'';pad2.hidden=!two;bindKeys(pad2,keys2,true);
}
// Games with drag:true also get env.ptr: whether a finger or the mouse is held on the board, and where
function dragTo(e){const r=cv.getBoundingClientRect(),k=W/r.width;env.ptr.x=(e.clientX-r.left)*k;env.ptr.y=(e.clientY-r.top)*k}
cv.addEventListener('pointermove',e=>{if(env.ptr.down)dragTo(e)});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,()=>{env.ptr.down=false});
cv.addEventListener('pointerdown',e=>{if(state==='intro'){e.preventDefault();begin();return}
  if(mathQ&&state==='play'){const r=cv.getBoundingClientRect(),k=W/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k;e.preventDefault();if(mathRects)mathRects.forEach((b,i)=>{if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)mathAnswer(i)});return}
  if(def&&def.drag&&state==='play'){dragTo(e);env.ptr.down=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}}
  if(def&&def.grid&&state==='play'){const r=cv.getBoundingClientRect(),k=W/r.width;env.taps.push({x:(e.clientX-r.left)*k,y:(e.clientY-r.top)*k});e.preventDefault();return}
  if(def&&def.tapJump&&state==='play'){e.preventDefault();edge=true;keys.jump=true;jumpSound()}});
addEventListener('pointerup',()=>{if(def&&def.tapJump)keys.jump=false});

function clearKeys(){for(const k in HIT)HIT[k]=false;for(const k in keys)keys[k]=false;for(const k in keys2)keys2[k]=false;edge=edge2=false;for(const k in pedge)pedge[k]=false;env.taps.length=0;env.ptr.down=false;for(const b of document.querySelectorAll('.pad .on'))b.classList.remove('on')}
function renderHud(force){if(!inst)return;const h=inst.hud();const k=JSON.stringify(h);if(!force&&k===hudKey)return;hudKey=k;
  statsEl.innerHTML=h.map(([l,v])=>`<div class="stat"><b>${A.esc(v)}</b><span>${A.esc(l)}</span></div>`).join('')}

const TOUR_PTS=[0,10,6,3,1];
function tourHead(){const q=A.seq;return q?`<div class="tourhd">&#127942; ${q.kind==='wcup'?'Weekly Arena Cup':'Tournament'} &middot; Game ${q.i+1} of ${q.list.length} &middot; ${q.pts} points</div>`:''}
A.open=(id,picked)=>{turn=null;
  const lm=A.S.mode&&A.S.mode[id];if(!picked&&lm&&A.games.some(g=>g.id===lm))id=lm;
  def=A.games.find(g=>g.id===id);if(!def)return;A.showLink&&A.showLink(def.id);
  for(const s of document.querySelectorAll('body > section'))s.hidden=s!==play;
  $('gname').textContent=def.name;buildPad();resize();clearKeys();A.music('play');
  A.curId=def.id;A.themeFilterActive=!def.themed&&!!(A.themeFilter&&A.themeFilter());cv.style.filter=A.themeFilterActive?A.themeFilter():'';inst=def.create(env);state='menu';renderHud(true);
  const best=A.S.best[def.id]||0,two=localTwo(),cpuG=A.CPU_GAMES.includes(def.id);
  card.innerHTML=`${tourHead()}<h2>${def.name}</h2><p>${def.blurb}</p><ul>${def.how.map(h=>`<li>${h}</li>`).join('')}${def.powers&&!two?powerLine():''}</ul>`
    +(best?`<p class="pbline">&#127941; Your best: <b>${A.esc(def.fmt(best))}</b></p>`:'')
    +(def.twoP&&!A.seq&&!mirrorOn()?`<div class="sizelbl">Who is playing?</div><div class="modes"><button data-two="0" aria-pressed="${!two}">Me vs CPU</button><button data-two="1" aria-pressed="${two}">2 players</button></div>`:'')
    +(def.online&&!A.seq&&!netOn()?`<div class="modes"><button data-net="1">&#127760; Play online with a friend</button></div>`:'')
    +(netOn()?`<p class="twohint netline">&#127760; Online with <b>${A.esc(A.net.friendName)}</b>. ${A.net.role==='host'?'Press Play to start the battle for both of you.':'Waiting for your friend to start the battle…'}</p>`:'')
    +(canTurns()?`<div class="sizelbl">Who is playing?</div><div class="modes"><button data-turns="0" aria-pressed="${!isTurns()}">Just me</button><button data-turns="1" aria-pressed="${isTurns()}">2 players: take turns</button></div>`:'')
    +(isTurns()?`<p class="twohint">Player 1 plays first, then Player 2 gets a turn with the same buttons. The best score wins! No upgrades or power-ups, so it's fair.</p>`:'')
    +(two?`<p class="twohint">Player 1 is you (${def.topdown||def.id==='pong'?'bottom':'left'}): arrow keys + Enter or M. Player 2 (${def.topdown||def.id==='pong'?'top':'right'}): W A S D + Space. Or use the buttons: Player 2's are above the game.</p>`:'')
    +(def.modes&&!A.seq?`<div class="modes">${def.modes.map(([m,l])=>`<button data-m="${m}" aria-pressed="${m===def.id}">${l}</button>`).join('')}</div>`:'')
    +(def.sizes?`<div class="sizelbl">${def.sizeLabel||'Board size'}</div><div class="modes">${def.sizes.map(([s,l],i)=>`<button data-s="${i}" aria-pressed="${i===A.boardSize(def.sizeKey||def.id)}">${l}</button>`).join('')}</div>`:'')
    +(def.opts&&!A.seq?def.opts.filter(o=>!o.showIf||o.showIf()).map(o=>`<div class="sizelbl">${o.label}</div><div class="modes">${o.items.map((l,i)=>!l?'':`<button data-o="${o.key}" data-oi="${i}"${o.multi?' data-multi="1"':''} aria-pressed="${o.multi?A.optOn(o.key,i):i===A.opt(o.key)}">${o.multi?(A.optOn(o.key,i)?'✓ ':'✗ '):''}${l}</button>`).join('')}</div>`).join(''):'')
    +(cpuNow()?(()=>{const tk=A.S.tickets,bd=A.S.bid[def.id]||0;return(A.tixOn()?`<div class="sizelbl tix">&#127915; Tickets: <b>${tk}</b>. This game is against CPUs, so it costs 1 ticket.${tk<=0?' <b>You have no tickets!</b> Play a game without CPUs to win 5 tickets.':''}</div>`:'')
      +(A.seq?'':`<div class="sizelbl">&#128176; Your bid (the CPUs bid the same). Win 1st place and you win the pot: 3 times your bid! Lose and nothing happens, except the <b>1000 gold</b> bid: that one is <b>high stakes</b>, so if you don't win, you lose the 1000 gold!</div><div class="modes">${A.BIDS.map(v=>`<button data-bid="${v}" aria-pressed="${v===bd}" ${v>A.S.gold?'disabled':''}>${v===A.RISKY?'&#9888;&#65039; 1000 gold (high stakes)':v?v+' gold':'No bid'}</button>`).join('')}</div>`)})():'')
    +(cpuG&&!two&&(!def.cpuIf||def.cpuIf())?(()=>{const au=A.diffAuto(def.id),sk=A.skillOf(def.id),g=au?A.cpuAt(sk).g:A.CPU_LV[A.cpuLvOf(def.id)][1].g;return `<div class="sizelbl">How good are the CPUs?</div><div class="modes"><button data-auto="1" aria-pressed="${au}">Match my level</button><button data-auto="0" aria-pressed="${!au}">Play for fun</button></div>`
      +(au?`<div class="sizelbl">CPUs now: ${A.skillName(sk)}. They get harder when you win and easier when you lose.</div>`:`<div class="sizelbl">Stays the same:</div><div class="modes">${A.CPU_LV.map(([l],i)=>`<button data-c="${i}" aria-pressed="${i===A.cpuLvOf(def.id)}">${l}</button>`).join('')}</div>`)
      +`<div class="sizelbl">Gold ×${(+g).toFixed(2).replace(/\.?0+$/,'')}</div>`})():'')
    +(!(def.opts&&def.opts.some(o=>o.key==='quizMath'))&&!two?`<div class="sizelbl">&#129518; Math breaks (bonus gold for right answers)</div><div class="modes"><button data-math="0" aria-pressed="${!A.S.mathOn}">No math</button><button data-math="1" aria-pressed="${!!A.S.mathOn}">With math</button></div>`
      +(A.S.mathOn?`<div class="modes">${A.QUIZ_LEVELS.slice(0,3).map((l,i)=>`<button data-mlv="${i}" aria-pressed="${i===(A.S.mathLv||0)}">${l}</button>`).join('')}</div>`:''):'')
    +(def.cardBtns&&!A.seq?`<div class="modes">${def.cardBtns.map((b,i)=>b.showIf&&!b.showIf()?'':`<button data-cb="${i}">${b.label}</button>`).join('')}</div>`:'')
    +(A.bookFor&&A.bookFor(def.id)&&!A.seq?`<div class="modes"><button id="statbk">&#128214; ${A.hasBook(def.id)?'Open the stat book':'Stat book: see everything’s stats'}</button></div>`:'')
    +(A.needsGoldTix(def.id)?`<div class="sizelbl tix">&#127903; This is a big adventure game, so it costs <b>1 gold ticket</b>. You have <b>${A.S.goldTix}</b>.${A.S.goldTix<=0?' <b>Buy gold tickets in the Shop</b> (Tickets tab).':''}</div>`:'')
    +(()=>{const gt=A.needsGoldTix(def.id),noG=gt&&A.S.goldTix<=0,noT=tixNow()&&A.S.tickets<=0;return`<button class="go" id="go" ${noG||noT?'disabled':''}>${noG?'No gold tickets':noT?'No tickets left':gt?'Play (1 &#127903;)':tixNow()?'Play (1 &#127915;)':'Play'}</button>`})()+`<div class="hint">${A.S.pad?'Use the buttons under the game, or the keyboard (Space or M jumps). Tap ‹ Arcade to pause.':'P or Esc pauses'}</div>`
    +`<div class="cardopts"><button class="padsw" id="padsw">${A.S.pad?'Hide on-screen buttons':'Show on-screen buttons (play without a keyboard)'}</button><button class="padsw" id="introsw">${A.S.intro?'Turn off how-to-play pictures':'Turn on how-to-play pictures'}</button>${A.seq?'<button class="padsw" id="quitseq">Quit the tournament</button>':''}</div>`;
  ov.hidden=false;$('go').onclick=start;$('go').focus();$('padsw').onclick=()=>{A.S.pad=!A.S.pad;A.save();A.applyPad();A.open(def.id,true)};
  $('introsw').onclick=()=>{A.S.intro=!A.S.intro;A.save();A.open(def.id,true)};
  if($('quitseq'))$('quitseq').onclick=()=>{A.seq=null;close()};
  for(const b of card.querySelectorAll('[data-bid]'))b.onclick=()=>{A.S.bid[def.id]=+b.dataset.bid;A.save();A.open(def.id,true)};
  for(const b of card.querySelectorAll('[data-net]'))b.onclick=()=>A.openLobby(def.id);
  for(const b of card.querySelectorAll('[data-turns]'))b.onclick=()=>{A.S.turns=A.S.turns||{};A.S.turns[def.id]=b.dataset.turns==='1';A.save();A.open(def.id,true)};
  for(const b of card.querySelectorAll('[data-two]'))b.onclick=()=>{A.S.two[def.id]=b.dataset.two==='1';A.save();A.open(def.id,true)};
  for(const b of card.querySelectorAll('[data-auto]'))b.onclick=()=>{A.S.diffFun=A.S.diffFun||{};A.S.diffFun[def.id]=b.dataset.auto==='0';A.save();A.open(def.id,true)};
  for(const b of card.querySelectorAll('[data-c]'))b.onclick=()=>{A.S.cpuLv=A.S.cpuLv||{};A.S.cpuLv[def.id]=+b.dataset.c;A.save();A.open(def.id,true)};
  for(const b of card.querySelectorAll('[data-math]'))b.onclick=()=>{A.S.mathOn=b.dataset.math==='1';A.save();A.renderAll&&A.renderAll();A.open(def.id,true)};
  for(const b of card.querySelectorAll('[data-mlv]'))b.onclick=()=>{A.S.mathLv=+b.dataset.mlv;A.save();A.open(def.id,true)};
  if($('statbk'))$('statbk').onclick=()=>A.openStatBook(def.id,()=>A.open(def.id,true));
  for(const b of card.querySelectorAll('[data-cb]'))b.onclick=()=>def.cardBtns[+b.dataset.cb].run(()=>A.open(def.id,true));
  for(const b of card.querySelectorAll('[data-o]'))b.onclick=()=>{const at=ov.scrollTop;A.S.opt=A.S.opt||{};A.S.opt[b.dataset.o]=b.dataset.multi?(A.opt(b.dataset.o)^(1<<+b.dataset.oi)):+b.dataset.oi;A.save();A.open(def.id,true);ov.scrollTop=at};/* stay where the player was choosing */
  for(const b of card.querySelectorAll('[data-s]'))b.onclick=()=>{A.S.size=A.S.size||{};A.S.size[def.sizeKey||def.id]=+b.dataset.s;A.save();A.open(def.id,true)};
  for(const b of card.querySelectorAll('[data-m]'))b.onclick=()=>{if(b.dataset.m===def.id)return;const g=def.modes[0][0];A.S.mode=A.S.mode||{};A.S.mode[g]=b.dataset.m;A.save();A.open(b.dataset.m,true)};
};
function powerLine(){const st=A.stats(),p=[];if(st.ice)p.push(`E: ice blast ×${st.ice}`);if(st.storm)p.push(`Q: storm cloud ×${st.storm}`);if(st.turbo)p.push(`R: turbo ×${st.turbo}`);if(st.zap)p.push(`F: lightning ×${st.zap}`);if(st.mega)p.push(`G: mega freeze ×${st.mega}`);if(st.ink)p.push(`V: ink ×${st.ink}`);if(st.whirl)p.push(`T: whirlpool ×${st.whirl}`);if(st.shield)p.push(`shield blocks ${st.shield}`);
  return`<li>${p.length?'Power-ups: '+p.join(', '):'Buy power-ups in the arcade to freeze your rivals'}</li>`}

// How-to-play picture: the game's picture, its buttons and the two most important tips, for 3 seconds (tap to skip).
function intro(){
  state='intro';clearKeys();const two=localTwo();
  const keysPic=def.grid&&!def.drag?'<span class="kk wide">Tap the squares</span>':(def.pad.length?def.pad.map(k=>`<span class="kk${k==='jump'?' wide':''}">${k==='jump'?(def.jumpLabel||'Jump'):k==='pet'&&def.petLabel?def.petLabel:LABEL[k][0]}</span>`).join(''):'')+(def.tapJump?'<span class="kk wide">or tap the game</span>':def.drag?'<span class="kk wide">or drag on the board</span>':'');
  card.innerHTML=`<div class="intro"><div class="ilbl">How to play</div><canvas id="ithumb"></canvas><h2>${def.name}</h2><div class="ikeys">${keysPic}</div><ul>${def.how.slice(0,2).map(h=>`<li>${h}</li>`).join('')}</ul>${two?'<p class="twohint">Player 2 uses the buttons above the game, or W A S D + Space</p>':''}<div class="ibar"><i></i></div><div class="hint">Tap or press any button to start now</div></div>`;
  ov.hidden=false;const c=$('ithumb'),d=Math.min(devicePixelRatio||1,2);c.width=240*d;c.height=172*d;const x=c.getContext('2d');x.setTransform(d*2,0,0,d*2,0,0);try{def.thumb(x,120,86)}catch(e){}
  card.querySelector('.intro').onclick=begin;
  clearTimeout(introT);introT=setTimeout(begin,3000)}
function begin(){if(state!=='intro')return;clearTimeout(introT);state='menu';A.sfx('go');run()}
const netOn=()=>!!(A.net&&def&&A.net.game===def.id);
const cpuNow=()=>def&&A.CPU_GAMES.includes(def.id)&&!isTwo()&&!isTurns()&&!netOn()&&(!def.cpuIf||def.cpuIf());
const tixNow=()=>cpuNow()&&A.tixOn();
let curBid=0,paid=false;
function start(){if(netOn()&&A.net.role==='guest')return;if(tixNow()&&A.S.tickets<=0)return;if(A.needsGoldTix(def.id)&&A.S.goldTix<=0)return;if(A.S.intro&&state==='menu'){intro();return}run()}
function run(){if(netOn()){if(A.net.role==='guest'){if(!A.net.go)return;A.net.go=false;A.net.fin=null;A.net.snap=null}else{const o={};A.net.q=[];for(const k of def.netOpts||(def.online==='mirror'?(def.opts||[]).map(q=>q.key):[]))o[k]=A.opt(k);A.net.send({start:{opts:o,size:def.sizeKey?(A.S.size||{})[def.sizeKey]:undefined}})}}
  if(isTurns()&&!turn)turn={p:1};if(A.needsGoldTix(def.id)&&!(turn&&turn.p===2)){if(A.S.goldTix<=0){A.open(def.id,true);return}A.S.goldTix--;A.save();A.renderAll&&A.renderAll()}
  if(cpuNow()){if(A.tixOn()){if(A.S.tickets<=0){A.open(def.id,true);return}A.S.tickets--}curBid=A.seq?0:Math.min(A.S.bid[def.id]||0,A.S.gold);if(curBid===A.RISKY)A.S.gold-=curBid;paid=true;A.save();A.renderAll&&A.renderAll()}else{curBid=0;paid=false}
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();resize();clearKeys();A.curId=def.id;inst=def.create(env);if(mirrorOn())mirrorWrap();ov.hidden=true;state='play';acc=0;mathReset();last=performance.now();renderHud(true);cv.focus&&cv.focus();A.music('play')}
A.runNow=()=>{if(A.net)A.net.go=true;run()};
let mT=0,mAtk=0,mSent=-1,mPet=0;
function mirrorWrap(){const N=A.net,real=inst.update.bind(inst);mT=0;mAtk=0;mSent=-1;
  if(N.role==='host')inst.update=dt=>{const I=N.in||{};keys2.left=!!I.l;keys2.right=!!I.r;keys2.up=!!I.u;keys2.down=!!I.d;keys2.pet=!!I.b;keys2.jump=!!I.j;if(N.atk>0){N.atk=0;edge2=true}
      real(dt);if(state==='play'&&(mT-=dt)<=0&&inst.netGet){mT=1/30;N.send({s:inst.netGet()})}if(N.gone&&state==='play'&&!N.goneShown){N.goneShown=1;finish({place:1,score:0,big:'Friend left',title:N.friendName+' left the game',gold:0,noBest:true,netLocal:true})}};
  else inst.update=dt=>{if(state!=='play')return;if(env.pressed())mAtk++;const pe=env.hit('pet');if(pe)mPet++;
      if((mT-=dt)<=0||mAtk!==mSent){mT=1/30;mSent=mAtk;N.send({in:{l:keys.left?1:0,r:keys.right?1:0,u:keys.up?1:0,d:keys.down?1:0,j:keys.jump?1:0,b:keys.pet||pe?1:0,atk:mAtk}})}
      if(N.snap&&inst.netSet){inst.netSet(N.snap);N.snap=null}if(inst.netTick)inst.netTick(dt);
      if(N.fin){const r=N.fin;N.fin=null;finish(Object.assign({noBest:true},r))}else if(N.gone&&!N.goneShown){N.goneShown=1;finish({place:1,score:0,big:'Friend left',title:N.friendName+' left the game',gold:0,noBest:true,netLocal:true})}}}
// Names in 2-player results: on the host Player 1 is you and Player 2 is the friend; on the friend's screen it's the other way round.
function mirrorNames(r,guest){const n=A.net.friendName,m=t=>typeof t!=='string'?t:t.replace(/Player 1/g,guest?n:'You').replace(/Player 2/g,guest?'You':n).replace(/\bP1\b/g,guest?n:'You').replace(/\bP2\b/g,guest?'You':n).replace(/\bYou wins\b/g,'You win');
  return Object.assign({},r,{big:m(r.big),title:m(r.title),extra:m(r.extra),lines:(r.lines||[]).map(m)})}
function close(){clearTimeout(introT);turn=null;if(netOn())A.netEnd();state='idle';inst=null;def=null;A.seq=null;clearKeys();play.hidden=true;hub.hidden=false;A.music('hub');A.showLink&&A.showLink('');A.refreshHub&&A.refreshHub()}
// Leaving mid-game only pauses it (true = really left); the browser's Back button uses this too
A.leaveGame=()=>{if(state==='play'){pause();return false}close();return true};A.closeGame=()=>{if(def)close()};
$('back').onclick=A.leaveGame;
$('gmute').onclick=()=>{A.setMute(!A.S.mute);renderMute()};
function renderMute(){const b=$('gmute');b.innerHTML=A.S.mute?'&#128263;':'&#128266;';b.setAttribute('aria-label',A.S.mute?'Sound is off. Tap to turn it on':'Sound is on. Tap to mute');b.setAttribute('aria-pressed',String(!A.S.mute))}
A.renderMute=renderMute;renderMute();
// Buttons on a card that pops up mid-game ignore taps and keys for a moment, so a tap or key meant for the game can't hit them.
function armCard(first){const bs=[...card.querySelectorAll('button')];for(const b of bs)b.disabled=true;card.classList.add('arming');
  setTimeout(()=>{for(const b of bs)b.disabled=false;card.classList.remove('arming');const f=first&&$(first);if(f&&!ov.hidden)f.focus()},900)}

// Tournament: 5 random CPU games in a row. Points for each place; a cup at the end.
A.startTour=()=>{const L=A.games.filter(g=>!g.hidden&&g.id!=='rush'&&A.CPU_GAMES.includes(g.id)).map(g=>g.id);const list=[];
  while(list.length<5&&L.length)list.push(L.splice(Math.floor(Math.random()*L.length),1)[0]);
  A.seq={kind:'tour',list,i:0,pts:0,res:[]};A.open(list[0],true)};
function cupOf(p){return p>=40?['gold','Gold cup',150,'#ffc93c']:p>=28?['silver','Silver cup',90,'#d8dde2']:p>=15?['bronze','Bronze cup',50,'#d08a4a']:['none','No cup this time',20,'#9aa7b4']}

// Math breaks: when "Math in every game" is on, a question pops up every so often; right answers earn bonus gold
let mathQ=null,mathFb=null,mathT=0,mathGold=0,mathRight=0,mathAsked=0,mathRects=null,mathPadPrev={};
const mathOn=()=>!!A.S.mathOn&&!isTwo()&&!!def&&!(def.opts&&def.opts.some(o=>o.key==='quizMath'));
function mathReset(){mathQ=null;mathFb=null;mathT=8;mathGold=0;mathRight=0;mathAsked=0}
function mathAnswer(i){if(!mathQ||mathFb)return;const ok=i===mathQ.correct;mathAsked++;if(ok){mathRight++;mathGold+=3;A.sfx&&A.sfx('coin')}else A.sfx&&A.sfx('hit');mathFb={pick:i,ok,t:ok?.7:1.6}}
function mathStep(dt){if(!mathOn())return false;
  if(!mathQ){mathT-=dt;if(mathT>0)return false;if(inst&&inst.canMath&&!inst.canMath())return false;mathQ=A.quizMath(A.S.mathLv||0);mathFb=null;clearKeys();return true}
  if(mathFb){mathFb.t-=dt;if(mathFb.t<=0){mathQ=null;mathFb=null;mathT=30;clearKeys();last=performance.now()}return true}
  // pad buttons: up/left/right/down pick that answer; Jump picks the top one if the game has no up button
  const P={up:0,left:1,right:2,down:3};for(const k in P)if(HIT[k]){HIT[k]=false;mathAnswer(P[k]);return true}
  if(HIT.jump||edge){HIT.jump=false;edge=false;if(!def.pad.includes('up'))mathAnswer(0)}
  return true}
function mathDraw(){if(!mathQ||state!=='play')return;ctx.save();ctx.fillStyle='#0b2530e6';ctx.fillRect(0,0,W,viewH);ctx.fillStyle='#ffe48a';ctx.font='400 26px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('🧮 Math break!',W/2,48);
  ctx.fillStyle='#bfe9ee';ctx.font='800 13px Nunito,sans-serif';ctx.fillText('Right answer = +3 bonus gold',W/2,70);
  mathRects=A.drawQuiz(ctx,mathQ,20,88,W-40,Math.min(300,viewH-150),mathFb);ctx.fillStyle='#ffe48a';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Tap an answer, or use the arrows',W/2,viewH-16);ctx.restore()}
function finish(r){
  if(state!=='play')return;for(const k of['gold','score'])if(k in r)r[k]=Number.isFinite(+r[k])?+r[k]:0;r.gold=Math.min(5000,r.gold||0);if(mirrorOn()){const g=A.net.role==='guest';if(!g&&!r.netLocal)A.net.send({fin:r});r=mirrorNames(r,g)}state='over';
  if(isTurns()&&turn){turnFinish(r);return}
  const two=isTwo(),cpuG=A.CPU_GAMES.includes(def.id);let gold,lucky=false,nb=false,prev=A.S.best[def.id]||0,lvl,troph=[],extra={lines:[],gold:0,chests:0};
  if(two){gold=10;A.S.gold+=gold;A.S.stat.duo++;lvl=A.gainXP(15);troph=A.checkTrophies({game:def.id,place:0,score:0});}
  else{const pearl0=A.S.pearls,gem0=A.S.gems;
    if(r.cleared&&A.GOLD_GAMES.includes(def.id)&&!A.S.gemDone[def.id]){A.S.gemDone[def.id]=1;A.S.gems++}
    lucky=A.stats().double>0&&Math.random()<.08*A.stats().double;gold=Math.max(0,Math.round((r.gold*(cpuG?A.cpu().g:1)+5*A.stats().map)*A.stats().luck))*(lucky?2:1)+mathGold;if(mathAsked)r.lines=[...(r.lines||[]),`&#129518; Math breaks: ${mathRight} of ${mathAsked} right (+${mathGold} gold)`];A.S.gold+=gold;
    nb=!r.noBest&&r.score>prev;if(nb)A.S.best[def.id]=r.score;
    lvl=A.gainXP(20+([0,30,15,5][r.place]||0)+Math.min(60,Math.round(gold/2))+(nb?10:0));
    if(paid&&curBid===A.RISKY){if(r.place===1){const pot=curBid*3;A.S.gold+=pot+curBid;gold+=pot;r.lines=[...(r.lines||[]),`&#128176; High stakes win! +${pot} gold!`]}else r.lines=[...(r.lines||[]),`&#128176; High stakes: you lost your ${curBid} gold bid.`]}
    else if(paid&&curBid>0){if(r.place===1){const pot=curBid*3;A.S.gold+=pot;gold+=pot;r.lines=[...(r.lines||[]),`&#128176; You won the pot: +${pot} gold!`]}else r.lines=[...(r.lines||[]),`&#128176; No pot this time, but you keep your ${curBid} gold.`]}
    if(A.tixOn()){if(!paid){A.S.tickets+=5;r.lines=[...(r.lines||[]),`&#127915; +5 tickets (you have ${A.S.tickets}) for games against CPUs`]}else r.lines=[...(r.lines||[]),`&#127915; Tickets left: ${A.S.tickets}`];
      A.S.gold+=50;gold+=50;r.lines=[...(r.lines||[]),'&#127915; Tickets are on: +50 bonus gold!']}
    if(cpuG&&r.place===1&&!two)A.S.pearls++;
    extra=A.afterGame({game:def.id,place:r.place,score:r.score,gold,nb,cpu:cpuG&&!two,two});
    troph=A.checkTrophies({game:def.id,place:r.place,score:r.score,cleared:r.cleared,cup:r.cup});
    {const pg=A.S.pearls-pearl0;if(pg>0)r.lines=[...(r.lines||[]),`&#129450; +${pg} pearl${pg>1?'s':''}! (you have ${A.S.pearls})`];const gg=A.S.gems-gem0;if(gg>0)r.lines=[...(r.lines||[]),`<b>&#128142; WOW! +${gg} GEM${gg>1?'S':''}!</b> (you have ${A.S.gems})`]}
    if(cpuG&&!A.seq){const adj=A.adjustSkill(def.id,r.place);if(adj&&adj.to!==adj.from)r.lines=[...(r.lines||[]),adj.to>adj.from?`&#9650; The CPUs will be a bit harder next time (${A.skillName(adj.to)})`:`&#9660; The CPUs will be a bit easier next time (${A.skillName(adj.to)})`]}
  }
  // tournament bookkeeping
  let tourHTML='',tourBtns='',last=false;const q=A.seq;
  if(q&&!two){const pts=TOUR_PTS[r.place]||0;q.pts+=pts;q.res.push({id:def.id,place:r.place,pts});q.i++;last=q.i>=q.list.length;
    if(last){const [k,name,g,col]=cupOf(q.pts*5/q.list.length);A.S.gold+=g;A.S.stat.tours++;if(k==='gold'){A.S.stat.cups++;A.S.chests++}A.questEvent('tour');troph=troph.concat(A.checkMeta());
      tourHTML=`<div class="cup" style="--cup:${col}"><i></i><b>${name}</b><span>${q.pts} points from ${q.list.length} games &middot; +${g} gold${k==='gold'?' and a mystery chest':''}</span></div>${q.kind==='wcup'&&A.arenaCupDone?A.arenaCupDone(k):''}<ol class="tres">${q.res.map(x=>`<li>${A.esc((A.games.find(g=>g.id===x.id)||{}).name||x.id)}: ${['','1st','2nd','3rd','4th'][x.place]||'-'} (+${x.pts})</li>`).join('')}</ol>`}
    else tourHTML=`<p class="tourline">&#127942; Tournament: +${pts} points. ${q.pts} points after ${q.i} of ${q.list.length} games.</p>`}
  A.save();A.lastGain=(A.lastGain||0)+gold+extra.gold;
  renderHud(true);
  const li=A.levelOf(A.S.xp),won=two?null:(r.place===1||(!cpuG&&nb));
  setTimeout(()=>{if(state!=='over')return;
    if(two)A.sfx('win');else if(nb&&prev>0)A.sfx('record');else if(won)A.sfx('win');else if(cpuG&&r.place>1)A.sfx('lose');else A.sfx('coin');
    if(lvl.to>lvl.from)setTimeout(()=>A.sfx('level'),700);
    const rec=!two&&nb&&prev>0?`<div class="record">New record!<small>was ${A.esc(def.fmt(prev))}</small></div>`:'';
    card.innerHTML=`${rec}<h2>${r.title}</h2><div class="big">${r.big}</div>${r.extra||''}${(r.lines||[]).map(l=>`<p>${l}</p>`).join('')}${tourHTML}
      <p class="earn"><i class="coin"></i>+${gold} gold${lucky?' (Golden touch ×2!)':''}${two?' (2-player game)':''}</p>${extra.lines.join('')}<p class="xpline">+${lvl.xp} XP &middot; Level ${li.lv} <span class="xpmini"><i style="width:${Math.round(li.into/li.need*100)}%"></i></span> ${li.into}/${li.need}</p>${lvl.to>lvl.from?`<p class="lvup"><b>Level up!</b> You are now level ${lvl.to} (+${lvl.gold} gold, +${lvl.to-lvl.from}% gold from games)</p>${(()=>{const un=A.unlocksBetween(lvl.from,lvl.to);return un.length?`<p class="lvup"><b>&#128275; New power-up${un.length>1?'s':''} in the shop:</b> ${un.map(u=>A.esc(u.name)).join(', ')}</p>`:''})()}`:''}${troph.map(t=>`<p class="troph"><b>Trophy!</b> ${t.name} (+${Math.round(t.gold*(1+.25*(A.S.upg.hunter||0)))} gold)</p>`).join('')}
      ${two||r.noBest?'':`<p class="hint">${nb&&prev>0?'&#127941; New personal best!':nb?'&#127941; First score set: '+A.esc(def.fmt(r.score)):'&#127941; Best: '+A.esc(def.fmt(Math.max(prev,r.score)))} &middot; You have ${A.S.gold} gold</p>`}
      <div class="row">${q&&!two?(last?'<button class="go" id="tohub">Back to the arcade</button><button class="alt" id="newtour">New tournament</button>':'<button class="go" id="next">Next game &#9654;</button><button class="alt" id="tohub">Quit</button>'):'<button class="go" id="again">Play again</button><button class="alt" id="tohub">Arcade</button>'}</div>`;
    ov.hidden=false;if($('again'))$('again').onclick=run;$('tohub').onclick=close;if(netOn()&&A.net.role==='guest'&&$('again'))$('again').textContent='Your friend starts the next one';
    if($('next'))$('next').onclick=()=>A.open(q.list[q.i],true);if($('newtour'))$('newtour').onclick=()=>A.startTour();
    if(last)A.seq=null;
    armCard($('next')?'next':$('again')?'again':'tohub')},r.delay??900);
}

function turnFinish(r){const fmt=x=>A.esc(def.fmt(x.score||0))+(x.place>0&&A.CPU_GAMES.includes(def.id)?` (${['','1st','2nd','3rd','4th','5th','6th'][x.place]||x.place+'th'} place)`:'');
  setTimeout(()=>{if(state!=='over')return;
    if(turn.p===1){turn.r1=r;A.sfx('coin');
      card.innerHTML=`<h2>Player 1 is done!</h2><div class="big">${fmt(r)}</div><p class="twohint">Now pass the controls to <b>Player 2</b>. Player 2 plays as the blue climber.</p><div class="row"><button class="go" id="p2go">Player 2: Go! &#9654;</button><button class="alt" id="tohub">Arcade</button></div>`;
      ov.hidden=false;$('p2go').onclick=()=>{turn.p=2;run()};$('tohub').onclick=close;armCard('p2go')}
    else{const a=turn.r1,b=r,cpu=A.CPU_GAMES.includes(def.id);let w=0;
      if(cpu&&a.place>0&&b.place>0&&a.place!==b.place)w=a.place<b.place?1:2;else if((a.score||0)!==(b.score||0))w=(a.score||0)>(b.score||0)?1:2;
      A.S.gold+=10;A.S.stat.duo=(A.S.stat.duo||0)+1;const lvl=A.gainXP(15);A.save();A.sfx('win');renderHud(true);
      card.innerHTML=`<h2>${w?`Player ${w} wins!`:"It's a tie!"}</h2><ol class="stand"><li class="${w===1?'me':''}"><span>Player 1</span><span>${fmt(a)}</span></li><li class="${w===2?'me':''}"><span>Player 2</span><span>${fmt(b)}</span></li></ol>
        <p class="earn"><i class="coin"></i>+10 gold for playing together &middot; +${lvl.xp} XP</p><div class="row"><button class="go" id="again">Play again</button><button class="alt" id="tohub">Arcade</button></div>`;
      ov.hidden=false;$('again').onclick=()=>{turn=null;run()};$('tohub').onclick=close;armCard('again')}},r.delay??900)}

function pause(){if(state!=='play')return;state='paused';clearKeys();
  card.innerHTML=`<h2>Paused</h2><div class="row"><button class="go" id="res">Resume</button><button class="alt" id="quit">${A.seq?'Quit tournament':'Arcade'}</button></div>`;
  ov.hidden=false;$('res').onclick=resume;$('quit').onclick=close;armCard('res')}
function resume(){if(state==='paused'){state='play';ov.hidden=true;last=performance.now();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}}

// Screen shake and a flash on big hits, for every game (set by the sounds games already play)
let shk=0,flash=0,shkT=performance.now();{const s0=A.sfx;A.sfx=n=>{if(state==='play'&&!(A.S.calm)){if(n==='boom'){shk=Math.max(shk,5);flash=Math.max(flash,.25)}else if(n==='hit'||n==='stomp')shk=Math.max(shk,2.2)}return s0&&s0(n)}}
function draw(){if(!inst||play.hidden)return;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
  const now=performance.now(),sd=Math.min(.05,(now-shkT)/1000);shkT=now;shk=Math.max(0,shk-sd*30);flash=Math.max(0,flash-sd*1.5);
  const ox=shk?(Math.random()-.5)*shk:0,oy=shk?(Math.random()-.5)*shk:0;
  ctx.setTransform(scale,0,0,scale,ox*scale,oy*scale);inst.draw(ctx,viewH);A.themeFX&&A.themeFX(ctx,viewH);polish(ctx,viewH);
  if(flash>0){ctx.fillStyle=`rgba(255,240,200,${flash})`;ctx.fillRect(-10,-10,A.W+20,viewH+20)}ctx.setTransform(scale,0,0,scale,0,0);mathDraw()}
// Screen polish drawn over every game: a soft light from the top and darker corners
let polG=null,polH=0;
function polish(c,vh){if(!polG||polH!==vh){polH=vh;const W=A.W;
    const v=c.createRadialGradient(W/2,vh*.45,Math.min(W,vh)*.35,W/2,vh*.45,Math.max(W,vh)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,10,25,.28)');
    const l=c.createLinearGradient(0,0,0,vh*.35);l.addColorStop(0,'rgba(255,250,230,.10)');l.addColorStop(1,'rgba(255,250,230,0)');polG=[v,l]}
  if(!polN){const n=document.createElement('canvas');n.width=n.height=96;const x=n.getContext('2d'),im=x.createImageData(96,96);for(let i=0;i<im.data.length;i+=4){const v=110+Math.random()*36|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}x.putImageData(im,0,0);polN=c.createPattern(n,'repeat')}
  c.save();c.globalAlpha=.22;c.globalCompositeOperation='soft-light';c.fillStyle=polN;c.fillRect(0,0,A.W,vh);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle=polG[0];c.fillRect(0,0,A.W,vh);c.fillStyle=polG[1];c.fillRect(0,0,A.W,vh*.35);
  const t=performance.now()/1000;c.globalCompositeOperation='lighter';
  for(let i=0;i<4;i++){const x=A.W*(.1+i*.27)+Math.sin(t*.2+i)*20,a=.025+.02*Math.sin(t*.5+i*1.7);c.fillStyle=`rgba(255,245,215,${Math.max(0,a)})`;c.beginPath();c.moveTo(x-10,0);c.lineTo(x+18,0);c.lineTo(x+70,vh*.8);c.lineTo(x+20,vh*.8);c.closePath();c.fill()}
  for(let i=0;i<14;i++){const x=((i*71.3+t*(6+i%4*3))%(A.W+20))-10,y=((i*137.7-t*(8+i%3*4))%vh+vh)%vh,a=.18+.15*Math.sin(t*2+i);c.fillStyle=`rgba(255,250,225,${a})`;c.beginPath();c.arc(x,y,1+(i%3)*.5,0,7);c.fill()}
  c.restore()}
let polN=null;
function loop(now){
  const dt=Math.min(.05,(now-last)/1000||0);last=now;
  requestAnimationFrame(loop);
  try{if(state==='play'&&mathStep(dt)){acc=0;renderHud()}else if(inst&&(state==='play'||state==='over')){acc+=dt;while(acc>=1/120){inst.update(1/120);acc-=1/120}if(state==='play')renderHud()}
  draw()}catch(err){acc=0;console.warn('Game frame error',err)}
}

const K1={KeyM:'jump',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'jump',NumpadEnter:'jump',ShiftRight:'jump',Slash:'jump',Period:'jump'};
const K2={KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',Space:'jump',ShiftLeft:'jump',KeyF:'jump'};
function twoKey(e,down){if(!localTwo()||state!=='play')return false;let k=K1[e.code],K=keys,two=false;if(!k){k=K2[e.code];K=keys2;two=true}if(!k)return false;
  if(!def.topdown&&k==='up'){k='jump'}e.preventDefault();if(down){if(k==='jump'&&!K.jump){if(two)edge2=true;else edge=true;jumpSound()}K[k]=true}else K[k]=false;return true}
addEventListener('keydown',e=>{
  if(play.hidden||e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  const onBtn=e.target&&e.target.tagName==='BUTTON';
  if(state==='intro'){e.preventDefault();begin();return}
  if(mathQ&&state==='play'){const m={ArrowUp:0,KeyW:0,ArrowLeft:1,KeyA:1,ArrowRight:2,KeyD:2,ArrowDown:3,KeyS:3,Digit1:0,Digit2:1,Digit3:2,Digit4:3}[e.code];if(m!=null){e.preventDefault();if(!e.repeat)mathAnswer(m);return}}
  if((e.code==='Space'||e.code==='Enter')&&!onBtn&&(state==='menu'||state==='over'&&!ov.hidden&&!card.classList.contains('arming'))){e.preventDefault();const b=$('next')||$('again')||$('p2go');if(state==='over'&&b)b.click();else if(state==='menu')start();return}
  if((e.code==='Space'||e.code==='Enter')&&card.classList.contains('arming')){e.preventDefault();return}
  if(e.code==='KeyP'||e.code==='Escape'){state==='paused'?resume():pause();return}
  if(state!=='play')return;
  // typed quiz answers (games that say typeOn()): letters/numbers go into the answer box, Enter submits
  if(inst&&inst.typeOn&&inst.typeOn()&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const T=A.quizType;
    if(e.key==='Enter'){e.preventDefault();if(!e.repeat)T.enter=true;return}
    if(e.key==='Backspace'){e.preventDefault();T.buf=T.buf.slice(0,-1);return}
    if(e.key.length===1&&/[\w .,'\-\/:]/.test(e.key)&&(T.buf||!/[ xXcC]/.test(e.key))){e.preventDefault();if(T.buf.length<24)T.buf+=e.key;return}}
  if(twoKey(e,true))return;
  if(e.code==='Enter'||e.code==='Tab'){e.preventDefault();return}
  if(def.spaceShoot&&e.code==='Space'){e.preventDefault();if(!e.repeat)HIT.pet=true;keys.pet=true;return}
  if(def.gridKeys){const gi=['KeyQ','KeyW','KeyE','KeyA','KeyS','KeyD','KeyZ','KeyX','KeyC'].indexOf(e.code);const ni=['Numpad7','Numpad8','Numpad9','Numpad4','Numpad5','Numpad6','Numpad1','Numpad2','Numpad3'].indexOf(e.code);const c=gi>=0?gi:ni;if(c>=0){e.preventDefault();if(!e.repeat)env.taps.push({cell:c});return}}
  if(def.pad.includes('pet')&&(e.code==='KeyX'||e.code==='KeyC')){e.preventDefault();if(!e.repeat)HIT.pet=true;keys.pet=true;return}
  const pk={KeyE:'ice',Digit1:'ice',KeyQ:'storm',Digit2:'storm',KeyR:'turbo',Digit3:'turbo',KeyF:'zap',Digit4:'zap',KeyG:'mega',Digit5:'mega',KeyV:'ink',Digit6:'ink',KeyT:'whirl',Digit7:'whirl'}[e.code];if(pk){e.preventDefault();if(!e.repeat)pedge[pk]=true;return}
  const td=def.topdown;
  const k={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:td?'up':'jump',KeyW:td?'up':'jump',ArrowDown:'down',KeyS:'down',ShiftLeft:'jump',ShiftRight:'jump',KeyM:'jump'}[e.code];
  if(!k)return;e.preventDefault();if(k==='jump'&&!keys.jump){edge=true;if(!e.repeat)jumpSound()}if(!e.repeat)HIT[k]=true;keys[k]=true});
addEventListener('keyup',e=>{if(twoKey(e,false))return;if(e.code==='KeyX'||e.code==='KeyC'||(def&&def.spaceShoot&&e.code==='Space'))keys.pet=false;const td=def&&def.topdown;
  const k={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:td?'up':'jump',KeyW:td?'up':'jump',ArrowDown:'down',KeyS:'down',ShiftLeft:'jump',ShiftRight:'jump',KeyM:'jump'}[e.code];
  if(k){keys[k]=false;if(state==='play')e.preventDefault()}});
addEventListener('blur',()=>{clearKeys();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
requestAnimationFrame(loop);

// Hook for automated tests
window.__arc={keys,keys2,env,get state(){return state},get inst(){return inst},start,begin,run,close,pause,tick(dt){inst.update(dt)},press(){edge=true},press2(){edge2=true}};
})();
