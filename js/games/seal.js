// Seal Show: keep the beach balls bouncing off your head. More balls join as the show goes on.
(()=>{
const A=Arcade,W=A.W,G=520,BR=14,COLS=['#e8602c','#ffc93c','#2a9d8f','#c46a8a','#5b7fd1'];
A.register({
  id:'seal',name:'Seal Show',tag:'Bounce beach balls off your head like a show seal. Don’t let them splash!',
  blurb:'Beach balls drop from the sky. Bounce them off your head to keep them in the air: where they hit your head decides which way they fly. A new ball joins every 12 seconds. Three splashes and the show is over.',
  how:['Move with arrow keys or A and D','Jump with Space, W or Up to head a ball higher','Every bounce is 1 point, more when juggling more balls','3 splashes allowed (Extra heart adds more)'],
  pad:['left','right','jump'],fmt:s=>s+(s===1?' bounce':' bounces'),
  thumb(c,w,h){c.fillStyle='#9ad0f0';c.fillRect(0,0,w,h);c.fillStyle='#2a6f8f';c.fillRect(0,h-14,w,14);c.fillStyle='#8a6247';c.fillRect(20,h-22,80,8);
    [[40,20,'#e8602c'],[78,34,'#2a9d8f']].forEach(([x,y,col])=>{c.fillStyle=col;c.beginPath();c.arc(x,y,9,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x,y,9,-.5,.5);c.lineTo(x,y);c.fill()});
    c.save();c.translate(58,h-22);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats,MV=230*st.speed,JV=420*Math.sqrt(st.jump);
    const P={x:W/2,y:0,vx:0,vy:0,ground:true,face:1,sq:0};
    let balls=[],parts=[],pops=[],score=0,lives=3+st.hearts,done=false,t=0,addT=12,maxB=1,best=0;
    const stage=()=>env.viewH-70;
    P.y=stage();
    const add=()=>balls.push({x:A.rnd(60,W-60),y:-20,vx:A.rnd(-40,40),vy:40,c:COLS[balls.length%COLS.length],rot:0,hitT:0});
    add();
    function end(){done=true;env.finish({score,big:score+' bounces',title:score>=60?'Star of the show!':'Curtain call',lines:[`Most balls at once: ${best}`],gold:Math.round(score/2.5),delay:700})}
    return{
      get dbg(){return{P,balls,score}},
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.7);P.sq*=Math.pow(.001,dt);
        const pr=env.pressed();if(done)return;
        const k=env.keys,dir=(k.right?1:0)-(k.left?1:0);if(dir){P.vx+=dir*3000*dt;P.face=dir}else P.vx*=Math.exp(-14*dt);P.vx=A.clamp(P.vx,-MV,MV);P.x=A.clamp(P.x+P.vx*dt,16,W-16);
        if(pr&&P.ground){P.vy=-JV;P.ground=false;P.sq=-.2}
        if(!P.ground){P.vy+=1500*dt;P.y+=P.vy*dt;if(P.y>=stage()){P.y=stage();P.vy=0;P.ground=true;P.sq=.2}}
        addT-=dt;if(addT<=0&&balls.length<5){add();addT=12;maxB++}
        best=Math.max(best,balls.length);
        const hx=P.x,hy=P.y-24;
        for(const b of balls){b.vy+=G*(1+Math.min(.5,t/120))*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.vx*dt*.05;b.hitT-=dt;
          if(b.x<BR){b.x=BR;b.vx=Math.abs(b.vx)}if(b.x>W-BR){b.x=W-BR;b.vx=-Math.abs(b.vx)}
          const dx=b.x-hx,dy=b.y-hy,d=Math.hypot(dx,dy);
          if(d<BR+12&&b.vy>-50&&b.hitT<=0){const off=A.clamp(dx/(BR+12),-1,1);b.vx=off*170+P.vx*.3;b.vy=-(380+(P.ground?0:Math.max(0,-P.vy)*.5));b.y=hy-(BR+12)*.8;b.hitT=.15;
            const pts=balls.length;score+=pts;pops.push({x:b.x,y:b.y-16,t:0,txt:'+'+pts});A.puff(parts,b.x,b.y+BR,5,'#fff',80)}
          if(b.y>stage()+30){b.dead=true;lives--;A.puff(parts,b.x,stage()+30,16,'#bfe9ee',140);pops.push({x:b.x,y:stage(),t:0,txt:'Splash!'})}}
        balls=balls.filter(b=>!b.dead);
        if(lives<=0){end();return}
        if(!balls.length)add();
      },
      hud(){return[['bounces',String(score)],['balls',String(balls.length)],['lives','♥'.repeat(Math.max(0,lives))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000,s=stage();const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#bfe9ee');g.addColorStop(1,'#5b9fd1');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#c8553d';for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(i*45,0);ctx.lineTo(i*45+45,0);ctx.lineTo(i*45+22,28+Math.sin(tt+i)*2);ctx.fill()}
        ctx.fillStyle='#2a6f8f';ctx.fillRect(0,s+20,W,vh);ctx.strokeStyle='#bfe9ee88';ctx.lineWidth=2;ctx.beginPath();for(let x=0;x<=W;x+=10)ctx.lineTo(x,s+24+Math.sin(x*.05+tt*2)*3);ctx.stroke();
        ctx.fillStyle='#8a6247';ctx.fillRect(10,s,W-20,14);ctx.fillStyle='#6b4a36';ctx.fillRect(10,s+12,W-20,4);for(const x of[30,W/2,W-30])ctx.fillRect(x-4,s+14,8,20);
        for(const b of balls){ctx.fillStyle='#00000018';ctx.beginPath();ctx.ellipse(b.x,s+4,BR*(.4+.6*Math.min(1,b.y/s)),3,0,0,7);ctx.fill();
          ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.rot);ctx.fillStyle=b.c;ctx.beginPath();ctx.arc(0,0,BR,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,BR,-.5,.5);ctx.fill();ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,BR,Math.PI-.5,Math.PI+.5);ctx.fill();ctx.restore()}
        ctx.save();ctx.translate(P.x,P.y);A.drawAvatar(ctx,env.look,P.face,P.sq);ctx.restore();
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.7;ctx.fillStyle='#ffe48a';ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        if(addT<2&&balls.length<5){ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.fillText('New ball coming!',W/2,50)}
      }
    };
  }
});
})();
