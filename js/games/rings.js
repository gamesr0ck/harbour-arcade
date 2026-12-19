// Ring Toss: throw life rings onto bobbing buoys. Press once to lock your aim, again to set the power.
(()=>{
const A=Arcade,W=A.W,RINGS=10;
A.register({
  id:'rings',name:'Ring Toss',tag:'Lock your aim, set your power and land life rings on the bobbing buoys.',
  blurb:'Ten life rings, three rows of buoys. Press once to lock your aim and again to set how hard you throw. Far buoys score the most.',
  how:['Press Space, Up or tap to lock the aim','Press again to set the throw power','Near buoy 1, middle 3, far 5 points','Quick laces slow the meters down'],
  pad:['jump'],jumpLabel:'Throw',tapJump:true,fmt:s=>s+' pts',
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a8a96');g.addColorStop(1,'#16586a');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(const [x,y,r] of [[30,20,5],[80,30,6],[50,50,8]]){c.fillStyle='#f4f1e8';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#c8553d';c.fillRect(x-r,y-1.5,r*2,3)}
    c.strokeStyle='#e8602c';c.lineWidth=4;c.beginPath();c.ellipse(70,60,9,4,0,0,7);c.stroke();c.fillStyle='#6b4a36';c.fillRect(0,h-12,w,12);
    c.save();c.translate(60,h-12);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats,slow=1/Math.sqrt(st.speed);
    let phase='aim',aim=0,adir=1,pow=0,pdir=1,ring=null,left=RINGS,score=0,done=false,parts=[],pops=[],t=0,hits=0,wait=0;
    const buoys=[];
    const lay=()=>{const vh=env.viewH,deck=vh-60;return{deck,rows:[deck-140,deck-260,Math.max(80,deck-400)]}};
    const make=()=>{buoys.length=0;const L=lay();[[1,3],[3,3],[5,2]].forEach(([pts,n],ri)=>{for(let i=0;i<n;i++)buoys.push({pts,ri,bx:W*(i+1)/(n+1)+A.rnd(-20,20),y:L.rows[ri],r:[16,13,11][ri],ph:Math.random()*6,sp:A.rnd(.6,1.2)*(ri+1)*.6,amp:A.rnd(10,30)})})};
    make();
    const bx=b=>b.bx+Math.sin(t*b.sp+b.ph)*b.amp;
    function throwRing(){const L=lay(),dist=40+pow*(L.deck-L.rows[2]+30),tx=W/2+Math.sin(aim)*dist*.9,ty=L.deck-Math.cos(aim)*dist;
      ring={sx:W/2,sy:L.deck-30,tx,ty,t:0,dur:.55+pow*.35};left--;phase='fly'}
    function land(){const r=ring;ring=null;let hit=null;
      for(const b of buoys){const d=Math.hypot(bx(b)-r.tx,(b.y-r.ty)*1.6);if(d<b.r+6&&(!hit||b.pts>hit.pts))hit=b}
      if(hit){score+=hit.pts;hits++;pops.push({x:bx(hit),y:hit.y-20,t:0,txt:'+'+hit.pts});A.puff(parts,bx(hit),hit.y,12,'#ffc93c',120);hit.ringed=1.2}
      else{pops.push({x:r.tx,y:r.ty-10,t:0,txt:'Splash',miss:true});A.puff(parts,r.tx,r.ty,10,'#e9f6f4',90)}
      wait=.7;phase='wait'}
    return{
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.9);for(const b of buoys)if(b.ringed)b.ringed=Math.max(0,b.ringed-dt);
        if(done){env.pressed();return}
        const pr=env.pressed();
        if(phase==='aim'){aim+=adir*1.6*slow*dt;if(Math.abs(aim)>.75){aim=Math.sign(aim)*.75;adir=-adir}if(pr){phase='power';pow=0;pdir=1}}
        else if(phase==='power'){pow+=pdir*1.4*slow*dt;if(pow>1){pow=1;pdir=-1}if(pow<0){pow=0;pdir=1}if(pr)throwRing()}
        else if(phase==='fly'){ring.t+=dt;if(ring.t>=ring.dur)land()}
        else if(phase==='wait'){wait-=dt;if(wait<=0){if(left<=0){done=true;env.finish({score,big:score+' pts',title:hits>=7?'Ringmaster!':'Out of rings',lines:[`${hits} of ${RINGS} rings landed`],gold:score,delay:500})}else phase='aim'}}
      },
      get dbg(){return{phase,aim,pow,score}},
      hud(){return[['rings',String(left)],['points',String(score)]]},
      draw(ctx,vh){
        const L=lay(),tt=performance.now()/1000;
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#16586a');g.addColorStop(1,'#2a8a96');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.strokeStyle='#bfe9ee22';ctx.lineWidth=2;for(let i=0;i<12;i++){const y=30+i*(vh/12);ctx.beginPath();for(let x=0;x<=W;x+=10)ctx.lineTo(x,y+Math.sin(x*.05+tt+i)*3);ctx.stroke()}
        ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillStyle='#ffffff66';L.rows.forEach((y,i)=>ctx.fillText([1,3,5][i]+' pt',6,y+4));
        for(const b of buoys){const x=bx(b),y=b.y+Math.sin(tt*3+b.ph)*2;ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(x,y+b.r*.5,b.r,b.r*.35,0,0,7);ctx.fill();
          ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.arc(x,y,b.r,0,7);ctx.fill();ctx.fillStyle='#c8553d';ctx.fillRect(x-b.r,y-2,b.r*2,4);ctx.fillStyle='#ffffff80';ctx.beginPath();ctx.arc(x-b.r*.35,y-b.r*.35,b.r*.25,0,7);ctx.fill();
          if(b.ringed){ctx.strokeStyle='#e8602c';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,y+2,b.r+4,(b.r+4)*.4,0,0,7);ctx.stroke()}}
        ctx.fillStyle='#6b4a36';ctx.fillRect(0,L.deck,W,vh);A.tex(ctx,'wood',0,L.deck,W,vh);ctx.fillStyle='#8a6247';ctx.fillRect(0,L.deck,W,4);
        ctx.save();ctx.translate(W/2-22,L.deck);A.drawAvatar(ctx,env.look,1,phase==='fly'&&ring&&ring.t<.1?-.15:0);ctx.restore();
        if(phase==='aim'||phase==='power'){const len=phase==='power'?40+pow*(L.deck-L.rows[2]+30):120;ctx.strokeStyle='#ffffffaa';ctx.setLineDash([6,6]);ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(W/2,L.deck-30);ctx.lineTo(W/2+Math.sin(aim)*len*.9,L.deck-Math.cos(aim)*len);ctx.stroke();ctx.setLineDash([])}
        if(phase==='power'){ctx.fillStyle='#0e2f3aa8';ctx.beginPath();ctx.roundRect(W-30,L.deck-170,16,150,8);ctx.fill();ctx.fillStyle=pow>.8?'#e8602c':'#ffc93c';ctx.beginPath();ctx.roundRect(W-30,L.deck-20-150*pow,16,150*pow,8);ctx.fill()}
        if(ring){const k=ring.t/ring.dur,x=ring.sx+(ring.tx-ring.sx)*k,y=ring.sy+(ring.ty-ring.sy)*k-Math.sin(k*Math.PI)*80,s=1-k*.4;
          ctx.strokeStyle='#e8602c';ctx.lineWidth=4*s;ctx.beginPath();ctx.ellipse(x,y,12*s,5*s,0,0,7);ctx.stroke();ctx.strokeStyle='#f4f1e8';ctx.lineWidth=1.5*s;ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([])}
        for(let i=0;i<left;i++){ctx.strokeStyle='#e8602c';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(16+i*14,L.deck+24,5,3,0,0,7);ctx.stroke()}
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.fillStyle=p.miss?'#bfe9ee':'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        if(phase==='aim'||phase==='power'){ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText(phase==='aim'?'Press to lock aim':'Press to throw',W/2,L.deck+44)}
      }
    };
  }
});
})();
