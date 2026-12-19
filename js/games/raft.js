// Raft Rumble: bump the CPUs into the water. Dash (hold for a charged shove), hop to dodge, ground pound in the air.
// Raft shapes (round, square, long log, two rafts, spinning), hazards (shark, waves, gulls dropping fish, banana peels),
// pickups (heavy boots, spring glove, bubble shield) and modes (last one dry, best of 5, 2 vs 2 teams, king of the raft).
(()=>{
const A=Arcade,W=A.W,R0=158,BASEACC=820,BASEDASH=400,SY=.72;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.85,aggr:.7},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.92,aggr:1},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.98,aggr:1.3}
];
const PICK={boot:{name:'Heavy boots',col:'#8a6a4a'},glove:{name:'Spring glove',col:'#ff5a5a'},bubble:{name:'Bubble shield',col:'#9be7ff'}};
A.register({
  id:'raft',name:'Raft Rumble',tag:'Bump the CPUs off the raft: 5 raft shapes, hazards, pickups and team modes.',
  blurb:'Four climbers on one raft that gets smaller every second. Dash into the others, hold Dash for a huge shove, hop over a charge and ground pound everyone nearby. Pick a raft shape and a mode: last one dry, best of 5 rounds, 2 vs 2 teams or king of the raft. Watch out for the shark, big waves, fish and banana peels.',
  how:['Move with arrow keys or WASD','Tap Dash (Space) to dash, hold it to charge a big shove','Hop (X) to jump over a charge; press Hop again in the air to ground pound','Grab heavy boots, a spring glove or a bubble shield','Banana peels and fish are slippery!'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Dash',petLabel:'Hop',topdown:true,powers:true,fmt:s=>['','4th','3rd','2nd','1st'][s]||'',
  opts:[{key:'raftMode',label:'Which mode?',items:['Last one dry','Best of 5 rounds','Teams 2 vs 2','King of the raft']},
        {key:'raftShape',label:'Raft shape',items:['Round','Square','Long log','Two rafts','Spinning']},
        {key:'raftHaz',label:'Hazards',items:['Hazards on','Hazards off']}],
  thumb(c,w,h){c.fillStyle='#1f6f80';c.fillRect(0,0,w,h);c.strokeStyle='#bfe9ee55';c.lineWidth=1.5;c.beginPath();c.ellipse(w/2,h/2+6,52,24,0,0,7);c.stroke();
    c.fillStyle='#8a6247';c.beginPath();c.ellipse(w/2,h/2+6,40,18,0,0,7);c.fill();c.strokeStyle='#e9dcc0';c.lineWidth=2;c.stroke();
    c.fillStyle='#ffd34a';c.beginPath();c.ellipse(w/2+4,h/2+14,5,2,.4,0,7);c.fill();c.fillStyle='#55606a';c.beginPath();c.moveTo(w-20,h-8);c.lineTo(w-12,h-24);c.lineTo(w-6,h-8);c.fill();
    c.save();c.translate(w/2-14,h/2+12);A.drawAvatar(c,A.S.look,1,0,false);c.restore();
    c.save();c.translate(w/2+16,h/2+8);A.drawAvatar(c,RIVALS[1].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats,mode=A.opt('raftMode'),shape=A.opt('raftShape'),haz=A.opt('raftHaz')===0;
    const body=(name,look,a,team)=>({name,look,x:Math.cos(a)*80,y:Math.sin(a)*60,vx:0,vy:0,r:14,face:1,out:false,fall:0,cd:0,dashT:0,kos:0,by:null,byT:0,team,
      z:0,vz:0,pound:false,charge:0,slip:0,boot:0,glove:0,bubble:false,pts:0,wins:0,respawn:0,hopCd:0});
    const a0=Math.random()*6.28;
    const me=body('You',env.look,a0,0);me.isMe=true;me.acc=BASEACC*st.speed;me.dash=BASEDASH*Math.sqrt(st.jump);
    const cpus=RIVALS.map((r,i)=>{const b=body(r.name,r.look,a0+(i+1)*Math.PI/2,mode===2?(i===1?0:1):i+1);b.ai=r;b.acc=BASEACC*r.pace;b.dash=BASEDASH;b.tgt=null;b.rt=0;b.lean=A.rnd(-.6,.6);return b});
    const all=[me,...cpus];
    const PW=A.makePowers(env,{me,rivals:cpus.filter(c=>c.team!==0),pos:b=>({x:b.x,y:b.y*SY})});
    let R=R0,t=0,pre=1.6,done=false,parts=[],ripples=[],dirX=1,dirY=0,rot=0,round=1,roundPause=0,banner=null;
    let peels=[],picks=[],pickT=5,shark={a:Math.random()*6.28,st:'swim',t:6},wave={t:9,on:0,dx:0,dy:0},gulls=[],gullT=7,prevJ=false,prevHop=false,sea=[...Array(14)].map(()=>({x:Math.random()*W,y:Math.random(),s:A.rnd(.5,1.2)}));
    const alive=()=>all.filter(b=>!b.out);
    const ROT=shape===4?.45:0;let rt=0;const gk=()=>Math.max(.42,.62-rt*.005);const kp=()=>shape===3?{x:(Math.floor(t/12)%2?1:-1)*R*gk(),y:0}:{x:0,y:0};
    // is (x,y) on the raft? (raft space, before squashing)
    function onRaft(x,y,pad){const r=R+(pad||0);
      if(shape===1)return Math.abs(x)<=r*.88&&Math.abs(y)<=r*.88;
      if(shape===2)return Math.abs(x)<=r*1.25&&Math.abs(y)<=r*.46;
      if(shape===3)return Math.hypot(x-r*gk(),y)<=r*.5||Math.hypot(x+r*gk(),y)<=r*.5;
      return Math.hypot(x,y)<=r}
    function raftPath(ctx,r){ctx.beginPath();
      if(shape===1)ctx.rect(-r*.88,-r*.88*SY,r*1.76,r*1.76*SY);
      else if(shape===2){ctx.roundRect(-r*1.25,-r*.46*SY,r*2.5,r*.92*SY,12)}
      else if(shape===3){ctx.ellipse(r*gk(),0,r*.5,r*.5*SY,0,0,7);ctx.moveTo(-r*gk()+r*.5,0);ctx.ellipse(-r*gk(),0,r*.5,r*.5*SY,0,0,7)}
      else ctx.ellipse(0,0,r,r*SY,0,0,7)}
    function spot(){for(let k=0;k<40;k++){const x=A.rnd(-R,R),y=A.rnd(-R,R);if(onRaft(x,y,-26))return{x,y}}return{x:0,y:0}}
    function startRound(){R=R0;rot=0;rt=0;peels=[];picks=[];const a=Math.random()*6.28;all.forEach((b,i)=>{const s=shape===3?{x:(i<2?-1:1)*R*.62+(i%2?14:-14),y:(i%2?20:-20)}:shape===2?{x:-R*.9+i*R*.6,y:0}:{x:Math.cos(a+i*Math.PI/2)*80,y:Math.sin(a+i*Math.PI/2)*60};
      Object.assign(b,{x:s.x,y:s.y,vx:0,vy:0,out:false,fall:0,z:0,vz:0,pound:false,charge:0,slip:0,boot:0,glove:0,bubble:false,by:null})});pre=1.6}
    startRound();
    function dash(b,dx,dy,power){const l=Math.hypot(dx,dy)||1,p=(power||1)*(b.glove>0?1.6:1);b.vx+=dx/l*b.dash*p;b.vy+=dy/l*b.dash*p;b.cd=power>1?1.5:1.1;b.dashT=.25*(power>1?1.4:1);b.power=p;if(b.glove>0)b.glove--;
      if(Math.abs(dx)>.1)b.face=Math.sign(dx);for(let i=0;i<(p>1?12:5);i++)parts.push({x:b.x,y:b.y,vx:-dx/l*A.rnd(40,120)+A.rnd(-30,30),vy:-dy/l*A.rnd(40,120)+A.rnd(-30,30),life:.4,c:p>1?'#ffc93c':'#ffffffaa'})}
    function hop(b){if(b.z>0||b.hopCd>0)return;b.vz=330;b.z=.1;b.hopCd=1.2}
    function pound(b){if(b.z<=8||b.pound)return;b.pound=true;b.vz=-700}
    function land(b){if(!b.pound)return;b.pound=false;ripples.push({x:b.x,y:b.y,t:0,big:true});A.puff(parts,b.x,b.y,16,'#e9dcc0',180);if(b.isMe)A.sfx&&A.sfx('hit');
      for(const o of alive())if(o!==b&&o.z<=0&&o.team!==b.team){const dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy)||1;if(d<80){const f=(o.boot>0?.35:1)*380*(1-d/110);o.vx+=dx/d*f;o.vy+=dy/d*f;o.by=b;o.byT=3}}}
    function brain(b,dt){
      if(b.frozen>0)return[0,0];
      b.rt-=dt;if(b.rt<=0||!b.tgt||b.tgt.out||b.tgt.team===b.team){const others=alive().filter(o=>o!==b&&o.team!==b.team);
        others.sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-(q.isMe?40:0)-(Math.hypot(q.x-b.x,q.y-b.y)-(p.isMe?40:0)));b.tgt=others[0];b.rt=A.rnd(.8,1.8)}
      const T=b.tgt;let dx=0,dy=0,d=1;
      if(T){dx=T.x-b.x;dy=T.y-b.y;d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;dx+=-dy*b.lean*.5;dy+=dx*b.lean*.5}
      if(mode===3){const K=kp(),kd=Math.hypot(b.x-K.x,b.y-K.y);if(kd>30||!T||d>90){dx=(K.x-b.x)/(kd||1)*1.2+dx*.3;dy=(K.y-b.y)/(kd||1)*1.2+dy*.3}}
      const pk=picks.find(p=>Math.hypot(p.x-b.x,p.y-b.y)<110);if(pk){const pd=Math.hypot(pk.x-b.x,pk.y-b.y)||1;dx=(pk.x-b.x)/pd;dy=(pk.y-b.y)/pd}
      // stay away from the edge: test a step ahead
      for(const s of [30,55])if(!onRaft(b.x+dx*s,b.y+dy*s,-12)){const c=shape===3?{x:Math.sign(b.x)*R*gk(),y:0}:{x:0,y:0},cd=Math.hypot(c.x-b.x,c.y-b.y)||1;dx=dx*.2+(c.x-b.x)/cd*1.6;dy=dy*.2+(c.y-b.y)/cd*1.6;break}
      for(const p of peels)if(Math.hypot(p.x-b.x-dx*24,p.y-b.y-dy*24)<20){dx+=-(p.y-b.y)*.03;dy+=(p.x-b.x)*.03}
      if(wave.on>0){dx-=wave.dx*.8;dy-=wave.dy*.8}
      if(T&&b.cd<=0&&d<75&&onRaft(b.x,b.y,-R*.25)&&Math.random()<dt*3*b.ai.aggr)dash(b,T.x-b.x,T.y-b.y,Math.random()<.25?1.5:1);
      // dodge a charging rival by hopping, pound when rivals are close
      for(const o of alive())if(o!==b&&o.team!==b.team&&o.dashT>0&&Math.hypot(o.x-b.x,o.y-b.y)<60&&Math.random()<dt*6*b.ai.aggr*.5)hop(b);
      if(b.z>40&&alive().filter(o=>o!==b&&o.team!==b.team&&Math.hypot(o.x-b.x,o.y-b.y)<70).length>=1&&Math.random()<dt*8)pound(b);
      return[dx,dy];
    }
    function standings(){if(mode===3)return[...all].sort((p,q)=>q.pts-p.pts);if(mode===1)return[...all].sort((p,q)=>q.wins-p.wins||(p.out?p.outT:1e9)-(q.out?q.outT:1e9));
      return[...all].sort((p,q)=>(p.out?p.outT:1e9)-(q.out?q.outT:1e9)).reverse()}
    function end(place){if(done)return;done=true;const order=standings();
      const title=mode===2?(place===1?'Your team wins!':'Your team got wet'):mode===3?(place===1?'King of the raft!':'Time up!'):place===1?(mode===1?'Raft champion!':'Last one dry!'):'Splash!';
      env.finish({place,score:5-place,big:['1st','2nd','3rd','4th'][place-1],title,
        lines:[`${me.kos} knockout${me.kos===1?'':'s'}`,mode===1?`Rounds won: ${me.wins}`:mode===3?`Raft points: ${Math.floor(me.pts)}`:''].filter(Boolean),gold:me.kos*12+[40,22,12,4][place-1]+(mode===1?me.wins*10:0),delay:1200,
        extra:`<ol class="stand">${order.map(c=>`<li class="${c===me?'me':''}"><span>${c.name}${mode===2&&c.team===0&&!c.isMe?' (your team)':''}</span><span>${mode===3?Math.floor(c.pts)+' pts':mode===1?c.wins+' wins':c.out?'In the water':'Still dry'}</span></li>`).join('')}</ol>`})}
    function roundOver(){const left=alive();
      if(mode===0){if(me.out)end(left.length+1);else if(left.length===1)end(1);return}
      if(mode===2){const a=left.some(b=>b.team===0),c=left.some(b=>b.team!==0);if(!a||!c)end(a?1:2);return}
      if(mode===1&&left.length<=1){const w=left[0]||all.find(b=>b.outT===Math.max(...all.map(q=>q.outT||0)));if(w)w.wins++;banner={txt:(w===me?'You win':w.name+' wins')+' round '+round,t:2};
        if(all.some(b=>b.wins>=3)){const rk=standings();end(rk.indexOf(me)+1);return}round++;roundPause=2.2}}
    return{
      get dbg(){return{me,cpus,all,get R(){return R},get done(){return done},peels,picks}},
      update(dt){
        parts=A.stepParts(parts,dt,0);ripples=ripples.filter(r=>(r.t+=dt)<1.2);if(banner&&(banner.t-=dt)<=0)banner=null;
        for(const s of sea){s.x+=s.s*12*dt;if(s.x>W+20)s.x=-20}
        for(const b of all)if(b.out)b.fall+=dt;
        if(roundPause>0){roundPause-=dt;env.pressed();if(roundPause<=0)startRound();return}
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();for(const b of all){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.exp(-3*dt);b.vy*=Math.exp(-3*dt)}return}
        PW.update(dt,true);
        t+=dt;rt+=dt;if(t>12||mode===1)R=Math.max(mode===3?110:62,R-(mode===1?5:4)*dt*(t>12||mode===1?1:0));
        if(mode===3&&t>=75){end(standings().indexOf(me)+1);return}
        const k=env.keys;let ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);
        if(ix||iy){dirX=ix;dirY=iy}
        env.pressed();
        // Dash: tap = dash, hold = charged shove
        if(!me.out&&me.frozen<=0){if(k.jump){me.charge+=dt}else if(prevJ){if(me.cd<=0)dash(me,dirX,dirY,me.charge>.3?1.4+Math.min(1,me.charge)*.8:1);me.charge=0}
          if(k.pet&&!prevHop){if(me.z>0)pound(me);else hop(me)}}
        prevJ=k.jump;prevHop=k.pet;
        // hazards
        if(haz){shark.t-=dt;if(shark.st==='swim'){shark.a+=.6*dt;if(shark.t<=0){shark.st='warn';shark.t=1.1;banner={txt:'Shark!',t:1}}}
          else if(shark.st==='warn'&&shark.t<=0){shark.st='swim';shark.t=A.rnd(6,9);const dx=-Math.cos(shark.a),dy=-Math.sin(shark.a);for(const b of alive())if(b.z<=0){const f=b.boot>0?90:230;b.vx+=dx*f;b.vy+=dy*f}ripples.push({x:Math.cos(shark.a)*R,y:Math.sin(shark.a)*R,t:0,big:true});A.sfx&&A.sfx('hit')}
          wave.t-=dt;if(wave.t<=0){const a=Math.random()*6.28;wave={t:A.rnd(8,11),on:1.3,dx:Math.cos(a),dy:Math.sin(a)};banner={txt:'Big wave!',t:1}}
          if(wave.on>0){wave.on-=dt;for(const b of alive())if(b.z<=0){const f=(b.boot>0?120:340)*dt;b.vx+=wave.dx*f;b.vy+=wave.dy*f}}
          gullT-=dt;if(gullT<=0){gullT=A.rnd(4,7);const s=spot();gulls.push({x:-R-60,y:s.y,tx:s.x,ty:s.y,t:0,drop:false})}
          for(const g of gulls){g.t+=dt;g.x+=160*dt;if(!g.drop&&g.x>=g.tx){g.drop=true;peels.push({x:g.tx,y:g.ty,k:Math.random()<.5?'fish':'peel',t:12})}}
          gulls=gulls.filter(g=>g.x<R+80);
          for(const p of peels)p.t-=dt;peels=peels.filter(p=>p.t>0&&onRaft(p.x,p.y))}
        pickT-=dt;if(pickT<=0&&picks.length<2){pickT=A.rnd(5,8);const s=spot(),ks=Object.keys(PICK);picks.push({...s,k:ks[Math.floor(Math.random()*3)]})}
        // king of the raft
        if(mode===3){const K=kp(),inC=alive().filter(b=>Math.hypot(b.x-K.x,b.y-K.y)<40&&b.z<=0);if(inC.length===1)inC[0].pts+=dt;const wi=all.find(b=>b.pts>=15);if(wi){end(standings().indexOf(me)+1);return}
          for(const b of all)if(b.out){b.respawn-=dt;if(b.respawn<=0){const s=spot();Object.assign(b,{out:false,fall:0,x:s.x,y:s.y,vx:0,vy:0,z:0,vz:0})}}}
        // spinning raft carries everyone round
        if(ROT){const da=ROT*dt,c=Math.cos(da),s=Math.sin(da);rot+=da;for(const o of [...alive(),...peels,...picks]){const x=o.x;o.x=x*c-o.y*s;o.y=x*s+o.y*c}}
        for(const b of all){if(b.out)continue;
          let [mx,my]=b.isMe?[ix,iy]:brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b);mx*=f;my*=f;
          if(b.slip>0){mx=my=0;b.slip-=dt}
          b.vx+=mx*b.acc*dt;b.vy+=my*b.acc*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx);
          const fr=b.slip>0?.6:3;b.vx*=Math.exp(-fr*dt);b.vy*=Math.exp(-fr*dt);b.cd-=dt;b.dashT-=dt;b.byT-=dt;b.hopCd-=dt;b.boot=Math.max(0,b.boot-dt);
          if(b.z>0||b.vz>0){b.vz-=900*dt;b.z+=b.vz*dt;if(b.z<=0){b.z=0;b.vz=0;land(b)}}
          if(b.z<=0){for(const p of peels)if(Math.hypot(p.x-b.x,p.y-b.y)<14&&b.slip<=0){b.slip=.8;const sp=Math.hypot(b.vx,b.vy)||1;b.vx=b.vx/sp*Math.max(sp*1.6,220);b.vy=b.vy/sp*Math.max(sp*1.6,220);p.t=0;if(b.isMe)banner={txt:p.k==='fish'?'Slippery fish!':'Banana peel!',t:.8}}
            for(const p of picks)if(!p.dead&&Math.hypot(p.x-b.x,p.y-b.y)<20){p.dead=true;if(p.k==='boot')b.boot=7;if(p.k==='glove')b.glove=3;if(p.k==='bubble')b.bubble=true;A.puff(parts,p.x,p.y,10,PICK[p.k].col,100);if(b.isMe){banner={txt:PICK[p.k].name+'!',t:1};A.sfx&&A.sfx('coin')}}}}
        picks=picks.filter(p=>!p.dead);
        for(const b of all){b.x+=b.vx*dt;b.y+=b.vy*dt}
        const live=alive().filter(b=>b.z<=4);
        for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j];
          let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=a.r+b.r||d===0)continue;dx/=d;dy/=d;
          const o=(a.r+b.r-d)/2;a.x-=dx*o;a.y-=dy*o;b.x+=dx*o;b.y+=dy*o;
          const rel=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy;
          if(rel>0){const j2=rel*1.1+60,pa=a.dashT>0?1.5*(a.power>1?a.power:1):1,pb=b.dashT>0?1.5*(b.power>1?b.power:1):1,ha=a.boot>0?.35:1,hb=b.boot>0?.35:1;
            a.vx-=dx*j2/pb*ha;a.vy-=dy*j2/pb*ha;b.vx+=dx*j2*pa*hb;b.vy+=dy*j2*pa*hb;
            a.by=b;a.byT=3;b.by=a;b.byT=3;A.puff(parts,(a.x+b.x)/2,(a.y+b.y)/2,pa>1.6||pb>1.6?10:4,pa>1.6||pb>1.6?'#ffc93c':'#fff',90)}}
        for(const b of alive())if(b.z<=0&&!onRaft(b.x,b.y,4)){
          if(b.bubble){b.bubble=false;const d=Math.hypot(b.x,b.y)||1;b.vx=-b.x/d*320;b.vy=-b.y/d*320;A.puff(parts,b.x,b.y,14,'#9be7ff',140);if(b.isMe)banner={txt:'Bubble saved you!',t:1};continue}
          b.out=true;b.outT=t;b.fall=0;b.respawn=2;ripples.push({x:b.x,y:b.y,t:0,big:true});for(let i=0;i<14;i++)parts.push({x:b.x,y:b.y,vx:A.rnd(-90,90),vy:A.rnd(-160,-40),life:.6,c:'#bfe9ee'});
          if(b.by&&b.byT>0&&b.by.team!==b.team)b.by.kos++;if(b.isMe&&mode!==3)A.sfx&&A.sfx('hit')}
        if(mode!==3)roundOver();
      },
      hud(){const h=[];if(mode===3)h.push(['points',Math.floor(me.pts)+'/15'],['time',Math.max(0,Math.ceil(75-t))+'s']);else if(mode===1)h.push(['round',String(round)],['wins',String(me.wins)]);else h.push(['dry',String(alive().length)]);h.push(['knockouts',String(me.kos)]);return h},
      draw(ctx,vh){
        const cx=W/2,cy=vh/2,tt=performance.now()/1000;
        const g=ctx.createRadialGradient(cx,cy,20,cx,cy,Math.max(W,vh));g.addColorStop(0,'#2a8a96');g.addColorStop(1,'#0f4352');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.strokeStyle='#bfe9ee22';ctx.lineWidth=2;for(let i=0;i<9;i++){const y=(i*vh/8+tt*10)%vh;ctx.beginPath();for(let x=0;x<=W;x+=10)ctx.lineTo(x,y+Math.sin(x*.04+tt+i)*4);ctx.stroke()}
        for(const s of sea){ctx.fillStyle='#ffffff30';ctx.beginPath();ctx.ellipse(s.x,s.y*vh,10*s.s,2,0,0,7);ctx.fill()}
        if(wave.on>0){ctx.fillStyle='#bfe9ee22';ctx.fillRect(0,0,W,vh);ctx.strokeStyle='#ffffffaa';ctx.lineWidth=5;const off=(1.3-wave.on)*500;ctx.beginPath();for(let s=-W;s<=W;s+=10){const px=cx-wave.dx*(400-off)+(-wave.dy)*s,py=cy-wave.dy*(400-off)*SY+wave.dx*s*SY;s===-W?ctx.moveTo(px,py):ctx.lineTo(px,py)}ctx.stroke()}
        ctx.save();ctx.translate(cx,cy);
        // shark fin
        if(haz){const sr=R+(shark.st==='warn'?30+shark.t*40:70),sx=Math.cos(shark.a)*sr,syy=Math.sin(shark.a)*sr*SY;ctx.fillStyle='#55606a';ctx.beginPath();ctx.moveTo(sx-10,syy);ctx.lineTo(sx,syy-22);ctx.lineTo(sx+8,syy);ctx.fill();ctx.strokeStyle='#ffffff88';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(sx,syy,16,4,0,0,7);ctx.stroke();
          if(shark.st==='warn'){ctx.strokeStyle='#ff5a5a';ctx.lineWidth=3;ctx.globalAlpha=.5+.5*Math.sin(tt*20);ctx.beginPath();ctx.moveTo(sx*.8,syy*.8);ctx.lineTo(sx*.4,syy*.4);ctx.stroke();ctx.globalAlpha=1}}
        ctx.fillStyle='#0b2e38';ctx.save();ctx.translate(0,10);raftPath(ctx,R+6);ctx.fill();ctx.restore();
        ctx.save();raftPath(ctx,R);ctx.clip();ctx.rotate(ROT?0:0);
        const ca=Math.cos(rot),sa=Math.sin(rot);
        for(let x=-R*1.4;x<R*1.4;x+=22){ctx.fillStyle=(Math.round(x/22))%2?'#9a6e4c':'#8a6247';ctx.save();if(ROT){ctx.scale(1,SY);ctx.rotate(rot);ctx.scale(1,1/SY)}ctx.fillRect(x,-R*1.4,22,R*2.8);ctx.fillStyle='#00000026';ctx.fillRect(x+20,-R*1.4,2,R*2.8);ctx.restore()}
        A.tex(ctx,'wood',-R*1.4,-R,R*2.8,R*2);
        if(mode===3){const K=kp();ctx.save();ctx.translate(K.x,K.y*SY);ctx.fillStyle='#ffd34a44';ctx.beginPath();ctx.ellipse(0,0,40,40*SY,0,0,7);ctx.fill();ctx.strokeStyle='#ffd34a';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.stroke();ctx.setLineDash([]);ctx.font='400 14px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffd34acc';ctx.fillText('KING',0,5);ctx.restore()}
        ctx.restore();
        ctx.strokeStyle='#e9dcc0';ctx.lineWidth=4;raftPath(ctx,R);ctx.stroke();
        for(const p of peels){ctx.save();ctx.translate(p.x,p.y*SY);if(p.k==='peel'){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.ellipse(-4,0,6,3,-.5,0,7);ctx.ellipse(4,0,6,3,.5,0,7);ctx.fill()}else{ctx.fillStyle='#9ab4c8';ctx.beginPath();ctx.ellipse(0,0,8,4,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(12,-4);ctx.lineTo(12,4);ctx.fill();ctx.fillStyle='#222';ctx.fillRect(-5,-1,2,2)}ctx.restore()}
        for(const p of picks){const b=Math.sin(tt*4+p.x)*3;ctx.save();ctx.translate(p.x,p.y*SY-10+b);ctx.fillStyle=PICK[p.k].col+'55';ctx.beginPath();ctx.arc(0,0,13,0,7);ctx.fill();ctx.fillStyle=PICK[p.k].col;
          if(p.k==='boot'){ctx.fillRect(-5,-8,7,10);ctx.fillRect(-5,0,12,5)}else if(p.k==='glove'){ctx.beginPath();ctx.arc(0,-2,7,0,7);ctx.fill();ctx.fillRect(-4,3,8,6)}else{ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.stroke()}ctx.restore()}
        for(const r of ripples){ctx.strokeStyle=`rgba(220,245,245,${1-r.t/1.2})`;ctx.lineWidth=r.big?3:2;ctx.beginPath();ctx.ellipse(r.x,r.y*SY,8+r.t*(r.big?50:30),(8+r.t*(r.big?50:30))*SY,0,0,7);ctx.stroke()}
        for(const gl of gulls){const f=Math.sin(tt*12)*6;ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(gl.x,gl.y*SY-80,10,5,0,0,7);ctx.fill();ctx.strokeStyle='#f4f1e8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(gl.x-11,gl.y*SY-84-f);ctx.lineTo(gl.x,gl.y*SY-82);ctx.lineTo(gl.x+11,gl.y*SY-84-f);ctx.stroke();if(!gl.drop){ctx.fillStyle='#ffd34a';ctx.fillRect(gl.x-2,gl.y*SY-76,4,5)}}
        const sorted=[...all].sort((a,b)=>a.y-b.y);ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const b of sorted){const py=b.y*SY;
          if(!b.out&&b.z>0){ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(b.x,py,12-Math.min(6,b.z/10),4,0,0,7);ctx.fill()}
          ctx.save();ctx.translate(b.x,py-b.z);
          if(b.out){if(mode===3&&b.fall>1){ctx.restore();continue}const s=Math.max(0,1-b.fall*1.6);if(s<=0){ctx.restore();continue}ctx.translate(0,b.fall*14);ctx.scale(s,s)}
          if(b.dashT>0){ctx.fillStyle=b.power>1?'#ffc93c66':'#ffffff40';ctx.beginPath();ctx.ellipse(0,0,18*(b.power>1?1.4:1),7,0,0,7);ctx.fill()}
          if(b.charge>.3){ctx.strokeStyle='#ffc93c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-14,16,-Math.PI/2,-Math.PI/2+Math.min(1,b.charge)*6.28);ctx.stroke()}
          if(b.bubble){ctx.strokeStyle='#9be7ffcc';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-14,20,0,7);ctx.stroke()}
          A.drawAvatar(ctx,b.look,b.face,b.pound?.2:0);
          if(b.boot>0){ctx.fillStyle='#8a6a4a';ctx.fillRect(-9,-3,7,4);ctx.fillRect(2,-3,7,4)}if(b.glove>0){ctx.fillStyle='#ff5a5a';ctx.beginPath();ctx.arc(b.face*12,-14,5,0,7);ctx.fill()}
          if(!b.out){ctx.fillStyle=b.isMe?'#ffc93c':mode===2&&b.team===0?'#9bffb0':'#ffffffcc';ctx.fillText((b.isMe?'You':b.name)+(mode===3?' '+Math.floor(b.pts):''),0,-44-(b.look.hat==='antenna'?4:0))}
          ctx.restore()}
        ctx.globalAlpha=1;for(const p of parts){ctx.globalAlpha=Math.max(0,p.life*2);ctx.fillStyle=p.c;ctx.fillRect(p.x-2,p.y*SY-12,4,4)}ctx.globalAlpha=1;
        PW.draw(ctx);
        ctx.restore();PW.drawBar(ctx,10,26);
        if(!me.out&&!done){ctx.fillStyle='#0e2f3aa8';ctx.beginPath();ctx.roundRect(10,10,70,10,5);ctx.fill();ctx.fillStyle=me.cd<=0?'#ffc93c':'#bfe9ee';
          ctx.beginPath();ctx.roundRect(10,10,70*A.clamp(1-me.cd/1.1,0,1),10,5);ctx.fill();ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText(me.cd<=0?(me.glove>0?'mega dash x'+me.glove:'dash ready'):'dash',86,19)}
        if(banner){ctx.textAlign='center';ctx.font='400 28px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(banner.txt,W/2,vh*.14);ctx.fillStyle='#fff';ctx.fillText(banner.txt,W/2,vh*.14)}
        if(pre>0){ctx.textAlign='center';ctx.font='400 48px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=pre>.5?(mode===1?'Round '+round:'Ready...'):'Rumble!';ctx.strokeText(s,W/2,vh*.2);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.2)}
      }
    };
  }
});
})();
