// Cannonball Dodge: pirate ships fire across the pier and mortars drop from the sky. Survive as long as you can and grab coins.
(()=>{
const A=Arcade,W=A.W;
A.register({
  id:'dodge',name:'Cannonball Dodge',tag:'Pirates are shelling the pier! Dodge cannonballs and mortars for as long as you can.',
  blurb:'Cannonballs fly across the pier from the pirate ships, and mortars drop where the red circles show. Keep moving and grab coins. You have 3 hearts, plus one for each Extra heart upgrade. The barrage gets heavier the longer you last.',
  how:['Move with the arrow keys or WASD','Red arrows warn where a cannonball will cross','Red circles show where mortars land','Coins are worth bonus gold'],
  pad:['left','up','down','right'],topdown:true,fmt:s=>s+' s',
  thumb(c,w,h){c.fillStyle='#8a6247';c.fillRect(0,0,w,h);c.fillStyle='#6b4a36';for(let y=0;y<h;y+=12)c.fillRect(0,y,w,2);c.strokeStyle='#e8466a';c.lineWidth=2;c.beginPath();c.arc(84,30,12,0,7);c.stroke();
    c.fillStyle='#14303a';for(const [x,y] of [[20,60],[100,80]]){c.beginPath();c.arc(x,y,6,0,7);c.fill()}c.save();c.translate(55,70);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats,H=env.viewH,T0=44;
    const me={x:W/2,y:(H+T0)/2,face:1,inv:0};
    let t=0,balls=[],warns=[],mortars=[],coins=[],hearts=3+(st.hearts||0),got=0,done=false,spawn=1.2,mspawn=3,cspawn=1.5,parts=[],pops=[];
    function cannon(){const side=Math.random()*4|0,sp=A.rnd(170,230)+t*2;let x,y,vx,vy;
      if(side<2){y=A.rnd(T0+20,H-20);x=side?W+10:-10;vx=side?-sp:sp;vy=0}else{x=A.rnd(20,W-20);y=side===2?T0-10:H+10;vy=side===2?sp:-sp;vx=0}
      warns.push({x,y,vx,vy,t:.8})}
    function hit(txt){if(me.inv>0)return;hearts--;me.inv=1.5;A.puff(parts,me.x,me.y-14,14,'#f2a541',150);pops.push({x:me.x,y:me.y-40,t:0,txt});if(hearts<=0)end()}
    function end(){done=true;const s=Math.floor(t);env.finish({score:s,big:s+' seconds',title:s>=60?'Unsinkable!':'Hit!',lines:[`${got} coins grabbed`],gold:Math.round(s*.8)+got*2,delay:700})}
    return{
      get dbg(){return{me,balls,warns,mortars,coins,t,hearts}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1);if(done)return;
        t+=dt;me.inv=Math.max(0,me.inv-dt);
        const k=env.keys,sp=190*st.speed;let ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);const l=Math.hypot(ix,iy);if(l){ix/=l;iy/=l;if(ix)me.face=Math.sign(ix)}
        me.x=A.clamp(me.x+ix*sp*dt,14,W-14);me.y=A.clamp(me.y+iy*sp*dt,T0+24,H-6);
        spawn-=dt;if(spawn<=0){spawn=Math.max(.35,1.3-t*.015)*A.rnd(.7,1.2);cannon();if(t>30&&Math.random()<.3)cannon()}
        mspawn-=dt;if(mspawn<=0&&t>4){mspawn=Math.max(.8,3-t*.03)*A.rnd(.7,1.2);const tx=Math.random()<.5?me.x+A.rnd(-30,30):A.rnd(20,W-20),ty=Math.random()<.5?me.y+A.rnd(-30,30):A.rnd(T0+30,H-20);mortars.push({x:A.clamp(tx,20,W-20),y:A.clamp(ty,T0+30,H-10),t:1.4,r:30})}
        cspawn-=dt;if(cspawn<=0){cspawn=A.rnd(1.5,3);if(coins.length<4)coins.push({x:A.rnd(20,W-20),y:A.rnd(T0+30,H-20),t:8})}
        for(const w of warns){w.t-=dt;if(w.t<=0){w.gone=true;balls.push({x:w.x,y:w.y,vx:w.vx,vy:w.vy})}}warns=warns.filter(w=>!w.gone);
        for(const b of balls){b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.hypot(b.x-me.x,b.y-(me.y-12))<16)hit('Boom!');if(b.x<-30||b.x>W+30||b.y<T0-30||b.y>H+30)b.gone=true}balls=balls.filter(b=>!b.gone);
        for(const m of mortars){m.t-=dt;if(m.t<=0){m.gone=true;A.puff(parts,m.x,m.y,16,'#f2a541',160);A.puff(parts,m.x,m.y,8,'#5a6478',100);if(Math.hypot(m.x-me.x,(m.y-me.y)*1.2)<m.r)hit('Kaboom!')}}mortars=mortars.filter(m=>!m.gone);
        for(const c of coins){c.t-=dt;if(Math.hypot(c.x-me.x,c.y-(me.y-10))<18+st.magnet*.15){c.gone=true;got++;pops.push({x:c.x,y:c.y-10,t:0,txt:'+1'});A.puff(parts,c.x,c.y,6,'#ffc93c',90)}if(c.t<=0)c.gone=true}coins=coins.filter(c=>!c.gone);
      },
      hud(){return[['time',Math.floor(t)+'s'],['coins',String(got)],['hearts','♥'.repeat(Math.max(0,Math.min(hearts,6)))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;ctx.fillStyle='#2a8a96';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#8a6247';ctx.fillRect(0,T0,W,vh-T0);ctx.fillStyle='#6b4a36';for(let y=T0;y<vh;y+=18)ctx.fillRect(0,y,W,2);
        for(const c of coins){ctx.globalAlpha=c.t<2?.5+.5*Math.sin(tt*20):1;ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(c.x,c.y,7*Math.abs(Math.cos(tt*4+c.x))+1,7,0,0,7);ctx.fill();ctx.globalAlpha=1}
        for(const m of mortars){const k=1-m.t/1.4;ctx.strokeStyle='#e8466a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(m.x,m.y,m.r,m.r/1.2,0,0,7);ctx.stroke();ctx.fillStyle=`rgba(232,70,106,${.15+.25*k})`;ctx.beginPath();ctx.ellipse(m.x,m.y,m.r*k,m.r*k/1.2,0,0,7);ctx.fill();
          ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(m.x,m.y-m.t*220,6+k*3,0,7);ctx.fill()}
        for(const w of warns){ctx.fillStyle=`rgba(232,70,106,${.5+.5*Math.sin(tt*20)})`;const x=A.clamp(w.x,10,W-10),y=A.clamp(w.y,T0+10,vh-10),a=Math.atan2(w.vy,w.vx);ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-8);ctx.lineTo(-6,8);ctx.fill();ctx.restore()}
        if(!(me.inv>0&&Math.floor(tt*12)%2)){ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(me.x,me.y+1,12,4,0,0,7);ctx.fill();ctx.save();ctx.translate(me.x,me.y);A.drawAvatar(ctx,env.look,me.face,0,false);ctx.restore()}
        for(const b of balls){ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(b.x,b.y,8,0,7);ctx.fill();ctx.fillStyle='#ffffff40';ctx.beginPath();ctx.arc(b.x-2.5,b.y-2.5,2.5,0,7);ctx.fill()}
        A.drawParts(ctx,parts);
        ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*24);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*24)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
