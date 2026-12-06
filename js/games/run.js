// Rooftop Dash: auto-runner over harbour warehouse roofs. Jump the gaps and chimneys, grab coins.
(()=>{
const A=Arcade,W=A.W,PX=30,G=2100,BASEJ=680;
const ROOF=['#7a3b3b','#5b4a6e','#3f5a6a','#6b4a36'];
A.register({
  id:'run',name:'Rooftop Dash',tag:'Run the warehouse roofs at dusk. Jump gaps and chimneys, grab every coin.',
  blurb:'You run on your own across the warehouse roofs. Time your jumps over the gaps and chimneys and grab the coins on the way.',
  how:['Jump with Space, W, Up or tap the screen','Hold jump to go higher','Land on chimneys, but don’t run into them','Each coin is 1 gold, plus gold for distance'],
  pad:['jump'],tapJump:true,fmt:s=>s+' m',
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2b2a5c');g.addColorStop(1,'#c46a8a');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#fff1c4';c.beginPath();c.arc(w-22,18,9,0,7);c.fill();
    c.fillStyle=ROOF[0];c.fillRect(0,60,52,30);c.fillStyle=ROOF[2];c.fillRect(74,52,60,40);c.fillStyle='#ffd36a';c.fillRect(10,70,6,6);c.fillRect(30,70,6,6);c.fillRect(86,64,6,6);
    c.fillStyle='#ffc93c';[[56,40],[64,34],[72,40]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,3.5,0,7);c.fill()});
    c.save();c.translate(40,50);A.drawAvatar(c,A.S.look,1,-.15,false);c.restore()},
  create(env){
    const st=env.stats,JV=BASEJ*Math.sqrt(st.jump);
    const P={x:40,y:-26,w:20,h:26,vy:0,ground:null,coyote:0,buf:0,sq:0,run:0};
    let airLeft=0,speed=190,dist=0,coins=0,done=false,dead='',camX=0,parts=[],t=0;
    const roofs=[{x:-200,y:0,w:640,c:ROOF[0]}],chims=[],gold=[];
    function addRoof(){
      const L=roofs[roofs.length-1],s=Math.max(speed,200)+60,air=2*BASEJ/G;
      const y=A.clamp(L.y+Math.round(A.rnd(-50,45)),-70,60),up=L.y-y;
      let gmax=s*air*.62;if(up>0)gmax*=1-up/160;
      const gap=Math.round(A.rnd(34,Math.max(46,Math.min(gmax,190)))),w=Math.round(A.rnd(150,400));
      const R={x:L.x+L.w+gap,y,w,c:ROOF[Math.random()*ROOF.length|0]};roofs.push(R);
      for(let i=0;i<5;i++){const k=i/4;gold.push({x:L.x+L.w-12+(gap+24)*k,y:Math.min(L.y,R.y)-34-Math.sin(k*Math.PI)*44,got:false})}
      if(w>220&&Math.random()<.75){const cw=Math.round(A.rnd(20,30)),ch=Math.round(A.rnd(22,40)),cx=Math.round(R.x+A.rnd(90,w-70));
        chims.push({x:cx,y:R.y-ch,w:cw,h:ch});if(Math.random()<.6)gold.push({x:cx+cw/2,y:R.y-ch-30,got:false})}
      else if(Math.random()<.5)for(let i=0;i<4;i++)gold.push({x:R.x+60+i*22,y:R.y-20,got:false});
    }
    while(roofs[roofs.length-1].x<W+400)addRoof();
    const solids=()=>roofs.concat(chims);
    function die(why){if(done)return;done=true;dead=why;A.puff(parts,P.x+P.w/2,P.y+P.h/2,20,'#ffc93c',200);
      const m=Math.floor(dist/PX);env.finish({score:m,big:m+' m',title:why==='fall'?'Missed the roof':'Bonk! Chimney',lines:[`${coins} coins grabbed`],gold:coins+Math.floor(m/20)})}
    return{
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt);for(const g of gold)if(g.got)g.t+=dt;
        if(done){env.pressed();P.vy+=G*dt;P.y+=P.vy*dt;return}
        speed=Math.min(330,speed+4*dt);
        const dx=speed*dt;P.x+=dx;dist+=dx;P.run+=dx;
        if(P.ground)P.coyote=.1;else P.coyote-=dt;
        if(env.pressed())P.buf=.14;P.buf-=dt;
        if(P.buf>0&&P.coyote>0){P.vy=-JV;P.buf=0;P.coyote=0;P.ground=null;P.sq=-.25;A.puff(parts,P.x+P.w/2,P.y+P.h,4,'#ffffff66',50)}
        else if(P.buf>0&&airLeft>0&&!P.ground){P.vy=-JV*.85;P.buf=0;airLeft--;P.sq=-.2;A.puff(parts,P.x+P.w/2,P.y+P.h,8,'#bfe9ee',90)}
        if(!env.keys.jump&&P.vy<-300)P.vy=-300;
        P.vy=Math.min(P.vy+G*dt,1000);
        const S=solids();
        for(const o of S){const oh=o.h||600;if(P.x+P.w>o.x&&P.x<o.x+o.w&&P.y+P.h>o.y+10&&P.y<o.y+oh){die('bonk');return}}
        const prevB=P.y+P.h;P.y+=P.vy*dt;P.ground=null;
        if(P.vy>=0)for(const o of S){if(P.x+P.w>o.x+1&&P.x<o.x+o.w-1&&prevB<=o.y+.5&&P.y+P.h>=o.y){P.y=o.y-P.h;if(P.vy>500)P.sq=.25;P.vy=0;P.ground=o;airLeft=st.air;break}}
        P.sq*=Math.pow(.0001,dt);
        if(P.y>420){die('fall');return}
        for(const g of gold){if(!g.got&&st.magnet){const dx=P.x+P.w/2-g.x,dy=P.y+P.h/2-g.y,d=Math.hypot(dx,dy);if(d<st.magnet&&d>1){g.x+=dx/d*420*dt;g.y+=dy/d*420*dt}}}
        for(const g of gold)if(!g.got&&Math.abs(g.x-(P.x+P.w/2))<18&&Math.abs(g.y-(P.y+P.h/2))<22){g.got=true;g.t=0;coins++;A.puff(parts,g.x,g.y,5,'#ffe48a',80)}
        camX+=(P.x-70-camX)*Math.min(1,dt*10);
        while(roofs[roofs.length-1].x<camX+W+400)addRoof();
        while(roofs.length>3&&roofs[1].x+roofs[1].w<camX-100)roofs.shift();
        while(chims.length&&chims[0].x<camX-100)chims.shift();
        while(gold.length&&gold[0].x<camX-60)gold.shift();
      },
      hud(){return[['coins',String(coins)],['distance',Math.floor(dist/PX)+' m']]},
      draw(ctx,vh){
        const base=vh*.64;
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#1f1d4a');g.addColorStop(.6,'#7a4a86');g.addColorStop(1,'#e98a7a');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.arc(280,vh*.16,26,0,7);ctx.fill();ctx.fillStyle='#fff6d033';ctx.beginPath();ctx.arc(280,vh*.16,40,0,7);ctx.fill();
        const layer=(par,colr,hmin,hmax,wd,yoff)=>{ctx.fillStyle=colr;const off=camX*par;const i0=Math.floor(off/wd)-1;
          for(let i=i0;i<i0+W/wd+3;i++){const hh=hmin+((i*7919)%97)/97*(hmax-hmin);ctx.fillRect(i*wd-off,base+yoff-hh,wd-6,hh+vh)}};
        layer(.15,'#3b2f63',60,140,46,-30);layer(.35,'#2c2550',30,100,60,10);
        ctx.save();ctx.translate(-camX,base);
        for(const r of roofs){if(r.x>camX+W||r.x+r.w<camX)continue;
          ctx.fillStyle=r.c;ctx.fillRect(r.x,r.y,r.w,vh);ctx.fillStyle='#00000030';ctx.fillRect(r.x+r.w-6,r.y,6,vh);
          ctx.fillStyle='#ffffff30';ctx.fillRect(r.x-3,r.y,r.w+6,5);
          for(let wx=r.x+18;wx<r.x+r.w-24;wx+=34)for(let wy=r.y+26;wy<r.y+vh;wy+=40){const lit=((wx*13+wy*7)|0)%5<2;ctx.fillStyle=lit?'#ffd36acc':'#00000040';ctx.fillRect(wx,wy,12,16)}}
        for(const c of chims){ctx.fillStyle='#8a4a3a';ctx.fillRect(c.x,c.y,c.w,c.h);ctx.fillStyle='#5e2f26';ctx.fillRect(c.x-3,c.y,c.w+6,6);
          ctx.fillStyle='#00000030';for(let yy=c.y+10;yy<c.y+c.h;yy+=8)ctx.fillRect(c.x,yy,c.w,2)}
        for(const o of gold){if(o.got&&o.t>.3)continue;const yy=o.y-(o.got?o.t*80:0),sx=Math.abs(Math.cos(t*4+o.x*.05));
          ctx.globalAlpha=o.got?1-o.t/.3:1;ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(o.x,yy,7*sx+1,7,0,0,7);ctx.fill();
          ctx.fillStyle='#fff3b8';ctx.fillRect(o.x-1,yy-4,2*sx,8);ctx.globalAlpha=1}
        const bob=P.ground?Math.abs(Math.sin(P.run*.06))*2:0;
        ctx.save();ctx.translate(P.x+P.w/2,P.y+P.h-bob);A.drawAvatar(ctx,env.look,1,P.sq);ctx.restore();
        A.drawParts(ctx,parts);
        ctx.restore();
        const best=env.best;
        if(best>0){const bx=best*PX+40-camX;if(bx>0&&bx<W){ctx.fillStyle='#ffc93c';ctx.fillRect(bx,0,2,vh);ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText('best',bx+4,14)}}
      }
    };
  }
});
})();
