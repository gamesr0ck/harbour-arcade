// King of the Pier: stand alone in the glowing ring to score. The ring moves. Bump rivals out with a dash.
(()=>{
const A=Arcade,W=A.W,TIME=60,ZR=46,BASEACC=900,BASEDASH=340;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.62,aggr:.6},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.68,aggr:.8},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.74,aggr:1}
];
A.register({
  id:'king',name:'King of the Pier',tag:'Stand alone in the glowing ring to score. Shove the CPUs out of it!',
  blurb:'A glowing ring appears on the pier. You score every moment you are the only one inside it. If two are in, nobody scores. The ring jumps somewhere new every 8 seconds. Most points after 60 seconds wins.',
  how:['Move with arrow keys or WASD','Dash with Space or Shift to shove rivals','Only score when you are alone in the ring','Power-ups work here: freeze the CPU in your ring'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dash',topdown:true,powers:true,fmt:s=>s+' pts',
  thumb(c,w,h){c.fillStyle='#8a6247';c.fillRect(0,0,w,h);c.strokeStyle='#6b4a36';for(let y=0;y<h;y+=10){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
    c.strokeStyle='#ffe48a';c.lineWidth=3;c.beginPath();c.ellipse(60,52,34,18,0,0,7);c.stroke();c.fillStyle='#ffe48a33';c.fill();
    c.save();c.translate(60,58);A.drawAvatar(c,A.S.look,1,0,false);c.fillStyle='#ffc93c';c.beginPath();c.moveTo(-8,-30);c.lineTo(-8,-38);c.lineTo(-4,-33);c.lineTo(0,-40);c.lineTo(4,-33);c.lineTo(8,-38);c.lineTo(8,-30);c.fill();c.restore();
    c.save();c.translate(100,40);A.drawAvatar(c,RIVALS[2].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const mk=(name,look,x,y)=>({name,look,x,y,vx:0,vy:0,r:13,face:1,cd:0,dashT:0,pts:0,rt:0,wob:A.rnd(-1,1)});
    const me=mk('You',env.look,W/2,0);me.isMe=true;me.acc=BASEACC*st.speed;me.dash=BASEDASH*Math.sqrt(st.jump);
    const cpus=RIVALS.map((r,i)=>{const b=mk(r.name,r.look,0,0);b.ai=r;b.acc=BASEACC*r.pace;b.dash=BASEDASH;return b});
    const all=[me,...cpus];
    let time=TIME,pre=1.6,done=false,parts=[],pops=[],Z={x:W/2,y:0},zT=8,top=0,bot=0,built=0,king=null,crownT=0;
    function build(){top=40;bot=env.viewH-20;built=env.viewH;const cy=(top+bot)/2;Z.x=W/2;Z.y=cy;
      [[W/2,bot-40],[40,top+40],[W-40,top+40],[W/2,top+30]].forEach((p,i)=>{all[i].x=p[0];all[i].y=p[1]})}
    build();
    function moveZone(){let nx,ny;do{nx=A.rnd(60,W-60);ny=A.rnd(top+60,bot-60)}while(Math.hypot(nx-Z.x,ny-Z.y)<120);Z.x=nx;Z.y=ny;zT=8;A.puff(parts,nx,ny,18,'#ffe48a',160)}
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x,y:b.y}),cpuWants:()=>me.pts>=Math.max(...cpus.map(c=>c.pts))});
    function dash(b,dx,dy){const l=Math.hypot(dx,dy)||1;b.vx+=dx/l*b.dash;b.vy+=dy/l*b.dash;b.cd=1.1;b.dashT=.25;if(Math.abs(dx)>.1)b.face=Math.sign(dx)}
    const inZ=b=>Math.hypot(b.x-Z.x,(b.y-Z.y)*1.4)<ZR;
    function brain(b,dt){if(b.frozen>0)return[0,0];
      const tx=Z.x+b.wob*14,ty=Z.y+b.wob*8;let dx=tx-b.x,dy=ty-b.y;const d=Math.hypot(dx,dy)||1;
      if(b.cd<=0&&inZ(b)||d<90){for(const o of all){if(o===b)continue;const od=Math.hypot(o.x-b.x,o.y-b.y);if(od<60&&inZ(o)&&Math.random()<dt*2.5*b.ai.aggr){dash(b,o.x-b.x,o.y-b.y);break}}}
      if(b.cd<=0&&d>150&&Math.random()<dt*.8)dash(b,dx,dy);
      return d<8?[0,0]:[dx/d,dy/d]}
    function finish(){done=true;const order=[...all].sort((a,b)=>b.pts-a.pts),place=order.indexOf(me)+1,sc=Math.floor(me.pts*10);
      env.finish({place,score:sc,big:sc+' pts',title:place===1?'King of the Pier!':['1st','2nd','3rd','4th'][place-1]+' place',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${Math.floor(c.pts*10)} pts</span></li>`).join('')}</ol>`,
        gold:Math.floor(sc/8)+[40,22,12,4][place-1],delay:1100})}
    let dirX=0,dirY=-1;
    return{
      get dbg(){return{me,cpus,Z}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.9);
        if(pre>0){if(Math.abs(env.viewH-built)>2)build();pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        time-=dt;PW.update(dt,true);zT-=dt;if(zT<=0)moveZone();
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy){dirX=ix;dirY=iy}
        if(env.pressed()&&me.cd<=0&&me.frozen<=0)dash(me,dirX,dirY);
        for(const b of all){let [mx,my]=b.isMe?[ix,iy]:brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b);
          b.vx+=mx*b.acc*f*dt;b.vy+=my*b.acc*f*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx*(f<0?-1:1));b.vx*=Math.exp(-4*dt);b.vy*=Math.exp(-4*dt);b.cd-=dt;b.dashT-=dt;
          b.x=A.clamp(b.x+b.vx*dt,14,W-14);b.y=A.clamp(b.y+b.vy*dt,top+14,bot)}
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=26||d===0)continue;dx/=d;dy/=d;
          const o=(26-d)/2;a.x-=dx*o;a.y-=dy*o;b.x+=dx*o;b.y+=dy*o;const rel=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy;
          if(rel>0){const j2=rel*1.1+50,pa=a.dashT>0?1.6:1,pb=b.dashT>0?1.6:1;a.vx-=dx*j2/pb;a.vy-=dy*j2/pb;b.vx+=dx*j2*pa;b.vy+=dy*j2*pa;A.puff(parts,(a.x+b.x)/2,(a.y+b.y)/2,4,'#fff',90)}}
        const ins=all.filter(inZ);king=ins.length===1?ins[0]:null;if(king){king.pts+=dt;crownT+=dt}
        if(time<=0){time=0;finish()}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['points',String(Math.floor(me.pts*10))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;ctx.fillStyle='#2a6f8f';ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#8a6247';ctx.fillRect(0,top,W,bot-top+20);ctx.strokeStyle='#6b4a36';ctx.lineWidth=2;for(let y=top;y<bot+20;y+=16){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
        const zc=king?king.isMe?'#ffe48a':'#f08a8a':'#ffffff';ctx.fillStyle=zc+'33';ctx.strokeStyle=zc;ctx.lineWidth=3+Math.sin(tt*6);ctx.beginPath();ctx.ellipse(Z.x,Z.y,ZR,ZR/1.4,0,0,7);ctx.fill();ctx.stroke();
        if(zT<2){ctx.globalAlpha=.5+.5*Math.sin(tt*20);ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('moving!',Z.x,Z.y+ZR/1.4+14);ctx.globalAlpha=1}
        ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const b of [...all].sort((p,q)=>p.y-q.y)){ctx.save();ctx.translate(b.x,b.y);if(b.dashT>0){ctx.fillStyle='#ffffff50';ctx.beginPath();ctx.ellipse(0,0,16,6,0,0,7);ctx.fill()}A.drawAvatar(ctx,b.look,b.face,0);
          if(b===king){ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.moveTo(-8,-34);ctx.lineTo(-8,-42);ctx.lineTo(-4,-37);ctx.lineTo(0,-44);ctx.lineTo(4,-37);ctx.lineTo(8,-42);ctx.lineTo(8,-34);ctx.fill()}ctx.restore();
          ctx.fillStyle=b.isMe?'#ffc93c':'#0e2f3acc';ctx.beginPath();ctx.roundRect(b.x-20,b.y+4,40,13,6);ctx.fill();ctx.fillStyle=b.isMe?'#0e2f3a':'#fff';ctx.fillText(Math.floor(b.pts*10),b.x,b.y+14)}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        const banner=(t,s)=>{ctx.font=`400 ${s}px "Lilita One",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(t,W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText(t,W/2,vh*.4)};
        if(pre>0)banner(pre>.5?'Ready...':'Rule!',44);else if(done)banner("Time's up!",44);
      }
    };
  }
});
})();
