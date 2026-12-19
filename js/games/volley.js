// Beach Volley: one on one beach volleyball against a CPU. Bounce the ball off your head over the net. First to 7.
(()=>{
const A=Arcade,W=A.W,G=700,BR=13,WIN=7;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.7,err:30},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.82,err:20},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.95,err:12}];
A.register({
  id:'volley',name:'Beach Volley',tag:'Head the beach ball over the net. First to 7 points wins.',
  blurb:'One on one beach volleyball. Move under the ball and it bounces off your head; jump to smash it harder. If it lands on your side, your rival scores. First to 7 wins, and each win brings a tougher rival.',
  how:['Move with arrow keys or A and D','Jump with Space, W or Up to hit it harder','Where the ball hits your head decides where it goes','Power-ups and automatic upgrades work here'],
  pad:['left','right','jump'],powers:true,twoP:true,fmt:s=>s+(s===1?' point':' points'),
  thumb(c,w,h){c.fillStyle='#9ad0f0';c.fillRect(0,0,w,h);c.fillStyle='#e9cf98';c.fillRect(0,h-16,w,16);c.fillStyle='#f4f1e8';c.fillRect(w/2-2,h-50,4,34);c.strokeStyle='#f4f1e8';c.beginPath();c.moveTo(w/2,h-50);c.lineTo(w/2,h-36);c.stroke();
    c.fillStyle='#ffc93c';c.beginPath();c.arc(40,24,8,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(40,24);c.arc(40,24,8,-.5,.5);c.fill();
    c.save();c.translate(30,h-16);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(92,h-16);A.drawAvatar(c,RIVALS[1].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats,two=env.two,R=two?{name:'Player 2',look:A.P2LOOK,pace:1,err:0}:RIVALS[Math.min(2,A.S.stat.volleyWins||0)];
    const mk=(name,look,x,face)=>({name,look,x,y:0,vx:0,vy:0,ground:true,face,sq:0,mv:0,jv:0});
    const me=mk(two?'P1':'You',env.look,W*.25,1);me.isMe=true;me.mv=220*st.speed;me.jv=480*Math.sqrt(st.jump);
    const cpu=mk(R.name,R.look,W*.75,-1);cpu.mv=220*R.pace;cpu.jv=480*(two?Math.sqrt(st.jump):1);cpu.aimX=0;cpu.think=0;
    const B={x:0,y:0,vx:0,vy:0,rot:0,last:null,touches:0};
    let pts=[0,0],pre=1.6,done=false,parts=[],pops=[],wait=0,serveTo=0,t=0;
    const sand=()=>env.viewH-40,netTop=()=>sand()-80;
    function serve(side){B.x=side===0?W*.25:W*.75;B.y=sand()-260;B.vx=0;B.vy=0;B.last=null;wait=0}
    serve(0);for(const p of[me,cpu])p.y=sand();
    const PW=A.makePowers(env,{me,rivals:[cpu],pos:e=>({x:e.x,y:e.y}),cpuWants:()=>pts[0]>=pts[1]});
    function point(side){pts[side]++;pops.push({x:W/2,y:sand()-180,t:0,txt:two?(side===0?'Player 1 scores':'Player 2 scores'):side===0?'Point!':R.name+' scores'});A.puff(parts,B.x,sand(),18,'#e9cf98',150);
      if(pts[side]>=WIN){end();return}wait=1.2;serveTo=side===0?1:0}
    function end(){done=true;const won=pts[0]>pts[1];if(two){env.finish({place:0,score:0,big:pts[0]+' : '+pts[1],title:won?'Player 1 wins!':'Player 2 wins!',lines:['Volleyball on one screen'],gold:0,delay:1000});return}if(won)A.S.stat.volleyWins=(A.S.stat.volleyWins||0)+1;
      env.finish({place:won?1:2,score:pts[0],big:pts[0]+' : '+pts[1],title:won?'Beach champion!':R.name+' wins',lines:['Rival: '+R.name],gold:pts[0]*6+(won?40:0),delay:1000})}
    function head(p){const hx=p.x,hy=p.y-26,dx=B.x-hx,dy=B.y-hy,d=Math.hypot(dx,dy);
      if(d<BR+13&&B.vy>-60&&B.last!==p){const off=A.clamp(dx/(BR+13),-1,1),dir=p===me?1:-1;
        B.vx=off*140+dir*120+p.vx*.4;B.vy=-(430+(p.ground?0:Math.max(0,-p.vy)*.5));if(!p.ground)B.vx+=dir*80;
        B.x=hx+dx/d*(BR+14);B.y=hy+dy/d*(BR+14);B.last=p;A.puff(parts,B.x,B.y+BR,4,'#fff',70)}}
    return{
      get dbg(){return{me,cpu,B,pts}},
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.1);
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        PW.update(dt,true);const edge=env.pressed();
        if(wait>0){wait-=dt;if(wait<=0)serve(serveTo);}
        const k=env.keys;
        // cpu: predict where the ball comes down on its side
        cpu.think-=dt;if(cpu.think<=0){cpu.think=.12;let x=B.x,y=B.y,vx=B.vx,vy=B.vy;for(let i=0;i<200&&y<sand()-30;i++){vy+=G/60;x+=vx/60;y+=vy/60;if(x<BR||x>W-BR)vx=-vx}cpu.aimX=x+A.rnd(-R.err,R.err)+8}
        const ctl=[{p:me,dir:(k.right?1:0)-(k.left?1:0),jump:edge,lo:12,hi:W/2-14},{p:cpu,dir:0,jump:false,lo:W/2+14,hi:W-12}];
        if(two){const k2=env.keys2;ctl[1].dir=(k2.right?1:0)-(k2.left?1:0);ctl[1].jump=env.pressed2()}
        else if(cpu.frozen<=0&&wait<=0){const tx=B.x>W/2-20?cpu.aimX:W*.75,dx=tx-cpu.x;ctl[1].dir=Math.abs(dx)>6?Math.sign(dx):0;if(B.x>W/2&&B.y>netTop()-150&&B.y<netTop()-20&&Math.abs(B.x-cpu.x)<30&&cpu.ground&&Math.random()<.04)ctl[1].jump=true}
        for(const c of ctl){const p=c.p,f=PW.factor(p),can=p.frozen<=0;p.sq*=Math.pow(.001,dt);
          p.vx+=((can?c.dir*p.mv*f:0)-p.vx)*Math.min(1,14*dt);p.x=A.clamp(p.x+p.vx*dt,c.lo,c.hi);
          if(can&&c.jump&&p.ground){p.vy=-p.jv;p.ground=false;p.sq=-.2}
          if(!p.ground){p.vy+=1500*dt;p.y+=p.vy*dt;if(p.y>=sand()){p.y=sand();p.vy=0;p.ground=true;p.sq=.2}}}
        if(wait<=0){B.vy+=G*dt;B.x+=B.vx*dt;B.y+=B.vy*dt;B.rot+=B.vx*dt*.05;
          if(B.x<BR){B.x=BR;B.vx=Math.abs(B.vx)}if(B.x>W-BR){B.x=W-BR;B.vx=-Math.abs(B.vx)}
          // net
          if(Math.abs(B.x-W/2)<BR+3&&B.y>netTop()-BR){if(B.y<netTop()+4&&B.vy>0){B.vy=-Math.abs(B.vy)*.6}else{B.vx=(B.x<W/2?-1:1)*Math.max(60,Math.abs(B.vx)*.5);B.x=W/2+(B.x<W/2?-1:1)*(BR+4)}}
          head(me);head(cpu);if(B.last&&Math.abs(B.x-W/2)<20)B.last=null;
          if(B.y>sand()-BR){B.y=sand()-BR;point(B.x<W/2?1:0)}}
      },
      hud(){return two?[['P1',String(pts[0])],['P2',String(pts[1])]]:[['you',String(pts[0])],[R.name.toLowerCase(),String(pts[1])]]},
      draw(ctx,vh){
        const tt=performance.now()/1000,g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#7fc0ea');g.addColorStop(1,'#bfe9ee');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(W*.8,80,30,0,7);ctx.fill();ctx.fillStyle='#2a8a96';ctx.fillRect(0,sand()-50,W,14);
        ctx.fillStyle='#e9cf98';ctx.fillRect(0,sand(),W,vh);A.tex(ctx,'sand',0,sand(),W,vh);ctx.fillStyle='#e9cf98';ctx.fillRect(0,sand()-36,W,36);A.tex(ctx,'sand',0,sand()-36,W,36);
        ctx.fillStyle='#6b4a36';ctx.fillRect(W/2-2,netTop(),4,sand()-netTop());ctx.strokeStyle='#f4f1e8';ctx.lineWidth=1;for(let y=netTop();y<netTop()+40;y+=6){ctx.beginPath();ctx.moveTo(W/2-6,y);ctx.lineTo(W/2+6,y);ctx.stroke()}ctx.fillStyle='#f4f1e8';ctx.fillRect(W/2-7,netTop()-2,14,4);
        ctx.font='400 46px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3a22';ctx.fillText(pts[0],W*.25,140);ctx.fillText(pts[1],W*.75,140);
        for(const p of[me,cpu]){ctx.save();ctx.translate(p.x,p.y);A.drawAvatar(ctx,p.look,p.face,p.sq);ctx.restore()}
        if(wait<=0||Math.floor(t*6)%2){ctx.fillStyle='#00000020';ctx.beginPath();ctx.ellipse(B.x,sand()+2,BR*.9,3,0,0,7);ctx.fill();
          ctx.save();ctx.translate(B.x,B.y);ctx.rotate(B.rot);ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(0,0,BR,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,BR,-.5,.5);ctx.fill();ctx.fillStyle='#5b7fd1';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,BR,2.1,3.1);ctx.fill();ctx.restore()}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.font='400 28px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.1);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle='#ffc93c';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText('Serve!',W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText('Serve!',W/2,vh*.4)}
      }
    };
  }
});
})();
