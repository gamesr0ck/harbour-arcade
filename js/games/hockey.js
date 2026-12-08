// Lobster Hockey: table hockey on an ice rink against one CPU. First to 5 goals wins.
(()=>{
const A=Arcade,W=A.W,MR=20,PR=11,GOAL=120,WIN=5,TIME=120;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.6,react:.3},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.75,react:.2},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.92,react:.1}];
A.register({
  id:'hockey',name:'Lobster Hockey',tag:'Table hockey on the ice. Smack the lobster puck into the CPU goal.',
  blurb:'One on one against a CPU on a frozen pier. Steer your paddle with the arrows and hit the lobster-shell puck into the goal at the top. Your rival gets tougher every time you win. First to 5 goals wins.',
  how:['Move your paddle with arrow keys or WASD','Dash with Space or Shift for a power shot','You can only play in your own half','Power-ups work here: freeze the goalie!'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dash',topdown:true,powers:true,twoP:true,fmt:s=>s+(s===1?' goal':' goals'),
  thumb(c,w,h){c.fillStyle='#dff3f6';c.fillRect(0,0,w,h);c.strokeStyle='#c8553d';c.lineWidth=2;c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h/2);c.stroke();c.beginPath();c.arc(w/2,h/2,14,0,7);c.stroke();
    c.fillStyle='#14303a';c.fillRect(w/2-25,0,50,4);c.fillRect(w/2-25,h-4,50,4);c.fillStyle='#c8553d';c.beginPath();c.arc(70,40,7,0,7);c.fill();
    c.fillStyle=A.S.look.body||'#ffc93c';c.beginPath();c.arc(50,64,11,0,7);c.fill();c.fillStyle='#5b7fd1';c.beginPath();c.arc(64,16,11,0,7);c.fill()},
  create(env){A.tune(RIVALS);
    const st=env.stats,two=env.two,R=two?{name:'Player 2',look:A.P2LOOK,pace:1,react:.1}:RIVALS[Math.min(2,(A.S.stat.hockeyWins||0))];
    const me={name:two?'P1':'You',look:env.look,x:W/2,y:0,vx:0,vy:0,isMe:true,cd:0,dashT:0,acc:2600*st.speed,max:330*st.speed};
    const cpu={name:R.name,look:R.look,x:W/2,y:0,vx:0,vy:0,cd:0,dashT:0,acc:2600*R.pace,max:330*R.pace,think:0,tx:W/2,ty:0};
    const P={x:W/2,y:0,vx:0,vy:0};
    let top=0,bot=0,mid=0,built=0,goals=[0,0],time=TIME,pre=1.6,done=false,parts=[],pops=[],serve=0,flash=0,stall=0;
    function build(){top=36;bot=env.viewH-20;mid=(top+bot)/2;built=env.viewH;reset(1)}
    function reset(who){me.x=W/2;me.y=bot-50;cpu.x=W/2;cpu.y=top+50;me.vx=me.vy=cpu.vx=cpu.vy=0;P.x=W/2;P.y=who>0?mid+40:mid-40;P.vx=P.vy=0;serve=1}
    build();
    const PW=A.makePowers(env,{me,rivals:[cpu],pos:e=>({x:e.x,y:e.y+10}),cpuWants:()=>goals[0]>=goals[1]});
    function end(){done=true;const won=goals[0]>goals[1],place=won?1:2;if(two){env.finish({place:0,score:0,big:goals[0]+' : '+goals[1],title:won?'Player 1 wins!':goals[0]===goals[1]?'A draw':'Player 2 wins!',lines:['Hockey on one screen'],gold:0,delay:1000});return}if(won)A.S.stat.hockeyWins=(A.S.stat.hockeyWins||0)+1;
      env.finish({place,score:goals[0],big:goals[0]+' : '+goals[1],title:won?'You beat '+R.name+'!':goals[0]===goals[1]?'A draw':R.name+' wins',lines:[won&&R!==RIVALS[2]?'Next time your rival will be tougher':'Rival: '+R.name],gold:goals[0]*12+(won?40:0),delay:1000})}
    function scored(side){goals[side]++;flash=1;pops.push({x:W/2,y:mid,t:0,txt:two?(side===0?'Player 1 scores!':'Player 2 scores!'):side===0?'GOAL!':R.name+' scores'});A.puff(parts,P.x,P.y,26,side===0?'#ffc93c':'#c8553d',220);
      if(goals[side]>=WIN)end();else reset(side===0?-1:1)}
    function move(m,ix,iy,dt,lo,hi){const f=PW.factor(m);const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}
      m.vx+=ix*m.acc*f*dt;m.vy+=iy*m.acc*f*dt;const sp=Math.hypot(m.vx,m.vy),cap=m.max*(m.dashT>0?2.2:1)*Math.max(.01,Math.abs(f));if(sp>cap){m.vx*=cap/sp;m.vy*=cap/sp}
      if(!ix)m.vx*=Math.exp(-10*dt);if(!iy)m.vy*=Math.exp(-10*dt);
      m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.x<MR){m.x=MR;m.vx=0}if(m.x>W-MR){m.x=W-MR;m.vx=0}if(m.y<lo){m.y=lo;m.vy=0}if(m.y>hi){m.y=hi;m.vy=0}m.cd-=dt;m.dashT-=dt}
    function dash(m,ix,iy){const l=Math.hypot(ix,iy)||1;m.vx=ix/l*m.max*2.2;m.vy=iy/l*m.max*2.2;m.dashT=.18;m.cd=.8}
    function hit(m){const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy);if(d>=MR+PR||d===0)return;const nx=dx/d,ny=dy/d;P.x=m.x+nx*(MR+PR);P.y=m.y+ny*(MR+PR);
      const rv=(P.vx-m.vx)*nx+(P.vy-m.vy)*ny;if(rv<0){P.vx-=1.9*rv*nx;P.vy-=1.9*rv*ny}const s=Math.hypot(P.vx,P.vy);if(s>820){P.vx*=820/s;P.vy*=820/s}A.puff(parts,P.x-nx*PR,P.y-ny*PR,3,'#fff',60)}
    let dirX=0,dirY=-1,dirX2=0,dirY2=1;
    return{
      get dbg(){return{me,cpu,P,goals}},
      update(dt){
        parts=A.stepParts(parts,dt,0);pops=pops.filter(p=>(p.t+=dt)<1.2);flash=Math.max(0,flash-dt*2);
        if(pre>0){if(Math.abs(env.viewH-built)>2)build();pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        time-=dt;PW.update(dt,true);if(time<=0){time=0;end();return}
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy){dirX=ix;dirY=iy}
        if(env.pressed()&&me.cd<=0&&me.frozen<=0)dash(me,dirX,dirY);
        move(me,me.frozen>0?0:ix,me.frozen>0?0:iy,dt,mid+MR,bot-MR);
        // CPU
        let cx=0,cy=0;if(two){const k2=env.keys2,jx=(k2.right?1:0)-(k2.left?1:0),jy=(k2.down?1:0)-(k2.up?1:0);if(jx||jy){dirX2=jx;dirY2=jy}if(cpu.frozen<=0){cx=jx;cy=jy}if(env.pressed2()&&cpu.cd<=0&&cpu.frozen<=0)dash(cpu,dirX2,dirY2)}
        else{cpu.think-=dt;if(cpu.think<=0){cpu.think=R.react;
          if(P.y<mid+20){// attack: get above the puck, then push it down toward the player's goal
            const ax=P.x+(W/2-P.x)*.15;if(cpu.y<P.y-MR-4&&Math.abs(cpu.x-ax)<26){cpu.tx=P.x;cpu.ty=P.y+20}else{cpu.tx=ax;cpu.ty=Math.max(top+MR,P.y-40)}}
          else{cpu.tx=W/2+(P.x-W/2)*.5;cpu.ty=top+55}}
        if(cpu.frozen<=0){const dx=cpu.tx-cpu.x,dy=cpu.ty-cpu.y,d=Math.hypot(dx,dy);if(d>4){cx=dx/d;cy=dy/d}if(cpu.cd<=0&&P.y<mid&&Math.hypot(P.x-cpu.x,P.y-cpu.y)<60&&P.y>cpu.y&&Math.random()<dt*3)dash(cpu,P.x-cpu.x,P.y-cpu.y)}}
        move(cpu,cx,cy,dt,top+MR,mid-MR);
        // puck
        const steps=3;for(let s=0;s<steps;s++){const h=dt/steps;P.x+=P.vx*h;P.y+=P.vy*h;
          if(P.x<PR){P.x=PR;P.vx=Math.abs(P.vx)*.9}if(P.x>W-PR){P.x=W-PR;P.vx=-Math.abs(P.vx)*.9}
          const inGoal=Math.abs(P.x-W/2)<GOAL/2;
          if(P.y<top+PR){if(inGoal){if(P.y<top-PR){scored(0);return}}else{P.y=top+PR;P.vy=Math.abs(P.vy)*.9}}
          if(P.y>bot-PR){if(inGoal){if(P.y>bot+PR){scored(1);return}}else{P.y=bot-PR;P.vy=-Math.abs(P.vy)*.9}}
          hit(me);hit(cpu)}
        P.vx*=Math.exp(-.35*dt);P.vy*=Math.exp(-.35*dt);
        if(Math.hypot(P.vx,P.vy)<60){stall+=dt;if(stall>1.5){stall=0;P.vx=(Math.random()<.5?-1:1)*A.rnd(220,320);P.vy=A.rnd(-80,80);A.puff(parts,P.x,P.y,8,'#bfe9ee',100)}}else stall=0;
      },
      hud(){return[[two?'P1':'you',String(goals[0])],[two?'P2':R.name.toLowerCase(),String(goals[1])],['time',Math.ceil(time)+'s']]},
      draw(ctx,vh){
        ctx.fillStyle='#2a6f8f';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#e6f6f8';ctx.fillRect(0,top,W,bot-top);
        ctx.strokeStyle='#c8553d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,mid);ctx.lineTo(W,mid);ctx.stroke();ctx.beginPath();ctx.arc(W/2,mid,36,0,7);ctx.stroke();
        ctx.strokeStyle='#5b7fd1';for(const y of[top,bot]){ctx.beginPath();ctx.arc(W/2,y,GOAL/2+14,y===top?0:Math.PI,y===top?Math.PI:Math.PI*2);ctx.stroke()}
        ctx.fillStyle='#14303a';ctx.fillRect(W/2-GOAL/2,top-8,GOAL,8);ctx.fillRect(W/2-GOAL/2,bot,GOAL,8);
        if(flash>0){ctx.fillStyle=`rgba(255,201,60,${flash*.35})`;ctx.fillRect(0,0,W,vh)}
        // puck: lobster shell
        ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(P.x,P.y+4,PR,PR*.5,0,0,7);ctx.fill();ctx.fillStyle='#c8553d';ctx.beginPath();ctx.arc(P.x,P.y,PR,0,7);ctx.fill();ctx.fillStyle='#e8806a';ctx.beginPath();ctx.arc(P.x-3,P.y-3,PR*.45,0,7);ctx.fill();
        for(const m of[cpu,me]){const col=m.isMe?(env.look.body||'#ffc93c'):m.look.body;ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(m.x,m.y+5,MR,MR*.5,0,0,7);ctx.fill();
          ctx.fillStyle=A.shade(col,-.25);ctx.beginPath();ctx.arc(m.x,m.y,MR,0,7);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.arc(m.x,m.y-2,MR-4,0,7);ctx.fill();
          ctx.save();ctx.translate(m.x,m.y-4);ctx.scale(.6,.6);A.drawAvatar(ctx,m.look,1,0,false);ctx.restore()}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,mid+8);
        ctx.textAlign='center';ctx.font='400 30px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.2);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle='#ffc93c';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        ctx.font='400 40px "Lilita One",sans-serif';ctx.fillStyle='#0e2f3a22';ctx.fillText(goals[1],W/2,mid-50);ctx.fillText(goals[0],W/2,mid+80);
        if(pre>0){ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText('Face off!',W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText('Face off!',W/2,vh*.4)}
      }
    };
  }
});
})();
