// Bubble Blaster: top-down wave shooter. Hold Fire to blast (auto-aims at the nearest enemy), Super for a bubble bomb.
// Enemies drop coins (real gold). Between waves a shop lets you upgrade your blaster and buy stronger ones; saved in S.blast.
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
const FOES={
  crab:{hp:20,sp:55,r:13,dmg:8,coin:1,col:'#d9563c'},
  gull:{hp:14,sp:120,r:11,dmg:6,coin:1,col:'#f4f1e8'},
  jelly:{hp:34,sp:35,r:14,dmg:10,coin:2,col:'#ff9ad5',split:true},
  robo:{hp:45,sp:40,r:15,dmg:8,coin:3,col:'#9aa7b4',shoot:true},
  mini:{hp:10,sp:70,r:8,dmg:4,coin:0,col:'#ff9ad5'},
  boss:{hp:520,sp:30,r:42,dmg:16,coin:40,col:'#8a5aff',shoot:true,boss:true}};
function save(){const S=A.S;S.blast=S.blast||{own:['pea'],eq:'pea',lv:{},best:0};return S.blast}
A.register({
  id:'blaster',name:'Bubble Blaster',tag:'Blast waves of robot crabs and bosses. Upgrade your blaster and buy stronger ones!',
  blurb:'Wave after wave of crabs, gulls, jellyfish and robot crabs attack the beach. Hold Fire to blast them (it aims for you). Grab the coins they drop, then visit the shop between waves to power up your blaster or buy a stronger one: twin, spread, laser, rockets, lightning and the Mega Cannon. Every 5th wave a giant boss shows up.',
  how:['Move with the arrow keys or WASD','Hold Fire (Space) to blast: it aims at the nearest enemy','Super (X) fires a big bubble bomb (it recharges)','Coins go straight to your gold','Between waves: Up/Down to choose, Fire to buy or equip','Your blasters and upgrades are saved'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Fire',petLabel:'Super',topdown:true,fmt:s=>'wave '+s,
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);c.fillStyle='#2a8a96';c.fillRect(0,0,w,14);
    c.fillStyle='#9be7ff';for(const [x,y] of [[60,40],[74,32],[88,24]]){c.beginPath();c.arc(x,y,4,0,7);c.fill()}
    c.fillStyle='#9aa7b4';c.beginPath();c.ellipse(100,22,12,8,0,0,7);c.fill();c.fillStyle='#ff5a5a';c.fillRect(96,18,3,3);c.fillRect(102,18,3,3);
    c.save();c.translate(44,74);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.fillStyle='#555';c.fillRect(50,52,14,5)},
  create(env){
    const st=env.stats,B=save(),vh=env.viewH,top=40,bot=vh-14;
    const gun=()=>GUNS.find(g=>g.id===B.eq)||GUNS[0],lvOf=(g,u)=>((B.lv[g]||{})[u])||0;
    const P={x:W/2,y:(top+bot)/2,hp:100+st.hearts*25,max:100+st.hearts*25,face:1,cd:0,hurt:0,sup:0,aim:-Math.PI/2};
    let shopT=0,foes=[],shots=[],eshots=[],coins=[],parts=[],pops=[],zaps=[],booms=[],wave=0,state='intro',stT=1.5,toSpawn=[],spT=0,done=false,kills=0,earned=0,sel=0,prev={},banner=null,t=0;
    function pop(x,y,txt,c){pops.push({x,y,t:0,txt,c})}
    function nextWave(){wave++;state='wave';const boss=wave%5===0,n=boss?3+wave:6+wave*3;toSpawn=[];
      const kinds=['crab','crab','gull'];if(wave>=2)kinds.push('jelly');if(wave>=3)kinds.push('robo','gull');if(wave>=6)kinds.push('robo','jelly');
      for(let i=0;i<n;i++)toSpawn.push(kinds[Math.floor(Math.random()*kinds.length)]);if(boss)toSpawn.push('boss');
      spT=.5;banner={txt:boss?'Wave '+wave+': BOSS!':'Wave '+wave,t:1.6}}
    function spawn(k){const F=FOES[k],side=Math.floor(Math.random()*4),hpK=1+(wave-1)*(F.boss?.1:.18);let x,y;
      if(side===0){x=A.rnd(20,W-20);y=top+10}else if(side===1){x=A.rnd(20,W-20);y=bot}else if(side===2){x=10;y=A.rnd(top+20,bot-20)}else{x=W-10;y=A.rnd(top+20,bot-20)}
      if(F.boss){x=W/2;y=top+40}
      foes.push({k,x,y,hp:F.hp*hpK,max:F.hp*hpK,sp:F.sp*(1+wave*.02),r:F.r,face:1,hurt:0,cd:A.rnd(1,2.5),ph:Math.random()*6})}
    function fire(){const g=gun(),dl=lvOf(g.id,'dmg'),rl=lvOf(g.id,'rate'),sl=lvOf(g.id,'size');
      let tg=null,bd=1e9;for(const f of foes){const d=Math.hypot(f.x-P.x,f.y-P.y);if(d<bd){bd=d;tg=f}}
      if(tg)P.aim=Math.atan2(tg.y-P.y,tg.x-P.x);else{const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy)P.aim=Math.atan2(iy,ix)}
      P.face=Math.cos(P.aim)>=0?1:-1;
      const dmg=g.dmg*(1+.25*dl),sp=g.speed*(1+.15*sl),r=3.5*(1+.3*sl)*(g.boom?1.3:1);
      for(let i=0;i<g.shots;i++){let a=P.aim,ox=0,oy=0;
        if(g.par){const o=(i-(g.shots-1)/2)*10;ox=-Math.sin(a)*o;oy=Math.cos(a)*o}else if(g.shots>1)a+=(i-(g.shots-1)/2)*(g.spread/(g.shots-1))*2;
        shots.push({x:P.x+Math.cos(a)*14+ox,y:P.y-14+Math.sin(a)*14+oy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg,r,col:g.col,pierce:g.pierce||0,boom:g.boom||0,chain:g.chain||0,hit:new Set(),t:0})}
      P.cd=1/(g.rate*(1+.15*rl));A.sfx&&A.sfx('click')}
    function hurtFoe(f,d,x,y){if(f.dead)return;f.hp-=d;f.hurt=.12;pop(f.x,f.y-f.r-10,Math.round(d)+'');if(f.hp<=0){f.dead=true;kills++;const F=FOES[f.k];A.puff(parts,f.x,f.y,F.boss?40:12,F.col,F.boss?240:140);
        for(let i=0;i<F.coin;i++)coins.push({x:f.x+A.rnd(-14,14),y:f.y+A.rnd(-14,14),t:0,v:1});
        if(Math.random()<(F.boss?1:.05))coins.push({x:f.x,y:f.y,t:0,heart:true});
        if(F.split)for(let i=0;i<2;i++){spawnMini(f.x+(i?10:-10),f.y)}
        if(F.boss){banner={txt:'Boss beaten!',t:1.6};A.sfx&&A.sfx('win')}}}
    function spawnMini(x,y){const F=FOES.mini;foes.push({k:'mini',x,y,hp:F.hp*(1+(wave-1)*.18),max:F.hp,sp:F.sp,r:F.r,face:1,hurt:0,cd:9,ph:0})}
    function explode(x,y,R,d){booms.push({x,y,r:R,t:0});for(const f of foes)if(Math.hypot(f.x-x,f.y-y)<R+f.r)hurtFoe(f,d*.7,x,y)}
    function chainZap(f,d,n,seen){seen.add(f);let nx=null,bd=130;for(const o of foes)if(!o.dead&&!seen.has(o)){const dd=Math.hypot(o.x-f.x,o.y-f.y);if(dd<bd){bd=dd;nx=o}}
      if(nx&&n>0){zaps.push({x1:f.x,y1:f.y,x2:nx.x,y2:nx.y,t:0});hurtFoe(nx,d*.7,nx.x,nx.y);chainZap(nx,d,n-1,seen)}}
    function superBomb(){P.sup=0;booms.push({x:P.x,y:P.y,r:140,t:0,big:true});for(const f of foes){const d=Math.hypot(f.x-P.x,f.y-P.y);if(d<140+f.r){hurtFoe(f,60+wave*6,f.x,f.y);if(!f.dead&&!FOES[f.k].boss){f.x+=(f.x-P.x)/(d||1)*40;f.y+=(f.y-P.y)/(d||1)*40}}}
      eshots=[];A.sfx&&A.sfx('go');banner={txt:'Bubble bomb!',t:.8}}
    function finish(){if(done)return;done=true;B.best=Math.max(B.best||0,wave);A.save();
      env.finish({score:wave,big:'Wave '+wave,title:'Knocked out!',lines:[`Enemies blasted: ${kills}`,`Coins picked up: ${earned} gold (already in your gold)`,`Blaster: ${gun().name}`],gold:wave*6,delay:1200})}
    // shop rows: 0 = next wave, then upgrades for your blaster, then every blaster
    function rows(){const g=gun(),R=[{kind:'go',label:'Start wave '+(wave+1)}];
      for(const u of UPS){const lv=lvOf(g.id,u.id);R.push({kind:'up',u,lv,label:u.name+'  Lv '+lv+'/'+u.max,cost:lv>=u.max?null:upCost(g,u.id,lv),desc:u.desc})}
      for(const gg of GUNS){const own=B.own.includes(gg.id);R.push({kind:'gun',g:gg,own,label:gg.name+(B.eq===gg.id?' (using)':''),cost:own?null:gg.cost,desc:gg.desc})}return R}
    function buy(r){const S=A.S;
      if(r.kind==='go'){nextWave();return}
      if(r.kind==='up'){if(r.cost==null)return;if(S.gold<r.cost){pop(W/2,vh*.5,'Not enough gold','#ff9a7a');return}S.gold-=r.cost;const g=gun();B.lv[g.id]=B.lv[g.id]||{};B.lv[g.id][r.u.id]=r.lv+1;A.save();A.sfx&&A.sfx('coin');pop(W/2,vh*.5,r.u.name+' up!','#9bffb0');return}
      if(r.kind==='gun'){if(r.own){B.eq=r.g.id;A.save();pop(W/2,vh*.5,'Equipped '+r.g.name,'#9be7ff');return}if(S.gold<r.cost){pop(W/2,vh*.5,'Not enough gold','#ff9a7a');return}S.gold-=r.cost;B.own.push(r.g.id);B.eq=r.g.id;A.save();A.sfx&&A.sfx('win');banner={txt:'New blaster: '+r.g.name+'!',t:1.6}}}
    return{
      get dbg(){return{P,get foes(){return foes},get wave(){return wave},get state(){return state},rows,buy,get sel(){return sel},set sel(v){sel=v},B}},
      update(dt){t+=dt;parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<.8);zaps=zaps.filter(z=>(z.t+=dt)<.2);booms=booms.filter(b=>(b.t+=dt)<.4);if(banner&&(banner.t-=dt)<=0)banner=null;
        const k=env.keys,pr=env.pressed(),edge=key=>k[key]&&!prev[key];
        if(done){prev={...k};return}
        if(state==='intro'){stT-=dt;if(stT<=0)state='shop';prev={...k};return}
        if(state==='shop'){const R=rows(),RH=Math.min(40,Math.floor((vh-top-120)/R.length));if(edge('down'))sel=(sel+1)%R.length;if(edge('up'))sel=(sel-1+R.length)%R.length;if(pr||edge('pet'))buy(R[Math.min(sel,R.length-1)]);prev={...k};return}
        // play
        const ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0),l=Math.hypot(ix,iy)||1,sp=170*st.speed;
        P.x=A.clamp(P.x+ix/l*sp*dt,12,W-12);P.y=A.clamp(P.y+iy/l*sp*dt,top+24,bot);P.cd-=dt;P.hurt=Math.max(0,P.hurt-dt);P.sup=Math.min(1,P.sup+dt/8);
        if(ix)P.face=ix;
        if(k.jump&&P.cd<=0)fire();
        if(edge('pet')&&P.sup>=1)superBomb();
        spT-=dt;if(toSpawn.length&&spT<=0){spawn(toSpawn.shift());spT=Math.max(.25,1-wave*.05)*A.rnd(.6,1.3)}
        for(const f of foes){const F=FOES[f.k];f.hurt=Math.max(0,f.hurt-dt);f.ph+=dt;let dx=P.x-f.x,dy=P.y-f.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
          if(f.k==='gull'){dx+=Math.cos(f.ph*3)*.6;dy+=Math.sin(f.ph*3)*.6}
          if(F.shoot&&d<200&&!F.boss){dx*=-.3;dy*=-.3}
          f.x+=dx*f.sp*dt;f.y+=dy*f.sp*dt;f.face=dx>0?1:-1;f.x=A.clamp(f.x,8,W-8);f.y=A.clamp(f.y,top+8,bot);
          if(F.shoot){f.cd-=dt;if(f.cd<=0){f.cd=F.boss?1.4:A.rnd(1.8,2.8);const a=Math.atan2(P.y-f.y,P.x-f.x),n=F.boss?(wave>=10?7:5):1;for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*.22;eshots.push({x:f.x,y:f.y,vx:Math.cos(aa)*(F.boss?140:170),vy:Math.sin(aa)*(F.boss?140:170),t:0,dmg:F.boss?10:7})}
            if(F.boss&&Math.random()<.3)for(let i=0;i<2;i++)spawn('crab')}}
          if(d<f.r+12&&P.hurt<=0){P.hp-=F.dmg;P.hurt=.6;A.puff(parts,P.x,P.y-12,10,'#ff5a5a',140);A.sfx&&A.sfx('hit');if(!F.boss){f.x-=dx*30;f.y-=dy*30}}}
        for(const s of shots){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
          for(const f of foes){if(f.dead||s.hit.has(f))continue;if(Math.hypot(f.x-s.x,f.y-s.y)<f.r+s.r){s.hit.add(f);hurtFoe(f,s.dmg,s.x,s.y);if(s.boom)explode(s.x,s.y,s.boom,s.dmg);if(s.chain)chainZap(f,s.dmg,s.chain,new Set());if(s.pierce-->0)continue;s.dead=true;break}}
          if(s.x<-20||s.x>W+20||s.y<top-20||s.y>vh+20)s.dead=true}
        shots=shots.filter(s=>!s.dead);foes=foes.filter(f=>!f.dead);
        for(const e of eshots){e.t+=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;if(Math.hypot(e.x-P.x,e.y-(P.y-12))<12&&P.hurt<=0){e.dead=true;P.hp-=e.dmg;P.hurt=.5;A.puff(parts,P.x,P.y-12,8,'#ff5a5a',120)}if(e.t>4)e.dead=true}
        eshots=eshots.filter(e=>!e.dead);
        for(const c of coins){c.t+=dt;const d=Math.hypot(c.x-P.x,c.y-P.y),mag=60+st.magnet;if(d<mag){c.x+=(P.x-c.x)/d*300*dt;c.y+=(P.y-c.y)/d*300*dt}
          if(d<16){c.dead=true;if(c.heart){P.hp=Math.min(P.max,P.hp+25);pop(P.x,P.y-40,'+25 HP','#ff8fb1')}else{A.S.gold+=c.v;earned+=c.v}A.sfx&&A.sfx('coin')}if(c.t>12)c.dead=true}
        coins=coins.filter(c=>!c.dead);
        if(P.hp<=0){P.hp=0;finish();prev={...k};return}
        if(!toSpawn.length&&!foes.length){// wave cleared: collect coins, then shop
          for(const c of coins){if(!c.heart){A.S.gold+=c.v;earned+=c.v}}coins=[];A.save();B.best=Math.max(B.best||0,wave);state='shop';shopT=.9;sel=0;eshots=[];banner={txt:'Wave '+wave+' cleared!',t:1.6};P.hp=Math.min(P.max,P.hp+15)}
        prev={...k}},
      hud(){return[['HP',String(Math.max(0,Math.round(P.hp)))],['wave',String(wave)],['gold',String(A.S.gold)]]},
      draw(ctx){const tt=performance.now()/1000;
        A.bgFill(ctx,'#e9cf98',W,vh);ctx.fillStyle='#2a8a96';ctx.fillRect(0,0,W,top);ctx.fillStyle='#e9f6f4';ctx.beginPath();ctx.moveTo(0,top-4);for(let x=0;x<=W;x+=10)ctx.lineTo(x,top+Math.sin(x*.05+tt*1.5)*3);ctx.lineTo(W,top-8);ctx.lineTo(0,top-8);ctx.fill();
        ctx.fillStyle='#d9bb8066';for(let i=0;i<50;i++)ctx.fillRect((i*71)%W,top+(i*53)%(bot-top),3,2);
        for(const c of coins){const b=Math.sin(tt*6+c.x)*2;if(c.heart){ctx.fillStyle='#ff5a8a';ctx.beginPath();ctx.arc(c.x-3,c.y-3+b,4,0,7);ctx.arc(c.x+3,c.y-3+b,4,0,7);ctx.lineTo(c.x,c.y+5+b);ctx.fill()}else{ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.ellipse(c.x,c.y+b,5*Math.abs(Math.cos(tt*4+c.x))+1,5,0,0,7);ctx.fill()}}
        for(const f of foes){const F=FOES[f.k];ctx.save();ctx.translate(f.x,f.y);if(f.hurt>0)ctx.globalAlpha=.6;ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(0,f.r*.7,f.r,f.r*.35,0,0,7);ctx.fill();
          if(f.k==='crab'||f.k==='robo'||f.k==='boss'){const s=f.r/13;ctx.scale(s,s);ctx.strokeStyle=f.k==='crab'?'#b8402c':'#6a7480';ctx.lineWidth=2;const kk=Math.sin(tt*16)*2;for(const sd of[-1,1])for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(sd*6,i*2-1);ctx.lineTo(sd*12,i*3+2+(i%2?kk:-kk));ctx.stroke()}
            ctx.fillStyle=f.k==='boss'?F.col:f.k==='robo'?'#9aa7b4':'#d9563c';ctx.beginPath();ctx.ellipse(0,0,10,7,0,0,7);ctx.fill();for(const sd of[-1,1]){ctx.beginPath();ctx.arc(sd*13,-6,4,0,7);ctx.fill()}
            ctx.fillStyle=f.k==='crab'?'#fff':'#ff5a5a';ctx.fillRect(-4,-8,3,3);ctx.fillRect(2,-8,3,3);if(f.k!=='crab'){ctx.fillStyle='#ffd34a';ctx.fillRect(-1,-13,2,5)}}
          else if(f.k==='gull'){const fl=Math.sin(tt*12)*5;ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(0,0,10,6,0,0,7);ctx.fill();ctx.strokeStyle='#f4f1e8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-11,-4-fl);ctx.lineTo(0,-2);ctx.lineTo(11,-4-fl);ctx.stroke();ctx.fillStyle='#ffb02a';ctx.fillRect(f.face*8,-1,f.face*6,3)}
          else{ctx.fillStyle=F.col+'dd';ctx.beginPath();ctx.arc(0,0,f.r,Math.PI,0);ctx.fill();ctx.strokeStyle=F.col;ctx.lineWidth=1.5;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*f.r/3,0);ctx.lineTo(i*f.r/3+Math.sin(tt*6+i)*3,f.r);ctx.stroke()}}
          ctx.restore();if(f.hp<f.max){ctx.fillStyle='#0008';ctx.fillRect(f.x-f.r,f.y-f.r-8,f.r*2,4);ctx.fillStyle=FOES[f.k].boss?'#c9a0ff':'#7fd3c6';ctx.fillRect(f.x-f.r,f.y-f.r-8,f.r*2*Math.max(0,f.hp/f.max),4)}}
        for(const e of eshots){ctx.fillStyle='#ff5a5a';ctx.beginPath();ctx.arc(e.x,e.y,4,0,7);ctx.fill();ctx.fillStyle='#fff8';ctx.beginPath();ctx.arc(e.x-1,e.y-1,1.5,0,7);ctx.fill()}
        // you and your blaster
        const g=gun();ctx.save();ctx.translate(P.x,P.y);if(P.hurt>0&&Math.floor(P.hurt*20)%2)ctx.globalAlpha=.5;A.drawAvatar(ctx,env.look,P.face,0);ctx.restore();
        ctx.save();ctx.translate(P.x,P.y-14);ctx.rotate(P.aim);ctx.fillStyle='#3a4656';ctx.fillRect(2,-3,16+(g.id==='rocket'||g.id==='mega'?6:0),6);ctx.fillStyle=g.col;ctx.fillRect(14+(g.id==='rocket'||g.id==='mega'?6:0),-2.5,4,5);if(g.par){ctx.fillStyle='#3a4656';ctx.fillRect(2,4,14,4)}ctx.restore();ctx.globalAlpha=1;
        for(const s of shots){ctx.fillStyle=s.col+'55';ctx.beginPath();ctx.arc(s.x-s.vx*.015,s.y-s.vy*.015,s.r*1.4,0,7);ctx.fill();ctx.fillStyle=s.col;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.fill();ctx.fillStyle='#fffa';ctx.beginPath();ctx.arc(s.x-s.r*.3,s.y-s.r*.3,s.r*.35,0,7);ctx.fill()}
        for(const z of zaps){ctx.strokeStyle='#e8d8ff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(z.x1,z.y1);for(let i=1;i<5;i++)ctx.lineTo(z.x1+(z.x2-z.x1)*i/5+A.rnd(-6,6),z.y1+(z.y2-z.y1)*i/5+A.rnd(-6,6));ctx.lineTo(z.x2,z.y2);ctx.stroke()}
        for(const b of booms){ctx.globalAlpha=1-b.t/.4;ctx.fillStyle=b.big?'#9be7ff55':'#ff9a3a66';ctx.beginPath();ctx.arc(b.x,b.y,b.r*(.4+b.t*1.5),0,7);ctx.fill();ctx.strokeStyle=b.big?'#fff':'#ffd34a';ctx.lineWidth=3;ctx.stroke()}ctx.globalAlpha=1;
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 14px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/.8);ctx.lineWidth=3;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*24);ctx.fillStyle=p.c||'#fff';ctx.fillText(p.txt,p.x,p.y-p.t*24)}ctx.globalAlpha=1;
        // HP and super bars
        ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(8,top+6,120,10,5);ctx.fill();ctx.fillStyle='#ff5a8a';ctx.beginPath();ctx.roundRect(8,top+6,120*Math.max(0,P.hp/P.max),10,5);ctx.fill();
        ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(8,top+20,120,8,4);ctx.fill();ctx.fillStyle=P.sup>=1?`hsl(${tt*300%360},80%,65%)`:'#9be7ff';ctx.beginPath();ctx.roundRect(8,top+20,120*P.sup,8,4);ctx.fill();
        ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='left';ctx.fillStyle='#0e2f3a';ctx.fillText(P.sup>=1?'SUPER ready (X)':'super',132,top+27);ctx.fillText(g.name,132,top+15);
        if(banner){ctx.textAlign='center';ctx.font='400 30px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(banner.txt,W/2,vh*.3);ctx.fillStyle='#ffc93c';ctx.fillText(banner.txt,W/2,vh*.3)}
        if(state==='shop'){const R=rows(),RH=Math.min(40,Math.floor((vh-top-120)/R.length));ctx.fillStyle='#0e2f3ae8';ctx.beginPath();ctx.roundRect(14,top+40,W-28,Math.min(vh-top-50,66+R.length*RH),14);ctx.fill();
          ctx.textAlign='center';ctx.font='400 24px "Lilita One",sans-serif';ctx.fillStyle='#ffc93c';ctx.fillText('Blaster shop',W/2,top+68);ctx.font='800 11px Nunito,sans-serif';ctx.fillStyle='#bfe9ee';ctx.fillText('Up/Down to choose · Fire to buy or equip · Gold: '+A.S.gold,W/2,top+86);
          R.forEach((r,i)=>{const y=top+96+i*RH,on=i===sel;ctx.fillStyle=on?'#ffc93c':'#ffffff14';ctx.beginPath();ctx.roundRect(24,y,W-48,RH-5,8);ctx.fill();
            ctx.textAlign='left';ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle=on?'#0e2f3a':'#fff';ctx.fillText((r.kind==='up'?'⬆ ':r.kind==='gun'?'✦ ':'▶ ')+r.label,34,y+(RH<36?13:15));
            ctx.font='600 10px Nunito,sans-serif';ctx.fillStyle=on?'#0e2f3acc':'#bfe9ee';ctx.fillText(r.desc||(r.kind==='go'?'Your HP: '+Math.round(P.hp)+'/'+P.max:''),34,y+28);
            ctx.textAlign='right';ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle=on?'#0e2f3a':r.cost!=null&&A.S.gold<r.cost?'#ff9a7a':'#ffd34a';
            ctx.fillText(r.kind==='go'?'GO':r.kind==='up'?(r.cost==null?'MAX':r.cost+' gold'):r.own?(B.eq===r.g.id?'✓':'Equip'):r.cost+' gold',W-34,y+21)})}
        if(state==='intro'){ctx.textAlign='center';ctx.font='400 34px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText('Bubble Blaster',W/2,vh*.4);ctx.fillStyle='#9be7ff';ctx.fillText('Bubble Blaster',W/2,vh*.4)}
      }
    };
  }
});
})();
