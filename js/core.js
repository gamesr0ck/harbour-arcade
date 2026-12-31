// Shared state for the arcade: saved progress, upgrades, avatar drawing, helpers.
(()=>{
const A=window.Arcade={games:[],W:360};
const SAFE=window.ArcadeSafe;// sealed saves, see safe.js
const DEF=()=>({gold:0,xp:0,pearls:3,gems:0,gemDone:{},tickets:5,goldTix:1,bid:{},upg:{jump:0,speed:0,luck:0,magnet:0,heart:0,air:0,ice:0,storm:0,shield:0,turbo:0,zap:0,net:0,mega:0,reflect:0,map:0,ink:0,deep:0},look:{body:'#ffc93c',hat:'hood',face:'plain'},owned:['none','hood'],best:{}});
let S=DEF();
try{
  const d=SAFE.Save.load();
  if(d&&typeof d==='object'){
    S=Object.assign(DEF(),d);S.upg=Object.assign(DEF().upg,d.upg);S.look=Object.assign(DEF().look,d.look);
    if(!Array.isArray(S.owned))S.owned=DEF().owned;if(!S.best||typeof S.best!=='object')S.best={};
    for(const k of['gold','xp','pearls','gems','tickets','goldTix'])S[k]=Math.min(1e9,Math.max(0,+S[k]||0));
  }
}catch(e){}
// Newer save fields (sound, favourites, daily challenge, quests, chests, home, pet levels): fill in for older saves.
{const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  if(typeof S.mute!=='boolean')S.mute=false;if(typeof S.music!=='boolean')S.music=true;if(typeof S.intro!=='boolean')S.intro=true;
  if(!Array.isArray(S.fav))S.fav=[];if(!(S.chests>=0))S.chests=0;S.chests=Math.floor(S.chests);
  if(!obj(S.daily))S.daily={};S.daily=Object.assign({day:0,done:false,streak:0,last:0},S.daily);
  if(!obj(S.quests))S.quests={};S.quests=Object.assign({day:0,list:[],bonus:false},S.quests);if(!Array.isArray(S.quests.list))S.quests.list=[];
  if(!obj(S.home))S.home={};S.home=Object.assign({owned:[],placed:[],wall:0,floor:0,walls:[0],floors:[0]},S.home);for(const k of['owned','placed','walls','floors'])if(!Array.isArray(S.home[k]))S.home[k]=k==='walls'||k==='floors'?[0]:[];
  if(!obj(S.petxp))S.petxp={};if(!obj(S.two))S.two={};}
A.S=S;
// On-screen buttons are shown by default so every game works with just a mouse or touch.
if(S.pad===undefined)S.pad=true;
// CPU difficulty: picked per game on the start card (S.cpuLv[id], 0-3). s = speed/eagerness, t = think/react time, e = mistakes, g = gold.
A.CPU_LV=[['Easy',{s:.75,t:1.6,e:1.8,g:.7}],['Normal',{s:1,t:1,e:1,g:1}],['Hard',{s:1.12,t:.72,e:.55,g:1.3}],['Super',{s:1.25,t:.5,e:.3,g:1.6}]];
A.cpuLvOf=id=>{const v=S.cpuLv&&S.cpuLv[id];return v==null?1:Math.max(0,Math.min(3,v|0))};
// "Match my level" (default): each CPU game keeps a skill value S.skill[id] from 0 (Easy) to 3 (Super) that rises when you win and drops when you lose.
// "Play for fun" (S.diffFun[id]=true): the level you pick stays the same.
A.diffAuto=id=>!(S.diffFun&&S.diffFun[id]);
A.skillOf=id=>{const v=S.skill&&S.skill[id];return v==null?A.cpuLvOf(id):Math.max(0,Math.min(3,v))};
A.skillName=v=>{const n=['Easy','Normal','Hard','Super'][Math.round(v)],d=v-Math.round(v);return n+(d>.12?' +':d<-.12?' -':'')};
A.cpuAt=v=>{const i=Math.min(2,Math.floor(v)),f=v-i,a=A.CPU_LV[i][1],b=A.CPU_LV[i+1][1],o={};for(const k in a)o[k]=+(a[k]+(b[k]-a[k])*f).toFixed(3);return o};
A.cpu=()=>{const id=A.curId;return A.diffAuto(id)?A.cpuAt(A.skillOf(id)):A.CPU_LV[A.cpuLvOf(id)][1]};
const DUEL=['pong','hockey','soccer','sumo','volley','tennis','pingpong','football','quickdraw','battleship'];
A.adjustSkill=(id,place)=>{if(!A.diffAuto(id)||!place)return null;const from=A.skillOf(id),duel=DUEL.includes(id);
  const d=place===1?.25:place===2?(duel?-.25:-.08):-.25;const to=Math.max(0,Math.min(3,+(from+d).toFixed(2)));S.skill=S.skill||{};S.skill[id]=to;return{from,to}};
const TUNE={pace:'s',rate:'s',aggr:'s',see:'s',depth:'s',think:'t',react:'t',err:'e',jerr:'e',aim:'e',jumpy:'e'};
A.tune=(R,map)=>{const m=A.cpu();for(const r of R){if(!r._b)r._b={...r};for(const k in r._b){const kind=(map&&map[k])||TUNE[k];if(!kind)continue;const v=r._b[k],x=m[kind];r[k]=Array.isArray(v)?v.map(y=>y*x):v*x}}return R};
A.opt=k=>(S.opt&&S.opt[k])|0;
// multi-pick options (opts item with multi:true): S.opt[key] is a bitmask of items turned OFF, so everything starts on
A.optOn=(k,i)=>!((A.opt(k)>>i)&1);
A.boardSize=k=>Math.max(0,Math.min(2,(S.size&&S.size[k])|0));
A.applyPad=()=>document.body.classList.toggle('padoff',!S.pad);
// both=true also refreshes the backup copy, so an old backup can't undo a trade
A.save=both=>{try{SAFE.Save.store(S,both===true)}catch(e){}};

A.UPG=[
  {id:'jump',name:'Spring boots',desc:'Jump higher, and dash harder on the raft',cost:[40,90,160,250,360,480,620,800]},
  {id:'speed',name:'Quick laces',desc:'Move faster in every game',cost:[40,90,160,250,360,480,620,800]},
  {id:'luck',name:'Lucky charm',desc:'Earn 15% more gold per level',cost:[60,120,200,300,420,560,720,900]},
  {id:'magnet',name:'Shell magnet',desc:'Pulls coins, stars, shells and fish toward you',cost:[80,170,280]},
  {id:'heart',name:'Extra heart',desc:'One more life in Starfall Pier, Dockside Fishing and Lighthouse Keeper',cost:[150,300]},
  {id:'map',name:'Treasure map',desc:'+5 bonus gold after every game, per level',cost:[100,220,360]},
  {id:'net',name:'Big net',desc:'Wider star net in Starfall Pier, and carry one more fish per level',cost:[90,200]},
  {id:'start',name:'Head start',desc:'Start every race against CPUs with a 1.5-second turbo, per level',cost:[110,240,400,580]},
  {id:'double',name:'Golden touch',desc:'8% chance per level to double the gold you win in a game',cost:[200,420,700]},
  {id:'hunter',name:'Trophy hunter',desc:'Trophies pay 25% more gold per level',cost:[150,320]},
  {id:'hook',name:'Grappling hook',desc:'Rooftop Dash: when you fall into a gap, your hook swings you onto the next roof. One save per level each run',cost:[200,400,600]},
  {id:'jet',name:'Jetpack',desc:'Rooftop Dash: press jump in the air with no jumps left for a jetpack burst. One burst per level each run',cost:[180,360,540]},
  {id:'bball',name:'Bowling ball',desc:'Pier Bowling: a heavy ball that sends pins flying. Pick it on the start card',cost:[250]},
  {id:'pineball',name:'Pineapple ball',desc:'Pier Bowling: splits into two halfway down the lane',cost:[300]},
  {id:'puffball',name:'Puffer ball',desc:'Pier Bowling: puffs up big and spiky',cost:[220]},
  {id:'air',name:'Air jump',desc:'Jump once more in mid-air in the climbing, running and star games',cost:[350]},
  {id:'ice',power:true,name:'Ice blast',desc:'Shoot ice at the nearest rival and freeze them for 10 seconds. One shot per game per level (E key)',cost:[100,220,380,550,750]},
  {id:'storm',power:true,name:'Storm cloud',desc:'Rain on every rival at once: they move at half speed for 6 seconds. One per game per level (Q key)',cost:[160,340,560]},
  {id:'turbo',power:true,name:'Turbo boost',desc:'Go 60% faster for 5 seconds. One per game per level (R key)',cost:[120,260,420]},
  {id:'zap',power:true,name:'Lightning zap',desc:'Zap every rival at once and stun them for 2 seconds. One per game per level (F key)',cost:[200,420,650]},
  {id:'mega',power:true,name:'Mega freeze',desc:'Freeze every rival at once for 5 seconds. One per game per level (G key)',cost:[300,600]},
  {id:'ink',power:true,name:'Ink cloud',desc:'Squirt octopus ink: every rival gets confused and goes the wrong way for 4 seconds (V key)',cost:[180,380,600]},
  {id:'whirl',power:true,name:'Whirlpool',desc:'Spin every rival around for 3 seconds while you get a 3-second turbo. One per game per level (T key)',cost:[260,520]},
  {id:'aura',power:true,auto:true,name:'Frost aura',desc:'Automatic: rivals near you are slowed to half speed. Bigger ring per level',cost:[180,360,560]},
  {id:'thunder',power:true,auto:true,name:'Thunder charm',desc:'Automatic: lightning strikes a random rival every 11 seconds (8, then 5 at higher levels)',cost:[220,440,700]},
  {id:'autoice',power:true,auto:true,name:'Auto-ice turret',desc:'Automatic: fires ice at the nearest rival every 17 seconds (12 at level 2), freezing them for 4 seconds',cost:[260,520]},
  {id:'sticky',power:true,auto:true,name:'Sticky trail',desc:'Automatic: you leave a trail of seaweed goo that slows rivals who step in it',cost:[150,320]},
  {id:'wave',power:true,auto:true,name:'Tide wave',desc:'Automatic: a big wave washes over every rival every 14 seconds (10 at level 2), sending them the wrong way',cost:[240,480]},
  {id:'gull',power:true,auto:true,name:'Gull guard',desc:'Automatic: a seagull brings you a new bubble shield every 18 seconds (11 at level 2), up to 3',cost:[200,400]},
  {id:'globe',power:true,auto:true,name:'Snow globe',desc:'Automatic: every 20 seconds (14 at level 2) every rival freezes for 2 seconds',cost:[300,600]},
  {id:'rain',power:true,auto:true,name:'Rain cloud',desc:'Automatic: a rain cloud slows a random rival for 4 seconds every 10 seconds (7 at level 2)',cost:[160,330]},
  {id:'hypno',power:true,auto:true,name:'Hypno shell',desc:'Automatic: the nearest rival gets hypnotised and goes the wrong way for 3 seconds, every 15 seconds (10 at level 2)',cost:[220,440]},
  {id:'peel',power:true,auto:true,name:'Banana peels',desc:'Automatic: you drop banana peels; rivals who step on one slip and stop for a moment',cost:[140,300,480]},
  {id:'shock',power:true,auto:true,name:'Shock boots',desc:'Automatic: rivals who get too close to you get a 1-second shock',cost:[200,420]},
  {id:'revenge',power:true,auto:true,name:'Revenge ice',desc:'Automatic: when a CPU freezes you, 50% chance per level to fire ice straight back',cost:[180,360]},
  {id:'trap',power:true,auto:true,name:'Bubble trap',desc:'Automatic: traps the nearest rival in a bubble for 3 seconds, every 14 seconds (10 at level 2)',cost:[240,480]},
  {id:'tornado',power:true,auto:true,name:'Mini tornado',desc:'Automatic: a tornado spins every rival around (wrong way, then slow) every 18 seconds (12 at level 2)',cost:[280,560]},
  {id:'decoy',power:true,auto:true,name:'Decoy dummy',desc:'Automatic: 30% chance per level that ice a CPU throws at you hits your decoy instead',cost:[150,300,450]},
  {id:'sandstorm',power:true,auto:true,name:'Sandstorm',desc:'Automatic: a sandstorm slows every rival for 4 seconds, every 20 seconds (14 at level 2)',cost:[260,520]},
  {id:'jinx',power:true,auto:true,name:'Black cat jinx',desc:'Automatic: a random rival trips and freezes for a moment, every 9 seconds (6 at level 2)',cost:[220,440]},
  {id:'melt',power:true,auto:true,name:'Warm scarf',desc:'Automatic: 30% chance per level that ice a CPU throws at you melts before it hits',cost:[160,320,480]},
  {id:'clover',power:true,auto:true,name:'Lucky clover',desc:'Automatic: 25% chance per level to break free straight away when a CPU freezes you',cost:[150,300,450]},
  {id:'fog',power:true,auto:true,name:'Fog bank',desc:'Automatic: fog rolls over the two nearest rivals and mixes up their controls, every 16 seconds (11 at level 2)',cost:[230,460]},
  {id:'anchor',power:true,auto:true,name:'Anchor drop',desc:'Automatic: drops an anchor on a random rival, stuck for 2.5 seconds, every 15 seconds (10 at level 2)',cost:[260,520]},
  {id:'bees',power:true,auto:true,name:'Bee swarm',desc:'Automatic: a swarm of bees chases a rival and slows them down, every 14 seconds (10 at level 2)',cost:[220,440]},
  {id:'frostbite',power:true,auto:true,name:'Frostbite',desc:'Automatic: your ice keeps rivals frozen 25% longer per level',cost:[180,360,540]},
  {id:'lightning',power:true,auto:true,name:'Chain lightning',desc:'Automatic: lightning zaps every rival for a second, every 17 seconds (10 at level 2)',cost:[300,600]},
  {id:'mud',power:true,auto:true,name:'Mud puddles',desc:'Automatic: you leave mud puddles behind you that slow rivals down',cost:[180,360]},
  {id:'siren',power:true,auto:true,name:'Siren song',desc:'Automatic: a siren song confuses and slows the rival furthest from you, every 15 seconds (10 at level 2)',cost:[220,440]},
  {id:'thaw',power:true,auto:true,name:'Quick thaw',desc:'Automatic: when a CPU freezes you, you thaw 20% faster per level',cost:[140,280,420]},
  {id:'crabs',power:true,auto:true,name:'Crab army',desc:'Automatic: two crabs scuttle off and pinch rivals, every 16 seconds (10 at level 2)',cost:[240,480]},
  {id:'shrink',power:true,auto:true,name:'Shrink ray',desc:'Automatic: shrinks the nearest rival so they run slowly for 5 seconds, every 15 seconds (8 at level 2)',cost:[230,460]},
  {id:'blizzard',power:true,auto:true,name:'Blizzard',desc:'Automatic: a blizzard slows every rival and freezes one, every 20 seconds (10 at level 2)',cost:[320,640]},
  {id:'nap',power:true,auto:true,name:'Sleepy dust',desc:'Automatic: a random rival nods off for a moment, every 10 seconds (6 at level 2)',cost:[200,400]},
  {id:'vortex',power:true,auto:true,name:'Vortex',desc:'Automatic: a vortex spins every rival round and round, every 20 seconds (12 at level 2)',cost:[340,680]},
  {id:'quicksand',power:true,auto:true,name:'Quicksand',desc:'Automatic: a random rival sinks into quicksand and slows down, every 12 seconds (8 at level 2)',cost:[210,420]},
  {id:'stink',power:true,auto:true,name:'Stink bomb',desc:'Automatic: a stink cloud slows and confuses every rival near you, every 9 seconds (6 at level 2)',cost:[230,460]},
  {id:'echo',power:true,auto:true,name:'Echo charm',desc:'Automatic: 30% chance per level that a power-up you use does not use up a charge',cost:[200,400,600]},
  {id:'pepper',power:true,auto:true,name:'Hot pepper',desc:'Automatic: a random rival sneezes and runs the wrong way for 2 seconds, every 12 seconds (8 at level 2)',cost:[200,400]},
  {id:'hail',power:true,auto:true,name:'Hailstorm',desc:'Automatic: hail slows every rival for 2 seconds and freezes one, every 18 seconds (12 at level 2)',cost:[260,520]},
  {id:'mine',power:true,auto:true,name:'Puffer mines',desc:'Automatic: you drop a pufferfish mine every 10 seconds (7 at level 2). A rival who touches it is frozen for 2 seconds',cost:[220,440]},
  {id:'jellysting',power:true,auto:true,name:'Jelly sting',desc:'Automatic: a jellyfish stings a random rival and freezes them for 1 second, every 11 seconds (7 at level 2)',cost:[190,380]},
  {id:'bubtrap',power:true,auto:true,name:'Bubble trap',desc:'Automatic: the rival in the lead gets trapped in a bubble for 2.5 seconds, every 20 seconds (14 at level 2)',cost:[280,560]},
  {id:'meteor',power:true,auto:true,name:'Meteor shower',desc:'Automatic: tiny meteors stun every rival for 1 second, every 18 seconds (12 at level 2)',cost:[320,640]},
  {id:'dizzy',power:true,auto:true,name:'Dizzy spell',desc:'Automatic: the leading rival gets dizzy and runs backwards for 2.5 seconds, every 15 seconds (10 at level 2)',cost:[360,720]},
  {id:'confetti',power:true,auto:true,name:'Confetti cannon',desc:'Automatic: confetti blinds every rival so they run the wrong way for 1 second, every 20 seconds (14 at level 2)',cost:[260,520]},
  {id:'boost',power:true,auto:true,helper:true,name:'Turbo burst',desc:'Automatic: you get a 3-second turbo every 16 seconds (11, then 7 at higher levels)',cost:[180,360,540]},
  {id:'star',power:true,auto:true,helper:true,name:'Starfish star',desc:'Automatic: every 24 seconds (16 at level 2) you glow for 3 seconds: nothing can freeze or slow you and you run faster',cost:[260,520]},
  {id:'refill',power:true,auto:true,helper:true,name:'Power refill',desc:'Automatic: one of your button power-ups gets an extra charge every 22 seconds (14 at level 2)',cost:[220,440]},
  {id:'cleanse',power:true,auto:true,helper:true,name:'Fresh water',desc:'Automatic: washes off slow and ink on you every 6 seconds (3 at level 2)',cost:[150,300]},
  {id:'armor',power:true,auto:true,helper:true,name:'Shell armour',desc:'Automatic: start every power-up game with one free bubble shield per level',cost:[160,320,480]},
  {id:'wind',power:true,auto:true,helper:true,name:'Second wind',desc:'Automatic: when a CPU freeze wears off you get a turbo (2 seconds per level)',cost:[150,300,450]},
  {id:'comet',power:true,auto:true,helper:true,name:'Lucky comet',desc:'Automatic: a comet drops 5 gold on you every 30 seconds (20 at level 2) during power-up games',cost:[240,480]},
  {id:'calm',power:true,auto:true,helper:true,name:'Calm mind',desc:'Automatic: ink that turns you the wrong way wears off twice as fast per level',cost:[140,280]},
  {id:'warp',power:true,auto:true,helper:true,name:'Time warp',desc:'Automatic: every 25 seconds (18 at level 2) time slows down for every rival while you get a 3-second turbo',cost:[300,600]},
  {id:'rocket',power:true,auto:true,helper:true,name:'Rocket boots',desc:'Automatic: when something slows you, rocket boots fire and cancel it with a turbo (cooldown 8 seconds, 6 at level 2)',cost:[220,440]},
  {id:'piggy',power:true,auto:true,helper:true,name:'Piggy bank',desc:'Automatic: your piggy bank pays 3 gold per level every 20 seconds during power-up games',cost:[200,400,600]},
  {id:'guard',power:true,auto:true,helper:true,name:'Guardian turtle',desc:'Automatic: when you get frozen, a turtle melts the ice right away (cooldown 16 seconds, 10 at level 2)',cost:[260,520]},
  {id:'phoenix',power:true,auto:true,helper:true,name:'Phoenix feather',desc:'Automatic: when you get frozen, you burst free in flames and zoom with a 2-second turbo (once every 20 seconds, 12 at level 2)',cost:[340,680]},
  {id:'jackpot',power:true,auto:true,helper:true,name:'Treasure jackpot',desc:'Automatic: every 30 seconds you have a 1 in 3 chance to find 12 gold (1 in 2 at level 2)',cost:[300,600]},
  {id:'ghoststep',power:true,auto:true,helper:true,name:'Ghost step',desc:'Automatic: every 26 seconds (18 at level 2) you turn into a ghost for 4 seconds and nothing can slow, freeze or ink you',cost:[280,560]},
  {id:'deep',power:true,name:'Deep freeze',desc:'Your ice blast freezes rivals 3 seconds longer per level',cost:[150,300]},
  {id:'reflect',power:true,name:'Mirror shield',desc:'Ice your shield blocks bounces back and freezes the thrower',cost:[250]},
  {id:'shield',power:true,name:'Bubble shield',desc:'CPUs throw ice too! Each level blocks one hit per game',cost:[90,200,340]}
];
for(const u of A.UPG)if(!(S.upg[u.id]>=0))S.upg[u.id]=0;
// Player levels: XP from every game. Level n needs 100 + 40*(n-1) XP. Each level: +1% gold, a gold reward, and some level-locked looks.
A.levelOf=xp=>{let lv=1,need=100;while(xp>=need){xp-=need;lv++;need=100+40*(lv-1)}return{lv,into:xp,need}};
A.level=()=>A.levelOf(S.xp).lv;
if(S.pearls==null)S.pearls=3;if(S.gems==null)S.gems=0;if(!S.gemDone)S.gemDone={};if(S.tickets==null)S.tickets=5;if(S.goldTix==null)S.goldTix=1;
// Gold tickets (Gregory's idea): the big adventure games need 1 gold ticket per play. Buy them in the shop's Tickets tab.
A.GOLD_GAMES=['saga','skyrider','bolt1','bolt2','bolt3','bolt4','bolt5','starknights','island','reefescape','defend','town'];
A.tixOn=()=>S.tixOn!==false;
A.needsGoldTix=id=>A.tixOn()&&A.GOLD_GAMES.includes(id)&&!A.CPU_GAMES.includes(id);
A.GOLD_PACKS=[[1,60],[3,160],[10,450]];
// Pearls (Gregory: 'something like Magicoin'): a rare coin you only earn by playing: 2 per level up, 1 per trophy, 2 for the daily challenge, 1 for beating the CPUs. Spend them in the shop's Pearls tab.
A.GEM_SWAPS=[['30 pearls',1,()=>{S.pearls+=30}],['5 gold tickets',1,()=>{S.goldTix+=5}],['1000 gold',1,()=>{S.gold+=1000}]];
// Gems: even rarer than pearls. +1 every 5th level, +1 every 5th trophy, +1 the first time you finish each big adventure game, or swap 20 pearls.
A.PEARL_SWAPS=[['1 gem',20,()=>{S.gems++}],['1 gold ticket',1,()=>{S.goldTix++}],['100 gold',1,()=>{S.gold+=100}],['A mystery chest',3,()=>{S.chests++}],['10 tickets',1,()=>{S.tickets+=10}]];if(!S.bid)S.bid={};
// Tickets (Gregory's idea): games without CPUs pay 5 tickets; a game against CPUs costs 1 ticket. You can bid gold: win (1st) and you take the pot, 3x your bid; lose and nothing happens.
A.BIDS=[0,10,25,50,100,250,1000];A.RISKY=1000; // the 1000 bid is high stakes: lose and you lose it
// Power-ups unlock as your climber levels up (Gregory asked). Anything already bought stays usable.
(()=>{const L={meteor:42,dizzy:46,phoenix:30,jackpot:36,map:2,start:3,hook:3,air:4,bball:4,jet:5,double:6,pineball:7,hunter:8,puffball:10,ice:2,storm:3,shield:3,turbo:4,zap:5,mega:7,ink:9,whirl:11,deep:13,reflect:15};
  let ai=0,hi=0;for(const u of A.UPG){if(L[u.id])u.lv=L[u.id];else if(u.auto&&u.helper)u.lv=3+2*hi++;else if(u.auto)u.lv=5+ai++}})();
A.upgLocked=u=>!!(u.lv&&A.level()<u.lv&&!(S.upg[u.id]>0));
A.unlocksBetween=(from,to)=>A.UPG.filter(u=>u.lv&&u.lv>from&&u.lv<=to);
A.nextUnlock=()=>{const lv=A.level();return A.UPG.filter(u=>u.lv>lv).sort((a,b)=>a.lv-b.lv)[0]||null};
A.gainXP=n=>{const from=A.level();S.xp+=n;const to=A.level();let gold=0;for(let l=from+1;l<=to;l++)gold+=20*l;S.gold+=gold;S.pearls+=2*(to-from);for(let l=from+1;l<=to;l++)if(l%5===0)S.gems++;return{xp:n,from,to,gold}};
A.stats=()=>({jump:1+S.upg.jump*.07,speed:1+S.upg.speed*.07,luck:1+S.upg.luck*.15+(A.level()-1)*.01+(A.petBonus?A.petBonus():0),magnet:[0,40,65,90][S.upg.magnet]||0,hearts:S.upg.heart||0,air:S.upg.air||0,hook:S.upg.hook||0,jet:S.upg.jet||0,bball:S.upg.bball||0,pineball:S.upg.pineball||0,puffball:S.upg.puffball||0,ice:S.upg.ice||0,storm:S.upg.storm||0,shield:S.upg.shield||0,turbo:S.upg.turbo||0,zap:S.upg.zap||0,net:S.upg.net||0,mega:S.upg.mega||0,reflect:S.upg.reflect||0,map:S.upg.map||0,ink:S.upg.ink||0,deep:S.upg.deep||0,start:S.upg.start||0,aura:S.upg.aura||0,thunder:S.upg.thunder||0,autoice:S.upg.autoice||0,sticky:S.upg.sticky||0,wave:S.upg.wave||0,gull:S.upg.gull||0,trap:S.upg.trap||0,tornado:S.upg.tornado||0,decoy:S.upg.decoy||0,sandstorm:S.upg.sandstorm||0,jinx:S.upg.jinx||0,melt:S.upg.melt||0,clover:S.upg.clover||0,fog:S.upg.fog||0,anchor:S.upg.anchor||0,bees:S.upg.bees||0,frostbite:S.upg.frostbite||0,lightning:S.upg.lightning||0,mud:S.upg.mud||0,siren:S.upg.siren||0,thaw:S.upg.thaw||0,crabs:S.upg.crabs||0,shrink:S.upg.shrink||0,blizzard:S.upg.blizzard||0,nap:S.upg.nap||0,vortex:S.upg.vortex||0,quicksand:S.upg.quicksand||0,stink:S.upg.stink||0,echo:S.upg.echo||0,boost:S.upg.boost||0,star:S.upg.star||0,refill:S.upg.refill||0,cleanse:S.upg.cleanse||0,armor:S.upg.armor||0,wind:S.upg.wind||0,comet:S.upg.comet||0,pepper:S.upg.pepper||0,hail:S.upg.hail||0,mine:S.upg.mine||0,calm:S.upg.calm||0,warp:S.upg.warp||0,rocket:S.upg.rocket||0,globe:S.upg.globe||0,rain:S.upg.rain||0,hypno:S.upg.hypno||0,peel:S.upg.peel||0,shock:S.upg.shock||0,revenge:S.upg.revenge||0,double:S.upg.double||0,whirl:S.upg.whirl||0,hunter:S.upg.hunter||0,jellysting:S.upg.jellysting||0,bubtrap:S.upg.bubtrap||0,confetti:S.upg.confetti||0,piggy:S.upg.piggy||0,guard:S.upg.guard||0,ghoststep:S.upg.ghoststep||0,meteor:S.upg.meteor||0,dizzy:S.upg.dizzy||0,phoenix:S.upg.phoenix||0,jackpot:S.upg.jackpot||0});

A.BODIES=[['#ffc93c','Mustard'],['#e8602c','Tangerine'],['#2a9d8f','Sea green'],['#5b7fd1','Harbour blue'],['#c46a8a','Rose'],['#7b9e62','Kelp'],['#f4f1e8','Sail white'],['#4a4f73','Night'],['#2f5fa8','Sailor stripes',120,'stripes'],['#e8602c','Sunset fade',220,'fade'],['#d9b23c','Gold leaf',450,'gold'],['#2a9d8f','Polka dots',160,'dots'],['#c8553d','Rainbow',380,'rainbow'],['#2b2a5c','Galaxy',300,'galaxy'],['#7b9e62','Camo',140,'camo'],['#c8553d','Lava',320,'lava'],['#9ad0f0','Frost',240,'frost'],['#f4f1e8','Zebra',180,'zebra'],['#c8553d','Checker',200,'checker'],['#c46a8a','Hearts',170,'hearts'],['#f2a541','Leopard',230,'leopard'],['#2a9d8f','Scales',260,'scales'],['#14303a','Tuxedo',190,'tux'],['#2b2a5c','Starry night',280,'stars'],['#2a8a96','Ocean waves',210,'waves'],['#e8466a','Candy stripe',190,'candy'],['#9aa7b4','Robot plates',270,'robot'],['#7b9e62','Flower power',150,'flowers'],['#5b7fd1','Lightning',240,'bolt'],['#c46a8a','Mermaid',300,'mermaid'],['#f2a541','Sunrise',260,'sunrise'],['#f2a541','Tiger',230,'tiger'],['#2b2a5c','Starry night',270,'starry'],['#f4f1e8','Lighthouse',200,'lighthouse'],['#ff8fb1','Coral reef',220,'coral'],['#c8553d','Tartan',190,'plaid'],['#2b2a5c','Neon',280,'neon'],['#33415c','Pinstripe',180,'pinstripe'],['#7b9e62','Watermelon',200,'melon'],['#9ad0f0','Seashells',210,'shells'],['#5b7fd1','Pixel',230,'pixel'],['#e8b86a','Sandwich',240,'snack'],['#f4eef8','Pearly shimmer',1,'pearly',6],['#5a3ab8','Gem crystal',1,'gemcoat',2,1]];
A.HATS=[
  {id:'none',name:'No hat',cost:0},{id:'hood',name:'Rain hood',cost:0},{id:'cap',name:'Deck cap',cost:30},
  {id:'beanie',name:'Bobble hat',cost:60},{id:'antenna',name:'Antenna',cost:90},{id:'captain',name:'Captain hat',cost:140},{id:'crown',name:'Crown',cost:250},
  {id:'flower',name:'Sea flower',cost:45},{id:'phones',name:'Headphones',cost:75},{id:'chef',name:'Galley chef',cost:110},{id:'horns',name:'Horn helmet',cost:180},{id:'halo',name:'Halo',cost:320},
  {id:'bandana',name:'Pirate bandana',cost:70},{id:'propeller',name:'Propeller cap',cost:130},{id:'tophat',name:'Top hat',cost:200},{id:'bunny',name:'Bunny ears',cost:150},
  {id:'wizard',name:'Wizard hat',cost:220},{id:'cowboy',name:'Cowboy hat',cost:160},{id:'santa',name:'Winter hat',cost:100},
  {id:'party',name:'Party hat',cost:40},{id:'astro',name:'Space helmet',cost:400},{id:'pumpkin',name:'Pumpkin',cost:130},
  {id:'ninja',name:'Ninja band',cost:90},{id:'jester',name:'Jester hat',cost:240},{id:'beret',name:'Painter beret',cost:80},
  {id:'sombrero',name:'Sombrero',cost:170},{id:'grad',name:'Graduation cap',cost:210},{id:'shellcrown',name:'Shell crown',cost:280},
  {id:'viking',name:'Viking helmet',cost:240},{id:'tiara',name:'Tiara',cost:300},{id:'sailor',name:'Sailor cap',cost:70},
  {id:'witch',name:'Witch hat',cost:190},{id:'bow',name:'Big bow',cost:60},{id:'lamp',name:'Head lamp',cost:120},
  {id:'unicorn',name:'Unicorn horn',cost:260},{id:'cat',name:'Cat ears',cost:80},{id:'mohawk',name:'Mohawk',cost:140},{id:'rbcap',name:'Rainbow cap',cost:170},
  {id:'laurel',name:'Laurel wreath',cost:0,lv:5},{id:'starhalo',name:'Star halo',cost:0,lv:15},{id:'legend',name:'Legend crown',cost:0,lv:25},{id:'cosmic',name:'Cosmic helmet',cost:0,lv:30},{id:'firecrown',name:'Fire crown',cost:0,lv:40},
  {id:'pirate',name:'Pirate hat',cost:150},{id:'beach',name:'Sun hat',cost:90},{id:'snorkel',name:'Snorkel',cost:110},
  {id:'diver',name:'Diving helmet',cost:260},{id:'flowercrown',name:'Flower crown',cost:110},{id:'tidecrown',name:'Tide crown',cost:0,lv:50},
  {id:'crabhat',name:'Crab on head',cost:150},{id:'headband',name:'Sweatband',cost:60},{id:'trident',name:'Sea king trident',cost:0,lv:55},
  {id:'sailboat',name:'Tiny sailboat',cost:180},{id:'feather',name:'Feather cap',cost:120},{id:'aurora',name:'Aurora crown',cost:0,lv:65},
  {id:'pilot',name:'Pilot cap',cost:140},{id:'mushroom',name:'Mushroom cap',cost:110},{id:'diamondcrown',name:'Diamond crown',cost:0,lv:75},
  {id:'bucket',name:'Bucket hat',cost:70},{id:'antlers',name:'Antlers',cost:130},{id:'starcrown',name:'Star crown',cost:0,lv:85},
  {id:'pineapple',name:'Pineapple',cost:150},{id:'lighthat',name:'Lighthouse hat',cost:190},{id:'mooncrown',name:'Moon crown',cost:0,lv:95},{id:'reefhelm',name:'Diving helmet',cost:350},{id:'divemask',name:'Diving mask',cost:0,earn:'Escape the reef base'},{id:'subcap',name:'Sub captain cap',cost:0,earn:'Finish a Hard escape'},{id:'coralcrown',name:'Coral crown',cost:0,earn:'Gold medal escape'},{id:'chefhat',name:'Chef hat',cost:140},{id:'pearlcrown',name:'Pearl crown',cost:0,earn:'Pearl shop',pearl:8},{id:'galaxycrown',name:'Galaxy crown',cost:0,earn:'Gem vault',gem:3},{id:'vikinghelm',name:'Viking helmet',cost:0,lv:105}
];
A.PETS=[{id:'none',name:'No pet',cost:0},{id:'crab',name:'Crab',cost:60},{id:'gull',name:'Seagull',cost:80},{id:'turtle',name:'Turtle',cost:100},{id:'cat',name:'Dock cat',cost:120},{id:'puffin',name:'Puffin',cost:200},{id:'dragon',name:'Sea dragon',cost:500},{id:'octopus',name:'Octopus',cost:180},{id:'ghost',name:'Fog ghost',cost:260},{id:'penguin',name:'Penguin',cost:150},{id:'starfish',name:'Starfish',cost:70},{id:'jelly',name:'Jellyfish',cost:140},{id:'robo',name:'Robo-crab',cost:350},{id:'duck',name:'Rubber duck',cost:90},{id:'bee',name:'Bumblebee',cost:160},{id:'seal',name:'Baby seal',cost:220},{id:'frog',name:'Frog',cost:90},{id:'hermit',name:'Hermit crab',cost:130},{id:'owl',name:'Owl',cost:240},{id:'shark',name:'Baby shark',cost:280},{id:'snail',name:'Snail',cost:60},{id:'phoenix',name:'Phoenix',cost:600},{id:'comet',name:'Little comet',cost:0,lv:10},{id:'goldcrab',name:'Golden crab',cost:0,lv:20},{id:'ufo',name:'Tiny UFO',cost:0,lv:35},{id:'parrot',name:'Parrot',cost:200},{id:'pufferfish',name:'Pufferfish',cost:130},{id:'dolphin',name:'Dolphin',cost:260},{id:'lobster',name:'Lobster',cost:140},{id:'minikraken',name:'Mini kraken',cost:0,lv:45},{id:'otter',name:'Sea otter',cost:210},{id:'axolotl',name:'Axolotl',cost:190},{id:'starwhale',name:'Star whale',cost:0,lv:60},{id:'seahorse',name:'Seahorse',cost:170},{id:'narwhal',name:'Narwhal',cost:300},{id:'icedragon',name:'Ice dragon',cost:0,lv:70},{id:'clownfish',name:'Clownfish',cost:150},{id:'manta',name:'Manta ray',cost:240},{id:'unicornfish',name:'Unicorn fish',cost:0,lv:80},{id:'walrus',name:'Walrus',cost:260},{id:'goldfish',name:'Goldfish',cost:90},{id:'seaserpent',name:'Sea serpent',cost:0,lv:90},{id:'squid',name:'Squid',cost:180},{id:'moonfish',name:'Moon fish',cost:0,lv:100},{id:'hamster',name:'Hamster',cost:150},{id:'griffin',name:'Griffin',cost:0,lv:110},{id:'clam',name:'Pearl clam',cost:1,pearl:10},{id:'gemdragon',name:'Gem dragon',cost:1,gem:5}];
A.FACES=[{id:'plain',name:'Plain',cost:0},{id:'smile',name:'Smile',cost:0},{id:'glasses',name:'Round specs',cost:40},{id:'patch',name:'Eye patch',cost:60},{id:'stache',name:'Moustache',cost:90},{id:'shades',name:'Shades',cost:130},{id:'stars',name:'Star eyes',cost:110},{id:'mask',name:'Hero mask',cost:170},{id:'sleepy',name:'Sleepy',cost:50},{id:'freckles',name:'Freckles',cost:40},{id:'fangs',name:'Fangs',cost:80},{id:'monocle',name:'Monocle',cost:120},{id:'wink',name:'Wink',cost:60},{id:'blush',name:'Rosy cheeks',cost:50},{id:'goggles',name:'Swim goggles',cost:110},{id:'beard',name:'Sea beard',cost:150},{id:'hearteyes',name:'Heart eyes',cost:100},{id:'visor',name:'Robot visor',cost:200},{id:'tongue',name:'Silly tongue',cost:70},{id:'teary',name:'Happy tears',cost:90},{id:'cool',name:'Cool brows',cost:60},{id:'warpaint',name:'Pirate scar',cost:90},{id:'sparkle',name:'Sparkle eyes',cost:140},{id:'surprised',name:'Surprised',cost:50},{id:'grin',name:'Big grin',cost:70},{id:'angry',name:'Grumpy',cost:50},{id:'clown',name:'Red nose',cost:70},{id:'whiskers',name:'Whiskers',cost:60},{id:'starmark',name:'Star cheek',cost:70},{id:'dizzy',name:'Dizzy',cost:80},{id:'smirk',name:'Smirk',cost:50},{id:'nerd',name:'Nerd specs',cost:60},{id:'sweat',name:'Nervous',cost:50},{id:'heartshades',name:'Heart shades',cost:120},{id:'rainbowcheeks',name:'Rainbow cheeks',cost:80},{id:'robotface',name:'Robot eyes',cost:120}];
A.STATS={};// each game with enemies puts its numbers here, and js/books.js turns them into stat books
A.register=g=>A.games.push(g);
// Trophies: checked after every game in shell.js. ev = {game, place, score, cleared}
if(!S.trophies||typeof S.trophies!=='object')S.trophies={};if(!S.stat||typeof S.stat!=='object')S.stat={};
S.stat=Object.assign({plays:0,wins:0,played:[],quests:0,chests:0,cups:0,daily:0,rush:0,duo:0,tours:0},S.stat);
const CPU=A.CPU_GAMES=['party','sinkdock','lasertag','shipclash','climb','run','swing','catch','crane','bowl','raft','scramble','regatta','tug','sprint','snow','dive','paint','potato','crates','kraken','paintjump','king','hockey','cannon','soccer','hunt','coinrain','volley','pelican','trails','pong','keepaway','sumo','quickdraw','rush','petbrawl','pingpong','karts','tennis','football','battleship','quiztycoon','quizboat','blastgrid','quiztag','lavarise','knockdock','skysteps'];
A.TROPHIES=[
  {id:'first',name:'First splash',desc:'Finish any game',gold:25,test:e=>true},
  {id:'win1',name:'Beat the CPUs',desc:'Win any game against CPUs',gold:50,test:e=>CPU.includes(e.game)&&e.place===1},
  {id:'win10',name:'Harbour hero',desc:'Win 10 CPU games',gold:250,test:()=>S.stat.wins>=10},
  {id:'climb100',name:'Sky climber',desc:'Reach 100 m in Clock Climb',gold:120,test:e=>e.game==='climb'&&e.score>=100},
  {id:'run500',name:'Roof runner',desc:'Run 500 m in Rooftop Dash',gold:120,test:e=>e.game==='run'&&e.score>=500},
  {id:'stars100',name:'Star catcher',desc:'Score 100 stars in Starfall Pier',gold:100,test:e=>e.game==='catch'&&e.score>=100},
  {id:'crane30',name:'Tower builder',desc:'Stack 30 floors in Crane Drop',gold:100,test:e=>e.game==='crane'&&e.score>=30},
  {id:'flags10',name:'Sharp eyes',desc:'Reach round 10 in Signal Flags',gold:100,test:e=>e.game==='flags'&&e.score>=10},
  {id:'paint1',name:'Master painter',desc:'Win Cube Paint',gold:60,test:e=>(e.game==='paint'||e.game==='paintjump')&&e.place===1},
  {id:'potato1',name:'Too hot to handle',desc:'Win Hot Puffer',gold:60,test:e=>e.game==='potato'&&e.place===1},
  {id:'tug3',name:'Iron grip',desc:'Win all 3 rounds of Tug-of-War',gold:80,test:e=>e.game==='tug'&&e.score>=3},
  {id:'pairs',name:'Lamplighter',desc:'Clear all 3 boards in Lantern Pairs',gold:80,test:e=>e.game==='pairs'&&e.cleared},
  {id:'bounce100',name:'Cloud hopper',desc:'Reach 100 m in Buoy Bounce',gold:100,test:e=>e.game==='bounce'&&e.score>=100},
  {id:'kraken',name:'Monster hunter',desc:'Defeat the Kraken',gold:120,test:e=>e.game==='kraken'&&e.place===1},
  {id:'crates',name:'Last one standing',desc:'Win Musical Crates',gold:60,test:e=>e.game==='crates'&&e.place===1},
  {id:'eel30',name:'Long boi',desc:'Eat 30 fish in Eel Eats',gold:100,test:e=>e.game==='eel'&&e.score>=30},
  {id:'drums',name:'Shanty star',desc:'Score 20,000 in Dock Drums',gold:100,test:e=>e.game==='drums'&&e.score>=20000},
  {id:'paint60',name:'Paint the town',desc:'Paint 60 cubes in one game of Cube Paint',gold:100,test:e=>(e.game==='paint'||e.game==='paintjump')&&e.score>=60},
  {id:'collect',name:'Collector',desc:'Own 25 hats, faces, coats or pets',gold:200,test:()=>S.owned.length>=27},
  {id:'glide20',name:'Frequent flyer',desc:'Fly past 20 masts in Gull Glide',gold:100,test:e=>e.game==='glide'&&e.score>=20},
  {id:'king',name:'Pier royalty',desc:'Win King of the Pier',gold:60,test:e=>e.game==='king'&&e.place===1},
  {id:'dig15',name:'Pirate gold',desc:'Dig up 15 chests in one game of Treasure Dig',gold:100,test:e=>e.game==='dig'&&e.score>=15},
  {id:'win25',name:'Arcade legend',desc:'Win 25 CPU games',gold:400,test:()=>S.stat.wins>=25},
  {id:'plays50',name:'Regular visitor',desc:'Play 50 games',gold:150,test:()=>S.stat.plays>=50},
  {id:'hockeycup',name:'Lobster Cup',desc:'Win the Lobster Hockey tournament',gold:150,test:e=>e.game==='hockey'&&e.cup},
  {id:'hockey',name:'Ice cold',desc:'Beat Juno, the toughest Lobster Hockey rival',gold:150,test:e=>e.game==='hockey'&&e.place===1&&(S.stat.hockeyWins||0)>=3},
  {id:'strike',name:'Turkey',desc:'Score 100 points in Pier Bowling',gold:100,test:e=>e.game==='bowl'&&e.score>=100},
  {id:'seal100',name:'Show stopper',desc:'Get 100 bounces in Seal Show',gold:100,test:e=>e.game==='seal'&&e.score>=100},
  {id:'gold5k',name:'Dragon hoard',desc:'Have 5000 gold at once',gold:250,test:()=>S.gold>=5000},
  {id:'cannon',name:'Admiral',desc:'Win Cannon Clash',gold:80,test:e=>e.game==='cannon'&&e.place===1},
  {id:'pearl50',name:'Pearl hoarder',desc:'Collect 50 pearls in one dive',gold:100,test:e=>e.game==='pearl'&&e.score>=50},
  {id:'autos',name:'Autopilot',desc:'Own four automatic upgrades',gold:200,test:()=>A.UPG.filter(u=>u.auto&&S.upg[u.id]>0).length>=4},
  {id:'autos10',name:'Robot army',desc:'Own ten automatic upgrades',gold:400,test:()=>A.UPG.filter(u=>u.auto&&S.upg[u.id]>0).length>=10},
  {id:'soccer',name:'Golden boot',desc:'Win Crab Soccer',gold:80,test:e=>e.game==='soccer'&&e.place===1},
  {id:'kite60',name:'High flyer',desc:'Score 60 in Kite Flyer',gold:100,test:e=>e.game==='kite'&&e.score>=60},
  {id:'surf800',name:'Wave master',desc:'Surf 1500 m in Wave Rider',gold:100,test:e=>e.game==='surf'&&e.score>=1500},
  {id:'plays100',name:'Arcade addict',desc:'Play 100 games',gold:300,test:()=>S.stat.plays>=100},
  {id:'hunt',name:'X marks the spot',desc:'Win Treasure Hunt',gold:70,test:e=>e.game==='hunt'&&e.place===1},
  {id:'shuffle10',name:'Eagle eyes',desc:'Reach round 10 in Shell Shuffle',gold:100,test:e=>e.game==='shuffle'&&e.score>=10},
  {id:'fire3k',name:'Grand finale',desc:'Score 4000 in Firework Show',gold:100,test:e=>e.game==='fireworks'&&e.score>=4000},
  {id:'lv5',name:'Rising star',desc:'Reach level 5',gold:100,test:()=>A.level()>=5},
  {id:'lv10',name:'Seasoned sailor',desc:'Reach level 10',gold:200,test:()=>A.level()>=10},
  {id:'lv25',name:'Harbour legend',desc:'Reach level 25',gold:500,test:()=>A.level()>=25},
  {id:'coinrain',name:'Make it rain',desc:'Win Coin Rain',gold:70,test:e=>e.game==='coinrain'&&e.place===1},
  {id:'whale',name:'Wildlife snapper',desc:'Score 100 in Whale Watch',gold:100,test:e=>e.game==='whale'&&e.score>=100},
  {id:'swing20',name:'Swashbuckler',desc:'Reach 20 ropes in Rope Swing',gold:100,test:e=>e.game==='swing'&&e.score>=20},
  {id:'lv15',name:'Old salt',desc:'Reach level 15',gold:300,test:()=>A.level()>=15},
  {id:'lv40',name:'Living legend',desc:'Reach level 40',gold:1000,test:()=>A.level()>=40},
  {id:'volley',name:'Spike it',desc:'Win Beach Volley',gold:70,test:e=>e.game==='volley'&&e.place===1},
  {id:'maze6',name:'Maze runner',desc:'Finish 6 mazes in Crab Maze',gold:100,test:e=>e.game==='maze'&&e.score>=6},
  {id:'pinball',name:'Pinball wizard',desc:'Score 15,000 in Pier Pinball',gold:100,test:e=>e.game==='pinball'&&e.score>=15000},
  {id:'autos15',name:'Machine fleet',desc:'Own fifteen automatic upgrades',gold:600,test:()=>A.UPG.filter(u=>u.auto&&S.upg[u.id]>0).length>=15},
  {id:'lv50',name:'Harbour master',desc:'Reach level 50',gold:1500,test:()=>A.level()>=50},
  {id:'pelican',name:'Big beak',desc:'Win Pelican Gobble',gold:70,test:e=>e.game==='pelican'&&e.place===1},
  {id:'gulls',name:'Chip guardian',desc:'Score 3000 in Gull Patrol',gold:100,test:e=>e.game==='gulls'&&e.score>=3000},
  {id:'hop10',name:'Hop to it',desc:'Make 10 crossings in Harbour Hop',gold:100,test:e=>e.game==='hop'&&e.score>=10},
  {id:'autos20',name:'Total automation',desc:'Own twenty automatic upgrades',gold:800,test:()=>A.UPG.filter(u=>u.auto&&S.upg[u.id]>0).length>=20},
  {id:'lv60',name:'Ocean emperor',desc:'Reach level 60',gold:2000,test:()=>A.level()>=60},
  {id:'trails',name:'Reef racer',desc:'Win Eel Trails',gold:70,test:e=>e.game==='trails'&&e.place===1},
  {id:'breaker',name:'Hull scrubber',desc:'Score 2000 in Barnacle Breaker',gold:100,test:e=>e.game==='breaker'&&e.score>=2000},
  {id:'swap',name:'Shell shocker',desc:'Score 3000 in Shell Swap',gold:100,test:e=>e.game==='swap'&&e.score>=3000},
  {id:'autos25',name:'Robot overlord',desc:'Own twenty-five automatic upgrades',gold:1000,test:()=>A.UPG.filter(u=>u.auto&&S.upg[u.id]>0).length>=25},
  {id:'lv70',name:'Tide titan',desc:'Reach level 70',gold:2500,test:()=>A.level()>=70},
  {id:'pong',name:'Claws of steel',desc:'Beat Juno, the toughest Crab Pong rival',gold:120,test:e=>e.game==='pong'&&e.place===1&&(S.stat.pongWins||0)>=3},
  {id:'iceberg',name:'Ice breaker',desc:'Score 3000 in Iceberg Blaster',gold:100,test:e=>e.game==='iceberg'&&e.score>=3000},
  {id:'golf',name:'Under par',desc:'Score 33 or more in Mini Golf Pier',gold:100,test:e=>e.game==='golf'&&e.score>=33},
  {id:'autos30',name:'Mad scientist',desc:'Own thirty automatic upgrades',gold:1200,test:()=>A.UPG.filter(u=>u.auto&&S.upg[u.id]>0).length>=30},
  {id:'lv80',name:'Sea legend',desc:'Reach level 80',gold:3000,test:()=>A.level()>=80},
  {id:'keepaway',name:'Butterfingers',desc:'Win Fish Keepaway',gold:70,test:e=>e.game==='keepaway'&&e.place===1},
  {id:'push',name:'Dock master',desc:'Solve all 6 Crate Pusher puzzles',gold:150,test:e=>e.game==='push'&&e.cleared},
  {id:'dodge60',name:'Unsinkable',desc:'Survive 60 seconds in Cannonball Dodge',gold:100,test:e=>e.game==='dodge'&&e.score>=60},
  {id:'autos35',name:'Gadget galaxy',desc:'Own thirty-five automatic upgrades',gold:1500,test:()=>A.UPG.filter(u=>u.auto&&S.upg[u.id]>0).length>=35},
  {id:'lv90',name:'Harbour immortal',desc:'Reach level 90',gold:3500,test:()=>A.level()>=90},
  {id:'sumo',name:'Yokozuna',desc:'Beat Juno, the heaviest Crab Sumo rival',gold:120,test:e=>e.game==='sumo'&&e.place===1&&(S.stat.sumoWins||0)>=3},
  {id:'quickdraw',name:'Lightning reflexes',desc:'Win Quick Draw Fishing',gold:70,test:e=>e.game==='quickdraw'&&e.place===1},
  {id:'rope200',name:'Daredevil',desc:'Walk 300 m in Tightrope Walk',gold:100,test:e=>e.game==='rope'&&e.score>=300},
  {id:'slalom40',name:'Snow champion',desc:'Pass 40 gates in Sled Slalom',gold:100,test:e=>e.game==='slalom'&&e.score>=40},
  {id:'rich',name:'Treasure chest',desc:'Have 1000 gold at once',gold:100,test:()=>S.gold>=1000},
  {id:'shop',name:'Dressed up',desc:'Own 15 hats, faces, coats or pets',gold:120,test:()=>S.owned.length>=17},
  {id:'all',name:'Arcade regular',desc:'Play every game at least once',gold:250,test:()=>A.games.filter(g=>!g.hidden).every(g=>S.stat.played.includes(g.id))},
  {id:'daily1',name:'Daily player',desc:'Finish a daily challenge',gold:60,test:()=>S.stat.daily>=1},
  {id:'streak7',name:'Week of wins',desc:'Reach a 7-day daily challenge streak',gold:250,test:()=>S.daily.streak>=7},
  {id:'quest10',name:'Quest master',desc:'Claim 10 quests',gold:150,test:()=>S.stat.quests>=10},
  {id:'chest1',name:'Ooh, shiny',desc:'Open a mystery chest',gold:40,test:()=>S.stat.chests>=1},
  {id:'chest25',name:'Chest collector',desc:'Open 25 mystery chests',gold:200,test:()=>S.stat.chests>=25},
  {id:'tour1',name:'Tournament champ',desc:'Win a gold cup in a tournament',gold:180,test:()=>S.stat.cups>=1},
  {id:'rush3',name:'Boss basher',desc:'Beat 3 bosses in one Boss Rush',gold:120,test:()=>S.stat.rush>=3},
  {id:'rush5',name:'Monster tamer',desc:'Beat all 5 bosses in Boss Rush',gold:300,test:()=>S.stat.rush>=5},
  {id:'home5',name:'Home sweet home',desc:'Put 5 things in your home',gold:80,test:()=>S.home.placed.length>=5},
  {id:'pet5',name:'Best friends',desc:'Get a pet to level 5',gold:120,test:()=>Object.values(S.petxp).some(x=>A.petLevelOf&&A.petLevelOf(x).lv>=5)},
  {id:'secret5',name:'Treasure seeker',desc:'Find 5 secret chests on the dock',gold:100,test:()=>(S.stat.secrets||0)>=5},
  {id:'explorer',name:'World explorer',desc:'Visit every place on the map',gold:150,test:()=>(S.world&&S.world.seen||[]).length>=(A.WORLD_PLACES||10)},
  {id:'festival',name:'Festival star',desc:'Win a festival game on the main screen',gold:100,test:()=>(S.stat.fests||0)>=1},
  {id:'sail',name:'Set sail',desc:'Get on the boat on the main screen',gold:40,test:()=>(S.stat.sailed||0)>=1},
  {id:'foes25',name:'Harbour hero',desc:'Beat 25 crabs, sharks or pirates on the main screen',gold:120,test:()=>(S.stat.foes||0)>=25},
  {id:'pirate3',name:'Pirate hunter',desc:'Sink 3 pirate ships',gold:120,test:()=>(S.stat.pirates||0)>=3},
  {id:'kraken2',name:'Kraken slayer',desc:'Beat the kraken out at sea',gold:200,test:()=>(S.stat.krakens||0)>=1},
  {id:'house3',name:'Property owner',desc:'Own 3 houses',gold:150,test:()=>(S.home.housesOwned||[]).length>=3},
  {id:'petbrawl',name:'Pack leader',desc:'Win Pet Brawl',gold:100,test:e=>e.game==='petbrawl'&&e.place===1},
  {id:'pingpong',name:'Table champ',desc:'Win a Pier Ping Pong match',gold:80,test:e=>e.game==='pingpong'&&e.place===1},
  {id:'karts',name:'Chequered flag',desc:'Win Beach Karts',gold:80,test:e=>e.game==='karts'&&e.place===1},
  {id:'cargo',name:'Hold master',desc:'Score 3,000 in Cargo Drop',gold:80,test:e=>e.game==='cargo'&&e.score>=3000},
  {id:'merge',name:'Shark tank',desc:'Score 5,000 in Shell Merge',gold:80,test:e=>e.game==='merge'&&e.score>=5000},
  {id:'tennis',name:'Game, set and match',desc:'Win a Beach Tennis match',gold:80,test:e=>e.game==='tennis'&&e.place===1},
  {id:'football',name:'Touchdown!',desc:'Win a Beach Football game',gold:80,test:e=>e.game==='football'&&e.place===1},
  {id:'bolt1',name:'Bolt Runner 1 hero'.replace(' 1 hero',' hero'),desc:'Beat the fortress boss in Bolt Runner',gold:120,test:e=>e.game==='bolt1'&&e.cleared},
  {id:'bolt2',name:'Bolt Runner 2 hero'.replace(' 1 hero',' hero'),desc:'Beat the fortress boss in Bolt Runner 2',gold:120,test:e=>e.game==='bolt2'&&e.cleared},
  {id:'bolt3',name:'Bolt Runner 3 hero'.replace(' 1 hero',' hero'),desc:'Beat the fortress boss in Bolt Runner 3',gold:120,test:e=>e.game==='bolt3'&&e.cleared},
  {id:'bolt4',name:'Bolt Runner 4 hero'.replace(' 1 hero',' hero'),desc:'Beat the fortress boss in Bolt Runner 4',gold:120,test:e=>e.game==='bolt4'&&e.cleared},
  {id:'bolt5',name:'Bolt Runner 5 hero'.replace(' 1 hero',' hero'),desc:'Beat the fortress boss in Bolt Runner 5',gold:120,test:e=>e.game==='bolt5'&&e.cleared},
  {id:'maker',name:'Game designer',desc:'Beat a game you made in Game Maker',gold:80,test:()=>(A.S.makerWins||0)>=1},
  {id:'petduel',name:'Wild Champion',desc:'Beat the Grumblewood King in Spellpaw Duels',gold:100,test:e=>e.game==='petduel'&&e.cleared},
  {id:'stack20',name:'Sandwich Master',desc:'Stack 20 layers in Snack Stack',gold:60,test:e=>e.game==='stack'&&e.score>=20},
  {id:'sinkdock',name:'Dry Feet',desc:'Be the last one standing in Sinking Docks',gold:60,test:e=>e.game==='sinkdock'&&e.place===1},
  {id:'defend',name:'Harbour Defender',desc:'Survive all 12 waves in Harbour Defenders',gold:100,test:e=>e.game==='defend'&&e.cleared},
  {id:'starknights',name:'Star Knight',desc:'Destroy the Void Dreadnought in Star Knights',gold:120,test:e=>e.game==='starknights'&&e.cleared},
  {id:'lasertag',name:'Laser legend',desc:'Win a game of Laser Tag',gold:100,test:e=>e.game==='lasertag'&&e.place===1},
  {id:'shipclash',name:'Deck captain',desc:'Win a Ship Clash battle',gold:100,test:e=>e.game==='shipclash'&&e.place===1},
  {id:'saga',name:'Seaglass hero',desc:'Bring all 3 Seaglass pieces home in Seaglass Saga',gold:200,test:e=>e.game==='saga'&&e.cleared},
  {id:'island',name:'Island hero',desc:'Beat Captain Blackfin and save the islands in Island Quest',gold:150,test:e=>e.game==='island'&&e.cleared},
  {id:'swingrace',name:'Rope racer',desc:'Win a Rope Swing race against the CPUs',gold:80,test:e=>e.game==='swing'&&e.place===1},
  {id:'swinglava',name:'Lava leaper',desc:'Reach the flag in the Rope Swing volcano',gold:100,test:e=>e.game==='swing'&&e.cleared&&A.opt('swingMode')===0&&A.opt('swingWorld')===3},
  {id:'petboss',name:'Giant tamer',desc:'Beat a giant pet in a Pet Brawl boss brawl',gold:120,test:e=>e.game==='petbrawl'&&e.cleared},
  {id:'tenniscup',name:'Tennis Cup',desc:'Win the Beach Tennis tournament cup',gold:150,test:e=>e.game==='tennis'&&e.cup},
  {id:'blast10',name:'Blaster hero',desc:'Reach level 6 in Bubble Blaster',gold:120,test:e=>e.game==='blaster'&&e.score>=6},
  {id:'blastboss',name:'Fort buster',desc:'Destroy the Kraken fort in Bubble Blaster (reach level 4)',gold:60,test:e=>e.game==='blaster'&&e.score>=4},
  {id:'castle',name:'Castle keeper',desc:'Defend your sandcastle through every wave in Sandcastle Siege',gold:60,test:e=>e.game==='castle'&&e.cleared},
  {id:'castlenight',name:'Moonlit defender',desc:'Survive all 10 waves of the Moonlit siege in Sandcastle Siege',gold:120,test:e=>e.game==='castle'&&e.cleared&&e.score>=10},
  {id:'cart',name:'Cave runner',desc:'Ride 1,000 m in Mine Cart Dash',gold:80,test:e=>e.game==='cart'&&e.score>=1000},
  {id:'battleship',name:'Fleet sinker',desc:'Sink all of Captain Tusk\'s ships in Pirate Battleship',gold:60,test:e=>e.game==='battleship'&&e.place===1},
  {id:'town',name:'Festival hero',desc:'Light the lighthouse for the festival in Seaside Town',gold:80,test:e=>e.game==='town'&&e.cleared},
  {id:'quiztycoon',name:'Shell tycoon',desc:'Win a game of Shell Quiz Tycoon',gold:60,test:e=>e.game==='quiztycoon'&&e.place===1},
  {id:'quizboat',name:'Quiz captain',desc:'Win Quiz Boat Race',gold:60,test:e=>e.game==='quizboat'&&e.place===1},
  {id:'reefescape',name:'Base breakout',desc:'Escape the sunken base in Reef Base Escape',gold:80,test:e=>e.game==='reefescape'&&e.cleared},
  {id:'reefhard',name:'Hard breakout',desc:'Escape the reef base on Hard escape',gold:120,test:e=>e.game==='reefescape'&&e.cleared&&A.opt('reefMode')===1},
  {id:'reefdeep',name:'Deep diver',desc:'Reach floor 10 in Reef Base Escape endless',gold:100,test:e=>e.game==='reefescape'&&A.opt('reefMode')===2&&e.score>=10},
  {id:'roofrace',name:'Roof champion',desc:'Win a Rooftop Dash race against the CPUs',gold:80,test:e=>e.game==='run'&&e.place===1},
  {id:'duo',name:'Couch buddies',desc:'Play a 2-player game',gold:40,test:()=>S.stat.duo>=1},
  {id:'crew5',name:'Crew captain',desc:'Beat the first Crab King (level 5) in Crew Cannon',gold:80,test:e=>e.game==='crew'&&e.cleared&&e.score>=5&&e.score<1000},
  {id:'crewrev',name:'Sweet revenge',desc:'Take revenge on a captain in Crew Cannon',gold:60,test:()=>!!S.crew&&S.crew.revs>=1},
  {id:'crewharb',name:'Harbour master',desc:'Finish a whole harbour in Crew Cannon',gold:120,test:()=>!!S.crew&&S.crew.harb>=1},
  {id:'crew15',name:'Mighty mob',desc:'Beat level 15 in Crew Cannon',gold:150,test:e=>e.game==='crew'&&e.cleared&&e.score>=15&&e.score<1000},
  {id:'trade1',name:'Fair trader',desc:'Finish a trade with a friend',gold:50,test:()=>(S.stat.trades||0)>=1},
  {id:'max',name:'Fully charged',desc:'Max out any upgrade',gold:150,test:()=>A.UPG.some(u=>S.upg[u.id]>=u.cost.length)}
];
A.checkTrophies=ev=>{S.stat.plays++;if(!S.stat.played.includes(ev.game))S.stat.played.push(ev.game);if(CPU.includes(ev.game)&&ev.place===1)S.stat.wins++;
  const got=[];for(const t of A.TROPHIES)if(!S.trophies[t.id]){let ok=false;try{ok=t.test(ev)}catch(e){}if(ok){S.trophies[t.id]=Date.now();S.gold+=Math.round(t.gold*(1+.25*(S.upg.hunter||0)));S.pearls++;if(Object.keys(S.trophies).length%5===0)S.gems++;got.push(t)}}return got};

A.checkMeta=()=>{const got=[];for(const t of A.TROPHIES)if(!S.trophies[t.id]&&t.test.length===0){let ok=false;try{ok=t.test()}catch(e){}if(ok){S.trophies[t.id]=Date.now();S.gold+=Math.round(t.gold*(1+.25*(S.upg.hunter||0)));got.push(t)}}return got};
A.rnd=(a,b)=>a+Math.random()*(b-a);
A.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
A.shade=(hex,t)=>{const n=parseInt(hex.slice(1),16),f=t<0?0:255,k=Math.abs(t);
  const c=[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(f-v)*k));return`rgb(${c[0]},${c[1]},${c[2]})`};
A.mix=(c1,c2,t)=>{const a=parseInt(c1.slice(1),16),b=parseInt(c2.slice(1),16),l=(x,y)=>Math.round(x+(y-x)*t);
  return`rgb(${l(a>>16,b>>16)},${l(a>>8&255,b>>8&255)},${l(a&255,b&255)})`};
A.esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Particles shared by games
A.puff=(arr,x,y,n,c,sp=120)=>{for(let i=0;i<n;i++)arr.push({x,y,vx:A.rnd(-sp,sp),vy:A.rnd(-sp,10),life:A.rnd(.3,.6),c})};
A.stepParts=(arr,dt,g=900)=>{for(const p of arr){p.vy+=g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}return arr.filter(p=>p.life>0)};
A.drawParts=(ctx,arr)=>{const many=arr.length>160;for(const p of arr){const a=Math.max(0,Math.min(1,p.life*2)),col=p.c||p.col||'#fff',r=(p.r||2.4)*(.55+.45*Math.min(1,p.life*2.5));
    ctx.fillStyle=col;if(!many){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.22;ctx.beginPath();ctx.arc(p.x,p.y,r*2.6,0,7);ctx.fill();ctx.globalCompositeOperation='source-over'}
    ctx.globalAlpha=a;ctx.beginPath();if(p.star||(!many&&(p.x*7+p.y*3|0)%5===0&&/^#f|^#e|^#ff/i.test(col))){for(let i=0;i<8;i++){const an=i*Math.PI/4,rr=i%2?r*.45:r*1.5;ctx.lineTo(p.x+Math.cos(an)*rr,p.y+Math.sin(an)*rr)}}else ctx.arc(p.x,p.y,r,0,7);ctx.fill()}ctx.globalAlpha=1};

// Avatar: drawn with feet at the origin, 22 wide and 26 tall, facing +1 (right) or -1.
A.drawAvatar=(ctx,look,face=1,sq=0,shadow=true)=>{
  const c=look.body||'#ffc93c',dk=A.shade(c,-.25);
  ctx.save();ctx.scale(1+sq*.6,1-sq);
  if(look.pet&&look.pet!=='none'){ctx.save();ctx.translate(-face*20,0);A.drawPet(ctx,look.pet,face);ctx.restore()}
  if(shadow){const sg=ctx.createRadialGradient(0,0,1,0,0,13);sg.addColorStop(0,'#00000040');sg.addColorStop(1,'#00000000');ctx.fillStyle=sg;ctx.beginPath();ctx.ellipse(0,0,14,4,0,0,7);ctx.fill()}
  const pat=look.coat;
  if(pat==='fade'){const g=ctx.createLinearGradient(0,-26,0,-2);g.addColorStop(0,'#c46a8a');g.addColorStop(1,'#ffc93c');ctx.fillStyle=g}else ctx.fillStyle=c;
  ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.fill();
  if(pat&&A.drawGenCoat&&/^(pp_|gk_)/.test(pat))A.drawGenCoat(ctx,pat,c);
  if(pat==='rainbow'){const g=ctx.createLinearGradient(0,-26,0,-2);['#e8602c','#ffc93c','#7b9e62','#5b7fd1','#c46a8a'].forEach((c2,i)=>g.addColorStop(i/4,c2));ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.fill()}
  if(pat==='galaxy'){ctx.fillStyle='#fff';for(const [x,y] of [[-7,-21],[6,-23],[-3,-13],[8,-10],[-9,-8],[2,-25],[4,-5]])ctx.fillRect(x,y,1.3,1.3);ctx.fillStyle='#c46a8a66';ctx.beginPath();ctx.ellipse(2,-12,7,3,.5,0,7);ctx.fill()}
  if(pat==='lava'){ctx.strokeStyle='#ffc93c';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-9,-20);ctx.lineTo(-3,-15);ctx.lineTo(-6,-8);ctx.moveTo(4,-24);ctx.lineTo(2,-17);ctx.lineTo(8,-12);ctx.lineTo(5,-5);ctx.stroke()}
  if(pat==='frost'){ctx.strokeStyle='#ffffffcc';ctx.lineWidth=1;for(const [x,y] of [[-5,-19],[5,-12],[-6,-8]]){for(let i=0;i<3;i++){const a=i*Math.PI/3;ctx.beginPath();ctx.moveTo(x-Math.cos(a)*3,y-Math.sin(a)*3);ctx.lineTo(x+Math.cos(a)*3,y+Math.sin(a)*3);ctx.stroke()}}}
  if(pat==='camo'){ctx.fillStyle='#4f6b3e';for(const [x,y,r] of [[-6,-20,3.5],[5,-15,4],[-4,-9,3],[7,-24,2.5]]){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}ctx.fillStyle='#a3b07a';for(const [x,y,r] of [[1,-21,2.5],[-8,-14,2],[3,-7,2.5]]){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}}
  if(pat==='zebra'){ctx.fillStyle='#14303a';for(const [y,w] of [[-23,9],[-18,11],[-13,8],[-8,10]]){ctx.beginPath();ctx.moveTo(-11,y);ctx.lineTo(-11+w,y+1.5);ctx.lineTo(-11,y+3);ctx.fill();ctx.beginPath();ctx.moveTo(11,y+2);ctx.lineTo(11-w*.8,y+3.5);ctx.lineTo(11,y+5);ctx.fill()}}
  if(pat==='checker'){ctx.fillStyle='#f4f1e8';for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)ctx.fillRect(-11+i*5.5,-26+j*6,5.5,6)}
  if(pat==='hearts'){ctx.fillStyle='#ffd1dc';for(const [x,y] of [[-6,-21],[5,-17],[-4,-10],[6,-7]]){ctx.beginPath();ctx.arc(x-1.3,y,1.6,0,7);ctx.arc(x+1.3,y,1.6,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(x-2.9,y+.5);ctx.lineTo(x,y+3.5);ctx.lineTo(x+2.9,y+.5);ctx.fill()}}
  if(pat==='leopard'){ctx.fillStyle='#6b4a36';for(const [x,y] of [[-7,-22],[4,-24],[-2,-17],[7,-15],[-8,-11],[2,-9],[-3,-4],[8,-5]]){ctx.beginPath();ctx.arc(x,y,1.9,0,7);ctx.fill()}}
  if(pat==='scales'){ctx.strokeStyle='#7fd3c6';ctx.lineWidth=1;for(let r=0;r<4;r++)for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(-8+i*5.5+(r%2)*2.7,-22+r*5,2.8,0,Math.PI);ctx.stroke()}}
  if(pat==='tux'){ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(-4,-26);ctx.lineTo(4,-26);ctx.lineTo(3,-2);ctx.lineTo(-3,-2);ctx.fill();ctx.fillStyle='#c8553d';ctx.beginPath();ctx.moveTo(-4,-23);ctx.lineTo(0,-21);ctx.lineTo(4,-23);ctx.lineTo(4,-19);ctx.lineTo(0,-21);ctx.lineTo(-4,-19);ctx.fill();ctx.fillStyle='#14303a';for(const y of[-15,-10,-5])ctx.fillRect(-.8,y,1.6,1.6)}
  if(pat==='stars'){ctx.fillStyle='#ffe48a';for(const [x,y] of [[-6,-22],[5,-18],[-3,-11],[7,-7],[-8,-5]]){ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?.9:2.2;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.fill()}}
  if(pat==='pinstripe'){ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();ctx.fillStyle='#f4f1e866';for(let x=-9;x<12;x+=4)ctx.fillRect(x,-26,.8,24);ctx.restore()}
  if(pat==='melon'){ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();ctx.fillStyle='#e8466a';ctx.beginPath();ctx.roundRect(-8,-23,16,19,[8,8,3,3]);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.fillRect(-11,-26,22,0);ctx.fillStyle='#14303a';for(const [x,y] of [[-4,-17],[3,-15],[-1,-10],[5,-9],[-5,-8]])ctx.fillRect(x,y,1.4,2.2);ctx.restore()}
  if(pat==='plaid'){ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();ctx.fillStyle='#14303a55';for(const x of[-6,3])ctx.fillRect(x,-26,4,24);for(const y of[-20,-11])ctx.fillRect(-11,y,22,4);ctx.fillStyle='#ffc93c88';ctx.fillRect(-1,-26,1,24);ctx.fillRect(-11,-15,22,1);ctx.restore()}
  if(pat==='neon'){const tt=performance.now()/300;ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();const cs=['#7fd3c6','#ff8fb1','#ffe48a'];for(let i=0;i<3;i++){ctx.strokeStyle=cs[i];ctx.globalAlpha=.6+.4*Math.sin(tt+i*2);ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-12,-18+i*6);ctx.lineTo(-4,-22+i*6);ctx.lineTo(4,-16+i*6);ctx.lineTo(12,-20+i*6);ctx.stroke()}ctx.globalAlpha=1;ctx.restore()}
  if(pat==='lighthouse'){ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();ctx.fillStyle='#c8553d';ctx.fillRect(-11,-20,22,5);ctx.fillRect(-11,-10,22,5);ctx.restore()}
  if(pat==='coral'){ctx.strokeStyle='#e8466a';ctx.lineWidth=1.6;ctx.lineCap='round';for(const [x,y] of [[-5,-6],[5,-8]]){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-9);ctx.moveTo(x,y-4);ctx.lineTo(x-3,y-7);ctx.moveTo(x,y-6);ctx.lineTo(x+3,y-10);ctx.stroke()}ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(0,-20,1.3,0,7);ctx.arc(-6,-17,1,0,7);ctx.arc(7,-19,1,0,7);ctx.fill()}
  if(pat==='tiger'){ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();ctx.fillStyle='#14303a';for(const y of[-22,-15,-8]){ctx.beginPath();ctx.moveTo(-12,y);ctx.lineTo(-4,y+2);ctx.lineTo(-12,y+4);ctx.fill();ctx.beginPath();ctx.moveTo(12,y+1);ctx.lineTo(4,y+3);ctx.lineTo(12,y+5);ctx.fill()}ctx.restore()}
  if(pat==='starry'){const tt=performance.now()/400;ctx.fillStyle='#ffe48a';for(const [x,y,i] of [[-6,-20,0],[4,-16,1],[-2,-8,2],[7,-23,3],[-8,-11,4]]){ctx.globalAlpha=.5+.5*Math.sin(tt+i*1.7);ctx.fillRect(x,y,1.8,1.8)}ctx.globalAlpha=1;ctx.beginPath();ctx.arc(5,-8,2.5,0,7);ctx.fill();ctx.fillStyle='#2b2a5c';ctx.beginPath();ctx.arc(6.2,-8.8,2.2,0,7);ctx.fill()}
  if(pat==='waves'){ctx.strokeStyle='#bfe9ee';ctx.lineWidth=1.4;for(const y of[-21,-14,-7]){ctx.beginPath();for(let x=-11;x<=11;x+=2)ctx.lineTo(x,y+Math.sin(x*.8)*1.5);ctx.stroke()}}
  if(pat==='candy'){ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();ctx.strokeStyle='#fff';ctx.lineWidth=2.2;for(let i=-3;i<4;i++){ctx.beginPath();ctx.moveTo(-11+i*7,-2);ctx.lineTo(-11+i*7+14,-26);ctx.stroke()}ctx.restore()}
  if(pat==='robot'){ctx.strokeStyle='#6f7c89';ctx.lineWidth=1;ctx.strokeRect(-9,-24,18,9);ctx.strokeRect(-9,-13,18,9);ctx.fillStyle='#d8dde2';for(const [x,y] of [[-7,-22],[7,-22],[-7,-11],[7,-11]])ctx.fillRect(x-.8,y-.8,1.6,1.6);ctx.fillStyle='#7fe0ff';ctx.fillRect(-2,-21,4,3)}
  if(pat==='flowers'){for(const [x,y,c2] of [[-6,-21,'#ff8fb1'],[5,-15,'#ffe48a'],[-4,-8,'#fff']]){ctx.fillStyle=c2;for(let i=0;i<5;i++){const a=i*1.2566;ctx.beginPath();ctx.arc(x+Math.cos(a)*2,y+Math.sin(a)*2,1.5,0,7);ctx.fill()}ctx.fillStyle='#e8602c';ctx.beginPath();ctx.arc(x,y,1,0,7);ctx.fill()}}
  if(pat==='bolt'){ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.moveTo(2,-26);ctx.lineTo(-5,-13);ctx.lineTo(0,-13);ctx.lineTo(-3,-3);ctx.lineTo(6,-17);ctx.lineTo(1,-17);ctx.lineTo(4,-26);ctx.fill()}
  if(pat==='sunrise'){ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();ctx.fillStyle='#e8466a';ctx.fillRect(-11,-26,22,8);ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(0,-6,7,Math.PI,0);ctx.fill();ctx.fillStyle='#5b7fd1';ctx.fillRect(-11,-6,22,4);ctx.restore()}
  if(pat==='mermaid'){ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();ctx.fillStyle='#2a9d8f';ctx.fillRect(-11,-14,22,12);ctx.strokeStyle='#7fd3c6';ctx.lineWidth=1;for(let r=0;r<2;r++)for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(-8+i*5.5+(r%2)*2.7,-12+r*5,2.6,0,Math.PI);ctx.stroke()}ctx.restore()}
  if(pat==='shells'){ctx.fillStyle='#fff3e6';for(const [x,y] of [[-6,-21],[5,-15],[-4,-8],[7,-24]]){ctx.beginPath();ctx.arc(x,y,2.6,Math.PI,0);ctx.lineTo(x,y+2);ctx.fill()}ctx.strokeStyle='#e8a07a';ctx.lineWidth=.6;for(const [x,y] of [[-6,-21],[5,-15],[-4,-8],[7,-24]]){ctx.beginPath();ctx.moveTo(x,y+2);ctx.lineTo(x-2,y-1);ctx.moveTo(x,y+2);ctx.lineTo(x,y-2.4);ctx.moveTo(x,y+2);ctx.lineTo(x+2,y-1);ctx.stroke()}}
  if(pat==='gemcoat'){ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();const cs=['#5a3ab8','#7fd3ff','#c58bff','#3a2a8a','#9ad0f0'];let k=0;for(let y=-26;y<0;y+=6)for(let x=-14+(y/6%2?3:0);x<12;x+=6){ctx.fillStyle=cs[k++%5];ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+3,y+3);ctx.lineTo(x,y+6);ctx.lineTo(x-3,y+3);ctx.fill()}const tt=performance.now()/400;ctx.fillStyle='#ffffffcc';ctx.beginPath();ctx.arc(Math.sin(tt)*7,-16+Math.cos(tt*.7)*6,1.4,0,7);ctx.fill();ctx.restore()}
  if(pat==='pearly'){ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();const tt=performance.now()/1500,g=ctx.createLinearGradient(-11,-26,11,-2);g.addColorStop(0,'#fdf8ff');g.addColorStop(.35+.15*Math.sin(tt),'#e4d6f0');g.addColorStop(.6,'#d6f0f0');g.addColorStop(1,'#f8e8f0');ctx.fillStyle=g;ctx.fillRect(-11,-26,22,24);ctx.fillStyle='#ffffffcc';for(const [x,y] of [[-6,-20],[5,-14],[-2,-8]]){ctx.beginPath();ctx.arc(x,y,1.6,0,7);ctx.fill()}ctx.restore()}
  if(pat==='snack'){ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();const cs=['#e8b86a','#7bc65a','#e8463a','#ffd34a','#f29aa8','#e8b86a'];cs.forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(-11,-26+i*4,22,4)});ctx.restore()}
  if(pat==='pixel'){ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();const cs=['#5b7fd1','#7fd3c6','#ffc93c','#c46a8a','#2a9d8f'];for(let i=0;i<6;i++)for(let j=0;j<6;j++){ctx.fillStyle=cs[(i*7+j*3)%5];ctx.fillRect(-11+i*4,-26+j*4,4,4)}ctx.restore()}
  if(pat==='dots'){ctx.fillStyle='#f4f1e8';for(const [x,y] of [[-7,-22],[5,-23],[-2,-17],[7,-14],[-8,-11],[2,-9]]){ctx.beginPath();ctx.arc(x,y,1.8,0,7);ctx.fill()}}
  if(pat==='stripes'){ctx.fillStyle='#f4f1e8';for(const y of[-22,-16,-12])ctx.fillRect(-11,y,22,2.5)}
  if(pat==='gold'){ctx.fillStyle='#fff3b8';ctx.fillRect(6,-24,2,2);ctx.fillRect(-9,-12,2,2);ctx.fillStyle='#fff6';ctx.beginPath();ctx.moveTo(-11,-6);ctx.lineTo(-3,-26);ctx.lineTo(1,-26);ctx.lineTo(-7,-4);ctx.fill()}
  {ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();const sh=ctx.createLinearGradient(-11,0,11,0);sh.addColorStop(0,'#ffffff30');sh.addColorStop(.45,'#ffffff00');sh.addColorStop(1,'#00000038');ctx.fillStyle=sh;ctx.fillRect(-11,-26,22,24);
    const vg=ctx.createLinearGradient(0,-26,0,-2);vg.addColorStop(0,'#ffffff18');vg.addColorStop(1,'#00000022');ctx.fillStyle=vg;ctx.fillRect(-11,-26,22,24);ctx.restore()}
  ctx.fillStyle='#ffffff55';ctx.beginPath();ctx.ellipse(-6,-19,1.8,5,.25,0,7);ctx.fill();ctx.fillStyle='#ffffff99';ctx.beginPath();ctx.arc(-5.5,-24,1.1,0,7);ctx.fill();
  ctx.fillStyle=dk;ctx.beginPath();ctx.roundRect(-11,-8,22,3,1.5);ctx.fill();ctx.fillStyle='#ffffff30';ctx.fillRect(-10,-8,20,1);
  {const tb=performance.now()/1000,hb=Math.sin(tb*4+(c.charCodeAt(1)||0))*1;ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip();ctx.strokeStyle='#ffffff55';ctx.lineWidth=2;ctx.beginPath();ctx.arc(-2,-14,13,-.9,.5);ctx.stroke();ctx.fillStyle='#00000026';ctx.beginPath();ctx.ellipse(6,-6,9,5,0,0,7);ctx.fill();ctx.restore();
    for(const s of[-1,1]){const hx=s*11.5,hy=-10+(s===face?hb:-hb);ctx.fillStyle=dk;ctx.beginPath();ctx.arc(hx,hy,3,0,7);ctx.fill();ctx.strokeStyle=A.shade(c,-.5);ctx.globalAlpha=.6;ctx.lineWidth=.9;ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle='#ffffff50';ctx.beginPath();ctx.arc(hx-.8,hy-1,1,0,7);ctx.fill()}}
  ctx.strokeStyle=A.shade(c,-.55);ctx.globalAlpha=.85;ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.stroke();ctx.globalAlpha=1;
  {const fg=ctx.createLinearGradient(0,-21,0,-10);fg.addColorStop(0,'#fff0de');fg.addColorStop(1,'#f6cfa8');ctx.fillStyle=fg;ctx.beginPath();ctx.roundRect(-7+face*2,-21,14,11,5);ctx.fill();
    ctx.strokeStyle='#d9a47a';ctx.lineWidth=.7;ctx.stroke();ctx.fillStyle='#ff8fa355';ctx.beginPath();ctx.ellipse(-4+face*2.5,-12.6,1.9,1.1,0,0,7);ctx.ellipse(5+face*2.5,-12.6,1.9,1.1,0,0,7);ctx.fill()}
  A.drawFace(ctx,look.face,face);
  if(!look.face||look.face==='none'){const tb=performance.now()/1000+((c.charCodeAt(2)||0)%37)/10;if(tb%3.4<.13){ctx.fillStyle='#f9dcbc';ctx.fillRect(-5+face*4,-18.6,11,4.6);ctx.strokeStyle='#14303a';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(-3+face*4,-16);ctx.lineTo(-.6+face*4,-16);ctx.moveTo(2+face*4,-16);ctx.lineTo(4.4+face*4,-16);ctx.stroke()}}
  {const sx=-5,sx2=5;for(const x of[sx,sx2]){ctx.fillStyle='#14303a';ctx.beginPath();ctx.roundRect(x-3+face*.8,-2.4,6.4,3.4,[2,2.6,1,1]);ctx.fill();ctx.fillStyle='#ffffff40';ctx.fillRect(x-2+face*.8,-2.1,3,.9)}}
  A.drawHat(ctx,look.hat,dk,face);
  ctx.restore();
};
A.drawPet=(ctx,id,face)=>{
  const t=performance.now()/1000,b=Math.abs(Math.sin(t*5))*1.5;ctx.save();ctx.scale(face,1);
  const eye=(x,y)=>{ctx.fillStyle='#14303a';ctx.fillRect(x,y,1.6,1.6)};
  if(id==='crab'){ctx.fillStyle='#d9563c';ctx.beginPath();ctx.ellipse(0,-4-b*.5,6,4,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(-7,-7,2.2,0,7);ctx.arc(7,-7,2.2,0,7);ctx.fill();eye(-2,-8);eye(1,-8)}
  else if(id==='gull'){const fy=-30+Math.sin(t*3)*3,w=Math.sin(t*12)*4;ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(0,fy,6,3.5,0,0,7);ctx.fill();
    ctx.strokeStyle='#9aa7b4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-6,fy-w);ctx.lineTo(0,fy);ctx.lineTo(6,fy-w);ctx.stroke();ctx.fillStyle='#ffc93c';ctx.fillRect(5,fy-1,3,1.5);eye(3,fy-2)}
  else if(id==='turtle'){ctx.fillStyle='#7b9e62';ctx.beginPath();ctx.arc(0,-2,6,Math.PI,0);ctx.fill();ctx.fillStyle='#a3c47f';ctx.beginPath();ctx.arc(7,-3-b*.5,2.5,0,7);ctx.fill();ctx.fillRect(-5,-2,3,2);ctx.fillRect(2,-2,3,2);eye(7.5,-4)}
  else if(id==='cat'){ctx.fillStyle='#f2a541';ctx.beginPath();ctx.ellipse(0,-4,6,4,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(5,-9-b,3.5,0,7);ctx.fill();
    ctx.beginPath();ctx.moveTo(3,-12-b);ctx.lineTo(4,-15-b);ctx.lineTo(6,-12-b);ctx.moveTo(6,-12-b);ctx.lineTo(8,-15-b);ctx.lineTo(8.5,-11-b);ctx.fill();
    ctx.strokeStyle='#f2a541';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-6,-4);ctx.quadraticCurveTo(-11,-6,-9,-12+Math.sin(t*3)*2);ctx.stroke();eye(5,-10-b);eye(7,-10-b)}
  else if(id==='puffin'){ctx.fillStyle='#14303a';ctx.beginPath();ctx.ellipse(0,-7-b,5,7,0,0,7);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(1.5,-6-b,3,5,0,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(1,-12-b,3,0,7);ctx.fill();ctx.fillStyle='#e8602c';ctx.beginPath();ctx.moveTo(3,-13-b);ctx.lineTo(7,-11.5-b);ctx.lineTo(3,-10-b);ctx.fill();eye(1.5,-13-b)}
  else if(id==='octopus'){ctx.fillStyle='#c46a8a';ctx.beginPath();ctx.arc(0,-9-b,6,Math.PI,0);ctx.lineTo(6,-5-b);ctx.lineTo(-6,-5-b);ctx.fill();ctx.strokeStyle='#c46a8a';ctx.lineWidth=1.8;
    for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*2.4,-5-b);ctx.quadraticCurveTo(i*3.5+Math.sin(t*6+i)*2,-2,i*3.2,0);ctx.stroke()}eye(-2.5,-10-b);eye(1.5,-10-b)}
  else if(id==='ghost'){const fy=-26+Math.sin(t*2)*3;ctx.globalAlpha=.75;ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.arc(0,fy,6,Math.PI,0);ctx.lineTo(6,fy+8);for(let i=0;i<4;i++)ctx.lineTo(6-(i+.5)*3,fy+8+(i%2?-2:1));ctx.lineTo(-6,fy+8);ctx.fill();ctx.globalAlpha=1;eye(-2.5,fy-1);eye(1.5,fy-1)}
  else if(id==='penguin'){ctx.fillStyle='#14303a';ctx.beginPath();ctx.ellipse(0,-7-b,5,7.5,0,0,7);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(1.5,-6-b,3.2,5.5,0,0,7);ctx.fill();ctx.fillStyle='#ffc93c';ctx.fillRect(3.5,-12-b,3,1.6);ctx.fillRect(-3,-1,3,1.5);ctx.fillRect(1,-1,3,1.5);eye(2,-13-b)}
  else if(id==='starfish'){ctx.fillStyle='#e8946a';ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2+Math.sin(t*2)*.1,rr=i%2?2.5:6.5;ctx.lineTo(Math.cos(a)*rr,-5-b*.3+Math.sin(a)*rr)}ctx.fill();eye(-2,-6);eye(1,-6)}
  else if(id==='jelly'){const fy=-28+Math.sin(t*2.2)*3;ctx.globalAlpha=.8;ctx.fillStyle='#c79bf0';ctx.beginPath();ctx.arc(0,fy,6,Math.PI,0);ctx.closePath();ctx.fill();ctx.strokeStyle='#c79bf0';ctx.lineWidth=1.3;
    for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*2.2,fy);ctx.quadraticCurveTo(i*2.6+Math.sin(t*5+i)*2,fy+5,i*2.2,fy+10);ctx.stroke()}ctx.globalAlpha=1;eye(-2.5,fy-3);eye(1,fy-3)}
  else if(id==='robo'){ctx.fillStyle='#9aa7b4';ctx.beginPath();ctx.roundRect(-6,-9-b*.5,12,6,2);ctx.fill();ctx.fillStyle='#6f7c89';ctx.fillRect(-8,-8,2.5,2.5);ctx.fillRect(5.5,-8,2.5,2.5);ctx.fillRect(-5,-3,2,3);ctx.fillRect(3,-3,2,3);
    ctx.strokeStyle='#6f7c89';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-9-b*.5);ctx.lineTo(0,-13-b*.5);ctx.stroke();ctx.fillStyle=Math.sin(t*6)>0?'#e8602c':'#ffc93c';ctx.beginPath();ctx.arc(0,-13.5-b*.5,1.4,0,7);ctx.fill();ctx.fillStyle='#7fe0ff';ctx.fillRect(-3,-7.5-b*.5,2,2);ctx.fillRect(1,-7.5-b*.5,2,2)}
  else if(id==='duck'){ctx.fillStyle='#ffd23c';ctx.beginPath();ctx.ellipse(0,-4-b*.4,6,4.5,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(4,-10-b*.4,3.5,0,7);ctx.fill();ctx.fillStyle='#e8602c';ctx.beginPath();ctx.ellipse(8,-9.5-b*.4,2.5,1.3,0,0,7);ctx.fill();eye(4.5,-11.5-b*.4)}
  else if(id==='bee'){const fy=-30+Math.sin(t*4)*3,fx=Math.cos(t*2.3)*3;ctx.fillStyle='#ffd23c';ctx.beginPath();ctx.ellipse(fx,fy,5.5,4,0,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(fx-2,fy-4,1.6,8);ctx.fillRect(fx+1.2,fy-4,1.6,8);
    ctx.fillStyle='#ffffffb0';const w=Math.abs(Math.sin(t*30))*3+1;ctx.beginPath();ctx.ellipse(fx-1,fy-5,2,w,-.4,0,7);ctx.ellipse(fx+2,fy-5,2,w,.4,0,7);ctx.fill();eye(fx+3.5,fy-1)}
  else if(id==='seal'){ctx.fillStyle='#9aa7b4';ctx.beginPath();ctx.ellipse(0,-4-b*.3,7,4.5,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(5,-8-b*.3,4,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-6,-4);ctx.lineTo(-11,-7);ctx.lineTo(-10,-1);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(7.5,-8.5-b*.3,1.5,1.5);ctx.fillRect(4.5,-9.5-b*.3,1.5,1.5);ctx.fillStyle='#4a4f73';ctx.beginPath();ctx.arc(9,-7-b*.3,1,0,7);ctx.fill()}
  else if(id==='frog'){const j=Math.max(0,Math.sin(t*3))*5;ctx.fillStyle='#5f9a4c';ctx.beginPath();ctx.ellipse(0,-4-j,6,4.5,0,0,7);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.arc(-3,-9-j,2.3,0,7);ctx.arc(3,-9-j,2.3,0,7);ctx.fill();eye(-3.5,-9.5-j);eye(2.5,-9.5-j);ctx.strokeStyle='#2f5a2a';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,-4-j,3,.3,Math.PI-.3);ctx.stroke()}
  else if(id==='hermit'){ctx.fillStyle='#e8946a';ctx.beginPath();ctx.arc(-1,-6-b*.3,5.5,0,7);ctx.fill();ctx.strokeStyle='#c46a4a';ctx.lineWidth=1;ctx.beginPath();ctx.arc(-1,-6-b*.3,3,0,5);ctx.stroke();ctx.fillStyle='#d9563c';ctx.beginPath();ctx.ellipse(5,-2,3.5,2.5,0,0,7);ctx.fill();ctx.fillRect(6,-7,1,3);ctx.fillRect(8,-7,1,3);eye(5.5,-8);eye(7.5,-8)}
  else if(id==='owl'){const fy=-30+Math.sin(t*2)*2;ctx.fillStyle='#8a6247';ctx.beginPath();ctx.ellipse(0,fy,6,7,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-5,fy-5);ctx.lineTo(-4,fy-10);ctx.lineTo(-1,fy-6);ctx.moveTo(5,fy-5);ctx.lineTo(4,fy-10);ctx.lineTo(1,fy-6);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.arc(-2.5,fy-2,2.3,0,7);ctx.arc(2.5,fy-2,2.3,0,7);ctx.fill();eye(-3,fy-2.5);eye(2,fy-2.5);ctx.fillStyle='#ffc93c';ctx.fillRect(-.6,fy,1.2,2)}
  else if(id==='shark'){const fy=-6+Math.sin(t*3)*1;ctx.fillStyle='#7f9db4';ctx.beginPath();ctx.ellipse(0,fy,9,4.5,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-2,fy-4);ctx.lineTo(1,fy-10);ctx.lineTo(3,fy-4);ctx.fill();ctx.beginPath();ctx.moveTo(-8,fy);ctx.lineTo(-13,fy-5+Math.sin(t*8)*1.5);ctx.lineTo(-13,fy+4);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(2,fy+2,6,2,0,0,Math.PI);ctx.fill();eye(5,fy-2)}
  else if(id==='snail'){ctx.fillStyle='#c9b48a';ctx.fillRect(-7,-3,14,3);ctx.beginPath();ctx.arc(7,-4,2.5,0,7);ctx.fill();ctx.fillRect(7,-9,1,4);ctx.fillRect(9,-9,1,4);ctx.fillStyle='#c46a4a';ctx.beginPath();ctx.arc(-1,-7,5,0,7);ctx.fill();ctx.strokeStyle='#8a4a3a';ctx.lineWidth=1;ctx.beginPath();ctx.arc(-1,-7,2.6,0,5.5);ctx.stroke()}
  else if(id==='phoenix'){const fy=-30+Math.sin(t*2.5)*3,w=Math.sin(t*10)*5;ctx.fillStyle='#e8602c';ctx.beginPath();ctx.moveTo(0,fy);ctx.lineTo(-12,fy-6-w);ctx.lineTo(-6,fy+2);ctx.moveTo(0,fy);ctx.lineTo(12,fy-6-w);ctx.lineTo(6,fy+2);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(0,fy,4,5,0,0,7);ctx.fill();ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.moveTo(-2,fy+4);ctx.lineTo(0,fy+12+Math.sin(t*9)*2);ctx.lineTo(2,fy+4);ctx.fill();ctx.fillStyle='#e8602c';ctx.beginPath();ctx.arc(2,fy-5,2.5,0,7);ctx.fill();eye(3,fy-6)}
  else if(id==='comet'){const fy=-30+Math.sin(t*3)*3;const g=ctx.createLinearGradient(-16,fy,4,fy);g.addColorStop(0,'#7fd3c600');g.addColorStop(1,'#7fd3c6');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-16,fy-2);ctx.lineTo(2,fy-4);ctx.lineTo(2,fy+4);ctx.lineTo(-16,fy+2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(3,fy,4.5,0,7);ctx.fill();eye(2,fy-1);eye(4.5,fy-1)}
  else if(id==='goldcrab'){ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(0,-4-b*.5,6,4,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(-7,-7,2.2,0,7);ctx.arc(7,-7,2.2,0,7);ctx.fill();ctx.fillStyle='#fff6';ctx.fillRect(-3,-7-b*.5,2,1.5);eye(-2,-8);eye(1,-8)}
  else if(id==='ufo'){const fy=-32+Math.sin(t*2)*3;ctx.fillStyle='#bfe9ee88';ctx.beginPath();ctx.arc(0,fy-2,5,Math.PI,0);ctx.fill();ctx.fillStyle='#9aa7b4';ctx.beginPath();ctx.ellipse(0,fy,11,3.5,0,0,7);ctx.fill();for(let i=0;i<4;i++){ctx.fillStyle=(Math.floor(t*6)+i)%2?'#ffe48a':'#e8466a';ctx.fillRect(-7+i*4.5,fy-.5,1.6,1.6)}ctx.fillStyle='#ffe48a22';ctx.beginPath();ctx.moveTo(-5,fy+3);ctx.lineTo(5,fy+3);ctx.lineTo(9,fy+22);ctx.lineTo(-9,fy+22);ctx.fill()}
  else if(id==='walrus'){ctx.fillStyle='#8a6247';ctx.beginPath();ctx.ellipse(0,-6-b,9,6,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(6,-11-b,5,0,7);ctx.fill();ctx.fillStyle='#d9b08a';ctx.beginPath();ctx.arc(8,-9-b,2.6,0,7);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.fillRect(6.6,-8-b,1.3,5);ctx.fillRect(9,-8-b,1.3,5);ctx.fillStyle='#6b4a36';ctx.beginPath();ctx.moveTo(-8,-3);ctx.lineTo(-13,0);ctx.lineTo(-7,0);ctx.fill();eye(6,-14-b)}
  else if(id==='squid'){const w=Math.sin(t*5)*2;ctx.fillStyle='#e88aa8';ctx.beginPath();ctx.moveTo(0,-26-b);ctx.lineTo(7,-14-b);ctx.lineTo(-7,-14-b);ctx.fill();ctx.beginPath();ctx.ellipse(0,-12-b,6,5,0,0,7);ctx.fill();ctx.strokeStyle='#e88aa8';ctx.lineWidth=1.6;ctx.lineCap='round';for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*2.4,-8-b);ctx.quadraticCurveTo(i*3+w,-3-b,i*3.4-w,0);ctx.stroke()}eye(-3,-13-b);eye(2,-13-b)}
  else if(id==='gemdragon'){const fl=Math.sin(t*7)*4;ctx.shadowColor='#7fd3ff';ctx.shadowBlur=8;ctx.fillStyle='#5a3ab8';ctx.beginPath();ctx.ellipse(0,-14-b,8,6,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(7,-19-b,4.5,0,7);ctx.fill();ctx.fillStyle='#7fd3ff';ctx.beginPath();ctx.moveTo(-3,-16-b);ctx.lineTo(-12,-26-b-fl);ctx.lineTo(-6,-13-b);ctx.fill();ctx.beginPath();ctx.moveTo(3,-16-b);ctx.lineTo(0,-28-b-fl);ctx.lineTo(4,-14-b);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#c58bff';for(const x of[-3,1,5]){ctx.beginPath();ctx.moveTo(x,-19-b);ctx.lineTo(x+1.5,-22-b);ctx.lineTo(x+3,-19-b);ctx.fill()}ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(8,-20-b,1.3,0,7);ctx.fill();ctx.strokeStyle='#5a3ab8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,-12-b);ctx.quadraticCurveTo(-13,-9-b,-14,-15-b);ctx.stroke()}
  else if(id==='clam'){const op=.35+.25*Math.sin(t*2);ctx.fillStyle='#b8a0c8';ctx.beginPath();ctx.ellipse(0,-5-b,10,5,0,0,Math.PI);ctx.fill();ctx.save();ctx.translate(0,-5-b);ctx.rotate(-op);ctx.fillStyle='#d0b8e0';ctx.beginPath();ctx.ellipse(0,0,10,5,0,Math.PI,0);ctx.fill();ctx.restore();ctx.shadowColor='#fff';ctx.shadowBlur=6;ctx.fillStyle='#fdf8ff';ctx.beginPath();ctx.arc(0,-7-b,3.2,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-4,-3-b,.9,0,7);ctx.arc(4,-3-b,.9,0,7);ctx.fill()}
  else if(id==='hamster'){ctx.fillStyle='#e8a862';ctx.beginPath();ctx.ellipse(0,-6-b,8,6,0,0,7);ctx.fill();ctx.fillStyle='#fff3dc';ctx.beginPath();ctx.ellipse(1,-4-b,5,3.5,0,0,7);ctx.fill();ctx.fillStyle='#e8a862';ctx.beginPath();ctx.arc(-4,-12-b,2.5,0,7);ctx.arc(4,-12-b,2.5,0,7);ctx.fill();ctx.fillStyle='#f29aa8';ctx.beginPath();ctx.arc(-4,-12-b,1.2,0,7);ctx.arc(4,-12-b,1.2,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-2.5,-8-b,1,0,7);ctx.arc(2.5,-8-b,1,0,7);ctx.fill()}
  else if(id==='griffin'){const fl=Math.sin(t*8)*4;ctx.fillStyle='#c8904a';ctx.beginPath();ctx.ellipse(0,-12-b,8,6,0,0,7);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.arc(6,-17-b,4.5,0,7);ctx.fill();ctx.fillStyle='#ffb21f';ctx.beginPath();ctx.moveTo(10,-17-b);ctx.lineTo(14,-15-b);ctx.lineTo(10,-14-b);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(7,-18-b,1,0,7);ctx.fill();ctx.fillStyle='#e8d29a';ctx.beginPath();ctx.moveTo(-2,-14-b);ctx.lineTo(-12,-24-b-fl);ctx.lineTo(-6,-12-b);ctx.fill();ctx.strokeStyle='#c8904a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-8,-10-b);ctx.quadraticCurveTo(-14,-8-b,-15,-14-b);ctx.stroke()}
  else if(id==='moonfish'){const g=.6+.4*Math.sin(t*2);ctx.shadowColor='#bfe9ee';ctx.shadowBlur=10*g;ctx.fillStyle='#d8e6f5';ctx.beginPath();ctx.ellipse(0,-14-b,9,7,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-7,-14-b);ctx.lineTo(-14,-20-b);ctx.lineTo(-14,-8-b);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#2b2a5c';ctx.beginPath();ctx.arc(2,-15-b,4,0,7);ctx.fill();ctx.fillStyle='#d8e6f5';ctx.beginPath();ctx.arc(3.5,-16-b,3.4,0,7);ctx.fill();ctx.fillStyle='#ffe48a';for(const [x,y] of [[-4,-18],[-2,-10],[5,-9]])ctx.fillRect(x,y-b,1.4,1.4);eye(6,-15-b)}
  else if(id==='goldfish'){const fy=-12-b,bob=Math.sin(t*3)*1.5;ctx.fillStyle='#bfe9ee66';ctx.strokeStyle='#bfe9ee';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,fy,8,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#f2a541';ctx.beginPath();ctx.ellipse(1+bob,fy+1,3.5,2.3,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-2+bob,fy+1);ctx.lineTo(-5+bob,fy-1);ctx.lineTo(-5+bob,fy+3);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(3+bob,fy,1,1)}
  else if(id==='seaserpent'){ctx.fillStyle='#2a8a96';for(let i=0;i<4;i++){const x=-10+i*6,y=-4-Math.abs(Math.sin(t*3+i))*5-b;ctx.beginPath();ctx.arc(x,y,3.5,Math.PI,0);ctx.fill()}ctx.beginPath();ctx.arc(10,-10-b,4,0,7);ctx.fill();ctx.fillStyle='#7fd3c6';ctx.beginPath();ctx.moveTo(8,-13-b);ctx.lineTo(9,-18-b);ctx.lineTo(11,-13-b);ctx.fill();ctx.fillStyle='#ffe48a';ctx.fillRect(11,-11-b,1.6,1.6);ctx.fillStyle='#e8466a';ctx.fillRect(13.5,-9-b,3,.8)}
  else if(id==='clownfish'){const fy=-8-b+Math.sin(t*3)*1.5;ctx.fillStyle='#f2a541';ctx.beginPath();ctx.ellipse(0,fy,7,4.5,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-6,fy);ctx.lineTo(-11,fy-4);ctx.lineTo(-11,fy+4);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(-3,fy-4.3,2.2,8.6);ctx.fillRect(2.5,fy-4,2,8);ctx.fillStyle='#14303a';ctx.fillRect(-.8,fy-4.3,.6,8.6);eye(5,fy-1.5)}
  else if(id==='manta'){const fy=-33+Math.sin(t*1.8)*3,fl=Math.sin(t*4)*3;ctx.fillStyle='#33415c';ctx.beginPath();ctx.moveTo(8,fy);ctx.quadraticCurveTo(0,fy-10-fl,-8,fy-2);ctx.lineTo(-6,fy);ctx.lineTo(-8,fy+2);ctx.quadraticCurveTo(0,fy+10+fl,8,fy);ctx.fill();ctx.strokeStyle='#33415c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-7,fy);ctx.lineTo(-16,fy+Math.sin(t*3)*2);ctx.stroke();ctx.fillStyle='#d8dde2';ctx.fillRect(4,fy-1,2,2)}
  else if(id==='unicornfish'){const fy=-10-b+Math.sin(t*2.5)*2,hue=(t*60)%360;ctx.fillStyle=`hsl(${hue},70%,70%)`;ctx.beginPath();ctx.ellipse(0,fy,8,5,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-7,fy);ctx.lineTo(-12,fy-5);ctx.lineTo(-12,fy+5);ctx.fill();ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.moveTo(5,fy-4);ctx.lineTo(10,fy-10);ctx.lineTo(7,fy-3);ctx.fill();ctx.fillStyle='#ffffff99';for(let i=0;i<3;i++)ctx.fillRect(-4+i*3,fy-1+Math.sin(t*5+i),1.4,1.4);eye(4,fy-1.5)}
  else if(id==='seahorse'){const fy=-10-b+Math.sin(t*2)*2;ctx.fillStyle='#f2a541';ctx.beginPath();ctx.arc(1,fy-8,3.5,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(4,fy-9);ctx.lineTo(8,fy-8);ctx.lineTo(4,fy-7);ctx.fill();ctx.beginPath();ctx.ellipse(0,fy-1,3.5,5,0,0,7);ctx.fill();ctx.strokeStyle='#f2a541';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(0,fy+3);ctx.quadraticCurveTo(-1,fy+9,-4,fy+8);ctx.quadraticCurveTo(-5,fy+5,-2,fy+5);ctx.stroke();ctx.fillStyle='#e8602c';for(let i=0;i<3;i++)ctx.fillRect(-4,fy-6+i*3,1.6,1.6);eye(2,fy-9)}
  else if(id==='narwhal'){const fy=-7-b;ctx.fillStyle='#9aa7b4';ctx.beginPath();ctx.ellipse(0,fy,9,5,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-8,fy);ctx.lineTo(-13,fy-4);ctx.lineTo(-13,fy+3);ctx.fill();ctx.fillStyle='#d8dde2';ctx.beginPath();ctx.ellipse(1,fy+2,6,2,0,0,7);ctx.fill();ctx.strokeStyle='#f4f1e8';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(8,fy-2);ctx.lineTo(17,fy-7);ctx.stroke();ctx.fillStyle='#5a6478';ctx.fillRect(-4,fy-3,1.5,1.5);ctx.fillRect(2,fy-4,1.5,1.5);eye(5,fy-2)}
  else if(id==='icedragon'){const fy=-34+Math.sin(t*2)*3,fl=Math.sin(t*8)*4;ctx.fillStyle='#bfe9ee';ctx.beginPath();ctx.moveTo(-2,fy);ctx.lineTo(-10,fy-8-fl);ctx.lineTo(-4,fy-2);ctx.lineTo(2,fy-9-fl);ctx.lineTo(3,fy);ctx.fill();ctx.fillStyle='#9ad0f0';ctx.beginPath();ctx.ellipse(0,fy+2,8,4,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(8,fy-1,3.5,0,7);ctx.fill();ctx.strokeStyle='#9ad0f0';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-7,fy+2);ctx.quadraticCurveTo(-13,fy+6,-15,fy+1);ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(9,fy-5,1.2,2.5);ctx.fillRect(6.5,fy-5,1.2,2.5);eye(9,fy-2);ctx.fillStyle='#ffffffaa';for(let i=0;i<3;i++){const a=t*3+i*2;ctx.fillRect(12+((t*30+i*7)%14),fy-1+Math.sin(a)*2,1.5,1.5)}}
  else if(id==='otter'){ctx.fillStyle='#8a5a3a';ctx.beginPath();ctx.ellipse(0,-6-b,6,5,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(3,-12-b,4,0,7);ctx.fill();ctx.fillStyle='#d9b08a';ctx.beginPath();ctx.arc(4.5,-11-b,2.2,0,7);ctx.fill();ctx.fillStyle='#8a5a3a';ctx.beginPath();ctx.arc(0,-15-b,1.3,0,7);ctx.arc(5.5,-15-b,1.3,0,7);ctx.fill();ctx.fillStyle='#f4d6c4';ctx.beginPath();ctx.arc(0,-6-b,2.2,0,7);ctx.fill();ctx.strokeStyle='#8a5a3a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-5,-3);ctx.quadraticCurveTo(-10,-2,-11,-6);ctx.stroke();eye(2,-13-b);eye(5,-13-b)}
  else if(id==='axolotl'){ctx.fillStyle='#ff9fc0';ctx.beginPath();ctx.ellipse(0,-4-b,7,3.5,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(6,-7-b,4,0,7);ctx.fill();ctx.strokeStyle='#e8466a';ctx.lineWidth=1.2;for(const a of[-2.4,-1.9,-1.4]){ctx.beginPath();ctx.moveTo(4,-8-b);ctx.lineTo(4+Math.cos(a)*6,-8-b+Math.sin(a)*6+Math.sin(t*5)*.8);ctx.stroke()}ctx.strokeStyle='#ff9fc0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-6,-4-b);ctx.quadraticCurveTo(-11,-6-b+Math.sin(t*4)*2,-13,-3);ctx.stroke();eye(6.5,-8-b)}
  else if(id==='starwhale'){const fy=-34+Math.sin(t*1.6)*3;ctx.fillStyle='#5b4fa8';ctx.beginPath();ctx.ellipse(0,fy,10,6,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-9,fy);ctx.lineTo(-15,fy-5+Math.sin(t*3)*2);ctx.lineTo(-15,fy+4+Math.sin(t*3)*2);ctx.fill();ctx.fillStyle='#9ad0f0';ctx.beginPath();ctx.ellipse(1,fy+3,7,2,0,0,7);ctx.fill();ctx.fillStyle='#ffe48a';for(let i=0;i<4;i++){const a=t*2+i*1.57;ctx.fillRect(Math.cos(a)*14-1,fy+Math.sin(a)*8-1,2,2)}eye(5,fy-2)}
  else if(id==='dolphin'){const j=Math.abs(Math.sin(t*2))*10,fy=-8-j,ang=Math.cos(t*2)*(Math.sin(t*2)>0?-.5:.5);ctx.save();ctx.translate(0,fy);ctx.rotate(ang);ctx.fillStyle='#6f8fb4';ctx.beginPath();ctx.ellipse(0,0,9,4,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-1,-3);ctx.lineTo(-4,-7);ctx.lineTo(2,-3);ctx.fill();ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(-12,-3);ctx.lineTo(-12,3);ctx.fill();ctx.fillStyle='#d8e4ef';ctx.beginPath();ctx.ellipse(1,1.5,6,1.8,0,0,7);ctx.fill();eye(5,-1);ctx.restore()}
  else if(id==='lobster'){ctx.fillStyle='#c8553d';ctx.beginPath();ctx.ellipse(0,-5-b,7,4,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-6,-5-b);ctx.lineTo(-11,-8-b);ctx.lineTo(-11,-2-b);ctx.fill();for(const s of[1,-1]){ctx.beginPath();ctx.arc(8,-10-b+s*1.5+(s>0?0:-3),2.6,0,7);ctx.fill()}ctx.strokeStyle='#c8553d';ctx.lineWidth=1;for(const x of[-3,0,3]){ctx.beginPath();ctx.moveTo(x,-2-b);ctx.lineTo(x-1,1);ctx.stroke()}eye(3,-9-b);eye(5.5,-9-b)}
  else if(id==='minikraken'){const w=Math.sin(t*4);ctx.fillStyle='#7a3f8f';ctx.beginPath();ctx.ellipse(0,-12-b,7,8,0,0,7);ctx.fill();ctx.strokeStyle='#7a3f8f';ctx.lineWidth=2.2;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(i*1.8,-6-b);ctx.quadraticCurveTo(i*3.4+w*(i%2?2:-2),-2,i*4,0);ctx.stroke()}ctx.fillStyle='#c79bf0';for(const [x,y] of [[-3,-16],[2,-17],[0,-12]]){ctx.beginPath();ctx.arc(x,y-b,1,0,7);ctx.fill()}ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(-2.5,-11-b,2,0,7);ctx.arc(2.5,-11-b,2,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(-3,-12-b,1,2);ctx.fillRect(2,-12-b,1,2)}
  else if(id==='parrot'){const fy=-30+Math.sin(t*3)*2;ctx.fillStyle='#e8466a';ctx.beginPath();ctx.ellipse(0,fy,4.5,6.5,0,0,7);ctx.fill();ctx.fillStyle='#5b7fd1';ctx.beginPath();ctx.ellipse(-3,fy+1,2.5,5,.4,0,7);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.moveTo(3,fy-4);ctx.lineTo(7,fy-2);ctx.lineTo(3,fy);ctx.fill();ctx.fillStyle='#7b9e62';ctx.fillRect(-1,fy+5,2,5);eye(1.5,fy-4)}
  else if(id==='pufferfish'){const s=1+Math.max(0,Math.sin(t*1.5))*.35,fy=-8;ctx.fillStyle='#f2c46a';ctx.beginPath();ctx.arc(0,fy,5*s,0,7);ctx.fill();ctx.strokeStyle='#c8853a';ctx.lineWidth=1;for(let i=0;i<8;i++){const a=i*.785;ctx.beginPath();ctx.moveTo(Math.cos(a)*5*s,fy+Math.sin(a)*5*s);ctx.lineTo(Math.cos(a)*7*s,fy+Math.sin(a)*7*s);ctx.stroke()}eye(2,fy-2);ctx.fillStyle='#c8553d';ctx.fillRect(4*s,fy,1.5,1.5)}
  else if(id==='dragon'){const fy=-24+Math.sin(t*2.5)*3;ctx.strokeStyle='#2a9d8f';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-10,fy+4);ctx.quadraticCurveTo(-4,fy+10+Math.sin(t*4)*3,2,fy+2);ctx.stroke();
    ctx.fillStyle='#2a9d8f';ctx.beginPath();ctx.arc(4,fy,4.5,0,7);ctx.fill();ctx.fillStyle='#7fd3c6';ctx.beginPath();ctx.moveTo(-2,fy-2);ctx.lineTo(-6,fy-9+Math.sin(t*10)*2);ctx.lineTo(1,fy-3);ctx.fill();
    ctx.fillStyle='#ffc93c';ctx.fillRect(3,fy-6,1.5,3);ctx.fillRect(6,fy-6,1.5,3);eye(6,fy-1)}
  ctx.restore();
};
A.drawFace=(ctx,f,face)=>{
  const e1=-3+face*4,e2=2+face*4;ctx.fillStyle='#14303a';
  if(f==='smile'){ctx.strokeStyle='#14303a';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(e1+1.2,-15.5,1.6,Math.PI,0);ctx.moveTo(e2+2.8,-15.5);ctx.arc(e2+1.2,-15.5,1.6,Math.PI*0,Math.PI,true);ctx.stroke();
    ctx.beginPath();ctx.arc(face*4+.5,-13.5,2,0,Math.PI);ctx.stroke();return}
  if(f==='patch'){ctx.fillRect(face>0?e1:e2,-18,2.4,4);ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc((face>0?e2:e1)+1.2,-16,3,0,7);ctx.fill();ctx.fillRect(-7+face*2,-20,14,1.2);return}
  if(f==='stars'){ctx.fillStyle='#ffc93c';for(const ex of[e1,e2]){ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?1.2:3;ctx.lineTo(ex+1.2+Math.cos(a)*r,-16+Math.sin(a)*r)}ctx.fill()}return}
  if(f==='sleepy'){ctx.fillRect(e1-.5,-16,3.4,1.4);ctx.fillRect(e2-.5,-16,3.4,1.4);ctx.fillStyle='#9ad0f0';ctx.font='800 6px Nunito,sans-serif';ctx.fillText('z',e2+6,-22+Math.sin(performance.now()/300)*2);return}
  if(f==='freckles'){ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-18,2.4,4);ctx.fillStyle='#d9906a';for(const x of[e1-2,e1+1,e2+1,e2+4])ctx.fillRect(x,-12.5,1.2,1.2);return}
  if(f==='fangs'){ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-18,2.4,4);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(e1+1,-12);ctx.lineTo(e1+2.5,-9);ctx.lineTo(e1+4,-12);ctx.moveTo(e2-1,-12);ctx.lineTo(e2+.5,-9);ctx.lineTo(e2+2,-12);ctx.fill();return}
  if(f==='wink'){ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2-.5,-16,3.4,1.4);ctx.strokeStyle='#14303a';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(face*4+.5,-13.5,2,0,Math.PI);ctx.stroke();return}
  if(f==='hearteyes'){ctx.fillStyle='#e8466a';for(const ex of[e1,e2]){const x=ex+1.2,y=-16;ctx.beginPath();ctx.arc(x-1.2,y-.6,1.4,0,7);ctx.arc(x+1.2,y-.6,1.4,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(x-2.6,y);ctx.lineTo(x,y+2.6);ctx.lineTo(x+2.6,y);ctx.fill()}return}
  if(f==='visor'){ctx.fillStyle='#14303a';ctx.beginPath();ctx.roundRect(-9+face*3,-19,18,6,3);ctx.fill();ctx.fillStyle='#e8466a';const sx=Math.sin(performance.now()/300)*5;ctx.fillRect(face*3+sx-2,-17.5,4,3);return}
  if(f==='tongue'){ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-18,2.4,4);ctx.strokeStyle='#14303a';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(face*4-2,-12.5);ctx.lineTo(face*4+3,-12.5);ctx.stroke();ctx.fillStyle='#ff8fb1';ctx.beginPath();ctx.ellipse(face*4+.5,-10.5,2,2.5,0,0,7);ctx.fill();return}
  if(f==='teary'){ctx.strokeStyle='#14303a';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(e1+1.2,-15.5,1.6,Math.PI,0);ctx.moveTo(e2+2.8,-15.5);ctx.arc(e2+1.2,-15.5,1.6,0,Math.PI,true);ctx.stroke();ctx.fillStyle='#9ad0f0';ctx.beginPath();ctx.ellipse(e1-1,-12+Math.sin(performance.now()/200)*1,1,1.6,0,0,7);ctx.ellipse(e2+3.5,-12,1,1.6,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(face*4+.5,-12.5,2,0,Math.PI);ctx.strokeStyle='#14303a';ctx.stroke();return}
  if(f==='cool'){ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-18,2.4,4);ctx.fillRect(e1-1,-21,4.5,1.4);ctx.save();ctx.translate(e2+1.2,-20.5);ctx.rotate(-.35*face);ctx.fillRect(-2.2,-.7,4.5,1.4);ctx.restore();ctx.strokeStyle='#14303a';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(face*4-1.5,-12);ctx.quadraticCurveTo(face*4+1,-11,face*4+3,-13);ctx.stroke();return}
  if(f==='warpaint'){ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-18,2.4,4);ctx.strokeStyle='#c8553d';ctx.lineWidth=1.2;const sx=face>0?e2+1:e1+1;ctx.beginPath();ctx.moveTo(sx-2,-21);ctx.lineTo(sx+2,-11);ctx.moveTo(sx-1.5,-18);ctx.lineTo(sx+1.5,-18.5);ctx.moveTo(sx-.5,-15);ctx.lineTo(sx+2.5,-15.5);ctx.stroke();return}
  if(f==='nerd'){ctx.strokeStyle='#14303a';ctx.lineWidth=1.4;ctx.strokeRect(e1-2,-19,6,5);ctx.strokeRect(e2-2,-19,6,5);ctx.beginPath();ctx.moveTo(e1+4,-17);ctx.lineTo(e2-2,-17);ctx.stroke();ctx.fillRect(e1+.4,-17.5,1.6,2);ctx.fillRect(e2+.4,-17.5,1.6,2);ctx.fillStyle='#fff';ctx.fillRect(face*4-1.5,-12,3,2.4);ctx.strokeRect(face*4-1.5,-12,3,2.4);return}
  if(f==='heartshades'){ctx.fillStyle='#e8466a';for(const x of[e1+1.2,e2+1.6]){ctx.beginPath();ctx.arc(x-1.1,-18,1.6,0,7);ctx.arc(x+1.1,-18,1.6,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(x-2.6,-17.5);ctx.lineTo(x,-14.6);ctx.lineTo(x+2.6,-17.5);ctx.fill()}ctx.fillStyle='#fff9';ctx.fillRect(e1-1,-19,1.2,1.2);return}
  if(f==='robotface'){ctx.save();ctx.shadowColor='#5ff0ff';ctx.shadowBlur=4;ctx.fillStyle='#5ff0ff';ctx.fillRect(e1-1,-19,4.5,3);ctx.fillRect(e2-1,-19,4.5,3);ctx.restore();ctx.strokeStyle='#14303a';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(face*2-3,-12.5);for(let i=0;i<4;i++)ctx.lineTo(face*2-3+i*2+1,-12.5+(i%2?-1:1));ctx.stroke()}
  if(f==='rainbowcheeks'){ctx.fillRect(e1,-18,2.4,3);ctx.fillRect(e2,-18,2.4,3);['#e8602c','#ffc93c','#7b9e62','#5b7fd1'].forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(e1-3.4+i*1,-13.5,1,2.5);ctx.fillRect(e2+1.6+i*1,-13.5,1,2.5)});ctx.strokeStyle='#14303a';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(face*4,-12,2.6,.2,Math.PI-.2);ctx.stroke();return}
  if(f==='sweat'){ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-18,2.4,4);ctx.strokeStyle='#14303a';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(face*4-3,-12);ctx.lineTo(face*4-1,-13);ctx.lineTo(face*4+1,-12);ctx.lineTo(face*4+3,-13);ctx.stroke();const dy=(performance.now()/60)%10;ctx.fillStyle='#9ad0f0';ctx.beginPath();ctx.arc(-face*9,-20+dy*.4,1.6,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-face*9-1.5,-20+dy*.4);ctx.lineTo(-face*9,-23.5+dy*.4);ctx.lineTo(-face*9+1.5,-20+dy*.4);ctx.fill();return}
  if(f==='dizzy'){const tt=performance.now()/150;ctx.strokeStyle='#14303a';ctx.lineWidth=1;for(const ex of[e1,e2]){ctx.beginPath();for(let a=0;a<12;a+=.5){const r=a*.22;ctx.lineTo(ex+1.2+Math.cos(a+tt)*r,-16+Math.sin(a+tt)*r)}ctx.stroke()}ctx.beginPath();ctx.moveTo(face*4-2,-12);ctx.quadraticCurveTo(face*4,-10,face*4+3,-12.5);ctx.stroke();return}
  if(f==='smirk'){ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-17,2.4,3);ctx.strokeStyle='#14303a';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(face*4-2.5,-12.5);ctx.quadraticCurveTo(face*4+1,-11.5,face*4+3.5,-14);ctx.stroke();return}
  if(f==='whiskers'){ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-18,2.4,4);ctx.fillStyle='#ff8fb1';ctx.beginPath();ctx.arc(face*4+.5,-12.5,1.4,0,7);ctx.fill();ctx.strokeStyle='#14303a';ctx.lineWidth=.8;for(const s of[-1,1])for(const dy of[-1.5,0,1.5]){ctx.beginPath();ctx.moveTo(face*4+.5+s*3,-12+dy*.4);ctx.lineTo(face*4+.5+s*10,-12+dy*1.6);ctx.stroke()}return}
  if(f==='starmark'){ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-18,2.4,4);ctx.strokeStyle='#14303a';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(face*4+.5,-13.5,2,0,Math.PI);ctx.stroke();const sx=face>0?e2+4:e1-2,sy=-11;ctx.fillStyle='#ffc93c';ctx.beginPath();for(let j=0;j<10;j++){const b=j*Math.PI/5-Math.PI/2,r=j%2?1:2.4;ctx.lineTo(sx+Math.cos(b)*r,sy+Math.sin(b)*r)}ctx.fill();return}
  if(f==='angry'){ctx.fillRect(e1,-17,2.4,3);ctx.fillRect(e2,-17,2.4,3);ctx.strokeStyle='#14303a';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(e1-1,-21);ctx.lineTo(e1+3,-19);ctx.moveTo(e2+3.4,-21);ctx.lineTo(e2-.6,-19);ctx.stroke();ctx.beginPath();ctx.arc(face*4+.5,-10.5,2.2,Math.PI,0);ctx.stroke();return}
  if(f==='clown'){ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-18,2.4,4);ctx.fillStyle='#e8466a';ctx.beginPath();ctx.arc(face*4+.5,-13.5,2.6,0,7);ctx.fill();ctx.strokeStyle='#14303a';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(face*4+.5,-12,4,.3,Math.PI-.3);ctx.stroke();return}
  if(f==='surprised'){ctx.beginPath();ctx.arc(e1+1.2,-16,1.9,0,7);ctx.arc(e2+1.2,-16,1.9,0,7);ctx.fill();ctx.strokeStyle='#14303a';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(face*4+.5,-11,1.6,2.2,0,0,7);ctx.stroke();return}
  if(f==='grin'){ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-18,2.4,4);ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(face*4+.5,-13,3.6,0,Math.PI);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(face*4-2.6,-13,6.2,1.3);return}
  if(f==='sparkle'){const tt=performance.now()/200;for(const ex of[e1,e2]){ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(ex+1.2,-16,2.4,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(ex+.3,-17.5,1.4,1.4);ctx.globalAlpha=(Math.sin(tt+ex)+1)/2;ctx.fillRect(ex+2.5,-21,1,3);ctx.fillRect(ex+1.5,-20,3,1);ctx.globalAlpha=1}return}
  if(f==='mask'){ctx.fillStyle='#c8553d';ctx.beginPath();ctx.roundRect(-8+face*2,-20,16,6,3);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(e1,-18,2.4,2.4);ctx.fillRect(e2,-18,2.4,2.4);return}
  ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-18,2.4,4);
  if(f==='glasses'){ctx.strokeStyle='#6b4a36';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(e1+1.2,-16,3,0,7);ctx.moveTo(e2+4.2,-16);ctx.arc(e2+1.2,-16,3,0,7);ctx.stroke()}
  if(f==='shades'){ctx.fillStyle='#0b1418';ctx.beginPath();ctx.roundRect(e1-2.5,-19,13,5,2);ctx.fill();ctx.fillStyle='#ffffff70';ctx.fillRect(e1-1,-18,2,1)}
  if(f==='monocle'){const mx=(face>0?e2:e1)+1.2;ctx.strokeStyle='#d9b23c';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(mx,-16,3.2,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(mx+2,-13.5);ctx.quadraticCurveTo(mx+4,-8,mx+1,-4);ctx.stroke()}
  if(f==='blush'){ctx.fillStyle='#ff8fb199';ctx.beginPath();ctx.arc(e1-1.5,-12,2.2,0,7);ctx.arc(e2+4,-12,2.2,0,7);ctx.fill()}
  if(f==='goggles'){ctx.fillStyle='#7fd3c699';ctx.strokeStyle='#2a6f8f';ctx.lineWidth=1.5;for(const ex of[e1,e2]){ctx.beginPath();ctx.ellipse(ex+1.2,-16,3.2,2.8,0,0,7);ctx.fill();ctx.stroke()}ctx.beginPath();ctx.moveTo(-10,-16);ctx.lineTo(e1-2,-16);ctx.moveTo(e2+4.4,-16);ctx.lineTo(10,-16);ctx.stroke()}
  if(f==='beard'){ctx.fillStyle='#8a6247';ctx.beginPath();ctx.moveTo(-8+face*2,-13);ctx.quadraticCurveTo(face*3,-1,8+face*2,-13);ctx.lineTo(6+face*2,-11);ctx.quadraticCurveTo(face*3,-6,-6+face*2,-11);ctx.fill()}
  if(f==='stache'){ctx.fillStyle='#6b4a36';ctx.beginPath();ctx.ellipse(face*4-1.5,-12,3.4,1.8,.2,0,7);ctx.ellipse(face*4+3.5,-12,3.4,1.8,-.2,0,7);ctx.fill()}
};
A.drawHat=(ctx,hat,dk,face)=>{
  const poly=(pts,col)=>{ctx.fillStyle=col;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()};
  switch(hat){
    case 'hood':ctx.strokeStyle=dk;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-9+face*2,-23,18,15,7);ctx.stroke();
      ctx.fillStyle='#f4f1e8';ctx.fillRect(-4+face*2,-8,2,4);ctx.fillRect(3+face*2,-8,2,4);break;
    case 'divemask':ctx.fillStyle='#ffc93c';ctx.fillRect(-11,-20,22,3);ctx.fillStyle='#bfe9eecc';ctx.strokeStyle='#33415c';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-9+face*2,-23,18,10,4);ctx.fill();ctx.stroke();ctx.fillStyle='#fff9';ctx.fillRect(-6+face*2,-21,4,3);
      ctx.strokeStyle='#e8602c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-face*8,-22);ctx.lineTo(-face*11,-34);ctx.stroke();break;
    case 'subcap':ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(0,-27,12,5,0,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(-10,-26,20,4);ctx.fillStyle='#1d2a40';ctx.beginPath();ctx.ellipse(face*6,-23,8,2.5,0,0,7);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(0,-28,2.5,0,7);ctx.fill();break;
    case 'coralcrown':ctx.fillStyle='#ff7f6a';for(const [x,h] of[[-8,8],[-3,12],[2,9],[7,11]]){ctx.fillRect(x,-24-h,3,h);ctx.beginPath();ctx.arc(x+1.5,-24-h,2.5,0,7);ctx.fill()}ctx.fillStyle='#ffc93c';ctx.fillRect(-10,-26,20,4);ctx.fillStyle='#7fd3c6';ctx.beginPath();ctx.arc(0,-24,2,0,7);ctx.fill();break;
    case 'cap':ctx.fillStyle='#2a7f8f';ctx.beginPath();ctx.roundRect(-10,-31,20,8,[7,7,0,0]);ctx.fill();
      ctx.fillStyle='#1d5f6b';ctx.fillRect(face>0?3:-15,-25,12,3);ctx.fillStyle='#ffc93c';ctx.fillRect(-1,-33,2,3);break;
    case 'beanie':ctx.fillStyle='#c8553d';ctx.beginPath();ctx.arc(0,-25,10,Math.PI,0);ctx.fill();
      ctx.fillStyle='#f4f1e8';ctx.fillRect(-11,-27,22,4);ctx.beginPath();ctx.arc(0,-36,4,0,7);ctx.fill();break;
    case 'antenna':ctx.strokeStyle='#14303a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-26);ctx.lineTo(-face*4,-39);ctx.stroke();
      ctx.fillStyle='#e8602c';ctx.beginPath();ctx.arc(-face*4,-40,3.5,0,7);ctx.fill();ctx.fillStyle='#fff8';ctx.fillRect(-face*4-1.5,-42,1.5,1.5);break;
    case 'captain':ctx.fillStyle='#14303a';ctx.beginPath();ctx.roundRect(-11,-34,22,9,[8,8,2,2]);ctx.fill();
      ctx.fillStyle='#f4f1e8';ctx.fillRect(-12,-27,24,3);ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(0,-30,2.5,0,7);ctx.fill();break;
    case 'crown':poly([[-10,-25],[-10,-35],[-5,-30],[0,-37],[5,-30],[10,-35],[10,-25]],'#ffc93c');
      ctx.fillStyle='#c8553d';ctx.beginPath();ctx.arc(0,-28.5,2,0,7);ctx.fill();ctx.fillStyle='#b8861a';ctx.fillRect(-10,-26,20,1.5);break;
    case 'flower':ctx.fillStyle='#ff8fb1';for(let i=0;i<5;i++){const a=i*1.2566;ctx.beginPath();ctx.arc(-face*5+Math.cos(a)*3.5,-27+Math.sin(a)*3.5,2.6,0,7);ctx.fill()}
      ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(-face*5,-27,2,0,7);ctx.fill();break;
    case 'phones':ctx.strokeStyle='#33415c';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,-19,12,Math.PI*1.1,Math.PI*1.9);ctx.stroke();
      ctx.fillStyle='#e8602c';ctx.beginPath();ctx.roundRect(-14,-21,5,9,2);ctx.roundRect(9,-21,5,9,2);ctx.fill();break;
    case 'chef':ctx.fillStyle='#ffffff';ctx.fillRect(-8,-31,16,6);for(const x of[-6,0,6]){ctx.beginPath();ctx.arc(x,-34,5,0,7);ctx.fill()}
      ctx.fillStyle='#0002';ctx.fillRect(-8,-27,16,1.5);break;
    case 'horns':ctx.fillStyle='#9aa7b4';ctx.beginPath();ctx.arc(0,-24,10,Math.PI,0);ctx.fill();ctx.fillStyle='#f4f1e8';
      for(const sx of[-1,1]){ctx.beginPath();ctx.moveTo(sx*8,-28);ctx.quadraticCurveTo(sx*17,-30,sx*15,-40);ctx.quadraticCurveTo(sx*13,-32,sx*5,-31);ctx.fill()}
      ctx.fillStyle='#6b7784';ctx.fillRect(-10,-25,20,2);break;
    case 'bandana':ctx.fillStyle='#c8553d';ctx.beginPath();ctx.arc(0,-23,10.5,Math.PI,0);ctx.fill();ctx.fillStyle='#f4f1e8';for(const x of[-6,0,6]){ctx.beginPath();ctx.arc(x,-28,1.3,0,7);ctx.fill()}
      ctx.fillStyle='#c8553d';ctx.beginPath();ctx.moveTo(-face*9,-24);ctx.lineTo(-face*16,-20);ctx.lineTo(-face*14,-28);ctx.fill();break;
    case 'propeller':ctx.fillStyle='#5b7fd1';ctx.beginPath();ctx.arc(0,-25,9,Math.PI,0);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(0,-25,9,Math.PI,Math.PI*1.33);ctx.lineTo(0,-25);ctx.fill();
      {const sp=Math.cos(performance.now()/60)*10;ctx.fillStyle='#14303a';ctx.fillRect(-.8,-36,1.6,3);ctx.fillStyle='#e8602c';ctx.fillRect(-Math.abs(sp),-37,Math.abs(sp)*2,2)}break;
    case 'tophat':ctx.fillStyle='#14303a';ctx.fillRect(-13,-27,26,3);ctx.fillRect(-8,-41,16,14);ctx.fillStyle='#c8553d';ctx.fillRect(-8,-31,16,3);break;
    case 'bunny':for(const sx of[-1,1]){ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(sx*5,-36,3.5,10,sx*.15,0,7);ctx.fill();ctx.fillStyle='#ffb3c7';ctx.beginPath();ctx.ellipse(sx*5,-36,1.6,7,sx*.15,0,7);ctx.fill()}break;
    case 'wizard':poly([[-12,-25],[12,-25],[3,-30],[-2,-46],[-6,-30]],'#4a3f86');ctx.fillStyle='#ffe48a';ctx.fillRect(-2,-36,2,2);ctx.fillRect(2,-30,1.5,1.5);ctx.fillRect(-6,-29,1.5,1.5);break;
    case 'cowboy':ctx.fillStyle='#8a6247';ctx.beginPath();ctx.ellipse(0,-26,15,3.5,0,0,7);ctx.fill();ctx.beginPath();ctx.roundRect(-8,-36,16,11,[5,5,1,1]);ctx.fill();ctx.fillStyle='#4a3326';ctx.fillRect(-8,-29,16,2.5);break;
    case 'santa':ctx.fillStyle='#c8553d';ctx.beginPath();ctx.moveTo(-10,-26);ctx.quadraticCurveTo(0,-44,13,-34);ctx.lineTo(10,-26);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.fillRect(-11,-28,22,4);ctx.beginPath();ctx.arc(13,-34,3.5,0,7);ctx.fill();break;
    case 'party':poly([[-7,-25],[7,-25],[1,-42]],'#c46a8a');ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(1,-42,2.5,0,7);ctx.fill();ctx.fillRect(-4,-31,2,2);ctx.fillRect(2,-35,2,2);break;
    case 'astro':ctx.strokeStyle='#d8dde2';ctx.lineWidth=3;ctx.beginPath();ctx.arc(face*2,-17,13,0,7);ctx.stroke();ctx.fillStyle='#bfe9ee33';ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(face*2-8,-26,3,5);ctx.fillStyle='#e8602c';ctx.beginPath();ctx.arc(-face*8,-30,2,0,7);ctx.fill();break;
    case 'pumpkin':ctx.fillStyle='#f2a541';ctx.beginPath();ctx.ellipse(0,-28,12,7,0,0,7);ctx.fill();ctx.strokeStyle='#c8853a';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-4,-34);ctx.quadraticCurveTo(-6,-28,-4,-22);ctx.moveTo(4,-34);ctx.quadraticCurveTo(6,-28,4,-22);ctx.stroke();ctx.fillStyle='#5f8a4c';ctx.fillRect(-1,-38,3,5);break;
    case 'ninja':ctx.fillStyle='#14303a';ctx.fillRect(-11,-24,22,4);ctx.beginPath();ctx.moveTo(-face*10,-23);ctx.lineTo(-face*17,-26+Math.sin(performance.now()/150)*2);ctx.lineTo(-face*16,-20);ctx.fill();ctx.fillStyle='#c8553d';ctx.fillRect(-2,-24,4,4);break;
    case 'jester':for(const [sx,c2] of [[-1,'#c8553d'],[1,'#5b7fd1']]){ctx.fillStyle=c2;ctx.beginPath();ctx.moveTo(0,-25);ctx.lineTo(sx*10,-25);ctx.quadraticCurveTo(sx*16,-34,sx*12,-40);ctx.quadraticCurveTo(sx*6,-32,0,-25);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(sx*12,-40,2.4,0,7);ctx.fill()}ctx.fillStyle='#ffc93c';ctx.fillRect(-10,-27,20,3);break;
    case 'beret':ctx.fillStyle='#c8553d';ctx.beginPath();ctx.ellipse(-face*2,-27,12,4.5,-face*.15,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(-face*2-.8,-34,1.6,3);break;
    case 'sombrero':ctx.fillStyle='#e8c46a';ctx.beginPath();ctx.ellipse(0,-26,19,4.5,0,0,7);ctx.fill();ctx.beginPath();ctx.roundRect(-7,-37,14,12,[7,7,1,1]);ctx.fill();ctx.fillStyle='#c8553d';ctx.fillRect(-7,-29,14,2.5);ctx.fillStyle='#2a9d8f';for(const x of[-15,-9,9,15])ctx.fillRect(x-1,-27,2,2);break;
    case 'grad':ctx.fillStyle='#14303a';ctx.fillRect(-8,-30,16,6);poly([[-15,-31],[0,-36],[15,-31],[0,-26]],'#14303a');ctx.strokeStyle='#ffc93c';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(0,-31);ctx.lineTo(-face*11,-29);ctx.lineTo(-face*11,-21);ctx.stroke();break;
    case 'shellcrown':ctx.fillStyle='#f4d6c4';for(const [x,s] of [[-8,3.5],[0,4.5],[8,3.5]]){ctx.beginPath();ctx.moveTo(x-s,-25);ctx.arc(x,-25,s,Math.PI,0);ctx.fill();ctx.strokeStyle='#d99a8a';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x,-25);ctx.lineTo(x,-25-s);ctx.moveTo(x,-25);ctx.lineTo(x-s*.7,-25-s*.7);ctx.moveTo(x,-25);ctx.lineTo(x+s*.7,-25-s*.7);ctx.stroke()}ctx.fillStyle='#9ad0f0';ctx.fillRect(-11,-26,22,2.5);break;
    case 'viking':ctx.fillStyle='#9aa7b4';ctx.beginPath();ctx.arc(0,-24,10.5,Math.PI,0);ctx.fill();ctx.fillStyle='#6f7c89';ctx.fillRect(-11,-26,22,3);ctx.fillRect(-1.5,-34,3,8);ctx.fillStyle='#f4f1e8';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*9,-27);ctx.quadraticCurveTo(s*17,-30,s*15,-40);ctx.quadraticCurveTo(s*13,-32,s*7,-31);ctx.fill()}break;
    case 'tiara':ctx.fillStyle='#d8dde2';ctx.beginPath();ctx.moveTo(-8,-25);ctx.lineTo(-5,-30);ctx.lineTo(-2,-27);ctx.lineTo(0,-33);ctx.lineTo(2,-27);ctx.lineTo(5,-30);ctx.lineTo(8,-25);ctx.closePath();ctx.fill();ctx.fillStyle='#c46a8a';ctx.beginPath();ctx.arc(0,-29,1.8,0,7);ctx.fill();ctx.fillStyle='#7fd3c6';ctx.fillRect(-5.5,-28,1.5,1.5);ctx.fillRect(4,-28,1.5,1.5);break;
    case 'sailor':ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(0,-26,11,3.5,0,0,7);ctx.fill();ctx.beginPath();ctx.roundRect(-8,-32,16,7,[4,4,0,0]);ctx.fill();ctx.fillStyle='#2f5fa8';ctx.fillRect(-8,-28,16,2);break;
    case 'witch':poly([[-14,-25],[14,-25],[4,-29],[-6,-48],[-5,-29]],'#3a2a5c');ctx.fillStyle='#7b9e62';ctx.fillRect(-7,-29,14,3);break;
    case 'bow':ctx.fillStyle='#e8466a';ctx.beginPath();ctx.moveTo(-face*2,-27);ctx.lineTo(-face*2-9,-33);ctx.lineTo(-face*2-9,-21);ctx.closePath();ctx.moveTo(-face*2,-27);ctx.lineTo(-face*2+9,-33);ctx.lineTo(-face*2+9,-21);ctx.closePath();ctx.fill();ctx.beginPath();ctx.arc(-face*2,-27,2.5,0,7);ctx.fill();break;
    case 'lamp':ctx.fillStyle='#33415c';ctx.fillRect(-11,-25,22,3);ctx.fillStyle='#d8dde2';ctx.beginPath();ctx.roundRect(face*4-4,-28,8,6,2);ctx.fill();ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(face*4+face*3,-25,2,0,7);ctx.fill();ctx.fillStyle='#ffe48a30';ctx.beginPath();ctx.moveTo(face*7,-25);ctx.lineTo(face*40,-38);ctx.lineTo(face*40,-12);ctx.fill();break;
    case 'unicorn':poly([[-3,-26],[3,-26],[face*2,-44]],'#ffe48a');ctx.strokeStyle='#d9b23c';ctx.lineWidth=1;for(const y of[-30,-34,-38]){ctx.beginPath();ctx.moveTo(-2.5+face*.3*(y+26)/-6,y);ctx.lineTo(2.5+face*.3*(y+26)/-6,y+1.5);ctx.stroke()}ctx.fillStyle='#ff8fb1';ctx.beginPath();ctx.arc(-face*7,-25,3,0,7);ctx.fill();ctx.fillStyle='#9ad0f0';ctx.beginPath();ctx.arc(-face*3,-26,2.5,0,7);ctx.fill();break;
    case 'cat':for(const sx of[-1,1]){poly([[sx*4,-24],[sx*11,-24],[sx*9,-34]],dk);poly([[sx*6,-25],[sx*9.5,-25],[sx*8.7,-30]],'#ffb3c7')}break;
    case 'mohawk':for(let i=0;i<5;i++){poly([[-6+i*3,-25],[-3+i*3,-25],[-4.5+i*3,-34-(i===2?3:i%2*2)]],['#e8466a','#ffc93c','#7fd3c6','#ffc93c','#e8466a'][i])}break;
    case 'rbcap':{const cols=['#e8602c','#ffc93c','#7b9e62','#5b7fd1'];cols.forEach((c2,i)=>{ctx.fillStyle=c2;ctx.beginPath();ctx.moveTo(0,-25);ctx.arc(0,-25,10,Math.PI+i*Math.PI/4,Math.PI+(i+1)*Math.PI/4);ctx.fill()});ctx.fillStyle='#14303a';ctx.fillRect(face>0?2:-16,-26,14,2.5);ctx.fillStyle='#c8553d';ctx.beginPath();ctx.arc(0,-35,2,0,7);ctx.fill();break}
    case 'laurel':ctx.fillStyle='#7b9e62';for(let i=0;i<5;i++)for(const s of[-1,1]){const a=Math.PI*(.15+i*.14);ctx.beginPath();ctx.ellipse(s*Math.cos(a)*11,-20-Math.sin(a)*8,3,1.6,s*a,0,7);ctx.fill()}break;
    case 'starhalo':{const tt=performance.now()/1000;for(let i=0;i<5;i++){const a=tt*1.5+i*1.2566,x=Math.cos(a)*11,y=-34+Math.sin(a)*3;ctx.fillStyle='#ffe48a';ctx.beginPath();for(let j=0;j<10;j++){const b=j*Math.PI/5-Math.PI/2,r=j%2?1:2.6;ctx.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r)}ctx.fill()}break}
    case 'legend':poly([[-11,-25],[-11,-37],[-6,-31],[0,-40],[6,-31],[11,-37],[11,-25]],'#ffc93c');ctx.fillStyle='#e8466a';ctx.beginPath();ctx.arc(0,-31,2.2,0,7);ctx.fill();ctx.fillStyle='#7fd3c6';ctx.beginPath();ctx.arc(-6,-28,1.6,0,7);ctx.arc(6,-28,1.6,0,7);ctx.fill();ctx.strokeStyle='#ffe48a88';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-14,-44);ctx.lineTo(-11,-41);ctx.moveTo(14,-44);ctx.lineTo(11,-41);ctx.moveTo(0,-48);ctx.lineTo(0,-44);ctx.stroke();break;
    case 'cosmic':ctx.strokeStyle='#c79bf0';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(face*2,-17,13,0,7);ctx.stroke();ctx.fillStyle='#2b2a5c55';ctx.fill();ctx.fillStyle='#fff';for(const [x,y] of [[-6,-24],[5,-26],[8,-14]])ctx.fillRect(face*2+x,y,1.2,1.2);ctx.strokeStyle='#ffe48a';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,-30,16,3,.2,0,7);ctx.stroke();break;
    case 'firecrown':{const tt=performance.now()/120;poly([[-10,-25],[-10,-33],[-5,-29],[0,-36],[5,-29],[10,-33],[10,-25]],'#e8602c');for(const x of[-10,0,10]){ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(x,-37+(x===0?-3:0)+Math.sin(tt+x)*1,2.5,4+Math.sin(tt*1.3+x),0,0,7);ctx.fill()}break}
    case 'pirate':ctx.fillStyle='#14303a';ctx.beginPath();ctx.moveTo(-15,-25);ctx.quadraticCurveTo(0,-44,15,-25);ctx.quadraticCurveTo(0,-30,-15,-25);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.arc(0,-31,2.6,0,7);ctx.fill();ctx.fillRect(-3,-28,6,1.2);break;
    case 'beach':ctx.fillStyle='#f2e6c0';ctx.beginPath();ctx.ellipse(0,-26,18,4,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(0,-27,9,Math.PI,0);ctx.fill();ctx.fillStyle='#e8466a';ctx.fillRect(-9,-29,18,2.5);break;
    case 'snorkel':ctx.fillStyle='#7fd3c6aa';ctx.strokeStyle='#2a6f8f';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(-8+face*3,-20,16,7,3);ctx.fill();ctx.stroke();ctx.strokeStyle='#ffc93c';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-face*10,-14);ctx.lineTo(-face*11,-34);ctx.stroke();break;
    case 'diver':ctx.fillStyle='#c8853a';ctx.beginPath();ctx.arc(0,-17,14,0,7);ctx.fill();ctx.fillStyle='#bfe9eecc';ctx.beginPath();ctx.arc(face*3,-16,7,0,7);ctx.fill();ctx.strokeStyle='#8a5a2a';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#d9a55a';for(const a of[-2.4,-1.57,-.7]){ctx.beginPath();ctx.arc(Math.cos(a)*13,-17+Math.sin(a)*13,2,0,7);ctx.fill()}break;
    case 'flowercrown':for(let i=0;i<5;i++){const x=-10+i*5,y=-26-Math.sin(i/4*Math.PI)*2;ctx.fillStyle=['#e8466a','#ffc93c','#9ad0f0','#ff8fb1','#c79bf0'][i];for(let j=0;j<5;j++){ctx.beginPath();ctx.arc(x+Math.cos(j*1.26)*1.8,y+Math.sin(j*1.26)*1.8,1.4,0,7);ctx.fill()}ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(x,y,1,0,7);ctx.fill()}break;
    case 'tidecrown':{const tt=performance.now()/300;poly([[-11,-25],[-11,-35],[-6,-30],[0,-40],[6,-30],[11,-35],[11,-25]],'#2a8a96');ctx.strokeStyle='#bfe9ee';ctx.lineWidth=1.4;ctx.beginPath();for(let x=-11;x<=11;x++)ctx.lineTo(x,-28+Math.sin(x*.7+tt)*1.3);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,-34,2.2,0,7);ctx.fill();ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(-6,-31,1.4,0,7);ctx.arc(6,-31,1.4,0,7);ctx.fill();break}
    case 'crabhat':{const w=Math.sin(performance.now()/250);ctx.fillStyle='#d9563c';ctx.beginPath();ctx.ellipse(0,-28,8,4.5,0,0,7);ctx.fill();for(const s of[-1,1]){ctx.beginPath();ctx.arc(s*11,-33+(s>0?w:-w),3,0,7);ctx.fill();ctx.strokeStyle='#d9563c';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(s*6,-29);ctx.lineTo(s*10,-31);ctx.stroke()}ctx.fillStyle='#14303a';ctx.fillRect(-3,-34,1.5,3);ctx.fillRect(1.5,-34,1.5,3);break}
    case 'headband':ctx.fillStyle='#f4f1e8';ctx.fillRect(-11,-25,22,4);ctx.fillStyle='#e8466a';ctx.fillRect(-11,-24,22,1.5);ctx.fillStyle='#f4f1e8';ctx.fillRect(-face*11-2,-25,3,9);break;
    case 'trident':{ctx.fillStyle='#ffc93c';poly([[-9,-25],[-9,-31],[-4,-28],[0,-33],[4,-28],[9,-31],[9,-25]],'#ffc93c');ctx.strokeStyle='#ffc93c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-face*13,-4);ctx.lineTo(-face*13,-46);ctx.moveTo(-face*13-5,-40);ctx.lineTo(-face*13-5,-46);ctx.moveTo(-face*13+5,-40);ctx.lineTo(-face*13+5,-46);ctx.moveTo(-face*13-5,-40);ctx.lineTo(-face*13+5,-40);ctx.stroke();ctx.fillStyle='#7fd3c6';ctx.beginPath();ctx.arc(0,-29,1.8,0,7);ctx.fill();break}
    case 'sailboat':{const rk=Math.sin(performance.now()/400)*.15;ctx.save();ctx.translate(0,-26);ctx.rotate(rk);ctx.fillStyle='#8a5a2a';ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(10,0);ctx.lineTo(7,4);ctx.lineTo(-7,4);ctx.fill();ctx.fillStyle='#6b4a36';ctx.fillRect(-.7,-16,1.4,16);ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(1,-15);ctx.lineTo(9,-2);ctx.lineTo(1,-2);ctx.fill();ctx.fillStyle='#e8466a';ctx.beginPath();ctx.moveTo(-1,-15);ctx.lineTo(-6,-13);ctx.lineTo(-1,-11);ctx.fill();ctx.restore();break}
    case 'feather':ctx.fillStyle='#2a8a96';ctx.beginPath();ctx.arc(0,-25,10,Math.PI,0);ctx.fill();ctx.fillRect(-11,-26,22,2.5);ctx.fillStyle='#e8466a';ctx.save();ctx.translate(-face*6,-30);ctx.rotate(-face*.6);ctx.beginPath();ctx.ellipse(0,-7,2.6,8,0,0,7);ctx.fill();ctx.strokeStyle='#fff8';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(0,-14);ctx.stroke();ctx.restore();break;
    case 'aurora':{const tt=performance.now()/600;const cols=['#7fd3c6','#9ad0f0','#c79bf0','#7b9e62'];for(let i=0;i<4;i++){ctx.strokeStyle=cols[i];ctx.globalAlpha=.75;ctx.lineWidth=2.4;ctx.beginPath();for(let x=-12;x<=12;x+=2)ctx.lineTo(x,-30-i*3+Math.sin(x*.35+tt+i)*2.2);ctx.stroke()}ctx.globalAlpha=1;poly([[-10,-25],[-10,-29],[10,-29],[10,-25]],'#d8dde2');ctx.fillStyle='#c79bf0';ctx.beginPath();ctx.arc(0,-27,1.8,0,7);ctx.fill();break}
    case 'pilot':ctx.fillStyle='#8a5a3a';ctx.beginPath();ctx.arc(0,-22,11,Math.PI,0);ctx.fill();ctx.fillRect(-12,-23,4,10);ctx.fillRect(8,-23,4,10);ctx.fillStyle='#bfe9ee';ctx.strokeStyle='#6b4a36';ctx.lineWidth=1.2;for(const x of[-5,5]){ctx.beginPath();ctx.arc(x,-28,3.6,0,7);ctx.fill();ctx.stroke()}ctx.fillStyle='#6b4a36';ctx.fillRect(-1.5,-29,3,1.5);break;
    case 'mushroom':ctx.fillStyle='#e8466a';ctx.beginPath();ctx.ellipse(0,-27,15,9,0,Math.PI,0);ctx.fill();ctx.fillStyle='#fff';for(const [x,y,r] of [[-7,-30,2.4],[2,-33,2.8],[9,-29,2],[-1,-28,1.6]]){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}break;
    case 'diamondcrown':{const tt=performance.now()/300;poly([[-11,-25],[-11,-34],[-5,-29],[0,-38],[5,-29],[11,-34],[11,-25]],'#d8dde2');for(const [x,y,s] of [[0,-31,3],[-7,-29,2],[7,-29,2]]){ctx.fillStyle='#9ad0f0';ctx.beginPath();ctx.moveTo(x,y-s);ctx.lineTo(x+s,y);ctx.lineTo(x,y+s);ctx.lineTo(x-s,y);ctx.fill()}ctx.fillStyle='#fff';ctx.globalAlpha=(Math.sin(tt)+1)/2;ctx.fillRect(-1,-41,2,5);ctx.fillRect(-2.5,-39.5,5,2);ctx.globalAlpha=1;break}
    case 'pineapple':{ctx.fillStyle='#e0a83a';ctx.beginPath();ctx.ellipse(0,-30,9,7,0,0,7);ctx.fill();ctx.strokeStyle='#b07a1f';ctx.lineWidth=.8;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*4-4,-36);ctx.lineTo(i*4+4,-24);ctx.moveTo(i*4+4,-36);ctx.lineTo(i*4-4,-24);ctx.stroke()}ctx.fillStyle='#4f8a3e';for(const a of[-.6,-.2,.2,.6]){ctx.beginPath();ctx.moveTo(0,-36);ctx.lineTo(Math.sin(a)*11-2,-36-Math.cos(a)*10);ctx.lineTo(Math.sin(a)*11+2,-36-Math.cos(a)*10);ctx.fill()}break}
    case 'reefhelm':{ctx.fillStyle='#b8862a';ctx.beginPath();ctx.arc(0,-24,13,Math.PI,0);ctx.fill();ctx.fillStyle='#d9a441';ctx.beginPath();ctx.arc(0,-25,11,Math.PI,0);ctx.fill();ctx.fillStyle='#b8862a';ctx.fillRect(-14,-26,28,4);
      ctx.fillStyle='#8a6a1d';ctx.beginPath();ctx.arc(0,-31,5.5,0,7);ctx.fill();ctx.fillStyle='#bfe9ee';ctx.beginPath();ctx.arc(0,-31,4,0,7);ctx.fill();ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.arc(-1.3,-32.3,1.3,0,7);ctx.fill();
      ctx.fillStyle='#8a6a1d';for(const x of[-9,9]){ctx.beginPath();ctx.arc(x,-28,1.6,0,7);ctx.fill()}ctx.fillRect(9,-38,3,8);ctx.fillStyle='#bfe9ee';ctx.beginPath();ctx.arc(10.5,-40,2,0,7);ctx.fill();break}
    case 'lighthat':{ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(-8,-24);ctx.lineTo(8,-24);ctx.lineTo(5,-40);ctx.lineTo(-5,-40);ctx.fill();ctx.fillStyle='#c8553d';ctx.fillRect(-7,-30,14,3);ctx.fillRect(-5.5,-37,11,2.5);ctx.fillStyle='#14303a';ctx.fillRect(-4,-44,8,4);ctx.fillStyle='#ffe48a';ctx.fillRect(-3,-43,6,2.5);const a=performance.now()/400;ctx.fillStyle='#ffe48a44';ctx.beginPath();ctx.moveTo(0,-42);ctx.lineTo(Math.cos(a)*30,-46+Math.sin(a)*5);ctx.lineTo(Math.cos(a)*30,-38+Math.sin(a)*5);ctx.fill();ctx.fillStyle='#c8553d';ctx.beginPath();ctx.moveTo(-5,-44);ctx.lineTo(5,-44);ctx.lineTo(0,-48);ctx.fill();break}
    case 'galaxycrown':{const tt=performance.now()/700;ctx.fillStyle='#2a1a5a';ctx.beginPath();ctx.moveTo(-11,-26);ctx.lineTo(-9,-40);ctx.lineTo(-4,-32);ctx.lineTo(0,-44);ctx.lineTo(4,-32);ctx.lineTo(9,-40);ctx.lineTo(11,-26);ctx.closePath();ctx.fill();ctx.strokeStyle='#c58bff';ctx.lineWidth=1.2;ctx.stroke();for(let i=0;i<7;i++){const a=i*2.4+tt;ctx.fillStyle=['#fff','#ffe48a','#c58bff','#7fd3ff'][i%4];ctx.beginPath();ctx.arc(Math.cos(a)*6,-33+Math.sin(a*1.3)*4,.9,0,7);ctx.fill()}ctx.shadowColor='#7fd3ff';ctx.shadowBlur=8;ctx.fillStyle='#7fd3ff';ctx.beginPath();ctx.moveTo(0,-49);ctx.lineTo(3,-45);ctx.lineTo(0,-41);ctx.lineTo(-3,-45);ctx.fill();ctx.shadowBlur=0;break}
    case 'pearlcrown':{ctx.fillStyle='#d8c8e8';ctx.beginPath();ctx.roundRect(-10,-30,20,5,2);ctx.fill();ctx.fillStyle='#b8a0d0';ctx.beginPath();ctx.moveTo(-10,-28);ctx.lineTo(-8,-38);ctx.lineTo(-4,-31);ctx.lineTo(0,-40);ctx.lineTo(4,-31);ctx.lineTo(8,-38);ctx.lineTo(10,-28);ctx.fill();ctx.shadowColor='#ffffff';ctx.shadowBlur=6;for(const [x,y,r] of [[-8,-39,2.4],[0,-41,3],[8,-39,2.4]]){const g=ctx.createRadialGradient(x-.8,y-.8,.3,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#e4d6f0');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}ctx.shadowBlur=0;break}
    case 'chefhat':{ctx.fillStyle='#ffffff';ctx.beginPath();ctx.roundRect(-9,-32,18,9,2);ctx.fill();for(const [x,y,r] of [[-7,-35,6],[0,-38,7],[7,-35,6]]){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}ctx.strokeStyle='#d8dde2';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-9,-26);ctx.lineTo(9,-26);ctx.stroke();break}
    case 'vikinghelm':{ctx.fillStyle='#9aa7b4';ctx.beginPath();ctx.arc(0,-24,12,Math.PI,0);ctx.fill();ctx.fillStyle='#b8862a';ctx.fillRect(-12,-26,24,3);ctx.fillRect(-1.5,-35,3,10);ctx.fillStyle='#f4f1e8';for(const sg of[-1,1]){ctx.beginPath();ctx.moveTo(sg*10,-28);ctx.quadraticCurveTo(sg*20,-30,sg*18,-42);ctx.quadraticCurveTo(sg*14,-32,sg*7,-31);ctx.fill()}break}
    case 'mooncrown':{const tt=performance.now()/600;ctx.fillStyle='#d8dde2';ctx.beginPath();ctx.roundRect(-10,-30,20,5,2);ctx.fill();ctx.shadowColor='#bfe9ee';ctx.shadowBlur=8;ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.arc(0,-38,7,0,7);ctx.fill();ctx.fillStyle='#2b2a5c';ctx.beginPath();ctx.arc(3,-40,6,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#ffe48a';for(let i=0;i<3;i++){const a=tt+i*2.1;ctx.fillRect(Math.cos(a)*13-1,-36+Math.sin(a)*4-1,2,2)}ctx.fillStyle='#9ad0f0';for(const x of[-7,0,7]){ctx.beginPath();ctx.arc(x,-28,1.5,0,7);ctx.fill()}break}
    case 'bucket':ctx.fillStyle='#d9b23c';ctx.beginPath();ctx.moveTo(-15,-23);ctx.lineTo(15,-23);ctx.lineTo(10,-27);ctx.lineTo(-10,-27);ctx.fill();ctx.beginPath();ctx.roundRect(-9,-35,18,9,[5,5,0,0]);ctx.fill();ctx.fillStyle='#b8902a';ctx.fillRect(-9,-28,18,1.5);break;
    case 'antlers':ctx.strokeStyle='#8a5a3a';ctx.lineWidth=2.4;ctx.lineCap='round';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*5,-25);ctx.lineTo(s*9,-36);ctx.lineTo(s*14,-42);ctx.moveTo(s*9,-36);ctx.lineTo(s*15,-35);ctx.moveTo(s*7,-31);ctx.lineTo(s*3,-38);ctx.stroke()}break;
    case 'starcrown':{const tt=performance.now()/500;for(let i=0;i<5;i++){const x=-10+i*5,y=-30-(i===2?5:i%2?2:0),r=i===2?4.5:3;ctx.fillStyle=i===2?'#ffe48a':'#ffc93c';ctx.beginPath();for(let j=0;j<10;j++){const b=j*Math.PI/5-Math.PI/2+(i===2?tt:0),rr=j%2?r*.45:r;ctx.lineTo(x+Math.cos(b)*rr,y+Math.sin(b)*rr)}ctx.fill()}ctx.fillStyle='#ffc93c';ctx.fillRect(-11,-27,22,2.5);break}
    case 'halo':ctx.strokeStyle='#ffe48a';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,-34,9,3,0,0,7);ctx.stroke();
      ctx.strokeStyle='#ffe48a44';ctx.lineWidth=6;ctx.stroke();break;
  }
};

// A container drawn like the cargo boxes from Tide Climb
A.drawCrate=(ctx,b)=>{
  const{x,y,w,h,c}=b;const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,A.shade(c,.12));g.addColorStop(.5,c);g.addColorStop(1,A.shade(c,-.18));ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  for(let i=x+4;i<x+w-3;i+=5){ctx.fillStyle='#00000024';ctx.fillRect(i,y+3,1.6,h-6);ctx.fillStyle='#ffffff1c';ctx.fillRect(i+1.6,y+3,1,h-6)}
  if(w>36&&h>16){ctx.fillStyle='#00000030';ctx.fillRect(x+w-14,y+3,1.5,h-6);ctx.fillRect(x+w-9,y+3,1.5,h-6);ctx.fillStyle='#ffffff55';for(const yy of[y+4,y+h-5])ctx.fillRect(x+w-15,yy,9,1)}
  ctx.fillStyle='#ffffff50';ctx.fillRect(x,y,w,2);ctx.fillStyle='#ffffff22';ctx.fillRect(x,y+2,w,1);
  ctx.fillStyle='#00000045';ctx.fillRect(x,y+h-3,w,3);ctx.fillRect(x+w-2,y,2,h);
  if(w>20&&h>12){ctx.fillStyle='#00000040';for(const [px,py] of[[x+2,y+2],[x+w-4,y+2],[x+2,y+h-4],[x+w-4,y+h-4]])ctx.fillRect(px,py,2,2)}
  ctx.strokeStyle='#00000059';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
};
// Textured backgrounds: sand, sea, wood planks, snow. Patterns are made once per colour and reused.
const BGK={'#ecd59c':'sand','#e9cf98':'sand','#f2dcae':'sand','#e9cf98':'sand','#2a8a96':'sea','#2a6f8f':'sea','#0b2530':'deep','#14303a':'deep','#0f2f3a':'deep','#173c4a':'deep','#c8885a':'wood','#4a3024':'wood','#e8f1f6':'snow','#f4f8fb':'snow'};
const PAT={};
function mkPat(kind,col){const k=kind+col;if(PAT[k])return PAT[k];const S=kind==='wood'?96:128,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
  if(kind==='sand'){for(let i=0;i<520;i++){x.fillStyle=R()<.5?'rgba(120,80,30,.16)':'rgba(255,255,255,.28)';x.fillRect(R()*S,R()*S,1+R()*1.4,1+R()*1.4)}x.strokeStyle='rgba(150,110,50,.10)';x.lineWidth=1.5;for(let i=0;i<5;i++){const y=R()*S;x.beginPath();for(let xx=-4;xx<=S+4;xx+=4)x.lineTo(xx,y+Math.sin(xx*.09+i)*3);x.stroke()}}
  else if(kind==='sea'||kind==='deep'){x.strokeStyle=kind==='sea'?'rgba(255,255,255,.10)':'rgba(120,220,230,.07)';x.lineWidth=1.4;for(let i=0;i<14;i++){const cx=R()*S,cy=R()*S,r=6+R()*14;x.beginPath();x.ellipse(cx,cy,r,r*.45,R()*.6-.3,0,7);x.stroke()}
    x.fillStyle=kind==='sea'?'rgba(0,40,60,.08)':'rgba(0,0,0,.12)';for(let i=0;i<120;i++)x.fillRect(R()*S,R()*S,2,2)}
  else if(kind==='wood'){const bh=16;for(let y=0;y<S;y+=bh){x.fillStyle=`rgba(0,0,0,${.03+R()*.08})`;x.fillRect(0,y,S,bh);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,y+bh-1.5,S,1.5);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(0,y,S,1);
      x.strokeStyle='rgba(60,30,10,.16)';x.lineWidth=1;for(let i=0;i<3;i++){const yy=y+3+R()*(bh-6);x.beginPath();for(let xx=0;xx<=S;xx+=6)x.lineTo(xx,yy+Math.sin(xx*.05+i*2+y)*1.2);x.stroke()}
      const jx=R()*S;x.fillStyle='rgba(0,0,0,.25)';x.fillRect(jx,y,1.5,bh-1.5);x.fillStyle='rgba(40,20,10,.45)';x.beginPath();x.arc(jx+4,y+bh/2,1.2,0,7);x.arc(jx-4,y+bh/2,1.2,0,7);x.fill()}}
  else{for(let i=0;i<90;i++){x.fillStyle=R()<.6?'rgba(160,190,215,.18)':'rgba(255,255,255,.9)';x.beginPath();x.arc(R()*S,R()*S,R()*1.6+.4,0,7);x.fill()}x.fillStyle='rgba(150,180,210,.12)';for(let i=0;i<6;i++){x.beginPath();x.ellipse(R()*S,R()*S,20+R()*20,6+R()*5,0,0,7);x.fill()}}
  return PAT[k]=c}
A.bgFill=(ctx,col,w,h)=>{const kind=BGK[col.toLowerCase()],RC=A.theme&&!A.themeFilterActive&&A.theme().recolor;if(kind&&RC&&RC[kind])col=RC[kind];ctx.fillStyle=col;ctx.fillRect(0,0,w,h);const t=performance.now()/1000;
  if(!kind){const g0=ctx.createLinearGradient(0,0,0,h);g0.addColorStop(0,'rgba(255,255,255,.14)');g0.addColorStop(.5,'rgba(255,255,255,0)');g0.addColorStop(1,'rgba(0,0,0,.14)');ctx.fillStyle=g0;ctx.fillRect(0,0,w,h);return}
  const g=ctx.createLinearGradient(0,0,0,h);if(kind==='sea'||kind==='deep'){g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(1,'rgba(0,20,40,.22)')}else{g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(0,0,0,.08)')}ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  const pc=mkPat(kind,col),pat=ctx.createPattern(pc,'repeat');ctx.save();if(kind==='sea'||kind==='deep'){const o=(t*8)%pc.width;ctx.translate(o,o*.4);ctx.fillStyle=pat;ctx.fillRect(-o,-o*.4,w,h);ctx.restore();ctx.save();ctx.translate(-o*.7,o*.9);ctx.globalAlpha=.6;ctx.fillStyle=pat;ctx.fillRect(o*.7,-o*.9,w,h)}else{ctx.fillStyle=pat;ctx.fillRect(0,0,w,h)}ctx.restore();
  if(kind==='sea'){ctx.fillStyle='#ffffff';for(let i=0;i<14;i++){const a=Math.sin(t*1.7+i*2.3);if(a<.6)continue;ctx.globalAlpha=(a-.6)*1.6;const x=(i*97.3)%w,y=(i*163.7)%h;ctx.fillRect(x-3,y,6,1.2);ctx.fillRect(x-.6,y-2,1.2,5.2)}ctx.globalAlpha=1}
  // extra life for every textured background
  if(kind==='deep'){ctx.save();ctx.globalCompositeOperation='lighter';
    for(let i=0;i<5;i++){const x=w*(.1+i*.2)+Math.sin(t*.3+i*1.7)*30,a=.035+.025*Math.sin(t*.6+i);ctx.fillStyle=`rgba(120,220,230,${Math.max(0,a)})`;ctx.beginPath();ctx.moveTo(x-12,0);ctx.lineTo(x+14,0);ctx.lineTo(x+60,h);ctx.lineTo(x+4,h);ctx.closePath();ctx.fill()}
    ctx.restore();ctx.strokeStyle='rgba(190,240,255,.35)';ctx.lineWidth=1;for(let i=0;i<16;i++){const sp=14+(i%5)*6,x=(i*61.7+Math.sin(t+i)*6)%w,y=h-((t*sp+i*97)%(h+20));ctx.beginPath();ctx.arc(x,y,1.5+(i%3),0,7);ctx.stroke()}
    ctx.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<7;i++){const x=(i*59)%w+10,hh=26+(i*17)%30;ctx.beginPath();ctx.moveTo(x-6,h);for(let y=0;y<=hh;y+=6)ctx.lineTo(x+Math.sin(t*1.5+y*.12+i)*4,h-y);ctx.lineTo(x+6,h);ctx.fill()}}
  else if(kind==='sea'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,255,255,.05)';ctx.lineWidth=2;for(let i=0;i<10;i++){const x=(i*83.1)%w,y=(i*131.9+t*10)%h;ctx.beginPath();ctx.ellipse(x,y,18+(i%4)*6,7,Math.sin(t*.5+i)*.4,0,7);ctx.stroke()}ctx.restore()}
  else if(kind==='wood'){const lg=ctx.createRadialGradient(w/2,h*.4,10,w/2,h*.4,Math.max(w,h)*.7);lg.addColorStop(0,'rgba(255,230,170,.16)');lg.addColorStop(1,'rgba(0,0,0,.16)');ctx.fillStyle=lg;ctx.fillRect(0,0,w,h)}
  else if(kind==='snow'){ctx.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<26;i++){const sp=16+(i%4)*8,x=((i*47.3+Math.sin(t*.8+i)*14)%w+w)%w,y=(t*sp+i*71)%(h+10)-5;ctx.beginPath();ctx.arc(x,y,1+(i%3)*.6,0,7);ctx.fill()}}
  else if(kind==='sand'){ctx.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<9;i++){const x=(i*97.7)%w,y=(i*151.3)%h;ctx.beginPath();ctx.arc(x,y,2.2,Math.PI,0);ctx.lineTo(x,y+1.5);ctx.fill()}ctx.fillStyle='rgba(120,80,40,.18)';for(let i=0;i<8;i++){ctx.beginPath();ctx.ellipse((i*113.9+40)%w,(i*89.3+60)%h,2.5,1.6,0,0,7);ctx.fill()}}
};
A.tex=(ctx,kind,x,y,w,h)=>{if(w<30||h<30)return;const pc=mkPat(kind,kind),pat=ctx.createPattern(pc,'repeat');ctx.save();ctx.fillStyle=pat;ctx.globalAlpha=kind==='wood'?.9:1;ctx.fillRect(x,y,w,h);ctx.restore()};
// Glassy shine over a thumbnail picture
A.gloss=(c,w,h)=>{c.save();const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.28)');g.addColorStop(.45,'rgba(255,255,255,.04)');g.addColorStop(.46,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.18)');c.fillStyle=g;c.fillRect(0,0,w,h);
  const v=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,w*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.25)');c.fillStyle=v;c.fillRect(0,0,w,h);c.restore()};
A.CRATES=['#c8553d','#f2a541','#2a7f8f','#33415c','#e9dcc0','#7b9e62'];

// Power-ups used against CPU rivals. pos(e) gives an entity's feet in the game's drawing space.
// Entities get e.frozen and e.slow timers; games read A-side factor via P.factor(e).
A.makePowers=(env,o)=>{
  const st=env.stats,me=o.me,rivals=o.rivals,pos=o.pos,FREEZE=(10+3*st.deep)*(1+.25*(st.frostbite||0)),ME_FREEZE=3*(1-.2*(st.thaw||0)),SLOW=6;
  const P={mud:[],bees:[],ice:st.ice,storm:st.storm,shield:st.shield,turbo:st.turbo,zap:st.zap,mega:st.mega,ink:st.ink,whirl:st.whirl,shots:[],goo:[],peels:[],fx:[],t:0,cpuIce:rivals.map(()=>env.two?0:(o.cpuIce??1))};
  const all=[me,...rivals];for(const e of all){e.frozen=0;e.slow=0;e.turbo=0;e.zap=false;e.ink=0}if(st.start&&o.headStart!==false)me.turbo=1.5*st.start;
  function fire(from,tgt){const p=pos(from);P.shots.push({x:p.x,y:p.y-14,from,tgt,t:0})}
  P.factor=e=>e.frozen>0?0:(e.slow>0?.5:1)*(e.turbo>0?1.6:1)*(e.ink>0?-.6:1);
  P.update=(dt,active)=>{
    P.t+=dt;for(const e of all){e.frozen=Math.max(0,e.frozen-dt);e.slow=Math.max(0,e.slow-dt);e.turbo=Math.max(0,e.turbo-dt);e.ink=Math.max(0,e.ink-dt)}
    P.fx=P.fx.filter(f=>(f.t+=dt)<1.2);
    const iceKey=env.used('ice'),stormKey=env.used('storm'),turboKey=env.used('turbo'),zapKey=env.used('zap'),megaKey=env.used('mega'),inkKey=env.used('ink'),whirlKey=env.used('whirl');
    if(active){
      const _snap=st.echo?{ice:P.ice,storm:P.storm,turbo:P.turbo,zap:P.zap,mega:P.mega,ink:P.ink,whirl:P.whirl}:null;
      if(iceKey&&P.ice>0&&me.frozen<=0){const mp=pos(me);let best=null,bd=1e9;
        for(const r of rivals){if(r.out||r.frozen>0)continue;const rp=pos(r),d=Math.hypot(rp.x-mp.x,rp.y-mp.y);if(d<bd){bd=d;best=r}}
        if(best){P.ice--;fire(me,best)}}
      if(stormKey&&P.storm>0&&me.frozen<=0){P.storm--;for(const r of rivals)if(!r.out)r.slow=SLOW;P.fx.push({t:0,txt:'Storm!',e:me})}
      if(turboKey&&P.turbo>0&&me.frozen<=0){P.turbo--;me.turbo=5;P.fx.push({t:0,txt:'Turbo!',e:me})}
      if(zapKey&&P.zap>0&&me.frozen<=0){P.zap--;P.flash=.25;for(const r of rivals)if(!r.out&&r.frozen<=0){r.frozen=2;r.zap=true;P.fx.push({t:0,txt:'Zap!',e:r})}}
      if(megaKey&&P.mega>0&&me.frozen<=0){P.mega--;for(const r of rivals)if(!r.out){r.zap=false;r.frozen=Math.max(r.frozen,5);P.fx.push({t:0,txt:'Frozen!',e:r})}}
      if(whirlKey&&P.whirl>0&&me.frozen<=0){P.whirl--;me.turbo=Math.max(me.turbo,3);P.fx.push({t:0,txt:'Whirlpool!',e:me});for(const r of rivals)if(!r.out){r.zap=false;r.frozen=Math.max(r.frozen,3);r.spin=3;P.fx.push({t:0,txt:'Spun!',e:r})}}
      if(inkKey&&P.ink>0&&me.frozen<=0){P.ink--;for(const r of rivals)if(!r.out){r.ink=4;P.fx.push({t:0,txt:'Inked!',e:r})}}
      if(_snap)for(const kk in _snap)if(P[kk]<_snap[kk]&&Math.random()<.3*st.echo){P[kk]++;P.fx.push({t:0,txt:'Echo! Free use',e:me})}
      // automatic upgrades: no key needed
      const mp=pos(me),live=rivals.filter(r=>!r.out),near=r=>{const rp=pos(r);return Math.hypot(rp.x-mp.x,rp.y-mp.y)};
      if(st.aura){P.auraR=30+st.aura*20;for(const r of live)if(near(r)<P.auraR)r.slow=Math.max(r.slow,.3)}
      if(st.thunder&&live.length){P.thT=(P.thT??(14-st.thunder*3))-dt;if(P.thT<=0){P.thT=14-st.thunder*3;const r=live[Math.random()*live.length|0];if(r.frozen<=0){r.frozen=1.5;r.zap=true;P.flash=.15;P.fx.push({t:0,txt:'Thunder!',e:r})}}}
      if(st.autoice&&live.length){P.aiT=(P.aiT??(22-st.autoice*5))-dt;if(P.aiT<=0&&me.frozen<=0){P.aiT=22-st.autoice*5;let best=null,bd=1e9;for(const r of live){const d=near(r);if(r.frozen<=0&&d<bd){bd=d;best=r}}if(best){P.shots.push({x:mp.x,y:mp.y-14,from:me,tgt:best,t:0,auto:true});P.fx.push({t:0,txt:'Auto ice!',e:me})}}}
      if(st.sticky){P.goT=(P.goT||0)-dt;if(P.goT<=0){P.goT=.25;P.goo.push({x:mp.x,y:mp.y,t:0})}
        for(const g of P.goo)for(const r of live){const rp=pos(r);if(Math.hypot(rp.x-g.x,rp.y-g.y)<14+st.sticky*3)r.slow=Math.max(r.slow,1+st.sticky*.5)}}
      if(st.wave&&live.length){P.wvT=(P.wvT??(18-st.wave*4))-dt;if(P.wvT<=0){P.wvT=18-st.wave*4;P.waveFx=1;for(const r of live){r.ink=Math.max(r.ink,1.5);r.slow=Math.max(r.slow,2);P.fx.push({t:0,txt:'Wave!',e:r})}}}
      if(st.gull){P.glT=(P.glT??(25-st.gull*7))-dt;if(P.glT<=0){P.glT=25-st.gull*7;if(P.shield<3){P.shield++;P.fx.push({t:0,txt:'Gull guard +1',e:me})}}}
      if(st.globe&&live.length){P.sgT=(P.sgT??(26-st.globe*6))-dt;if(P.sgT<=0){P.sgT=26-st.globe*6;P.flash=.2;for(const r of live)if(r.frozen<=0){r.zap=false;r.frozen=2;P.fx.push({t:0,txt:'Snow globe!',e:r})}}}
      if(st.rain&&live.length){P.rnT=(P.rnT??(13-st.rain*3))-dt;if(P.rnT<=0){P.rnT=13-st.rain*3;const r=live[Math.random()*live.length|0];r.slow=Math.max(r.slow,4);P.fx.push({t:0,txt:'Rain!',e:r})}}
      if(st.hypno&&live.length){P.hyT=(P.hyT??(20-st.hypno*5))-dt;if(P.hyT<=0){P.hyT=20-st.hypno*5;let best=null,bd=1e9;for(const r of live){const d=near(r);if(d<bd){bd=d;best=r}}if(best){best.ink=Math.max(best.ink,3);P.fx.push({t:0,txt:'Hypnotised!',e:best})}}}
      if(st.peel){P.plT=(P.plT??2)-dt;if(P.plT<=0){P.plT=4.5-st.peel;P.peels.push({x:mp.x,y:mp.y,t:0})}
        for(const g of P.peels)for(const r of live){if(g.used)break;const rp=pos(r);if(Math.hypot(rp.x-g.x,rp.y-g.y)<14&&r.frozen<=0){g.used=true;r.zap=false;r.frozen=1.2;P.fx.push({t:0,txt:'Slip!',e:r})}}}
      if(st.shock)for(const r of live){r.shk=(r.shk||0)-dt;if(r.shk<=0&&near(r)<34&&r.frozen<=0){r.shk=7-st.shock*2;r.frozen=1;r.zap=true;P.fx.push({t:0,txt:'Shock!',e:r})}}
      if(st.trap&&live.length){P.tpT=(P.tpT??(18-st.trap*4))-dt;if(P.tpT<=0){P.tpT=18-st.trap*4;let best=null,bd=1e9;for(const r of live){const d=near(r);if(r.frozen<=0&&d<bd){bd=d;best=r}}if(best){best.zap=false;best.frozen=3;best.bubble=3;P.fx.push({t:0,txt:'Bubble trap!',e:best})}}}
      if(st.tornado&&live.length){P.tnT=(P.tnT??(24-st.tornado*6))-dt;if(P.tnT<=0){P.tnT=24-st.tornado*6;P.flash=.15;for(const r of live){r.ink=Math.max(r.ink,2);r.slow=Math.max(r.slow,3);P.fx.push({t:0,txt:'Tornado!',e:r})}}}
      if(st.sandstorm&&live.length){P.ssT=(P.ssT??(26-st.sandstorm*6))-dt;if(P.ssT<=0){P.ssT=26-st.sandstorm*6;P.sandFx=1.2;for(const r of live){r.slow=Math.max(r.slow,4);P.fx.push({t:0,txt:'Sandstorm!',e:r})}}}
      if(st.jinx&&live.length){P.jxT=(P.jxT??(12-st.jinx*3))-dt;if(P.jxT<=0){P.jxT=12-st.jinx*3;const r=live[Math.random()*live.length|0];if(r.frozen<=0){r.zap=true;r.frozen=.9;P.fx.push({t:0,txt:'Jinxed!',e:r})}}}
      if(st.fog&&live.length){P.fgT=(P.fgT??(21-st.fog*5))-dt;if(P.fgT<=0){P.fgT=21-st.fog*5;P.fogFx=1.2;const ord=[...live].sort((a,b)=>near(a)-near(b)).slice(0,2);for(const r of ord){r.ink=Math.max(r.ink,2.5);P.fx.push({t:0,txt:'Fogged!',e:r})}}}
      if(st.anchor&&live.length){P.anT=(P.anT??(20-st.anchor*5))-dt;if(P.anT<=0){P.anT=20-st.anchor*5;const c=live.filter(r=>r.frozen<=0);if(c.length){const r=c[Math.random()*c.length|0];r.zap=false;r.frozen=2.5;r.anchor=2.5;P.fx.push({t:0,txt:'Anchored!',e:r})}}}
      if(st.bees&&live.length){P.beT=(P.beT??(18-st.bees*4))-dt;if(P.beT<=0){P.beT=18-st.bees*4;const r=live[Math.random()*live.length|0];P.bees.push({x:mp.x,y:mp.y-20,tgt:r,t:0});P.fx.push({t:0,txt:'Bees!',e:me})}}
      if(st.lightning&&live.length){P.lnT=(P.lnT??(24-st.lightning*7))-dt;if(P.lnT<=0){P.lnT=24-st.lightning*7;P.flash=.25;P.bolt=.4;for(const r of live)if(r.frozen<=0){r.zap=true;r.frozen=1;P.fx.push({t:0,txt:'Chain zap!',e:r})}}}
      if(st.mud){P.mdT=(P.mdT??1)-dt;if(P.mdT<=0){P.mdT=3.2-st.mud*.8;P.mud.push({x:mp.x,y:mp.y,t:0})}
        for(const g of P.mud)for(const r of live){const rp=pos(r);if(Math.hypot(rp.x-g.x,rp.y-g.y)<16+st.mud*3)r.slow=Math.max(r.slow,.6)}}
      if(st.siren&&live.length){P.snT=(P.snT??(20-st.siren*5))-dt;if(P.snT<=0){P.snT=20-st.siren*5;let far=null,fd=-1;for(const r of live){const d=near(r);if(d>fd){fd=d;far=r}}if(far){far.ink=Math.max(far.ink,3);far.slow=Math.max(far.slow,3);P.fx.push({t:0,txt:'Siren song!',e:far})}}}
      if(st.crabs&&live.length){P.crT=(P.crT??(22-st.crabs*6))-dt;if(P.crT<=0){P.crT=22-st.crabs*6;for(let i=0;i<2;i++){const r=live[Math.random()*live.length|0];P.bees.push({x:mp.x+(i?12:-12),y:mp.y-6,tgt:r,t:0,crab:true})}P.fx.push({t:0,txt:'Crab army!',e:me})}}
      if(st.shrink&&live.length){P.shT=(P.shT??(22-st.shrink*7))-dt;if(P.shT<=0){P.shT=22-st.shrink*7;let best=null,bd=1e9;for(const r of live){const d=near(r);if(d<bd){bd=d;best=r}}if(best){best.slow=Math.max(best.slow,5);best.shrunk=5;P.fx.push({t:0,txt:'Shrunk!',e:best})}}}
      if(st.blizzard&&live.length){P.bzT=(P.bzT??(30-st.blizzard*10))-dt;if(P.bzT<=0){P.bzT=30-st.blizzard*10;P.blizFx=2;for(const r of live)r.slow=Math.max(r.slow,3);const c=live.filter(r=>r.frozen<=0);if(c.length){const r=c[Math.random()*c.length|0];r.zap=false;r.frozen=2;P.fx.push({t:0,txt:'Blizzard!',e:r})}}}
      if(st.nap&&live.length){P.npT=(P.npT??(14-st.nap*4))-dt;if(P.npT<=0){P.npT=14-st.nap*4;const c=live.filter(r=>r.frozen<=0);if(c.length){const r=c[Math.random()*c.length|0];r.zap=true;r.frozen=1.5;r.nap=1.5;P.fx.push({t:0,txt:'Zzz...',e:r})}}}
      if(st.vortex&&live.length){P.vxT=(P.vxT??(28-st.vortex*8))-dt;if(P.vxT<=0){P.vxT=28-st.vortex*8;P.vortexFx=1.5;for(const r of live){r.zap=false;r.frozen=Math.max(r.frozen,1.5);r.ink=Math.max(r.ink,1.5);P.fx.push({t:0,txt:'Vortex!',e:r})}}}
      if(st.quicksand&&live.length){P.qsT=(P.qsT??(16-st.quicksand*4))-dt;if(P.qsT<=0){P.qsT=16-st.quicksand*4;const r=live[Math.random()*live.length|0];r.slow=Math.max(r.slow,4);r.sand=4;P.fx.push({t:0,txt:'Quicksand!',e:r})}}
      if(st.stink&&live.length){P.skT=(P.skT??(12-st.stink*3))-dt;if(P.skT<=0){P.skT=12-st.stink*3;P.stinkFx={x:mp.x,y:mp.y,t:1.2};for(const r of live)if(near(r)<110){r.slow=Math.max(r.slow,2);r.ink=Math.max(r.ink,1.5);P.fx.push({t:0,txt:'Phew!',e:r})}}}
      for(const r of live){if(r.sand>0)r.sand-=dt}
      for(const r of live){if(r.shrunk>0)r.shrunk-=dt;if(r.nap>0)r.nap-=dt}
      for(const r of live)if(r.anchor>0)r.anchor=Math.max(0,r.anchor-dt);
      for(const r of live)if(r.bubble>0)r.bubble=Math.max(0,r.bubble-dt);
      rivals.forEach((r,i)=>{if(P.cpuIce[i]>0&&!r.out&&r.frozen<=0&&me.frozen<=0&&P.t>6&&(!o.cpuWants||o.cpuWants(r))&&Math.random()<dt*.06){P.cpuIce[i]--;fire(r,me)}});
    }
    for(const s of P.shots){s.t+=dt;const tp=pos(s.tgt),dx=tp.x-s.x,dy=tp.y-14-s.y,d=Math.hypot(dx,dy),v=(s.from===me?460:300)*dt;
      if(d<=v+6||s.t>4){s.done=true;
        if(s.tgt===me&&st.melt&&!s.melted&&Math.random()<.3*st.melt){s.melted=true;P.fx.push({t:0,txt:'Melted!',e:me});continue}
        if(s.tgt===me&&st.decoy&&!s.decoyed&&Math.random()<.3*st.decoy){s.decoyed=true;s.done=true;P.fx.push({t:0,txt:'Fooled! Hit the decoy',e:me});continue}
        if(s.tgt===me&&P.shield>0){P.shield--;P.fx.push({t:0,txt:st.reflect?'Bounced back!':'Blocked!',e:me});if(st.reflect&&!s.from.out){const mp=pos(me);P.shots.push({x:mp.x,y:mp.y-14,from:me,tgt:s.from,t:0})}}
        else if(!s.tgt.out){if(s.tgt===me&&st.revenge&&!s.from.out&&Math.random()<.5*st.revenge){const mp2=pos(me);P.shots.push({x:mp2.x,y:mp2.y-14,from:me,tgt:s.from,t:0,auto:true});P.fx.push({t:0,txt:'Revenge!',e:me})}s.tgt.zap=false;s.tgt.frozen=s.tgt===me?ME_FREEZE:s.auto?4:FREEZE;if(s.tgt===me&&st.clover&&Math.random()<.25*st.clover){me.frozen=0;P.fx.push({t:0,txt:'Lucky break!',e:me})}else P.fx.push({t:0,txt:'Frozen!',e:s.tgt});o.onFreeze&&o.onFreeze(s.tgt)}}
      else{s.x+=dx/d*v;s.y+=dy/d*v}}
    for(const b of P.bees){b.t+=dt;const tp=pos(b.tgt),dx=tp.x-b.x,dy=tp.y-20-b.y,d=Math.hypot(dx,dy);if(d<10||b.t>5||b.tgt.out){b.done=true;if(!b.tgt.out&&b.t<=5){if(b.crab){if(b.tgt.frozen<=0){b.tgt.zap=false;b.tgt.frozen=1;P.fx.push({t:0,txt:'Pinch!',e:b.tgt})}}else{b.tgt.slow=Math.max(b.tgt.slow,3);b.tgt.ink=Math.max(b.tgt.ink,1);P.fx.push({t:0,txt:'Buzz!',e:b.tgt})}}}else{b.x+=dx/d*170*dt;b.y+=dy/d*170*dt}}
    P.bees=P.bees.filter(b=>!b.done);P.mud=P.mud.filter(g=>(g.t+=dt)<8);if(P.bolt>0)P.bolt-=dt;if(P.blizFx>0)P.blizFx-=dt;if(P.vortexFx>0)P.vortexFx-=dt;if(P.stinkFx&&(P.stinkFx.t-=dt)<=0)P.stinkFx=null;if(P.fogFx>0)P.fogFx-=dt;
    if(P.waveFx>0)P.waveFx-=dt;if(P.sandFx>0)P.sandFx-=dt;P.shots=P.shots.filter(s=>!s.done);P.goo=P.goo.filter(g=>(g.t+=dt)<3);P.peels=P.peels.filter(g=>!g.used&&(g.t+=dt)<9);
  };
  P.draw=ctx=>{
    const tt=performance.now()/1000;
    for(const g of P.mud){ctx.fillStyle=`rgba(107,74,54,${.55*Math.min(1,(8-g.t)/2)})`;ctx.beginPath();ctx.ellipse(g.x,g.y,14,5,0,0,7);ctx.fill()}
    if(P.bolt>0)for(const r of rivals){if(r.out)continue;const p=pos(r);ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x+6,p.y-200);for(let i=1;i<6;i++)ctx.lineTo(p.x+(i%2?-8:8),p.y-200+i*34);ctx.stroke()}
    if(P.vortexFx>0){ctx.strokeStyle=`rgba(127,211,198,${.5*Math.min(1,P.vortexFx)})`;ctx.lineWidth=3;for(const r of rivals){if(r.out)continue;const p=pos(r);ctx.beginPath();for(let a=0;a<14;a+=.3)ctx.lineTo(p.x+Math.cos(a+tt*8)*a*1.8,p.y-14+Math.sin(a+tt*8)*a*1.2);ctx.stroke()}}
    if(P.stinkFx){const s=P.stinkFx,k=1-s.t/1.2;ctx.fillStyle=`rgba(127,180,80,${.35*(1-k)})`;ctx.beginPath();ctx.arc(s.x,s.y-14,20+k*90,0,7);ctx.fill()}
    if(P.blizFx>0){ctx.fillStyle=`rgba(240,248,255,${.25*Math.min(1,P.blizFx)})`;ctx.fillRect(0,0,A.W,4000);ctx.fillStyle='#fff';for(let i=0;i<60;i++)ctx.fillRect((i*47+tt*90)%A.W,(i*83+tt*160)%900,2.5,2.5)}
    if(P.fogFx>0){ctx.fillStyle=`rgba(230,236,240,${.35*Math.min(1,P.fogFx)})`;ctx.fillRect(0,0,A.W,4000)}
    for(const b of P.bees)if(b.crab){const w=Math.sin(tt*20)*2;ctx.fillStyle='#d9563c';ctx.beginPath();ctx.ellipse(b.x,b.y,6,4,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(b.x-7,b.y-3+w,2.4,0,7);ctx.arc(b.x+7,b.y-3-w,2.4,0,7);ctx.fill()}else for(let i=0;i<5;i++){const a=tt*12+i*1.3;ctx.fillStyle=i%2?'#14303a':'#ffc93c';ctx.beginPath();ctx.arc(b.x+Math.cos(a)*6,b.y+Math.sin(a*1.3)*5,2,0,7);ctx.fill()}
    if(P.sandFx>0){ctx.fillStyle=`rgba(233,207,152,${.3*Math.min(1,P.sandFx)})`;ctx.fillRect(0,0,A.W,4000);ctx.fillStyle='#c9a76a';for(let i=0;i<40;i++)ctx.fillRect((i*53+tt*400)%A.W,(i*97)%800,6,1.5)}
    if(P.waveFx>0){const k=1-P.waveFx;ctx.fillStyle=`rgba(191,233,238,${.35*P.waveFx})`;ctx.fillRect(0,0,A.W*k,4000)}
    for(const g of P.peels){ctx.fillStyle='#ffd23c';ctx.beginPath();ctx.ellipse(g.x,g.y,7,3,.3,0,7);ctx.fill();ctx.fillStyle='#8a6247';ctx.fillRect(g.x+5,g.y-3,2,2)}
    for(const g of P.goo){ctx.fillStyle=`rgba(127,211,108,${.45*(1-g.t/3)})`;ctx.beginPath();ctx.ellipse(g.x,g.y,10,4,0,0,7);ctx.fill()}
    if(P.auraR&&!me.out){const p=pos(me);ctx.strokeStyle=`rgba(191,233,238,${.35+.15*Math.sin(tt*3)})`;ctx.lineWidth=2;ctx.setLineDash([4,5]);ctx.beginPath();ctx.ellipse(p.x,p.y-8,P.auraR,P.auraR*.75,0,0,7);ctx.stroke();ctx.setLineDash([])}
    for(const e of all){if(e.out&&!e.frozen)continue;const p=pos(e);
      if(e.frozen>0&&e.zap){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;for(let i=0;i<3;i++){const a=tt*20+i*2.1;ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*14,p.y-40);ctx.lineTo(p.x+Math.cos(a)*6,p.y-28);ctx.lineTo(p.x+Math.cos(a+1)*12,p.y-24);ctx.lineTo(p.x+Math.cos(a+1)*4,p.y-10);ctx.stroke()}}
      else if(e.frozen>0){ctx.fillStyle='#bfe9eeaa';ctx.strokeStyle='#ffffffcc';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(p.x-15,p.y-34,30,36,5);ctx.fill();ctx.stroke();
        ctx.fillStyle='#ffffff99';ctx.fillRect(p.x-11,p.y-30,4,12);ctx.fillRect(p.x-5,p.y-30,2,6);
        ctx.fillStyle='#0e2f3a';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(Math.ceil(e.frozen)+'s',p.x,p.y-38)}
      if(e.slow>0){const cy=p.y-50;ctx.fillStyle='#5a6478';for(const [dx,r] of [[-7,6],[0,8],[8,6]]){ctx.beginPath();ctx.arc(p.x+dx,cy,r,0,7);ctx.fill()}
        ctx.fillStyle='#9ad0f0';for(let i=0;i<4;i++){const yy=(tt*60+i*9)%20;ctx.fillRect(p.x-9+i*6,cy+6+yy,1.5,4)}}
      if(e.ink>0){ctx.fillStyle='#2b2140cc';for(const [dx,dy,r] of [[-6,-22,5],[5,-18,6],[0,-28,4],[8,-28,3]]){ctx.beginPath();ctx.arc(p.x+dx,p.y+dy,r,0,7);ctx.fill()}
        ctx.fillStyle='#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('?',p.x+Math.sin(tt*6)*6,p.y-40)}
      if(e.sand>0){ctx.fillStyle='#e9cf98cc';ctx.beginPath();ctx.ellipse(p.x,p.y,18,6,0,0,7);ctx.fill();ctx.fillStyle='#c9a76a';for(let i=0;i<5;i++)ctx.fillRect(p.x-12+i*6,p.y-2+Math.sin(tt*6+i)*1.5,2,2)}
      if(e.shrunk>0){ctx.strokeStyle='#c79bf0';ctx.lineWidth=1.5;ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(p.x,p.y-14,22,0,7);ctx.stroke();ctx.setLineDash([])}
      if(e.anchor>0){ctx.strokeStyle='#33415c';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(p.x,p.y-58);ctx.lineTo(p.x,p.y-44);ctx.moveTo(p.x-6,p.y-52);ctx.lineTo(p.x+6,p.y-52);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y-49,6,.3,Math.PI-.3);ctx.stroke()}
      if(e.bubble>0){ctx.strokeStyle='#bfe9eecc';ctx.fillStyle='#bfe9ee33';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y-14,20,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff9';ctx.beginPath();ctx.arc(p.x-7,p.y-22,3,0,7);ctx.fill()}
      if(e.turbo>0){ctx.fillStyle='#ffc93c88';for(let i=0;i<3;i++)ctx.fillRect(p.x-24-i*7,p.y-20+i*6,10,2)}
      if(e===me&&P.shield>0&&e.frozen<=0){ctx.strokeStyle=`rgba(154,208,240,${.35+.15*Math.sin(tt*4)})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y-13,17,20,0,0,7);ctx.stroke()}}
    for(const s of P.shots){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.t*12);ctx.fillStyle=s.from===me?'#bfe9ee':'#9ad0f0';
      ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3,r=i%2?3:7;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();ctx.restore()}
    ctx.font='400 16px "Lilita One",sans-serif';ctx.textAlign='center';
    for(const f of P.fx){const p=pos(f.e);ctx.globalAlpha=1-f.t/1.2;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(f.txt,p.x,p.y-56-f.t*20);ctx.fillStyle='#bfe9ee';ctx.fillText(f.txt,p.x,p.y-56-f.t*20)}ctx.globalAlpha=1;
  };
  // Small screen-space bar listing charges left; call outside the world transform.
  P.drawBar=(ctx,x,y)=>{if(P.flash>0){P.flash-=1/60;ctx.fillStyle='#fff6d055';ctx.fillRect(0,0,A.W,4000)}
    const items=[['Ice',P.ice,'#bfe9ee'],['Storm',P.storm,'#9aa8bd'],['Turbo',P.turbo,'#ffc93c'],['Zap',P.zap,'#ffe48a'],['Mega',P.mega,'#bfe9ee'],['Ink',P.ink,'#b9a6e0'],['Whirl',P.whirl,'#7fd3c6'],['Shield',P.shield,'#9ad0f0']].filter(i=>st[i[0].toLowerCase()]>0||i[0]==='Shield'&&i[1]>0);
    if(!items.length)return;ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';let xx=x;
    for(const [n,c,col] of items){const txt=n+' '+c,w=ctx.measureText(txt).width+14;ctx.fillStyle='#0e2f3aa8';ctx.beginPath();ctx.roundRect(xx,y,w,18,9);ctx.fill();
      ctx.fillStyle=c>0?col:'#ffffff55';ctx.fillText(txt,xx+7,y+13);xx+=w+4}};
  // automatic helpers: power-ups that work for you by themselves
  if(st.armor&&!env.two)P.shield+=st.armor;
  const _up=P.update,_dr=P.draw,BTN=['ice','storm','turbo','zap','mega','ink','whirl'];me.star=0;
  P.update=(dt,active)=>{const wasF=me.frozen>0;_up(dt,active);if(!active||env.two||me.out)return;
    const tick=(k,every)=>{P[k]=(P[k]??every)-dt;if(P[k]<=0){P[k]=every;return true}return false};
    if(st.boost&&tick('hbT',[16,11,7][st.boost-1]||7)&&me.frozen<=0){me.turbo=Math.max(me.turbo,3);P.fx.push({t:0,txt:'Turbo burst!',e:me})}
    if(st.star&&tick('hsT',st.star>1?16:24)){me.star=3;P.fx.push({t:0,txt:'Star power!',e:me})}
    if(st.refill&&tick('hrT',st.refill>1?14:22)){const own=BTN.filter(k=>st[k]>0);if(own.length){const k=own[Math.random()*own.length|0];P[k]++;P.fx.push({t:0,txt:'+1 '+k[0].toUpperCase()+k.slice(1),e:me})}}
    if(st.cleanse&&tick('hcT',st.cleanse>1?3:6)&&(me.slow>0||me.ink>0)){me.slow=0;me.ink=0;P.fx.push({t:0,txt:'Washed clean!',e:me})}
    if(st.wind&&wasF&&me.frozen<=0){me.turbo=Math.max(me.turbo,2*st.wind);P.fx.push({t:0,txt:'Second wind!',e:me})}
    if(st.comet&&tick('hmT',st.comet>1?20:30)){A.S.gold+=5;A.save();P.fx.push({t:0,txt:'Comet! +5 gold',e:me})}
    const live=rivals.filter(r=>!r.out);
    if(st.pepper&&tick('hpT',st.pepper>1?8:12)&&live.length){const r=live[Math.random()*live.length|0];r.ink=Math.max(r.ink,2);P.fx.push({t:0,txt:'Achoo!',e:r})}
    if(st.hail&&tick('hhT',st.hail>1?12:18)&&live.length){for(const r of live)r.slow=Math.max(r.slow,2);const r=live[Math.random()*live.length|0];r.frozen=Math.max(r.frozen,1.5);P.flash=.15;P.fx.push({t:0,txt:'Hailstorm!',e:me})}
    if(st.mine){P.mines=P.mines||[];if(tick('hmnT',st.mine>1?7:10)){const p=pos(me);if(p)P.mines.push({x:p.x,y:p.y,t:0})}
      for(const m of P.mines){m.t+=dt;if(m.t<.6)continue;for(const r of live){const rp=pos(r);if(!m.gone&&rp&&Math.hypot(rp.x-m.x,rp.y-m.y)<18){m.gone=1;r.frozen=Math.max(r.frozen,2);P.fx.push({t:0,txt:'Puffed!',e:r})}}}
      P.mines=P.mines.filter(m=>!m.gone&&m.t<9)}
    if(st.calm&&me.ink>0)me.ink=Math.max(0,me.ink-dt*st.calm);
    if(st.warp&&tick('hwT',st.warp>1?18:25)){for(const r of live)r.slow=Math.max(r.slow,3);me.turbo=Math.max(me.turbo,3);P.fx.push({t:0,txt:'Time warp!',e:me})}
    P.rkCd=(P.rkCd||0)-dt;if(st.rocket&&me.slow>0&&P.rkCd<=0){me.slow=0;me.turbo=Math.max(me.turbo,2);P.rkCd=st.rocket>1?6:8;P.fx.push({t:0,txt:'Rocket boots!',e:me})}
    if(st.jellysting&&tick('hjT',st.jellysting>1?7:11)&&live.length){const r=live[Math.random()*live.length|0];r.frozen=Math.max(r.frozen,1);P.fx.push({t:0,txt:'Zzzap! Stung!',e:r})}
    if(st.bubtrap&&tick('hbbT',st.bubtrap>1?14:20)&&live.length){const r=P.leader?P.leader(live):live[Math.random()*live.length|0];r.frozen=Math.max(r.frozen,2.5);r.bubT=2.5;P.fx.push({t:0,txt:'Bubble trap!',e:r})}
    if(st.confetti&&tick('hcfT',st.confetti>1?14:20)&&live.length){for(const r of live)r.ink=Math.max(r.ink,1);P.flash=.1;P.fx.push({t:0,txt:'Confetti!',e:me})}
    for(const r of rivals)if(r.bubT>0)r.bubT-=dt;
    if(st.piggy&&tick('hpgT',20)){A.S.gold+=3*st.piggy;A.save();P.fx.push({t:0,txt:'Piggy bank +'+3*st.piggy,e:me})}
    P.gdCd=(P.gdCd||0)-dt;if(st.guard&&me.frozen>0&&P.gdCd<=0){me.frozen=0;P.gdCd=st.guard>1?10:16;P.fx.push({t:0,txt:'Turtle to the rescue!',e:me})}
    if(st.meteor&&tick('hmeT',st.meteor>1?12:18)&&live.length){for(const r of live)r.frozen=Math.max(r.frozen,1);P.flash=.15;P.fx.push({t:0,txt:'Meteor shower!',e:me})}
    if(st.dizzy&&tick('hdzT',st.dizzy>1?10:15)&&live.length){const r=P.leader?P.leader(live):live[Math.random()*live.length|0];r.ink=Math.max(r.ink,2.5);P.fx.push({t:0,txt:'Dizzy!',e:r})}
    P.phCd=(P.phCd||0)-dt;if(st.phoenix&&me.frozen>0&&P.phCd<=0){me.frozen=0;me.turbo=Math.max(me.turbo,2);P.phCd=st.phoenix>1?12:20;P.fx.push({t:0,txt:'Phoenix feather!',e:me})}
    if(st.jackpot&&tick('hjpT',30)&&Math.random()<(st.jackpot>1?.5:.34)){A.S.gold+=12;A.save();P.fx.push({t:0,txt:'Jackpot! +12 gold',e:me})}
    if(st.ghoststep&&tick('hghT',st.ghoststep>1?18:26)){me.ghost=4;P.fx.push({t:0,txt:'Ghost step!',e:me})}
    if(me.ghost>0){me.ghost-=dt;me.frozen=0;me.slow=0;me.ink=0}
    if(me.star>0){me.star-=dt;me.frozen=0;me.slow=0;me.ink=0;me.turbo=Math.max(me.turbo,.1)}};
  P.draw=ctx=>{_dr(ctx);for(const r of [...rivals,me]){const bb=r===me?(me.ghost>0):(r.bubT>0);if(!bb)continue;const p=pos(r);if(!p)continue;ctx.strokeStyle=r===me?'#d8e6f5aa':'#bfe9ee';ctx.fillStyle=r===me?'#d8e6f522':'#bfe9ee33';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y-14,20,0,7);ctx.fill();ctx.stroke()}for(const m of P.mines||[]){const r=7+Math.sin(m.t*6)*1.2;ctx.fillStyle='#f2a541';ctx.beginPath();ctx.arc(m.x,m.y-6,r,0,7);ctx.fill();ctx.strokeStyle='#a8432f';ctx.lineWidth=1.5;for(let i=0;i<8;i++){const a=i*.785;ctx.beginPath();ctx.moveTo(m.x+Math.cos(a)*r,m.y-6+Math.sin(a)*r);ctx.lineTo(m.x+Math.cos(a)*(r+4),m.y-6+Math.sin(a)*(r+4));ctx.stroke()}ctx.fillStyle='#111';ctx.fillRect(m.x-3,m.y-8,2,2);ctx.fillRect(m.x+1,m.y-8,2,2)}if(me.star>0&&!me.out){const p=pos(me),t=performance.now()/1000;ctx.save();ctx.globalAlpha=.35+.25*Math.sin(t*12);ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(p.x,p.y-14,24,0,7);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#fff';for(let i=0;i<5;i++){const a=t*4+i*1.256;ctx.fillRect(p.x+Math.cos(a)*22-2,p.y-14+Math.sin(a)*22-2,4,4)}ctx.restore()}};
  return P;
};
})();
