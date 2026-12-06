// Shell Scramble: top-down beach race against three CPUs to collect the most shells in 45 seconds.
// Crabs patrol the sand; touching one stuns you and knocks a shell loose.
(()=>{
const A=Arcade,W=A.W,TIME=45,BASEACC=950,BASEDASH=330;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.55,think:.9},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.62,think:.75},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.68,think:.6}
];
function shell(ctx,x,y,pearl,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  if(pearl){ctx.fillStyle='#f6d6e4';ctx.beginPath();ctx.arc(0,0,6,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-2,-2,2,0,7);ctx.fill();ctx.restore();return}
  ctx.fillStyle='#ffd1b0';ctx.beginPath();ctx.moveTo(0,5);ctx.arc(0,0,8,Math.PI*1.05,Math.PI*1.95);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#e8946a';ctx.lineWidth=1.2;ctx.beginPath();for(const a of[-.8,-.4,0,.4,.8]){ctx.moveTo(0,5);ctx.lineTo(Math.sin(a)*7.5,-Math.cos(a)*7.5)}ctx.stroke();
  ctx.fillStyle='#e8946a';ctx.fillRect(-3,4,6,2.5);ctx.restore()}
function crab(ctx,x,y,t){ctx.save();ctx.translate(x,y);ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(0,5,13,4,0,0,7);ctx.fill();
  ctx.strokeStyle='#b8402c';ctx.lineWidth=2;const k=Math.sin(t*16)*2;
  for(const s of[-1,1])for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(s*6,i*2-1);ctx.lineTo(s*12,i*3+2+(i%2?k:-k));ctx.stroke()}
  ctx.fillStyle='#d9563c';ctx.beginPath();ctx.ellipse(0,0,10,7,0,0,7);ctx.fill();
  for(const s of[-1,1]){ctx.beginPath();ctx.arc(s*13,-6+(s>0?k:-k)*.5,4,0,7);ctx.fill()}
  ctx.fillStyle='#fff';ctx.fillRect(-4,-8,3,3);ctx.fillRect(2,-8,3,3);ctx.fillStyle='#14303a';ctx.fillRect(-3,-7,1.5,1.5);ctx.fillRect(3,-7,1.5,1.5);ctx.restore()}

A.register({
  id:'scramble',name:'Shell Scramble',tag:'Race three CPUs to grab the most shells on the beach. Mind the crabs.',
  blurb:'The tide has left shells all over the beach. Grab more than Pip, Marlo and Juno before time runs out, and stay clear of the crabs.',
  how:['Move with arrow keys or WASD','Dash with Space or Shift','Shell 1, pearl 3. A crab pinch costs you a shell','45 seconds. Gold for shells and your place'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dash',topdown:true,powers:true,fmt:s=>s+(s===1?' shell':' shells'),
  thumb(c,w,h){c.fillStyle='#f2dcae';c.fillRect(0,0,w,h);c.fillStyle='#2a8a96';c.fillRect(0,0,w,14);c.fillStyle='#e9f6f4';c.fillRect(0,12,w,3);
    shell(c,24,40,false);shell(c,86,66,false);shell(c,60,30,true);crab(c,90,36,0);
    c.save();c.translate(40,72);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(70,52);c.scale(.85,.85);A.drawAvatar(c,RIVALS[0].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const mk=(name,look,x,y)=>({name,look,x,y,vx:0,vy:0,face:1,n:0,stun:0,cd:0,dashT:0,tgt:null,rt:0});
    const me=mk('You',env.look,W/2,0);me.isMe=true;me.acc=BASEACC*st.speed;me.dash=BASEDASH*Math.sqrt(st.jump);
    const cpus=RIVALS.map((r,i)=>{const b=mk(r.name,r.look,[60,W/2,W-60][i],0);b.ai=r;b.acc=BASEACC*r.pace;b.dash=BASEDASH;return b});
    const all=[me,...cpus];
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x,y:b.y}),cpuWants:()=>me.n>=Math.max(...cpus.map(c=>c.n))});
    let time=TIME,pre=1.6,done=false,parts=[],shells=[],crabs=[],spawnT=0,vh0=0,dirX=0,dirY=-1,pops=[];
    const top=()=>48,bot=()=>env.viewH-24;
    function place(){const vh=env.viewH;vh0=vh;me.y=vh*.55;cpus.forEach((b,i)=>b.y=vh*[.35,.75,.35][i]);
      crabs=[0,1,2].map(i=>({y:top()+(bot()-top())*(.25+i*.27),x:A.rnd(30,W-30),v:A.rnd(55,90)*(Math.random()<.5?-1:1),ph:Math.random()*6}));
      for(let i=0;i<7;i++)addShell()}
    function addShell(){shells.push({x:A.rnd(20,W-20),y:A.rnd(top()+14,bot()-6),pearl:Math.random()<.12,t:0})}
    place();
    function dash(b,dx,dy){const l=Math.hypot(dx,dy)||1;b.vx+=dx/l*b.dash;b.vy+=dy/l*b.dash;b.cd=1.2;b.dashT=.2}
    function brain(b,dt){
      if(b.frozen>0)return[0,0];
      b.rt-=dt;
      if(b.rt<=0||!b.tgt||b.tgt.gone){let best=null,bs=1e9;
        for(const s of shells){const d=Math.hypot(s.x-b.x,s.y-b.y)-(s.pearl?60:0);
          const rival=all.some(o=>o!==b&&Math.hypot(s.x-o.x,s.y-o.y)<d*.6);if(d+(rival?120:0)<bs){bs=d+(rival?120:0);best=s}}
        b.tgt=best;b.rt=b.ai.think*A.rnd(.7,1.5)}
      if(!b.tgt)return[0,0];
      let dx=b.tgt.x-b.x,dy=b.tgt.y-b.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
      for(const c of crabs){const cx=b.x-c.x,cy=b.y-c.y,cd=Math.hypot(cx,cy);if(cd<48){dx+=cx/cd*1.4;dy+=cy/cd*1.4}}
      if(b.cd<=0&&d>90&&Math.random()<dt*.4)dash(b,dx,dy);
      return[dx,dy];
    }
    function finishRace(){done=true;const order=[...all].sort((a,b)=>b.n-a.n),place=order.indexOf(me)+1;
      env.finish({place,score:me.n,big:me.n+(me.n===1?' shell':' shells'),title:place===1?'Beach champ!':['1st','2nd','3rd','4th'][place-1]+' place',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.n}</span></li>`).join('')}</ol>`,
        gold:me.n*2+[30,18,10,3][place-1],delay:1200})}
    return{
      update(dt){
        if(Math.abs(env.viewH-vh0)>1&&pre>0)place();
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.8);
        const T=top(),B=bot();
        for(const c of crabs){c.ph+=dt;if(pre>0)continue;c.x+=c.v*dt*(done?0:1);if(c.x<20||c.x>W-20){c.v=-c.v;c.x=A.clamp(c.x,20,W-20)}}
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        time-=dt;PW.update(dt,true);
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy){dirX=ix;dirY=iy}
        if(env.pressed()&&me.cd<=0&&me.stun<=0&&me.frozen<=0)dash(me,dirX,dirY);
        for(const b of all){b.cd-=dt;b.dashT-=dt;
          if(b.stun>0){b.stun-=dt;b.vx*=Math.exp(-8*dt);b.vy*=Math.exp(-8*dt)}
          else{let [mx,my]=b.isMe?[ix,iy]:brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b);mx*=f;my*=f;
            b.vx+=mx*b.acc*dt;b.vy+=my*b.acc*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx)}
          b.vx*=Math.exp(-4*dt);b.vy*=Math.exp(-4*dt);b.x+=b.vx*dt;b.y+=b.vy*dt;
          if(b.x<12){b.x=12;b.vx=0}if(b.x>W-12){b.x=W-12;b.vx=0}if(b.y<T+10){b.y=T+10;b.vy=0}if(b.y>B){b.y=B;b.vy=0}
          if(b.stun<=0)for(const c of crabs)if(Math.abs(c.x-b.x)<18&&Math.abs(c.y-(b.y-8))<16){b.stun=1;b.vx=(b.x-c.x)*12;b.vy=(b.y-c.y)*8;A.puff(parts,b.x,b.y-10,8,'#d9563c',120);
            if(b.n>0){b.n--;shells.push({x:A.clamp(b.x+A.rnd(-40,40),20,W-20),y:A.clamp(b.y+A.rnd(-40,40),T+14,B-6),pearl:false,t:0})}}
        }
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
          if(d>0&&d<22){const o=(22-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o}}
        for(const s of shells){s.t+=dt;
          if(st.magnet){const dx=me.x-s.x,dy=me.y-8-s.y,d=Math.hypot(dx,dy);if(d<st.magnet&&d>1){s.x+=dx/d*200*dt;s.y+=dy/d*200*dt}}
          for(const b of all)if(!s.gone&&b.stun<=0&&b.frozen<=0&&Math.hypot(s.x-b.x,s.y-(b.y-6))<18){s.gone=true;const v=s.pearl?3:1;b.n+=v;
            A.puff(parts,s.x,s.y,6,s.pearl?'#fff':'#ffd1b0',90);if(b.isMe)pops.push({x:s.x,y:s.y,t:0,txt:'+'+v})}}
        shells=shells.filter(s=>!s.gone);
        spawnT-=dt;if(spawnT<=0&&shells.length<10){addShell();spawnT=A.rnd(.35,.8)}
        if(time<=0){time=0;finishRace()}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['shells',String(me.n)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;
        ctx.fillStyle='#f2dcae';ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#e8cc98';for(let i=0;i<40;i++){const x=(i*97)%W,y=(i*53)%vh;ctx.fillRect(x,y,3,2)}
        ctx.fillStyle='#2a8a96';ctx.fillRect(0,0,W,40);
        ctx.fillStyle='#e9f6f4';ctx.beginPath();ctx.moveTo(0,36);for(let x=0;x<=W;x+=10)ctx.lineTo(x,40+Math.sin(x*.05+tt*1.5)*4);ctx.lineTo(W,30);ctx.lineTo(0,30);ctx.fill();
        ctx.fillStyle='#2a8a96';ctx.fillRect(0,0,W,32);
        for(const s of shells)shell(ctx,s.x,s.y,s.pearl,Math.min(1,s.t*4));
        for(const c of crabs)crab(ctx,c.x,c.y,c.ph);
        ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const b of [...all].sort((p,q)=>p.y-q.y)){ctx.save();ctx.translate(b.x,b.y);if(b.stun>0)ctx.rotate(Math.sin(b.stun*30)*.2);
          if(b.dashT>0){ctx.fillStyle='#ffffff60';ctx.beginPath();ctx.ellipse(0,0,16,6,0,0,7);ctx.fill()}
          A.drawAvatar(ctx,b.look,b.face,0);ctx.restore();
          ctx.fillStyle=b.isMe?'#c8553d':'#0e2f3acc';ctx.fillText((b.isMe?'You':b.name)+' '+b.n,b.x,b.y-36-(['antenna','beanie'].includes(b.look.hat)?6:0));
          if(b.stun>0){ctx.fillStyle='#ffc93c';for(let i=0;i<3;i++){const a=tt*6+i*2.1;ctx.fillRect(b.x+Math.cos(a)*10-1.5,b.y-32+Math.sin(a)*3,3,3)}}}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.fillStyle='#c8553d';ctx.fillText(p.txt,p.x,p.y-p.t*40)}ctx.globalAlpha=1;
        if(!done&&me.cd>0){ctx.fillStyle='#0e2f3a55';ctx.fillRect(me.x-12,me.y+5,24,3);ctx.fillStyle='#ffc93c';ctx.fillRect(me.x-12,me.y+5,24*A.clamp(1-me.cd/1.2,0,1),3)}
        const banner=(t,s)=>{ctx.font=`400 ${s}px "Lilita One",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(t,W/2,vh*.3);ctx.fillStyle='#ffc93c';ctx.fillText(t,W/2,vh*.3)};
        if(pre>0)banner(pre>.5?'Ready...':'Scramble!',44);else if(done)banner("Time's up!",44);
        else if(time<10){ctx.font='400 56px "Lilita One",sans-serif';ctx.fillStyle=`rgba(14,47,58,${.15+.15*(time%1)})`;ctx.fillText(Math.ceil(time),W/2,vh*.25)}
      }
    };
  }
});
})();
