// Crew Cannon: fire a crew of little sailors up the pier, through gates that multiply them, and smash the crab forts at the far end.
// A crowd battler: hold Fire (or drag on the board), aim for the gates, launch the champion when its meter is full.
// The rules run on a flat board (x across, d = distance from the cannon); P(x,d) places that on screen, either tilted behind the cannon or flat.
// Progress and upgrades live in S.crew {v, lv (highest level open), up:{rate,pow,champ,base}, cards (same ids), cn (cannon), ch (champion),
// bricks, shields, flags (raids left), stars, harb (harbours finished), b (6 building steps), log (attacks), inc (attack going on now), next (battles until one)}.
(()=>{
const A=Arcade,W=A.W,CAP=320;
const UPS=[
  {id:'rate',name:'Fast loader',desc:l=>`${(6+l*.7).toFixed(1)} sailors a second`},
  {id:'pow',name:'Tough crew',desc:l=>`${l*8}% wear armour`},
  {id:'champ',name:'Champion',desc:l=>`${champHp(l)} strength`},
  {id:'base',name:'Strong wall',desc:l=>`${3+l} hearts`}];
const MAXUP=8,SET=3,BLUE='#2f8dff',upCost=l=>Math.round(30*Math.pow(1.45,l)/5)*5;
// Enemies: health, speed, and the hearts you lose if one gets in. Big crabs, forts and the Crab King get their health from level().
const FOE={sm:{hp:1,sp:40,leak:1},run:{hp:1,sp:74,leak:1},shell:{hp:3,sp:40,leak:1},big:{sp:28,leak:3},boss:{sp:17,leak:99}};
const RUNLV=2,SHELLLV=4,BOSSEVERY=5;// first levels with runners and shell crabs; a Crab King every so many levels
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
const save=()=>{const S=A.S;if(!S.crew||typeof S.crew!=='object')S.crew={};const c=S.crew;c.v=1;c.lv=c.lv||1;c.up=Object.assign({rate:0,pow:0,champ:0,base:0},c.up);c.cards=Object.assign({rate:0,pow:0,champ:0,base:0},c.cards);c.cn=c.cn|0;c.ch=c.ch|0;
  for(const [k,v] of [['bricks',20],['shields',1],['flags',2],['stars',0],['harb',0],['next',1],['raids',0],['revs',0]])if(!Number.isFinite(c[k]))c[k]=v;if(!Array.isArray(c.b)||c.b.length!==6)c.b=[0,0,0,0,0,0];if(!Array.isArray(c.log))c.log=[];return c};
// ---------- harbours: build yours, raid the computer captains, take revenge ----------
const RIV=[['Rusty Rex','#e07b2c'],['Salty Sue','#e0489a'],['Inky Ivan','#6a4fd0'],['Foggy Finn','#5c7f8f'],['Pearl Pia','#c79bd8'],['Mossy Mo','#4d9a3f'],['Stormy Stella','#c22f4e'],['Barnacle Bill','#8a6a3a']].map(([name,col],i)=>({i,name,col}));
const BLD=['Sea wall','Lighthouse','Market','Crane','Fish cafe','Statue'],STEPS=3,MAXSH=3,MAXFL=5;
const TIERS=[['Deckhand',0,'#b7c4cc'],['Bronze',25,'#d08a4e'],['Silver',70,'#c9d6e0'],['Gold',140,'#ffcf3a'],['Diamond',240,'#7fe0ff'],['Champion',380,'#ff8a5c'],['Legend',560,'#e39bff']];
const tierOf=n=>{let k=0;TIERS.forEach((q,i)=>{if(n>=q[1])k=i});return k};
const stepCost=(c,i)=>15+c.b[i]*10+Math.min(10,c.harb)*8;
// (Layout 3 has one small gate near the front, too little to beat three targets with.) Raids are one battle: three targets of a captain, or (def) their landing camp, which is closed until you have held out for a while
function mission(kind,r,n,hard){const l=level(n,hard),last=l.stages[Math.min(1,l.stages.length-1)],q=last.L===LAY[3]&&n>3?l.stages[0]:last,all=q.hp*q.L.t.length,def=kind==='def',k=A.clamp((n-2)/6,0,1),t=def?[180]:[72,180,288];
  return{n,boss:false,kind,rival:RIV[r],world:WORLDS[r%WORLDS.length],stages:[{...q,L:{...q.L,t},hp:Math.round(all*(def?.7+k*.8:1.05+k*.55)/t.length),wave:Math.round(q.wave*(def?1.15+k*.75:1+k*.25)),boss:0,mend:false,hold:def?25:0,every:q.every*(def?.8:1)}]}}
let backTo='';// the page to come back to after a raid
// Everything about level n. Layouts repeat in a different order while the numbers grow, so there is always a next level.
function level(n,hard){
  const boss=n%BOSSEVERY===0,count=n<3?1:n<9?2:3,m=[1,.65,1.4][hard],stages=[],e=n<=15?2.3+n*1.1:18.8+(n-15)*.6;// e: how tough it is; climbs fast at first, then slowly, so late levels stay beatable with upgrades
  for(let i=0;i<count;i++){const L=LAY[n<=3?(n-1+i)%3:(n*3+i*7)%LAY.length];
    const hp=Math.round((110+e*34+i*30)*m/L.t.length);
    stages.push({L,hp,flip:n>3&&(n+i)%2===1,boss:boss&&i===count-1?Math.round((90+e*20)*m):0,
      every:Math.max(2.1,3.6-e*.07),wave:Math.round((8+e*1.7+i*2)*m),big:n>=2?Math.round((9+e*1.3)*m):0,fast:n>=RUNLV?Math.min(.35,.08+e*.012):0,shell:n>=SHELLLV?Math.min(.5,.02+e*.02):0,mend:n>=6,trap:n>=3?Math.min(130,80+n*2):0})}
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

// The numbers for the stat book (js/books.js)
A.STATS.crew={FOE,RUNLV,SHELLLV,BOSSEVERY,MAXUP,level,champHp,CANNONS,CHAMPS,UPS};
A.register({
  id:'crew',name:'Crew Cannon',tag:'Multiply your crew through the gates and smash the crab fort!',
  blurb:'Fire a stream of little sailors up the pier. Every sailor who runs through a gate gets multiplied, so aim for the big numbers, build a huge crowd and flatten the crab fort. Beat a level to open the next one. There is a boss every 5 levels.',
  how:['Hold Fire and move left and right, or drag on the board','Send your crew through the ×2, ×3 and ×5 gates','When the meter is full, press Champion (or let go of the board)','Smash crabs to load the rockets, then press ▲ for a rocket barrage','Don\'t let crabs reach your cannon: each one costs a heart. Orange crabs run fast!','Red ÷2 gates take away half your crew, so go around them','Every win gives a card pack: 3 cards of a kind make an upgrade free','Win bricks to build My harbour. Computer captains will raid it: counterattack, or take revenge later!'],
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
    let page=backTo||'main',foc=0,job=null,holdT=0,side=1,note='',noteT=0;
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
    function setup(i){si=i;st=lv.stages[i];holdT=st.hold||0;({forts,gates,walls,saws,pads}=build(i));cam=0;next=null;
      mobs=[];foes=[];rockets=[];waveT=1.6;waveN=0;bossOut=false;callT=2;say(lv.kind==='def'?'Hold them off!':lv.kind?`Raid ${lv.rival.name}!`:lv.stages.length>1?`Fort ${i+1} of ${lv.stages.length}`:'Level '+lv.n)}
    const say=s=>{msg=s;msgT=1.5};
    function begin(j){job=j&&j.kind?j:null;backTo=job?'base':'';lv=job?mission(job.kind,job.r,job.n,hard):level(lvN,hard);state='fight';maxH=hearts=3+up.base+(fair?0:Math.min(2,env.stats.hearts||0));meter=0;ult=0;setup(0);A.sfx('go')}
    if(turns)begin();else setup(0);msgT=0;if(turns)msgT=1.5;
    const mob=(x,d,o)=>({x,d,vx:0,hp:1,r:6,mask:0,boost:0,ph:Math.random()*2,sp:68,...o});
    // One more sailor, unless the board is full: then the strength goes to a sailor who is already there.
    function addMob(m){if(mobs.length<CAP)mobs.push(m);else{const o=mobs[Math.random()*mobs.length|0];if(o.hp<4)o.hp+=m.hp}}
    function shoot(){const c=cn();for(const o of c.off){const tough=Math.random()<up.pow*.08;addMob(mob(A.clamp(cx+o+A.rnd(-3,3),14,W-14),16,{hp:tough?2:1,arm:tough}));sent++}recoil=1;meter=Math.min(1,meter+c.off.length/(95-up.champ*4));A.sfx('click')}
    function launch(){if(meter<1)return;meter=0;const ch=ci();mobs.push(mob(cx,18,{hp:champHp(up.champ),r:15,champ:1,ch,sp:ch===1?96:58}));recoil=2;A.sfx('boom');say(CHAMPS[ch].name+'!');msgT=.8;fx(cx,20,16,'#ffffff',140)}
    function spawnFoe(x,d,kind,lane){const big=kind==='big',boss=kind==='boss',F=FOE[kind],hp=boss?st.boss:big?st.big:F.hp;foes.push({x,d,kind,lane:kind==='run'?(cx>W/2?A.rnd(24,90):A.rnd(W-90,W-24)):lane,hp,max:hp,r:boss?30:big?15:7,sp:F.sp,ph:Math.random()*2,hurt:0})}
    function burst(m){if(m.champ&&m.ch===2&&!m.split){m.split=1;for(let i=0;i<10;i++)addMob(mob(m.x+A.rnd(-22,22),m.d+A.rnd(-14,10),{mask:m.mask}))}}
    // Rocket barrage: loads up as crabs are beaten, then rains on the crabs nearest your cannon and on the forts
    const ULT=()=>130+lv.n*9;
    function barrage(){if(ult<1)return;ult=0;say('Rocket barrage!');A.sfx('go');const near=foes.slice().sort((a,b)=>a.d-b.d),up=forts.filter(f=>!f.dead);
      for(let i=0;i<12;i++){const c=near.length?near[Math.min(near.length-1,i*2)]:null,f=up.length?up[i%up.length]:null,toFort=f&&(i%4===3||!c);const q=toFort?{x:f.x+A.rnd(-20,20),d:LEN-4}:c?{x:c.x+A.rnd(-12,12),d:Math.max(20,c.d-8)}:{x:A.rnd(40,W-40),d:LEN*.6};rockets.push({...q,fort:toFort?f:null,x0:cx,t:-i*.09})}}
    function boom(r){A.sfx('boom');fx(r.x,r.d,14,'#ffb347',190);if(r.fort)hitFort(r.fort,8+lv.n);for(const c of foes){const dx=c.x-r.x,dd=c.d-r.d;if(dx*dx+dd*dd<1100)c.hp-=4}}
    function hitFort(f,n){if(f.dead||holdT>0)return;f.hp-=n;f.hurt=.12;smashed+=n;if(f.hp<=0){f.hp=0;f.dead=.01;A.sfx('boom');fx(f.x,LEN,40,'#ffb347',240);fx(f.x,LEN,24,'#8a7f96',180);pop(f.x,LEN,24,{txt:'Smashed!',s:20})}}
    function end(win){if(done)return;done=true;A.sfx(win?'win':'lose');
      const total=lv.stages.reduce((s,x)=>s+x.hp*x.L.t.length+x.boss,0),pct=A.clamp(Math.round(smashed/total*100),0,100);
      if(turns){env.finish({score:1000+(win?100+hearts*10:pct),big:win?'Fort smashed!':pct+'%',title:win?'The crab forts are flat!':'The crabs got through',lines:[`Biggest crowd: ${peak}`],gold:0,delay:1300});return}
      if(job){endJob(win,pct);return}
      const first=win&&lv.n===sv.lv;if(first){sv.lv++;A.save()}
      const lines=[`Biggest crowd: ${peak}`,win?`${hearts} hearts left`:`${pct}% of the way there`];
      if(first){const c=CANNONS.find(q=>q.lv===sv.lv),h=CHAMPS.find(q=>q.lv===sv.lv);if(c)lines.push(`New cannon: ${c.name}!`);if(h)lines.push(`New champion: ${h.name}!`)}
      if(win){const open=UPS.filter(u=>sv.up[u.id]<MAXUP),got={};if(open.length){for(let i=0;i<(lv.boss?5:first?3:2);i++){const u=open[Math.random()*open.length|0];got[u.name]=(got[u.name]||0)+1;sv.cards[u.id]++}A.save();lines.push('Card pack: '+Object.entries(got).map(([k,v])=>`${k} ×${v}`).join(', '))}}
      if(win){const br=first?20+lv.n*2:8+lv.n,sr=first?(lv.boss?6:3):1,sh=sv.shields<MAXSH;sv.bricks+=br;if(sh)sv.shields++;const fl=sv.flags<MAXFL;if(fl)sv.flags++;lines.push(`+${br} bricks, +${sr} star${sr>1?'s':''}${sh?', +1 shield':''}${fl?', +1 raid':''}`);const up2=addStars(sr);if(up2)lines.push(up2)}
      if(nextRaid())lines.push(`${RIV[sv.inc.r].name} is raiding your harbour!`);A.save();
      env.finish({score:win?lv.n:lv.n-1,cleared:win,big:win?`Level ${lv.n} beaten!`:'So close!',title:win?(lv.boss?'You beat the Crab King!':'The crab fort is flat!'):'The crabs reached your cannon',lines,gold:win?Math.round((first?24:12)+Math.min(40,lv.n*2)+(lv.boss?20:0)):Math.round(pct/8),delay:1300})}

    // ---- harbour: stars, attacks and what a raid brings ----
    const tell=s=>{note=s;noteT=2.6},giveCards=k=>{const open=UPS.filter(u=>sv.up[u.id]<MAXUP);if(open.length)for(let i=0;i<k;i++)sv.cards[open[Math.random()*open.length|0].id]++};
    function addStars(n){const a=tierOf(sv.stars);sv.stars+=n;const b=tierOf(sv.stars);if(b<=a)return'';A.S.gold+=b*40;giveCards(b+1);A.renderAll&&A.renderAll();return`${TIERS[b][0]} league! +${b*40} gold and ${b+1} cards`}
    // Counts battles until the next attack. Someone you took revenge on is the likeliest to come back.
    function nextRaid(){if(sv.inc||sv.lv<2||--sv.next>0)return false;sv.next=2+(Math.random()*2|0);sv.inc={r:Number.isInteger(sv.grudge)?sv.grudge:Math.random()*RIV.length|0};sv.grudge=null;return true}
    const logIt=e=>{sv.log.unshift(e);sv.log.length=Math.min(sv.log.length,5)};
    // The attack gets through: a shield takes it, or some bricks and one building step are lost. Either way you can take revenge.
    function suffer(){if(!sv.inc)return'Your harbour is safe';const r=sv.inc.r;sv.inc=null;let txt;if(sv.shields>0){sv.shields--;logIt({r,what:'shield',n:0,b:-1});txt='A shield kept your harbour safe'}
      else{const n=Math.min(40,Math.floor(sv.bricks*.3)),top=sv.b.indexOf(Math.max(...sv.b)),b=sv.b[top]>0?top:-1;sv.bricks-=n;if(b>=0)sv.b[b]--;logIt({r,what:'lost',n,b});txt=n||b>=0?`Lost ${n} bricks`+(b>=0?` and a piece of your ${BLD[b]}`:''):'There was nothing to take'}A.save();return txt}
    const loot=(n,k)=>Math.round((12+Math.min(30,n)*1.5)*k);
    function endJob(win,pct){const R=RIV[job.r],lines=[`Biggest crowd: ${peak}`];let big='So close!',title='';const got=(b,s)=>{sv.bricks+=b;lines.push(`+${b} bricks, +${s} stars`);const u=addStars(s);if(u)lines.push(u)};
      if(job.kind==='raid'){sv.rn=(sv.rn||0)+1;const down=forts.filter(f=>f.dead).length;title=win?`You raided ${R.name}!`:`${R.name} held on`;if(win){big='Raid won!';sv.raids++;got(job.loot,job.stars)}else if(down){const b=Math.round(job.loot*down/6);sv.bricks+=b;lines.push(`You still grabbed ${b} bricks`)}if(nextRaid())lines.push(`${RIV[sv.inc.r].name} is raiding your harbour!`)}
      else if(job.kind==='rev'){const e=sv.log[job.e];title=win?`${R.name} won't forget that`:`${R.name} held on. Try again!`;if(win){big='Revenge!';sv.revs++;if(e){e.done=1;if(e.b>=0&&sv.b[e.b]<STEPS){sv.b[e.b]++;lines.push(`Your ${BLD[e.b]} is mended`)}}got(job.loot,3);if(Math.random()<.5)sv.grudge=job.r}nextRaid()}
      else if(win){big='Counterattack!';title=`${R.name} ran away`;sv.inc=null;logIt({r:job.r,what:'beat',n:0,b:-1,done:1});sv.beats=(sv.beats||0)+1;got(job.loot,3)}
      else{title=`${R.name} got through`;lines.push(suffer()+'. Take revenge from the harbour page!')}
      A.save();env.finish({score:0,noBest:true,cleared:win,big,title,lines,gold:win?12+Math.min(20,lv.n):Math.round(pct/12),delay:1300})}
    function buildStep(i){if(sv.b[i]>=STEPS)return;const c=stepCost(sv,i);if(sv.bricks<c){tell(`You need ${c} bricks. Win battles or raid!`);A.sfx('hit');return}sv.bricks-=c;sv.b[i]++;let m=addStars(1)||`${BLD[i]} built! +1 star`;A.sfx('buy');
      if(sv.b.every(q=>q>=STEPS)){sv.b=[0,0,0,0,0,0];sv.harb++;A.S.gold+=100;giveCards(3);const u=addStars(10);m=`Harbour finished! +100 gold, 3 cards, 10 stars`+(u?'. '+u:'');A.sfx('rare');A.renderAll&&A.renderAll()}tell(m);A.save();A.checkMeta&&A.checkMeta()}

    // ---- the harbour workshop shown before each level ----
    function buy(i){const u=UPS[i],l=sv.up[u.id];if(l>=MAXUP)return;const c=upCost(l);if(sv.cards[u.id]>=SET){sv.cards[u.id]-=SET;sv.up[u.id]++;A.save();A.sfx('level');return}if(A.S.gold<c){pops.push({x:W/2,y:built*.45,t:0,txt:`You need ${c} gold`,s:18});return}A.S.gold-=c;sv.up[u.id]++;A.save();A.renderAll&&A.renderAll();A.sfx('buy')}
    const pickLv=k=>{lvN=A.clamp(lvN+k,1,sv.lv);lv=level(lvN,hard);A.sfx('click')};
    function cycle(list,key,k){const open=list.map((q,i)=>i).filter(i=>sv.lv>=list[i].lv);sv[key]=open[(open.indexOf(sv[key])+k+open.length)%open.length]||0;A.save();A.sfx('click')}
    const ROWS=[{side:pickLv},{pair:[0,1]},{pair:[2,3]},{side:k=>cycle(CANNONS,'cn',k)},{go:1},{side:k=>cycle(CHAMPS,'ch',k)}],ORDER=[0,1,2,3,5,4];
    let half=0;
    function prep(){
      // the key or tap that closed the card before must not also press Start here
      if(anim<.25){for(const q of['left','right','up','down','pet'])env.hit(q);env.pressed();env.taps.length=0;return}
      if(sv.inc&&page!=='alert')go('alert');
      if(page!=='main'){pagePrep();return}
      const k=(env.hit('right')?1:0)-(env.hit('left')?1:0),v=(env.hit('down')?1:0)-(env.hit('up')?1:0);
      if(v)row=ORDER[A.clamp(ORDER.indexOf(row)+v,0,5)];const R=ROWS[row];
      if(k){if(R.side)R.side(k);else if(R.pair)half=k>0?1:0;else side=k>0?1:0}
      env.hit('pet');
      if(env.pressed()){if(R.go)side?begin():go('base');else if(R.pair)buy(R.pair[half]);else R.side(1)}
      if(state==='prep')for(const tp of env.taps.splice(0)){const h=rects.find(q=>tp.x>=q.x&&tp.x<=q.x+q.w&&tp.y>=q.y&&tp.y<=q.y+q.h);if(h){h.f();if(state!=='prep')break}}
      env.taps.length=0;held=!!env.ptr.down;fresh=held}
    const go=p=>{page=p;foc=0;rects=[];A.sfx('click')};
    // Pages other than the workshop are lists of buttons: arrows move, Fire presses, Champion goes back
    function pagePrep(){const m=(env.hit('right')?1:0)+(env.hit('down')?1:0)-(env.hit('left')?1:0)-(env.hit('up')?1:0),L=rects;if(L.length&&m)foc=(foc+m+L.length)%L.length;
      if(env.hit('pet')&&page!=='alert'){go(page==='base'?'main':'base');env.pressed();env.taps.length=0;return}
      const at=page,run=q=>{if(q){foc=L.indexOf(q);q.f()}};if(env.pressed())run(L[foc]);
      for(const tp of env.taps.splice(0)){if(state!=='prep'||page!==at)break;run(L.find(q=>tp.x>=q.x&&tp.x<=q.x+q.w&&tp.y>=q.y&&tp.y<=q.y+q.h))}
      env.taps.length=0;held=!!env.ptr.down;fresh=held}
    let fresh=false;// a finger still down from tapping Start doesn't count as letting go of the champion
    function drawPrep(ctx,vh){if(page!=='main'){drawPage(ctx,vh);return}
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
      h=Math.min(54,vh-y-10);const hw=138;box(X,y,hw,h,row===4&&!side,'#2f8f5b',()=>go('base'));label(ctx,'My harbour',X+hw/2,y+h/2+7,20);
      const due=sv.log.filter(e=>!e.done).length;if(due){ell(ctx,X+hw-4,y+4,11,11,'#f0372f');label(ctx,String(due),X+hw-4,y+9,14)}
      box(X+hw+8,y,w-hw-8,h,row===4&&!!side,'#e8602c',()=>begin());label(ctx,'Start',X+hw+8+(w-hw-8)/2,y+h/2+8,24)}

    // ---- harbour pages ----
    const icon=(ctx,k,x,y,z=1)=>{ctx.save();ctx.translate(x,y);ctx.scale(z,z);
      if(k==='brick'){ctx.fillStyle='#d9643f';ctx.beginPath();ctx.roundRect(-8,-5,16,10,2);ctx.fill();ctx.fillStyle='#f08a62';ctx.fillRect(-7,-4,14,3)}
      else if(k==='shield'||k==='noshield'){ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(8,-6);ctx.quadraticCurveTo(8,5,0,10);ctx.quadraticCurveTo(-8,5,-8,-6);ctx.closePath();ctx.fillStyle=k==='shield'?'#38b6ff':'#ffffff22';ctx.fill();ctx.strokeStyle=k==='shield'?'#e8f7ff':'#ffffff55';ctx.lineWidth=1.8;ctx.stroke()}
      else if(k==='flag'){ctx.fillStyle='#fff';ctx.fillRect(-6,-9,2,18);ctx.fillStyle='#f0372f';ctx.beginPath();ctx.moveTo(-4,-9);ctx.lineTo(8,-4.5);ctx.lineTo(-4,0);ctx.fill()}
      else{ctx.fillStyle='#ffcf3a';ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?4:9;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.fill()}ctx.restore()};
    // One building of the harbour, standing on (0,0), grown to step s of 3
    function bld(c,i,s,col){if(!s){c.strokeStyle='#ffffff88';c.lineWidth=1.5;c.setLineDash([4,3]);c.strokeRect(-18,-14,36,14);c.setLineDash([]);return}
      const R=(x,y,w,h,f,r=2)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},roof=(w,y,h,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(-w,y);c.lineTo(0,y-h);c.lineTo(w,y);c.fill()},flag=y=>{R(-.8,y-14,1.6,14,'#e8edf2',0);c.fillStyle=col;c.beginPath();c.moveTo(1,y-14);c.lineTo(12,y-10);c.lineTo(1,y-6);c.fill()};
      ell(c,0,0,23,4,'#00000033');
      if(i===0){const h=[0,12,19,27][s];R(-22,-h,44,h,'#9aa8b3');c.fillStyle='#7f8d99';for(let y=0;y<h-4;y+=7)for(let x=0;x<4;x++)c.fillRect(-21+x*11+(y%2?4:0),-h+y+5,8,1.3);for(let x=0;x<4;x++)R(-22+x*12.4,-h-5,7,6,'#b5c1ca',1);if(s===3)flag(-h-3)}
      else if(i===1){const h=[0,20,36,50][s];c.fillStyle='#f4f1e8';c.beginPath();c.moveTo(-10,0);c.lineTo(-7,-h);c.lineTo(7,-h);c.lineTo(10,0);c.fill();c.fillStyle='#f0484a';for(let y=6;y<h-4;y+=14)c.fillRect(-9,-y-6,18,6);R(-8,-h-9,16,9,s===3?(anim%1<.5?'#fff2a8':'#ffcf3a'):'#5b7482');roof(10,-h-9,8,'#c9333d')}
      else if(i===2){R(-20,-16,40,16,'#e9c78e');const n=s+1;for(let q=0;q<n*2;q++)R(-22+q*(44/(n*2)),-24,44/(n*2),9,q%2?'#fff':col,1);R(-6,-12,12,12,'#8a5a34');if(s>1){R(-14,-38,28,14,'#e9c78e');R(-9,-35,7,7,'#7fd3ff');R(3,-35,7,7,'#7fd3ff')}if(s>2)roof(18,-38,13,'#c9333d')}
      else if(i===3){const h=[0,22,34,46][s];c.strokeStyle='#ffb347';c.lineWidth=5;c.beginPath();c.moveTo(-10,0);c.lineTo(-10,-h);c.lineTo(8+s*4,-h);c.stroke();c.strokeStyle='#22384a';c.lineWidth=1.4;c.beginPath();c.moveTo(4+s*4,-h);c.lineTo(4+s*4,-h+12);c.stroke();R(-3+s*4,-h+12+Math.sin(anim*2)*1.5,14,9,col);if(s>1)R(-17,-h+4,12,11,'#22384a');if(s>2)R(0,-9,18,9,'#4d9a3f')}
      else if(i===4){R(-17,-20,34,20,'#7fc4d6');roof(21,-20,11+s*2,'#2f6f9e');R(-5,-13,10,13,'#4a3326');if(s>1){R(-14,-15,7,7,'#fff2a8');R(7,-15,7,7,'#fff2a8')}if(s>2){ell(c,0,-42,10,5.5,'#ff9a5c');c.fillStyle='#ff9a5c';c.beginPath();c.moveTo(8,-42);c.lineTo(16,-47);c.lineTo(16,-37);c.fill();ell(c,-5,-43,1.2,1.2,'#1b1b22')}}
      else{R(-13,-8,26,8,'#9aa8b3');R(-9,-13,18,6,'#b5c1ca');const p=s===3?'#ffcf3a':s===2?'#d5dde4':'#d08a4e',z=.7+s*.18;c.save();c.translate(0,-11);c.scale(z,z);put(c,champ(0,p,0),0,0,.8);c.restore()}}
    function drawPage(ctx,vh){ctx.fillStyle='#0b2530e6';ctx.fillRect(0,0,W,vh);rects=[];const z=Math.min(1,vh/440),X=14,w=W-28;let y=8*z;
      const txt=(s,x,yy,sz=13,c='#cfe6ee',al='left',b=1)=>{font(ctx,Math.max(b?11:9,sz*z),b);ctx.textAlign=al;ctx.fillStyle=c;ctx.fillText(s,x,yy)};
      const btn=(x,yy,ww,h,c,f)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,yy,ww,h,10);ctx.fill();if(rects.length===foc){ctx.strokeStyle='#ffd34a';ctx.lineWidth=3;ctx.stroke()}rects.push({x,y:yy,w:ww,h,f})};
      const face=(r,x,yy,q=1)=>{ctx.save();ctx.translate(x,yy);ctx.scale(q*z,q*z);put(ctx,champ(0,RIV[r].col,anim%.6<.3?0:1),0,0,1);ctx.restore()};
      const purse=()=>{const yy=y+13*z;icon(ctx,'brick',X+10,yy,z);txt(String(sv.bricks),X+24,yy+5*z,16,'#fff','left',0);for(let i=0;i<MAXSH;i++)icon(ctx,i<sv.shields?'shield':'noshield',W/2-20+i*20,yy,z*.9);icon(ctx,'star',W-X-52,yy,z);txt(String(sv.stars),W-X-38,yy+5*z,16,'#fff','left',0);y+=30*z};
      const head=(s,back)=>{label(ctx,s,W/2,y+22*z,22*z);y+=32*z},foot=(f=()=>go('base'))=>{const h=40*z;btn(X,vh-h-8,w,h,'#17485a',f);label(ctx,'Back',W/2,vh-h/2-2,18*z)};
      if(page==='alert'){const R=RIV[sv.inc.r];y=vh*.12;label(ctx,'Your harbour is under attack!',W/2,y,22,'#ff9d7a');face(R.i,W/2,y+110*z,1.9);label(ctx,R.name,W/2,y+138*z,24*z);
        txt('A computer captain is after your bricks.',W/2,y+162*z,13,'#cfe6ee','center');txt(sv.shields?`You have ${sv.shields} shield${sv.shields>1?'s':''}. One can take this hit.`:'You have no shields! You could lose bricks.',W/2,y+182*z,13,sv.shields?'#9fe0a8':'#ffb0a8','center');
        const h=58*z,yy=y+202*z;btn(X,yy,w,h,'#e8602c',()=>begin({kind:'def',r:R.i,n:Math.max(1,sv.lv-1),loot:loot(sv.lv,1.1)}));label(ctx,'Counterattack!',W/2,yy+26*z,22*z);txt('Hold them off, then smash their camp',W/2,yy+45*z,12,'#fff','center');
        btn(X,yy+h+10,w,44*z,'#17485a',()=>{const m=suffer();go('base');tell(m)});label(ctx,sv.shields?'Use a shield':'Let them in',W/2,yy+h+10+28*z,18*z)}
      else if(page==='base'){head(`My harbour ${sv.harb+1}`);purse();const sh=Math.max(96,vh-(62+2*56+2*46+44)*z),wd=WORLDS[sv.harb%WORLDS.length];
        ctx.save();ctx.beginPath();ctx.roundRect(X,y,w,sh,12);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+sh);g.addColorStop(0,'#8fd4f0');g.addColorStop(.5,'#d9f1f7');ctx.fillStyle=g;ctx.fillRect(X,y,w,sh);ctx.fillStyle=wd.sea;ctx.fillRect(X,y+sh*.42,w,sh);ctx.fillStyle=wd.a;ctx.beginPath();ctx.ellipse(W/2,y+sh*.92,w*.56,sh*.46,0,0,7);ctx.fill();
        const bz=Math.min(1.35,sh/112);for(const [i,fx2,fy] of[[1,.2,.62],[3,.5,.58],[2,.8,.62],[4,.32,.92],[0,.66,.94],[5,.9,.95]]){ctx.save();ctx.translate(X+w*fx2*.94+4,y+sh*fy);ctx.scale(bz,bz);bld(ctx,i,sv.b[i],BLUE);ctx.restore()}ctx.restore();y+=sh+8*z;
        const tw=(w-12)/3,th=50*z;for(let i=0;i<6;i++){const x=X+(i%3)*(tw+6),yy=y+(i/3|0)*(th+6*z),full=sv.b[i]>=STEPS,c=stepCost(sv,i);btn(x,yy,tw,th,'#1f5a6e',()=>buildStep(i));txt(BLD[i],x+tw/2,yy+17*z,14,'#fff','center',0);for(let q=0;q<STEPS;q++){ctx.fillStyle=q<sv.b[i]?'#ffd34a':'#0000004d';ctx.fillRect(x+9+q*11,yy+th-18*z,9,10*z)}if(full)txt('Done',x+tw-8,yy+th-9*z,13,'#9fe0a8','right',0);else{icon(ctx,'brick',x+tw-36,yy+th-13*z,.75*z);txt(String(c),x+tw-8,yy+th-8*z,14,sv.bricks>=c?'#ffd34a':'#ff9d9d','right',0)}}
        y+=2*(th+6*z)+4*z;const nw=(w-8)/2,nh=42*z,due=sv.log.filter(e=>!e.done).length;
        const nav=(x,yy,s,c,f,n)=>{btn(x,yy,nw,nh,c,f);label(ctx,s,x+nw/2,yy+nh/2+6*z,17*z);if(n){ell(ctx,x+nw-8,yy+4,10,10,'#f0372f');label(ctx,String(n),x+nw-8,yy+9,13)}};
        nav(X,y,`Raid (${sv.flags})`,'#e8602c',()=>go('raid'));nav(X+nw+8,y,'Revenge','#b3304a',()=>go('log'),due);y+=nh+6*z;nav(X,y,'League','#7a56b8',()=>go('league'));nav(X+nw+8,y,'Back','#17485a',()=>go('main'))}
      else if(page==='raid'){head('Raid a harbour');purse();txt(sv.flags?`You have ${sv.flags} raid${sv.flags>1?'s':''}. Win levels to get more.`:'No raids left. Win a level to get one!',W/2,y+12*z,13,sv.flags?'#cfe6ee':'#ffb0a8','center');y+=24*z;const h=78*z;
        [['Easy',-2,.7,2,'#9fe0a8'],['Even match',0,1.1,3,'#ffd34a'],['Tough',3,1.8,5,'#ff9d7a']].forEach(([s,k,m,sr,c],i)=>{const r=((sv.rn||0)*3+i)%RIV.length,n=Math.max(1,sv.lv+k),b=loot(n,m);btn(X,y,w,h,'#1f5a6e',()=>{if(sv.flags<1){tell('Win a level to get another raid');A.sfx('hit');return}sv.flags--;A.save();begin({kind:'raid',r,n,loot:b,stars:sr})});
          face(r,X+32,y+h-10*z,1.15);txt(RIV[r].name,X+66,y+26*z,18,'#fff','left',0);txt(s,X+66,y+46*z,13,c);icon(ctx,'brick',X+76,y+62*z,.8*z);txt(`+${b}`,X+88,y+66*z,13,'#fff');icon(ctx,'star',X+130,y+61*z,.8*z);txt(`+${sr}`,X+141,y+66*z,13,'#fff');label(ctx,'Raid',W-X-34,y+h/2+7*z,19*z,'#ffd34a');y+=h+8*z});foot()}
      else if(page==='log'){head('Revenge');purse();if(!sv.log.length){txt('Nobody has attacked you yet.',W/2,y+40*z,15,'#fff','center');txt('When a captain raids your harbour, get them back here!',W/2,y+62*z,12,'#cfe6ee','center')}
        const h=Math.min(62*z,(vh-y-64*z)/5-6);sv.log.forEach((e,i)=>{const R=RIV[e.r]||RIV[0],go2=()=>begin({kind:'rev',r:R.i,e:i,n:Math.max(1,sv.lv-1),loot:loot(sv.lv,1.2)+e.n});if(e.done){ctx.fillStyle='#ffffff12';ctx.beginPath();ctx.roundRect(X,y,w,h,10);ctx.fill()}else btn(X,y,w,h,'#5a2438',go2);
          face(R.i,X+26,y+h-6*z,.95);txt(R.name,X+52,y+h*.4,16,'#fff','left',0);txt(e.what==='beat'?'You beat them back':e.what==='shield'?'Broke one of your shields':`Took ${e.n} bricks${e.b>=0?', hit your '+BLD[e.b]:''}`,X+52,y+h*.75,11.5);
          if(e.done)txt(e.what==='beat'?'Won':'Paid back',W-X-10,y+h*.42,13,'#9fe0a8','right');else label(ctx,'Revenge!',W-X-42,y+h*.45,16*z,'#ffd34a');y+=h+6});foot()}
      else if(page==='league'){const k=tierOf(sv.stars),T=TIERS[k],N=TIERS[k+1];head(T[0]+' league');icon(ctx,'star',W/2-26,y+8*z,z*1.2);txt(String(sv.stars),W/2-10,y+14*z,19,'#fff','left',0);y+=28*z;if(N){ctx.fillStyle='#00000055';ctx.beginPath();ctx.roundRect(X,y,w,12*z,6);ctx.fill();ctx.fillStyle=T[2];ctx.beginPath();ctx.roundRect(X,y,Math.max(10,w*(sv.stars-T[1])/(N[1]-T[1])),12*z,6);ctx.fill();txt(`${N[1]-sv.stars} more stars for the ${N[0]} league`,W/2,y+28*z,12,'#cfe6ee','center');y+=38*z}else y+=8*z;
        const span=(N?N[1]:T[1]+200)-T[1],L=RIV.slice(0,8).map(R=>({name:R.name,col:R.col,n:T[1]+Math.round(span*(.08+((R.i*5+k*3)%8)*.125))})).concat({name:'You',me:1,col:BLUE,n:sv.stars}).sort((a,b)=>b.n-a.n),h=Math.min(34*z,(vh-y-58*z)/9-3);
        L.forEach((q,i)=>{ctx.fillStyle=q.me?'#2f8dff66':'#ffffff12';ctx.beginPath();ctx.roundRect(X,y,w,h,7);ctx.fill();txt(String(i+1),X+12,y+h*.7,14,'#ffd34a','left',0);ell(ctx,X+42,y+h/2,7*z,7*z,q.col);txt(q.name,X+58,y+h*.7,14,'#fff');icon(ctx,'star',W-X-50,y+h/2,.75*z);txt(String(q.n),W-X-10,y+h*.7,14,'#fff','right',0);y+=h+3});foot()}
      if(foc>=rects.length)foc=0;
      if(noteT>0){font(ctx,15);const tw=Math.min(W-16,ctx.measureText(note).width+28);ctx.globalAlpha=Math.min(1,noteT*3);ctx.fillStyle='#0d1c26';ctx.beginPath();ctx.roundRect(W/2-tw/2,vh*.36-18,tw,34,10);ctx.fill();ctx.strokeStyle='#ffd34a';ctx.lineWidth=2;ctx.stroke();ctx.save();const sc=Math.min(1,(tw-20)/ctx.measureText(note).width);ctx.translate(W/2,vh*.36+5);ctx.scale(sc,sc);ctx.textAlign='center';ctx.fillStyle='#ffe48a';ctx.fillText(note,0,0);ctx.restore();ctx.globalAlpha=1}}

    // ---- the battle ----
    const GAP=70,cell=26,grid=new Map(),key=(x,d)=>((x/cell|0)+40)*1000+(d/cell|0)+40;
    function step(dt){
      t+=dt;const zz=LEN/400;
      // counterattack: their camp stays closed while you hold the line, then you get a champion and rockets to smash it
      if(holdT>0&&(holdT-=dt)<=0){holdT=0;meter=1;ult=1;say('Counterattack!');A.sfx('go')}
      // moving pieces
      for(const g of gates){g.x=A.clamp(g.x0+Math.sin(t*g.s)*g.a,g.w/2+8,W-g.w/2-8)}for(const s of saws)s.x=A.clamp(s.x0+Math.sin(t*s.s)*s.a,s.r+8,W-s.r-8);
      // crab waves come out of the forts that still stand
      const alive=forts.filter(f=>!f.dead);
      if(alive.length&&(waveT-=dt)<=0){waveT=st.every*(st.hold&&!holdT?1.5:1);waveN++;const n=Math.max(1,Math.round(st.wave/alive.length));for(const f of alive){const lane=A.rnd(34,W-34);for(let i=0;i<n;i++)if(foes.length<150)spawnFoe(A.clamp(f.x+A.rnd(-34,34),12,W-12),LEN-6-Math.random()*22,Math.random()<st.fast?'run':Math.random()<st.shell?'shell':'sm',lane+A.rnd(-26,26));if(st.big&&waveN%2===0)spawnFoe(f.x,LEN-8,'big',lane)}}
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
        if(c.hp<=.01){c.hp=0;const b=c.r>7;if(lv.n>=2)ult=Math.min(1,ult+(b?8:1)/ULT());fx(c.x,c.d,b?18:4,lv.rival?lv.rival.col:'#e2513a',b?170:90);if(b){pop(c.x,c.d,20,{txt:c.kind==='boss'?'Crab King beaten!':'Crunch!'});A.sfx('boom')}continue}
        if(!fight){if(c.lane!=null)c.x+=A.clamp((c.lane-c.x)*2,-sp*1.1,sp*1.1)*dt;c.d-=sp*dt}else c.d-=sp*.25*dt;
        c.x=A.clamp(c.x,c.r+4,W-c.r-4);for(const w of walls)if(c.r<20)block(c,w,-1,sp,dt);
        if(c.d<=14){const n=FOE[c.kind].leak;c.hp=0;hearts=Math.max(0,hearts-n);A.sfx('hit');fx(c.x,14,12,'#ff5a5a',130);pop(c.x,40,0,{txt:n===1?'-1 heart':n>9?'Stomped!':`-${n} hearts`,c:'#ffb0a8'})}}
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
      if(f.dead){ell(ctx,0,4,42,10,'#00000044');for(let i=0;i<9;i++){ctx.fillStyle=lv.rival?A.shade(lv.rival.col,i%2?-.3:0):i%2?'#a32a35':'#c9414a';ctx.beginPath();ctx.roundRect(-38+i*9,-6-(i*7%11),11,10,3);ctx.fill()}ctx.restore();return}
      const R=lv.rival?lv.rival.col:'#e0424a',R2=lv.rival?A.shade(R,-.12):'#c9333d';ell(ctx,0,4,48,10,'#00000050');
      const tower=(x,w,h,c)=>{const g=ctx.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,A.shade(c,.22));g.addColorStop(.5,c);g.addColorStop(1,A.shade(c,-.3));ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x-w,-h,w*2,h+4,4);ctx.fill();ell(ctx,x,-h,w,w*.3,A.shade(c,.35));for(const q of[-.75,0,.75]){ctx.fillStyle=g;ctx.fillRect(x+q*w-w*.2,-h-6,w*.4,7)}};
      tower(0,27,38,R);tower(-36,12,52,R2);tower(36,12,52,R2);
      for(const q of[-36,36]){ctx.fillStyle='#6b2430';ctx.fillRect(q-.8,-76,1.6,20);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(q+.8,-76);ctx.lineTo(q+13+Math.sin(anim*5+q)*1.5,-71.5);ctx.lineTo(q+.8,-67);ctx.fill()}
      ctx.fillStyle='#4a1018';ctx.beginPath();ctx.roundRect(-13,-20,26,24,[13,13,0,0]);ctx.fill();for(const q of[-5,5]){ell(ctx,q,-8,2.4,2.8,'#ffd34a');ell(ctx,q,-7.4,1,1.4,'#241b30')}
      const k=f.hp/f.max;if(k<.66){ctx.strokeStyle='#4a1018';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-24,-34);ctx.lineTo(-17,-24);ctx.lineTo(-22,-12);if(k<.33){ctx.moveTo(24,-34);ctx.lineTo(17,-22);ctx.lineTo(23,-12);ctx.moveTo(-40,-46);ctx.lineTo(-34,-30)}ctx.stroke()}
      ctx.restore();const y=p.y-60*z;ctx.fillStyle='#14303a';ctx.beginPath();ctx.roundRect(p.x-32,y-11,64,22,8);ctx.fill();ctx.fillStyle=k>.5?'#f0372f':'#ff8a3c';ctx.beginPath();ctx.roundRect(p.x-30,y-9,Math.max(5,60*k),18,6);ctx.fill();label(ctx,String(Math.ceil(f.hp)),p.x,y+6,17);
      if(holdT>0&&!off){ctx.globalAlpha=.32+.08*Math.sin(anim*5);ell(ctx,p.x,p.y-24*z,62*z,58*z,'#7fd3ff');ctx.globalAlpha=1;label(ctx,Math.ceil(holdT)+'s',p.x,p.y-14*z,26)}}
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
      for(const c of foes)items.push([c.d,()=>{const p=P(c.x,c.d),boss=c.kind==='boss',z=p.s*(boss?3.6:c.kind==='big'?(lv.rival?1.3:2):.98)*(flat?.8:1.08),f=c.ph%2<1?0:1;if(c.hurt>0)ctx.globalAlpha=.75;put(ctx,!lv.rival?crab(f,c.kind):c.kind==='big'?champ(0,lv.rival.col,f):sailor(c.kind==='run'?'#ffcf3a':lv.rival.col,f,c.kind==='shell'),p.x,p.y+(boss?8:0),z);ctx.globalAlpha=1;if(c.r>7){const w=boss?74:28,yy=p.y-33*z;ctx.fillStyle='#14303a';ctx.fillRect(p.x-w/2,yy,w,7);ctx.fillStyle='#ff5a4a';ctx.fillRect(p.x-w/2+1,yy+1,(w-2)*Math.max(0,c.hp/c.max),5)}}]);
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
      get dbg(){return{get state(){return state},get mobs(){return mobs},get foes(){return foes},get forts(){return forts},get gates(){return gates},get hearts(){return hearts},get lv(){return lv},get si(){return si},get t(){return t},get trans(){return trans},get ult(){return ult},set ult(v){ult=v},barrage,get meter(){return meter},set meter(v){meter=v},get cx(){return cx},launch,get peak(){return peak},get done(){return done},get LEN(){return LEN},begin,sv,suffer,nextRaid,addStars,go,get page(){return page},get rects(){return rects},get holdT(){return holdT},setLevel(n){lvN=n;lv=level(n,hard)}}},
      update(dt){anim+=dt;noteT-=dt;parts=A.stepParts(parts,dt,260);pops=pops.filter(p=>(p.t+=dt)<1.1);msgT-=dt;recoil=Math.max(0,recoil-dt*9);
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
      hud(){return state==='prep'?[['level',String(lvN)],['gold',String(A.S.gold)]]:job?[[job.kind==='def'?'defend':job.kind==='rev'?'revenge':'raid',lv.rival.name],['hearts',String(hearts)]]:[['level',String(lv.n)],['fort',(si+1)+'/'+lv.stages.length],['hearts',String(hearts)]]},
      draw(ctx,vh){drawBattle(ctx,vh);if(state==='prep')drawPrep(ctx,vh);
        else if(!done&&idle>.6&&trans<=0){ctx.fillStyle='#0b2530b0';ctx.beginPath();ctx.roundRect(W/2-125,vh*.52-24,250,48,12);ctx.fill();label(ctx,t<1?'Hold Fire, or drag here':'Paused. Hold Fire to go on',W/2,vh*.52+7,18)}
        if(msgT>0&&state==='fight')label(ctx,msg,W/2,vh*.4,32*Math.min(1,.6+(1.5-msgT)*2),'#ffe48a');
        for(const p of pops){ctx.globalAlpha=Math.min(1,(1.1-p.t)*2.5);label(ctx,p.txt,p.x,p.y-p.t*22,p.s||16,p.c||'#ffe48a')}ctx.globalAlpha=1}
    }}
});
})();
