// Snowball Showdown: a snowy dock, four climbers, 60 seconds. Snowballs auto-aim at the nearest rival; most hits wins.
(()=>{
const A=Arcade,W=A.W,TIME=60,BASEACC=900,CD=.65;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.75,aim:.32,rate:1.6},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.82,aim:.22,rate:2},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.9,aim:.13,rate:2.6}
];
A.register({
  id:'snow',name:'Snowball Showdown',tag:'Snowball fight on a frozen dock against three CPUs. Most hits wins.',
  blurb:'It snowed on the dock! Throw snowballs at Pip, Marlo and Juno. Your throws aim at the closest rival, so move to pick your target and dodge theirs.',
  how:['Move with arrow keys or WASD','Throw with Space or Shift (aims at the nearest rival)','Hide behind the snow walls','60 seconds. Gold for hits and your place'],
  pad:['left','up','down','right','jump'],jumpLabel:'Throw',topdown:true,powers:true,fmt:s=>s+(s===1?' hit':' hits'),
  thumb(c,w,h){c.fillStyle='#e8f1f6';c.fillRect(0,0,w,h);c.fillStyle='#c9dbe6';c.fillRect(50,30,24,10);
    c.save();c.translate(30,64);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(94,44);A.drawAvatar(c,RIVALS[0].look,-1,0,false);c.restore();
    c.fillStyle='#fff';c.strokeStyle='#9aa7b4';c.beginPath();c.arc(60,50,4,0,7);c.fill();c.stroke()},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const mk=(name,look,x,y)=>({name,look,x,y,vx:0,vy:0,face:1,hits:0,cd:0,stun:0,wan:0,wx:x,wy:y});
    const vh=env.viewH;
    const me=mk('You',env.look,W/2,vh*.75);me.isMe=true;me.acc=BASEACC*st.speed;
    const cpus=RIVALS.map((r,i)=>{const b=mk(r.name,r.look,[60,W/2,W-60][i],vh*[.3,.2,.3][i]);b.ai=r;b.acc=BASEACC*r.pace;b.cd=A.rnd(.5,1.5);return b});
    const all=[me,...cpus];
    const walls=[{x:W*.25-24,y:vh*.45,w:48,h:16},{x:W*.75-24,y:vh*.45,w:48,h:16},{x:W/2-30,y:vh*.6,w:60,h:16}];
    let time=TIME,pre=1.6,done=false,balls=[],parts=[],pops=[];
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x,y:b.y}),cpuWants:()=>me.hits>=Math.max(...cpus.map(c=>c.hits))});
    const nearest=b=>{let best=null,bd=1e9;for(const o of all){if(o===b)continue;const d=Math.hypot(o.x-b.x,o.y-b.y)-(o.isMe&&!b.isMe?70:0);if(d<bd){bd=d;best=o}}return best};
    function throwAt(b,err){const t=nearest(b);if(!t)return;b.cd=CD;let dx=t.x-b.x,dy=(t.y-12)-(b.y-14);const a=Math.atan2(dy,dx)+A.rnd(-err,err);
      balls.push({x:b.x,y:b.y-14,vx:Math.cos(a)*340,vy:Math.sin(a)*340,from:b,life:1.4});if(Math.abs(dx)>4)b.face=Math.sign(dx)}
    function brain(b,dt){
      if(b.frozen>0||b.stun>0)return[0,0];
      b.wan-=dt;if(b.wan<=0){b.wan=A.rnd(.8,1.8);b.wx=A.rnd(30,W-30);b.wy=A.rnd(70,env.viewH-30)}
      let dx=b.wx-b.x,dy=b.wy-b.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
      for(const s of balls){if(s.from===b)continue;const rx=b.x-s.x,ry=b.y-12-s.y,rd=Math.hypot(rx,ry);if(rd<110&&(s.vx*rx+s.vy*ry)>0){const sd=(s.vx*ry-s.vy*rx)>0?1:-1;dx+=-s.vy/340*2.5*sd;dy+=s.vx/340*2.5*sd}}
      if(b.cd<=0&&Math.random()<dt*b.ai.rate*3)throwAt(b,b.ai.aim);
      return[dx,dy];
    }
    function finish(){done=true;const order=[...all].sort((a,b)=>b.hits-a.hits),place=order.indexOf(me)+1;
      env.finish({place,score:me.hits,big:me.hits+(me.hits===1?' hit':' hits'),title:place===1?'Snow champion!':['1st','2nd','3rd','4th'][place-1]+' place',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.hits}</span></li>`).join('')}</ol>`,
        gold:me.hits*2+[35,20,10,3][place-1],delay:1100})}
    return{
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.8);
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        time-=dt;PW.update(dt,true);
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);
        if(env.pressed()&&me.cd<=0&&me.frozen<=0&&me.stun<=0)throwAt(me,.12);
        for(const b of all){b.cd-=dt;b.stun=Math.max(0,b.stun-dt);
          let [mx,my]=b.isMe?(b.stun>0?[0,0]:[ix,iy]):brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b);
          b.vx+=mx*b.acc*f*dt;b.vy+=my*b.acc*f*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx);
          b.vx*=Math.exp(-5*dt);b.vy*=Math.exp(-5*dt);b.x=A.clamp(b.x+b.vx*dt,14,W-14);b.y=A.clamp(b.y+b.vy*dt,60,env.viewH-14);
          for(const w of walls)if(b.x>w.x-10&&b.x<w.x+w.w+10&&b.y>w.y&&b.y<w.y+w.h+14){const up=b.y-w.y,dn=w.y+w.h+14-b.y;if(up<dn)b.y=w.y;else b.y=w.y+w.h+14;b.vy=0}}
        for(const s of balls){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
          for(const w of walls)if(s.x>w.x&&s.x<w.x+w.w&&s.y>w.y-10&&s.y<w.y+w.h){s.life=0;A.puff(parts,s.x,s.y,6,'#fff',80)}
          for(const b of all){if(b===s.from||s.life<=0)continue;if(Math.hypot(b.x-s.x,b.y-12-s.y)<14){s.life=0;b.stun=.8;s.from.hits++;A.puff(parts,s.x,s.y,10,'#fff',120);
            pops.push({x:b.x,y:b.y-40,t:0,txt:s.from.isMe?'+1':'Splat!'})}}}
        balls=balls.filter(s=>s.life>0&&s.x>-10&&s.x<W+10);
        if(time<=0){time=0;finish()}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['hits',String(me.hits)]]},
      draw(ctx,vh){
        ctx.fillStyle='#e8f1f6';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#d6e4ee';for(let i=0;i<50;i++)ctx.fillRect((i*73)%W,(i*131)%vh,4,2);
        ctx.fillStyle='#8a6247';for(let y=50;y<vh;y+=34)ctx.fillRect(0,y,W,1.5);
        ctx.fillStyle='#1f6f80';ctx.fillRect(0,0,W,48);ctx.fillStyle='#ffffffcc';ctx.fillRect(0,44,W,6);
        for(const w of walls){ctx.fillStyle='#c9dbe6';ctx.beginPath();ctx.roundRect(w.x,w.y-6,w.w,w.h+6,6);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(w.x,w.y-8,w.w,8,4);ctx.fill()}
        const tt=performance.now()/1000;ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const b of [...all].sort((p,q)=>p.y-q.y)){ctx.save();ctx.translate(b.x,b.y);if(b.stun>0)ctx.rotate(Math.sin(b.stun*30)*.2);A.drawAvatar(ctx,b.look,b.face,0);ctx.restore();
          ctx.fillStyle=b.isMe?'#c8553d':'#0e2f3acc';ctx.fillText((b.isMe?'You':b.name)+' '+b.hits,b.x,b.y-36-(['antenna','beanie'].includes(b.look.hat)?6:0));
          if(b.stun>0){ctx.fillStyle='#bfe9ee';for(let i=0;i<3;i++){const a=tt*6+i*2.1;ctx.fillRect(b.x+Math.cos(a)*10-1.5,b.y-30+Math.sin(a)*3,3,3)}}}
        for(const s of balls){ctx.fillStyle='#00000018';ctx.beginPath();ctx.ellipse(s.x,s.y+14,4,1.5,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.strokeStyle='#9aa7b4';ctx.lineWidth=1;ctx.beginPath();ctx.arc(s.x,s.y,4.5,0,7);ctx.fill();ctx.stroke()}
        A.drawParts(ctx,parts);PW.draw(ctx);
        ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.fillStyle='#2a7f8f';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        PW.drawBar(ctx,8,56);
        if(!done&&me.cd>0){ctx.fillStyle='#0e2f3a55';ctx.fillRect(me.x-12,me.y+5,24,3);ctx.fillStyle='#2a7f8f';ctx.fillRect(me.x-12,me.y+5,24*A.clamp(1-me.cd/CD,0,1),3)}
        const banner=(t,s)=>{ctx.font=`400 ${s}px "Lilita One",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(t,W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText(t,W/2,vh*.4)};
        if(pre>0)banner(pre>.5?'Ready...':'Throw!',44);else if(done)banner("Time's up!",44);
        else if(time<10){ctx.font='400 56px "Lilita One",sans-serif';ctx.fillStyle=`rgba(14,47,58,${.15+.15*(time%1)})`;ctx.fillText(Math.ceil(time),W/2,vh*.3)}
      }
    };
  }
});
})();
