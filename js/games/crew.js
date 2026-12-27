// Crew Cannon: fire a crew of little sailors up the pier, through gates that multiply them, and smash the crab forts at the far end.
// A crowd battler: hold Fire (or drag on the board), aim for the gates, launch the champion when its meter is full.
// The rules run on a flat board (x across, d = distance from the cannon); P(x,d) places that on screen, either tilted behind the cannon or flat.
// Progress and upgrades live in S.crew {v, lv (highest level open), up:{rate,pow,champ,base}, cards (same ids), cn (cannon), ch (champion)}.
(()=>{
const A=Arcade,W=A.W,CAP=320;
const UPS=[
  {id:'rate',name:'Fast loader',desc:l=>`${(6+l*.7).toFixed(1)} sailors a second`},
  {id:'pow',name:'Tough crew',desc:l=>`${l*8}% wear armour`},
  {id:'champ',name:'Champion',desc:l=>`${champHp(l)} strength`},
  {id:'base',name:'Strong wall',desc:l=>`${3+l} hearts`}];
const MAXUP=8,SET=3,BLUE='#2f8dff',upCost=l=>Math.round(30*Math.pow(1.45,l)/5)*5;
const champHp=l=>12+l*5;
const CANNONS=[{name:'Classic',lv:1,off:[0],k:1},{name:'Twin',lv:5,off:[-13,13],k:.6},{name:'Triple',lv:10,off:[-24,0,24],k:.46}];
const CHAMPS=[{name:'Bosun',lv:1,desc:'Big and tough'},{name:'Shark',lv:4,desc:'Fast, double fort damage'},{name:'Octopus',lv:8,desc:'Bursts into 10 sailors'}];
// Layouts. x across the board (0 to 360), f how far up the field (0 to 1).
// g gates [x,f,width,times,sway,speed]; w walls [x,f,width,height]; s spinning anchors [x,f,radius,sway,speed]; b speed pads [x,f,width]; t forts [x]
const LAY=[
  {g:[[110,.4,110,2],[250,.4,110,3]],t:[180]},
  {g:[[180,.3,100,2,90,.8],[90,.62,100,2],[270,.62,100,3]],t:[180]},
  {g:[[70,.42,84,4],[285,.36,110,2],[285,.6,110,2]],w:[[180,.46,26,120]],t:[180]},
  {g:[[180,.28,120,2],[180,.62,80,3,100,1]],b:[[70,.45,70],[290,.45,70]],t:[180]},
  {g:[[90,.34,110,3],[270,.34,110,2],[270,.6,90,3]],s:[[90,.56,22,60,1.1]],t:[100,260]},
  {g:[[180,.26,90,3,110,1.1],[180,.5,90,2,110,-1],[180,.7,90,2,60,.8]],t:[180]},
  {g:[[60,.55,70,5],[180,.35,90,2],[300,.55,70,3]],w:[[120,.5,18,90],[240,.5,18,90]],t:[90,270]},
  {g:[[100,.3,100,2],[260,.3,100,2],[180,.62,90,4]],s:[[90,.5,20,30,1.4],[270,.5,20,30,-1.4]],b:[[180,.42,80]],t:[180]},
  {g:[[290,.28,90,3],[70,.6,90,3]],w:[[230,.46,190,18]],b:[[70,.36,80]],t:[180]},
  {g:[[180,.36,92,5,80,.9],[70,.64,80,2],[290,.64,80,2]],s:[[180,.54,24,0,1]],t:[80,280]}];
const WORLDS=[
  {name:'Old Pier',a:'#b98a57',b:'#a87a49',line:'#7d5630',sea:'#2a7f9e',plank:1},
  {name:'Sandbar',a:'#ecd59b',b:'#e4c988',line:'#cfae69',sea:'#2fa3b5'},
  {name:'Ice Shelf',a:'#dff1f7',b:'#cfe7f0',line:'#a9cfdf',sea:'#31648c'},
  {name:'Lava Cove',a:'#6d5a63',b:'#625059',line:'#4a3b44',sea:'#d8552b'}];
const save=()=>{const S=A.S;if(!S.crew||typeof S.crew!=='object')S.crew={};const c=S.crew;c.v=1;c.lv=c.lv||1;c.up=Object.assign({rate:0,pow:0,champ:0,base:0},c.up);c.cards=Object.assign({rate:0,pow:0,champ:0,base:0},c.cards);c.cn=c.cn|0;c.ch=c.ch|0;return c};
// Everything about level n. Layouts repeat in a different order while the numbers grow, so there is always a next level.
function level(n,hard){
  const boss=n%5===0,count=n<3?1:n<9?2:3,m=[1,.65,1.4][hard],stages=[],e=n<=15?2.3+n*1.1:18.8+(n-15)*.6;// e: how tough it is; climbs fast at first, then slowly, so late levels stay beatable with upgrades
  for(let i=0;i<count;i++){const L=LAY[n<=3?(n-1+i)%3:(n*3+i*7)%LAY.length];
    const hp=Math.round((110+e*34+i*30)*m/L.t.length);
    stages.push({L,hp,flip:n>3&&(n+i)%2===1,boss:boss&&i===count-1?Math.round((90+e*20)*m):0,
      every:Math.max(2.1,3.6-e*.07),wave:Math.round((8+e*1.7+i*2)*m),big:n>=2?Math.round((9+e*1.3)*m):0,fast:n>=2?Math.min(.35,.08+e*.012):0,shell:n>=4?Math.min(.5,.02+e*.02):0,mend:n>=6,trap:n>=3?Math.min(130,80+n*2):0})}
  return{n,boss,stages,world:WORLDS[Math.floor((n-1)/5)%WORLDS.length]}}

// Crowds are drawn from small pre-drawn pictures, so hundreds of characters stay smooth.
const SPR={};
function sprite(key,w,h,paint){if(SPR[key])return SPR[key];const c=document.createElement('canvas'),k=4;c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.scale(k,k);x.translate(w/2,h-3);paint(x);return SPR[key]={c,w,h}}
const put=(ctx,s,x,y,z=1)=>ctx.drawImage(s.c,x-s.w*z/2,y-(s.h-3)*z,s.w*z,s.h*z);
const ell=(c,x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
const glossy=(c,x,y,r,col)=>{const g=c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.15);g.addColorStop(0,A.shade(col,.55));g.addColorStop(.45,col);g.addColorStop(1,A.shade(col,-.28));return g};
// One smooth figure: round head, bean body, running legs and swinging arms
function figure(c,col,st){const dk=A.shade(col,-.3);ell(c,0,0,7.5,2.6,'#00000038');
  c.strokeStyle=dk;c.lineCap='round';c.lineWidth=4;c.beginPath();c.moveTo(-2.4,-6);c.lineTo(-2.8,-2.4+Math.min(0,-st));c.moveTo(2.4,-6);c.lineTo(2.8,-2.4+Math.min(0,st));c.stroke();
  c.lineWidth=3;c.beginPath();c.moveTo(-4.6,-11.5);c.lineTo(-7.4,-8+st*.9);c.moveTo(4.6,-11.5);c.lineTo(7.4,-8-st*.9);c.stroke();
  c.fillStyle=glossy(c,0,-9,7.5,col);c.beginPath();c.roundRect(-5.2,-14.5,10.4,11,5);c.fill();c.fillStyle=glossy(c,0,-18,5.8,col);c.beginPath();c.arc(0,-18,5.7,0,7);c.fill()}
const sailor=(col,f,armour)=>sprite('s'+col+f+(armour?1:0),24,30,c=>{figure(c,col,f?2:-2);
  if(armour){c.fillStyle=glossy(c,0,-20,7,'#ffcf3a');c.beginPath();c.arc(0,-19,6.3,Math.PI,0);c.fill();c.fillRect(-7,-19.4,14,2)}
  else{c.fillStyle='#fff';c.beginPath();c.roundRect(-4.6,-25,9.2,4.2,2);c.fill();c.fillStyle='#d5e4f2';c.fillRect(-4.6,-22,9.2,1.2)}});
const crab=(f,kind)=>sprite('c'+kind+f,34,34,c=>{const st=f?2:-2,col=kind==='boss'?'#a3247c':kind==='big'?'#b3172f':kind==='run'?'#ff8a1f':'#f0372f',dk=A.shade(col,-.3);figure(c,col,st);
  for(const q of[-1,1]){c.fillStyle=glossy(c,q*8.4,-9,4,col);c.beginPath();c.arc(q*8.6,-8.4-q*st*.9,3.7,0,7);c.fill();c.fillStyle=dk;c.beginPath();c.moveTo(q*8.6,-9-q*st*.9);c.lineTo(q*8.6-1.7,-13-q*st*.9);c.lineTo(q*8.6+1.7,-13-q*st*.9);c.fill();
    c.fillStyle=dk;c.fillRect(q*2.6-.6,-26,1.2,4);ell(c,q*2.6,-26.4,2,2.1,'#fff');ell(c,q*2.6,-25.9,.95,1.1,'#1b1b22')}
  c.strokeStyle='#3a0d12';c.lineWidth=1.1;c.beginPath();c.arc(0,-14.6,2.4,Math.PI*1.15,Math.PI*1.85);c.stroke();
  if(kind==='shell'){c.fillStyle=glossy(c,0,-20,7,'#e8edf2');c.beginPath();c.arc(0,-18.6,6.4,Math.PI,0);c.fill();c.fillStyle=glossy(c,0,-9,6,'#e8edf2');c.beginPath();c.roundRect(-4.6,-13,9.2,8,3);c.fill();c.strokeStyle='#9fb0bf';c.lineWidth=.9;c.beginPath();for(const q of[-3,0,3]){c.moveTo(q*.3,-18.6);c.lineTo(q,-24.2)}c.stroke()}
  if(kind==='big'){c.fillStyle='#4b5560';c.beginPath();c.arc(0,-19.5,6.1,Math.PI,0);c.fill();c.fillRect(-7,-20,14,2)}
  if(kind==='boss'){c.fillStyle='#ffd34a';c.beginPath();c.moveTo(-5.4,-22);c.lineTo(-6,-29);c.lineTo(-2.8,-25.6);c.lineTo(0,-30.5);c.lineTo(2.8,-25.6);c.lineTo(6,-29);c.lineTo(5.4,-22);c.fill()}});
const champ=(ch,col,f)=>sprite('h'+ch+col+f,40,48,c=>{const st=f?2:-2;ell(c,0,0,13,3.6,'#00000040');
  if(ch===1){c.fillStyle='#4f7f9c';c.beginPath();c.moveTo(-12,-14);c.lineTo(-18,-8+st);c.lineTo(-10,-7);c.moveTo(12,-14);c.lineTo(18,-8-st);c.lineTo(10,-7);c.fill();
    c.fillStyle='#5f93b3';c.beginPath();c.moveTo(0,-43);c.quadraticCurveTo(18,-22,10,-2);c.lineTo(-10,-2);c.quadraticCurveTo(-18,-22,0,-43);c.fill();ell(c,0,-11,7.5,9,'#e6f1f6');
    c.fillStyle='#4f7f9c';c.beginPath();c.moveTo(-3,-38);c.lineTo(3,-45);c.lineTo(5,-34);c.fill();for(const s of[-1,1]){ell(c,s*5,-28,2.6,2.8,'#fff');ell(c,s*5,-27.4,1.3,1.5,'#1b1b22')}
    c.fillStyle='#7c2230';c.beginPath();c.arc(0,-20,5.5,0,Math.PI);c.fill();c.fillStyle='#fff';for(let i=-2;i<3;i++){c.beginPath();c.moveTo(i*2.1-1,-20);c.lineTo(i*2.1+1,-20);c.lineTo(i*2.1,-17.2);c.fill()}}
  else if(ch===2){c.strokeStyle='#7a56b8';c.lineWidth=4.6;c.lineCap='round';c.beginPath();for(let i=-3;i<4;i+=1.5){c.moveTo(i*2.6,-13);c.quadraticCurveTo(i*4.4,-7,i*4+(i<0?-1:1)*st,-2)}c.stroke();
    ell(c,0,-26,14,15,'#9470d6');ell(c,-5,-33,5,3.4,'#ffffff44');for(const s of[-1,1]){ell(c,s*5,-22,3.6,4,'#fff');ell(c,s*5,-21,1.7,2,'#1b1b22')}c.strokeStyle='#4b2f80';c.lineWidth=1.6;c.beginPath();c.arc(0,-17,3.6,.2,Math.PI-.2);c.stroke();
    c.fillStyle='#fff';c.beginPath();c.roundRect(-8,-44,16,6,3);c.fill();c.fillStyle=col;c.fillRect(-7,-39.5,14,2)}
  else{c.fillStyle='#22384a';c.fillRect(-8,-8+Math.max(0,st),6,8-Math.max(0,st));c.fillRect(2,-8+Math.max(0,-st),6,8-Math.max(0,-st));c.fillStyle=col;c.beginPath();c.roundRect(-13,-28,26,22,8);c.fill();c.fillStyle='#ffffffcc';for(const y of[-24,-18,-12])c.fillRect(-13,y,26,2.6);
    c.strokeStyle='#f3c79b';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-13,-22);c.lineTo(-16,-13-st);c.moveTo(13,-22);c.lineTo(16,-13+st);c.stroke();ell(c,0,-33,8.5,8,'#f3c79b');ell(c,0,-29,7.6,5,'#8a5a34');ell(c,0,-31.4,2.4,1.8,'#f3c79b');
    for(const s of[-1,1])ell(c,s*3,-34.5,1.1,1.4,'#1b1b22');c.fillStyle='#fff';c.beginPath();c.roundRect(-9,-44,18,7,3);c.fill();c.fillStyle='#14303a';c.fillRect(-8.6,-38.4,17.2,2.4)}});

const font=(c,s,b)=>{c.font=b?`800 ${s}px Nunito,sans-serif`:`400 ${s}px "Lilita One",sans-serif`};
function label(c,txt,x,y,s,col='#fff'){font(c,s);c.textAlign='center';c.lineJoin='round';c.strokeStyle='#14303acc';c.lineWidth=Math.max(2.5,s*.18);c.strokeText(txt,x,y);c.fillStyle=col;c.fillText(txt,x,y)}

A.register({
  id:'crew',name:'Crew Cannon',tag:'Multiply your crew through the gates and smash the crab fort!',
  blurb:'Fire a stream of little sailors up the pier. Every sailor who runs through a gate gets multiplied, so aim for the big numbers, build a huge crowd and flatten the crab fort. Beat a level to open the next one. There is a boss every 5 levels.',
  how:['Hold Fire and move left and right, or drag on the board','Send your crew through the ×2, ×3 and ×5 gates','When the meter is full, press Champion (or let go of the board)','Smash crabs to load the rockets, then press ▲ for a rocket barrage','Don\'t let crabs reach your cannon: each one costs a heart. Orange crabs run fast!','Red ÷2 gates take away half your crew, so go around them','Every win gives a card pack: 3 cards of a kind make an upgrade free'],
  pad:['left','right','up','down','jump','pet'],jumpLabel:'Fire',petLabel:'Champion',topdown:true,grid:true,drag:true,fmt:s=>s>=1000?(s-1000)+' points':'level '+s,
  opts:[{key:'crewView',label:'View',items:['Behind the cannon','Flat']},{key:'crewMove',label:'The battle moves',items:['Only while I press','All the time']},{key:'crewHard',label:'Difficulty',items:['Normal','Easy','Hard']}],
  thumb(c,w,h){c.fillStyle='#2a7f9e';c.fillRect(0,0,w,h);c.fillStyle='#b98a57';c.fillRect(10,0,w-20,h);c.fillStyle='#a87a49';for(let y=0;y<h;y+=16)c.fillRect(10,y,w-20,8);
    c.fillStyle='#4a4356';c.fillRect(w/2-22,4,44,18);for(let i=0;i<4;i++)c.fillRect(w/2-22+i*12,0,8,6);c.fillStyle='#e2513a';c.fillRect(w/2-6,10,12,12);
    c.fillStyle='#38b6ffcc';c.fillRect(20,38,36,12);c.fillStyle='#b06bffcc';c.fillRect(w-56,38,36,12);label(c,'×2',38,49,12);label(c,'×3',w-38,49,12);
    const col=BLUE;for(let i=0;i<6;i++)put(c,sailor(col,i%2),w-52+(i%3)*14,(i<3?26:36),.55);for(let i=0;i<2;i++)put(c,sailor(col,i%2),w-38,64+i*9,.55);
    c.fillStyle='#22303a';c.fillRect(w-44,h-14,12,14)},
  create(env){
    const sv=save(),turns=!!env.turns,fair=turns,hard=A.opt('crewHard'),calm=A.opt('crewMove')===0,col=BLUE,flat=A.opt('crewView')===1;
    const up=fair?{rate:3,pow:2,champ:2,base:0}:sv.up,cn=()=>fair?CANNONS[0]:CANNONS[sv.cn]||CANNONS[0],ci=()=>fair?0:sv.ch;
    let state=turns?'fight':'prep',lvN=turns?6:sv.lv,lv=level(lvN,hard),row=4,rects=[];
    let si=0,st,forts=[],gates=[],walls=[],saws=[],pads=[],mobs=[],foes=[],parts=[],pops=[];
    let next=null,rockets=[],ult=0,cx=W/2,fireT=0,meter=0,recoil=0,waveT=2,waveN=0,hearts=3,maxH=3,t=0,anim=0,grace=0,trans=0,done=false,sent=0,peak=0,smashed=0,held=false,bossOut=false,callT=2,msg='',msgT=0,idle=0,built=0,LEN=400,by=0;
    // Tilted view: things shrink with distance (s) and slide towards the middle; at the cannon (d=0) s is 1, so dragging matches the finger.
    const TILT=.95,TOP=104,FAR=1/(1+TILT);let hor=0,cam=0;
    const P=(x,d)=>{if(flat)return{x,y:by-d,s:1};const s=1/Math.max(.35,1+TILT*d/LEN);return{x:W/2+(x-W/2)*s,y:hor+(by-hor)*s,s}};
    const fx=(x,d,n,c,sp)=>{const p=P(x,d);A.puff(parts,p.x,p.y-6*p.s,n,c,sp*(.4+.6*p.s))},pop=(x,d,up,o)=>{const p=P(x,d);pops.push({x:A.clamp(p.x,60,W-60),y:p.y-up*p.s,t:0,s:16,...o})};
    const measure=()=>{built=env.viewH;by=built-62;LEN=Math.max(200,by-88);hor=(TOP-by*FAR)/(1-FAR)};measure();
    function build(i){const st=lv.stages[i],L=st.L,mx=x=>st.flip?W-x:x,gates=(L.g||[]).map(([x,f,w,m,a=0,s=1])=>({x0:mx(x),x:mx(x),f,w,m,a,s,pulse:0}));
      if(st.trap)gates.push({x0:W/2,x:W/2,f:.8,w:st.trap,m:.5,a:110,s:.9,pulse:0});
      return{forts:L.t.map(x=>({x:mx(x),hp:st.hp,max:st.hp,hurt:0,dead:0})),gates,walls:(L.w||[]).map(([x,f,w,h])=>({x:mx(x),f,w,h})),
        saws:(L.s||[]).map(([x,f,r,a,s])=>({x0:mx(x),x:mx(x),f,r,a,s})),pads:(L.b||[]).map(([x,f,w])=>({x:mx(x),f,w}))}}
    function setup(i){si=i;st=lv.stages[i];({forts,gates,walls,saws,pads}=build(i));cam=0;next=null;
      mobs=[];foes=[];rockets=[];waveT=1.6;waveN=0;bossOut=false;callT=2;say(lv.stages.length>1?`Fort ${i+1} of ${lv.stages.length}`:'Level '+lv.n)}
    const say=s=>{msg=s;msgT=1.5};
    function begin(){lv=level(lvN,hard);state='fight';maxH=hearts=3+up.base+(fair?0:Math.min(2,env.stats.hearts||0));meter=0;ult=0;setup(0);A.sfx('go')}
    if(turns)begin();else setup(0);msgT=0;if(turns)msgT=1.5;
    const mob=(x,d,o)=>({x,d,vx:0,hp:1,r:6,mask:0,boost:0,ph:Math.random()*2,sp:68,...o});
    // One more sailor, unless the board is full: then the strength goes to a sailor who is already there.
    function addMob(m){if(mobs.length<CAP)mobs.push(m);else{const o=mobs[Math.random()*mobs.length|0];if(o.hp<4)o.hp+=m.hp}}
    function shoot(){const c=cn();for(const o of c.off){const tough=Math.random()<up.pow*.08;addMob(mob(A.clamp(cx+o+A.rnd(-3,3),14,W-14),16,{hp:tough?2:1,arm:tough}));sent++}recoil=1;meter=Math.min(1,meter+c.off.length/(95-up.champ*4));A.sfx('click')}
    function launch(){if(meter<1)return;meter=0;const ch=ci();mobs.push(mob(cx,18,{hp:champHp(up.champ),r:15,champ:1,ch,sp:ch===1?96:58}));recoil=2;A.sfx('boom');say(CHAMPS[ch].name+'!');msgT=.8;fx(cx,20,16,'#ffffff',140)}
    function spawnFoe(x,d,kind,lane){const big=kind==='big',boss=kind==='boss',hp=boss?st.boss:big?st.big:kind==='shell'?3:1;foes.push({x,d,kind,lane:kind==='run'?(cx>W/2?A.rnd(24,90):A.rnd(W-90,W-24)):lane,hp,max:hp,r:boss?30:big?15:7,sp:boss?17:big?28:kind==='run'?74:40,ph:Math.random()*2,hurt:0})}
    function burst(m){if(m.champ&&m.ch===2&&!m.split){m.split=1;for(let i=0;i<10;i++)addMob(mob(m.x+A.rnd(-22,22),m.d+A.rnd(-14,10),{mask:m.mask}))}}
    // Rocket barrage: loads up as crabs are beaten, then rains on the crabs nearest your cannon and on the forts
    const ULT=()=>130+lv.n*9;
    function barrage(){if(ult<1)return;ult=0;say('Rocket barrage!');A.sfx('go');const near=foes.slice().sort((a,b)=>a.d-b.d),up=forts.filter(f=>!f.dead);
      for(let i=0;i<12;i++){const c=near.length?near[Math.min(near.length-1,i*2)]:null,f=up.length?up[i%up.length]:null,toFort=f&&(i%4===3||!c);const q=toFort?{x:f.x+A.rnd(-20,20),d:LEN-4}:c?{x:c.x+A.rnd(-12,12),d:Math.max(20,c.d-8)}:{x:A.rnd(40,W-40),d:LEN*.6};rockets.push({...q,fort:toFort?f:null,x0:cx,t:-i*.09})}}
    function boom(r){A.sfx('boom');fx(r.x,r.d,14,'#ffb347',190);if(r.fort)hitFort(r.fort,8+lv.n);for(const c of foes){const dx=c.x-r.x,dd=c.d-r.d;if(dx*dx+dd*dd<1100)c.hp-=4}}
    function hitFort(f,n){if(f.dead)return;f.hp-=n;f.hurt=.12;smashed+=n;if(f.hp<=0){f.hp=0;f.dead=.01;A.sfx('boom');fx(f.x,LEN,40,'#ffb347',240);fx(f.x,LEN,24,'#8a7f96',180);pop(f.x,LEN,24,{txt:'Smashed!',s:20})}}
    function end(win){if(done)return;done=true;A.sfx(win?'win':'lose');
      const total=lv.stages.reduce((s,x)=>s+x.hp*x.L.t.length+x.boss,0),pct=A.clamp(Math.round(smashed/total*100),0,100);
      if(turns){env.finish({score:1000+(win?100+hearts*10:pct),big:win?'Fort smashed!':pct+'%',title:win?'The crab forts are flat!':'The crabs got through',lines:[`Biggest crowd: ${peak}`],gold:0,delay:1300});return}
      const first=win&&lv.n===sv.lv;if(first){sv.lv++;A.save()}
      const lines=[`Biggest crowd: ${peak}`,win?`${hearts} hearts left`:`${pct}% of the way there`];
      if(first){const c=CANNONS.find(q=>q.lv===sv.lv),h=CHAMPS.find(q=>q.lv===sv.lv);if(c)lines.push(`New cannon: ${c.name}!`);if(h)lines.push(`New champion: ${h.name}!`)}
      if(win){const open=UPS.filter(u=>sv.up[u.id]<MAXUP),got={};if(open.length){for(let i=0;i<(lv.boss?5:first?3:2);i++){const u=open[Math.random()*open.length|0];got[u.name]=(got[u.name]||0)+1;sv.cards[u.id]++}A.save();lines.push('Card pack: '+Object.entries(got).map(([k,v])=>`${k} ×${v}`).join(', '))}}
      env.finish({score:win?lv.n:lv.n-1,cleared:win,big:win?`Level ${lv.n} beaten!`:'So close!',title:win?(lv.boss?'You beat the Crab King!':'The crab fort is flat!'):'The crabs reached your cannon',lines,gold:win?Math.round((first?24:12)+Math.min(40,lv.n*2)+(lv.boss?20:0)):Math.round(pct/8),delay:1300})}

    // ---- the harbour workshop shown before each level ----
    function buy(i){const u=UPS[i],l=sv.up[u.id];if(l>=MAXUP)return;const c=upCost(l);if(sv.cards[u.id]>=SET){sv.cards[u.id]-=SET;sv.up[u.id]++;A.save();A.sfx('level');return}if(A.S.gold<c){pops.push({x:W/2,y:built*.45,t:0,txt:`You need ${c} gold`,s:18});return}A.S.gold-=c;sv.up[u.id]++;A.save();A.renderAll&&A.renderAll();A.sfx('buy')}
    const pickLv=k=>{lvN=A.clamp(lvN+k,1,sv.lv);lv=level(lvN,hard);A.sfx('click')};
    function cycle(list,key,k){const open=list.map((q,i)=>i).filter(i=>sv.lv>=list[i].lv);sv[key]=open[(open.indexOf(sv[key])+k+open.length)%open.length]||0;A.save();A.sfx('click')}
    const ROWS=[{side:pickLv},{pair:[0,1]},{pair:[2,3]},{side:k=>cycle(CANNONS,'cn',k)},{go:1},{side:k=>cycle(CHAMPS,'ch',k)}],ORDER=[0,1,2,3,5,4];
    let half=0;
    function prep(){
      // the key or tap that closed the card before must not also press Start here
      if(anim<.25){for(const q of['left','right','up','down','pet'])env.hit(q);env.pressed();env.taps.length=0;return}
      const k=(env.hit('right')?1:0)-(env.hit('left')?1:0),v=(env.hit('down')?1:0)-(env.hit('up')?1:0);
      if(v)row=ORDER[A.clamp(ORDER.indexOf(row)+v,0,5)];const R=ROWS[row];
      if(k){if(R.side)R.side(k);else if(R.pair)half=k>0?1:0}
      env.hit('pet');
      if(env.pressed()){if(R.go)begin();else if(R.pair)buy(R.pair[half]);else R.side(1)}
      if(state==='prep')for(const tp of env.taps.splice(0)){const h=rects.find(q=>tp.x>=q.x&&tp.x<=q.x+q.w&&tp.y>=q.y&&tp.y<=q.y+q.h);if(h){h.f();if(state!=='prep')break}}
      env.taps.length=0;held=!!env.ptr.down;fresh=held}
    let fresh=false;// a finger still down from tapping Start doesn't count as letting go of the champion
    function drawPrep(ctx,vh){
      ctx.fillStyle='#0b2530c8';ctx.fillRect(0,0,W,vh);rects=[];const z=Math.min(1,vh/452),X=16,w=W-32;let y=10*z;
      const box=(x,yy,ww,h,on,colr,f)=>{ctx.fillStyle=colr;ctx.beginPath();ctx.roundRect(x,yy,ww,h,10);ctx.fill();if(on){ctx.strokeStyle='#ffd34a';ctx.lineWidth=3;ctx.stroke()}if(f)rects.push({x,y:yy,w:ww,h,f})};
      const small=(s,x,yy,c='#cfe6ee',sz=12)=>{font(ctx,sz*Math.max(.9,z),1);ctx.textAlign='center';ctx.fillStyle=c;ctx.fillText(s,x,yy)};
      const arrows=(yy,h,f)=>{for(const s of[-1,1]){const x=s<0?X:X+w-44;box(x,yy,44,h,false,'#ffffff1c',()=>f(s));ctx.fillStyle='#fff';ctx.beginPath();const mx=x+22,my=yy+h/2;ctx.moveTo(mx+s*7,my);ctx.lineTo(mx-s*5,my-8);ctx.lineTo(mx-s*5,my+8);ctx.fill()}};
      let h=64*z;box(X,y,w,h,row===0,'#17485a');label(ctx,'Level '+lvN+(lv.boss?'  Boss!':''),W/2,y+28*z,24*z,lv.boss?'#ff9d7a':'#fff');small(`${lv.world.name}, ${lv.stages.length} fort${lv.stages.length>1?'s':''}`+(lvN<sv.lv?' (beaten)':''),W/2,y+49*z);if(sv.lv>1)arrows(y,h,q=>{row=0;pickLv(q)});y+=h+8*z;
      h=74*z;for(let i=0;i<4;i++){const u=UPS[i],l=sv.up[u.id],x=X+(i%2)*(w/2+4),ww=w/2-4,yy=y+(i>>1)*(h+8*z),max=l>=MAXUP,c=upCost(l);
        box(x,yy,ww,h,row===1+(i>>1)&&half===i%2,'#1f5a6e',()=>{row=1+(i>>1);half=i%2;buy(i)});font(ctx,16*z);ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText(u.name,x+10,yy+21*z);
        font(ctx,12*Math.max(.9,z),1);ctx.fillStyle='#cfe6ee';ctx.fillText(u.desc(l),x+10,yy+38*z);
        for(let q=0;q<MAXUP;q++){ctx.fillStyle=q<l?'#ffd34a':'#0000004d';ctx.fillRect(x+10+q*9,yy+h-20*z,7,10*z)}
        font(ctx,14*z);ctx.textAlign='right';const cd=sv.cards[u.id],free=cd>=SET;ctx.fillStyle=max||free?'#9fe0a8':A.S.gold>=c?'#ffd34a':'#ff9d9d';ctx.fillText(max?'Max':free?'Free!':c+' gold',x+ww-9,yy+h-11*z);
        if(!max)for(let q=0;q<SET;q++){ctx.fillStyle=q<cd?'#7fd3ff':'#00000040';ctx.beginPath();ctx.roundRect(x+ww-40+q*11,yy+9*z,8,11*z,2);ctx.fill()}}
      y+=2*(h+8*z);h=48*z;
      for(const [r,list,key,kind] of[[3,CANNONS,'cn','cannon'],[5,CHAMPS,'ch','champion']]){const q=list[sv[key]]||list[0],nx=list.find(o=>sv.lv<o.lv);box(X,y,w,h,row===r,'#17485a');
        label(ctx,q.name+' '+kind,W/2,y+21*z,17*z);small(nx?`${nx.name} opens at level ${nx.lv}`:q.desc||'All cannons open',W/2,y+38*z);arrows(y,h,k=>{row=r;cycle(list,key,k)});y+=h+8*z}
      h=Math.min(54,vh-y-10);box(X,y,w,h,row===4,'#e8602c',begin);label(ctx,'Start',W/2,y+h/2+8,24)}

    // ---- the battle ----
    const GAP=70,cell=26,grid=new Map(),key=(x,d)=>((x/cell|0)+40)*1000+(d/cell|0)+40;
    function step(dt){
      t+=dt;const zz=LEN/400;
      // moving pieces
      for(const g of gates){g.x=A.clamp(g.x0+Math.sin(t*g.s)*g.a,g.w/2+8,W-g.w/2-8)}for(const s of saws)s.x=A.clamp(s.x0+Math.sin(t*s.s)*s.a,s.r+8,W-s.r-8);
      // crab waves come out of the forts that still stand
      const alive=forts.filter(f=>!f.dead);
      if(alive.length&&(waveT-=dt)<=0){waveT=st.every;waveN++;const n=Math.max(1,Math.round(st.wave/alive.length));for(const f of alive){const lane=A.rnd(34,W-34);for(let i=0;i<n;i++)if(foes.length<150)spawnFoe(A.clamp(f.x+A.rnd(-34,34),12,W-12),LEN-6-Math.random()*22,Math.random()<st.fast?'run':Math.random()<st.shell?'shell':'sm',lane+A.rnd(-26,26));if(st.big&&waveN%2===0)spawnFoe(f.x,LEN-8,'big',lane)}}
      if(st.boss&&!bossOut&&!alive.length){bossOut=true;spawnFoe(W/2,LEN-4,'boss');say('The Crab King!');A.sfx('alarm')}
      // from level 6 a fort that nobody is hitting patches itself up; the Crab King keeps calling helpers
      if(st.mend)for(const f of alive){f.calm=f.hurt>0?0:(f.calm||0)+dt;if(f.calm>3&&f.hp<f.max){const n=Math.min(f.max-f.hp,f.max*.02*dt);f.hp+=n;smashed-=n}}
      const boss=bossOut&&foes.find(c=>c.kind==='boss');if(boss&&(callT-=dt)<=0){callT=3.2;for(let i=0;i<Math.min(14,5+lv.n*.5);i++)if(foes.length<150)spawnFoe(A.clamp(boss.x+A.rnd(-60,60),12,W-12),boss.d-A.rnd(0,24),i%4===0?'run':'sm',A.rnd(30,W-30))}
      for(const r of rockets){r.t+=dt;if(r.t>=.7&&!r.done){r.done=true;boom(r)}}rockets=rockets.filter(r=>!r.done);
      grid.clear();for(const m of mobs){const k=key(m.x,m.d),a=grid.get(k);a?a.push(m):grid.set(k,[m])}
      const king=bossOut?foes.find(c=>c.kind==='boss'):null;
      // the crew
      const added=[];
      for(const m of mobs){const d0=m.d,sp=m.sp*zz*(m.boost>0?1.9:1);m.boost-=dt;m.ph+=dt*7;
        let f=null;if(d0>LEN*.74)for(const q of alive)if(!f||Math.abs(q.x-m.x)<Math.abs(f.x-m.x))f=q;
        if(f)m.vx=A.clamp((f.x-m.x)*3,-sp,sp);else if(king&&d0>king.d-90)m.vx=A.clamp((king.x-m.x)*3,-sp,sp);else m.vx*=1-Math.min(1,6*dt);
        // keep a little space between sailors
        const cx0=m.x/cell|0,cd0=m.d/cell|0;for(let ix=cx0-1;ix<=cx0+1;ix++)for(let id=cd0-1;id<=cd0+1;id++){const a=grid.get((ix+40)*1000+id+40);if(!a)continue;for(let i=0;i<a.length&&i<12;i++){const o=a[i];if(o===m)continue;const dx=m.x-o.x,dd=m.d-o.d,rr=(m.r+o.r)*.8,q=dx*dx+dd*dd;if(q<rr*rr&&o.r>=m.r){const l=Math.sqrt(q)||1,p=(rr-l)*5*dt;m.x+=(q?dx/l:Math.random()-.5)*p;m.d+=(dd/l)*p*.5}}}
        m.x+=m.vx*dt;m.d+=king&&d0>king.d+10?-sp*dt:sp*dt;m.x=A.clamp(m.x,m.r+6,W-m.r-6);
        for(const w of walls)block(m,w,1,sp,dt);
        for(let i=0;i<gates.length;i++){const g=gates[i],gd=g.f*LEN;if(!(m.mask&1<<i)&&d0<gd&&m.d>=gd&&Math.abs(m.x-g.x)<g.w/2){m.mask|=1<<i;g.pulse=1;if(g.m<1){if(m.champ)m.hp*=.5;else if(Math.random()<.5){m.hp=0;fx(m.x,m.d,2,'#ff5a5a',70)}continue}A.sfx('coin');
          for(let k=1;k<g.m;k++)added.push(mob(A.clamp(m.x+A.rnd(-g.w*.35,g.w*.35),12,W-12),m.d+A.rnd(-8,10),{hp:m.champ?champHp(up.champ):m.arm?2:1,arm:m.arm,champ:m.champ,ch:m.ch,r:m.r,sp:m.sp,mask:m.mask}))}}
        for(const p of pads)if(Math.abs(m.d-p.f*LEN)<9&&Math.abs(m.x-p.x)<p.w/2)m.boost=.9;
        for(const s of saws){const dx=m.x-s.x,dd=m.d-s.f*LEN;if(dx*dx+dd*dd<(s.r+m.r*.5)**2){if(m.champ){m.hp-=12*dt}else m.hp=0;if(m.hp<=0)fx(m.x,m.d,3,'#ffffff',70)}}
        if(m.d>=LEN-2){let f2=null;for(const q of alive)if(!q.dead&&Math.abs(q.x-m.x)<46)f2=q;
          if(f2){hitFort(f2,Math.ceil(m.hp)*(m.champ&&m.ch===1?2:1));fx(m.x,LEN,2,col,90);burst(m);m.hp=0;A.sfx(m.champ?'boom':'stomp')}else m.d=LEN-2}}
      for(const m of added)addMob(m);
      // the crabs
      for(const c of foes){const sp=c.sp*zz;c.ph+=dt*6;c.hurt-=dt;let tx=null,td=1e9,fight=false;
        const R=c.r>20?3:2,cx0=c.x/cell|0,cd0=c.d/cell|0;
        for(let ix=cx0-R;ix<=cx0+R;ix++)for(let id=cd0-R;id<=cd0+R;id++){const a=grid.get((ix+40)*1000+id+40);if(!a)continue;for(const m of a){if(m.hp<=0||c.hp<=0)continue;const dx=c.x-m.x,dd=c.d-m.d,q=dx*dx+dd*dd,rr=c.r+m.r;
          if(q<td){td=q;tx=m.x}
          if(q<rr*rr){fight=true;if(c.hp>1&&m.hp>2){const n=22*dt;c.hp-=n;m.hp-=n}else{const n=Math.min(c.hp,m.hp);c.hp-=n;m.hp-=n}c.hurt=.08;if(c.kind==='boss')smashed+=1;if(m.hp<=0){burst(m);fx(m.x,m.d,2,col,80)}}
          else if(!m.champ&&q<2400)m.x+=A.clamp(dx,-1,1)*20*dt}}
        if(c.hp<=.01){c.hp=0;const b=c.r>7;if(lv.n>=2)ult=Math.min(1,ult+(b?8:1)/ULT());fx(c.x,c.d,b?18:4,'#e2513a',b?170:90);if(b){pop(c.x,c.d,20,{txt:c.kind==='boss'?'Crab King beaten!':'Crunch!'});A.sfx('boom')}continue}
        if(!fight){if(c.lane!=null)c.x+=A.clamp((c.lane-c.x)*2,-sp*1.1,sp*1.1)*dt;c.d-=sp*dt}else c.d-=sp*.25*dt;
        c.x=A.clamp(c.x,c.r+4,W-c.r-4);for(const w of walls)if(c.r<20)block(c,w,-1,sp,dt);
        if(c.d<=14){const n=c.kind==='boss'?99:c.kind==='big'?3:1;c.hp=0;hearts=Math.max(0,hearts-n);A.sfx('hit');fx(c.x,14,12,'#ff5a5a',130);pop(c.x,40,0,{txt:n===1?'-1 heart':n>9?'Stomped!':`-${n} hearts`,c:'#ffb0a8'})}}
      mobs=mobs.filter(m=>m.hp>0);foes=foes.filter(c=>c.hp>0);peak=Math.max(peak,mobs.length);
      if(hearts<=0){end(false);return}
      if(forts.every(f=>f.dead)&&(!st.boss||bossOut&&!foes.some(c=>c.kind==='boss'))){for(const c of foes)fx(c.x,c.d,4,'#e2513a',100);foes=[];if(si+1<lv.stages.length){trans=2;next=build(si+1);rockets=[];say('Onward!');A.sfx('level')}else end(true)}}
    // Solid walls: anyone who walks into one slides along it to the nearer end.
    function block(m,w,dir,sp,dt){const wd=w.f*LEN,h=w.h/2+m.r*.5,ww=w.w/2+m.r*.7;if(Math.abs(m.x-w.x)<ww&&Math.abs(m.d-wd)<h){const inX=ww-Math.abs(m.x-w.x),inD=h-Math.abs(m.d-wd);if(inX<4||inX<inD)m.x+=Math.sign(m.x-w.x||1)*Math.min(inX,120*dt);else{m.d=wd-dir*h;m.x+=Math.sign(m.x-w.x||m.ph-1)*sp*1.1*dt}}}

    const quad=(ctx,x1,d1,x2,d2,col)=>{const a=P(x1,d1),b=P(x2,d1),c=P(x2,d2),e=P(x1,d2);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(e.x,e.y);ctx.fill()};
    const DECO=[[-70,.2,0],[430,.42,1],[-90,.75,1],[440,.95,0],[-60,1.3,1],[425,1.55,0]];
    // The track is drawn in strips that slide past while the cannon rolls forward
    function ground(ctx,vh){const wd=lv.world,far=LEN*1.5,near=-90,step=34;ctx.fillStyle=wd.sea;ctx.fillRect(0,0,W,vh);
      ctx.fillStyle='#ffffff2e';for(let i=0;i<26;i++){const d=((i*137.5-cam)%(LEN*1.6)+LEN*1.6)%(LEN*1.6)-60,p=P(i%2?-60-(i*53)%260:W+60+(i*71)%260,d);ctx.fillRect(p.x-14*p.s,p.y+Math.sin(anim*2+i)*1.5,28*p.s,2.4*p.s)}
      if(!flat)for(const [x,f,k] of DECO){const d=f*LEN*1.2-cam;if(d<-60||d>far)continue;const p=P(x,d),z=p.s*1.5;ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);
        if(k){ell(ctx,0,0,24,7,'#e9d39a');ctx.strokeStyle='#8a5a34';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-1);ctx.quadraticCurveTo(-4,-18,3,-32);ctx.stroke();ctx.strokeStyle='#2f9e57';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();for(const [a,b] of[[-17,-27],[-12,-40],[5,-46],[19,-38],[20,-25]]){ctx.moveTo(3,-32);ctx.quadraticCurveTo(3+(a-3)*.6,b-6,a,b)}ctx.stroke()}
        else{ctx.fillStyle='#8c5a34';ctx.beginPath();ctx.moveTo(-18,-5);ctx.lineTo(18,-5);ctx.lineTo(12,4);ctx.lineTo(-12,4);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(1,-34);ctx.lineTo(16,-8);ctx.lineTo(1,-8);ctx.fill();ctx.fillStyle='#f0372f';ctx.beginPath();ctx.moveTo(-2,-28);ctx.lineTo(-12,-8);ctx.lineTo(-2,-8);ctx.fill()}ctx.restore()}
      quad(ctx,-3,near-6,W+3,far,A.shade(wd.line,-.35));const k0=Math.floor((near+cam)/step);
      for(let k=k0;(k*step-cam)<far;k++){const a=Math.max(near,k*step-cam),b=Math.min(far,(k+1)*step-cam);if(b<=a)continue;quad(ctx,5,a,W-5,b,k%2?wd.a:wd.b);if(wd.plank)quad(ctx,5,a,W-5,a+1.6,wd.line);
        for(const e of[0,W-9])quad(ctx,e,a,e+9,b,k%2?'#f4f1e8':'#f0484a')}
      const g=ctx.createLinearGradient(0,0,0,vh*.3);g.addColorStop(0,'#ffffff40');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh*.3)}
    function drawFort(ctx,f,off=0){const p=P(f.x,LEN+off),sh=f.hurt>0?Math.sin(anim*90)*2:0,z=flat?1:p.s*1.62;ctx.save();ctx.translate(p.x+sh,p.y);ctx.scale(z,z);
      if(f.dead){ell(ctx,0,4,42,10,'#00000044');for(let i=0;i<9;i++){ctx.fillStyle=i%2?'#a32a35':'#c9414a';ctx.beginPath();ctx.roundRect(-38+i*9,-6-(i*7%11),11,10,3);ctx.fill()}ctx.restore();return}
      const R='#e0424a';ell(ctx,0,4,48,10,'#00000050');
      const tower=(x,w,h,c)=>{const g=ctx.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,A.shade(c,.22));g.addColorStop(.5,c);g.addColorStop(1,A.shade(c,-.3));ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x-w,-h,w*2,h+4,4);ctx.fill();ell(ctx,x,-h,w,w*.3,A.shade(c,.35));for(const q of[-.75,0,.75]){ctx.fillStyle=g;ctx.fillRect(x+q*w-w*.2,-h-6,w*.4,7)}};
      tower(0,27,38,R);tower(-36,12,52,'#c9333d');tower(36,12,52,'#c9333d');
      for(const q of[-36,36]){ctx.fillStyle='#6b2430';ctx.fillRect(q-.8,-76,1.6,20);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(q+.8,-76);ctx.lineTo(q+13+Math.sin(anim*5+q)*1.5,-71.5);ctx.lineTo(q+.8,-67);ctx.fill()}
      ctx.fillStyle='#4a1018';ctx.beginPath();ctx.roundRect(-13,-20,26,24,[13,13,0,0]);ctx.fill();for(const q of[-5,5]){ell(ctx,q,-8,2.4,2.8,'#ffd34a');ell(ctx,q,-7.4,1,1.4,'#241b30')}
      const k=f.hp/f.max;if(k<.66){ctx.strokeStyle='#4a1018';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-24,-34);ctx.lineTo(-17,-24);ctx.lineTo(-22,-12);if(k<.33){ctx.moveTo(24,-34);ctx.lineTo(17,-22);ctx.lineTo(23,-12);ctx.moveTo(-40,-46);ctx.lineTo(-34,-30)}ctx.stroke()}
      ctx.restore();const y=p.y-60*z;ctx.fillStyle='#14303a';ctx.beginPath();ctx.roundRect(p.x-32,y-11,64,22,8);ctx.fill();ctx.fillStyle=k>.5?'#f0372f':'#ff8a3c';ctx.beginPath();ctx.roundRect(p.x-30,y-9,Math.max(5,60*k),18,6);ctx.fill();label(ctx,String(Math.ceil(f.hp)),p.x,y+6,17)}
    function drawGate(ctx,g,off=0){const p=P(g.x,g.f*LEN+off),z=p.s,w=g.w*z,h=(flat?27:40)*z,y=p.y,c=g.m<1?'#ff3b4e':g.m>=4?'#ffa31a':g.m===3?'#a86bff':'#19b5ff';
      if(g.a&&!off){quad(ctx,Math.max(12,g.x0-g.a-g.w/2),g.f*LEN-2,Math.min(W-12,g.x0+g.a+g.w/2),g.f*LEN+2,'#00000026')}
      const gr=ctx.createLinearGradient(0,y-h,0,y);gr.addColorStop(0,c+'e0');gr.addColorStop(1,c+'78');ctx.fillStyle=gr;ctx.fillRect(p.x-w/2,y-h,w,h);ctx.fillStyle='#ffffff30';ctx.beginPath();ctx.moveTo(p.x-w*.42,y);ctx.lineTo(p.x-w*.18,y-h);ctx.lineTo(p.x-w*.02,y-h);ctx.lineTo(p.x-w*.26,y);ctx.fill();
      if(g.pulse>0){ctx.fillStyle=`rgba(255,255,255,${g.pulse*.45})`;ctx.fillRect(p.x-w/2,y-h,w,h)}
      ctx.fillStyle='#fff';ctx.fillRect(p.x-w/2,y-h-2*z,w,3*z);for(const q of[-1,1]){ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(p.x+q*w/2-3*z,y-h-5*z,6*z,h+8*z,3*z);ctx.fill();ell(ctx,p.x+q*w/2,y-h-5*z,4.6*z,4.6*z,c)}
      label(ctx,g.m<1?'÷2':'×'+g.m,p.x,y-h*.5+10*z,(flat?22:30)*z*(1+g.pulse*.15))}
    function board(ctx,B,off,items){const at=(d,f)=>{d+=off;if(d>-70&&d<LEN*1.5)items.push([d,f])};
      for(const p of B.pads){const d=p.f*LEN+off;if(d<-70)continue;quad(ctx,p.x-p.w/2,d-14,p.x+p.w/2,d+14,'#1fd08a');for(let i=-1;i<2;i++){const o=(anim*26)%14-7,a=P(p.x+i*20-7,d-6+o),b=P(p.x+i*20,d+4+o),c=P(p.x+i*20+7,d-6+o);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.fill()}}
      for(const f of B.forts)at(LEN,()=>drawFort(ctx,f,off));for(const g of B.gates)at(g.f*LEN,()=>drawGate(ctx,g,off));
      for(const w of B.walls)at(w.f*LEN-w.h/2,()=>{const d=w.f*LEN+off,a=w.x-w.w/2,b=w.x+w.w/2,n=P(a,d-w.h/2),m=P(b,d-w.h/2),fa=P(a,d+w.h/2),fb=P(b,d+w.h/2),h=(flat?9:20)*n.s,hf=(flat?9:20)*fa.s;ctx.fillStyle='#7c4c28';ctx.fillRect(n.x,n.y-h,m.x-n.x,h);
        const side=n.x>W/2?[n,fa]:[m,fb];if(!flat){ctx.fillStyle='#8f5a31';ctx.beginPath();ctx.moveTo(side[0].x,side[0].y);ctx.lineTo(side[1].x,side[1].y);ctx.lineTo(side[1].x,side[1].y-hf);ctx.lineTo(side[0].x,side[0].y-h);ctx.fill()}
        ctx.fillStyle='#c08850';ctx.beginPath();ctx.moveTo(n.x,n.y-h);ctx.lineTo(m.x,m.y-h);ctx.lineTo(fb.x,fb.y-hf);ctx.lineTo(fa.x,fa.y-hf);ctx.closePath();ctx.fill();ctx.strokeStyle='#8f5a31';ctx.lineWidth=2;ctx.stroke()});
      for(const s of B.saws)at(s.f*LEN,()=>{const p=P(s.x,s.f*LEN+off),r0=s.r*p.s;ell(ctx,p.x,p.y+5*p.s,r0*1.05,r0*(flat?.6:.5),'#00000040');ctx.save();ctx.translate(p.x,p.y);if(!flat)ctx.scale(1,.55);ctx.rotate(anim*5*(s.s<0?-1:1));ctx.fillStyle='#7d8b98';ctx.beginPath();for(let i=0;i<20;i++){const an=i*Math.PI/10,r=i%2?r0*.74:r0*1.08;ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r)}ctx.fill();ell(ctx,0,0,r0*.62,r0*.62,'#cdd7de');ell(ctx,0,0,r0*.2,r0*.2,'#f0372f');ctx.restore()})}
    function drawBattle(ctx,vh){
      ground(ctx,vh);const items=[];if(next)board(ctx,next,LEN+GAP-cam,items);board(ctx,{forts,gates,walls,saws,pads},-cam,items);
      const Z=flat?.82:1.12;
      for(const m of mobs)if(m.d<LEN*1.5)items.push([m.d,()=>{const p=P(m.x,m.d);put(ctx,m.champ?champ(m.ch,col,m.ph%2<1?0:1):sailor(col,m.ph%2<1?0:1,m.arm),p.x,p.y,p.s*(m.champ?(flat?1:1.25):Z))}]);
      for(const c of foes)items.push([c.d,()=>{const p=P(c.x,c.d),boss=c.kind==='boss',z=p.s*(boss?3.6:c.kind==='big'?2:.98)*(flat?.8:1.08);if(c.hurt>0)ctx.globalAlpha=.75;put(ctx,crab(c.ph%2<1?0:1,c.kind),p.x,p.y+(boss?8:0),z);ctx.globalAlpha=1;if(c.r>7){const w=boss?74:28,yy=p.y-33*z;ctx.fillStyle='#14303a';ctx.fillRect(p.x-w/2,yy,w,7);ctx.fillStyle='#ff5a4a';ctx.fillRect(p.x-w/2+1,yy+1,(w-2)*Math.max(0,c.hp/c.max),5)}}]);
      items.sort((a,b)=>b[0]-a[0]);for(const i of items)i[1]();
      for(const r of rockets)if(r.t>0){const k=r.t/.7,a=P(r.x0,10),b=P(r.x,r.d),x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k-Math.sin(k*Math.PI)*110;ell(ctx,b.x,b.y,16*b.s,7*b.s,'#ff3b4e55');const x2=a.x+(b.x-a.x)*(k+.03),y2=a.y+(b.y-a.y)*(k+.03)-Math.sin((k+.03)*Math.PI)*110;ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(y2-y,x2-x));ell(ctx,-11,0,7,3,'#ffb347');ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.roundRect(-8,-3.4,14,6.8,3);ctx.fill();ctx.fillStyle='#f0372f';ctx.beginPath();ctx.moveTo(5,-3.4);ctx.lineTo(12,0);ctx.lineTo(5,3.4);ctx.fill();ctx.restore()}
      // your cannon, seen from behind, with the champion meter on its carriage
      const c=cn(),roll=trans>0?Math.sin(anim*24)*.8:0;ctx.save();ctx.translate(cx,by+30+roll);const wide=c.off.length>1?36:24;ell(ctx,0,14,wide+8,8,'#00000045');
      for(const s of[-1,1]){const x=s*wide;ctx.fillStyle='#27323d';ctx.beginPath();ctx.roundRect(x-6,-10,12,26,6);ctx.fill();ctx.fillStyle='#ffcf3a';ctx.fillRect(x-6,-1,12,4);ctx.fillRect(x-6,7,12,3)}
      ctx.fillStyle=glossy(ctx,0,0,wide,'#3a4c5e');ctx.beginPath();ctx.roundRect(-wide+3,-8,wide*2-6,22,8);ctx.fill();
      for(const o of c.off){const k=c.off.length>1?.7:1;ctx.save();ctx.translate(o,-6+recoil*5);ctx.scale(k*(1+recoil*.06),k);const g=ctx.createLinearGradient(-15,0,15,0);g.addColorStop(0,'#1f6fd6');g.addColorStop(.35,'#7dbdff');g.addColorStop(1,'#1a5cb4');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-15,10);ctx.lineTo(-11,-34);ctx.lineTo(11,-34);ctx.lineTo(15,10);ctx.quadraticCurveTo(0,20,-15,10);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(-13.5,-39,27,9,4);ctx.fill();ell(ctx,0,-38,9.5,2.8,'#123');ctx.restore()}
      const mw=wide*2-10,full=meter>=1;ctx.fillStyle='#0d1c26';ctx.beginPath();ctx.roundRect(-mw/2-2,3,mw+4,10,5);ctx.fill();ctx.fillStyle=full?(anim%.4<.2?'#fff2a8':'#ffcf3a'):'#ffcf3a';ctx.beginPath();ctx.roundRect(-mw/2,5,Math.max(4,mw*meter),6,3);ctx.fill();ctx.restore();
      if(full&&state==='fight')label(ctx,'Champion ready!',A.clamp(cx,64,W-64),vh-5,14,'#ffe48a');
      // rocket button, bottom left
      if(state==='fight'&&lv.n>=2){const on=ult>=1,x=30,y=vh-30,r=on?22+Math.sin(anim*7)*1.5:20;ell(ctx,x,y,r+3,r+3,'#0d1c26cc');ctx.strokeStyle=on?'#ffcf3a':'#ff7a3c';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*ult);ctx.stroke();ctx.globalAlpha=on?1:.45;ctx.save();ctx.translate(x,y);ctx.rotate(-Math.PI/4);ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.roundRect(-9,-4.5,15,9,4);ctx.fill();ctx.fillStyle='#f0372f';ctx.beginPath();ctx.moveTo(5,-4.5);ctx.lineTo(13,0);ctx.lineTo(5,4.5);ctx.fill();ell(ctx,-11,0,4,2.4,'#ffb347');ctx.restore();ctx.globalAlpha=1;if(on)label(ctx,'▲',x,y-26,13,'#ffe48a')}
      A.drawParts(ctx,parts);
      if(state==='fight'&&mobs.length>25)label(ctx,String(mobs.length),cx,by-26,20,'#fff')}
    return{
      canMath:()=>state==='prep'||trans>0||(calm&&!mobs.length)||!calm,
      get dbg(){return{get state(){return state},get mobs(){return mobs},get foes(){return foes},get forts(){return forts},get gates(){return gates},get hearts(){return hearts},get lv(){return lv},get si(){return si},get t(){return t},get trans(){return trans},get ult(){return ult},set ult(v){ult=v},barrage,get meter(){return meter},set meter(v){meter=v},get cx(){return cx},launch,get peak(){return peak},get done(){return done},get LEN(){return LEN},begin,sv,setLevel(n){lvN=n;lv=level(n,hard)}}},
      update(dt){anim+=dt;parts=A.stepParts(parts,dt,260);pops=pops.filter(p=>(p.t+=dt)<1.1);msgT-=dt;recoil=Math.max(0,recoil-dt*9);
        for(const g of gates)g.pulse=Math.max(0,g.pulse-dt*4);for(const f of forts)f.hurt-=dt;
        if(Math.abs(env.viewH-built)>1){const o=LEN;measure();for(const m of mobs.concat(foes))m.d*=LEN/o}
        if(state==='prep'){prep();return}
        for(const k of['left','right','down','jump'])env.hit(k);const rocket=env.hit('up')||env.taps.some(q=>q.x<58&&q.y>env.viewH-58);env.taps.length=0;
        if(done){env.pressed();return}
        const k=env.keys,p=env.ptr,tap=env.pressed(),call=env.hit('pet');
        if(trans>0){trans-=dt;t+=dt;const q=A.clamp(1-trans/1.8,0,1);cam=(LEN+GAP)*q*q*(3-2*q);cx+=(W/2-cx)*Math.min(1,3*dt);for(const m of mobs){m.d+=150*dt;m.ph+=dt*9}held=p.down;if(trans<=0)setup(si+1);return}
        const dir=(k.right?1:0)-(k.left?1:0);
        if(p.down){cx+=A.clamp(p.x-cx,-900*dt,900*dt)}else cx+=dir*230*dt;
        const edge=22+(cn().off.length>1?14:0);cx=A.clamp(cx,edge,W-edge);
        if(call||(held&&!p.down&&!fresh)){if(meter>=1){launch();grace=.35}}
        if(rocket&&ult>=1){barrage();grace=1.8}
        if(!p.down)fresh=false;held=p.down;grace-=dt;
        const firing=k.jump||p.down;fireT-=dt;if((firing||tap)&&fireT<=0){shoot();fireT=1/((6+up.rate*.7)*cn().k)}
        const on=!calm||firing||tap||dir||k.up||grace>0;idle=on?0:idle+dt;if(on)step(dt)},
      hud(){return state==='prep'?[['level',String(lvN)],['gold',String(A.S.gold)]]:[['level',String(lv.n)],['fort',(si+1)+'/'+lv.stages.length],['hearts',String(hearts)]]},
      draw(ctx,vh){drawBattle(ctx,vh);if(state==='prep')drawPrep(ctx,vh);
        else if(!done&&idle>.6&&trans<=0){ctx.fillStyle='#0b2530b0';ctx.beginPath();ctx.roundRect(W/2-125,vh*.52-24,250,48,12);ctx.fill();label(ctx,t<1?'Hold Fire, or drag here':'Paused. Hold Fire to go on',W/2,vh*.52+7,18)}
        if(msgT>0&&state==='fight')label(ctx,msg,W/2,vh*.4,32*Math.min(1,.6+(1.5-msgT)*2),'#ffe48a');
        for(const p of pops){ctx.globalAlpha=Math.min(1,(1.1-p.t)*2.5);label(ctx,p.txt,p.x,p.y-p.t*22,p.s||16,p.c||'#ffe48a')}ctx.globalAlpha=1}
    }}
});
})();
