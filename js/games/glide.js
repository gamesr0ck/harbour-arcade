// Gull Glide: flap a seagull-suited climber through gaps between ship masts.
(()=>{
const A=Arcade,W=A.W,G=1250,FLAP=390,SPD=130,GAPW=46;
A.register({
  id:'glide',name:'Gull Glide',tag:'Strap on gull wings and flap through the gaps between ship masts.',
  blurb:'Every press is a flap. Glide between the masts without touching them, grab coins on the way. The harbour gets busier the further you fly.',
  how:['Flap with Space, W, Up or tap','Fly through the gaps between masts','Coins are worth 1 gold each','Extra hearts let you survive a bump'],
  pad:['jump'],jumpLabel:'Flap',tapJump:true,fmt:s=>s+(s===1?' mast':' masts'),
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f2a07a');g.addColorStop(1,'#5b7fd1');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#6b4a36';c.fillRect(70,0,10,26);c.fillRect(70,58,10,h);c.fillStyle='#f4f1e8';c.fillRect(66,22,18,4);c.fillRect(66,58,18,4);
    c.save();c.translate(36,50);A.drawAvatar(c,A.S.look,1,0,false);c.fillStyle='#f4f1e8';c.beginPath();c.ellipse(-6,-16,10,4,-.5,0,7);c.fill();c.restore()},
  create(env){
    const st=env.stats;
    const P={x:90,y:0,vy:0,hurt:0,tilt:0};
    let masts=[],coins=[],parts=[],pops=[],score=0,gold=0,lives=1+st.hearts,done=false,started=false,t=0,dist=0,nextX=W+60;
    const vh=()=>env.viewH,sea=()=>vh()-40;
    P.y=vh()*.45;
    function spawn(x){const n=score,gap=Math.max(118,170-n*2.2)*Math.sqrt(st.jump)**.3,mid=A.rnd(90+gap/2,sea()-40-gap/2);
      masts.push({x,top:mid-gap/2,bot:mid+gap/2,passed:false,sway:n>12?A.rnd(0,1):0,ph:Math.random()*6});
      if(Math.random()<.7)coins.push({x:x+GAPW/2+A.rnd(60,90),y:mid+A.rnd(-gap/3,gap/3),got:false})}
    function hit(){if(P.hurt>0)return;lives--;P.hurt=1.2;A.puff(parts,P.x,P.y,14,'#f4f1e8',150);if(lives<=0)end()}
    function end(){if(done)return;done=true;env.finish({score,big:score+(score===1?' mast':' masts'),title:score>=25?'Sky captain!':'Splashdown!',lines:[`${gold} coin${gold===1?'':'s'} grabbed`],gold:score*2+gold,delay:700})}
    return{
      get dbg(){return{P,masts,score}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.8);t+=dt;P.hurt=Math.max(0,P.hurt-dt);
        const pr=env.pressed();
        if(done){P.vy+=G*dt;P.y=Math.min(sea(),P.y+P.vy*dt);return}
        if(!started){P.y=vh()*.45+Math.sin(t*3)*6;if(pr){started=true;P.vy=-FLAP}else return}
        if(pr){P.vy=-FLAP*Math.sqrt(st.jump)**.4;A.puff(parts,P.x-10,P.y-10,3,'#ffffff88',50)}
        P.vy=Math.min(P.vy+G*dt,560);P.y+=P.vy*dt;P.tilt=A.clamp(P.vy/900,-.4,.5);
        const sp=(SPD+Math.min(80,score*2))*dt;dist+=sp;
        for(const m of masts){m.x-=sp;if(m.sway){const o=Math.sin(t*1.5+m.ph)*.6;m.top+=o;m.bot+=o}}
        for(const c of coins)c.x-=sp;
        nextX-=sp;if(nextX<W+40){spawn(nextX+GAPW);nextX+=A.rnd(170,210)}
        masts=masts.filter(m=>m.x>-60);coins=coins.filter(c=>c.x>-20&&!c.got);
        if(P.y<10){P.y=10;P.vy=0}
        if(P.y>sea()-6){P.y=sea()-6;P.vy=-FLAP*.8;hit()}
        for(const m of masts){if(!m.passed&&m.x+GAPW<P.x){m.passed=true;score++;pops.push({x:P.x,y:P.y-30,t:0,txt:'+1'})}
          if(P.x+10>m.x&&P.x-10<m.x+GAPW&&(P.y-22<m.top||P.y>m.bot)){hit();if(P.hurt>1.1){P.vy=P.y<(m.top+m.bot)/2?120:-FLAP*.6}}}
        for(const c of coins)if(!c.got&&Math.hypot(c.x-P.x,c.y-(P.y-12))<18+st.magnet*.2){c.got=true;gold++;A.puff(parts,c.x,c.y,8,'#ffc93c',100)}
      },
      hud(){return[['masts',String(score)],['coins',String(gold)],['hearts','♥'.repeat(Math.max(0,lives))]]},
      draw(ctx,h){
        const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f2a07a');g.addColorStop(.6,'#c46a8a');g.addColorStop(1,'#4a4f73');ctx.fillStyle=g;ctx.fillRect(0,0,W,h);
        ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(W*.75,h*.3,40,0,7);ctx.fill();
        ctx.fillStyle='#ffffff30';for(let i=0;i<5;i++){const x=((i*97-dist*.3)%(W+80)+W+80)%(W+80)-40;ctx.beginPath();ctx.ellipse(x,60+i*35,34,10,0,0,7);ctx.fill()}
        for(const m of masts){ctx.fillStyle='#6b4a36';ctx.fillRect(m.x+GAPW/2-6,0,12,m.top);ctx.fillRect(m.x+GAPW/2-6,m.bot,12,h);
          ctx.fillStyle='#f4f1e8';ctx.fillRect(m.x,m.top-8,GAPW,8);ctx.fillRect(m.x,m.bot,GAPW,8);
          ctx.fillStyle='#e9dcc0';ctx.beginPath();ctx.moveTo(m.x+GAPW/2+6,m.bot+20);ctx.lineTo(m.x+GAPW/2+40,m.bot+60);ctx.lineTo(m.x+GAPW/2+6,m.bot+90);ctx.fill();
          ctx.fillStyle='#c8553d';ctx.beginPath();ctx.moveTo(m.x+GAPW/2,m.top-30);ctx.lineTo(m.x+GAPW/2+22,m.top-24);ctx.lineTo(m.x+GAPW/2,m.top-18);ctx.fill()}
        for(const c of coins){ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(c.x,c.y,6*Math.abs(Math.cos(t*4+c.x*.05))+1,6,0,0,7);ctx.fill()}
        ctx.fillStyle='#2a6f8f';ctx.fillRect(0,sea(),W,h);ctx.strokeStyle='#bfe9ee66';ctx.lineWidth=2;ctx.beginPath();for(let x=0;x<=W;x+=10)ctx.lineTo(x,sea()+Math.sin(x*.06+t*3)*3);ctx.stroke();
        ctx.save();ctx.translate(P.x,P.y);ctx.rotate(P.tilt);if(P.hurt>0&&Math.floor(P.hurt*10)%2)ctx.globalAlpha=.4;
        const fl=Math.sin(t*(P.vy<0?30:8))*.6;ctx.fillStyle='#f4f1e8';for(const s of[-1,1]){ctx.save();ctx.translate(-4,-16);ctx.rotate(-.3+fl*s*.2);ctx.beginPath();ctx.ellipse(-10,0,14,4,0,0,7);ctx.fill();ctx.restore()}
        A.drawAvatar(ctx,env.look,1,0,false);ctx.restore();ctx.globalAlpha=1;
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        if(!started){ctx.font='800 14px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText('Press to flap!',W/2,h*.3)}
      }
    };
  }
});
})();
