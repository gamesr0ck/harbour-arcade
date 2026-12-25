// Pelican Gobble: four pelicans round a tide pool snap up fish. You guard the bottom side; three CPUs guard the others.
(()=>{
const A=Arcade,W=A.W,TIME=40;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c'},pace:.7,think:.32,err:.35},
  {name:'Marlo',look:{body:'#5b7fd1'},pace:.8,think:.26,err:.25},
  {name:'Juno',look:{body:'#7b9e62'},pace:.9,think:.2,err:.16}
];
A.register({
  id:'pelican',name:'Pelican Gobble',tag:'Slide along your side of the tide pool and snap up more fish than the CPU pelicans.',
  blurb:'Fish swim round the tide pool for 40 seconds. Slide along your edge and snap your beak to gobble them. Golden fish are worth 3. Snap a pufferfish and you get a sore beak for a moment. Most fish wins.',
  how:['Slide with the left and right arrows or A and D','Snap your beak with Space, W or Up','Golden fish are worth 3, pufferfish sting','Power-ups and automatic upgrades work here'],
  pad:['left','jump','right'],jumpLabel:'Snap',powers:true,twoP:true,online:'mirror',fmt:s=>s+(s===1?' fish':' fish'),
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);c.fillStyle='#2a8a96';c.fillRect(18,12,w-36,h-24);c.fillStyle='#ffc93c';for(const [x,y] of [[50,40],[80,60],[60,70]]){c.beginPath();c.ellipse(x,y,6,3,0,0,7);c.fill()}
    c.fillStyle='#f4f1e8';c.beginPath();c.arc(w/2,h-8,9,0,7);c.fill();c.fillStyle='#f2a541';c.beginPath();c.moveTo(w/2-4,h-14);c.lineTo(w/2,h-40);c.lineTo(w/2+4,h-14);c.fill()},
  create(env){A.tune(RIVALS);
    const st=env.stats,S=Math.min(W-60,env.viewH-130),cx=W/2,cy=env.viewH/2+12,half=S/2;
    // side 0 bottom (you), 1 left, 2 top, 3 right: n = inward normal, t = slide direction
    const SIDES=[{n:[0,-1],t:[1,0]},{n:[1,0],t:[0,-1]},{n:[0,1],t:[-1,0]},{n:[-1,0],t:[0,1]}];
    const mk=(name,look,side)=>({name,look,side,u:0,n:0,snap:0,cd:0,sore:0,rt:0,tu:0,frozen:0});
    const two=env.two,net=()=>A.net&&A.net.game==='pelican',guest=()=>net()&&A.net.role==='guest';
    const me=mk(two?'Player 1':'You',env.look,0);me.isMe=true;
    const cpus=RIVALS.map((r,i)=>{const b=mk(r.name,r.look,i+1);b.ai=r;return b});
    // 2 players: Player 2 takes the left side instead of the first CPU
    let p2=null;if(two){p2=mk('Player 2',A.P2LOOK,1);p2.isP2=true;cpus[0]=p2}
    const all=[me,...cpus];
    const tag=b=>b===me?(two?(guest()?'P1':net()?'You':'P1'):'You'):b===p2?(guest()?'You':'P2'):b.name[0];
    const base=e=>{const s=SIDES[e.side];return{x:cx-s.n[0]*(half+14)+s.t[0]*e.u*half*.8,y:cy-s.n[1]*(half+14)+s.t[1]*e.u*half*.8}};
    const ext=e=>e.snap>0?Math.sin(Math.PI*(1-e.snap/.36))*78:0;
    const tip=e=>{const b=base(e),s=SIDES[e.side],L=20+ext(e);return{x:b.x+s.n[0]*L,y:b.y+s.n[1]*L}};
    let time=TIME,pre=1.6,done=false,fish=[],parts=[],pops=[],spawn=0;
    const PW=A.makePowers(env,{me,rivals:cpus.filter(c=>c.ai),pos:e=>{const b=base(e);return{x:b.x,y:b.y+14}},cpuWants:()=>me.n>=Math.max(...cpus.map(c=>c.n))});
    function addFish(){const r=Math.random(),a=Math.random()*Math.PI*2,v=A.rnd(70,120)+(TIME-time)*1.5;fish.push({k:r<.1?'gold':r<.2?'puff':'fish',x:cx+A.rnd(-20,20),y:cy+A.rnd(-20,20),vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0})}
    for(let i=0;i<5;i++)addFish();
    function brain(b,dt){const ctl={dir:0,snap:false};if(b.frozen>0||b.sore>0)return ctl;b.rt-=dt;const s=SIDES[b.side],bp=base(b);
      if(b.rt<=0){b.rt=b.ai.think;let best=null,bs=1e9;for(const f of fish){if(f.k==='puff')continue;const depth=(f.x-bp.x)*s.n[0]+(f.y-bp.y)*s.n[1],along=(f.x-cx)*s.t[0]+(f.y-cy)*s.t[1];
          if(depth<0||depth>150)continue;const sc=depth+Math.abs(along/(half*.8)-b.u)*120-(f.k==='gold'?60:0);if(sc<bs){bs=sc;best=f}}
        b.tgt=best;b.tu=best?A.clamp(((best.x-cx)*s.t[0]+(best.y-cy)*s.t[1])/(half*.8)+A.rnd(-b.ai.err,b.ai.err)*.4,-1,1):0;
        if(best&&b.snap<=0&&b.cd<=0){const tp={x:bp.x+s.n[0]*70,y:bp.y+s.n[1]*70},d=Math.hypot(best.x-tp.x,best.y-tp.y);if(d<40+b.ai.err*30&&Math.random()>b.ai.err)ctl.snap=true}}
      const du=b.tu-b.u;ctl.dir=Math.abs(du)>.04?Math.sign(du):0;return ctl}
    function finish(){done=true;const order=[...all].sort((a,b)=>b.n-a.n),place=order.indexOf(me)+1;
      if(two){const t=me.n===p2.n?"It's a tie!":me.n>p2.n?'Player 1 wins!':'Player 2 wins!';
        env.finish({place:0,score:0,big:me.n+' : '+p2.n,title:t,extra:`<ol class="stand">${order.map((c,i)=>`<li><span>${i+1}. ${c.name}</span><span>${c.n}</span></li>`).join('')}</ol>`,gold:0,delay:1100});return}
      env.finish({place,score:me.n,big:me.n+' fish',title:place===1?'Top pelican!':['1st','2nd','3rd','4th'][place-1]+' place',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.n}</span></li>`).join('')}</ol>`,gold:Math.round(me.n*1.2)+[35,20,10,3][place-1],delay:1100})}
    return{
      get dbg(){return{me,cpus,fish,base,tip}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.8);
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        time-=dt;PW.update(dt,true);
        for(const f of fish){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;const m=half-8;if(f.x<cx-m){f.x=cx-m;f.vx=Math.abs(f.vx)}if(f.x>cx+m){f.x=cx+m;f.vx=-Math.abs(f.vx)}if(f.y<cy-m){f.y=cy-m;f.vy=Math.abs(f.vy)}if(f.y>cy+m){f.y=cy+m;f.vy=-Math.abs(f.vy)}
          if(Math.random()<dt*.4){const a=Math.atan2(f.vy,f.vx)+A.rnd(-.8,.8),v=Math.hypot(f.vx,f.vy);f.vx=Math.cos(a)*v;f.vy=Math.sin(a)*v}}
        spawn-=dt;if(spawn<=0&&fish.length<9){spawn=A.rnd(.5,1);addFish()}
        const k=env.keys,edge=env.pressed(),k2=env.keys2||{},edge2=two?env.pressed2():false;
        for(const b of all){const ctl=b.isMe?{dir:(k.right?1:0)-(k.left?1:0),snap:edge}:b.isP2?{dir:(k2.right?1:0)-(k2.left?1:0),snap:edge2}:brain(b,dt);b.cd-=dt;b.sore=Math.max(0,b.sore-dt);
          const f=PW.factor(b),sp=(b.isMe?2.2*(two?1:st.speed):b.isP2?2.2:2.2*b.ai.pace)*f;if(b.frozen<=0)b.u=A.clamp(b.u+ctl.dir*sp*dt,-1,1);
          if(ctl.snap&&b.snap<=0&&b.cd<=0&&b.frozen<=0&&b.sore<=0){b.snap=.36;b.cd=.55;b.caught=false}
          if(b.snap>0){b.snap=Math.max(0,b.snap-dt);if(ext(b)>18&&!b.caught){const tp=tip(b);for(const fi of fish){if(fi.gone)continue;if(Math.hypot(fi.x-tp.x,fi.y-tp.y)<20+(b.isMe&&!two?st.magnet*.1:0)){fi.gone=true;b.caught=true;
              if(fi.k==='puff'){b.sore=1.5;A.puff(parts,fi.x,fi.y,10,'#f2c46a',120);if(b.isMe||b.isP2)pops.push({x:fi.x,y:fi.y-14,t:0,txt:'Ouch!'})}
              else{const v=fi.k==='gold'?3:1;b.n+=v;A.puff(parts,fi.x,fi.y,8,fi.k==='gold'?'#ffc93c':'#9ad0f0',100);if(b.isMe||b.isP2)pops.push({x:fi.x,y:fi.y-14,t:0,txt:'+'+v})}break}}}}}
        fish=fish.filter(f=>!f.gone);
        if(time<=0){time=0;finish()}
      },
      hud(){return two?[['time',Math.ceil(time)+'s'],['P1',String(me.n)],['P2',String(p2.n)]]:[['time',Math.ceil(time)+'s'],['fish',String(me.n)]]},
      // online: fish y is sent as a fraction of the pool so both screens line up
      netGet(){const fy=y=>(y-cy)/half;return{a:all.map(b=>[b.u,b.n,b.snap,b.cd,b.sore,b.frozen||0]),f:fish.map(f=>[f.k,f.x-cx,fy(f.y),f.vx,f.vy,f.t]),time,pre,pops:pops.map(p=>[p.x-cx,fy(p.y),p.t,p.txt])}},
      netSet(s){const uy=f=>cy+f*half;s.a.forEach((d,i)=>{const b=all[i];if(!b)return;const n0=b.n;[b.u,b.n,b.snap,b.cd,b.sore,b.frozen]=d;if(b.n>n0)A.sfx('coin')});
        fish=s.f.map(([k,x,y,vx,vy,t])=>({k,x:cx+x,y:uy(y),vx,vy,t}));time=s.time;pre=s.pre;pops=s.pops.map(([x,y,t,txt])=>({x:cx+x,y:uy(y),t,txt}))},
      netTick(dt){parts=A.stepParts(parts,dt,300)},
      draw(ctx,vh){
        const tt=performance.now()/1000;A.bgFill(ctx,'#e9cf98',W,vh);ctx.fillStyle='#d9bb80';for(let i=0;i<60;i++)ctx.fillRect((i*71)%W,(i*137)%vh,2,2);
        ctx.fillStyle='#8a6247';ctx.beginPath();ctx.roundRect(cx-half-6,cy-half-6,S+12,S+12,18);ctx.fill();
        const g=ctx.createRadialGradient(cx,cy,20,cx,cy,half*1.3);g.addColorStop(0,'#3fb0b8');g.addColorStop(1,'#1f6f7f');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(cx-half,cy-half,S,S,14);ctx.fill();
        ctx.strokeStyle='#ffffff22';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(cx,cy,30+i*40+Math.sin(tt*2+i)*4,0,7);ctx.stroke()}
        for(const f of fish){const a=Math.atan2(f.vy,f.vx);ctx.save();ctx.translate(f.x,f.y);ctx.rotate(a);
          if(f.k==='puff'){ctx.fillStyle='#f2c46a';ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fill();ctx.strokeStyle='#c8853a';ctx.lineWidth=1.2;for(let i=0;i<8;i++){const b=i*.785;ctx.beginPath();ctx.moveTo(Math.cos(b)*8,Math.sin(b)*8);ctx.lineTo(Math.cos(b)*11,Math.sin(b)*11);ctx.stroke()}}
          else{ctx.fillStyle=f.k==='gold'?'#ffc93c':'#9ad0f0';ctx.beginPath();ctx.ellipse(0,0,9,4.5,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(-13,-4+Math.sin(f.t*12)*2);ctx.lineTo(-13,4+Math.sin(f.t*12)*2);ctx.fill()}
          ctx.fillStyle='#14303a';ctx.fillRect(4,-2,1.8,1.8);ctx.restore()}
        ctx.textAlign='center';
        for(const b of all){const bp=base(b),s=SIDES[b.side],tp=tip(b),ang=Math.atan2(s.n[1],s.n[0]);
          ctx.fillStyle='#f2a541';ctx.save();ctx.translate(bp.x,bp.y);ctx.rotate(ang);const L=20+ext(b);ctx.beginPath();ctx.moveTo(4,-6);ctx.lineTo(L,-2);ctx.lineTo(L,2);ctx.lineTo(4,6);ctx.fill();
          if(b.snap>0){ctx.fillStyle='#e8c46a';ctx.beginPath();ctx.moveTo(4,4);ctx.quadraticCurveTo(L*.6,14,L,3);ctx.lineTo(4,6);ctx.fill()}ctx.restore();
          ctx.fillStyle=b.isMe?b.look.body:b.look.body;ctx.beginPath();ctx.arc(bp.x,bp.y,15,0,7);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.arc(bp.x,bp.y,10,0,7);ctx.fill();
          ctx.fillStyle='#14303a';const ex=bp.x+s.n[0]*4,ey=bp.y+s.n[1]*4;ctx.beginPath();ctx.arc(ex-s.n[1]*5,ey+s.n[0]*5,2,0,7);ctx.arc(ex+s.n[1]*5,ey-s.n[0]*5,2,0,7);ctx.fill();
          if(b.sore>0){ctx.fillStyle='#e8466a';ctx.font='800 11px Nunito,sans-serif';ctx.fillText('sore!',bp.x,bp.y-20)}
          const lx=bp.x-s.n[0]*24,ly=bp.y-s.n[1]*24+4;ctx.font='800 10px Nunito,sans-serif';const mine=b===me&&!guest()||b===p2&&guest();ctx.fillStyle=mine?'#ffc93c':'#0e2f3acc';ctx.beginPath();ctx.roundRect(lx-16,ly-9,32,13,6);ctx.fill();ctx.fillStyle=mine?'#0e2f3a':'#fff';ctx.fillText(tag(b)+' '+b.n,lx,ly+1)}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const bt=pre>.5?'Ready...':'Gobble!';ctx.strokeText(bt,W/2,cy);ctx.fillStyle='#ffc93c';ctx.fillText(bt,W/2,cy)}
      }
    };
  }
});
})();
