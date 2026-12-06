// Sled Slalom: sled down the snowy hill behind the harbour. Steer between the flag gates and miss the rocks.
(()=>{
const A=Arcade,W=A.W,TIME=60;
A.register({
  id:'slalom',name:'Sled Slalom',tag:'Sled downhill between the flag gates. Miss a gate and you lose time!',
  blurb:'Zoom down the snowy hill on your sled. Steer between each pair of flags to score a gate and win back a second. Miss a gate and you lose 3 seconds. Rocks and snowmen knock you off for a moment. You get faster the further you go. 60 seconds on the clock.',
  how:['Steer with the left and right arrows or A and D','Go between the two flags of each gate','Missed gate: −3 s, gate: +1 s','Rocks and snowmen slow you down'],
  pad:['left','right'],fmt:s=>s+(s===1?' gate':' gates'),
  thumb(c,w,h){c.fillStyle='#f4f8fb';c.fillRect(0,0,w,h);c.fillStyle='#e8466a';c.fillRect(30,20,3,16);c.fillRect(80,20,3,16);c.fillStyle='#5b7fd1';c.fillRect(20,60,3,16);c.fillRect(70,60,3,16);
    c.fillStyle='#9aa7b4';c.beginPath();c.arc(100,80,7,0,7);c.fill();c.save();c.translate(56,50);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats,H=env.viewH,PY=H*.3;
    let x=W/2,vx=0,speed=170,time=TIME,gates=0,missed=0,stun=0,dist=0,objs=[],nextGate=200,nextRock=120,done=false,parts=[],pops=[],pre=1.2,trail=[];
    const gw0=110;
    function addGate(y){const gw=Math.max(62,gw0-gates*1.5),cx=A.rnd(30+gw/2,W-30-gw/2);objs.push({k:'gate',y,x:cx,w:gw,col:gates%2?'#5b7fd1':'#e8466a'})}
    function addRock(y){objs.push({k:Math.random()<.3?'snowman':'rock',y,x:A.rnd(16,W-16)})}
    function end(){done=true;env.finish({score:gates,big:gates+(gates===1?' gate':' gates'),title:gates>=40?'Snow champion!':'Time’s up!',lines:[`${missed} missed`,`${Math.floor(dist/10)} m downhill`],gold:gates*2+Math.floor(dist/200),delay:700})}
    return{
      get dbg(){return{x,vx,objs,gates,missed,time,speed}},
      update(dt){
        parts=A.stepParts(parts,dt,0);pops=pops.filter(p=>(p.t+=dt)<1);if(done)return;
        if(pre>0){pre-=dt;return}
        time-=dt;if(time<=0){time=0;end();return}
        const k=env.keys,steer=(k.right?1:0)-(k.left?1:0);stun=Math.max(0,stun-dt);
        vx+=steer*900*Math.sqrt(st.speed)*dt*(stun>0?.3:1);vx*=Math.exp(-3*dt);x+=vx*dt;if(x<12){x=12;vx=Math.abs(vx)*.4}if(x>W-12){x=W-12;vx=-Math.abs(vx)*.4}
        speed=Math.min(420,170+dist*.02)*(stun>0?.45:1);const dy=speed*dt;dist+=dy;
        trail.push({x,y:PY});for(const t of trail)t.y-=dy;trail=trail.filter(t=>t.y>-10);
        for(const o of objs)o.y-=dy;
        nextGate-=dy;if(nextGate<=0){nextGate=A.rnd(150,210);addGate(H+20)}nextRock-=dy;if(nextRock<=0){nextRock=A.rnd(70,140)*Math.max(.5,1-dist/20000);addRock(H+20)}
        for(const o of objs){if(o.done)continue;
          if(o.k==='gate'&&o.y<PY){o.done=true;if(Math.abs(x-o.x)<o.w/2){gates++;time+=1;pops.push({x,y:PY+30,t:0,txt:'+1 s'});A.puff(parts,x,PY,6,'#fff',80)}else{missed++;time-=3;pops.push({x,y:PY+30,t:0,txt:'Missed! −3 s'})}}
          else if(o.k!=='gate'&&Math.abs(o.y-PY)<12&&Math.abs(o.x-x)<16&&stun<=0){o.done=true;stun=.9;vx*=-.5;A.puff(parts,x,PY,14,'#fff',140);pops.push({x,y:PY+30,t:0,txt:'Bonk!'})}}
        objs=objs.filter(o=>o.y>-30);
      },
      hud(){return[['time',Math.ceil(time)+'s'],['gates',String(gates)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;ctx.fillStyle='#f4f8fb';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#e3edf4';for(let i=0;i<30;i++){const yy=((i*67-dist*.999)%(vh+40)+vh+40)%(vh+40)-20;ctx.beginPath();ctx.ellipse((i*97)%W,yy,22,5,0,0,7);ctx.fill()}
        ctx.strokeStyle='#c9dbe7';ctx.lineWidth=3;ctx.beginPath();trail.forEach((t,i)=>i?ctx.lineTo(t.x,t.y):ctx.moveTo(t.x,t.y));ctx.stroke();
        for(const o of objs){if(o.k==='gate'){for(const s of[-1,1]){const fx=o.x+s*o.w/2;ctx.fillStyle='#6b4a36';ctx.fillRect(fx-1,o.y-22,2,24);ctx.fillStyle=o.col;ctx.beginPath();ctx.moveTo(fx,o.y-22);ctx.lineTo(fx+s*-12,o.y-17);ctx.lineTo(fx,o.y-12);ctx.fill()}
            if(!o.done){ctx.strokeStyle=o.col+'55';ctx.setLineDash([4,4]);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(o.x-o.w/2,o.y);ctx.lineTo(o.x+o.w/2,o.y);ctx.stroke();ctx.setLineDash([])}}
          else if(o.k==='rock'){ctx.fillStyle='#9aa7b4';ctx.beginPath();ctx.ellipse(o.x,o.y,12,8,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(o.x-2,o.y-5,8,3,0,0,7);ctx.fill()}
          else{ctx.fillStyle='#fff';ctx.strokeStyle='#c9dbe7';ctx.lineWidth=1;ctx.beginPath();ctx.arc(o.x,o.y,10,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(o.x,o.y-14,7,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#f2a541';ctx.fillRect(o.x,o.y-15,5,2);ctx.fillStyle='#14303a';ctx.fillRect(o.x-3,o.y-17,1.5,1.5);ctx.fillRect(o.x+1,o.y-17,1.5,1.5)}}
        ctx.save();ctx.translate(x,PY);ctx.rotate(A.clamp(-vx/600,-.5,.5));if(stun>0)ctx.rotate(Math.sin(tt*40)*.2);ctx.fillStyle='#c8553d';ctx.beginPath();ctx.roundRect(-14,-2,28,7,3);ctx.fill();ctx.strokeStyle='#8a5a2a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-14,6);ctx.lineTo(16,6);ctx.quadraticCurveTo(20,6,18,0);ctx.stroke();A.drawAvatar(ctx,env.look,1,0,false);ctx.restore();
        A.drawParts(ctx,parts);
        ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y+p.t*20);ctx.fillStyle='#e8466a';ctx.fillText(p.txt,p.x,p.y+p.t*20)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
