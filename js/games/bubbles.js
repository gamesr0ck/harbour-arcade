// Bubble Pop: bubbles float up from the harbour floor. Tap one to pop it and every touching bubble of the same colour.
(()=>{
const A=Arcade,W=A.W,TIME=60,COLS=['#e8602c','#ffc93c','#2a9d8f','#c46a8a'];
A.register({
  id:'bubbles',name:'Bubble Pop',tag:'Pop rising bubbles in big same-colour chains. Avoid the spiky urchins.',
  blurb:'Bubbles drift up through the harbour. Tap a bubble to pop it, along with every bubble of the same colour touching it. Bigger chains score much more.',
  how:['Tap or click a bubble to pop it','Touching bubbles of the same colour pop together','Chains score points times chain length','Spiky urchins cost a heart. 60 seconds'],
  pad:[],grid:true,fmt:s=>s+' pts',
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a8a96');g.addColorStop(1,'#0c2f3c');c.fillStyle=g;c.fillRect(0,0,w,h);
    [[30,30,0],[44,38,0],[58,30,0],[80,56,2],[94,48,2],[40,66,3],[100,20,1]].forEach(([x,y,i])=>{c.fillStyle=COLS[i]+'cc';c.beginPath();c.arc(x,y,9,0,7);c.fill();c.fillStyle='#fff8';c.beginPath();c.arc(x-3,y-3,2.5,0,7);c.fill()})},
  create(env){
    const st=env.stats;
    let bubs=[],parts=[],pops=[],score=0,hearts=1+st.hearts,time=TIME,pre=1,done=false,spawnT=0,t=0,best=0;
    const R=17;
    function spawn(){const r=Math.random(),type=r<.07?'urchin':r<.12?'gold':'b';
      bubs.push({x:A.rnd(R,W-R),y:env.viewH+R,vy:A.rnd(30,48)+(TIME-time)*.5,c:COLS[Math.random()*COLS.length|0],type,ph:Math.random()*6})}
    for(let i=0;i<26;i++){spawn();bubs[i].y=A.rnd(env.viewH*.3,env.viewH)}
    function pop(b){
      if(b.type==='urchin'){b.dead=true;hearts--;A.puff(parts,b.x,b.y,14,'#33415c',160);pops.push({x:b.x,y:b.y,t:0,txt:'Ouch!',bad:true});if(hearts<=0)end();return}
      if(b.type==='gold'){b.dead=true;score+=10;pops.push({x:b.x,y:b.y,t:0,txt:'+10'});A.puff(parts,b.x,b.y,14,'#ffc93c',160);return}
      const chain=[b],seen=new Set([b]);
      for(let i=0;i<chain.length;i++)for(const o of bubs)if(!seen.has(o)&&o.type==='b'&&o.c===b.c&&Math.hypot(o.x-chain[i].x,o.y-chain[i].y)<R*2+4){seen.add(o);chain.push(o)}
      const n=chain.length,pts=n*n;score+=pts;best=Math.max(best,n);
      for(const c of chain){c.dead=true;A.puff(parts,c.x,c.y,6,c.c,110)}
      pops.push({x:b.x,y:b.y,t:0,txt:n>1?`${n} chain +${pts}`:'+1'})}
    function end(){if(done)return;done=true;env.finish({score,big:score+' pts',title:hearts<=0?'Spiked!':'Time up!',lines:[`Biggest chain: ${best}`],gold:Math.ceil(score/6),delay:800})}
    return{
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<.9);
        if(pre>0){pre-=dt;env.taps.length=0}
        for(const b of bubs){b.y-=b.vy*dt*(done||pre>0?.3:1);b.x+=Math.sin(t*1.5+b.ph)*10*dt}
        // gentle separation so bubbles cluster instead of overlapping
        for(let i=0;i<bubs.length;i++)for(let j=i+1;j<bubs.length;j++){const a=bubs[i],b=bubs[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>0&&d<R*2){const o=(R*2-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o}}
        for(const b of bubs)b.x=A.clamp(b.x,R,W-R);
        bubs=bubs.filter(b=>!b.dead&&b.y>-R*2);
        if(done||pre>0)return;
        time-=dt;
        for(const tp of env.taps.splice(0)){if(tp.x==null)continue;let hit=null,hd=R+6;for(const b of bubs){const d=Math.hypot(b.x-tp.x,b.y-tp.y);if(d<hd){hd=d;hit=b}}if(hit)pop(hit);if(done)return}
        spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(.12,.32-(TIME-time)*.003)}
        if(time<=0){time=0;end()}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['points',String(score)]]},
      draw(ctx,vh){
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#2a8a96');g.addColorStop(1,'#0a2a36');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        const tt=performance.now()/1000;ctx.fillStyle='#ffffff0d';for(let i=0;i<5;i++){ctx.beginPath();const x=(i*90+tt*6)%(W+80)-40;ctx.moveTo(x,0);ctx.lineTo(x+30,0);ctx.lineTo(x+70,vh);ctx.lineTo(x+20,vh);ctx.fill()}
        for(const b of bubs){
          if(b.type==='urchin'){ctx.strokeStyle='#14303a';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6+tt;ctx.moveTo(b.x,b.y);ctx.lineTo(b.x+Math.cos(a)*R,b.y+Math.sin(a)*R)}ctx.stroke();ctx.fillStyle='#33415c';ctx.beginPath();ctx.arc(b.x,b.y,R*.55,0,7);ctx.fill();continue}
          const col=b.type==='gold'?'#ffc93c':b.c;ctx.fillStyle=col+'bb';ctx.beginPath();ctx.arc(b.x,b.y,R,0,7);ctx.fill();ctx.strokeStyle='#ffffff88';ctx.lineWidth=1.5;ctx.stroke();
          ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.arc(b.x-R*.35,b.y-R*.35,R*.22,0,7);ctx.fill();
          if(b.type==='gold'){ctx.fillStyle='#fff';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('★',b.x,b.y+4)}}
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillStyle=p.bad?'#e8602c':'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        ctx.textAlign='left';ctx.font='400 20px "Lilita One",sans-serif';ctx.fillStyle='#e8602c';ctx.fillText('♥'.repeat(Math.max(0,hearts)),8,22);
        ctx.save();ctx.translate(W-26,vh-6);A.drawAvatar(ctx,env.look,-1,0);ctx.restore();
      }
    };
  }
});
})();
