// Star Knights: an original space battle. Fly your starfighter through 5 missions against the Void Fleet:
// an asteroid belt, an ice planet, a space station, a nebula, then the giant Void Dreadnought.
// The ship only moves while you press the arrows. Fire shoots twin lasers; Shield blocks shots for 2 seconds.
(()=>{
const A=Arcade,W=A.W,WW=1100,WH=1500;
const MISSIONS=[
 {name:'Asteroid Belt',bg:['#05060f','#141a3a'],neb:'#3a4aa0',rocks:22,foes:{drone:7},planet:['#c98a5a',90]},
 {name:'Ice Planet Orbit',bg:['#06101a','#1a3a5a'],neb:'#5ab8e0',rocks:8,foes:{drone:7,bomber:3},planet:['#d9f0ff',150]},
 {name:'Void Station',bg:['#0a0510','#2a1a3a'],neb:'#a05ad9',rocks:4,foes:{drone:5,turret:6},planet:['#8a7aaa',70]},
 {name:'Red Nebula',bg:['#12040a','#3a0f1e'],neb:'#e0405a',rocks:10,foes:{drone:6,raider:5,bomber:2},planet:['#ff9a5a',60]},
 {name:'The Void Dreadnought',bg:['#020208','#10102a'],neb:'#5a5ad9',rocks:0,foes:{drone:4},boss:true,planet:['#7a8a9a',0]}];
const FOE={drone:{hp:2,sp:95,col:'#ff4a5a',r:13,fire:1.6,pts:10},bomber:{hp:5,sp:55,col:'#ff9a3c',r:18,fire:2.4,pts:20},turret:{hp:4,sp:0,col:'#c58bff',r:16,fire:1.2,pts:15},raider:{hp:3,sp:140,col:'#5affc8',r:12,fire:1.3,pts:15,cloak:1}};
function drawShip(c,x,y,ang,col,s=1,thrust=0){c.save();c.translate(x,y);c.rotate(ang);c.scale(s,s);
  if(thrust){c.fillStyle='#7fd3ff';c.globalAlpha=.7+Math.random()*.3;c.beginPath();c.moveTo(-14,-5);c.lineTo(-24-Math.random()*8,0);c.lineTo(-14,5);c.fill();c.globalAlpha=1}
  c.fillStyle='#cfd8e0';c.beginPath();c.moveTo(18,0);c.lineTo(-12,-7);c.lineTo(-14,0);c.lineTo(-12,7);c.closePath();c.fill();
  c.fillStyle=col;c.fillRect(-10,-17,14,4);c.fillRect(-10,13,14,4);c.fillStyle='#9aa7b4';c.beginPath();c.moveTo(4,-4);c.lineTo(-8,-15);c.lineTo(-12,-15);c.lineTo(-8,-4);c.fill();c.beginPath();c.moveTo(4,4);c.lineTo(-8,15);c.lineTo(-12,15);c.lineTo(-8,4);c.fill();
  c.fillStyle='#3fd8ff';c.beginPath();c.ellipse(4,0,5,3,0,0,7);c.fill();c.restore()}
function drawFoe(c,e,t){c.save();c.translate(e.x,e.y);c.rotate(e.ang);const F=FOE[e.k];if(e.hurt>0)c.filter='brightness(2.5)';if(e.k==='raider'&&e.cloak)c.globalAlpha=.25;
  if(e.k==='turret'){c.rotate(-e.ang);c.fillStyle='#3a3050';c.beginPath();c.arc(0,0,16,0,7);c.fill();c.strokeStyle=F.col;c.lineWidth=3;c.stroke();c.rotate(e.ang);c.fillStyle='#6a5a8a';c.fillRect(0,-3,20,6)}
  else if(e.k==='bomber'){c.fillStyle='#4a3a30';c.beginPath();c.moveTo(16,0);c.lineTo(-10,-16);c.lineTo(-16,-16);c.lineTo(-10,0);c.lineTo(-16,16);c.lineTo(-10,16);c.closePath();c.fill();c.fillStyle=F.col;c.fillRect(-6,-4,12,8)}
  else{c.fillStyle='#2a2a3a';c.beginPath();c.moveTo(14,0);c.lineTo(-10,-12);c.lineTo(-6,0);c.lineTo(-10,12);c.closePath();c.fill();c.strokeStyle=F.col;c.lineWidth=2;c.stroke();c.fillStyle=F.col;c.beginPath();c.arc(2,0,3,0,7);c.fill()}
  c.restore()}
// The Dreadnought: green generators around a core. MINE: your laser's damage, SHOT: an enemy shot's, HURT: how hard you get hit on each difficulty
const GEN={hp:10,fire:1.4,pts:40,at:[[-260,-60],[260,-60],[-180,140],[180,140]]},CORE={hp:40},MINE=1,SHOT=1,HURT=[1,.6,1.4],hurts=(d,h)=>Math.ceil(d*(HURT[h]||1));
// The numbers for the stat book (js/books.js)
A.STATS.starknights={FOE,GEN,CORE,MINE,SHOT,HURT,hurts,draw:drawFoe};
A.register({
  id:'starknights',name:'Star Knights',tag:'Fly a starfighter through 5 missions and beat the giant Void Dreadnought!',
  blurb:'The Void Fleet is attacking the galaxy. Jump in your starfighter and fly 5 missions: an asteroid belt, an ice planet, a space station, a red nebula and the giant Void Dreadnought. Blast enemy fighters, bombers and turrets, grab power-ups, and use your shield to block lasers. Your ship only moves when you press the arrows.',
  how:['Arrow keys or WASD fly your ship. It only moves while you press','Fire (Space) shoots twin lasers. They aim at a close enemy in front of you','Shield (X) blocks lasers for 2 seconds, then it recharges','Destroy every enemy to finish a mission. The arrow at the edge points to the closest one','Last mission: shoot the 4 shield generators, then the Dreadnought\'s core'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Fire',petLabel:'Shield',topdown:true,fmt:s=>s+' pts',
  opts:[{key:'skStart',label:'Start at',items:MISSIONS.map((m,i)=>'Mission '+(i+1)+': '+m.name)},{key:'skHard',label:'Difficulty',items:['Normal','Easy','Hard']}],
  thumb(c,w,h){c.fillStyle='#05060f';c.fillRect(0,0,w,h);c.fillStyle='#fff';for(let i=0;i<30;i++)c.fillRect((i*37)%w,(i*53)%h,1.5,1.5);
    c.fillStyle='#c98a5a';c.beginPath();c.arc(w-20,h-10,26,0,7);c.fill();drawShip(c,40,h/2,-.3,'#3fd8ff',1.2,1);
    drawFoe(c,{x:w-40,y:24,ang:2.6,k:'drone',hurt:0},0);c.strokeStyle='#ff4a5a';c.lineWidth=2;c.beginPath();c.moveTo(60,h/2-8);c.lineTo(84,h/2-16);c.stroke()},
  create(env){
    const st=env.stats,vh=env.viewH,top=40,hard=A.opt('skHard'),foeFire=[1,1.4,.75][hard]||1;
    let mi=A.opt('skStart')||0,score=0,t=0,pre=1.4,done=false,banner=null,parts=[],pops=[],lasers=[],els=[],rocks=[],foes=[],pick=[],stars=[],gens=[],core=null,between=0,camX=0,camY=0,shake=0;
    const me={x:WW/2,y:WH-200,ang:-Math.PI/2,hp:12+(st.hearts||0)*2,max:12+(st.hearts||0)*2,cd:0,sh:0,shCd:0,inv:0,rapid:0,thrust:0};
    for(let i=0;i<140;i++)stars.push({x:Math.random()*WW,y:Math.random()*WH,z:Math.random()*.8+.2});
    const pop=(x,y,txt,c)=>pops.push({x,y,txt,c,t:0});
    function startMission(){const M=MISSIONS[mi];rocks=[];foes=[];pick=[];els=[];lasers=[];gens=[];core=null;me.x=WW/2;me.y=WH-200;me.ang=-Math.PI/2;
      for(let i=0;i<M.rocks;i++){let x,y;do{x=A.rnd(60,WW-60);y=A.rnd(60,WH-400)}while(Math.hypot(x-me.x,y-me.y)<200);rocks.push({x,y,r:A.rnd(18,40),rot:Math.random()*6,vr:A.rnd(-.5,.5),hp:3})}
      for(const[k,n]of Object.entries(M.foes))for(let i=0;i<n;i++){const F=FOE[k];foes.push({k,x:A.rnd(80,WW-80),y:A.rnd(80,WH*.6),ang:Math.PI/2,hp:F.hp,cd:A.rnd(1,3),hurt:0,cloak:0,ct:A.rnd(0,3),vx:0,vy:0})}
      if(M.boss){core={x:WW/2,y:300,hp:CORE.hp,max:CORE.hp,hurt:0,cd:2,open:false};for(const[dx,dy]of GEN.at)gens.push({x:WW/2+dx,y:300+dy,hp:GEN.hp,max:GEN.hp,hurt:0,cd:A.rnd(1,2)})}
      banner={txt:'Mission '+(mi+1)+': '+M.name,t:2.6};A.sfx('go')}
    startMission();
    function boom(x,y,n,col){A.puff(parts,x,y,n,col,200);shake=Math.max(shake,.15)}
    function hurtMe(d){if(me.inv>0||done)return;if(me.sh>0){A.puff(parts,me.x,me.y,6,'#7fd3ff',100);A.sfx('click');return}me.hp-=hurts(d,hard);me.inv=.6;shake=.3;A.sfx('hit');A.puff(parts,me.x,me.y,10,'#ffb35a',140);if(me.hp<=0){me.hp=0;boom(me.x,me.y,30,'#ffd34a');A.sfx('boom');end(false)}}
    function end(win){if(done)return;done=true;setTimeout(()=>{},0);
      env.finish({score,big:score+' pts',cleared:win,title:win?'The galaxy is saved!':'Your ship is down',lines:[`Missions finished: ${win?5:mi}${A.opt('skStart')?' (started at mission '+(A.opt('skStart')+1)+')':''}`,`Score ${score}`],gold:Math.round(score/8)+(win?40:0),delay:1400})}
    function targetAhead(){let best=null,bd=1e9;const all=[...foes.filter(e=>!(e.k==='raider'&&e.cloak)),...gens.filter(g=>g.hp>0),...(core&&core.open?[core]:[])];
      for(const e of all){const dx=e.x-me.x,dy=e.y-me.y,d=Math.hypot(dx,dy);if(d>380)continue;let da=Math.atan2(dy,dx)-me.ang;while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;if(Math.abs(da)<.45&&d<bd){bd=d;best=e}}return best}
    function fire(){const tg=targetAhead(),a=tg?Math.atan2(tg.y-me.y,tg.x-me.x):me.ang;for(const s of[-1,1]){const ox=Math.cos(me.ang+Math.PI/2)*9*s,oy=Math.sin(me.ang+Math.PI/2)*9*s;lasers.push({x:me.x+ox,y:me.y+oy,vx:Math.cos(a)*520,vy:Math.sin(a)*520,life:.9})}me.cd=me.rapid>0?.12:.26;A.sfx('zap')}
    function efire(x,y,a,sp=230,col='#ff4a5a'){els.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:3,col})}
    function hitThing(e,dmg,pts,col){e.hp-=dmg;e.hurt=.12;if(e.hp<=0){boom(e.x,e.y,18,col);A.sfx('stomp');score+=pts;pop(e.x,e.y-20,'+'+pts,'#ffe48a');if(Math.random()<.22)pick.push({x:e.x,y:e.y,k:Math.random()<.6?'hp':'rapid'});return true}return false}
    return{
      get dbg(){return{me,get foes(){return foes},get gens(){return gens},get core(){return core},get mi(){return mi},get done(){return done},get score(){return score},win:()=>{foes=[];gens.forEach(g=>g.hp=0);if(core){core.open=true;core.hp=1}}}},
      update(dt){t+=dt;parts=A.stepParts(parts,dt,0);pops=pops.filter(p=>(p.t+=dt)<1.2);if(banner&&(banner.t-=dt)<=0)banner=null;shake=Math.max(0,shake-dt);
        for(const r of rocks)r.rot+=r.vr*dt;
        if(pre>0){pre-=dt;env.pressed();env.hit('pet');return}
        if(done){env.pressed();return}
        if(between>0){between-=dt;env.pressed();if(between<=0){between=0;mi++;if(mi>=MISSIONS.length){end(true);return}startMission()}return}
        const k=env.keys;let mx=(k.right?1:0)-(k.left?1:0),my=(k.down?1:0)-(k.up?1:0);const l=Math.hypot(mx,my);me.thrust=l>0;
        if(l){mx/=l;my/=l;const sp=200*(st.speed||1);me.x+=mx*sp*dt;me.y+=my*sp*dt;const ta=Math.atan2(my,mx);let da=ta-me.ang;while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;me.ang+=da*Math.min(1,dt*12)}
        me.x=A.clamp(me.x,20,WW-20);me.y=A.clamp(me.y,20,WH-20);
        for(const r of rocks){const d=Math.hypot(me.x-r.x,me.y-r.y);if(d<r.r+12){const a=Math.atan2(me.y-r.y,me.x-r.x);me.x=r.x+Math.cos(a)*(r.r+12);me.y=r.y+Math.sin(a)*(r.r+12)}}
        me.cd-=dt;me.inv=Math.max(0,me.inv-dt);me.sh=Math.max(0,me.sh-dt);me.shCd=Math.max(0,me.shCd-dt);me.rapid=Math.max(0,me.rapid-dt);
        if(env.pressed()&&me.cd<=0)fire();
        if(k.jump&&me.cd<=0&&me.rapid>0)fire();
        if(env.hit('pet')&&me.shCd<=0){me.sh=2;me.shCd=6;A.sfx('level')}
        // enemies
        for(const e of foes){const F=FOE[e.k];e.hurt=Math.max(0,e.hurt-dt);const dx=me.x-e.x,dy=me.y-e.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
          if(e.k==='raider'){e.ct-=dt;if(e.ct<=0){e.cloak=!e.cloak;e.ct=e.cloak?2:2.5}}
          if(F.sp){const want=e.k==='bomber'?260:170;const s=d>want?1:d<want-60?-.6:0;e.ang+=(((a-e.ang+9.42)%6.283)-3.14)*Math.min(1,dt*3);e.x+=Math.cos(e.ang)*F.sp*s*dt;e.y+=Math.sin(e.ang)*F.sp*s*dt;if(!s){e.x+=Math.cos(e.ang+1.57)*F.sp*.6*dt;e.y+=Math.sin(e.ang+1.57)*F.sp*.6*dt}}
          else e.ang=a;
          e.x=A.clamp(e.x,20,WW-20);e.y=A.clamp(e.y,20,WH-20);e.cd-=dt;
          if(e.cd<=0&&d<420&&!(e.k==='raider'&&e.cloak)){e.cd=F.fire*foeFire*A.rnd(.8,1.3);if(e.k==='bomber'){for(const da of[-.25,0,.25])efire(e.x,e.y,a+da,180,'#ff9a3c')}else efire(e.x,e.y,a+A.rnd(-.12,.12),240,F.col)}}
        // boss
        if(core){core.hurt=Math.max(0,core.hurt-dt);core.open=gens.every(g=>g.hp<=0);
          for(const g of gens){if(g.hp<=0)continue;g.hurt=Math.max(0,g.hurt-dt);g.cd-=dt;if(g.cd<=0&&Math.hypot(me.x-g.x,me.y-g.y)<500){g.cd=GEN.fire*foeFire;efire(g.x,g.y,Math.atan2(me.y-g.y,me.x-g.x),220,'#7aff6a')}}
          core.cd-=dt;if(core.cd<=0){core.cd=(core.open?1.1:2.2)*foeFire;const n=core.open?12:8;for(let i=0;i<n;i++)efire(core.x,core.y,i/n*6.283+t,170,'#ff5ad8')}
          if(Math.hypot(me.x-core.x,me.y-core.y)<70)hurtMe(2)}
        // my lasers
        for(const L of lasers){L.x+=L.vx*dt;L.y+=L.vy*dt;L.life-=dt;
          for(const r of rocks){if(Math.hypot(L.x-r.x,L.y-r.y)<r.r){L.dead=true;r.hp--;A.puff(parts,L.x,L.y,4,'#aa9a8a',80);if(r.hp<=0){r.dead=true;boom(r.x,r.y,14,'#9a8a7a');score+=2}break}}
          if(L.dead)continue;
          for(const e of foes){if(Math.hypot(L.x-e.x,L.y-e.y)<FOE[e.k].r+3){L.dead=true;if(hitThing(e,MINE,FOE[e.k].pts,FOE[e.k].col))e.dead=true;break}}
          if(L.dead)continue;
          for(const g of gens){if(g.hp>0&&Math.hypot(L.x-g.x,L.y-g.y)<26){L.dead=true;if(hitThing(g,MINE,GEN.pts,'#7aff6a')){pop(g.x,g.y-30,'Generator down!','#7aff6a');if(gens.every(q=>q.hp<=0)){banner={txt:'The core is open! Hit it!',t:2.4};A.sfx('level')}}break}}
          if(L.dead)continue;
          if(core&&Math.hypot(L.x-core.x,L.y-core.y)<46){L.dead=true;if(!core.open){A.puff(parts,L.x,L.y,4,'#7fd3ff',80)}else if(hitThing(core,MINE,300,'#ff5ad8')){boom(core.x,core.y,60,'#ffd34a');A.sfx('record');core=null;banner={txt:'The Dreadnought is destroyed!',t:3};between=3}}}
        lasers=lasers.filter(L=>!L.dead&&L.life>0);foes=foes.filter(e=>!e.dead);rocks=rocks.filter(r=>!r.dead);
        for(const L of els){L.x+=L.vx*dt;L.y+=L.vy*dt;L.life-=dt;if(Math.hypot(L.x-me.x,L.y-me.y)<12){L.dead=true;hurtMe(SHOT)}for(const r of rocks)if(Math.hypot(L.x-r.x,L.y-r.y)<r.r)L.dead=true}
        els=els.filter(L=>!L.dead&&L.life>0);
        for(const p of pick)if(Math.hypot(p.x-me.x,p.y-me.y)<22){p.dead=true;if(p.k==='hp'){me.hp=Math.min(me.max,me.hp+3);pop(me.x,me.y-24,'+3 health','#7ee08a')}else{me.rapid=8;pop(me.x,me.y-24,'Rapid fire!','#ffd34a')}A.sfx('coin')}
        pick=pick.filter(p=>!p.dead);
        if(!MISSIONS[mi].boss&&foes.length===0&&!between){between=2.6;score+=50;banner={txt:'Mission '+(mi+1)+' complete!',t:2.4};A.sfx('win')}
        camX+=(A.clamp(me.x-W/2,0,WW-W)-camX)*Math.min(1,dt*6);camY+=(A.clamp(me.y-vh*.55,-top,WH-vh)-camY)*Math.min(1,dt*6)},
      hud(){return[['Mission',(mi+1)+'/5'],['Health',me.hp],['Enemies',foes.length+gens.filter(g=>g.hp>0).length+(core?1:0)],['Score',score]]},
      draw(c,vh){const M=MISSIONS[Math.min(mi,4)];const g=c.createLinearGradient(0,0,0,vh);g.addColorStop(0,M.bg[0]);g.addColorStop(1,M.bg[1]);c.fillStyle=g;c.fillRect(0,0,W,vh);
        // nebula clouds and stars with parallax
        c.save();c.globalAlpha=.22;for(let i=0;i<5;i++){const nx=((i*260-camX*.2)%(W+300)+W+300)%(W+300)-150,ny=((i*330-camY*.2)%(vh+300)+vh+300)%(vh+300)-150,rg=c.createRadialGradient(nx,ny,10,nx,ny,140);rg.addColorStop(0,M.neb);rg.addColorStop(1,M.neb+'00');c.fillStyle=rg;c.fillRect(nx-140,ny-140,280,280)}c.restore();
        c.fillStyle='#fff';for(const s of stars){const x=((s.x-camX*s.z)%W+W)%W,y=((s.y-camY*s.z)%vh+vh)%vh;c.globalAlpha=s.z;c.fillRect(x,y,s.z*2,s.z*2)}c.globalAlpha=1;
        if(M.planet[1]){const px=W*.8-camX*.08,py=vh*.25-camY*.08,pg=c.createRadialGradient(px-M.planet[1]*.3,py-M.planet[1]*.3,10,px,py,M.planet[1]);pg.addColorStop(0,M.planet[0]);pg.addColorStop(1,'#000');c.fillStyle=pg;c.beginPath();c.arc(px,py,M.planet[1],0,7);c.fill()}
        c.save();if(shake>0)c.translate(A.rnd(-3,3),A.rnd(-3,3));c.translate(-camX,-camY);
        c.strokeStyle='#ffffff18';c.lineWidth=2;c.strokeRect(0,0,WW,WH);
        if(M.boss&&(core||gens.length)){c.save();c.fillStyle='#2a2e3a';c.beginPath();c.moveTo(WW/2-360,180);c.lineTo(WW/2+360,180);c.lineTo(WW/2+220,480);c.lineTo(WW/2-220,480);c.closePath();c.fill();c.strokeStyle='#4a5060';c.lineWidth=3;c.stroke();
          c.fillStyle='#3a4050';for(let i=0;i<10;i++)c.fillRect(WW/2-300+i*62,200,30,8);c.restore()}
        for(const r of rocks){c.save();c.translate(r.x,r.y);c.rotate(r.rot);c.fillStyle='#6a5a50';c.beginPath();for(let i=0;i<9;i++){const a=i/9*6.283,rr=r.r*(.8+.2*Math.sin(i*2.3+r.r));c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.closePath();c.fill();c.fillStyle='#4a3e36';c.beginPath();c.arc(r.r*.2,-r.r*.2,r.r*.25,0,7);c.fill();c.restore()}
        for(const p of pick){c.save();c.shadowColor=p.k==='hp'?'#7ee08a':'#ffd34a';c.shadowBlur=12;c.fillStyle=c.shadowColor;c.beginPath();c.arc(p.x,p.y,8+Math.sin(t*5)*1.5,0,7);c.fill();c.restore()}
        for(const gg of gens){if(gg.hp<=0){c.fillStyle='#222';c.beginPath();c.arc(gg.x,gg.y,18,0,7);c.fill();continue}c.save();c.shadowColor='#7aff6a';c.shadowBlur=14;c.fillStyle=gg.hurt>0?'#fff':'#3a6a3a';c.beginPath();c.arc(gg.x,gg.y,22,0,7);c.fill();c.strokeStyle='#7aff6a';c.lineWidth=3;c.stroke();c.restore()}
        if(core){c.save();c.shadowColor=core.open?'#ff5ad8':'#7fd3ff';c.shadowBlur=24;c.fillStyle=core.hurt>0?'#fff':core.open?'#ff5ad8':'#3a3a6a';c.beginPath();c.arc(core.x,core.y,40,0,7);c.fill();if(!core.open){c.strokeStyle='#7fd3ffaa';c.lineWidth=4;c.beginPath();c.arc(core.x,core.y,52+Math.sin(t*4)*3,0,7);c.stroke()}c.restore()}
        for(const e of foes)drawFoe(c,e,t);
        for(const L of els){c.save();c.shadowColor=L.col;c.shadowBlur=8;c.strokeStyle=L.col;c.lineWidth=3;c.beginPath();c.moveTo(L.x,L.y);c.lineTo(L.x-L.vx*.03,L.y-L.vy*.03);c.stroke();c.restore()}
        for(const L of lasers){c.save();c.shadowColor='#3fd8ff';c.shadowBlur=10;c.strokeStyle='#bff4ff';c.lineWidth=3;c.beginPath();c.moveTo(L.x,L.y);c.lineTo(L.x-L.vx*.04,L.y-L.vy*.04);c.stroke();c.restore()}
        if(!done||me.hp>0){if(!(me.inv>0&&Math.floor(t*20)%2))drawShip(c,me.x,me.y,me.ang,'#3fd8ff',1.15,me.thrust);
          if(me.sh>0){c.save();c.shadowColor='#7fd3ff';c.shadowBlur=14;c.strokeStyle='#7fd3ffcc';c.lineWidth=3;c.beginPath();c.arc(me.x,me.y,24,0,7);c.stroke();c.restore()}}
        A.drawParts(c,parts);
        c.textAlign='center';c.font='400 14px "Lilita One",sans-serif';for(const p of pops){c.globalAlpha=Math.max(0,1-p.t/1.2);c.fillStyle=p.c;c.fillText(p.txt,p.x,p.y-p.t*24)}c.globalAlpha=1;
        c.restore();
        // arrow to the nearest enemy when it is off screen
        const tg=[...foes,...gens.filter(g=>g.hp>0),...(core?[core]:[])].sort((a,b)=>Math.hypot(a.x-me.x,a.y-me.y)-Math.hypot(b.x-me.x,b.y-me.y))[0];
        if(tg){const sx=tg.x-camX,sy=tg.y-camY;if(sx<0||sx>W||sy<top||sy>vh){const a=Math.atan2(sy-(me.y-camY),sx-(me.x-camX)),ax=A.clamp(me.x-camX+Math.cos(a)*120,20,W-20),ay=A.clamp(me.y-camY+Math.sin(a)*120,top+20,vh-20);c.save();c.translate(ax,ay);c.rotate(a);c.fillStyle='#ff4a5acc';c.beginPath();c.moveTo(12,0);c.lineTo(-8,-8);c.lineTo(-8,8);c.fill();c.restore()}}
        // mini map
        const mw=70,mh=mw*WH/WW,mx0=W-mw-8,my0=top+8;c.fillStyle='#0008';c.fillRect(mx0,my0,mw,mh);c.strokeStyle='#ffffff40';c.strokeRect(mx0,my0,mw,mh);
        const dot=(x,y,col,r=2)=>{c.fillStyle=col;c.fillRect(mx0+x/WW*mw-r/2,my0+y/WH*mh-r/2,r,r)};for(const e of foes)dot(e.x,e.y,FOE[e.k].col);for(const gg of gens)if(gg.hp>0)dot(gg.x,gg.y,'#7aff6a',3);if(core)dot(core.x,core.y,'#ff5ad8',4);dot(me.x,me.y,'#3fd8ff',4);
        // shield meter
        c.fillStyle='#0008';c.fillRect(10,vh-24,80,10);c.fillStyle=me.sh>0?'#7fd3ff':me.shCd>0?'#5a6a7a':'#7fd3ff';c.fillRect(10,vh-24,80*(me.sh>0?me.sh/2:1-me.shCd/6),10);c.font='800 9px Nunito,sans-serif';c.textAlign='left';c.fillStyle='#fff';c.fillText(me.shCd<=0?'SHIELD READY':'SHIELD',12,vh-28);
        if(banner){c.textAlign='center';c.font='400 24px "Lilita One",sans-serif';c.lineWidth=5;c.strokeStyle='#05060f';c.strokeText(banner.txt,W/2,vh*.32);c.fillStyle='#ffe48a';c.fillText(banner.txt,W/2,vh*.32)}
        if(pre>0){c.textAlign='center';c.font='400 40px "Lilita One",sans-serif';c.fillStyle='#ffe48a';c.fillText(pre>.4?'Ready...':'Go!',W/2,vh*.45)}}
    };
  }});
})();
