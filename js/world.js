// The mainland behind the dock: Harbour Town, Festival Square, woods, farm, lake, snowy peak, dunes and a fair field,
// plus the festivals that come and go. explore.js owns walking, the camera and the 3D drawing and hands its tools to
// A.makeWorld(T); this file owns the places, the things standing in them, the villagers and the festivals.
(()=>{
const A=Arcade,S=A.S,$=id=>document.getElementById(id);
const X=1600,Z0=-3400,LAKE={x:0,z:-2550,rx:400,rz:290},SQ={x:0,z:-1300,r:350},FIELD={x:1080,z:-1760,r:350};
// Places on the map: tx,tz is where the map takes you
const PLACES=[
  {id:'square',name:'Festival Square',icon:'🎪',tx:0,tz:-1720,has:(x,z)=>Math.hypot(x-SQ.x,z-SQ.z)<SQ.r+20},
  {id:'field',name:'Travelling Fair',icon:'🎠',tx:1080,tz:-2170,has:(x,z)=>Math.hypot(x-FIELD.x,z-FIELD.z)<FIELD.r+20},
  {id:'dock',name:'The Dock',icon:'⚓',tx:0,tz:30,has:(x,z)=>z>=0},
  {id:'town',name:'Harbour Town',icon:'🏠',tx:0,tz:-900,has:(x,z)=>Math.abs(x)<580&&z>-880},
  {id:'woods',name:'Whisper Woods',icon:'🌲',tx:-1080,tz:-1650,has:(x,z)=>x<-600&&z>-1850},
  {id:'farm',name:'Sunny Farm',icon:'🌻',tx:1080,tz:-1200,has:(x,z)=>x>600&&z>-1260},
  {id:'lake',name:'Mirror Lake',icon:'💧',tx:0,tz:-2900,has:(x,z)=>Math.abs(x)<LAKE.rx+60&&Math.abs(z-LAKE.z)<LAKE.rz+50},
  {id:'stones',name:'Stone Circle',icon:'🗿',tx:0,tz:-3350,has:(x,z)=>Math.abs(x)<240&&z<-2960},
  {id:'peak',name:'Snowy Peak',icon:'🏔️',tx:-1080,tz:-3340,has:(x,z)=>x<-540&&z<-1950},
  {id:'dunes',name:'Sunset Dunes',icon:'🌵',tx:1080,tz:-3340,has:(x,z)=>x>540&&z<-2250}];
A.WORLD_PLACES=PLACES.length;
// Festivals share their names, treats and hats with the events in arena.js (A.arenaEvent). ground = paving, sky = colours inside the festival
const FEST={
  winter:{icon:'❄️',name:'Winter Festival',ground:'#dcecf6',ring:'#a9cfe6',sky:['#4d7fb8','#dff0fb'],cloth:['#d8324a','#ffffff'],lights:['#ff5a6e','#ffe48a','#5ccf73','#7fd3ff'],host:'Frosty Nell',mover:'runaway snowmen',deco:['snowman','present','cane','snowman','present','ice'],hats:['ev_winter_0','ev_winter_1','ev_winter_2']},
  spooky:{icon:'🎃',name:'Halloween Festival',ground:'#4a3a5c',ring:'#2e2240',sky:['#140c28','#8a3f6a'],cloth:['#ff8a2a','#2b2140'],lights:['#ff9a3c','#b48cff','#ff9a3c','#8dff7a'],host:'Count Marlow',mover:'cheeky ghosts',deco:['pumpkin','tomb','bare','pumpkin','cauldron','pumpkin','tomb'],hats:['ev_spooky_0','ev_spooky_1','ev_spooky_2']},
  hearts:{icon:'💖',name:'Heart Festival',ground:'#f7c9d9',ring:'#e88fb0',sky:['#e87aa8','#ffe3ec'],cloth:['#ff6fa8','#ffffff'],lights:['#ff6fa8','#ffffff','#ffb3c8','#ff5a6e'],host:'Rosie Valentine',mover:'flying hearts',deco:['heartb','rose','heartb','rose'],hats:['ev_hearts_0','ev_hearts_1','ev_hearts_2']},
  spring:{icon:'🥚',name:'Spring Egg Festival',ground:'#c9ea9a',ring:'#8fc45e',sky:['#7cc7f0','#f2fbd8'],cloth:['#8fd36a','#fff6c0'],lights:['#ffb3c8','#ffe48a','#9be38a','#c58bff'],host:'Bunny Clover',mover:'hopping eggs',deco:['egg','flowers','bunny','egg','flowers'],hats:['ev_spring_0','ev_spring_1','ev_spring_2']},
  summer:{icon:'🌞',name:'Summer Splash',ground:'#f3dc9c',ring:'#5fc8d8',sky:['#2f9fe0','#ffeeb8'],cloth:['#ffc93c','#2a9fd8'],lights:['#ffd34a','#ff8a5a','#5bd0e8','#ffffff'],host:'Sunny Sandoval',mover:'bouncing beach balls',deco:['umbrella','palm','ball','umbrella','castle'],hats:['ev_summer_0','ev_summer_1','ev_summer_2']},
  fair:{icon:'🎡',name:'Harbour Fair',ground:'#e6d3b0',ring:'#c58bff',sky:['#5a4fb8','#ffc9a0'],cloth:['#c8324a','#fff4dc'],lights:['#ffd34a','#c58bff','#ff6fa8','#7fd3ff'],host:'Ringmaster Rory',mover:'loose balloons',deco:['tent','balloons','cart','balloons','tent'],hats:['ev_fair_0','ev_fair_1','ev_fair_2']}};
// The Travelling Fair brings another season's festival to the field and changes every 3 days
const TOUR=['spooky','spring','fair','hearts','summer','winter'],STAY=3;
const dayNo=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const season=()=>A.arenaEvent().id;
const visiting=()=>{const s=season();let i=Math.floor(dayNo()/STAY)+3;if(TOUR[i%6]===s)i++;return TOUR[i%6]},daysLeft=()=>STAY-dayNo()%STAY;
const TREATS=15,FTREATS=8,HUNT_N=8,HUNT_T=45;
const rng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

A.makeWorld=T=>{
const {P,poly,box,shadow,me,cam,ship,CR,burst,pop}=T;
let solids=[],items=[],npcs=[],sites=[],treats=[],built='',say=null,hunt=null,place='',banner=null,amb=null,ambK=0,act=null;
const data=()=>{const w=S.world=S.world||{seen:[]};const d=A.today();if(w.day!==d)Object.assign(w,{day:d,got:[],fgot:[],hunt:[],treat:[]});return w};
const inLake=(x,z,m=0)=>((x-LAKE.x)/(LAKE.rx+m))**2+((z-LAKE.z)/(LAKE.rz+m))**2<1;
const frozen=()=>season()==='winter'||A.theme().id==='snow';
const onBridge=x=>Math.abs(x)<44;
const wet=(x,z)=>!frozen()&&inLake(x,z)&&!onBridge(x);
const icy=(x,z)=>frozen()&&inLake(x,z)&&!onBridge(x);
const onMain=(x,z)=>z<0&&z>Z0&&Math.abs(x)<X;
const PATHS=[[-50,-3360,50,0],[-1300,-1335,-330,-1265],[330,-1335,1115,-1265],[1045,-1440,1115,-1265],[-1080,-2985,1080,-2915],[-1115,-3340,-1045,-2915],[1045,-3340,1115,-2915],[1045,-2915,1115,-2080]];
const onPath=(x,z,m)=>PATHS.some(([a,b,c,d])=>x>a-m&&x<c+m&&z>b-m&&z<d+m);

// ---------- colours: the arcade theme first, then the season ----------
const SKIN={space:'#5b5590',candy:'#f4b6d4',volcano:'#5a4038',snow:'#e9f1f7',jungle:'#4f9a4f'};
const GRASS={winter:'#e6eff6',spooky:'#94823f',hearts:'#86b86a',spring:'#8fce6a',summer:'#7fc25a',fair:'#8bb55e'};
const grass=()=>SKIN[A.theme().id]||GRASS[season()];
const tint=col=>{const k=SKIN[A.theme().id],s=season();return k?A.mix(col,k,.5):s==='winter'?A.mix(col,'#f2f7fb',.6):s==='spooky'?A.mix(col,'#8a6a3a',.3):col};
const LEAF={winter:['#5d8f78','#6b9c86','#4f806a'],spooky:['#d9702a','#c8452a','#e0a03a'],hearts:['#6fae5f','#e58fb0','#7fba6a'],spring:['#f3a9c6','#8fce6a','#ffd3e2'],summer:['#4f9f4a','#5fb055','#459040'],fair:['#5f9f4a','#c89a3a','#7fb055']};

// ---------- drawing helpers ----------
// draw flat art standing at a spot: inside fn, 1 unit = 1 world unit, up is negative y
function up(c,x,y,z,fn){const p=P(x,y,z);if(!p)return;c.save();c.translate(p.x,p.y);c.scale(p.s,p.s);fn(c);c.restore()}
const circ=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()},oval=(c,x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()},rect=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
const tri=(c,a,b,d,e,f,g,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.lineTo(f,g);c.closePath();c.fill()};
const heart=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.5,y-r*.1,x-r*.7,y-r*1.2,x,y-r*.35);c.bezierCurveTo(x+r*.7,y-r*1.2,x+r*1.5,y-r*.1,x,y+r*.9);c.fill()};
const label=(c,txt,x,y,size,f='#fff',st='#0e2f3a')=>{c.font=`400 ${size}px "Lilita One",sans-serif`;c.textAlign='center';c.lineWidth=size/5;c.lineJoin='round';c.strokeStyle=st;c.strokeText(txt,x,y);c.fillStyle=f;c.fillText(txt,x,y)};
// flat shape on the ground, cut off just in front of the camera
function flat(c,pts,col,near){const out=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],ia=a[1]>=near,ib=b[1]>=near;if(ia)out.push(a);if(ia!==ib){const k=(near-a[1])/(b[1]-a[1]);out.push([a[0]+(b[0]-a[0])*k,near])}}
  if(out.length>2)poly(c,out.map(([x,z])=>[x,0,z]),col)}
const quad=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],ring=(o,rx,rz=rx)=>Array.from({length:30},(_,i)=>[o.x+Math.cos(i*Math.PI/15)*rx,o.z+Math.sin(i*Math.PI/15)*rz]);

function ground(c,near,t,far){
  const g=(pts,col)=>flat(c,pts,col,near);
  g(quad(-X,-1850,-600,0),tint('#5d8a4c'));g(quad(600,-1260,X,0),tint('#a5bf62'));g(quad(-X,Z0,-540,-1950),'#f1f6fb');g(quad(540,Z0,X,-2250),tint('#e9cb8c'));
  for(let i=0;i<7;i++)g(quad(700+i*70,-560,740+i*70,-120),tint('#8a6238'));
  g(ring({x:-1080,z:-2650},380,300),'#dfeaf4');g(ring({x:1080,z:-2700},380,260),tint('#f2dba4'));
  for(const [a,b,d,e] of PATHS)g(quad(a,b,d,e),tint('#d9bd8c'));
  for(const z of[-245,-505,-765])g(quad(-560,z-85,560,z),tint('#cdb594'));
  g(ring(LAKE,LAKE.rx+22,LAKE.rz+18),tint('#dcc48c'));
  const ice=frozen();g(ring(LAKE,LAKE.rx,LAKE.rz),ice?'#bfe6f7':season()==='spooky'?'#4a5a7a':'#3f9fc0');
  c.strokeStyle=ice?'#ffffffaa':'#d9f4f266';for(let i=0;i<26;i++){const a=i*2.4,r=.15+(i*37%80)/100,x=LAKE.x+Math.cos(a)*LAKE.rx*r,z=LAKE.z+Math.sin(a)*LAKE.rz*r;if(z<near)continue;const w=ice?0:Math.sin(t*1.5+i)*10,p=P(x-22+w,0,z),q=P(x+22+w,0,z+(ice?26*Math.sin(i):0));if(p&&q){c.lineWidth=Math.max(1,p.s*2);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke()}}
  g(quad(-44,LAKE.z-LAKE.rz-20,44,LAKE.z+LAKE.rz+20),'#9a7049');c.strokeStyle='#6b4a36';for(let z=LAKE.z-LAKE.rz-20;z<LAKE.z+LAKE.rz+20;z+=22){if(z<near)continue;const p=P(-44,0,z),q=P(44,0,z);if(p&&q){c.lineWidth=Math.max(1,p.s*1.5);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke()}}
  for(const s of sites){const F=FEST[s.id];g(ring(s,s.r),F.ring);g(ring(s,s.r-22),F.ground);g(ring({x:s.x,z:s.z+30},120),F.ring);g(ring({x:s.x,z:s.z+30},108),F.ground)}
  // grass tufts and pebbles, so you can feel yourself moving
  const winter=season()==='winter';for(const pass of[0,1]){c.strokeStyle=pass?(winter?'#ffffffcc':'#ffffff55'):'#00000022';c.beginPath();const z1=Math.min(-10,cam.z+1000);
    for(let z=Math.ceil(near/64)*64;z<z1;z+=64){const span=(z-cam.z)*.95+140;for(let x=Math.floor((cam.x-span)/92)*92;x<cam.x+span;x+=92){const h=Math.imul(x*7+z*13|0,0x45d9f3b)>>>0;if((h&1)!==pass)continue;const gx=x+(h>>3)%70,gz=z+(h>>9)%50;if(gz>-6||Math.abs(gx)>X-10||gz<Z0+10||gz<near||onPath(gx,gz,4)||inLake(gx,gz,30)||sites.some(s=>Math.hypot(gx-s.x,gz-s.z)<s.r))continue;
      const p=P(gx,0,gz);if(!p)continue;const k=p.s;c.moveTo(p.x-5*k,p.y-6*k);c.lineTo(p.x,p.y);c.lineTo(p.x+5*k,p.y-7*k)}}c.lineWidth=2;c.stroke()}}

// ---------- things that stand in the world ----------
// add(x,z,w,d,h,draw): something solid. deco(x,z,r,draw): only for looks
const add=(x,z,w,d,h,draw,o={})=>{solids.push({x,z,w,d,h,top:h,skip:1,...o});const it={x,z,w,d,h:o.tall||h,r:Math.max(w,o.r||0),draw};items.push(it);return it};
const deco=(x,z,r,draw,h=0)=>{const it={x,z,w:0,d:0,h,r,draw};items.push(it);return it};
const pine=(s,snow)=>c=>{rect(c,-6*s,-26*s,12*s,26*s,'#6b4a36');const g=['#2f6b52','#377a5e','#3f8a6a'];for(let i=0;i<3;i++){const y=-20-i*36,w=46-i*11;tri(c,-w*s,y*s,w*s,y*s,0,(y-58)*s,g[i]);if(snow)tri(c,-w*.5*s,(y-30)*s,w*.5*s,(y-30)*s,0,(y-59)*s,'#fff')}};
const leafy=(s,col,snow)=>c=>{rect(c,-7*s,-50*s,14*s,50*s,'#7a5232');circ(c,-24*s,-66*s,28*s,A.shade(col,-.15));circ(c,24*s,-66*s,28*s,A.shade(col,-.1));circ(c,0,-88*s,36*s,col);circ(c,-10*s,-98*s,14*s,A.shade(col,.18));if(snow){oval(c,0,-116*s,24*s,9*s,'#fff');oval(c,-28*s,-88*s,14*s,6*s,'#fff');oval(c,28*s,-88*s,14*s,6*s,'#fff')}};
const palm=c=>{c.strokeStyle='#8a5e38';c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(12,-60,0,-120);c.stroke();c.fillStyle='#3f8f4a';for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6;c.beginPath();c.ellipse(Math.cos(a)*30,-122+Math.sin(a)*12+Math.abs(i-3)*3,34,8,a+(i<3?-.3:i>3?.3:0),0,7);c.fill()}circ(c,-4,-114,6,'#5a3a22');circ(c,6,-112,6,'#5a3a22')};
const tree=(x,z,h,fn,w=16)=>add(x,z,w,w,h,(c)=>{shadow(c,x,0,z,34);up(c,x,0,z,fn)},{r:60});
const block=(x,z,w,d,h,col,o={})=>add(x,z,w,d,h,c=>box(c,{x,z,w,d,y0:o.y0||0,top:h,plain:o.plain!==false},col),o);
function lamp(x,z){add(x,z,8,8,120,(c,t)=>{box(c,{x,z,w:6,d:6,top:112,plain:1},'#33415c');const p=P(x,120,z);if(p){circ(c,p.x,p.y,26*p.s,'#ffe48a33');circ(c,p.x,p.y,9*p.s,'#ffe48a')}},{r:30})}
function house(x,z,col,roof,o={}){const w=o.w||190,d=o.d||130,h=o.h||112,rh=o.rh||70,x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;
  add(x,z,w,d,h+rh,(c,t)=>{const s=season(),rc=s==='winter'?A.mix(roof,'#ffffff',.72):A.mix(roof,roof,0),rl=s==='winter'?'#c9d8e4':A.shade(roof,-.3);box(c,{x,z,w,d,top:h,plain:1},col);
    const sl=k=>poly(c,k<0?[[x0-10,h-6,z0-10],[x0-10,h-6,z1+10],[x,h+rh,z1+10],[x,h+rh,z0-10]]:[[x1+10,h-6,z0-10],[x1+10,h-6,z1+10],[x,h+rh,z1+10],[x,h+rh,z0-10]],rc,rl);
    if(cam.x<x){sl(1);sl(-1)}else{sl(-1);sl(1)}poly(c,[[x0,h-1,z0-8],[x1,h-1,z0-8],[x,h+rh-6,z0-8]],A.shade(col,.12),rl);
    up(c,x,0,z0-1,c=>{rect(c,-25,-80,50,80,A.shade(col,-.45));rect(c,-21,-76,42,76,o.door||'#7a4a2c');circ(c,13,-38,3.5,'#ffe48a');for(const k of[-1,1]){rect(c,k*62-20,-78,40,36,'#fff');rect(c,k*62-17,-75,34,30,'#ffdf8a');rect(c,k*62-1.5,-75,3,30,'#fff');if(s==='hearts')heart(c,k*62,-60,9,'#ff6fa8')}
      if(s==='winter'){const L=FEST.winter.lights;for(let i=0;i<13;i++)circ(c,-w/2+6+i*(w-12)/12,-h+4+Math.sin(i*1.6)*4,3.6,(Math.floor(t*2)+i)%4?L[i%4]:'#ffffff');circ(c,0,-52,11,'#2f7a4a');circ(c,0,-52,5,o.door||'#7a4a2c');circ(c,0,-41,3,'#e8324a')}
      if(s==='spooky')for(const k of[-1,1]){oval(c,k*38,-10,13,10,'#ff8a2a');rect(c,k*38-2,-23,4,5,'#4f7a3a')}
      if(o.sign){c.font='400 24px "Lilita One",sans-serif';const tw=Math.max(110,c.measureText(o.sign).width+24);c.fillStyle='#0e2f3a';c.beginPath();c.roundRect(-tw/2,-124,tw,34,9);c.fill();c.fillStyle='#ffe48a';c.textAlign='center';c.fillText(o.sign,0,-99);c.font='30px sans-serif';c.fillText(o.icon,0,-134)}})},{r:w,tall:h+rh});
  if(o.go)doors.push({x,z:z0,go:o.go})}
let doors=[];
const press=id=>()=>{const b=$(id);if(b)b.click()};

// ---------- festivals ----------
const ART={
  snowman:[34,34,70,()=>c=>{circ(c,0,-20,23,'#fff');circ(c,0,-50,17,'#fff');circ(c,0,-74,13,'#fff');rect(c,-13,-90,26,5,'#22303a');rect(c,-9,-106,18,17,'#22303a');rect(c,-15,-65,30,6,'#e8324a');circ(c,-5,-77,2,'#111');circ(c,5,-77,2,'#111');tri(c,0,-75,0,-70,14,-71,'#ff8a2a');for(const y of[-54,-46,-24])circ(c,0,y,2.2,'#22303a')}],
  cane:[14,14,90,()=>c=>{c.lineCap='butt';for(const [w,col,dash] of[[13,'#fff',[]],[13,'#e8324a',[12,12]]]){c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.beginPath();c.moveTo(0,0);c.lineTo(0,-74);c.arc(18,-74,18,Math.PI,0);c.lineTo(36,-64);c.stroke()}c.setLineDash([])}],
  ice:[44,34,80,()=>(c,t)=>{c.fillStyle='#a8e0f8cc';c.beginPath();c.moveTo(-26,0);c.lineTo(-18,-60);c.lineTo(-4,-46);c.lineTo(4,-92);c.lineTo(15,-52);c.lineTo(26,0);c.fill();c.fillStyle='#ffffff99';c.beginPath();c.moveTo(-6,-10);c.lineTo(4,-84);c.lineTo(7,-12);c.fill();circ(c,10,-50-Math.sin(t*3)*3,2.5,'#fff')}],
  pumpkin:[52,44,46,r=>{const k=.8+r()*.6;return(c,t)=>{c.scale(k,k);oval(c,-16,-22,18,22,'#e0701c');oval(c,16,-22,18,22,'#e0701c');oval(c,0,-23,17,24,'#ff8a2a');rect(c,-4,-56,8,13,'#4f7a3a');const g=.75+.25*Math.sin(t*5+k*9);c.fillStyle=`rgba(255,${Math.round(200+40*g)},90,1)`;tri(c,-15,-24,-5,-24,-10,-34,c.fillStyle);tri(c,15,-24,5,-24,10,-34,c.fillStyle);c.beginPath();c.moveTo(-18,-18);c.lineTo(-9,-13);c.lineTo(-5,-17);c.lineTo(0,-12);c.lineTo(5,-17);c.lineTo(9,-13);c.lineTo(18,-18);c.quadraticCurveTo(0,2,-18,-18);c.fill()}}],
  tomb:[40,16,56,r=>{const w=['BOO','RIP','ZZZ','EEK'][Math.floor(r()*4)];return c=>{c.fillStyle='#8c90a4';c.beginPath();c.roundRect(-22,-60,44,60,[22,22,0,0]);c.fill();c.fillStyle='#6f7388';c.beginPath();c.roundRect(-22,-60,8,60,[22,0,0,0]);c.fill();c.fillStyle='#3a3a52';c.font='400 15px "Lilita One",sans-serif';c.textAlign='center';c.fillText(w,2,-32);oval(c,-14,0,12,5,'#5a7a44')}}],
  bare:[16,16,130,()=>c=>{c.strokeStyle='#2a1f33';c.lineCap='round';const br=(x,y,a,l,w)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();if(w>2.5){br(x2,y2,a-.55,l*.68,w*.62);br(x2,y2,a+.5,l*.7,w*.62)}};br(0,0,-1.6,50,12)}],
  cauldron:[54,44,40,()=>(c,t)=>{oval(c,0,-20,28,22,'#2a2a38');oval(c,0,-38,27,8,'#1a1a26');oval(c,0,-38,22,6,'#7dff6a');for(let i=0;i<5;i++){const k=(t*.6+i*.2)%1;circ(c,-14+i*7,-40-k*42,5*(1-k)+1,'#9dff8a')}tri(c,-18,2,-6,2,-12,-10,'#ff9a3c');tri(c,18,2,6,2,12,-10,'#ff9a3c')}],
  heartb:[10,10,20,r=>{const col=['#ff5a8a','#ff8fb8','#e8324a'][Math.floor(r()*3)],ph=r()*6;return(c,t)=>{const s=Math.sin(t*1.4+ph)*6;c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-6,-40,s,-84);c.stroke();heart(c,s,-108,27,col);oval(c,s-10,-118,6,4,'#ffffff99')}}],
  rose:[46,34,34,()=>c=>{circ(c,-14,-16,17,'#3f8a4a');circ(c,14,-16,17,'#3f8a4a');circ(c,0,-26,18,'#4a9a55');for(const [x,y] of[[-18,-20],[-4,-34],[12,-26],[20,-12],[-8,-14],[5,-12]]){circ(c,x,y,5.5,'#e8324a');circ(c,x,y,2.5,'#ff8fa8')}}],
  egg:[36,30,50,r=>{const h=Math.floor(r()*360);return c=>{c.fillStyle=`hsl(${h} 75% 74%)`;c.beginPath();c.ellipse(0,-30,22,31,0,0,7);c.fill();c.save();c.clip();rect(c,-30,-40,60,9,`hsl(${(h+140)%360} 80% 65%)`);for(let i=-2;i<3;i++)circ(c,i*11,-20,4,'#fff');for(let i=-2;i<3;i++)tri(c,i*12-6,-46,i*12+6,-46,i*12,-56,'#fff8');c.restore()}}],
  flowers:[0,0,0,r=>{const L=Array.from({length:12},()=>[r()*90-45,-r()*20,['#ff6fa8','#ffd34a','#c58bff','#ffffff','#ff8a5a'][Math.floor(r()*5)]]);return(c,t)=>{for(const [x,y,col] of L){c.strokeStyle='#4f9a4a';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(t+x)*2,y-20);c.stroke();for(let i=0;i<5;i++)circ(c,x+Math.cos(i*1.257)*5,y-22+Math.sin(i*1.257)*5,4,col);circ(c,x,y-22,3,'#ffb52a')}}}],
  bunny:[0,0,0,r=>{const ph=r()*6;return(c,t)=>{c.translate(Math.sin(t*.5+ph)*50,-Math.abs(Math.sin(t*4+ph))*16);oval(c,0,-16,17,15,'#fff');circ(c,8,-34,12,'#fff');for(const k of[3,12]){oval(c,k,-56,4.5,15,'#fff');oval(c,k,-55,2,10,'#ffb3c8')}circ(c,12,-36,2,'#111');circ(c,18,-32,2,'#ff8fb8');circ(c,-16,-14,6,'#ffe3ec')}}],
  umbrella:[12,12,90,r=>{const col=['#e8324a','#2a9fd8','#ff8a2a'][Math.floor(r()*3)];return c=>{rect(c,28,-7,48,7,'#7fd3ff');rect(c,-2.5,-100,5,100,'#fff');for(let i=0;i<6;i++){c.fillStyle=i%2?'#fff':col;c.beginPath();c.moveTo(0,-112);c.arc(0,-84,56,Math.PI+i*Math.PI/6,Math.PI+(i+1)*Math.PI/6);c.closePath();c.fill()}}}],
  palm:[14,14,120,()=>palm],
  ball:[34,30,32,()=>c=>{['#fff','#e8324a','#fff','#2a9fd8','#fff','#ffc93c'].forEach((q,i)=>{c.fillStyle=q;c.beginPath();c.moveTo(0,-19);c.arc(0,-19,19,i*1.047,(i+1)*1.047);c.closePath();c.fill()});circ(c,0,-19,4,'#fff')}],
  castle:[76,50,46,()=>c=>{rect(c,-36,-32,72,32,'#e0b868');for(const x of[-36,0,36]){rect(c,x-12,-54,24,54,'#ebc67a');tri(c,x-14,-54,x+14,-54,x,-74,'#d8a850')}rect(c,-1,-92,2,20,'#8a5a32');tri(c,1,-92,1,-80,16,-86,'#e8324a');c.fillStyle='#8a6a3a';c.beginPath();c.arc(0,-8,9,Math.PI,0);c.fill();rect(c,-9,-8,18,8,'#8a6a3a')}],
  tent:[96,70,120,r=>{const col=['#e8324a','#2f6fd0','#8a4fd0'][Math.floor(r()*3)];return(c,t)=>{for(let i=0;i<6;i++){rect(c,-48+i*16,-64,16.5,64,i%2?'#fff4dc':col);tri(c,-54+i*18,-62,-36+i*18,-62,0,-122,i%2?'#fff4dc':col)}tri(c,-15,0,15,0,0,-46,'#3a1f3a');rect(c,-1.5,-146,3,26,'#6b4a36');tri(c,1,-146,1,-132,22+Math.sin(t*4)*3,-139,'#ffd34a')}}],
  balloons:[10,10,20,r=>{const ph=r()*6;return(c,t)=>{['#e8324a','#ffd34a','#5bc0ff','#7ee08a','#c58bff'].forEach((q,i)=>{const x=(i-2)*17+Math.sin(t*1.3+ph+i)*4,y=-100-(i%2)*24;c.strokeStyle='#ffffffaa';c.lineWidth=1.5;c.beginPath();c.moveTo(0,-8);c.lineTo(x,y);c.stroke();oval(c,x,y-14,14,18,q);oval(c,x-5,y-20,3,5,'#ffffff88')});rect(c,-7,-12,14,12,'#8a5a32')}}],
  cart:[74,40,70,()=>c=>{for(let i=0;i<5;i++)rect(c,-35+i*14,-46,14.5,38,i%2?'#fff':'#e8324a');circ(c,-22,-7,9,'#5a3a22');circ(c,22,-7,9,'#5a3a22');rect(c,-30,-84,60,38,'#fff7d8aa');for(let i=0;i<16;i++)circ(c,-24+i%8*7,-50-Math.floor(i/8)*7-(i%3)*3,5,'#fff2b0');rect(c,-36,-94,72,11,'#ffc93c')}]};
const present=(x,z,r)=>{const k=26+Math.floor(r()*3)*12,cols=[['#d8324a','#ffe48a'],['#2f7a4a','#ffffff'],['#3a6fd0','#ffd34a'],['#8a4fd0','#ffb3c8']][Math.floor(r()*4)];
  add(x,z,k+14,k+10,k,c=>{box(c,{x,z,w:k+14,d:k+10,top:k,plain:1},cols[0]);const z0=z-(k+10)/2,z1=z+(k+10)/2;poly(c,[[x-4,0,z0],[x+4,0,z0],[x+4,k,z0],[x-4,k,z0]],cols[1]);poly(c,[[x-4,k,z0],[x+4,k,z0],[x+4,k,z1],[x-4,k,z1]],cols[1]);up(c,x,k,z,c=>{oval(c,-7,-5,8,5,cols[1]);oval(c,7,-5,8,5,cols[1])})})};
// the big thing in the middle of each festival
const LAND={
  winter:(x,z)=>add(x,z,70,60,330,(c,t)=>{shadow(c,x,0,z,120);up(c,x,0,z,c=>{rect(c,-14,-46,28,46,'#6b4a36');for(let i=0;i<5;i++){const y=-34-i*56,w=112-i*20;tri(c,-w,y,w,y,0,y-108,['#1f6b48','#25795a','#2b8763','#329470','#3aa27c'][i]);oval(c,-w*.62,y-3,w*.2,6,'#fff');oval(c,w*.5,y-3,w*.24,6,'#fff')}
      const L=FEST.winter.lights;for(let i=0;i<34;i++){const row=i%6,y=-46-row*48-(i%2)*9,w=(98-row*16),bx=Math.sin(i*2.7)*w*.8;circ(c,bx,y,6,L[i%4]);if((Math.floor(t*2)+i)%3===0)circ(c,bx,y,11,L[i%4]+'55')}
      const s=20+Math.sin(t*3)*2;c.fillStyle='#ffe48a';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?s*.45:s;c.lineTo(Math.cos(a)*r,-372+Math.sin(a)*r)}c.fill()})},{r:140}),
  spooky:(x,z)=>add(x,z,230,120,250,(c,t)=>{shadow(c,x,0,z,130);box(c,{x,z,w:230,d:120,top:130,plain:1},'#4b3a68');box(c,{x:x+70,z:z-10,w:70,d:70,y0:0,top:200,plain:1},'#57447a');
      up(c,x,0,z-62,c=>{tri(c,-128,-126,40,-126,-48,-216,'#241a36');tri(c,28,-196,112,-196,74,-286,'#241a36');rect(c,-26,-74,52,74,'#1a1226');c.fillStyle='#2f2148';c.beginPath();c.arc(0,-74,26,Math.PI,0);c.fill();const on=k=>Math.sin(t*2.3+k*4)>-.75?'#ffd34a':'#3a2b52';for(const [wx,wy,k] of[[-80,-84,1],[-80,-34,2],[70,-150,3],[70,-88,4]]){rect(c,wx-15,wy-17,30,34,'#241a36');rect(c,wx-12,wy-14,24,28,on(k));rect(c,wx-1,wy-14,2,28,'#241a36');rect(c,wx-12,wy-1,24,2,'#241a36')}
        label(c,'Haunted House',-30,-104,22,'#8dff7a','#140c28')});
      for(let i=0;i<4;i++){const a=t*.7+i*1.57;up(c,x+Math.cos(a)*150,150+Math.sin(t*2+i)*24,z-70,ghost(t+i,.8))}},{r:180}),
  hearts:(x,z)=>add(x,z,130,100,40,(c,t)=>{shadow(c,x,0,z,90);box(c,{x,z,w:130,d:100,top:26,plain:1},'#fff0f4');poly(c,[[x-55,27,z-42],[x+55,27,z-42],[x+55,27,z+42],[x-55,27,z+42]],'#8fd8f0');up(c,x,26,z,c=>{rect(c,-9,-110,18,110,'#ffd6e2');for(let i=0;i<14;i++){const k=(t*.8+i/14)%1,d=i%2?1:-1;circ(c,d*(12+k*46),-120+k*k*120-Math.sin(k*3)*30,4,'#bfeaff')}const s=62+Math.sin(t*4)*4;heart(c,0,-190,s,'#e8325f');heart(c,0,-190,s*.78,'#ff6fa8');oval(c,-24,-214,13,8,'#ffffff99')})},{r:120,tall:240}),
  spring:(x,z)=>add(x,z,120,90,240,(c,t)=>{shadow(c,x,0,z,90);up(c,x,0,z,c=>{c.fillStyle='#ffe9a8';c.beginPath();c.ellipse(0,-125,88,126,0,0,7);c.fill();c.save();c.clip();const b=['#ff9fc4','#8fd8f0','#b8e986','#c9a4f5'];b.forEach((q,i)=>{c.strokeStyle=q;c.lineWidth=20;c.beginPath();for(let k=-10;k<=10;k++)c.lineTo(k*10,-46-i*50+(k%2?12:-12));c.stroke()});for(let i=0;i<9;i++)circ(c,-80+i*20,-72-(i%2)*100,8,'#fff');oval(c,-40,-185,16,30,'#ffffff77');c.restore();for(let i=0;i<9;i++)tri(c,-96+i*22,0,-76+i*22,0,-86+i*22,-26,'#5fae4a')})},{r:120}),
  summer:(x,z)=>{add(x,z,210,120,90,(c)=>{shadow(c,x,0,z,130);box(c,{x,z,w:210,d:120,top:90,plain:1},'#e2ba6c');for(const [dx,dz] of[[82,40],[-82,40]])box(c,{x:x+dx,z:z+dz,w:56,d:50,y0:0,top:170,plain:1},'#ecc77c');box(c,{x,z:z+20,w:70,d:60,y0:90,top:210,plain:1},'#e8c074');
      up(c,x,0,z-61,c=>{c.fillStyle='#7a5a30';c.beginPath();c.arc(0,-34,24,Math.PI,0);c.fill();rect(c,-24,-34,48,34,'#7a5a30');for(let i=0;i<7;i++)rect(c,-101+i*31,-106,18,18,'#ecc77c');for(const k of[-62,62]){circ(c,k,-48,9,'#ff9f7a');circ(c,k,-48,4,'#fff0d8')}});
      for(const [dx,h,q] of[[-82,170,'#e8324a'],[82,170,'#2a9fd8'],[0,210,'#ffffff']])up(c,x+dx,h,z+20,c=>{rect(c,-2,-46,4,46,'#6b4a36');tri(c,2,-46,2,-22,36,-34,q)})},{r:150,tall:220})},
  fair:(x,z)=>add(x,z,120,40,60,(c,t)=>{shadow(c,x,0,z,110);up(c,x,0,z,c=>{const R=128,cy=-172;c.strokeStyle='#8a5fc0';c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(-62,0);c.lineTo(0,cy);c.lineTo(62,0);c.stroke();c.strokeStyle='#ffd34a';c.lineWidth=7;c.beginPath();c.arc(0,cy,R,0,7);c.stroke();c.strokeStyle='#ffffffcc';c.lineWidth=3;c.beginPath();c.arc(0,cy,R*.7,0,7);c.stroke();
      for(let i=0;i<10;i++){const a=t*.35+i*Math.PI/5,gx=Math.cos(a)*R,gy=cy+Math.sin(a)*R;c.strokeStyle='#ffffffaa';c.lineWidth=3;c.beginPath();c.moveTo(0,cy);c.lineTo(gx,gy);c.stroke()}
      for(let i=0;i<10;i++){const a=t*.35+i*Math.PI/5,gx=Math.cos(a)*R,gy=cy+Math.sin(a)*R,q=['#e8324a','#2a9fd8','#5ccf73','#ff8a2a','#c58bff'][i%5];c.fillStyle=q;c.beginPath();c.roundRect(gx-15,gy+4,30,22,7);c.fill();c.beginPath();c.arc(gx,gy+2,17,Math.PI,0);c.fill();if((Math.floor(t*3)+i)%2)circ(c,gx,gy,5,'#fff7c0')}circ(c,0,cy,14,'#ffd34a')})},{r:150,tall:310})};
function ghost(t,k=1){return c=>{c.scale(k,k);const w=Math.sin(t*5)*3;c.fillStyle='#ffffffdd';c.beginPath();c.moveTo(-20,0);c.lineTo(-20,-34);c.arc(0,-34,20,Math.PI,0);c.lineTo(20,0);for(let i=0;i<4;i++)c.quadraticCurveTo(15-i*10+w*.4,-10+(i%2)*4,10-i*10,0);c.fill();oval(c,-7,-36,3.4,5,'#2b2140');oval(c,7,-36,3.4,5,'#2b2140');oval(c,0,-24,4,5,'#2b2140')}}
// what you chase in the festival game, and the treat lying around town
const MOVER={winter:t=>c=>{c.scale(.75,.75);ART.snowman[3]()(c)},spooky:t=>c=>{c.translate(0,-10);ghost(t)(c)},hearts:t=>c=>{heart(c,0,-40+Math.sin(t*5)*5,20,'#ff4f8a');for(const k of[-1,1])oval(c,k*30,-46+Math.sin(t*12)*5,13,6,'#fff')},spring:t=>c=>{c.translate(0,-Math.abs(Math.sin(t*7))*18);ART.egg[3](()=>.6)(c)},summer:t=>c=>{c.translate(0,-Math.abs(Math.sin(t*6))*26);ART.ball[3]()(c)},fair:t=>c=>{oval(c,Math.sin(t*3)*4,-52,18,23,'#e8324a');oval(c,Math.sin(t*3)*4-6,-60,4,7,'#ffffff99');c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(0,-29);c.lineTo(0,0);c.stroke()}};
const TREAT={winter:c=>{c.strokeStyle='#fff';c.lineWidth=4;c.lineCap='round';for(let i=0;i<3;i++){const a=i*Math.PI/3;c.beginPath();c.moveTo(Math.cos(a)*15,Math.sin(a)*15);c.lineTo(-Math.cos(a)*15,-Math.sin(a)*15);c.stroke()}c.strokeStyle='#3fa8e0';c.lineWidth=2;for(let i=0;i<3;i++){const a=i*Math.PI/3;c.beginPath();c.moveTo(Math.cos(a)*14,Math.sin(a)*14);c.lineTo(-Math.cos(a)*14,-Math.sin(a)*14);c.stroke()}},
  spooky:c=>{tri(c,-22,-8,-22,8,-8,0,'#ffd34a');tri(c,22,-8,22,8,8,0,'#ffd34a');circ(c,0,0,11,'#ff8a2a');rect(c,-3,-11,5,22,'#8a4fd0')},hearts:c=>heart(c,0,0,13,'#ff4f8a'),spring:c=>{oval(c,0,0,10,14,'#c58bff');rect(c,-9,-3,18,5,'#ffe48a')},
  summer:c=>{c.fillStyle='#ffb38a';c.beginPath();c.moveTo(0,12);for(let i=0;i<=8;i++){const a=Math.PI+i*Math.PI/8;c.lineTo(Math.cos(a)*15,Math.sin(a)*14)}c.fill();c.strokeStyle='#e07a50';c.lineWidth=1.5;for(let i=-2;i<3;i++){c.beginPath();c.moveTo(0,10);c.lineTo(i*6,-10);c.stroke()}},fair:c=>{c.fillStyle='#ffd34a';c.beginPath();c.roundRect(-16,-9,32,18,4);c.fill();c.strokeStyle='#c8324a';c.lineWidth=2;c.strokeRect(-11,-5,22,10)}};

function buildSite(s){const F=FEST[s.id],r=rng(s.id.length*977+s.x*3+7),cx=s.x,cz=s.z,R=s.r;LAND[s.id](cx,cz+30);
  // gate with a banner, facing the way you walk in
  for(const k of[-1,1])add(cx+k*110,cz-R+12,16,16,190,(c,t)=>box(c,{x:cx+k*110,z:cz-R+12,w:14,d:14,top:190,plain:1},F.cloth[0]==='#ffc93c'?'#2a9fd8':F.cloth[0]),{r:20});
  deco(cx,cz-R+11,190,(c,t)=>up(c,cx,150,cz-R+4,c=>{c.fillStyle='#0e2f3a';c.beginPath();c.roundRect(-128,-52,256,54,14);c.fill();c.strokeStyle=F.lights[0];c.lineWidth=5;c.stroke();const nm=F.name;label(c,nm,0,-16,nm.length>16?23:27,'#ffe48a');for(let i=0;i<13;i++){tri(c,-126+i*20,2,-108+i*20,2,-117+i*20,22,F.cloth[i%2]);if((Math.floor(t*3)+i)%2)circ(c,-120+i*20,-52,5,F.lights[i%4])}}),190);
  // poles with strings of lights
  const poles=[];for(let i=0;i<14;i++){const a=-Math.PI/2+(i+.5)*Math.PI*2/14;const x=cx+Math.cos(a)*(R-14),z=cz+Math.sin(a)*(R-14);if(Math.abs(x-cx)<100||(Math.abs(z-cz)<60))poles.push(null);else poles.push([x,z])}
  poles.forEach((p,i)=>{if(!p)return;const q=poles[(i+1)%14];add(p[0],p[1],8,8,130,(c,t)=>{box(c,{x:p[0],z:p[1],w:6,d:6,top:130,plain:1},'#5a4636');if(q)for(let k=0;k<=8;k++){const u=k/8,l=P(p[0]+(q[0]-p[0])*u,128-Math.sin(u*Math.PI)*34,p[1]+(q[1]-p[1])*u);if(l){const col=F.lights[(k+i)%4],on=(Math.floor(t*2)+k)%3;circ(c,l.x,l.y,(on?4.5:6)*l.s,col);if(!on)circ(c,l.x,l.y,12*l.s,col+'44')}}},{r:150})});
  // stalls: the first sells the hats, the second hands out a treat once a day
  const st=[[-215,-90,'hats','Hats'],[215,-90,'treat','Free treat'],[-235,70,'','Games'],[235,70,'','Snacks'],[-130,215,'','Toys'],[130,215,'','Drinks']];
  for(const [dx,dz,kind,nm] of st){const x=cx+dx,z=cz+dz;add(x,z,120,54,132,(c,t)=>{shadow(c,x,0,z,70);box(c,{x,z,w:120,d:50,top:46,plain:1},'#a8764a');for(const k of[-1,1])box(c,{x:x+k*55,z:z-20,w:6,d:6,y0:46,top:118,plain:1},'#7a5232');
      up(c,x,46,z-14,c=>{for(let i=0;i<5;i++)if(kind==='hats')tri(c,-46+i*20,0,-28+i*20,0,-37+i*20,-24,F.lights[i%4]);else{c.save();c.translate(-38+i*19,-13);c.scale(.75,.75);TREAT[s.id](c);c.restore()}});
      const n=8;for(let i=0;i<n;i++){const a=x-66+i*132/n,b=a+132/n;poly(c,[[a,112,z-36],[b,112,z-36],[b,140,z+26],[a,140,z+26]],F.cloth[i%2])}
      up(c,x,116,z-37,c=>{for(let i=0;i<n;i++)circ(c,-66+(i+.5)*132/n,0,8.2,F.cloth[i%2]);label(c,nm,0,34,20,kind?'#ffe48a':'#fff')})},{r:80});if(kind)stalls.push({x,z:z-27,kind,site:s})}
  // scattered decorations, away from the middle, the stalls and the way in
  let n=0;for(let i=0;i<400&&n<(s.main?20:16);i++){const a=r()*7,d=70+r()*(R-110),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if((Math.abs(x-cx)<80&&z<cz-20)||Math.abs(x-cx)<60||st.some(q=>Math.abs(cx+q[0]-x)<105&&Math.abs(cz+q[1]-z)<85)||Math.hypot(x-cx,z-cz-30)<175||!clear(x,z,34))continue;
    const k=F.deco[n%F.deco.length];n++;if(k==='present'){present(x,z,r);continue}const [w,dd,h,mk]=ART[k],draw=mk(r),f=(c,t)=>{shadow(c,x,0,z,28);up(c,x,0,z,c=>draw(c,t))};if(w)add(x,z,w,dd,h,f,{r:70});else deco(x,z,110,f)}
  const looks=['#e8602c','#5b7fd1','#7b9e62','#c46a8a','#ffc93c','#2a9d8f'];
  npc(F.host,cx+75,cz-R+95,{body:F.cloth[0],hat:F.hats[2],face:'smile'},null,{host:s,still:1});
  ['Skye','Tess','Moss','Ollie','Luna'].forEach((nm,i)=>npc(s.main?nm:['Dash','Gus','Wren','Pearl','Rory'][i],cx+[-90,95,-160,165,40][i],cz+[-190,-160,-10,0,150][i]-(i===4?0:0),{body:looks[(i+(s.main?0:3))%6],hat:F.hats[i%3],face:['smile','plain','freckles','wink','glasses'][i]},LINES[s.id]))}
let stalls=[];
const LINES={winter:['Have you tried skating on Mirror Lake? It is frozen solid!','That tree is taller than a pirate ship.','Snowflakes are hidden all over the map. I found one in the woods!','I made that snowman. His name is Bob.'],
  spooky:['Did you hear that? Something said BOO behind the pumpkins.','I am not scared of the Haunted House. You go first.','Those ghosts are only playing. Try to catch them!','Best costume here? Yours, of course.'],
  hearts:['I made a card for everybody in town!','That heart fountain never stops beating.','Being kind is free. Hats cost a little more.'],
  spring:['Somebody painted that giant egg with a very big brush.','The bunnies hop faster than I can run.','Look behind the trees for eggs!'],
  summer:['Last one in the water is a soggy crab!','I built that sandcastle. Well, I helped. A bit.','Remember your sun hat!'],
  fair:['You can see the kraken from the top of the wheel!','One popcorn, two popcorn, oops, all the popcorn.','Those balloons keep getting away.']};

const free=(x,z,m)=>Math.abs(x)<X-30&&z<-40&&z>Z0+30&&!onPath(x,z,m)&&!inLake(x,z,m+20)&&Math.hypot(x-SQ.x,z-SQ.z)>SQ.r+m+10&&Math.hypot(x-FIELD.x,z-FIELD.z)>FIELD.r+m+10&&clear(x,z,m);
const clear=(x,z,m)=>!solids.some(b=>Math.abs(x-b.x)<b.w/2+m&&Math.abs(z-b.z)<b.d/2+m);
function npc(name,x,z,look,lines,o={}){npcs.push({name,x,z,hx:x,hz:z,look:{pet:'none',...look},lines,face:1,t:Math.random()*3,wx:0,wz:0,n:0,...o})}

function build(){solids=[];items=[];npcs=[];doors=[];stalls=[];const s=season(),r=rng(4242),leaf=LEAF[s],snow=s==='winter';
  sites=[{...SQ,id:s,main:1},{...FIELD,id:visiting(),main:0}];
  // Harbour Town: doors that open the real screens, then the neighbours
  house(-190,-700,'#e9b872','#c8553d',{sign:'Shop',icon:'🛍️',go:press('shopgo')});house(190,-700,'#8fc1b5','#2f5f7a',{sign:'My home',icon:'🏠',go:press('homego')});
  house(-190,-440,'#b7a3d6','#5a3f8a',{sign:'Arena',icon:'⚔️',go:()=>A.openXS('arena')});house(190,-440,'#f0a08a','#8a2f4a',{sign:'Game Hall',icon:'🎲',go:press('rnd')});
  house(-190,-180,'#f2d98a','#a86a2a',{sign:'Trophies',icon:'🏆',go:press('trogo')});house(190,-180,'#a9d08a','#3f7a4a',{sign:'Pets',icon:'🐾',go:()=>A.openXS('pets')});
  [[-440,-700,'#dfe6ea','#4a6a8a'],[440,-700,'#f3c6b0','#9a4a3a'],[-440,-440,'#cfe0b0','#5a7a3a'],[440,-440,'#d9c2e8','#6a4a8a'],[-440,-180,'#f4e3c0','#b0603a'],[440,-180,'#b8d8e8','#3a5a7a']].forEach(h=>house(...h));
  for(const z of[-60,-320,-580,-850])for(const k of[-1,1])lamp(k*66,z);for(const z of[-1900,-2140,-3020,-3250])for(const k of[-1,1])lamp(k*66,z);
  // Sunny Farm: barn, windmill, hay bales to climb, crops, fences
  house(1380,-300,'#b8443a','#6a2a26',{w:240,d:170,h:140,rh:90,door:'#f4f1e8'});
  add(1420,-820,90,90,230,(c,t)=>{shadow(c,1420,0,-820,80);box(c,{x:1420,z:-820,w:90,d:90,top:200,plain:1},'#f4ead2');up(c,1420,200,-866,c=>{tri(c,-58,4,58,4,0,-56,'#8a4a32');c.save();c.translate(0,-10);c.rotate(t*.6);for(let i=0;i<4;i++){c.rotate(Math.PI/2);rect(c,-3,-112,6,112,'#6b4a36');rect(c,3,-108,24,84,'#fff9ea')}c.restore();circ(c,0,-10,9,'#6b4a36')});up(c,1420,0,-866,c=>{rect(c,-18,-66,36,66,'#7a4a2c')})},{r:140,tall:320});
  for(const [x,z,h] of[[820,-820,40],[880,-820,40],[850,-820,80],[1180,-720,40],[1240,-680,40],[1210,-600,40],[760,-1130,40]])block(x,z,56,h>40?40:52,h,'#e2b84a',{plain:false,y0:h>40?40:0});
  for(let i=0;i<7;i++)for(let k=0;k<8;k++){const x=720+i*70,z=-540+k*56,v=i%3;deco(x,z,24,c=>up(c,x,0,z,c=>{if(snow){circ(c,0,-8,12,'#fff');rect(c,-1.5,-24,3,18,'#6a8a4a')}else if(v===0){rect(c,-2.5,-66,5,66,'#4f8a3a');for(let j=0;j<9;j++)circ(c,Math.cos(j*.7)*14,-70+Math.sin(j*.7)*14,6,'#ffd34a');circ(c,0,-70,9,'#6b4a26')}else if(v===1){circ(c,0,-11,15,'#6fae5a');circ(c,0,-13,9,'#9ad07a')}else{tri(c,-10,0,10,0,0,-32,'#5fa04a');circ(c,-5,-11,4,'#e8324a');circ(c,6,-7,4,'#e8324a')}}))}
  for(let i=0;i<13;i++){const x=660+i*72;if(Math.abs(x-1080)<70)continue;add(x,-1225,66,6,34,c=>{for(const k of[-30,30])box(c,{x:x+k,z:-1225,w:6,d:6,top:36,plain:1},'#c9a06a');for(const y of[14,26])box(c,{x,z:-1225,w:68,d:4,y0:y,top:y+5,plain:1},'#d9b27a')},{r:50})}
  // Snowy Peak: ice blocks that climb up to a flag, an igloo
  [[-1240,-2800,90,80,40],[-1160,-2730,90,80,82],[-1070,-2690,90,80,124],[-980,-2660,90,80,166],[-1080,-2580,170,110,206]].forEach(([x,z,w,d,h],i)=>block(x,z,w,d,h,i%2?'#cfe6f4':'#b9d9ee'));
  deco(-1080,-2600,50,(c,t)=>up(c,-1080,206,-2570,c=>{rect(c,-3,-90,6,90,'#6b4a36');tri(c,3,-90,3,-52,58+Math.sin(t*4)*5,-71,'#e8324a')}),300);
  add(-820,-3150,150,110,80,c=>{shadow(c,-820,0,-3150,90);up(c,-820,0,-3150,c=>{c.fillStyle='#e6f1f9';c.beginPath();c.arc(0,-4,84,Math.PI,0);c.fill();c.strokeStyle='#b4cfe0';c.lineWidth=2.5;for(const y of[-26,-50,-72]){const w=Math.sqrt(84*84-(y+4)**2);c.beginPath();c.moveTo(-w,y);c.lineTo(w,y);c.stroke()}c.fillStyle='#cfe2ee';c.beginPath();c.arc(0,-2,36,Math.PI,0);c.fill();c.fillStyle='#2c4a60';c.beginPath();c.arc(0,-2,25,Math.PI,0);c.fill()})},{r:100});
  // Sunset Dunes: a step pyramid you can climb
  for(let i=0;i<5;i++)block(1080,-2690+i*10,340-i*68,250-i*46,40*(i+1),i%2?'#e2bd76':'#d9b068',{y0:40*i});
  for(const [x,z] of[[800,-2480],[1350,-2420],[720,-2800],[1480,-2750],[900,-3080],[1300,-3050],[1450,-3250],[700,-3250]])add(x,z,20,20,100,c=>{shadow(c,x,0,z,26);up(c,x,0,z,c=>{c.strokeStyle='#4f8f52';c.lineCap='round';c.lineWidth=20;c.beginPath();c.moveTo(0,-8);c.lineTo(0,-92);c.stroke();c.lineWidth=13;c.beginPath();c.moveTo(0,-38);c.lineTo(-28,-38);c.lineTo(-28,-64);c.moveTo(0,-50);c.lineTo(27,-50);c.lineTo(27,-78);c.stroke();circ(c,0,-104,6,'#ff7fae')})},{r:40});
  // Stone Circle
  for(let i=0;i<9;i++){const a=i*Math.PI*2/9+.35,x=Math.cos(a)*165,z=-3150+Math.sin(a)*140;if(Math.abs(x)<62)continue;block(x,z,44,30,90+(i*37)%50,'#8f98a3')}
  // Whisper Woods: logs and boulders to hop on
  for(const [x,z,w,h] of[[-900,-600,70,42],[-850,-560,54,84],[-1300,-900,80,42],[-1240,-420,70,42],[-1000,-1100,64,42],[-1420,-250,70,42],[-1420,-250,44,82]])block(x,z,w,50-(h>60?12:0),h,h>60?'#9aa08f':'#838a7c',{y0:h>60&&x===-1420?42:0});
  // trees, scattered the same way every visit
  const plant=(n,x0,z0,x1,z1,mk,m)=>{for(let i=0,k=0;i<n*6&&k<n;i++){const x=x0+r()*(x1-x0),z=z0+r()*(z1-z0);if(free(x,z,m)){mk(x,z);k++}}};
  const lt=(x,z)=>{const k=.85+r()*.45;tree(x,z,125*k,leafy(k,leaf[Math.floor(r()*3)],snow))},pt=sn=>(x,z)=>{const k=.9+r()*.5;tree(x,z,150*k,pine(k,sn))};
  plant(62,-1580,-1840,-620,-50,(x,z)=>r()<.4?pt(snow)(x,z):lt(x,z),42);plant(26,-1580,-3380,-560,-1960,pt(true),50);plant(12,620,-1250,1580,-650,lt,60);plant(16,-540,-2150,560,-1690,lt,50);plant(14,430,-3380,700,-1500,lt,46);plant(12,-600,-3380,-260,-2200,lt,46);plant(8,-560,-1000,560,-880,lt,40);plant(8,1200,-2250,1580,-1290,lt,40);
  if(s==='spooky')plant(14,-560,-880,1500,-60,(x,z)=>{const d=ART.pumpkin[3](r);add(x,z,50,40,46,(c,t)=>up(c,x,0,z,c=>d(c,t)),{r:60})},30);
  if(s==='winter')plant(10,-560,-2200,1500,-60,(x,z)=>{const d=ART.snowman[3]();add(x,z,34,34,70,c=>{shadow(c,x,0,z,24);up(c,x,0,z,d)},{r:60})},30);
  for(const q of sites)buildSite(q);
  // neighbours
  npc('Mayor Poppy',70,-930,{body:'#c46a8a',hat:'none',face:'glasses'},['Welcome to Harbour Town! The dock is straight ahead, past the houses.','Every season a new festival comes to Festival Square.','The map button shows every place. Tap one to go there!']);
  npc('Baker Bram',-330,-560,{body:'#f4f1e8',hat:'chefhat',face:'stache'},['Fresh bread! Well, fresh this morning.','Walk up to a door and press Enter to go inside.']);
  npc('Nix',330,-300,{body:'#4a4f73',hat:'none',face:'shades'},['I am going to sail to all four islands one day.','They say the kraken is scared of music.']);
  npc('Farmer Fern',900,-1000,{body:'#7b9e62',hat:'cowboy',face:'smile'},['My hay bales are good for jumping. Do not tell the sheep.','The Travelling Fair is just south of my farm. It changes every 3 days!']);
  npc('Ranger Wren',-760,-1230,{body:'#2f7a4a',hat:'none',face:'plain'},['Shhh. Listen. The trees whisper when it is windy.','Secret chests love to hide behind trees.']);
  npc('Icy Ivor',-960,-3060,{body:'#9ad0f0',hat:'none',face:'stache'},['Hop up the ice blocks to reach the flag!','It is always snowy up here, even in summer.']);
  npc('Sandy Coral',900,-2950,{body:'#e8a03c',hat:'none',face:'shades'},['You can climb that pyramid. The view is great.','Mind the cactus. I sat on one once.']);
  npc('Old Finn',-250,-2900,{body:'#5b7fd1',hat:'none',face:'sleepy'},['In winter Mirror Lake freezes and you can slide across it.','I have fished here for a hundred years. Maybe two.']);
  // critters
  for(const [x,z] of[[950,-920],[1060,-980],[1200,-1050],[1320,-1000],[1000,-700]])npc('',x,z,null,null,{pet:'sheep',roam:90});for(const [x,z] of[[-1250,-3000],[-1200,-3080],[-900,-2900],[-720,-2600]])npc('',x,z,null,null,{pet:'penguin',roam:80});
  for(const [p,x,z] of[['cat',-90,-560],['turtle',300,-2900],['turtle',-330,-2210],['cat',330,-580]])npc('',x,z,null,null,{pet:p,roam:60});
  // treats to pick up
  treats=[];const q=rng(A.today()*31+5);for(let i=0;i<9000&&treats.length<TREATS;i++){const x=(q()*2-1)*(X-80),z=Z0+80+q()*(-Z0-160);if(free(x,z,26)&&!treats.some(k=>Math.hypot(k.x-x,k.z-z)<260))treats.push({x,z,id:s,k:treats.length})}
  let k=0;for(let i=0;i<900&&k<FTREATS;i++){const a=q()*7,d=70+q()*250,x=FIELD.x+Math.cos(a)*d,z=FIELD.z+Math.sin(a)*d;if(clear(x,z,26)&&!treats.some(e=>Math.hypot(e.x-x,e.z-z)<60))treats.push({x,z,id:sites[1].id,k:k++,f:1})}
  T.setSolids(solids);built=key()}
const key=()=>A.today()+season()+visiting();

// ---------- rewards ----------
const token=n=>{const E=A.arenaEvent();S.ev=S.ev||{};if(S.ev.id!==E.id){S.ev.id=E.id;S.ev.tok=0}S.ev.tok=(S.ev.tok||0)+n;return`+${n} ${E.tok}`};
const gold=n=>{S.gold+=n;A.renderGold&&A.renderGold();return`+${n} gold`};
const prize=(site,n)=>site.main?token(n):gold(n*3);
const done=()=>{A.save();A.metaTrophies&&A.metaTrophies()};
function startHunt(s){hunt={s,t:HUNT_T,n:0,L:Array.from({length:HUNT_N},(_,i)=>{let x,z,k=0;do{const a=i*.785+A.rnd(-.3,.3)+k,d=A.rnd(130,s.r-60);x=s.x+Math.cos(a)*d;z=s.z+Math.sin(a)*d}while(!clear(x,z,20)&&k++<30);return{x,z,a:A.rnd(0,6),ph:A.rnd(0,6)}})};say=null;A.sfx('go')}
function stepHunt(dt){const h=hunt,s=h.s;h.t-=dt;
  for(const m of h.L){const dx=m.x-me.x,dz=m.z-me.z,d=Math.hypot(dx,dz)||1;let sp=38;if(d<130){m.a=Math.atan2(dz,dx);sp=105}else if(Math.random()<dt*.7)m.a+=A.rnd(-1.4,1.4);
    const nx=m.x+Math.cos(m.a)*sp*dt,nz=m.z+Math.sin(m.a)*sp*dt;if(Math.hypot(nx-s.x,nz-s.z)<s.r-40&&clear(nx,nz,8)){m.x=nx;m.z=nz}else m.a+=2+Math.random();
    if(d<34&&me.y<70){m.got=1;h.n++;A.sfx('coin');burst(m.x,30,m.z,14,FEST[s.id].lights);pop(m.x,70,m.z,`${h.n} of ${HUNT_N}`)}}
  h.L=h.L.filter(m=>!m.got);
  if(!h.L.length){const w=data();hunt=null;A.sfx('win');S.stat.fests=(S.stat.fests||0)+1;let msg='You already won today\u2019s prize, but that was great!';if(!w.hunt.includes(s.id)){w.hunt.push(s.id);msg=`You win ${prize(s,10)}!`}say={who:FEST[s.id].host,txt:`You caught all ${HUNT_N}! ${msg}`,t:7,x:me.x,z:me.z};burst(me.x,60,me.z,40,FEST[s.id].lights,150);done()}
  else if(h.t<=0){say={who:FEST[s.id].host,txt:`Time is up! You caught ${h.n} of ${HUNT_N}. Talk to me to try again.`,t:7,x:me.x,z:me.z};hunt=null;A.sfx('lose')}
  else if(Math.hypot(me.x-s.x,me.z-s.z)>s.r+260){hunt=null;A.toast('You left the festival, so the game stopped.')}}
function talk(n){n.face=me.x>n.x?1:-1;A.sfx('click');if(n.host){const s=n.host,F=FEST[s.id];if(n.told!==key()){n.told=key();const w=data();say={who:n.name,t:12,x:me.x,z:me.z,txt:`Welcome to the ${F.name}! Our ${F.mover} got loose. Catch all ${HUNT_N} in ${HUNT_T} seconds${w.hunt.includes(s.id)?'':' and win a prize'}! Press Play to start.`+(s.main?'':` We leave in ${daysLeft()} day${daysLeft()>1?'s':''}.`)}}else startHunt(s);return}
  say={who:n.name,txt:n.lines[n.n++%n.lines.length],t:7,x:me.x,z:me.z}}
function stall(b){const s=b.site,E=A.arenaEvent();if(b.kind==='hats'){if(s.main){T.clearKeys();A.openXS('event')}else{const m={winter:'December',spooky:'October',hearts:'February',spring:'March',summer:'June',fair:'May'}[s.id];say={who:'Hat seller',txt:`These hats go on sale when it is festival time in ${m}. In the square, the ${E.name} hats are on sale now!`,t:7,x:me.x,z:me.z};A.sfx('click')}return}
  const w=data();if(w.treat.includes(s.id)){say={who:'Treat seller',txt:'One free treat a day! Come back tomorrow for another.',t:5,x:me.x,z:me.z};A.sfx('click');return}
  w.treat.push(s.id);say={who:'Treat seller',txt:`Here you go, a festival treat for you! ${prize(s,3)}.`,t:6,x:me.x,z:me.z};A.sfx('buy');done()}

// ---------- every frame ----------
function step(dt){if(built!==key())build();const w=data();act=null;
  for(const n of npcs){const d=Math.hypot(n.x-me.x,n.z-me.z);n.d=d;if(n.still||d>1500)continue;if(d<70&&!n.pet){n.walk=0;n.face=me.x>n.x?1:-1;continue}n.t-=dt;if(n.t<=0){n.t=1.5+Math.random()*3;const go=Math.random()<.55,a=Math.random()*7;n.wx=go?Math.cos(a):0;n.wz=go?Math.sin(a):0}
    n.walk=n.wx||n.wz?1:0;if(n.walk){const nx=n.x+n.wx*34*dt,nz=n.z+n.wz*34*dt,R=n.roam||55;if(Math.hypot(nx-n.hx,nz-n.hz)<R&&clear(nx,nz,14)&&!inLake(nx,nz,10)){n.x=nx;n.z=nz;if(Math.abs(n.wx)>.2)n.face=n.wx>0?1:-1}else n.t=0}}
  if(say){say.t-=dt;if(say.t<=0||Math.hypot(me.x-say.x,me.z-say.z)>170)say=null}
  if(banner&&(banner.t-=dt)<=0)banner=null;
  let near=null;for(const s of sites)if(!ship.on&&Math.hypot(me.x-s.x,me.z-s.z)<s.r+70)near=s;if(near)amb=near.id;ambK=A.clamp(ambK+(near?dt:-dt)*1.4,0,1);
  if(hunt)stepHunt(dt);if(ship.on){place='';if(hunt)hunt=null;return}
  const p=PLACES.find(q=>q.has(me.x,me.z)),id=p?p.id:'';if(id!==place){place=id;if(p){const F=id==='square'?FEST[sites[0].id]:id==='field'?FEST[sites[1].id]:null;banner={t:2.8,name:p.name,sub:F?F.icon+' '+F.name:''};
    if(!w.seen.includes(id)){w.seen.push(id);banner.sub=(banner.sub?banner.sub+' · ':'')+`New place! ${gold(10)} (${w.seen.length} of ${PLACES.length})`;A.sfx('record');done()}}}
  for(const q of treats){const L=q.f?w.fgot:w.got;if(L.includes(q.k)||Math.hypot(me.x-q.x,me.z-q.z)>30||me.y>50)continue;L.push(q.k);A.sfx('coin');burst(q.x,24,q.z,14,FEST[q.id].lights);pop(q.x,64,q.z,q.f?gold(3):token(1));done()}
  if(me.z>0||hunt)return;
  for(const b of doors)if(Math.abs(me.x-b.x)<42&&me.z<b.z&&me.z>b.z-60)act=['Enter',()=>{T.clearKeys();A.sfx('click');b.go()}];
  if(!act){const n=npcs.filter(n=>!n.pet&&n.d<105).sort((a,b)=>a.d-b.d)[0];if(n)act=[n.host&&n.told===key()?'Play':'Talk',()=>talk(n)]}
  if(!act)for(const b of stalls)if(Math.abs(me.x-b.x)<70&&me.z<b.z&&me.z>b.z-62)act=[b.kind==='hats'?'Look':'Treat',()=>stall(b)]}

const sheep=c=>{for(const x of[-9,-3,5,11])rect(c,x-2,-10,4,10,'#3a3230');oval(c,0,-20,20,13,'#fdfbf5');circ(c,-12,-24,8,'#fdfbf5');circ(c,10,-27,8,'#fdfbf5');oval(c,20,-26,8,7,'#3a3230');circ(c,22,-28,1.6,'#fff')};
// everything standing up, handed to explore.js to sort far to near
function draw(out,c,t,near,half){const FAR=1750;const seen=o=>{const f=o.z+o.d/2-cam.z;return f>near-cam.z&&f<FAR&&Math.abs(o.x-cam.x)<half(f)+o.r+40};
  for(const o of items){if(!seen(o))continue;out.push({z:o.z+o.d/2,f:()=>{const f=o.z-cam.z,hide=o.h>60&&o.z-o.d/2<me.z&&o.z>cam.z-60&&Math.abs(o.x-me.x)<Math.max(o.w/2,o.r*.55)+16&&!ship.on;const n0=o.z-o.d/2-cam.z;c.globalAlpha=(hide?.22:1)*(n0<150?A.clamp((n0-20)/130,.12,1):1)*(f>FAR-350?Math.max(0,(FAR-f)/350):1);o.draw(c,t);c.globalAlpha=1}})}
  for(const n of npcs){if(!seen({x:n.x,z:n.z,d:0,r:30}))continue;out.push({z:n.z,f:()=>{if(n.z-cam.z<110)return;shadow(c,n.x,0,n.z,n.pet?12:16);const hop=n.walk?Math.abs(Math.sin(t*8+n.hx))*4:0;up(c,n.x,hop,n.z,c=>{c.scale(n.pet&&n.pet!=='sheep'?2:n.pet?1.6*n.face:2.3,n.pet&&n.pet!=='sheep'?2:n.pet?1.6:2.3);if(n.pet==='sheep')sheep(c);else if(n.pet)A.drawPet(c,n.pet,n.face);else A.drawAvatar(c,n.look,n.face,Math.sin(t*3+n.hx)*.02,false)});
    if(!n.pet&&n.z>me.z-40&&n.d<(n.host?420:150))up(c,n.x,0,n.z,c=>{label(c,n.name,0,-100-(n.look.hat==='none'?-8:14),15);if(n.host&&!hunt)label(c,'!',0,-134+Math.sin(t*4)*4,34,'#ffd34a')})}})}
  const w=data();for(const q of treats){if((q.f?w.fgot:w.got).includes(q.k)||!seen({x:q.x,z:q.z,d:0,r:20}))continue;out.push({z:q.z,f:()=>{shadow(c,q.x,0,q.z,12);up(c,q.x,26+Math.sin(t*3+q.k)*5,q.z,c=>{circ(c,0,0,24,'#ffffff33');c.scale(1.15*Math.max(.25,Math.abs(Math.cos(t*1.5+q.k))),1.15);TREAT[q.id](c)})}})}
  if(hunt)for(const m of hunt.L)out.push({z:m.z,f:()=>{shadow(c,m.x,0,m.z,18);up(c,m.x,0,m.z,MOVER[hunt.s.id](t+m.ph))}})}

function sky(c,W,H,hz,t){if(ambK<=0||!amb)return;const F=FEST[amb],g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,F.sky[0]);g.addColorStop(1,F.sky[1]);c.globalAlpha=ambK;c.fillStyle=g;c.fillRect(0,0,W,hz+1);
  if(amb==='spooky'){circ(c,W*.72,hz*.42,H*.075,'#ffe9b0');circ(c,W*.72-H*.02,hz*.38,H*.014,'#e8cd88');circ(c,W*.72+H*.025,hz*.5,H*.01,'#e8cd88')}c.globalAlpha=1}
// falling snow, bats, petals or confetti while you are inside a festival
function over(c,W,H,t){if(ambK<=0||!amb)return;const u=H/400;c.save();c.globalAlpha=ambK;if(amb==='spooky'){c.fillStyle='#1a0c3024';c.fillRect(0,0,W,H)}
  for(let i=0;i<(amb==='spooky'?9:34);i++){const s=.5+(i*37%50)/50,x0=(i*137.5)%W;let x=(x0+Math.sin(t*s+i)*26*u)%W,y=((i*71%H)+t*(amb==='winter'?34:26)*s*u)%(H+20)-10;c.save();
    if(amb==='spooky'){x=(x0+t*46*s*u)%(W+80)-40;y=H*(.06+(i*29%26)/100)+Math.sin(t*2+i)*10*u;c.translate(x,y);c.scale(u*s*1.4,u*s*1.4);const f=Math.sin(t*11+i)*7;c.fillStyle='#120a20';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-9,-10-f,-20,-2-f);c.quadraticCurveTo(-10,-2,0,6);c.quadraticCurveTo(10,-2,20,-2-f);c.quadraticCurveTo(9,-10-f,0,0);c.fill()}
    else{c.translate(x,y);if(amb==='winter')circ(c,0,0,(1.4+s*1.8)*u,'#fff');else if(amb==='hearts')heart(c,0,0,5*u*s+2,i%2?'#ff6fa8':'#ffffff');else{c.rotate(t*s*2+i);c.fillStyle=FEST[amb].lights[i%4];if(amb==='fair')c.fillRect(-4*u,-2*u,8*u,4*u);else{c.beginPath();c.ellipse(0,0,4*u,2.2*u,0,0,7);c.fill()}}}c.restore()}c.restore()}

// words over the picture: place name, festival game, what people say
function hud(c,W,H,dpr){const w=data(),pill=(txt,x,y,al='left',col='#fff')=>{c.font=`800 ${Math.round(12*dpr)}px Nunito,sans-serif`;const tw=c.measureText(txt).width,x0=al==='left'?x:x-tw/2-8*dpr;c.fillStyle='#0e2f3acc';c.beginPath();c.roundRect(x0,y,tw+16*dpr,22*dpr,11*dpr);c.fill();c.fillStyle=col;c.textAlign='left';c.fillText(txt,x0+8*dpr,y+15*dpr)};
  const E=A.arenaEvent();if(!ship.on)pill(`${E.icon} ${E.tok[0].toUpperCase()+E.tok.slice(1)} found today: ${w.got.length} / ${TREATS}`,8*dpr,34*dpr);
  if(hunt)pill(`Catch the ${FEST[hunt.s.id].mover}! ${hunt.n} / ${HUNT_N}  ·  ${Math.ceil(hunt.t)} s`,W/2,H*.27,'c',hunt.t<10?'#ff9a9a':'#ffe48a');
  if(banner&&!hunt){const a=Math.min(1,banner.t*2,(2.8-banner.t)*4);c.globalAlpha=Math.max(0,a);c.textAlign='center';c.lineJoin='round';c.font=`400 ${Math.round(34*dpr)}px "Lilita One",sans-serif`;c.lineWidth=7*dpr;c.strokeStyle='#0e2f3a';c.strokeText(banner.name,W/2,H*.36);c.fillStyle='#fff';c.fillText(banner.name,W/2,H*.36);if(banner.sub){c.font=`800 ${Math.round(14*dpr)}px Nunito,sans-serif`;c.lineWidth=4*dpr;c.strokeText(banner.sub,W/2,H*.36+22*dpr);c.fillStyle='#ffe48a';c.fillText(banner.sub,W/2,H*.36+22*dpr)}c.globalAlpha=1}
  if(say){const fs=14*dpr,bw=Math.min(W-20*dpr,560*dpr),L=[];c.font=`700 ${Math.round(fs)}px Nunito,sans-serif`;let ln='';for(const q of say.txt.split(' ')){if(c.measureText(ln+' '+q).width>bw-28*dpr){L.push(ln);ln=q}else ln=ln?ln+' '+q:q}L.push(ln);
    const bh=(30+L.length*18)*dpr,x=(W-bw)/2,y=H-bh-8*dpr;c.fillStyle='#fdf6e9f2';c.beginPath();c.roundRect(x,y,bw,bh,14*dpr);c.fill();c.textAlign='left';c.fillStyle='#0e2f3a';L.forEach((q,i)=>c.fillText(q,x+14*dpr,y+(40+i*18)*dpr));c.font=`400 ${Math.round(15*dpr)}px "Lilita One",sans-serif`;c.fillStyle='#c8553d';c.fillText(say.who,x+14*dpr,y+21*dpr)}}

// ---------- the map ----------
function openMap(hints){const M=$('modal'),mc=$('mcard');T.clearKeys();M.hidden=false;const F=FEST[sites[0].id],V=FEST[sites[1].id];
  mc.innerHTML=`<h2>Map</h2><canvas id="wmap" width="600" height="640" class="wmap" aria-label="Map of the mainland"></canvas><p class="wfest"><b>${F.icon} ${F.name}</b> is in Festival Square.<br><b>${V.icon} ${V.name}</b> is at the Travelling Fair for ${daysLeft()} more day${daysLeft()>1?'s':''}.</p>${hints.length?`<p class="wfest">Secret chests are hiding in: <b>${[...new Set(hints)].join(', ')}</b></p>`:''}<p class="wfest">Tap a place to go there.</p><div class="wgrid">${PLACES.map(p=>`<button data-go="${p.id}">${p.id==='square'?F.icon:p.id==='field'?V.icon:p.icon} ${p.name}</button>`).join('')}</div><button class="go" id="wclose">Close</button>`;
  const c=$('wmap').getContext('2d'),k=600/3400,mx=x=>300+x*k,my=z=>45-z*k;c.fillStyle='#2a8a96';c.fillRect(0,0,600,640);const R=(a,b,d,e,q)=>{c.fillStyle=q;c.fillRect(mx(a),my(e),(d-a)*k,(e-b)*k)},O=(x,z,rx,rz,q)=>{c.fillStyle=q;c.beginPath();c.ellipse(mx(x),my(z),rx*k,rz*k,0,0,7);c.fill()};
  R(-X,Z0,X,0,grass());R(-X,-1850,-600,0,tint('#5d8a4c'));R(600,-1260,X,0,tint('#a5bf62'));R(-X,Z0,-540,-1950,'#f1f6fb');R(540,Z0,X,-2250,tint('#e9cb8c'));R(-130,0,130,260,'#8a6247');for(const p of PATHS)R(...p,'#c9a872');O(LAKE.x,LAKE.z,LAKE.rx,LAKE.rz,frozen()?'#bfe6f7':'#3f9fc0');for(const s of sites){O(s.x,s.z,s.r,s.r,FEST[s.id].ring);O(s.x,s.z,s.r-30,s.r-30,FEST[s.id].ground)}
  for(const b of solids)if(b.w>=170&&b.h>150)R(b.x-b.w/2,b.z-b.d/2,b.x+b.w/2,b.z+b.d/2,'#c8553d');
  const spot={square:[0,-1300],field:[1080,-1760],dock:[0,60],town:[0,-440],woods:[-1100,-900],farm:[1100,-620],lake:[0,-2550],stones:[0,-3180],peak:[-1080,-2680],dunes:[1080,-2800]};c.textAlign='center';
  for(const p of PLACES){const [x,z]=spot[p.id];c.font='34px sans-serif';c.fillText(p.id==='square'?F.icon:p.id==='field'?V.icon:p.icon,mx(x),my(z)+6);c.font='400 19px "Lilita One",sans-serif';c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#0e2f3a';c.strokeText(p.name,mx(x),my(z)+28);c.fillStyle='#fff';c.fillText(p.name,mx(x),my(z)+28)}
  const px=A.clamp(mx(me.x),12,588),py=A.clamp(my(me.z),12,628);circ(c,px,py,11,'#fff');circ(c,px,py,7.5,'#e8324a');
  const go=id=>{const p=PLACES.find(q=>q.id===id);M.hidden=true;T.travel(p.tx,p.tz);place='';A.sfx('go')};
  for(const b of mc.querySelectorAll('[data-go]'))b.onclick=()=>go(b.dataset.go);$('wclose').onclick=()=>{M.hidden=true};
  $('wmap').onclick=e=>{const r=e.target.getBoundingClientRect(),x=((e.clientX-r.left)/r.width*600-300)/k,z=(45-(e.clientY-r.top)/r.height*640)/k;let best=null,bd=1e9;for(const p of PLACES){const d=Math.hypot(x-spot[p.id][0],z-spot[p.id][1]);if(d<bd){bd=d;best=p}}if(bd<420)go(best.id)}}

return{step,draw,ground,grass,sky,over,hud,wet,icy,onMain,openMap,placeName:(x,z)=>(PLACES.find(p=>p.has(x,z))||{name:z>=0?'the islands':'the meadow'}).name,get talking(){return!!say},get act(){return act},
  land:{x0:-X,x1:X,z0:Z0,z1:0,main:1},dbg:{PLACES,FEST,get npcs(){return npcs},get sites(){return sites},get treats(){return treats},get hunt(){return hunt},get say(){return say},get doors(){return doors},get stalls(){return stalls},get solids(){return solids},build,startHunt,rebuild(){built=''},clear,wet}}};
})();
