// Pier Bowling: lock your spot, then your angle, roll, and steer spin with left/right while it rolls.
// Modes: 5 frames, full 10 frames, vs CPUs (Pip, Marlo, Juno take turns), pin challenges.
// Lanes: smooth, bumpy, oily, crab. Balls from the shop: bowling ball, pineapple (splits), puffer (big).
(()=>{
const A=Arcade,W=A.W,LX=70,LW=220,PINR=8;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},jerr:.55},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},jerr:.38},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},jerr:.24}];
const BALLS=[{id:null,name:'Coconut',r:12,push:1.6,keep:.25,col:'#6b4a36'},{id:'bball',name:'Bowling ball',r:12,push:2.3,keep:.08,col:'#33415c'},{id:'pineball',name:'Pineapple',r:12,push:1.7,keep:.22,col:'#f2c94c',split:true},{id:'puffball',name:'Puffer ball',r:17,push:1.7,keep:.2,col:'#f2a541',spiky:true}];
const LANES=['Smooth lane','Bumpy lane','Oily lane','Crab lane'];
const CHAL=[
  {name:'Strike!',txt:'Knock down all 10 pins with one roll',rolls:1,lay:'std',ok:(d)=>d.all},
  {name:'Split',txt:'Knock down both corner pins (2 rolls)',rolls:2,lay:[[-45,3],[45,3]],ok:(d)=>d.all},
  {name:'Upside-down pyramid',txt:'Knock down all 6 pins',rolls:1,lay:[[-30,0],[0,0],[30,0],[-15,1],[15,1],[0,2]],ok:(d)=>d.all},
  {name:'Red pin only',txt:'Knock down the red pin and nothing else',rolls:1,lay:[[-60,1],[-20,1,1],[20,1],[60,1]],ok:(d)=>d.red&&d.down===1},
  {name:'The wall',txt:'Knock down at least 6 of the 7 pins',rolls:1,lay:[[-75,1],[-50,1],[-25,1],[0,1],[25,1],[50,1],[75,1]],ok:(d)=>d.down>=6},
  {name:'Far away',txt:'Hit the one pin hiding at the back corner',rolls:1,lay:[[-70,-1]],ok:(d)=>d.all}];
A.register({
  id:'bowl',name:'Pier Bowling',tag:'Roll a coconut down the pier and knock over the bottle pins. Spin it, beat the CPUs, try the challenges.',
  blurb:'Lock your spot, lock your angle and roll. While it rolls, hold left or right to curve it. Play 5 frames, a full 10-frame game, take turns against Pip, Marlo and Juno, or try 6 pin challenges. Pick a bumpy, oily or crab lane, and roll special balls from the shop. Strikes earn 10 bonus points, spares 5.',
  how:['Press Space, Up or tap to lock your spot, press again to roll','While it rolls, hold ◀ or ▶ to spin it','Oily lanes curve more. Bumps bounce. Watch out for the crab!','Buy the bowling ball, pineapple and puffer ball in the shop'],
  pad:['left','right','jump'],jumpLabel:'Roll',tapJump:true,twoP:true,online:'mirror',fmt:s=>s+' pts',
  opts:[{key:'bowlMode',label:'Game',items:['5 frames','10 frames','vs CPUs','Pin challenges']},{key:'bowlLane',label:'Lane',items:LANES},{key:'bowlBall',label:'Ball',items:BALLS.map(b=>b.name+(b.id?' (shop)':''))}],
  cpuIf:()=>A.opt('bowlMode')===2,
  thumb(c,w,h){c.fillStyle='#2a6f8f';c.fillRect(0,0,w,h);c.fillStyle='#c79a6b';c.fillRect(25,0,70,h);c.strokeStyle='#a87d52';for(let x=35;x<95;x+=10){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}
    for(let r=0;r<4;r++)for(let i=0;i<=r;i++){c.fillStyle='#f4f1e8';c.beginPath();c.arc(60+(i-r/2)*11,10+r*9,4,0,7);c.fill();c.fillStyle='#c8553d';c.fillRect(60+(i-r/2)*11-4,10+r*9-1,8,2)}
    c.fillStyle='#6b4a36';c.beginPath();c.arc(60,h-14,8,0,7);c.fill()},
  create(env){
    const st=env.stats,two=env.two,slow=two?1:1/Math.sqrt(st.speed),laneT=A.opt('bowlLane');let mode=A.opt('bowlMode');if(two&&mode===3)mode=0;if(mode===2)A.tune(RIVALS);
    const guest=()=>A.net&&A.net.game==='bowl'&&A.net.role==='guest';
    let BL=BALLS[A.opt('bowlBall')]||BALLS[0],noBall=false;if(BL.id&&!(A.S.upg[BL.id]>0)){noBall=BL.name;BL=BALLS[0]}
    const FRAMES=mode===1?10:5;
    const bowlers=[{name:two?'Player 1':'You',look:env.look,isMe:true,score:0,lines:[],strikes:0}];
    // 2 players take turns: Player 2 bowls right after you
    if(two)bowlers.push({name:'Player 2',look:A.P2LOOK,isP2:true,score:0,lines:[],strikes:0});
    const hum=b=>b&&(b.isMe||b.isP2),mine=b=>guest()?b&&b.isP2:b&&b.isMe,who=b=>mine(b)?'':(b.isMe?'P1':b.isP2?'P2':b.name)+': ';if(mode===2)RIVALS.forEach(r=>bowlers.push({name:r.name,look:r.look,ai:r,score:0,lines:[],strikes:0}));
    let cb=0,frame=0,roll=0,phase='pos',pos=.5,pdir=1,ang=0,adir=1,balls=[],pins=[],first=0,parts=[],pops=[],wait=0,done=false,t=0,banner=null,spinUsed=0,cpuT=0,cpuPlan=null;
    let ci=0,cRolls=0,passed=0,cres=[];
    const head=()=>150,foot=()=>env.viewH-70;
    const bumps=[],crab={x:W/2,y:0,dir:1,sp:55};
    function layLane(){bumps.length=0;if(laneT===1)for(let i=0;i<9;i++)bumps.push({x:LX+30+((i*67)%(LW-60)),y:head()+80+i*((foot()-head()-160)/9),hit:0});crab.y=(head()+foot())/2+20}
    layLane();
    function mkPin(x,y,red){return{x,y,vx:0,vy:0,down:false,gone:false,rot:0,z:0,vz:0,red:!!red}}
    function rack(lay){pins=[];if(!lay||lay==='std'){for(let r=0;r<4;r++)for(let i=0;i<=r;i++)pins.push(mkPin(W/2+(i-r/2)*30,head()+r*26));return}
      for(const [dx,row,red] of lay)pins.push(mkPin(W/2+dx,head()+row*26,red))}
    function startChallenge(){const c=CHAL[ci];rack(c.lay);cRolls=c.rolls;banner={t:0,txt:'Challenge '+(ci+1)+': '+c.name,sub:c.txt,long:true};phase='pos'}
    if(mode===3)startChallenge();else rack();
    if(noBall)pops.push({t:-.5,txt:'Buy the '+noBall+' in the shop!',small:true});
    const standing=()=>pins.filter(p=>!p.down&&!p.gone).length;
    const B=()=>bowlers[cb];
    function throwBall(x,a){const sp=A.rnd(560,640);a+=A.rnd(-.03,.03);balls=[{x,y:foot(),vx:Math.sin(a)*sp,vy:-Math.cos(a)*sp,r:BL.r,rot:0,split:BL.split}];phase='roll';spinUsed=0;A.sfx&&A.sfx('go')}
    function bannerBig(txt){banner={t:0,txt,big:true};A.sfx&&A.sfx('win');for(let i=0;i<40;i++)parts.push({x:W/2+A.rnd(-120,120),y:env.viewH*.4,vx:A.rnd(-200,200),vy:A.rnd(-320,-80),life:1.2,t:0,col:['#ffc93c','#c8553d','#5fc0c4','#fff'][i%4],r:3})}
    function settle(){const knocked=pins.filter(p=>p.down&&!p.gone);pins.forEach(p=>{if(p.down)p.gone=true});
      if(mode===3){const c=CHAL[ci];cres.push(...knocked);const d={down:cres.length,all:standing()===0,red:cres.some(p=>p.red)};cRolls--;
        const okNow=c.ok(d)&&(c.name!=='Red pin only'||true);
        if(okNow&&(c.name!=='Red pin only'||cRolls<=0)){passed++;bannerBig('Challenge complete!');nextChallenge();return}
        if(c.name==='Red pin only'&&d.down>0&&!okNow){pops.push({t:0,txt:'Not just the red one!'});nextChallenge();return}
        if(cRolls<=0||d.all){pops.push({t:0,txt:'Missed it!'});nextChallenge();return}
        pops.push({t:0,txt:knocked.length+' down · one more roll'});phase='pos';return}
      const b=B(),n=knocked.length;
      if(roll===0){first=n;if(n===10){b.score+=20;b.strikes++;b.lines.push('X');bannerBig(two||!b.isMe?who(b)+'STRIKE!':'STRIKE!');nextBowler()}else{b.score+=n;pops.push({t:0,txt:(two?who(b):b.isMe?'':b.name+': ')+n+' down'});roll=1;phase=hum(b)?'pos':'cpu';cpuT=0}}
      else{const tot=first+n;b.score+=n;if(tot===10){b.score+=5;b.lines.push(first+'/');bannerBig(two||!b.isMe?who(b)+'SPARE!':'SPARE!')}else{pops.push({t:0,txt:(two?who(b):b.isMe?'':b.name+': ')+n+' down'});b.lines.push(first+'-'+n)}nextBowler()}}
    function nextChallenge(){ci++;cres=[];if(ci>=CHAL.length){done=true;env.finish({score:passed*10,noBest:true,big:passed+' / '+CHAL.length,title:passed===CHAL.length?'Challenge master!':'Challenges done',lines:['Passed '+passed+' of '+CHAL.length+' pin challenges'],gold:passed*12,delay:900});return}
      phase='wait2';wait=0}
    function nextBowler(){roll=0;cb++;if(cb>=bowlers.length){cb=0;frame++}
      if(frame>=FRAMES){done=true;const me=bowlers[0];
        if(two){const p2=bowlers[1],order=[...bowlers].sort((a,b)=>b.score-a.score);env.finish({place:0,score:0,big:me.score+' : '+p2.score,title:me.score===p2.score?"It's a tie!":me.score>p2.score?'Player 1 wins!':'Player 2 wins!',
          extra:`<ol class="stand">${order.map((c,i)=>`<li><span>${i+1}. ${c.name}</span><span>${c.score} pts</span></li>`).join('')}</ol>`,lines:[`Strikes: P1 ${me.strikes} · P2 ${p2.strikes}`],gold:0,delay:900});return}
        if(mode===2){const order=[...bowlers].sort((a,b)=>b.score-a.score),place=order.indexOf(me)+1;
          env.finish({place,score:me.score,big:['1st','2nd','3rd','4th'][place-1]+' place',title:place===1?'Bowling champ!':'Good game',extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.score} pts</span></li>`).join('')}</ol>`,
            lines:[`${me.strikes} strike${me.strikes===1?'':'s'}`],gold:Math.round(me.score/2)+[30,15,8,3][place-1],delay:900});return}
        env.finish({score:me.score,big:me.score+' pts',title:me.strikes>=3?'Bowling champ!':'Game over',lines:['Frames: '+me.lines.join('  '),`${me.strikes} strike${me.strikes===1?'':'s'}`],gold:Math.round(me.score/(FRAMES/5)/2),delay:700});return}
      rack();phase=hum(B())?'pos':'cpu';cpuT=0;cpuPlan=null}
    function cpuPlanFor(b){const live=pins.filter(p=>!p.down&&!p.gone);let tx=W/2;if(live.length){live.sort((a,c)=>c.y-a.y);const front=live.filter(p=>p.y>=live[0].y-30);tx=front.reduce((s,p)=>s+p.x,0)/front.length}
      const e=b.ai.jerr,x=A.clamp(tx+A.rnd(-1,1)*e*50,LX+BL.r,LX+LW-BL.r),a=A.rnd(-1,1)*e*.08;return{x,a,show:LX+BL.r+.5*(LW-2*BL.r)}}
    function stepBall(b,h){const keys=B().isP2?env.keys2||{}:env.keys;
      if(hum(B())&&phase==='roll'){const sx=(keys.right?1:0)-(keys.left?1:0);if(sx&&spinUsed<1){const k=laneT===2?2:1;b.vx+=sx*260*k*h;spinUsed+=h*.9}}
      if(laneT===2)b.vx+=Math.sin(b.y*.03)*30*h;
      b.x+=b.vx*h;b.y+=b.vy*h;b.rot+=b.vy*h*.05;
      if(b.x<LX+b.r||b.x>LX+LW-b.r){b.gutter=true;b.vx=0;b.x=A.clamp(b.x,LX+b.r,LX+LW-b.r)}
      for(const q of bumps){if(!q.hit&&Math.hypot(q.x-b.x,q.y-b.y)<b.r+6){q.hit=.4;b.vx+=A.rnd(-90,90);A.puff(parts,q.x,q.y,4,'#e9c79a',60)}}
      if(laneT===3){const d=Math.hypot(crab.x-b.x,crab.y-b.y);if(d<b.r+10&&!crab.bonk){{b.vx+=(b.x<crab.x?-1:1)*A.rnd(70,130);b.vy*=.85;crab.bonk=.6;A.sfx&&A.sfx('stomp');A.puff(parts,crab.x,crab.y,8,'#e8602c',100)}}}
      if(b.split&&b.y<(head()+foot())/2+60){b.split=false;b.r=10;const s=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vx,-b.vy);balls.push({...b,vx:Math.sin(a+.12)*s,vy:-Math.cos(a+.12)*s});b.vx=Math.sin(a-.12)*s;b.vy=-Math.cos(a-.12)*s;A.puff(parts,b.x,b.y,10,'#f2c94c',120);pops.push({t:.3,txt:'Split!',small:true})}
      for(const p of pins){if(p.gone)continue;const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy);if(d<PINR+b.r&&d>0){const nx=dx/d,ny=dy/d;p.x=b.x+nx*(PINR+b.r);p.y=b.y+ny*(PINR+b.r);
        const rv=(b.vx-p.vx)*nx+(b.vy-p.vy)*ny;if(rv>0){p.vx+=nx*rv*BL.push;p.vy+=ny*rv*BL.push;b.vx-=nx*rv*BL.keep;b.vy-=ny*rv*BL.keep;p.vz=Math.min(260,rv*.35)}if(!p.down){p.down=true;A.puff(parts,p.x,p.y,5,'#f4f1e8',80);A.sfx&&A.sfx('hit')}}}
      return b.y>head()-80}
    return{
      get dbg(){return{get phase(){return phase},get pos(){return pos},get ang(){return ang},bowlers,get frame(){return frame},get cb(){return cb},pins,get ci(){return ci},get passed(){return passed},get balls(){return balls},BL}},
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1.3);if(banner&&(banner.t+=dt)>(banner.long?2.6:1.5))banner=null;
        for(const q of bumps)q.hit=Math.max(0,q.hit-dt);
        if(laneT===3){crab.bonk=Math.max(0,(crab.bonk||0)-dt);if(!crab.bonk){crab.x+=crab.dir*crab.sp*dt;if(crab.x>LX+LW-20)crab.dir=-1;if(crab.x<LX+20)crab.dir=1}}
        const pr1=env.pressed(),pr2=two?env.pressed2():false,pr=B()&&B().isP2?pr2:pr1;if(done)return;
        if(phase==='wait2'){wait+=dt;if(wait>1.2){wait=0;startChallenge()}return}
        if(phase==='pos'){pos+=pdir*.9*slow*dt;if(pos>1){pos=1;pdir=-1}if(pos<0){pos=0;pdir=1}if(pr){phase='ang';ang=0;adir=1}}
        else if(phase==='ang'){ang+=adir*.5*slow*dt;if(Math.abs(ang)>.22){ang=Math.sign(ang)*.22;adir=-adir}if(pr)throwBall(LX+BL.r+pos*(LW-2*BL.r),ang)}
        else if(phase==='cpu'){cpuT+=dt;if(!cpuPlan)cpuPlan=cpuPlanFor(B());const k=Math.min(1,cpuT/.9);cpuPlan.show+=(cpuPlan.x-cpuPlan.show)*Math.min(1,dt*6);
          if(cpuT>1.2){throwBall(cpuPlan.x,cpuPlan.a);cpuPlan=null}}
        else if(phase==='roll'){const sub=4,h=dt/sub;for(let s=0;s<sub;s++){
            balls=balls.filter(b=>stepBall(b,h));
            for(const p of pins){if(p.gone)continue;p.x+=p.vx*h;p.y+=p.vy*h;p.vx*=Math.exp(-2.2*h);p.vy*=Math.exp(-2.2*h);if(p.down)p.rot+=h*Math.hypot(p.vx,p.vy)*.05;
              if(p.vz||p.z>0){p.vz-=900*h;p.z=Math.max(0,p.z+p.vz*h);if(p.z===0)p.vz=0}
              if(p.x<LX||p.x>LX+LW){p.vx*=-.3;p.x=A.clamp(p.x,LX,LX+LW)}}
            for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++){const a=pins[i],b=pins[j];if(a.gone||b.gone)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<PINR*2&&d>0){const nx=dx/d,ny=dy/d,o=(PINR*2-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;
              const rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rv>0){a.vx-=nx*rv*.9;a.vy-=ny*rv*.9;b.vx+=nx*rv*.9;b.vy+=ny*rv*.9}if(rv>45){if(!a.down&&Math.hypot(a.vx,a.vy)>40)a.down=true;if(!b.down&&Math.random()<.85){b.down=true;b.vz=Math.min(180,rv*.3)}}}}}
          const moving=pins.some(p=>!p.gone&&(Math.hypot(p.vx,p.vy)>6||p.z>0));if(!balls.length&&!moving){wait+=dt;if(wait>.5){wait=0;phase='wait';settle()}}else wait=0}
        else if(phase==='wait')phase=hum(B())?'pos':'cpu';
      },
      hud(){if(mode===3)return[['challenge',Math.min(CHAL.length,ci+1)+'/'+CHAL.length],['passed',String(passed)]];
        if(two)return[['frame',Math.min(FRAMES,frame+1)+'/'+FRAMES],['P1',String(bowlers[0].score)],['P2',String(bowlers[1].score)]];
        return[['frame',Math.min(FRAMES,frame+1)+'/'+FRAMES],['roll',String(roll+1)],['score',String(bowlers[0].score)]]},
      // online: lane y is sent as a fraction between the pins and the foul line
      netGet(){const fy=y=>(y-head())/(foot()-head());return{bw:bowlers.map(b=>[b.score,b.strikes,b.lines]),cb,frame,roll,phase,pos,ang,first,spinUsed,balls:A.netPack(balls,fy),pins:A.netPack(pins,fy),crab:[crab.x,crab.dir,crab.bonk||0],bumps:bumps.map(q=>q.hit),cp:cpuPlan?cpuPlan.show:null,pops,banner}},
      netSet(s){const uy=f=>head()+f*(foot()-head()),dn=pins.filter(p=>p.down).length;s.bw.forEach((d,i)=>{const b=bowlers[i];if(b)[b.score,b.strikes,b.lines]=d});cb=s.cb;frame=s.frame;roll=s.roll;phase=s.phase;pos=s.pos;ang=s.ang;first=s.first;spinUsed=s.spinUsed;
        balls=A.netUnpack([],s.balls,uy);pins=A.netUnpack([],s.pins,uy);[crab.x,crab.dir,crab.bonk]=s.crab;s.bumps.forEach((h,i)=>{if(bumps[i])bumps[i].hit=h});cpuPlan=s.cp!=null?{show:s.cp}:null;pops=s.pops;
        const bn=banner;banner=s.banner;if(banner&&banner.big&&(!bn||bn.txt!==banner.txt))A.sfx('win');if(pins.filter(p=>p.down).length>dn)A.sfx('hit')},
      netTick(dt){t+=dt;parts=A.stepParts(parts,dt,200)},
      draw(ctx,vh){const H=head(),F=foot();
        // pier, water and gutters
        const sea=ctx.createLinearGradient(0,0,0,vh);sea.addColorStop(0,'#1f5f7a');sea.addColorStop(1,'#2a8a96');ctx.fillStyle=sea;ctx.fillRect(0,0,W,vh);
        ctx.strokeStyle='#d9f4f233';ctx.lineWidth=2;for(let i=0;i<16;i++){const y=(i*53+t*14)%vh,x=(i*37)%60;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+18,y);ctx.moveTo(W-x-18,y+20);ctx.lineTo(W-x,y+20);ctx.stroke()}
        ctx.fillStyle='#5a3a26';ctx.fillRect(LX-26,0,LW+52,vh);ctx.fillStyle='#3a2618';ctx.fillRect(LX-14,0,12,vh);ctx.fillRect(LX+LW+2,0,12,vh);
        const wood=ctx.createLinearGradient(LX,0,LX+LW,0);wood.addColorStop(0,'#c08a5a');wood.addColorStop(.5,'#e2b47c');wood.addColorStop(1,'#c08a5a');ctx.fillStyle=wood;ctx.fillRect(LX,0,LW,vh);
        ctx.strokeStyle='#a87d5288';ctx.lineWidth=1;for(let x=LX+11;x<LX+LW;x+=11){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,vh);ctx.stroke()}
        ctx.fillStyle='#ffffff26';ctx.beginPath();ctx.moveTo(LX+LW*.35,0);ctx.lineTo(LX+LW*.5,0);ctx.lineTo(LX+LW*.42,vh);ctx.lineTo(LX+LW*.28,vh);ctx.fill();
        if(laneT===2){ctx.fillStyle='#5fc0c41c';ctx.fillRect(LX,H+40,LW,F-H-80);ctx.fillStyle='#ffffff30';for(let i=0;i<10;i++){ctx.beginPath();ctx.ellipse(LX+20+((i*53)%(LW-40)),H+60+i*((F-H-120)/10),14,4,0,0,7);ctx.fill()}}
        ctx.fillStyle='#8a5a3a';for(let i=0;i<7;i++){const ax=W/2+(i-3)*26,ay=F-150+Math.abs(i-3)*8;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax-6,ay+10);ctx.lineTo(ax+6,ay+10);ctx.fill()}
        ctx.fillStyle='#8a5a3a';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(W/2+(i-2)*30,F-34,2.5,0,7);ctx.fill()}
        ctx.fillStyle='#ffffff55';ctx.fillRect(LX,F-18,LW,2);
        // pin deck
        ctx.fillStyle='#e9cfa2';ctx.fillRect(LX,H-40,LW,120);ctx.fillStyle='#2a1a12';ctx.fillRect(LX-26,H-90,LW+52,40);ctx.fillStyle='#1a100a';ctx.fillRect(LX,H-70,LW,22);
        for(const q of bumps){ctx.fillStyle=q.hit?'#ffe48a':'#a8784a';ctx.beginPath();ctx.ellipse(q.x,q.y,7,4,0,0,7);ctx.fill();ctx.fillStyle='#ffffff55';ctx.beginPath();ctx.ellipse(q.x-1,q.y-1,3,1.5,0,0,7);ctx.fill()}
        if(laneT===3)drawCrab(ctx);
        // scoreboard sign
        drawBoard(ctx);
        // pins (fallen first, then standing, back to front)
        const ord=pins.filter(p=>!p.gone).sort((a,b)=>(a.down===b.down?a.y-b.y:a.down?-1:1));
        for(const p of ord){ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(0,3,PINR+2,PINR*.55,0,0,7);ctx.fill();ctx.translate(0,-p.z);
          if(p.down){ctx.rotate(p.rot+Math.atan2(p.vy,p.vx));ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(-2,0,PINR*1.3,PINR*.75,0,0,7);ctx.fill();ctx.fillRect(4,-3,10,6);ctx.fillStyle=p.red?'#e8402c':'#c8553d';ctx.fillRect(6,-3,3,6);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(14,0,3.2,0,7);ctx.fill()}
          else{const body=p.red?'#ffb3a8':'#f7f4ec';ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(0,-4,PINR,PINR*1.05,0,0,7);ctx.fill();ctx.fillRect(-3.5,-18,7,12);ctx.beginPath();ctx.arc(0,-19,4.2,0,7);ctx.fill();
            ctx.fillStyle=p.red?'#e8402c':'#c8553d';ctx.fillRect(-3.5,-14,7,3);ctx.fillStyle='#ffffffcc';ctx.beginPath();ctx.ellipse(-3,-7,2,4,0,0,7);ctx.fill()}
          ctx.restore()}
        // balls
        const me=hum(B()),bx=me?LX+BL.r+pos*(LW-2*BL.r):cpuPlan?cpuPlan.show:W/2;
        const aiming=phase==='pos'||phase==='ang'||phase==='cpu';
        if(phase==='ang'){ctx.strokeStyle='#ffffffaa';ctx.setLineDash([6,6]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bx,F);ctx.lineTo(bx+Math.sin(ang)*300,F-Math.cos(ang)*300);ctx.stroke();ctx.setLineDash([])}
        if(phase==='pos'){ctx.fillStyle='#ffffff40';ctx.fillRect(LX,F-2,LW,4)}
        for(const b of balls)drawBall(ctx,b.x,b.y,b.r,b.rot);
        if(aiming)drawBall(ctx,bx,F,BL.r,0);
        if(aiming){ctx.save();ctx.translate(bx,F+40);A.drawAvatar(ctx,B().look,1,0);ctx.restore();if(!mine(B())){ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText((B().isMe?'P1':B().isP2?'P2':B().name)+'’s turn',bx,F+58)}}
        if(phase==='roll'&&me&&spinUsed<1&&balls.length){ctx.fillStyle='#0e2f3a99';ctx.fillRect(W/2-50,vh-24,100,8);ctx.fillStyle='#ffc93c';ctx.fillRect(W/2-50,vh-24,100*(1-spinUsed),8)}
        A.drawParts(ctx,parts);
        ctx.textAlign='center';for(const p of pops){if(p.t<0)continue;ctx.font=p.small?'400 22px "Lilita One",sans-serif':'400 30px "Lilita One",sans-serif';ctx.globalAlpha=Math.max(0,1-p.t/1.3);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,vh*.5-p.t*20);ctx.fillStyle='#ffc93c';ctx.fillText(p.txt,W/2,vh*.5-p.t*20)}ctx.globalAlpha=1;
        if(banner){const dur=banner.long?2.6:1.5,a=Math.min(1,banner.t*5,(dur-banner.t)*4),s=banner.big?1+Math.max(0,.3-banner.t)*2:1;ctx.save();ctx.globalAlpha=a;ctx.translate(W/2,vh*.56);ctx.scale(s,s);
          ctx.fillStyle=banner.big?'#c8553d':'#0e2f3add';ctx.beginPath();ctx.roundRect(-150,-30,300,banner.sub?74:56,16);ctx.fill();ctx.strokeStyle='#ffc93c';ctx.lineWidth=3;ctx.stroke();
          ctx.fillStyle='#ffe48a';ctx.font='400 '+(banner.big?30:20)+'px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(banner.txt,0,banner.big?8:2);if(banner.big){ctx.fillStyle='#fff';ctx.fillText('★',-128,6);ctx.fillText('★',128,6)}
          if(banner.sub){ctx.fillStyle='#fff';ctx.font='700 12px Nunito,sans-serif';ctx.fillText(banner.sub,0,28)}ctx.restore()}
        ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.textAlign='center';if(phase==='pos')ctx.fillText('Press to lock your spot',W/2,vh-10);if(phase==='ang')ctx.fillText('Press to roll',W/2,vh-10);if(phase==='roll'&&me&&balls.length)ctx.fillText('Hold ◀ ▶ to spin',W/2,vh-30)
      }
    };
    function drawBall(ctx,x,y,r,rot){ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(x,y+4,r,r*.5,0,0,7);ctx.fill();
      if(BL.spiky){ctx.strokeStyle='#a8432f';ctx.lineWidth=2;for(let i=0;i<12;i++){const a=i*.52+rot;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);ctx.lineTo(x+Math.cos(a)*(r+5),y+Math.sin(a)*(r+5));ctx.stroke()}}
      const g=ctx.createRadialGradient(x-r*.4,y-r*.4,1,x,y,r);g.addColorStop(0,A.shade(BL.col,.35));g.addColorStop(1,BL.col);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
      if(BL.id==='pineball'){ctx.strokeStyle='#b8862a';ctx.lineWidth=1;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(x-r,y+i*5);ctx.lineTo(x+r,y+i*5+3);ctx.stroke()}ctx.fillStyle='#3fae5a';ctx.beginPath();ctx.moveTo(x-4,y-r+2);ctx.lineTo(x,y-r-8);ctx.lineTo(x+4,y-r+2);ctx.fill()}
      else if(BL.spiky){ctx.fillStyle='#111';ctx.beginPath();ctx.arc(x-5,y-3,2,0,7);ctx.arc(x+5,y-3,2,0,7);ctx.fill()}
      else{ctx.fillStyle=A.shade(BL.col,-.35);for(let i=0;i<3;i++){const a=rot+i*2.1;ctx.beginPath();ctx.arc(x+Math.cos(a)*r*.45,y+Math.sin(a)*r*.45,1.8,0,7);ctx.fill()}}}
    function drawCrab(ctx){const x=crab.x,y=crab.y,b=crab.bonk?Math.sin(t*40)*2:0;ctx.fillStyle='#e8602c';ctx.beginPath();ctx.ellipse(x+b,y,14,9,0,0,7);ctx.fill();for(const d of[-1,1]){ctx.beginPath();ctx.arc(x+d*17+b,y-6-Math.sin(t*6)*2*d,5,0,7);ctx.fill()}
      ctx.strokeStyle='#a8432f';ctx.lineWidth=2;for(const d of[-1,1])for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(x+d*8,y+4);ctx.lineTo(x+d*(14+i*3),y+10+Math.sin(t*12+i)*2);ctx.stroke()}
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-4,y-7,3,0,7);ctx.arc(x+4,y-7,3,0,7);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(x-4,y-7,1.4,0,7);ctx.arc(x+4,y-7,1.4,0,7);ctx.fill()}
    function drawBoard(ctx){const y0=6,h=mode===2?92:40;ctx.fillStyle='#4a3326';ctx.fillRect(LX-10,y0+h,6,H0()-y0-h);ctx.fillRect(LX+LW+4,y0+h,6,H0()-y0-h);
      ctx.fillStyle='#14303a';ctx.beginPath();ctx.roundRect(8,y0,W-16,h,10);ctx.fill();ctx.strokeStyle='#ffc93c';ctx.lineWidth=2;ctx.stroke();
      ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='left';
      if(mode===3){ctx.fillStyle='#ffe48a';ctx.font='400 15px "Lilita One",sans-serif';ctx.fillText('Pin challenges',18,y0+17);ctx.font='800 11px Nunito,sans-serif';ctx.fillStyle='#fff';const c=CHAL[Math.min(ci,CHAL.length-1)];ctx.fillText(c.name+': '+c.txt,18,y0+33);return}
      const n=FRAMES,cw=(W-110)/n;bowlers.forEach((b,i)=>{const y=y0+14+i*20;ctx.fillStyle=i===cb?'#ffc93c':'#d9f4f2';ctx.fillText(b.name,16,y+4);
        for(let f=0;f<n;f++){const x=64+f*cw;ctx.strokeStyle='#ffffff33';ctx.lineWidth=1;ctx.strokeRect(x,y-8,cw-2,16);const l=b.lines[f];if(l){ctx.fillStyle=l==='X'?'#ffc93c':l.endsWith('/')?'#9fe8a0':'#fff';ctx.textAlign='center';ctx.fillText(l,x+cw/2-1,y+4);ctx.textAlign='left'}}
        ctx.fillStyle='#fff';ctx.textAlign='right';ctx.fillText(String(b.score),W-14,y+4);ctx.textAlign='left'})}
    function H0(){return head()-90}
  }
});
})();
