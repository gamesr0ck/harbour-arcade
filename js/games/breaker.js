// Barnacle Breaker: bounce a pearl off your surfboard to knock the barnacles off the old hull.
(()=>{
const A=Arcade,W=A.W;
A.register({
  id:'breaker',name:'Barnacle Breaker',tag:'Bounce a pearl off your surfboard and knock every barnacle off the old ship hull.',
  blurb:'Steer the surfboard to bounce the pearl into the barnacles. Some take two hits. Catch falling shells for a wide board, an extra pearl or a life. Clear the hull to move to the next one. You have 3 pearls, plus one for each Extra heart upgrade.',
  how:['Steer with the arrow keys or A and D','Space or Jump launches the pearl','Hit the pearl with the board edge to angle it','Shell magnet makes the board a bit wider'],
  pad:['left','jump','right'],jumpLabel:'Launch',fmt:s=>s.toLocaleString()+' pts',
  thumb(c,w,h){c.fillStyle='#5a3a2a';c.fillRect(0,0,w,h);const cs=['#d8dde2','#9aa7b4','#c8a0a0'];for(let r=0;r<4;r++)for(let i=0;i<6;i++){c.fillStyle=cs[(r+i)%3];c.beginPath();c.ellipse(12+i*20,12+r*12,8,5,0,0,7);c.fill()}
    c.fillStyle='#ffc93c';c.beginPath();c.roundRect(w/2-18,h-12,36,6,3);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(w/2+10,h-40,4,0,7);c.fill()},
  create(env){
    const st=env.stats,H=env.viewH,PY=H-34;
    let lvl=0,bricks=[],balls=[],drops=[],score=0,lives=3+(st.hearts||0),done=false,next=1,parts=[],pops=[],wide=0,held=true;
    const pad={x:W/2,w:64+(st.magnet||0)*.15};
    const bw=36,bh=16,gap=4;
    function build(){lvl++;bricks=[];const cols=8,ox=(W-cols*(bw+gap)+gap)/2,rows=Math.min(9,4+lvl);
      const shape=lvl%3;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){if(shape===1&&(r+c)%2===1&&r>1)continue;if(shape===2&&Math.abs(c-3.5)<r*.5-1.5)continue;
        const hp=r<Math.min(3,lvl-1)?2:1;bricks.push({x:ox+c*(bw+gap),y:60+r*(bh+gap),hp,max:hp,t:0})}
      serve()}
    function serve(){balls=[{x:pad.x,y:PY-8,vx:0,vy:0}];held=true}
    function launch(){if(!held)return;held=false;const sp=340+lvl*25;for(const b of balls){const a=-Math.PI/2+A.rnd(-.4,.4);b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp}}
    function end(){done=true;env.finish({score,big:score.toLocaleString()+' pts',title:lvl>=4?'Spotless hull!':'Out of pearls!',lines:[`Reached hull ${lvl}`],gold:Math.round(score/30),delay:700})}
    return{
      get dbg(){return{pad,balls,bricks,lvl,score,lives,held}},
      update(dt){
        parts=A.stepParts(parts,dt,500);pops=pops.filter(p=>(p.t+=dt)<.9);if(done){env.pressed();return}
        if(next>0){next-=dt;env.pressed();if(next<=0)build();return}
        const k=env.keys,sp=380*st.speed;pad.x=A.clamp(pad.x+((k.right?1:0)-(k.left?1:0))*sp*dt,pad.w/2+6,W-pad.w/2-6);
        wide=Math.max(0,wide-dt);const pw=pad.w*(wide>0?1.5:1);
        if(env.pressed()||k.jump)launch();
        if(held){for(const b of balls){b.x=pad.x;b.y=PY-8}}
        const n=4;for(let s=0;s<n;s++){const h=dt/n;
          for(const b of balls){if(held)break;b.x+=b.vx*h;b.y+=b.vy*h;
            if(b.x<6){b.x=6;b.vx=Math.abs(b.vx)}if(b.x>W-6){b.x=W-6;b.vx=-Math.abs(b.vx)}if(b.y<44){b.y=44;b.vy=Math.abs(b.vy)}
            if(b.vy>0&&b.y>PY-6&&b.y<PY+6&&Math.abs(b.x-pad.x)<pw/2+5){const off=(b.x-pad.x)/(pw/2),v=Math.hypot(b.vx,b.vy)*1.01,a=-Math.PI/2+A.clamp(off,-1,1)*1.05;b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.y=PY-6}
            for(const br of bricks){if(br.hp<=0)continue;if(b.x>br.x-5&&b.x<br.x+bw+5&&b.y>br.y-5&&b.y<br.y+bh+5){
              const ox=Math.min(b.x-(br.x-5),br.x+bw+5-b.x),oy=Math.min(b.y-(br.y-5),br.y+bh+5-b.y);if(ox<oy)b.vx=-b.vx;else b.vy=-b.vy;
              br.hp--;br.t=.15;if(br.hp<=0){score+=10*lvl;A.puff(parts,br.x+bw/2,br.y+bh/2,8,'#d8dde2',120);if(Math.random()<.12)drops.push({x:br.x+bw/2,y:br.y,k:['wide','multi','life'][Math.random()<.15?2:Math.random()*2|0]})}else score+=2;break}}}}
        for(const d of drops){d.y+=140*dt;if(d.y>PY-8&&d.y<PY+8&&Math.abs(d.x-pad.x)<pw/2+8){d.got=true;
            if(d.k==='wide'){wide=12;pops.push({x:d.x,y:PY-20,t:0,txt:'Wide board!'})}else if(d.k==='life'){lives++;pops.push({x:d.x,y:PY-20,t:0,txt:'+1 pearl'})}
            else{const src=balls[0];if(src){for(const a of [-.5,.5]){const v=Math.hypot(src.vx,src.vy)||320,ang=Math.atan2(src.vy,src.vx)+a;balls.push({x:src.x,y:src.y,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v})}pops.push({x:d.x,y:PY-20,t:0,txt:'Triple pearl!'})}}}}
        drops=drops.filter(d=>!d.got&&d.y<H+10);
        for(const b of balls)if(b.y>H+10)b.lost=true;balls=balls.filter(b=>!b.lost);
        if(!balls.length){lives--;if(lives<=0){end();return}pops.push({x:W/2,y:H*.5,t:0,txt:lives+(lives===1?' pearl left':' pearls left')});serve()}
        for(const br of bricks)br.t-=dt;bricks=bricks.filter(br=>br.hp>0||br.t>0);
        if(!bricks.some(br=>br.hp>0)){score+=100*lvl;pops.push({x:W/2,y:H*.45,t:0,txt:'Hull '+lvl+' clean! +'+100*lvl});next=1.4;drops=[]}
      },
      hud(){return[['score',score.toLocaleString()],['hull',String(Math.max(1,lvl))],['pearls',String(lives)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;ctx.fillStyle='#4a3024';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#5a3a2a';for(let y=40;y<vh;y+=22)ctx.fillRect(0,y,W,2);
        const g=ctx.createLinearGradient(0,PY-20,0,vh);g.addColorStop(0,'#2a8a9600');g.addColorStop(1,'#2a8a96');ctx.fillStyle=g;ctx.fillRect(0,PY-20,W,vh);
        for(const br of bricks){if(br.hp<=0){ctx.globalAlpha=Math.max(0,br.t/.15)}ctx.fillStyle=br.max>1?(br.hp>1?'#9aa7b4':'#c8c0b0'):'#d8dde2';ctx.beginPath();ctx.ellipse(br.x+bw/2,br.y+bh/2,bw/2,bh/2,0,0,7);ctx.fill();
          ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(br.x+bw/2,br.y+bh/2+1,bw/4,bh/4,0,0,7);ctx.fill();if(br.t>0){ctx.fillStyle='#fff8';ctx.beginPath();ctx.ellipse(br.x+bw/2,br.y+bh/2,bw/2,bh/2,0,0,7);ctx.fill()}ctx.globalAlpha=1}
        for(const d of drops){ctx.fillStyle=d.k==='wide'?'#ffc93c':d.k==='life'?'#e8466a':'#7fd3c6';ctx.beginPath();ctx.arc(d.x,d.y,7,Math.PI,0);ctx.lineTo(d.x,d.y+6);ctx.fill();ctx.fillStyle='#14303a';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(d.k==='wide'?'W':d.k==='life'?'♥':'3',d.x,d.y+2)}
        const pw=pad.w*(wide>0?1.5:1);ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(pad.x,PY+3,pw/2,6,0,0,7);ctx.fill();ctx.fillStyle='#e8602c';ctx.fillRect(pad.x-pw/2+8,PY+2,pw-16,2);
        ctx.save();ctx.translate(pad.x,PY);ctx.scale(.7,.7);A.drawAvatar(ctx,env.look,1,0,false);ctx.restore();
        for(const b of balls){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(b.x,b.y,6,0,7);ctx.fill();ctx.fillStyle='#bfe9ee';ctx.beginPath();ctx.arc(b.x-2,b.y-2,2,0,7);ctx.fill()}
        A.drawParts(ctx,parts);
        ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        if(held&&!done&&next<=0){ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#bfe9ee';ctx.fillText('Press Space / Launch',W/2,PY-60)}
      }
    };
  }
});
})();
