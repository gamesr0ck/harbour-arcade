// Coin Rain: gold coins rain down on the pier. Run and jump to catch more than the three CPUs in 45 seconds.
(()=>{
const A=Arcade,W=A.W,TIME=45,G=1600;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.72,think:.4},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.8,think:.3},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.88,think:.22}
];
A.register({
  id:'coinrain',name:'Coin Rain',tag:'Gold is raining on the pier! Catch more coins than the CPUs.',
  blurb:'Coins rain from the sky for 45 seconds. Run and jump to catch them before they hit the planks. Big gold bars are worth 5. Watch out for falling crabs: they stun you. Most coins wins.',
  how:['Run with arrow keys or A and D','Jump with Space, W or Up','Gold bars are worth 5, crabs stun you','Power-ups and automatic upgrades work here'],
  pad:['left','right','jump'],powers:true,fmt:s=>s+(s===1?' coin':' coins'),
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5b7fd1');g.addColorStop(1,'#f2a07a');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#ffc93c';for(const [x,y] of [[20,14],[50,30],[90,20],[70,50],[30,45]]){c.beginPath();c.arc(x,y,5,0,7);c.fill()}
    c.fillStyle='#6b4a36';c.fillRect(0,h-12,w,12);c.save();c.translate(45,h-12);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(90,h-12);A.drawAvatar(c,RIVALS[2].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const mk=(name,look,x)=>({name,look,x,y:0,vx:0,vy:0,ground:true,face:1,n:0,stun:0,sq:0,mv:200,jv:620,rt:0,tx:x});
    const me=mk('You',env.look,W/2);me.isMe=true;me.mv=200*st.speed;me.jv=620*Math.sqrt(st.jump);
    const cpus=RIVALS.map((r,i)=>{const b=mk(r.name,r.look,[60,140,300][i]);b.ai=r;b.mv=200*r.pace;return b});
    const all=[me,...cpus];
    let time=TIME,pre=1.6,done=false,items=[],parts=[],pops=[],spawn=0;
    const deck=()=>env.viewH-50;for(const b of all)b.y=deck();
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x,y:b.y}),cpuWants:()=>me.n>=Math.max(...cpus.map(c=>c.n))});
    function brain(b,dt){const ctl={dir:0,jump:false};if(b.frozen>0||b.stun>0)return ctl;b.rt-=dt;
      if(b.rt<=0){b.rt=b.ai.think;let best=null,bs=-1e9;for(const it of items){if(it.k==='crab')continue;const tl=(deck()-30-it.y)/Math.max(60,it.vy),dx=Math.abs(it.x-b.x),reach=b.mv*tl;
          const s=(it.k==='bar'?5:1)*40-dx*.3-(dx>reach+20?200:0)-it.y*-.02;if(s>bs){bs=s;best=it}}b.tgt=best}
      const T=b.tgt&&items.includes(b.tgt)?b.tgt:null;if(T){const dx=T.x-b.x;ctl.dir=Math.abs(dx)>6?Math.sign(dx):0;if(b.ground&&Math.abs(dx)<30&&T.y>deck()-170&&T.y<deck()-60)ctl.jump=true}
      for(const it of items)if(it.k==='crab'&&Math.abs(it.x-b.x)<26&&it.y>deck()-140&&it.y<deck()-30)ctl.dir=it.x<b.x?1:-1;
      return ctl}
    function finish(){done=true;const order=[...all].sort((a,b)=>b.n-a.n),place=order.indexOf(me)+1;
      env.finish({place,score:me.n,big:me.n+(me.n===1?' coin':' coins'),title:place===1?'Richest on the pier!':['1st','2nd','3rd','4th'][place-1]+' place',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.n}</span></li>`).join('')}</ol>`,gold:Math.round(me.n*.6)+[35,20,10,3][place-1],delay:1100})}
    return{
      get dbg(){return{me,cpus,items}},
      update(dt){
        parts=A.stepParts(parts,dt,400);pops=pops.filter(p=>(p.t+=dt)<.8);
        if(pre>0){pre-=dt;env.pressed();for(const b of all)b.y=deck();return}
        if(done){env.pressed();return}
        time-=dt;PW.update(dt,true);
        spawn-=dt;if(spawn<=0){spawn=A.rnd(.12,.3);const r=Math.random();items.push({k:r<.08?'bar':r<.16?'crab':'coin',x:A.rnd(14,W-14),y:-10,vy:A.rnd(110,170)+(TIME-time)*2})}
        const k=env.keys,edge=env.pressed();
        for(const b of all){const ctl=b.isMe?{dir:(k.right?1:0)-(k.left?1:0),jump:edge}:brain(b,dt);b.stun=Math.max(0,b.stun-dt);b.sq*=Math.pow(.001,dt);
          const f=PW.factor(b),can=b.frozen<=0&&b.stun<=0;const tv=can?ctl.dir*b.mv*f:0;b.vx+=(tv-b.vx)*Math.min(1,12*dt);if(can&&ctl.dir)b.face=Math.sign(ctl.dir*(f<0?-1:1));
          if(can&&ctl.jump&&b.ground){b.vy=-b.jv;b.ground=false;b.sq=-.2}
          b.x=A.clamp(b.x+b.vx*dt,12,W-12);if(!b.ground){b.vy+=G*dt;b.y+=b.vy*dt;if(b.y>=deck()){b.y=deck();b.vy=0;b.ground=true;b.sq=.2}}}
        for(const it of items){it.y+=it.vy*dt;if(it.got)continue;
          for(const b of all){if(Math.abs(it.x-b.x)<16+(b.isMe?st.magnet*.12:0)&&it.y>b.y-34&&it.y<b.y+4){it.got=true;
            if(it.k==='crab'){if(b.frozen<=0){b.stun=1.2;A.puff(parts,b.x,b.y-14,10,'#d9563c',120);pops.push({x:b.x,y:b.y-40,t:0,txt:'Pinch!'})}}
            else{const v=it.k==='bar'?5:1;b.n+=v;A.puff(parts,it.x,it.y,6,'#ffc93c',90);if(b.isMe)pops.push({x:it.x,y:it.y-10,t:0,txt:'+'+v})}break}}
          if(it.y>deck()+4&&!it.got){it.got=true;if(it.k!=='crab')A.puff(parts,it.x,deck(),3,'#ffc93c88',50)}}
        items=items.filter(i=>!i.got);
        if(time<=0){time=0;finish()}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['coins',String(me.n)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000,g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#3b5fa8');g.addColorStop(1,'#f2a07a');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffffff25';for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse((i*120+tt*8)%(W+100)-50,40+i*30,50,14,0,0,7);ctx.fill()}
        ctx.fillStyle='#6b4a36';ctx.fillRect(0,deck(),W,vh);ctx.fillStyle='#8a6247';ctx.fillRect(0,deck(),W,4);
        for(const it of items){if(it.k==='coin'){ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(it.x,it.y,6*Math.abs(Math.cos(tt*5+it.x))+1,6,0,0,7);ctx.fill()}
          else if(it.k==='bar'){ctx.fillStyle='#d9b23c';ctx.beginPath();ctx.moveTo(it.x-9,it.y+4);ctx.lineTo(it.x+9,it.y+4);ctx.lineTo(it.x+6,it.y-4);ctx.lineTo(it.x-6,it.y-4);ctx.fill();ctx.fillStyle='#fff3b8';ctx.fillRect(it.x-4,it.y-3,5,1.5)}
          else{ctx.fillStyle='#d9563c';ctx.beginPath();ctx.ellipse(it.x,it.y,7,5,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(it.x-8,it.y-4,2.5,0,7);ctx.arc(it.x+8,it.y-4,2.5,0,7);ctx.fill()}}
        ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const b of all){ctx.save();ctx.translate(b.x,b.y);if(b.stun>0)ctx.rotate(Math.sin(tt*30)*.1);A.drawAvatar(ctx,b.look,b.face,b.sq);ctx.restore();
          ctx.fillStyle=b.isMe?'#ffc93c':'#0e2f3acc';ctx.beginPath();ctx.roundRect(b.x-15,b.y+6,30,13,6);ctx.fill();ctx.fillStyle=b.isMe?'#0e2f3a':'#fff';ctx.fillText(b.n,b.x,b.y+16)}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const bt=pre>.5?'Ready...':'Catch!';ctx.strokeText(bt,W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText(bt,W/2,vh*.4)}
      }
    };
  }
});
})();
