// Crab Pong: one on one table tennis on a beach towel. Your crab guards the bottom, the CPU crab the top. First to 5.
(()=>{
const A=Arcade,W=A.W,WIN=5;
const RIVALS=[{name:'Pip',look:{body:'#e8602c'},pace:.55,err:44},{name:'Marlo',look:{body:'#5b7fd1'},pace:.68,err:34},{name:'Juno',look:{body:'#7b9e62'},pace:.8,err:26}];
A.register({
  id:'pong',name:'Crab Pong',tag:'Bat the pearl past the CPU crab. First to 5 points wins.',
  blurb:'Scuttle left and right to bat the pearl back. Where it hits your claws decides the angle, and every hit makes it faster. Let it past and your rival scores. First to 5 wins, and each win brings a tougher rival.',
  how:['Move with the arrow keys or A and D','Hit with the edge of your claws for a sharp angle','The pearl speeds up every hit','Power-ups and automatic upgrades work here'],
  pad:['left','right'],powers:true,twoP:true,online:'mirror',fmt:s=>s+(s===1?' point':' points'),
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);c.fillStyle='#e8466a';c.fillRect(10,6,w-20,h-12);c.fillStyle='#f4f1e8';c.fillRect(10,h/2-1,w-20,2);
    c.fillStyle='#d9563c';c.beginPath();c.roundRect(w/2-18,h-16,36,7,3);c.fill();c.fillStyle='#5b7fd1';c.beginPath();c.roundRect(40,9,36,7,3);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(70,50,4,0,7);c.fill()},
  create(env){A.tune(RIVALS);
    const st=env.stats,two=env.two,R=two?{name:'Player 2',look:A.P2LOOK,pace:1,err:0}:RIVALS[Math.min(2,A.S.stat.pongWins||0)],H=env.viewH,TOP=58,BOT=H-30,PW=56;
    const me={name:two?'P1':'You',look:env.look,x:W/2,y:BOT,w:PW*(1+(st.magnet||0)*.002),isMe:true},cpu={name:R.name,look:R.look,x:W/2,y:TOP,w:PW,tx:W/2,think:0};
    const B={x:W/2,y:H/2,vx:0,vy:0,sp:250,tr:[]};
    let pts=[0,0],pre=1.6,done=false,wait=0,parts=[],pops=[],t=0,hits=0;
    const PWR=A.makePowers(env,{me,rivals:[cpu],pos:e=>({x:e.x,y:e===me?e.y+14:e.y+24}),cpuWants:()=>pts[0]>=pts[1]});
    function serve(toMe){B.x=W/2;B.y=(TOP+BOT)/2;B.sp=250;const a=A.rnd(-.5,.5);B.vx=Math.sin(a)*B.sp;B.vy=(toMe?1:-1)*Math.cos(a)*B.sp;B.tr=[]}
    serve(true);
    function point(side){pts[side]++;pops.push({x:W/2,y:H/2,t:0,txt:two?(side===0?'Player 1 scores':'Player 2 scores'):side===0?'Point!':R.name+' scores'});A.puff(parts,B.x,side===0?TOP:BOT,16,'#fff',140);
      if(pts[side]>=WIN){end();return}wait=1;B.vx=B.vy=0;B.x=-50;wait=1;B.next=side===0}
    function end(){done=true;const won=pts[0]>pts[1];if(two){env.finish({place:0,score:0,big:pts[0]+' : '+pts[1],title:won?'Player 1 wins!':'Player 2 wins!',lines:[`Longest rally: ${hits} hits`],gold:0,delay:1000});return}if(won)A.S.stat.pongWins=(A.S.stat.pongWins||0)+1;
      env.finish({place:won?1:2,score:pts[0],big:pts[0]+' : '+pts[1],title:won?'Pong champion!':R.name+' wins',lines:['Rival: '+R.name,`Longest rally: ${hits} hits`],gold:pts[0]*6+(won?40:0),delay:1000})}
    function bat(p,dir){const off=A.clamp((B.x-p.x)/(p.w/2+6),-1,1);B.sp=Math.min(560,B.sp*1.06+6);const a=off*1.0;B.vx=Math.sin(a)*B.sp;B.vy=dir*Math.cos(a)*B.sp;A.puff(parts,B.x,B.y,5,'#fff',80)}
    let rally=0;
    return{
      get dbg(){return{me,cpu,B,pts}},
      // online: y is sent as a fraction of the table so screens of different heights match
      netGet(){const fy=y=>Math.round((y-TOP)/(BOT-TOP)*1000)/1000;return{m:[Math.round(me.x),me.w],c:[Math.round(cpu.x),cpu.w],b:[Math.round(B.x),fy(B.y),B.vx,B.vy],tr:B.tr.map(q=>[Math.round(q.x),fy(q.y)]),p:pts,pre,w:wait,h:hits}},
      netSet(s){const uy=f=>TOP+f*(BOT-TOP),hit=s.b[3]*B.vy<0;[me.x,me.w]=s.m;[cpu.x,cpu.w]=s.c;B.x=s.b[0];B.y=uy(s.b[1]);B.vx=s.b[2];B.vy=s.b[3];B.tr=s.tr.map(([x,y])=>({x,y:uy(y)}));
        if(s.p[0]+s.p[1]>pts[0]+pts[1])pops.push({x:W/2,y:H/2,t:0,txt:s.p[0]>pts[0]?'Player 1 scores':'Player 2 scores'});if(hit)A.puff(parts,B.x,B.y,5,'#fff',80);pts=s.p;pre=s.pre;wait=s.w;hits=s.h},
      netTick(dt){t+=dt;parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1)},
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1);
        if(pre>0){pre-=dt;return}
        if(done)return;
        PWR.update(dt,true);
        if(wait>0){wait-=dt;if(wait<=0){serve(!B.next);rally=0}}
        const k=env.keys,f=PWR.factor(me);me.x=A.clamp(me.x+((k.right?1:0)-(k.left?1:0))*300*st.speed*f*dt,me.w/2+8,W-me.w/2-8);
        // CPU: predict where the pearl crosses its line, with some error
        if(two){const k2=env.keys2;cpu.tx=cpu.x+((k2.right?1:0)-(k2.left?1:0))*400}else{cpu.think-=dt;if(cpu.think<=0){cpu.think=.12;if(B.vy<0&&wait<=0){let x=B.x,y=B.y,vx=B.vx,vy=B.vy;const tt=(y-(TOP+10))/-vy;x+=vx*tt;const span=W-16;x-=8;x=((x%(2*span))+2*span)%(2*span);if(x>span)x=2*span-x;x+=8;const e=R.err*Math.max(1,B.sp/300);cpu.tx=x+A.rnd(-e,e)+(Math.random()<.5?-1:1)*e*.3}else cpu.tx=W/2}}
        const cf=PWR.factor(cpu),dx=cpu.tx-cpu.x;cpu.x=A.clamp(cpu.x+Math.sign(dx)*Math.min(Math.abs(dx),300*R.pace*Math.abs(cf)*dt)*(cf<0?-1:1),cpu.w/2+8,W-cpu.w/2-8);
        if(wait<=0){const n=3;for(let i=0;i<n;i++){const h=dt/n;B.x+=B.vx*h;B.y+=B.vy*h;
          if(B.x<14){B.x=14;B.vx=Math.abs(B.vx)}if(B.x>W-14){B.x=W-14;B.vx=-Math.abs(B.vx)}
          if(B.vy>0&&B.y>BOT-8&&B.y<BOT+6&&Math.abs(B.x-me.x)<me.w/2+6){B.y=BOT-8;bat(me,-1);rally++;hits=Math.max(hits,rally)}
          if(B.vy<0&&B.y<TOP+18&&B.y>TOP+2&&Math.abs(B.x-cpu.x)<cpu.w/2+6){B.y=TOP+18;bat(cpu,1);rally++;hits=Math.max(hits,rally)}
          if(B.y>H+10){point(1);break}if(B.y<TOP-30){point(0);break}}
          B.tr.push({x:B.x,y:B.y});if(B.tr.length>8)B.tr.shift()}
      },
      hud(){return two?[['P1',String(pts[0])],['P2',String(pts[1])]]:[['you',String(pts[0])],[R.name.toLowerCase(),String(pts[1])]]},
      draw(ctx,vh){
        A.bgFill(ctx,'#e9cf98',W,vh);ctx.fillStyle='#d9bb80';for(let i=0;i<60;i++)ctx.fillRect((i*71)%W,(i*137)%vh,2,2);
        ctx.fillStyle='#e8466a';ctx.fillRect(8,TOP-6,W-16,BOT-TOP+18);ctx.fillStyle='#f4f1e8';for(let y=TOP;y<BOT;y+=28)ctx.fillRect(8,y,W-16,6);ctx.fillStyle='#ffffff90';ctx.fillRect(8,(TOP+BOT)/2,W-16,3);
        ctx.fillStyle='#ffffff40';ctx.font='400 64px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(pts[1],W/2,(TOP+BOT)/2-24);ctx.fillText(pts[0],W/2,(TOP+BOT)/2+72);
        for(const p of [me,cpu]){const top=p===cpu,y=top?p.y+8:p.y;ctx.fillStyle=p.look.body||'#ffc93c';ctx.beginPath();ctx.ellipse(p.x,y+6*(top?-1:1),p.w/2-10,10,0,0,7);ctx.fill();
          ctx.beginPath();ctx.roundRect(p.x-p.w/2,y-4,p.w,8,4);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(p.x-6,y+(top?-12:8),2.5,2.5);ctx.fillRect(p.x+4,y+(top?-12:8),2.5,2.5);
          ctx.fillStyle=p.look.body||'#ffc93c';for(const s of[-1,1]){ctx.beginPath();ctx.arc(p.x+s*p.w/2,y,6,0,7);ctx.fill()}
          ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.fillText(p.isMe?me.name:p.name,p.x,top?y-20:y+26)}
        ctx.fillStyle='#ffffff55';for(const [i,q] of B.tr.entries()){ctx.beginPath();ctx.arc(q.x,q.y,2+i*.5,0,7);ctx.fill()}
        ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(B.x,B.y,7,0,7);ctx.fill();ctx.fillStyle='#bfe9ee';ctx.beginPath();ctx.arc(B.x-2,B.y-2,2.3,0,7);ctx.fill();
        A.drawParts(ctx,parts);PWR.draw(ctx);PWR.drawBar(ctx,8,8);
        ctx.font='400 22px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const bt=pre>.5?(two?'P1 vs P2':'vs '+R.name):'Serve!';ctx.strokeText(bt,W/2,vh*.45);ctx.fillStyle='#ffc93c';ctx.fillText(bt,W/2,vh*.45)}
      }
    };
  }
});
})();
