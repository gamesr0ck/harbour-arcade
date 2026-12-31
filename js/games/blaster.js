// Bubble Blaster: top-down shooter on a big scrolling beach. Enemies are turrets that stay put and blast at you.
// Safe zones (bubble domes) block every shot and heal you; each has a shop to upgrade or buy blasters mid-game (saved in S.blast).
(()=>{
const A=Arcade,W=A.W;
const GUNS=[
  {id:'pea',name:'Pea Blaster',cost:0,dmg:10,rate:4,shots:1,spread:0,speed:520,col:'#9be7ff',desc:'Simple and steady'},
  {id:'twin',name:'Twin Blaster',cost:300,dmg:9,rate:5,shots:2,spread:0,par:true,speed:560,col:'#7fd3c6',desc:'Two shots side by side'},
  {id:'spread',name:'Spread Shot',cost:650,dmg:8,rate:3,shots:5,spread:.5,speed:500,col:'#ffd34a',desc:'Five shots in a fan'},
  {id:'laser',name:'Laser Blaster',cost:1100,dmg:15,rate:6,shots:1,spread:0,speed:900,pierce:3,col:'#ff5a8a',desc:'Fast beams that go through 3 enemies'},
  {id:'rocket',name:'Rocket Launcher',cost:1700,dmg:34,rate:1.6,shots:1,spread:0,speed:380,boom:60,col:'#ff9a3a',desc:'Rockets that explode'},
  {id:'storm',name:'Storm Blaster',cost:2600,dmg:18,rate:4,shots:1,spread:0,speed:700,chain:3,col:'#c9a0ff',desc:'Lightning that jumps to 3 more enemies'},
  {id:'mega',name:'Mega Cannon',cost:4000,dmg:26,rate:5,shots:3,spread:.25,speed:650,pierce:2,boom:30,col:'#ffffff',desc:'Three exploding piercing shots'}];
const UPS=[{id:'dmg',name:'Power',max:5,desc:'+25% damage'},{id:'rate',name:'Speed',max:5,desc:'+15% fire rate'},{id:'size',name:'Big shots',max:3,desc:'Bigger, faster shots'}];
const upCost=(g,u,lv)=>Math.round((40+g.cost*.12)*(lv+1)*(u==='size'?1.5:1));
const MW=1200,MH=1800,ZR=72;
const FOES={
  crab:{name:'Crab turret',hp:30,r:15,dmg:8,coin:2,col:'#d9563c',rate:1.6,range:300,spd:170},
  robo:{name:'Robo cannon',hp:60,r:17,dmg:7,coin:4,col:'#9aa7b4',rate:2,range:320,spd:180,spread:3},
  jelly:{name:'Jelly spinner',hp:50,r:16,dmg:6,coin:3,col:'#ff9ad5',rate:.45,range:270,spd:120,spin:true},
  sniper:{name:'Gull sniper',hp:35,r:13,dmg:14,coin:4,col:'#f4f1e8',rate:2.6,range:440,spd:420,aimT:.8},
  fort:{name:'Kraken fort',hp:700,r:44,dmg:10,coin:50,col:'#8a5aff',rate:1.3,range:380,spd:150,boss:true}};
function save(){const S=A.S;S.blast=S.blast||{own:['pea'],eq:'pea',lv:{},best:0};return S.blast}
// How much more health (turrets, forts) and damage the enemies get on each level, and how often a fort comes
const GROW={hp:.2,fort:.15,dmg:.1},FORT=3;
// The numbers for the stat book (js/books.js)
A.STATS.blaster={FOES,GUNS,UPS,GROW,FORT};
A.register({
  id:'blaster',name:'Bubble Blaster',tag:'Explore a big beach and blast the turrets that blast at you. Upgrade in the safe zones!',
  blurb:'Enemy turrets have taken over a big beach: crab turrets, robo cannons, jelly spinners, gull snipers and a giant Kraken fort every 3rd level. They stay put but blast at you when you come close. Hold Fire to blast back (it aims for you). Bubble domes are safe zones: no shot can get in, you heal inside, and each one has a shop where you can upgrade your blaster or buy a stronger one. Rocks block shots too. Clear every turret to finish the level.',
  how:['Move with the arrow keys or WASD','Hold Fire (Space) to blast: it aims at the nearest turret','Super (X) fires a big bubble bomb (it recharges)','Bubble domes are safe: shots can’t get in and you heal','In a dome press Super to open the shop (Up/Down, Fire to buy)','Hide behind rocks: they block shots','Clear all turrets to finish the level'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Fire',petLabel:'Super',topdown:true,fmt:s=>'level '+s,
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);c.fillStyle='#9be7ff44';c.beginPath();c.arc(30,70,26,0,7);c.fill();c.strokeStyle='#9be7ff';c.lineWidth=2;c.stroke();
    c.fillStyle='#ff5a5a';for(const [x,y] of [[70,30],[80,40],[90,50]]){c.beginPath();c.arc(x,y,3,0,7);c.fill()}c.fillStyle='#9be7ff';for(const [x,y] of [[50,58],[62,46]]){c.beginPath();c.arc(x,y,4,0,7);c.fill()}
    c.fillStyle='#9aa7b4';c.beginPath();c.arc(100,22,11,0,7);c.fill();c.fillStyle='#3a4656';c.fillRect(86,26,12,5);c.fillStyle='#ff5a5a';c.fillRect(97,18,5,4);
    c.save();c.translate(36,80);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats,B=save(),vh=env.viewH,TOP=40;
    const gun=()=>GUNS.find(g=>g.id===B.eq)||GUNS[0],lvOf=(g,u)=>((B.lv[g]||{})[u])||0;
    const P={x:MW/2,y:MH-110,hp:100+st.hearts*25,max:100+st.hearts*25,face:1,cd:0,hurt:0,sup:1,aim:-Math.PI/2};
    let level=0,foes=[],zones=[],rocks=[],shots=[],eshots=[],coins=[],parts=[],pops=[],zaps=[],booms=[],state='intro',stT=1.4,done=false,kills=0,earned=0,sel=0,prev={},banner=null,cam={x:0,y:0},shopT=0,t=0;
    function pop(x,y,txt,c){pops.push({x,y,t:0,txt,c})}
    const inZone=(x,y,pad)=>zones.some(z=>Math.hypot(z.x-x,z.y-y)<ZR+(pad||0));
    const inRock=(x,y,pad)=>rocks.some(r=>Math.hypot(r.x-x,r.y-y)<r.r+(pad||0));
    function free(x,y,d){return !zones.some(z=>Math.hypot(z.x-x,z.y-y)<ZR+d)&&!rocks.some(r=>Math.hypot(r.x-x,r.y-y)<r.r+d)&&!foes.some(f=>Math.hypot(f.x-x,f.y-y)<f.r+d)}
    function newLevel(){level++;foes=[];zones=[];rocks=[];shots=[];eshots=[];coins=[];
      zones.push({x:MW/2,y:MH-110,camp:true});
      for(const [x,y] of [[200,1250],[1000,1150],[600,800],[220,420],[980,380]])zones.push({x:x+A.rnd(-40,40),y:y+A.rnd(-40,40)});
      for(let i=0;i<16;i++){for(let k=0;k<30;k++){const x=A.rnd(60,MW-60),y=A.rnd(60,MH-200);if(free(x,y,60)){rocks.push({x,y,r:A.rnd(18,30)});break}}}
      const n=9+level*3,kinds=['crab','crab','robo'];if(level>=2)kinds.push('jelly','sniper');if(level>=4)kinds.push('robo','jelly','sniper');
      if(level%FORT===0)foes.push(turret('fort',MW/2,140));
      for(let i=0;i<n;i++){for(let k=0;k<40;k++){const x=A.rnd(50,MW-50),y=A.rnd(50,MH-300);if(free(x,y,90)&&Math.hypot(x-P.x,y-P.y)>350){foes.push(turret(kinds[Math.floor(Math.random()*kinds.length)],x,y));break}}}
      P.x=MW/2;P.y=MH-110;state='play';banner={txt:'Level '+level+(level%FORT===0?': Kraken fort!':''),t:1.8}}
    function turret(k,x,y){const F=FOES[k],hp=F.hp*(1+(level-1)*(F.boss?GROW.fort:GROW.hp));return{k,x,y,hp,max:hp,r:F.r,cd:A.rnd(.5,F.rate),hurt:0,aim:0,spin:Math.random()*6,warn:0,awake:false}}
    // blocked = a shot path from (x1,y1) to (x2,y2) passes through a rock
    function blocked(x1,y1,x2,y2){for(const r of rocks){const dx=x2-x1,dy=y2-y1,L=dx*dx+dy*dy||1,tt=A.clamp(((r.x-x1)*dx+(r.y-y1)*dy)/L,0,1),px=x1+dx*tt,py=y1+dy*tt;if(Math.hypot(r.x-px,r.y-py)<r.r)return true}return false}
    function fire(){const g=gun(),dl=lvOf(g.id,'dmg'),rl=lvOf(g.id,'rate'),sl=lvOf(g.id,'size');
      let tg=null,bd=420;for(const f of foes){const d=Math.hypot(f.x-P.x,f.y-P.y);if(d<bd){bd=d;tg=f}}
      if(tg)P.aim=Math.atan2(tg.y-P.y,tg.x-P.x);else{const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy)P.aim=Math.atan2(iy,ix)}
      P.face=Math.cos(P.aim)>=0?1:-1;
      const dmg=g.dmg*(1+.25*dl),sp=g.speed*(1+.15*sl),r=3.5*(1+.3*sl)*(g.boom?1.3:1);
      for(let i=0;i<g.shots;i++){let a=P.aim,ox=0,oy=0;
        if(g.par){const o=(i-(g.shots-1)/2)*10;ox=-Math.sin(a)*o;oy=Math.cos(a)*o}else if(g.shots>1)a+=(i-(g.shots-1)/2)*(g.spread/(g.shots-1))*2;
        shots.push({x:P.x+Math.cos(a)*14+ox,y:P.y-14+Math.sin(a)*14+oy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg,r,col:g.col,pierce:g.pierce||0,boom:g.boom||0,chain:g.chain||0,hit:new Set(),t:0})}
      P.cd=1/(g.rate*(1+.15*rl));A.sfx&&A.sfx('click')}
    function hurtFoe(f,d){if(f.dead)return;f.hp-=d;f.hurt=.12;f.awake=true;pop(f.x,f.y-f.r-10,Math.round(d)+'');if(f.hp<=0){f.dead=true;kills++;const F=FOES[f.k];A.puff(parts,f.x,f.y,F.boss?40:14,F.col,F.boss?240:150);booms.push({x:f.x,y:f.y,r:f.r*1.6,t:0});
        for(let i=0;i<F.coin;i++)coins.push({x:f.x+A.rnd(-16,16),y:f.y+A.rnd(-16,16),t:0,v:1});if(Math.random()<(F.boss?1:.12))coins.push({x:f.x,y:f.y+10,t:0,heart:true});
        if(F.boss){banner={txt:'Kraken fort destroyed!',t:1.8};A.sfx&&A.sfx('win')}}}
    function explode(x,y,R,d){booms.push({x,y,r:R,t:0});for(const f of foes)if(Math.hypot(f.x-x,f.y-y)<R+f.r)hurtFoe(f,d*.7)}
    function chainZap(f,d,n,seen){seen.add(f);let nx=null,bd=150;for(const o of foes)if(!o.dead&&!seen.has(o)){const dd=Math.hypot(o.x-f.x,o.y-f.y);if(dd<bd){bd=dd;nx=o}}
      if(nx&&n>0){zaps.push({x1:f.x,y1:f.y,x2:nx.x,y2:nx.y,t:0});hurtFoe(nx,d*.7);chainZap(nx,d,n-1,seen)}}
    function superBomb(){P.sup=0;booms.push({x:P.x,y:P.y,r:150,t:0,big:true});for(const f of foes)if(Math.hypot(f.x-P.x,f.y-P.y)<150+f.r)hurtFoe(f,70+level*10);
      eshots=eshots.filter(e=>Math.hypot(e.x-P.x,e.y-P.y)>220);A.sfx&&A.sfx('go');banner={txt:'Bubble bomb!',t:.8}}
    function finish(){if(done)return;done=true;B.best=Math.max(B.best||0,level);A.save();
      env.finish({score:level,big:'Level '+level,title:'Knocked out!',lines:[`Turrets blasted: ${kills}`,`Coins picked up: ${earned} gold (already in your gold)`,`Blaster: ${gun().name}`],gold:(level-1)*15+kills,delay:1200})}
    function rows(){const g=gun(),R=[{kind:'go',label:'Back to the battle',desc:'Your HP: '+Math.round(P.hp)+'/'+P.max}];
      for(const u of UPS){const lv=lvOf(g.id,u.id);R.push({kind:'up',u,lv,label:u.name+'  Lv '+lv+'/'+u.max,cost:lv>=u.max?null:upCost(g,u.id,lv),desc:u.desc})}
      for(const gg of GUNS){const own=B.own.includes(gg.id);R.push({kind:'gun',g:gg,own,label:gg.name+(B.eq===gg.id?' (using)':''),cost:own?null:gg.cost,desc:gg.desc})}return R}
    function buy(r){const S=A.S;
      if(r.kind==='go'){state='play';return}
      if(r.kind==='up'){if(r.cost==null)return;if(S.gold<r.cost){banner={txt:'Not enough gold',t:1};return}S.gold-=r.cost;const g=gun();B.lv[g.id]=B.lv[g.id]||{};B.lv[g.id][r.u.id]=r.lv+1;A.save();A.sfx&&A.sfx('coin');banner={txt:r.u.name+' up!',t:1};return}
      if(r.kind==='gun'){if(r.own){B.eq=r.g.id;A.save();banner={txt:'Using '+r.g.name,t:1};return}if(S.gold<r.cost){banner={txt:'Not enough gold',t:1};return}S.gold-=r.cost;B.own.push(r.g.id);B.eq=r.g.id;A.save();A.sfx&&A.sfx('win');banner={txt:'New blaster: '+r.g.name+'!',t:1.6}}}
    return{
      get dbg(){return{P,get foes(){return foes},get zones(){return zones},get rocks(){return rocks},get level(){return level},get state(){return state},set state(v){state=v},rows,buy,get sel(){return sel},set sel(v){sel=v},B,inZone}},
      update(dt){t+=dt;parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<.8);zaps=zaps.filter(z=>(z.t+=dt)<.2);booms=booms.filter(b=>(b.t+=dt)<.4);if(banner&&(banner.t-=dt)<=0)banner=null;
        const k=env.keys,pr=env.pressed(),edge=key=>k[key]&&!prev[key];
        const camF=()=>{cam.x=A.clamp(P.x-W/2,0,MW-W);cam.y=A.clamp(P.y-vh*.55,-TOP,MH-vh)};
        if(done){prev={...k};return}
        if(state==='intro'){stT-=dt;if(stT<=0)newLevel();camF();prev={...k};return}
        if(state==='shop'){shopT-=dt;const R=rows();P.hp=Math.min(P.max,P.hp+20*dt);if(shopT<=0){if(edge('down'))sel=(sel+1)%R.length;if(edge('up'))sel=(sel-1+R.length)%R.length;if(pr)buy(R[Math.min(sel,R.length-1)]);else if(edge('pet'))state='play'}prev={...k};return}
        if(state==='cleared'){stT-=dt;if(stT<=0)newLevel();camF();prev={...k};return}
        // move
        const ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0),l=Math.hypot(ix,iy)||1,sp=175*st.speed;
        let nx=A.clamp(P.x+ix/l*sp*dt,14,MW-14),ny=A.clamp(P.y+iy/l*sp*dt,20,MH-14);
        for(const r of rocks){const d=Math.hypot(nx-r.x,ny-r.y);if(d<r.r+10){nx=r.x+(nx-r.x)/d*(r.r+10);ny=r.y+(ny-r.y)/d*(r.r+10)}}
        for(const f of foes){const d=Math.hypot(nx-f.x,ny-f.y);if(d<f.r+12){nx=f.x+(nx-f.x)/d*(f.r+12);ny=f.y+(ny-f.y)/d*(f.r+12)}}
        P.x=nx;P.y=ny;if(ix)P.face=ix;P.cd-=dt;P.hurt=Math.max(0,P.hurt-dt);P.sup=Math.min(1,P.sup+dt/9);
        const safe=inZone(P.x,P.y);
        if(safe)P.hp=Math.min(P.max,P.hp+12*dt);
        if(k.jump&&P.cd<=0&&!safe)fire();
        if(edge('pet')){if(safe){state='shop';sel=0;shopT=.4}else if(P.sup>=1)superBomb()}
        // turrets stay put and blast at you when you're in range, not in a dome and not behind a rock
        for(const f of foes){const F=FOES[f.k];f.hurt=Math.max(0,f.hurt-dt);f.spin+=dt*1.6;const d=Math.hypot(P.x-f.x,P.y-f.y);
          f.aim=Math.atan2(P.y-14-f.y,P.x-f.x);
          const see=d<F.range&&!safe&&!blocked(f.x,f.y,P.x,P.y);if(see)f.awake=true;
          f.cd-=dt;if(F.aimT&&see&&f.cd<F.aimT)f.warn=1;else f.warn=0;
          if(f.cd<=0){f.cd=F.rate*A.rnd(.85,1.15)*(F.boss&&f.hp<f.max/2?.7:1);
            if(!(see||(F.spin&&d<F.range&&f.awake)||(F.boss&&d<F.range)))continue;
            const dm=F.dmg*(1+(level-1)*GROW.dmg),mk=(a,s)=>eshots.push({x:f.x+Math.cos(a)*f.r,y:f.y+Math.sin(a)*f.r,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,dmg:dm,col:F.col==='#f4f1e8'?'#ffd34a':'#ff5a5a'});
            if(F.spin){for(let i=0;i<4;i++)mk(f.spin+i*Math.PI/2,F.spd)}
            else if(F.boss){if(Math.random()<.5){for(let i=0;i<12;i++)mk(f.spin+i*Math.PI/6,F.spd)}else for(let i=-2;i<=2;i++)mk(f.aim+i*.16,F.spd*1.3)}
            else if(F.spread){for(let i=-1;i<=1;i++)mk(f.aim+i*.25,F.spd)}
            else mk(f.aim,F.spd)}}
        for(const s of shots){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(inRock(s.x,s.y)){s.dead=true;A.puff(parts,s.x,s.y,3,'#aaa',50);continue}
          for(const f of foes){if(f.dead||s.hit.has(f))continue;if(Math.hypot(f.x-s.x,f.y-s.y)<f.r+s.r){s.hit.add(f);hurtFoe(f,s.dmg);if(s.boom)explode(s.x,s.y,s.boom,s.dmg);if(s.chain)chainZap(f,s.dmg,s.chain,new Set());if(s.pierce-->0)continue;s.dead=true;break}}
          if(s.t>1.4)s.dead=true}
        shots=shots.filter(s=>!s.dead);foes=foes.filter(f=>!f.dead);
        for(const e of eshots){e.t+=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;
          if(inRock(e.x,e.y)||inZone(e.x,e.y)){e.dead=true;A.puff(parts,e.x,e.y,3,inZone(e.x,e.y)?'#9be7ff':'#aaa',50);continue}
          if(Math.hypot(e.x-P.x,e.y-(P.y-12))<12&&P.hurt<=0){e.dead=true;P.hp-=e.dmg;P.hurt=.45;A.puff(parts,P.x,P.y-12,8,'#ff5a5a',120);A.sfx&&A.sfx('hit')}if(e.t>3.5)e.dead=true}
        eshots=eshots.filter(e=>!e.dead);
        for(const c of coins){c.t+=dt;const d=Math.hypot(c.x-P.x,c.y-P.y),mag=70+st.magnet;if(d<mag){c.x+=(P.x-c.x)/d*320*dt;c.y+=(P.y-c.y)/d*320*dt}
          if(d<16){c.dead=true;if(c.heart){P.hp=Math.min(P.max,P.hp+25);pop(P.x,P.y-40,'+25 HP','#ff8fb1')}else{A.S.gold+=c.v;earned+=c.v}A.sfx&&A.sfx('coin')}}
        coins=coins.filter(c=>!c.dead);
        if(P.hp<=0){P.hp=0;finish();prev={...k};return}
        if(!foes.length){for(const c of coins)if(!c.heart){A.S.gold+=c.v;earned+=c.v}coins=[];A.S.gold+=20*level;earned+=20*level;A.save();B.best=Math.max(B.best||0,level+1);state='cleared';stT=2.2;banner={txt:'Level '+level+' cleared! +'+20*level+' gold',t:2.2};P.hp=P.max}
        camF();prev={...k}},
      hud(){return[['HP',String(Math.max(0,Math.round(P.hp)))],['level',String(level)],['turrets',String(foes.length)],['gold',String(A.S.gold)]]},
      draw(ctx){const tt=performance.now()/1000,cx=cam.x,cy=cam.y,safe=inZone(P.x,P.y);
        A.bgFill(ctx,'#e9cf98',W,vh);ctx.save();ctx.translate(-cx,-cy);
        // sea along the top and sides of the map
        ctx.fillStyle='#2a8a96';ctx.fillRect(-W,-vh,MW+2*W,vh);ctx.fillRect(-W,0,W,MH+vh);ctx.fillRect(MW,0,W,MH+vh);
        ctx.strokeStyle='#e9f6f4';ctx.lineWidth=3;ctx.beginPath();for(let x=0;x<=MW;x+=12)ctx.lineTo(x,Math.sin(x*.05+tt*1.5)*3);ctx.stroke();
        ctx.fillStyle='#d9bb8066';for(let i=0;i<260;i++){const x=(i*137)%MW,y=(i*211)%MH;if(x>cx-10&&x<cx+W+10&&y>cy-10&&y<cy+vh+10)ctx.fillRect(x,y,3,2)}
        for(const z of zones){const g=ctx.createRadialGradient(z.x,z.y,10,z.x,z.y,ZR);g.addColorStop(0,'#9be7ff10');g.addColorStop(1,'#9be7ff55');ctx.fillStyle=g;ctx.beginPath();ctx.arc(z.x,z.y,ZR,0,7);ctx.fill();
          ctx.strokeStyle='#9be7ff';ctx.lineWidth=3;ctx.setLineDash([10,6]);ctx.lineDashOffset=-tt*15;ctx.stroke();ctx.setLineDash([]);
          ctx.fillStyle='#8a6247';ctx.fillRect(z.x-24,z.y-30,48,18);ctx.fillStyle='#ff8fb1';ctx.beginPath();ctx.moveTo(z.x-30,z.y-30);ctx.lineTo(z.x,z.y-48);ctx.lineTo(z.x+30,z.y-30);ctx.fill();
          ctx.fillStyle='#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('SHOP',z.x,z.y-17);ctx.fillStyle='#0e2f3a99';ctx.fillText(z.camp?'Safe camp':'Safe zone',z.x,z.y+ZR-8)}
        for(const r of rocks){ctx.fillStyle='#0002';ctx.beginPath();ctx.ellipse(r.x,r.y+r.r*.5,r.r,r.r*.4,0,0,7);ctx.fill();ctx.fillStyle='#8a8a8a';ctx.beginPath();ctx.ellipse(r.x,r.y,r.r,r.r*.8,0,0,7);ctx.fill();ctx.fillStyle='#a8a8a8';ctx.beginPath();ctx.ellipse(r.x-r.r*.3,r.y-r.r*.3,r.r*.45,r.r*.3,0,0,7);ctx.fill()}
        for(const c of coins){const b=Math.sin(tt*6+c.x)*2;if(c.heart){ctx.fillStyle='#ff5a8a';ctx.beginPath();ctx.arc(c.x-3,c.y-3+b,4,0,7);ctx.arc(c.x+3,c.y-3+b,4,0,7);ctx.lineTo(c.x,c.y+5+b);ctx.fill()}else{ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.ellipse(c.x,c.y+b,5*Math.abs(Math.cos(tt*4+c.x))+1,5,0,0,7);ctx.fill()}}
        for(const f of foes){if(f.x<cx-60||f.x>cx+W+60||f.y<cy-60||f.y>cy+vh+60)continue;const F=FOES[f.k];ctx.save();ctx.translate(f.x,f.y);if(f.hurt>0)ctx.globalAlpha=.6;
          ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(0,f.r*.6,f.r*1.1,f.r*.4,0,0,7);ctx.fill();
          ctx.fillStyle='#5a4a3a';ctx.beginPath();ctx.arc(0,0,f.r+3,0,7);ctx.fill();
          if(F.boss){ctx.fillStyle=F.col;ctx.beginPath();ctx.arc(0,0,f.r,0,7);ctx.fill();ctx.strokeStyle='#6a3acf';ctx.lineWidth=6;for(let i=0;i<8;i++){const a=f.spin*.5+i*Math.PI/4;ctx.beginPath();ctx.moveTo(Math.cos(a)*f.r,Math.sin(a)*f.r);ctx.quadraticCurveTo(Math.cos(a+.3)*(f.r+18),Math.sin(a+.3)*(f.r+18),Math.cos(a)*(f.r+26),Math.sin(a)*(f.r+26));ctx.stroke()}
            ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-12,-8,8,0,7);ctx.arc(12,-8,8,0,7);ctx.fill();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(-12+Math.cos(f.aim)*3,-8+Math.sin(f.aim)*3,4,0,7);ctx.arc(12+Math.cos(f.aim)*3,-8+Math.sin(f.aim)*3,4,0,7);ctx.fill()}
          else{ctx.fillStyle=F.col;ctx.beginPath();ctx.arc(0,0,f.r,0,7);ctx.fill();ctx.fillStyle='#ffffff44';ctx.beginPath();ctx.arc(-f.r*.3,-f.r*.3,f.r*.4,0,7);ctx.fill();
            if(F.spin){for(let i=0;i<4;i++){const a=f.spin+i*Math.PI/2;ctx.fillStyle='#c46a8a';ctx.fillRect(Math.cos(a)*f.r-3,Math.sin(a)*f.r-3,6,6)}}
            else{ctx.save();ctx.rotate(f.aim);ctx.fillStyle='#3a4656';ctx.fillRect(4,-4,f.r+(F.aimT?10:4),8);if(F.spread){ctx.fillRect(4,-9,f.r,4);ctx.fillRect(4,5,f.r,4)}ctx.restore()}
            ctx.fillStyle=f.awake?'#ff3a3a':'#222';ctx.fillRect(-4,-3,3,3);ctx.fillRect(2,-3,3,3)}
          ctx.restore();
          if(f.warn){ctx.strokeStyle='#ff3a3a88';ctx.lineWidth=1.5;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(P.x,P.y-14);ctx.stroke();ctx.setLineDash([])}
          if(f.hp<f.max){ctx.fillStyle='#0008';ctx.fillRect(f.x-f.r,f.y-f.r-10,f.r*2,4);ctx.fillStyle=F.boss?'#c9a0ff':'#7fd3c6';ctx.fillRect(f.x-f.r,f.y-f.r-10,f.r*2*Math.max(0,f.hp/f.max),4)}}
        for(const e of eshots){ctx.fillStyle=e.col;ctx.beginPath();ctx.arc(e.x,e.y,4,0,7);ctx.fill();ctx.fillStyle='#fff8';ctx.beginPath();ctx.arc(e.x-1,e.y-1,1.5,0,7);ctx.fill()}
        const g=gun();ctx.save();ctx.translate(P.x,P.y);if(P.hurt>0&&Math.floor(P.hurt*20)%2)ctx.globalAlpha=.5;A.drawAvatar(ctx,env.look,P.face,0);ctx.restore();
        ctx.save();ctx.translate(P.x,P.y-14);ctx.rotate(P.aim);const big=g.id==='rocket'||g.id==='mega';ctx.fillStyle='#3a4656';ctx.fillRect(2,-3,16+(big?6:0),6);ctx.fillStyle=g.col;ctx.fillRect(14+(big?6:0),-2.5,4,5);if(g.par){ctx.fillStyle='#3a4656';ctx.fillRect(2,4,14,4)}ctx.restore();ctx.globalAlpha=1;
        if(safe){ctx.strokeStyle='#9be7ffaa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(P.x,P.y-14,22,0,7);ctx.stroke()}
        for(const s of shots){ctx.fillStyle=s.col+'55';ctx.beginPath();ctx.arc(s.x-s.vx*.015,s.y-s.vy*.015,s.r*1.4,0,7);ctx.fill();ctx.fillStyle=s.col;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.fill()}
        for(const z of zaps){ctx.strokeStyle='#e8d8ff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(z.x1,z.y1);for(let i=1;i<5;i++)ctx.lineTo(z.x1+(z.x2-z.x1)*i/5+A.rnd(-6,6),z.y1+(z.y2-z.y1)*i/5+A.rnd(-6,6));ctx.lineTo(z.x2,z.y2);ctx.stroke()}
        for(const b of booms){ctx.globalAlpha=1-b.t/.4;ctx.fillStyle=b.big?'#9be7ff55':'#ff9a3a66';ctx.beginPath();ctx.arc(b.x,b.y,b.r*(.4+b.t*1.5),0,7);ctx.fill();ctx.strokeStyle=b.big?'#fff':'#ffd34a';ctx.lineWidth=3;ctx.stroke()}ctx.globalAlpha=1;
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 14px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/.8);ctx.lineWidth=3;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*24);ctx.fillStyle=p.c||'#fff';ctx.fillText(p.txt,p.x,p.y-p.t*24)}ctx.globalAlpha=1;
        ctx.restore();
        // bars, tip and mini-map
        ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(8,8,120,10,5);ctx.fill();ctx.fillStyle='#ff5a8a';ctx.beginPath();ctx.roundRect(8,8,120*Math.max(0,P.hp/P.max),10,5);ctx.fill();
        ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(8,22,120,8,4);ctx.fill();ctx.fillStyle=P.sup>=1?`hsl(${tt*300%360},80%,65%)`:'#9be7ff';ctx.beginPath();ctx.roundRect(8,22,120*P.sup,8,4);ctx.fill();
        ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='left';ctx.fillStyle='#0e2f3a';ctx.fillText(g.name,8,42);
        if(safe&&state==='play'){ctx.textAlign='center';ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(W/2-110,vh-40,220,24,12);ctx.fill();ctx.fillStyle='#9be7ff';ctx.fillText('Safe zone: no blasting here. Super = shop',W/2,vh-23)}
        const mw=78,mh=mw*MH/MW,mx=W-mw-8,my=8;ctx.fillStyle='#0e2f3acc';ctx.fillRect(mx-2,my-2,mw+4,mh+4);ctx.fillStyle='#e9cf98';ctx.fillRect(mx,my,mw,mh);
        ctx.fillStyle='#9be7ff';for(const z of zones){ctx.beginPath();ctx.arc(mx+z.x/MW*mw,my+z.y/MH*mh,4,0,7);ctx.fill()}
        for(const f of foes){ctx.fillStyle=FOES[f.k].boss?'#8a5aff':'#e8402c';const s=FOES[f.k].boss?5:2.5;ctx.fillRect(mx+f.x/MW*mw-s/2,my+f.y/MH*mh-s/2,s,s)}
        ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(mx+P.x/MW*mw,my+P.y/MH*mh,3,0,7);ctx.fill();ctx.strokeStyle='#fff8';ctx.lineWidth=1;ctx.strokeRect(mx+cx/MW*mw,my+cy/MH*mh,W/MW*mw,vh/MH*mh);
        if(banner){ctx.textAlign='center';ctx.font='400 28px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(banner.txt,W/2,vh*.3);ctx.fillStyle='#ffc93c';ctx.fillText(banner.txt,W/2,vh*.3)}
        if(state==='shop'){const R=rows(),RH=Math.min(40,Math.floor((vh-120)/R.length)),y0=40;ctx.fillStyle='#0e2f3ae8';ctx.beginPath();ctx.roundRect(14,y0,W-28,Math.min(vh-y0-10,66+R.length*RH),14);ctx.fill();
          ctx.textAlign='center';ctx.font='400 24px "Lilita One",sans-serif';ctx.fillStyle='#ffc93c';ctx.fillText('Blaster shop',W/2,y0+28);ctx.font='800 11px Nunito,sans-serif';ctx.fillStyle='#bfe9ee';ctx.fillText('Up/Down · Fire to buy or equip · Super to leave · Gold: '+A.S.gold,W/2,y0+46);
          R.forEach((r,i)=>{const y=y0+56+i*RH,on=i===sel;ctx.fillStyle=on?'#ffc93c':'#ffffff14';ctx.beginPath();ctx.roundRect(24,y,W-48,RH-5,8);ctx.fill();
            ctx.textAlign='left';ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle=on?'#0e2f3a':'#fff';ctx.fillText((r.kind==='up'?'⬆ ':r.kind==='gun'?'✦ ':'▶ ')+r.label,34,y+(RH<36?13:15));
            ctx.font='600 10px Nunito,sans-serif';ctx.fillStyle=on?'#0e2f3acc':'#bfe9ee';ctx.fillText(r.desc||'',34,y+(RH<36?25:28));
            ctx.textAlign='right';ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle=on?'#0e2f3a':r.cost!=null&&A.S.gold<r.cost?'#ff9a7a':'#ffd34a';
            ctx.fillText(r.kind==='go'?'GO':r.kind==='up'?(r.cost==null?'MAX':r.cost+' gold'):r.own?(B.eq===r.g.id?'✓':'Equip'):r.cost+' gold',W-34,y+21)})}
        if(state==='intro'){ctx.textAlign='center';ctx.font='400 34px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText('Bubble Blaster',W/2,vh*.4);ctx.fillStyle='#9be7ff';ctx.fillText('Bubble Blaster',W/2,vh*.4)}
      }
    };
  }
});
})();
