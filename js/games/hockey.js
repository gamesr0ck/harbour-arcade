// Lobster Hockey: table hockey on an ice rink. Modes: 1 vs 1, 2 vs 2 (CPU or player 2 teammate), goalie shootout,
// and a 4-rival tournament. Options: one or three pucks, classic or crazy rink (bumper, cracks, snow piles).
// Hold Dash to charge a slap shot.
(()=>{
const A=Arcade,W=A.W,MR=20,PR=11,GOAL=120;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.6,react:.3},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.75,react:.2},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.92,react:.1}];
const TOUR=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.7,react:.24,style:'Warm-up'},{name:'Zip',look:{body:'#f2d04a',hat:'propeller'},pace:1.02,react:.1,style:'Super fast'},
  {name:'Nix',look:{body:'#8a5ac8',hat:'wizard'},pace:.85,react:.14,trick:true,style:'Tricky'},{name:'Bram',look:{body:'#6b625a',hat:'crown'},pace:.68,react:.1,wall:true,r:30,style:'The wall'}];
const MATE={name:'Kai',look:{body:'#3fae9a',hat:'bandana'},pace:.85,react:.14};
const MATE2={name:'Bo',look:{body:'#c8553d',hat:'cowboy'},pace:.8,react:.16};
const MODES=['1 vs 1','2 vs 2','Goalie shootout','Tournament'];
A.register({
  id:'hockey',name:'Lobster Hockey',tag:'Table hockey on the ice. 1v1, 2v2, shootouts and a tournament cup.',
  blurb:'Smack the lobster-shell puck into the other goal. Play 1 vs 1 against a rival who gets tougher each time you win, 2 vs 2 with Kai on your team, a goalie shootout where you take turns shooting and saving, or a tournament against four rivals for the cup. Try three pucks at once, or the crazy rink with a bumper, cracks and snow piles.',
  how:['Move your paddle with arrow keys or WASD','Tap Dash (Space) to dash. Hold it and let go for a big slap shot','You can only play in your own half','Shootout: when you are the goalie, stay in front of your goal and block!'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dash',topdown:true,powers:true,twoP:true,online:'mirror',fmt:s=>s+(s===1?' goal':' goals'),
  opts:[{key:'hockeyMode',label:'Mode',items:MODES},{key:'hockeyPucks',label:'Pucks',items:['One puck','Three pucks']},{key:'hockeyRink',label:'Rink',items:['Classic rink','Crazy rink']}],
  thumb(c,w,h){c.fillStyle='#dff3f6';c.fillRect(0,0,w,h);c.strokeStyle='#c8553d';c.lineWidth=2;c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h/2);c.stroke();c.beginPath();c.arc(w/2,h/2,14,0,7);c.stroke();
    c.fillStyle='#14303a';c.fillRect(w/2-25,0,50,4);c.fillRect(w/2-25,h-4,50,4);c.fillStyle='#c8553d';c.beginPath();c.arc(70,40,7,0,7);c.fill();
    c.fillStyle=A.S.look.body||'#ffc93c';c.beginPath();c.arc(50,64,11,0,7);c.fill();c.fillStyle='#5b7fd1';c.beginPath();c.arc(64,16,11,0,7);c.fill()},
  create(env){A.tune(RIVALS);A.tune(TOUR);A.tune([MATE,MATE2]);
    const st=env.stats,two=env.two;let mode=A.opt('hockeyMode');if(two&&mode===3)mode=0;
    const G=mode===1?150:GOAL,nP=mode===2?1:A.opt('hockeyPucks')===1?3:1,crazy=A.opt('hockeyRink')===1,WIN=mode===3?3:5,TIME=mode===3?90:120;
    let tourI=0,R=mode===3?TOUR[0]:two&&mode!==1?{name:'Player 2',look:A.P2LOOK,pace:1,react:.1}:RIVALS[Math.min(2,(A.S.stat.hockeyWins||0))];
    const pad=(o)=>Object.assign({x:W/2,y:0,vx:0,vy:0,cd:0,dashT:0,r:MR,charge:0,slap:0,think:0,tx:W/2,ty:0,frozen:0},o);
    const me=pad({name:two?'P1':'You',look:env.look,isMe:true,team:1,role:'fwd',ctrl:'me',acc:2600*st.speed,max:330*st.speed});
    const all=[me];let mate=null,foes=[];
    function mkFoe(Rv,role){return pad({name:Rv.name,look:Rv.look,team:-1,role,ctrl:two&&mode!==1?'p2':'ai',ai:Rv,acc:2600*Rv.pace,max:330*Rv.pace,r:Rv.r||MR})}
    if(mode===1){mate=pad({name:two?'P2':MATE.name,look:two?A.P2LOOK:MATE.look,team:1,role:'back',ctrl:two?'p2':'ai',ai:MATE,acc:2600*MATE.pace,max:330*MATE.pace});all.push(mate);
      foes=[mkFoe(RIVALS[1],'fwd'),mkFoe(MATE2,'back')]}else foes=[mkFoe(R,'fwd')];
    all.push(...foes);
    const pucks=[...Array(nP)].map(()=>({x:W/2,y:0,vx:0,vy:0,trail:[],stall:0}));
    let top=0,bot=0,mid=0,built=0,goals=[0,0],time=TIME,pre=1.6,done=false,parts=[],pops=[],flash=0,lamp=[0,0],shake=0,banner=null;
    let so={shooter:'me',n:[0,0],t:0,live:false,round:0,res:[[],[]]},crowdSeed=[...Array(90)].map((_,i)=>({c:['#c8553d','#ffc93c','#5b7fd1','#7b9e62','#e9dcc0','#8a5ac8'][i%6],ph:Math.random()*6}));
    const bumper={x:W/2,y:0,r:22},snow=[],cracks=[];
    function build(){top=50;bot=env.viewH-30;mid=(top+bot)/2;built=env.viewH;bumper.y=mid;
      snow.length=0;cracks.length=0;if(crazy){snow.push({x:W*.22,y:mid-(mid-top)*.45,rx:42,ry:22},{x:W*.78,y:mid+(bot-mid)*.45,rx:42,ry:22});
        cracks.push({x1:W*.6,y1:top+60,x2:W*.85,y2:mid-50},{x1:W*.15,y1:mid+50,x2:W*.42,y2:bot-70})}
      reset(1)}
    function reset(who){for(const m of all){m.vx=m.vy=0;m.charge=0}me.x=mode===1?W*.35:W/2;me.y=bot-50;if(mate){mate.x=W*.65;mate.y=bot-40;}
      foes.forEach((f,i)=>{f.x=foes.length>1?(i?W*.35:W*.65):W/2;f.y=top+50});
      pucks.forEach((p,i)=>{p.x=W/2+(i-(nP-1)/2)*70;p.y=who>0?mid+40:mid-40;p.vx=p.vy=0;p.trail=[]});
      if(crazy)pucks.forEach(p=>{if(Math.abs(p.x-W/2)<40)p.y=who>0?mid+50:mid-50});
      if(mode===2)setupShot()}
    build();
    const PW=A.makePowers(env,{me,rivals:foes,pos:e=>({x:e.x,y:e.y+10}),cpuWants:()=>goals[0]>=goals[1]});
    // ---------- shootout ----------
    function setupShot(){const P=pucks[0],f=foes[0];so.t=0;so.live=true;so.aim=W/2+(Math.random()<.5?-1:1)*A.rnd(G*.25,G*.44);so.dashed=false;so.crossed=false;
      if(so.shooter==='me'){P.x=W/2;P.y=mid+60;me.x=W/2;me.y=bot-60;f.x=W/2;f.y=top+30}else{P.x=W/2+A.rnd(-60,60);P.y=mid-60;f.x=W/2;f.y=top+40;me.x=W/2;me.y=bot-30}
      P.vx=P.vy=0;P.trail=[];banner={t:0,txt:so.shooter==='me'?'Your shot!':'You are the goalie!'}}
    function shotDone(goal){if(!so.live)return;so.live=false;const side=so.shooter==='me'?0:1;so.res[side].push(goal?1:0);if(goal)goals[side]++;
      pops.push({x:W/2,y:mid,t:0,txt:goal?(side===0?'G!':R.name+' scores'):(side===0?'Saved!':'Great save!')});if(goal){flash=1;lamp[side===0?0:1]=2;A.sfx&&A.sfx('boom')}else A.sfx&&A.sfx(side===1?'coin':'hit');
      so.wait=1.3}
    function nextShot(){const a=so.res[0].length,b=so.res[1].length;
      if(a===b){const rem=Math.max(0,5-a);if(a>=5&&goals[0]!==goals[1])return end();if(a>=5+3)return end();if(a<5&&(goals[0]>goals[1]+rem||goals[1]>goals[0]+rem))return end()}
      so.shooter=so.shooter==='me'?'cpu':'me';setupShot()}
    // ---------- results ----------
    function end(){done=true;const won=goals[0]>goals[1],tie=goals[0]===goals[1],place=won?1:2;
      if(two&&mode!==1){env.finish({place:0,score:0,big:goals[0]+' : '+goals[1],title:won?'Player 1 wins!':tie?'A draw':'Player 2 wins!',lines:['Hockey on one screen'],gold:0,delay:1000});return}
      if(mode===3){if(won&&tourI<3){tourI++;R=TOUR[tourI];const f=foes[0];Object.assign(f,{name:R.name,look:R.look,ai:R,acc:2600*R.pace,max:330*R.pace,r:R.r||MR});goals=[0,0];time=TIME;done=false;pre=2.2;reset(1);
          banner={t:-1.2,txt:'Round '+(tourI+1)+': '+R.name+' ('+R.style+')'};A.sfx&&A.sfx('level');return}
        env.finish({place:won?1:2,cup:won,score:won?4:tourI,noBest:true,big:won?'🏆 Champion!':'Round '+(tourI+1),title:won?'You won the Lobster Cup!':'Knocked out by '+R.name,lines:[won?'You beat all four rivals':'Beat '+tourI+' of 4 rivals'],gold:won?150:tourI*25,delay:1000});return}
      if(mode===0&&won)A.S.stat.hockeyWins=(A.S.stat.hockeyWins||0)+1;
      const vs=mode===1?'Marlo and Bo':R.name;
      env.finish({place,score:goals[0],big:goals[0]+' : '+goals[1],title:won?'You beat '+vs+'!':tie?'A draw':vs+(mode===1?' win':' wins'),
        lines:[mode===2?'Goalie shootout':mode===1?'2 vs 2 with '+(mate.name):won&&R!==RIVALS[2]?'Next time your rival will be tougher':'Rival: '+R.name],gold:goals[0]*12+(won?40:0),delay:1000})}
    function scored(side,P){if(mode===2){shotDone(side===(so.shooter==='me'?0:1));return}
      goals[side]++;flash=1;lamp[side]=2;shake=.3;pops.push({x:W/2,y:mid,t:0,txt:two&&mode!==1?(side===0?'Player 1 scores!':'Player 2 scores!'):side===0?'G!':(mode===1?'They score':R.name+' scores')});A.puff(parts,P.x,P.y,26,side===0?'#ffc93c':'#c8553d',220);A.sfx&&A.sfx('boom');
      if(goals[side]>=WIN)end();else reset(side===0?-1:1)}
    // ---------- movement ----------
    function bounds(m){if(mode===2){if(m.team===1)return so.shooter==='me'?[mid+m.r,bot-m.r]:[bot-110,bot-m.r];return so.shooter==='me'?[top+m.r,top+110]:[top+m.r,mid-m.r]}
      return m.team===1?[mid+m.r,bot-m.r]:[top+m.r,mid-m.r]}
    function inSnow(x,y){return snow.some(s=>((x-s.x)/s.rx)**2+((y-s.y)/s.ry)**2<1)}
    function move(m,ix,iy,dt){const f=PW.factor(m);const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}const [lo,hi]=bounds(m),slow=inSnow(m.x,m.y)?.6:1;
      m.vx+=ix*m.acc*f*dt;m.vy+=iy*m.acc*f*dt;const sp=Math.hypot(m.vx,m.vy),cap=(mode===2&&m.gk&&m.ctrl==='ai'?.5:1)*m.max*slow*(m.dashT>0?2.2*(1+m.slap):1)*Math.max(.01,Math.abs(f));if(sp>cap){m.vx*=cap/sp;m.vy*=cap/sp}
      if(!ix)m.vx*=Math.exp(-10*dt);if(!iy)m.vy*=Math.exp(-10*dt);
      m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.x<m.r){m.x=m.r;m.vx=0}if(m.x>W-m.r){m.x=W-m.r;m.vx=0}if(m.y<lo){m.y=lo;m.vy=0}if(m.y>hi){m.y=hi;m.vy=0}
      if(crazy){const dx=m.x-bumper.x,dy=m.y-bumper.y,d=Math.hypot(dx,dy);if(d<bumper.r+m.r&&d>0){m.x=bumper.x+dx/d*(bumper.r+m.r);m.y=bumper.y+dy/d*(bumper.r+m.r)}}
      m.cd-=dt;m.dashT-=dt;if(m.dashT<=0)m.slap=0}
    function dash(m,ix,iy,power){const l=Math.hypot(ix,iy)||1;m.slap=power||0;m.vx=ix/l*m.max*2.2*(1+m.slap);m.vy=iy/l*m.max*2.2*(1+m.slap);m.dashT=.18+m.slap*.1;m.cd=.8;
      if(m.slap>.3){A.puff(parts,m.x,m.y,12,'#ffffff',160);pops.push({x:m.x,y:m.y-30,t:.5,txt:'Slap shot!',small:true});A.sfx&&A.sfx('boom')}}
    function hit(m,P){const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy);if(d>=m.r+PR||d===0)return false;const nx=dx/d,ny=dy/d;P.x=m.x+nx*(m.r+PR);P.y=m.y+ny*(m.r+PR);
      const rv=(P.vx-m.vx)*nx+(P.vy-m.vy)*ny;if(rv<0){P.vx-=1.9*rv*nx;P.vy-=1.9*rv*ny}
      // pinned against the boards: keep the puck in and squirt it sideways along the wall
      const inGoal=Math.abs(P.x-W/2)<G/2;let pin=false;
      if(P.x<PR){P.x=PR;P.vx=Math.abs(P.vx);P.vy+=(P.vy>=0?1:-1)*220;pin=true}if(P.x>W-PR){P.x=W-PR;P.vx=-Math.abs(P.vx);P.vy+=(P.vy>=0?1:-1)*220;pin=true}
      if(!inGoal&&P.y<top+PR){P.y=top+PR;P.vy=Math.abs(P.vy);P.vx+=(P.x<W/2?1:-1)*220;pin=true}if(!inGoal&&P.y>bot-PR){P.y=bot-PR;P.vy=-Math.abs(P.vy);P.vx+=(P.x<W/2?1:-1)*220;pin=true}
      if(pin){m.x=P.x-nx*(m.r+PR+1);m.y=P.y-ny*(m.r+PR+1);m.vx*=-.3;m.vy*=-.3}
      const capv=m.slap>.3?1150:820,s=Math.hypot(P.vx,P.vy);if(s>capv){P.vx*=capv/s;P.vy*=capv/s}
      A.puff(parts,P.x-nx*PR,P.y-ny*PR,m.slap>.3?10:3,'#fff',m.slap>.3?160:60);if(m.slap>.3)shake=.2;return true}
    // ---------- AI ----------
    const flip=(m,y)=>m.team===-1?y:top+bot-y;
    function think(m){const Rv=m.ai;
      if(mode===2){const P=pucks[0];
        if(m.team===-1&&so.shooter==='me'||m.team===1&&so.shooter!=='me'){m.gk=true;m.tx=A.clamp(P.x+P.vx*.08,W/2-G/2+10,W/2+G/2-10)+A.rnd(-1,1)*Rv.react*90;m.ty=flip(m,top+40);return}
        m.gk=false;
        const ay=flip(m,bot),ux=so.aim-P.x,uy=ay-P.y,ul=Math.hypot(ux,uy)||1;m.tx=P.x-ux/ul*34;m.ty=P.y-uy/ul*34;m.shootDir=[ux,uy];return}
      // pick a puck: closest one in my half, else closest
      let best=null,bd=1e9;for(const P of pucks){const own=flip(m,P.y)<mid+20,d=Math.hypot(P.x-m.x,P.y-m.y)+(own?0:300);if(d<bd){bd=d;best=P}}const P=best;m.tgt=P;
      const px=P.x,py=flip(m,P.y),my=flip(m,m.y),back=m.role==='back'||Rv.wall;
      let tx,ty;
      if(py<(back?top+150:mid+20)){const ax=px+(W/2-px)*.15;if(my<py-m.r-4&&Math.abs(m.x-ax)<26){tx=px;ty=py+20}else{tx=ax;ty=Math.max(top+m.r,py-40)}}
      else{tx=W/2+(px-W/2)*(back?.5:.6);ty=back?top+(Rv.wall?40:50):(mode===1?mid-70:top+55)}
      if(Rv.trick)tx+=Math.sin(performance.now()/300+m.x)*30;
      m.tx=tx;m.ty=flip(m,ty)}
    function ai(m,dt){if(m.frozen>0)return[0,0];m.think-=dt;if(m.think<=0){m.think=m.ai.react;think(m)}
      let cx=0,cy=0;const dx=m.tx-m.x,dy=m.ty-m.y,d=Math.hypot(dx,dy);if(d>4){cx=dx/d;cy=dy/d}
      if(mode===2){const shooting=m.team===-1&&so.shooter!=='me'||m.team===1&&so.shooter==='me';if(shooting&&!so.dashed&&d<10&&m.cd<=0&&so.t>.6){so.dashed=true;dash(m,m.shootDir[0],m.shootDir[1],Math.random()<.5?.4:0)}return[cx,cy]}
      const P=m.tgt;if(P&&m.cd<=0){const ahead=flip(m,P.y)>flip(m,m.y);if(flip(m,P.y)<mid&&Math.hypot(P.x-m.x,P.y-m.y)<60+m.r&&ahead&&Math.random()<dt*(m.ai.trick?6:3))dash(m,P.x-m.x,P.y-m.y,m.ai.trick&&Math.random()<.4?.5:0)}
      return[cx,cy]}
    function human(m,keys,press,held,dt,dir){const ix=(keys.right?1:0)-(keys.left?1:0),iy=(keys.down?1:0)-(keys.up?1:0);if(ix||iy){dir[0]=ix;dir[1]=iy}
      if(m.frozen>0)return[0,0];
      if(held){m.charge=Math.min(1,m.charge+dt*1.4)}else if(m.charge>0){if(m.cd<=0)dash(m,dir[0],dir[1],m.charge>.35?Math.min(.8,m.charge*.8):0);m.charge=0}
      return[ix,iy]}
    const d1=[0,-1],d2=[0,1];let lastFlash=0;
    return{
      // online: y is sent as a fraction of the rink so different screens line up
      netGet(){const fy=y=>(y-top)/(bot-top);return{a:A.netPack(all,fy,['ai','look','name','isMe','ctrl']),p:A.netPack(pucks.map(P=>Object.assign({},P,{trail:undefined})),fy),goals,time,pre,flash,lamp,shake,banner,so:A.netPack(so),pops:A.netPack(pops,fy),mode,tourI}},
      netSet(s){if(Math.abs(env.viewH-built)>2)build();const uy=f=>top+f*(bot-top),g0=goals[0]+goals[1];A.netUnpack(all,s.a,uy);
        s.p.forEach((d,i)=>{const P=pucks[i];if(!P)return;A.netUnpack(P,d,uy);P.trail.push([P.x,P.y]);if(P.trail.length>10)P.trail.shift()});
        goals=s.goals;time=s.time;pre=s.pre;flash=s.flash;lamp=s.lamp;shake=s.shake;banner=s.banner;A.netUnpack(so,s.so);pops=A.netUnpack([],s.pops,uy);mode=s.mode;tourI=s.tourI;if(goals[0]+goals[1]>g0)A.sfx('win')},
      netTick(dt){parts=A.stepParts(parts,dt,300)},
      get dbg(){return{me,mate,foes,pucks,P:pucks[0],goals,so,get mode(){return mode},get tourI(){return tourI},get done(){return done}}},
      update(dt){
        parts=A.stepParts(parts,dt,0);pops=pops.filter(p=>(p.t+=dt)<1.2);flash=Math.max(0,flash-dt*2);lamp=lamp.map(l=>Math.max(0,l-dt));shake=Math.max(0,shake-dt);if(banner&&(banner.t+=dt)>1.8)banner=null;
        if(pre>0){if(Math.abs(env.viewH-built)>2)build();pre-=dt;env.pressed();env.pressed2&&env.pressed2();return}
        if(done){env.pressed();return}
        env.pressed();env.pressed2&&env.pressed2();
        if(mode!==2){time-=dt;if(time<=0){time=0;end();return}}
        PW.update(dt,true);
        if(mode===2){if(!so.live){so.wait-=dt;for(const m of all){m.vx*=.8;m.vy*=.8}if(so.wait<=0)nextShot();return}so.t+=dt}
        for(const m of all){let mv;
          if(m.ctrl==='me')mv=human(m,env.keys,null,env.keys.jump,dt,d1);
          else if(m.ctrl==='p2')mv=human(m,env.keys2,null,env.keys2.jump,dt,d2);
          else mv=ai(m,dt);
          move(m,mv[0],mv[1],dt)}
        // same-team paddles push apart
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(a.team!==b.team)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),mn=a.r+b.r;if(d>0&&d<mn){const o=(mn-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o}}
        // pucks
        for(const P of pucks){const steps=3;
          for(let s=0;s<steps;s++){const h=dt/steps;const ox=P.x,oy=P.y;P.x+=P.vx*h;P.y+=P.vy*h;
            if(P.x<PR){P.x=PR;P.vx=Math.abs(P.vx)*.9}if(P.x>W-PR){P.x=W-PR;P.vx=-Math.abs(P.vx)*.9}
            const inGoal=Math.abs(P.x-W/2)<G/2;
            if(P.y<top+PR){if(inGoal){if(P.y<top-PR){scored(0,P);return}}else{P.y=top+PR;P.vy=Math.abs(P.vy)*.9}}
            if(P.y>bot-PR){if(inGoal){if(P.y>bot+PR){scored(1,P);return}}else{P.y=bot-PR;P.vy=-Math.abs(P.vy)*.9}}
            if(crazy){const dx=P.x-bumper.x,dy=P.y-bumper.y,d=Math.hypot(dx,dy);if(d<bumper.r+PR&&d>0){const nx=dx/d,ny=dy/d;P.x=bumper.x+nx*(bumper.r+PR);P.y=bumper.y+ny*(bumper.r+PR);const rv=P.vx*nx+P.vy*ny;if(rv<0){P.vx-=2*rv*nx;P.vy-=2*rv*ny;P.vx*=1.15;P.vy*=1.15;bumper.hit=.3;A.sfx&&A.sfx('stomp')}}
              for(const c of cracks){const s1=(ox-c.x1)*(c.y2-c.y1)-(oy-c.y1)*(c.x2-c.x1),s2=(P.x-c.x1)*(c.y2-c.y1)-(P.y-c.y1)*(c.x2-c.x1);const tx=Math.min(c.x1,c.x2)-4,tx2=Math.max(c.x1,c.x2)+4;
                if(s1*s2<0&&P.x>tx&&P.x<tx2){const a=A.rnd(-.5,.5),vx=P.vx,vy=P.vy;P.vx=vx*Math.cos(a)-vy*Math.sin(a);P.vy=vx*Math.sin(a)+vy*Math.cos(a);A.puff(parts,P.x,P.y,5,'#bfe9ee',80)}}}
            for(const m of all)hit(m,P)}
          const fr=crazy&&inSnow(P.x,P.y)?3:.35;P.vx*=Math.exp(-fr*dt);P.vy*=Math.exp(-fr*dt);
          P.trail.push([P.x,P.y]);if(P.trail.length>10)P.trail.shift();
          if(mode===2){const sideMine=so.shooter==='me';if(sideMine?P.y<mid:P.y>mid)so.crossed=true;
            if(so.t>4.5||so.crossed&&(sideMine?P.vy>0&&P.y<mid:P.vy<0&&P.y>mid)||so.t>1.5&&Math.hypot(P.vx,P.vy)<25&&(so.crossed||so.t>3.5))shotDone(false);continue}
          if(Math.hypot(P.vx,P.vy)<60){P.stall+=dt;if(P.stall>1.5){P.stall=0;P.vx=(Math.random()<.5?-1:1)*A.rnd(220,320);P.vy=A.rnd(-80,80);A.puff(parts,P.x,P.y,8,'#bfe9ee',100)}}else P.stall=0}
        if(bumper.hit)bumper.hit=Math.max(0,bumper.hit-dt);
      },
      hud(){if(mode===2)return[['you',String(goals[0])],[R.name.toLowerCase(),String(goals[1])],['shot',String(Math.min(so.res[0].length+(so.shooter==='me'?1:0),99))]];
        if(mode===3)return[['you',String(goals[0])],[R.name.toLowerCase(),String(goals[1])],['round',(tourI+1)+'/4']];
        return[[two&&mode!==1?'P1':'you',String(goals[0])],[two&&mode!==1?'P2':mode===1?'them':R.name.toLowerCase(),String(goals[1])],['time',Math.ceil(time)+'s']]},
      draw(ctx,vh){const t=performance.now()/1000,sx=shake>0?Math.sin(t*90)*3:0;ctx.save();ctx.translate(sx,0);
        // arena and crowd
        ctx.fillStyle='#1d2b4a';ctx.fillRect(-4,0,W+8,vh);
        const crowd=(y0,h)=>{for(let row=0;row<3;row++)for(let i=0;i<15;i++){const c=crowdSeed[(row*15+i)%90],x=i*(W/14)+(row%2?14:0),y=y0+row*(h/3)+h/6+Math.abs(Math.sin(t*(flash>0?9:2)+c.ph))*(flash>0?4:1.5);
          ctx.fillStyle=A.shade(c.c,-.2);ctx.beginPath();ctx.ellipse(x,y+6,8,6,0,0,7);ctx.fill();ctx.fillStyle='#f2c9a0';ctx.beginPath();ctx.arc(x,y-2,4.5,0,7);ctx.fill()}};
        crowd(0,top-10);crowd(bot+8,vh-bot-6);
        // boards
        ctx.fillStyle='#f4f8fa';ctx.fillRect(0,top-10,W,10);ctx.fillRect(0,bot,W,10);ctx.fillStyle='#ffc93c';ctx.fillRect(0,top-3,W,3);ctx.fillRect(0,bot,W,3);
        // ice
        const ice=ctx.createLinearGradient(0,top,0,bot);ice.addColorStop(0,'#eaf8fb');ice.addColorStop(.5,'#f7fdff');ice.addColorStop(1,'#dff2f7');ctx.fillStyle=ice;ctx.fillRect(0,top,W,bot-top);
        ctx.save();ctx.beginPath();ctx.rect(0,top,W,bot-top);ctx.clip();ctx.fillStyle='#ffffff88';for(let i=0;i<4;i++){ctx.beginPath();const x=((i*140+t*8)%(W+200))-100;ctx.moveTo(x,top);ctx.lineTo(x+40,top);ctx.lineTo(x-60,bot);ctx.lineTo(x-100,bot);ctx.fill()}
        ctx.strokeStyle='#b8d8e055';ctx.lineWidth=1;for(let i=0;i<26;i++){const x=(i*97)%W,y=top+((i*61)%(bot-top));ctx.beginPath();ctx.arc(x,y,20+(i%5)*8,i,i+.8);ctx.stroke()}ctx.restore();
        // lines and logo
        ctx.strokeStyle='#c8553d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,mid);ctx.lineTo(W,mid);ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.arc(W/2,mid,40,0,7);ctx.stroke();
        ctx.strokeStyle='#5b7fd1';ctx.lineWidth=4;for(const y of[mid-(mid-top)*.42,mid+(bot-mid)*.42]){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
        ctx.strokeStyle='#c8553d88';ctx.lineWidth=2;for(const [fx,fy] of[[W*.25,top+(mid-top)*.4],[W*.75,top+(mid-top)*.4],[W*.25,bot-(bot-mid)*.4],[W*.75,bot-(bot-mid)*.4]]){ctx.beginPath();ctx.arc(fx,fy,26,0,7);ctx.stroke();ctx.fillStyle='#c8553d';ctx.beginPath();ctx.arc(fx,fy,3,0,7);ctx.fill()}
        ctx.save();ctx.globalAlpha=.16;ctx.translate(W/2,mid);ctx.fillStyle='#c8553d';ctx.beginPath();ctx.ellipse(0,0,16,24,0,0,7);ctx.fill();for(const d of[-1,1]){ctx.beginPath();ctx.ellipse(d*22,-22,9,13,d*.5,0,7);ctx.fill()}ctx.font='400 14px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('LOBSTER',0,52);ctx.restore();
        // goal creases and nets
        ctx.fillStyle='#9fd3f066';for(const y of[top,bot]){ctx.beginPath();ctx.arc(W/2,y,G/2+14,y===top?0:Math.PI,y===top?Math.PI:Math.PI*2);ctx.fill()}
        ctx.strokeStyle='#c8553d';ctx.lineWidth=2;for(const y of[top,bot]){ctx.beginPath();ctx.arc(W/2,y,G/2+14,y===top?0:Math.PI,y===top?Math.PI:Math.PI*2);ctx.stroke()}
        for(const [y,dir,li] of[[top,-1,0],[bot,1,1]]){ctx.fillStyle='#ffffffcc';ctx.fillRect(W/2-G/2,dir<0?y-10:y,G,10);ctx.strokeStyle='#8a9aa6';ctx.lineWidth=1;for(let x=W/2-G/2;x<=W/2+G/2;x+=8){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+dir*10);ctx.stroke()}
          ctx.fillStyle='#c8553d';ctx.fillRect(W/2-G/2-4,dir<0?y-10:y,4,10);ctx.fillRect(W/2+G/2,dir<0?y-10:y,4,10);
          const on=lamp[li]>0&&Math.sin(t*20)>0;ctx.fillStyle=on?'#ff3b3b':'#5a2a2a';ctx.beginPath();ctx.arc(W/2+G/2+18,dir<0?y-14:y+14,6,0,7);ctx.fill();if(on){ctx.fillStyle='#ff3b3b55';ctx.beginPath();ctx.arc(W/2+G/2+18,dir<0?y-14:y+14,16,0,7);ctx.fill()}}
        // crazy rink bits
        if(crazy){for(const s of snow){ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(s.x,s.y,s.rx,s.ry,0,0,7);ctx.fill();ctx.fillStyle='#dceef5';ctx.beginPath();ctx.ellipse(s.x+6,s.y+5,s.rx*.7,s.ry*.5,0,0,7);ctx.fill()}
          ctx.strokeStyle='#5a7a8a';ctx.lineWidth=2;for(const c of cracks){ctx.beginPath();ctx.moveTo(c.x1,c.y1);const n=5;for(let i=1;i<=n;i++){const k=i/n;ctx.lineTo(c.x1+(c.x2-c.x1)*k+(i<n?(i%2?6:-6):0),c.y1+(c.y2-c.y1)*k)}ctx.stroke()}
          const bh=bumper.hit||0;ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(bumper.x,bumper.y,bumper.r+bh*12,0,7);ctx.fill();ctx.fillStyle='#c8553d';ctx.beginPath();ctx.arc(bumper.x,bumper.y,bumper.r*.6,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(bumper.x-5,bumper.y-6,4,0,7);ctx.fill()}
        if(flash>0){ctx.fillStyle=`rgba(255,201,60,${flash*.3})`;ctx.fillRect(0,0,W,vh)}
        // pucks with trails
        for(const P of pucks){P.trail.forEach(([x,y],i)=>{ctx.globalAlpha=i/P.trail.length*.35;ctx.fillStyle='#e8806a';ctx.beginPath();ctx.arc(x,y,PR*(.4+i/P.trail.length*.5),0,7);ctx.fill()});ctx.globalAlpha=1;
          ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(P.x,P.y+4,PR,PR*.5,0,0,7);ctx.fill();ctx.fillStyle='#c8553d';ctx.beginPath();ctx.arc(P.x,P.y,PR,0,7);ctx.fill();ctx.fillStyle='#e8806a';ctx.beginPath();ctx.arc(P.x-3,P.y-3,PR*.45,0,7);ctx.fill();ctx.strokeStyle='#8a2a1a';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(P.x,P.y,PR*.7,.3,2.2);ctx.stroke()}
        // paddles
        for(const m of[...all].sort((a,b)=>a.y-b.y)){const col=m.isMe?(env.look.body||'#ffc93c'):m.look.body;ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(m.x,m.y+5,m.r,m.r*.5,0,0,7);ctx.fill();
          ctx.fillStyle=A.shade(col,-.3);ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,7);ctx.fill();const g=ctx.createRadialGradient(m.x-m.r*.4,m.y-m.r*.5,2,m.x,m.y-2,m.r);g.addColorStop(0,A.shade(col,.4));g.addColorStop(1,col);ctx.fillStyle=g;ctx.beginPath();ctx.arc(m.x,m.y-2,m.r-4,0,7);ctx.fill();
          if(m.charge>0){ctx.strokeStyle=m.charge>.35?'#ff6a3c':'#ffffffaa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,m.r+5,-Math.PI/2,-Math.PI/2+m.charge*6.28);ctx.stroke()}
          ctx.save();ctx.translate(m.x,m.y-4);ctx.scale(m.r/MR*.6,m.r/MR*.6);A.drawAvatar(ctx,m.look,1,0,false);ctx.restore();
          if(mode===1||mode===3&&m.team===-1){ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3a';ctx.fillText(m.name,m.x,m.y+m.r+11)}}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,mid+8);
        ctx.textAlign='center';for(const p of pops){ctx.font=p.small?'400 18px "Lilita One",sans-serif':'400 30px "Lilita One",sans-serif';ctx.globalAlpha=Math.max(0,1-p.t/1.2);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle='#ffc93c';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        ctx.font='400 40px "Lilita One",sans-serif';ctx.fillStyle='#0e2f3a22';ctx.fillText(goals[1],W/2,mid-50);ctx.fillText(goals[0],W/2,mid+80);
        if(mode===2){const dots=(arr,y)=>{for(let i=0;i<Math.max(5,arr.length);i++){ctx.fillStyle=i<arr.length?(arr[i]?'#5aa65a':'#c8553d'):'#ffffff44';ctx.beginPath();ctx.arc(W-14-i*14,y,5,0,7);ctx.fill()}};dots(so.res[1],top+10);dots(so.res[0],bot-10)}
        if(banner&&banner.t>0){ctx.globalAlpha=Math.min(1,banner.t*4,(1.8-banner.t)*3);ctx.fillStyle='#0e2f3add';ctx.beginPath();ctx.roundRect(W/2-150,vh*.42,300,42,14);ctx.fill();ctx.fillStyle='#ffe48a';ctx.font='400 20px "Lilita One",sans-serif';ctx.fillText(banner.txt,W/2,vh*.42+28);ctx.globalAlpha=1}
        if(pre>0&&!banner){ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText('Face off!',W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText('Face off!',W/2,vh*.4)}
        ctx.restore()}
    };
  }
});
})();
