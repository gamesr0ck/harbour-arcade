// Buoy Bounce: you bounce automatically. Steer left and right to land on the next buoy and climb into the sky.
(()=>{
const A=Arcade,W=A.W,PX=30,G=1500,BASEJ=620;
A.register({
  id:'bounce',name:'Buoy Bounce',tag:'Bounce from buoy to buoy as high as you can. Springs launch you, planks crumble.',
  blurb:'You bounce every time you land. Steer onto the next buoy and keep going up. Springs send you flying, rotten planks break, and the sides wrap around.',
  how:['Steer with arrow keys or A and D','Go off one side to come back on the other','Springs launch you high; rotten planks break','The dock sinks after a few seconds, so get climbing!'],
  pad:['left','right','jump'],fmt:s=>s+' m',
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5b7fd1');g.addColorStop(1,'#bfe2ea');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(const [x,y,col] of [[20,70,'#e8602c'],[70,52,'#ffc93c'],[36,28,'#e8602c'],[86,12,'#2a7f8f']]){c.fillStyle=col;c.beginPath();c.roundRect(x,y,26,8,4);c.fill()}
    c.save();c.translate(54,40);A.drawAvatar(c,A.S.look,1,-.2,false);c.restore()},
  create(env){
    const st=env.stats,JV=BASEJ*Math.sqrt(st.jump),MV=230*st.speed;
    const P={x:W/2-11,y:-60,w:22,h:26,vx:0,vy:-JV,face:1,sq:0};
    let plats=[],coins=[],parts=[],maxH=0,camY=-env.viewH+80,done=false,airLeft=0,got=0,topY=0,t=0;
    function addRow(y){const h=-y/PX,r=Math.random();const w=Math.max(44,70-h*.08);
      const type=h>15&&r<.12?'spring':h>25&&r<.3?'rotten':h>10&&r<.5?'move':'buoy';
      plats.push({x:A.rnd(0,W-w),y,w,type,vx:type==='move'?A.rnd(40,90)*(Math.random()<.5?-1:1):0,gone:0});
      if(Math.random()<.35)coins.push({x:A.rnd(14,W-14),y:y-A.rnd(30,60)})}
    plats.push({x:-20,y:0,w:W+40,type:'dock',vx:0});
    for(topY=-70;topY>-1200;topY-=A.rnd(55,80))addRow(topY);
    function end(){done=true;const m=Math.floor(maxH/PX);env.finish({score:m,big:m+' m',title:'Splashdown!',lines:[`${got} coins grabbed`],gold:Math.floor(m/5)+got,delay:900})}
    return{
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt);
        for(const p of plats){if(p.vx){p.x+=p.vx*dt;if(p.x<0||p.x+p.w>W)p.vx=-p.vx}if(p.gone)p.gone+=dt}
        if(done){env.pressed();P.vy+=G*dt;P.y+=P.vy*dt;return}
        const k=env.keys,dir=(k.right?1:0)-(k.left?1:0);
        if(dir){P.vx+=dir*2400*dt;P.face=dir}else P.vx*=Math.exp(-6*dt);P.vx=A.clamp(P.vx,-MV,MV);
        if(env.pressed()&&airLeft>0&&P.vy>-200){airLeft--;P.vy=-JV*.85;A.puff(parts,P.x+P.w/2,P.y+P.h,8,'#bfe9ee',90)}
        P.x+=P.vx*dt;if(P.x+P.w/2<0)P.x+=W;if(P.x+P.w/2>W)P.x-=W;
        const prevB=P.y+P.h;P.vy=Math.min(P.vy+G*dt,900);P.y+=P.vy*dt;
        if(P.vy>0)for(const p of plats){if(p.gone)continue;const cx=P.x+P.w/2;if(cx>p.x-4&&cx<p.x+p.w+4&&prevB<=p.y+1&&P.y+P.h>=p.y){
          P.y=p.y-P.h;P.sq=.3;airLeft=st.air;
          if(p.type==='rotten'){p.gone=.001;A.puff(parts,cx,p.y,10,'#8a6247',100);P.vy=-JV*.9}
          else if(p.type==='spring'){P.vy=-JV*1.7;A.puff(parts,cx,p.y,12,'#ffc93c',140)}
          else P.vy=-JV;break}}
        P.sq*=Math.pow(.0001,dt);
        for(const c of coins){if(c.got)continue;const dx=P.x+P.w/2-c.x,dy=P.y+P.h/2-c.y,d=Math.hypot(dx,dy);
          if(st.magnet&&d<st.magnet){c.x+=dx/d*400*dt;c.y+=dy/d*400*dt}if(d<18){c.got=true;got++;A.puff(parts,c.x,c.y,6,'#ffe48a',80)}}
        const h=-(P.y+P.h);if(h>maxH)maxH=h;
        const vh=env.viewH,target=Math.min(P.y-vh*.45,80-vh);if(target<camY)camY+=(target-camY)*Math.min(1,dt*8);
        while(topY>camY-300){topY-=A.rnd(55,Math.min(105,70+maxH/PX*.6));addRow(topY)}
        plats=plats.filter(p=>p.y<camY+vh+60&&(!p.gone||p.gone<.6)&&!(p.type==='dock'&&(t>5||maxH>240)));coins=coins.filter(c=>!c.got&&c.y<camY+vh+60);
        if(P.y>camY+vh+20)end();
      },
      hud(){return[['coins',String(got)],['height',Math.floor(maxH/PX)+' m']]},
      draw(ctx,vh){
        const m=-camY/PX,k=Math.min(1,m/300);const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,A.mix('#5b7fd1','#15173c',k));g.addColorStop(1,A.mix('#bfe2ea','#4a3f86',k));ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffffff55';for(let i=0;i<6;i++){const y=((i*170-camY*.3)%(vh+100)+vh+100)%(vh+100)-50;ctx.beginPath();ctx.ellipse((i*97)%W,y,40,10,0,0,7);ctx.fill()}
        if(k>.4){ctx.fillStyle=`rgba(255,250,230,${k})`;for(let i=0;i<40;i++)ctx.fillRect((i*67)%W,((i*113-camY*.05)%vh+vh)%vh,1.5,1.5)}
        ctx.save();ctx.translate(0,-camY);
        ctx.fillStyle='#1f6f80';ctx.fillRect(0,20,W,800);
        for(let mm=10;mm*PX<-camY+40;mm+=10){const yy=-mm*PX;if(yy>camY+vh)continue;ctx.fillStyle='#ffffff60';ctx.font='600 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(mm+' m',4,yy+4)}
        const best=env.best;if(best>0){const yy=-best*PX;ctx.fillStyle='#ffc93c';for(let i=0;i<W;i+=12)ctx.fillRect(i,yy,7,2)}
        for(const p of plats){if(p.type==='dock'){ctx.fillStyle='#6b4a36';ctx.fillRect(p.x,p.y,p.w,20);continue}
          ctx.globalAlpha=p.gone?1-p.gone/.6:1;const yy=p.y+(p.gone?p.gone*120:0);
          if(p.type==='rotten'){ctx.fillStyle='#8a6247';ctx.fillRect(p.x,yy,p.w,7);ctx.fillStyle='#5a3f2c';ctx.fillRect(p.x+p.w*.4,yy,2,7);ctx.fillRect(p.x+p.w*.7,yy+2,2,5)}
          else{ctx.fillStyle=p.type==='move'?'#2a7f8f':'#e8602c';ctx.beginPath();ctx.roundRect(p.x,yy,p.w,9,5);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.fillRect(p.x+p.w*.3,yy,p.w*.15,9);ctx.fillRect(p.x+p.w*.6,yy,p.w*.15,9);
            if(p.type==='spring'){ctx.strokeStyle='#33415c';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<4;i++){ctx.lineTo(p.x+p.w/2-5,yy-2-i*3);ctx.lineTo(p.x+p.w/2+5,yy-3.5-i*3)}ctx.stroke();ctx.fillStyle='#ffc93c';ctx.fillRect(p.x+p.w/2-7,yy-15,14,3)}}
          ctx.globalAlpha=1}
        for(const c of coins){const sx=Math.abs(Math.cos(t*4+c.x));ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(c.x,c.y,6*sx+1,6,0,0,7);ctx.fill()}
        for(const off of [0,W,-W]){if(off&&!(P.x<0&&off>0||P.x+P.w>W&&off<0))continue;ctx.save();ctx.translate(P.x+P.w/2+off,P.y+P.h);A.drawAvatar(ctx,env.look,P.face,P.sq);ctx.restore()}
        A.drawParts(ctx,parts);
        ctx.restore();
      }
    };
  }
});
})();
