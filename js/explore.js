// The arcade screen's 3D harbour: walk your climber around a dock in 3D and find secret chests (3 hidden each day).
// A tiny hand-made 3D renderer (perspective camera behind the climber, flat-shaded boxes, painter's order), no libraries.
// Works with the on-screen buttons under the picture, or the arrow keys / WASD / Space when the arcade screen is showing.
(()=>{
const A=Arcade,S=A.S,$=id=>document.getElementById(id);
const PER_DAY=3,DX=130,DZ0=0,DZ1=640;
// Crates: x,z = centre on the dock, w (x size), d (z size), h (height), colour
const CR=[[-80,90,50,50,40,'#2a7f8f'],[-80,90,34,34,80,'#c8553d'],[60,150,60,44,46,'#f2a541'],[-20,240,44,44,40,'#33415c'],[30,240,44,44,82,'#7b9e62'],[80,240,40,40,124,'#c8553d'],
  [-90,330,56,50,40,'#2a7f8f'],[90,380,50,50,46,'#e9dcc0'],[90,430,46,46,90,'#f2a541'],[-60,470,56,46,40,'#33415c'],[-10,540,50,50,60,'#c46a8a'],[45,540,44,44,104,'#2a7f8f'],[-95,600,50,40,46,'#7b9e62']]
  .map(([x,z,w,d,h,c])=>({x,z,w,d,h,c,top:h}));
// a smaller crate standing inside a bigger one's footprint sits on top of it
for(const b of CR)for(const o of CR)if(o!==b&&o.w>b.w&&Math.abs(o.x-b.x)<o.w/2&&Math.abs(o.z-b.z)<o.d/2&&o.top<b.top)b.y0=Math.max(b.y0||0,o.top);
// Spots where a chest can hide (y = height it sits at)
const SPOTS=[{x:-110,z:30,y:0},{x:100,z:60,y:0},{x:-80,z:90,y:80},{x:60,z:150,y:46},{x:80,z:240,y:124},{x:0,z:300,y:0},{x:-90,z:330,y:40},{x:90,z:430,y:90},
  {x:110,z:500,y:0},{x:-60,z:470,y:40},{x:45,z:540,y:104},{x:-110,z:560,y:0},{x:0,z:625,y:0},{x:-30,z:180,y:0},{x:-20,z:240,y:40}];
const LAMPS=[[-120,120],[120,260],[-120,420],[120,580]],BOATS=[[-200,180,'#c8553d'],[210,360,'#2a7f8f'],[-210,520,'#f2a541']];
const me={x:0,z:30,y:0,vy:0,face:1,ground:true,sq:0},K={left:false,right:false,up:false,down:false,jump:false};
let edge=false,last=0,pops=[],sparks=[],cam={x:0,z:-170};
function hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return(n^(n>>>16))>>>0}
function today(){const d=A.today();if(!S.secret||S.secret.day!==d||S.secret.v!==3){const pick=[];let i=0;while(pick.length<PER_DAY&&i<80){const k=hash(d*7+i++)%SPOTS.length;if(!pick.includes(k))pick.push(k)}
  const had=S.secret&&S.secret.day===d?S.secret.found.length:0;S.secret={day:d,v:3,spots:pick,found:pick.slice(0,Math.min(had,PER_DAY))};A.save()}return S.secret}
function find(k){const sc=today();if(sc.found.includes(k))return;sc.found.push(k);S.chests++;S.stat.secrets=(S.stat.secrets||0)+1;A.save();A.sfx('chest');
  const sp=SPOTS[k];for(let i=0;i<34;i++)sparks.push({x:sp.x,y:sp.y+10,z:sp.z,vx:A.rnd(-90,90),vy:A.rnd(80,240),vz:A.rnd(-90,90),t:0,c:['#ffe48a','#ffc93c','#fff'][i%3]});
  pops.push({x:sp.x,y:sp.y+50,z:sp.z,t:0,txt:'Secret chest!'});
  A.toast(`<b>Secret chest found!</b> ${sc.found.length} of ${PER_DAY} today. Open it from Mystery chests.`);A.metaTrophies&&A.metaTrophies();A.renderAll&&A.renderAll()}
const inside=(b,x,z,r=7)=>x>b.x-b.w/2-r&&x<b.x+b.w/2+r&&z>b.z-b.d/2-r&&z<b.z+b.d/2+r;
function step(dt){const sp=130*Math.min(1.5,A.stats().speed);let ix=(K.right?1:0)-(K.left?1:0),iz=(K.up?1:0)-(K.down?1:0);const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}if(ix)me.face=ix>0?1:-1;
  // move one axis at a time so you slide along crate sides; you can only stand on top of crates you jump onto
  for(const [ax,v] of[['x',ix*sp*dt],['z',iz*sp*dt]]){if(!v)continue;const old=me[ax];me[ax]+=v;me.x=A.clamp(me.x,-DX+8,DX-8);me.z=A.clamp(me.z,DZ0+8,DZ1-8);
    for(const b of CR)if(inside(b,me.x,me.z)&&me.y<b.top-3){me[ax]=old;break}}
  if(edge&&me.ground){me.vy=430*Math.min(1.25,Math.sqrt(A.stats().jump));me.ground=false;me.sq=-.15;A.sfx('jump')}edge=false;
  let floor=0;for(const b of CR)if(inside(b,me.x,me.z,4)&&me.y>=b.top-3)floor=Math.max(floor,b.top);
  me.vy-=1100*dt;me.y+=me.vy*dt;me.ground=false;if(me.y<=floor){me.y=floor;me.vy=0;me.ground=true}
  me.sq*=Math.pow(.01,dt);
  const sc=today();for(const k of sc.spots){if(sc.found.includes(k))continue;const s=SPOTS[k];if(Math.hypot(me.x-s.x,me.z-s.z)<16&&Math.abs(me.y-s.y)<8)find(k)}
  pops=pops.filter(p=>(p.t+=dt)<1.6);sparks=sparks.filter(p=>(p.t+=dt)<1.1);for(const p of sparks){p.vy-=500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}}

// camera and projection
const PITCH=.32,CP=Math.cos(PITCH),SP=Math.sin(PITCH);let F=300,CX=0,CY=0,camY=120;
function P(x,y,z){const dx=x-cam.x,dy=y-camY,dz=z-cam.z,y2=dy*CP+dz*SP,z2=dz*CP-dy*SP;return z2<4?null:{x:CX+dx*F/z2,y:CY-y2*F/z2,s:F/z2,d:z2}}
function poly(c,pts,fill,stroke){const q=pts.map(p=>P(...p));if(q.some(v=>!v))return;c.beginPath();q.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}}
function box(c,b,col){const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2,y0=b.y0||0,y1=b.top,ln=A.shade(col,-.35);
  if(cam.x<x0)poly(c,[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],A.shade(col,-.18),ln);
  if(cam.x>x1)poly(c,[[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],A.shade(col,-.18),ln);
  poly(c,[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],col,ln);
  // container ribs on the front
  if(!b.plain){const a=P(x0,y0,z0),e=P(x1,y1,z0);if(a&&e){c.strokeStyle=A.shade(col,-.22);c.lineWidth=Math.max(1,a.s*2);for(let i=1;i<6;i++){const x=a.x+(e.x-a.x)*i/6;c.beginPath();c.moveTo(x,a.y-2);c.lineTo(x,e.y+2);c.stroke()}}}
  if(camY>y1)poly(c,[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],A.shade(col,.15),ln)}
function shadow(c,x,y,z,r){const p=P(x,y,z);if(!p)return;c.fillStyle='#00000030';c.beginPath();c.ellipse(p.x,p.y,r*p.s,r*p.s*.35,0,0,7);c.fill()}

A.drawExplore=(now,cv)=>{
  const r=cv.parentElement.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(devicePixelRatio||1,2);
  if(cv.width!==Math.round(r.width*dpr)||cv.height!==Math.round(r.height*dpr)){cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr)}
  const dt=Math.min(.05,(now-last)/1000||0);last=now;step(dt);
  const c=cv.getContext('2d'),W=cv.width,H=cv.height,t=now/1000;F=Math.max(W,H*1.3)*.62;CX=W/2;CY=H*.42;
  // camera follows behind and above the climber
  const tx=A.clamp(me.x*.75,-70,70),tz=me.z-190,ty=me.y*.6+120;const k=Math.min(1,dt*5);cam.x+=(tx-cam.x)*k;cam.z+=(tz-cam.z)*k;camY+=(ty-camY)*k;
  c.setTransform(1,0,0,1,0,0);
  const hz=CY-F*Math.tan(PITCH);
  let g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#d9728a');g.addColorStop(1,'#ffc98a');c.fillStyle=g;c.fillRect(0,0,W,hz+1);
  c.fillStyle='#fff1c4cc';c.beginPath();c.arc(W*.72-cam.x*.3,hz-H*.1,H*.09,0,7);c.fill();
  c.fillStyle='#8a4a6a77';for(let i=0;i<30;i++){const bw=W/14,bh=H*(.05+((i*37)%50)/600);c.fillRect(i*bw*1.15-cam.x*.4-W*.3,hz-bh,bw,bh)}
  g=c.createLinearGradient(0,hz,0,H);g.addColorStop(0,'#2a8a96');g.addColorStop(1,'#14505c');c.fillStyle=g;c.fillRect(0,hz,W,H-hz);
  // water sparkles
  c.strokeStyle='#d9f4f255';c.lineWidth=Math.max(1,dpr);for(let zz=Math.ceil((cam.z+40)/60)*60;zz<cam.z+1400;zz+=60){for(const sx of[-1,1]){const a=P(sx*(DX+30)+Math.sin(t+zz)*10,-8,zz),b=P(sx*(DX+300),-8,zz);if(a&&b){c.beginPath();c.moveTo(a.x,a.y+Math.sin(t*2+zz)*2);c.lineTo(b.x,b.y);c.stroke()}}}
  // the dock: deck, planks and its front edge
  const zs=Math.max(DZ0,cam.z+20);poly(c,[[-DX,0,zs],[DX,0,zs],[DX,0,DZ1],[-DX,0,DZ1]],'#8a6247');
  c.strokeStyle='#6b4a36';for(let zz=Math.ceil(zs/20)*20;zz<DZ1;zz+=20){const a=P(-DX,0,zz),b=P(DX,0,zz);if(a&&b){c.lineWidth=Math.max(1,a.s*1.4);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}
  for(const sx of[-1,1])poly(c,[[sx*DX,0,zs],[sx*DX,0,DZ1],[sx*DX,-14,DZ1],[sx*DX,-14,zs]],'#4a3326');
  poly(c,[[-DX,0,DZ1],[DX,0,DZ1],[DX,-14,DZ1],[-DX,-14,DZ1]],'#4a3326');
  if(DZ0>cam.z+4)poly(c,[[-DX,0,DZ0],[DX,0,DZ0],[DX,-14,DZ0],[-DX,-14,DZ0]],'#5a3e2c');
  // everything that stands up, drawn far to near
  const sc=today(),items=[];
  for(const b of CR)items.push({z:b.z+b.d/2,f:()=>box(c,b,b.c)});
  for(const [lx,lz] of LAMPS)items.push({z:lz,f:()=>{box(c,{x:lx,z:lz,w:5,d:5,top:90,plain:1},'#33415c');const p=P(lx,96,lz);if(p){c.fillStyle='#ffe48a33';c.beginPath();c.arc(p.x,p.y,22*p.s,0,7);c.fill();c.fillStyle='#ffe48a';c.beginPath();c.arc(p.x,p.y,6*p.s,0,7);c.fill()}}});
  for(const [bx,bz,bc] of BOATS){const bob=Math.sin(t*1.4+bz)*3;items.push({z:bz+40,f:()=>{box(c,{x:bx,z:bz,w:54,d:110,y0:-20+bob,top:6+bob,plain:1},bc);box(c,{x:bx,z:bz+10,w:34,d:40,y0:6+bob,top:30+bob,plain:1},'#f4f1e8');box(c,{x:bx,z:bz-20,w:3,d:3,y0:6+bob,top:110+bob,plain:1},'#6b4a36');
    const m=P(bx,108+bob,bz-20),s1=P(bx,40+bob,bz-20),s2=P(bx,40+bob,bz-60);if(m&&s1&&s2){c.fillStyle='#ffffffdd';c.beginPath();c.moveTo(m.x,m.y);c.lineTo(s1.x,s1.y);c.lineTo(s2.x,s2.y);c.fill()}}})}
  for(const kk of sc.spots){if(sc.found.includes(kk))continue;const s=SPOTS[kk],dd=Math.hypot(me.x-s.x,me.z-s.z,(me.y-s.y)*.5);if(dd>150)continue;
    items.push({z:s.z,f:()=>{const a=(1-dd/150)*(.5+.5*Math.sin(t*6+kk));for(let i=0;i<5;i++){const ang=t*2+i*1.256,p=P(s.x+Math.cos(ang)*10,s.y+10+Math.sin(t*3+i)*4,s.z+Math.sin(ang)*10);if(p){c.fillStyle=`rgba(255,240,170,${a})`;c.fillRect(p.x-2*p.s*2,p.y-2*p.s*2,4*p.s*2,4*p.s*2)}}
      if(dd<70){c.globalAlpha=.25+.6*(1-dd/70);box(c,{x:s.x,z:s.z,w:20,d:14,y0:s.y,top:s.y+12,plain:1},'#a8432f');box(c,{x:s.x,z:s.z,w:22,d:16,y0:s.y+12,top:s.y+17,plain:1},'#c8553d');c.globalAlpha=1}}})}
  items.push({z:me.z,f:()=>{let fl=0;for(const b of CR)if(inside(b,me.x,me.z,0)&&me.y>=b.top-3)fl=Math.max(fl,b.top);shadow(c,me.x,fl,me.z,13);const p=P(me.x,me.y,me.z);if(!p)return;
    c.save();c.translate(p.x,p.y);c.scale(p.s*2.3,p.s*2.3);A.drawAvatar(c,S.look,me.face,me.ground?Math.sin(t*3)*.02+me.sq:-.12,false);c.restore()}});
  items.sort((a,b)=>b.z-a.z).forEach(i=>i.f());
  for(const p of sparks){const q=P(p.x,p.y,p.z);if(!q)continue;c.globalAlpha=Math.max(0,1-p.t);c.fillStyle=p.c;c.fillRect(q.x-3,q.y-3,6,6)}c.globalAlpha=1;
  c.textAlign='center';for(const p of pops){const q=P(p.x,p.y,p.z);if(!q)continue;c.font=`400 ${Math.round(22*dpr)}px "Lilita One",sans-serif`;c.globalAlpha=Math.max(0,1-p.t/1.6);c.lineWidth=4*dpr;c.strokeStyle='#0e2f3a';c.strokeText(p.txt,q.x,q.y-p.t*30*dpr);c.fillStyle='#ffe48a';c.fillText(p.txt,q.x,q.y-p.t*30*dpr)}c.globalAlpha=1;
  // label
  const n=sc.found.length,txt=n>=PER_DAY?'All secret chests found! More tomorrow':`Secret chests today: ${n} / ${PER_DAY}`;
  c.font=`800 ${Math.round(12*dpr)}px Nunito,sans-serif`;const tw=c.measureText(txt).width;c.fillStyle='#0e2f3acc';c.beginPath();c.roundRect(8*dpr,8*dpr,tw+16*dpr,22*dpr,11*dpr);c.fill();c.fillStyle='#fff';c.textAlign='left';c.fillText(txt,16*dpr,23*dpr)};
// on-screen buttons
for(const b of document.querySelectorAll('#xpad button')){const k=b.dataset.x;
  const on=e=>{e.preventDefault();if(k==='jump'&&!K.jump)edge=true;K[k]=true;b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(_){}};
  const off=()=>{K[k]=false;b.classList.remove('on')};
  b.addEventListener('pointerdown',on);for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,off);b.addEventListener('contextmenu',e=>e.preventDefault())}
const KM={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump',KeyM:'jump'};
const active=e=>!$('hub').hidden&&$('modal').hidden&&!(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))&&!(e.target&&e.target.tagName==='BUTTON'&&e.code==='Space');
addEventListener('keydown',e=>{const k=KM[e.code];if(!k||!active(e))return;e.preventDefault();if(k==='jump'&&!K.jump)edge=true;K[k]=true});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)K[k]=false});
addEventListener('blur',()=>{for(const k in K)K[k]=false});
A.__explore={me,K,press(){edge=true},SPOTS,CR,find};
})();
