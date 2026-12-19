// Game Maker: build your own top-down game on a 12 x 14 grid, then play it. Pieces include walls, coins, hearts,
// spikes, walking crabs, sentries that shoot bubbles, quiz stations that give energy, energy doors, teleporters,
// a start pad and a goal flag. Three save slots in S.maker. Works with taps or the pad (cursor + Place, Tool cycles).
(()=>{
const A=Arcade,W=A.W,C=12,R=14,TS=30;
// tile ids
const T={empty:0,wall:1,coin:2,sentry:3,crab:4,quiz:5,door:6,tele:7,spike:8,heart:9,flag:10,start:11};
const TOOLS=[['wall','Wall'],['coin','Coin'],['sentry','Sentry'],['crab','Crab'],['quiz','Quiz'],['door','Door'],['tele','Teleport'],['spike','Spikes'],['heart','Heart'],['flag','Flag'],['start','Start'],['erase','Eraser']];
const GOALS=['Reach the flag','Get all coins'];
const DOOR=10,QE=5;
function example(){const g=new Array(C*R).fill(0),s=(x,y,v)=>{g[y*C+x]=v};
  for(let x=0;x<C;x++){s(x,0,1);s(x,R-1,1)}for(let y=0;y<R;y++){s(0,y,1);s(C-1,y,1)}
  for(let x=1;x<C-1;x++)if(x!==6)s(x,7,1);s(6,7,T.door);
  s(2,11,T.start);s(4,10,T.quiz);s(8,11,T.coin);s(9,9,T.coin);s(3,9,T.coin);s(7,12,T.spike);s(8,12,T.spike);
  s(3,3,T.sentry);s(9,4,T.crab);s(2,5,T.coin);s(5,2,T.coin);s(10,2,T.flag);s(1,1,T.tele);s(10,12,T.tele);s(7,4,T.heart);s(5,5,T.wall);s(6,5,T.wall);
  return{g,goal:0}}
A.register({
  id:'maker',name:'Game Maker',tag:'Build your own game with quiz stations, energy doors, sentries and teleporters, then play it!',
  blurb:'Make your own game! Place walls, coins, hearts, spikes, walking crabs, sentries that shoot bubbles, quiz stations that give you energy, doors that cost energy to open, teleporters, a start pad and a goal flag. Then press Play and try to beat it. You get 3 save slots.',
  how:['Tap a piece at the top, then tap the grid to place it','No keyboard? Arrows move the yellow box, Place puts the piece, Tool picks the next piece','Press ▶ Play to test your game. Tool goes back to building','Answer questions at quiz stations to earn energy (+5 each)','Energy doors cost 10 energy to open','Teleporters link in pairs: 1 with 2, 3 with 4'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Place / Use',petLabel:'Tool',topdown:true,grid:true,
  opts:A.quizOpts(),cardBtns:A.quizCardBtns,
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);const t=11;
    for(let y=0;y<h/t;y++)for(let x=0;x<w/t;x++){if((x+y)%2){c.fillStyle='#00000010';c.fillRect(x*t,y*t,t,t)}}
    c.fillStyle='#6f7c89';for(const[x,y]of[[1,1],[2,1],[3,1],[3,2],[3,3],[7,4],[8,4],[9,4]])c.fillRect(x*t,y*t,t,t);
    c.fillStyle='#ffc93c';c.beginPath();c.arc(5.5*t,2.5*t,4,0,7);c.fill();c.fillStyle='#5b7fd1';c.fillRect(8*t,1*t,t,t);c.fillStyle='#fff';c.font='800 9px Nunito';c.fillText('?',8.3*t,1.8*t);
    c.fillStyle='#e8602c';c.fillRect(5*t,5*t,t,t);c.save();c.translate(2*t,6.5*t);A.drawAvatar(c,A.S.look,1,0,false);c.restore();
    c.fillStyle='#0e2f3a';c.beginPath();c.roundRect(w-46,h-22,40,16,6);c.fill();c.fillStyle='#ffc93c';c.font='800 10px Nunito';c.fillText('▶ Play',w-42,h-11)},
  create(env){
    const S=A.S;S.maker=S.maker&&S.maker.v===1?S.maker:{v:1,slot:0,maps:[example(),{g:new Array(C*R).fill(0),goal:0},{g:new Array(C*R).fill(0),goal:0}]};
    const MK=S.maker,lv=A.opt('quizLv');const map=()=>MK.maps[MK.slot];
    const st=env.stats,top=40;
    let clearT=0,mode='build',tool=0,cur={x:6,y:7},L={gx:0,gy:0,sc:1},btns=[],tt=0,pops=[],parts=[],msg=null;
    // play state
    let P=null,crabs=[],sentries=[],shots=[],G=null,quiz=null,fb=null,rects=null,over=null,teleLock=-1;
    const pop=(txt,c)=>pops.push({txt,c,t:0});
    const save=()=>A.save();
    const id=(x,y)=>y*C+x;
    function place(x,y){const g=map().g,tk=TOOLS[tool][0];if(x<0||y<0||x>=C||y>=R)return;
      if(tk==='erase'){g[id(x,y)]=0}
      else{const v=T[tk];if(v===T.start||v===T.flag)for(let i=0;i<g.length;i++)if(g[i]===v)g[i]=0;g[id(x,y)]=g[id(x,y)]===v&&v!==T.start&&v!==T.flag?0:v}
      save()}
    function startPlay(){const g=map().g;G=g.slice();let s=G.indexOf(T.start);if(s<0){s=G.findIndex(v=>v===0);if(s<0){pop('Leave an empty square to start on!','#ff8fb1');return}}
      if(map().goal===0&&!G.includes(T.flag)){pop('Place a Flag first (or switch the goal to coins)','#ff8fb1');return}
      if(map().goal===1&&!G.includes(T.coin)){pop('Place some coins first (or switch the goal to the flag)','#ff8fb1');return}
      P={x:s%C+.5,y:Math.floor(s/C)+.5,hp:3,energy:0,coins:0,inv:0,face:1,coinsAll:G.filter(v=>v===T.coin).length,t:0,doors:0,answers:0};
      crabs=[];sentries=[];shots=[];over=null;quiz=null;fb=null;teleLock=-1;
      G.forEach((v,i)=>{if(v===T.crab){crabs.push({x:i%C+.5,y:Math.floor(i/C)+.5,d:1});G[i]=0}if(v===T.sentry)sentries.push({i,x:i%C+.5,y:Math.floor(i/C)+.5,cd:1.5,ang:0})});
      mode='play';env.taps.length=0;A.sfx('go')}
    function backToBuild(){mode='build';P=null;quiz=null;A.quizType.buf='';env.taps.length=0}
    const solidAt=(x,y)=>{const cx=Math.floor(x),cy=Math.floor(y);if(cx<0||cy<0||cx>=C||cy>=R)return true;const v=G[id(cx,cy)];return v===T.wall||v===T.door||v===T.sentry||v===T.quiz};
    const hitBox=(x,y,r)=>solidAt(x-r,y-r)||solidAt(x+r,y-r)||solidAt(x-r,y+r)||solidAt(x+r,y+r);
    function hurt(){if(P.inv>0||over)return;P.hp--;P.inv=1.2;A.sfx('hit');pop('Ouch!','#ff8fb1');if(P.hp<=0){over={win:false,t:2.4};A.sfx('lose')}}
    function win(){if(over)return;over={win:true,t:3};A.sfx('win');const g=Math.min(10,2+P.coins);S.gold+=g;S.makerWins=(S.makerWins||0)+1;save();A.metaTrophies&&A.metaTrophies();pop(`You beat your game! +${g} gold`,'#ffc93c')}
    function los(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d*4);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;const v=G[id(Math.floor(x),Math.floor(y))];if(v===T.wall||v===T.door)return false}return true}
    function updatePlay(dt){const k=env.keys;P.t+=dt;P.inv=Math.max(0,P.inv-dt);
      if(over){over.t-=dt;env.pressed();env.taps.length=0;if(over.t<=0)backToBuild();return}
      if(env.hit('pet')){if(quiz){quiz=null;fb=null}else{backToBuild();return}}
      if(quiz){if(fb){fb.t-=dt;env.taps.length=0;if(fb.t<=0){fb=null;quiz=A.quizMake(lv)}}else{let i=A.quizTyped(quiz);if(i<0)i=A.quizInput(env,{},rects);
          if(i>=0){const ok=i===quiz.correct;fb={pick:i,ok,t:ok?.7:1.6};if(ok){P.energy+=QE;P.answers++;A.sfx('coin');pop('+'+QE+' energy','#7fd3c6')}else A.sfx('lose')}}
        if(env.pressed()){quiz=null;fb=null;A.quizType.buf=''}return}
      env.taps.length=0;
      let mx=(k.right?1:0)-(k.left?1:0),my=(k.down?1:0)-(k.up?1:0);const l=Math.hypot(mx,my);if(l){mx/=l;my/=l}if(mx)P.face=mx<0?-1:1;
      const sp=3.6*st.speed,r=.3;let nx=P.x+mx*sp*dt;
      const tryDoor=(x,y)=>{const cx=Math.floor(x),cy=Math.floor(y);if(G[id(cx,cy)]===T.door){if(P.energy>=DOOR){P.energy-=DOOR;G[id(cx,cy)]=0;P.doors++;A.sfx('door');pop('Door opened! -'+DOOR+' energy','#ffc93c')}else if(!msg||msg.t<=0){msg={t:1.2};pop('Need '+DOOR+' energy. Answer at a quiz station!','#ff8fb1')}}};
      if(!hitBox(nx,P.y,r))P.x=nx;else tryDoor(nx+Math.sign(mx)*r,P.y);
      let ny=P.y+my*sp*dt;if(!hitBox(P.x,ny,r))P.y=ny;else tryDoor(P.x,ny+Math.sign(my)*r);
      if(msg)msg.t-=dt;
      const ci=id(Math.floor(P.x),Math.floor(P.y)),v=G[ci];
      if(v===T.coin){G[ci]=0;P.coins++;A.sfx('coin');A.puff(parts,P.x,P.y,10,'#ffc93c',3);if(map().goal===1&&P.coins>=P.coinsAll)win()}
      if(v===T.heart){G[ci]=0;P.hp=Math.min(5,P.hp+1);A.sfx('coin');pop('+1 heart','#ff8fb1')}
      if(v===T.spike)hurt();
      if(v===T.flag&&map().goal===0)win();
      if(v===T.tele&&teleLock!==ci){const tl=[];G.forEach((w,i)=>{if(w===T.tele)tl.push(i)});const n=tl.indexOf(ci),m=n%2?n-1:n+1;
        if(tl[m]!=null){const to=tl[m];P.x=to%C+.5;P.y=Math.floor(to/C)+.5;teleLock=to;A.sfx('zap');A.puff(parts,P.x,P.y,14,'#c58bff',3)}}
      if(v!==T.tele)teleLock=-1;
      // quiz station next to you
      const near=nearQuiz();if(near&&env.pressed()){quiz=A.quizMake(lv);fb=null;A.quizType.buf='';for(const q of A.QUIZ_KEYS)env.hit(q)}else if(!near)env.pressed();
      for(const c of crabs){const nx=c.x+c.d*1.6*dt;if(hitBox(nx,c.y,.3)){c.d*=-1}else c.x=nx;if(Math.hypot(c.x-P.x,c.y-P.y)<.6)hurt()}
      for(const s of sentries){s.cd-=dt;const d=Math.hypot(P.x-s.x,P.y-s.y);if(d<7&&los(s,P)){s.ang=Math.atan2(P.y-s.y,P.x-s.x);if(s.cd<=0){s.cd=1.6;shots.push({x:s.x+Math.cos(s.ang)*.5,y:s.y+Math.sin(s.ang)*.5,vx:Math.cos(s.ang)*4.2,vy:Math.sin(s.ang)*4.2})}}}
      for(const b of shots){b.x+=b.vx*dt;b.y+=b.vy*dt;const w=G[id(Math.floor(b.x),Math.floor(b.y))];if(b.x<0||b.y<0||b.x>C||b.y>R||w===T.wall||w===T.door){b.dead=true;continue}if(Math.hypot(b.x-P.x,b.y-P.y)<.45){b.dead=true;hurt()}}
      shots=shots.filter(b=>!b.dead)}
    function nearQuiz(){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=Math.floor(P.x)+dx,y=Math.floor(P.y)+dy;if(x>=0&&y>=0&&x<C&&y<R&&G[id(x,y)]===T.quiz&&Math.hypot(x+.5-P.x,y+.5-P.y)<1.6)return true}return false}
    function updateBuild(dt){
      for(const tp of env.taps.splice(0)){const b=btns.find(b=>tp.x>=b.x&&tp.x<=b.x+b.w&&tp.y>=b.y&&tp.y<=b.y+b.h);if(b){b.run();A.sfx('click');continue}
        const gx=Math.floor((tp.x-L.gx)/(TS*L.sc)),gy=Math.floor((tp.y-L.gy)/(TS*L.sc));if(gx>=0&&gy>=0&&gx<C&&gy<R){cur={x:gx,y:gy};place(gx,gy)}}
      if(env.hit('left'))cur.x=Math.max(0,cur.x-1);if(env.hit('right'))cur.x=Math.min(C-1,cur.x+1);if(env.hit('up'))cur.y=Math.max(0,cur.y-1);if(env.hit('down'))cur.y=Math.min(R-1,cur.y+1);
      if(env.hit('pet')){tool=(tool+1)%TOOLS.length}
      if(env.pressed())place(cur.x,cur.y)}
    // ---------- drawing ----------
    function drawTile(ctx,v,x,y,s,i){const cx=x+s/2,cy=y+s/2;
      if(v===T.wall){const g=ctx.createLinearGradient(x,y,x,y+s);g.addColorStop(0,'#8d9aa7');g.addColorStop(1,'#5c6873');ctx.fillStyle=g;ctx.fillRect(x,y,s,s);ctx.fillStyle='#ffffff30';ctx.fillRect(x,y,s,2);ctx.fillStyle='#0003';ctx.fillRect(x,y+s-3,s,3);ctx.strokeStyle='#4a545e';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y+s/2);ctx.lineTo(x+s,y+s/2);ctx.moveTo(x+s/2,y);ctx.lineTo(x+s/2,y+s/2);ctx.moveTo(x+s/4,y+s/2);ctx.lineTo(x+s/4,y+s);ctx.stroke()}
      else if(v===T.coin){const w=Math.abs(Math.sin(tt*3+i))*s*.28+2;ctx.fillStyle='#c98a00';ctx.beginPath();ctx.ellipse(cx,cy+1,w,s*.3,0,0,7);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(cx,cy,w,s*.3,0,0,7);ctx.fill();ctx.fillStyle='#fff8';ctx.fillRect(cx-w*.4,cy-s*.15,Math.max(1,w*.3),s*.18)}
      else if(v===T.sentry){ctx.fillStyle='#33415c';ctx.beginPath();ctx.arc(cx,cy,s*.42,0,7);ctx.fill();ctx.fillStyle='#e8602c';ctx.beginPath();ctx.arc(cx,cy,s*.26,0,7);ctx.fill();const sn=P&&sentries.find(q=>q.i===i),a=sn?sn.ang:tt;ctx.strokeStyle='#1b2333';ctx.lineWidth=s*.16;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*s*.45,cy+Math.sin(a)*s*.45);ctx.stroke();ctx.lineCap='butt';ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx-2,cy-2,2,0,7);ctx.fill()}
      else if(v===T.crab){drawCrab(ctx,cx,cy,s,1)}
      else if(v===T.quiz){ctx.fillStyle='#2c4f9e';ctx.beginPath();ctx.roundRect(x+2,y+2,s-4,s-4,5);ctx.fill();ctx.fillStyle='#7fd3ff';ctx.beginPath();ctx.roundRect(x+5,y+5,s-10,s-14,3);ctx.fill();ctx.fillStyle='#14303a';ctx.font=`800 ${s*.45}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText('?',cx,cy+s*.1);ctx.fillStyle='#ffc93c';ctx.fillRect(x+6,y+s-7,s-12,3)}
      else if(v===T.door){ctx.fillStyle='#8a3b1c';ctx.fillRect(x,y,s,s);ctx.fillStyle='#e8602c';ctx.fillRect(x+3,y+2,s-6,s-4);ctx.fillStyle='#ffe48a';ctx.font=`800 ${s*.32}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText(DOOR+'⚡',cx,cy+s*.12)}
      else if(v===T.tele){const n=teleNum(i);ctx.save();ctx.translate(cx,cy);ctx.rotate(tt*2);ctx.strokeStyle='#c58bff';ctx.lineWidth=3;for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(0,0,s*(.15+j*.11),j,j+4);ctx.stroke()}ctx.restore();ctx.fillStyle='#fff';ctx.font=`800 ${s*.3}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText(n,cx,cy+s*.1)}
      else if(v===T.spike){ctx.fillStyle='#9aa7b4';for(let j=0;j<3;j++){const bx=x+3+j*(s-6)/3;ctx.beginPath();ctx.moveTo(bx,y+s-4);ctx.lineTo(bx+(s-6)/6,y+5);ctx.lineTo(bx+(s-6)/3,y+s-4);ctx.fill()}ctx.fillStyle='#fff8';ctx.fillRect(x+3,y+s-5,s-6,2)}
      else if(v===T.heart){const b=Math.sin(tt*4+i)*1.5;ctx.fillStyle='#ff5a7a';ctx.beginPath();ctx.moveTo(cx,cy+s*.28+b);ctx.bezierCurveTo(cx-s*.5,cy-s*.1+b,cx-s*.2,cy-s*.42+b,cx,cy-s*.15+b);ctx.bezierCurveTo(cx+s*.2,cy-s*.42+b,cx+s*.5,cy-s*.1+b,cx,cy+s*.28+b);ctx.fill()}
      else if(v===T.flag){ctx.fillStyle='#5a3a1f';ctx.fillRect(x+s*.3,y+3,2.5,s-6);ctx.fillStyle='#e8402c';ctx.beginPath();ctx.moveTo(x+s*.3+2,y+4);ctx.lineTo(x+s*.85,y+s*.25+Math.sin(tt*6)*2);ctx.lineTo(x+s*.3+2,y+s*.48);ctx.fill();ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(cx,y+s-3,s*.3,2.5,0,0,7);ctx.fill()}
      else if(v===T.start){ctx.fillStyle='#7ee08a';ctx.beginPath();ctx.roundRect(x+3,y+3,s-6,s-6,6);ctx.fill();ctx.fillStyle='#1f7a3a';ctx.font=`800 ${s*.42}px Nunito,sans-serif`;ctx.textAlign='center';ctx.fillText('S',cx,cy+s*.15)}}
    function teleNum(i){let n=0;const g=P?G:map().g;for(let j=0;j<=i;j++)if(g[j]===T.tele)n++;return n}
    function drawCrab(ctx,cx,cy,s,d){const b=Math.abs(Math.sin(tt*10))*1.5;ctx.fillStyle='#b8402a';ctx.beginPath();ctx.ellipse(cx,cy+2-b*.3,s*.3,s*.2,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(cx-s*.36,cy-s*.08-b,s*.11,0,7);ctx.arc(cx+s*.36,cy-s*.08-b,s*.11,0,7);ctx.fill();
      ctx.fillStyle='#fff';ctx.fillRect(cx-4,cy-5,3,3);ctx.fillRect(cx+1,cy-5,3,3);ctx.fillStyle='#14303a';ctx.fillRect(cx-3+d,cy-4,1.5,1.5);ctx.fillRect(cx+2+d,cy-4,1.5,1.5)}
    function drawGrid(ctx,gx,gy,sc,g){const s=TS*sc;
      const fg=ctx.createLinearGradient(0,gy,0,gy+R*s);fg.addColorStop(0,'#f2dcae');fg.addColorStop(1,'#e2c58c');ctx.fillStyle=fg;ctx.fillRect(gx,gy,C*s,R*s);
      for(let y=0;y<R;y++)for(let x=0;x<C;x++)if((x+y)%2){ctx.fillStyle='#0000000c';ctx.fillRect(gx+x*s,gy+y*s,s,s)}
      for(let i=0;i<g.length;i++){const v=g[i];if(v===T.wall){ctx.fillStyle='#0002';ctx.fillRect(gx+(i%C)*s+3,gy+Math.floor(i/C)*s+4,s,s)}}
      for(let i=0;i<g.length;i++){const v=g[i];if(v)drawTile(ctx,v,gx+(i%C)*s,gy+Math.floor(i/C)*s,s,i)}
      ctx.strokeStyle='#0e2f3a';ctx.lineWidth=2.5;ctx.strokeRect(gx,gy,C*s,R*s)}
    function button(ctx,x,y,w,h,label,col,on,run){btns.push({x,y,w,h,run});ctx.fillStyle=A.shade(col,-.3);ctx.beginPath();ctx.roundRect(x,y+3,w,h,8);ctx.fill();ctx.fillStyle=on?'#ffc93c':col;ctx.beginPath();ctx.roundRect(x,y,w,h,8);ctx.fill();
      ctx.fillStyle=on?'#0e2f3a':'#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(label,x+w/2,y+h/2+4)}
    return{
      get dbg(){return{get mode(){return mode},get P(){return P},get G(){return G},map,MK,place,startPlay,backToBuild,setTool:i=>{tool=i},get crabs(){return crabs},get sentries(){return sentries},get quiz(){return quiz},nearQuiz,T,C,R,L}},
      update(dt){tt+=dt;pops=pops.filter(p=>(p.t+=dt)<1.8);parts=A.stepParts(parts,dt,0);
        clearT=Math.max(0,clearT-dt);if(mode==='build')updateBuild(dt);else updatePlay(dt)},
      hud(){return mode==='build'?[['Slot',MK.slot+1],['Piece',TOOLS[tool][1]],['Goal',map().goal?'Coins':'Flag']]:[['Hearts',P?P.hp:0],['Energy',P?P.energy:0],['Coins',P?P.coins+'/'+P.coinsAll:0]]},
      draw(ctx,vh){A.bgFill(ctx,'#14303a',W,vh);btns=[];
        if(mode==='build'){
          const bw=56,bh=26;TOOLS.forEach(([k,lb],i)=>{const x=6+(i%6)*(bw+3),y=top+4+Math.floor(i/6)*(bh+6);button(ctx,x,y,bw,bh,lb,'#2a6f8f',i===tool,()=>{tool=i})});
          const y3=top+4+2*(bh+6),ab=[['▶ Play','#2a9d8f',()=>startPlay()],[GOALS[map().goal],'#5b7fd1',()=>{map().goal=1-map().goal;save()}],['Slot '+(MK.slot+1)+' of 3','#7b5bd1',()=>{MK.slot=(MK.slot+1)%3;save()}],['Clear','#c8553d',()=>{if(clearT>0){map().g.fill(0);save();clearT=0;pop('Cleared!','#fff')}else{clearT=2;pop('Tap Clear again to erase this slot','#ffe48a')}}]];
          const ws=[70,104,88,56];let x=6;ab.forEach(([lb,c,run],i)=>{button(ctx,x,y3,ws[i],bh,lb,c,false,run);x+=ws[i]+4});
          const gy=y3+bh+12,sc=Math.min(1,(vh-gy-6)/(R*TS)),gx=(W-C*TS*sc)/2;L={gx,gy,sc};
          drawGrid(ctx,gx,gy,sc,map().g);
          const s=TS*sc;ctx.strokeStyle='#ffc93c';ctx.lineWidth=3;ctx.setLineDash([5,3]);ctx.lineDashOffset=-tt*20;ctx.strokeRect(gx+cur.x*s+1,gy+cur.y*s+1,s-2,s-2);ctx.setLineDash([])}
        else{
          const gy=top+6,sc=Math.min(1,(vh-gy-6)/(R*TS)),gx=(W-C*TS*sc)/2,s=TS*sc;L={gx,gy,sc};
          drawGrid(ctx,gx,gy,sc,G);
          for(const c of crabs)drawCrab(ctx,gx+c.x*s,gy+c.y*s,s,c.d);
          for(const b of shots){ctx.fillStyle='#bfe9ff';ctx.beginPath();ctx.arc(gx+b.x*s,gy+b.y*s,s*.16,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()}
          if(P){ctx.save();ctx.translate(gx+P.x*s,gy+P.y*s+s*.35);ctx.scale(.85*sc,.85*sc);ctx.globalAlpha=P.inv>0&&Math.floor(tt*16)%2?.4:1;A.drawAvatar(ctx,env.look,P.face,0,true);ctx.restore();
            if(!quiz&&nearQuiz()){ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(W/2-110,vh-40,220,28,10);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Press Use to answer questions!',W/2,vh-21)}}
          A.drawParts(ctx,parts.map(p=>({...p,x:gx+p.x*s,y:gy+p.y*s})));
          if(quiz){ctx.fillStyle='#0e2f3add';ctx.fillRect(0,0,W,vh);rects=A.drawQuiz(ctx,quiz,20,top+30,W-40,Math.min(300,vh-180),fb);
            ctx.fillStyle='#bfe9ee';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(`Energy: ${P.energy}  ·  right answer = +${QE}  ·  Use or Tool to close`,W/2,top+18)}
          if(over){ctx.font='400 34px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const t=over.win?'You win!':'Out of hearts!';ctx.strokeText(t,W/2,vh*.42);ctx.fillStyle=over.win?'#ffc93c':'#ff8fb1';ctx.fillText(t,W/2,vh*.42);
            ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText('Back to building...',W/2,vh*.42+26)}}
        ctx.textAlign='center';ctx.font='400 16px "Lilita One",sans-serif';pops.forEach((p,i)=>{ctx.globalAlpha=Math.max(0,1-p.t/1.8);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';const y=vh*.55-i*20-p.t*14;ctx.strokeText(p.txt,W/2,y);ctx.fillStyle=p.c;ctx.fillText(p.txt,W/2,y)});ctx.globalAlpha=1}
    };
  }
});
})();
