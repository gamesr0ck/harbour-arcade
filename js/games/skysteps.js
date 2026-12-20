// Sky Steps: a Don't Look Down style quiz climb (our own version) vs CPUs.
// 4 zones (hills, snowy peaks with wind + ice, cloud kingdom with mushrooms + crumbling, outer space with low gravity),
// ladders and ropes, coins for a hat stand at the bottom, a ghost of your best climb and a Hard mode.
(()=>{
const A=Arcade,W=A.W,{QB,drawChoose,pickIn,popDraw,fmtT}=A.QM;
const SKR=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.8,err:.3},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.9,err:.25},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:1,err:.2}];
const SKB=[{id:'dbl',name:'Double jump',desc:'jump again in the air'},{id:'spring',name:'Spring shoes',desc:'+15% jump height'},{id:'feather',name:'Feather',desc:'fall slower'},{id:'energy',name:'+8 energy',desc:'for checkpoints'}];
// [name, sky, platform top, platform body]
const SKZ=[['Grassy Hills','#bfe6ff','#8ad07a','#6a4a2a'],['Snowy Peaks','#dfeefa','#f4f8ff','#8aa0b8'],['Cloud Kingdom','#ffd6f0','#ffffff','#c8b8ff'],['Outer Space','#0a0a2a','#c8c8ff','#5a5a8a']];
const HATS=[['cap','🧢','Cap',15],['crown','👑','Crown',40],['top','🎩','Top hat',80],['star','🌟','Star',150]];
const ZH=1200,TOP=ZH*4;
A.register({
  id:'skysteps',name:'Sky Steps',tag:'Don\'t look down! Climb to space, pay for checkpoints with right answers',
  blurb:'A giant climb through Grassy Hills, Snowy Peaks (wind and slippery ice), the Cloud Kingdom (bouncy mushrooms and crumbling clouds) and Outer Space (low gravity!). Climb ladders and ropes, grab coins for hats, and race the CPUs and the ghost of your best climb. If you fall, you go back to your last flag, and flags cost energy. Press ❓ to answer questions for energy. Every 4 right answers pick a power-up.',
  how:['◀ ▶ move, Jump button jumps, hold ▲ on a ladder or rope to climb','Flags save your spot if you have enough ⚡ energy','❓ opens the questions for energy. Every 4 right = a power-up','Press ▼ at the bottom to open the hat stand (coins buy hats)'],
  pad:['left','up','down','right','jump','pet'],petLabel:'❓ Questions',topdown:true,grid:true,fmt:s=>s+' m',
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts(),{key:'skyHard',label:'Mode',items:['Normal','Hard (fewer flags)']}],
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0a0a2a');g.addColorStop(1,'#bfe6ff');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#8a6a4a';[[10,h-12],[50,h-34],[20,h-56],[64,h-74]].forEach(([x,y])=>c.fillRect(x,y,34,7));c.fillStyle='#ff4d6d';c.fillRect(80,h-92,2,16);c.beginPath();c.moveTo(82,h-92);c.lineTo(94,h-88);c.lineTo(82,h-84);c.fill();c.font='14px sans-serif';c.fillText('🍄',8,h-60)},
  create(env){A.tune(SKR);const lv=A.opt('quizLv'),hard=A.opt('skyHard')===1,S=A.S;S.sky=S.sky||{coins:0,hats:[],hat:'',ghost:null,best:0};const SV=S.sky;
    const FLAGN=hard?16:10,FLAGC=hard?8:5;
    // seeded course
    let sd=hard?4321:1234;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
    const P=[{x:0,y:0,w:W,k:'ground',z:0}],LAD=[],COINS=[];let px=W/2,y=0,n=0;
    while(y>-TOP+100){y-=76+rnd()*14;n++;const z=Math.min(3,Math.floor(-y/ZH)),flag=n%FLAGN===0,w=flag?120:58+rnd()*26-(z>1?6:0)-(hard?6:0);let x=A.clamp(px+(rnd()<.5?-1:1)*(50+rnd()*85),10+w/2,W-10-w/2);
      const r=rnd();let k='plain';if(!flag){if(z===1)k=r<.25?'move':r<.5?'ice':'plain';else if(z===2)k=r<.2?'move':r<.45?'crumble':r<.6?'mush':'plain';else if(z===3)k=r<.3?'move':r<.5?'ice':r<.65?'mush':'plain'}else k='flag';
      if(hard&&k==='plain'&&rnd()<.25)k=z>=1?'crumble':'plain';
      const pl={x,y,w,k,z,bx:x,ph:rnd()*6,cr:0,gone:0};P.push(pl);if(rnd()<.45&&k!=='move')COINS.push({x,y:y-26,got:0});
      if(n%7===3&&(z===0||z===2)){const lx=x+(rnd()<.5?-1:1)*Math.min(w/2-8,20);LAD.push({x:lx,y1:y,y2:y-170,k:z===0?'ladder':'rope'})}
      px=x}
    // ladders lead to a small ledge at the top
    for(const L of LAD)P.push({x:L.x,y:L.y2,w:54,k:'plain',z:Math.min(3,Math.floor(-L.y2/ZH)),bx:L.x,ph:0,cr:0,gone:0});
    P.push({x:W/2,y:-TOP,w:W*.8,k:'top',z:3});
    const me={x:W/2,y:-10,vx:0,vy:0,on:null,lad:null,cp:P[0],jumps:0,dbl:0,spring:1,feather:0,energy:3,right:0,face:1,falls:0,best:0,coins:0};
    const cpus=SKR.map(r=>({...r,h:0,cp:0,t:2+rnd()*3,done:0}));
    let t=0,cam=-env.viewH*.6,quiz=false,choose=null,hats=null,qb=QB(env,lv),prev={},crect=null,done=false,pops=[],parts=[],pre=1.2,finishers=[],time=300,dj=false;
    let wind=0,windT=4;const ghostRec=[],ghost=SV.ghost&&SV.ghost.hard===hard?SV.ghost:null;let recT=0;
    const pf=p=>p.k==='move'?A.clamp(p.bx+Math.sin(t*1.2+p.ph)*50,p.w/2+4,W-p.w/2-4):p.x;
    const zoneOf=yy=>Math.min(3,Math.max(0,Math.floor(-yy/ZH)));
    function boost(id){if(id==='dbl')me.dbl++;else if(id==='spring')me.spring*=1.15;else if(id==='feather')me.feather=1;else if(id==='energy')me.energy+=8;pops.push({txt:SKB.find(b=>b.id===id).name+'!',t:0})}
    function answered(ok){if(ok){me.right++;me.energy+=2;A.sfx('coin');pops.push({txt:'+2 ⚡',t:0,c:'#ffe48a'});if(me.right%4===0)choose=[...SKB].sort(()=>Math.random()-.5)}else{A.sfx('hit');pops.push({txt:'Oops!',t:0,c:'#ff8fb1'})}}
    const hatItems=()=>HATS.map(h=>({id:h[0],name:h[1]+' '+h[2],desc:SV.hat===h[0]?'wearing ✓ (tap to take off)':SV.hats.includes(h[0])?'owned · tap to wear':h[3]+' coins (you have '+SV.coins+')',off:!SV.hats.includes(h[0])&&SV.coins<h[3]}));
    function buyHat(i){const [id,,name,cost]=HATS[i];if(SV.hats.includes(id)){SV.hat=SV.hat===id?'':id}else{if(SV.coins<cost){A.sfx('hit');return}SV.coins-=cost;SV.hats.push(id);SV.hat=id;A.sfx('buy');pops.push({txt:name+'!',t:0})}A.save();hats=hatItems()}
    const clearHits=()=>{for(const k of ['up','down','left','right','jump','pet'])env.hit(k);env.taps.length=0};
    function end(){if(done)return;done=true;const all=[{name:'You',h:-Math.min(0,me.best)},...cpus.map(c=>({name:c.name,h:c.h}))];const order=[...finishers,...all.filter(a=>!finishers.find(f=>f.name===a.name)).sort((a,b)=>b.h-a.h)];
      const pl=order.findIndex(o=>o.name==='You')+1,mh=Math.round(-me.best/10),top=!!finishers.find(f=>f.name==='You');
      // ghost: keep the best run (reached the top faster, or climbed higher)
      const score=top?100000-(300-time):-me.best;let newG=false;if(!ghost||score>(ghost.score||0)){SV.ghost={hard,score,pts:ghostRec};newG=true}
      SV.coins+=0;A.save();
      env.finish({place:pl,score:mh,cleared:finishers[0]&&finishers[0].name==='You',big:pl===1?'Top of the sky!':['1st','2nd','3rd','4th'][pl-1]+' place',title:pl===1?'You climbed to space first!':'Good climb!',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c.name==='You'?'me':''}"><span>${i+1}. ${c.name}</span><span>${finishers.includes(c)?'top!':Math.round(c.h/10)+' m'}</span></li>`).join('')}</ol>`,
        lines:[`Highest point: ${mh} m of ${TOP/10}`,`Falls: ${me.falls} · coins: ${me.coins}`,`Right answers: ${me.right}`,newG?'New ghost saved: race it next time!':''].filter(Boolean),gold:me.right*2+Math.round(mh/10)+[45,25,12,5][pl-1],delay:1000})}
    return{
      get dbg(){return{me,cpus,P,LAD,COINS,SV,get quiz(){return quiz},get choose(){return choose},get Q(){return qb.Q},get wind(){return wind},open:()=>{quiz=true;clearHits()},close:()=>{quiz=false},
        answer:i=>{const ok=qb.answer(i);if(ok!=null)answered(ok)},pick:i=>{if(choose){boost(choose[i].id);choose=null}},warp:(x,y)=>{me.x=x;me.y=y;me.vx=me.vy=0;me.on=null;me.lad=null},pf,jump:()=>{dj=true},buyHat,openHats:()=>{hats=hatItems()},closeHats:()=>{hats=null}}},
      update(dt){t+=dt;pops=pops.filter(p=>(p.t+=dt)<1);parts=A.stepParts(parts,dt,150);if(done)return;if(pre>0){pre-=dt;env.taps.length=0;return}
        time-=dt;if(time<=0){end();return}
        recT-=dt;if(recT<=0){recT=.2;ghostRec.push(Math.round(me.x),Math.round(me.y))}
        // wind in the Snowy Peaks
        windT-=dt;if(windT<=0){if(wind){wind=0;windT=3+Math.random()*3}else{wind=Math.random()<.5?-1:1;windT=2.2}}
        for(const c of cpus){if(c.done)continue;c.t-=dt;c.h+=28*c.pace*dt*(.6+Math.random()*.8);if(c.t<=0){c.t=4+Math.random()*5;if(Math.random()<c.err*(hard?1.3:1)){c.h=Math.max(c.cp,c.h-150-Math.random()*250);}}
          if(c.h-c.cp>(hard?1300:820)&&Math.random()<dt)c.cp=c.h;if(c.h>=TOP){c.done=1;c.h=TOP;finishers.push({name:c.name,h:TOP});pops.push({txt:c.name+' reached space!',t:0,c:'#ff8fb1'})}}
        // hat stand (only on the ground)
        if(hats){const i=pickIn(env,prev,crect);if(env.hit('pet')||env.hit('jump')){hats=null;clearHits()}else if(i>=0)buyHat(i);prev={...env.keys};return}
        if(env.hit('pet')&&(me.on||me.lad)){quiz=!quiz;choose=null;clearHits()}else if(quiz&&!me.on&&!me.lad)quiz=false;
        const k=env.keys,z=zoneOf(me.y),G=z===3?820:1500;let jump=false,mx=0,my=0;
        if(quiz){if(choose){const i=pickIn(env,prev,crect);if(i>=0){boost(choose[i].id);choose=null}}else qb.step(dt,answered)}
        else{mx=(k.right?1:0)-(k.left?1:0);my=(k.up?-1:0)+(k.down?1:0);jump=env.hit('jump')||dj;dj=false;const up=env.hit('up'),dn=env.hit('down');
          if(dn&&me.on===P[0]){hats=hatItems();clearHits();return}
          if(up&&!me.lad&&!LAD.find(L=>Math.abs(me.x-L.x)<16&&me.y<=L.y1+2&&me.y>=L.y2-2))jump=true}
        // ladders and ropes
        if(!me.lad&&my<0){const L=LAD.find(L=>Math.abs(me.x-L.x)<16&&me.y<=L.y1+2&&me.y>L.y2+2);if(L){me.lad=L;me.on=null;me.vx=me.vy=0}}
        if(me.lad){const L=me.lad,sway=L.k==='rope'?Math.sin(t*2)*6:0;me.x+=(L.x+sway-me.x)*Math.min(1,10*dt);me.y+=my*120*dt;me.y=Math.min(L.y1,me.y);
          if(me.y<=L.y2){me.y=L.y2;me.lad=null;me.on=P.find(p=>p.y===L.y2&&Math.abs(p.x-L.x)<2)||null}
          else if(jump){me.lad=null;me.vy=-450;jump=false}else if(mx&&!my&&env.hit('left')+env.hit('right')){me.lad=null}
          if(me.lad){prev={...k};const tc=me.y-env.viewH*.6;cam+=(tc-cam)*Math.min(1,5*dt);collect();return}}
        const onIce=me.on&&me.on.k==='ice',grip=me.on?(onIce?1.6:14):7;
        me.vx+=(mx*175-me.vx)*Math.min(1,grip*dt);if(mx)me.face=mx;
        if(wind&&z===1)me.vx+=wind*(me.on?160:260)*dt;
        if(jump){if(me.on){me.vy=-630*Math.sqrt(me.spring);me.on=null;me.jumps=0;A.sfx('jump')}else if(me.jumps<me.dbl){me.jumps++;me.vy=-540*Math.sqrt(me.spring);A.puff(parts,me.x,me.y,6,'#fff',60);A.sfx('jump')}}
        const oldY=me.y;if(me.on){const p=me.on;if(p.k==='move'){me.x+=(pf(p)-(p.lx??pf(p)));}if(p.k==='crumble'){p.cr+=dt;if(p.cr>1.4){p.gone=3;me.on=null}}
          if(me.on&&Math.abs(me.x-pf(p))>p.w/2+6)me.on=null}
        for(const p of P){p.lx=pf(p);if(p.gone>0){p.gone-=dt;if(p.gone<=0)p.cr=0}}
        if(!me.on){me.vy+=G*dt;const cap=me.feather?260:z===3?520:900;if(me.vy>cap)me.vy=cap;me.y+=me.vy*dt}
        me.x=A.clamp(me.x+me.vx*dt,10,W-10);
        if(!me.on&&me.vy>=0)for(const p of P){if(p.gone>0)continue;const x=pf(p);if(oldY<=p.y+1&&me.y>=p.y&&Math.abs(me.x-x)<p.w/2+4){me.y=p.y;me.vy=0;me.on=p;me.jumps=0;
          if(p.k==='mush'){me.on=null;me.vy=-900*Math.sqrt(me.spring);A.sfx('jump');A.puff(parts,me.x,me.y,8,'#ff6fa8',90);break}
          if(p.k==='flag'&&me.cp!==p){if(me.energy>=FLAGC){me.energy-=FLAGC;me.cp=p;A.sfx('level');pops.push({txt:`Checkpoint saved! (-${FLAGC} ⚡)`,t:0,c:'#7ee08a'})}else if(!p.warned||t-p.warned>3){p.warned=t;pops.push({txt:`Need ${FLAGC} ⚡ to save here! Press ❓`,t:0,c:'#ff8fb1'})}}
          if(p.k==='top'){finishers.push({name:'You',h:TOP});A.sfx('win');end();return}break}}
        me.best=Math.min(me.best,me.y);collect();
        if(me.y>me.cp.y+env.viewH*.75){me.falls++;me.x=pf(me.cp);me.y=me.cp.y;me.vx=me.vy=0;me.on=me.cp;A.sfx('splash');pops.push({txt:'Don\'t look down! Back to your flag',t:0,c:'#ff8fb1'})}
        const tc=me.y-env.viewH*.6;cam+=(tc-cam)*Math.min(1,5*dt);prev={...k}},
      hud(){return[['height',Math.round(-me.y/10)+' m'],['⚡',String(me.energy)]]},
      draw(ctx,vh){const z=zoneOf(me.y),Z=SKZ[z],g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,Z[1]);g.addColorStop(1,z===3?'#2a2a5a':'#ffffff');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        if(z>=2){ctx.fillStyle='#ffffff';for(let i=0;i<40;i++){const sx=(i*89)%W,sy=((i*137-cam*.1)%vh+vh)%vh;ctx.globalAlpha=z===3?.8:.25;ctx.fillRect(sx,sy,2,2)}ctx.globalAlpha=1}
        if(z===3){ctx.fillStyle='#c8a0ff';ctx.beginPath();ctx.arc(W*.75,90,26,0,7);ctx.fill();ctx.strokeStyle='#ffe0a0';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(W*.75,90,40,9,-.3,0,7);ctx.stroke()}
        else{ctx.fillStyle='#ffffffa0';for(let i=0;i<6;i++){const cy=((i*173-cam*.3)%(vh+60)+vh+60)%(vh+60)-30,cx=(i*97+t*6)%(W+80)-40;ctx.beginPath();ctx.ellipse(cx,cy,34,11,0,0,7);ctx.ellipse(cx+20,cy-5,22,11,0,0,7);ctx.fill()}}
        if(z===1){ctx.fillStyle='#ffffff';for(let i=0;i<30;i++){const sx=((i*53+t*(40+wind*160))%W+W)%W,sy=(i*71+t*50)%vh;ctx.fillRect(sx,sy,2,2)}}
        const Y=yy=>yy-cam;
        for(const L of LAD){const y1=Y(L.y1),y2=Y(L.y2);if(y1<-10||y2>vh+10)continue;if(L.k==='ladder'){ctx.strokeStyle='#8a5a3a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(L.x-9,y1);ctx.lineTo(L.x-9,y2);ctx.moveTo(L.x+9,y1);ctx.lineTo(L.x+9,y2);ctx.stroke();ctx.lineWidth=2;for(let yy=y2+8;yy<y1;yy+=14){ctx.beginPath();ctx.moveTo(L.x-9,yy);ctx.lineTo(L.x+9,yy);ctx.stroke()}}
          else{ctx.strokeStyle='#c8a06a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(L.x,y2);ctx.quadraticCurveTo(L.x+Math.sin(t*2)*12,(y1+y2)/2,L.x+Math.sin(t*2)*6,y1);ctx.stroke()}}
        for(const p of P){const y=Y(p.y);if(y<-20||y>vh+20||p.gone>0)continue;const x=pf(p),zz=SKZ[p.z||0];
          if(p.k==='ground'){ctx.fillStyle='#8ad07a';ctx.fillRect(0,y,W,vh);ctx.fillStyle='#8a5a3a';ctx.fillRect(30,y-34,40,34);ctx.fillStyle='#ff4d6d';ctx.fillRect(26,y-40,48,8);ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('🎩',50,y-14);ctx.fillStyle='#0e2f3a';ctx.font='800 9px Nunito,sans-serif';ctx.fillText('▼ Hat stand',50,y-46);continue}
          if(p.k==='mush'){ctx.fillStyle='#f4e8d8';ctx.fillRect(x-6,y,12,12);ctx.fillStyle='#ff4d6d';ctx.beginPath();ctx.ellipse(x,y+2,p.w/2,12,0,Math.PI,0);ctx.fill();ctx.fillStyle='#fff';for(const dx of[-.25,0,.25]){ctx.beginPath();ctx.arc(x+dx*p.w,y-5,3,0,7);ctx.fill()}continue}
          ctx.fillStyle=p.k==='crumble'?'#c8a07a':p.k==='move'?'#7fb8ff':p.k==='ice'?'#a8e4ff':p.k==='top'?'#ffd34a':zz[3];ctx.globalAlpha=p.k==='crumble'&&p.cr>0?1-p.cr*.5:1;const sh=p.k==='crumble'&&p.cr>0?Math.sin(t*60)*2:0;
          ctx.beginPath();ctx.roundRect(x-p.w/2+sh,y,p.w,12,5);ctx.fill();ctx.fillStyle=p.k==='ice'?'#ffffff':zz[2];ctx.beginPath();ctx.roundRect(x-p.w/2+sh,y,p.w,5,3);ctx.fill();ctx.globalAlpha=1;
          if(p.k==='ice'){ctx.fillStyle='#ffffffaa';ctx.fillRect(x-p.w/4,y+6,8,2);ctx.fillRect(x+p.w/6,y+7,6,2)}
          if(p.k==='flag'){ctx.fillStyle='#4a3024';ctx.fillRect(x+p.w/2-14,y-30,3,30);ctx.fillStyle=me.cp===p?'#7ee08a':'#ff4d6d';ctx.beginPath();ctx.moveTo(x+p.w/2-11,y-30);ctx.lineTo(x+p.w/2+4,y-25);ctx.lineTo(x+p.w/2-11,y-20);ctx.fill()}
          if(p.k==='top'){ctx.fillStyle='#ffe48a';ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('🚀 THE TOP 🚀',x,y-14)}}
        for(const c of COINS){if(c.got)continue;const y=Y(c.y);if(y<-10||y>vh+10)continue;ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.ellipse(c.x,y+Math.sin(t*3+c.x)*2,6*Math.abs(Math.cos(t*3+c.x))+1.5,6,0,0,7);ctx.fill()}
        // ghost
        if(ghost&&ghost.pts){const i=Math.min(ghost.pts.length/2-1,Math.floor((300-time)/.2))*2;if(i>=0){ctx.save();ctx.globalAlpha=.35;ctx.translate(ghost.pts[i],Y(ghost.pts[i+1]));A.drawAvatar(ctx,env.look,1,0,false);ctx.restore();ctx.fillStyle='#ffffffaa';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('ghost',ghost.pts[i],Y(ghost.pts[i+1])+12)}}
        ctx.save();ctx.translate(me.x,Y(me.y));A.drawAvatar(ctx,env.look,me.face,0,!me.on&&!me.lad);const H=HATS.find(h=>h[0]===SV.hat);if(H){ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText(H[1],0,-36)}ctx.restore();A.drawParts(ctx,parts);
        if(wind&&z===1){ctx.fillStyle='#0e2f3a';ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(wind>0?'WIND →→→':'←←← WIND',W/2,52)}
        const bx=W-16,bt=40,bh=vh-120;ctx.fillStyle='#0e2f3a55';ctx.fillRect(bx-3,bt,6,bh);const dot=(h,col,lab,i)=>{const yy=bt+bh*(1-Math.min(1,h/TOP));ctx.fillStyle=col;ctx.beginPath();ctx.arc(bx,yy,6,0,7);ctx.fill();ctx.fillStyle=z===3?'#fff':'#0e2f3a';ctx.font='800 8px Nunito,sans-serif';ctx.textAlign='right';ctx.fillText(lab,bx-9,yy+3+i*9)};
        cpus.forEach((c,i)=>dot(c.h,c.look.body,c.name,i));dot(-me.y,'#ffc93c','You',0);
        ctx.fillStyle='#0e2f3acc';ctx.fillRect(0,0,W,26);ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(`${Z[0]} · ⚡ ${me.energy} · 🪙 ${me.coins} · ⏱ ${fmtT(Math.max(0,time))}${me.dbl?' · double jump':''}${hard?' · HARD':''}`,W/2,17);
        if(hats){ctx.fillStyle='#0e2f3ae0';ctx.fillRect(0,vh*.38,W,vh*.62);crect=drawChoose(ctx,`Hat stand · ${SV.coins} coins`,hats,20,vh*.38+10,W-40,Math.min(280,vh*.56));ctx.fillStyle='#ffe48a';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Jump or ❓ to close',W/2,vh-10)}
        else if(quiz){ctx.fillStyle='#0e2f3ae0';ctx.fillRect(0,vh*.38,W,vh*.62);ctx.fillStyle='#ffe48a';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Right answers = ⚡ energy. Press ❓ again to climb',W/2,vh*.38+16);
          if(choose)crect=drawChoose(ctx,'Pick a power-up!',choose,20,vh*.38+24,W-40,Math.min(270,vh*.56));else qb.draw(ctx,20,vh*.38+26,W-40,Math.min(260,vh*.56))}
        else{ctx.fillStyle=z===3?'#fff':'#0e2f3a';ctx.font='700 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(`Jump to climb · ▲ on ladders · flags cost ${FLAGC} ⚡ · ❓ = questions`,W/2,vh-6)}
        popDraw(ctx,pops,vh*.2);if(pre>0){ctx.font='400 36px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.textAlign='center';ctx.strokeText('Don\'t look down!',W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText('Don\'t look down!',W/2,vh*.4)}}
    };
    function collect(){for(const c of COINS){if(!c.got&&Math.abs(c.x-me.x)<16&&Math.abs(c.y-(me.y-14))<22){c.got=1;me.coins++;SV.coins++;A.sfx('coin')}}}
  }
});
A.TROPHIES.push({id:'skysteps',name:'Sky high',desc:'Reach space first in Sky Steps',gold:100,test:e=>e.game==='skysteps'&&e.cleared});
})();
