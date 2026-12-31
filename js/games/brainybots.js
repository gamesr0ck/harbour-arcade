// Brainy Bots: an original learning game in the style of Boddle. Your own customizable bot has a home menu with
// game modes that all run on questions: Quiz Mode (16-level world map), Pet Battles vs Baddies, Coin Catch (arcade),
// and Bot Racers (vs CPU bots). Right answers earn Knowledge Points (rank) and bot coins for the Bot Shop.
// Daily Bot Pass quests give bonus coins. Everything is saved in S.bots.
(()=>{
const A=Arcade,W=A.W;
const WORLDS=[['Candy Hills','#ffd6ea','#f39bc4','#c25a8a'],['Robo Factory','#d6e2ee','#9fb4c8','#5a6e84'],['Crystal Caves','#d8d0ff','#a49af0','#5a4aa8'],['Cloud Kingdom','#e8f6ff','#b8dcf4','#6a9ac8']];
const N=16,BOSSES=['Gumdrop Giant','Mega Wrench','Crystal Golem','Thunder Cloud'],OBS=['block','spikes','gap','saw'];
const PARTS={
  color:[['#5bc0eb','Sky',0],['#ff9a3c','Orange',0],['#7ee08a','Lime',25],['#ff6fa8','Pink',25],['#b48cff','Grape',40],['#ffd34a','Gold',60],['#4a4f73','Midnight',60],['#e8e8f0','Chrome',90]],
  eyes:[['round','Round eyes',0],['happy','Happy eyes',30],['visor','Cool visor',60],['star','Star eyes',90],['heart','Heart eyes',120]],
  top:[['antenna','Antenna',0],['bolt','Lightning bolt',40],['prop','Propeller',80],['crown','Crown',150],['halo','Halo',200]],
  base:[['wheels','Wheels',0],['legs','Robo legs',50],['hover','Hover pad',120],['rocket','Rocket boots',180]]};
const BADDIES=[['Grumble Gremlin','#7a9a3a'],['Glitch Goo','#3ac0a0'],['Fuzz Bug','#c08a3a'],['Rust Rex','#a0522d'],['Mega Baddie','#5a2a6a']];
const HOUSE=[['sofa','🛋️','Comfy sofa',30],['plant','🪴','Plant',20],['lamp','💡','Lamp',25],['teddy','🧸','Teddy bear',35],['paint','🖼️','Painting',40],['tv','📺','TV',60],['guitar','🎸','Guitar',70],['tank','🐠','Fish tank',80],['game','🎮','Game console',100],['rocket','🚀','Rocket model',120],['cup','🏆','Big trophy',150],['buddy','🤖','Robot buddy',200]];
const HSPOT=[[.2,.78],[.08,.62],[.9,.6],[.35,.8],[.5,.3],[.55,.66],[.78,.78],[.22,.5],[.65,.78],[.85,.36],[.15,.3],[.45,.78]];
const RANKS=['Rookie','Thinker','Brainiac','Genius','Mastermind','Legend'];
const MODES=[['quiz','📚','Quiz Mode','Play levels on the world map'],['battle','🐾','Pet Battles','Power up your pet to beat Baddies'],['arcade','🪙','Coin Catch','Catch coins, answer for power-ups'],['race','🏁','Bot Racers','Right answers boost your racer'],['shop','🛒','Bot Shop','Spend bot coins on parts'],['pass','🎟️','Bot Pass','Daily quests for bonus coins'],['house','🏠','Bot House','Decorate your home with coins']];
const DOORC=['#7fb8ff','#ffb84a','#b08aff','#ff8a8a','#7ee0a0','#ffd34a','#ff9ac8'];
A.TROPHIES.push({id:'brainybots',name:'Bot boss',desc:'Beat the Thunder Cloud in Brainy Bots',gold:150,test:e=>e.game==='brainybots'&&e.cleared});
// draw your bot (y=0 is the floor)
const drawBot=(ctx,L,t,moving)=>{const c=L.color||'#5bc0eb',dk=A.shade(c,-.3),b=moving?Math.abs(Math.sin(t*12))*1.5:Math.sin(t*3)*.8;ctx.save();
  ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(0,0,13,3.5,0,0,7);ctx.fill();
  if(L.base==='legs'){ctx.fillStyle='#8a95a3';const s=moving?Math.sin(t*14)*3:0;ctx.fillRect(-7+s,-9,4,9);ctx.fillRect(3-s,-9,4,9);ctx.fillStyle=dk;ctx.fillRect(-9+s,-2,7,2);ctx.fillRect(2-s,-2,7,2)}
  else if(L.base==='hover'){ctx.fillStyle='#7fd3ff';ctx.globalAlpha=.5+.3*Math.sin(t*8);ctx.beginPath();ctx.ellipse(0,-3,11,3,0,0,7);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#5a6e84';ctx.fillRect(-9,-9,18,4)}
  else if(L.base==='rocket'){ctx.fillStyle='#ff7a1a';for(const x of[-5,5]){ctx.beginPath();ctx.moveTo(x-3,-6);ctx.lineTo(x,-6+6+Math.sin(t*20+x)*2);ctx.lineTo(x+3,-6);ctx.fill()}ctx.fillStyle='#5a6e84';ctx.fillRect(-9,-10,6,5);ctx.fillRect(3,-10,6,5)}
  else{ctx.fillStyle='#2a3a4a';for(const x of[-6,6]){ctx.beginPath();ctx.arc(x,-4,4,0,7);ctx.fill()}ctx.fillStyle='#9aa7b4';for(const x of[-6,6]){ctx.beginPath();ctx.arc(x,-4,1.5,0,7);ctx.fill()}}
  const by=-9-b-(L.base==='hover'?3:L.base==='rocket'?2:0);
  ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(-11,by-22,22,22,7);ctx.fill();ctx.fillStyle=A.shade(c,.3);ctx.beginPath();ctx.roundRect(-9,by-21,8,4,2);ctx.fill();ctx.strokeStyle=dk;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(-11,by-22,22,22,7);ctx.stroke();
  ctx.fillStyle='#14303a';ctx.beginPath();ctx.roundRect(-8,by-18,16,10,4);ctx.fill();const ey=by-13,e=L.eyes||'round',blink=Math.sin(t*1.7)>.97;ctx.fillStyle='#7fffd4';ctx.strokeStyle='#7fffd4';ctx.lineWidth=1.4;
  if(blink)ctx.fillRect(-5,ey,10,1);
  else if(e==='happy'){for(const x of[-3,3]){ctx.beginPath();ctx.arc(x,ey+1,2,Math.PI,0);ctx.stroke()}}
  else if(e==='visor'){ctx.fillStyle='#ff4d6d';ctx.fillRect(-6,ey-1.5,12,3);ctx.fillStyle='#fff';ctx.fillRect(-6+((t*8)%10),ey-1.5,2,3)}
  else if(e==='star'){ctx.fillStyle='#ffd34a';for(const x of[-3,3]){ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?1:2.4;ctx.lineTo(x+Math.cos(a)*r,ey+Math.sin(a)*r)}ctx.fill()}}
  else if(e==='heart'){ctx.fillStyle='#ff6fa8';for(const x of[-3,3]){ctx.beginPath();ctx.arc(x-.9,ey-.5,1.1,0,7);ctx.arc(x+.9,ey-.5,1.1,0,7);ctx.moveTo(x-2,ey);ctx.lineTo(x,ey+2.2);ctx.lineTo(x+2,ey);ctx.fill()}}
  else{for(const x of[-3,3]){ctx.beginPath();ctx.arc(x,ey,1.8,0,7);ctx.fill()}}
  const ty=by-22,tp=L.top||'antenna';
  if(tp==='antenna'){ctx.strokeStyle=dk;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,ty);ctx.lineTo(0,ty-7);ctx.stroke();ctx.fillStyle=Math.sin(t*4)>0?'#ff4d6d':'#ffd34a';ctx.beginPath();ctx.arc(0,ty-8,2.2,0,7);ctx.fill()}
  else if(tp==='bolt'){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.moveTo(2,ty-12);ctx.lineTo(-3,ty-4);ctx.lineTo(0,ty-4);ctx.lineTo(-2,ty+1);ctx.lineTo(4,ty-7);ctx.lineTo(1,ty-7);ctx.closePath();ctx.fill()}
  else if(tp==='prop'){ctx.fillStyle=dk;ctx.fillRect(-1,ty-5,2,5);ctx.fillStyle='#ff6fa8';const w=Math.cos(t*20)*9;ctx.fillRect(-Math.abs(w),ty-7,Math.abs(w)*2,2)}
  else if(tp==='crown'){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.moveTo(-7,ty+1);ctx.lineTo(-7,ty-6);ctx.lineTo(-3,ty-2);ctx.lineTo(0,ty-8);ctx.lineTo(3,ty-2);ctx.lineTo(7,ty-6);ctx.lineTo(7,ty+1);ctx.fill()}
  else if(tp==='halo'){ctx.strokeStyle='#ffe48a';ctx.shadowColor='#fff3a0';ctx.shadowBlur=8;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,ty-6+Math.sin(t*2),8,2.4,0,0,7);ctx.stroke();ctx.shadowBlur=0}
  ctx.fillStyle=dk;ctx.fillRect(-14,by-14,3,7);ctx.fillRect(11,by-14,3,7);ctx.restore()};
const drawPetBot=(ctx,lv,t)=>{const b=Math.abs(Math.sin(t*5))*2;ctx.save();ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(0,0,10,3,0,0,7);ctx.fill();ctx.fillStyle='#ffb84a';ctx.beginPath();ctx.ellipse(0,-8-b,10,8,0,0,7);ctx.fill();
  for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*4,-14-b);ctx.lineTo(s*9,-20-b);ctx.lineTo(s*9,-12-b);ctx.fill()}ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-3,-9-b,1.6,0,7);ctx.arc(3,-9-b,1.6,0,7);ctx.fill();ctx.fillStyle='#ff8fb1';ctx.beginPath();ctx.arc(0,-6-b,1.4,0,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.font='800 7px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Lv'+lv,0,-20-b);ctx.restore()};
// foe: the enemy of pet battle k. A quiz boss waits at the end of every world of WORLD levels: beat it with BOSSQ.hp right answers out of BOSSQ.q.
const foe=k=>({hp:40+k*18,atk:6+k*2.2}),WORLD=4,BOSSQ={hp:5,q:8};
// The numbers for the stat book (js/books.js)
A.STATS.brainybots={BADDIES,BOSSES,foe,WORLD,BOSSQ};
A.register({
  id:'brainybots',name:'Brainy Bots',tag:'Your own bot! Quiz levels, pet battles, coin catch and bot races',
  blurb:'Build your own bot and play 4 modes that all run on questions: Quiz Mode (16 levels with bosses), Pet Battles (power up your pet to beat Baddies), Coin Catch (an arcade game with question power-ups) and Bot Racers (right answers boost your racer). Earn Knowledge Points to rank up and bot coins for the Bot Shop, and finish daily Bot Pass quests.',
  how:['Walk around Bot Town with ◀ ▶ and press ▲ at a door (or tap a building). ▼ goes back','Questions get harder or easier as you learn, and you get a hint when you miss one','Log in every day for a bigger reward','Answer with the arrow buttons or tap','Right answers earn Knowledge Points and bot coins','Spend bot coins on new bot parts in the Bot Shop'],
  pad:['left','up','down','right'],topdown:true,grid:true,fmt:s=>s+' KP',
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts()],
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#bfe6ff');g.addColorStop(1,'#d6c4ff');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.save();c.translate(36,h-10);c.scale(1.3,1.3);drawBot(c,{color:'#5bc0eb',eyes:'happy',top:'antenna',base:'wheels'},1);c.restore();c.save();c.translate(70,h-10);drawPetBot(c,1,0);c.restore();
    c.fillStyle='#ffd34a';c.font='14px sans-serif';c.fillText('📚🐾🪙🏁',w-78,22)},
  create(env){
    const S=A.S,qlv=A.opt('quizLv');S.bots=S.bots||{};const SV=S.bots;SV.stars=SV.stars||[];SV.coins=SV.coins||0;SV.kp=SV.kp||0;SV.look=SV.look||{color:'#5bc0eb',eyes:'round',top:'antenna',base:'wheels'};
    SV.owned=SV.owned||['#5bc0eb','#ff9a3c','round','antenna','wheels'];SV.pet=SV.pet||{lv:1,xp:0};SV.bw=SV.bw||0;SV.house=SV.house||[];SV.login=SV.login||{day:'',streak:0};
    const day=A.today?A.today():new Date().toDateString();
    if(!SV.pass||SV.pass.day!==day)SV.pass={day,modes:[],q:[['right','Answer 15 questions right',15,0,0],['modes','Play 3 different modes',3,0,0],['battle','Win a Pet Battle',1,0,0]],bonus:0};
    const P=SV.pass;const quest=(id,n=1)=>{for(const q of P.q)if(q[0]===id&&!q[4])q[3]=Math.min(q[2],q[3]+n)};
    const rank=()=>RANKS[Math.min(RANKS.length-1,Math.floor(SV.kp/100))];
    const unlocked=()=>{let u=0;while(u<N-1&&(SV.stars[u]||0)>0)u++;return u};
    let state='home',hsel=-1,hs=0,sel=Math.min(unlocked(),N-1),ssel=0,t=0,prev={},rects=null,parts=[],Q=null,fb=null,done=false,L=null,M=null,toast=null,earnedKP=0,earnedCoins=0,right=0,asked=0;
    let lp=qlv,run=0,miss=0,me={x:150,auto:-1},started=false;const LPN=['Easy','Medium','Hard'];
    const TOWNW=150*MODES.length+120,doorX=i=>120+i*150,camX=()=>A.clamp(me.x-W/2,0,TOWNW-W);
    const mk=()=>A.quizMake(qlv<=2?lp:qlv);
    const resetKeys=()=>{for(const k of A.QUIZ_KEYS)env.hit&&env.hit(k);env.taps.length=0};
    const onAnswer=ok=>{asked++;if(ok){right++;SV.kp++;earnedKP++;quest('right');run++;miss=0;if(qlv<=2&&run>=3&&lp<2){lp++;run=0;toast={txt:'Learning path: up to '+LPN[lp]+' questions! ⬆',t:2}}}
      else{run=0;miss++;if(Q)toast={txt:'Hint: the answer was '+Q.choices[Q.correct],t:2.2};if(qlv<=2&&miss>=2&&lp>0){lp--;miss=0;toast={txt:'Learning path: back to '+LPN[lp]+' questions to practise',t:2.2}}}};
    const playMode=id=>{if(!P.modes.includes(id)){P.modes.push(id);quest('modes')}};
    const coins=n=>{SV.coins+=n;earnedCoins+=n};
    function finish(o){done=true;A.save();env.finish({score:earnedKP,noBest:true,delay:900,...o,lines:[...(o.lines||[]),`+${earnedKP} Knowledge Points (rank: ${rank()})`,`+${earnedCoins} bot coins (you have ${SV.coins})`]})}
    // ---------- quiz mode
    function startLevel(i){const boss=i%WORLD===WORLD-1;L={i,w:Math.floor(i/WORLD),boss,q:0,right:0,bossHp:BOSSQ.hp,jump:0,bonk:0,coins:[],phase:'run',pt:0,dist:0};state='level';playMode('quiz');A.sfx('go');resetKeys()}
    function answeredLevel(ok){onAnswer(ok);L.q++;if(ok){L.right++;coins(3);A.sfx('coin');if(L.boss){L.bossHp--;L.zap=.5;A.puff(parts,W*.72,env.viewH*.3,16,'#ffe48a',160)}else{L.jump=.8;L.coins.push({t:0})}}
      else{A.sfx('hit');if(L.boss)L.hurt=.5;else L.bonk=.6}L.phase='after';L.pt=1.1}
    function endLevel(){const wrong=L.q-L.right,stars=L.boss?(L.bossHp>0?0:wrong<=1?3:wrong<=2?2:1):L.right>=5?3:L.right>=4?2:L.right>=2?1:0,i=L.i,before=SV.stars[i]||0;SV.stars[i]=Math.max(before,stars);
      if(L.boss&&stars)coins(20);const total=SV.stars.reduce((a,b)=>a+(b||0),0);
      finish({cleared:i===N-1&&stars>0,big:'★'.repeat(stars)+'☆'.repeat(3-stars),title:stars?(L.boss?BOSSES[L.w]+' beaten!':'Level '+(i+1)+' done!'):'Try again!',
        lines:[`${L.right} of ${L.q} right`,stars>before?'New best for this level!':'',`Total stars: ${total} of ${N*3}`,stars&&i<N-1&&before===0?'Level '+(i+2)+' unlocked!':''].filter(Boolean),gold:L.right*4+(L.boss&&stars?30:0)})}
    // ---------- pet battle
    function startBattle(){const k=Math.min(SV.bw,4),[name,col]=BADDIES[k],pl=SV.pet.lv;const F=foe(k);M={kind:'battle',name,col,k,hp:F.hp,max:F.hp,atk:F.atk,php:40+pl*8,pmax:40+pl*8,streak:0,phase:'intro',pt:1.2,shake:0,pshake:0,log:[`${name} wants to battle!`]};state='mode';playMode('battle');A.sfx('go');resetKeys()}
    // ---------- coin catch
    function startArcade(){M={kind:'arcade',x:W/2,time:40,items:[],spawn:0,qt:6,power:0,caught:0,phase:'play'};state='mode';playMode('arcade');A.sfx('go');resetKeys()}
    // ---------- racers
    function startRace(){M={kind:'race',racers:[{name:'You',d:0,me:1,col:SV.look.color},{name:'Zippy',d:0,col:'#ff6fa8'},{name:'Clank',d:0,col:'#9aa7b4'},{name:'Volt',d:0,col:'#ffd34a'}],phase:'q',boost:0,goal:100,place:0};
      M.racers.forEach(r=>{if(!r.me)r.sp=8+Math.random()*2.5});Q=mk();fb=null;state='mode';playMode('race');A.sfx('go');resetKeys()}
    return{
      get dbg(){return{SV,get state(){return state},get L(){return L},get M(){return M},get Q(){return Q},startLevel,startBattle,startArcade,startRace,go:i=>openMode(i),me,lp:()=>lp,buyHouse,
        answer:i=>{if(Q&&!fb&&((L&&L.phase==='quiz')||(M&&(M.phase==='q'||M.phase==='quiz'))))fb={pick:i,ok:i===Q.correct,t:.3}},buy:(cat,i)=>buy(cat,i),claimPass}},
      update(dt){t+=dt;parts=A.stepParts(parts,dt,300);if(toast)toast.t-=dt;if(done){env.taps.length=0;return}
        if(!started){started=true;const dk=new Date().toDateString(),yk=new Date(Date.now()-864e5).toDateString();if(SV.login.day!==dk){SV.login.streak=SV.login.day===yk?SV.login.streak+1:1;SV.login.day=dk;const st=SV.login.streak,g=10*Math.min(st,7);SV.coins+=g;if(st%7===0)S.pearls=(S.pearls||0)+1;A.sfx('chest');toast={txt:`Day ${st} login reward: +${g} bot coins${st%7===0?' and a pearl!':'!'}`,t:3};A.save()}}
        if(state==='home'){const k=env.keys,sp=170*dt;let mv=0;if(k.left){mv=-1;me.auto=-1}if(k.right){mv=1;me.auto=-1}
          for(const tp of env.taps.splice(0)){const wx=tp.x+camX(),i=MODES.findIndex((m,j)=>Math.abs(wx-doorX(j))<62);if(i>=0)me.auto=i}
          if(me.auto>=0){const d=doorX(me.auto)-me.x;if(Math.abs(d)<6){const i=me.auto;me.auto=-1;openMode(i);return}mv=Math.sign(d)}
          me.x=A.clamp(me.x+mv*sp,40,TOWNW-40);me.moving=mv!==0;if(mv)me.dir=mv;hsel=MODES.findIndex((m,j)=>Math.abs(me.x-doorX(j))<44);
          if(env.hit('up')&&hsel>=0)openMode(hsel);return}
        if(state==='house'){const n=HOUSE.length;if(env.hit('left'))hs=(hs+n-1)%n;if(env.hit('right'))hs=(hs+1)%n;if(env.hit('down')){state='home';return}let go=env.hit('up');
          for(const tp of env.taps.splice(0)){const i=houseRects(env.viewH).findIndex(r=>tp.x>=r.x&&tp.x<=r.x+r.w&&tp.y>=r.y&&tp.y<=r.y+r.h);if(i>=0){if(i===hs)go=true;hs=i}}
          if(go)buyHouse(hs);return}
        if(state==='map'){const u=unlocked();if(env.hit('left'))sel=Math.max(0,sel-1);if(env.hit('right'))sel=Math.min(u,sel+1);if(env.hit('down')){state='home';return}
          let go=env.hit('up');for(const tp of env.taps.splice(0)){const n=nodes(env.viewH).findIndex(p=>Math.hypot(p.x-tp.x,p.y-tp.y)<22);if(n>=0&&n<=u){if(n===sel)go=true;sel=n}}
          if(go)startLevel(sel);return}
        if(state==='shop'){const items=shopItems();if(env.hit('left'))ssel=(ssel+items.length-1)%items.length;if(env.hit('right'))ssel=(ssel+1)%items.length;if(env.hit('down')){state='home';return}
          let go=env.hit('up');for(const tp of env.taps.splice(0)){const i=shopRects(env.viewH).findIndex(r=>r&&tp.x>=r.x&&tp.x<=r.x+r.w&&tp.y>=r.y&&tp.y<=r.y+r.h);if(i>=0){if(i===ssel)go=true;ssel=i}}
          if(go){const it=items[ssel];buy(it.cat,it.i)}return}
        if(state==='pass'){if(env.hit('down')){state='home';return}let go=env.hit('up');if(env.taps.splice(0).length)go=true;if(go)claimPass();return}
        if(state==='level')return stepLevel(dt);
        if(state==='mode')return stepMode(dt)},
      hud(){return[['KP',String(SV.kp)],['coins',String(SV.coins)]]},
      draw(ctx,vh){if(state==='home')return drawHome(ctx,vh);if(state==='house')return drawHouse(ctx,vh);if(state==='map')return drawMap(ctx,vh);if(state==='shop')return drawShop(ctx,vh);if(state==='pass')return drawPass(ctx,vh);if(state==='level')return drawLevel(ctx,vh);drawMode(ctx,vh)}};
    function openMode(i){const id=MODES[i][0];resetKeys();if(id==='quiz')state='map';else if(id==='battle')startBattle();else if(id==='arcade')startArcade();else if(id==='race')startRace();else if(id==='shop'){state='shop';ssel=0}else if(id==='house'){state='house';hs=0}else state='pass'}
    function shopItems(){const out=[];for(const cat of ['color','eyes','top','base'])PARTS[cat].forEach((p,i)=>out.push({cat,i,id:p[0],name:p[1],cost:p[2]}));return out}
    function buy(cat,i){const [id,name,cost]=PARTS[cat][i],own=SV.owned.includes(id);if(!own){if(SV.coins<cost){toast={txt:`Need ${cost-SV.coins} more bot coins`,t:1.6};A.sfx('hit');return}SV.coins-=cost;SV.owned.push(id);A.sfx('buy');toast={txt:name+' unlocked!',t:1.6}}else A.sfx('click');SV.look[cat]=id;A.save()}
    function claimPass(){let got=0;for(const q of P.q)if(q[3]>=q[2]&&!q[4]){q[4]=1;got+=25}if(P.q.every(q=>q[4])&&!P.bonus){P.bonus=1;got+=50;S.pearls=(S.pearls||0)+1;toast={txt:'All quests done! +50 coins and a pearl!',t:2.2}}
      if(got){SV.coins+=got;A.sfx('chest');if(!toast||toast.t<=0)toast={txt:'+'+got+' bot coins!',t:1.6};A.save()}else{toast={txt:'Finish a quest first!',t:1.4}}}
    function stepLevel(dt){L.jump=Math.max(0,L.jump-dt);L.bonk=Math.max(0,L.bonk-dt);L.zap=Math.max(0,(L.zap||0)-dt);L.hurt=Math.max(0,(L.hurt||0)-dt);for(const c of L.coins)c.t+=dt;
      if(L.phase==='run'){L.dist+=dt*(L.boss?.6:1);env.taps.length=0;if(L.dist>=1){L.dist=0;if(L.boss?(L.bossHp<=0||L.q>=BOSSQ.q):L.q>=5){endLevel();return}Q=mk();fb=null;L.phase='quiz'}return}
      if(L.phase==='quiz'){if(fb){fb.t-=dt;env.taps.length=0;if(fb.t<=0){const ok=fb.ok;fb=null;answeredLevel(ok)}return}const i=A.quizInput(env,prev,rects);if(i>=0)fb={pick:i,ok:i===Q.correct,t:i===Q.correct?.5:1.3};return}
      if(L.phase==='after'){L.pt-=dt;env.taps.length=0;if(L.pt<=0){L.phase='run';if(L.boss&&L.bossHp<=0)endLevel()}}}
    function stepMode(dt){
      if(M.kind==='battle'){M.shake=Math.max(0,M.shake-dt);M.pshake=Math.max(0,M.pshake-dt);
        if(M.phase==='intro'||M.phase==='after'){M.pt-=dt;env.taps.length=0;if(M.pt<=0){if(M.hp<=0)return battleEnd(true);if(M.php<=0)return battleEnd(false);Q=mk();fb=null;M.phase='quiz'}return}
        if(M.phase==='quiz'){if(fb){fb.t-=dt;env.taps.length=0;if(fb.t<=0){const ok=fb.ok;fb=null;onAnswer(ok);
              if(ok){M.streak++;const d=Math.round((8+SV.pet.lv*2)*(1+.25*Math.min(4,M.streak-1)));M.hp=Math.max(0,M.hp-d);M.shake=.4;coins(2);A.sfx('coin');A.puff(parts,W*.72,env.viewH*.3,14,'#ffd34a',150);M.log.unshift(`Your pet attacks for ${d}!${M.streak>1?' Streak x'+M.streak+'!':''}`)}
              else{M.streak=0;const d=Math.round(M.atk*(.8+Math.random()*.4));M.php=Math.max(0,M.php-d);M.pshake=.4;A.sfx('hit');A.puff(parts,W*.28,env.viewH*.36,12,M.col,150);M.log.unshift(`${M.name} hits your pet for ${d}!`)}
              if(ok&&M.hp>0&&Math.random()<.35){const d=Math.round(M.atk*.6);M.php=Math.max(0,M.php-d);M.pshake=.3;M.log.unshift(`${M.name} strikes back for ${d}`)}
              M.log=M.log.slice(0,3);M.phase='after';M.pt=.9}return}
          const i=A.quizInput(env,prev,rects);if(i>=0)fb={pick:i,ok:i===Q.correct,t:i===Q.correct?.5:1.3};return}
        env.taps.length=0;return}
      if(M.kind==='arcade'){if(M.phase==='quiz'){if(fb){fb.t-=dt;env.taps.length=0;if(fb.t<=0){const ok=fb.ok;fb=null;onAnswer(ok);if(ok){M.power=6;A.sfx('rare')}else A.sfx('hit');M.phase='play';M.qt=7}return}
          const i=A.quizInput(env,prev,rects);if(i>=0)fb={pick:i,ok:i===Q.correct,t:i===Q.correct?.5:1.3};return}
        env.taps.length=0;M.time-=dt;M.qt-=dt;M.power=Math.max(0,M.power-dt);const k=env.keys;M.x=A.clamp(M.x+((k.right?1:0)-(k.left?1:0))*200*dt,20,W-20);M.moving=k.left||k.right;
        M.spawn-=dt;if(M.spawn<=0){M.spawn=.45;const r=Math.random();M.items.push({x:20+Math.random()*(W-40),y:-10,v:110+Math.random()*60,k:r<.12?'bomb':r<.2?'gem':'coin'})}
        const gy=env.viewH*.78;for(const it of M.items){if(M.power>0&&it.k!=='bomb'){it.x+=(M.x-it.x)*dt*4}it.y+=it.v*dt;if(!it.got&&it.y>gy-34&&it.y<gy&&Math.abs(it.x-M.x)<22){it.got=1;if(it.k==='bomb'){M.caught=Math.max(0,M.caught-3);A.sfx('hit');A.puff(parts,it.x,it.y,12,'#555',150)}else{const v=(it.k==='gem'?5:1)*(M.power>0?2:1);M.caught+=v;A.sfx('coin');A.puff(parts,it.x,it.y,6,'#ffd34a',90)}}}
        M.items=M.items.filter(it=>!it.got&&it.y<env.viewH);
        if(M.qt<=0&&M.time>3){Q=mk();fb=null;M.phase='quiz';return}
        if(M.time<=0){coins(Math.round(M.caught/2));finish({big:M.caught+' coins caught',title:'Coin Catch!',lines:[`${right} of ${asked} questions right`],gold:Math.round(M.caught*1.5)})}return}
      if(M.kind==='race'){for(const r of M.racers){r.vis=(r.vis||0)+(r.d-(r.vis||0))*Math.min(1,dt*4)}
        if(M.phase==='move'){M.pt-=dt;env.taps.length=0;if(M.pt<=0){const win=M.racers.find(r=>r.d>=M.goal);if(win){const order=[...M.racers].sort((a,b)=>b.d-a.d),place=order.findIndex(r=>r.me)+1;coins([20,12,8,5][place-1]);
                finish({place,big:['1st place!','2nd place','3rd place','4th place'][place-1],title:place===1?'You won the race!':'Race over',lines:[`${right} of ${asked} questions right`],gold:[40,25,15,8][place-1]});return}Q=mk();fb=null;M.phase='q'}return}
        if(M.phase==='q'){if(fb){fb.t-=dt;env.taps.length=0;if(fb.t<=0){const ok=fb.ok;fb=null;onAnswer(ok);const me=M.racers[0];if(ok){M.streak=(M.streak||0)+1;me.d+=11+Math.min(4,M.streak);A.sfx('coin')}else{M.streak=0;A.sfx('hit')}
              for(const r of M.racers)if(!r.me)r.d+=r.sp*(.7+Math.random()*.6);M.phase='move';M.pt=.9}return}
          const i=A.quizInput(env,prev,rects);if(i>=0)fb={pick:i,ok:i===Q.correct,t:i===Q.correct?.4:1.2};return}}}
    function battleEnd(won){if(won){SV.bw++;quest('battle');coins(15);SV.pet.xp+=1;if(SV.pet.xp>=SV.pet.lv+1){SV.pet.xp=0;SV.pet.lv++}A.sfx('win')}else A.sfx('lose');
      finish({big:won?M.name+' beaten!':'Your pet needs a rest',title:won?'Pet Battle won!':'Pet Battle',lines:[`${right} of ${asked} questions right`,won?`Pet level ${SV.pet.lv}`:''].filter(Boolean),gold:won?30:8})}
    // ---------- drawing
    function buyHouse(i){const [id,,name,cost]=HOUSE[i];if(SV.house.includes(id)){toast={txt:name+' is already in your house!',t:1.4};return}if(SV.coins<cost){toast={txt:`Need ${cost-SV.coins} more bot coins`,t:1.6};A.sfx('hit');return}
      SV.coins-=cost;SV.house.push(id);A.sfx('buy');toast={txt:name+' added to your house!',t:1.6};A.puff(parts,W/2,env.viewH*.3,14,'#ffd34a',120);if(SV.house.length===HOUSE.length){coins(100);toast={txt:'House complete! +100 bot coins',t:2.4}}A.save()}
    function houseRects(vh){const cols=4,cw=(W-30)/cols,top=vh*.5+40,ch=Math.min(70,(vh-top-30)/3);return HOUSE.map((h,i)=>({x:10+(i%cols)*(cw+3.3),y:top+Math.floor(i/cols)*(ch+6),w:cw,h:ch}))}
    function drawHouse(ctx,vh){const rh=vh*.5;ctx.fillStyle='#ffe9c8';ctx.fillRect(0,0,W,rh*.7);ctx.fillStyle='#f3d6a8';for(let x=0;x<W;x+=40)ctx.fillRect(x,0,2,rh*.7);ctx.fillStyle='#c8946a';ctx.fillRect(0,rh*.7,W,rh*.3);ctx.fillStyle='#b07e58';for(let x=0;x<W;x+=48)ctx.fillRect(x,rh*.7,2,rh*.3);
      ctx.fillStyle='#bfe6ff';ctx.fillRect(W*.62,rh*.12,90,60);ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.strokeRect(W*.62,rh*.12,90,60);ctx.beginPath();ctx.moveTo(W*.62+45,rh*.12);ctx.lineTo(W*.62+45,rh*.12+60);ctx.stroke();
      ctx.textAlign='center';ctx.textBaseline='middle';HOUSE.forEach((h,i)=>{if(!SV.house.includes(h[0]))return;const [fx,fy]=HSPOT[i];ctx.font=(i===11?34:30)+'px sans-serif';ctx.fillText(h[1],fx*W,fy*rh+Math.sin(t*2+i)*(h[0]==='buddy'||h[0]==='tank'?2:0))});ctx.textBaseline='alphabetic';
      ctx.save();ctx.translate(W*.4,rh*.95);ctx.scale(1.6,1.6);drawBot(ctx,SV.look,t,false);ctx.restore();ctx.save();ctx.translate(W*.55,rh*.95);ctx.scale(1.3,1.3);drawPetBot(ctx,SV.pet.lv,t);ctx.restore();
      ctx.fillStyle='#0e2f3a';ctx.font='400 20px "Lilita One",sans-serif';ctx.fillText('Bot House',W/2,26);ctx.font='800 11px Nunito,sans-serif';ctx.fillText(`${SV.house.length} of ${HOUSE.length} things · ${SV.coins} bot coins`,W/2,44);
      ctx.fillStyle='#fff6e8';ctx.fillRect(0,rh,W,vh-rh);const it=HOUSE[hs],own=SV.house.includes(it[0]);ctx.fillStyle='#0e2f3a';ctx.font='400 16px "Lilita One",sans-serif';ctx.fillText(`${it[1]} ${it[2]} · ${own?'In your house ✓':it[3]+' coins'}`,W/2,rh+26);
      houseRects(vh).forEach((rc,i)=>{const h=HOUSE[i],o=SV.house.includes(h[0]),on=i===hs;ctx.fillStyle=on?'#0e2f3a':o?'#d8f0d8':'#ffffff';ctx.beginPath();ctx.roundRect(rc.x,rc.y,rc.w,rc.h,10);ctx.fill();if(on){ctx.strokeStyle='#ffd34a';ctx.lineWidth=3;ctx.stroke()}
        ctx.font='22px sans-serif';ctx.fillText(h[1],rc.x+rc.w/2,rc.y+rc.h*.45);ctx.font='800 9px Nunito,sans-serif';ctx.fillStyle=on?'#fff':'#0e2f3a';ctx.fillText(o?'✓ owned':h[3]+' 🪙',rc.x+rc.w/2,rc.y+rc.h-8)});
      ctx.fillStyle='#0e2f3a';ctx.font='700 10px Nunito,sans-serif';ctx.fillText('◀ ▶ pick · ▲ buy · ▼ back to town · or tap twice',W/2,vh-10);A.drawParts(ctx,parts);drawToast(ctx)}
    function homeRects(vh){const out=[],cw=(W-36)/2,ch=Math.min(84,(vh-250)/3);for(let i=0;i<6;i++)out.push({x:12+(i%2)*(cw+12),y:220+Math.floor(i/2)*(ch+10),w:cw,h:ch});return out}
    function sky(ctx,vh,a='#bfe6ff',b='#e4d6ff'){const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,vh)}
    function drawToast(ctx){if(toast&&toast.t>0){ctx.save();ctx.globalAlpha=Math.min(1,toast.t*2);ctx.font='400 16px "Lilita One",sans-serif';ctx.textAlign='center';const w=ctx.measureText(toast.txt).width+30;ctx.fillStyle='#0e2f3add';ctx.beginPath();ctx.roundRect(W/2-w/2,90,w,30,10);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(toast.txt,W/2,110);ctx.restore()}}
    function drawHome(ctx,vh){const gy=vh*.7,cx=camX();sky(ctx,vh,'#bfe6ff','#ffe9f4');
      ctx.fillStyle='#ffffffb0';for(let i=0;i<5;i++){const x=((i*170-cx*.3+t*8)%(W+160)+W+160)%(W+160)-80;ctx.beginPath();ctx.ellipse(x,70+i%2*30,40,13,0,0,7);ctx.ellipse(x+24,64+i%2*30,26,13,0,0,7);ctx.fill()}
      ctx.fillStyle='#b6a6f0';for(let i=0;i<8;i++){const x=i*200-cx*.5;ctx.beginPath();ctx.moveTo(x-60,gy);ctx.lineTo(x+40,gy-110-(i%3)*30);ctx.lineTo(x+140,gy);ctx.fill()}
      ctx.fillStyle='#8ad07a';ctx.fillRect(0,gy,W,vh-gy);ctx.fillStyle='#d8c8b0';ctx.fillRect(0,gy+6,W,26);ctx.fillStyle='#fff';for(let x=-cx%40;x<W;x+=40)ctx.fillRect(x,gy+18,18,3);
      MODES.forEach((m,i)=>{const x=doorX(i)-cx;if(x<-90||x>W+90)return;const on=i===hsel,c=DOORC[i],bw=110,bh=120+(i%3)*14;
        ctx.fillStyle=A.shade(c,-.15);ctx.fillRect(x-bw/2,gy-bh,bw,bh);ctx.fillStyle=c;ctx.fillRect(x-bw/2+4,gy-bh+4,bw-8,bh-4);ctx.fillStyle=A.shade(c,-.35);ctx.beginPath();ctx.moveTo(x-bw/2-10,gy-bh);ctx.lineTo(x,gy-bh-36);ctx.lineTo(x+bw/2+10,gy-bh);ctx.fill();
        ctx.fillStyle='#fff8';ctx.fillRect(x-40,gy-bh+20,22,20);ctx.fillRect(x+18,gy-bh+20,22,20);ctx.fillStyle=on?'#ffd34a':'#5a3a2a';ctx.beginPath();ctx.roundRect(x-17,gy-56,34,56,[14,14,0,0]);ctx.fill();
        ctx.font='26px sans-serif';ctx.textAlign='center';ctx.fillText(m[1],x,gy-bh-6);ctx.fillStyle='#0e2f3a';ctx.beginPath();ctx.roundRect(x-52,gy-bh+48,104,20,6);ctx.fill();ctx.fillStyle='#fff';ctx.font='400 13px "Lilita One",sans-serif';ctx.fillText(m[2],x,gy-bh+63);
        if(m[0]==='pass'&&P.q.some(q=>q[3]>=q[2]&&!q[4])){ctx.fillStyle='#ff4d6d';ctx.beginPath();ctx.arc(x+50,gy-bh+10,8,0,7);ctx.fill()}
        if(on){ctx.fillStyle='#0e2f3a';ctx.font='800 11px Nunito,sans-serif';ctx.fillText('▲ to go in',x,gy-64)}});
      ctx.save();ctx.translate(me.x-cx,gy+22);ctx.scale(1.7*(me.dir||1),1.7);drawBot(ctx,SV.look,t,me.moving);ctx.restore();ctx.save();ctx.translate(me.x-cx-(me.dir||1)*34,gy+24);ctx.scale(1.2,1.2);drawPetBot(ctx,SV.pet.lv,t);ctx.restore();
      ctx.fillStyle='#ffffffd8';ctx.beginPath();ctx.roundRect(10,8,W-20,74,14);ctx.fill();ctx.fillStyle='#0e2f3a';ctx.textAlign='center';ctx.font='400 22px "Lilita One",sans-serif';ctx.fillText('Bot Town',W/2,32);ctx.font='800 11px Nunito,sans-serif';
      const r=rank(),nx=100-SV.kp%100;ctx.fillText(`${r} · ${SV.kp} KP · ${SV.coins} bot coins · 🔥 ${SV.login.streak}-day streak`,W/2,50);ctx.fillStyle='#0e2f3a22';ctx.fillRect(W/2-90,58,180,7);ctx.fillStyle='#7fd3a0';ctx.fillRect(W/2-90,58,180*(SV.kp%100)/100,7);
      ctx.fillStyle='#0e2f3a';ctx.font='700 9px Nunito,sans-serif';ctx.fillText(SV.kp>=500?'Top rank!':`${nx} KP to ${RANKS[Math.min(5,Math.floor(SV.kp/100)+1)]}`+(qlv<=2?` · Learning path: ${LPN[lp]}`:''),W/2,76);
      ctx.font='700 10px Nunito,sans-serif';ctx.fillText('◀ ▶ walk · ▲ go in a door · or tap a building',W/2,vh-12);drawToast(ctx)}
    function shopRects(vh){const items=shopItems(),cols=4,cw=(W-30)/cols,ch=Math.min(60,(vh-250)/6);return items.map((it,i)=>({x:10+(i%cols)*(cw+3.3),y:206+Math.floor(i/cols)*(ch+6),w:cw,h:ch}))}
    function drawShop(ctx,vh){sky(ctx,vh,'#ffe9c4','#ffd6ea');const items=shopItems(),it=items[ssel],preview={...SV.look,[it.cat]:it.id};
      ctx.save();ctx.translate(W/2,192);ctx.scale(2.1,2.1);drawBot(ctx,preview,t,false);ctx.restore();ctx.fillStyle='#0e2f3a';ctx.textAlign='center';ctx.font='400 22px "Lilita One",sans-serif';ctx.fillText('Bot Shop',W/2,30);
      ctx.font='800 12px Nunito,sans-serif';const own=SV.owned.includes(it.id),wearing=SV.look[it.cat]===it.id;ctx.fillText(`${it.name} · ${wearing?'Wearing':own?'Owned: ▲ to put on':'▲ to buy for '+it.cost+' bot coins'}`,W/2,50);ctx.fillText(`You have ${SV.coins} bot coins`,W/2,66);
      shopRects(vh).forEach((r,i)=>{const s=items[i],o=SV.owned.includes(s.id),w=SV.look[s.cat]===s.id;ctx.fillStyle=i===ssel?'#0e2f3a':w?'#c8f0d0':'#ffffffd0';ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,10);ctx.fill();
        if(s.cat==='color'){ctx.fillStyle=s.id;ctx.beginPath();ctx.arc(r.x+r.w/2,r.y+r.h/2-6,9,0,7);ctx.fill()}else{ctx.save();ctx.translate(r.x+r.w/2,r.y+r.h-16);ctx.scale(.8,.8);drawBot(ctx,{...SV.look,[s.cat]:s.id},t,false);ctx.restore()}
        ctx.fillStyle=i===ssel?'#fff':'#0e2f3a';ctx.font='700 8px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(o?(w?'✓ on':'owned'):s.cost+' coins',r.x+r.w/2,r.y+r.h-4)});
      ctx.fillStyle='#0e2f3a';ctx.font='700 10px Nunito,sans-serif';ctx.fillText('◀ ▶ pick · ▲ buy / wear · ▼ back',W/2,vh-12);drawToast(ctx)}
    function drawPass(ctx,vh){sky(ctx,vh,'#d6f0ff','#c4f0d8');ctx.fillStyle='#0e2f3a';ctx.textAlign='center';ctx.font='400 22px "Lilita One",sans-serif';ctx.fillText('Bot Pass: daily quests',W/2,34);ctx.font='700 11px Nunito,sans-serif';ctx.fillText('New quests every day. Each gives 25 bot coins. All 3 = +50 more and a pearl!',W/2,54,W-20);
      P.q.forEach((q,i)=>{const y=80+i*76;ctx.fillStyle='#ffffffd8';ctx.beginPath();ctx.roundRect(16,y,W-32,64,12);ctx.fill();ctx.fillStyle='#0e2f3a';ctx.textAlign='left';ctx.font='400 15px "Lilita One",sans-serif';ctx.fillText(q[1],28,y+22);
        ctx.fillStyle='#00000018';ctx.fillRect(28,y+32,W-110,10);ctx.fillStyle=q[3]>=q[2]?'#7ee08a':'#7fd3ff';ctx.fillRect(28,y+32,(W-110)*q[3]/q[2],10);ctx.fillStyle='#0e2f3a';ctx.font='700 10px Nunito,sans-serif';ctx.fillText(`${q[3]}/${q[2]}`,28,y+56);
        ctx.textAlign='right';ctx.font='400 13px "Lilita One",sans-serif';ctx.fillStyle=q[4]?'#2aa86a':q[3]>=q[2]?'#e8602c':'#9aa7b4';ctx.fillText(q[4]?'✓ Claimed':q[3]>=q[2]?'Claim!':'+25',W-28,y+40)});
      ctx.textAlign='center';ctx.fillStyle='#0e2f3a';ctx.font='700 11px Nunito,sans-serif';ctx.fillText('▲ or tap to claim · ▼ back',W/2,vh-12);drawToast(ctx)}
    function nodes(vh){const out=[];for(let i=0;i<N;i++){const row=i>>2,k=i%4,y=110+row*((vh-170)/4)+((vh-170)/8),x=(row%2?W-60-k*((W-120)/3):60+k*((W-120)/3));out.push({x,y})}return out}
    function drawMap(ctx,vh){ctx.fillStyle='#bfe6ff';ctx.fillRect(0,0,W,vh);const ns=nodes(vh),u=unlocked();
      for(let w=0;w<4;w++){const y0=ns[w*4].y-((vh-170)/8)-6,h=(vh-170)/4;const [n,c1,c2]=WORLDS[w];ctx.fillStyle=c1;ctx.beginPath();ctx.roundRect(10,y0,W-20,h,16);ctx.fill();ctx.fillStyle=c2;ctx.font='400 13px "Lilita One",sans-serif';ctx.textAlign='left';ctx.fillText(n,20,y0+16)}
      ctx.strokeStyle='#ffffffcc';ctx.lineWidth=5;ctx.setLineDash([8,6]);ctx.beginPath();ns.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.setLineDash([]);
      ns.forEach((p,i)=>{const lock=i>u,boss=i%4===3,st=SV.stars[i]||0,c=WORLDS[i>>2][3];ctx.fillStyle=lock?'#9aa7b4':boss?'#e8602c':c;ctx.beginPath();ctx.arc(p.x,p.y,boss?20:16,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
        ctx.fillStyle='#fff';ctx.font=`400 ${boss?13:14}px "Lilita One",sans-serif`;ctx.textAlign='center';ctx.fillText(lock?'🔒':boss?'BOSS':String(i+1),p.x,p.y+5);
        if(!lock){ctx.font='11px sans-serif';ctx.fillText('★'.repeat(st)+'☆'.repeat(3-st),p.x,p.y+(boss?33:29))}
        if(i===sel){ctx.strokeStyle='#ffd34a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,(boss?20:16)+6+Math.sin(t*5)*2,0,7);ctx.stroke();ctx.save();ctx.translate(p.x,p.y-20-Math.abs(Math.sin(t*4))*4);ctx.scale(.8,.8);drawBot(ctx,SV.look,t,false);ctx.restore()}});
      ctx.fillStyle='#0e2f3a';ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('Quiz Mode',W/2,36);ctx.font='800 12px Nunito,sans-serif';ctx.fillText(`Level ${sel+1}${sel%4===3?': '+BOSSES[sel>>2]+' (boss)':''}. ▲ or tap again to play, ▼ back`,W/2,58);ctx.fillText(`Stars: ${SV.stars.reduce((a,b)=>a+(b||0),0)} / ${N*3}`,W/2,76)}
    function quizArea(ctx,vh,top,phaseQuiz,msg){const qy=top,qh=Math.min(260,vh-qy-10);if(phaseQuiz&&Q)rects=A.drawQuiz(ctx,Q,20,qy,W-40,qh,fb);else{rects=null;ctx.fillStyle='#0e2f3a';ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(msg,W/2,qy+50)}}
    function drawLevel(ctx,vh){const [,c1,c2,c3]=WORLDS[L.w],gy=vh*.42;const g=ctx.createLinearGradient(0,0,0,gy);g.addColorStop(0,'#e8f6ff');g.addColorStop(1,c1);ctx.fillStyle=g;ctx.fillRect(0,0,W,gy);
      const scroll=(L.phase==='run'?L.dist:0)*W*.6+L.q*W*.6;ctx.fillStyle=c2;for(let i=-1;i<5;i++){const x=((i*140-scroll*.3)%(W+140)+W+140)%(W+140)-70;ctx.beginPath();ctx.arc(x,gy,60,Math.PI,0);ctx.fill()}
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
          else{ctx.rotate(t*8);ctx.fillStyle='#c0c8d0';ctx.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8,r=k%2?14:20;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.fill();ctx.fillStyle='#5a6e84';ctx.beginPath();ctx.arc(0,0,5,0,7);ctx.fill()}
          ctx.restore();if(L.phase!=='after'||!L.jump){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.arc(ox,gy-62,7,0,7);ctx.fill();ctx.fillStyle='#fff7';ctx.beginPath();ctx.arc(ox-2,gy-64,2.5,0,7);ctx.fill()}}
      const jy=L.jump?Math.sin((1-L.jump/.8)*Math.PI)*70:0;ctx.save();ctx.translate(bx-(L.bonk?Math.sin(t*50)*3:0),gy-jy);if(L.hurt||L.bonk)ctx.globalAlpha=.6+.4*Math.sin(t*40);ctx.scale(1.4,1.4);drawBot(ctx,SV.look,t,L.phase==='run');ctx.restore();ctx.globalAlpha=1;
      for(const c of L.coins)if(c.t<.8){ctx.globalAlpha=1-c.t/.8;ctx.fillStyle='#ffd34a';ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('+3 coins',bx,gy-90-c.t*40)}ctx.globalAlpha=1;
      A.drawParts(ctx,parts);
      if(!L.boss)for(let i=0;i<5;i++){ctx.fillStyle=i<L.right?'#ffd34a':i<L.q?'#ff8fb1':'#ffffff90';ctx.beginPath();ctx.arc(W/2-40+i*20,22,7,0,7);ctx.fill()}
      quizArea(ctx,vh,gy+vh*.1+10,L.phase==='quiz',L.phase==='after'?(!L.bonk&&!L.hurt?'Nice!':'Oops!'):L.boss?'Get ready to zap!':'Running...')}
    function drawMode(ctx,vh){
      if(M.kind==='battle'){sky(ctx,vh*.5,'#ffe0c8','#c8e8b0');ctx.fillStyle='#8ac070';ctx.fillRect(0,vh*.45,W,vh*.05);ctx.fillStyle='#e8f0e0';ctx.fillRect(0,vh*.5,W,vh*.5);const px=W*.28,py=vh*.4,bx=W*.72,by=vh*.32;
        ctx.save();ctx.translate(px-30+Math.sin(t*40)*M.pshake*6,py);ctx.scale(1.4,1.4);drawBot(ctx,SV.look,t,false);ctx.restore();ctx.save();ctx.translate(px+14+Math.sin(t*40)*M.pshake*6,py+4);ctx.scale(2,2);drawPetBot(ctx,SV.pet.lv,t);ctx.restore();
        ctx.save();ctx.translate(bx+Math.sin(t*40)*M.shake*8,by+Math.sin(t*2)*3);ctx.fillStyle=M.col;ctx.beginPath();ctx.ellipse(0,0,30,26,0,0,7);ctx.fill();for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*12,-18);ctx.lineTo(s*22,-34);ctx.lineTo(s*24,-14);ctx.fill()}
          ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-10,-4,7,0,7);ctx.arc(10,-4,7,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-12,-2,3.4,0,7);ctx.arc(8,-2,3.4,0,7);ctx.fill();ctx.strokeStyle='#14303a';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-16,-14);ctx.lineTo(-5,-10);ctx.moveTo(16,-14);ctx.lineTo(5,-10);ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(-8,12,4,4);ctx.fillRect(4,12,4,4);ctx.restore();
        const bar=(x,y,f,col,lab)=>{ctx.fillStyle='#0e2f3a99';ctx.beginPath();ctx.roundRect(x,y,90,8,4);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,90*Math.max(0,f),8,4);ctx.fill();ctx.fillStyle='#0e2f3a';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(lab,x+45,y-3)};
        bar(px-45,py-70,M.php/M.pmax,'#7ee08a','Your pet Lv'+SV.pet.lv);bar(bx-45,by-48,M.hp/M.max,'#ff8f8f',M.name);if(M.streak>1){ctx.fillStyle='#e8602c';ctx.font='400 16px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('Power x'+(1+.25*Math.min(4,M.streak-1)).toFixed(2),px,py-86)}
        A.drawParts(ctx,parts);const ly=vh*.5;ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(10,ly,W-20,52,10);ctx.fill();ctx.textAlign='left';ctx.font='700 11px Nunito,sans-serif';M.log.forEach((l,i)=>{ctx.fillStyle=i?'#ffffffaa':'#fff';ctx.fillText(l,18,ly+16+i*15)});
        quizArea(ctx,vh,ly+60,M.phase==='quiz',M.phase==='intro'?'Battle!':'...');return}
      if(M.kind==='arcade'){sky(ctx,vh,'#2a2a5a','#6a4aa8');const gy=vh*.78;ctx.fillStyle='#3a2a6a';ctx.fillRect(0,gy,W,vh-gy);
        for(const it of M.items){ctx.save();ctx.translate(it.x,it.y);if(it.k==='bomb'){ctx.fillStyle='#222';ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill();ctx.fillStyle='#ff7a1a';ctx.fillRect(-1,-15,2,5)}else if(it.k==='gem'){ctx.fillStyle='#7fd3ff';ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(9,0);ctx.lineTo(0,10);ctx.lineTo(-9,0);ctx.fill()}else{ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fill();ctx.fillStyle='#fff8';ctx.beginPath();ctx.arc(-2,-2,3,0,7);ctx.fill()}ctx.restore()}
        ctx.save();ctx.translate(M.x,gy);ctx.scale(1.5,1.5);drawBot(ctx,SV.look,t,M.moving);ctx.restore();if(M.power>0){ctx.strokeStyle='#ffd34a';ctx.lineWidth=2;ctx.globalAlpha=.5+.3*Math.sin(t*10);ctx.beginPath();ctx.arc(M.x,gy-24,34,0,7);ctx.stroke();ctx.globalAlpha=1}
        A.drawParts(ctx,parts);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';ctx.fillText(`🪙 ${M.caught}   ⏱ ${Math.ceil(M.time)}`,W/2,30);ctx.font='700 11px Nunito,sans-serif';ctx.fillText(M.power>0?'MAGNET + DOUBLE COINS!':'Catch coins with ◀ ▶. Dodge bombs!',W/2,50);
        if(M.phase==='quiz'){ctx.fillStyle='#0e2f3acc';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#fff';ctx.font='400 18px "Lilita One",sans-serif';ctx.fillText('Power-up question!',W/2,vh*.18);rects=A.drawQuiz(ctx,Q,20,vh*.22,W-40,Math.min(260,vh*.6),fb)}else rects=null;return}
      if(M.kind==='race'){sky(ctx,vh*.5,'#cfe6ff','#e8f6ff');ctx.fillStyle='#eef4f8';ctx.fillRect(0,vh*.5,W,vh*.5);const top=60,lh=Math.min(56,(vh*.46-top)/4),tw=W-70;M.racers.forEach((r,i)=>{const y=top+i*lh;ctx.fillStyle=i%2?'#c8b8a0':'#d8c8b0';ctx.fillRect(0,y,W,lh);ctx.fillStyle='#fff';for(let x=0;x<W;x+=24)ctx.fillRect(x,y+lh-2,12,2);
          const x=30+tw*Math.min(1,r.vis/M.goal);ctx.save();ctx.translate(x,y+lh-6);if(r.me)drawBot(ctx,SV.look,t,M.phase==='move');else drawBot(ctx,{color:r.col,eyes:'round',top:'antenna',base:'wheels'},t+i,M.phase==='move');ctx.restore();ctx.fillStyle='#0e2f3a';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(r.name,4,y+11)});
        for(let i=0;i<8;i++){ctx.fillStyle=i%2?'#14303a':'#fff';ctx.fillRect(W-34,top+i*(lh*4/8),8,lh*4/8)}ctx.fillStyle='#0e2f3a';ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';ctx.fillText('Bot Racers',W/2,30);ctx.font='700 11px Nunito,sans-serif';ctx.fillText('Each right answer boosts your bot. Streaks boost more!',W/2,48);
        quizArea(ctx,vh,top+lh*4+12,M.phase==='q','Zoom!')}}
  }});
})();
