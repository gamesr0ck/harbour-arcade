// Reef Base Escape: a top-down co-op escape. Answer questions at safe terminals for energy; energy fires your blaster, opens doors and buys upgrades.
// Fight crab drones and spore weeds with two CPU friends, room by room, up to the Mega Weed boss and the escape sub.
(()=>{
const A=Arcade,W=A.W,RH=460,NR=5,MH=RH*NR,WT=12;
// rooms from the bottom (0) to the top (4); y grows downward, room r spans [MH-(r+1)*RH, MH-r*RH]
const ROOMS=[
  {gate:15,term:[70,0.55],foes:[['crab',250,.35],['crab',120,.25]],walls:[[150,.6,80,16]]},
  {gate:25,term:[300,0.7],pad:['dmg',60,.3],foes:[['weed',80,.4],['weed',280,.3],['crab',180,.5],['crab',220,.2]],walls:[[100,.55,60,16],[220,.45,60,16]]},
  {gate:35,term:[60,0.3],pad:['hp',300,.65],foes:[['weed',180,.25],['crab',80,.6],['crab',280,.6],['crab',180,.75],['weed',300,.2]],walls:[[40,.45,110,16],[210,.45,110,16]]},
  {gate:45,term:[180,0.85],pad:['rate',300,.15],foes:[['weed',60,.6],['weed',300,.55],['weed',180,.3],['crab',120,.4],['crab',250,.35],['crab',180,.15]],walls:[[90,.7,16,90],[254,.7,16,90],[120,.35,120,16]]},
  {boss:1,term:[60,0.88],foes:[['crab',80,.5],['crab',280,.5]],walls:[]}];
const PADS={dmg:{name:'Blaster power +1',cost:20},hp:{name:'Max health +40',cost:25},rate:{name:'Faster blaster',cost:30}};
const FRIENDS=[{name:'Kai',look:{body:'#2a9d8f',hat:'cap'}},{name:'Bo',look:{body:'#c46a8a',hat:'bow'}}];
A.register({
  id:'reefescape',name:'Reef Base Escape',tag:'Escape a sunken base! Answer questions for energy and blast your way out.',
  blurb:'You and your friends Kai and Bo are trapped in a sunken reef base full of crab drones and spore weeds. Answer questions at the glowing terminals to earn energy. Energy fires your blaster, unlocks the door to the next room and buys upgrades. Climb through 5 rooms and beat the Mega Weed to reach the escape sub!',
  how:['Move with the arrow buttons','Blast (Space) shoots the nearest monster and costs 1 energy','Use (X or C) at a terminal to answer questions, at a door to unlock it, or on an upgrade pad','Terminals are safe zones: monsters can\'t hurt you there'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Blast',petLabel:'Use',topdown:true,grid:true,fmt:s=>s+(s===1?' room':' rooms'),
  opts:[{key:'quizLv',label:'Questions',items:A.QUIZ_LEVELS}],
  thumb(c,w,h){c.fillStyle='#173c4a';c.fillRect(0,0,w,h);c.fillStyle='#2a6f8f';c.fillRect(8,8,w-16,h-16);c.fillStyle='#9aa7b4';c.fillRect(8,8,w-16,6);c.fillStyle='#ffc93c';c.fillRect(w/2-14,8,28,6);
    c.fillStyle='#7fd3c644';c.beginPath();c.arc(26,60,16,0,7);c.fill();c.fillStyle='#7fd3c6';c.fillRect(22,54,8,12);c.fillStyle='#5d9a4a';c.beginPath();c.arc(90,40,9,0,7);c.fill();c.fillStyle='#d9563c';c.beginPath();c.ellipse(70,66,8,5,0,0,7);c.fill();
    c.save();c.translate(52,60);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const lv=A.opt('quizLv'),st=env.stats;
    const roomTop=r=>MH-(r+1)*RH,ry=(r,f)=>roomTop(r)+RH*f;
    // walls: outer, room dividers with a gate gap, inner walls
    const walls=[[0,0,WT,MH],[W-WT,0,WT,MH],[0,0,W,WT],[0,MH-WT,W,WT]],gates=[];
    for(let r=0;r<NR;r++){const R=ROOMS[r],t=roomTop(r);if(r<NR-1){walls.push([0,t-WT/2,W/2-34,WT],[W/2+34,t-WT/2,W/2-34,WT]);gates.push({r,x:W/2-34,y:t-WT/2,w:68,h:WT,cost:R.gate,open:false})}
      for(const [x,f,w,h] of R.walls)walls.push([x,t+RH*f,w,h])}
    const terms=ROOMS.map((R,r)=>({x:R.term[0],y:ry(r,R.term[1]),r}));
    const pads=ROOMS.map((R,r)=>R.pad?{k:R.pad[0],x:R.pad[1],y:ry(r,R.pad[2]),r,bought:false}:null).filter(Boolean);
    const foes=[];ROOMS.forEach((R,r)=>{for(const [k,x,f] of R.foes)foes.push(mkFoe(k,x,ry(r,f),r));if(R.boss)foes.push(mkFoe('boss',W/2,ry(r,.3),r))});
    function mkFoe(k,x,y,r){return{k,x,y,r,hp:k==='boss'?260:k==='weed'?8:5,max:k==='boss'?260:k==='weed'?8:5,cd:A.rnd(.5,2),vx:0,vy:0,hit:0,ph:Math.random()*6}}
    const me={x:W/2,y:MH-60,hp:100,max:100,dmg:2,rate:.32,cd:0,face:1,down:0,energy:6,isMe:1};
    const pals=FRIENDS.map((f,i)=>({...f,x:W/2+(i?30:-30),y:MH-40,hp:60,max:60,cd:Math.random(),down:0}));
    let forceUse=false,room=0,shots=[],spores=[],parts=[],pops=[],quiz=null,fb=null,qPrev={},rects=null,done=false,camY=MH-600,prev={},msg='',msgT=0,right=0,asked=0,kos=0,time=0,useHint='';
    const solid=(x,y,r)=>walls.some(([wx,wy,ww,wh])=>x+r>wx&&x-r<wx+ww&&y+r>wy&&y-r<wy+wh)||gates.some(g=>!g.open&&x+r>g.x&&x-r<g.x+g.w&&y+r>g.y&&y-r<g.y+g.h);
    const move=(o,dx,dy,r)=>{if(!solid(o.x+dx,o.y,r))o.x+=dx;if(!solid(o.x,o.y+dy,r))o.y+=dy};
    const safe=(x,y)=>terms.some(t=>Math.hypot(t.x-x,t.y-y)<56);
    const roomOf=y=>A.clamp(Math.floor((MH-y)/RH),0,NR-1);
    const say=(t)=>{msg=t;msgT=2.2};
    const nearest=(o,range)=>{let b=null,bd=range;for(const f of foes){if(f.hp<=0)continue;const d=Math.hypot(f.x-o.x,f.y-o.y);if(d<bd&&!blocked(o,f)){bd=d;b=f}}return b};
    function blocked(a,b){const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/14);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(solid(x,y,1))return true}return false}
    function fire(o,t,dmg,col){const a=Math.atan2(t.y-o.y,t.x-o.x);shots.push({x:o.x,y:o.y-10,vx:Math.cos(a)*420,vy:Math.sin(a)*420,dmg,col,t:0})}
    function hurt(o,n){if(o.down>0||safe(o.x,o.y))return;o.hp-=n;o.hit=.2;if(o.hp<=0){o.hp=0;o.down=o===me?3:6;if(o===me){kos++;say('Knocked out! Back to the room start...')}}}
    function finish(){if(done)return;done=true;const t=Math.round(time);env.finish({place:1,score:NR,cleared:true,big:'You escaped!',title:'Out of the reef base!',
      lines:[`Time: ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`,`Right answers: ${right} of ${asked}`,`Knock-outs: ${kos}`],gold:60+right*2+Math.max(0,40-kos*8),delay:1200})}
    function nearTerm(){return terms.find(t=>Math.hypot(t.x-me.x,t.y-me.y)<40)}
    return{
      get dbg(){return{me,pals,foes,gates,terms,pads,get quiz(){return quiz},get room(){return room},get fb(){return fb},answer:i=>answer(i),openQuiz:()=>{quiz=A.quizMake(lv)},closeQuiz:()=>{quiz=null},tp:(x,y)=>{me.x=x;me.y=y},use:()=>{forceUse=true}}},
      update(dt){
        parts=A.stepParts(parts,dt,500);pops=pops.filter(p=>(p.t+=dt)<1);msgT-=dt;
        const k=env.keys,jp=env.pressed(),use=(env.hit?env.hit('pet'):(k.pet&&!prev.pet))||forceUse;forceUse=false;
        if(done){prev={...k};return}
        time+=dt;
        // quiz overlay
        if(quiz){if(fb){fb.t-=dt;if(fb.t<=0){fb=null;quiz=A.quizMake(lv)}env.taps.length=0}else{const i=A.quizInput(env,qPrev,rects);if(i>=0)answer(i)}
          if(use||!nearTerm()){quiz=null;fb=null}qPrev={...k};prev={...k};stepWorld(dt,false);return}
        // player
        if(me.down>0){me.down-=dt;if(me.down<=0){me.hp=me.max;const R=Math.max(0,room);me.x=W/2;me.y=roomTop(R)+RH-50;say('Back in action!')}}
        else{let dx=(k.right?1:0)-(k.left?1:0),dy=(k.down?1:0)-(k.up?1:0);const l=Math.hypot(dx,dy);if(l){dx/=l;dy/=l;if(dx)me.face=Math.sign(dx)}const sp=150*st.speed;move(me,dx*sp*dt,dy*sp*dt,10);
          me.cd-=dt;if((jp||k.jump)&&me.cd<=0){const t=nearest(me,300);if(t){if(me.energy>=1){me.energy--;fire(me,t,me.dmg,'#7fd3c6');me.cd=me.rate}else if(jp)say('No energy! Answer questions at a terminal.')}else if(jp)say('No monster in sight')}
          // use
          useHint='';const tm=nearTerm(),g=gates.find(g=>!g.open&&Math.abs(me.x-W/2)<50&&Math.abs(me.y-g.y)<50),pd=pads.find(p=>!p.bought&&Math.hypot(p.x-me.x,p.y-me.y)<30);
          if(tm)useHint='Use: answer questions for energy';else if(g)useHint=`Use: unlock the door (${g.cost} energy)`;else if(pd)useHint=`Use: ${PADS[pd.k].name} (${PADS[pd.k].cost} energy)`;
          if(use){if(tm){quiz=A.quizMake(lv);qPrev={...k}}
            else if(g){if(me.energy>=g.cost){me.energy-=g.cost;g.open=true;A.puff(parts,W/2,g.y,20,'#ffc93c',160);say('Door unlocked! On to room '+(g.r+2)+'.')}else say('This door needs '+g.cost+' energy. You have '+me.energy+'.')}
            else if(pd){const P=PADS[pd.k];if(me.energy>=P.cost){me.energy-=P.cost;pd.bought=true;if(pd.k==='dmg')me.dmg++;else if(pd.k==='hp'){me.max+=40;me.hp=me.max}else me.rate*=.6;say(P.name+'!')}else say('Needs '+P.cost+' energy.')}}}
        room=Math.max(room,roomOf(me.y));
        stepWorld(dt,true);prev={...k};
      },
      hud(){return[['energy','⚡'+me.energy],['room',(roomOf(me.y)+1)+'/'+NR]]},
      draw(ctx,vh){
        camY+=((A.clamp(me.y-vh*.6,0,MH-vh))-camY)*.15;const tt=performance.now()/1000;
        ctx.fillStyle='#0b2530';ctx.fillRect(0,0,W,vh);ctx.save();ctx.translate(0,-camY);
        // floors
        for(let r=0;r<NR;r++){const t=roomTop(r);ctx.fillStyle=r===NR-1?'#24485a':r%2?'#1f4f60':'#235a6b';ctx.fillRect(0,t,W,RH);ctx.strokeStyle='#ffffff10';ctx.lineWidth=1;for(let y=t;y<t+RH;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}for(let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,t);ctx.lineTo(x,t+RH);ctx.stroke()}
          ctx.fillStyle='#ffffff22';ctx.font='400 40px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(r===NR-1?'ESCAPE SUB':'ROOM '+(r+1),W/2,t+RH/2+14)}
        // escape sub at the top
        const subY=roomTop(NR-1)+40,bossDead=!foes.some(f=>f.k==='boss'&&f.hp>0);ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(W/2,subY,60,22,0,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(W/2-8,subY-34,16,16);ctx.fillStyle='#bfe9ee';for(const x of[-30,0,30]){ctx.beginPath();ctx.arc(W/2+x,subY,6,0,7);ctx.fill()}
        if(bossDead){ctx.fillStyle='#ffffff';ctx.font='800 12px Nunito,sans-serif';ctx.fillText('Walk to the sub to escape!',W/2,subY+40)}
        for(const t of terms){const g=ctx.createRadialGradient(t.x,t.y,10,t.x,t.y,56);g.addColorStop(0,'#7fd3c655');g.addColorStop(1,'#7fd3c600');ctx.fillStyle=g;ctx.beginPath();ctx.arc(t.x,t.y,56,0,7);ctx.fill();ctx.strokeStyle='#7fd3c666';ctx.setLineDash([6,6]);ctx.beginPath();ctx.arc(t.x,t.y,56,0,7);ctx.stroke();ctx.setLineDash([]);
          ctx.fillStyle='#33415c';ctx.beginPath();ctx.roundRect(t.x-12,t.y-24,24,30,5);ctx.fill();ctx.fillStyle=`rgba(127,211,198,${.6+.4*Math.sin(tt*4)})`;ctx.fillRect(t.x-8,t.y-20,16,12);ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.fillText('?',t.x,t.y-11)}
        for(const p of pads){ctx.fillStyle=p.bought?'#ffffff22':'#ffc93c55';ctx.beginPath();ctx.arc(p.x,p.y,20,0,7);ctx.fill();if(!p.bought){ctx.fillStyle='#ffe48a';ctx.font='800 10px Nunito,sans-serif';ctx.fillText(PADS[p.k].cost+'⚡',p.x,p.y+4);ctx.fillText(p.k==='dmg'?'POWER':p.k==='hp'?'HEALTH':'SPEED',p.x,p.y-24)}}
        ctx.fillStyle='#9aa7b4';for(const [x,y,w,h] of walls){ctx.fillRect(x,y,w,h)}ctx.fillStyle='#6f7c89';for(const [x,y,w,h] of walls)ctx.fillRect(x,y+h-3,w,3);
        for(const g of gates){if(g.open)continue;ctx.fillStyle='#c8553d';ctx.fillRect(g.x,g.y,g.w,g.h);ctx.fillStyle='#ffc93c';for(let x=g.x+4;x<g.x+g.w;x+=12)ctx.fillRect(x,g.y+2,6,g.h-4);ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.fillText('🔒 '+g.cost+'⚡',W/2,g.y+30)}
        for(const f of foes){if(f.hp<=0)continue;ctx.save();ctx.translate(f.x,f.y);
          if(f.k==='crab'){ctx.fillStyle=f.hit>0?'#fff':'#d9563c';ctx.beginPath();ctx.ellipse(0,0,12,8,0,0,7);ctx.fill();ctx.fillStyle='#9aa7b4';ctx.fillRect(-3,-12,6,5);ctx.fillStyle='#ff5a6e';ctx.fillRect(-1,-14,2,3);ctx.fillStyle=f.hit>0?'#fff':'#d9563c';ctx.beginPath();ctx.arc(-14,-4,4,0,7);ctx.arc(14,-4,4,0,7);ctx.fill()}
          else{const big=f.k==='boss',s=big?3:1;ctx.fillStyle=f.hit>0?'#fff':big?'#3f6e2e':'#5d9a4a';for(let i=0;i<5;i++){const a=i/5*Math.PI*2+Math.sin(tt*2+f.ph)*.2;ctx.beginPath();ctx.ellipse(Math.cos(a)*9*s,Math.sin(a)*9*s,7*s,4*s,a,0,7);ctx.fill()}
            ctx.fillStyle=big?'#a8432f':'#c46a8a';ctx.beginPath();ctx.arc(0,0,7*s,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(-3*s,-2*s,2*s,2*s);ctx.fillRect(1*s,-2*s,2*s,2*s)}
          if(f.hp<f.max){const w=f.k==='boss'?120:26;ctx.fillStyle='#0008';ctx.fillRect(-w/2,(f.k==='boss'?-48:-20),w,4);ctx.fillStyle='#7ee08a';ctx.fillRect(-w/2,(f.k==='boss'?-48:-20),w*f.hp/f.max,4)}
          ctx.restore()}
        for(const s of spores){ctx.fillStyle='#c46a8a';ctx.beginPath();ctx.arc(s.x,s.y,s.big?7:5,0,7);ctx.fill();ctx.fillStyle='#ffd1dc';ctx.beginPath();ctx.arc(s.x-1,s.y-1,2,0,7);ctx.fill()}
        for(const s of shots){ctx.fillStyle=s.col;ctx.beginPath();ctx.arc(s.x,s.y,4,0,7);ctx.fill()}
        for(const o of [...pals,me]){ctx.save();ctx.translate(o.x,o.y+10);if(o.down>0){ctx.globalAlpha=.4;ctx.rotate(1.2)}A.drawAvatar(ctx,o.look||env.look,o.face||1,0);ctx.restore();ctx.globalAlpha=1;
          if(o.hp<o.max&&o.down<=0){ctx.fillStyle='#0008';ctx.fillRect(o.x-14,o.y-36,28,4);ctx.fillStyle=o===me?'#ffc93c':'#7fd3c6';ctx.fillRect(o.x-14,o.y-36,28*o.hp/o.max,4)}}
        A.drawParts(ctx,parts);ctx.restore();
        // hud bars
        ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(8,8,W-16,22,10);ctx.fill();ctx.fillStyle='#ff5a6e';ctx.fillRect(16,15,(W/2-30)*me.hp/me.max,8);ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText('❤ '+Math.ceil(me.hp),16,23);ctx.fillStyle='#ffe48a';ctx.textAlign='right';ctx.fillText('⚡ '+me.energy+' energy',W-16,23);
        if(useHint&&!quiz){ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='center';const w=ctx.measureText(useHint).width+20;ctx.fillStyle='#fffaf1ee';ctx.beginPath();ctx.roundRect(W/2-w/2,vh-40,w,26,13);ctx.fill();ctx.fillStyle='#0e2f3a';ctx.fillText(useHint,W/2,vh-22)}
        if(msgT>0){ctx.globalAlpha=Math.min(1,msgT);ctx.font='400 20px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(msg,W/2,60);ctx.fillStyle='#ffe48a';ctx.fillText(msg,W/2,60);ctx.globalAlpha=1}
        if(quiz){ctx.fillStyle='#0b2530e8';ctx.fillRect(0,36,W,vh-36);ctx.fillStyle='#7fd3c6';ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('Terminal: +'+5+' energy per right answer',W/2,64);
          rects=A.drawQuiz(ctx,quiz,20,80,W-40,Math.min(320,vh-170),fb);ctx.fillStyle='#ffe48a';ctx.font='800 14px Nunito,sans-serif';ctx.fillText('⚡ '+me.energy+' energy    Use (X) to close',W/2,vh-20)}
        ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.font='400 22px "Lilita One",sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,100-p.t*20);ctx.fillStyle=p.c;ctx.fillText(p.txt,W/2,100-p.t*20)}ctx.globalAlpha=1;
      }
    };
    function answer(i){if(!quiz||fb)return;const ok=i===quiz.correct;asked++;if(ok){right++;me.energy+=5;pops.push({txt:'+5 energy',t:0,c:'#7ee08a'});A.sfx&&A.sfx('coin')}else{pops.push({txt:'Not quite!',t:0,c:'#ff8fb1'});A.sfx&&A.sfx('hit')}fb={pick:i,ok,t:ok?.4:1.2}}
    function stepWorld(dt,live){
      // friends
      pals.forEach((p,i)=>{if(p.down>0){p.down-=dt;if(p.down<=0){p.hp=p.max;p.x=me.x+(i?20:-20);p.y=me.y+20}return}p.hit=Math.max(0,(p.hit||0)-dt);
        const tx=me.x+(i?34:-34),ty=me.y+30,d=Math.hypot(tx-p.x,ty-p.y);if(d>8){const sp=Math.min(160,d*3);move(p,(tx-p.x)/d*sp*dt,(ty-p.y)/d*sp*dt,9)}if(d>300){p.x=me.x;p.y=me.y+20}
        p.cd-=dt;if(p.cd<=0){const t=nearest(p,240);if(t){fire(p,t,1,'#ffe48a');p.cd=.9+Math.random()*.4}else p.cd=.3}});
      // foes only act in rooms the player has reached
      for(const f of foes){if(f.hp<=0)continue;f.hit=Math.max(0,f.hit-dt);if(f.r>room)continue;const tgts=[me,...pals].filter(o=>o.down<=0&&roomOf(o.y)===f.r);
        let t=null,td=1e9;for(const o of tgts){const d=Math.hypot(o.x-f.x,o.y-f.y);if(d<td){td=d;t=o}}if(!t)continue;
        if(f.k==='crab'){const sp=62;const a=Math.atan2(t.y-f.y,t.x-f.x);if(!safe(f.x+Math.cos(a)*20,f.y+Math.sin(a)*20))move(f,Math.cos(a)*sp*dt,Math.sin(a)*sp*dt,11);if(td<22){f.cd-=dt;if(f.cd<=0){hurt(t,10);f.cd=.9}}}
        else{f.cd-=dt;if(f.cd<=0&&td<320&&!blocked(f,t)){const boss=f.k==='boss';if(boss){const n=f.hp<130?12:8;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+f.ph;spores.push({x:f.x,y:f.y,vx:Math.cos(a)*120,vy:Math.sin(a)*120,t:0,big:1})}f.ph+=.3;f.cd=f.hp<130?1.3:1.8}
          else{const a=Math.atan2(t.y-f.y,t.x-f.x);spores.push({x:f.x,y:f.y,vx:Math.cos(a)*150,vy:Math.sin(a)*150,t:0});f.cd=1.8+Math.random()}}}}
      for(const s of spores){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(solid(s.x,s.y,2)||safe(s.x,s.y)){s.dead=1;continue}for(const o of [me,...pals]){if(o.down<=0&&Math.hypot(o.x-s.x,o.y-10-s.y)<14){s.dead=1;hurt(o,s.big?12:8);break}}}
      spores=spores.filter(s=>!s.dead&&s.t<4);
      for(const s of shots){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(solid(s.x,s.y,2)){s.dead=1;continue}for(const f of foes){if(f.hp>0&&Math.hypot(f.x-s.x,f.y-s.y)<(f.k==='boss'?34:14)){s.dead=1;f.hp-=s.dmg;f.hit=.12;if(f.hp<=0){A.puff(parts,f.x,f.y,14,f.k==='crab'?'#d9563c':'#5d9a4a',140);if(f.k==='boss')say('The Mega Weed is beaten! Get to the sub!')}break}}}
      shots=shots.filter(s=>!s.dead&&s.t<1.2);
      for(const o of [me,...pals])if(o.hit>0)o.hit-=dt;
      if(live&&!foes.some(f=>f.k==='boss'&&f.hp>0)&&me.y<roomTop(NR-1)+80&&me.down<=0)finish()}
  }
});
})();
