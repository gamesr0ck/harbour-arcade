// Musical Crates: walk while the music plays. When it stops, crates pop up: grab one! The one left standing is out.
(()=>{
const A=Arcade,W=A.W,BASEACC=950;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.8,think:.55},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.86,think:.42},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.92,think:.3}
];
A.register({
  id:'crates',name:'Musical Crates',tag:'When the music stops, grab a crate! Whoever misses out is out.',
  blurb:'Wander the deck while the band plays. The moment the music stops, crates pop up, one fewer than there are players. Grab one fast or you are out!',
  how:['Move with arrow keys or WASD, dash with Space','Stay ready: the music stops without warning','Touch a free crate to sit on it','Ice a rival just as the music stops!'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dash',topdown:true,powers:true,fmt:s=>['','4th','3rd','2nd','1st'][s]||'',
  thumb(c,w,h){c.fillStyle='#c8885a';c.fillRect(0,0,w,h);A.drawCrate(c,{x:30,y:40,w:18,h:16,c:'#2a7f8f'});A.drawCrate(c,{x:72,y:30,w:18,h:16,c:'#c8553d'});
    c.save();c.translate(39,40);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(100,66);A.drawAvatar(c,RIVALS[1].look,-1,0,false);c.restore();
    c.fillStyle='#14303a';c.font='800 16px sans-serif';c.fillText('♪',8,20);c.fillText('♫',100,18)},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const mk=(name,look)=>({name,look,x:A.rnd(40,W-40),y:A.rnd(120,env.viewH-60),vx:0,vy:0,face:1,cd:0,dashT:0,out:false,seat:null,wait:0,ang:Math.random()*6});
    const me=mk('You',env.look);me.isMe=true;me.acc=BASEACC*st.speed;me.dash=330*Math.sqrt(st.jump);
    const cpus=RIVALS.map(r=>{const b=mk(r.name,r.look);b.ai=r;b.acc=BASEACC*r.pace;b.dash=330;return b});
    const all=[me,...cpus];
    let phase='music',mt=A.rnd(3,6),crates=[],parts=[],notes=[],done=false,pre=1.4,outs=[],round=1,msg='',msgT=0;
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x,y:b.y}),cpuWants:()=>phase==='grab'});
    const alive=()=>all.filter(b=>!b.out);
    function stop(){phase='grab';const n=alive().length-1;crates=[];for(let i=0;i<n;i++){let x,y,ok;let tries=0;do{x=A.rnd(40,W-40);y=A.rnd(110,env.viewH-50);ok=crates.every(c=>Math.hypot(c.x-x,c.y-y)>70)}while(!ok&&++tries<40);crates.push({x,y,who:null})}
      for(const b of cpus)b.wait=b.ai.think*A.rnd(.7,1.4);msg='STOP!';msgT=1}
    function dash(b,dx,dy){const l=Math.hypot(dx,dy)||1;b.vx+=dx/l*b.dash;b.vy+=dy/l*b.dash;b.cd=1.2;b.dashT=.2}
    function brain(b,dt){
      if(b.frozen>0||b.seat)return[0,0];
      if(phase==='music'){b.ang+=dt*.8;const tx=W/2+Math.cos(b.ang)*110,ty=env.viewH/2+Math.sin(b.ang)*150;const dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy)||1;return[dx/d*.6,dy/d*.6]}
      if(b.wait>0){b.wait-=dt;return[0,0]}
      let best=null,bd=1e9;for(const c of crates){if(c.who)continue;const d=Math.hypot(c.x-b.x,c.y-b.y);if(d<bd){bd=d;best=c}}
      if(!best)return[0,0];const dx=best.x-b.x,dy=best.y-b.y,d=Math.hypot(dx,dy)||1;if(b.cd<=0&&d>80&&Math.random()<dt*3)dash(b,dx,dy);return[dx/d,dy/d]}
    function end(place){done=true;const order=[...alive(),...outs.slice().reverse()];
      env.finish({place,score:5-place,big:['1st','2nd','3rd','4th'][place-1],title:place===1?'Crate champion!':'Out of the game',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.out?'out':order.filter(x=>!x.out).length===1?'winner':'still in'}</span></li>`).join('')}</ol>`,gold:[45,25,12,4][place-1],delay:1000})}
    let dirX=0,dirY=-1;
    return{
      update(dt){
        parts=A.stepParts(parts,dt,200);msgT-=dt;
        for(const n of notes){n.y-=30*dt;n.life-=dt}notes=notes.filter(n=>n.life>0);
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        PW.update(dt,true);
        if(phase==='music'){mt-=dt;if(Math.random()<dt*4)notes.push({x:A.rnd(20,W-20),y:env.viewH-20,life:2.5,s:Math.random()<.5?'♪':'♫'});if(mt<=0)stop()}
        else if(phase==='grab'){
          if(crates.every(c=>c.who)){const loser=alive().find(b=>!b.seat);phase='result';mt=1.6;
            if(loser){loser.out=true;outs.push(loser);A.puff(parts,loser.x,loser.y-14,20,'#e9f6f4',160);msg=loser.isMe?'You are out!':loser.name+' is out!';msgT=1.6}}}
        else if(phase==='result'){mt-=dt;if(mt<=0){const left=alive();if(me.out){end(left.length+1);return}if(left.length===1){end(1);return}
          for(const b of all){b.seat=null}crates=[];phase='music';mt=A.rnd(3,7);round++;msg='Round '+round;msgT=1}}
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy){dirX=ix;dirY=iy}
        if(env.pressed()&&me.cd<=0&&me.frozen<=0&&!me.seat&&!me.out)dash(me,dirX,dirY);
        for(const b of alive()){b.cd-=dt;b.dashT-=dt;if(b.seat){b.x=b.seat.x;b.y=b.seat.y-6;continue}
          let [mx,my]=b.isMe?[ix,iy]:brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b);
          b.vx+=mx*b.acc*f*dt;b.vy+=my*b.acc*f*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx);
          b.vx*=Math.exp(-4.5*dt);b.vy*=Math.exp(-4.5*dt);b.x=A.clamp(b.x+b.vx*dt,16,W-16);b.y=A.clamp(b.y+b.vy*dt,70,env.viewH-12);
          if(phase==='grab'&&b.frozen<=0)for(const c of crates)if(!c.who&&Math.hypot(c.x-b.x,c.y-b.y)<20){c.who=b;b.seat=c;A.puff(parts,c.x,c.y-10,8,'#ffc93c',90);break}}
        const live=alive().filter(b=>!b.seat);
        for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>0&&d<22){const o=(22-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o}}
      },
      hud(){return[['round',String(round)],['left',String(alive().length)]]},
      draw(ctx,vh){
        ctx.fillStyle='#c8885a';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#b87a4e';for(let y=0;y<vh;y+=30)ctx.fillRect(0,y,W,3);
        ctx.fillStyle='#33415c';ctx.fillRect(0,0,W,56);ctx.fillStyle='#ffc93c';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';
        ctx.fillText(phase==='music'?'♪ The band is playing... ♫':phase==='grab'?'Grab a crate!':'',W/2,34);
        for(let i=0;i<3;i++){const x=40+i*140,bob=phase==='music'?Math.abs(Math.sin(performance.now()/200+i))*3:0;ctx.fillStyle=['#c8553d','#2a9d8f','#f2a541'][i];ctx.beginPath();ctx.arc(x,50-bob,8,0,7);ctx.fill()}
        for(const c of crates){ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(c.x,c.y+4,14,4,0,0,7);ctx.fill();A.drawCrate(ctx,{x:c.x-13,y:c.y-18,w:26,h:22,c:'#2a7f8f'})}
        for(const n of notes){ctx.globalAlpha=Math.min(1,n.life);ctx.fillStyle='#33415c';ctx.font='800 18px sans-serif';ctx.fillText(n.s,n.x,n.y)}ctx.globalAlpha=1;
        ctx.font='800 10px Nunito,sans-serif';
        for(const b of [...all].sort((p,q)=>p.y-q.y)){if(b.out)continue;ctx.save();ctx.translate(b.x,b.y);if(b.dashT>0){ctx.fillStyle='#ffffff50';ctx.beginPath();ctx.ellipse(0,0,16,6,0,0,7);ctx.fill()}
          A.drawAvatar(ctx,b.look,b.face,b.seat?.08:phase==='music'?Math.sin(performance.now()/150)*.05:0);ctx.restore();
          ctx.fillStyle=b.isMe?'#ffc93c':'#fff';ctx.fillText(b.isMe?'You':b.name,b.x,b.y-38-(['antenna','beanie'].includes(b.look.hat)?6:0))}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,62);
        if(msgT>0){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(msg,W/2,vh*.45);ctx.fillStyle='#ffc93c';ctx.fillText(msg,W/2,vh*.45)}
        if(pre>0){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText('Listen closely...',W/2,vh*.45);ctx.fillStyle='#ffc93c';ctx.fillText('Listen closely...',W/2,vh*.45)}
      }
    };
  }
});
})();
