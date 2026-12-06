// Iceberg Blaster: steer a little tug through drifting icebergs and blast them into smaller and smaller chunks.
(()=>{
const A=Arcade,W=A.W;
A.register({
  id:'iceberg',name:'Iceberg Blaster',tag:'Spin your tug, thrust and blast the drifting icebergs into tiny chunks.',
  blurb:'Icebergs drift across the frozen harbour. Blast them with snowballs and they break into smaller pieces. Clear them all for the next wave. Bump into one and you lose a heart. You have 3 hearts, plus one for each Extra heart upgrade.',
  how:['Turn with the left and right arrows or A and D','Thrust with Up or W','Fire with Space (hold to keep firing)','The screen wraps round at the edges'],
  pad:['left','up','right','jump'],jumpLabel:'Fire',topdown:true,fmt:s=>s.toLocaleString()+' pts',
  thumb(c,w,h){c.fillStyle='#14303a';c.fillRect(0,0,w,h);c.fillStyle='#bfe9ee';for(const [x,y,r] of [[30,30,14],[90,24,9],[80,70,12],[20,80,6]]){c.beginPath();for(let i=0;i<7;i++){const a=i/7*6.28,rr=r*(.8+(i%3)*.12);c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.fill()}
    c.fillStyle='#ffc93c';c.beginPath();c.moveTo(60,46);c.lineTo(52,62);c.lineTo(68,62);c.fill()},
  create(env){
    const st=env.stats,H=env.viewH,T0=40;
    const ship={x:W/2,y:(H+T0)/2,a:-Math.PI/2,vx:0,vy:0,inv:2,thr:false};
    let rocks=[],shots=[],score=0,hearts=3+(st.hearts||0),wave=0,done=false,next=.8,cd=0,parts=[],pops=[];
    const SZ=[0,10,18,30];
    function rock(x,y,s){const a=Math.random()*6.28,v=A.rnd(25,55)*(1+wave*.08)*(4-s)*.6;const pts=[];for(let i=0;i<9;i++)pts.push(.75+Math.random()*.35);return{x,y,s,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:SZ[s],pts,rot:Math.random()*6,vr:A.rnd(-1,1)}}
    function newWave(){wave++;rocks=[];const n=2+wave;for(let i=0;i<n;i++){let x,y;do{x=Math.random()*W;y=T0+Math.random()*(H-T0)}while(Math.hypot(x-ship.x,y-ship.y)<120);rocks.push(rock(x,y,3))}ship.inv=Math.max(ship.inv,1.5)}
    const wrap=o=>{if(o.x<-20)o.x+=W+40;if(o.x>W+20)o.x-=W+40;if(o.y<T0-20)o.y+=H-T0+40;if(o.y>H+20)o.y-=H-T0+40};
    function end(){done=true;env.finish({score,big:score.toLocaleString()+' pts',title:wave>=5?'Ice breaker!':'Shipwrecked!',lines:[`Reached wave ${wave}`],gold:Math.round(score/120),delay:700})}
    return{
      get dbg(){return{ship,rocks,score,wave,hearts}},
      update(dt){
        parts=A.stepParts(parts,dt,0);pops=pops.filter(p=>(p.t+=dt)<1);if(done){env.pressed();return}
        if(next>0){next-=dt;if(next<=0)newWave()}
        const k=env.keys;ship.a+=((k.right?1:0)-(k.left?1:0))*4.2*dt;ship.thr=k.up;
        if(k.up){const acc=260*st.speed;ship.vx+=Math.cos(ship.a)*acc*dt;ship.vy+=Math.sin(ship.a)*acc*dt;if(Math.random()<.5)parts.push({x:ship.x-Math.cos(ship.a)*10,y:ship.y-Math.sin(ship.a)*10,vx:-Math.cos(ship.a)*80+A.rnd(-20,20),vy:-Math.sin(ship.a)*80+A.rnd(-20,20),life:.3,c:'#bfe9ee'})}
        const sp=Math.hypot(ship.vx,ship.vy),mx=240*st.speed;if(sp>mx){ship.vx*=mx/sp;ship.vy*=mx/sp}ship.vx*=Math.pow(.5,dt);ship.vy*=Math.pow(.5,dt);ship.x+=ship.vx*dt;ship.y+=ship.vy*dt;wrap(ship);ship.inv=Math.max(0,ship.inv-dt);
        cd-=dt;if((env.pressed()||k.jump)&&cd<=0){cd=.22;shots.push({x:ship.x+Math.cos(ship.a)*12,y:ship.y+Math.sin(ship.a)*12,vx:Math.cos(ship.a)*420+ship.vx,vy:Math.sin(ship.a)*420+ship.vy,t:0})}
        for(const s of shots){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;wrap(s)}shots=shots.filter(s=>s.t<.9&&!s.gone);
        for(const r of rocks){r.x+=r.vx*dt;r.y+=r.vy*dt;r.rot+=r.vr*dt;wrap(r)}
        const born=[];for(const r of rocks){for(const s of shots){if(s.gone)continue;if(Math.hypot(s.x-r.x,s.y-r.y)<r.r+3+st.magnet*.03){s.gone=true;r.gone=true;const v=[0,100,50,20][r.s];score+=v;pops.push({x:r.x,y:r.y,t:0,txt:'+'+v});A.puff(parts,r.x,r.y,8+r.s*3,'#bfe9ee',120);
              if(r.s>1)for(let i=0;i<2;i++)born.push(rock(r.x,r.y,r.s-1));break}}
          if(!r.gone&&ship.inv<=0&&Math.hypot(ship.x-r.x,ship.y-r.y)<r.r+8){hearts--;ship.inv=2;A.puff(parts,ship.x,ship.y,16,'#ffc93c',160);pops.push({x:ship.x,y:ship.y-20,t:0,txt:'Crunch!'});if(hearts<=0){end();return}}}
        rocks=rocks.filter(r=>!r.gone).concat(born);
        if(!rocks.length&&next<=0){score+=100*wave;pops.push({x:W/2,y:H*.45,t:0,txt:'Wave '+wave+' cleared! +'+100*wave});next=1.5}
      },
      hud(){return[['score',score.toLocaleString()],['wave',String(Math.max(1,wave))],['hearts','♥'.repeat(Math.max(0,Math.min(hearts,6)))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;ctx.fillStyle='#14303a';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#ffffff0c';for(let i=0;i<30;i++){ctx.fillRect((i*97+tt*6)%W,(i*61)%vh,30,1.5)}
        for(const r of rocks){ctx.save();ctx.translate(r.x,r.y);ctx.rotate(r.rot);ctx.fillStyle='#bfe9ee';ctx.beginPath();r.pts.forEach((q,i)=>{const a=i/9*6.283;ctx.lineTo(Math.cos(a)*r.r*q,Math.sin(a)*r.r*q)});ctx.closePath();ctx.fill();
          ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.arc(-r.r*.3,-r.r*.3,r.r*.25,0,7);ctx.fill();ctx.strokeStyle='#7fb8c8';ctx.lineWidth=1.5;ctx.stroke();ctx.restore()}
        ctx.fillStyle='#fff';for(const s of shots){ctx.beginPath();ctx.arc(s.x,s.y,3,0,7);ctx.fill()}
        if(!(ship.inv>0&&Math.floor(tt*10)%2)){ctx.save();ctx.translate(ship.x,ship.y);ctx.rotate(ship.a);ctx.fillStyle=env.look.body||'#ffc93c';ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-9,-8);ctx.lineTo(-6,0);ctx.lineTo(-9,8);ctx.closePath();ctx.fill();
          ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.arc(0,0,3.5,0,7);ctx.fill();ctx.restore()}
        A.drawParts(ctx,parts);
        ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*24);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*24)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
