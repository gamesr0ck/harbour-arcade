// Walk around the dock on the arcade screen and find secret chests (3 hidden each day).
// Works with the on-screen buttons under the picture, or the arrow keys / A D / Space when the arcade screen is showing.
(()=>{
const A=Arcade,S=A.S,$=id=>document.getElementById(id);
const WW=1500,GY=240,PER_DAY=3;
// Crates you can jump on (x = left edge, top = y of the top surface)
const CR=[[110,60,40,'#2a7f8f'],[130,40,80,'#c8553d'],[300,70,46,'#f2a541'],[420,60,40,'#33415c'],[470,50,82,'#7b9e62'],[520,44,124,'#c8553d'],[700,80,40,'#2a7f8f'],[860,60,46,'#e9dcc0'],[900,50,90,'#f2a541'],[1050,70,40,'#33415c'],[1180,56,60,'#c46a8a'],[1230,46,104,'#2a7f8f'],[1380,70,46,'#7b9e62']]
  .map(([x,w,h,c])=>({x,w,h,c,top:GY-h}));
// Places a chest can hide: on the dock floor or on a crate top
const SPOTS=[{x:40,y:GY},{x:255,y:GY},{x:150,y:GY-80},{x:335,y:GY-46},{x:545,y:GY-124},{x:640,y:GY},{x:740,y:GY-40},{x:925,y:GY-90},{x:990,y:GY},{x:1085,y:GY-40},{x:1255,y:GY-104},{x:1330,y:GY},{x:1460,y:GY},{x:800,y:GY},{x:445,y:GY-40}];
const me={x:240,y:GY,vy:0,face:1,ground:true,sq:0},K={left:false,right:false,jump:false};let cam=0,edge=false,last=0,pops=[],sparks=[];
function hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return(n^(n>>>16))>>>0}
function today(){const d=A.today();if(!S.secret||S.secret.day!==d){const pick=[];let i=0;while(pick.length<PER_DAY&&i<60){const k=hash(d*7+i++)%SPOTS.length;if(!pick.includes(k))pick.push(k)}S.secret={day:d,spots:pick,found:[]};A.save()}return S.secret}
function find(k){const sc=today();if(sc.found.includes(k))return;sc.found.push(k);S.chests++;S.stat.secrets=(S.stat.secrets||0)+1;A.save();A.sfx('chest');
  const sp=SPOTS[k];for(let i=0;i<30;i++)sparks.push({x:sp.x,y:sp.y-10,vx:A.rnd(-120,120),vy:A.rnd(-260,-60),t:0,c:['#ffe48a','#ffc93c','#fff'][i%3]});
  pops.push({x:sp.x,y:sp.y-40,t:0,txt:'Secret chest!'});
  A.toast(`<b>Secret chest found!</b> ${sc.found.length} of ${PER_DAY} today. Open it from Mystery chests.`);A.metaTrophies&&A.metaTrophies();A.renderAll&&A.renderAll()}
function step(dt){const dir=(K.right?1:0)-(K.left?1:0),sp=150*Math.min(1.5,A.stats().speed);
  me.x=A.clamp(me.x+dir*sp*dt,12,WW-12);if(dir)me.face=dir;
  if(edge&&me.ground){me.vy=-430*Math.min(1.25,Math.sqrt(A.stats().jump));me.ground=false;me.sq=-.15;A.sfx('jump')}edge=false;
  const prevY=me.y;me.vy+=1100*dt;me.y+=me.vy*dt;me.ground=false;
  if(me.y>=GY){me.y=GY;me.vy=0;me.ground=true}
  for(const c of CR)if(me.vy>=0&&me.x>c.x-6&&me.x<c.x+c.w+6&&prevY<=c.top+1&&me.y>=c.top){me.y=c.top;me.vy=0;me.ground=true}
  me.sq*=Math.pow(.01,dt);
  const sc=today();for(const k of sc.spots){if(sc.found.includes(k))continue;const s=SPOTS[k];if(Math.abs(me.x-s.x)<16&&Math.abs(me.y-s.y)<8)find(k)}
  pops=pops.filter(p=>(p.t+=dt)<1.5);sparks=sparks.filter(p=>(p.t+=dt)<1);for(const p of sparks){p.vy+=500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}}
A.drawExplore=(now,cv)=>{
  const r=cv.parentElement.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio||1,2);
  if(cv.width!==Math.round(r.width*d)||cv.height!==Math.round(r.height*d)){cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d)}
  const dt=Math.min(.05,(now-last)/1000||0);last=now;step(dt);
  const c=cv.getContext('2d'),k=cv.height/300,VW=cv.width/k,t=now/1000;
  cam+=(A.clamp(me.x-VW/2,0,Math.max(0,WW-VW))-cam)*Math.min(1,dt*6);
  c.setTransform(1,0,0,1,0,0);const g=c.createLinearGradient(0,0,0,cv.height);g.addColorStop(0,'#d9728a');g.addColorStop(.55,'#ffb07a');g.addColorStop(1,'#ffe2b0');c.fillStyle=g;c.fillRect(0,0,cv.width,cv.height);
  c.setTransform(k,0,0,k,0,0);
  c.fillStyle='#fff1c4cc';c.beginPath();c.arc(VW*.72-cam*.05,126,46,0,7);c.fill();
  c.save();c.translate(-cam*.4,0);c.fillStyle='#8a4a6a66';for(let i=0;i<40;i++){const bh=30+((i*37)%50);c.fillRect(i*48-10,186-bh,40,bh)}c.restore();
  c.fillStyle='#1f6f80';c.fillRect(0,186,VW,120);c.strokeStyle='#d9f4f288';c.lineWidth=2;c.beginPath();for(let x=0;x<=VW;x+=8){const y=186+Math.sin((x+cam*.7)/22+t*2)*3;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
  c.save();c.translate(-cam,0);
  // boats bobbing behind the dock
  for(const bx of[200,650,1100]){const by=206+Math.sin(t*1.5+bx)*2;c.fillStyle='#f4f1e8';c.beginPath();c.moveTo(bx-30,by);c.lineTo(bx+30,by);c.lineTo(bx+22,by+10);c.lineTo(bx-22,by+10);c.fill();c.fillStyle='#6b4a36';c.fillRect(bx-1,by-36,2,36);c.fillStyle='#ffffffcc';c.beginPath();c.moveTo(bx+2,by-34);c.lineTo(bx+20,by-4);c.lineTo(bx+2,by-4);c.fill()}
  c.fillStyle='#6b4a36';c.fillRect(-20,GY,WW+40,80);c.fillStyle='#8a6247';c.fillRect(-20,GY,WW+40,6);c.fillStyle='#4a3326';for(let x=18;x<WW;x+=40)c.fillRect(x,GY+6,6,80);
  for(const lx of[60,580,1000,1420]){c.fillStyle='#33415c';c.fillRect(lx-2,GY-70,4,70);c.fillStyle='#ffe48a';c.beginPath();c.arc(lx,GY-74,6,0,7);c.fill();c.fillStyle='#ffe48a22';c.beginPath();c.arc(lx,GY-74,20,0,7);c.fill()}
  for(const b of CR)A.drawCrate(c,{x:b.x,y:b.top,w:b.w,h:b.h,c:b.c});
  // hidden chests: a faint glint when you are near, nothing when far
  const sc=today();for(const kk of sc.spots){if(sc.found.includes(kk))continue;const s=SPOTS[kk],dd=Math.hypot(me.x-s.x,me.y-s.y);
    if(dd<140){const a=(1-dd/140)*(.5+.5*Math.sin(t*6+kk));c.fillStyle=`rgba(255,240,170,${a})`;for(let i=0;i<4;i++){const ang=t*2+i*Math.PI/2;c.fillRect(s.x+Math.cos(ang)*8-1.5,s.y-8+Math.sin(ang)*5-1.5,3,3)}
      if(dd<60){c.globalAlpha=.25+.5*(1-dd/60);c.fillStyle='#a8432f';c.fillRect(s.x-9,s.y-12,18,12);c.fillStyle='#c8553d';c.fillRect(s.x-10,s.y-16,20,6);c.fillStyle='#ffc93c';c.fillRect(s.x-2,s.y-12,4,4);c.globalAlpha=1}}}
  for(const p of sparks){c.globalAlpha=1-p.t;c.fillStyle=p.c;c.fillRect(p.x-2,p.y-2,4,4)}c.globalAlpha=1;
  c.save();c.translate(me.x,me.y);c.scale(2.2,2.2);A.drawAvatar(c,S.look,me.face,me.ground?Math.sin(t*3)*.02+me.sq:-.12);c.restore();
  c.font='400 18px "Lilita One",sans-serif';c.textAlign='center';for(const p of pops){c.globalAlpha=Math.max(0,1-p.t/1.5);c.lineWidth=4;c.strokeStyle='#0e2f3a';c.strokeText(p.txt,p.x,p.y-p.t*20);c.fillStyle='#ffe48a';c.fillText(p.txt,p.x,p.y-p.t*20)}c.globalAlpha=1;
  c.restore();
  // label
  const n=sc.found.length,txt=n>=PER_DAY?'All secret chests found! More tomorrow':`Secret chests today: ${n} / ${PER_DAY}`;
  c.font='800 12px Nunito,sans-serif';const tw=c.measureText(txt).width;c.fillStyle='#0e2f3acc';c.beginPath();c.roundRect(8,8,tw+16,22,11);c.fill();c.fillStyle='#fff';c.textAlign='left';c.fillText(txt,16,23)};
// on-screen buttons
for(const b of document.querySelectorAll('#xpad button')){const k=b.dataset.x;
  const on=e=>{e.preventDefault();if(k==='jump'&&!K.jump)edge=true;K[k]=true;b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(_){}};
  const off=()=>{K[k]=false;b.classList.remove('on')};
  b.addEventListener('pointerdown',on);for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,off);b.addEventListener('contextmenu',e=>e.preventDefault())}
const KM={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump'};
const active=e=>!$('hub').hidden&&$('modal').hidden&&!(e.target&&/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)&&!(e.target.tagName==='BUTTON'&&KM[e.code]&&e.code!=='Space'));
addEventListener('keydown',e=>{const k=KM[e.code];if(!k||!active(e))return;e.preventDefault();if(k==='jump'&&!K.jump)edge=true;K[k]=true});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)K[k]=false});
addEventListener('blur',()=>{K.left=K.right=K.jump=false});
A.__explore={me,K,press(){edge=true},SPOTS,CR,find};
})();
