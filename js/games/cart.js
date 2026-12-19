// Mine Cart Dash: ride a mine cart through a gem cave on three tracks. Switch tracks with Up and Down, jump over rocks and gaps, grab gems.
(()=>{
const A=Arcade,W=A.W,G=2000,CX=80;
A.register({
  id:'cart',name:'Mine Cart Dash',tag:'Ride a mine cart through a gem cave. Switch tracks, jump the gaps!',
  blurb:'Your mine cart races through a cave on three tracks, and it keeps getting faster. Press Up or Down to switch tracks and Jump to hop over rocks and broken track. Grab gems for gold, and helmets to survive a crash. You have 3 hearts. How far can you go?',
  how:['Up and Down (or W and S) switch tracks','Jump with Space or the Jump button','Rocks and gaps cost a heart: jump them or switch tracks','Gems are gold, a helmet saves you from one crash'],
  pad:['up','down','jump'],topdown:true,fmt:s=>s.toLocaleString()+' m',
  thumb(c,w,h){c.fillStyle='#2a2230';c.fillRect(0,0,w,h);for(let i=0;i<3;i++){const y=22+i*22;c.fillStyle='#6b4a36';c.fillRect(0,y,w,3);c.fillStyle='#9aa7b4';c.fillRect(0,y-2,w,1.5)}
    c.fillStyle='#7a5a3a';c.fillRect(24,30,24,12);c.fillStyle='#14303a';c.beginPath();c.arc(29,44,3,0,7);c.arc(43,44,3,0,7);c.fill();c.save();c.translate(36,32);c.scale(.7,.7);A.drawAvatar(c,A.S.look,1,0,false);c.restore();
    for(const [x,y,col] of [[80,18,'#7fd3c6'],[100,40,'#e8466a'],[70,62,'#ffc93c']]){c.fillStyle=col;c.beginPath();c.moveTo(x,y-5);c.lineTo(x+4,y);c.lineTo(x,y+5);c.lineTo(x-4,y);c.fill()}},
  create(env){
    const st=env.stats,ty=i=>env.viewH*.34+i*env.viewH*.17;
    const me={tr:1,from:1,sw:1,h:0,vh:0,air:false,hearts:3,helmet:0,inv:0};
    let dist=0,v=190,gems=0,objs=[],nextX=W+40,parts=[],pops=[],done=false,prev={},pre=1.4,shake=0;
    const GEMC=['#7fd3c6','#e8466a','#ffc93c','#b9a6e0'];
    function row(x){const lv=Math.min(1,dist/2500);const free=Math.random()*3|0;
      for(let t=0;t<3;t++){if(t===free){if(Math.random()<.5)objs.push({k:'gem',t,x,c:GEMC[Math.random()*4|0]});continue}
        const r=Math.random();if(r<.32+lv*.2)objs.push({k:'rock',t,x});else if(r<.5+lv*.2)objs.push({k:'gap',t,x,w:46+lv*20});else if(r<.62)objs.push({k:'gem',t,x,c:GEMC[Math.random()*4|0]})}
      if(Math.random()<.06)objs.push({k:'helmet',t:free,x:x+60});
      if(Math.random()<.1)objs.push({k:'nugget',t:Math.random()*3|0,x:x+110})}
    const ty0=()=>{const k=Math.min(1,me.sw);return ty(me.from)+(ty(me.tr)-ty(me.from))*(k*(2-k))};
    function crash(o){if(me.inv>0)return;if(me.helmet>0){me.helmet--;me.inv=1;pops.push({x:CX,y:ty(me.tr)-60,t:0,txt:'Helmet saved you!'});A.puff(parts,CX+10,ty(me.tr)-10,10,'#ffc93c',120);return}
      me.hearts--;me.inv=1.4;shake=.35;A.puff(parts,CX+10,ty(me.tr)-10,14,'#c7a26a',160);pops.push({x:CX,y:ty(me.tr)-60,t:0,txt:o.k==='gap'?'Oops, a gap!':'Crash!'});v=Math.max(190,v*.85);
      if(me.hearts<=0)finish()}
    function finish(){if(done)return;done=true;const m=Math.floor(dist/10);
      env.finish({score:m,big:m.toLocaleString()+' m',title:m>=1000?'Cave legend!':m>=500?'Great ride!':'Off the rails!',lines:[`Gems: ${gems}`,`Top speed: ${Math.round(v/10)} m/s`],gold:Math.round(m/25)+gems*2,delay:1100})}
    return{
      get dbg(){return{me,get objs(){return objs},get dist(){return dist},get v(){return v},ty,CX}},
      update(dt){
        parts=A.stepParts(parts,dt,600);pops=pops.filter(p=>(p.t+=dt)<.9);shake=Math.max(0,shake-dt);
        const k=env.keys,jp=env.pressed(),edge=key=>k[key]&&!prev[key];
        if(pre>0){pre-=dt;prev={...k};return}
        if(done){prev={...k};return}
        v=Math.min(470,v+dt*(5+2*st.speed));const dx=v*dt;dist+=dx;me.inv=Math.max(0,me.inv-dt);
        if(me.sw>=1&&!me.air){if(edge('up')&&me.tr>0){me.from=me.tr;me.tr--;me.sw=0}else if(edge('down')&&me.tr<2){me.from=me.tr;me.tr++;me.sw=0}}
        me.sw=Math.min(1,me.sw+dt/.16);
        if(jp&&!me.air&&me.sw>=1){me.air=true;me.vh=560*Math.sqrt(st.jump)}
        if(me.air){me.vh-=G*dt;me.h+=me.vh*dt;if(me.h<=0){me.h=0;me.air=false;A.puff(parts,CX,ty(me.tr),4,'#9aa7b4',60)}}
        for(const o of objs)o.x-=dx;nextX-=dx;while(nextX<W+60){row(nextX);nextX+=Math.max(120,190-dist/60)*(v/260)}
        const on=me.sw>=.5?me.tr:me.from;
        for(const o of objs){if(o.got||o.t!==on)continue;
          if(o.k==='gap'){if(!me.air&&CX+8>o.x&&CX-8<o.x+o.w){o.got=1;crash(o)}continue}
          if(Math.abs(o.x-CX)>16)continue;
          if(o.k==='rock'){if(me.h<18){o.got=1;crash(o)}}
          else if(me.h<46||o.k!=='gem'){o.got=1;if(o.k==='gem'){gems++;A.puff(parts,o.x,ty(o.t)-16,6,o.c,90)}else if(o.k==='nugget'){gems+=5;pops.push({x:o.x,y:ty(o.t)-40,t:0,txt:'Gold nugget +5'})}else if(o.k==='helmet'){me.helmet=Math.min(2,me.helmet+1);pops.push({x:o.x,y:ty(o.t)-40,t:0,txt:'Helmet!'})}}}
        objs=objs.filter(o=>!(o.got&&o.k!=='gap')&&o.x+(o.w||0)>-40);
        if(Math.random()<dt*20)parts.push({x:CX-14,y:ty0()-me.h+4,vx:-80-Math.random()*60,vy:-20-Math.random()*40,life:.3,t:0,c:'#ffc93c',r:1.5});
        prev={...k};
      },
      hud(){return[['distance',Math.floor(dist/10)+' m'],['gems',String(gems)],['hearts','❤'.repeat(Math.max(0,me.hearts))+(me.helmet?' ⛑'+me.helmet:'')]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;ctx.save();if(shake>0)ctx.translate((Math.random()-.5)*8*shake/.35,(Math.random()-.5)*6*shake/.35);
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#1a1420');g.addColorStop(1,'#3a2a36');ctx.fillStyle=g;ctx.fillRect(-10,-10,W+20,vh+20);
        const off=dist*.3%120;ctx.fillStyle='#2a2230';for(let i=-1;i<5;i++){const x=i*120-off;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+60,50+Math.sin(i*3.1)*20);ctx.lineTo(x+120,0);ctx.fill();ctx.beginPath();ctx.moveTo(x,vh);ctx.lineTo(x+60,vh-40-Math.cos(i*2.3)*20);ctx.lineTo(x+120,vh);ctx.fill()}
        const off2=dist*.5%200;for(let i=-1;i<3;i++){const x=i*200-off2+40;ctx.fillStyle='#f2a54133';ctx.beginPath();ctx.arc(x,70,26+Math.sin(tt*8+i)*3,0,7);ctx.fill();ctx.fillStyle='#6b4a36';ctx.fillRect(x-2,72,4,14);ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(x,66,3,6+Math.sin(tt*12+i),0,0,7);ctx.fill()}
        const off3=dist%40;
        for(let t=0;t<3;t++){const y=ty(t);ctx.fillStyle='#4a3024';for(let x=-off3;x<W;x+=40)ctx.fillRect(x,y-2,10,8);ctx.fillStyle='#9aa7b4';ctx.fillRect(0,y-4,W,2.5);ctx.fillRect(0,y+1,W,2.5)}
        for(const o of objs){const y=ty(o.t);
          if(o.k==='gap'){ctx.fillStyle='#1a1420';ctx.fillRect(o.x,y-6,o.w,14);ctx.fillStyle='#0b0810';ctx.fillRect(o.x+4,y-4,o.w-8,10);ctx.strokeStyle='#9aa7b4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(o.x,y-3);ctx.lineTo(o.x+6,y+4);ctx.moveTo(o.x+o.w,y-3);ctx.lineTo(o.x+o.w-6,y+4);ctx.stroke()}
          else if(o.k==='rock'){ctx.fillStyle='#7a6a72';ctx.beginPath();ctx.moveTo(o.x-13,y-3);ctx.lineTo(o.x-8,y-18);ctx.lineTo(o.x+3,y-22);ctx.lineTo(o.x+12,y-12);ctx.lineTo(o.x+13,y-3);ctx.fill();ctx.fillStyle='#9a8a92';ctx.beginPath();ctx.moveTo(o.x-6,y-16);ctx.lineTo(o.x+2,y-20);ctx.lineTo(o.x,y-12);ctx.fill()}
          else if(o.k==='gem'){const bob=Math.sin(tt*4+o.x*.05)*3,gy=y-26+bob;ctx.shadowColor=o.c;ctx.shadowBlur=8;ctx.fillStyle=o.c;ctx.beginPath();ctx.moveTo(o.x,gy-7);ctx.lineTo(o.x+6,gy);ctx.lineTo(o.x,gy+7);ctx.lineTo(o.x-6,gy);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#fff8';ctx.fillRect(o.x-2,gy-3,2,2)}
          else if(o.k==='nugget'){ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(o.x,y-22,8,6,.3,0,7);ctx.fill();ctx.fillStyle='#fff3b8';ctx.fillRect(o.x-3,y-25,3,2)}
          else if(o.k==='helmet'){ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(o.x,y-18,8,Math.PI,0);ctx.fill();ctx.fillRect(o.x-10,y-18,20,3);ctx.fillStyle='#fff3b8';ctx.beginPath();ctx.arc(o.x,y-23,2.5,0,7);ctx.fill()}}
        // cart
        const cy=ty0()-me.h;if(!(me.inv>0&&Math.floor(tt*12)%2)){
          ctx.fillStyle='#00000040';ctx.beginPath();ctx.ellipse(CX,ty0()+2,16,3,0,0,7);ctx.fill();
          ctx.save();ctx.translate(CX,cy-12);A.drawAvatar(ctx,env.look,1,0,false);if(me.helmet){ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(0,-24,9,Math.PI,0);ctx.fill();ctx.fillStyle='#fff3b8';ctx.beginPath();ctx.arc(0,-30,2,0,7);ctx.fill()}ctx.restore();
          ctx.fillStyle='#7a5a3a';ctx.beginPath();ctx.moveTo(CX-17,cy-20);ctx.lineTo(CX+17,cy-20);ctx.lineTo(CX+14,cy-5);ctx.lineTo(CX-14,cy-5);ctx.fill();ctx.fillStyle='#5a3f28';ctx.fillRect(CX-17,cy-20,34,3);ctx.fillStyle='#9aa7b4';ctx.fillRect(CX-14,cy-12,28,2);
          ctx.fillStyle='#2a2230';const sp=dist*.15;for(const wx of[-9,9]){ctx.save();ctx.translate(CX+wx,cy-3);ctx.rotate(sp);ctx.beginPath();ctx.arc(0,0,4.5,0,7);ctx.fill();ctx.fillStyle='#9aa7b4';ctx.fillRect(-4,-.6,8,1.2);ctx.fillStyle='#2a2230';ctx.restore()}}
        A.drawParts(ctx,parts);ctx.restore();
        ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.font='400 18px "Lilita One",sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x+50,p.y-p.t*30);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x+50,p.y-p.t*30)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const bt=pre>.5?'Ready...':'Roll!';ctx.strokeText(bt,W/2,vh*.2);ctx.fillStyle='#ffc93c';ctx.fillText(bt,W/2,vh*.2)}
      }
    };
  }
});
})();
