// The arcade screen's 3D world: walk your climber around the mainland (js/world.js) and a long dock, get on the boat and sail to islands,
// stomp crabs, sink pirate ships and dodge sharks, and find secret chests (3 hidden each day).
// A tiny hand-made 3D renderer (perspective camera behind the climber, flat-shaded boxes, painter's order), no libraries.
// Works with the on-screen buttons under the picture, or the arrow keys / WASD / Space / M / E when the arcade screen is showing.
(()=>{
const A=Arcade,S=A.S,$=id=>document.getElementById(id);
const PER_DAY=3,DX=130,DZ0=0,DZ1=1000,SEA={x0:-1150,x1:1150,z0:-250,z1:2400},MAXH=5,GOLD_DAY=200;
// Land you can walk on: the dock and four islands
const ISL=[{x:-640,z:520,w:280,d:240},{x:620,z:1080,w:320,d:260},{x:-420,z:1620,w:260,d:260},{x:260,z:2080,w:340,d:240}];
// ...and the mainland (added below); 'join' is the invisible strip that lets you step between mainland and dock
const LAND=[{x0:-DX,x1:DX,z0:DZ0,z1:DZ1,dock:1},...ISL.map(i=>({x0:i.x-i.w/2,x1:i.x+i.w/2,z0:i.z-i.d/2,z1:i.z+i.d/2})),{x0:-1600,x1:1600,z0:-3400,z1:0,main:1},{x0:-DX,x1:DX,z0:-60,z1:60,join:1}];
// Crates: x,z = centre, w (x size), d (z size), h (height), colour
const CR=[[-80,90,50,50,40,'#2a7f8f'],[-80,90,34,34,80,'#c8553d'],[60,150,60,44,46,'#f2a541'],[-20,240,44,44,40,'#33415c'],[30,240,44,44,82,'#7b9e62'],[80,240,40,40,124,'#c8553d'],
  [-90,330,56,50,40,'#2a7f8f'],[90,380,50,50,46,'#e9dcc0'],[90,430,46,46,90,'#f2a541'],[-60,470,56,46,40,'#33415c'],[-10,540,50,50,60,'#c46a8a'],[45,540,44,44,104,'#2a7f8f'],[-95,600,50,40,46,'#7b9e62'],
  [70,690,56,50,44,'#33415c'],[-70,760,50,50,40,'#f2a541'],[-70,760,34,34,84,'#2a7f8f'],[20,840,46,46,50,'#c8553d'],[80,900,46,46,96,'#7b9e62'],[-90,950,50,40,44,'#c46a8a'],
  [-680,480,40,40,40,'#e9dcc0'],[680,1040,44,44,44,'#c8553d'],[640,1120,56,56,44,'#e9dcc0'],[640,1120,36,36,86,'#2a7f8f']]
  .map(([x,z,w,d,h,c])=>({x,z,w,d,h,c,top:h}));
// palm trees on the islands (you can't climb them)
for(const [x,z] of[[-720,600],[-560,440],[540,1000],[720,1160],[-480,1700],[-340,1540],[180,2140],[360,2010]])CR.push({x,z,w:8,d:8,top:120,c:'#7a5232',plain:1,palm:1});
for(const b of CR)for(const o of CR)if(o!==b&&o.w>b.w&&!b.palm&&Math.abs(o.x-b.x)<o.w/2&&Math.abs(o.z-b.z)<o.d/2&&o.top<b.top)b.y0=Math.max(b.y0||0,o.top);
// Spots where a chest can hide (y = height it sits at)
const SPOTS=[{x:-110,z:30,y:0},{x:100,z:60,y:0},{x:-80,z:90,y:80},{x:60,z:150,y:46},{x:80,z:240,y:124},{x:0,z:300,y:0},{x:-90,z:330,y:40},{x:90,z:430,y:90},
  {x:110,z:500,y:0},{x:-60,z:470,y:40},{x:45,z:540,y:104},{x:-110,z:560,y:0},{x:0,z:625,y:0},{x:-30,z:180,y:0},{x:-20,z:240,y:40},
  {x:-70,z:760,y:84},{x:80,z:900,y:96},{x:110,z:980,y:0},{x:-640,z:520,y:0},{x:-680,z:480,y:40},{x:640,z:1120,y:86},{x:700,z:980,y:0},{x:-420,z:1620,y:0},{x:260,z:2080,y:0},{x:380,z:2160,y:0},
  // from here on: the mainland
  {x:-330,z:-90,y:0},{x:540,z:-560,y:0},{x:-560,z:-300,y:0},{x:-850,z:-560,y:84},{x:-1500,z:-1500,y:0},{x:-1500,z:-80,y:0},{x:-1420,z:-250,y:82},{x:1540,z:-120,y:0},{x:850,z:-820,y:80},{x:1510,z:-1120,y:0},
  {x:-1080,z:-2560,y:206},{x:-1520,z:-3300,y:0},{x:-700,z:-3040,y:0},{x:1080,z:-2650,y:200},{x:1540,z:-2350,y:0},{x:1540,z:-3340,y:0},{x:0,z:-3150,y:0},{x:-440,z:-2300,y:0},{x:450,z:-2750,y:0},{x:660,z:-1600,y:0}];
const MAIN0=25;
const LAMPS=[[-120,120],[120,260],[-120,420],[120,580],[-120,740],[120,900]],BOATS=[[-200,150,'#c8553d'],[210,360,'#2a7f8f'],[-210,620,'#f2a541'],[215,800,'#c46a8a']];
const MOOR={x:-222,z:380};
const me={x:0,z:-1740,mx:0,mz:0,y:0,vy:0,face:1,ground:true,sq:0},K={left:false,right:false,up:false,down:false,jump:false,act:false};
const ship={x:MOOR.x,z:MOOR.z,vx:0,vz:0,h:0,on:false,cd:0,col:'#8a3b2a'};
let edge=false,actEdge=false,last=0,pops=[],sparks=[],balls=[],cam={x:0,z:-2010},hearts=MAXH,inv=0,regen=0,actNow='',hint='';
function hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return(n^(n>>>16))>>>0}
function today(){const d=A.today();if(!S.secret||S.secret.day!==d||S.secret.v!==5){const pick=[];let i=0;while(pick.length<PER_DAY&&i<80){const h=hash(d*7+i++),k=pick.length?MAIN0+h%(SPOTS.length-MAIN0):h%MAIN0;if(!pick.includes(k))pick.push(k)}
  const had=S.secret&&S.secret.day===d?S.secret.found.length:0;S.secret={day:d,v:5,spots:pick,found:pick.slice(0,Math.min(had,PER_DAY))};A.save()}return S.secret}
function find(k){const sc=today();if(sc.found.includes(k))return;sc.found.push(k);S.chests++;S.stat.secrets=(S.stat.secrets||0)+1;A.save();A.sfx('chest');
  const sp=SPOTS[k];burst(sp.x,sp.y+10,sp.z,34,['#ffe48a','#ffc93c','#fff']);
  pops.push({x:sp.x,y:sp.y+50,z:sp.z,t:0,txt:'Secret chest!'});
  A.toast(`<b>Secret chest found!</b> ${sc.found.length} of ${PER_DAY} today. Open it from Mystery chests.`);A.metaTrophies&&A.metaTrophies();A.renderAll&&A.renderAll()}
function burst(x,y,z,n,cols,sp=90){for(let i=0;i<n;i++)sparks.push({x,y,z,vx:A.rnd(-sp,sp),vy:A.rnd(sp*.9,sp*2.6),vz:A.rnd(-sp,sp),t:0,c:cols[i%cols.length]})}
const inside=(b,x,z,r=7)=>x>b.x-b.w/2-r&&x<b.x+b.w/2+r&&z>b.z-b.d/2-r&&z<b.z+b.d/2+r;
const inRect=(L,x,z,m=0)=>x>L.x0+m&&x<L.x1-m&&z>L.z0+m&&z<L.z1-m;
const landAt=(x,z,m=0)=>LAND.find(L=>inRect(L,x,z,m));
// solid things a boat bumps into: land and the moored boats
const SOLID=LAND.map(L=>({x0:L.x0-28,x1:L.x1+28,z0:L.z0-28,z1:L.z1+28}));
const blocked=(x,z,extra=0)=>x<SEA.x0||x>SEA.x1||z<SEA.z0||z>SEA.z1||BOATS.some(([bx,bz])=>Math.abs(x-bx)<56+extra&&Math.abs(z-bz)<80+extra)||SOLID.some(R=>x>R.x0-extra&&x<R.x1+extra&&z>R.z0-extra&&z<R.z1+extra);

// ---------- enemies ----------
const rnd=A.rnd,ang=(x,z)=>Math.atan2(x,z);
function spotIn(L,awayFrom){for(let i=0;i<30;i++){const x=rnd(L.x0+20,L.x1-20),z=rnd(L.dock?Math.max(L.z0,260):L.z0+20,L.z1-20);if(!awayFrom||Math.hypot(x-awayFrom.x,z-awayFrom.z)>200)if(!CR.some(b=>inside(b,x,z,8)))return{x,z}}return{x:(L.x0+L.x1)/2,z:(L.z0+L.z1)/2}}
function seaSpot(awayFrom){for(let i=0;i<60;i++){const x=rnd(SEA.x0+60,SEA.x1-60),z=rnd(200,SEA.z1-60);if(!blocked(x,z,60)&&(!awayFrom||Math.hypot(x-awayFrom.x,z-awayFrom.z)>500))return{x,z}}return{x:900,z:1500}}
// Enemy amount: 0 off, 1 few, 2 medium, 3 lots. Every enemy has a tier and only shows when tier <= the amount.
const FOE_LV=['Off','Few','Medium','Lots'];
const foeLv=()=>S.foesLv!=null?S.foesLv:(S.foes===false?0:2),foesOn=()=>foeLv()>0;
const tiers=(n1,n2,n3)=>Array.from({length:n3},(_,i)=>i<n1?1:i<n2?2:3);
// Enemies: health (one hit beats the ones without it), gold for beating one, and the seconds until it is back
const FOE={crab:{gold:3,back:25},gull:{gold:3,back:25},jelly:{gold:2,back:20},shark:{gold:4,back:30},pirate:{hp:3,gold:15,back:45},kraken:{hp:10,gold:40,back:90}},HURT=1;
const ALL={crabs:[],sharks:[],pirates:[],gulls:[],jellies:[]};
tiers(2,5,10).forEach(tier=>ALL.crabs.push({tier,L:LAND[0],...spotIn(LAND[0]),alive:true,t:0,h:0,wx:0,wz:0,flat:0}));
for(let k=1;k<=ISL.length;k++)tiers(1,2,4).forEach(tier=>ALL.crabs.push({tier,L:LAND[k],...spotIn(LAND[k]),alive:true,t:0,h:0,wx:0,wz:0,flat:0}));
tiers(3,6,12).forEach(tier=>ALL.sharks.push({tier,...seaSpot(),h:rnd(0,6),alive:true,t:0,cd:0,flat:0}));
[[-800,1100],[850,1700],[-750,2150],[880,520],[-900,1700]].forEach(([x,z],i)=>ALL.pirates.push({tier:i<1?1:i<3?2:3,x,z,cx:x,cz:z,h:0,a:rnd(0,6),hp:FOE.pirate.hp,alive:true,t:0,cd:2,sink:0,flash:0}));
[[0,520],[0,860],[620,1080],[260,2080],[-640,520],[0,300],[0,700],[-420,1620],[700,1180]].forEach(([hx,hz],i)=>ALL.gulls.push({tier:i<2?1:i<5?2:3,hx,hz,x:hx,y:110,z:hz,a:rnd(0,6),mode:'circle',t:rnd(2,5),alive:true,vx:0,vy:0,vz:0,flap:0}));
tiers(4,9,16).forEach(tier=>ALL.jellies.push({tier,...seaSpot(),ph:rnd(0,6),alive:true,t:0,h:rnd(0,6)}));
let crabs,sharks,pirates,gulls,jellies;
function applyFoes(){const l=foeLv(),f=a=>a.filter(e=>e.tier<=l);crabs=f(ALL.crabs);sharks=f(ALL.sharks);pirates=f(ALL.pirates);gulls=f(ALL.gulls);jellies=f(ALL.jellies)}
applyFoes();
const KRAKEN={x:-260,z:2260,hp:FOE.kraken.hp,max:FOE.kraken.hp,alive:true,t:0,cd:2,slam:0,sx:0,sz:0,sink:0,flash:0};
const where=()=>ship.on?{x:ship.x,z:ship.z}:{x:me.x,z:me.z};

function day(){const d=A.today();if(!S.xplr||S.xplr.day!==d)S.xplr={day:d,gold:0};return S.xplr}
function reward(n,x,y,z,what){S.stat.foes=(S.stat.foes||0)+1;const x2=day();const g=Math.max(0,Math.min(n,GOLD_DAY-x2.gold));
  if(g>0){x2.gold+=g;S.gold+=g;A.sfx('coin');A.renderGold&&A.renderGold()}
  pops.push({x,y,z,t:0,txt:g>0?`${what} +${g} gold`:what});A.save();A.metaTrophies&&A.metaTrophies()}
function hurt(fx,fz){if(inv>0)return;hearts-=HURT;inv=1.4;regen=0;A.sfx('hit');const p=where(),d=Math.hypot(p.x-fx,p.z-fz)||1,ux=(p.x-fx)/d,uz=(p.z-fz)/d;
  if(ship.on){ship.vx+=ux*220;ship.vz+=uz*220}else{for(const [ax,v] of[['x',ux*28],['z',uz*28]]){const o=me[ax];me[ax]+=v;if(!landAt(me.x,me.z,8)||W3.wet(me.x,me.z)||CR.some(b=>inside(b,me.x,me.z)&&me.y<b.top-3))me[ax]=o}me.vy=Math.max(me.vy,200);me.ground=false}
  pops.push({x:p.x,y:60,z:p.z,t:0,txt:'Ouch!'});if(hearts<=0)knockout()}
function knockout(){A.sfx('lose');A.toast('<b>Knocked out!</b> Back to the start of the dock.');hearts=MAXH;inv=2;ship.on=false;ship.vx=ship.vz=0;
  Object.assign(me,{x:0,z:30,y:0,vy:0,mx:0,mz:0,ground:true});balls=[]}
function fire(){if(ship.cd>0)return;ship.cd=.55;const fx=Math.sin(ship.h),fz=Math.cos(ship.h),sp=520;
  balls.push({x:ship.x+fx*50,y:22,z:ship.z+fz*50,vx:fx*sp+ship.vx*.5,vy:80,vz:fz*sp+ship.vz*.5,own:1,t:0});A.sfx('boom');burst(ship.x+fx*52,24,ship.z+fz*52,10,['#fff','#ddd','#999'],50)}
function pirateShot(p,ink){const tg={x:ship.x+ship.vx*.6,z:ship.z+ship.vz*.6},T=1.25,G=400;const sx=p.x+Math.sin(p.h)*30,sz=p.z+Math.cos(p.h)*30;
  balls.push({x:sx,y:22,z:sz,vx:(tg.x-sx)/T+rnd(-25,25),vy:(10-22+.5*G*T*T)/T,vz:(tg.z-sz)/T+rnd(-25,25),own:0,t:0,ink});A.sfx(ink?'splash':'boom');burst(sx,24,sz,8,ink?['#3a2a5a','#6b4a9a']:['#fff','#999'],40)}

function updEnemies(dt){if(!foesOn()){balls=balls.filter(b=>b.own);for(const b of balls){b.t+=dt;b.vy-=400*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<0){b.dead=1;A.sfx('splash')}}balls=balls.filter(b=>!b.dead&&b.t<4);return}const p=where(),lvl=Math.min(1.4,1+(A.level?A.level()-1:0)*.01);
  for(const c of crabs){if(!c.alive){c.flat+=dt;c.t-=dt;if(c.t<=0){Object.assign(c,spotIn(c.L,p),{alive:true,flat:0})}continue}
    const onSame=!ship.on&&inRect(c.L,me.x,me.z,-4),d=Math.hypot(me.x-c.x,me.z-c.z);let tx,tz,sp;
    if(onSame&&d<150){tx=me.x;tz=me.z;sp=62*lvl}else{c.t-=dt;if(c.t<=0){c.t=rnd(1.5,3.5);c.wx=rnd(-1,1);c.wz=rnd(-1,1)}tx=c.x+c.wx*50;tz=c.z+c.wz*50;sp=28}
    const dd=Math.hypot(tx-c.x,tz-c.z);if(dd>3){for(const [ax,v] of[['x',(tx-c.x)/dd*sp*dt],['z',(tz-c.z)/dd*sp*dt]]){const o=c[ax];c[ax]+=v;if(!inRect(c.L,c.x,c.z,10)||CR.some(b=>inside(b,c.x,c.z,6)))c[ax]=o}c.h+=dt*10}
    if(onSame&&d<17&&me.y<16){if(me.vy<-40&&me.y>1){c.alive=false;c.flat=0;c.t=FOE.crab.back;me.vy=330;me.ground=false;A.sfx('stomp');burst(c.x,6,c.z,14,['#e8602c','#ffc93c','#fff'],70);reward(FOE.crab.gold,c.x,40,c.z,'Crab stomped!')}else hurt(c.x,c.z)}}
  for(const s of sharks){if(!s.alive){s.t-=dt;if(s.t<=0)Object.assign(s,seaSpot(p),{alive:true});continue}
    s.cd-=dt;const d=Math.hypot(ship.x-s.x,ship.z-s.z),chase=ship.on&&d<420&&s.cd<=0;let want=s.h;
    if(chase)want=ang(ship.x-s.x,ship.z-s.z);else{s.t-=dt;if(s.t<=0){s.t=rnd(2,4);s.wh=rnd(-1.2,1.2)}want=s.h+(s.wh||0)}
    let da=((want-s.h+Math.PI*3)%(Math.PI*2))-Math.PI;s.h+=A.clamp(da,-2.4*dt,2.4*dt);const sp=(chase?150*lvl:65)*(s.cd>0?1.3:1);
    const nx=s.x+Math.sin(s.h)*sp*dt,nz=s.z+Math.cos(s.h)*sp*dt;if(blocked(nx,nz,10)){s.h+=Math.PI*.6+rnd(0,.6)}else{s.x=nx;s.z=nz}
    if(ship.on&&d<44){hurt(s.x,s.z);s.cd=2;s.h+=Math.PI}}
  for(const q of pirates){q.flash=Math.max(0,q.flash-dt);if(!q.alive){q.sink+=dt;q.t-=dt;if(q.t<=0){Object.assign(q,{alive:true,hp:FOE.pirate.hp,sink:0,x:q.cx,z:q.cz,cd:3})}continue}
    const d=Math.hypot(ship.x-q.x,ship.z-q.z),near=ship.on&&d<480;let want;
    if(near){const a=ang(ship.x-q.x,ship.z-q.z);want=d>260?a:a+Math.PI/2}else{q.a+=dt*.25;want=ang(q.cx+Math.sin(q.a)*220-q.x,q.cz+Math.cos(q.a)*220-q.z)}
    let da=((want-q.h+Math.PI*3)%(Math.PI*2))-Math.PI;q.h+=A.clamp(da,-1.2*dt,1.2*dt);const sp=near?75:55,nx=q.x+Math.sin(q.h)*sp*dt,nz=q.z+Math.cos(q.h)*sp*dt;
    if(!blocked(nx,nz,30)){q.x=nx;q.z=nz}else q.h+=dt*3;
    q.cd-=dt;if(near&&d<440&&q.cd<=0){q.cd=rnd(2.3,3.2)/lvl;pirateShot(q)}
    if(ship.on&&d<64)hurt(q.x,q.z)}
  // seagulls circle over their home and dive at you; jump into one to bop it
  for(const g of gulls){g.flap+=dt*12;if(!g.alive){g.t-=dt;if(g.t<=0)Object.assign(g,{alive:true,mode:'circle',x:g.hx,y:110,z:g.hz,t:3});continue}
    const L=landAt(g.hx,g.hz),here=!ship.on&&L&&inRect(L,me.x,me.z,-4)&&Math.hypot(me.x-g.hx,me.z-g.hz)<260;
    if(g.mode==='circle'){g.a+=dt*1.3;const tx=g.hx+Math.cos(g.a)*70,tz=g.hz+Math.sin(g.a)*70;g.x+=(tx-g.x)*Math.min(1,dt*3);g.z+=(tz-g.z)*Math.min(1,dt*3);g.y+=(110-g.y)*Math.min(1,dt*2);
      g.t-=dt;if(here&&g.t<=0){g.mode='dive';const d=Math.hypot(me.x-g.x,me.y+14-g.y,me.z-g.z)||1,sp=230*lvl;g.vx=(me.x-g.x)/d*sp;g.vy=(me.y+14-g.y)/d*sp;g.vz=(me.z-g.z)/d*sp;A.sfx('click')}}
    else if(g.mode==='dive'){g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt;if(g.y<=8){g.y=6;g.mode='dazed';g.t=1.8}else if(Math.hypot(g.x-g.hx,g.z-g.hz)>320){g.mode='up';g.vy=120}}
    else if(g.mode==='dazed'){g.t-=dt;if(g.t<=0){g.mode='up'}}
    else{g.y+=120*dt;g.x+=g.vx*.3*dt;g.z+=g.vz*.3*dt;if(g.y>=105){g.mode='circle';g.t=rnd(2.5,4.5)}}
    if(!ship.on&&g.mode==='dazed'&&Math.hypot(g.x-me.x,g.z-me.z)<20&&me.y<22&&me.vy<-40&&me.y>1){g.alive=false;g.t=FOE.gull.back;me.vy=330;me.ground=false;A.sfx('stomp');burst(g.x,g.y,g.z,16,['#fff','#ddd','#ffc93c'],80);reward(FOE.gull.gold,g.x,g.y+30,g.z,'Gull bopped!')}
    else if(!ship.on&&(g.mode==='dive'||g.mode==='up')&&Math.hypot(g.x-me.x,g.y-(me.y+14),g.z-me.z)<30){if(!me.ground){g.alive=false;g.t=FOE.gull.back;me.vy=Math.max(me.vy,250);A.sfx('stomp');burst(g.x,g.y,g.z,16,['#fff','#ddd','#ffc93c'],80);reward(FOE.gull.gold,g.x,g.y+30,g.z,'Gull bopped!')}else if(g.mode==='dive'){hurt(g.x,g.z);g.mode='up';g.vy=120}}}
  // jellyfish drift and sting the boat
  for(const j of jellies){if(!j.alive){j.t-=dt;if(j.t<=0)Object.assign(j,seaSpot(p),{alive:true});continue}
    j.ph+=dt;j.h+=dt*rnd(-.4,.4);const nx=j.x+Math.sin(j.h)*18*dt,nz=j.z+Math.cos(j.h)*18*dt;if(blocked(nx,nz,10))j.h+=Math.PI;else{j.x=nx;j.z=nz}
    if(ship.on&&Math.hypot(ship.x-j.x,ship.z-j.z)<34)hurt(j.x,j.z)}
  // the kraken: a boss in the far sea. Tentacles slam the boat when close, and it squirts ink from further away
  {const q=KRAKEN;q.flash=Math.max(0,q.flash-dt);if(!q.alive){q.sink+=dt;q.t-=dt;if(q.t<=0)Object.assign(q,{alive:true,hp:q.max,sink:0,cd:3})}
   else{const d=Math.hypot(ship.x-q.x,ship.z-q.z);q.cd-=dt;
    if(q.slam>0){q.slam-=dt;if(q.slam<=.35&&!q.hit){q.hit=1;burst(q.sx,0,q.sz,16,['#fff','#bfe9ee'],90);A.sfx('splash');if(ship.on&&Math.hypot(ship.x-q.sx,ship.z-q.sz)<60)hurt(q.sx,q.sz)}}
    else if(ship.on&&d<260&&q.cd<=0){q.slam=1.1;q.hit=0;q.sx=ship.x;q.sz=ship.z;q.cd=rnd(1.8,2.6)/lvl}
    else if(ship.on&&d<560&&q.cd<=0){q.cd=rnd(2.2,3)/lvl;pirateShot({x:q.x,z:q.z,h:ang(ship.x-q.x,ship.z-q.z)},1)}}}
  // cannonballs
  for(const b of balls){b.t+=dt;b.vy-=400*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    if(b.own){for(const s of sharks)if(s.alive&&Math.hypot(b.x-s.x,b.z-s.z)<30&&b.y<30){s.alive=false;s.t=FOE.shark.back;b.dead=1;burst(s.x,10,s.z,18,['#fff','#9fd4e0','#6b8a99'],80);A.sfx('stomp');reward(FOE.shark.gold,s.x,50,s.z,'Shark scared off!');break}
      if(!b.dead)for(const j of jellies)if(j.alive&&Math.hypot(b.x-j.x,b.z-j.z)<26&&b.y<30){j.alive=false;j.t=FOE.jelly.back;b.dead=1;burst(j.x,6,j.z,14,['#ff9ad5','#fff','#c38aff'],70);A.sfx('stomp');reward(FOE.jelly.gold,j.x,40,j.z,'Jellyfish popped!');break}
      if(!b.dead&&KRAKEN.alive&&Math.hypot(b.x-KRAKEN.x,b.z-KRAKEN.z)<70&&b.y<100){const q=KRAKEN;b.dead=1;q.hp--;q.flash=.25;burst(b.x,b.y,b.z,14,['#c38aff','#6b4a9a','#fff'],90);A.sfx('hit');
        if(q.hp<=0){q.alive=false;q.sink=0;q.t=FOE.kraken.back;A.sfx('win');reward(FOE.kraken.gold,q.x,140,q.z,'Kraken defeated!');S.stat.krakens=(S.stat.krakens||0)+1;A.save();A.metaTrophies&&A.metaTrophies()}}
      if(!b.dead)for(const q of pirates)if(q.alive&&Math.hypot(b.x-q.x,b.z-q.z)<44&&b.y<70){b.dead=1;q.hp--;q.flash=.25;burst(b.x,b.y,b.z,14,['#ffc93c','#e8602c','#333'],90);A.sfx('hit');
        if(q.hp<=0){q.alive=false;q.sink=0;q.t=FOE.pirate.back;A.sfx('win');reward(FOE.pirate.gold,q.x,90,q.z,'Pirate ship sunk!');S.stat.pirates=(S.stat.pirates||0)+1}break}}
    else if(ship.on&&Math.hypot(b.x-ship.x,b.z-ship.z)<36&&b.y<40){b.dead=1;burst(b.x,b.y,b.z,14,['#ffc93c','#e8602c','#333'],90);hurt(b.x-b.vx,b.z-b.vz)}
    if(!b.dead&&b.y<0){b.dead=1;burst(b.x,0,b.z,10,['#fff','#bfe9ee'],50);A.sfx('splash')}}
  balls=balls.filter(b=>!b.dead&&b.t<4)}

// what the Action button does right now
// every sailboat can be boarded: the nearest one in reach (-1 = the one you sailed last)
const nearBoat=(x,z,r=0)=>{let best=null,bd=1e9;const all=[[ship.x,ship.z,-1],...BOATS.map((b,i)=>[b[0],b[1],i])];for(const [bx,bz,i] of all){const dx=Math.abs(x-bx),dz=Math.abs(z-bz);if(dx<115+r&&dz<95+r){const d=dx+dz;if(d<bd){bd=d;best=i}}}return best};
let boatNear=null;
function action(){if(ship.on){const L=landAt(ship.x,ship.z,-105);return L?'Land':''}
  boatNear=me.y<60?nearBoat(me.x,me.z):null;return boatNear!==null?'Board':W3.act?W3.act[0]:''}
function board(i){if(i>=0){const b=BOATS[i],old=[ship.x,ship.z,ship.col,ship.h];ship.x=b[0];ship.z=b[1];ship.col=b[2];ship.h=b[3]||0;BOATS[i]=old}
  ship.on=true;ship.vx=ship.vz=0;me.y=0;me.vy=0;A.sfx('go');if(!S.stat.sailed){S.stat.sailed=1;A.save();A.metaTrophies&&A.metaTrophies()}pops.push({x:ship.x,y:80,z:ship.z,t:0,txt:'All aboard!'})}
function doAct(){const a=action();if(!ship.on&&boatNear===null&&W3.act)W3.act[1]();else if(a==='Board')board(boatNear)
  else if(a==='Land'){const L=landAt(ship.x,ship.z,-105);let x=A.clamp(ship.x,L.x0+14,L.x1-14),z=A.clamp(ship.z,L.z0+14,L.z1-14);
    for(let i=0;i<20&&CR.some(b=>inside(b,x,z));i++){x=A.clamp(x+rnd(-20,20),L.x0+14,L.x1-14);z=A.clamp(z+rnd(-20,20),L.z0+14,L.z1-14)}
    ship.on=false;ship.vx=ship.vz=0;Object.assign(me,{x,z,y:0,vy:0,mx:0,mz:0,ground:true});A.sfx('jump')}}
// the mainland, its people and its festivals (js/world.js)
const NCR=CR.length;
const W3=A.makeWorld({P:(x,y,z)=>P(x,y,z),poly:(...a)=>poly(...a),box:(...a)=>box(...a),shadow:(...a)=>shadow(...a),me,cam,ship,CR,burst,
  pop:(x,y,z,txt)=>pops.push({x,y,z,t:0,txt}),clearKeys(){for(const k in K)K[k]=false;edge=actEdge=false},travel,
  setSolids(L){CR.length=NCR;CR.push(...L);if(!ship.on&&CR.some(b=>inside(b,me.x,me.z)&&me.y<b.top-3))travel(0,-1740)}});
function travel(x,z){if(ship.on){ship.on=false;ship.vx=ship.vz=0}Object.assign(me,{x,z,y:0,vy:0,mx:0,mz:0,ground:true});cam.x=x;cam.z=z-(z<0?270:190);camY=z<0?140:120;back=z<0?270:190;pitch=z<0?.2:.32;balls=[]}

let bump=0;
function step(dt){const st=A.stats();let ix=(K.right?1:0)-(K.left?1:0),iz=(K.up?1:0)-(K.down?1:0);const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}if(ix)me.face=ix>0?1:-1;
  inv=Math.max(0,inv-dt);if(hearts<MAXH){regen+=dt;if(regen>12){regen=0;hearts++}}
  if(actEdge){actEdge=false;doAct()}
  if(ship.on){const acc=320*Math.min(1.4,st.speed);ship.vx+=ix*acc*dt;ship.vz+=iz*acc*dt;const drag=Math.pow(.35,dt);ship.vx*=drag;ship.vz*=drag;
    const v=Math.hypot(ship.vx,ship.vz),mx=230*Math.min(1.4,st.speed);if(v>mx){ship.vx*=mx/v;ship.vz*=mx/v}
    if(v>20){const want=ang(ship.vx,ship.vz);let da=((want-ship.h+Math.PI*3)%(Math.PI*2))-Math.PI;ship.h+=A.clamp(da,-3*dt,3*dt)}
    for(const ax of['x','z']){const v2=ship['v'+ax]*dt,o=ship[ax];ship[ax]+=v2;if(blocked(ship.x,ship.z)){ship[ax]=o;ship['v'+ax]*=-.3}}
    ship.cd-=dt;if(edge)fire();edge=false;me.x=ship.x;me.z=ship.z;me.y=0}
  else{const ice=W3.icy(me.x,me.z),sp=130*Math.min(1.5,st.speed)*(ice?1.9:me.z<0?1.4:1),gr=ice?Math.min(1,dt*1.8):1;me.mx+=(ix*sp-me.mx)*gr;me.mz+=(iz*sp-me.mz)*gr;if(ice&&!ix&&!iz&&Math.hypot(me.mx,me.mz)<6)me.mx=me.mz=0;
    for(const [ax,v] of[['x',me.mx*dt],['z',me.mz*dt]]){if(!v)continue;const old=me[ax];me[ax]+=v;
      if(!landAt(me.x,me.z,8)||W3.wet(me.x,me.z)){me[ax]=old;const bi=me.y<60?nearBoat(me.x+(ax==='x'?Math.sign(v)*40:0),me.z+(ax==='z'?Math.sign(v)*40:0),-20):null;if(bi!==null){bump=(bump||0)+dt;if(bump>.25){bump=0;board(bi);return}}continue}
      for(const b of CR)if(inside(b,me.x,me.z)&&me.y<b.top-3){me[ax]=old;break}}
    if(edge&&me.ground){me.vy=430*Math.min(1.25,Math.sqrt(st.jump));me.ground=false;me.sq=-.15;A.sfx('jump')}edge=false;
    let floor=0;for(const b of CR)if(inside(b,me.x,me.z,4)&&me.y>=b.top-3)floor=Math.max(floor,b.top);
    me.vy-=1100*dt;me.y+=me.vy*dt;me.ground=false;if(me.y<=floor){me.y=floor;me.vy=0;me.ground=true}}
  me.sq*=Math.pow(.01,dt);
  updEnemies(dt);W3.step(dt);
  actNow=action();
  const sc=today();if(!ship.on)for(const k of sc.spots){if(sc.found.includes(k))continue;const s=SPOTS[k];if(Math.hypot(me.x-s.x,me.z-s.z)<16&&Math.abs(me.y-s.y)<8)find(k)}
  pops=pops.filter(p=>(p.t+=dt)<1.6);sparks=sparks.filter(p=>(p.t+=dt)<1.1);for(const p of sparks){p.vy-=500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}}

// camera and projection
let pitch=.2,back=270,CP=Math.cos(pitch),SP=Math.sin(pitch),F=300,CX=0,CY=0,camY=120;
function P(x,y,z){const dx=x-cam.x,dy=y-camY,dz=z-cam.z,y2=dy*CP+dz*SP,z2=dz*CP-dy*SP;return z2<4?null:{x:CX+dx*F/z2,y:CY-y2*F/z2,s:F/z2,d:z2}}
function poly(c,pts,fill,stroke){const q=pts.map(p=>P(...p));if(q.some(v=>!v))return;c.beginPath();q.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}}
function box(c,b,col){const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2,y0=b.y0||0,y1=b.top,ln=A.shade(col,-.35);
  if(cam.x<x0)poly(c,[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],A.shade(col,-.18),ln);
  if(cam.x>x1)poly(c,[[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],A.shade(col,-.18),ln);
  poly(c,[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],col,ln);
  if(!b.plain){const a=P(x0,y0,z0),e=P(x1,y1,z0);if(a&&e){c.strokeStyle=A.shade(col,-.22);c.lineWidth=Math.max(1,a.s*2);for(let i=1;i<6;i++){const x=a.x+(e.x-a.x)*i/6;c.beginPath();c.moveTo(x,a.y-2);c.lineTo(x,e.y+2);c.stroke()}}}
  if(camY>y1)poly(c,[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],A.shade(col,.15),ln)}
// a turned shape: local points (x right, z forward), turned by heading h, raised from y0 to y1
function prism(c,cx,cz,h,pts,y0,y1,col){const s=Math.sin(h),co=Math.cos(h),W=pts.map(([lx,lz])=>[cx+lx*co+lz*s,cz-lx*s+lz*co]),ln=A.shade(col,-.35);
  for(let i=0;i<W.length;i++){const a=W[i],b=W[(i+1)%W.length],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;let nx=b[1]-a[1],nz=-(b[0]-a[0]);if(nx*(mx-cx)+nz*(mz-cz)<0){nx=-nx;nz=-nz}
    if(nx*(cam.x-mx)+nz*(cam.z-mz)>0)poly(c,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],A.shade(col,-.12),ln)}
  if(camY>y1)poly(c,W.map(([x,z])=>[x,y1,z]),A.shade(col,.12),ln)}
const at=(x,z,h,lx,lz)=>[x+lx*Math.cos(h)+lz*Math.sin(h),z-lx*Math.sin(h)+lz*Math.cos(h)];
function shadow(c,x,y,z,r){const p=P(x,y,z);if(!p)return;c.fillStyle='#00000030';c.beginPath();c.ellipse(p.x,p.y,r*p.s,r*p.s*.35,0,0,7);c.fill()}
const HULL=[[-26,-50],[26,-50],[26,26],[0,56],[-26,26]];
function drawBoat(c,x,z,h,bob,hull,sail,flash,sinkY){const y=bob-sinkY;prism(c,x,z,h,HULL,-18+y,8+y,flash?'#fff':hull);
  const [kx,kz]=at(x,z,h,0,-26);prism(c,kx,kz,h,[[-15,-14],[15,-14],[15,14],[-15,14]],8+y,28+y,'#f4f1e8');
  const [mx,mz]=at(x,z,h,0,8);box(c,{x:mx,z:mz,w:3,d:3,y0:8+y,top:120+y,plain:1},'#6b4a36');
  const [cx,cz]=at(x,z,h,0,50);const cn=P(cx,14+y,cz),cb=P(...(([a,b])=>[a,14+y,b])(at(x,z,h,0,34)));if(cn&&cb){c.strokeStyle='#222';c.lineWidth=Math.max(2,7*cn.s);c.lineCap='round';c.beginPath();c.moveTo(cb.x,cb.y);c.lineTo(cn.x,cn.y);c.stroke();c.lineCap='butt'}
  const m=P(mx,116+y,mz),s1=P(mx,40+y,mz),[sx,sz]=at(x,z,h,0,-34),s2=P(sx,40+y,sz);if(m&&s1&&s2){c.fillStyle=sail;c.beginPath();c.moveTo(m.x,m.y);c.lineTo(s1.x,s1.y);c.lineTo(s2.x,s2.y);c.fill()}}
function drawCrab(c,k,t){const p=P(k.x,0,k.z);if(!p)return;const s=p.s,fl=k.alive?1:Math.max(.2,1-k.flat*3),a=k.alive?1:Math.max(0,1-k.flat/1.2);if(a<=0)return;c.globalAlpha=a;
  c.fillStyle='#00000030';c.beginPath();c.ellipse(p.x,p.y,13*s,4*s,0,0,7);c.fill();const y=p.y-7*s*fl,wob=Math.sin(k.h)*2*s;
  c.strokeStyle='#a8432f';c.lineWidth=Math.max(1,2*s);for(const d of[-1,1])for(let i=0;i<3;i++){c.beginPath();c.moveTo(p.x+d*6*s,y+2*s);c.lineTo(p.x+d*(12+i*2)*s,p.y+(i%2?wob:-wob)*.5);c.stroke()}
  c.fillStyle='#e8602c';c.beginPath();c.ellipse(p.x,y,11*s,7*s*fl,0,0,7);c.fill();
  for(const d of[-1,1]){c.beginPath();c.arc(p.x+d*13*s,y-6*s*fl+(d>0?wob:-wob),4.5*s,0,7);c.fill()}
  if(k.alive){c.fillStyle='#fff';for(const d of[-1,1]){c.beginPath();c.arc(p.x+d*4*s,y-8*s,2.6*s,0,7);c.fill()}c.fillStyle='#111';for(const d of[-1,1]){c.beginPath();c.arc(p.x+d*4*s,y-8*s,1.3*s,0,7);c.fill()}
    c.strokeStyle='#5a1a10';c.lineWidth=Math.max(1,1.2*s);c.beginPath();c.moveTo(p.x-6*s,y-12*s);c.lineTo(p.x-2*s,y-10*s);c.moveTo(p.x+6*s,y-12*s);c.lineTo(p.x+2*s,y-10*s);c.stroke()}
  c.globalAlpha=1}
function drawShark(c,k,t){const p=P(k.x,-3,k.z);if(!p)return;c.fillStyle='#0e2f3a55';c.beginPath();c.ellipse(p.x,p.y,26*p.s,8*p.s,0,0,7);c.fill();
  const [ax,az]=at(k.x,k.z,k.h,0,-12),[bx,bz]=at(k.x,k.z,k.h,0,10),[tx,tz]=at(k.x,k.z,k.h,0,-8);const a=P(ax,0,az),b=P(bx,0,bz),tp=P(tx,26+Math.sin(t*4+k.x)*2,tz);if(!a||!b||!tp)return;
  c.fillStyle='#5d7380';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(tp.x,tp.y);c.lineTo(b.x,b.y);c.closePath();c.fill();c.strokeStyle='#d9f4f2aa';c.lineWidth=Math.max(1,2*p.s);c.beginPath();c.ellipse(p.x,p.y,18*p.s,5*p.s,0,0,7);c.stroke()}
function drawGull(c,g){const gp=P(g.x,0,g.z);if(gp&&g.y>4){c.fillStyle='#00000025';c.beginPath();c.ellipse(gp.x,gp.y,10*gp.s,3.5*gp.s,0,0,7);c.fill()}
  const p=P(g.x,g.y,g.z);if(!p)return;const s=p.s,w=Math.sin(g.flap)*8*s,dv=g.mode==='dive';
  c.strokeStyle='#e9eef2';c.lineWidth=Math.max(1.5,4*s);c.lineCap='round';c.beginPath();c.moveTo(p.x-18*s,p.y-w);c.quadraticCurveTo(p.x-8*s,p.y-6*s-w*.5,p.x,p.y);c.quadraticCurveTo(p.x+8*s,p.y-6*s-w*.5,p.x+18*s,p.y-w);c.stroke();c.lineCap='butt';
  c.fillStyle='#fff';c.beginPath();c.ellipse(p.x,p.y,7*s,5*s,0,0,7);c.fill();c.fillStyle=dv?'#e8602c':'#ffc93c';c.beginPath();c.moveTo(p.x-2*s,p.y+1*s);c.lineTo(p.x+2*s,p.y+1*s);c.lineTo(p.x,p.y+6*s);c.fill();
  c.fillStyle='#111';for(const d of[-1,1]){c.beginPath();c.arc(p.x+d*2.6*s,p.y-1.5*s,1.2*s,0,7);c.fill()}
  if(g.mode==='dazed'){c.fillStyle='#ffe48a';for(let i=0;i<3;i++){const a=performance.now()/250+i*2.1;c.beginPath();c.arc(p.x+Math.cos(a)*12*s,p.y-12*s+Math.sin(a)*3*s,2.2*s,0,7);c.fill()}}
  if(dv){c.strokeStyle='#c0392b';c.lineWidth=Math.max(1,1.2*s);c.beginPath();c.moveTo(p.x-5*s,p.y-5*s);c.lineTo(p.x-1*s,p.y-3*s);c.moveTo(p.x+5*s,p.y-5*s);c.lineTo(p.x+1*s,p.y-3*s);c.stroke()}}
function drawJelly(c,j,t){const y=4+Math.sin(j.ph*2)*4,p=P(j.x,y,j.z);if(!p)return;const s=p.s;
  c.strokeStyle='#ff9ad5aa';c.lineWidth=Math.max(1,1.6*s);for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(p.x+i*4*s,p.y);c.quadraticCurveTo(p.x+i*5*s+Math.sin(t*3+i)*3*s,p.y+8*s,p.x+i*4*s,p.y+14*s);c.stroke()}
  c.fillStyle='#ff9ad5cc';c.beginPath();c.ellipse(p.x,p.y,13*s,11*s,0,Math.PI,0);c.fill();c.fillStyle='#ffffff88';c.beginPath();c.ellipse(p.x-4*s,p.y-6*s,3*s,2*s,0,0,7);c.fill();
  c.fillStyle='#5a1a40';for(const d of[-1,1]){c.beginPath();c.arc(p.x+d*4*s,p.y-3*s,1.4*s,0,7);c.fill()}}
function drawKraken(c,q,t){const dn=q.alive?0:q.sink*30,base=P(q.x,-4,q.z);if(!base)return;c.globalAlpha=q.alive?1:Math.max(0,1-q.sink/2.5);const col=q.flash>0?'#fff':'#7d4fb0',dark='#5a3486';
  c.fillStyle='#14505c88';c.beginPath();c.ellipse(base.x,base.y,90*base.s,26*base.s,0,0,7);c.fill();
  // tentacles around the head
  c.lineCap='round';for(let i=0;i<6;i++){const a=i*1.047+.3,tx=q.x+Math.cos(a)*80,tz=q.z+Math.sin(a)*50,h=60+Math.sin(t*2+i)*20-dn,b0=P(tx,-4,tz),b1=P(tx+Math.sin(t*1.5+i)*20,h,tz),b2=P(tx+Math.cos(t*1.7+i)*30,h*1.6,tz);if(!b0||!b1||!b2)continue;
    c.strokeStyle=dark;c.lineWidth=Math.max(3,16*b0.s);c.beginPath();c.moveTo(b0.x,b0.y);c.quadraticCurveTo(b1.x,b1.y,b2.x,b2.y);c.stroke();c.strokeStyle=col;c.lineWidth=Math.max(2,10*b0.s);c.stroke()}
  // slamming tentacle
  if(q.alive&&q.slam>0){const k=q.slam>.35?(1.1-q.slam)/.75:1,hy=q.slam>.35?200*(1-k)+20:20,b0=P(q.x,10,q.z),tip=P(q.x+(q.sx-q.x)*k,hy,q.z+(q.sz-q.z)*k),mid=P((q.x+q.sx)/2,160,(q.z+q.sz)/2);
    if(b0&&tip&&mid){c.strokeStyle=dark;c.lineWidth=Math.max(4,22*b0.s);c.beginPath();c.moveTo(b0.x,b0.y);c.quadraticCurveTo(mid.x,mid.y,tip.x,tip.y);c.stroke();c.strokeStyle=col;c.lineWidth=Math.max(3,14*b0.s);c.stroke()}
    const w=P(q.sx,0,q.sz);if(w&&q.slam>.35){c.strokeStyle='#ff5a6e';c.lineWidth=2;c.beginPath();c.ellipse(w.x,w.y,60*w.s,18*w.s,0,0,7);c.stroke()}}
  c.lineCap='butt';
  const h=P(q.x,70-dn+Math.sin(t*1.5)*5,q.z);if(h){const s=h.s;c.fillStyle=col;c.beginPath();c.ellipse(h.x,h.y,48*s,62*s,0,Math.PI,0);c.ellipse(h.x,h.y,48*s,20*s,0,0,Math.PI);c.fill();
    c.fillStyle='#fff';for(const d of[-1,1]){c.beginPath();c.ellipse(h.x+d*18*s,h.y-8*s,10*s,12*s,0,0,7);c.fill()}c.fillStyle='#111';for(const d of[-1,1]){c.beginPath();c.arc(h.x+d*16*s,h.y-6*s,5*s,0,7);c.fill()}
    if(q.alive){const hp=P(q.x,170-dn,q.z);if(hp){const bw=110*hp.s;c.fillStyle='#0008';c.fillRect(hp.x-bw/2,hp.y,bw,8*hp.s);c.fillStyle='#ff5a6e';c.fillRect(hp.x-bw/2,hp.y,bw*q.hp/q.max,8*hp.s)}}}
  c.globalAlpha=1}
function drawHeart(c,x,y,r,full){c.fillStyle=full?'#ff5a6e':'#ffffff40';c.beginPath();c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.4,y-r*.1,x-r*.6,y-r*1.1,x,y-r*.35);c.bezierCurveTo(x+r*.6,y-r*1.1,x+r*1.4,y-r*.1,x,y+r*.9);c.fill()}

A.drawExplore=(now,cv)=>{
  if(!A.arenaEvent)return;// on a slow connection the first frames come before arena.js, which knows the season
  const r=cv.parentElement.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(devicePixelRatio||1,2);
  if(cv.width!==Math.round(r.width*dpr)||cv.height!==Math.round(r.height*dpr)){cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr)}
  const dt=Math.min(.05,(now-last)/1000||0);last=now;step(dt);syncPad();
  const c=cv.getContext('2d'),W=cv.width,H=cv.height,t=now/1000;F=H*.806;CX=W/2;CY=H*.42;
  // camera follows behind and above the climber (further back while sailing)
  const onDock=!ship.on&&inRect(LAND[0],me.x,me.z,-2);
  const tx=onDock?A.clamp(me.x*.75,-70,70):me.x,land=!ship.on&&me.z<0,k=Math.min(1,dt*4);back+=((ship.on?300:land?270:190)-back)*k;pitch+=((land?.2:.32)-pitch)*k;CP=Math.cos(pitch);SP=Math.sin(pitch);const tz=me.z-back,ty=ship.on?190:me.y*(land?.8:.6)+(land?140:120);cam.x+=(tx-cam.x)*k;cam.z+=(tz-cam.z)*k;camY+=(ty-camY)*k;
  c.setTransform(1,0,0,1,0,0);
  const hz=CY-F*Math.tan(pitch);
  const TH=A.theme();let g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,TH.sky[0]);g.addColorStop(1,TH.sky[1]);c.fillStyle=g;c.fillRect(0,0,W,hz+1);
  c.fillStyle=TH.sun;c.beginPath();c.arc(W*.72-cam.x*.05,hz-H*.1,H*.09,0,7);c.fill();if(TH.stars){c.fillStyle='#ffffffcc';for(let i=0;i<40;i++){const x=((i*97-cam.x*.03)%W+W)%W,y=(i*53)%Math.max(1,hz-10);c.globalAlpha=.4+.4*Math.sin(t*2+i);c.fillRect(x,y,1.6,1.6)}c.globalAlpha=1}
  c.fillStyle=TH.hills;for(let i=0;i<30;i++){const bw=W/14,bh=H*(.05+((i*37)%50)/600);c.fillRect(((i*bw*1.15-cam.x*.1)%(W*1.6)+W*1.6)%(W*1.6)-W*.3,hz-bh,bw,bh)}
  W3.sky(c,W,H,hz,t);
  if(A.dayPart&&A.dayPart()==='night'){c.fillStyle='#fff';for(let i=0;i<50;i++){c.globalAlpha=.4+.6*Math.abs(Math.sin(t+i));c.fillRect((i*137.5*dpr)%W,(i*71*dpr)%Math.max(1,hz),2*dpr,2*dpr)}c.globalAlpha=1;c.fillStyle='#fffbe0';c.beginPath();c.arc(W*.3,hz*.45,H*.04,0,7);c.fill()}
  g=c.createLinearGradient(0,hz,0,H);g.addColorStop(0,TH.sea[0]);g.addColorStop(1,TH.sea[1]);c.fillStyle=g;c.fillRect(0,hz,W,H-hz);
  // water sparkles
  c.strokeStyle='#d9f4f255';c.lineWidth=Math.max(1,dpr);for(let zz=Math.ceil((cam.z+60)/70)*70;zz<cam.z+1500;zz+=70)for(let xx=Math.floor((cam.x-700)/120)*120;xx<cam.x+700;xx+=120){const ox=xx+((zz*7)%60),w=Math.sin(t*2+zz+xx)*2;if(landAt(ox,zz,-10))continue;const a=P(ox,-6,zz),b=P(ox+26,-6,zz);if(a&&b){c.beginPath();c.moveTo(a.x,a.y+w);c.lineTo(b.x,b.y+w);c.stroke()}}
  // ground: the dock and the islands, far to near
  const zs=cam.z+20,grounds=[];
  for(let i=0;i<LAND.length;i++){const L=LAND[i];if(L.join||L.z1<zs||L.z0>cam.z+2200)continue;grounds.push(L)}
  grounds.sort((a,b)=>b.z0-a.z0);
  for(const L of grounds){const z0=Math.max(L.z0,zs),top=L.main?W3.grass():L.dock?'#8a6247':'#ecd59c',side=L.dock?'#4a3326':'#c9a96a';
    if(!L.dock){poly(c,[[L.x0-16,-6,Math.max(L.z0-16,zs)],[L.x1+16,-6,Math.max(L.z0-16,zs)],[L.x1+16,-6,L.z1+(L.main?0:16)],[L.x0-16,-6,L.z1+(L.main?0:16)]],'#5fc0c477')}
    for(const sx of[L.x0,L.x1])if(sx===L.x0?cam.x<sx:cam.x>sx)poly(c,[[sx,0,z0],[sx,0,L.z1],[sx,-14,L.z1],[sx,-14,z0]],side);
    if(L.z0>cam.z+4)poly(c,[[L.x0,0,L.z0],[L.x1,0,L.z0],[L.x1,-14,L.z0],[L.x0,-14,L.z0]],A.shade(side,.1));
    poly(c,[[L.x0,0,z0],[L.x1,0,z0],[L.x1,0,L.z1],[L.x0,0,L.z1]],top);if(L.main)W3.ground(c,zs,t);
    if(L.dock){c.strokeStyle='#6b4a36';for(let zz=Math.ceil(z0/20)*20;zz<L.z1;zz+=20){const a=P(L.x0,0,zz),b=P(L.x1,0,zz);if(a&&b){c.lineWidth=Math.max(1,a.s*1.4);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}}}
  // everything that stands up, drawn far to near
  const sc=today(),items=[],far=cam.z+2200,near=cam.z+10;const vis=z=>z>near&&z<far;
  for(const b of CR)if(!b.skip&&vis(b.z+b.d/2))items.push({z:b.z+b.d/2,f:()=>{const see=b.palm&&b.z<me.z&&b.z>cam.z&&Math.abs(b.x-me.x)<90;if(see)c.globalAlpha=.3;box(c,b,b.c);if(b.palm){const p=P(b.x,b.top,b.z);if(p){c.fillStyle='#3f8f4a';for(let i=0;i<6;i++){const a=i*1.047+Math.sin(t+b.x)*.1;c.beginPath();c.ellipse(p.x+Math.cos(a)*22*p.s,p.y+Math.sin(a)*8*p.s+6*p.s,26*p.s,7*p.s,a,0,7);c.fill()}c.fillStyle='#6b4a2a';c.beginPath();c.arc(p.x,p.y+4*p.s,6*p.s,0,7);c.fill()}}c.globalAlpha=1}});
  for(const [lx,lz] of LAMPS)if(vis(lz))items.push({z:lz,f:()=>{box(c,{x:lx,z:lz,w:5,d:5,top:90,plain:1},'#33415c');const p=P(lx,96,lz);if(p){c.fillStyle='#ffe48a33';c.beginPath();c.arc(p.x,p.y,22*p.s,0,7);c.fill();c.fillStyle='#ffe48a';c.beginPath();c.arc(p.x,p.y,6*p.s,0,7);c.fill()}}});
  for(const [bx,bz,bc,bh] of BOATS){if(!vis(bz+50))continue;const bob=Math.sin(t*1.4+bz)*3;items.push({z:bz+50,f:()=>drawBoat(c,bx,bz,bh||0,bob,bc,'#ffffffdd',0,0)})}
  for(const q of pirates){if(!foesOn()||!vis(q.z)||q.sink>2.5)continue;const bob=Math.sin(t*1.3+q.cx)*3;items.push({z:q.z,f:()=>{c.globalAlpha=q.alive?1:Math.max(0,1-q.sink/2.5);drawBoat(c,q.x,q.z,q.h,bob,'#3b2a22','#1a1a1a',q.flash>0,q.alive?0:q.sink*30);
    const m=P(...(([a,b])=>[a,126+bob-(q.alive?0:q.sink*30),b])(at(q.x,q.z,q.h,0,8)));if(m){c.fillStyle='#111';c.fillRect(m.x,m.y-12*m.s,16*m.s,10*m.s);c.fillStyle='#fff';c.beginPath();c.arc(m.x+8*m.s,m.y-7*m.s,2.5*m.s,0,7);c.fill()}
    if(q.alive&&q.hp<FOE.pirate.hp){const hp=P(q.x,150+bob,q.z);if(hp)for(let i=0;i<FOE.pirate.hp;i++){c.fillStyle=i<q.hp?'#ff5a6e':'#0006';c.fillRect(hp.x+(i-FOE.pirate.hp/2)*10*hp.s,hp.y,8*hp.s,5*hp.s)}}c.globalAlpha=1}})}
  if(foesOn()){for(const s of sharks)if(s.alive&&vis(s.z))items.push({z:s.z,f:()=>drawShark(c,s,t)});
  for(const g of gulls)if(g.alive&&vis(g.z))items.push({z:g.z,f:()=>drawGull(c,g)});
  for(const j of jellies)if(j.alive&&vis(j.z))items.push({z:j.z,f:()=>drawJelly(c,j,t)});
  if((KRAKEN.alive||KRAKEN.sink<2.5)&&vis(KRAKEN.z))items.push({z:KRAKEN.z,f:()=>drawKraken(c,KRAKEN,t)});
  for(const k2 of crabs)if(vis(k2.z)&&(k2.alive||k2.flat<1.2))items.push({z:k2.z,f:()=>drawCrab(c,k2,t)});}
  for(const b of balls)if(vis(b.z))items.push({z:b.z,f:()=>{shadow(c,b.x,-4,b.z,6);const p=P(b.x,b.y,b.z);if(p){c.fillStyle=b.ink?'#3a2a5a':'#1a1a1a';c.beginPath();c.arc(p.x,p.y,Math.max(2,(b.ink?8:6)*p.s),0,7);c.fill()}}});
  for(const kk of sc.spots){if(sc.found.includes(kk))continue;const s=SPOTS[kk],dd=Math.hypot(me.x-s.x,me.z-s.z,(me.y-s.y)*.5);if(dd>150)continue;
    items.push({z:s.z,f:()=>{const a=(1-dd/150)*(.5+.5*Math.sin(t*6+kk));for(let i=0;i<5;i++){const an=t*2+i*1.256,p=P(s.x+Math.cos(an)*10,s.y+10+Math.sin(t*3+i)*4,s.z+Math.sin(an)*10);if(p){c.fillStyle=`rgba(255,240,170,${a})`;c.fillRect(p.x-2*p.s*2,p.y-2*p.s*2,4*p.s*2,4*p.s*2)}}
      if(dd<70){c.globalAlpha=.25+.6*(1-dd/70);box(c,{x:s.x,z:s.z,w:20,d:14,y0:s.y,top:s.y+12,plain:1},'#a8432f');box(c,{x:s.x,z:s.z,w:22,d:16,y0:s.y+12,top:s.y+17,plain:1},'#c8553d');c.globalAlpha=1}}})}
  W3.draw(items,c,t,near,f=>(f*CP+camY*SP)*W/2/F);
  const blink=inv>0&&Math.floor(t*12)%2===0;
  const drawMe=(y,sc2)=>{const p=P(me.x,y,me.z);if(!p||blink)return;c.save();c.translate(p.x,p.y);c.scale(p.s*sc2,p.s*sc2);A.drawAvatar(c,S.look,me.face,ship.on?Math.sin(t*2)*.03:me.ground?Math.sin(t*3)*.02+me.sq:-.12,false);c.restore()};
  const bob=Math.sin(t*1.4)*3;
  items.push({z:ship.z,f:()=>{drawBoat(c,ship.x,ship.z,ship.h,bob,ship.col,'#ffe48a',0,0);if(ship.on){const [px,pz]=at(ship.x,ship.z,ship.h,0,26),o={x:me.x,z:me.z};me.x=px;me.z=pz;drawMe(8+bob,2.3);me.x=o.x;me.z=o.z}}});
  if(!ship.on)items.push({z:me.z,f:()=>{let fl=0;for(const b of CR)if(inside(b,me.x,me.z,0)&&me.y>=b.top-3)fl=Math.max(fl,b.top);shadow(c,me.x,fl,me.z,13);drawMe(me.y,2.3)}});
  items.sort((a,b)=>b.z-a.z).forEach(i=>i.f());
  // wake behind the boat
  for(const p of sparks){const q=P(p.x,p.y,p.z);if(!q)continue;c.globalAlpha=Math.max(0,1-p.t);c.fillStyle=p.c;c.fillRect(q.x-3,q.y-3,6,6)}c.globalAlpha=1;
  if(ship.on&&Math.hypot(ship.vx,ship.vz)>60&&Math.random()<.5)sparks.push({x:ship.x-Math.sin(ship.h)*50+rnd(-10,10),y:0,z:ship.z-Math.cos(ship.h)*50,vx:0,vy:40,vz:0,t:.3,c:'#ffffffaa'});
  W3.over(c,W,H,t);A.worldWeather&&A.worldWeather(now,cv);
  c.textAlign='center';for(const p of pops){const q=P(p.x,p.y,p.z);if(!q)continue;c.font=`400 ${Math.round(20*dpr)}px "Lilita One",sans-serif`;c.globalAlpha=Math.max(0,1-p.t/1.6);c.lineWidth=4*dpr;c.strokeStyle='#0e2f3a';c.strokeText(p.txt,q.x,q.y-p.t*30*dpr);c.fillStyle='#ffe48a';c.fillText(p.txt,q.x,q.y-p.t*30*dpr)}c.globalAlpha=1;
  // labels: chests, hearts, a tip
  const n=sc.found.length,txt=n>=PER_DAY?'All secret chests found! More tomorrow':`Secret chests today: ${n} / ${PER_DAY}`;
  c.font=`800 ${Math.round(12*dpr)}px Nunito,sans-serif`;let tw=c.measureText(txt).width;c.fillStyle='#0e2f3acc';c.beginPath();c.roundRect(8*dpr,8*dpr,tw+16*dpr,22*dpr,11*dpr);c.fill();c.fillStyle='#fff';c.textAlign='left';c.fillText(txt,16*dpr,23*dpr);
  W3.hud(c,W,H,dpr);
  if(foesOn()&&(me.z>0||ship.on)){c.fillStyle='#0e2f3acc';c.beginPath();c.roundRect(W-(MAXH*18+18)*dpr,8*dpr,(MAXH*18+10)*dpr,22*dpr,11*dpr);c.fill();for(let i=0;i<MAXH;i++)drawHeart(c,W-(MAXH*18+2-i*18)*dpr,19*dpr,7*dpr,i<hearts);}
  const tip=actNow==='Board'?'Press Board (or E), or walk into the boat, to get on':actNow==='Land'?'Press Land (or E) to step ashore':ship.on?'Sail with the arrows. Fire shoots the cannon':W3.talking?'':{Enter:'Press Enter (or E) to go inside',Talk:'Press Talk (or E)',Play:'Press Play (or E) to start the festival game',Look:'Press Look (or E) to see the hats',Treat:'Press Treat (or E) for a free treat'}[actNow]||'';
  if(tip){c.font=`800 ${Math.round(12*dpr)}px Nunito,sans-serif`;tw=c.measureText(tip).width;c.fillStyle='#0e2f3acc';c.beginPath();c.roundRect(W/2-tw/2-10*dpr,H-30*dpr,tw+20*dpr,22*dpr,11*dpr);c.fill();c.fillStyle='#ffe48a';c.textAlign='center';c.fillText(tip,W/2,H-15*dpr)}};
// on-screen buttons
function syncFoes(){const b=$('foetog');if(b){b.textContent='Enemies: '+FOE_LV[foeLv()];b.setAttribute('aria-pressed',foesOn())}}
if($('foetog')){$('foetog').addEventListener('click',e=>{e.preventDefault();S.foesLv=(foeLv()+1)%4;delete S.foes;applyFoes();if(!foesOn()){hearts=MAXH;inv=0}A.save();A.sfx('click');syncFoes();e.currentTarget.blur()});syncFoes()}
if($('mapbtn'))$('mapbtn').addEventListener('click',e=>{e.preventDefault();e.currentTarget.blur();A.sfx('click');const sc=today();W3.openMap(sc.spots.filter(k=>!sc.found.includes(k)).map(k=>W3.placeName(SPOTS[k].x,SPOTS[k].z)))});
let shownAct=null,shownJump=null;
function syncPad(){const a=$('xact'),j=document.querySelector('#xpad [data-x="jump"]');if(!a||!j)return;
  if(shownAct!==actNow){shownAct=actNow;a.textContent=actNow||(ship.on?'Sailing':'Action');a.classList.toggle('dim',!actNow)}
  const jl=ship.on?'Fire':'Jump';if(shownJump!==jl){shownJump=jl;j.textContent=jl}}
for(const b of document.querySelectorAll('#xpad button')){const k=b.dataset.x;
  const on=e=>{e.preventDefault();if(k==='jump'&&!K.jump)edge=true;if(k==='act'&&!K.act)actEdge=true;K[k]=true;b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(_){}};
  const off=()=>{K[k]=false;b.classList.remove('on')};
  b.addEventListener('pointerdown',on);for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,off);b.addEventListener('contextmenu',e=>e.preventDefault())}
const KM={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump',KeyM:'jump',KeyE:'act',KeyB:'act'};
const active=e=>!$('hub').hidden&&$('modal').hidden&&!(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName));
addEventListener('keydown',e=>{const k=KM[e.code];if(!k||!active(e))return;e.preventDefault();if(k==='jump'&&document.activeElement&&document.activeElement.tagName==='BUTTON')document.activeElement.blur();if(k==='jump'&&!K.jump)edge=true;if(k==='act'&&!K.act)actEdge=true;K[k]=true});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)K[k]=false});
addEventListener('blur',()=>{for(const k in K)K[k]=false});
A.STATS.dock={HEARTS:MAXH,DAY:GOLD_DAY,FOE,HURT};
A.__explore={me,K,ship,get crabs(){return crabs},get sharks(){return sharks},get pirates(){return pirates},get gulls(){return gulls},get jellies(){return jellies},ALL,applyFoes,KRAKEN,balls,LAND,press(){edge=true},act(){actEdge=true},get hearts(){return hearts},get action(){return actNow},SPOTS,CR,find,step,travel,W3,cam};
})();
