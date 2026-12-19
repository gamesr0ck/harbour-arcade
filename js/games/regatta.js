// Harbour Regatta: top-down boat race up the harbour channel against three CPUs.
// Dodge buoys and rocks, hit the boost pads, first across the line wins.
(()=>{
const A=Arcade,W=A.W,L=6800,BASEV=210;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.9,see:80,err:.3},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.95,see:115,err:.18},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.99,see:150,err:.1}
];
function hull(ctx,b){ctx.save();ctx.translate(b.x,b.sy);ctx.rotate(b.vx*.0016);
  ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(2,4,13,22,0,0,7);ctx.fill();
  ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(0,-24);ctx.quadraticCurveTo(13,-8,12,16);ctx.lineTo(-12,16);ctx.quadraticCurveTo(-13,-8,0,-24);ctx.fill();
  ctx.fillStyle=b.look.body;ctx.beginPath();ctx.moveTo(0,-18);ctx.quadraticCurveTo(9,-6,8,13);ctx.lineTo(-8,13);ctx.quadraticCurveTo(-9,-6,0,-18);ctx.fill();
  ctx.fillStyle='#33415c';ctx.fillRect(-6,13,12,4);ctx.restore();
  ctx.save();ctx.translate(b.x,b.sy+8);ctx.scale(.75,.75);A.drawAvatar(ctx,b.look,1,0,false);ctx.restore()}

A.register({
  id:'regatta',name:'Harbour Regatta',tag:'Race three CPU boats up the channel. Dodge buoys, hit boost pads.',
  blurb:'Race Pip, Marlo and Juno up the harbour channel. Your boat goes forward on its own: steer around buoys and rocks and run over the yellow boost pads.',
  how:['Steer with arrow keys or A and D','Hitting a buoy or rock slows you right down','Yellow arrows give a speed boost','Gold for your place. Quick laces make your boat faster'],
  pad:['left','right'],powers:true,fmt:s=>['','4th','3rd','2nd','1st'][s]||'',
  thumb(c,w,h){c.fillStyle='#2a8a96';c.fillRect(0,0,w,h);c.fillStyle='#e9cf98';c.fillRect(0,0,10,h);c.fillRect(w-10,0,10,h);c.fillStyle='#7b9e62';c.fillRect(0,0,6,h);c.fillRect(w-6,0,6,h);
    c.fillStyle='#ffc93c';c.beginPath();c.moveTo(70,30);c.lineTo(80,40);c.lineTo(60,40);c.fill();c.fillStyle='#e8602c';c.beginPath();c.arc(44,24,6,0,7);c.fill();c.fillStyle='#fff';c.fillRect(38,23,12,2);
    hull(c,{x:40,sy:58,vx:0,look:A.S.look});hull(c,{x:86,sy:66,vx:0,look:RIVALS[2].look})},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const mk=(name,look,x)=>({name,look,x,y:0,v:0,vx:0,base:BASEV,hit:0,boost:0,fin:0,wan:x,wt:0});
    const xs=[70,140,220,290].sort(()=>Math.random()-.5);
    const me=mk('You',env.look,xs[0]);me.isMe=true;me.base=BASEV*st.speed;
    const cpus=RIVALS.map((r,i)=>{const b=mk(r.name,r.look,xs[i+1]);b.ai=r;b.base=BASEV*r.pace;return b});
    const all=[me,...cpus];
    let camY=0,pre=1.8,done=false,parts=[],finished=[],t=0;
    const obs=[],pads=[];
    for(let y=-360;y>-L+200;y-=A.rnd(95,150)){const n=Math.random()<.35?2:1;
      for(let i=0;i<n;i++){const rock=Math.random()<.35;obs.push({x:A.rnd(40,W-40),y:y+A.rnd(-20,20),r:rock?16:10,rock})}
      if(Math.random()<.22)pads.push({x:A.rnd(50,W-50),y:y-60})}
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x,y:b.y-camY+8}),cpuWants:()=>me.y<=Math.min(...cpus.map(c=>c.y))});
    function steerAI(b,dt){
      if(b.frozen>0)return 0;
      let threat=null,td=1e9;
      for(const o of obs){const dy=b.y-o.y;if(dy<0||dy>b.ai.see)continue;if(Math.abs(o.x-b.x)<o.r+20&&dy<td){td=dy;threat=o}}
      b.wt-=dt;if(b.wt<=0){b.wt=A.rnd(1,2.5);b.wan=A.rnd(50,W-50);
        for(const p of pads){const dy=b.y-p.y;if(dy>40&&dy<260&&Math.random()>b.ai.err){b.wan=p.x;break}}}
      let aim=b.wan;
      if(threat){if(b.dodge==null||b.dodgeO!==threat){b.dodgeO=threat;const left=threat.x-40,right=threat.x+40;
          b.dodge=Math.random()<b.ai.err?(Math.random()<.5?left:right):(left<40?right:right>W-40?left:(Math.abs(b.x-left)<Math.abs(b.x-right)?left:right))}
        aim=b.dodge}else b.dodge=null;
      return A.clamp((aim-b.x)/30,-1,1);
    }
    function finish(){done=true;const place=finished.indexOf(me)+1||finished.length+1;
      const order=[...finished,...all.filter(b=>!finished.includes(b)).sort((a,b)=>a.y-b.y)];
      env.finish({place,score:5-place,big:['1st','2nd','3rd','4th'][place-1],title:place===1?'Regatta winner!':'Race over',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.fin?c.fin.toFixed(1)+'s':Math.round(-c.y/L*100)+'%'}</span></li>`).join('')}</ol>`,
        gold:[45,28,16,6][place-1],delay:1100})}
    return{
      update(dt){
        parts=A.stepParts(parts,dt,0);
        const vh=env.viewH;camY+=((me.y-vh*.72)-camY)*Math.min(1,dt*8);
        if(pre>0){pre-=dt;return}
        if(done){for(const b of all)b.y-=b.v*dt*.5;return}
        t+=dt;PW.update(dt,true);
        for(const b of all){if(b.fin){b.y-=b.v*dt;continue}
          b.hit=Math.max(0,b.hit-dt);b.boost=Math.max(0,b.boost-dt);
          const tgt=b.base*(b.boost>0?1.5:1)*(b.hit>0?.35:1)*PW.factor(b);b.v+=(tgt-b.v)*Math.min(1,dt*(tgt<b.v?6:2.2));
          const steer=b.isMe?(b.frozen>0?0:(env.keys.right?1:0)-(env.keys.left?1:0)):steerAI(b,dt);
          b.vx+=steer*900*dt*(b.slow>0?.5:1);b.vx*=Math.exp(-5*dt);b.vx=A.clamp(b.vx,-190,190);
          b.x+=b.vx*dt;b.y-=b.v*dt;if(b.x<26){b.x=26;b.vx=Math.abs(b.vx)*.5}if(b.x>W-26){b.x=W-26;b.vx=-Math.abs(b.vx)*.5}
          if(b.hit<=0)for(const o of obs)if(Math.hypot(o.x-b.x,o.y-b.y)<o.r+11){b.hit=.9;b.vx=(b.x-o.x)*8;A.puff(parts,b.x,b.y-camY-10,10,'#e9f6f4',110);break}
          for(const p of pads)if(Math.abs(p.x-b.x)<20&&Math.abs(p.y-b.y)<24){if(b.boost<=0&&b.isMe)A.puff(parts,b.x,b.y-camY,8,'#ffc93c',90);b.boost=1.2}
          if(Math.random()<dt*20)parts.push({x:b.x+A.rnd(-5,5),y:b.y-camY+18,vx:A.rnd(-20,20),vy:30,life:.5,c:'#e9f6f4aa'});
          if(b.y<=-L){b.fin=t;finished.push(b)}}
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],c=all[j],dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);
          if(d>0&&d<26){const o=(26-d)/2;a.x-=dx/d*o;c.x+=dx/d*o;a.y-=dy/d*o*.3;c.y+=dy/d*o*.3}}
        if(me.fin)finish();
      },
      hud(){const p=(finished.includes(me)?finished.indexOf(me):all.filter(b=>b!==me&&b.y<me.y).length)+1;return[['place',['1st','2nd','3rd','4th'][p-1]],['to go',Math.max(0,Math.round((L+me.y)/30))+' m']]},
      draw(ctx,vh){
        const tt=performance.now()/1000;
        A.bgFill(ctx,'#2a8a96',W,vh);
        ctx.strokeStyle='#bfe9ee30';ctx.lineWidth=2;for(let i=-1;i<12;i++){const y=((i*70-camY*1)%70+70)%70+i*0;const yy=i*70+(((-camY)%70)+70)%70;ctx.beginPath();for(let x=26;x<=W-26;x+=10)ctx.lineTo(x,yy+Math.sin(x*.05+tt+i)*3);ctx.stroke()}
        for(const side of[0,1]){const x0=side?W-22:0;ctx.fillStyle='#e9cf98';ctx.fillRect(x0,0,22,vh);A.tex(ctx,'sand',x0,0,22,vh);ctx.fillStyle='#7b9e62';ctx.fillRect(side?W-12:0,0,12,vh);
          ctx.fillStyle='#5f8a4c';for(let i=-1;i<vh/40+1;i++){const y=i*40+((-camY)%40+40)%40;ctx.beginPath();ctx.arc(side?W-6:6,y,7,0,7);ctx.fill()}}
        ctx.save();ctx.translate(0,-camY);
        for(let k=0;k<2;k++){const y=k?-L:0;for(let x=22;x<W-22;x+=12){ctx.fillStyle=((x/12|0)+k)%2?'#fff':'#14303a';ctx.fillRect(x,y-6,12,6);ctx.fillStyle=((x/12|0)+k)%2?'#14303a':'#fff';ctx.fillRect(x,y,12,6)}}
        ctx.fillStyle='#fff';ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('FINISH',W/2,-L-14);
        for(const p of pads){if(p.y-camY<-40||p.y-camY>vh+40)continue;ctx.fillStyle='#ffc93ccc';ctx.beginPath();ctx.roundRect(p.x-16,p.y-20,32,40,6);ctx.fill();
          ctx.fillStyle='#b8861a';for(const dy of[-8,6]){ctx.beginPath();ctx.moveTo(p.x,p.y+dy-8);ctx.lineTo(p.x+10,p.y+dy+2);ctx.lineTo(p.x-10,p.y+dy+2);ctx.fill()}}
        for(const o of obs){if(o.y-camY<-30||o.y-camY>vh+30)continue;
          if(o.rock){ctx.fillStyle='#5a6370';ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,7);ctx.fill();ctx.fillStyle='#7a8494';ctx.beginPath();ctx.arc(o.x-4,o.y-4,o.r*.55,0,7);ctx.fill();ctx.strokeStyle='#e9f6f488';ctx.lineWidth=2;ctx.beginPath();ctx.arc(o.x,o.y,o.r+3+Math.sin(tt*3)*1.5,0,7);ctx.stroke()}
          else{ctx.fillStyle='#d9563c';ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(o.x-o.r,o.y-2,o.r*2,4);ctx.fillStyle='#ffffff60';ctx.beginPath();ctx.arc(o.x-3,o.y-4,3,0,7);ctx.fill()}}
        ctx.restore();
        A.drawParts(ctx,parts);
        for(const b of [...all].sort((p,q)=>p.y-q.y)){b.sy=b.y-camY;if(b.sy<-40||b.sy>vh+40)continue;if(b.hit>0&&Math.floor(b.hit*14)%2)ctx.globalAlpha=.5;hull(ctx,b);ctx.globalAlpha=1;
          if(!b.isMe){ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(b.name,b.x,b.sy-34)}}
        PW.draw(ctx);
        // off-screen rivals ahead
        for(const b of cpus){const sy=b.y-camY;if(sy>-10)continue;ctx.fillStyle=b.look.body;ctx.beginPath();ctx.moveTo(b.x-6,16);ctx.lineTo(b.x+6,16);ctx.lineTo(b.x,6);ctx.fill()}
        // progress rail
        ctx.fillStyle='#0e2f3a88';ctx.fillRect(W-8,40,4,vh-80);
        for(const b of all){const y=40+(vh-80)*(1-A.clamp(-b.y/L,0,1));ctx.fillStyle=b.look.body;ctx.beginPath();ctx.arc(W-6,y,b.isMe?6:4,0,7);ctx.fill();if(b.isMe){ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()}}
        PW.drawBar(ctx,8,8);
        if(pre>0){ctx.textAlign='center';ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=pre>1.2?'3...':pre>.6?'2...':'Go!';ctx.strokeText(s,W/2,vh*.35);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.35)}
      }
    };
  }
});
})();
