// Brainy Bots: an original learning adventure. Pick a level on the world map; your little bot runs through the
// level and stops at each obstacle. Answer the question to jump over it and grab the coin. Every 4th level is a
// boss you zap with right answers. Earn up to 3 stars per level; stars unlock the next level. Saved in S.bots.
(()=>{
const A=Arcade,W=A.W;
const WORLDS=[['Candy Hills','#ffd6ea','#f39bc4','#c25a8a'],['Robo Factory','#d6e2ee','#9fb4c8','#5a6e84'],['Crystal Caves','#d8d0ff','#a49af0','#5a4aa8'],['Cloud Kingdom','#e8f6ff','#b8dcf4','#6a9ac8']];
const N=16,BOSSES=['Gumdrop Giant','Mega Wrench','Crystal Golem','Thunder Cloud'];
const OBS=['block','spikes','gap','saw'];
A.TROPHIES.push({id:'brainybots',name:'Bot boss',desc:'Beat the Thunder Cloud in Brainy Bots',gold:150,test:e=>e.game==='brainybots'&&e.cleared});
const drawBot=(ctx,look,t,jump)=>{ctx.save();const b=Math.abs(Math.sin(t*10))*2*(jump?0:1);ctx.translate(0,-b);A.drawAvatar(ctx,look,1,0,true);ctx.restore()};
A.register({
  id:'brainybots',name:'Brainy Bots',tag:'Answer questions to help your bot run, jump and beat bosses!',
  blurb:'A world map of 16 levels in 4 worlds. Your bot runs through each level and stops at every obstacle: answer the question to jump over it and grab a coin. Get stars for right answers, and stars unlock the next level. Every 4th level is a boss you zap with right answers!',
  how:['On the map: ◀ ▶ pick a level, ▲ to play it','In a level: answer with the arrow buttons or tap','Right answer = your bot jumps and grabs a coin','5 right = 3 stars. Stars unlock the next level'],
  pad:['left','up','down','right'],topdown:true,grid:true,fmt:s=>s+(s===1?' star':' stars'),
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts()],
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffd6ea');g.addColorStop(1,'#f39bc4');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#c25a8a';c.fillRect(0,h-16,w,16);
    c.save();c.translate(34,h-16);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.fillStyle='#5a6e84';c.fillRect(w/2,h-30,14,14);c.fillStyle='#ffd34a';c.beginPath();c.arc(w/2+7,h-44,5,0,7);c.fill();
    c.fillStyle='#ffd34a';c.font='16px sans-serif';c.fillText('⭐⭐⭐',w-62,20)},
  create(env){
    const S=A.S,qlv=A.opt('quizLv');S.bots=S.bots||{stars:[]};const SV=S.bots;
    const unlocked=()=>{let u=0;while(u<N-1&&(SV.stars[u]||0)>0)u++;return u};
    let state='map',sel=Math.min(unlocked(),N-1),t=0,prev={},rects=null,parts=[],anim=[],Q=null,fb=null,done=false;
    let L=null;// level state
    function startLevel(i){const boss=i%4===3;L={i,w:i>>2,boss,q:0,right:0,x:0,run:1,obs:boss?null:OBS[(i+0)%4],bossHp:5,jump:0,bonk:0,coins:[],phase:'run',pt:0,dist:0};state='level';A.sfx('go');for(const k of A.QUIZ_KEYS)env.hit&&env.hit(k);env.taps.length=0}
    function ask(){Q=A.quizMake(qlv);fb=null;L.phase='quiz'}
    function answered(ok){L.q++;if(ok){L.right++;A.sfx('coin');if(L.boss){L.bossHp--;L.zap=.5;A.puff(parts,W*.72,env.viewH*.3,16,'#ffe48a',160)}else{L.jump=.8;L.coins.push({t:0})}}
      else{A.sfx('hit');if(L.boss)L.hurt=.5;else L.bonk=.6}
      L.phase='after';L.pt=1.1}
    function endLevel(){const wrong=L.q-L.right,stars=L.boss?(L.bossHp>0?0:wrong<=1?3:wrong<=2?2:1):L.right>=5?3:L.right>=4?2:L.right>=2?1:0,i=L.i,before=SV.stars[i]||0;SV.stars[i]=Math.max(before,stars);A.save();done=true;
      const total=SV.stars.reduce((a,b)=>a+(b||0),0),cleared=i===N-1&&stars>0;
      env.finish({score:stars,cleared,big:'★'.repeat(stars)+'☆'.repeat(3-stars),title:stars?(L.boss?BOSSES[L.w]+' beaten!':'Level '+(i+1)+' done!'):'Try again!',
        lines:[`${L.right} of ${L.q} right`,stars>before?'New best for this level!':'',`Total stars: ${total} of ${N*3}`,stars&&i<N-1&&before===0?'Level '+(i+2)+' unlocked!':''].filter(Boolean),gold:L.right*4+(L.boss&&stars?30:0),noBest:true,delay:900})}
    return{
      get dbg(){return{SV,get state(){return state},get L(){return L},get Q(){return Q},startLevel,answer:i=>{if(L&&L.phase==='quiz'&&!fb)fb={pick:i,ok:i===Q.correct,t:.3}}}},
      update(dt){t+=dt;parts=A.stepParts(parts,dt,300);if(done){env.taps.length=0;return}
        if(state==='map'){const u=unlocked();if(env.hit('left'))sel=Math.max(0,sel-1);if(env.hit('right'))sel=Math.min(u,sel+1);if(env.hit('down'))sel=Math.min(u,sel+4);
          let go=env.hit('up');for(const tp of env.taps.splice(0)){const n=nodes(env.viewH).findIndex(p=>Math.hypot(p.x-tp.x,p.y-tp.y)<22);if(n>=0&&n<=u){if(n===sel)go=true;sel=n}}
          if(go)startLevel(sel);return}
        // level
        L.jump=Math.max(0,L.jump-dt);L.bonk=Math.max(0,L.bonk-dt);L.zap=Math.max(0,(L.zap||0)-dt);L.hurt=Math.max(0,(L.hurt||0)-dt);for(const c of L.coins)c.t+=dt;
        if(L.phase==='run'){L.dist+=dt*(L.boss?.6:1);env.taps.length=0;if(L.dist>=1){L.dist=0;if(L.boss?(L.bossHp<=0||L.q>=8):L.q>=5){endLevel();return}ask()}return}
        if(L.phase==='quiz'){if(fb){fb.t-=dt;env.taps.length=0;if(fb.t<=0){const ok=fb.ok;fb=null;answered(ok)}return}const i=A.quizInput(env,prev,rects);if(i>=0)fb={pick:i,ok:i===Q.correct,t:i===Q.correct?.5:1.3};return}
        if(L.phase==='after'){L.pt-=dt;env.taps.length=0;if(L.pt<=0){L.phase='run';if(L.boss&&L.bossHp<=0)endLevel()}}},
      hud(){return state==='map'?[['stars',String(SV.stars.reduce((a,b)=>a+(b||0),0))]]:[['level',String(L.i+1)],['right',L.right+'/'+L.q]]},
      draw(ctx,vh){if(state==='map')return drawMap(ctx,vh);drawLevel(ctx,vh)}};
    function nodes(vh){const out=[];for(let i=0;i<N;i++){const w=i>>2,k=i%4,row=w,y=110+row*((vh-170)/4)+((vh-170)/8),x=(row%2?W-60-k*((W-120)/3):60+k*((W-120)/3));out.push({x,y})}return out}
    function drawMap(ctx,vh){ctx.fillStyle='#bfe6ff';ctx.fillRect(0,0,W,vh);const ns=nodes(vh),u=unlocked();
      for(let w=0;w<4;w++){const y0=ns[w*4].y-((vh-170)/8)-6,h=(vh-170)/4;const [n,c1,c2]=WORLDS[w];ctx.fillStyle=c1;ctx.beginPath();ctx.roundRect(10,y0,W-20,h,16);ctx.fill();ctx.fillStyle=c2;ctx.font='400 13px "Lilita One",sans-serif';ctx.textAlign='left';ctx.fillText(n,20,y0+16)}
      ctx.strokeStyle='#ffffffcc';ctx.lineWidth=5;ctx.setLineDash([8,6]);ctx.beginPath();ns.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.setLineDash([]);
      ns.forEach((p,i)=>{const lock=i>u,boss=i%4===3,st=SV.stars[i]||0,c=WORLDS[i>>2][3];ctx.fillStyle=lock?'#9aa7b4':boss?'#e8602c':c;ctx.beginPath();ctx.arc(p.x,p.y,boss?20:16,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
        ctx.fillStyle='#fff';ctx.font=`400 ${boss?13:14}px "Lilita One",sans-serif`;ctx.textAlign='center';ctx.fillText(lock?'🔒':boss?'BOSS':String(i+1),p.x,p.y+5);
        if(!lock){ctx.font='11px sans-serif';ctx.fillText('★'.repeat(st)+'☆'.repeat(3-st),p.x,p.y+(boss?33:29))}
        if(i===sel){ctx.strokeStyle='#ffd34a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,(boss?20:16)+6+Math.sin(t*5)*2,0,7);ctx.stroke();ctx.save();ctx.translate(p.x,p.y-24-Math.abs(Math.sin(t*4))*4);ctx.scale(.7,.7);A.drawAvatar(ctx,{...env.look,pet:'none'},1,0,false);ctx.restore()}});
      ctx.fillStyle='#0e2f3a';ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('Brainy Bots',W/2,36);ctx.font='800 12px Nunito,sans-serif';ctx.fillText(`Level ${sel+1}${sel%4===3?': '+BOSSES[sel>>2]+' (boss)':''}. Press ▲ or tap it again to play`,W/2,58);ctx.fillText(`Stars: ${SV.stars.reduce((a,b)=>a+(b||0),0)} / ${N*3}`,W/2,76)}
    function drawLevel(ctx,vh){const [,c1,c2,c3]=WORLDS[L.w],gy=vh*.42;const g=ctx.createLinearGradient(0,0,0,gy);g.addColorStop(0,'#e8f6ff');g.addColorStop(1,c1);ctx.fillStyle=g;ctx.fillRect(0,0,W,gy);
      const scroll=(L.phase==='run'?L.dist:0)*W*.6+L.q*W*.6;
      ctx.fillStyle=c2;for(let i=-1;i<5;i++){const x=((i*140-scroll*.3)%(W+140)+W+140)%(W+140)-70;ctx.beginPath();ctx.arc(x,gy,60,Math.PI,0);ctx.fill()}
      ctx.fillStyle=A.shade(c1,.5);ctx.fillRect(0,gy,W,vh-gy);ctx.fillStyle=c3;ctx.fillRect(0,gy,W,vh*.1);ctx.fillStyle=A.shade(c3,.2);for(let x=-((scroll)%30);x<W;x+=30)ctx.fillRect(x,gy,15,4);
      const bx=W*.25;
      if(L.boss){const bob=Math.sin(t*2)*6,x=W*.72,y=gy-50+bob;ctx.save();ctx.translate(x+(L.zap?Math.sin(t*60)*4:0),y);ctx.fillStyle=L.zap?'#fff':c3;ctx.beginPath();ctx.ellipse(0,0,40,34,0,0,7);ctx.fill();ctx.fillStyle=A.shade(c3,.35);ctx.beginPath();ctx.ellipse(-12,-12,12,8,0,0,7);ctx.fill();
          ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-12,-4,8,0,7);ctx.arc(12,-4,8,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-14,-3,4,0,7);ctx.arc(10,-3,4,0,7);ctx.fill();ctx.fillRect(-12,14,24,4);ctx.restore();
          for(let i=0;i<5;i++){ctx.fillStyle=i<L.bossHp?'#ff4d6d':'#00000030';ctx.beginPath();ctx.arc(x-28+i*14,y-48,5,0,7);ctx.fill()}ctx.fillStyle='#0e2f3a';ctx.font='400 13px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(BOSSES[L.w],x,y-60);
          if(L.zap){ctx.strokeStyle='#ffe48a';ctx.lineWidth=4;ctx.shadowColor='#fff';ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(bx+10,gy-30);for(let k=1;k<6;k++)ctx.lineTo(bx+10+(x-bx-10)*k/6,gy-30-((k%2)?18:-4)-(y-gy+30)*k/6);ctx.lineTo(x,y);ctx.stroke();ctx.shadowBlur=0}}
      else{const ox=L.phase==='run'?W*(1.05-.5*L.dist):L.phase==='quiz'?W*.55:W*(.55-(1-L.pt/1.1)*.6),kind=OBS[(L.i+L.q)%4];ctx.save();ctx.translate(ox,gy);
          if(kind==='block'){ctx.fillStyle=A.shade(c3,-.2);ctx.fillRect(-16,-32,32,32);ctx.fillStyle=A.shade(c3,.25);ctx.fillRect(-16,-32,32,6)}
          else if(kind==='spikes'){ctx.fillStyle='#8a95a3';for(let k=-2;k<2;k++){ctx.beginPath();ctx.moveTo(k*10,0);ctx.lineTo(k*10+5,-22);ctx.lineTo(k*10+10,0);ctx.fill()}}
          else if(kind==='gap'){ctx.fillStyle='#14303a';ctx.fillRect(-22,0,44,vh*.1)}
          else{ctx.rotate(t*8);ctx.fillStyle='#c0c8d0';ctx.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8,r=k%2?14:20;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r-0)}ctx.fill();ctx.fillStyle='#5a6e84';ctx.beginPath();ctx.arc(0,0,5,0,7);ctx.fill()}
          ctx.restore();if(L.phase!=='after'||!L.jump){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.arc(ox,gy-62,7,0,7);ctx.fill();ctx.fillStyle='#fff7';ctx.beginPath();ctx.arc(ox-2,gy-64,2.5,0,7);ctx.fill()}}
      const jy=L.jump?Math.sin((1-L.jump/.8)*Math.PI)*70:0;ctx.save();ctx.translate(bx-(L.bonk?Math.sin(t*50)*3:0),gy-jy);if(L.hurt||L.bonk)ctx.globalAlpha=.6+.4*Math.sin(t*40);ctx.scale(1.3,1.3);drawBot(ctx,env.look,t,!!jy||L.phase!=='run');ctx.restore();ctx.globalAlpha=1;
      for(const c of L.coins)if(c.t<.8){ctx.globalAlpha=1-c.t/.8;ctx.fillStyle='#ffd34a';ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('+1 coin',bx,gy-90-c.t*40)}ctx.globalAlpha=1;
      A.drawParts(ctx,parts);
      if(!L.boss)for(let i=0;i<5;i++){ctx.fillStyle=i<L.right?'#ffd34a':i<L.q?'#ff8fb1':'#ffffff90';ctx.beginPath();ctx.arc(W/2-40+i*20,22,7,0,7);ctx.fill()}
      const qy=gy+vh*.1+10,qh=Math.min(260,vh-qy-10);
      if(L.phase==='quiz'&&Q)rects=A.drawQuiz(ctx,Q,20,qy,W-40,qh,fb);else{rects=null;ctx.fillStyle='#0e2f3a';ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(L.phase==='after'?(L.coins.length&&L.coins[L.coins.length-1].t<1.2&&!L.bonk&&!L.hurt?'Nice!':'Oops!'):L.boss?'Get ready to zap!':'Running...',W/2,qy+50)}}
  }});
})();
