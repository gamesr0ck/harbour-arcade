// Pet Brawl: battle on the beach with your pet by your side. Modes: free-for-all, 2 vs 2 teams, king of the hill,
// and a boss brawl against a giant pet. Arenas: beach, shrinking sandbar, dock with gaps, lava island.
// Arena items (health crabs, speed sandals, mega shells, beach balls), a Super meter for a big pet move, pet XP and outfits.
(()=>{
const A=Arcade,W=A.W,HP=150,TIME=90,KOTH=15;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pet:'gull',plv:2,pace:.8,think:.5,err:.35},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pet:'turtle',plv:3,pace:.85,think:.42,err:.28},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pet:'cat',plv:4,pace:.92,think:.35,err:.2}];
const KAI={name:'Kai',look:{body:'#f2c14e',hat:'cap'},pet:'otter',plv:3,pace:.88,think:.4,err:.25};
const FLY=['gull','dragon','ghost','jelly','bee','owl','phoenix','comet','ufo','parrot','starwhale','icedragon','manta'];
const FITS=[null,{id:'bandana',lv:2},{id:'pirate',lv:4},{id:'helmet',lv:6},{id:'armour',lv:8},{id:'crown',lv:10}];
const BOSSES=[{id:'crab',name:'Giant Crab'},{id:'octopus',name:'Giant Octopus'},{id:'shark',name:'Giant Shark'}];
const ITEMS={heal:{name:'Health crab',col:'#ff8fb1'},boots:{name:'Speed sandals',col:'#7fd3c6'},mega:{name:'Mega shells',col:'#ffc93c'},ball:{name:'Beach ball',col:'#ff5a5a'}};
function drawFit(c,fit,face){if(!fit)return;c.save();c.scale(face,1);
  if(fit==='bandana'){c.fillStyle='#e8402c';c.fillRect(-6,-11,12,3);c.beginPath();c.moveTo(-6,-10);c.lineTo(-10,-7);c.lineTo(-6,-8);c.fill()}
  if(fit==='pirate'){c.fillStyle='#222';c.beginPath();c.moveTo(-8,-11);c.lineTo(8,-11);c.lineTo(4,-17);c.lineTo(-4,-17);c.fill();c.fillStyle='#fff';c.fillRect(-1,-15,2,2)}
  if(fit==='helmet'){c.fillStyle='#b8c2cc';c.beginPath();c.arc(0,-11,6,Math.PI,0);c.fill();c.fillStyle='#e8402c';c.fillRect(-1,-20,2,4)}
  if(fit==='armour'){c.fillStyle='#b8c2ccdd';c.beginPath();c.ellipse(0,-3,7,4,0,0,7);c.fill();c.fillStyle='#ffd34a';c.fillRect(-1,-5,2,4)}
  if(fit==='crown'){c.fillStyle='#ffd34a';c.beginPath();c.moveTo(-5,-11);c.lineTo(-5,-16);c.lineTo(-2,-13);c.lineTo(0,-17);c.lineTo(2,-13);c.lineTo(5,-16);c.lineTo(5,-11);c.fill()}
  c.restore()}
// Damage of a hit. every: seconds between hits while you stand in it. moveDmg: a pet move before its own multiplier.
const DMG={shell:10,mega:20,bossShell:12,slam:22,ball:8,lava:5,water:3,hole:15},EVERY={lava:.4,water:.5},MEGA=[-.18,0,.18],SUPER=1.5,BOSSHP=1100,moveDmg=lv=>16+3*lv,biteDmg=lv=>6+2*lv;
// The numbers for the stat book (js/books.js)
A.STATS.petbrawl={DMG,EVERY,MEGA,SUPER,BOSSHP,moveDmg,biteDmg,HP,BOSSES,RIVALS};
A.register({
  id:'petbrawl',name:'Pet Brawl',tag:'Battle CPUs with your pet: teams, king of the hill and giant boss pets!',
  blurb:'Throw shells, dodge, and let your pet fight by your side. Fill your Super meter for a giant pet move. Grab health crabs, speed sandals, mega shells and beach balls. Play free-for-all, 2 vs 2 teams, king of the hill, or a boss brawl against a giant pet, on the beach, a shrinking sandbar, a dock with gaps or a lava island.',
  how:['Move with the arrow keys or WASD','Throw a shell with Space or M (it aims at the nearest rival)','Pet button (or X): your pet uses its special move','When the Super bar is full, the Pet button does a SUPER move','Walk over items to grab them','Pet levels unlock outfits for your pet'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Throw',topdown:true,powers:true,twoP:true,online:'mirror',fmt:s=>s+(s===1?' knockout':' knockouts'),
  opts:[{key:'brawlMode',label:'Which brawl?',items:['Free-for-all','Team 2 vs 2','King of the hill','Boss brawl']},
        {key:'brawlArena',label:'Which arena?',items:['Beach','Shrinking sandbar','Dock with gaps','Lava island']},
        {key:'brawlFit',label:'Pet outfit',items:['None','Bandana (pet lv 2)','Pirate hat (lv 4)','Knight helmet (lv 6)','Armour (lv 8)','Crown (lv 10)']}],
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);c.strokeStyle='#c8553d';c.lineWidth=3;c.strokeRect(4,4,w-8,h-8);
    c.save();c.translate(36,62);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(84,40);A.drawAvatar(c,RIVALS[2].look,-1,0,false);c.restore();
    c.save();c.translate(58,58);c.scale(1.2,1.2);A.drawPet(c,A.S.look.pet&&A.S.look.pet!=='none'&&!FLY.includes(A.S.look.pet)?A.S.look.pet:'crab',1);c.restore();
    c.fillStyle='#fff';c.beginPath();c.arc(62,36,4,0,7);c.fill();c.fillStyle='#ffc93c';c.font='400 16px "Lilita One",sans-serif';c.fillText('Pow!',70,22)},
  create(env){A.tune(RIVALS);A.tune([KAI]);
    const st=env.stats,top=40,H=env.viewH,bot=H-16,mode=A.opt('brawlMode'),arena=A.opt('brawlArena');
    const hasPet=env.look.pet&&env.look.pet!=='none',myPet=hasPet?env.look.pet:'crab',myLv=hasPet?A.petLv(myPet):1;
    const fitPick=FITS[A.opt('brawlFit')],myFit=fitPick&&myLv>=fitPick.lv?fitPick.id:null;
    const cx=W/2,cy=(top+bot)/2,AW=W/2-14,AH=(bot-top)/2;
    const mk=(name,look,x,y,pet,plv,ai,team)=>({name,look,x,y,vx:0,vy:0,hp:HP,max:HP,face:1,cd:0,hurt:0,out:false,ai,kos:0,hits:0,team,kind:'p',r:16,
      frozen:0,slow:0,ink:0,turbo:0,sup:0,boots:0,mega:0,inWater:0,fall:0,pts:0,respawn:0,
      pet:{id:pet,lv:plv,x:x-20,y:y+6,t:A.rnd(1,3),charge:0,tgt:null,cd:0,face:1,fit:ai?(['bandana','pirate',null][Math.floor(Math.random()*3)]):myFit}});
    const two=env.two,net=()=>A.net&&A.net.game==='petbrawl',guest=()=>net()&&A.net.role==='guest';
    const me=mk(two?'Player 1':'You',env.look,W/2,bot-60,myPet,myLv,null,0);me.isMe=true;
    let people=[me],boss=null,minis=[];
    if(mode===1){people.push(mk(KAI.name,KAI.look,W/2-60,bot-60,KAI.pet,KAI.plv,KAI,0));people.push(...RIVALS.slice(0,2).map((r,i)=>mk(r.name,r.look,[80,W-80][i],top+60,r.pet,r.plv,r,1)))}
    else if(mode===3){const B=BOSSES[Math.floor(Math.random()*3)],m=A.cpu(),hp=Math.round(BOSSHP*(.7+.3*m.s));
      boss={name:B.name,id:B.id,kind:'boss',x:cx,y:top+90,vx:0,vy:0,hp,max:hp,face:-1,hurt:0,out:false,team:1,r:36,frozen:0,slow:0,ink:0,turbo:0,at:2.5,act:null,actT:0,kos:0,hits:0,ai:{pace:.6*m.s}}}
    else people.push(...RIVALS.map((r,i)=>mk(r.name,r.look,[50,W/2,W-50][i],i===1?top+50:(top+bot)/2-20,r.pet,r.plv,r,mode===0?i+1:i+1)));
    // 2 players: Player 2 is your teammate in Team and Boss brawls, and takes a rival's place otherwise
    let p2=null;
    if(two){const L2=A.P2LOOK,pp=L2.pet&&L2.pet!=='none'?L2.pet:'crab';
      if(mode===1){const k=people.findIndex(e=>e.name===KAI.name);p2=mk('Player 2',L2,people[k].x,people[k].y,pp,3,null,0);people[k]=p2}
      else if(mode===3){p2=mk('Player 2',L2,W/2-60,bot-60,pp,3,null,0);people.push(p2)}
      else{const o=people[1];p2=mk('Player 2',L2,o.x,o.y,pp,3,null,o.team);people[1]=p2}
      p2.isP2=true;p2.pet.fit=null}
    const human=e=>e.isMe||e.isP2,mine=e=>guest()?e===p2:e===me;
    const tag=e=>e===me?(guest()?'P1':two&&!net()?'P1':'You'):e===p2?(guest()?'You':'P2'):e.name;
    const cpus=people.filter(e=>!human(e));
    const ents=()=>boss?[...people,boss,...minis]:people;
    let shots=[],parts=[],pops=[],t=0,pre=1.8,done=false,order=[],petCd=0,petPrev=false,rings=[],items=[],itemT=4,balls=[],warn=[],pools=[],lavaT=3,zone=null,zoneT=0,drops=[],banner=null;
    const MYMOVE=A.petMove(myPet);
    const foesOf=e=>ents().filter(o=>!o.out&&o.team!==e.team&&!o.fall);
    const PW=A.makePowers(env,{me,rivals:boss?[boss]:people.filter(e=>e.team!==0&&!e.isP2),pos:e=>({x:e.x,y:e.y})});
    const live=()=>people.filter(e=>!e.out),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    function nearest(e){let b=null,bd=1e9;for(const o of foesOf(e)){const d=dist(e,o);if(d<bd){bd=d;b=o}}return b}
    // arena shape: safe area (sandbar shrinks), dock holes, lava pools
    const HOLES=arena===2?[{x:cx-110,y:cy-70,w:60,h:46},{x:cx+50,y:cy-30,w:60,h:46},{x:cx-40,y:cy+70,w:70,h:40},{x:cx-150,y:cy+120,w:50,h:40},{x:cx+110,y:cy+130,w:50,h:40}]:[];
    const shrink=()=>arena===1?Math.max(.42,1-Math.max(0,t-8)/80):1;
    function inWater(x,y){if(arena!==1)return false;const s=shrink();return ((x-cx)/(AW*s))**2+((y-cy)/(AH*s))**2>1}
    function inHole(x,y){return HOLES.some(h=>x>h.x&&x<h.x+h.w&&y>h.y&&y<h.y+h.h)}
    function danger(x,y){return inWater(x,y)||inHole(x,y)||pools.some(p=>Math.hypot(x-p.x,y-p.y)<p.r+6)||warn.some(p=>Math.hypot(x-p.x,y-p.y)<p.r+6)}
    function safeSpot(){for(let k=0;k<40;k++){const x=A.rnd(40,W-40),y=A.rnd(top+50,bot-20);if(!danger(x,y)&&(arena!==1||!inWater(x*1+(cx-x)*.2,y+(cy-y)*.2)))return{x,y}}return{x:cx,y:cy}}
    function pop(x,y,txt,c){pops.push({x,y,t:0,txt,c})}
    function hit(tg,dmg,by,txt){if(tg.out||done)return;if(tg.shield>0){pop(tg.x,tg.y-40,'Blocked!');return}
      tg.hp-=dmg;tg.hurt=.3;if(by){by.hits++;if(by.kind==='p')by.sup=Math.min(100,by.sup+dmg*1.2)}if(tg.kind==='p')tg.sup=Math.min(100,tg.sup+dmg*.6);
      pop(tg.x,tg.y-40,txt||'-'+dmg);A.puff(parts,tg.x,tg.y-14,8,txt?'#ff8fb1':'#fff',120);if(human(tg)||(by&&human(by)))A.sfx('hit');
      if(tg.hp<=0){tg.hp=0;if(by)by.kos++;A.puff(parts,tg.x,tg.y-14,24,'#ffe48a',200);
        if(tg.kind==='mini'){tg.out=true;return}
        if(tg.kind==='boss'){tg.out=true;pop(tg.x,tg.y-70,tg.name+' is beaten!','#ffd34a');end();return}
        if(mode===2){tg.respawn=3;tg.out=true;pop(tg.x,tg.y-60,human(tg)?tag(tg)+' knocked out! Back in 3...':tg.name+' is out!');return}
        tg.out=true;order.unshift(tg);pop(tg.x,tg.y-60,human(tg)?tag(tg)+' knocked out!':tg.name+' is out!');checkEnd()}}
    function checkEnd(){if(done)return;
      const humansOut=two?me.out&&p2.out:me.out;
      if(mode===0&&(humansOut||live().length<=1))end();
      if(mode===1){const a=live().some(e=>e.team===0),b=live().some(e=>e.team===1);if(!a||!b)end()}
      if(mode===3&&humansOut)end()}
    function throwShell(e){const tg=human(e)?nearest(e):(e.tg&&!e.tg.out&&e.tg.team!==e.team?e.tg:nearest(e));if(!tg)return;let ax=tg.x+tg.vx*.25,ay=tg.y+tg.vy*.25;if(e.ai){const er=e.ai.err*60;ax+=A.rnd(-er,er);ay+=A.rnd(-er,er)}
      const dx=ax-e.x,dy=ay-e.y,d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);
      if(e.mega>0){e.mega--;for(const da of MEGA)shots.push({x:e.x,y:e.y-14,vx:Math.cos(a+da)*320,vy:Math.sin(a+da)*320,by:e,t:0,big:true})}
      else shots.push({x:e.x,y:e.y-14,vx:dx/d*290,vy:dy/d*290,by:e,t:0});
      e.cd=human(e)?.6:A.rnd(1.2,1.9)/e.ai.pace;e.face=dx>0?1:-1}
    function applyMove(owner,p,tg,sup){const M=A.petMove(p.id),dmg=Math.round(moveDmg(p.lv)*M.dmg*(sup?SUPER:1));const L=[tg],area=sup?Math.max(M.area||0,150):M.area;
      if(area)for(const o of foesOf(owner))if(o!==tg&&dist(o,sup?owner:tg)<area)L.push(o);
      rings.push({x:(sup?owner:tg).x,y:(sup?owner:tg).y-10,r:Math.min(area||26,160),col:M.col,t:0,txt:M.name});
      L.forEach((o,i)=>{if(o.out)return;const d=i&&!sup?Math.round(dmg*.7):dmg;hit(o,d,owner,i&&!sup?'-'+d:(sup?'SUPER ':'')+M.name+'! -'+d);if(o.out)return;const boss=o.kind==='boss';
        if(M.stun){o.frozen=Math.max(o.frozen||0,boss?M.stun*.4:M.stun);o.zap=true}if(M.ink)o.ink=Math.max(o.ink||0,M.ink);if(M.slow)o.slow=Math.max(o.slow||0,M.slow);
        if(M.poison){o.poison=M.poison;o.poisonBy=owner}if(M.knock&&!boss){const dx=o.x-p.x,dy=o.y-p.y,d=Math.hypot(dx,dy)||1;o.vx+=dx/d*M.knock;o.vy+=dy/d*M.knock;o.knockT=.35}});
      if(M.shield)owner.shield=M.shield*(sup?1.6:1);if(M.heal){const h=M.heal*(sup?2:1);owner.hp=Math.min(owner.max,owner.hp+h);pop(owner.x,owner.y-50,'+'+h+' HP')}
      for(let i=0;i<(sup?36:16);i++)parts.push({x:tg.x,y:tg.y-14,vx:A.rnd(-160,160)*(sup?1.6:1),vy:A.rnd(-160,40),life:A.rnd(.3,.7),c:M.col})}
    function superMove(e){const p=e.pet,tg=nearest(e);if(!tg)return;e.sup=0;
      if(FLY.includes(p.id)){// flying pets drop a storm of shells from the sky
        const fs=foesOf(e);for(let k=0;k<8;k++){const o=fs[k%fs.length];drops.push({x:o.x+A.rnd(-24,24),y:o.y+A.rnd(-16,16),t:.7+k*.12,by:e})}
        if(human(e)||e.team===0)banner={txt:'SUPER: Shell storm!',t:1.6};else pop(e.x,e.y-56,e.name+': Shell storm!','#ff9a7a')}
      else{p.x=e.x;p.y=e.y;applyMove(e,p,tg,true);if(human(e))banner={txt:(e.isP2?'P2 ':'')+'SUPER '+A.petMove(p.id).name+'!',t:1.6};else pop(e.x,e.y-56,e.name+' SUPER!','#ff9a7a')}
      A.sfx('go')}
    function petBite(owner,big){const p=owner.pet,tg=nearest(owner);if(!tg)return;p.tgt=tg;p.charge=big?.9:.6;p.big=big}
    function end(){if(done)return;done=true;let place,title;
      if(two){const rows=(mode===2?[...people].sort((a,b)=>b.pts-a.pts).map(e=>[e.name,Math.floor(e.pts)+' pts']):mode===3?[[boss.name,boss.out?'beaten':Math.round(boss.hp)+' HP'],...[me,p2].map(e=>[e.name,e.out?'out':Math.round(e.hp)+' HP'])]:
          (mode===1?people:[...live().sort((a,b)=>b.hp-a.hp),...order]).map(e=>[e.name+(mode===1&&e.team===0?' (team)':''),e.out?'out':Math.round(e.hp)+' HP']));
        if(mode===1){const won=live().some(e=>e.team===0)&&(!live().some(e=>e.team===1)||live().filter(e=>e.team===0).reduce((s,e)=>s+e.hp,0)>live().filter(e=>e.team===1).reduce((s,e)=>s+e.hp,0));title=won?'Your team wins!':'Your team lost'}
        else if(mode===3)title=boss.out?boss.name+' beaten!':'Knocked out!';
        else{const rk=mode===2?[...people].sort((a,b)=>b.pts-a.pts):[...live().sort((a,b)=>b.hp-a.hp),...order],a=rk.indexOf(me),b=rk.indexOf(p2);title=a<b?'Player 1 wins!':'Player 2 wins!'}
        env.finish({place:0,score:0,big:'KOs '+me.kos+' : '+p2.kos,title,cleared:mode===3&&boss.out,extra:`<ol class="stand">${rows.map(r=>`<li><span>${r[0]}</span><span>${r[1]}</span></li>`).join('')}</ol>`,gold:0,delay:1300});return}
      if(mode===1){const won=live().some(e=>e.team===0)&&(!live().some(e=>e.team===1)||live().filter(e=>e.team===0).reduce((s,e)=>s+e.hp,0)>live().filter(e=>e.team===1).reduce((s,e)=>s+e.hp,0));place=won?1:2;title=won?'Your team wins!':'Your team lost'}
      else if(mode===2){const rk=[...people].sort((a,b)=>b.pts-a.pts);place=rk.indexOf(me)+1;title=place===1?'King of the hill!':'Time up!'}
      else if(mode===3){place=boss.out?1:2;title=boss.out?boss.name+' beaten!':me.out?'Knocked out!':'Time up!'}
      else{const rest=live().sort((a,b)=>b.hp-a.hp),ranking=[...rest,...order];place=ranking.indexOf(me)+1;title=place===1?'Champion of the beach!':me.out?'Knocked out!':'Time up!'}
      const px=hasPet?10+me.kos*5+(place===1?20:0):0,g=px?A.gainPetXP(px):null;
      const rows=mode===2?[...people].sort((a,b)=>b.pts-a.pts).map(e=>[e.isMe?'You':e.name,Math.floor(e.pts)+' pts']):mode===3?[[boss.name,boss.out?'beaten':boss.hp+' HP'],['You',me.out?'out':me.hp+' HP']]:
        (mode===1?people:[...live().sort((a,b)=>b.hp-a.hp),...order]).map(e=>[(e.isMe?'You':e.name)+(mode===1?(e.team===0?' (your team)':''):''),e.out?'out':e.hp+' HP']);
      const lines=[`${A.esc(A.petName(myPet))} (pet level ${myLv}) fought with you using ${A.esc(MYMOVE.name)}`,`Knockouts: ${me.kos} · hits landed: ${me.hits}`];
      if(px)lines.push(`Pet XP +${px}`+(g&&g.to>g.from?` · ${A.esc(A.petName(myPet))} reached level ${g.to}!`:''));
      if(fitPick&&!myFit)lines.push(`Reach pet level ${fitPick.lv} to wear that outfit`);
      env.finish({place,score:me.kos,big:['','1st','2nd','3rd','4th'][place]||'',title,lines,cleared:mode===3&&boss.out,
        extra:`<ol class="stand">${rows.map(r=>`<li class="${r[0].startsWith('You')?'me':''}"><span>${r[0]}</span><span>${r[1]}</span></li>`).join('')}</ol>`,
        gold:[0,45,25,12,4][place]+me.kos*8+Math.round(me.hits*1.5)+(mode===3&&boss.out?60:0),delay:1300})}
    function spawnItem(){if(items.length>=3)return;const ks=Object.keys(ITEMS),k=ks[Math.floor(Math.random()*ks.length)],s=safeSpot();items.push({k,x:s.x,y:s.y,t:0})}
    function takeItem(e,it){it.dead=true;const nm=ITEMS[it.k].name;
      if(it.k==='heal'){e.hp=Math.min(e.max,e.hp+30)}if(it.k==='boots')e.boots=6;if(it.k==='mega')e.mega=5;
      if(it.k==='ball'){const a=Math.random()*6.28;balls.push({x:e.x,y:e.y-10,vx:Math.cos(a)*260,vy:Math.sin(a)*260,by:e,t:8,cool:new Map()})}
      pop(e.x,e.y-46,(mine(e)?'':tag(e)+': ')+nm+(it.k==='heal'?' +30':''),ITEMS[it.k].col);A.puff(parts,it.x,it.y,10,ITEMS[it.k].col,100);if(human(e))A.sfx('coin')}
    function humanTarget(o){const hs=[me,p2].filter(e=>e&&!e.out&&!e.fall);if(!hs.length)return null;return hs.reduce((a,b)=>dist(a,o)<dist(b,o)?a:b)}
    function bossAI(dt){const b=boss;if(b.out)return;b.hurt=Math.max(0,b.hurt-dt);if(b.frozen>0)return;
      const f=PW.factor(b);
      if(b.act){b.actT-=dt;
        if(b.act==='slam'&&b.actT<=0){rings.push({x:b.x,y:b.y,r:125,col:'#ffe48a',t:0});for(const o of foesOf(b))if(dist(o,b)<125)hit(o,DMG.slam,b,'Slam! -'+DMG.slam);A.puff(parts,b.x,b.y,30,'#d9bb80',220);b.act=null;b.at=A.rnd(1.6,2.6)}
        else if(b.act==='spray'&&b.actT<=0){for(let k=0;k<14;k++){const a=k/14*6.28+t;shots.push({x:b.x,y:b.y-20,vx:Math.cos(a)*230,vy:Math.sin(a)*230,by:b,t:0})}b.act=null;b.at=A.rnd(1.4,2.4)}
        else if(b.act==='call'&&b.actT<=0){for(let k=0;k<2;k++)minis.push({name:'Mini',kind:'mini',id:b.id==='shark'?'goldfish':b.id,x:b.x+(k?40:-40),y:b.y+20,vx:0,vy:0,hp:30,max:30,r:10,team:1,face:1,hurt:0,out:false,frozen:0,slow:0,ink:0,turbo:0,bt:1,kos:0,hits:0});b.act=null;b.at=A.rnd(2,3)}
        return}
      b.at-=dt;const tg=humanTarget(b);
      if(tg){const dx=tg.x-b.x,dy=tg.y-b.y,d=Math.hypot(dx,dy)||1,sp=95*b.ai.pace*Math.abs(f)*(f<0?-1:1)*(b.slow>0?.5:1);b.face=dx>0?1:-1;if(d>60){b.x+=dx/d*sp*dt;b.y+=dy/d*sp*dt}
        if(b.at<=0){const r=Math.random(),half=b.hp<b.max/2;
          if(d<150&&r<.5){b.act='slam';b.actT=.9;warn.push({x:b.x,y:b.y,r:125,t:.9,boss:true})}
          else if(r<.8||minis.filter(m=>!m.out).length>=3){b.act='spray';b.actT=.6}
          else{b.act='call';b.actT=.5}
          if(half&&Math.random()<.3)b.at*=.5}}
      b.x=A.clamp(b.x,40,W-40);b.y=A.clamp(b.y,top+50,bot-10)}
    return{
      get dbg(){return{me,cpus,people,shots,boss,minis,items,get t(){return t},get done(){return done}}},
      update(dt){
        parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1);rings=rings.filter(r=>(r.t+=dt)<.6);if(banner&&(banner.t-=dt)<=0)banner=null;
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        t+=dt;PW.update(dt,true);if(t>=TIME){end();return}
        const k=env.keys,k2=env.keys2||{},p2Throw=two?env.pressed2():false;
        // items, beach balls, lava, king zone
        itemT-=dt;if(itemT<=0){itemT=A.rnd(5,8);spawnItem()}
        for(const it of items)it.t+=dt;
        for(const b of balls){b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<20||b.x>W-20){b.vx*=-1;b.x=A.clamp(b.x,20,W-20)}if(b.y<top+20||b.y>bot){b.vy*=-1;b.y=A.clamp(b.y,top+20,bot)}
          for(const o of foesOf(b.by)){const c=b.cool.get(o)||0;if(c>t)continue;if(Math.hypot(o.x-b.x,o.y-14-b.y)<o.r+12){b.cool.set(o,t+.6);hit(o,DMG.ball,b.by,'Bonk! -'+DMG.ball);if(o.kind==='p'){o.vx+=b.vx*.8;o.vy+=b.vy*.8;o.knockT=.3}}}}
        balls=balls.filter(b=>b.t>0);
        if(arena===3){lavaT-=dt;if(lavaT<=0){lavaT=A.rnd(3,4.5);for(let q=0;q<2;q++){const o=ents().filter(e=>!e.out)[Math.floor(Math.random()*ents().filter(e=>!e.out).length)];const x=o?o.x+A.rnd(-40,40):A.rnd(40,W-40),y=o?o.y+A.rnd(-30,30):cy;warn.push({x:A.clamp(x,30,W-30),y:A.clamp(y,top+40,bot-10),r:34,t:1.3})}}}
        for(const w of warn){w.t-=dt;if(w.t<=0&&!w.boss)pools.push({x:w.x,y:w.y,r:w.r,t:3.2})}warn=warn.filter(w=>w.t>0);
        for(const p of pools)p.t-=dt;pools=pools.filter(p=>p.t>0);
        for(const d of drops){d.t-=dt;if(d.t<=0){d.dead=true;A.puff(parts,d.x,d.y,8,'#fff',120);for(const o of foesOf(d.by))if(Math.hypot(o.x-d.x,o.y-d.y)<26)hit(o,12,d.by,'-12')}}drops=drops.filter(d=>!d.dead);
        if(mode===2){zoneT-=dt;if(!zone||zoneT<=0){const s=safeSpot();zone={x:s.x,y:s.y,r:48};zoneT=14;if(t>1)banner={txt:'The hill moved!',t:1.2}}
          const inZ=live().filter(e=>Math.hypot(e.x-zone.x,e.y-zone.y)<zone.r);zone.owner=inZ.length===1?inZ[0]:null;
          if(zone.owner){zone.owner.pts+=dt;if(zone.owner.pts>=KOTH){end();return}}
          for(const e of people)if(e.out&&e.respawn>0){e.respawn-=dt;if(e.respawn<=0){const s=safeSpot();Object.assign(e,{out:false,hp:HP,x:s.x,y:s.y,vx:0,vy:0,frozen:0});pop(e.x,e.y-40,'Back!')}}}
        for(const e of people){if(e.out)continue;e.cd-=dt;e.hurt=Math.max(0,e.hurt-dt);e.shield=Math.max(0,(e.shield||0)-dt);e.knockT=Math.max(0,(e.knockT||0)-dt);e.boots=Math.max(0,e.boots-dt);
          if(e.fall>0){e.fall-=dt;if(e.fall<=0){const s=safeSpot();e.x=s.x;e.y=s.y;e.vx=e.vy=0;e.frozen=Math.max(e.frozen,.5)}continue}
          if(e.poison>0){e.poison-=dt;e.pt=(e.pt||0)-dt;if(e.pt<=0){e.pt=.5;hit(e,2,e.poisonBy,'-2');if(e.out)continue}}
          // arena hazards
          if(inWater(e.x,e.y)){e.wt=(e.wt||0)-dt;if(e.wt<=0){e.wt=EVERY.water;hit(e,DMG.water,null,'Splash -'+DMG.water);if(e.out)continue}}
          if(pools.some(p=>Math.hypot(e.x-p.x,e.y-p.y)<p.r)){e.lt=(e.lt||0)-dt;if(e.lt<=0){e.lt=EVERY.lava;hit(e,DMG.lava,null,'Hot! -'+DMG.lava);if(e.out)continue}}
          if(inHole(e.x,e.y)){e.fall=.9;A.puff(parts,e.x,e.y,14,'#bfe9ee',140);hit(e,DMG.hole,null,'Fell in! -'+DMG.hole);continue}
          const f=PW.factor(e),wet=inWater(e.x,e.y)?.6:1,sp=(e.isMe?150*(two?1:st.speed):e.isP2?150:150*e.ai.pace)*Math.abs(f)*(f<0?-1:1)*(e.boots>0?1.5:1)*wet;let mx=0,my=0;
          if(e.isMe){mx=(k.right?1:0)-(k.left?1:0);my=(k.down?1:0)-(k.up?1:0);if(env.pressed()&&e.cd<=0&&e.frozen<=0){throwShell(e);A.sfx('click')}}
          else if(e.isP2){mx=(k2.right?1:0)-(k2.left?1:0);my=(k2.down?1:0)-(k2.up?1:0);if(p2Throw&&e.cd<=0&&e.frozen<=0){throwShell(e);A.sfx('click')}}
          else if(e.frozen<=0){e.th=(e.th||0)-dt;if(e.th<=0){e.th=e.ai.think;
              if(!e.tg||e.tg.out||e.tg.team===e.team||Math.random()<.15){const fs=foesOf(e);e.tg=fs.includes(me)&&Math.random()<(two?.15:.3)?me:p2&&fs.includes(p2)&&Math.random()<.15?p2:nearest(e)}
              const tg=e.tg;let gx=null,gy=null;
              if(mode===2&&zone){gx=zone.x;gy=zone.y}
              const nearIt=items.find(it=>Math.hypot(it.x-e.x,it.y-e.y)<130&&!danger(it.x,it.y));if(nearIt&&(nearIt.k!=='heal'||e.hp<110)){gx=nearIt.x;gy=nearIt.y}
              if(gx!==null){const d=Math.hypot(gx-e.x,gy-e.y)||1;e.mx=(gx-e.x)/d;e.my=(gy-e.y)/d}
              else if(tg){const d=dist(e,tg),want=d<90?-1:d>170?1:0;e.mx=(tg.x-e.x)/d*want+A.rnd(-.6,.6);e.my=(tg.y-e.y)/d*want+A.rnd(-.6,.6)}
              for(const s of shots)if(s.by.team!==e.team&&Math.hypot(s.x-e.x,s.y-e.y)<80){e.mx=-s.vy/290;e.my=s.vx/290}}
            // stay out of water, holes and lava
            if(danger(e.x+(e.mx||0)*36,e.y+(e.my||0)*36)||danger(e.x,e.y)){const d=Math.hypot(cx-e.x,cy-e.y)||1;let ax=(cx-e.x)/d,ay=(cy-e.y)/d;
              for(let q=0;q<8&&danger(e.x+ax*36,e.y+ay*36);q++){const a=Math.atan2(ay,ax)+(q%2?1:-1)*(q+1)*.4;ax=Math.cos(a);ay=Math.sin(a)}e.mx=ax;e.my=ay}
            mx=e.mx||0;my=e.my||0;if(e.cd<=0&&Math.random()<dt*1.2)throwShell(e);
            if(e.sup>=100&&Math.random()<dt*.5)superMove(e);
            else if(e.pet.cd<=0&&Math.random()<dt*.25){petBite(e,true);e.pet.cd=8}}
          const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}if(e.frozen>0){mx=my=0}
          if(e.knockT<=0){e.vx+=(mx*sp-e.vx)*Math.min(1,10*dt);e.vy+=(my*sp-e.vy)*Math.min(1,10*dt)}if(Math.abs(mx)>.2)e.face=mx>0?1:-1;
          e.x=A.clamp(e.x+e.vx*dt,14,W-14);e.y=A.clamp(e.y+e.vy*dt,top+30,bot);
          for(const it of items)if(!it.dead&&Math.hypot(it.x-e.x,it.y-e.y)<22)takeItem(e,it);
          // pets: follow their owner, bite rivals that come close, or charge when told to
          const p=e.pet;p.cd-=dt;p.t-=dt;
          if(p.tgt&&(p.tgt.out||p.charge<=0))p.tgt=null;
          if(p.tgt){p.charge-=dt;const dx=p.tgt.x-p.x,dy=p.tgt.y-p.y,d=Math.hypot(dx,dy)||1,v=(p.big?420:300)*dt;p.face=dx>0?1:-1;
            if(d<16+(p.tgt.r-16)){if(p.big)applyMove(e,p,p.tgt);else{const dmg=biteDmg(p.lv);hit(p.tgt,dmg,e,'Bite! -'+dmg)}p.tgt=null;p.charge=0}
            else{const vv=p.big&&A.petMove(p.id).range?v*2:v;p.x+=dx/d*Math.min(vv,d);p.y+=dy/d*Math.min(vv,d)}}
          else{const hx=e.x-e.face*22,hy=e.y+4;p.x+=(hx-p.x)*Math.min(1,6*dt);p.y+=(hy-p.y)*Math.min(1,6*dt);p.face=e.face;
            if(p.t<=0){p.t=Math.max(1.6,3.6-p.lv*.2);const tg=nearest(e);if(tg&&dist(e,tg)<130)petBite(e,false)}}}
        items=items.filter(i=>!i.dead);
        if(boss){bossAI(dt);
          for(const m of minis){if(m.out)continue;m.hurt=Math.max(0,m.hurt-dt);if(m.frozen>0)continue;const tg=humanTarget(m);if(!tg)continue;const dx=tg.x-m.x,dy=tg.y-m.y,d=Math.hypot(dx,dy)||1;m.face=dx>0?1:-1;
            if(d>18){m.x+=dx/d*95*dt;m.y+=dy/d*95*dt}m.bt-=dt;if(d<24&&m.bt<=0){m.bt=1;hit(tg,6,m,'Nip! -6')}}
          minis=minis.filter(m=>!m.out)}
        // your Pet button (Super when the bar is full)
        if(k.pet&&!petPrev&&!me.out&&me.frozen<=0&&!me.fall){if(me.sup>=100){superMove(me)}else if(petCd<=0){petBite(me,true);petCd=Math.max(3,6-myLv*.3);A.sfx('go')}}petPrev=k.pet;petCd-=dt;
        if(p2){if(k2.pet&&!p2.petPrev&&!p2.out&&p2.frozen<=0&&!p2.fall){if(p2.sup>=100)superMove(p2);else if(p2.petCd<=0){petBite(p2,true);p2.petCd=5;A.sfx('go')}}p2.petPrev=k2.pet;p2.petCd=(p2.petCd||0)-dt}
        // shells
        for(const s of shots){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;for(const e of ents())if(!e.out&&!e.fall&&e!==s.by&&e.team!==s.by.team&&Math.hypot(e.x-s.x,e.y-14-s.y)<e.r+(s.big?6:0)){s.dead=true;hit(e,s.big?DMG.mega:s.by.kind==='boss'?DMG.bossShell:DMG.shell,s.by);break}
          if(s.t>1.6||s.x<0||s.x>W||s.y<top||s.y>H)s.dead=true}
        shots=shots.filter(s=>!s.dead);
        // bumping
        const E=ents().filter(e=>!e.out&&!e.fall);
        for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const a=E[i],b=E[j],R=(a.r+b.r)*.75,d=dist(a,b);if(d<R&&d>0){const o=(R-d)/2,nx=(b.x-a.x)/d,ny=(b.y-a.y)/d,wa=a.kind==='boss'?0:1,wb=b.kind==='boss'?0:1;a.x-=nx*o*wa*(wb?1:2);a.y-=ny*o*wa*(wb?1:2);b.x+=nx*o*wb*(wa?1:2);b.y+=ny*o*wb*(wa?1:2)}}
      },
      // online: everything is sent with y as a fraction of the arena; links to players go as indexes
      netGet(){const fy=y=>(y-top)/(bot-top),E=ents(),ix=o=>o?E.indexOf(o):-1,P=x=>A.netPack(x,fy,['ai','look','tg','by','tgt','poisonBy','cool','owner']),wb=a=>a.map(o=>Object.assign(P(o),{b:ix(o.by)}));
        return{pe:P(people),bo:boss?P(boss):null,mi:P(minis),sh:wb(shots),it:P(items),ba:wb(balls),wa:P(warn),po:P(pools),dr:wb(drops),ri:P(rings),pp:P(pops),zo:zone?Object.assign(P(zone),{o:ix(zone.owner)}):null,bn:banner,t,pre,od:order.map(o=>people.indexOf(o)),pc:petCd}},
      netSet(s){const uy=f=>top+f*(bot-top),U=(t,v)=>A.netUnpack(t,v,uy),h0=people.reduce((a,e)=>a+e.hp,0);
        U(people,s.pe);if(boss&&s.bo)U(boss,s.bo);minis=U(minis,s.mi);const E=ents(),by=i=>i>=0?E[i]:null,rb=a=>U([],a).map((o,i)=>Object.assign(o,{by:by(a[i].b)}));
        shots=rb(s.sh).filter(o=>o.by);items=U([],s.it);balls=rb(s.ba);warn=U([],s.wa);pools=U([],s.po);drops=rb(s.dr);rings=U([],s.ri);pops=U([],s.pp);
        zone=s.zo?Object.assign(U({},s.zo),{owner:by(s.zo.o)}):null;banner=s.bn;t=s.t;pre=s.pre;order=s.od.map(i=>people[i]).filter(Boolean);petCd=s.pc;
        if(people.reduce((a,e)=>a+e.hp,0)<h0-1)A.sfx('hit')},
      netTick(dt){parts=A.stepParts(parts,dt,200)},
      hud(){const h=two?[['P1',String(Math.max(0,Math.round(me.hp)))],['P2',String(Math.max(0,Math.round(p2.hp)))]]:[['HP',String(Math.max(0,Math.round(me.hp)))]];
        if(mode===2)h.push(['hill',Math.floor(me.pts)+'/'+KOTH]);else if(mode===3)h.push(['boss',Math.max(0,Math.round(boss.hp))+'']);else h.push(['left',String(live().length)]);
        h.push(['time',Math.max(0,Math.ceil(TIME-t))+'s']);return h},
      draw(ctx,vh){const tt=performance.now()/1000;
        const ground=arena===3?'#5a3a2e':arena===2?'#8a6040':'#e9cf98';
        A.bgFill(ctx,arena===3?'#3a1a14':'#2a8a96',W,vh);ctx.fillStyle=ground;ctx.fillRect(4,top,W-8,bot-top+12);
        if(arena===2){A.tex(ctx,'wood',4,top,W-8,bot-top+12);ctx.fillStyle='#0003';for(let y=top+24;y<bot+12;y+=24)ctx.fillRect(4,y,W-8,2)}
        else if(arena===3){ctx.fillStyle='#4a2e24';for(let i=0;i<40;i++)ctx.fillRect((i*71)%W,top+(i*53)%(bot-top),6,4);ctx.strokeStyle='#ff7a2a55';ctx.lineWidth=2;for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo((i*97)%W,top+(i*61)%(bot-top));ctx.lineTo((i*97)%W+30,top+(i*61)%(bot-top)+18);ctx.stroke()}}
        else{A.tex(ctx,'sand',4,top,W-8,bot-top+12);ctx.fillStyle='#d9bb8066';for(let i=0;i<50;i++)ctx.fillRect((i*71)%W,top+(i*53)%(bot-top),3,2)}
        if(arena===1){const s=shrink();ctx.save();ctx.beginPath();ctx.rect(4,top,W-8,bot-top+12);ctx.moveTo(cx+AW*s,cy);ctx.ellipse(cx,cy,AW*s,AH*s,0,0,Math.PI*2);ctx.fillStyle='#2a8a96cc';ctx.fill('evenodd');ctx.restore();
          ctx.strokeStyle='#bfe9ee';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy,AW*s+Math.sin(tt*3)*2,AH*s+Math.sin(tt*3)*2,0,0,7);ctx.stroke()}
        for(const h of HOLES){ctx.fillStyle='#1f6f80';ctx.fillRect(h.x,h.y,h.w,h.h);ctx.strokeStyle='#bfe9ee88';ctx.lineWidth=2;ctx.beginPath();for(let x=h.x+4;x<h.x+h.w;x+=8)ctx.lineTo(x,h.y+h.h/2+Math.sin(x*.3+tt*3)*3);ctx.stroke();ctx.strokeStyle='#4a3326';ctx.lineWidth=3;ctx.strokeRect(h.x,h.y,h.w,h.h)}
        ctx.strokeStyle=arena===3?'#ff7a2a':'#c8553d';ctx.lineWidth=4;ctx.strokeRect(4,top,W-8,bot-top+12);
        for(const w of warn){ctx.strokeStyle=w.boss?'#ffe48a':'#ff7a2a';ctx.globalAlpha=.5+.5*Math.sin(tt*20);ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.beginPath();ctx.ellipse(w.x,w.y,w.r,w.r*.7,0,0,7);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1}
        for(const p of pools){const g=ctx.createRadialGradient(p.x,p.y,2,p.x,p.y,p.r);g.addColorStop(0,'#ffd34a');g.addColorStop(.6,'#ff6a1a');g.addColorStop(1,'#a8301c00');ctx.fillStyle=g;ctx.globalAlpha=Math.min(1,p.t*2);ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*.7,0,0,7);ctx.fill();ctx.globalAlpha=1}
        if(zone){ctx.fillStyle=zone.owner?(mine(zone.owner)?'#ffc93c44':'#e8602c44'):'#ffffff33';ctx.beginPath();ctx.ellipse(zone.x,zone.y,zone.r,zone.r*.7,0,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.lineDashOffset=-tt*20;ctx.stroke();ctx.setLineDash([]);
          ctx.fillStyle='#fff';ctx.fillRect(zone.x-1,zone.y-44,3,40);ctx.fillStyle=zone.owner?(mine(zone.owner)?'#ffc93c':zone.owner.look.body):'#ddd';ctx.beginPath();ctx.moveTo(zone.x+2,zone.y-44);ctx.lineTo(zone.x+22,zone.y-37);ctx.lineTo(zone.x+2,zone.y-30);ctx.fill()}
        for(const it of items){const b=Math.sin(tt*4+it.x)*3;ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(it.x,it.y+4,10,4,0,0,7);ctx.fill();ctx.save();ctx.translate(it.x,it.y-6+b);
          if(it.k==='heal'){ctx.scale(1.6,1.6);A.drawPet(ctx,'crab',1);ctx.fillStyle='#fff';ctx.fillRect(-1.5,-12,3,7);ctx.fillRect(-3.5,-10,7,3)}
          if(it.k==='boots'){ctx.fillStyle='#7fd3c6';ctx.beginPath();ctx.roundRect(-9,-6,18,8,4);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-12,-8);ctx.lineTo(-6,-4);ctx.lineTo(-12,0);ctx.fill()}
          if(it.k==='mega'){ctx.fillStyle='#ffc93c';for(const dx of [-6,0,6]){ctx.beginPath();ctx.moveTo(dx,-12);ctx.lineTo(dx+5,-2);ctx.lineTo(dx-5,-2);ctx.fill()}}
          if(it.k==='ball'){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,-6,9,0,7);ctx.fill();ctx.fillStyle='#ff5a5a';ctx.beginPath();ctx.arc(0,-6,9,-.5,.6);ctx.lineTo(0,-6);ctx.fill();ctx.fillStyle='#4a8af0';ctx.beginPath();ctx.arc(0,-6,9,1.6,2.7);ctx.lineTo(0,-6);ctx.fill()}
          ctx.restore()}
        const drawE=[...ents()].sort((a,b)=>a.y-b.y);
        for(const e of drawE){
          if(e.kind==='boss'){if(e.out)continue;ctx.save();ctx.translate(e.x,e.y);if(e.hurt>0&&Math.floor(e.hurt*20)%2)ctx.globalAlpha=.6;if(e.act)ctx.translate(Math.sin(tt*50)*2,0);ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(0,2,40,10,0,0,7);ctx.fill();ctx.scale(5,5);A.drawPet(ctx,e.id,e.face);ctx.restore();
            ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(e.x-40,e.y+8,80,9,3);ctx.fill();ctx.fillStyle='#e8402c';ctx.beginPath();ctx.roundRect(e.x-39,e.y+9,78*e.hp/e.max,7,2);ctx.fill();
            ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(e.name,e.x,e.y+28);continue}
          if(e.kind==='mini'){ctx.save();ctx.translate(e.x,e.y);ctx.scale(1.8,1.8);A.drawPet(ctx,e.id,e.face);ctx.restore();continue}
          if(e.out){if(mode===2)continue;ctx.globalAlpha=.35}
          if(e.fall>0){ctx.save();ctx.translate(e.x,e.y);ctx.scale(e.fall,e.fall);A.drawAvatar(ctx,{...e.look,pet:'none'},e.face,0);ctx.restore();continue}
          const p=e.pet,fly=FLY.includes(p.id);ctx.save();ctx.translate(p.x,p.y+(fly?32:0));ctx.scale(1.5,1.5);if(p.tgt)ctx.rotate(Math.sin(tt*30)*.15);A.drawPet(ctx,p.id,p.face);drawFit(ctx,p.fit,p.face);ctx.restore();
          if(p.tgt&&p.big){ctx.strokeStyle='#ff8fb1';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y-4,12+Math.sin(tt*20)*2,0,7);ctx.stroke()}
          ctx.save();ctx.translate(e.x,e.y);if(e.hurt>0&&Math.floor(e.hurt*20)%2)ctx.globalAlpha=.5;A.drawAvatar(ctx,{...e.look,pet:'none'},e.face,0);ctx.restore();ctx.globalAlpha=e.out?.35:1;
          if(e.boots>0){ctx.fillStyle='#7fd3c6';ctx.fillRect(e.x-8,e.y-2,6,3);ctx.fillRect(e.x+2,e.y-2,6,3)}
          if(e.sup>=100&&!e.out){ctx.strokeStyle=`hsl(${tt*300%360},90%,65%)`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y-14,22,0,7);ctx.stroke()}
          ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(e.x-18,e.y+5,36,7,3);ctx.fill();ctx.fillStyle=mine(e)?'#ffc93c':mode===1&&e.team===0||human(e)?'#9bffb0':e.hp>40?'#7fd3c6':'#e8602c';ctx.beginPath();ctx.roundRect(e.x-17,e.y+6,34*e.hp/HP,5,2);ctx.fill();
          ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle=mine(e)?'#c8553d':mode===1&&e.team===0||human(e)?'#1f7a3a':'#0e2f3a';ctx.fillText(human(e)?tag(e):e.name+(mode===1&&e.team===0?' ★':''),e.x,e.y+22);
          if(mode===2){ctx.fillText(Math.floor(e.pts)+'',e.x,e.y+32)}ctx.globalAlpha=1}
        for(const r of rings){ctx.globalAlpha=1-r.t/.6;ctx.strokeStyle=r.col;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(r.x,r.y,r.r*(.4+r.t),r.r*(.4+r.t)*.7,0,0,7);ctx.stroke()}ctx.globalAlpha=1;
        for(const e of people){if(e.out)continue;if(e.shield>0){ctx.strokeStyle='#7b9e62';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y-14,20,0,7);ctx.stroke()}if(e.poison>0){ctx.fillStyle='#9bd46a';for(let i=0;i<3;i++)ctx.fillRect(e.x-8+i*8,e.y-44-((tt*30+i*7)%14),3,3)}}
        for(const b of balls){ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(b.x,b.y+16,10,4,0,0,7);ctx.fill();ctx.save();ctx.translate(b.x,b.y);ctx.rotate(tt*8);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,12,0,7);ctx.fill();ctx.fillStyle='#ff5a5a';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,12,0,1.05);ctx.fill();ctx.fillStyle='#4a8af0';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,12,2.1,3.15);ctx.fill();ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,12,4.2,5.25);ctx.fill();ctx.restore()}
        for(const d of drops){const k=Math.max(0,d.t);ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(d.x,d.y,10-k*6,4,0,0,7);ctx.fill();ctx.save();ctx.translate(d.x,d.y-k*300);ctx.rotate(tt*10);ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(6,5);ctx.lineTo(-6,5);ctx.fill();ctx.restore()}
        for(const s of shots){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.t*14);if(s.big)ctx.scale(1.6,1.6);ctx.fillStyle=s.by&&human(s.by)?'#ffc93c':s.by.kind==='boss'?'#9a5aff':s.by.team===0?'#9bffb0':'#f4f1e8';ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(5,4);ctx.lineTo(-5,4);ctx.fill();ctx.restore()}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,top+4);
        // pet button cooldown and super bar
        const U=guest()&&p2?p2:me,full=U.sup>=100,ready=(U===me?petCd:U.petCd||0)<=0;ctx.fillStyle=full?`hsla(${tt*300%360},80%,50%,.85)`:ready?'#c46a8acc':'#0e2f3a88';ctx.beginPath();ctx.roundRect(W-124,top+6,116,20,10);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';
        const MN=U===me?MYMOVE.name:A.petMove(U.pet.id).name;ctx.fillText(full?'SUPER ready! (Pet)':ready?MN+' ready!':MN+' '+Math.ceil(U===me?petCd:U.petCd)+'s',W-62,top+20);
        ctx.fillStyle='#0e2f3a88';ctx.beginPath();ctx.roundRect(W-124,top+29,116,7,3);ctx.fill();ctx.fillStyle=full?'#ff9ad5':'#ffc93c';ctx.beginPath();ctx.roundRect(W-123,top+30,114*U.sup/100,5,2);ctx.fill();
        if(U.mega>0||U.boots>0){ctx.fillStyle='#fff';ctx.textAlign='right';ctx.fillText((U.mega>0?'Mega shells x'+U.mega+'  ':'')+(U.boots>0?'Speed '+Math.ceil(U.boots)+'s':''),W-10,top+50)}
        ctx.textAlign='center';ctx.font='400 16px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle=p.c||'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        if(banner){ctx.globalAlpha=Math.min(1,banner.t*2);ctx.font='400 26px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(banner.txt,W/2,vh*.3);ctx.fillStyle='#ff9ad5';ctx.fillText(banner.txt,W/2,vh*.3);ctx.globalAlpha=1}
        if(pre>0){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=pre>.6?(mode===3?boss.name+'!':mode===2?'Hold the hill!':mode===1?'Team up!':'Pets ready...'):'Brawl!';ctx.strokeText(s,W/2,vh*.45);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.45)}
      }
    };
  }
});
})();
