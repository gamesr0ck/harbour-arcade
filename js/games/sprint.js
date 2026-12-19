// Dock Sprint: 100 m dash along the quay against three CPUs. Alternate left and right to run, jump the crates.
(()=>{
const A=Arcade,W=A.W,LEN=3000,PX=30,IMP=62,HUR=[480,960,1440,1920,2400];
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},rate:6.5,jerr:.3},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},rate:7.5,jerr:.18},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},rate:8.5,jerr:.1}
];
A.register({
  id:'sprint',name:'Dock Sprint',tag:'Mash left and right to sprint 100 m against the CPUs. Jump the crates!',
  blurb:'A 100 m dash down the quay. Press left and right one after the other to run, and jump over the crates in your lane.',
  how:['Alternate Left and Right (or A and D) to run','The faster you alternate, the faster you go','Jump crates with Space, W or Up','Gold for your place. Quick laces make every step count more'],
  pad:['left','right','jump'],powers:true,fmt:s=>['','4th','3rd','2nd','1st'][s]||'',
  thumb(c,w,h){c.fillStyle='#ffd9a0';c.fillRect(0,0,w,h);for(let i=0;i<3;i++){c.fillStyle=i%2?'#c8885a':'#b87a4e';c.fillRect(0,30+i*18,w,18)}
    c.fillStyle='#fff';c.fillRect(96,30,4,54);A.drawCrate(c,{x:70,y:38,w:12,h:10,c:'#c8553d'});
    c.save();c.translate(40,48);A.drawAvatar(c,A.S.look,1,-.15,false);c.restore();c.save();c.translate(56,66);A.drawAvatar(c,RIVALS[2].look,1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const mk=(name,look,lane)=>({name,look,lane,x:0,v:0,z:0,vz:0,stumble:0,last:0,face:1,run:0,fin:0});
    const lanes=[0,1,2,3].sort(()=>Math.random()-.5);
    const me=mk('You',env.look,lanes[0]);me.isMe=true;
    const cpus=RIVALS.map((r,i)=>{const b=mk(r.name,r.look,lanes[i+1]);b.ai=r;b.tap=A.rnd(0,.2);b.jd=0;return b});
    const all=[me,...cpus];
    let pre=2,t=0,done=false,camX=0,parts=[],finished=[],prevL=false,prevR=false,lastSide=0;
    const laneY=(vh,l)=>vh*.42+l*46;
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x-camX+40,y:laneY(env.viewH,b.lane)-b.z}),cpuWants:()=>me.x>=Math.max(...cpus.map(c=>c.x))});
    function step(b,mult){if(b.stumble>0)return;b.v+=IMP*mult;b.run+=1}
    function finish(){done=true;const place=finished.indexOf(me)+1;
      env.finish({place,score:5-place,big:['1st','2nd','3rd','4th'][place-1],title:place===1?'Fastest on the dock!':'Race over',
        extra:`<ol class="stand">${[...finished,...all.filter(b=>!b.fin).sort((a,b)=>b.x-a.x)].map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.fin?c.fin.toFixed(2)+'s':Math.round(c.x/PX)+' m'}</span></li>`).join('')}</ol>`,
        gold:[45,28,16,6][place-1],delay:1000})}
    return{
      update(dt){
        parts=A.stepParts(parts,dt);
        const k=env.keys,eL=k.left&&!prevL,eR=k.right&&!prevR;prevL=k.left;prevR=k.right;
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();for(const b of all){b.v*=Math.exp(-2*dt);b.x+=b.v*dt}camX+=(me.x-90-camX)*Math.min(1,dt*8);return}
        t+=dt;PW.update(dt,true);
        if(me.frozen<=0){const f=PW.factor(me)*st.speed;
          if(eL&&lastSide!==-1){step(me,f);lastSide=-1}else if(eL)me.v*=.92;
          if(eR&&lastSide!==1){step(me,f);lastSide=1}else if(eR)me.v*=.92;
          if(env.pressed()&&me.z<=0){me.vz=430*Math.sqrt(st.jump)}}else env.pressed();
        for(const b of cpus){if(b.frozen>0||b.fin)continue;const f=PW.factor(b);
          b.tap-=dt*f;if(b.tap<=0){step(b,1);b.tap=A.rnd(.75,1.25)/b.ai.rate}
          const nh=HUR.find(h=>h>b.x);if(nh&&b.z<=0&&b.jd!==nh){const lead=b.v*.2+(Math.random()<b.ai.jerr?A.rnd(-40,40):0);if(nh-b.x<lead+20){b.vz=430;b.jd=nh}}}
        for(const b of all){
          b.stumble=Math.max(0,b.stumble-dt);b.v*=Math.exp(-1.15*dt);if(b.frozen>0)b.v*=Math.exp(-6*dt);
          b.x+=b.v*dt;b.vz-=1500*dt;b.z=Math.max(0,b.z+b.vz*dt);if(b.z<=0)b.vz=0;
          for(const h of HUR)if(b.x+8>h&&b.x-8<h+14&&b.z<20&&b.stumble<=0&&!b.hit?.[h]){b.hit=b.hit||{};b.hit[h]=1;b.stumble=.5;b.v*=.25;A.puff(parts,h-camX+40,laneY(env.viewH,b.lane)-10,10,'#c8553d',120)}
          if(!b.fin&&b.x>=LEN){b.fin=t;finished.push(b)}}
        camX+=(me.x-90-camX)*Math.min(1,dt*8);
        if(me.fin)finish();
      },
      hud(){const p=all.filter(b=>b!==me&&b.x>me.x).length+1;return[['place',['1st','2nd','3rd','4th'][p-1]],['to go',Math.max(0,Math.round((LEN-me.x)/PX))+' m']]},
      draw(ctx,vh){
        const tt=performance.now()/1000,top=laneY(vh,0)-30;
        const sky=ctx.createLinearGradient(0,0,0,top);sky.addColorStop(0,'#ffb07a');sky.addColorStop(1,'#ffe2b0');ctx.fillStyle=sky;ctx.fillRect(0,0,W,top);
        ctx.fillStyle='#8a4a6a55';for(let i=-1;i<10;i++){const x=i*48-(camX*.2)%48,bh=30+((((i+Math.floor(camX*.2/48))*37)%50)+50)%50;ctx.fillRect(x,top-bh,40,bh)}
        ctx.fillStyle='#e9cf98';ctx.fillRect(0,top-8,W,vh);
        for(let l=0;l<4;l++){const y=laneY(vh,l);ctx.fillStyle=l%2?'#c8885a':'#b87a4e';ctx.fillRect(0,y-30,W,46);ctx.fillStyle='#ffffff40';ctx.fillRect(0,y+15,W,1.5)}
        ctx.fillStyle='#1f6f80';ctx.fillRect(0,laneY(vh,3)+16,W,vh);
        ctx.strokeStyle='#d9f4f2';ctx.lineWidth=2;ctx.beginPath();for(let x=0;x<=W;x+=8){const y=laneY(vh,3)+20+Math.sin(x*.06+tt*2)*2;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
        const sx=x=>x-camX+40;
        for(let m=0;m<=100;m+=10){const x=sx(m*PX);if(x<-20||x>W+20)continue;ctx.fillStyle='#ffffff60';ctx.fillRect(x,top-8,2,4*46+14);ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.textAlign='center';ctx.fillText(m+' m',x,top-12)}
        const fx=sx(LEN);if(fx<W+20){for(let y=top-8;y<laneY(vh,3)+16;y+=8){ctx.fillStyle=((y/8|0))%2?'#fff':'#14303a';ctx.fillRect(fx,y,6,8);ctx.fillStyle=((y/8|0))%2?'#14303a':'#fff';ctx.fillRect(fx+6,y,6,8)}}
        for(const h of HUR){const x=sx(h);if(x<-20||x>W+20)continue;for(let l=0;l<4;l++)A.drawCrate(ctx,{x,y:laneY(vh,l)-18,w:14,h:18,c:'#c8553d'})}
        for(const b of [...all].sort((p,q)=>p.lane-q.lane)){const x=sx(b.x),y=laneY(vh,b.lane);
          ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(x,y,10,3,0,0,7);ctx.fill();
          ctx.save();ctx.translate(x,y-b.z-(b.z<=0&&b.v>30?Math.abs(Math.sin(b.run*1.6))*3:0));ctx.rotate(b.stumble>0?.4:b.v>150?.12:0);A.drawAvatar(ctx,b.look,1,b.z>0?-.1:0,false);ctx.restore();
          if(!b.isMe){ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#0e2f3acc';ctx.textAlign='center';ctx.fillText(b.name,x,y-b.z-36-(['antenna','beanie'].includes(b.look.hat)?6:0))}}
        A.drawParts(ctx,parts);PW.draw(ctx);
        // speed meter
        ctx.fillStyle='#0e2f3aa8';ctx.beginPath();ctx.roundRect(W-118,30,110,12,6);ctx.fill();ctx.fillStyle=me.v>280?'#e8602c':'#ffc93c';ctx.beginPath();ctx.roundRect(W-118,30,110*A.clamp(me.v/400,0,1),12,6);ctx.fill();
        ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.textAlign='right';ctx.fillText('speed',W-8,54);
        PW.drawBar(ctx,8,8);
        if(pre>0){ctx.textAlign='center';ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=pre>1.4?'On your marks':pre>.7?'Set...':'Go!';ctx.font=`400 ${s.length>6?32:44}px "Lilita One",sans-serif`;ctx.strokeText(s,W/2,vh*.22);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.22)}
      }
    };
  }
});
})();
