// Raft Rumble: four climbers on a round raft. Bump and dash the CPUs into the water; last one dry wins.
(()=>{
const A=Arcade,W=A.W,R0=158,BASEACC=820,BASEDASH=400;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.85,aggr:.7},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.92,aggr:1},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.98,aggr:1.3}
];
A.register({
  id:'raft',name:'Raft Rumble',tag:'Bump three CPUs off a shrinking raft. Last one dry wins.',
  blurb:'Four climbers, one round raft, and it gets smaller every second. Bump and dash the others into the harbour. Last one dry wins.',
  how:['Move with arrow keys or WASD','Dash with Space or Shift','Push rivals off the edge for knockouts','Gold for each knockout and your place'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dash',topdown:true,powers:true,fmt:s=>['','4th','3rd','2nd','1st'][s]||'',
  thumb(c,w,h){c.fillStyle='#1f6f80';c.fillRect(0,0,w,h);c.strokeStyle='#bfe9ee55';c.lineWidth=1.5;c.beginPath();c.ellipse(w/2,h/2+6,52,24,0,0,7);c.stroke();
    c.fillStyle='#8a6247';c.beginPath();c.ellipse(w/2,h/2+6,40,18,0,0,7);c.fill();c.strokeStyle='#e9dcc0';c.lineWidth=2;c.stroke();
    c.save();c.translate(w/2-14,h/2+12);A.drawAvatar(c,A.S.look,1,0,false);c.restore();
    c.save();c.translate(w/2+16,h/2+8);A.drawAvatar(c,RIVALS[1].look,-1,0,false);c.restore();
    c.fillStyle='#fff8';c.fillRect(w/2-2,h/2-6,3,3);c.fillRect(w/2+3,h/2-2,3,3)},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const body=(name,look,a)=>({name,look,x:Math.cos(a)*80,y:Math.sin(a)*60,vx:0,vy:0,r:14,face:1,out:false,fall:0,cd:0,dashT:0,kos:0,by:null,byT:0});
    const a0=Math.random()*6.28;
    const me=body('You',env.look,a0);me.isMe=true;me.acc=BASEACC*st.speed;me.dash=BASEDASH*Math.sqrt(st.jump);
    const cpus=RIVALS.map((r,i)=>{const b=body(r.name,r.look,a0+(i+1)*Math.PI/2);b.ai=r;b.acc=BASEACC*r.pace;b.dash=BASEDASH;b.tgt=null;b.rt=0;b.lean=A.rnd(-.6,.6);return b});
    const all=[me,...cpus];
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x,y:b.y*.72})});
    let R=R0,t=0,pre=1.6,done=false,parts=[],ripples=[],dirX=1,dirY=0;
    const alive=()=>all.filter(b=>!b.out);

    function dash(b,dx,dy){const l=Math.hypot(dx,dy)||1;b.vx+=dx/l*b.dash;b.vy+=dy/l*b.dash;b.cd=1.1;b.dashT=.25;
      if(Math.abs(dx)>.1)b.face=Math.sign(dx);for(let i=0;i<5;i++)parts.push({x:b.x,y:b.y,vx:-dx/l*A.rnd(40,120)+A.rnd(-30,30),vy:-dy/l*A.rnd(40,120)+A.rnd(-30,30),life:.4,c:'#ffffffaa'})}
    function brain(b,dt){
      if(b.frozen>0)return[0,0];
      b.rt-=dt;if(b.rt<=0||!b.tgt||b.tgt.out){const others=alive().filter(o=>o!==b);
        others.sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-(q.isMe?40:0)-(Math.hypot(q.x-b.x,q.y-b.y)-(p.isMe?40:0)));b.tgt=others[0];b.rt=A.rnd(.8,1.8)}
      const T=b.tgt;if(!T)return[0,0];
      let dx=T.x-b.x,dy=T.y-b.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
      // circle a little so we push them outward, not inward
      dx+=-dy*b.lean*.5;dy+=dx*b.lean*.5;
      const dc=Math.hypot(b.x,b.y);if(dc>R*.6){const k=(dc-R*.6)/(R*.4)*2.2;dx-=b.x/dc*k;dy-=b.y/dc*k}
      if(b.cd<=0&&d<75&&dc<R*.75&&Math.hypot(T.x,T.y)>dc-10&&Math.random()<dt*3*b.ai.aggr)dash(b,T.x-b.x,T.y-b.y);
      return[dx,dy];
    }
    function end(place){if(done)return;done=true;
      const order=[...all].sort((p,q)=>(p.out?p.outT:1e9)-(q.out?q.outT:1e9)).reverse();
      env.finish({place,score:5-place,big:['1st','2nd','3rd','4th'][place-1],title:place===1?'Last one dry!':'Splash!',
        lines:[`${me.kos} knockout${me.kos===1?'':'s'}`],gold:me.kos*12+[40,22,12,4][place-1],delay:1200,
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${c.name}</span><span>${c.out?'In the water':'Still dry'}</span></li>`).join('')}</ol>`})}
    return{
      update(dt){
        parts=A.stepParts(parts,dt,0);ripples=ripples.filter(r=>(r.t+=dt)<1.2);
        for(const b of all)if(b.out)b.fall+=dt;
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();for(const b of all){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.exp(-3*dt);b.vy*=Math.exp(-3*dt)}return}
        PW.update(dt,true);
        t+=dt;if(t>12)R=Math.max(62,R-4*dt);
        const k=env.keys;let ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);
        if(ix||iy){dirX=ix;dirY=iy}
        if(env.pressed()&&!me.out&&me.cd<=0&&me.frozen<=0)dash(me,dirX,dirY);
        for(const b of all){if(b.out)continue;
          let [mx,my]=b.isMe?[ix,iy]:brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b);mx*=f;my*=f;
          b.vx+=mx*b.acc*dt;b.vy+=my*b.acc*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx);
          b.vx*=Math.exp(-3*dt);b.vy*=Math.exp(-3*dt);b.cd-=dt;b.dashT-=dt;b.byT-=dt}
        for(const b of all){b.x+=b.vx*dt;b.y+=b.vy*dt}
        const live=alive();
        for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j];
          let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=a.r+b.r||d===0)continue;dx/=d;dy/=d;
          const o=(a.r+b.r-d)/2;a.x-=dx*o;a.y-=dy*o;b.x+=dx*o;b.y+=dy*o;
          const rel=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy;
          if(rel>0){const j2=rel*1.1+60,pa=a.dashT>0?1.5:1,pb=b.dashT>0?1.5:1;
            a.vx-=dx*j2/pb;a.vy-=dy*j2/pb;b.vx+=dx*j2*pa;b.vy+=dy*j2*pa;
            a.by=b;a.byT=3;b.by=a;b.byT=3;A.puff(parts,(a.x+b.x)/2,(a.y+b.y)/2,4,'#fff',90)}}
        for(const b of live)if(Math.hypot(b.x,b.y)>R+4){b.out=true;b.outT=t;b.fall=0;ripples.push({x:b.x,y:b.y,t:0});
          if(b.by&&b.byT>0)b.by.kos++}
        const left=alive();
        if(me.out)end(left.length+1);else if(left.length===1)end(1);
      },
      hud(){return[['dry',String(alive().length)],['knockouts',String(me.kos)]]},
      draw(ctx,vh){
        const cx=W/2,cy=vh/2,tt=performance.now()/1000,sy=.72;
        const g=ctx.createRadialGradient(cx,cy,20,cx,cy,Math.max(W,vh));g.addColorStop(0,'#2a8a96');g.addColorStop(1,'#0f4352');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.strokeStyle='#bfe9ee22';ctx.lineWidth=2;for(let i=0;i<9;i++){const y=(i*vh/8+tt*10)%vh;ctx.beginPath();for(let x=0;x<=W;x+=10)ctx.lineTo(x,y+Math.sin(x*.04+tt+i)*4);ctx.stroke()}
        ctx.save();ctx.translate(cx,cy);
        ctx.fillStyle='#0b2e38';ctx.beginPath();ctx.ellipse(0,10,R+6,(R+6)*sy,0,0,7);ctx.fill();
        ctx.save();ctx.beginPath();ctx.ellipse(0,0,R,R*sy,0,0,7);ctx.clip();
        for(let x=-R;x<R;x+=22){ctx.fillStyle=(x/22|0)%2?'#9a6e4c':'#8a6247';ctx.fillRect(x,-R,22,2*R);ctx.fillStyle='#00000026';ctx.fillRect(x+20,-R,2,2*R)}
        ctx.restore();
        ctx.strokeStyle='#e9dcc0';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,R,R*sy,0,0,7);ctx.stroke();
        ctx.strokeStyle='#6b4a36';ctx.setLineDash([5,7]);ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,R-1,(R-1)*sy,0,0,7);ctx.stroke();ctx.setLineDash([]);
        for(const r of ripples){ctx.strokeStyle=`rgba(220,245,245,${1-r.t/1.2})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(r.x,r.y*sy,8+r.t*30,(8+r.t*30)*sy,0,0,7);ctx.stroke()}
        const sorted=[...all].sort((a,b)=>a.y-b.y);ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const b of sorted){const py=b.y*sy;ctx.save();ctx.translate(b.x,py);
          if(b.out){const s=Math.max(0,1-b.fall*1.6);if(s<=0){ctx.restore();continue}ctx.translate(0,b.fall*14);ctx.scale(s,s)}
          if(b.dashT>0){ctx.fillStyle='#ffffff40';ctx.beginPath();ctx.ellipse(0,0,18,7,0,0,7);ctx.fill()}
          A.drawAvatar(ctx,b.look,b.face,0);
          if(!b.out){ctx.fillStyle=b.isMe?'#ffc93c':'#ffffffcc';ctx.fillText(b.isMe?'You':b.name,0,-44-(b.look.hat==='antenna'?4:0))}
          ctx.restore()}
        ctx.globalAlpha=1;for(const p of parts){ctx.globalAlpha=Math.max(0,p.life*2);ctx.fillStyle=p.c;ctx.fillRect(p.x-2,p.y*sy-12,4,4)}ctx.globalAlpha=1;
        PW.draw(ctx);
        ctx.restore();PW.drawBar(ctx,10,26);
        if(!me.out&&!done){ctx.fillStyle='#0e2f3aa8';ctx.beginPath();ctx.roundRect(10,10,70,10,5);ctx.fill();ctx.fillStyle=me.cd<=0?'#ffc93c':'#bfe9ee';
          ctx.beginPath();ctx.roundRect(10,10,70*A.clamp(1-me.cd/1.1,0,1),10,5);ctx.fill();ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText(me.cd<=0?'dash ready':'dash',86,19)}
        if(pre>0){ctx.textAlign='center';ctx.font='400 48px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=pre>.5?'Ready...':'Rumble!';ctx.strokeText(s,W/2,vh*.2);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.2)}
      }
    };
  }
});
})();
