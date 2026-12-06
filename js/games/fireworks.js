// Firework Show: rockets rise from three launchers. Burst each one inside the glowing ring.
(()=>{
const A=Arcade,W=A.W,LEN=45,LX=[W/2-100,W/2,W/2+100],COL=['#e8466a','#ffc93c','#7fd3c6'];
A.register({
  id:'fireworks',name:'Firework Show',tag:'Burst the rockets right inside the glowing rings for a big show.',
  blurb:'Rockets shoot up from three launchers on the pier. Press that launcher’s button when its rocket is inside the glowing ring to burst it. Dead centre is a Perfect. Miss the ring and the rocket fizzles. 45 seconds of fireworks.',
  how:['Left launcher: Left arrow or A','Middle launcher: Space, W or Up','Right launcher: Right arrow or D','Or tap a launcher’s column','Perfect = 100, Good = 40; streaks add a bonus'],
  pad:['left','jump','right'],jumpLabel:'Burst',grid:true,fmt:s=>s+' pts',
  thumb(c,w,h){c.fillStyle='#15173c';c.fillRect(0,0,w,h);for(const [x,y,col] of [[30,24,'#e8466a'],[80,34,'#ffc93c']]){c.strokeStyle=col;c.lineWidth=2;for(let i=0;i<10;i++){const a=i*.628;c.beginPath();c.moveTo(x+Math.cos(a)*4,y+Math.sin(a)*4);c.lineTo(x+Math.cos(a)*14,y+Math.sin(a)*14);c.stroke()}}
    c.strokeStyle='#ffffff66';c.beginPath();c.arc(60,50,8,0,7);c.stroke();c.fillStyle='#6b4a36';c.fillRect(0,h-12,w,12)},
  create(env){
    const st=env.stats;
    let t=0,rockets=[],sparks=[],pops=[],score=0,streak=0,best=0,perfect=0,good=0,miss=0,done=false,spawn=1,prev={left:false,right:false};
    const deck=()=>env.viewH-50,ringY=l=>env.viewH*[.32,.24,.36][l];
    function launch(){const l=Math.random()*3|0;if(rockets.some(r=>r.l===l&&r.y>deck()-60))return;rockets.push({l,y:deck(),v:A.rnd(230,300)*(1+Math.min(.6,t/80))/Math.sqrt(st.speed)**.5})}
    function burst(l){const r=rockets.filter(r=>r.l===l&&!r.done).sort((a,b)=>a.y-b.y).pop();if(!r)return;const d=Math.abs(r.y-ringY(l));r.done=true;
      if(d<26){const pf=d<9;streak++;best=Math.max(best,streak);const pts=(pf?100:40)+Math.min(100,streak*5);score+=pts;pf?perfect++:good++;
        for(let i=0;i<(pf?40:24);i++){const a=Math.random()*7,s=A.rnd(60,pf?220:150);sparks.push({x:LX[l],y:r.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:A.rnd(.8,1.4),c:pf?['#fff',COL[l],'#ffe48a'][i%3]:COL[l]})}
        pops.push({x:LX[l],y:r.y-30,t:0,txt:pf?'Perfect!':'Good'})}
      else{streak=0;miss++;pops.push({x:LX[l],y:r.y-20,t:0,txt:'Fizzle',bad:1});for(let i=0;i<6;i++)sparks.push({x:LX[l],y:r.y,vx:A.rnd(-30,30),vy:A.rnd(0,40),life:.5,c:'#9aa7b4'})}}
    function end(){done=true;env.finish({score,big:score+' pts',title:miss===0?'Flawless show!':score>=4000?'Grand finale!':'Show’s over',lines:[`${perfect} perfect, ${good} good, ${miss} fizzled`,`Best streak ${best}`],gold:Math.round(score/120),delay:900})}
    return{
      get dbg(){return{rockets,score,ringY}},
      update(dt){
        sparks=sparks.filter(s=>(s.life-=dt)>0);for(const s of sparks){s.vy+=120*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=Math.exp(-1.2*dt)}pops=pops.filter(p=>(p.t+=dt)<.8);
        if(done){env.pressed();env.taps.length=0;return}
        t+=dt;spawn-=dt;if(spawn<=0&&t<LEN-2){spawn=A.rnd(.55,1.1)*Math.max(.5,1-t/90);launch()}
        const k=env.keys;if(k.left&&!prev.left)burst(0);if(k.right&&!prev.right)burst(2);if(env.pressed())burst(1);prev.left=k.left;prev.right=k.right;
        for(const tp of env.taps.splice(0)){if(tp.x==null)continue;burst(tp.x<W/2-50?0:tp.x>W/2+50?2:1)}
        for(const r of rockets){if(r.done)continue;r.y-=r.v*dt;if(r.y<ringY(r.l)-30){r.done=true;streak=0;miss++;pops.push({x:LX[r.l],y:r.y,t:0,txt:'Fizzle',bad:1})}}
        rockets=rockets.filter(r=>!r.done);
        if(t>=LEN&&!rockets.length)end();
      },
      hud(){return[['score',String(score)],['streak',String(streak)],['time',String(Math.max(0,Math.ceil(LEN-t)))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000,g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#0b0d2a');g.addColorStop(1,'#3a2a5c');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#fffbe6';for(let i=0;i<40;i++){ctx.globalAlpha=.3+.3*Math.sin(tt+i);ctx.fillRect((i*67)%W,(i*41)%(vh*.6),1.5,1.5)}ctx.globalAlpha=1;
        for(let l=0;l<3;l++){const y=ringY(l);ctx.strokeStyle=COL[l]+'99';ctx.lineWidth=3;ctx.beginPath();ctx.arc(LX[l],y,26,0,7);ctx.stroke();ctx.strokeStyle='#ffffff55';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(LX[l],y,9,0,7);ctx.stroke()}
        for(const r of rockets){ctx.fillStyle=COL[r.l];ctx.beginPath();ctx.moveTo(LX[r.l],r.y-12);ctx.lineTo(LX[r.l]+5,r.y);ctx.lineTo(LX[r.l]-5,r.y);ctx.fill();ctx.fillRect(LX[r.l]-4,r.y,8,12);
          ctx.fillStyle=`rgba(255,201,60,${.5+.5*Math.random()})`;ctx.beginPath();ctx.moveTo(LX[r.l]-4,r.y+12);ctx.lineTo(LX[r.l],r.y+22+Math.random()*6);ctx.lineTo(LX[r.l]+4,r.y+12);ctx.fill()}
        for(const s of sparks){ctx.globalAlpha=Math.min(1,s.life);ctx.fillStyle=s.c;ctx.fillRect(s.x-1.5,s.y-1.5,3,3)}ctx.globalAlpha=1;
        ctx.fillStyle='#6b4a36';ctx.fillRect(0,deck()+10,W,vh);for(let l=0;l<3;l++){ctx.fillStyle='#33415c';ctx.fillRect(LX[l]-10,deck()-4,20,16);ctx.fillStyle=COL[l];ctx.fillRect(LX[l]-10,deck()-4,20,3)}
        ctx.save();ctx.translate(30,deck()+10);A.drawAvatar(ctx,env.look,1,0);ctx.restore();
        ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.fillStyle=p.bad?'#9aa7b4':'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
