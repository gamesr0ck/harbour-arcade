// Crab Soccer: one on one beach football against a CPU. Most goals in 90 seconds wins.
(()=>{
const A=Arcade,W=A.W,BR=9,PR=14,GOAL=110,TIME=90;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.62,react:.3},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.74,react:.2},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.88,react:.12}];
A.register({
  id:'soccer',name:'Crab Soccer',tag:'Beach football, one on one. Kick the ball past the CPU keeper.',
  blurb:'Dribble the ball up the beach and kick it into the goal at the top. Your rival defends the top goal and attacks yours. Most goals after 90 seconds wins. Each win brings a tougher rival.',
  how:['Run with the arrow keys or WASD','Kick with Space (kicks the way you are running)','Run into the ball to dribble it','Power-ups and automatic upgrades work here'],
  pad:['left','up','down','right','jump'],jumpLabel:'Kick',topdown:true,powers:true,twoP:true,fmt:s=>s+(s===1?' goal':' goals'),
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(4,4,w-8,h-8);c.beginPath();c.moveTo(4,h/2);c.lineTo(w-4,h/2);c.stroke();
    c.fillStyle='#fff';c.fillRect(w/2-22,0,44,5);c.fillRect(w/2-22,h-5,44,5);c.beginPath();c.arc(64,36,6,0,7);c.fill();c.fillStyle='#14303a';c.beginPath();c.arc(64,36,2,0,7);c.fill();
    c.save();c.translate(50,64);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(80,26);A.drawAvatar(c,RIVALS[1].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats,two=env.two,R=two?{name:'Player 2',look:A.P2LOOK,pace:1,react:.1}:RIVALS[Math.min(2,A.S.stat.soccerWins||0)];
    const me={name:two?'P1':'You',look:env.look,x:0,y:0,vx:0,vy:0,isMe:true,face:1,cd:0,max:170*st.speed,kick:430*Math.sqrt(st.jump)};
    const cpu={name:R.name,look:R.look,x:0,y:0,vx:0,vy:0,face:-1,cd:0,max:170*R.pace,kick:two?430:400,think:0,tx:0,ty:0};
    const B={x:W/2,y:0,vx:0,vy:0,z:0,vz:0};
    let top=0,bot=0,mid=0,built=0,goals=[0,0],time=TIME,pre=1.6,done=false,parts=[],pops=[],flash=0,stall=0;
    function build(){top=40;bot=env.viewH-24;mid=(top+bot)/2;built=env.viewH;reset()}
    function reset(){me.x=W/2;me.y=mid+90;cpu.x=W/2;cpu.y=mid-90;me.vx=me.vy=cpu.vx=cpu.vy=0;B.x=W/2;B.y=mid;B.vx=B.vy=0;B.z=0}
    build();
    const PW=A.makePowers(env,{me,rivals:[cpu],pos:e=>({x:e.x,y:e.y}),cpuWants:()=>goals[0]>=goals[1]});
    function end(){done=true;const won=goals[0]>goals[1],place=won?1:2;if(two){env.finish({place:0,score:0,big:goals[0]+' : '+goals[1],title:won?'Player 1 wins!':goals[0]===goals[1]?'A draw':'Player 2 wins!',lines:['Football on one screen'],gold:0,delay:1000});return}if(won)A.S.stat.soccerWins=(A.S.stat.soccerWins||0)+1;
      env.finish({place,score:goals[0],big:goals[0]+' : '+goals[1],title:won?'Champion of the beach!':goals[0]===goals[1]?'A draw':R.name+' wins',lines:['Rival: '+R.name],gold:goals[0]*10+(won?40:goals[0]===goals[1]?15:0),delay:1000})}
    function scored(side){goals[side]++;flash=1;pops.push({x:W/2,y:mid,t:0,txt:two?(side===0?'Player 1 scores!':'Player 2 scores!'):side===0?'GOAL!':R.name+' scores'});A.puff(parts,B.x,B.y,26,side===0?'#ffc93c':'#c8553d',220);reset()}
    function kickBall(p,dx,dy){const l=Math.hypot(dx,dy)||1;B.vx=dx/l*p.kick;B.vy=dy/l*p.kick;B.vz=120;p.cd=.4;A.puff(parts,B.x,B.y,6,'#fff',90)}
    function drive(p,ix,iy,dt){const f=PW.factor(p),l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}
      p.vx+=(ix*p.max*f-p.vx)*Math.min(1,9*dt);p.vy+=(iy*p.max*f-p.vy)*Math.min(1,9*dt);if(Math.abs(ix)>.2)p.face=Math.sign(ix);
      p.x=A.clamp(p.x+p.vx*dt,PR,W-PR);p.y=A.clamp(p.y+p.vy*dt,top+PR,bot);p.cd-=dt}
    function touch(p){const dx=B.x-p.x,dy=B.y-(p.y-6),d=Math.hypot(dx,dy);if(d<PR+BR&&d>0&&B.z<14){const nx=dx/d,ny=dy/d;B.x=p.x+nx*(PR+BR);B.y=p.y-6+ny*(PR+BR);
      const rv=(B.vx-p.vx)*nx+(B.vy-p.vy)*ny;if(rv<0){B.vx-=1.3*rv*nx;B.vy-=1.3*rv*ny}}}
    let dirX=0,dirY=-1,dirX2=0,dirY2=1;
    return{
      get dbg(){return{me,cpu,B,goals}},
      update(dt){
        parts=A.stepParts(parts,dt,0);pops=pops.filter(p=>(p.t+=dt)<1.2);flash=Math.max(0,flash-dt*2);
        if(pre>0){if(Math.abs(env.viewH-built)>2)build();pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        time-=dt;PW.update(dt,true);if(time<=0){time=0;end();return}
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy){dirX=ix;dirY=iy}
        if(me.frozen>0)drive(me,0,0,dt);else drive(me,ix,iy,dt);
        if(env.pressed()&&me.cd<=0&&me.frozen<=0&&Math.hypot(B.x-me.x,B.y-me.y+6)<PR+BR+12)kickBall(me,dirX||0,dirY||-1);
        if(two){const k2=env.keys2,jx=(k2.right?1:0)-(k2.left?1:0),jy=(k2.down?1:0)-(k2.up?1:0);if(jx||jy){dirX2=jx;dirY2=jy}drive(cpu,cpu.frozen>0?0:jx,cpu.frozen>0?0:jy,dt);
          if(env.pressed2()&&cpu.cd<=0&&cpu.frozen<=0&&Math.hypot(B.x-cpu.x,B.y-cpu.y+6)<PR+BR+12)kickBall(cpu,dirX2||0,dirY2||1)}
        else{cpu.think-=dt;if(cpu.think<=0){cpu.think=R.react;const gx=W/2,gy=bot+20;// cpu attacks the bottom goal
          const ax=B.x-(gx-B.x)*.12,ay=B.y-22;if(cpu.y<B.y-8&&Math.abs(cpu.x-B.x)<24){cpu.tx=B.x;cpu.ty=B.y+10}else{cpu.tx=ax;cpu.ty=ay}
          if(B.y<mid-60&&me.y<B.y){cpu.tx=(B.x+W/2)/2;cpu.ty=top+40}}
        if(cpu.frozen>0)drive(cpu,0,0,dt);else{const dx=cpu.tx-cpu.x,dy=cpu.ty-cpu.y,d=Math.hypot(dx,dy);drive(cpu,d>4?dx/d:0,d>4?dy/d:0,dt);
          if(cpu.cd<=0&&Math.hypot(B.x-cpu.x,B.y-cpu.y+6)<PR+BR+8&&B.y>cpu.y-4&&Math.random()<dt*4)kickBall(cpu,W/2+A.rnd(-40,40)-B.x,bot-B.y)}}
        const steps=3;for(let s=0;s<steps;s++){const h=dt/steps;B.x+=B.vx*h;B.y+=B.vy*h;
          if(B.x<BR){B.x=BR;B.vx=Math.abs(B.vx)*.7}if(B.x>W-BR){B.x=W-BR;B.vx=-Math.abs(B.vx)*.7}const inG=Math.abs(B.x-W/2)<GOAL/2;
          if(B.y<top+BR){if(inG){if(B.y<top-BR){scored(0);return}}else{B.y=top+BR;B.vy=Math.abs(B.vy)*.7}}
          if(B.y>bot-BR){if(inG){if(B.y>bot+BR){scored(1);return}}else{B.y=bot-BR;B.vy=-Math.abs(B.vy)*.7}}
          touch(me);touch(cpu)}
        B.vz-=600*dt;B.z=Math.max(0,B.z+B.vz*dt);if(B.z===0)B.vz=0;B.vx*=Math.exp(-1.4*dt);B.vy*=Math.exp(-1.4*dt);
        if(Math.hypot(B.vx,B.vy)<8&&Math.min(Math.hypot(B.x-me.x,B.y-me.y),Math.hypot(B.x-cpu.x,B.y-cpu.y))>60){stall+=dt;if(stall>3){stall=0;B.vx=A.rnd(-150,150);B.vy=A.rnd(-150,150)}}else stall=0;
      },
      hud(){return[[two?'P1':'you',String(goals[0])],[two?'P2':R.name.toLowerCase(),String(goals[1])],['time',Math.ceil(time)+'s']]},
      draw(ctx,vh){
        A.bgFill(ctx,'#2a8a96',W,vh);ctx.fillStyle='#e9cf98';ctx.fillRect(0,top,W,bot-top);A.tex(ctx,'sand',0,top,W,bot-top);
        ctx.fillStyle='#e0c28844';for(let i=0;i<30;i++)ctx.fillRect((i*71)%W,top+(i*53)%(bot-top),3,2);
        ctx.strokeStyle='#ffffffcc';ctx.lineWidth=2;ctx.strokeRect(2,top,W-4,bot-top);ctx.beginPath();ctx.moveTo(0,mid);ctx.lineTo(W,mid);ctx.stroke();ctx.beginPath();ctx.arc(W/2,mid,34,0,7);ctx.stroke();
        for(const y of[top,bot]){ctx.strokeRect(W/2-GOAL/2-20,y===top?top:bot-50,GOAL+40,50);ctx.fillStyle='#fff';ctx.fillRect(W/2-GOAL/2-4,y-4,4,8);ctx.fillRect(W/2+GOAL/2,y-4,4,8);ctx.fillStyle='#ffffff55';ctx.fillRect(W/2-GOAL/2,y===top?top-12:bot,GOAL,12)}
        if(flash>0){ctx.fillStyle=`rgba(255,201,60,${flash*.35})`;ctx.fillRect(0,0,W,vh)}
        const ents=[[me.y,()=>{ctx.save();ctx.translate(me.x,me.y);A.drawAvatar(ctx,me.look,me.face,0);ctx.restore()}],[cpu.y,()=>{ctx.save();ctx.translate(cpu.x,cpu.y);A.drawAvatar(ctx,cpu.look,cpu.face,0);ctx.restore()}],
          [B.y,()=>{ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(B.x,B.y+4,BR,BR*.45,0,0,7);ctx.fill();const y=B.y-B.z;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(B.x,y,BR,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(B.x,y,3,0,7);ctx.fill();for(let i=0;i<5;i++){const a=i*1.2566+performance.now()/300*Math.sign(B.vx||1);ctx.beginPath();ctx.arc(B.x+Math.cos(a)*7,y+Math.sin(a)*7,1.6,0,7);ctx.fill()}}]];
        ents.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,mid+8);
        ctx.textAlign='center';ctx.font='400 30px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.2);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle='#ffc93c';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText('Kick off!',W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText('Kick off!',W/2,vh*.4)}
      }
    };
  }
});
})();
