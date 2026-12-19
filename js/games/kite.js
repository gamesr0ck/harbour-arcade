// Kite Flyer: hold to lift your kite, let go to dip. Dodge gulls and storm clouds, catch stars.
(()=>{
const A=Arcade,W=A.W;
A.register({
  id:'kite',name:'Kite Flyer',tag:'Hold to lift your kite, let go to dip. Dodge gulls and storm clouds.',
  blurb:'You run along the beach flying a kite. Hold the button and the wind lifts it; let go and it dips. Catch stars, dodge seagulls and dark storm clouds. Every hit tangles the string: 3 tangles and you are done.',
  how:['Hold Space, W, Up or press and hold the screen to lift','Let go to dip','Stars are 1 point, rainbow stars 5','Extra hearts give more tangles'],
  pad:['jump'],jumpLabel:'Lift',tapJump:true,fmt:s=>s+' pts',
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9ad0f0');g.addColorStop(1,'#f2e6c0');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#e8602c';c.beginPath();c.moveTo(70,10);c.lineTo(84,26);c.lineTo(70,44);c.lineTo(56,26);c.fill();c.strokeStyle='#14303a';c.lineWidth=1;c.beginPath();c.moveTo(70,44);c.quadraticCurveTo(50,70,30,80);c.stroke();
    c.fillStyle='#ffc93c';c.beginPath();c.arc(100,30,4,0,7);c.fill();c.save();c.translate(30,86);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats;
    const K={x:W*.58,y:0,vy:0,tilt:0,hurt:0};
    let things=[],parts=[],pops=[],score=0,dist=0,lives=3+st.hearts,done=false,t=0,spawn=1,started=false;
    const ground=()=>env.viewH-40;K.y=env.viewH*.4;
    function end(){done=true;env.finish({score,big:score+' pts',title:score>=60?'Sky dancer!':'Tangled up!',lines:[`Flew ${Math.floor(dist)} m`],gold:Math.round(score*.8+dist/40),delay:700})}
    return{
      get dbg(){return{K,things,score}},
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,100);pops=pops.filter(p=>(p.t+=dt)<.8);K.hurt=Math.max(0,K.hurt-dt);
        env.pressed();if(done){K.vy+=200*dt;K.y=Math.min(ground(),K.y+K.vy*dt);return}
        const lift=env.keys.jump;if(lift)started=true;if(!started)return;
        K.vy+=(lift?-520*Math.sqrt(st.jump):420)*dt;K.vy=A.clamp(K.vy,-240,240);K.y+=K.vy*dt;K.tilt=K.vy/600;
        if(K.y<30){K.y=30;K.vy=0}if(K.y>ground()-60){K.y=ground()-60;K.vy=Math.min(0,K.vy);if(K.hurt<=0)hit()}
        const sp=(110+Math.min(110,dist/25))*st.speed**.3;dist+=sp*dt/4;
        spawn-=dt;if(spawn<=0){spawn=A.rnd(.5,1)*Math.max(.5,1-dist/2000);const r=Math.random(),y=A.rnd(50,ground()-90);
          if(r<.45)things.push({k:Math.random()<.1?'rainbow':'star',x:W+20,y});else if(r<.8)things.push({k:'gull',x:W+20,y,ph:Math.random()*6,vy:A.rnd(-20,20)});else things.push({k:'cloud',x:W+40,y,r:A.rnd(20,30)})}
        for(const o of things){o.x-=sp*(o.k==='gull'?1.5:1)*dt;if(o.k==='gull'){o.y+=Math.sin(t*3+o.ph)*30*dt+o.vy*dt}
          if(!o.got){const d=Math.hypot(o.x-K.x,o.y-K.y),rr=o.k==='cloud'?o.r+8:o.k==='gull'?16:18+st.magnet*.15;
            if(d<rr){if(o.k==='star'||o.k==='rainbow'){o.got=true;const v=o.k==='rainbow'?5:1;score+=v;pops.push({x:o.x,y:o.y,t:0,txt:'+'+v});A.puff(parts,o.x,o.y,10,'#ffc93c',110)}else if(K.hurt<=0){o.got=o.k==='gull';hit()}}}}
        things=things.filter(o=>o.x>-50&&!(o.got&&o.k!=='cloud'));
      },
      hud(){return[['points',String(score)],['distance',Math.floor(dist)+' m'],['tangles left',String(Math.max(0,lives))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000,g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#7fc0ea');g.addColorStop(1,'#f7ecc8');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffffff80';for(let i=0;i<5;i++){const x=((i*110-dist*1.2)%(W+120)+W+120)%(W+120)-60;ctx.beginPath();ctx.ellipse(x,50+i*45,40,12,0,0,7);ctx.fill()}
        ctx.fillStyle='#2a8a96';ctx.fillRect(0,ground()-14,W,14);ctx.fillStyle='#e9cf98';ctx.fillRect(0,ground(),W,vh);A.tex(ctx,'sand',0,ground(),W,vh);
        for(const o of things){if(o.k==='star'||o.k==='rainbow'){ctx.fillStyle=o.k==='rainbow'?`hsl(${(tt*200)%360},90%,60%)`:'#ffc93c';ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2+tt,r=i%2?3.5:8;ctx.lineTo(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r)}ctx.fill()}
          else if(o.k==='gull'){const w=Math.sin(tt*12+o.ph)*6;ctx.strokeStyle='#f4f1e8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(o.x-12,o.y-w);ctx.quadraticCurveTo(o.x-4,o.y-6,o.x,o.y);ctx.quadraticCurveTo(o.x+4,o.y-6,o.x+12,o.y-w);ctx.stroke();ctx.fillStyle='#ffc93c';ctx.fillRect(o.x-6,o.y-1,4,2)}
          else{ctx.fillStyle='#4a4f73';for(const [dx,dy,r] of [[-o.r*.6,4,o.r*.6],[0,0,o.r*.8],[o.r*.6,4,o.r*.6]]){ctx.beginPath();ctx.arc(o.x+dx,o.y+dy,r,0,7);ctx.fill()}ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(o.x,o.y+8);ctx.lineTo(o.x-4,o.y+16);ctx.lineTo(o.x+2,o.y+16);ctx.lineTo(o.x-2,o.y+26);ctx.stroke()}}
        const px=70,py=ground();ctx.strokeStyle='#14303a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px+8,py-18);ctx.quadraticCurveTo((px+K.x)/2,(py+K.y)/2+40,K.x,K.y+16);ctx.stroke();
        ctx.save();ctx.translate(px,py);A.drawAvatar(ctx,env.look,1,Math.sin(tt*14)*.05);ctx.restore();
        ctx.save();ctx.translate(K.x,K.y);ctx.rotate(K.tilt);if(K.hurt>0&&Math.floor(K.hurt*10)%2)ctx.globalAlpha=.4;const col=env.look.body||'#e8602c';
        ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(14,0);ctx.lineTo(0,18);ctx.lineTo(-14,0);ctx.fill();ctx.fillStyle=A.shade(col,-.25);ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(14,0);ctx.lineTo(0,0);ctx.fill();ctx.beginPath();ctx.moveTo(0,18);ctx.lineTo(-14,0);ctx.lineTo(0,0);ctx.fill();
        ctx.strokeStyle='#c8553d';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,18);for(let i=1;i<5;i++)ctx.lineTo(Math.sin(tt*6+i)*5-i*3,18+i*7);ctx.stroke();ctx.restore();ctx.globalAlpha=1;
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.fillStyle='#ffe48a';ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        if(!started){ctx.font='800 14px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.fillText('Hold to lift the kite!',W/2,vh*.25)}
      }
    };
    function hit(){K.hurt=1.3;lives--;A.puff(parts,K.x,K.y,14,'#f4f1e8',140);pops.push({x:K.x,y:K.y-20,t:0,txt:'Tangled!'});if(lives<=0)end()}
  }
});
})();
