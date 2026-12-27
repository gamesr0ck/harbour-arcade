// Arena and arcade extras: Arena ranks, win streaks, rival of the day, leaderboard, Arena pass, weekly Arena cup,
// profile card, achievements, sticker book, friend codes, pet house, holiday events, dock mini-games,
// and weather / day-night on the main screen.
(()=>{
const A=Arcade,SAFE=ArcadeSafe,S=A.S,$=id=>document.getElementById(id);
const esc=A.esc;
S.ar=Object.assign({pts:0,best:0,streak:0,bestStreak:0,wins:0,won:[],sp:0,season:1,spGot:0,cupWeek:-1,cupWins:0,top1:0,ranksGot:[]},S.ar||{});
S.ach=S.ach||{};S.stk=S.stk||{};S.friends=S.friends||[];S.petH=S.petH||{};S.ev=S.ev||{};S.dock=S.dock||{};
const AR=S.ar;
const arenaIds=()=>A.games.filter(g=>!g.hidden&&A.CPU_GAMES.includes(g.id)).map(g=>g.id);
const gname=id=>(A.games.find(g=>g.id===id)||{}).name||id;
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))%2147483647;return h||1};
const rng=seed=>{let x=seed;return()=>(x=(x*16807)%2147483647)/2147483647};
const week=()=>Math.floor((Date.now()/864e5+3)/7);

// ---------- ranks ----------
const RANKS=[['Bronze',0,'#d08a4a','🥉'],['Silver',150,'#c8d0d8','🥈'],['Gold',400,'#ffc93c','🥇'],['Diamond',800,'#7fd3ff','💎'],['Champion',1400,'#ff6fa8','👑']];
const rankOf=p=>{let i=0;RANKS.forEach((r,k)=>{if(p>=r[1])i=k});return i};
A.arenaRank=()=>RANKS[rankOf(AR.pts)];
const RANKPRIZE=[null,{pearls:2,txt:'+2 pearls'},{pearls:3,gold:200,txt:'+3 pearls and 200 gold'},{gems:1,hat:'ar_diamond',txt:'+1 gem and the Diamond crown'},{gems:2,hat:'ar_champ',txt:'+2 gems and the Champion crown'}];

// ---------- rival of the day ----------
const RIVALS=['Pip','Marlo','Juno','Zip','Nix','Bram','Coral','Finn'];
A.arenaRival=()=>{const ids=arenaIds().filter(i=>i!=='rush');const r=rng(hash('rival'+A.today()));r();return{name:RIVALS[Math.floor(r()*RIVALS.length)],game:ids[Math.floor(r()*ids.length)]}};
const _cpu=A.cpu;A.cpu=()=>{const m=_cpu();if(A.curId&&A.curId===A.arenaRival().game&&!A.seq)return{...m,s:m.s*1.12,t:m.t*.85,e:m.e*.7};return m};

// ---------- leaderboard ----------
const LBN=['Pip','Marlo','Juno','Zip','Nix','Bram','Coral','Finn','Kai','Bo','Skye','Rory','Tess','Moss','Wren','Ollie','Pearl','Gus','Luna','Dash'];
A.arenaBoard=()=>{const day=Math.floor(Date.now()/864e5);const L=LBN.map((n,i)=>{const r=rng(hash('lb'+n));const base=60+r()*1500,grow=2+r()*9;return{name:n,pts:Math.round(base*(i<3?1.1:1)+grow*(day%60))}});
  L.push({name:'You',pts:AR.pts,me:1});L.sort((a,b)=>b.pts-a.pts||(b.me?1:0)-(a.me?1:0));return L};

// ---------- Arena pass ----------
const SPSTEP=60,SPN=30;
const SPPRIZE=i=>{const n=i+1;if(n===15)return{hat:'ar_helm',txt:'Arena helmet'};if(n===30)return{hat:'ar_laurel',txt:'Victory laurel'};if(n%10===0)return{gems:1,txt:'1 gem'};
  return[{gold:100,txt:'100 gold'},{tickets:5,txt:'5 tickets'},{pearls:2,txt:'2 pearls'},{chests:1,txt:'Mystery chest'},{goldTix:1,txt:'1 gold ticket'}][i%5]};
function give(p){if(!p)return;if(p.gold)S.gold+=p.gold;if(p.pearls)S.pearls=(S.pearls||0)+p.pearls;if(p.gems)S.gems=(S.gems||0)+p.gems;if(p.tickets)S.tickets=(S.tickets||0)+p.tickets;
  if(p.goldTix)S.goldTix=(S.goldTix||0)+p.goldTix;if(p.chests)S.chests=(S.chests||0)+p.chests;if(p.hat&&!S.owned.includes(p.hat))S.owned.push(p.hat);if(p.tokens)S.ev.tok=(S.ev.tok||0)+p.tokens}

// ---------- holiday events ----------
const EVENTS={
  winter:{name:'Winter Festival',icon:'❄️',col:'#7fd3ff',tok:'snowflakes',hats:[['ev_winter_0','Santa hat',30],['ev_winter_1','Reindeer antlers',40],['ev_winter_2','Snowflake crown',60]]},
  spooky:{name:'Spooky Week',icon:'🎃',col:'#ff9a3c',tok:'candy',hats:[['ev_spooky_0','Witch hat',30],['ev_spooky_1','Pumpkin crown',40],['ev_spooky_2','Bat ears',60]]},
  hearts:{name:'Heart Day',icon:'💖',col:'#ff6fa8',tok:'hearts',hats:[['ev_hearts_0','Heart headband',30],['ev_hearts_1','Cupid halo',40],['ev_hearts_2','Love crown',60]]},
  spring:{name:'Spring Egg Hunt',icon:'🥚',col:'#9be38a',tok:'eggs',hats:[['ev_spring_0','Bunny ears',30],['ev_spring_1','Flower crown',40],['ev_spring_2','Golden egg hat',60]]},
  summer:{name:'Summer Splash',icon:'🌞',col:'#ffd34a',tok:'shells',hats:[['ev_summer_0','Sun hat',30],['ev_summer_1','Snorkel mask',40],['ev_summer_2','Surf crown',60]]},
  fair:{name:'Harbour Fair',icon:'🎡',col:'#c58bff',tok:'tickets',hats:[['ev_fair_0','Balloon hat',30],['ev_fair_1','Ringmaster hat',40],['ev_fair_2','Carousel crown',60]]}};
A.arenaEvent=()=>{const m=new Date().getMonth();const k=m===11||m===0?'winter':m===9?'spooky':m===1?'hearts':m===2||m===3?'spring':m>=5&&m<=7?'summer':'fair';return Object.assign({id:k},EVENTS[k])};
for(const k in EVENTS)for(const [id,name] of EVENTS[k].hats)A.HATS.push({id,name,cost:0,earn:EVENTS[k].name+' event'});
A.HATS.push({id:'ar_helm',name:'Arena helmet',cost:0,earn:'Arena pass step 15'},{id:'ar_laurel',name:'Victory laurel',cost:0,earn:'Arena pass step 30'},
  {id:'ar_diamond',name:'Diamond crown',cost:0,earn:'Reach Diamond rank in the Arena'},{id:'ar_champ',name:'Champion crown',cost:0,earn:'Reach Champion rank in the Arena'});
const _dh=A.drawHat;
A.drawHat=(ctx,hat,dk,face)=>{if(!hat||!/^(ar_|ev_)/.test(hat))return _dh(ctx,hat,dk,face);const t=performance.now()/1000;ctx.save();
  const crown=(c,gem)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-10,-27);ctx.lineTo(-10,-36);ctx.lineTo(-5,-31);ctx.lineTo(0,-39);ctx.lineTo(5,-31);ctx.lineTo(10,-36);ctx.lineTo(10,-27);ctx.closePath();ctx.fill();if(gem){ctx.fillStyle=gem;ctx.beginPath();ctx.arc(0,-31,2.4,0,7);ctx.fill()}};
  const em=(e,y=-32,sz=13)=>{ctx.font=sz+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e,0,y)};
  const band=c=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(-11,-29,22,4,2);ctx.fill()};
  switch(hat){
    case 'ar_helm':ctx.fillStyle='#c8d0d8';ctx.beginPath();ctx.arc(0,-22,13,Math.PI,0);ctx.fill();ctx.fillStyle='#9aa7b4';ctx.fillRect(-13,-23,26,3);ctx.fillStyle='#e8324a';ctx.beginPath();ctx.ellipse(0,-37,3.5,8,0,0,7);ctx.fill();break;
    case 'ar_laurel':for(const sx of [-1,1])for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#3fae5a':'#5ccf73';ctx.beginPath();ctx.ellipse(sx*(11-i*1.2),-24-i*2.6,2.4,4.6,sx*(.9-i*.25),0,7);ctx.fill()}ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.arc(0,-31,2.2,0,7);ctx.fill();break;
    case 'ar_diamond':ctx.shadowColor='#7fd3ff';ctx.shadowBlur=8+3*Math.sin(t*3);crown('#bfe9ff','#3a8fd8');break;
    case 'ar_champ':ctx.shadowColor='#ffd34a';ctx.shadowBlur=10+4*Math.sin(t*3);crown('#ffc93c','#e8324a');ctx.shadowBlur=0;em('⚔️',-44,9);break;
    case 'ev_winter_0':ctx.fillStyle='#e8324a';ctx.beginPath();ctx.moveTo(-12,-26);ctx.quadraticCurveTo(2,-46,14,-34);ctx.lineTo(10,-26);ctx.closePath();ctx.fill();band('#fff');ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(14,-34,3.5,0,7);ctx.fill();break;
    case 'ev_winter_1':ctx.strokeStyle='#8a5a32';ctx.lineWidth=2.4;ctx.lineCap='round';for(const sx of [-1,1]){ctx.beginPath();ctx.moveTo(sx*6,-26);ctx.lineTo(sx*10,-40);ctx.moveTo(sx*8.5,-35);ctx.lineTo(sx*14,-37);ctx.stroke()}break;
    case 'ev_winter_2':ctx.shadowColor='#bfe9ff';ctx.shadowBlur=8;crown('#e8f6ff','#7fd3ff');ctx.shadowBlur=0;em('❄️',-44,9);break;
    case 'ev_spooky_0':ctx.fillStyle='#2b2140';ctx.beginPath();ctx.ellipse(0,-27,16,3.5,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-9,-28);ctx.lineTo(4,-50);ctx.lineTo(9,-28);ctx.closePath();ctx.fill();ctx.fillStyle='#ff9a3c';ctx.fillRect(-8,-32,16,3);break;
    case 'ev_spooky_1':crown('#ff9a3c','#2b2140');em('🎃',-44,9);break;
    case 'ev_spooky_2':ctx.fillStyle='#2b2140';for(const sx of [-1,1]){ctx.beginPath();ctx.moveTo(sx*4,-26);ctx.lineTo(sx*13,-40);ctx.lineTo(sx*13,-26);ctx.closePath();ctx.fill()}break;
    case 'ev_hearts_0':band('#ff6fa8');em('💖',-34,12);break;
    case 'ev_hearts_1':ctx.strokeStyle='#ffd34a';ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(0,-38+Math.sin(t*3),10,3,0,0,7);ctx.stroke();em('💘',-30,9);break;
    case 'ev_hearts_2':ctx.shadowColor='#ff6fa8';ctx.shadowBlur=8;crown('#ff8fb8','#e8324a');break;
    case 'ev_spring_0':ctx.fillStyle='#fff';for(const sx of [-1,1]){ctx.beginPath();ctx.ellipse(sx*6,-38,3.5,11,sx*.15,0,7);ctx.fill()}ctx.fillStyle='#ffb3c8';for(const sx of [-1,1]){ctx.beginPath();ctx.ellipse(sx*6,-38,1.6,7,sx*.15,0,7);ctx.fill()}break;
    case 'ev_spring_1':for(let i=0;i<5;i++){ctx.fillStyle=['#ff6fa8','#ffd34a','#c58bff','#7fd3ff','#ff9a3c'][i];ctx.beginPath();ctx.arc(-10+i*5,-28-Math.sin(i/4*Math.PI)*3,3,0,7);ctx.fill()}break;
    case 'ev_spring_2':ctx.shadowColor='#ffd34a';ctx.shadowBlur=8;ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.ellipse(0,-34,8,10,0,0,7);ctx.fill();ctx.fillStyle='#fff7c0';ctx.fillRect(-7,-35,14,2);break;
    case 'ev_summer_0':ctx.fillStyle='#f2d38a';ctx.beginPath();ctx.ellipse(0,-27,18,4,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(0,-28,9,Math.PI,0);ctx.fill();ctx.fillStyle='#e8602c';ctx.fillRect(-9,-31,18,3);break;
    case 'ev_summer_1':ctx.fillStyle='#7fd3ffaa';ctx.strokeStyle='#3a8fd8';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-11,-24,22,9,4);ctx.fill();ctx.stroke();ctx.fillStyle='#ffd34a';ctx.fillRect(10,-36,3,14);break;
    case 'ev_summer_2':crown('#7fd3ff','#ffd34a');em('🌊',-44,9);break;
    case 'ev_fair_0':ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-27);ctx.lineTo(0,-38);ctx.stroke();ctx.fillStyle='#e8324a';ctx.beginPath();ctx.ellipse(Math.sin(t*2)*2,-44,6,8,0,0,7);ctx.fill();break;
    case 'ev_fair_1':ctx.fillStyle='#c8324a';ctx.beginPath();ctx.ellipse(0,-27,14,3,0,0,7);ctx.fill();ctx.fillRect(-8,-44,16,17);ctx.fillStyle='#ffd34a';ctx.fillRect(-8,-31,16,3);break;
    case 'ev_fair_2':crown('#c58bff','#ffd34a');em('🎠',-44,9);break;
  }ctx.restore()};

// ---------- after every game ----------
const _ag=A.afterGame;
A.afterGame=ev=>{const r=_ag(ev),lines=[];let gold=0;const id=ev.game,placed=ev.place>=1;
  // achievements + stickers
  const a=S.ach[id]=S.ach[id]||{p:0,w:0};a.p++;if(ev.cpu&&ev.place===1)a.w++;
  const st=S.stk[id]||0,newSt=(ev.cpu?ev.place===1:ev.nb)?2:1;if(newSt>st){S.stk[id]=newSt;lines.push(`<p class="arline">&#127775; ${newSt===2?'Gold sticker':'New sticker'}: <b>${esc(gname(id))}</b> for your sticker book!</p>`);
    const n=Object.keys(S.stk).length;if(st===0&&n%10===0){S.chests++;lines.push(`<p class="arline">&#128210; ${n} stickers collected: +1 mystery chest!</p>`)}}
  // Arena
  if(ev.cpu&&placed){const r0=rankOf(AR.pts),dp=[0,25,12,4][ev.place]??-6;AR.pts=Math.max(0,AR.pts+dp);AR.best=Math.max(AR.best,AR.pts);
    lines.push(`<p class="arline">&#9876;&#65039; Arena points: ${dp>=0?'+':''}${dp} (${AR.pts}, ${RANKS[rankOf(AR.pts)][3]} ${RANKS[rankOf(AR.pts)][0]})</p>`);
    const r1=rankOf(AR.pts);if(r1>r0)for(let k=r0+1;k<=r1;k++)if(!AR.ranksGot.includes(k)){AR.ranksGot.push(k);give(RANKPRIZE[k]);lines.push(`<p class="arline big">${RANKS[k][3]} <b>Rank up: ${RANKS[k][0]}!</b> ${RANKPRIZE[k].txt}</p>`)}
    if(ev.place===1){AR.wins++;AR.streak++;AR.bestStreak=Math.max(AR.bestStreak,AR.streak);if(!AR.won.includes(id))AR.won.push(id);
      if(AR.streak>=2){const b=Math.min(100,10*(AR.streak-1));gold+=b;lines.push(`<p class="arline">&#128293; ${AR.streak} wins in a row! +${b} streak gold</p>`)}
      const rv=A.arenaRival();if(id===rv.game&&!A.seq){gold+=ev.gold;lines.push(`<p class="arline">&#128520; You beat today's rival ${rv.name}! Double gold: +${ev.gold}</p>`)}}
    else{if(AR.streak>=2)lines.push(`<p class="arline">Win streak ended at ${AR.streak}.</p>`);AR.streak=0}
    // pass
    const before=Math.floor(AR.sp/SPSTEP);AR.sp+=Math.max(0,dp)+5;let after=Math.floor(AR.sp/SPSTEP);
    for(let i=before;i<Math.min(after,SPN);i++){const pz=SPPRIZE(i);give(pz);lines.push(`<p class="arline">&#127915; Arena pass step ${i+1}: ${pz.txt}!</p>`)}
    if(after>=SPN){AR.season++;AR.sp-=SPN*SPSTEP;lines.push(`<p class="arline big">&#127881; Arena pass season done! Season ${AR.season} starts now.</p>`)}
    const lb=A.arenaBoard();if(lb[0].me&&!AR.top1){AR.top1=1;lines.push('<p class="arline big">&#127942; You are #1 on the Arena leaderboard!</p>')}}
  // holiday event tokens
  const E=A.arenaEvent();if(S.ev.id!==E.id){S.ev.id=E.id;S.ev.tok=0}const tk=3+(ev.place===1?2:0);S.ev.tok=(S.ev.tok||0)+tk;lines.push(`<p class="arline">${E.icon} ${E.name}: +${tk} ${E.tok} (${S.ev.tok})</p>`);
  // happy pet bonus
  const pet=S.look.pet;if(pet&&pet!=='none'&&happy(pet)>=70){A.gainPetXP(5);lines.push(`<p class="arline">&#128062; ${esc(A.petName(pet))} is happy: +5 bonus pet XP</p>`)}
  for(const t of A.checkMeta())lines.push(`<p class="arline">&#127942; Trophy: <b>${esc(t.name)}</b> (+${t.gold} gold)</p>`);
  S.gold+=gold;r.gold+=gold;r.lines.push(...lines);return r};
A.arenaCupDone=k=>{const w=week();let out='';if(k==='gold'&&AR.cupWeek!==w){AR.cupWeek=w;AR.cupWins++;give({gold:500,pearls:5,goldTix:2});out='<p class="arline big">&#127942; <b>Weekly Arena Cup won!</b> +500 gold, 5 pearls and 2 gold tickets</p>'}
  else if(k==='gold')out='<p class="arline">You already won this week\'s Arena Cup prize. Come back next week!</p>';A.save();return out};
A.startWeeklyCup=()=>{const L=arenaIds().filter(i=>i!=='rush'),r=rng(hash('cup'+week())),list=[];while(list.length<8&&L.length)list.push(L.splice(Math.floor(r()*L.length),1)[0]);A.seq={kind:'wcup',list,i:0,pts:0,res:[]};A.open(list[0],true)};

// ---------- trophies (hub-only, zero-arg tests) ----------
A.TROPHIES.push({id:'ar_silver',name:'Silver fighter',desc:'Reach Silver rank in the Arena',gold:100,test:()=>AR.best>=150},
  {id:'ar_gold',name:'Gold fighter',desc:'Reach Gold rank in the Arena',gold:200,test:()=>AR.best>=400},
  {id:'ar_champ',name:'Arena Champion',desc:'Reach Champion rank in the Arena',gold:500,test:()=>AR.best>=1400},
  {id:'ar_streak',name:'Unstoppable',desc:'Win 10 Arena games in a row',gold:300,test:()=>AR.bestStreak>=10},
  {id:'ar_all',name:'Arena master',desc:'Win every Arena game at least once',gold:800,test:()=>{const ids=arenaIds();return ids.length>0&&ids.every(i=>AR.won.includes(i))}},
  {id:'ar_top',name:'Top of the board',desc:'Reach #1 on the Arena leaderboard',gold:300,test:()=>!!AR.top1},
  {id:'ar_cup',name:'Weekly winner',desc:'Win the Weekly Arena Cup',gold:250,test:()=>AR.cupWins>0},
  {id:'stk_all',name:'Sticker collector',desc:'Get a sticker from 50 games',gold:300,test:()=>Object.keys(S.stk).length>=50},
  {id:'friend1',name:'Best buddies',desc:'Add a friend code',gold:50,test:()=>S.friends.length>0});

// ---------- pets ----------
function happy(id){const h=S.petH[id];if(!h)return 60;const hrs=(Date.now()-h.t)/36e5;return Math.max(0,Math.round(h.v-hrs*6))}
function setHappy(id,v){S.petH[id]={v:Math.min(100,v),t:Date.now()}}
const ownedPets=()=>A.PETS.filter(p=>p.id!=='none'&&(S.owned.includes('p:'+p.id)||S.look.pet===p.id||p.lv&&A.level()>=p.lv&&!p.earn&&!p.pearl&&!p.gem));

// ---------- friend codes ----------
const codeOf=look=>'HA-'+btoa(unescape(encodeURIComponent(JSON.stringify({b:look.body,h:look.hat,f:look.face,c:look.coat,p:look.pet})))).replace(/=+$/,'');
const parseCode=c=>{try{const s=c.trim().replace(/^HA-/i,'');const o=JSON.parse(decodeURIComponent(escape(atob(s))));if(!o||typeof o.b!=='string')return null;return SAFE.look(A,{body:o.b,hat:o.h,face:o.f,coat:o.c,pet:o.p})}catch(e){return null}};

// ---------- screen ----------
const sec=document.createElement('section');sec.id='xs';sec.className='hub tscreen';sec.hidden=true;
sec.innerHTML=`<header class="top"><button class="back" id="xsback" aria-label="Back to the arcade">&#8249; Arcade</button><h1 id="xstitle"></h1><div class="purse" title="Gold"><i class="coin"></i><b id="xsgold">0</b><span>gold</span></div></header>
<section class="panel tpage xpage"><nav class="tabs" id="xstabs"></nav><div id="xsbody"></div></section>`;
$('troph').after(sec);
let page=null,tab=null;
const PAGES={arena:{title:'⚔️ Harbour Arena hall',tabs:[['ranks','Ranks'],['board','Leaderboard'],['pass','Arena pass'],['cup','Weekly cup']]},
  me:{title:'⭐ My profile',tabs:[['profile','Profile'],['ach','Achievements'],['stk','Sticker book'],['friends','Friends']]},
  pets:{title:'🐾 Pet house',tabs:[]},event:{title:'Event',tabs:[]}};
A.openXS=(p,t)=>{page=p;bookOn=false;tab=t||(PAGES[p].tabs[0]||[])[0];$('hub').hidden=true;sec.hidden=false;window.scrollTo(0,0);renderXS()};
$('xsback').onclick=()=>{sec.hidden=true;$('hub').hidden=false;A.refreshHub&&A.refreshHub()};
function tabsHTML(){return PAGES[page].tabs.map(([k,l])=>`<button data-xt="${k}" aria-selected="${k===tab}">${l}</button>`).join('')}
function renderXS(){const P=PAGES[page];$('xstitle').textContent=page==='event'?A.arenaEvent().icon+' '+A.arenaEvent().name:P.title;$('xsgold').textContent=S.gold;$('xstabs').innerHTML=tabsHTML();$('xstabs').hidden=!P.tabs.length;
  for(const b of $('xstabs').children)b.onclick=()=>{tab=b.dataset.xt;A.sfx('click');renderXS()};
  const B=$('xsbody');B.innerHTML=({ranks:pRanks,board:pBoard,pass:pPass,cup:pCup,profile:pProfile,ach:pAch,stk:pStk,friends:pFriends}[tab]||(page==='pets'?pPets:pEvent))();
  B.querySelectorAll('canvas[data-av]').forEach(cv=>{const look=JSON.parse(cv.dataset.av);const c=cv.getContext('2d');cv.width=cv.width;c.setTransform(cv.width/80,0,0,cv.width/80,0,0);c.translate(40,64);c.scale(1.4,1.4);A.drawAvatar(c,look,1,0,false)});
  B.querySelectorAll('canvas[data-pet]').forEach(cv=>{const c=cv.getContext('2d');c.setTransform(cv.width/80,0,0,cv.width/80,0,0);c.translate(40,52);c.scale(1.8,1.8);try{A.drawPet(c,cv.dataset.pet,1)}catch(e){}});
  B.querySelectorAll('canvas[data-g]').forEach(cv=>{const g=A.games.find(x=>x.id===cv.dataset.g);const c=cv.getContext('2d');c.setTransform(cv.width/120,0,0,cv.height/86,0,0);try{g.thumb(c,120,86)}catch(e){}});
  B.querySelectorAll('canvas[data-sk]').forEach(cv=>cv.getContext('2d').drawImage(thumbOf(cv.dataset.sk),0,0,cv.width,cv.height));
  B.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act,b.dataset.v));if($('bookcv')){drawBook();$('bookcv').onclick=bookTap}}
const bar=(f,col)=>`<div class="tbar"><i style="width:${Math.round(Math.min(1,f)*100)}%;${col?'background:'+col:''}"></i></div>`;
function pRanks(){const ri=rankOf(AR.pts),R=RANKS[ri],N=RANKS[ri+1],rv=A.arenaRival();
  return`<div class="arrank" style="--rk:${R[2]}"><span>${R[3]}</span><div><b>${R[0]} rank</b><small>${AR.pts} Arena points${N?` · ${N[1]-AR.pts} more for ${N[3]} ${N[0]}`:' · Top rank!'}</small>${bar(N?(AR.pts-R[1])/(N[1]-R[1]):1,R[2])}</div></div>
  <p class="sub">Win Arena games for points: 1st +25, 2nd +12, 3rd +4, lower places −6. Ranking up gives prizes.</p>
  <div class="arrow">${RANKS.map((r,i)=>`<div class="arpill${i<=ri?' got':''}" style="--rk:${r[2]}">${r[3]} ${r[0]}<small>${r[1]} pts${RANKPRIZE[i]?' · '+RANKPRIZE[i].txt:''}</small></div>`).join('')}</div>
  <div class="arcard"><b>&#128520; Rival of the day: ${rv.name}</b><span>${rv.name} plays extra tough in <b>${esc(gname(rv.game))}</b> today. Beat them for <b>double gold</b>!</span><button class="go" data-act="play" data-v="${rv.game}">Play ${esc(gname(rv.game))}</button></div>
  <div class="arcard"><b>&#128293; Win streak: ${AR.streak}</b><span>Every Arena win in a row adds bonus gold (up to +100). Best streak: ${AR.bestStreak}. Total Arena wins: ${AR.wins}.</span></div>`}
function pBoard(){const L=A.arenaBoard();return`<p class="sub">You and 20 CPU players. The CPUs gain points every day, so keep winning to climb!</p><ol class="lboard">${L.map((e,i)=>`<li class="${e.me?'me':''}"><span>${i===0?'👑':i+1+'.'} ${esc(e.name)}</span><span>${RANKS[rankOf(e.pts)][3]} ${e.pts}</span></li>`).join('')}</ol>`}
function pPass(){const step=Math.floor(AR.sp/SPSTEP);return`<p class="sub">Season ${AR.season}. Every Arena game fills the pass (more for better places). ${SPSTEP} points per step.</p>${bar((AR.sp%SPSTEP)/SPSTEP,'#c58bff')}<p class="sub">Step ${Math.min(step+1,SPN)} of ${SPN}: ${AR.sp%SPSTEP}/${SPSTEP}</p>
  <div class="passgrid">${Array.from({length:SPN},(_,i)=>{const pz=SPPRIZE(i);return`<div class="pstep${i<step?' got':''}${pz.hat?' hat':''}"><b>${i+1}</b>${pz.hat?`<canvas width="80" height="80" data-av='${JSON.stringify({...S.look,hat:pz.hat})}'></canvas>`:''}<span>${pz.txt}</span></div>`}).join('')}</div>`}
function pCup(){const done=AR.cupWeek===week();return`<div class="arcard"><b>&#127942; Weekly Arena Cup</b><span>8 Arena games in a row, the same 8 for everyone all week. Get a gold cup to win <b>500 gold, 5 pearls and 2 gold tickets</b> (once a week).</span>
  <span>${done?'✅ You won this week\'s cup! You can still play for fun.':'Not won yet this week.'}</span><button class="go" data-act="cup">Start the Weekly Cup</button></div>
  <p class="sub">This week's games: ${(()=>{const L=arenaIds().filter(i=>i!=='rush'),r=rng(hash('cup'+week())),o=[];while(o.length<8&&L.length)o.push(L.splice(Math.floor(r()*L.length),1)[0]);return o.map(i=>esc(gname(i))).join(', ')})()}</p>`}
function pProfile(){const fav=Object.entries(S.ach).sort((a,b)=>b[1].p-a[1].p)[0],tw=Object.values(S.ach).reduce((s,a)=>s+a.w,0),plays=Object.values(S.ach).reduce((s,a)=>s+a.p,0);
  const items=A.HATS.filter(h=>S.owned.includes(h.id));const rare=items.find(h=>h.gem)||items.find(h=>/^(ar_|ev_)/.test(h.id))||items.find(h=>h.pearl)||items.find(h=>h.lv)||items[0];
  const R=A.arenaRank(),nT=A.TROPHIES.filter(t=>S.trophies[t.id]).length;
  return`<div class="profile"><canvas width="160" height="160" data-av='${JSON.stringify(S.look)}'></canvas><div><h2>My climber</h2>
  <p><b>Level ${A.level()}</b> · ${R[3]} ${R[0]} Arena rank</p><p>&#11088; Favourite game: <b>${fav?esc(gname(fav[0])):'Play some games!'}</b></p>
  <p>&#127942; Wins vs CPUs: <b>${tw}</b> · Games played: <b>${plays}</b></p><p>&#127941; Trophies: <b>${nT}</b> of ${A.TROPHIES.length}</p>
  <p>&#128142; Rarest item: <b>${rare?esc(rare.name):'None yet'}</b></p><p>&#127775; Stickers: <b>${Object.keys(S.stk).length}</b> · &#129450; ${S.pearls||0} pearls · &#128142; ${S.gems||0} gems</p></div></div>`}
function pAch(){const L=A.games.filter(g=>!g.hidden);let stars=0;const rows=L.map(g=>{const a=S.ach[g.id]||{p:0,w:0},cpu=A.CPU_GAMES.includes(g.id);
  const goals=[[a.p>=1,'Play it'],[a.p>=10,'Play 10 times'],cpu?[a.w>=1,'Win vs CPUs']:[a.p>=25,'Play 25 times']];const n=goals.filter(x=>x[0]).length;stars+=n;
  return`<div class="achrow"><canvas width="60" height="43" data-g="${g.id}"></canvas><div><b>${esc(g.name)}</b>${bar(n/3,'#ffc93c')}<small>${goals.map(x=>(x[0]?'⭐':'☆')+' '+x[1]).join(' · ')}</small></div></div>`});
  return`<h2>${stars} of ${L.length*3} stars</h2>${bar(stars/(L.length*3),'#ffc93c')}<p class="sub">Every game has 3 stars to earn.</p><div class="achlist">${rows.join('')}</div>`}
let bookOn=false,bookPg=0,bookSel=null,bookPick=-1;S.book=S.book||Array.from({length:10},()=>[]);
// sticker books: classic is free; themed books and extra pages are bought in the Shop's Stickers tab
const BOOKS=[{id:'classic',name:'Classic book',cost:0,cover:'#8a5a32',pages:['#fff3d6','#e3f4ff','#ffe3ee','#e6f7df','#efe6ff','#fff0c8','#dff7f4','#ffe8d6','#e8ecff','#f7f7f7'],deco:'lines'},
  {id:'ocean',name:'Ocean book',cost:200,cover:'#1c5a8a',pages:['#cfeeff','#b8e2f8','#d8f4ff','#c4ecf0'],deco:'bubbles'},
  {id:'space',name:'Space book',cost:250,cover:'#1a1440',pages:['#2a2a5c','#1e2a50','#33275a','#20345a'],deco:'stars'},
  {id:'dragon',name:'Dragon book',cost:300,cover:'#8a1a1a',pages:['#ffe2c8','#ffd8b0','#ffe8d0','#ffd0b8'],deco:'scales'},
  {id:'candy',name:'Candy book',cost:200,cover:'#ff6fa8',pages:['#ffe3ee','#fff0f6','#f0e6ff','#e6fff6'],deco:'dots'},
  {id:'jungle',name:'Jungle book',cost:250,cover:'#2a6a2a',pages:['#e6f7df','#d8f0c8','#eef8e0','#dcf2d4'],deco:'leaves'}];
S.books=S.books||{classic:S.book};S.bookCur=S.bookCur&&S.books[S.bookCur]?S.bookCur:'classic';
const PG=()=>S.books[S.bookCur],BK=()=>BOOKS.find(b=>b.id===S.bookCur);
A.buyBook=id=>{const b=BOOKS.find(x=>x.id===id);if(!b||S.books[id]||S.gold<b.cost)return false;S.gold-=b.cost;S.books[id]=Array.from({length:10},()=>[]);A.sfx('buy');A.save();return true};
A.buyPages=id=>{const P=S.books[id];if(!P||P.length>=40||S.gold<50)return false;S.gold-=50;for(let i=0;i<5;i++)P.push([]);A.sfx('buy');A.save();return true};
function pBook(){const mine=A.games.filter(g=>!g.hidden&&S.stk[g.id]),bought=S.stkBuy.map(id=>[id,shopStk(id)]);
  return`<div class="bookbar"><button class="alt" data-act="bookoff">⬅ Back to sticker list</button><button class="alt" data-act="pg" data-v="-1" ${bookPg?'':'disabled'}>◀ Page</button><b>Page ${bookPg+1} of ${PG().length}</b><button class="alt" data-act="pg" data-v="1" ${bookPg<PG().length-1?'':'disabled'}>Page ▶</button>${bookPick>=0?'<button class="go" data-act="unstick">🗑 Take off</button>':''}</div>
  <p class="sub">${bookSel?'Now tap the page to stick it on!':bookPick>=0?'Tap the page to move it, or press Take off.':'Pick one of your stickers below, then tap the page to stick it. Tap a sticker on the page to move it.'}</p>
  <div class="bookbar">${BOOKS.filter(b=>S.books[b.id]).map(b=>`<button class="${b.id===S.bookCur?'go':'alt'}" data-act="book" data-v="${b.id}" style="border-left:6px solid ${b.cover}">📕 ${b.name}</button>`).join('')}${PG().length<40?`<button class="alt" data-act="pages" ${S.gold>=50?'':'disabled'}>+ 5 pages (50 gold)</button>`:''}</div>
  <canvas id="bookcv" width="640" height="440"></canvas>
  <h3>My stickers (${mine.length+bought.length})</h3>${mine.length+bought.length?`<div class="stkgrid tray">${bought.map(([id,[e,n]])=>`<button class="stk s1${bookSel===id?' sel':''}" data-act="bsel" data-v="${id}"><canvas width="96" height="69" data-sk="${id}"></canvas><span>${esc(n)}</span></button>`).join('')}${mine.map(g=>`<button class="stk s${S.stk[g.id]}${bookSel===g.id?' sel':''}" data-act="bsel" data-v="${g.id}"><canvas width="96" height="69" data-g="${g.id}"></canvas><span>${esc(g.name)}</span></button>`).join('')}</div>`:'<p class="sub">No stickers yet. Finish a game to get one, or buy some in the Shop!</p>'}`}
const SHOPSTK=[['🌟','Shining star',20,'#ffe48a'],['💖','Big heart',20,'#ffc8dc'],['🌈','Rainbow',30,'#d8f0ff'],['🦄','Unicorn',40,'#f0d8ff'],['🐉','Dragon',60,'#ffd2b8'],['🦖','Dino',40,'#d8f5c8'],['🚀','Rocket',40,'#d8e4ff'],['🏆','Trophy',50,'#fff0b0'],
  ['🍕','Pizza',25,'#ffe2c0'],['🍦','Ice cream',25,'#ffe8f0'],['🐶','Puppy',30,'#f5e6d0'],['🐱','Kitty',30,'#ffeccc'],['🦈','Shark',40,'#cfe9ff'],['🐙','Octopus',40,'#ffd8e8'],['⚽','Soccer ball',20,'#e6f7df'],['🎮','Game pad',35,'#e0dcff'],
  ['👑','Crown',80,'#fff0b0'],['💎','Diamond',100,'#d8f6ff'],['🌋','Volcano',50,'#ffd2c0'],['❄️','Snowflake',25,'#e8f6ff'],['🎃','Pumpkin',25,'#ffe2c0'],['🏴‍☠️','Pirate flag',45,'#e0e0e0'],['🤖','Robot',45,'#dfe6ee'],['🌊','Big wave',30,'#cfeeff']];
A.SHOPSTK=SHOPSTK;S.stkBuy=S.stkBuy||[];const isShopStk=id=>/^s_\d+$/.test(id),shopStk=id=>SHOPSTK[+id.slice(2)];
const thumbCache={};function thumbOf(id){if(thumbCache[id])return thumbCache[id];if(isShopStk(id)){const [e,,,bg]=shopStk(id),c=document.createElement('canvas');c.width=120;c.height=86;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,120,86);x.font='58px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,60,46);return thumbCache[id]=c}const g=A.games.find(x=>x.id===id),c=document.createElement('canvas');c.width=120;c.height=86;try{g.thumb(c.getContext('2d'),120,86)}catch(e){}return thumbCache[id]=c}
function drawBook(){const cv=$('bookcv');if(!cv)return;const c=cv.getContext('2d'),W=640,H=440;const B=BK(),dark=B.id==='space';c.fillStyle=B.cover;c.fillRect(0,0,W,H);c.fillStyle=B.pages[bookPg%B.pages.length];c.beginPath();c.roundRect(14,14,W-28,H-28,14);c.fill();
  c.save();c.beginPath();c.roundRect(14,14,W-28,H-28,14);c.clip();const r=rng(hash(B.id+bookPg));
  if(B.deco==='lines'){c.strokeStyle='#0000000d';c.lineWidth=1;for(let y=50;y<H-20;y+=30){c.beginPath();c.moveTo(30,y);c.lineTo(W-30,y);c.stroke()}}
  else if(B.deco==='bubbles'){c.strokeStyle='#ffffffaa';c.lineWidth=2;for(let i=0;i<26;i++){c.beginPath();c.arc(r()*W,r()*H,4+r()*14,0,7);c.stroke()}c.fillStyle='#3a8fd833';c.beginPath();c.moveTo(14,H-60);for(let x=14;x<=W;x+=40)c.quadraticCurveTo(x+20,H-75,x+40,H-60);c.lineTo(W,H);c.lineTo(14,H);c.fill()}
  else if(B.deco==='stars'){for(let i=0;i<90;i++){c.fillStyle=`rgba(255,255,255,${.3+r()*.7})`;c.fillRect(r()*W,r()*H,1+r()*2,1+r()*2)}c.fillStyle='#c58bff55';c.beginPath();c.arc(W*.85,H*.2,34,0,7);c.fill()}
  else if(B.deco==='scales'){c.strokeStyle='#c8602c22';c.lineWidth=2;for(let y=20;y<H;y+=22)for(let x=(y/22%2)*18;x<W;x+=36){c.beginPath();c.arc(x,y,18,0,Math.PI);c.stroke()}}
  else if(B.deco==='dots'){for(let i=0;i<60;i++){c.fillStyle=['#ff6fa855','#7fd3ff55','#ffd34a66','#9be38a55'][i%4];c.beginPath();c.arc(r()*W,r()*H,4+r()*6,0,7);c.fill()}}
  else if(B.deco==='leaves'){for(let i=0;i<22;i++){c.save();c.translate(r()*W,r()*H);c.rotate(r()*6);c.fillStyle=['#3fae5a44','#5ccf7344','#2a8a4a33'][i%3];c.beginPath();c.ellipse(0,0,22,9,0,0,7);c.fill();c.restore()}}
  c.restore();c.fillStyle=dark?'#ffffff40':'#00000030';c.font='800 16px Nunito,sans-serif';c.textAlign='center';c.fillText('Page '+(bookPg+1),W/2,H-24);
  PG()[bookPg].forEach((k,i)=>{const s=S.stk[k.id]===2;c.save();c.translate(k.x,k.y);c.rotate(k.r||0);c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=3;c.fillStyle=s?'#ffc93c':'#fff';c.beginPath();c.roundRect(-55,-40,110,80,14);c.fill();c.shadowColor='transparent';
    c.save();c.beginPath();c.roundRect(-50,-35,100,70,10);c.clip();c.drawImage(thumbOf(k.id),-50,-35,100,70);c.restore();if(i===bookPick){c.strokeStyle='#e8324a';c.lineWidth=4;c.setLineDash([8,6]);c.strokeRect(-58,-43,116,86)}c.restore()})}
function bookTap(e){const cv=$('bookcv'),r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width,y=(e.clientY-r.top)*440/r.height,P=PG()[bookPg];
  if(bookSel){if(P.length>=12){A.sfx('hit');return}P.push({id:bookSel,x:A.clamp(x,70,570),y:A.clamp(y,55,385),r:(Math.random()-.5)*.3});bookSel=null;A.sfx('buy')}
  else if(bookPick>=0){const k=P[bookPick];k.x=A.clamp(x,70,570);k.y=A.clamp(y,55,385);bookPick=-1;A.sfx('click')}
  else{let hit=-1;P.forEach((k,i)=>{if(Math.abs(x-k.x)<55&&Math.abs(y-k.y)<40)hit=i});if(hit<0)return;bookPick=hit;A.sfx('click')}A.save();renderXS()}
function pStk(){if(bookOn)return pBook();const L=A.games.filter(g=>!g.hidden),n=L.filter(g=>S.stk[g.id]).length;
  return`<button class="go bookgo" data-act="bookon">📖 My stickers: place them in your book</button><h2>${n} of ${L.length} stickers</h2>${bar(n/L.length,'#ff6fa8')}<p class="sub">Finish a game to get its sticker. Win it vs CPUs (or set a new record) for the gold sticker. Every 10 stickers gives a mystery chest.</p>
  <div class="stkgrid">${L.map(g=>{const s=S.stk[g.id]||0;return`<div class="stk s${s}"><canvas width="96" height="69" data-g="${g.id}"></canvas><span>${s?esc(g.name):'???'}</span></div>`}).join('')}</div>`}
function pFriends(){const my=codeOf(S.look);return`<div class="arcard"><b>&#129309; Your friend code</b><span>Give this code to a friend so they can see your climber.</span><input class="fcode" readonly value="${my}" onclick="this.select()"><button class="go" data-act="copy">Copy my code</button></div>
  <div class="arcard"><b>Add a friend</b><span>Type their name and paste their code.</span><input class="fcode" id="fname" placeholder="Friend's name" maxlength="16"><input class="fcode" id="fcode" placeholder="HA-..."><button class="go" data-act="addf">Add friend</button><span id="ferr"></span></div>
  ${A.tradeCard||''}<div class="friends">${S.friends.length?S.friends.map((f,i)=>`<div class="friend"><canvas width="100" height="100" data-av='${JSON.stringify(f.look).replace(/'/g,'&#39;')}'></canvas><b>${esc(f.name)}</b><button class="alt" data-act="delf" data-v="${i}">Remove</button></div>`).join(''):'<p class="sub">No friends added yet.</p>'}</div>`}
function pPets(){const L=ownedPets();if(!L.length)return'<p class="sub">You don\'t have a pet yet. Get one in the Shop (Pets tab)!</p>';
  return`<p class="sub">Feed your pets and play with them to keep them happy. A happy pet (70 or more) gives bonus pet XP after every game. Happiness slowly drops over time.</p><div class="pethouse">${L.map(p=>{const h=happy(p.id);
  return`<div class="petcard${S.look.pet===p.id?' on':''}"><canvas width="110" height="110" data-pet="${p.id}"></canvas><b>${esc(p.name)}</b><small>Level ${A.petLv(p.id)} · ${h>=70?'😄 Happy':h>=40?'🙂 Okay':'😢 Sad'} ${h}</small>${bar(h/100,h>=70?'#5ccf73':h>=40?'#ffc93c':'#ff6f6f')}
  <div class="row"><button class="go" data-act="feed" data-v="${p.id}">🍖 Feed (5 gold)</button><button class="alt" data-act="playpet" data-v="${p.id}">🎾 Play</button>${S.look.pet===p.id?'':`<button class="alt" data-act="usepet" data-v="${p.id}">Take along</button>`}</div></div>`}).join('')}</div>`}
function pEvent(){const E=A.arenaEvent();if(S.ev.id!==E.id){S.ev.id=E.id;S.ev.tok=0}
  return`<div class="arcard" style="--ev:${E.col}"><b>${E.icon} ${E.name} is on now!</b><span>Every game you play gives ${E.tok} (3, or 5 if you win). Spend them on event hats you can only get now. When the event changes, new hats arrive.</span><span>You have <b>${S.ev.tok||0} ${E.tok}</b>.</span></div>
  <div class="pethouse">${E.hats.map(([id,name,cost])=>{const own=S.owned.includes(id);return`<div class="petcard"><canvas width="110" height="110" data-av='${JSON.stringify({...S.look,hat:id})}'></canvas><b>${esc(name)}</b>
  ${own?(S.look.hat===id?'<small>Wearing</small>':`<button class="alt" data-act="wear" data-v="${id}">Wear it</button>`):`<button class="go" data-act="evbuy" data-v="${id}" ${S.ev.tok>=cost?'':'disabled'}>${cost} ${E.tok}</button>`}</div>`}).join('')}</div>`}
function act(a,v){const R=()=>{A.save();renderXS()};
  if(a==='play'){sec.hidden=true;A.open(v)}else if(a==='cup'){sec.hidden=true;A.startWeeklyCup()}
  else if(a==='copy'){const c=codeOf(S.look);navigator.clipboard&&navigator.clipboard.writeText(c).catch(()=>{});A.sfx('click')}
  else if(a==='addf'){const look=parseCode($('fcode').value),name=($('fname').value||'Friend').trim().slice(0,16);if(!look){$('ferr').textContent='That code doesn\'t look right. Check it and try again.';return}
    S.friends.unshift({name,look});S.friends=S.friends.slice(0,8);A.sfx('buy');A.checkMeta();R()}
  else if(a==='delf'){S.friends.splice(+v,1);R()}
  else if(a==='feed'){if(S.gold<5)return;S.gold-=5;setHappy(v,happy(v)+25);A.sfx('coin');R()}
  else if(a==='playpet'){setHappy(v,happy(v)+15);A.sfx('jump');R()}
  else if(a==='usepet'){S.look.pet=v;A.sfx('click');R()}
  else if(a==='evbuy'){const E=A.arenaEvent(),h=E.hats.find(x=>x[0]===v);if(!h||S.ev.tok<h[2])return;S.ev.tok-=h[2];S.owned.push(v);A.sfx('buy');R()}
  else if(a==='wear'){S.look.hat=v;A.sfx('click');R()}
  else if(a==='bookon'){bookOn=true;bookSel=null;bookPick=-1;A.sfx('click');R()}else if(a==='bookoff'){bookOn=false;R()}
  else if(a==='pg'){bookPg=A.clamp(bookPg+(+v),0,PG().length-1);bookSel=null;bookPick=-1;A.sfx('click');R()}
  else if(a==='bsel'){bookSel=bookSel===v?null:v;bookPick=-1;A.sfx('click');R()}
  else if(a==='book'){S.bookCur=v;bookPg=0;bookSel=null;bookPick=-1;A.sfx('click');R()}else if(a==='pages'){if(A.buyPages(S.bookCur))R()}
  else if(a==='unstick'){if(bookPick>=0)PG()[bookPg].splice(bookPick,1);bookPick=-1;A.sfx('click');R()}}

// ---------- shop: Stickers tab ----------
{const tb=document.createElement('button');tb.setAttribute('role','tab');tb.dataset.t='stickers';tb.innerHTML='&#127775; Stickers';$('tabs').appendChild(tb);
 const pane=document.createElement('div');pane.className='pane';pane.dataset.p='stickers';pane.hidden=true;document.querySelector('#shop .pane[data-p="track"]').after(pane);
 const render=()=>{pane.innerHTML=`<h3>📕 Sticker books</h3><p class="sub">Every book starts with 10 pages. Add 5 more pages for 50 gold (up to 40 pages).</p><div class="stkgrid">${BOOKS.map(b=>{const own=S.books[b.id];
   return`<div class="stk s1 bookshop"><div class="bcover" style="background:${b.cover}"><span>${esc(b.name)}</span></div>${own?`<small>${own.length} pages</small>${own.length<40?`<button class="alt sbuy" data-bp="${b.id}" ${S.gold>=50?'':'disabled'}>+5 pages · 50</button>`:'<small>Full!</small>'}`:`<button class="go sbuy" data-bb="${b.id}" ${S.gold>=b.cost?'':'disabled'}>${b.cost} gold</button>`}</div>`}).join('')}</div>
   <h3>🌟 Stickers</h3><p class="sub">Buy stickers with gold, then put them in your sticker book (Profile → Sticker book → My stickers). You own ${S.stkBuy.length} of ${SHOPSTK.length}.</p><div class="stkgrid">${SHOPSTK.map(([e,n,c],i)=>{const id='s_'+i,own=S.stkBuy.includes(id);
   return`<div class="stk s${own?1:0}" style="filter:none"><canvas width="96" height="69" data-sk="${id}"></canvas><span>${esc(n)}</span>${own?'<small>Owned</small>':`<button class="go sbuy" data-sb="${id}" ${S.gold>=c?'':'disabled'}>${c} gold</button>`}</div>`}).join('')}</div>`;
   pane.querySelectorAll('canvas[data-sk]').forEach(cv=>cv.getContext('2d').drawImage(thumbOf(cv.dataset.sk),0,0,cv.width,cv.height));
   pane.querySelectorAll('[data-bb]').forEach(b=>b.onclick=()=>{if(A.buyBook(b.dataset.bb)){A.refreshHub&&A.refreshHub();render()}});
   pane.querySelectorAll('[data-bp]').forEach(b=>b.onclick=()=>{if(A.buyPages(b.dataset.bp)){A.refreshHub&&A.refreshHub();render()}});
   pane.querySelectorAll('[data-sb]').forEach(b=>b.onclick=()=>{const id=b.dataset.sb,c=shopStk(id)[2];if(S.gold<c||S.stkBuy.includes(id))return;S.gold-=c;S.stkBuy.push(id);A.sfx('buy');A.save();A.refreshHub&&A.refreshHub();render()})};
 tb.onclick=()=>{for(const b of $('tabs').children)b.setAttribute('aria-selected',String(b===tb));for(const p of document.querySelectorAll('#shop .pane'))p.hidden=p!==pane;render()}}

// ---------- hub additions ----------
const ab=$('arenago');const strip=document.createElement('div');strip.id='arenastrip';strip.className='arenastrip';ab.after(strip);
function renderStrip(){const on=ab.classList.contains('on');strip.hidden=!on;if(!on)return;const R=A.arenaRank(),rv=A.arenaRival();
  strip.innerHTML=`<span class="arpill got" style="--rk:${R[2]}">${R[3]} ${R[0]} · ${AR.pts} pts</span><span class="arpill">&#128293; Streak ${AR.streak}</span><span class="arpill">&#128520; Rival: ${rv.name} in ${esc(gname(rv.game))}</span>
  <button class="alt" data-x="ranks">&#127941; Ranks</button><button class="alt" data-x="board">&#128202; Leaderboard</button><button class="alt" data-x="pass">&#127915; Arena pass</button><button class="go" data-x="cup">&#127942; Weekly cup</button>`;
  for(const b of strip.querySelectorAll('[data-x]'))b.onclick=()=>A.openXS('arena',b.dataset.x)}
new MutationObserver(renderStrip).observe(ab,{attributes:true,attributeFilter:['class']});
// header buttons
const hd=$('trophd');for(const [id,lbl,fn] of [['mehd','⭐ Profile',()=>A.openXS('me')],['pethd','🐾 Pets',()=>A.openXS('pets')]]){const b=document.createElement('button');b.className='padtog';b.id=id;b.textContent=lbl;b.onclick=fn;hd.after(b)}
// special modes panel: event, dock fun
const mp=document.querySelector('.modesc');const E0=A.arenaEvent();
mp.insertAdjacentHTML('beforeend',`<button class="mbtn evbtn" id="evgo" style="--ev:${E0.col}"><b>${E0.icon} ${E0.name}</b><span>A holiday event is on! Earn ${E0.tok} in every game for special hats.</span></button>
  <button class="mbtn" id="fishgo"><b>&#127907; Dock fishing</b><span>Wait for the bobber to dip, then reel it in! <em id="fishn"></em></span></button>
  <button class="mbtn" id="stonego"><b>&#129704; Skip stones</b><span>Stop the power bar in the green for lots of skips! <em id="stonen"></em></span></button>`);
$('evgo').onclick=()=>A.openXS('event');
const DAYMAX=5;const dockLeft=k=>{if(S.dock.day!==A.today())S.dock={day:A.today(),fish:0,stone:0};return DAYMAX-S.dock[k]};
function renderDockBtns(){$('fishn').textContent=`(${dockLeft('fish')} gold tries left today)`;$('stonen').textContent=`(${dockLeft('stone')} gold tries left today)`}
const _rh=A.refreshHub;A.refreshHub=()=>{_rh&&_rh();renderStrip();renderDockBtns()};renderStrip();renderDockBtns();
$('fishgo').onclick=()=>mini('fish');$('stonego').onclick=()=>mini('stone');

// ---------- dock mini-games (overlay) ----------
const ov=document.createElement('div');ov.className='minibox';ov.hidden=true;ov.innerHTML='<div class="minicard"><canvas id="minicv" width="360" height="260"></canvas><p id="minimsg"></p><div class="row"><button class="go" id="minitap">Tap!</button><button class="alt" id="miniclose">Close</button></div></div>';document.body.appendChild(ov);
let M=null,raf=0;
const FISH=[['🐟','Sardine',4],['🐠','Clownfish',8],['🐡','Pufferfish',12],['🦑','Squid',16],['🦈','Baby shark',25],['🐋','Tiny whale',40]];
function mini(k){M={k,t:0,ph:'wait',wait:1+Math.random()*3,bite:0,pow:0,dir:1,stone:null,res:null};ov.hidden=false;$('minimsg').textContent=k==='fish'?'Wait for the bobber to dip, then tap!':'Tap to throw when the bar is in the green!';$('minitap').textContent=k==='fish'?'Reel in!':'Throw!';cancelAnimationFrame(raf);let last=performance.now();
  const loop=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;if(!M)return;stepMini(dt);drawMini();raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)}
function payout(k,g){const left=dockLeft(k);if(left>0){S.dock[k]++;S.gold+=g;A.save();return` +${g} gold!`}return' (No gold tries left today, just for fun.)'}
function tapMini(){if(!M)return;if(M.k==='fish'){if(M.ph==='wait'){M.ph='done';$('minimsg').textContent='Too early! The fish swam away. Tap Close or try again.';M.res=null}
    else if(M.ph==='bite'){M.ph='done';const r=Math.random(),i=r<.4?0:r<.65?1:r<.8?2:r<.9?3:r<.97?4:5;M.res=FISH[i];A.sfx(i>=4?'rare':'coin');$('minimsg').textContent=`You caught a ${FISH[i][1]} ${FISH[i][0]}!`+payout('fish',FISH[i][2])}
    else{mini('fish');return}}
  else{if(M.ph==='wait'){const p=M.pow,good=1-Math.abs(p-.78)/.78,sk=Math.max(1,Math.round(good*9));M.ph='fly';M.stone={x:30,y:150,n:0,sk,vx:120+good*160};A.sfx('jump')}else if(M.ph==='done'){mini('stone');return}}
  $('minitap').textContent=M.ph==='done'?'Again':M.k==='fish'?'Reel in!':'Throw!'}
function stepMini(dt){M.t+=dt;if(M.k==='fish'){if(M.ph==='wait'&&(M.wait-=dt)<=0){M.ph='bite';M.bite=.7;A.sfx('splash')}else if(M.ph==='bite'&&(M.bite-=dt)<=0){M.ph='done';$('minimsg').textContent='Too slow! It got away. Tap Again.';$('minitap').textContent='Again'}}
  else{if(M.ph==='wait'){M.pow+=M.dir*dt*1.3;if(M.pow>1){M.pow=1;M.dir=-1}if(M.pow<0){M.pow=0;M.dir=1}}
    else if(M.ph==='fly'){const s=M.stone;s.x+=s.vx*dt;s.ph=(s.ph||0)+dt*3.2;if(s.ph>=1){s.ph=0;s.n++;A.sfx('splash');s.vx*=.92;if(s.n>=s.sk||s.x>340){M.ph='done';const g=s.n*2;$('minimsg').textContent=`${s.n} skip${s.n>1?'s':''}!${s.n>=8?' Amazing!':''}`+payout('stone',g);$('minitap').textContent='Again';A.sfx(s.n>=7?'win':'coin')}}}}}
function drawMini(){const c=$('minicv').getContext('2d');const g=c.createLinearGradient(0,0,0,260);g.addColorStop(0,'#bfe6ff');g.addColorStop(.45,'#e8f6ff');g.addColorStop(.46,'#3a8fd8');g.addColorStop(1,'#1c5a8a');c.fillStyle=g;c.fillRect(0,0,360,260);
  c.fillStyle='#ffffff40';for(let i=0;i<14;i++)c.fillRect((i*47+M.t*20)%380-20,130+(i*29)%120,18,2);c.fillStyle='#8a6a4a';c.fillRect(0,110,70,14);for(let x=6;x<70;x+=16)c.fillRect(x,124,5,40);
  if(M.k==='fish'){c.strokeStyle='#5a3a1a';c.lineWidth=3;c.beginPath();c.moveTo(40,108);c.lineTo(120,50);c.stroke();c.strokeStyle='#fff';c.lineWidth=1;const dip=M.ph==='bite'?8+3*Math.sin(M.t*30):Math.sin(M.t*2)*2;c.beginPath();c.moveTo(120,50);c.lineTo(220,128+dip);c.stroke();
    c.fillStyle='#e8324a';c.beginPath();c.arc(220,128+dip,6,Math.PI,0);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(220,128+dip,6,0,Math.PI);c.fill();if(M.ph==='bite'){c.font='800 20px sans-serif';c.fillStyle='#fff';c.textAlign='center';c.fillText('!!',220,100)}
    if(M.res){c.font='46px sans-serif';c.textAlign='center';c.fillText(M.res[0],180,90)}}
  else{c.fillStyle='#333a';c.fillRect(20,20,320,16);c.fillStyle='#5ccf73';c.fillRect(20+320*.68,20,320*.2,16);c.fillStyle='#ffd34a';c.fillRect(20+320*M.pow-3,16,6,24);
    if(M.stone){const s=M.stone,y=s.y-Math.sin((s.ph||0)*Math.PI)*28*Math.pow(.9,s.n);c.fillStyle='#7a7a7a';c.beginPath();c.ellipse(s.x,y,7,4,0,0,7);c.fill();c.font='800 16px Nunito,sans-serif';c.fillStyle='#fff';c.textAlign='left';c.fillText('Skips: '+s.n,250,60)}}}
$('minitap').onclick=tapMini;$('miniclose').onclick=()=>{M=null;cancelAnimationFrame(raf);ov.hidden=true;renderDockBtns();A.refreshHub&&A.refreshHub()};
document.addEventListener('keydown',e=>{if(!ov.hidden&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();tapMini()}});

// ---------- weather and day/night on the main screen ----------
const WX=[['sunny','☀️ Sunny'],['rain','🌧 Rainy'],['snow','❄️ Snowy'],['fog','🌫 Foggy'],['wind','🍃 Windy']];
A.weather=()=>{const r=rng(hash('wx'+A.today()));r();const ev=A.arenaEvent().id,x=r();const k=ev==='winter'?(x<.45?'snow':x<.7?'sunny':x<.85?'fog':'wind'):ev==='summer'?(x<.6?'sunny':x<.8?'rain':'wind'):(x<.4?'sunny':x<.62?'rain':x<.78?'fog':x<.9?'wind':'snow');return WX.find(w=>w[0]===k)};
A.dayPart=()=>{const h=new Date().getHours();return h>=20||h<6?'night':h>=17?'dusk':h<8?'dawn':'day'};
if(A.drawExplore){const _de=A.drawExplore;const drops=Array.from({length:90},(_,i)=>({x:Math.random(),y:Math.random(),s:.5+Math.random()}));
  A.drawExplore=(now,cv)=>{_de(now,cv);if(!cv.width)return;const c=cv.getContext('2d'),W=cv.width,H=cv.height,t=now/1000,w=A.weather()[0],dp=A.dayPart();c.save();c.setTransform(1,0,0,1,0,0);
    if(dp==='night'){c.fillStyle='#0a1238';c.globalAlpha=.42;c.fillRect(0,0,W,H);c.globalAlpha=1;c.fillStyle='#fff';for(let i=0;i<50;i++){c.globalAlpha=.3+.5*Math.abs(Math.sin(t+i));c.fillRect((i*137)%W,(i*71)%(H*.3),2,2)}c.globalAlpha=1;
      c.fillStyle='#fff7d0';c.shadowColor='#fff7d0';c.shadowBlur=20;c.beginPath();c.arc(W*.18,H*.1,H*.04,0,7);c.fill();c.shadowBlur=0}
    else if(dp==='dusk'||dp==='dawn'){c.fillStyle=dp==='dusk'?'#ff7a3c':'#ffb0c8';c.globalAlpha=.16;c.fillRect(0,0,W,H);c.globalAlpha=1}
    if(w==='rain'){c.strokeStyle='#cfe6ff99';c.lineWidth=Math.max(1,W/500);c.beginPath();for(const d of drops){const x=(d.x*W+t*40*d.s)%W,y=((d.y+t*1.6*d.s)%1)*H;c.moveTo(x,y);c.lineTo(x-3,y+H*.03)}c.stroke();c.fillStyle='#22334455';c.fillRect(0,0,W,H)}
    else if(w==='snow'){c.fillStyle='#ffffffdd';for(const d of drops){const x=(d.x*W+Math.sin(t+d.y*9)*20)%W,y=((d.y+t*.12*d.s)%1)*H;c.beginPath();c.arc(x,y,1.5+d.s*1.5,0,7);c.fill()}}
    else if(w==='fog'){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffffff00');g.addColorStop(.5,'#ffffff77');g.addColorStop(1,'#ffffff33');c.fillStyle=g;c.fillRect(0,0,W,H)}
    else if(w==='wind'){c.strokeStyle='#ffffff88';c.lineWidth=2;for(let i=0;i<8;i++){const y=H*(.15+i*.1),x=((t*220+i*170)%(W+200))-100;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+40,y-8,x+80,y);c.stroke()}}
    const lbl=A.weather()[1]+' · '+{night:'🌙 Night',dusk:'🌇 Evening',dawn:'🌅 Morning',day:'🌤 Day'}[dp];c.font=`800 ${Math.round(H/30)}px Nunito,sans-serif`;c.textAlign='right';c.fillStyle='#0008';c.fillText(lbl,W-9,H*.2+1);c.fillStyle="#fff";c.fillText(lbl,W-10,H*.2);c.restore()}}
})();
