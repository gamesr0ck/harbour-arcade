// Gull Patrol: a flock of greedy gulls swoops down on the chip stall. Squirt them away with the water cannon.
(()=>{
const A=Arcade,W=A.W;
// The back row is tougher from wave `from`. GOLDEN: the chance that a gull is golden.
const GULL={hp:1,pts:10},TOUGH={hp:2,from:3},GOLDEN={pts:50,chance:.07},COLS=6,rowsIn=w=>Math.min(5,2+Math.ceil(w/2)),speedIn=w=>26+w*8,bonus=w=>50*w;
// The numbers for the stat book (js/books.js)
A.STATS.gulls={GULL,TOUGH,GOLDEN,COLS,rowsIn,speedIn,bonus};
A.register({
  id:'gulls',name:'Gull Patrol',tag:'Squirt the greedy gulls with your water cannon before they reach the chip stall.',
  blurb:'Gull flocks sway side to side and creep lower. Squirt them all to clear the wave. Golden gulls are worth extra. Dodge the splats they drop. You have 3 hearts, plus one for each Extra heart upgrade. If the flock reaches the stall you lose a heart.',
  how:['Move with the arrow keys or A and D','Squirt with Space, W or Up (hold to keep squirting)','Golden gulls are worth 50','Each wave is faster'],
  pad:['left','jump','right'],jumpLabel:'Squirt',fmt:s=>s.toLocaleString()+' pts',
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9ad0f0');g.addColorStop(1,'#f4f1e8');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#14303a';c.lineWidth=2;
    for(const [x,y] of [[20,20],[45,20],[70,20],[95,20],[32,40],[57,40],[82,40]]){c.beginPath();c.moveTo(x-8,y);c.quadraticCurveTo(x-4,y-6,x,y);c.quadraticCurveTo(x+4,y-6,x+8,y);c.stroke()}
    c.fillStyle='#5b7fd1';c.fillRect(w/2-3,h-40,6,14);c.fillStyle='#9ad0f0';c.beginPath();c.arc(w/2,h-48,3,0,7);c.fill();c.fillStyle='#c8553d';c.fillRect(w/2-10,h-20,20,14)},
  create(env){
    const st=env.stats,H=env.viewH,GY=H-40;
    const me={x:W/2,face:1,sq:0,hit:0};
    let wave=0,flock=[],dir=1,fx=0,drops=[],splats=[],score=0,hearts=3+(st.hearts||0),done=false,cd=0,parts=[],pops=[],next=1,downT=0,dropT=1.5;
    function newWave(){wave++;flock=[];const rows=rowsIn(wave),cols=COLS;fx=0;dir=1;
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)flock.push({c,r,x:0,y:0,gold:Math.random()<GOLDEN.chance,flap:Math.random()*6,hp:r===0&&wave>=TOUGH.from?TOUGH.hp:GULL.hp});
      downT=0;place()}
    function place(){for(const g of flock){g.x=50+g.c*48+fx;g.y=60+g.r*34+downT}}
    function end(){done=true;env.finish({score,big:score.toLocaleString()+' pts',title:wave>=6?'Chip stall saved!':'The gulls got the chips!',lines:[`Reached wave ${wave}`],gold:Math.round(score/40),delay:700})}
    return{
      get dbg(){return{me,flock,wave,score,hearts,splats}},
      update(dt){
        parts=A.stepParts(parts,dt,500);pops=pops.filter(p=>(p.t+=dt)<.9);me.hit=Math.max(0,me.hit-dt);me.sq*=Math.pow(.001,dt);if(done){env.pressed();return}
        if(next>0){next-=dt;env.pressed();if(next<=0)newWave();return}
        const k=env.keys,spd=230*st.speed;const mv=(k.right?1:0)-(k.left?1:0);if(mv)me.face=mv;me.x=A.clamp(me.x+mv*spd*dt,16,W-16);
        cd-=dt;const fire=env.pressed()||k.jump;if(fire&&cd<=0){cd=.26;drops.push({x:me.x,y:GY-40});me.sq=-.15}
        // the flock sways and creeps down
        const sp=speedIn(wave)*(1+(1-flock.length/30)*.8);fx+=dir*sp*dt;place();
        const minx=Math.min(...flock.map(g=>g.x)),maxx=Math.max(...flock.map(g=>g.x));if(maxx>W-18&&dir>0||minx<18&&dir<0){dir=-dir;downT+=12+wave*1.5;place()}
        downT+=dt*(2+wave*.4);
        dropT-=dt;if(dropT<=0&&flock.length){dropT=Math.max(.45,1.6-wave*.12)*A.rnd(.6,1.3);const g=flock[Math.random()*flock.length|0];splats.push({x:g.x,y:g.y+8,vy:120+wave*10})}
        for(const d of drops){d.y-=520*dt;for(const g of flock){if(g.dead)continue;if(Math.abs(d.x-g.x)<15+st.magnet*.05&&Math.abs(d.y-g.y)<12){d.gone=true;g.hp--;A.puff(parts,g.x,g.y,6,'#9ad0f0',100);
          if(g.hp<=0){g.dead=true;const v=g.gold?GOLDEN.pts:GULL.pts;score+=v;pops.push({x:g.x,y:g.y,t:0,txt:'+'+v});A.puff(parts,g.x,g.y,8,'#f4f1e8',140)}break}}if(d.y<-10)d.gone=true}
        drops=drops.filter(d=>!d.gone);flock=flock.filter(g=>!g.dead);
        for(const s of splats){s.y+=s.vy*dt;if(Math.abs(s.x-me.x)<14&&s.y>GY-30&&s.y<GY&&me.hit<=0){s.gone=true;me.hit=1.2;hearts--;pops.push({x:me.x,y:GY-50,t:0,txt:'Splat!'});A.puff(parts,me.x,GY-20,10,'#f4f1e8',120);if(hearts<=0){end();return}}if(s.y>GY+10){s.gone=true;A.puff(parts,s.x,GY,3,'#f4f1e888',40)}}
        splats=splats.filter(s=>!s.gone);
        if(flock.some(g=>g.y>GY-60)){hearts--;pops.push({x:W/2,y:H*.45,t:0,txt:'They got the chips!'});if(hearts<=0){end();return}wave--;next=1.2;splats=[];drops=[];return}
        if(!flock.length){score+=bonus(wave);pops.push({x:W/2,y:H*.45,t:0,txt:'Wave '+wave+' cleared! +'+bonus(wave)});next=1.4;splats=[];drops=[]}
      },
      hud(){return[['score',score.toLocaleString()],['wave',String(Math.max(1,wave))],['hearts','♥'.repeat(Math.max(0,Math.min(hearts,6)))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000,g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#7fbfe6');g.addColorStop(1,'#d9eef6');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffffff70';for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse((i*130+tt*10)%(W+120)-60,30+i*40,44,12,0,0,7);ctx.fill()}
        ctx.fillStyle='#2a8a96';ctx.fillRect(0,GY-6,W,8);ctx.fillStyle='#8a6247';ctx.fillRect(0,GY,W,vh-GY);ctx.fillStyle='#6b4a36';for(let x=0;x<W;x+=24)ctx.fillRect(x,GY,2,vh-GY);
        // chip stall
        ctx.fillStyle='#c8553d';ctx.fillRect(W-70,GY-34,56,34);ctx.fillStyle='#f4f1e8';for(let i=0;i<4;i++)ctx.fillRect(W-70+i*14,GY-44,7,10);ctx.fillStyle='#c8553d';for(let i=0;i<4;i++)ctx.fillRect(W-63+i*14,GY-44,7,10);ctx.fillStyle='#ffc93c';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('CHIPS',W-42,GY-14);
        for(const gl of flock){const f=Math.sin(tt*10+gl.flap)*5;ctx.strokeStyle=gl.gold?'#d9b23c':'#14303a';ctx.fillStyle=gl.gold?'#ffc93c':'#f4f1e8';ctx.beginPath();ctx.ellipse(gl.x,gl.y,8,5,0,0,7);ctx.fill();
          ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(gl.x-16,gl.y-f);ctx.quadraticCurveTo(gl.x-8,gl.y-6-f,gl.x-3,gl.y-1);ctx.moveTo(gl.x+16,gl.y-f);ctx.quadraticCurveTo(gl.x+8,gl.y-6-f,gl.x+3,gl.y-1);ctx.stroke();
          ctx.fillStyle='#f2a541';ctx.beginPath();ctx.moveTo(gl.x-2,gl.y+3);ctx.lineTo(gl.x+2,gl.y+3);ctx.lineTo(gl.x,gl.y+7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(gl.x-3,gl.y-1,1.6,1.6);ctx.fillRect(gl.x+1.5,gl.y-1,1.6,1.6);
          if(gl.hp>1){ctx.fillStyle='#5b7fd1';ctx.fillRect(gl.x-6,gl.y-8,12,3)}}
        ctx.fillStyle='#9ad0f0';for(const d of drops){ctx.beginPath();ctx.ellipse(d.x,d.y,3,6,0,0,7);ctx.fill()}
        ctx.fillStyle='#f4f1e8';ctx.strokeStyle='#9aa7b4';ctx.lineWidth=1;for(const s of splats){ctx.beginPath();ctx.arc(s.x,s.y,4,0,7);ctx.fill();ctx.stroke()}
        ctx.save();ctx.translate(me.x,GY);if(me.hit>0&&Math.floor(tt*12)%2)ctx.globalAlpha=.4;A.drawAvatar(ctx,env.look,me.face,me.sq);ctx.fillStyle='#5b7fd1';ctx.fillRect(-3,-44,6,16);ctx.fillStyle='#2f5fa8';ctx.fillRect(-5,-46,10,4);ctx.restore();ctx.globalAlpha=1;
        A.drawParts(ctx,parts);
        ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
