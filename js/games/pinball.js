// Pinball Pier: a seaside pinball table. Left and right work the flippers; three balls (plus extra hearts).
(()=>{
const A=Arcade,W=A.W;
A.register({
  id:'pinball',name:'Pinball Pier',tag:'Flip the ball into bumpers and buoys on a seaside pinball table.',
  blurb:'Keep the ball alive with the two flippers. Bumpers score points, and knocking down all four buoy targets raises your multiplier. You get three balls, plus one for each Extra heart upgrade.',
  how:['Left arrow / A works the left flipper','Right arrow / D works the right flipper','Space or Jump works both flippers','Hit all 4 buoys to raise the multiplier'],
  pad:['left','jump','right'],jumpLabel:'Both',fmt:s=>s.toLocaleString()+' pts',
  thumb(c,w,h){c.fillStyle='#14303a';c.fillRect(0,0,w,h);c.fillStyle='#e8602c';for(const [x,y] of [[40,30],[80,30],[60,55]]){c.beginPath();c.arc(x,y,10,0,7);c.fill()}
    c.strokeStyle='#ffc93c';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(25,88);c.lineTo(50,96);c.moveTo(95,88);c.lineTo(70,96);c.stroke();c.fillStyle='#d8dde2';c.beginPath();c.arc(64,74,5,0,7);c.fill()},
  create(env){
    const st=env.stats,H=env.viewH,R=7,G=520,L=Math.min(62,W*.17);
    const top=46,bot=H-26,lpX=W/2-L-22,rpX=W/2+L+22,pY=bot-40;
    // static walls: [ax,ay,bx,by,bounce,kind]
    const walls=[[12,top+40,12,pY-70,.5],[W-12,top+40,W-12,pY-70,.5],[12,top+40,52,top,.5],[W-12,top+40,W-52,top,.5],[52,top,W-52,top,.5],
      [12,pY-70,lpX,pY,.5],[W-12,pY-70,rpX,pY,.5],
      [44,pY-110,lpX-14,pY-38,1.25,'sling'],[W-44,pY-110,rpX+14,pY-38,1.25,'sling']];
    const by=top+Math.min(150,(pY-top)*.36);
    const bumpers=[{x:W/2-60,y:by-30,r:17},{x:W/2+60,y:by-30,r:17},{x:W/2,y:by+30,r:19}].map(b=>({...b,hit:0}));
    const targets=[0,1,2,3].map(i=>({x:W/2-75+i*50,y:top+26,down:false,flash:0}));
    const posts=[{x:W/2,y:pY-150,r:6},{x:70,y:by+60,r:6},{x:W-70,y:by+60,r:6}];
    const fl=[{x:lpX,s:1,a:.5,pa:.5,key:false},{x:rpX,s:-1,a:.5,pa:.5,key:false}];
    let ball=null,balls=3+(st.hearts||0),score=0,mult=1,done=false,serve=1,parts=[],pops=[],still=0,saved=0,used=0;
    const tip=f=>({x:f.x+f.s*Math.cos(f.a)*L,y:pY+Math.sin(f.a)*L});
    function newBall(){ball={x:W/2+(Math.random()-.5)*30,y:top+60,vx:(Math.random()-.5)*160,vy:0};still=0}
    function add(p,x,y,txt){const v=p*mult;score+=v;pops.push({x,y,t:0,txt:txt||('+'+v)})}
    function seg(ax,ay,bx,by,e,vs,kind){const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;let t=((ball.x-ax)*dx+(ball.y-ay)*dy)/l2;t=Math.max(0,Math.min(1,t));
      const cx=ax+dx*t,cy=ay+dy*t,ox=ball.x-cx,oy=ball.y-cy,d=Math.hypot(ox,oy),rad=R+(vs?5:2);if(d>=rad||d===0)return false;
      const nx=ox/d,ny=oy/d;ball.x=cx+nx*rad;ball.y=cy+ny*rad;const sx=vs?vs(cx,cy).x:0,sy=vs?vs(cx,cy).y:0,rvx=ball.vx-sx,rvy=ball.vy-sy,vn=rvx*nx+rvy*ny;
      if(vn<0){ball.vx-=(1+e)*vn*nx;ball.vy-=(1+e)*vn*ny;if(kind==='sling'&&-vn>60){ball.vx+=nx*160;ball.vy+=ny*160;add(10,ball.x,ball.y-14)}}return true}
    function circ(o,e,kick){const dx=ball.x-o.x,dy=ball.y-o.y,d=Math.hypot(dx,dy),rad=R+o.r;if(d>=rad||d===0)return false;const nx=dx/d,ny=dy/d;ball.x=o.x+nx*rad;ball.y=o.y+ny*rad;
      const vn=ball.vx*nx+ball.vy*ny;if(vn<0){ball.vx-=(1+e)*vn*nx;ball.vy-=(1+e)*vn*ny}if(kick){ball.vx+=nx*kick;ball.vy+=ny*kick}return true}
    function end(){done=true;env.finish({score,big:score.toLocaleString()+' pts',title:score>=15000?'Pinball wizard!':'Drained!',lines:[`Top multiplier x${mult}`],gold:Math.round(score/250),delay:700})}
    function step(dt){
      for(const f of fl){f.pa=f.a;const want=f.key?-.45:.5,sp=(f.key?22:12)*dt;f.a=f.a<want?Math.min(want,f.a+sp):Math.max(want,f.a-sp)}
      if(!ball)return;
      ball.vy+=G*dt;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
      for(const w of walls)seg(w[0],w[1],w[2],w[3],w[4],null,w[5]);
      for(const f of fl){const t=tip(f),om=(f.a-f.pa)/dt*f.s;// world angular speed
        seg(f.x,pY,t.x,t.y,.35,(cx,cy)=>({x:-om*(cy-pY),y:om*(cx-f.x)}))}
      for(const b of bumpers)if(circ(b,.6,260)){if(b.hit<=0){add(100,b.x,b.y-24);A.puff(parts,b.x,b.y,8,'#ffc93c',120)}b.hit=.15}
      for(const p of posts)circ(p,.5,0);
      for(const t of targets)if(!t.down&&Math.abs(ball.x-t.x)<15+R&&Math.abs(ball.y-t.y)<5+R){t.down=true;t.flash=.4;ball.vy=Math.abs(ball.vy)*.8+40;add(250,t.x,t.y+20);
        if(targets.every(q=>q.down)){mult++;add(1000,W/2,top+70,'All buoys! x'+mult);for(const q of targets)q.down=false;A.puff(parts,W/2,top+30,24,'#7fd3c6',180)}}
      const sp=Math.hypot(ball.vx,ball.vy);if(sp>1100){ball.vx*=1100/sp;ball.vy*=1100/sp}
      ball.x=A.clamp(ball.x,12+R,W-12-R);if(ball.y<top+R){ball.y=top+R;ball.vy=Math.abs(ball.vy)}
    }
    return{
      get dbg(){return{ball,fl,score,balls,mult,bumpers,targets}},
      update(dt){
        parts=A.stepParts(parts,dt,0);pops=pops.filter(p=>(p.t+=dt)<1);for(const b of bumpers)b.hit-=dt;for(const t of targets)t.flash-=dt;if(done)return;
        const k=env.keys;fl[0].key=!!(k.left||k.jump);fl[1].key=!!(k.right||k.jump);
        if(serve>0){serve-=dt;if(serve<=0)newBall()}
        const n=8;for(let i=0;i<n;i++)step(dt/n);
        if(ball){
          if(Math.hypot(ball.vx,ball.vy)<25)still+=dt;else still=0;
          if(still>3){ball.vy=-380;ball.vx=(Math.random()-.5)*200;still=0;pops.push({x:ball.x,y:ball.y-20,t:0,txt:'Nudge!'})}
          if(ball.y>H+20){ball=null;used++;
            if(used===1&&st.magnet&&!saved){saved=1;serve=1;pops.push({x:W/2,y:H*.5,t:0,txt:'Ball saved by the magnet!'})}
            else{balls--;if(balls<=0)end();else{serve=1.2;pops.push({x:W/2,y:H*.5,t:0,txt:balls+(balls===1?' ball left':' balls left')})}}}
        }
      },
      hud(){return[['score',score.toLocaleString()],['balls',String(balls)],['multi','x'+mult]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#14303a');g.addColorStop(1,'#1f4a5a');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffffff10';for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(W/2,by,40+i*40,0,7);ctx.fill()}
        ctx.lineCap='round';
        for(const w of walls){ctx.strokeStyle=w[5]?'#e8602c':'#9ad0f0';ctx.lineWidth=w[5]?6:4;ctx.beginPath();ctx.moveTo(w[0],w[1]);ctx.lineTo(w[2],w[3]);ctx.stroke()}
        for(const t of targets){ctx.fillStyle=t.down?'#ffffff30':(t.flash>0?'#fff':'#7fd3c6');ctx.beginPath();ctx.roundRect(t.x-14,t.y-5,28,10,4);ctx.fill();if(!t.down){ctx.fillStyle='#c8553d';ctx.fillRect(t.x-3,t.y-5,6,10)}}
        for(const p of posts){ctx.fillStyle='#d8dde2';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}
        for(const b of bumpers){const on=b.hit>0;ctx.fillStyle=on?'#fff6d0':'#e8602c';ctx.beginPath();ctx.arc(b.x,b.y,b.r+(on?3:0),0,7);ctx.fill();
          ctx.fillStyle=on?'#ffc93c':'#ffc93c';ctx.beginPath();ctx.arc(b.x,b.y,b.r*.55,0,7);ctx.fill();ctx.strokeStyle='#fff8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,b.r-3,0,7);ctx.stroke()}
        for(const f of fl){const t=tip(f);ctx.strokeStyle='#ffc93c';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(f.x,pY);ctx.lineTo(t.x,t.y);ctx.stroke();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(f.x,pY,3,0,7);ctx.fill()}
        // the player rides along at the bottom, cheering
        ctx.save();ctx.translate(30,vh-4);ctx.scale(.6,.6);A.drawAvatar(ctx,env.look,1,0,false);ctx.restore();
        if(ball){ctx.fillStyle='#d8dde2';ctx.beginPath();ctx.arc(ball.x,ball.y,R,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ball.x-2,ball.y-2,2.5,0,7);ctx.fill()}
        A.drawParts(ctx,parts);
        ctx.font='400 16px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*24);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*24)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
