// Rope Swing: swing from ship rigging to rigging. Let go at the right moment to grab the next rope.
(()=>{
const A=Arcade,W=A.W,G=1000;
A.register({
  id:'swing',name:'Rope Swing',tag:'Swing across the harbour from rope to rope like a pirate.',
  blurb:'You hang from a ship’s rope, swinging back and forth. Let go at the right moment to fly to the next rope and grab it. Miss and you splash into the harbour. Three splashes and you are done.',
  how:['Press Space, W, Up or tap to let go','You grab any rope you touch','Best moment: just after the bottom, while swinging forward and up','Spring boots make you fly further'],
  pad:['jump'],jumpLabel:'Let go',tapJump:true,fmt:s=>s+(s===1?' rope':' ropes'),
  thumb(c,w,h){c.fillStyle='#f2a07a';c.fillRect(0,0,w,h);c.fillStyle='#2a6f8f';c.fillRect(0,h-16,w,16);c.fillStyle='#6b4a36';c.fillRect(20,0,6,h-16);c.fillRect(90,0,6,h-16);c.fillRect(20,6,76,4);
    c.strokeStyle='#e9dcc0';c.lineWidth=2;c.beginPath();c.moveTo(50,10);c.lineTo(36,56);c.moveTo(80,10);c.lineTo(84,60);c.stroke();c.save();c.translate(38,78);A.drawAvatar(c,A.S.look,1,-.1,false);c.restore()},
  create(env){
    const st=env.stats;
    let ropes=[],cur=0,th=-.9,om=0,P={x:0,y:0,vx:0,vy:0},attached=true,cam=0,score=0,lives=3+st.hearts,done=false,parts=[],pops=[],t=0,splashT=0,furthest=0;
    const top=()=>60,sea=()=>env.viewH-40;
    function addRope(){const last=ropes[ropes.length-1],gap=last?A.rnd(125,180)+Math.min(60,ropes.length*2):0;ropes.push({x:(last?last.x:60)+gap,L:A.rnd(150,Math.min(230,sea()-top()-60))})}
    for(let i=0;i<6;i++)addRope();
    function pos(){const r=ropes[cur];return{x:r.x+Math.sin(th)*r.L,y:top()+Math.cos(th)*r.L}}
    function end(){done=true;env.finish({score,big:score+(score===1?' rope':' ropes'),title:score>=25?'Pirate legend!':'Splash!',lines:[`Furthest swing: ${Math.round(furthest)} m`],gold:score*3,delay:700})}
    return{
      get dbg(){return{attached,th,om,cur,score,P}},
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.8);const pr=env.pressed();if(done)return;
        if(splashT>0){splashT-=dt;if(splashT<=0){if(lives<=0){end();return}attached=true;th=-.9;om=0}return}
        if(attached){const r=ropes[cur];om+=-(G/r.L)*Math.sin(th)*dt;om*=1-.02*dt;
          // keep a pumping swing going so the player can always build speed
          if(Math.abs(th)<.15&&Math.abs(om)<2.6)om*=1+.6*dt;th+=om*dt;const p=pos();P.x=p.x;P.y=p.y;
          if(pr){attached=false;const b=Math.sqrt(st.jump)**.6;P.vx=r.L*om*Math.cos(th)*b;P.vy=-r.L*om*Math.sin(th)*b;A.puff(parts,P.x,P.y-16,5,'#fff',60)}}
        else{P.vy+=G*dt;P.x+=P.vx*dt;P.y+=P.vy*dt;
          for(let i=cur+1;i<ropes.length;i++){const r=ropes[i],dx=P.x-r.x,dy=P.y-top(),d=Math.hypot(dx,dy);
            if(dy>20&&dy<=r.L+12&&Math.abs(dx)<24){
              const L=A.clamp(d,60,r.L);const thn=Math.atan2(dx,dy);
              const gained=i-cur;cur=i;r.L=L;th=thn;om=(P.vx*Math.cos(th)-P.vy*Math.sin(th))/L;attached=true;score+=gained;furthest=Math.max(furthest,(ropes[cur].x-60)/10);
              pops.push({x:P.x,y:P.y-40,t:0,txt:gained>1?'+'+gained+' skip!':'+1'});A.puff(parts,P.x,P.y-20,8,'#ffe48a',100);
              while(ropes.length<cur+6)addRope();break}}
          if(P.y>sea()){lives--;splashT=1;A.puff(parts,P.x,sea(),20,'#bfe9ee',180);pops.push({x:P.x,y:sea()-30,t:0,txt:'Splash!'})}}
        cam+=((P.x-W*.35)-cam)*Math.min(1,4*dt);
      },
      hud(){return[['ropes',String(score)],['lives','♥'.repeat(Math.max(0,lives))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000,g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#f2a07a');g.addColorStop(1,'#c46a8a');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(W*.8,vh*.35,36,0,7);ctx.fill();
        ctx.save();ctx.translate(-cam,0);
        ctx.fillStyle='#4a3326';for(const r of ropes){ctx.fillRect(r.x-60,top()-14,120,6);ctx.fillRect(r.x-64,top()-40,6,sea()-top()+40)}
        for(let i=0;i<ropes.length;i++){const r=ropes[i];ctx.strokeStyle='#e9dcc0';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(r.x,top());
          if(i===cur&&attached){const p=pos();ctx.lineTo(p.x,p.y-22)}else{const sw=Math.sin(tt*1.5+i)*.08;ctx.lineTo(r.x+Math.sin(sw)*r.L,top()+Math.cos(sw)*r.L)}ctx.stroke();
          ctx.fillStyle='#e9dcc0';ctx.beginPath();ctx.arc(r.x,top(),3,0,7);ctx.fill()}
        ctx.fillStyle='#2a6f8f';ctx.fillRect(cam-10,sea(),W+20,vh);ctx.strokeStyle='#bfe9ee88';ctx.lineWidth=2;ctx.beginPath();for(let x=cam-10;x<=cam+W+10;x+=10)ctx.lineTo(x,sea()+Math.sin(x*.05+tt*2)*3);ctx.stroke();
        if(splashT<=0||splashT>.9){ctx.save();ctx.translate(P.x,P.y);if(attached)ctx.rotate(-th*.5);A.drawAvatar(ctx,env.look,P.vx<0?-1:1,0);ctx.restore()}
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        ctx.restore();
      }
    };
  }
});
})();
