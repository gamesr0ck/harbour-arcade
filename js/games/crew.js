// Crew Cannon: fire a crew of little sailors up the pier, through gates that multiply them, and smash the crab forts at the far end.
// A crowd battler: hold Fire (or drag on the board), aim for the gates, launch the champion when its meter is full.
// Progress and upgrades live in S.crew {v, lv (highest level open), up:{rate,pow,champ,base}, cn (cannon), ch (champion)}.
(()=>{
const A=Arcade,W=A.W,CAP=320;
const UPS=[
  {id:'rate',name:'Fast loader',desc:l=>`${(6+l*.7).toFixed(1)} sailors a second`},
  {id:'pow',name:'Tough crew',desc:l=>`${l*8}% wear armour`},
  {id:'champ',name:'Champion',desc:l=>`${champHp(l)} strength`},
  {id:'base',name:'Strong wall',desc:l=>`${3+l} hearts`}];
const MAXUP=8,upCost=l=>Math.round(30*Math.pow(1.45,l)/5)*5;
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
const save=()=>{const S=A.S;if(!S.crew||typeof S.crew!=='object')S.crew={};const c=S.crew;c.v=1;c.lv=c.lv||1;c.up=Object.assign({rate:0,pow:0,champ:0,base:0},c.up);c.cn=c.cn|0;c.ch=c.ch|0;return c};
// Everything about level n. Layouts repeat in a different order while the numbers grow, so there is always a next level.
function level(n,hard){
  const boss=n%5===0,count=n<3?1:n<9?2:3,m=[1,.65,1.4][hard],stages=[],e=n<=15?2+n*.85:14.75+(n-15)*.45;// e: how tough it is; climbs fast at first, then slowly, so late levels stay beatable with upgrades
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
const sailor=(col,f,armour)=>sprite('s'+col+f+(armour?1:0),22,28,c=>{const st=f?1.6:-1.6;
  ell(c,0,0,7,2.4,'#00000033');c.fillStyle='#22384a';c.fillRect(-4,-5+Math.max(0,st),3,5-Math.max(0,st));c.fillRect(1,-5+Math.max(0,-st),3,5-Math.max(0,-st));
  c.fillStyle=col;c.beginPath();c.roundRect(-5.5,-14,11,10,4);c.fill();c.fillStyle='#ffffffcc';c.fillRect(-5.5,-11.5,11,1.6);c.fillRect(-5.5,-8.3,11,1.6);
  c.strokeStyle=A.shade(col,-.3);c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(-5.5,-11);c.lineTo(-7.5,-8-st);c.moveTo(5.5,-11);c.lineTo(7.5,-8+st);c.stroke();
  ell(c,0,-17,5,4.8,'#f3c79b');
  if(armour){c.fillStyle='#ffd34a';c.beginPath();c.arc(0,-18,5.4,Math.PI,0);c.fill();c.fillRect(-6,-18.6,12,1.8);c.fillStyle='#fff4c2';c.fillRect(-3,-21.5,2,2.5)}
  else{c.fillStyle='#fff';c.beginPath();c.roundRect(-5.4,-22,10.8,4.4,2);c.fill();c.fillStyle=col;c.fillRect(-5,-18.4,10,1.3)}});
const crab=(f,kind)=>sprite('c'+kind+f,34,26,c=>{const st=f?1.5:-1.5,col=kind==='boss'?'#8d2f7a':kind==='big'?'#a92c3f':kind==='run'?'#ff9a1f':kind==='shell'?'#5f7f9e':'#e2513a',dk=A.shade(col,-.3);
  ell(c,0,0,11,2.8,'#00000033');c.strokeStyle=dk;c.lineWidth=1.8;c.lineCap='round';c.beginPath();for(const s of[-1,1])for(let i=0;i<3;i++){c.moveTo(s*6,-5);c.lineTo(s*(9+i*1.4),-1+(i%2?st:-st)*.7-i)}c.stroke();
  for(const s of[-1,1]){c.lineWidth=2.4;c.beginPath();c.moveTo(s*7,-9);c.lineTo(s*11,-13);c.stroke();ell(c,s*12,-15.5,3.6,4,col);c.fillStyle=dk;c.beginPath();c.moveTo(s*12,-15);c.lineTo(s*12-1.6,-20.5);c.lineTo(s*12+1.6,-20.5);c.fill()}
  ell(c,0,-7.5,9,6.6,col);ell(c,-2,-10,4.6,2,'#ffffff44');
  for(const s of[-1,1]){c.fillStyle=dk;c.fillRect(s*3-.7,-16,1.4,4);ell(c,s*3,-16.5,2.3,2.4,'#fff');ell(c,s*3,-15.8,1.1,1.2,'#1b1b22')}
  c.strokeStyle='#1b1b22';c.lineWidth=1.1;c.beginPath();c.arc(0,-3.6,2.6,Math.PI*1.15,Math.PI*1.85);c.stroke();
  if(kind==='shell'){c.fillStyle='#d9e2ea';c.beginPath();c.arc(0,-9.5,7,Math.PI,0);c.fill();c.strokeStyle='#8fa3b5';c.lineWidth=1;c.beginPath();for(const q of[-3.5,0,3.5]){c.moveTo(q*.4,-9.5);c.lineTo(q,-15.6)}c.stroke()}
  if(kind==='big'||kind==='boss'){c.fillStyle=kind==='boss'?'#ffd34a':'#5a6470';c.beginPath();if(kind==='boss'){c.moveTo(-6,-17.5);c.lineTo(-6,-22.5);c.lineTo(-3,-19.8);c.lineTo(0,-22.8);c.lineTo(3,-19.8);c.lineTo(6,-22.5);c.lineTo(6,-17.5)}else c.arc(0,-12.6,5.4,Math.PI,0);c.fill()}});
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
  how:['Hold Fire and move left and right, or drag on the board','Send your crew through the ×2, ×3 and ×5 gates','When the meter is full, press Champion (or let go of the board)','Don\'t let crabs reach your cannon: each one costs a heart. Orange crabs run fast!','Red ÷2 gates take away half your crew, so go around them'],
  pad:['left','right','up','down','jump','pet'],jumpLabel:'Fire',petLabel:'Champion',topdown:true,grid:true,drag:true,fmt:s=>s>=1000?(s-1000)+' points':'level '+s,
  opts:[{key:'crewMove',label:'The battle moves',items:['Only while I press','All the time']},{key:'crewHard',label:'Difficulty',items:['Normal','Easy','Hard']}],
  thumb(c,w,h){c.fillStyle='#2a7f9e';c.fillRect(0,0,w,h);c.fillStyle='#b98a57';c.fillRect(10,0,w-20,h);c.fillStyle='#a87a49';for(let y=0;y<h;y+=16)c.fillRect(10,y,w-20,8);
    c.fillStyle='#4a4356';c.fillRect(w/2-22,4,44,18);for(let i=0;i<4;i++)c.fillRect(w/2-22+i*12,0,8,6);c.fillStyle='#e2513a';c.fillRect(w/2-6,10,12,12);
    c.fillStyle='#38b6ffcc';c.fillRect(20,38,36,12);c.fillStyle='#b06bffcc';c.fillRect(w-56,38,36,12);label(c,'×2',38,49,12);label(c,'×3',w-38,49,12);
    const col=A.S.look.body||'#ffc93c';for(let i=0;i<6;i++)put(c,sailor(col,i%2),w-52+(i%3)*14,(i<3?26:36),.55);for(let i=0;i<2;i++)put(c,sailor(col,i%2),w-38,64+i*9,.55);
    c.fillStyle='#22303a';c.fillRect(w-44,h-14,12,14)},
  create(env){
    const sv=save(),turns=!!env.turns,fair=turns,hard=A.opt('crewHard'),calm=A.opt('crewMove')===0,col=env.look.body||'#ffc93c';
    const up=fair?{rate:3,pow:2,champ:2,base:0}:sv.up,cn=()=>fair?CANNONS[0]:CANNONS[sv.cn]||CANNONS[0],ci=()=>fair?0:sv.ch;
    let state=turns?'fight':'prep',lvN=turns?6:sv.lv,lv=level(lvN,hard),row=4,rects=[];
    let si=0,st,forts=[],gates=[],walls=[],saws=[],pads=[],mobs=[],foes=[],parts=[],pops=[];
    let cx=W/2,fireT=0,meter=0,recoil=0,waveT=2,waveN=0,hearts=3,maxH=3,t=0,anim=0,grace=0,trans=0,done=false,sent=0,peak=0,smashed=0,held=false,bossOut=false,callT=2,msg='',msgT=0,idle=0,bg=null,bgKey='',built=0,LEN=400,by=0;
    const Y=d=>by-d;
    const measure=()=>{built=env.viewH;by=built-62;LEN=Math.max(200,by-88)};measure();
    function setup(i){si=i;st=lv.stages[i];const L=st.L,fx=x=>st.flip?W-x:x;
      forts=L.t.map(x=>({x:fx(x),hp:st.hp,max:st.hp,hurt:0,dead:0}));
      gates=(L.g||[]).map(([x,f,w,m,a=0,s=1])=>({x0:fx(x),x:fx(x),f,w,m,a,s,pulse:0}));if(st.trap)gates.push({x0:W/2,x:W/2,f:.8,w:st.trap,m:.5,a:110,s:.9,pulse:0});walls=(L.w||[]).map(([x,f,w,h])=>({x:fx(x),f,w,h}));
      saws=(L.s||[]).map(([x,f,r,a,s])=>({x0:fx(x),x:fx(x),f,r,a,s}));pads=(L.b||[]).map(([x,f,w])=>({x:fx(x),f,w}));
      mobs=[];foes=[];waveT=1.6;waveN=0;bossOut=false;callT=2;say(lv.stages.length>1?`Fort ${i+1} of ${lv.stages.length}`:'Level '+lv.n)}
    const say=s=>{msg=s;msgT=1.5};
    function begin(){lv=level(lvN,hard);state='fight';maxH=hearts=3+up.base+(fair?0:Math.min(2,env.stats.hearts||0));meter=0;setup(0);A.sfx('go')}
    if(turns)begin();else setup(0);msgT=0;if(turns)msgT=1.5;
    const mob=(x,d,o)=>({x,d,vx:0,hp:1,r:6,mask:0,boost:0,ph:Math.random()*2,sp:68,...o});
    // One more sailor, unless the board is full: then the strength goes to a sailor who is already there.
    function addMob(m){if(mobs.length<CAP)mobs.push(m);else{const o=mobs[Math.random()*mobs.length|0];if(o.hp<4)o.hp+=m.hp}}
    function shoot(){const c=cn();for(const o of c.off){const tough=Math.random()<up.pow*.08;addMob(mob(A.clamp(cx+o+A.rnd(-3,3),14,W-14),16,{hp:tough?2:1,arm:tough}));sent++}recoil=1;meter=Math.min(1,meter+c.off.length/(95-up.champ*4));A.sfx('click')}
    function launch(){if(meter<1)return;meter=0;const ch=ci();mobs.push(mob(cx,18,{hp:champHp(up.champ),r:15,champ:1,ch,sp:ch===1?96:58}));recoil=2;A.sfx('boom');say(CHAMPS[ch].name+'!');msgT=.8;A.puff(parts,cx,Y(20),16,'#ffffff',140)}
    function spawnFoe(x,d,kind,lane){const big=kind==='big',boss=kind==='boss',hp=boss?st.boss:big?st.big:kind==='shell'?3:1;foes.push({x,d,kind,lane:kind==='run'?(cx>W/2?A.rnd(24,90):A.rnd(W-90,W-24)):lane,hp,max:hp,r:boss?30:big?15:7,sp:boss?17:big?28:kind==='run'?74:40,ph:Math.random()*2,hurt:0})}
    function burst(m){if(m.champ&&m.ch===2&&!m.split){m.split=1;for(let i=0;i<10;i++)addMob(mob(m.x+A.rnd(-22,22),m.d+A.rnd(-14,10),{mask:m.mask}))}}
    function hitFort(f,n){if(f.dead)return;f.hp-=n;f.hurt=.12;smashed+=n;if(f.hp<=0){f.hp=0;f.dead=.01;A.sfx('boom');A.puff(parts,f.x,Y(LEN)-14,40,'#ffb347',240);A.puff(parts,f.x,Y(LEN)-14,24,'#8a7f96',180);pops.push({x:f.x,y:Y(LEN)-24,t:0,txt:'Smashed!',s:20})}}
    function end(win){if(done)return;done=true;A.sfx(win?'win':'lose');
      const total=lv.stages.reduce((s,x)=>s+x.hp*x.L.t.length+x.boss,0),pct=A.clamp(Math.round(smashed/total*100),0,100);
      if(turns){env.finish({score:1000+(win?100+hearts*10:pct),big:win?'Fort smashed!':pct+'%',title:win?'The crab forts are flat!':'The crabs got through',lines:[`Biggest crowd: ${peak}`],gold:0,delay:1300});return}
      const first=win&&lv.n===sv.lv;if(first){sv.lv++;A.save()}
      const lines=[`Biggest crowd: ${peak}`,win?`${hearts} hearts left`:`${pct}% of the way there`];
      if(first){const c=CANNONS.find(q=>q.lv===sv.lv),h=CHAMPS.find(q=>q.lv===sv.lv);if(c)lines.push(`New cannon: ${c.name}!`);if(h)lines.push(`New champion: ${h.name}!`)}
      env.finish({score:win?lv.n:lv.n-1,cleared:win,big:win?`Level ${lv.n} beaten!`:'So close!',title:win?(lv.boss?'You beat the Crab King!':'The crab fort is flat!'):'The crabs reached your cannon',lines,gold:win?Math.round((first?24:12)+Math.min(40,lv.n*2)+(lv.boss?20:0)):Math.round(pct/8),delay:1300})}

    // ---- the harbour workshop shown before each level ----
    function buy(i){const u=UPS[i],l=sv.up[u.id];if(l>=MAXUP)return;const c=upCost(l);if(A.S.gold<c){pops.push({x:W/2,y:built*.45,t:0,txt:`You need ${c} gold`,s:18});return}A.S.gold-=c;sv.up[u.id]++;A.save();A.renderAll&&A.renderAll();A.sfx('buy')}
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
        font(ctx,14*z);ctx.textAlign='right';ctx.fillStyle=max?'#9fe0a8':A.S.gold>=c?'#ffd34a':'#ff9d9d';ctx.fillText(max?'Max':c+' gold',x+ww-9,yy+h-11*z)}
      y+=2*(h+8*z);h=48*z;
      for(const [r,list,key,kind] of[[3,CANNONS,'cn','cannon'],[5,CHAMPS,'ch','champion']]){const q=list[sv[key]]||list[0],nx=list.find(o=>sv.lv<o.lv);box(X,y,w,h,row===r,'#17485a');
        label(ctx,q.name+' '+kind,W/2,y+21*z,17*z);small(nx?`${nx.name} opens at level ${nx.lv}`:q.desc||'All cannons open',W/2,y+38*z);arrows(y,h,k=>{row=r;cycle(list,key,k)});y+=h+8*z}
      h=Math.min(54,vh-y-10);box(X,y,w,h,row===4,'#e8602c',begin);label(ctx,'Start',W/2,y+h/2+8,24)}

    // ---- the battle ----
    const cell=26,grid=new Map(),key=(x,d)=>((x/cell|0)+40)*1000+(d/cell|0)+40;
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
        for(let i=0;i<gates.length;i++){const g=gates[i],gd=g.f*LEN;if(!(m.mask&1<<i)&&d0<gd&&m.d>=gd&&Math.abs(m.x-g.x)<g.w/2){m.mask|=1<<i;g.pulse=1;if(g.m<1){if(m.champ)m.hp*=.5;else if(Math.random()<.5){m.hp=0;A.puff(parts,m.x,Y(m.d),2,'#ff5a5a',70)}continue}A.sfx('coin');
          for(let k=1;k<g.m;k++)added.push(mob(A.clamp(m.x+A.rnd(-g.w*.35,g.w*.35),12,W-12),m.d+A.rnd(-8,10),{hp:m.champ?champHp(up.champ):m.arm?2:1,arm:m.arm,champ:m.champ,ch:m.ch,r:m.r,sp:m.sp,mask:m.mask}))}}
        for(const p of pads)if(Math.abs(m.d-p.f*LEN)<9&&Math.abs(m.x-p.x)<p.w/2)m.boost=.9;
        for(const s of saws){const dx=m.x-s.x,dd=m.d-s.f*LEN;if(dx*dx+dd*dd<(s.r+m.r*.5)**2){if(m.champ){m.hp-=12*dt}else m.hp=0;if(m.hp<=0)A.puff(parts,m.x,Y(m.d),3,'#ffffff',70)}}
        if(m.d>=LEN-2){let f2=null;for(const q of alive)if(!q.dead&&Math.abs(q.x-m.x)<46)f2=q;
          if(f2){hitFort(f2,Math.ceil(m.hp)*(m.champ&&m.ch===1?2:1));A.puff(parts,m.x,Y(LEN),2,col,90);burst(m);m.hp=0;A.sfx(m.champ?'boom':'stomp')}else m.d=LEN-2}}
      for(const m of added)addMob(m);
      // the crabs
      for(const c of foes){const sp=c.sp*zz;c.ph+=dt*6;c.hurt-=dt;let tx=null,td=1e9,fight=false;
        const R=c.r>20?3:2,cx0=c.x/cell|0,cd0=c.d/cell|0;
        for(let ix=cx0-R;ix<=cx0+R;ix++)for(let id=cd0-R;id<=cd0+R;id++){const a=grid.get((ix+40)*1000+id+40);if(!a)continue;for(const m of a){if(m.hp<=0||c.hp<=0)continue;const dx=c.x-m.x,dd=c.d-m.d,q=dx*dx+dd*dd,rr=c.r+m.r;
          if(q<td){td=q;tx=m.x}
          if(q<rr*rr){fight=true;if(c.hp>1&&m.hp>2){const n=22*dt;c.hp-=n;m.hp-=n}else{const n=Math.min(c.hp,m.hp);c.hp-=n;m.hp-=n}c.hurt=.08;if(c.kind==='boss')smashed+=1;if(m.hp<=0){burst(m);A.puff(parts,m.x,Y(m.d),2,col,80)}}
          else if(!m.champ&&q<2400)m.x+=A.clamp(dx,-1,1)*20*dt}}
        if(c.hp<=.01){c.hp=0;const b=c.r>7;A.puff(parts,c.x,Y(c.d),b?18:4,'#e2513a',b?170:90);if(b){pops.push({x:c.x,y:Y(c.d)-20,t:0,txt:c.kind==='boss'?'Crab King beaten!':'Crunch!',s:16});A.sfx('boom')}continue}
        if(!fight){if(c.lane!=null)c.x+=A.clamp((c.lane-c.x)*2,-sp*1.1,sp*1.1)*dt;c.d-=sp*dt}else c.d-=sp*.25*dt;
        c.x=A.clamp(c.x,c.r+4,W-c.r-4);for(const w of walls)if(c.r<20)block(c,w,-1,sp,dt);
        if(c.d<=14){const n=c.kind==='boss'?99:c.kind==='big'?3:1;c.hp=0;hearts=Math.max(0,hearts-n);A.sfx('hit');A.puff(parts,c.x,Y(14),12,'#ff5a5a',130);pops.push({x:A.clamp(c.x,40,W-40),y:Y(40),t:0,txt:n===1?'-1 heart':n>9?'Stomped!':`-${n} hearts`,s:16,c:'#ffb0a8'})}}
      mobs=mobs.filter(m=>m.hp>0);foes=foes.filter(c=>c.hp>0);peak=Math.max(peak,mobs.length);
      if(hearts<=0){end(false);return}
      if(forts.every(f=>f.dead)&&(!st.boss||bossOut&&!foes.some(c=>c.kind==='boss'))){for(const c of foes)A.puff(parts,c.x,Y(c.d),4,'#e2513a',100);foes=[];if(si+1<lv.stages.length){trans=1.6;say('Onward!');A.sfx('level')}else end(true)}}
    // Solid walls: anyone who walks into one slides along it to the nearer end.
    function block(m,w,dir,sp,dt){const wd=w.f*LEN,h=w.h/2+m.r*.5,ww=w.w/2+m.r*.7;if(Math.abs(m.x-w.x)<ww&&Math.abs(m.d-wd)<h){const inX=ww-Math.abs(m.x-w.x),inD=h-Math.abs(m.d-wd);if(inX<4||inX<inD)m.x+=Math.sign(m.x-w.x||1)*Math.min(inX,120*dt);else{m.d=wd-dir*h;m.x+=Math.sign(m.x-w.x||m.ph-1)*sp*1.1*dt}}}

    function ground(vh){const wd=lv.world,k=wd.name+Math.round(vh);if(bgKey===k)return bg;bgKey=k;const c=document.createElement('canvas');c.width=W*2;c.height=Math.ceil(vh)*2;const x=c.getContext('2d');x.scale(2,2);
      x.fillStyle=wd.sea;x.fillRect(0,0,W,vh);x.fillStyle=wd.a;x.fillRect(7,0,W-14,vh);
      let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
      if(wd.plank){for(let y=0,i=0;y<vh;y+=17,i++){x.fillStyle=i%2?wd.a:wd.b;x.fillRect(7,y,W-14,17);x.globalAlpha=rnd()*.16;x.fillStyle='#5a3a1c';x.fillRect(7,y,W-14,17);x.globalAlpha=1;x.fillStyle=wd.line;x.fillRect(7,y,W-14,1.2);const j=40+rnd()*(W-80);x.fillRect(j,y,1.2,17);x.fillStyle='#0000002e';for(const q of[14,W-16,j-4,j+4])x.fillRect(q,y+7,2,2)}}
      else for(let i=0;i<150;i++){x.globalAlpha=.25+rnd()*.5;ell(x,10+rnd()*(W-20),rnd()*vh,1+rnd()*9,1+rnd()*2.4,rnd()<.5?wd.b:wd.line)}
      x.globalAlpha=1;for(const e of[7,W-7]){x.fillStyle=A.shade(wd.line,-.25);x.fillRect(e-2.5,0,5,vh);if(wd.plank)for(let y=18;y<vh;y+=54){x.fillStyle='#5a3a1c';x.beginPath();x.roundRect(e-5,y,10,16,3);x.fill();x.fillStyle='#f4f1e8';x.fillRect(e-5,y+3,10,3)}}
      const g=x.createLinearGradient(0,0,0,vh*.4);g.addColorStop(0,'#1a0f2a66');g.addColorStop(1,'#1a0f2a00');x.fillStyle=g;x.fillRect(0,0,W,vh);return bg=c}
    function drawFort(ctx,f){const x=f.x,y=Y(LEN)-4,sh=f.hurt>0?Math.sin(anim*90)*2:0;ctx.save();ctx.translate(x+sh,y);
      if(f.dead){ell(ctx,0,4,42,10,'#00000044');for(let i=0;i<9;i++){ctx.fillStyle=i%2?'#5b5268':'#71667f';ctx.beginPath();ctx.roundRect(-38+i*9,-6-(i*7%11),11,10,3);ctx.fill()}ctx.restore();return}
      ell(ctx,0,4,46,9,'#00000055');const wall=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);ctx.fillStyle='#ffffff22';ctx.fillRect(a,b,w,3);ctx.fillStyle='#00000026';ctx.fillRect(a+w-5,b,5,h)};
      wall(-36,-34,72,38,'#6d6280');for(let i=0;i<6;i++)wall(-36+i*12.6,-41,8.6,8,'#6d6280');wall(-46,-50,20,54,'#81759a');wall(26,-50,20,54,'#81759a');
      ctx.fillStyle='#d8432f';for(const s of[-36,36]){ctx.beginPath();ctx.moveTo(s-13,-50);ctx.lineTo(s,-68);ctx.lineTo(s+13,-50);ctx.fill();ctx.fillRect(s-.8,-78,1.6,12);ctx.beginPath();ctx.moveTo(s+.8,-78);ctx.lineTo(s+11+Math.sin(anim*5+s)*1.5,-74.5);ctx.lineTo(s+.8,-71);ctx.fill()}
      ctx.strokeStyle='#00000030';ctx.lineWidth=1;for(let r=0;r<3;r++){ctx.beginPath();ctx.moveTo(-26,-26+r*9);ctx.lineTo(26,-26+r*9);ctx.stroke()}
      ctx.fillStyle='#241b30';ctx.beginPath();ctx.roundRect(-13,-20,26,24,[13,13,0,0]);ctx.fill();for(const s of[-5,5]){ell(ctx,s,-8,2.4,2.8,'#ffd34a');ell(ctx,s,-7.4,1,1.4,'#241b30')}
      const k=f.hp/f.max;if(k<.66){ctx.strokeStyle='#241b30';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-30,-32);ctx.lineTo(-22,-20);ctx.lineTo(-27,-10);if(k<.33){ctx.moveTo(30,-34);ctx.lineTo(20,-22);ctx.lineTo(27,-12);ctx.moveTo(-40,-44);ctx.lineTo(-34,-30)}ctx.stroke()}
      ctx.fillStyle='#14303a';ctx.beginPath();ctx.roundRect(-29,-61,58,19,7);ctx.fill();ctx.fillStyle=k>.5?'#e2513a':'#ff8a3c';ctx.beginPath();ctx.roundRect(-27,-59,Math.max(4,54*k),15,5);ctx.fill();label(ctx,String(Math.ceil(f.hp)),0,-46.5,14);ctx.restore()}
    function drawGate(ctx,g){const y=Y(g.f*LEN),w=g.w,c=g.m<1?'#e0344c':g.m>=4?'#ff8a3c':g.m===3?'#a86bff':'#2fa8ff',s=1+g.pulse*.12;
      if(g.a){ctx.strokeStyle='#00000026';ctx.lineWidth=3;ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(Math.max(12,g.x0-g.a-w/2),y+3);ctx.lineTo(Math.min(W-12,g.x0+g.a+w/2),y+3);ctx.stroke();ctx.setLineDash([])}
      const gr=ctx.createLinearGradient(0,y-28,0,y+4);gr.addColorStop(0,c+'e6');gr.addColorStop(1,c+'70');ctx.fillStyle=gr;ctx.fillRect(g.x-w/2,y-26,w,29);if(g.pulse>0){ctx.fillStyle=`rgba(255,255,255,${g.pulse*.45})`;ctx.fillRect(g.x-w/2,y-26,w,29)}
      ctx.fillStyle='#ffffffb0';ctx.fillRect(g.x-w/2,y-28,w,2.5);for(const q of[-1,1]){ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.roundRect(g.x+q*w/2-3,y-32,6,38,3);ctx.fill();ell(ctx,g.x+q*w/2,y-33,4.4,4.4,c)}
      label(ctx,g.m<1?'÷2':'×'+g.m,g.x,y-4,22*s)}
    function drawBattle(ctx,vh){
      ctx.drawImage(ground(vh),0,0,W,Math.ceil(vh));
      const slide=trans>0?(1-Math.abs(trans-.8)/.8)*40:0;ctx.save();ctx.translate(0,slide);
      for(const p of pads){const y=Y(p.f*LEN);ctx.fillStyle='#2fc58a99';ctx.beginPath();ctx.roundRect(p.x-p.w/2,y-10,p.w,20,6);ctx.fill();ctx.fillStyle='#fff';for(let i=-1;i<2;i++){const yy=y+5-((t*14+i*0)%6);ctx.beginPath();ctx.moveTo(p.x+i*20-7,yy);ctx.lineTo(p.x+i*20,yy-8);ctx.lineTo(p.x+i*20+7,yy);ctx.fill()}}
      const items=[];for(const f of forts)items.push([Y(LEN)-4,()=>drawFort(ctx,f)]);for(const g of gates)items.push([Y(g.f*LEN),()=>drawGate(ctx,g)]);
      for(const w of walls)items.push([Y(w.f*LEN)+w.h/2,()=>{const y=Y(w.f*LEN),a=w.x-w.w/2,b=y-w.h/2;ctx.fillStyle='#00000033';ctx.fillRect(a+3,b+5,w.w,w.h);ctx.fillStyle='#8c5a34';ctx.beginPath();ctx.roundRect(a,b-9,w.w,w.h+9,5);ctx.fill();ctx.fillStyle='#b27a4a';ctx.beginPath();ctx.roundRect(a,b-9,w.w,w.h,5);ctx.fill();ctx.strokeStyle='#6d4425';ctx.lineWidth=2;ctx.strokeRect(a+3,b-6,w.w-6,w.h-6)}]);
      for(const s of saws)items.push([Y(s.f*LEN)+2,()=>{const y=Y(s.f*LEN);ell(ctx,s.x,y+6,s.r,s.r*.5,'#00000033');ctx.save();ctx.translate(s.x,y);ctx.rotate(t*5*(s.s<0?-1:1));ctx.fillStyle='#8896a3';ctx.beginPath();for(let i=0;i<20;i++){const an=i*Math.PI/10,r=i%2?s.r*.74:s.r*1.05;ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r)}ctx.fill();ell(ctx,0,0,s.r*.6,s.r*.6,'#c3ced6');ell(ctx,0,0,s.r*.2,s.r*.2,'#4a5660');ctx.restore()}]);
      for(const m of mobs)items.push([Y(m.d),()=>m.champ?put(ctx,champ(m.ch,col,m.ph%2<1?0:1),m.x,Y(m.d)):put(ctx,sailor(col,m.ph%2<1?0:1,m.arm),m.x,Y(m.d),.82)]);
      for(const c of foes)items.push([Y(c.d),()=>{const z=c.kind==='boss'?3.1:c.kind==='big'?1.6:.78,y=Y(c.d);if(c.hurt>0)ctx.globalAlpha=.75;put(ctx,crab(c.ph%2<1?0:1,c.kind),c.x,y+(c.kind==='boss'?8:0),z);ctx.globalAlpha=1;if(c.r>7){const w=c.kind==='boss'?70:26,yy=y-(c.kind==='boss'?72:40);ctx.fillStyle='#14303a';ctx.fillRect(c.x-w/2,yy,w,6);ctx.fillStyle='#ff5a4a';ctx.fillRect(c.x-w/2+1,yy+1,(w-2)*Math.max(0,c.hp/c.max),4)}}]);
      items.sort((a,b)=>a[0]-b[0]);for(const i of items)i[1]();ctx.restore();
      // your wall and cannon
      const wy=by+16;ctx.fillStyle='#14303a55';ctx.fillRect(0,wy-3,W,6);ctx.fillStyle='#c8553d';ctx.fillRect(7,wy,W-14,9);ctx.fillStyle='#f4f1e8';for(let x=7;x<W-14;x+=34)ctx.fillRect(x,wy,17,9);
      const c=cn();ctx.save();ctx.translate(cx,by+36);ctx.save();ctx.translate(0,12);A.drawAvatar(ctx,env.look,1);ctx.restore();
      for(const o of c.off){const k=c.off.length>1?.72:1,kick=recoil*4;ctx.save();ctx.translate(o,-12+kick);ctx.scale(k,k);ctx.fillStyle='#22303a';ctx.beginPath();ctx.roundRect(-11,-26,22,34,6);ctx.fill();ctx.fillStyle='#3d5362';ctx.fillRect(-8,-24,5,30);ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(-13,-29,26,8,4);ctx.fill();ell(ctx,0,-28,8,2.6,'#0c151b');ctx.restore()}
      for(const s of[-1,1]){const x=s*(c.off.length>1?30:17);ell(ctx,x,2,7,8,'#6b4527');ell(ctx,x,2,2.4,2.8,'#ffd34a')}ctx.restore();
      // champion meter, beside the cannon
      const mx=cx>W/2?14:W-92,my=vh-20;ctx.fillStyle='#14303acc';ctx.beginPath();ctx.roundRect(mx,my,78,13,6);ctx.fill();ctx.fillStyle=meter>=1?(anim%0.4<.2?'#fff2a8':'#ffd34a'):'#38b6ff';ctx.beginPath();ctx.roundRect(mx+2,my+2,Math.max(3,74*meter),9,4);ctx.fill();if(meter>=1)label(ctx,'Champion!',mx+39,my-5,14,'#ffe48a');
      A.drawParts(ctx,parts);
      if(state==='fight'&&mobs.length>25)label(ctx,String(mobs.length),cx,by-12,18,'#fff')}
    return{
      canMath:()=>state==='prep'||trans>0||(calm&&!mobs.length)||!calm,
      get dbg(){return{get state(){return state},get mobs(){return mobs},get foes(){return foes},get forts(){return forts},get gates(){return gates},get hearts(){return hearts},get lv(){return lv},get si(){return si},get t(){return t},get meter(){return meter},set meter(v){meter=v},get cx(){return cx},launch,get peak(){return peak},get done(){return done},get LEN(){return LEN},begin,sv,setLevel(n){lvN=n;lv=level(n,hard)}}},
      update(dt){anim+=dt;parts=A.stepParts(parts,dt,260);pops=pops.filter(p=>(p.t+=dt)<1.1);msgT-=dt;recoil=Math.max(0,recoil-dt*9);
        for(const g of gates)g.pulse=Math.max(0,g.pulse-dt*4);for(const f of forts)f.hurt-=dt;
        if(Math.abs(env.viewH-built)>1){const o=LEN;measure();for(const m of mobs.concat(foes))m.d*=LEN/o}
        if(state==='prep'){prep();return}
        env.taps.length=0;for(const k of['left','right','up','down','jump'])env.hit(k);
        if(done){env.pressed();return}
        const k=env.keys,p=env.ptr,tap=env.pressed(),call=env.hit('pet');
        if(trans>0){trans-=dt;for(const m of mobs)m.d+=90*dt;held=p.down;if(trans<=0)setup(si+1);return}
        const dir=(k.right?1:0)-(k.left?1:0);
        if(p.down){cx+=A.clamp(p.x-cx,-900*dt,900*dt)}else cx+=dir*230*dt;
        const edge=22+(cn().off.length>1?14:0);cx=A.clamp(cx,edge,W-edge);
        if(call||(held&&!p.down&&!fresh)){if(meter>=1){launch();grace=.35}}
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
