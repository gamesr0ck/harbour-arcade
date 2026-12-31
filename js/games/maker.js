// Game Maker: build your own top-down game on a big scrolling map (24 x 24), then play it. Inspired by
// "make your own map" modes: devices that wire together by colour channel (buttons open barriers, keys open locks),
// quiz stations that give energy, energy doors, a shop, checkpoints, lasers, speed pads, sentries, crabs,
// teleporters, and game settings (lives, time limit, start energy, energy per answer, goal). 3 slots in S.maker.
(()=>{
const A=Arcade,W=A.W,TS=30,MW=24,MH=24;
const FOE={crab:{hp:1,pts:10},guard:{hp:2,pts:15},sentry:{hp:3,pts:20}},HEARTS=3,HURT=1;// enemies: hits to beat them and points; your hearts, and what a hit costs
// The numbers for the stat book (js/books.js)
A.STATS.maker={FOE,HEARTS,HURT};
const T={empty:0,wall:1,coin:2,sentry:3,crab:4,quiz:5,door:6,tele:7,spike:8,heart:9,flag:10,start:11,laser:12,boost:13,shop:14,check:15,cgate:16,sign:17,vend:18,blaster:19,shield:23,gem:24,guard:25};
const CHC=['#e8402c','#3b7fe0','#2a9d5a'],CHN=['Red','Blue','Green'];
const isBtn=v=>v>=20&&v<23,isBar=v=>v>=30&&v<33,isKey=v=>v>=40&&v<43,isLock=v=>v>=50&&v<53,chOf=v=>v%10;
const isProp=v=>v>=60&&v<68,PSOLID=new Set([60,61,64,65,66,67]);
// Terrain floor layer (m.t): [name, light, dark]. Water blocks walking, lava hurts.
const TERR=[['Sand','#f2dcae','#e2c58c'],['Grass','#93d46c','#7cc059'],['Stone','#bcc3ca','#a7afb7'],['Wood','#cf9a60','#b9844c'],['Snow','#f5f9fc','#e2eaf1'],['Dirt','#ad7c4f','#986842'],['Water','#4aaedb','#3594c4'],['Lava','#ff8a3a','#e8561e']];
const WATER=6,LAVA=7,GATE=5;
// Building tabs, like a creative mode sidebar: [tab, [label, kind, value]]. kind g = map piece, t = terrain, fill = paint bucket.
const CATS=[['Terrain',[['Sand','t',0],['Grass','t',1],['Stone','t',2],['Wood','t',3],['Snow','t',4],['Dirt','t',5],['Water','t',6],['Lava','t',7],['Fill','fill',0]]],
  ['Props',[['Wall','g',1],['Tree','g',60],['Palm','g',66],['Rock','g',61],['Bush','g',62],['Flower','g',63],['Crate','g',64],['Fence','g',65],['Lamp','g',67]]],
  ['Devices',[['Start','g',11],['Flag','g',10],['Checkpt','g',15],['Coin','g',2],['Heart','g',9],['Shield','g',23],['Energy','g',24],['Quiz','g',5],['Door','g',6],['Coin gate','g',16],['Shop','g',14],['Vending','g',18],['Teleport','g',7],['Speed','g',13]]],
  ['Wiring',[['Button','g',20],['Barrier','g',30],['Key','g',40],['Lock','g',50],['Sign','g',17],['Blaster','g',19]]],
  ['Enemies',[['Sentry','g',3],['Crab','g',4],['Guard','g',25],['Spikes','g',8],['Laser','g',12]]]];
const TOOLS=CATS.flatMap(([c,l],ci)=>l.map(t=>[...t,ci])).concat([['Eraser','erase',0,-1]]);
const GOALS=['Reach the flag','Get all coins','Survive the timer','Defeat all enemies'];
const LIVES=[1,3,5],TIMES=[0,60,120,180],ENERGY=[0,10,30],QE=[5,10,20],SIZES=[24,36,48];
function blank(n){n=n||MW;return{w:n,h:n,g:new Array(n*n).fill(0),t:new Array(n*n).fill(0),signs:{},goal:0,set:{lives:1,time:0,energy:0,qe:0}}}
const border=(m,s)=>{for(let x=0;x<m.w;x++){s(x,0,1);s(x,m.h-1,1)}for(let y=0;y<m.h;y++){s(0,y,1);s(m.w-1,y,1)}};
function example(){const m=blank(),s=(x,y,v)=>{m.g[y*MW+x]=v},t=(x,y,v)=>{m.t[y*MW+x]=v};
  border(m,s);for(let y=1;y<12;y++)for(let x=1;x<MW-1;x++)t(x,y,1);for(let y=13;y<MH-1;y++)for(let x=13;x<MW-1;x++)t(x,y,2);
  for(let x=1;x<MW-1;x++)if(x!==6&&x!==17)s(x,12,1);s(6,12,T.door);s(17,12,30);
  for(let y=1;y<12;y++)if(y!==6)s(12,y,1);s(12,6,50);
  s(2,21,T.start);s(4,19,T.quiz);s(9,20,T.coin);s(15,18,T.coin);s(20,21,20);s(3,15,T.check);s(10,16,T.laser);s(8,21,T.spike);s(9,21,T.spike);
  s(14,15,T.crab);s(19,16,T.shop);s(22,14,T.boost);s(4,8,T.sentry);s(9,4,40);s(2,3,T.coin);s(7,9,T.heart);s(16,4,T.crab);s(20,3,T.flag);s(18,9,T.coin);s(1,13,T.tele);s(21,22,T.tele);
  for(const[x,y]of[[2,9],[3,9],[2,10],[3,10]])t(x,y,WATER);for(const[x,y]of[[22,10],[13,1],[1,1]])s(x,y,60);s(5,22,63);s(7,18,62);
  s(3,22,T.sign);m.signs[22*MW+3]='Welcome! Answer at the ? station for energy. Doors cost 10 energy.';return m}
function tplCoins(){const m=blank(),s=(x,y,v)=>{m.g[y*MW+x]=v};m.t.fill(1);border(m,s);for(let y=10;y<14;y++)for(let x=10;x<14;x++)m.t[y*MW+x]=WATER;
  for(const[x,y]of[[4,5],[8,5],[15,5],[19,5],[4,18],[8,18],[15,18],[19,18],[5,11],[18,11],[11,3],[12,20],[2,21],[21,2],[21,21],[6,8]])s(x,y,T.coin);
  for(const[x,y]of[[6,14],[17,8],[12,16],[3,9]])s(x,y,T.crab);for(const[x,y]of[[7,2],[16,2],[2,14],[21,14],[9,9],[14,14],[17,17],[6,20]])s(x,y,60);
  s(2,2,T.start);s(3,2,T.sign);m.signs[2*MW+3]='Grab every coin before the time runs out!';m.goal=1;m.set.time=2;m.set.lives=1;return m}
function tplArena(){const m=blank(),s=(x,y,v)=>{m.g[y*MW+x]=v};m.t.fill(2);border(m,s);for(const[x,y]of[[16,17],[17,17],[16,18],[17,18]])m.t[y*MW+x]=LAVA;
  s(2,2,T.start);s(3,3,T.blaster);s(4,2,T.sign);m.signs[2*MW+4]='Grab the blaster and press Fire to shoot. Defeat every enemy!';
  for(const[x,y]of[[12,6],[18,12],[8,17],[19,20]])s(x,y,T.guard);for(const[x,y]of[[12,12],[5,12]])s(x,y,T.sentry);for(const[x,y]of[[15,3],[6,20]])s(x,y,T.crab);
  for(const[x,y]of[[11,2],[20,5]])s(x,y,T.heart);s(3,20,T.shield);s(12,21,T.check);for(const[x,y]of[[9,9],[15,15],[9,15],[15,9]])s(x,y,61);
  m.goal=3;m.set.lives=1;return m}
const TEMPLATES=[['Quiz Escape',example],['Coin Hunt',tplCoins],['Blaster Arena',tplArena]];
function migrate(m){if(!m.w){const n=blank();for(let y=0;y<14;y++)for(let x=0;x<12;x++)n.g[y*MW+x]=m.g[y*12+x]||0;n.goal=m.goal||0;m=n}
  if(!m.t)m.t=new Array(m.w*m.h).fill(0);if(!m.signs)m.signs={};return m}
// Share codes: run-length arrays packed into base64 text a friend can paste in.
const rle=a=>{const o=[];for(let i=0;i<a.length;){let j=i;while(j<a.length&&a[j]===a[i])j++;o.push(j-i>1?a[i]+'*'+(j-i):String(a[i]));i=j}return o.join(',')};
const unrle=(s,n)=>{const o=[];for(const p of s.split(',')){const [v,c]=p.split('*');if(o.length+(+c||1)>n)throw 0;if(!(v>=0&&v<=255))throw 0;for(let k=0;k<(+c||1);k++)o.push(+v)}if(o.length!==n)throw 0;return o};
const encode=m=>'HAGM1-'+btoa(unescape(encodeURIComponent(JSON.stringify({w:m.w,h:m.h,g:rle(m.g),t:rle(m.t),goal:m.goal,set:m.set,signs:m.signs}))));
function decode(code){const j=JSON.parse(decodeURIComponent(escape(atob(code.trim().replace(/^HAGM1-/,'')))));const n=j.w*j.h;if(!(j.w>=8&&j.w<=48&&j.h===j.w))throw 0;
  return{w:j.w,h:j.h,g:unrle(j.g,n),t:unrle(j.t,n),goal:Math.min(3,j.goal|0),set:setOf(j.set),signs:signsOf(j.signs,n)}}
// A pasted code can hold anything, so keep only number settings and short text on real squares
function setOf(s){const o={lives:1,time:0,energy:0,qe:0};for(const k in o)if(s&&Number.isFinite(+s[k]))o[k]=Math.max(0,Math.min(999,+s[k]));return o}
function signsOf(s,n){const o={};if(s&&typeof s==='object')for(const k of Object.keys(s).slice(0,300))if(/^\d+$/.test(k)&&+k<n&&typeof s[k]==='string')o[k]=s[k].slice(0,200);return o}
// A text box on top of the game for signs and share codes (one for the whole page).
const tbox=document.createElement('div');tbox.className='minibox';tbox.hidden=true;
tbox.innerHTML='<div class="minicard"><h2 id="mkt"></h2><p class="sub" id="mks" style="font-size:14px;max-width:330px"></p><textarea id="mkta" rows="4" maxlength="4000" style="width:min(320px,80vw);font:700 15px Nunito,sans-serif;border-radius:10px;padding:8px"></textarea><p id="mkmsg" style="font-size:13px"></p><div class="row"><button class="go" id="mkok">OK</button><button class="alt" id="mkcopy">Copy</button><button class="alt" id="mkno">Close</button></div></div>';
document.body.appendChild(tbox);
const q$=x=>document.getElementById(x);
function askText(title,sub,val,okLabel,ok,copy){q$('mkt').textContent=title;q$('mks').textContent=sub;q$('mkta').value=val;q$('mkmsg').textContent='';q$('mkok').textContent=okLabel;q$('mkcopy').hidden=!copy;tbox.hidden=false;
  q$('mkok').onclick=()=>{const r=ok(q$('mkta').value);if(r)q$('mkmsg').textContent=r;else tbox.hidden=true};q$('mkno').onclick=()=>{tbox.hidden=true};
  q$('mkcopy').onclick=()=>{const ta=q$('mkta');ta.select();try{navigator.clipboard.writeText(ta.value).then(()=>{q$('mkmsg').textContent='Copied!'},()=>{document.execCommand('copy');q$('mkmsg').textContent='Copied!'})}catch(e){document.execCommand('copy');q$('mkmsg').textContent='Copied!'}};
  setTimeout(()=>q$('mkta').focus(),50)}
A.makerBox=tbox;
A.register({
  id:'maker',name:'Game Maker',tag:'Build your own game with terrain, props and devices, then play it and share it!',
  blurb:'Make your own game like a creative mode! Paint terrain (grass, water, lava...), add props (trees, rocks, crates) and devices: blasters, shields, signs you write yourself, vending machines, coin gates, walls, coins, quiz stations that give energy, energy doors, a shop, checkpoints, lasers, speed pads, sentries, crabs and teleporters. Wire devices by colour: a red button opens red barriers, a blue key opens blue locks. Set lives, a time limit, starting energy and the goal, then press Play. Share a code so a friend can play your game, or start from a template.',
  how:['Pick a tab (Terrain, Props, Devices, Wiring, Enemies), tap a piece, then tap the map','Fill paints a whole area with the last terrain you picked. Undo takes back your last change','Blaster: walk over it, then Fire shoots where you walk. Signs show your message when a player walks next to them','No keyboard? Arrows move the yellow box (the map scrolls), Place puts the piece, Tool picks the next piece','Colour tools (Button, Barrier, Key, Lock): tap Channel to pick red, blue or green. Same colours work together','⚙ Settings: goal, lives, time limit, start energy, energy per answer','Press ▶ Play to test. Tool goes back to building','Use button: answer at quiz stations, buy hearts at the shop, 20 energy for 5 coins at a vending machine','Share: copy your game code, or paste a friend\'s code and press Load'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Place / Use / Fire',petLabel:'Tool',topdown:true,grid:true,
  opts:A.quizOpts(),cardBtns:A.quizCardBtns,
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);const t=10;
    for(let y=0;y<h/t;y++)for(let x=0;x<w/t;x++){if((x+y)%2){c.fillStyle='#00000010';c.fillRect(x*t,y*t,t,t)}}
    c.fillStyle='#6f7c89';for(const[x,y]of[[1,1],[2,1],[3,1],[3,2],[3,3],[7,4],[8,4],[9,4],[10,4]])c.fillRect(x*t,y*t,t,t);
    c.fillStyle=CHC[0];c.fillRect(6*t,4*t,t,t);c.beginPath();c.arc(10.5*t,7.5*t,4,0,7);c.fill();c.strokeStyle='#ff4a4a';c.lineWidth=2;c.beginPath();c.moveTo(5*t,2.5*t);c.lineTo(9*t,2.5*t);c.stroke();
    c.fillStyle='#ffc93c';c.beginPath();c.arc(5.5*t,6.5*t,4,0,7);c.fill();c.fillStyle='#2c4f9e';c.fillRect(8*t,1*t,t,t);c.fillStyle='#fff';c.font='800 9px Nunito';c.fillText('?',8.25*t,1.8*t);
    c.save();c.translate(2*t,7.5*t);A.drawAvatar(c,A.S.look,1,0,false);c.restore();
    c.fillStyle='#0e2f3a';c.beginPath();c.roundRect(w-46,h-22,40,16,6);c.fill();c.fillStyle='#ffc93c';c.font='800 10px Nunito';c.fillText('▶ Play',w-42,h-11)},
  create(env){
    const S=A.S;if(!S.maker||!S.maker.maps){S.maker={v:3,slot:0,maps:[example(),blank(),blank()]}}else if(S.maker.v!==3){S.maker.maps=S.maker.maps.map(migrate);S.maker.v=3}
    const MK=S.maker,lv=A.opt('quizLv');const map=()=>MK.maps[MK.slot];
    const st=env.stats,top=40;
    let mode='build',tool=TOOLS.findIndex(t=>t[0]==='Wall'),cat=1,lastT=1,undo=[],ch=0,cur={x:3,y:20},view={x:0,y:12},L={gx:0,gy:0,sc:1,vc:12,vr:14},btns=[],tt=0,pops=[],parts=[],clearT=0,settings=false,mini=null;
    let P=null,G=null,guards=[],bolts=[],crabs=[],sentries=[],shots=[],quiz=null,fb=null,rects=null,over=null,teleLock=-1,cam={x:0,y:0},open=[false,false,false],keys=[false,false,false],btnLock=-1,timeLeft=0,msgT=0,lasT=0;
    const pop=(txt,c)=>pops.push({txt,c,t:0});
    const save=()=>A.save();
    const M=()=>map(),id=(x,y)=>y*M().w+x;
    function snap(){const m=M();undo.push({g:m.g.slice(),t:m.t.slice(),signs:{...m.signs}});if(undo.length>40)undo.shift()}
    function doUndo(){const u=undo.pop(),m=M();if(!u){pop('Nothing to undo','#fff');return}m.g=u.g;m.t=u.t;m.signs=u.signs;save();pop('Undone','#ffe48a')}
    function fill(x,y){const m=M(),from=m.t[id(x,y)];if(from===lastT)return;const st=[[x,y]];
      while(st.length){const[a,b]=st.pop();if(a<0||b<0||a>=m.w||b>=m.h||m.t[id(a,b)]!==from)continue;m.t[id(a,b)]=lastT;st.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}}
    function editSign(i){const m=M();askText('Write your sign','Players see this message when they walk next to the sign.',m.signs[i]||'','Save',v=>{m.signs[i]=v.slice(0,120)||'Hello!';save()},false)}
    function place(x,y){const m=M(),g=m.g;if(x<0||y<0||x>=m.w||y>=m.h)return;const[lb,kind,base]=TOOLS[tool],i=id(x,y);
      if(kind==='t'){if(m.t[i]===base)return;snap();m.t[i]=base;save();return}
      if(kind==='fill'){snap();fill(x,y);save();return}
      snap();
      if(kind==='erase'){g[i]=0;delete m.signs[i];save();return}
      const v=[20,30,40,50].includes(base)?base+ch:base;
      if(v===T.sign){if(g[i]!==T.sign){g[i]=T.sign;m.signs[i]=m.signs[i]||'Hello!'}save();editSign(i);return}
      if(v===T.start||v===T.flag)for(let k=0;k<g.length;k++)if(g[k]===v)g[k]=0;
      g[i]=g[i]===v&&v!==T.start&&v!==T.flag?0:v;if(g[i]!==T.sign)delete m.signs[i];save()}
    function resize(n){const m=M();if(m.w===n)return;snap();const g=new Array(n*n).fill(0),t=new Array(n*n).fill(0),sg={};
      for(let y=0;y<Math.min(n,m.h);y++)for(let x=0;x<Math.min(n,m.w);x++){g[y*n+x]=m.g[y*m.w+x];t[y*n+x]=m.t[y*m.w+x];if(m.signs[y*m.w+x]!=null)sg[y*n+x]=m.signs[y*m.w+x]}
      m.w=m.h=n;m.g=g;m.t=t;m.signs=sg;cur={x:Math.min(cur.x,n-1),y:Math.min(cur.y,n-1)};save()}
    function share(){askText('Share your game','Copy this code and send it to a friend. To play a friend\'s game, paste their code here and press Load. Loading replaces this slot.',encode(M()),'Load',v=>{
      if(v.trim()===encode(M()))return '';try{snap();MK.maps[MK.slot]=decode(v);save();pop('Game loaded!','#7ee08a');return ''}catch(e){return 'That code doesn\'t work. Check you copied all of it.'}},true)}
    function loadTpl(k){snap();const m=TEMPLATES[k][1]();MK.maps[MK.slot]=m;cur={x:2,y:2};view={x:0,y:0};save();settings=false;pop(TEMPLATES[k][0]+' loaded!','#7ee08a')}
    // ---------- play ----------
    function startPlay(){const m=M();G=m.g.slice();let s=G.indexOf(T.start);if(s<0){s=G.findIndex(v=>v===0);if(s<0){pop('Leave an empty square to start on!','#ff8fb1');return}}
      if(m.goal===0&&!G.includes(T.flag)){pop('Place a Flag first (or change the goal)','#ff8fb1');return}
      if(m.goal===1&&!G.includes(T.coin)){pop('Place some coins first (or change the goal)','#ff8fb1');return}
      if(m.goal===2&&!TIMES[m.set.time]){settings=true;pop('Pick a time limit in Settings for this goal','#ff8fb1');return}
      if(m.goal===3&&!G.some(v=>v===T.crab||v===T.sentry||v===T.guard)){pop('Place some enemies first (or change the goal)','#ff8fb1');return}
      if(m.goal===3&&!G.includes(T.blaster)){pop('Place a Blaster so players can fight!','#ff8fb1');return}
      const sx=s%m.w+.5,sy=Math.floor(s/m.w)+.5;
      P={x:sx,y:sy,cx:sx,cy:sy,hp:HEARTS,lives:LIVES[m.set.lives],energy:ENERGY[m.set.energy],coins:0,got:0,inv:0,face:1,coinsAll:G.filter(v=>v===T.coin).length,boost:0,t:0,blaster:false,shield:0,score:0,dir:{x:1,y:0},cd:0};
      crabs=[];guards=[];bolts=[];sentries=[];shots=[];over=null;quiz=null;fb=null;teleLock=-1;open=[false,false,false];keys=[false,false,false];btnLock=-1;timeLeft=TIMES[m.set.time];
      G.forEach((v,i)=>{const x=i%m.w+.5,y=Math.floor(i/m.w)+.5;if(v===T.crab){crabs.push({x,y,d:1,hp:FOE.crab.hp});G[i]=0}if(v===T.guard){guards.push({x,y,hp:FOE.guard.hp,face:1});G[i]=0}if(v===T.sentry)sentries.push({i,x,y,cd:1.5,ang:0,hp:FOE.sentry.hp})});
      cam={x:P.x,y:P.y};mode='play';settings=false;env.taps.length=0;A.sfx('go')}
    function backToBuild(){mode='build';P=null;quiz=null;A.quizType.buf='';env.taps.length=0}
    const blockV=v=>v===T.wall||v===T.door||v===T.sentry||v===T.quiz||v===T.shop||v===T.vend||v===T.sign||v===T.cgate||PSOLID.has(v)||(isBar(v)&&!open[chOf(v)])||isLock(v);
    const solidAt=(x,y)=>{const m=M(),cx=Math.floor(x),cy=Math.floor(y);if(cx<0||cy<0||cx>=m.w||cy>=m.h)return true;return blockV(G[id(cx,cy)])||m.t[id(cx,cy)]===WATER};
    const hitBox=(x,y,r)=>solidAt(x-r,y-r)||solidAt(x+r,y-r)||solidAt(x-r,y+r)||solidAt(x+r,y+r);
    function hurt(){if(P.inv>0||over)return;if(P.shield>0){P.shield--;P.inv=1;A.sfx('hit');pop('Shield blocked it!','#7fd3ff');return}P.hp-=HURT;P.inv=1.2;A.sfx('hit');pop('Ouch!','#ff8fb1');
      if(P.hp<=0){P.lives--;if(P.lives>0){P.hp=HEARTS;P.x=P.cx;P.y=P.cy;P.inv=2;pop('Lives left: '+P.lives,'#ffe48a')}else{over={win:false,t:2.4,txt:'Out of lives!'};A.sfx('lose')}}}
    function win(){if(over)return;over={win:true,t:3,txt:'You win!'};A.sfx('win');const g=Math.min(12,2+P.got+Math.floor(P.score/20));S.gold+=g;S.makerWins=(S.makerWins||0)+1;save();A.metaTrophies&&A.metaTrophies();pop(`You beat your game! +${g} gold`,'#ffc93c')}
    function los(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d*4);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;const v=G[id(Math.floor(x),Math.floor(y))];if(v===T.wall||v===T.door||PSOLID.has(v)||v===T.cgate||(isBar(v)&&!open[chOf(v)])||isLock(v))return false}return true}
    const laserOn=i=>Math.floor((lasT+(i%7)*.4)/2)%2===0;
    function laserBeam(i){const m=M(),y=Math.floor(i/m.w);let x=i%m.w+1;while(x<m.w&&!blockV(G[y*m.w+x])&&G[y*m.w+x]!==T.laser)x++;return{y,x0:i%m.w+1,x1:x}}
    function adjI(v){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=Math.floor(P.x)+dx,y=Math.floor(P.y)+dy,m=M();if(x>=0&&y>=0&&x<m.w&&y<m.h&&G[id(x,y)]===v&&Math.hypot(x+.5-P.x,y+.5-P.y)<1.6)return id(x,y)}return -1}
    const adj=v=>adjI(v)>=0;
    const foesLeft=()=>crabs.length+guards.length+sentries.length;
    function kill(e,list,pts,x,y){A.sfx('boom');A.puff(parts,x,y,16,'#ffc93c',4);P.score+=pts;pop('+'+pts+' points','#ffe48a');
      if(list===sentries)G[e.i]=0;const k=list.indexOf(e);if(k>=0)list.splice(k,1);if(M().goal===3&&!foesLeft())win()}
    function updatePlay(dt){const k=env.keys,m=M();P.t+=dt;P.inv=Math.max(0,P.inv-dt);P.boost=Math.max(0,P.boost-dt);lasT+=dt;msgT-=dt;
      if(over){over.t-=dt;env.pressed();env.taps.length=0;if(over.t<=0)backToBuild();return}
      if(env.hit('pet')){if(quiz){quiz=null;fb=null}else{backToBuild();return}}
      if(timeLeft>0){timeLeft-=dt;if(timeLeft<=0){timeLeft=0;if(m.goal===2)win();else{over={win:false,t:2.4,txt:'Time is up!'};A.sfx('lose')}return}}
      const qe=QE[m.set.qe];
      if(quiz){if(fb){fb.t-=dt;env.taps.length=0;if(fb.t<=0){fb=null;quiz=A.quizMake(lv)}}else{let i=A.quizTyped(quiz);if(i<0)i=A.quizInput(env,{},rects);
          if(i>=0){const ok=i===quiz.correct;fb={pick:i,ok,t:ok?.7:1.6};if(ok){P.energy+=qe;A.sfx('coin');pop('+'+qe+' energy','#7fd3c6')}else A.sfx('lose')}}
        if(env.pressed()){quiz=null;fb=null;A.quizType.buf=''}return}
      env.taps.length=0;
      let mx=(k.right?1:0)-(k.left?1:0),my=(k.down?1:0)-(k.up?1:0);const l=Math.hypot(mx,my);if(l){mx/=l;my/=l;P.dir={x:mx,y:my}}if(mx)P.face=mx<0?-1:1;P.cd=Math.max(0,P.cd-dt);
      const sp=3.6*st.speed*(P.boost>0?1.8:1),r=.3;
      const bump=(x,y)=>{const cx=Math.floor(x),cy=Math.floor(y),v=G[id(cx,cy)];
        if(v===T.door){if(P.energy>=10){P.energy-=10;G[id(cx,cy)]=0;A.sfx('door');pop('Door opened! -10 energy','#ffc93c')}else if(msgT<=0){msgT=1.2;pop('Need 10 energy. Answer at a quiz station!','#ff8fb1')}}
        if(isLock(v)){if(keys[chOf(v)]){G[id(cx,cy)]=0;A.sfx('door');pop(CHN[chOf(v)]+' lock opened!',CHC[chOf(v)])}else if(msgT<=0){msgT=1.2;pop('Find the '+CHN[chOf(v)].toLowerCase()+' key','#ff8fb1')}}
        if(v===T.cgate){if(P.coins>=GATE){G[id(cx,cy)]=0;A.sfx('door');pop('Coin gate opened!','#ffc93c')}else if(msgT<=0){msgT=1.2;pop('Need '+GATE+' coins to open','#ff8fb1')}}
        if(isBar(v)&&msgT<=0){msgT=1.2;pop('Step on a '+CHN[chOf(v)].toLowerCase()+' button','#ff8fb1')}};
      let nx=P.x+mx*sp*dt;if(!hitBox(nx,P.y,r))P.x=nx;else bump(nx+Math.sign(mx)*r,P.y);
      let ny=P.y+my*sp*dt;if(!hitBox(P.x,ny,r))P.y=ny;else bump(P.x,ny+Math.sign(my)*r);
      const ci=id(Math.floor(P.x),Math.floor(P.y)),v=G[ci];
      if(v===T.coin){G[ci]=0;P.coins++;P.got++;A.sfx('coin');A.puff(parts,P.x,P.y,10,'#ffc93c',3);if(m.goal===1&&P.got>=P.coinsAll)win()}
      if(v===T.shield){G[ci]=0;P.shield=Math.min(3,P.shield+1);A.sfx('coin');pop('+1 shield','#7fd3ff')}
      if(v===T.gem){G[ci]=0;P.energy+=5;A.sfx('coin');pop('+5 energy','#7fd3c6')}
      if(v===T.blaster){G[ci]=0;P.blaster=true;A.sfx('level');pop('Got a blaster! Press Fire to shoot','#7fd3ff')}
      if(m.t[ci]===LAVA)hurt();
      if(v===T.heart){G[ci]=0;P.hp=Math.min(5,P.hp+1);A.sfx('coin');pop('+1 heart','#ff8fb1')}
      if(v===T.spike)hurt();
      if(v===T.flag&&m.goal===0)win();
      if(v===T.boost&&P.boost<2.5){P.boost=3;A.sfx('zap');pop('Speed boost!','#7fd3ff')}
      if(v===T.check&&(Math.floor(P.cx)!==ci%m.w||Math.floor(P.cy)!==Math.floor(ci/m.w))){P.cx=ci%m.w+.5;P.cy=Math.floor(ci/m.w)+.5;A.sfx('level');pop('Checkpoint!','#7ee08a')}
      if(isKey(v)){keys[chOf(v)]=true;G[ci]=0;A.sfx('coin');pop('Got the '+CHN[chOf(v)].toLowerCase()+' key!',CHC[chOf(v)])}
      if(isBtn(v)){if(btnLock!==ci){btnLock=ci;open[chOf(v)]=!open[chOf(v)];A.sfx('click');pop(CHN[chOf(v)]+' barriers '+(open[chOf(v)]?'open!':'closed!'),CHC[chOf(v)]);
          if(!open[chOf(v)]&&hitBox(P.x,P.y,r))open[chOf(v)]=true}}else btnLock=-1;
      if(v===T.tele&&teleLock!==ci){const tl=[];G.forEach((w,i)=>{if(w===T.tele)tl.push(i)});const n=tl.indexOf(ci),o=n%2?n-1:n+1;
        if(tl[o]!=null){const to=tl[o];P.x=to%m.w+.5;P.y=Math.floor(to/m.w)+.5;teleLock=to;A.sfx('zap');A.puff(parts,P.x,P.y,14,'#c58bff',3)}}
      if(v!==T.tele)teleLock=-1;
      const jp=env.pressed();
      if(jp&&adj(T.quiz)){quiz=A.quizMake(lv);fb=null;A.quizType.buf='';for(const q of A.QUIZ_KEYS)env.hit(q)}
      else if(jp&&adj(T.vend)){if(P.coins>=5){P.coins-=5;P.energy+=20;A.sfx('buy');pop('Bought 20 energy! -5 coins','#7fd3c6')}else pop('Vending machine: 20 energy for 5 coins','#ff8fb1')}
      else if(jp&&P.blaster&&!adj(T.shop)){if(P.cd<=0){P.cd=.28;bolts.push({x:P.x+P.dir.x*.4,y:P.y+P.dir.y*.4,vx:P.dir.x*9,vy:P.dir.y*9,t:0});A.sfx('click')}}
      else if(jp&&adj(T.shop)){if(P.hp>=5)pop('Your hearts are full','#fff');else if(P.energy>=8){P.energy-=8;P.hp++;A.sfx('buy');pop('Bought a heart! -8 energy','#ff8fb1')}else pop('A heart costs 8 energy','#ff8fb1')}
      G.forEach((w,i)=>{if(w!==T.laser||!laserOn(i))return;const b=laserBeam(i);if(Math.floor(P.y)===b.y&&P.x>=b.x0&&P.x<b.x1&&Math.abs(P.y-(b.y+.5))<.35)hurt()});
      for(const c of crabs){const nx=c.x+c.d*1.6*dt;if(hitBox(nx,c.y,.3)){c.d*=-1}else c.x=nx;if(Math.hypot(c.x-P.x,c.y-P.y)<.6)hurt()}
      for(const g of guards){const d=Math.hypot(P.x-g.x,P.y-g.y);if(d<7&&d>.3&&los(g,P)){const vx=(P.x-g.x)/d*1.9*dt,vy=(P.y-g.y)/d*1.9*dt;if(!hitBox(g.x+vx,g.y,.3))g.x+=vx;if(!hitBox(g.x,g.y+vy,.3))g.y+=vy;g.face=vx<0?-1:1}if(d<.6)hurt()}
      for(const b of bolts){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.t>1.2||solidAt(b.x,b.y)&&!sentries.some(q=>Math.hypot(q.x-b.x,q.y-b.y)<.6)){b.dead=true;continue}
        for(const[list,pts]of[[crabs,FOE.crab.pts],[guards,FOE.guard.pts],[sentries,FOE.sentry.pts]]){const e=list.find(e=>Math.hypot(e.x-b.x,e.y-b.y)<.55);if(e){b.dead=true;e.hp--;e.hit=.2;A.puff(parts,b.x,b.y,6,'#7fd3ff',3);if(e.hp<=0)kill(e,list,pts,e.x,e.y);break}}}
      bolts=bolts.filter(b=>!b.dead);for(const e of[...crabs,...guards,...sentries])if(e.hit)e.hit=Math.max(0,e.hit-dt);
      for(const s of sentries){s.cd-=dt;const d=Math.hypot(P.x-s.x,P.y-s.y);if(d<7&&los(s,P)){s.ang=Math.atan2(P.y-s.y,P.x-s.x);if(s.cd<=0){s.cd=1.6;shots.push({x:s.x+Math.cos(s.ang)*.5,y:s.y+Math.sin(s.ang)*.5,vx:Math.cos(s.ang)*4.2,vy:Math.sin(s.ang)*4.2})}}}
      for(const b of shots){b.x+=b.vx*dt;b.y+=b.vy*dt;const w=G[id(Math.floor(b.x),Math.floor(b.y))];if(b.x<0||b.y<0||b.x>m.w||b.y>m.h||blockV(w)&&w!==T.sentry){b.dead=true;continue}if(Math.hypot(b.x-P.x,b.y-P.y)<.45){b.dead=true;hurt()}}
      shots=shots.filter(b=>!b.dead);
      cam.x+=(P.x-cam.x)*Math.min(1,dt*8);cam.y+=(P.y-cam.y)*Math.min(1,dt*8)}
    function pick(i){tool=i;const t=TOOLS[i];if(t[3]>=0)cat=t[3];if(t[1]==='t')lastT=t[2]}
    function moveView(){const m=M();view.x=Math.max(0,Math.min(m.w-L.vc,Math.min(cur.x-1,Math.max(view.x,cur.x-L.vc+2))));view.y=Math.max(0,Math.min(m.h-L.vr,Math.min(cur.y-1,Math.max(view.y,cur.y-L.vr+2))))}
    function updateBuild(dt){const m=M();
      for(const tp of env.taps.splice(0)){const b=btns.find(b=>tp.x>=b.x&&tp.x<=b.x+b.w&&tp.y>=b.y&&tp.y<=b.y+b.h);if(b){b.run();A.sfx('click');continue}
        if(settings)continue;
        if(mini&&tp.x>=mini.x&&tp.x<=mini.x+mini.s*m.w&&tp.y>=mini.y&&tp.y<=mini.y+mini.s*m.h){cur={x:Math.floor((tp.x-mini.x)/mini.s),y:Math.floor((tp.y-mini.y)/mini.s)};view.x=Math.max(0,Math.min(m.w-L.vc,cur.x-(L.vc>>1)));view.y=Math.max(0,Math.min(m.h-L.vr,cur.y-(L.vr>>1)));continue}
        const s=TS*L.sc,gx=Math.floor((tp.x-L.gx)/s)+view.x,gy=Math.floor((tp.y-L.gy)/s)+view.y;
        if(tp.x>=L.gx&&tp.y>=L.gy&&gx<view.x+L.vc&&gy<view.y+L.vr&&gx<m.w&&gy<m.h){cur={x:gx,y:gy};place(gx,gy)}}
      if(settings){if(env.pressed()||env.hit('pet'))settings=false;return}
      if(env.hit('left'))cur.x=Math.max(0,cur.x-1);if(env.hit('right'))cur.x=Math.min(m.w-1,cur.x+1);if(env.hit('up'))cur.y=Math.max(0,cur.y-1);if(env.hit('down'))cur.y=Math.min(m.h-1,cur.y+1);
      moveView();
      if(env.hit('pet')){tool=(tool+1)%TOOLS.length;pick(tool)}
      if(env.pressed())place(cur.x,cur.y)}
    // ---------- drawing ----------
    function drawTile(ctx,v,x,y,s,i,g){const cx=x+s/2,cy=y+s/2;
      if(v===T.wall){const gr=ctx.createLinearGradient(x,y,x,y+s);gr.addColorStop(0,'#8d9aa7');gr.addColorStop(1,'#5c6873');ctx.fillStyle=gr;ctx.fillRect(x,y,s,s);ctx.fillStyle='#ffffff30';ctx.fillRect(x,y,s,2);ctx.fillStyle='#0003';ctx.fillRect(x,y+s-3,s,3);ctx.strokeStyle='#4a545e';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y+s/2);ctx.lineTo(x+s,y+s/2);ctx.moveTo(x+s/2,y);ctx.lineTo(x+s/2,y+s/2);ctx.moveTo(x+s/4,y+s/2);ctx.lineTo(x+s/4,y+s);ctx.stroke()}
      else if(v===T.coin){const w=Math.abs(Math.sin(tt*3+i))*s*.28+2;ctx.fillStyle='#c98a00';ctx.beginPath();ctx.ellipse(cx,cy+1,w,s*.3,0,0,7);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(cx,cy,w,s*.3,0,0,7);ctx.fill();ctx.fillStyle='#fff8';ctx.fillRect(cx-w*.4,cy-s*.15,Math.max(1,w*.3),s*.18)}
      else if(v===T.sentry){ctx.fillStyle='#33415c';ctx.beginPath();ctx.arc(cx,cy,s*.42,0,7);ctx.fill();ctx.fillStyle='#e8602c';ctx.beginPath();ctx.arc(cx,cy,s*.26,0,7);ctx.fill();const sn=P&&sentries.find(q=>q.i===i),a=sn?sn.ang:tt;ctx.strokeStyle='#1b2333';ctx.lineWidth=s*.16;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*s*.45,cy+Math.sin(a)*s*.45);ctx.stroke();ctx.lineCap='butt'}
      else if(v===T.crab){drawCrab(ctx,cx,cy,s,1)}
      else if(v===T.quiz){ctx.fillStyle='#2c4f9e';ctx.beginPath();ctx.roundRect(x+2,y+2,s-4,s-4,5);ctx.fill();ctx.fillStyle='#7fd3ff';ctx.beginPath();ctx.roundRect(x+5,y+5,s-10,s-14,3);ctx.fill();ctx.fillStyle='#14303a';ctx.font=`800 ${s*.45}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText('?',cx,cy+s*.1);ctx.fillStyle='#ffc93c';ctx.fillRect(x+6,y+s-7,s-12,3)}
      else if(v===T.door){ctx.fillStyle='#8a3b1c';ctx.fillRect(x,y,s,s);ctx.fillStyle='#e8602c';ctx.fillRect(x+3,y+2,s-6,s-4);ctx.fillStyle='#ffe48a';ctx.font=`800 ${s*.32}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText('10⚡',cx,cy+s*.12)}
      else if(v===T.tele){const n=teleNum(i,g);ctx.save();ctx.translate(cx,cy);ctx.rotate(tt*2);ctx.strokeStyle='#c58bff';ctx.lineWidth=3;for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(0,0,s*(.15+j*.11),j,j+4);ctx.stroke()}ctx.restore();ctx.fillStyle='#fff';ctx.font=`800 ${s*.3}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText(n,cx,cy+s*.1)}
      else if(v===T.spike){ctx.fillStyle='#9aa7b4';for(let j=0;j<3;j++){const bx=x+3+j*(s-6)/3;ctx.beginPath();ctx.moveTo(bx,y+s-4);ctx.lineTo(bx+(s-6)/6,y+5);ctx.lineTo(bx+(s-6)/3,y+s-4);ctx.fill()}}
      else if(v===T.heart){const b=Math.sin(tt*4+i)*1.5;ctx.fillStyle='#ff5a7a';ctx.beginPath();ctx.moveTo(cx,cy+s*.28+b);ctx.bezierCurveTo(cx-s*.5,cy-s*.1+b,cx-s*.2,cy-s*.42+b,cx,cy-s*.15+b);ctx.bezierCurveTo(cx+s*.2,cy-s*.42+b,cx+s*.5,cy-s*.1+b,cx,cy+s*.28+b);ctx.fill()}
      else if(v===T.flag){ctx.fillStyle='#5a3a1f';ctx.fillRect(x+s*.3,y+3,2.5,s-6);ctx.fillStyle='#e8402c';ctx.beginPath();ctx.moveTo(x+s*.3+2,y+4);ctx.lineTo(x+s*.85,y+s*.25+Math.sin(tt*6)*2);ctx.lineTo(x+s*.3+2,y+s*.48);ctx.fill()}
      else if(v===T.start){ctx.fillStyle='#7ee08a';ctx.beginPath();ctx.roundRect(x+3,y+3,s-6,s-6,6);ctx.fill();ctx.fillStyle='#1f7a3a';ctx.font=`800 ${s*.42}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText('S',cx,cy+s*.15)}
      else if(v===T.laser){ctx.fillStyle='#33415c';ctx.beginPath();ctx.roundRect(x+4,y+4,s-8,s-8,4);ctx.fill();const on=!P||laserOn(i);ctx.fillStyle=on?'#ff4a4a':'#7a2a2a';ctx.beginPath();ctx.arc(x+s-8,cy,s*.14,0,7);ctx.fill()}
      else if(v===T.boost){ctx.fillStyle='#1d6fa3';ctx.beginPath();ctx.roundRect(x+2,y+2,s-4,s-4,5);ctx.fill();ctx.fillStyle='#7fd3ff';const o=(tt*20)%10;for(let j=0;j<2;j++){const bx=x+5+j*10+o*.5;ctx.beginPath();ctx.moveTo(bx,y+7);ctx.lineTo(bx+7,cy);ctx.lineTo(bx,y+s-7);ctx.lineTo(bx+3,cy);ctx.closePath();ctx.fill()}}
      else if(v===T.shop){ctx.fillStyle='#7b5bd1';ctx.beginPath();ctx.roundRect(x+2,y+6,s-4,s-8,4);ctx.fill();for(let j=0;j<4;j++){ctx.fillStyle=j%2?'#fff':'#e8402c';ctx.fillRect(x+2+j*(s-4)/4,y+2,(s-4)/4,6)}ctx.fillStyle='#ffe48a';ctx.font=`800 ${s*.34}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText('♥8',cx,cy+s*.22)}
      else if(v===T.check){const got=P&&Math.floor(P.cx)===i%M().w&&Math.floor(P.cy)===Math.floor(i/M().w);ctx.fillStyle='#0002';ctx.beginPath();ctx.ellipse(cx,y+s-4,s*.32,3,0,0,7);ctx.fill();ctx.fillStyle='#5a3a1f';ctx.fillRect(cx-1,y+4,2.5,s-8);ctx.fillStyle=got?'#7ee08a':'#cfd8e0';ctx.beginPath();ctx.moveTo(cx+1,y+5);ctx.lineTo(cx+s*.38,y+s*.25);ctx.lineTo(cx+1,y+s*.45);ctx.fill()}
      else if(isBtn(v)){const c=CHC[chOf(v)];ctx.fillStyle='#4a545e';ctx.beginPath();ctx.arc(cx,cy,s*.4,0,7);ctx.fill();ctx.fillStyle=A.shade(c,-.3);ctx.beginPath();ctx.arc(cx,cy+2,s*.28,0,7);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.arc(cx,cy,s*.28,0,7);ctx.fill();ctx.fillStyle='#fff6';ctx.beginPath();ctx.arc(cx-3,cy-3,s*.09,0,7);ctx.fill()}
      else if(isBar(v)){const c=CHC[chOf(v)],op=P&&open[chOf(v)];ctx.globalAlpha=op?.25:1;ctx.fillStyle=A.shade(c,-.35);ctx.fillRect(x,y,s,s);ctx.fillStyle=c;for(let j=0;j<3;j++)ctx.fillRect(x+3+j*(s-6)/3,y+2,(s-6)/3-3,s-4);ctx.globalAlpha=1}
      else if(isKey(v)){const c=CHC[chOf(v)],b=Math.sin(tt*4+i)*1.5;ctx.strokeStyle=c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx-5,cy+b,s*.16,0,7);ctx.stroke();ctx.fillStyle=c;ctx.fillRect(cx-1,cy-1.5+b,s*.38,3);ctx.fillRect(cx+s*.25,cy+b,3,5)}
      else if(isLock(v)){const c=CHC[chOf(v)];ctx.fillStyle=A.shade(c,-.45);ctx.fillRect(x,y,s,s);ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(cx-s*.22,cy-s*.05,s*.44,s*.34,3);ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy-s*.05,s*.14,Math.PI,0);ctx.stroke();ctx.fillStyle='#14303a';ctx.fillRect(cx-1.5,cy+s*.05,3,s*.14)}
      else if(v===60||v===66){ctx.fillStyle='#0002';ctx.beginPath();ctx.ellipse(cx+2,y+s-4,s*.34,s*.12,0,0,7);ctx.fill();ctx.fillStyle='#7a4f2a';ctx.fillRect(cx-s*.07,cy,s*.14,s*.45);
        if(v===60){for(const[ox,oy,r,c]of[[0,-.12,.36,'#2f8a3e'],[-.14,-.02,.24,'#3aa04a'],[.13,-.04,.24,'#3aa04a'],[-.06,-.22,.16,'#5cc26a']]){ctx.fillStyle=c;ctx.beginPath();ctx.arc(cx+ox*s,cy+oy*s,r*s,0,7);ctx.fill()}}
        else{ctx.strokeStyle='#2f8a3e';ctx.lineWidth=s*.12;ctx.lineCap='round';for(let j=0;j<5;j++){const a=-Math.PI/2+(j-2)*.6;ctx.beginPath();ctx.moveTo(cx,cy-s*.05);ctx.quadraticCurveTo(cx+Math.cos(a)*s*.25,cy-s*.3,cx+Math.cos(a)*s*.45,cy+Math.sin(a)*s*.1);ctx.stroke()}ctx.lineCap='butt';ctx.fillStyle='#8a5a2a';ctx.beginPath();ctx.arc(cx,cy-s*.05,s*.07,0,7);ctx.fill()}}
      else if(v===61){ctx.fillStyle='#6b7480';ctx.beginPath();ctx.ellipse(cx,cy+s*.08,s*.42,s*.32,0,0,7);ctx.fill();ctx.fillStyle='#8b95a1';ctx.beginPath();ctx.ellipse(cx-s*.06,cy,s*.32,s*.24,0,0,7);ctx.fill();ctx.fillStyle='#ffffff40';ctx.beginPath();ctx.ellipse(cx-s*.14,cy-s*.08,s*.12,s*.06,0,0,7);ctx.fill()}
      else if(v===62){for(const[ox,oy,r]of[[-.18,.08,.22],[.18,.08,.22],[0,-.06,.26]]){ctx.fillStyle='#3f9a46';ctx.beginPath();ctx.arc(cx+ox*s,cy+oy*s,r*s,0,7);ctx.fill()}ctx.fillStyle='#e8466a';ctx.beginPath();ctx.arc(cx+s*.1,cy-s*.05,s*.05,0,7);ctx.arc(cx-s*.15,cy+s*.08,s*.05,0,7);ctx.fill()}
      else if(v===63){for(const[ox,oy,c]of[[-.2,.1,'#ff6b9a'],[.15,-.12,'#ffd23c'],[.18,.2,'#b98cff']]){const fx=cx+ox*s,fy=cy+oy*s;ctx.fillStyle='#3f9a46';ctx.fillRect(fx-1,fy,2,s*.18);ctx.fillStyle=c;for(let k=0;k<5;k++){ctx.beginPath();ctx.arc(fx+Math.cos(k*1.26)*s*.07,fy+Math.sin(k*1.26)*s*.07,s*.06,0,7);ctx.fill()}ctx.fillStyle='#fff3a0';ctx.beginPath();ctx.arc(fx,fy,s*.04,0,7);ctx.fill()}}
      else if(v===64){ctx.fillStyle='#a8743f';ctx.fillRect(x+3,y+3,s-6,s-6);ctx.strokeStyle='#6e4520';ctx.lineWidth=2;ctx.strokeRect(x+3,y+3,s-6,s-6);ctx.beginPath();ctx.moveTo(x+4,y+4);ctx.lineTo(x+s-4,y+s-4);ctx.moveTo(x+s-4,y+4);ctx.lineTo(x+4,y+s-4);ctx.stroke()}
      else if(v===65){ctx.fillStyle='#d9b07a';ctx.fillRect(x,cy-s*.18,s,s*.1);ctx.fillRect(x,cy+s*.1,s,s*.1);for(const fx of[x+s*.2,x+s*.7]){ctx.fillStyle='#b98a52';ctx.fillRect(fx-s*.07,y+s*.12,s*.14,s*.76);ctx.fillStyle='#d9b07a';ctx.fillRect(fx-s*.05,y+s*.12,s*.1,s*.7)}}
      else if(v===67){ctx.save();ctx.shadowColor='#ffe48a';ctx.shadowBlur=14;ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(cx,y+s*.28,s*.16,0,7);ctx.fill();ctx.restore();ctx.fillStyle='#33415c';ctx.fillRect(cx-1.5,y+s*.4,3,s*.5);ctx.fillRect(cx-s*.15,y+s-5,s*.3,3)}
      else if(v===T.cgate){ctx.fillStyle='#8a6a10';ctx.fillRect(x,y,s,s);ctx.fillStyle='#ffc93c';for(let j=0;j<3;j++)ctx.fillRect(x+3+j*(s-6)/3,y+2,(s-6)/3-3,s-4);ctx.fillStyle='#5a3a00';ctx.font=`800 ${s*.3}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText(GATE+'¢',cx,cy+s*.11)}
      else if(v===T.sign){ctx.fillStyle='#7a4f2a';ctx.fillRect(cx-1.5,cy,3,s*.45);ctx.fillStyle='#c9945c';ctx.beginPath();ctx.roundRect(x+3,y+4,s-6,s*.45,3);ctx.fill();ctx.strokeStyle='#7a4f2a';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle='#5a3a1f';for(let j=0;j<2;j++)ctx.fillRect(x+7,y+9+j*5,s-14,1.5)}
      else if(v===T.vend){ctx.fillStyle='#c8325a';ctx.beginPath();ctx.roundRect(x+3,y+2,s-6,s-4,4);ctx.fill();ctx.fillStyle='#bfe9ff';ctx.fillRect(x+6,y+5,s-16,s*.45);ctx.fillStyle='#ffc93c';for(let j=0;j<3;j++)ctx.fillRect(x+8,y+7+j*4,s-20,2);ctx.fillStyle='#14303a';ctx.fillRect(x+s-9,y+6,3,8);ctx.fillRect(x+7,y+s-9,s-14,3)}
      else if(v===T.blaster){const b=Math.sin(tt*4+i)*1.5;ctx.save();ctx.translate(cx,cy+b);ctx.shadowColor='#7fd3ff';ctx.shadowBlur=10;ctx.fillStyle='#3b7fe0';ctx.beginPath();ctx.roundRect(-s*.32,-s*.12,s*.6,s*.22,4);ctx.fill();ctx.fillStyle='#7fd3ff';ctx.fillRect(s*.2,-s*.07,s*.16,s*.12);ctx.fillStyle='#1b2a5c';ctx.fillRect(-s*.22,s*.08,s*.12,s*.2);ctx.restore()}
      else if(v===T.shield){const b=Math.sin(tt*4+i)*1.5;ctx.fillStyle='#3b7fe0';ctx.beginPath();ctx.moveTo(cx,cy-s*.32+b);ctx.lineTo(cx+s*.28,cy-s*.2+b);ctx.lineTo(cx+s*.22,cy+s*.12+b);ctx.lineTo(cx,cy+s*.32+b);ctx.lineTo(cx-s*.22,cy+s*.12+b);ctx.lineTo(cx-s*.28,cy-s*.2+b);ctx.closePath();ctx.fill();ctx.fillStyle='#bfe9ff';ctx.fillRect(cx-1.5,cy-s*.2+b,3,s*.36);ctx.fillRect(cx-s*.14,cy-s*.04+b,s*.28,3)}
      else if(v===T.gem){const b=Math.sin(tt*4+i)*1.5;ctx.fillStyle='#2ab3a6';ctx.beginPath();ctx.moveTo(cx,cy-s*.3+b);ctx.lineTo(cx+s*.22,cy+b);ctx.lineTo(cx,cy+s*.3+b);ctx.lineTo(cx-s*.22,cy+b);ctx.closePath();ctx.fill();ctx.fillStyle='#bff5ee';ctx.beginPath();ctx.moveTo(cx,cy-s*.3+b);ctx.lineTo(cx+s*.08,cy+b);ctx.lineTo(cx,cy+s*.1+b);ctx.lineTo(cx-s*.08,cy+b);ctx.fill()}
      else if(v===T.guard)drawGuard(ctx,cx,cy,s,1,0)}
    function drawGuard(ctx,cx,cy,s,d,hit){const b=Math.abs(Math.sin(tt*8))*1.5;ctx.fillStyle='#0002';ctx.beginPath();ctx.ellipse(cx,cy+s*.36,s*.26,s*.08,0,0,7);ctx.fill();ctx.fillStyle=hit?'#fff':'#7a2a3a';ctx.beginPath();ctx.roundRect(cx-s*.26,cy-s*.18-b,s*.52,s*.5,6);ctx.fill();
      ctx.fillStyle=hit?'#fff':'#c8325a';ctx.beginPath();ctx.roundRect(cx-s*.22,cy-s*.38-b,s*.44,s*.26,5);ctx.fill();ctx.fillStyle='#ffe48a';ctx.fillRect(cx-s*.14+d*2,cy-s*.3-b,s*.09,s*.08);ctx.fillRect(cx+s*.05+d*2,cy-s*.3-b,s*.09,s*.08);ctx.fillStyle='#33415c';ctx.fillRect(cx-1,cy-s*.48-b,2,s*.1)}
    function teleNum(i,g){let n=0;for(let j=0;j<=i;j++)if(g[j]===T.tele)n++;return n}
    function drawCrab(ctx,cx,cy,s,d){const b=Math.abs(Math.sin(tt*10))*1.5;ctx.fillStyle='#b8402a';ctx.beginPath();ctx.ellipse(cx,cy+2-b*.3,s*.3,s*.2,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(cx-s*.36,cy-s*.08-b,s*.11,0,7);ctx.arc(cx+s*.36,cy-s*.08-b,s*.11,0,7);ctx.fill();
      ctx.fillStyle='#fff';ctx.fillRect(cx-4,cy-5,3,3);ctx.fillRect(cx+1,cy-5,3,3);ctx.fillStyle='#14303a';ctx.fillRect(cx-3+d,cy-4,1.5,1.5);ctx.fillRect(cx+2+d,cy-4,1.5,1.5)}
    function drawMap(ctx,gx,gy,sc,g,ox,oy,vc,vr){const m=M(),s=TS*sc;ctx.save();ctx.beginPath();ctx.rect(gx,gy,vc*s,vr*s);ctx.clip();
      const fg=ctx.createLinearGradient(0,gy,0,gy+vr*s);fg.addColorStop(0,'#f2dcae');fg.addColorStop(1,'#e2c58c');ctx.fillStyle=fg;ctx.fillRect(gx,gy,vc*s,vr*s);
      const x0=Math.max(0,Math.floor(ox)),y0=Math.max(0,Math.floor(oy)),x1=Math.min(m.w,Math.ceil(ox+vc)+1),y1=Math.min(m.h,Math.ceil(oy+vr)+1);
      const X=x=>gx+(x-ox)*s,Y=y=>gy+(y-oy)*s;
      for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const tr=m.t[y*m.w+x];if(tr){const c=TERR[tr],px=X(x),py=Y(y);ctx.fillStyle=(x+y)%2?c[2]:c[1];ctx.fillRect(px,py,s+.5,s+.5);
          if(tr===WATER){ctx.strokeStyle='#ffffff55';ctx.lineWidth=1.5;ctx.beginPath();const o=Math.sin(tt*2+x*1.3+y)*3;ctx.moveTo(px+4,py+s*.4+o);ctx.quadraticCurveTo(px+s/2,py+s*.3+o,px+s-4,py+s*.4+o);ctx.stroke()}
          else if(tr===LAVA){ctx.fillStyle='#ffd23c';const o=(tt*.7+x*.37+y*.61)%1;ctx.globalAlpha=1-o;ctx.beginPath();ctx.arc(px+s*((x*7+y*3)%5+1)/6,py+s*(1-o)*.8+2,s*.08+o*s*.05,0,7);ctx.fill();ctx.globalAlpha=1}
          else if(tr===1&&(x*7+y*13)%3===0){ctx.strokeStyle='#5aa83f';ctx.lineWidth=1.5;const gx2=px+s*((x*5+y*3)%4+1)/5,gy2=py+s*.7;ctx.beginPath();ctx.moveTo(gx2-3,gy2);ctx.lineTo(gx2-1,gy2-5);ctx.moveTo(gx2,gy2);ctx.lineTo(gx2+1,gy2-6);ctx.moveTo(gx2+3,gy2);ctx.lineTo(gx2+3,gy2-4);ctx.stroke()}
          else if(tr===3){ctx.fillStyle='#0000001a';ctx.fillRect(px,py+s/2,s,1);ctx.fillRect(px+((y%2)?s/3:s*2/3),py,1,s/2)}
          else if(tr===2&&(x+y*3)%4===0){ctx.fillStyle='#00000018';ctx.beginPath();ctx.arc(px+s*.3,py+s*.6,s*.08,0,7);ctx.arc(px+s*.7,py+s*.3,s*.06,0,7);ctx.fill()}}
        else if((x+y)%2){ctx.fillStyle='#0000000c';ctx.fillRect(X(x),Y(y),s,s)}}
      for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const v=g[y*m.w+x];if(v===T.wall||v===64||v===T.vend){ctx.fillStyle='#0002';ctx.fillRect(X(x)+3,Y(y)+4,s,s)}}
      if(P)g.forEach((w,i)=>{if(w!==T.laser||!laserOn(i))return;const b=laserBeam(i);if(b.y<y0-1||b.y>y1)return;ctx.save();ctx.shadowColor='#ff4a4a';ctx.shadowBlur=8;ctx.strokeStyle='#ff4a4acc';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(X(b.x0),Y(b.y)+s/2);ctx.lineTo(X(b.x1),Y(b.y)+s/2);ctx.stroke();ctx.restore()});
      for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const v=g[y*m.w+x];if(v)drawTile(ctx,v,X(x),Y(y),s,y*m.w+x,g)}
      ctx.restore();ctx.strokeStyle='#0e2f3a';ctx.lineWidth=2.5;ctx.strokeRect(gx,gy,vc*s,vr*s);return{X,Y,s}}
    function drawMini(ctx,x,y,s,g,mark){const m=M();ctx.fillStyle='#0e2f3acc';ctx.fillRect(x-2,y-2,m.w*s+4,m.h*s+4);
      for(let i=0;i<g.length;i++){const v=g[i];if(!v){const tr=m.t[i];if(tr){ctx.fillStyle=TERR[tr][2];ctx.fillRect(x+(i%m.w)*s,y+Math.floor(i/m.w)*s,s,s)}continue}ctx.fillStyle=isProp(v)?'#2f8a3e':v===T.wall?'#9aa7b4':v===T.coin?'#ffc93c':v===T.flag?'#ff4a4a':v===T.start?'#7ee08a':isBar(v)||isBtn(v)||isKey(v)||isLock(v)?CHC[chOf(v)]:'#7fd3ff';ctx.fillRect(x+(i%m.w)*s,y+Math.floor(i/m.w)*s,s,s)}
      ctx.strokeStyle='#ffc93c';ctx.lineWidth=1.5;ctx.strokeRect(x+mark.x*s,y+mark.y*s,mark.w*s,mark.h*s);mini={x,y,s}}
    function button(ctx,x,y,w,h,label,col,on,run){btns.push({x,y,w,h,run});ctx.fillStyle=A.shade(col,-.3);ctx.beginPath();ctx.roundRect(x,y+3,w,h,8);ctx.fill();ctx.fillStyle=on?'#ffc93c':col;ctx.beginPath();ctx.roundRect(x,y,w,h,8);ctx.fill();
      ctx.fillStyle=on?'#0e2f3a':'#fff';ctx.font=`800 ${label.length>9?9:10}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText(label,x+w/2,y+h/2+4)}
    function drawSettings(ctx){const m=M(),x=24,y=top+90,w=W-48;ctx.fillStyle='#0e2f3aee';ctx.beginPath();ctx.roundRect(x,y,w,372,16);ctx.fill();ctx.strokeStyle='#ffc93c';ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle='#ffe48a';ctx.font='400 20px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('Game settings',W/2,y+28);
      const rows=[['Goal',GOALS[m.goal],()=>{m.goal=(m.goal+1)%4}],['Lives',LIVES[m.set.lives],()=>{m.set.lives=(m.set.lives+1)%3}],['Time limit',TIMES[m.set.time]?TIMES[m.set.time]+' seconds':'None',()=>{m.set.time=(m.set.time+1)%4}],
        ['Start energy',ENERGY[m.set.energy],()=>{m.set.energy=(m.set.energy+1)%3}],['Energy per answer','+'+QE[m.set.qe],()=>{m.set.qe=(m.set.qe+1)%3}],['Map size',m.w+' x '+m.h,()=>{resize(SIZES[(SIZES.indexOf(m.w)+1)%SIZES.length]||24)}]];
      rows.forEach(([lb,val,run],i)=>{const ry=y+44+i*36;ctx.fillStyle='#fff';ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(lb,x+14,ry+20);button(ctx,x+w-150,ry,136,28,String(val),'#2a6f8f',false,()=>{run();save()})});
      const ty=y+44+6*36+6;ctx.fillStyle='#fff';ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText('Start from a template (replaces this slot):',x+14,ty+12);
      TEMPLATES.forEach(([n],k)=>button(ctx,x+12+k*((w-24)/3),ty+20,(w-24)/3-6,28,n,'#7b5bd1',false,()=>loadTpl(k)));
      button(ctx,W/2-50,y+334,100,28,'Done','#2a9d8f',false,()=>{settings=false})}
    return{
      get dbg(){return{get mode(){return mode},get P(){return P},get G(){return G},map,MK,place,startPlay,backToBuild,setTool:i=>pick(i),setCh:i=>{ch=i},get crabs(){return crabs},get sentries(){return sentries},get quiz(){return quiz},get open(){return open},get keys(){return keys},adj,T,TOOLS,CATS,TERR,get guards(){return guards},get bolts(){return bolts},get cat(){return cat},pick,doUndo,share,loadTpl,resize,encode,decode,get undo(){return undo},get L(){return L},view,get settings(){return settings}}},
      update(dt){tt+=dt;pops=pops.filter(p=>(p.t+=dt)<1.8);parts=A.stepParts(parts,dt,0);clearT=Math.max(0,clearT-dt);
        if(mode==='build')updateBuild(dt);else updatePlay(dt)},
      hud(){return mode==='build'?[['Slot',MK.slot+1],['Piece',TOOLS[tool][0]],['Channel',CHN[ch]]]:[['Hearts',P?P.hp+(P.lives>1?' ×'+P.lives:'')+(P.shield?' +'+P.shield+'🛡':''):0],['Energy',P?P.energy:0],[P&&TIMES[M().set.time]?'Time':'Coins',P&&TIMES[M().set.time]?Math.ceil(timeLeft):P?P.got+'/'+P.coinsAll:0]]},
      draw(ctx,vh){A.bgFill(ctx,'#14303a',W,vh);btns=[];mini=null;const m=M();
        if(mode==='build'){
          const bh=24,tw=(W-8-4*3)/5;CATS.forEach(([cn],ci)=>button(ctx,4+ci*(tw+3),top+4,tw,bh,cn,'#3d5a80',ci===cat,()=>{cat=ci;const f=TOOLS.findIndex(t=>t[3]===ci);if(TOOLS[tool][3]!==ci)pick(f)}));
          const bw=(W-8-6*3)/7;TOOLS.map((t,i)=>[t,i]).filter(([t])=>t[3]===cat).forEach(([[lb,kind,val],i],j)=>{const x=4+(j%7)*(bw+3),y=top+33+Math.floor(j/7)*(bh+4);
            const col=kind==='g'&&[20,30,40,50].includes(val)?CHC[ch]:kind==='t'?A.shade(TERR[val][2],-.35):kind==='fill'?A.shade(TERR[lastT][2],-.45):'#2a6f8f';button(ctx,x,y,bw,bh,lb,col,i===tool,()=>pick(i))});
          const y3=top+33+2*(bh+4)+2,er=TOOLS.length-1,ab=[['▶ Play','#2a9d8f',false,()=>startPlay()],['⚙ Setup','#5b7fd1',settings,()=>{settings=!settings}],[CHN[ch],CHC[ch],false,()=>{ch=(ch+1)%3}],['Slot '+(MK.slot+1),'#7b5bd1',false,()=>{MK.slot=(MK.slot+1)%3;undo=[];cur={x:3,y:3};view={x:0,y:0};save()}],
            ['↶ Undo','#3d5a80',false,doUndo],['Share','#2a6f8f',false,share],['Eraser','#8a5a3c',tool===er,()=>pick(er)],['Clear','#c8553d',false,()=>{if(clearT>0){snap();M().g.fill(0);M().t.fill(0);M().signs={};save();clearT=0;pop('Cleared!','#fff')}else{clearT=2;pop('Tap Clear again to erase this slot','#ffe48a')}}]];
          const aw=(W-8-7*3)/8;ab.forEach(([lb,c,on,run],i)=>button(ctx,4+i*(aw+3),y3,aw,bh,lb,c,on,run));
          const gy=y3+bh+10,sc=Math.min(1,(vh-gy-6)/(14*TS)),vc=12,vr=Math.max(8,Math.min(m.h,Math.floor((vh-gy-6)/(TS*sc)))),gx=(W-vc*TS*sc)/2;L={gx,gy,sc,vc,vr};moveView();
          const D=drawMap(ctx,gx,gy,sc,m.g,view.x,view.y,vc,vr);
          ctx.strokeStyle='#ffc93c';ctx.lineWidth=3;ctx.setLineDash([5,3]);ctx.lineDashOffset=-tt*20;ctx.strokeRect(D.X(cur.x)+1,D.Y(cur.y)+1,D.s-2,D.s-2);ctx.setLineDash([]);
          const ms=Math.min(2.4,58/m.w);drawMini(ctx,W-4-m.w*ms,gy+4,ms,m.g,{x:view.x,y:view.y,w:vc,h:vr});
          const ci=cur.y*m.w+cur.x;if(m.g[ci]===T.sign&&!settings){ctx.fillStyle='#0e2f3add';ctx.beginPath();ctx.roundRect(10,vh-44,W-20,34,10);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Sign: '+String(m.signs[ci]||'').slice(0,60),W/2,vh-23)}
          if(settings)drawSettings(ctx)}
        else{
          const gy=top+4,sc=Math.min(1.1,(vh-gy-6)/(14*TS)),s=TS*sc,vc=W/s,vr=(vh-gy-4)/s;L={gx:0,gy,sc,vc,vr};
          const ox=Math.max(0,Math.min(m.w-vc,cam.x-vc/2)),oy=Math.max(0,Math.min(m.h-vr,cam.y-vr/2));
          const D=drawMap(ctx,0,gy,sc,G,ox,oy,vc,vr);
          ctx.save();ctx.beginPath();ctx.rect(0,gy,W,vh-gy);ctx.clip();
          for(const c of crabs){if(c.hit)ctx.globalAlpha=.5;drawCrab(ctx,D.X(c.x),D.Y(c.y),s,c.d);ctx.globalAlpha=1}
          for(const g of guards)drawGuard(ctx,D.X(g.x),D.Y(g.y),s,g.face,g.hit>0);
          for(const b of bolts){ctx.save();ctx.shadowColor='#7fd3ff';ctx.shadowBlur=10;ctx.strokeStyle='#bfe9ff';ctx.lineWidth=s*.16;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(D.X(b.x),D.Y(b.y));ctx.lineTo(D.X(b.x-b.vx*.03),D.Y(b.y-b.vy*.03));ctx.stroke();ctx.restore()}
          for(const q of sentries)if(q.hp<3){ctx.fillStyle='#0008';ctx.fillRect(D.X(q.x)-s*.35,D.Y(q.y)-s*.62,s*.7,4);ctx.fillStyle='#ff5a7a';ctx.fillRect(D.X(q.x)-s*.35,D.Y(q.y)-s*.62,s*.7*q.hp/3,4)}
          for(const b of shots){ctx.fillStyle='#bfe9ff';ctx.beginPath();ctx.arc(D.X(b.x),D.Y(b.y),s*.16,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()}
          if(P&&P.shield>0){ctx.strokeStyle='#7fd3ff99';ctx.lineWidth=2;ctx.beginPath();ctx.arc(D.X(P.x),D.Y(P.y),s*.55,0,7);ctx.stroke()}
          if(P){ctx.save();ctx.translate(D.X(P.x),D.Y(P.y)+s*.35);ctx.scale(.85*sc,.85*sc);ctx.globalAlpha=P.inv>0&&Math.floor(tt*16)%2?.4:1;if(P.boost>0){ctx.shadowColor='#7fd3ff';ctx.shadowBlur=12}A.drawAvatar(ctx,env.look,P.face,0,true);ctx.restore()}
          A.drawParts(ctx,parts.map(p=>({...p,x:D.X(p.x),y:D.Y(p.y)})));ctx.restore();
          const ms=Math.min(2,50/m.w);drawMini(ctx,W-6-m.w*ms,gy+6,ms,G,{x:ox,y:oy,w:vc,h:vr});if(P){ctx.fillStyle='#fff';ctx.fillRect(mini.x+P.x*ms-1.5,mini.y+P.y*ms-1.5,3,3)}
          if(P&&(P.blaster||P.score||m.goal===3)){ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(6,gy+28,118,m.goal===3?36:20,8);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText((P.blaster?'🔫 ':'')+'Score '+P.score+'  ¢'+P.coins,12,gy+42);if(m.goal===3)ctx.fillText('Enemies left: '+foesLeft(),12,gy+58)}
          const si=P&&!quiz&&!over?adjI(T.sign):-1;if(si>=0){const txt=String(m.signs[si]||'');ctx.font='800 13px Nunito,sans-serif';const words=txt.split(' '),lines=[];let ln='';for(const w2 of words){if(ctx.measureText(ln+' '+w2).width>W-60&&ln){lines.push(ln);ln=w2}else ln=ln?ln+' '+w2:w2}lines.push(ln);
            const bh2=18+lines.length*17;ctx.fillStyle='#fff8e6';ctx.beginPath();ctx.roundRect(16,vh-56-bh2,W-32,bh2,12);ctx.fill();ctx.strokeStyle='#7a4f2a';ctx.lineWidth=2.5;ctx.stroke();ctx.fillStyle='#3a2a1e';ctx.textAlign='center';lines.slice(0,5).forEach((l,k)=>ctx.fillText(l,W/2,vh-56-bh2+22+k*17))}
          keys.forEach((h,c)=>{if(!h)return;const j=keys.slice(0,c).filter(Boolean).length;ctx.fillStyle=CHC[c];ctx.beginPath();ctx.arc(14+j*18,gy+14,7,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 9px Nunito';ctx.textAlign='center';ctx.fillText('🔑',14+j*18,gy+17)});
          if(P&&!quiz&&!over&&(adj(T.quiz)||adj(T.shop)||adj(T.vend))){ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(W/2-120,vh-40,240,28,10);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(adj(T.quiz)?'Press Use to answer questions!':adj(T.vend)?'Press Use: 20 energy for 5 coins':'Press Use to buy a heart (8 energy)',W/2,vh-21)}
          if(quiz){ctx.fillStyle='#0e2f3add';ctx.fillRect(0,0,W,vh);rects=A.drawQuiz(ctx,quiz,20,top+30,W-40,Math.min(300,vh-180),fb);
            ctx.fillStyle='#bfe9ee';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(`Energy: ${P.energy}  ·  right answer = +${QE[m.set.qe]}  ·  Use or Tool to close`,W/2,top+18)}
          if(over){ctx.font='400 34px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(over.txt,W/2,vh*.42);ctx.fillStyle=over.win?'#ffc93c':'#ff8fb1';ctx.fillText(over.txt,W/2,vh*.42);
            ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText('Back to building...',W/2,vh*.42+26)}}
        ctx.textAlign='center';ctx.font='400 16px "Lilita One",sans-serif';pops.forEach((p,i)=>{ctx.globalAlpha=Math.max(0,1-p.t/1.8);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';const y=vh*.55-i*20-p.t*14;ctx.strokeText(p.txt,W/2,y);ctx.fillStyle=p.c;ctx.fillText(p.txt,W/2,y)});ctx.globalAlpha=1}
    };
  }
});
})();
