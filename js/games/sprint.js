// Dock Sprint: 100 m dash along the quay against three CPUs. Like Harbour Regatta you run forward on your own:
// change lanes to dodge crates (or jump them, short hops) and run over yellow arrows for a burst of speed.
(()=>{
const A=Arcade,W=A.W,PX=42,LEN=100*PX,BASEV=230,JUMPV=330,GRAV=1500;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.9,see:90,jerr:.3},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.95,see:120,jerr:.18},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.99,see:150,jerr:.1}
];
A.register({
  id:'sprint',name:'Dock Sprint',tag:'Race the CPUs 100 m down the dock. You run on your own: switch lanes or hop the crates!',
  blurb:'A 100 m dash down the quay. You run forward on your own, like the boats in Harbour Regatta: switch lanes to dodge the crates, or hop over them, and run over the yellow arrows for a speed burst.',
  how:['You run by yourself. Up and Down (or W and S) switch lanes','Hop a crate with Space or M (short hops, so time it)','Hitting a crate trips you up. Yellow arrows speed you up','Gold for your place. Quick laces make you faster'],
  pad:['up','down','jump'],topdown:true,powers:true,fmt:s=>['','4th','3rd','2nd','1st'][s]||'',
  thumb(c,w,h){c.fillStyle='#ffd9a0';c.fillRect(0,0,w,h);for(let i=0;i<3;i++){c.fillStyle=i%2?'#c8885a':'#b87a4e';c.fillRect(0,30+i*18,w,18)}
    c.fillStyle='#fff';c.fillRect(96,30,4,54);A.drawCrate(c,{x:70,y:38,w:12,h:10,c:'#c8553d'});
    c.save();c.translate(40,48);A.drawAvatar(c,A.S.look,1,-.15,false);c.restore();c.save();c.translate(56,66);A.drawAvatar(c,RIVALS[2].look,1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const mk=(name,look,lane)=>({name,look,lane,ly:lane,x:0,v:0,z:0,vz:0,stumble:0,boost:0,lc:0,face:1,run:0,fin:0});
    const lanes=[0,1,2,3].sort(()=>Math.random()-.5);
    const me=mk('You',env.look,lanes[0]);me.isMe=true;me.top=BASEV*st.speed;
    const cpus=RIVALS.map((r,i)=>{const b=mk(r.name,r.look,lanes[i+1]);b.ai=r;b.top=BASEV*r.pace;b.think=0;return b});
    const all=[me,...cpus];
    // crates and speed arrows, different in every lane, never a wall across all four lanes
    const CR=[],BO=[];for(let l=0;l<4;l++){let x=A.rnd(260,520);while(x<LEN-160){CR.push({x,l});x+=A.rnd(230,460)}}
    for(let x=500;x<LEN-200;x+=A.rnd(380,620))BO.push({x,l:Math.random()*4|0});
    for(const b of BO)for(let i=CR.length-1;i>=0;i--)if(CR[i].l===b.l&&Math.abs(CR[i].x-b.x)<70)CR.splice(i,1);
    let pre=2,t=0,done=false,camX=0,parts=[],finished=[],prevU=false,prevD=false;
    const laneY=(vh,l)=>vh*.42+l*46;
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x-camX+40,y:laneY(env.viewH,b.ly)-b.z}),cpuWants:()=>me.x>=Math.max(...cpus.map(c=>c.x))});
    const ahead=(b,l,d)=>CR.find(c=>c.l===l&&c.x>b.x-4&&c.x-b.x<d);
    function shift(b,dir){const nl=A.clamp(b.lane+dir,0,3);if(nl!==b.lane&&b.lc<=0){b.lane=nl;b.lc=.16}}
    function finish(){done=true;const place=finished.indexOf(me)+1;
      env.finish({place,score:5-place,big:['1st','2nd','3rd','4th'][place-1],title:place===1?'Fastest on the dock!':'Race over',
        extra:`<ol class="stand">${[...finished,...all.filter(b=>!b.fin).sort((a,b)=>b.x-a.x)].map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.fin?c.fin.toFixed(2)+'s':Math.round(c.x/PX)+' m'}</span></li>`).join('')}</ol>`,
        gold:[45,28,16,6][place-1],delay:1000})}
    return{
      get dbg(){return{me,cpus,CR,BO}},
      update(dt){
        parts=A.stepParts(parts,dt);
        const k=env.keys,eU=k.up&&!prevU,eD=k.down&&!prevD;prevU=k.up;prevD=k.down;
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();for(const b of all){b.v*=Math.exp(-2*dt);b.x+=b.v*dt}camX+=(me.x-90-camX)*Math.min(1,dt*8);return}
        t+=dt;PW.update(dt,true);
        if(me.frozen<=0&&!me.fin){if(eU)shift(me,-1);if(eD)shift(me,1);if(env.pressed()&&me.z<=0){me.vz=JUMPV*Math.min(1.15,Math.sqrt(st.jump));A.sfx&&A.sfx('jump')}}else env.pressed();
        for(const b of cpus){if(b.frozen>0||b.fin||b.stumble>0)continue;b.think-=dt;if(b.think>0)continue;b.think=.08;
          const c=ahead(b,b.lane,b.ai.see*(b.v/BASEV+.3));
          if(c){const opts=[b.lane-1,b.lane+1].filter(l=>l>=0&&l<4&&!ahead(b,l,b.ai.see));
            if(opts.length&&Math.random()>b.ai.jerr)shift(b,opts[Math.random()*opts.length|0]-b.lane);
            else if(b.z<=0&&c.x-b.x<b.v*.2+16+(Math.random()<b.ai.jerr?A.rnd(-30,30):0))b.vz=JUMPV}
          else{const bo=BO.find(o=>o.x>b.x&&o.x-b.x<160&&Math.abs(o.l-b.lane)===1);if(bo&&!ahead(b,bo.l,b.ai.see)&&Math.random()<.5)shift(b,bo.l-b.lane)}}
        for(const b of all){
          b.lc-=dt;b.stumble=Math.max(0,b.stumble-dt);b.boost=Math.max(0,b.boost-dt);b.ly+=(b.lane-b.ly)*Math.min(1,dt*14);
          const f=PW.factor(b),top=b.top*(b.boost>0?1.45:1)*(b.fin?0:1)*f;
          if(b.stumble<=0)b.v+=(top-b.v)*Math.min(1,dt*(top>b.v?1.6:3));else b.v*=Math.exp(-3*dt);
          if(b.v>30&&b.z<=0)b.run+=dt*b.v/18;
          b.x+=b.v*dt;b.vz-=GRAV*dt;b.z=Math.max(0,b.z+b.vz*dt);if(b.z<=0)b.vz=0;
          const lane=Math.round(b.ly);
          for(const c of CR)if(c.l===lane&&b.x+8>c.x&&b.x-8<c.x+14&&b.z<18&&b.stumble<=0&&!(b.hit&&b.hit.has(c))){(b.hit=b.hit||new Set()).add(c);b.stumble=.55;b.v*=.3;A.puff(parts,c.x-camX+40,laneY(env.viewH,lane)-10,10,'#c8553d',120);if(b.isMe&&A.sfx)A.sfx('hit')}
          for(const o of BO)if(o.l===lane&&Math.abs(b.x-o.x)<14&&b.z<10&&!(b.got&&b.got.has(o))){(b.got=b.got||new Set()).add(o);b.boost=1.3;b.v+=60;if(b.isMe&&A.sfx)A.sfx('go')}
          if(!b.fin&&b.x>=LEN){b.fin=t;finished.push(b)}}
        camX+=(me.x-90-camX)*Math.min(1,dt*8);
        if(me.fin)finish();
      },
      hud(){const p=all.filter(b=>b!==me&&b.x>me.x).length+1;return[['place',['1st','2nd','3rd','4th'][p-1]],['to go',Math.max(0,Math.round((LEN-me.x)/PX))+' m']]},
      draw(ctx,vh){
        const tt=performance.now()/1000,top=laneY(vh,0)-30;
        const sky=ctx.createLinearGradient(0,0,0,top);sky.addColorStop(0,'#ffb07a');sky.addColorStop(1,'#ffe2b0');ctx.fillStyle=sky;ctx.fillRect(0,0,W,top);
        ctx.fillStyle='#8a4a6a55';for(let i=-1;i<10;i++){const x=i*48-(camX*.2)%48,bh=30+((((i+Math.floor(camX*.2/48))*37)%50)+50)%50;ctx.fillRect(x,top-bh,40,bh)}
        ctx.fillStyle='#e9cf98';ctx.fillRect(0,top-8,W,vh);A.tex(ctx,'sand',0,top-8,W,vh);
        for(let l=0;l<4;l++){const y=laneY(vh,l);ctx.fillStyle=l%2?'#c8885a':'#b87a4e';ctx.fillRect(0,y-30,W,46);ctx.fillStyle='#ffffff40';ctx.fillRect(0,y+15,W,1.5)}
        ctx.fillStyle='#1f6f80';ctx.fillRect(0,laneY(vh,3)+16,W,vh);
        ctx.strokeStyle='#d9f4f2';ctx.lineWidth=2;ctx.beginPath();for(let x=0;x<=W;x+=8){const y=laneY(vh,3)+20+Math.sin(x*.06+tt*2)*2;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
        const sx=x=>x-camX+40;
        for(let m=0;m<=100;m+=10){const x=sx(m*PX);if(x<-20||x>W+20)continue;ctx.fillStyle='#ffffff60';ctx.fillRect(x,top-8,2,4*46+14);ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.textAlign='center';ctx.fillText(m+' m',x,top-12)}
        const fx=sx(LEN);if(fx<W+20){for(let y=top-8;y<laneY(vh,3)+16;y+=8){ctx.fillStyle=((y/8|0))%2?'#fff':'#14303a';ctx.fillRect(fx,y,6,8);ctx.fillStyle=((y/8|0))%2?'#14303a':'#fff';ctx.fillRect(fx+6,y,6,8)}}
        for(const o of BO){const x=sx(o.x);if(x<-30||x>W+30)continue;const y=laneY(vh,o.l)-6;ctx.fillStyle='#ffc93c';for(const dx of[-8,4]){ctx.beginPath();ctx.moveTo(x+dx,y-9);ctx.lineTo(x+dx+10,y);ctx.lineTo(x+dx,y+9);ctx.lineTo(x+dx+4,y);ctx.closePath();ctx.fill()}}
        for(const c of CR){const x=sx(c.x);if(x<-20||x>W+20)continue;A.drawCrate(ctx,{x,y:laneY(vh,c.l)-18,w:14,h:18,c:'#c8553d'})}
        for(const b of [...all].sort((p,q)=>p.ly-q.ly)){const x=sx(b.x),y=laneY(vh,b.ly);
          ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(x,y,10,3,0,0,7);ctx.fill();
          ctx.save();ctx.translate(x,y-b.z-(b.z<=0&&b.v>30?Math.abs(Math.sin(b.run*1.6))*3:0));ctx.rotate(b.stumble>0?.4:b.boost>0?.2:b.v>150?.12:0);A.drawAvatar(ctx,b.look,1,b.z>0?-.1:0,false);ctx.restore();
          if(!b.isMe){ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#0e2f3acc';ctx.textAlign='center';ctx.fillText(b.name,x,y-b.z-36-(['antenna','beanie'].includes(b.look.hat)?6:0))}}
        A.drawParts(ctx,parts);PW.draw(ctx);
        // speed meter
        ctx.fillStyle='#0e2f3aa8';ctx.beginPath();ctx.roundRect(W-118,30,110,12,6);ctx.fill();ctx.fillStyle=me.boost>0?'#e8602c':'#ffc93c';ctx.beginPath();ctx.roundRect(W-118,30,110*A.clamp(me.v/(BASEV*1.8),0,1),12,6);ctx.fill();
        ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.textAlign='right';ctx.fillText('speed',W-8,54);
        PW.drawBar(ctx,8,8);
        if(pre>0){ctx.textAlign='center';ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=pre>1.4?'On your marks':pre>.7?'Set...':'Go!';ctx.font=`400 ${s.length>6?32:44}px "Lilita One",sans-serif`;ctx.strokeText(s,W/2,vh*.22);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.22)}
      }
    };
  }
});
})();
