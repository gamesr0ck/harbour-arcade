// Extras shared by the hub and the game shell: sound and music, daily challenge, quests,
// mystery chests, pet levels, the climber's home, toasts and the after-game rewards.
(()=>{
const A=Arcade,S=A.S;

/* ---------- sound effects and music (Web Audio, made on the fly, no files) ---------- */
let ac=null,sfxG=null,musG=null;
function audio(){
  if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    try{ac=new AC();const m=ac.createGain();m.connect(ac.destination);sfxG=ac.createGain();sfxG.gain.value=.32;sfxG.connect(m);musG=ac.createGain();musG.gain.value=.09;musG.connect(m)}catch(e){ac=null;return null}}
  if(ac.state==='suspended')ac.resume().catch(()=>{});return ac}
function tone(f,dur,type='square',vol=.5,slide=0,delay=0,out){const c=audio();if(!c)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,f+slide),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(out||sfxG);o.start(t);o.stop(t+dur+.03)}
function noise(dur,vol=.3,delay=0){const c=audio();if(!c)return;const n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=vol;s.connect(g);g.connect(sfxG);s.start(c.currentTime+delay)}
const SFX={
  jump:()=>tone(300,.14,'square',.18,320),
  coin:()=>{tone(988,.07,'square',.16);tone(1319,.16,'square',.16,0,.06)},
  click:()=>tone(620,.05,'triangle',.25),
  buy:()=>{tone(784,.08,'square',.18);tone(1047,.08,'square',.18,0,.07);tone(1568,.18,'square',.16,0,.14)},
  win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.26,'triangle',.38,0,i*.11)),
  lose:()=>[392,349,311,262].forEach((f,i)=>tone(f,.32,'triangle',.32,0,i*.17)),
  record:()=>{[784,988,1175,1568].forEach((f,i)=>tone(f,.2,'square',.16,0,i*.08));tone(2093,.5,'triangle',.25,0,.34)},
  level:()=>[523,784,1047,1568].forEach((f,i)=>tone(f,.3,'triangle',.3,0,i*.09)),
  chest:()=>{noise(.25,.25);[392,523,659,784,1047].forEach((f,i)=>tone(f,.22,'square',.14,0,.25+i*.07))},
  rare:()=>[659,831,988,1319,1661,1976].forEach((f,i)=>tone(f,.3,'triangle',.3,0,i*.08)),
  hit:()=>{noise(.08,.25);tone(180,.1,'square',.2,-80)},
  go:()=>{tone(523,.12,'square',.2);tone(784,.25,'square',.22,0,.12)},
  boom:()=>{noise(.3,.4);tone(110,.3,'sine',.45,-60)},
  splash:()=>noise(.2,.16),
  stomp:()=>{tone(220,.1,'square',.22,240);tone(440,.12,'square',.16,0,.06)},
  door:()=>{noise(.15,.18);tone(260,.18,'sawtooth',.14,180)},
  alarm:()=>[880,660,880,660].forEach((f,i)=>tone(f,.14,'square',.16,0,i*.15)),
  zap:()=>tone(1200,.06,'square',.08,-700),
  page:()=>{noise(.1,.08);tone(700,.08,'triangle',.15,200)}
};
let lastS={};
A.sfx=n=>{if(S.mute||!SFX[n])return;const now=performance.now();if(now-(lastS[n]||0)<(n==='coin'?70:40))return;lastS[n]=now;try{SFX[n]()}catch(e){}};
// Coins: most games burst gold sparkles when you grab something, so a gold puff plays the coin sound.
const GOLDS=['#ffc93c','#ffe48a','#ffd23c','#ffcf3c','#f2c14e'];
const puff0=A.puff;A.puff=(arr,x,y,n,c,sp)=>{if(A.curId&&GOLDS.includes(c)&&n<=14)A.sfx('coin');return puff0(arr,x,y,n,c,sp)};

// Background music: a gentle sea-shanty style loop, faster while you play.
const SCALE=[0,2,4,7,9],CH=[[0,4,7],[9,12,16],[5,9,12],[7,11,14]];
let musT=0,step=0,musOn=false,mode='hub';
function midi(n){return 440*Math.pow(2,(n-69)/12)}
function musicTick(){const c=ac;if(!c||!musOn)return;const bpm=mode==='boss'?172:mode==='play'?132:100,sl=60/bpm/2;
  while(musT<c.currentTime+.25){const bar=Math.floor(step/8)%4,ch=CH[bar],s=step%8,root=48+ch[0];
    if(s===0||s===4)tone(midi(root-12),sl*1.8,'triangle',.5,0,musT-c.currentTime,musG);
    if(s%2===0)tone(midi(60+ch[(s/2)%3]),sl*.9,'square',.12,0,musT-c.currentTime,musG);
    const r=(step*7+bar*3)%11;if(s%2===1&&r<7){const n=72+SCALE[(r+bar)%5]+(r>4?12:0);tone(midi(n),sl*.8,'triangle',.22,0,musT-c.currentTime,musG)}
    musT+=sl;step++}}
setInterval(musicTick,90);
A.music=m=>{if(m)mode=m;const want=!S.mute&&S.music&&!document.hidden;if(want&&!musOn){const c=audio();if(!c)return;musOn=true;musT=c.currentTime+.1}else if(!want)musOn=false};
// Browsers only allow sound after a tap or key press.
const wake=()=>{audio();A.music()};addEventListener('pointerdown',wake,{capture:true});addEventListener('keydown',wake,{capture:true});
document.addEventListener('visibilitychange',()=>A.music());
A.setMute=v=>{S.mute=v;A.save();A.music();if(!v)A.sfx('click')};
A.setMusic=v=>{S.music=v;A.save();A.music()};

/* ---------- toasts ---------- */
A.toast=(html,ms=2600)=>{let box=document.getElementById('toasts');if(!box){box=document.createElement('div');box.id='toasts';document.body.appendChild(box)}
  while(box.children.length>=3)box.firstChild.remove();const t=document.createElement('div');t.className='toast';t.innerHTML=html;box.appendChild(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),400)},ms)};
A.metaTrophies=()=>{const got=A.checkMeta();for(const t of got){A.toast(`<b>Trophy!</b> ${A.esc(t.name)} (+${Math.round(t.gold*(1+.25*(S.upg.hunter||0)))} gold)`);A.sfx('record')}if(got.length)A.save();return got};

/* ---------- days ---------- */
const dkey=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
A.today=()=>dkey(new Date());
A.yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return dkey(d)};
function hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return(n^(n>>>16))>>>0}

/* ---------- daily challenge ---------- */
const playable=()=>A.games.filter(g=>!g.hidden);
A.dailyGame=()=>{const L=playable().filter(g=>g.id!=='rush');return L[hash(A.today())%L.length]};
A.dailyInfo=()=>{const g=A.dailyGame(),D=S.daily,day=A.today();
  if(D.day!==day){D.day=day;D.done=false;D.game=g.id;const b=S.best[g.id]||0;D.target=A.CPU_GAMES.includes(g.id)?0:Math.max(1,Math.ceil(b*.6));A.save()}
  const streak=D.last===day||D.last===A.yesterday()?D.streak:0,cpu=A.CPU_GAMES.includes(g.id);
  const goal=cpu?(g.id==='rush'?'Beat at least one boss':'Finish in the top 2'):D.target>1?`Score at least ${g.fmt(D.target)}`:'Finish a game';
  return{game:g,done:D.done,streak,goal,prize:50+10*Math.min(7,streak+1)}};
function dailyPassed(ev){const D=S.daily;if(A.CPU_GAMES.includes(ev.game))return ev.place>=1&&ev.place<=2;return ev.score>=(D.target||0)}

/* ---------- quests ---------- */
const QK={
  play:{n:[3,4,5],text:n=>`Play ${n} games`,g:10},
  win:{n:[1,2,3],text:n=>`Win ${n} game${n>1?'s':''} against CPUs`,g:30},
  podium:{n:[2,3,4],text:n=>`Finish in the top 2 against CPUs ${n} times`,g:18},
  variety:{n:[3,4],text:n=>`Play ${n} different games`,g:14},
  gold:{n:[100,150,250],text:n=>`Earn ${n} gold from games`,g:.35},
  record:{n:[1,2],text:n=>n>1?`Set ${n} new personal bests`:'Set a new personal best',g:35},
  game:{n:[2],text:(n,q)=>`Play ${(A.games.find(g=>g.id===q.g)||{}).name||'a game'} ${n} times`,g:15},
  daily:{n:[1],text:()=>'Finish the daily challenge',g:40},
  chest:{n:[1],text:()=>'Open a mystery chest',g:30},
  boss:{n:[1,2],text:n=>`Beat ${n} boss${n>1?'es':''} in Boss Rush`,g:35},
  tour:{n:[1],text:()=>'Finish a tournament',g:60}
};
A.quests=()=>{const Q=S.quests,day=A.today();
  if(Q.day!==day){Q.day=day;Q.bonus=false;const r=k=>hash(day*31+k);const kinds=Object.keys(QK),pick=[];let i=0;
    while(pick.length<3&&i<50){const k=kinds[r(i++)%kinds.length];if(!pick.includes(k))pick.push(k)}
    if(!pick.includes('play')&&!pick.includes('variety'))pick[2]='play';
    Q.list=pick.map((k,j)=>{const ns=QK[k].n,n=ns[r(100+j)%ns.length],q={k,n,p:0,claimed:false};if(k==='game'){const L=playable();q.g=L[r(200+j)%L.length].id}
      q.gold=Math.round(k==='gold'?n*QK[k].g:QK[k].g*n+20);q.xp=30+10*j;return q});A.save()}
  return Q.list.map(q=>({...q,text:QK[q.k]?QK[q.k].text(q.n,q):'',done:q.p>=q.n}))};
A.questEvent=(k,amt=1,extra)=>{A.quests();let hit=[];for(const q of S.quests.list){if(q.k!==k||q.p>=q.n)continue;if(k==='game'&&extra!==q.g)continue;
  if(k==='variety'){q.seen=q.seen||[];if(q.seen.includes(extra))continue;q.seen.push(extra)}
  q.p=Math.min(q.n,q.p+amt);if(q.p>=q.n)hit.push(q)}return hit.map(q=>QK[q.k].text(q.n,q))};
A.claimQuest=i=>{const q=S.quests.list[i];if(!q||q.claimed||q.p<q.n)return null;q.claimed=true;S.gold+=q.gold;const lv=A.gainXP(q.xp);S.stat.quests++;
  let chest=false;if(!S.quests.bonus&&S.quests.list.every(x=>x.claimed)){S.quests.bonus=true;S.chests++;chest=true}A.save();return{gold:q.gold,xp:q.xp,lv,chest}};

/* ---------- pets: levels and tricks ---------- */
A.PET_TRICKS=[[1,'Wave'],[2,'Spin'],[4,'Hop'],[6,'Flip'],[8,'Dance'],[10,'Sparkle']];
// Every kind of pet has its own tricks (name + animation), unlocked at pet levels 1, 2, 4, 6, 8 and 10.
const TLV=[1,2,4,6,8,10];
const FAM={
  crab:[['Claw wave','wave'],['Sideways scuttle','scuttle'],['Claw clap','wiggle'],['Shell spin','spin'],['Crab dance','dance'],['Golden glow','sparkle']],
  bird:[['Wing flap','wiggle'],['Loop the loop','loop'],['Hover hop','hop'],['Dive','flip'],['Barrel roll','spin'],['Feather shower','feathers']],
  flipper:[['Flipper clap','wiggle'],['Belly slide','scuttle'],['Ball balance','hop'],['Backflip','flip'],['Big splash','splash'],['Bubble ring','bubbles']],
  fish:[['Fin wiggle','wiggle'],['Swim circle','loop'],['Bubble blow','bubbles'],['Leap','flip'],['Puff up','grow'],['Rainbow splash','sparkle']],
  dragon:[['Tail swish','wiggle'],['Roar','grow'],['Fly loop','loop'],['Fire breath','fire'],['Spiral','spin'],['Sparkle storm','sparkle']],
  ice:[['Tail swish','wiggle'],['Roar','grow'],['Fly loop','loop'],['Frost breath','frost'],['Spiral','spin'],['Snow storm','snow']],
  spooky:[['Wobble','wiggle'],['Vanish','vanish'],['Ink cloud','ink'],['Spin','spin'],['Bounce','hop'],['Glow','sparkle']],
  hopper:[['Wave','wave'],['Big hop','hop'],['Spin','spin'],['Flip','flip'],['Dance','dance'],['Sparkle','sparkle']],
  buzzy:[['Buzz','wiggle'],['Zoom','loop'],['Spin','spin'],['Hop','hop'],['Dance','dance'],['Sparkle','sparkle']],
  cat:[['Paw wave','wave'],['Pounce','hop'],['Chase tail','spin'],['Backflip','flip'],['Stretch','grow'],['Purr glow','sparkle']]};
const PETFAM={gemdragon:'dragon',clam:'crab',hamster:'hopper',griffin:'bird',crab:'crab',hermit:'crab',lobster:'crab',goldcrab:'crab',robo:'buzzy',gull:'bird',puffin:'bird',owl:'bird',parrot:'bird',phoenix:'dragon',penguin:'flipper',seal:'flipper',otter:'flipper',walrus:'flipper',dolphin:'flipper',narwhal:'flipper',
  shark:'fish',goldfish:'fish',clownfish:'fish',unicornfish:'fish',seahorse:'fish',manta:'fish',pufferfish:'fish',starwhale:'fish',dragon:'dragon',comet:'dragon',icedragon:'ice',
  ghost:'spooky',octopus:'spooky',minikraken:'spooky',jelly:'spooky',seaserpent:'spooky',axolotl:'hopper',snail:'spooky',frog:'hopper',starfish:'hopper',turtle:'hopper',duck:'buzzy',bee:'buzzy',ufo:'buzzy',cat:'cat',squid:'spooky',moonfish:'fish'};
A.petTricks=id=>(FAM[PETFAM[id]]||FAM.hopper).map(([n,a],i)=>[TLV[i],n,a]);
// Battle moves for Pet Brawl: each pet attacks its own way.
// dmg = x of the base charge hit, area = also hits rivals this close to the target, stun/ink/slow/poison seconds, shield/heal help you, knock pushes away, range = hits from afar.
const MOVES={
  pinch:{name:'Claw pinch',desc:'a huge pinch on one rival',dmg:1.4,stun:.8,col:'#d9563c'},
  peck:{name:'Dive peck',desc:'swoops in from the sky and pecks twice',dmg:1.2,stun:.5,range:1,col:'#f4f1e8'},
  slide:{name:'Belly slide',desc:'slides into a rival and knocks everyone nearby flying',dmg:.9,area:70,knock:260,col:'#bfe9ee'},
  fire:{name:'Fire breath',desc:'burns the target and everyone near it',dmg:.8,area:60,poison:3,col:'#e8602c'},
  frost:{name:'Frost breath',desc:'freezes the target solid for 2.5 seconds',dmg:.7,stun:2.5,col:'#9ad0f0'},
  ink:{name:'Ink squirt',desc:'covers rivals in ink so they go the wrong way',dmg:.6,area:70,ink:3,col:'#2b2140'},
  boo:{name:'Boo!',desc:'scares rivals so they run slowly for a while',dmg:.5,area:90,slow:4,range:1,col:'#e6ecf0'},
  sting:{name:'Sting',desc:'a sting that keeps hurting for a few seconds',dmg:.6,poison:4,col:'#ffd23c'},
  shell:{name:'Shell guard',desc:'bites, then guards you: no damage for 3 seconds',dmg:.6,shield:3,col:'#7b9e62'},
  zap:{name:'Laser zap',desc:'zaps from far away and stuns',dmg:1,stun:1,range:1,col:'#7fd3c6'},
  spikes:{name:'Spike burst',desc:'pokes every rival around it',dmg:.8,area:80,col:'#f2a541'},
  splash:{name:'Tidal splash',desc:'a big wave that knocks rivals back and slows them',dmg:.7,area:80,knock:200,slow:2,col:'#2a8a96'},
  horn:{name:'Horn charge',desc:'a hard horn hit that knocks the rival far away',dmg:1.3,knock:320,col:'#ffe48a'},
  chomp:{name:'Mega chomp',desc:'the biggest single bite of all',dmg:1.7,col:'#9aa7b4'},
  heal:{name:'Healing hug',desc:'bites, then heals you 20 HP',dmg:.6,heal:20,col:'#ff8fb1'},
  tongue:{name:'Tongue grab',desc:'pulls a rival in and stuns them',dmg:.8,stun:1.4,range:1,col:'#e8466a'},
  squeeze:{name:'Coil squeeze',desc:'wraps up a rival and stuns them for a long time',dmg:1,stun:2.2,col:'#2a6f8f'},
  pounce:{name:'Pounce',desc:'leaps on a rival and stuns them',dmg:1.1,stun:1.2,col:'#f2a541'},
  squeak:{name:'Squeak!',desc:'a squeak so loud every rival is stunned for a moment',dmg:.3,area:999,stun:.8,range:1,col:'#ffd23c'},
  bubble:{name:'Bubble trap',desc:'traps a rival in a bubble for 2 seconds',dmg:.6,stun:2,col:'#bfe9ee'}};
const PETMOVE={crab:'pinch',hermit:'shell',lobster:'pinch',goldcrab:'pinch',robo:'zap',gull:'peck',puffin:'peck',owl:'peck',parrot:'peck',phoenix:'fire',penguin:'slide',seal:'slide',otter:'slide',walrus:'slide',dolphin:'splash',narwhal:'horn',
  shark:'chomp',goldfish:'bubble',clownfish:'splash',unicornfish:'horn',seahorse:'bubble',manta:'slide',pufferfish:'spikes',starwhale:'splash',dragon:'fire',comet:'fire',icedragon:'frost',
  ghost:'boo',octopus:'ink',minikraken:'ink',jelly:'sting',seaserpent:'squeeze',axolotl:'heal',snail:'shell',frog:'tongue',starfish:'spikes',turtle:'shell',duck:'squeak',bee:'sting',ufo:'zap',cat:'pounce',squid:'ink',moonfish:'bubble',hamster:'pounce',griffin:'zap',clam:'shell',gemdragon:'zap'};
A.petMove=id=>({id:PETMOVE[id]||'pinch',...MOVES[PETMOVE[id]||'pinch']});
A.petLevelOf=xp=>{let lv=1,need=40;xp=xp||0;while(lv<10&&xp>=need){xp-=need;lv++;need=40*lv}return{lv,into:lv>=10?0:xp,need:lv>=10?0:need}};
A.petLv=id=>A.petLevelOf(S.petxp[id||S.look.pet]||0).lv;
A.petBonus=()=>{const p=S.look.pet;return p&&p!=='none'?.01*A.petLv(p):0};
A.petName=id=>(A.PETS.find(p=>p.id===id)||{}).name||'Pet';
A.gainPetXP=n=>{const p=S.look.pet;if(!p||p==='none')return null;const from=A.petLv(p);S.petxp[p]=(S.petxp[p]||0)+n;const to=A.petLv(p);return{from,to,pet:p}};

/* ---------- mystery chests ---------- */
const rarityOf=c=>c>=280?'epic':c>=150?'rare':'common';
A.RARITY={common:['Common','#7b9e62'],rare:['Rare','#5b7fd1'],epic:['Epic','#c46a8a']};
function chestPool(){const P=[];
  for(const [c,n,cost,pat] of A.BODIES)if(cost&&!S.owned.includes('c:'+(pat||c)))P.push({kind:'coat',key:'c:'+(pat||c),name:n+' coat',r:rarityOf(cost),c,pat});
  for(const h of A.HATS)if(h.cost&&!h.lv&&!S.owned.includes(h.id))P.push({kind:'hat',key:h.id,name:h.name,r:rarityOf(h.cost),id:h.id});
  for(const f of A.FACES)if(f.cost&&!S.owned.includes('f:'+f.id))P.push({kind:'face',key:'f:'+f.id,name:f.name+' face',r:rarityOf(f.cost),id:f.id});
  for(const p of A.PETS)if(p.cost&&!p.lv&&!S.owned.includes('p:'+p.id))P.push({kind:'pet',key:'p:'+p.id,name:p.name+' (pet)',r:rarityOf(p.cost+40),id:p.id});
  for(const h of A.HOME)if(!S.home.owned.includes(h.id))P.push({kind:'home',key:h.id,name:h.name+' (for your home)',r:h.chest?'epic':rarityOf(h.cost+60),id:h.id});
  return P}
A.openChest=()=>{if(S.chests<=0)return null;S.chests--;S.stat.chests++;let out;
  const pet=S.look.pet&&S.look.pet!=='none';
  if(pet&&Math.random()<.12){const g=A.gainPetXP(90);out={kind:'treat',name:'Pet treat',r:'rare',text:`${A.petName(S.look.pet)} gets +90 pet XP`+(g&&g.to>g.from?` and reaches level ${g.to}!`:'')}}
  else{const P=chestPool(),roll=Math.random(),want=roll<.1?'epic':roll<.38?'rare':'common';
    let L=P.filter(x=>x.r===want);if(!L.length)L=P;
    if(!L.length){const g=60+Math.floor(Math.random()*60);S.gold+=g;out={kind:'gold',name:g+' gold',r:'common',gold:g}}
    else{out=L[Math.floor(Math.random()*L.length)];if(out.kind==='home')S.home.owned.push(out.id);else S.owned.push(out.key)}}
  A.questEvent('chest');A.save();return out};
A.wearChestItem=it=>{if(it.kind==='coat'){S.look.body=it.c;S.look.coat=it.pat||''}else if(it.kind==='hat')S.look.hat=it.id;else if(it.kind==='face')S.look.face=it.id;else if(it.kind==='pet')S.look.pet=it.id;A.save()};

/* ---------- home: furniture, wallpaper and floors ---------- */
// Room is 360 x 240. Wall is y 0-120, floor 120-240. Floor items are drawn from their bottom middle; wall items from their middle.
const R=(c,x,y,w,h,col,r=2)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const O=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
A.HOME=[
  {id:'rug',name:'Round rug',cost:40,w:90,h:18,flat:1,draw:(c,x,y)=>{O(c,x,y-9,45,9,'#c8553d');O(c,x,y-9,34,6.5,'#f2a541');O(c,x,y-9,20,4,'#ffe48a')}},
  {id:'plant',name:'Potted palm',cost:50,w:30,h:52,draw:(c,x,y)=>{R(c,x-10,y-16,20,16,'#c8553d',3);c.strokeStyle='#4f6b3e';c.lineWidth=4;c.lineCap='round';for(const a of[-1,-.4,.3,1]){c.beginPath();c.moveTo(x,y-16);c.quadraticCurveTo(x+a*10,y-44,x+a*20,y-36);c.stroke()}}},
  {id:'lamp',name:'Floor lamp',cost:60,w:22,h:66,draw:(c,x,y)=>{R(c,x-8,y-4,16,4,'#33415c');R(c,x-1.5,y-56,3,52,'#33415c');c.fillStyle='#ffe48a';c.beginPath();c.moveTo(x-11,y-50);c.lineTo(x+11,y-50);c.lineTo(x+7,y-66);c.lineTo(x-7,y-66);c.fill();c.fillStyle='#ffe48a22';c.beginPath();c.arc(x,y-54,26,0,7);c.fill()}},
  {id:'bed',name:'Bunk bed',cost:120,w:96,h:56,draw:(c,x,y)=>{R(c,x-48,y-56,6,56,'#8a6247');R(c,x+42,y-56,6,56,'#8a6247');R(c,x-44,y-22,88,12,'#5b7fd1',3);R(c,x-44,y-26,22,8,'#fff',3);R(c,x-44,y-50,88,10,'#c46a8a',3);R(c,x-44,y-54,22,7,'#fff',3);R(c,x-48,y-10,96,6,'#6b4a36')}},
  {id:'sofa',name:'Comfy sofa',cost:110,w:84,h:40,draw:(c,x,y)=>{R(c,x-42,y-38,84,22,'#2a9d8f',8);R(c,x-36,y-22,72,14,'#3bb4a5',4);R(c,x-46,y-28,12,22,'#2a9d8f',5);R(c,x+34,y-28,12,22,'#2a9d8f',5);R(c,x-40,y-6,5,6,'#4a3326');R(c,x+35,y-6,5,6,'#4a3326')}},
  {id:'table',name:'Crate table',cost:45,w:50,h:30,draw:(c,x,y)=>{A.drawCrate(c,{x:x-25,y:y-26,w:50,h:26,c:'#c8a26a'});R(c,x-6,y-36,12,10,'#fdf6e9',2);c.fillStyle='#8a4a2a';c.fillRect(x-4,y-34,8,3)}},
  {id:'shelf',name:'Bookshelf',cost:90,w:46,h:74,draw:(c,x,y)=>{R(c,x-23,y-74,46,74,'#8a6247',3);const cs=['#c8553d','#5b7fd1','#ffc93c','#2a9d8f','#c46a8a','#7b9e62'];for(let r=0;r<3;r++){R(c,x-19,y-70+r*24,38,20,'#4a3326',1);for(let i=0;i<6;i++)R(c,x-17+i*6,y-68+r*24+(i%3),5,18-(i%3),cs[(i+r)%6],1)}}},
  {id:'tank',name:'Fish tank',cost:140,w:58,h:52,draw:(c,x,y)=>{R(c,x-26,y-18,52,18,'#33415c',2);R(c,x-29,y-52,58,36,'#bfe9eecc',4);R(c,x-27,y-34,54,16,'#2a8a96aa',3);const t=performance.now()/1000;for(let i=0;i<3;i++){const fx=x-18+((t*12+i*17)%36);O(c,fx,y-40+i*6,4,2.5,['#ffc93c','#e8602c','#c46a8a'][i])}c.fillStyle='#7b9e62';c.fillRect(x+14,y-30,2,12);c.fillRect(x+18,y-26,2,8)}},
  {id:'tv',name:'Retro telly',cost:100,w:52,h:48,draw:(c,x,y)=>{R(c,x-22,y-8,44,8,'#4a3326');R(c,x-26,y-46,52,38,'#33415c',6);const t=performance.now()/600;R(c,x-21,y-41,38,28,`hsl(${(t*40)%360},50%,60%)`,3);O(c,x+21,y-34,2.5,2.5,'#ffc93c');O(c,x+21,y-24,2.5,2.5,'#c8553d')}},
  {id:'beanbag',name:'Beanbag',cost:55,w:40,h:26,draw:(c,x,y)=>{O(c,x,y-12,20,13,'#e8602c');O(c,x-4,y-16,10,6,'#f28b5c')}},
  {id:'toybox',name:'Toy chest',cost:70,w:42,h:30,draw:(c,x,y)=>{R(c,x-21,y-24,42,24,'#c8553d',3);R(c,x-22,y-28,44,8,'#a8432f',4);R(c,x-3,y-24,6,7,'#ffc93c',1);O(c,x-12,y-30,5,5,'#5b7fd1');R(c,x+6,y-34,8,8,'#ffc93c',1)}},
  {id:'guitar',name:'Ukulele stand',cost:80,w:20,h:50,draw:(c,x,y)=>{c.strokeStyle='#4a3326';c.lineWidth=2;c.beginPath();c.moveTo(x-8,y);c.lineTo(x,y-20);c.lineTo(x+8,y);c.stroke();O(c,x,y-16,9,11,'#f2a541');O(c,x,y-16,3,3,'#4a3326');R(c,x-2,y-50,4,26,'#8a6247')}},
  {id:'arcade',name:'Arcade machine',cost:220,w:38,h:72,draw:(c,x,y)=>{R(c,x-19,y-72,38,72,'#2b2a5c',4);const t=performance.now()/300;R(c,x-14,y-62,28,22,`hsl(${(t*30)%360},70%,60%)`,2);R(c,x-16,y-36,32,8,'#c8553d',2);O(c,x-6,y-32,3,3,'#ffc93c');O(c,x+6,y-32,3,3,'#7fd3c6');c.fillStyle='#ffe48a';c.font='800 6px Nunito';c.textAlign='center';c.fillText('ARCADE',x,y-66)}},
  {id:'bottle',name:'Ship in a bottle',cost:65,w:36,h:26,draw:(c,x,y)=>{R(c,x-18,y-6,36,6,'#6b4a36',2);R(c,x-16,y-24,30,18,'#bfe9ee99',8);R(c,x+12,y-19,8,7,'#bfe9ee99',2);R(c,x+19,y-19,4,7,'#8a6247',1);R(c,x-10,y-12,18,4,'#8a6247',1);c.fillStyle='#fff';c.beginPath();c.moveTo(x-1,y-13);c.lineTo(x-1,y-22);c.lineTo(x+6,y-13);c.fill()}},
  {id:'drum',name:'Steel drum',cost:75,w:34,h:30,draw:(c,x,y)=>{R(c,x-15,y-22,30,22,'#9aa7b4',4);O(c,x,y-22,15,5,'#d8dde2');c.strokeStyle='#6f7c89';c.lineWidth=1;c.beginPath();c.moveTo(x-15,y-12);c.lineTo(x+15,y-12);c.stroke()}},
  {id:'window',name:'Sea window',cost:60,w:56,h:46,wall:1,draw:(c,x,y)=>{R(c,x-28,y-23,56,46,'#fdf6e9',4);const g=c.createLinearGradient(0,y-19,0,y+19);g.addColorStop(0,'#7fc0ea');g.addColorStop(.6,'#bfe9ee');g.addColorStop(.6,'#2a8a96');g.addColorStop(1,'#1f6f80');c.fillStyle=g;c.fillRect(x-24,y-19,48,38);c.fillStyle='#fdf6e9';c.fillRect(x-1.5,y-19,3,38);c.fillRect(x-24,y-1.5,48,3)}},
  {id:'painting',name:'Lighthouse painting',cost:70,w:46,h:36,wall:1,draw:(c,x,y)=>{R(c,x-23,y-18,46,36,'#c8a26a',2);c.fillStyle='#ffb07a';c.fillRect(x-19,y-14,38,28);c.fillStyle='#2a8a96';c.fillRect(x-19,y+4,38,10);R(c,x-3,y-10,6,16,'#f4f1e8',1);c.fillStyle='#c8553d';c.fillRect(x-3,y-4,6,4);c.fillStyle='#ffe48a';c.fillRect(x-2,y-13,4,3)}},
  {id:'clock',name:'Ship clock',cost:55,w:30,h:30,wall:1,draw:(c,x,y)=>{O(c,x,y,15,15,'#c8a26a');O(c,x,y,11,11,'#fdf6e9');const d=new Date(),h=(d.getHours()%12+d.getMinutes()/60)*Math.PI/6,m=d.getMinutes()*Math.PI/30;c.strokeStyle='#14303a';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(h)*6,y-Math.cos(h)*6);c.moveTo(x,y);c.lineTo(x+Math.sin(m)*9,y-Math.cos(m)*9);c.stroke()}},
  {id:'anchor',name:'Wall anchor',cost:50,w:30,h:38,wall:1,draw:(c,x,y)=>{c.strokeStyle='#33415c';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x,y-14);c.lineTo(x,y+14);c.moveTo(x-8,y-8);c.lineTo(x+8,y-8);c.stroke();c.beginPath();c.arc(x,y+4,12,.2,Math.PI-.2);c.stroke();c.lineWidth=2.5;c.beginPath();c.arc(x,y-18,4,0,7);c.stroke()}},
  {id:'ring',name:'Life ring',cost:45,w:34,h:34,wall:1,draw:(c,x,y)=>{c.lineWidth=8;for(let i=0;i<4;i++){c.strokeStyle=i%2?'#fff':'#c8553d';c.beginPath();c.arc(x,y,13,i*Math.PI/2,(i+1)*Math.PI/2);c.stroke()}}},
  {id:'flags',name:'Bunting flags',cost:35,w:80,h:24,wall:1,draw:(c,x,y)=>{c.strokeStyle='#4a3326';c.lineWidth=1;c.beginPath();c.moveTo(x-40,y-10);c.quadraticCurveTo(x,y+2,x+40,y-10);c.stroke();const cs=['#c8553d','#ffc93c','#2a9d8f','#5b7fd1','#c46a8a'];for(let i=0;i<7;i++){const fx=x-34+i*11,fy=y-9+Math.sin(i/6*Math.PI)*6;c.fillStyle=cs[i%5];c.beginPath();c.moveTo(fx-4,fy);c.lineTo(fx+4,fy);c.lineTo(fx,fy+10);c.fill()}}},
  {id:'map',name:'Treasure map',cost:65,w:44,h:34,wall:1,draw:(c,x,y)=>{R(c,x-22,y-17,44,34,'#e9dcc0',2);c.strokeStyle='#8a6247';c.setLineDash([3,3]);c.lineWidth=1.5;c.beginPath();c.moveTo(x-16,y+10);c.quadraticCurveTo(x-4,y-14,x+10,y+2);c.stroke();c.setLineDash([]);c.strokeStyle='#c8553d';c.lineWidth=2.5;c.beginPath();c.moveTo(x+7,y-1);c.lineTo(x+13,y+5);c.moveTo(x+13,y-1);c.lineTo(x+7,y+5);c.stroke()}},
  // Chest-only treasures
  {id:'statue',name:'Golden statue',cost:0,chest:1,w:34,h:62,draw:(c,x,y)=>{R(c,x-15,y-12,30,12,'#8a6247',2);c.save();c.translate(x,y-12);c.scale(1.6,1.6);A.drawAvatar(c,{body:'#d9b23c',coat:'gold',hat:'crown',face:'smile'},1,0,false);c.restore()}},
  {id:'crystal',name:'Crystal ball',cost:0,chest:1,w:26,h:34,draw:(c,x,y)=>{R(c,x-10,y-8,20,8,'#4a3326',2);const t=performance.now()/500;O(c,x,y-20,12,12,`hsla(${(t*40)%360},70%,75%,.9)`);O(c,x-4,y-24,3,3,'#fff')}},
  {id:'rainbow',name:'Rainbow lamp',cost:0,chest:1,w:20,h:64,draw:(c,x,y)=>{R(c,x-7,y-4,14,4,'#33415c');R(c,x-1.5,y-54,3,50,'#33415c');const t=performance.now()/400;c.fillStyle=`hsl(${(t*50)%360},80%,65%)`;c.beginPath();c.arc(x,y-56,9,0,7);c.fill();c.fillStyle=`hsla(${(t*50)%360},80%,65%,.18)`;c.beginPath();c.arc(x,y-56,30,0,7);c.fill()}},
  {id:'minilight',name:'Mini lighthouse',cost:0,chest:1,w:28,h:76,draw:(c,x,y)=>{c.fillStyle='#f4f1e8';c.beginPath();c.moveTo(x-12,y);c.lineTo(x-7,y-60);c.lineTo(x+7,y-60);c.lineTo(x+12,y);c.fill();c.fillStyle='#c8553d';c.fillRect(x-10.5,y-22,21,8);c.fillRect(x-9,y-44,18,8);R(c,x-8,y-70,16,10,'#ffe48a',2);c.fillStyle='#c8553d';c.beginPath();c.moveTo(x-9,y-70);c.lineTo(x,y-78);c.lineTo(x+9,y-70);c.fill();const t=performance.now()/800;c.fillStyle='#ffe48a33';c.beginPath();c.moveTo(x,y-65);c.lineTo(x+Math.cos(t)*60,y-75);c.lineTo(x+Math.cos(t)*60,y-55);c.fill()}},
  {id:'treasure',name:'Treasure pile',cost:0,chest:1,w:50,h:30,draw:(c,x,y)=>{O(c,x,y-6,24,8,'#d9b23c');for(const [dx,dy] of [[-14,-8],[-6,-12],[4,-10],[12,-7],[0,-16],[-10,-14],[8,-15]])O(c,x+dx,y+dy,5,5,'#ffc93c');R(c,x+8,y-26,12,10,'#c46a8a',2);O(c,x-12,y-20,4,4,'#7fd3c6')}}
];
A.WALLS=[['Cream','#f2e3c6',0],['Sea stripes','#bfe9ee',80],['Pink dots','#ffd1dc',80],['Starry night','#2b2a5c',150],['Kelp waves','#c9e4b4',100],['Sunset','#ffb07a',120]];
A.FLOORS=[['Planks','#a8784f',0],['Sand','#e9cf98',60],['Blue tiles','#5b7fd1',90],['Green carpet','#7b9e62',90],['Checker','#33415c',120]];
// Houses: each has its own room (furniture, wallpaper and floor are kept per house) and its own look.
const R2=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
A.HOUSES=[
  {id:'hut',name:'Beach hut',cost:0,wall:'#f2e3c6',floor:'#a8784f',
    ext:(c,w,h)=>{R2(c,0,0,w,h,'#9ad0f0');R2(c,0,h-14,w,14,'#e9cf98');R2(c,30,30,60,42,'#f2e3c6');c.fillStyle='#c8553d';c.beginPath();c.moveTo(24,32);c.lineTo(60,10);c.lineTo(96,32);c.fill();R2(c,52,48,16,24,'#8a6247');for(let x=32;x<88;x+=8)R2(c,x,30,3,42,'#00000010')}},
  {id:'boat',struct:1,name:'Houseboat',cost:400,wall:'#e9dcc0',floor:'#8a6247',
    ext:(c,w,h)=>{R2(c,0,0,w,h,'#bfe9ee');R2(c,0,h-22,w,22,'#2a8a96');c.fillStyle='#c8553d';c.beginPath();c.moveTo(10,h-34);c.lineTo(110,h-34);c.lineTo(98,h-16);c.lineTo(22,h-16);c.fill();R2(c,30,22,60,30,'#f4f1e8');R2(c,26,18,68,6,'#2a7f8f');for(const x of[40,60,80]){c.fillStyle='#2a8a96';c.beginPath();c.arc(x,37,5,0,7);c.fill()}},
    decor:(c,W,H,t)=>{c.fillStyle='#8a6247';for(const x of[60,180,300]){c.beginPath();c.arc(x,52,22,0,7);c.fill();const g=c.createLinearGradient(0,34,0,70);g.addColorStop(0,'#9ad0f0');g.addColorStop(.6,'#bfe9ee');g.addColorStop(.6,'#2a8a96');g.addColorStop(1,'#1f6f80');c.fillStyle=g;c.beginPath();c.arc(x,52,17,0,7);c.fill()}}},
  {id:'tree',name:'Treehouse',cost:600,lv:5,wall:'#c8a26a',floor:'#8a6247',
    ext:(c,w,h)=>{R2(c,0,0,w,h,'#9ad0f0');R2(c,52,30,16,h-30,'#6b4a36');c.fillStyle='#4f6b3e';for(const [x,y,r] of[[30,22,20],[60,12,24],[92,22,20],[60,28,18]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}R2(c,30,38,60,26,'#c8a26a');c.fillStyle='#8a4a2a';c.beginPath();c.moveTo(26,40);c.lineTo(60,26);c.lineTo(94,40);c.fill();R2(c,54,48,12,16,'#6b4a36')},
    decor:(c,W,H,t)=>{c.fillStyle='#00000014';for(let y=10;y<H*.5;y+=18)c.fillRect(0,y,W,3);c.fillStyle='#4f6b3e';for(let x=0;x<W;x+=22){c.beginPath();c.arc(x+11,4+Math.sin(x+t)*2,14,0,7);c.fill()}}},
  {id:'light',struct:1,name:'Lighthouse',cost:900,lv:10,wall:'#f4f1e8',floor:'#9aa7b4',
    ext:(c,w,h)=>{R2(c,0,0,w,h,'#ffb07a');R2(c,0,h-14,w,14,'#6b4a36');c.fillStyle='#f4f1e8';c.beginPath();c.moveTo(44,h-14);c.lineTo(52,16);c.lineTo(68,16);c.lineTo(76,h-14);c.fill();R2(c,46,30,28,8,'#c8553d');R2(c,44,52,32,8,'#c8553d');R2(c,52,6,16,10,'#ffe48a');c.fillStyle='#ffe48a55';c.beginPath();c.moveTo(60,11);c.lineTo(120,0);c.lineTo(120,22);c.fill()},
    decor:(c,W,H,t)=>{R2(c,0,H*.5-34,W,12,'#c8553d');c.fillStyle='#fdf6e9';c.beginPath();c.arc(W/2,44,26,0,7);c.fill();c.fillStyle='#2b2a5c';c.beginPath();c.arc(W/2,44,21,0,7);c.fill();c.fillStyle='#ffe48a66';c.beginPath();c.moveTo(W/2,44);c.arc(W/2,44,21,t%6.28,t%6.28+.6);c.fill()}},
  {id:'castle',name:'Sand castle',cost:1500,lv:15,wall:'#e9cf98',floor:'#d9bb80',
    ext:(c,w,h)=>{R2(c,0,0,w,h,'#9ad0f0');R2(c,0,h-12,w,12,'#e9cf98');R2(c,22,30,76,h-42,'#e0c28a');for(const x of[16,84]){R2(c,x,16,20,h-28,'#d9bb80');for(let i=0;i<3;i++)R2(c,x+i*7,10,5,6,'#d9bb80')}for(let i=0;i<6;i++)R2(c,26+i*12,24,7,6,'#e0c28a');c.fillStyle='#8a6247';c.beginPath();c.arc(60,h-24,10,Math.PI,0);c.fill();R2(c,50,h-24,20,12,'#8a6247');R2(c,25,2,2,14,'#6b4a36');c.fillStyle='#c8553d';c.fillRect(27,2,10,6)},
    decor:(c,W,H,t)=>{c.strokeStyle='#c9a76a';c.lineWidth=1.5;for(let y=0;y<H*.5;y+=16)for(let x=(y/16%2)*14;x<W;x+=28)c.strokeRect(x,y,28,16);for(const x of[70,290]){c.fillStyle=x<100?'#c8553d':'#5b7fd1';c.beginPath();c.moveTo(x-14,14);c.lineTo(x+14,14);c.lineTo(x+14,64);c.lineTo(x,54);c.lineTo(x-14,64);c.fill()}}},
  {id:'dome',name:'Underwater dome',cost:2200,lv:20,wall:'#2a8a96',floor:'#7fd3c6',
    ext:(c,w,h)=>{R2(c,0,0,w,h,'#1f6f80');c.fillStyle='#e9cf98';c.fillRect(0,h-10,w,10);c.fillStyle='#bfe9ee88';c.beginPath();c.arc(60,h-10,40,Math.PI,0);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.fillStyle='#ffc93c';c.beginPath();c.ellipse(20,20,6,3,0,0,7);c.fill();c.fillStyle='#fff9';for(const [x,y] of[[90,14],[96,24],[100,8]]){c.beginPath();c.arc(x,y,2,0,7);c.fill()}},
    decor:(c,W,H,t)=>{const g=c.createLinearGradient(0,0,0,H*.5);g.addColorStop(0,'#1f6f80');g.addColorStop(1,'#2a8a96');c.fillStyle=g;c.fillRect(0,0,W,H*.5);c.strokeStyle='#bfe9ee66';c.lineWidth=3;for(const x of[90,180,270]){c.beginPath();c.moveTo(x,0);c.lineTo(x,H*.5);c.stroke()}
      for(let i=0;i<4;i++){const x=((t*25+i*97)%(W+40))-20,y=20+i*22;c.fillStyle=['#ffc93c','#e8602c','#c46a8a','#7fd3c6'][i];c.beginPath();c.ellipse(x,y,8,4,0,0,7);c.fill();c.beginPath();c.moveTo(x-7,y);c.lineTo(x-13,y-4);c.lineTo(x-13,y+4);c.fill()}
      c.fillStyle='#ffffff55';for(let i=0;i<8;i++){c.beginPath();c.arc((i*53)%W,H*.5-((t*30+i*40)%(H*.5)),2.5,0,7);c.fill()}}},
  {id:'space',struct:1,name:'Space station',cost:3500,lv:30,wall:'#2b2a5c',floor:'#9aa7b4',
    ext:(c,w,h)=>{R2(c,0,0,w,h,'#14203a');c.fillStyle='#fff';for(let i=0;i<20;i++)c.fillRect((i*37)%w,(i*23)%h,1.5,1.5);R2(c,20,36,80,16,'#d8dde2');c.fillStyle='#d8dde2';c.beginPath();c.arc(60,44,16,0,7);c.fill();R2(c,4,30,14,28,'#5b7fd1');R2(c,102,30,14,28,'#5b7fd1');c.fillStyle='#7fd3c6';c.beginPath();c.arc(60,44,7,0,7);c.fill();c.fillStyle='#c46a8a';c.beginPath();c.arc(100,14,8,0,7);c.fill()},
    decor:(c,W,H,t)=>{c.fillStyle='#14203a';c.beginPath();c.roundRect(W/2-70,14,140,66,30);c.fill();c.fillStyle='#fff';for(let i=0;i<24;i++)c.fillRect(W/2-64+((i*41+t*6)%128),20+(i*17)%54,1.5,1.5);c.fillStyle='#c46a8a';c.beginPath();c.arc(W/2+40,40,12,0,7);c.fill();c.strokeStyle='#ffe48a88';c.lineWidth=2;c.beginPath();c.ellipse(W/2+40,40,20,5,-.3,0,7);c.stroke();
      c.strokeStyle='#d8dde2';c.lineWidth=5;c.beginPath();c.roundRect(W/2-70,14,140,66,30);c.stroke();c.fillStyle='#7fd3c6';for(const x of[30,W-30]){c.beginPath();c.arc(x,40,5+Math.sin(t*4)*1,0,7);c.fill()}}}
];
A.house=()=>A.HOUSES.find(x=>x.id===S.home.house)||A.HOUSES[0];
// Moving house keeps each house's own furniture, wallpaper and floor.
A.moveHouse=id=>{const h=S.home;if(id===h.house)return;h.rooms=h.rooms||{};h.rooms[h.house||'hut']={placed:h.placed,wall:h.wall,floor:h.floor};const r=h.rooms[id]||{placed:[],wall:0,floor:0};h.house=id;h.placed=r.placed;h.wall=r.wall;h.floor=r.floor;A.save()};
if(!S.home.house)S.home.house='hut';if(!Array.isArray(S.home.housesOwned))S.home.housesOwned=['hut'];
A.drawRoom=(c,W,H,sel)=>{const h=S.home,wall=A.WALLS[h.wall]||A.WALLS[0],floor=A.FLOORS[h.floor]||A.FLOORS[0],WY=H*.5;
  const HS=A.house(),tt=performance.now()/1000;c.fillStyle=h.wall===0?HS.wall:wall[1];c.fillRect(0,0,W,WY);
  if(h.wall===1){c.fillStyle='#ffffff80';for(let x=0;x<W;x+=24)c.fillRect(x,0,10,WY)}
  if(h.wall===2){c.fillStyle='#ffffffa0';for(let x=8;x<W;x+=20)for(let y=8;y<WY;y+=20){c.beginPath();c.arc(x+(y/20%2)*10,y,3,0,7);c.fill()}}
  if(h.wall===3){c.fillStyle='#ffe48a';for(let i=0;i<40;i++)c.fillRect((i*67)%W,(i*41)%WY,2,2)}
  if(h.wall===4){c.strokeStyle='#7b9e6288';c.lineWidth=3;for(let y=14;y<WY;y+=22){c.beginPath();for(let x=0;x<=W;x+=8)c.lineTo(x,y+Math.sin(x*.08)*4);c.stroke()}}
  if(h.wall===5){const g=c.createLinearGradient(0,0,0,WY);g.addColorStop(0,'#d9728a');g.addColorStop(1,'#ffe2b0');c.fillStyle=g;c.fillRect(0,0,W,WY)}
  c.fillStyle=h.floor===0?HS.floor:floor[1];c.fillRect(0,WY,W,H-WY);
  if(h.floor===0||h.floor===1){c.fillStyle='#00000018';for(let y=WY+14;y<H;y+=16)c.fillRect(0,y,W,2)}
  if(h.floor===2){c.strokeStyle='#ffffff40';c.lineWidth=1;for(let x=0;x<W;x+=24){c.beginPath();c.moveTo(x,WY);c.lineTo(x,H);c.stroke()}for(let y=WY;y<H;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}}
  if(h.floor===4){c.fillStyle='#f4f1e8';for(let x=0;x<W;x+=24)for(let y=WY;y<H;y+=24)if(((x+y-WY)/24)%2===0)c.fillRect(x,y,24,24)}
  if(HS.decor&&(h.wall===0||HS.struct))HS.decor(c,W,H,tt);
  c.fillStyle='#00000022';c.fillRect(0,WY,W,5);c.fillStyle='#fdf6e9';c.fillRect(0,WY-6,W,6);
  const items=h.placed.map((p,i)=>({p,i,d:A.HOME.find(x=>x.id===p.id)})).filter(o=>o.d);
  for(const o of items.filter(o=>o.d.wall))o.d.draw(c,o.p.x,o.p.y);
  for(const o of items.filter(o=>!o.d.wall&&o.d.flat))o.d.draw(c,o.p.x,o.p.y);
  return items.filter(o=>!o.d.wall&&!o.d.flat).sort((a,b)=>a.p.y-b.p.y)};
A.homeHit=(x,y)=>{const L=S.home.placed;for(let i=L.length-1;i>=0;i--){const p=L[i],d=A.HOME.find(z=>z.id===p.id);if(!d)continue;
  const top=d.wall?p.y-d.h/2:p.y-d.h,bot=d.wall?p.y+d.h/2:p.y;if(x>p.x-d.w/2-4&&x<p.x+d.w/2+4&&y>top-4&&y<bot+4)return i}return -1};
A.clampHome=(p,W,H)=>{const d=A.HOME.find(z=>z.id===p.id);if(!d)return;const WY=H*.5;p.x=A.clamp(p.x,d.w/2+2,W-d.w/2-2);
  if(d.wall)p.y=A.clamp(p.y,d.h/2+4,WY-d.h/2-8);else p.y=A.clamp(p.y,WY+12,H-2)};

/* ---------- after every finished game: daily, quests, chests, pet ---------- */
// ev = {game, place, score, gold, nb, cpu}. Returns {lines, gold, chests}
A.afterGame=ev=>{const lines=[],day=A.today();let gold=0,chests=0;
  A.dailyInfo();
  const D=S.daily;if(!D.done&&D.game===ev.game&&dailyPassed(ev)){const streak=D.last===A.yesterday()?D.streak+1:D.last===day?D.streak:1;D.streak=streak;D.last=day;D.done=true;S.stat.daily++;S.pearls+=2;
    const prize=50+10*Math.min(7,streak);gold+=prize;chests++;lines.push(`<p class="daily"><b>Daily challenge done!</b> +${prize} gold and a mystery chest. Streak: ${streak} day${streak>1?'s':''} &#128293;</p>`);A.questEvent('daily')}
  const done=[];const q=(k,a,x)=>done.push(...A.questEvent(k,a,x));
  q('play');q('variety',1,ev.game);q('game',1,ev.game);if(ev.gold>0)q('gold',ev.gold);if(ev.nb)q('record');
  if(ev.cpu&&ev.place===1)q('win');if(ev.cpu&&ev.place>=1&&ev.place<=2)q('podium');
  if(ev.game==='rush'&&ev.score>0)q('boss',ev.score);
  for(const t of done)lines.push(`<p class="questdone"><b>Quest done:</b> ${A.esc(t)}. Claim it in the arcade.</p>`);
  if(ev.cpu&&ev.place===1&&Math.random()<.3){chests++;lines.push('<p class="chestline"><b>You found a mystery chest!</b></p>')}
  const pet=S.look.pet;if(pet&&pet!=='none'){const lv=A.petLv(pet),pg=A.gainPetXP(10+Math.round(ev.gold/4));
    if(Math.random()<.06+.04*lv){const f=2*lv+Math.floor(Math.random()*(4+lv));gold+=f;lines.push(`<p class="petline">${A.esc(A.petName(pet))} grabbed ${f} gold for you!</p>`)}
    if(pg&&pg.to>pg.from){const tr=A.petTricks(pet).find(t=>t[0]===pg.to);lines.push(`<p class="petline"><b>${A.esc(A.petName(pet))} reached pet level ${pg.to}!</b>${tr?' New trick: '+tr[1]+'.':''}</p>`)}}
  S.chests+=chests;S.gold+=gold;return{lines,gold,chests}};
})();
