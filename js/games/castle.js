// Sandcastle Siege: crabs, hermit crabs and gulls attack your sandcastle. Stomp them, bonk gulls, and build sand walls with the shells they drop.
(()=>{
const A=Arcade,W=A.W,G=1700;
const LEVELS=[{name:'Sunny beach',waves:5,sp:1,sky:['#7fc8e8','#f6e2b0']},{name:'Stormy shore',waves:7,sp:1.2,sky:['#55667a','#b8c2c8'],storm:1},{name:'Moonlit siege',waves:10,sp:1.35,sky:['#16204a','#4a4f73'],night:1}];
// Enemies: hits to beat them, hearts they take from the castle, first wave, and speed (sp in the first wave of all, up more in every wave)
const FOE={crab:{hp:1,hurts:1,from:1,sp:34,up:4},hermit:{hp:2,hurts:2,from:3,sp:25.5,up:3},gull:{hp:1,hurts:1,from:2,sp:70,up:5}},HEARTS=12,WALL={cost:4,hp:3,max:4};
const foeSp=(k,wave,L)=>(FOE[k].sp+wave*FOE[k].up)*L.sp;
// The numbers for the stat book (js/books.js)
A.STATS.castle={LEVELS,FOE,HEARTS,WALL,foeSp};
A.register({
  id:'castle',name:'Sandcastle Siege',tag:'Crabs and gulls are attacking your sandcastle! Stomp them and build walls.',
  blurb:'Defend your sandcastle from waves of crabs, hermit crabs and diving gulls. Jump on crabs to stomp them (hermit crabs need two stomps) and jump into gulls to bonk them. Every enemy drops a shell. Spend 4 shells to build a sand wall that holds crabs back. Survive every wave to win.',
  how:['Run with arrow keys or A and D','Jump with Space, W or Up: land on crabs, hit gulls in the air','Wall button (X or C): build a sand wall for 4 shells','If your castle runs out of hearts, the siege is over'],
  pad:['left','right','pet','jump'],petLabel:'Wall',fmt:s=>s+(s===1?' wave':' waves'),
  opts:[{key:'castleLevel',label:'Which beach?',items:LEVELS.map(l=>l.name+' ('+l.waves+' waves)')}],
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7fc8e8');g.addColorStop(1,'#f6e2b0');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#e9cf98';c.fillRect(0,h-14,w,14);
    c.fillStyle='#d9b77a';c.fillRect(w/2-16,h-40,32,26);for(const x of[-16,-6,4])c.fillRect(w/2+x,h-46,8,6);c.fillStyle='#c8553d';c.fillRect(w/2-1,h-58,2,12);c.beginPath();c.moveTo(w/2+1,h-58);c.lineTo(w/2+10,h-55);c.lineTo(w/2+1,h-52);c.fill();
    c.fillStyle='#d9563c';for(const x of[18,108]){c.beginPath();c.ellipse(x,h-18,7,5,0,0,7);c.fill()}c.save();c.translate(40,h-14);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const L=LEVELS[A.opt('castleLevel')]||LEVELS[0],st=env.stats;
    const deck=()=>env.viewH-56,CX=W/2,CW=64;
    const me={x:CX-70,y:0,vx:0,vy:0,ground:true,face:1,sq:0,stun:0};me.y=deck();
    let hp=HEARTS,maxHp=HEARTS,shells=4,wave=0,toSpawn=0,spawnT=0,pause=2,done=false,foes=[],walls=[],parts=[],pops=[],cleared=0,prev={},hitFlash=0;
    const mv=210*st.speed,jv=640*Math.sqrt(st.jump);
    function startWave(){wave++;toSpawn=4+wave*2;spawnT=.5;pops.push({x:W/2,y:env.viewH*.35,t:0,txt:'Wave '+wave,big:1})}
    function spawn(){const side=Math.random()<.5?-1:1,r=Math.random();
      if(wave>=FOE.gull.from&&r<.25)foes.push({k:'gull',x:side<0?-20:W+20,y:deck()-160-Math.random()*60,dir:-side,vx:-side*foeSp('gull',wave,L),dive:0,hp:FOE.gull.hp});
      else if(wave>=FOE.hermit.from&&r<.45)foes.push({k:'hermit',x:side<0?-20:W+20,y:deck(),dir:-side,sp:foeSp('hermit',wave,L),hp:FOE.hermit.hp,hurt:0});
      else foes.push({k:'crab',x:side<0?-20:W+20,y:deck(),dir:-side,sp:foeSp('crab',wave,L),hp:FOE.crab.hp,hurt:0})}
    function kill(f,how){f.dead=true;shells++;A.puff(parts,f.x,f.y-8,10,f.k==='gull'?'#f4f1e8':'#d9563c',120);pops.push({x:f.x,y:f.y-30,t:0,txt:how+' +1 shell'});A.sfx&&A.sfx('coin')}
    function finish(win){if(done)return;done=true;cleared=win?wave:wave-1;
      env.finish({place:win?1:0,score:cleared,cleared:win,big:win?'Castle saved!':cleared+(cleared===1?' wave':' waves'),title:win?L.name+' defended!':'The castle fell!',
        lines:[`You held off ${cleared} of ${L.waves} waves`,`Castle hearts left: ${Math.max(0,hp)}`],gold:cleared*8+(win?40:0),delay:1200})}
    return{
      get dbg(){return{me,get foes(){return foes},get hp(){return hp},get wave(){return wave},get walls(){return walls},get shells(){return shells}}},
      update(dt){
        parts=A.stepParts(parts,dt,500);pops=pops.filter(p=>(p.t+=dt)<(p.big?1.4:.8));hitFlash=Math.max(0,hitFlash-dt);
        const k=env.keys,jp=env.pressed(),edge=key=>k[key]&&!prev[key];
        if(done){prev={...k};return}
        if(pause>0){pause-=dt;if(pause<=0)startWave()}
        else{if(toSpawn>0){spawnT-=dt;if(spawnT<=0){spawn();toSpawn--;spawnT=Math.max(.45,1.6-wave*.1)/L.sp}}
          else if(!foes.length){if(wave>=L.waves){finish(true);prev={...k};return}pause=2.2;hp=Math.min(maxHp,hp+1)}}
        // player
        me.stun=Math.max(0,me.stun-dt);me.sq*=Math.pow(.001,dt);
        const dir=me.stun>0?0:(k.right?1:0)-(k.left?1:0);me.vx+=(dir*mv-me.vx)*Math.min(1,14*dt);if(dir)me.face=dir;
        if(jp&&me.ground&&me.stun<=0){me.vy=-jv;me.ground=false;me.sq=-.2}
        me.x=A.clamp(me.x+me.vx*dt,12,W-12);
        if(!me.ground){me.vy+=G*dt;me.y+=me.vy*dt;if(me.y>=deck()){me.y=deck();me.vy=0;me.ground=true;me.sq=.2}}
        if(edge('pet')){if(shells>=WALL.cost&&walls.length<WALL.max&&Math.abs(me.x-CX)>CW/2+10){shells-=WALL.cost;walls.push({x:me.x,hp:WALL.hp,t:0});A.puff(parts,me.x,deck(),12,'#d9b77a',110);pops.push({x:me.x,y:deck()-50,t:0,txt:'Sand wall!'})}
          else pops.push({x:me.x,y:deck()-50,t:0,txt:shells<WALL.cost?'Need '+WALL.cost+' shells':walls.length>=WALL.max?'Too many walls':'Not on the castle'})}
        // foes
        for(const f of foes){if(f.dead)continue;f.hurt=Math.max(0,(f.hurt||0)-dt);
          if(f.k==='gull'){if(!f.dive&&Math.abs(f.x-CX)<90+Math.random()*10){f.dive=1;const dx=CX-f.x,dy=deck()-50-f.y,d=Math.hypot(dx,dy);f.vx=dx/d*170*L.sp;f.vy=dy/d*170*L.sp}
            f.x+=f.vx*dt;if(f.dive)f.y+=f.vy*dt;
            if(f.dive&&Math.abs(f.x-CX)<CW/2&&f.y>deck()-70){f.dead=true;hp-=FOE.gull.hurts;hitFlash=.3;A.puff(parts,f.x,f.y,10,'#e9cf98',130);pops.push({x:f.x,y:f.y-20,t:0,txt:'-'+FOE.gull.hurts})}
            if(Math.abs(f.x-me.x)<20&&Math.abs(f.y-(me.y-18))<22){if(!me.ground)kill(f,'Bonk!');else if(me.stun<=0){me.stun=.6;me.vx=Math.sign(f.vx)*160;f.dead=true;A.puff(parts,f.x,f.y,6,'#f4f1e8',90)}}
            continue}
          let blocked=null;for(const w of walls)if(w.hp>0&&Math.sign(w.x-f.x)===f.dir&&Math.abs(w.x-f.x)<14)blocked=w;
          if(blocked){blocked.t+=dt;if(blocked.t>1){blocked.t=0;blocked.hp--;A.puff(parts,blocked.x,deck()-10,6,'#d9b77a',80)}}
          else f.x+=f.dir*f.sp*dt;
          if(Math.abs(f.x-CX)<CW/2){f.dead=true;hp-=FOE[f.k].hurts;hitFlash=.3;A.puff(parts,f.x,deck()-14,10,'#e9cf98',130);pops.push({x:f.x,y:deck()-60,t:0,txt:'-'+FOE[f.k].hurts});continue}
          const top=f.k==='hermit'?18:12;
          if(Math.abs(f.x-me.x)<18&&me.y>f.y-top-10&&me.y<f.y-top+12&&me.vy>0&&!me.ground){me.vy=-jv*.6;me.sq=.25;if(f.hurt<=0){f.hp--;f.hurt=.3;if(f.hp<=0)kill(f,'Stomp!');else{A.puff(parts,f.x,f.y-14,6,'#c7a26a',90);pops.push({x:f.x,y:f.y-40,t:0,txt:'Crack!'})}}}
          else if(me.ground&&Math.abs(f.x-me.x)<16&&me.stun<=0){me.vx=(me.x<f.x?-1:1)*220;me.x+=me.x<f.x?-6:6}}
        foes=foes.filter(f=>!f.dead&&f.x>-60&&f.x<W+60);walls=walls.filter(w=>w.hp>0);
        if(hp<=0){hp=0;finish(false)}
        prev={...k};
      },
      hud(){return[['wave',wave+'/'+L.waves],['castle','❤'+hp]]},
      draw(ctx,vh){
        const tt=performance.now()/1000,d=deck(),g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,L.sky[0]);g.addColorStop(1,L.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        if(L.night){ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.arc(290,70,22,0,7);ctx.fill();ctx.fillStyle='#fff';for(let i=0;i<30;i++)ctx.fillRect((i*71)%W,(i*37)%(vh*.4),1.4,1.4)}
        else if(L.storm){ctx.fillStyle='#ffffff22';for(let i=0;i<50;i++){const x=(i*53+tt*60)%W,y=(i*97+tt*500)%vh;ctx.fillRect(x,y,1,8)}}
        else{ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(300,60,20,0,7);ctx.fill()}
        ctx.fillStyle=L.night?'#1f3a66':'#2a8a96';ctx.fillRect(0,d-70,W,40);ctx.fillStyle='#bfe9ee55';for(let x=0;x<W;x+=24)ctx.fillRect((x+tt*20)%W,d-62+Math.sin(x+tt*2)*2,12,2);
        ctx.fillStyle='#e9cf98';ctx.fillRect(0,d-30,W,vh);ctx.fillStyle='#d9b77a';for(let i=0;i<40;i++)ctx.fillRect((i*37)%W,d-20+(i*13)%40,2,2);
        // castle
        ctx.save();if(hitFlash>0)ctx.translate(Math.sin(tt*90)*2,0);
        ctx.fillStyle='#d9b77a';ctx.fillRect(CX-CW/2,d-60,CW,60);ctx.fillStyle='#c7a26a';ctx.fillRect(CX-CW/2,d-8,CW,8);
        for(let i=0;i<4;i++)ctx.fillRect(CX-CW/2+i*18,d-68,10,8);ctx.fillStyle='#d9b77a';ctx.fillRect(CX-12,d-92,24,32);for(let i=0;i<3;i++)ctx.fillRect(CX-12+i*9,d-98,6,6);
        ctx.fillStyle='#8a6247';ctx.beginPath();ctx.roundRect(CX-8,d-24,16,24,[8,8,0,0]);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(CX-3,d-84,6,8);
        ctx.strokeStyle='#6b4a36';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(CX,d-98);ctx.lineTo(CX,d-120);ctx.stroke();ctx.fillStyle='#c8553d';ctx.beginPath();ctx.moveTo(CX,d-120);ctx.lineTo(CX+14+Math.sin(tt*6)*2,d-115);ctx.lineTo(CX,d-110);ctx.fill();
        if(hitFlash>0){ctx.fillStyle=`rgba(232,70,106,${hitFlash})`;ctx.fillRect(CX-CW/2,d-98,CW,98)}ctx.restore();
        // castle hearts
        ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(CX-36,d-146,72,16,8);ctx.fill();ctx.fillStyle='#ff8fb1';ctx.fillText('❤ '+hp+' / '+maxHp,CX,d-134);
        for(const w of walls){ctx.fillStyle='#c7a26a';ctx.beginPath();ctx.roundRect(w.x-8,d-28,16,28,[5,5,0,0]);ctx.fill();ctx.fillStyle='#d9b77a';ctx.fillRect(w.x-6,d-26,12,4);ctx.fillStyle='#14303a';for(let i=0;i<w.hp;i++)ctx.fillRect(w.x-6+i*5,d-34,3,3)}
        for(const f of foes){ctx.save();ctx.translate(f.x,f.y);
          if(f.k==='gull'){const fl=Math.sin(tt*14+f.x)*5;ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(0,0,10,5,0,0,7);ctx.fill();ctx.strokeStyle='#f4f1e8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-10,-fl);ctx.lineTo(0,0);ctx.lineTo(10,-fl);ctx.stroke();ctx.fillStyle='#f2a541';const fx=Math.sign(f.vx)||1;ctx.beginPath();ctx.moveTo(fx*10,-1);ctx.lineTo(fx*15,1);ctx.lineTo(fx*10,2);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(fx*6,-3,1.6,1.6)}
          else{const big=f.k==='hermit';if(big){ctx.fillStyle='#c7a26a';ctx.beginPath();ctx.arc(-2,-12,10,Math.PI,0);ctx.fill();ctx.strokeStyle='#a8823f';ctx.lineWidth=1;ctx.beginPath();ctx.arc(-2,-12,6,Math.PI,0);ctx.stroke()}
            ctx.fillStyle=f.hurt>0?'#fff':'#d9563c';ctx.beginPath();ctx.ellipse(0,-6,big?8:9,6,0,0,7);ctx.fill();const leg=Math.sin(tt*16+f.x)*2;ctx.strokeStyle='#a8432f';ctx.lineWidth=1.5;for(const s of[-1,1])for(let i=0;i<2;i++){ctx.beginPath();ctx.moveTo(s*5,-3);ctx.lineTo(s*(9+i*2),i?leg:-leg);ctx.stroke()}
            ctx.fillStyle='#d9563c';ctx.beginPath();ctx.arc(f.dir*11,-10,3,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(-3,-12,1.6,2);ctx.fillRect(2,-12,1.6,2)}
          ctx.restore()}
        ctx.save();ctx.translate(me.x,me.y);if(me.stun>0)ctx.rotate(Math.sin(tt*30)*.1);A.drawAvatar(ctx,env.look,me.face,me.sq);ctx.restore();
        A.drawParts(ctx,parts);ctx.textAlign='center';
        for(const p of pops){ctx.globalAlpha=1-p.t/(p.big?1.4:.8);ctx.font=p.big?'400 40px "Lilita One",sans-serif':'400 16px "Lilita One",sans-serif';ctx.lineWidth=p.big?6:3;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        ctx.font='800 11px Nunito,sans-serif';ctx.fillStyle='#0e2f3aa8';ctx.beginPath();ctx.roundRect(8,8,128,18,9);ctx.fill();ctx.fillStyle='#fff3e6';ctx.textAlign='left';ctx.fillText('🐚 '+shells+'  (wall = 4)',16,21);
      }
    };
  }
});
})();
