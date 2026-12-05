// Crab Bonk: crabs pop out of nine sand holes. Bonk them before they hide; never bonk the turtle.
(()=>{
const A=Arcade,W=A.W,TIME=45;
function crabUp(ctx,x,y,h,gold){ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(-30,-60,60,60);ctx.clip();ctx.translate(0,(1-h)*34);
  ctx.fillStyle=gold?'#ffc93c':'#d9563c';ctx.beginPath();ctx.ellipse(0,-12,16,12,0,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(-19,-20,6,0,7);ctx.arc(19,-20,6,0,7);ctx.fill();ctx.fillStyle=gold?'#fff3b8':'#f08a70';ctx.fillRect(-8,-20,5,3);
  ctx.fillStyle='#fff';ctx.fillRect(-7,-30,5,6);ctx.fillRect(2,-30,5,6);ctx.fillStyle='#14303a';ctx.fillRect(-5,-28,2.5,3);ctx.fillRect(4,-28,2.5,3);ctx.restore()}
function turtleUp(ctx,x,y,h){ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(-30,-60,60,60);ctx.clip();ctx.translate(0,(1-h)*34);
  ctx.fillStyle='#7b9e62';ctx.beginPath();ctx.arc(0,-6,15,Math.PI,0);ctx.fill();ctx.fillStyle='#5f7f4a';ctx.fillRect(-6,-18,4,4);ctx.fillRect(3,-14,4,4);
  ctx.fillStyle='#a3c47f';ctx.beginPath();ctx.arc(0,-26,7,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(-3,-28,2,2);ctx.fillRect(2,-28,2,2);ctx.restore()}
A.register({
  id:'bonk',name:'Crab Bonk',tag:'Bonk the crabs as they pop out of the sand. Leave the turtles alone!',
  blurb:'Cheeky crabs keep popping out of the sand. Bonk each one before it ducks back down. Gold crabs are worth more. Never bonk a turtle!',
  how:['Tap or click a hole to bonk it','Keyboard: Q W E / A S D / Z X C match the holes','Crab 1, gold crab 5, turtle costs a heart','45 seconds. Extra hearts help here too'],
  pad:[],grid:true,gridKeys:true,fmt:s=>s+' pts',
  thumb(c,w,h){c.fillStyle='#f2dcae';c.fillRect(0,0,w,h);for(let i=0;i<3;i++){c.fillStyle='#c9a46c';c.beginPath();c.ellipse(22+i*38,62,14,5,0,0,7);c.fill()}
    c.save();c.translate(22,62);c.scale(.7,.7);crabUp(c,0,0,1,false);c.restore();c.save();c.translate(98,62);c.scale(.7,.7);turtleUp(c,0,0,1);c.restore();
    c.fillStyle='#8a6247';c.save();c.translate(64,30);c.rotate(-.6);c.fillRect(-3,0,6,26);c.fillStyle='#c8553d';c.fillRect(-10,-8,20,10);c.restore()},
  create(env){
    const st=env.stats;
    let time=TIME,pre=1.2,done=false,score=0,hearts=1+st.hearts,holes=[],parts=[],pops=[],spawnT=.4,mallet=null,combo=0,bestCombo=0;
    for(let i=0;i<9;i++)holes.push({i,who:null,t:0,dur:0,hit:0});
    const geo=vh=>{const top=Math.max(90,vh*.22),gw=W-60,gh=Math.min(vh-top-40,gw*1.05);return{top,cw:gw/3,ch:gh/3}};
    const center=(vh,i)=>{const g=geo(vh);return{x:30+g.cw*(i%3+.5),y:g.top+g.ch*((i/3|0)+.75)}};
    function bonk(i){const h=holes[i],c=center(env.viewH,i);mallet={x:c.x,y:c.y-30,t:.15};
      if(!h.who||h.hit){combo=0;return}h.hit=.3;
      if(h.who==='turtle'){hearts--;combo=0;pops.push({x:c.x,y:c.y-40,t:0,txt:'Ouch!',bad:true});A.puff(parts,c.x,c.y-20,10,'#7b9e62',120);
        if(hearts<=0)end();return}
      combo++;bestCombo=Math.max(bestCombo,combo);const v=(h.who==='gold'?5:1)+(combo>=5?1:0);score+=v;pops.push({x:c.x,y:c.y-40,t:0,txt:'+'+v});A.puff(parts,c.x,c.y-20,10,h.who==='gold'?'#ffc93c':'#f08a70',140)}
    function end(){done=true;env.finish({score,big:score+' pts',title:hearts<=0?'Bonked a turtle!':'Beach cleared!',lines:[`Best combo ${bestCombo}`],gold:Math.ceil(score/2),delay:900})}
    return{
      update(dt){
        parts=A.stepParts(parts,dt,500);pops=pops.filter(p=>(p.t+=dt)<.8);if(mallet){mallet.t-=dt;if(mallet.t<=0)mallet=null}
        for(const h of holes){if(h.hit){h.hit-=dt;if(h.hit<=0){h.who=null;h.hit=0}}else if(h.who){h.t+=dt;if(h.t>=h.dur){if(h.who!=='turtle')combo=0;h.who=null}}}
        if(pre>0||done){pre-=dt;env.taps.length=0;return}
        time-=dt;
        for(const tp of env.taps.splice(0)){if(tp.cell!=null){bonk(tp.cell);continue}let bi=-1,bd=1e9;for(let i=0;i<9;i++){const c=center(env.viewH,i),d=Math.hypot(c.x-tp.x,c.y-20-tp.y);if(d<bd){bd=d;bi=i}}if(bd<60)bonk(bi)}
        if(done)return;
        const el=TIME-time;spawnT-=dt;if(spawnT<=0){spawnT=Math.max(.28,.8-el*.012)*A.rnd(.7,1.3);
          const free=holes.filter(h=>!h.who);if(free.length){const h=free[Math.random()*free.length|0],r=Math.random();h.who=r<.18?'turtle':r<.28?'gold':'crab';h.t=0;h.dur=Math.max(.55,1.3-el*.016)*(h.who==='gold'?.75:1)}}
        if(time<=0){time=0;end()}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['points',String(score)]]},
      draw(ctx,vh){
        ctx.fillStyle='#f2dcae';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#e8cc98';for(let i=0;i<60;i++)ctx.fillRect((i*97)%W,(i*53)%vh,3,2);
        ctx.fillStyle='#2a8a96';ctx.fillRect(0,0,W,40);ctx.fillStyle='#e9f6f4';ctx.fillRect(0,38,W,4);
        for(let i=0;i<9;i++){const c=center(vh,i),h=holes[i];ctx.fillStyle='#b8925a';ctx.beginPath();ctx.ellipse(c.x,c.y,30,10,0,0,7);ctx.fill();ctx.fillStyle='#8a6a3a';ctx.beginPath();ctx.ellipse(c.x,c.y+1,24,7,0,0,7);ctx.fill();
          if(h.who){const up=h.hit?Math.max(0,h.hit/.3):Math.min(1,h.t*8,(h.dur-h.t)*8);if(h.who==='turtle')turtleUp(ctx,c.x,c.y,up);else crabUp(ctx,c.x,c.y,up,h.who==='gold');
            if(h.hit&&h.who!=='turtle'){ctx.fillStyle='#ffe48a';ctx.font='800 14px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('★',c.x+12,c.y-34)}}
          ctx.fillStyle='#b8925a';ctx.beginPath();ctx.ellipse(c.x,c.y+4,30,7,0,0,Math.PI);ctx.fill();
          ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#8a6a3a88';ctx.textAlign='center';ctx.fillText('QWEASDZXC'[i],c.x,c.y+20)}
        ctx.save();ctx.translate(W-30,vh-8);A.drawAvatar(ctx,env.look,-1,0);ctx.restore();
        if(mallet){ctx.save();ctx.translate(mallet.x+14,mallet.y);ctx.rotate(-.9+mallet.t*4);ctx.fillStyle='#8a6247';ctx.fillRect(-3,-4,6,34);ctx.fillStyle='#c8553d';ctx.fillRect(-14,-14,28,12);ctx.restore()}
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.fillStyle=p.bad?'#c8553d':'#0e2f3a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        ctx.textAlign='left';ctx.font='400 20px "Lilita One",sans-serif';ctx.fillStyle='#c8553d';ctx.fillText('♥'.repeat(Math.max(0,hearts)),8,64);
        if(combo>=3){ctx.textAlign='right';ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.fillText('combo '+combo,W-8,62)}
        if(pre>0){ctx.textAlign='center';ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText('Get ready!',W/2,vh*.5);ctx.fillStyle='#ffc93c';ctx.fillText('Get ready!',W/2,vh*.5)}
      }
    };
  }
});
})();
