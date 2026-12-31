// Harbour Defenders: tower defense. Crabs, hermits and gulls march along the beach path to the lighthouse. Build and upgrade towers on the build spots.
(()=>{
const A=Arcade,W=A.W;
const BASE=[
  {id:'cannon',icon:'💣',name:'Cannon',cost:40,col:'#5a6a7a',range:86,rate:.7,dmg:3,desc:'Strong single shots'},
  {id:'ice',icon:'❄️',name:'Ice tower',cost:50,col:'#7fd3ff',range:76,rate:.55,dmg:1,slow:1.6,desc:'Slows enemies down'},
  {id:'cata',icon:'🥥',name:'Catapult',cost:70,col:'#b8862a',range:110,rate:1.5,dmg:3,splash:34,desc:'Hits a whole group'},
  {id:'water',icon:'💧',name:'Water',cost:60,col:'#2f8dff',range:84,rate:.8,dmg:2.6,push:26,desc:'Washes enemies back'},
  {id:'fire',icon:'🔥',name:'Fire',cost:75,col:'#ff6a2a',range:74,rate:.85,dmg:1.6,burn:2.6,splash:26,desc:'Sets a group on fire'},
  {id:'zap',icon:'⚡',name:'Lightning',cost:90,col:'#ffd21f',range:92,rate:.95,dmg:3.4,chain:3,desc:'Jumps between enemies'},
  {id:'laser',icon:'🔴',name:'Laser',cost:120,col:'#e0489a',range:120,rate:.12,dmg:1.1,beam:1,desc:'A beam that never stops'},
  {id:'mine',icon:'⛏️',name:'Gold mine',cost:60,col:'#d9a520',range:0,mine:20,desc:'Digs up gold every wave'},
  // These three beat healers. tox: poison damage a second (a poisoned enemy can't be healed). hunt: times the damage against healers, and it aims at them first. pulse: hits everyone in reach. hush: seconds a healer can't heal.
  {id:'poison',name:'Poison',icon:'☠️',cost:65,col:'#7ac143',range:82,rate:1.1,dmg:1,splash:32,tox:2,desc:'Poisoned enemies can not be healed'},
  {id:'harpoon',name:'Harpoon',icon:'🎯',cost:70,col:'#8fa3b0',range:118,rate:1.3,dmg:4,hunt:3,desc:'Aims at healers and hurts them 3 times as much'},
  {id:'horn',name:'Horn',icon:'📯',cost:80,col:'#e0a03a',range:76,rate:1.6,dmg:2.4,pulse:1,hush:3,desc:'Hits everyone near it, and healers stop healing'},
  // line: goes through everyone in a straight line. stun: seconds an enemy stands still. trap: how many traps it keeps on the road. loot: extra part of the gold when a hit enemy is beaten. boost: how much faster the towers in reach shoot.
  {id:'arrow',name:'Arrow',icon:'🏹',cost:55,col:'#a8733a',range:100,rate:1.05,dmg:3.6,line:1,desc:'Shoots through everyone in a line'},
  {id:'trap',name:'Trap',icon:'🪤',cost:60,col:'#8a5a3a',range:92,rate:1.7,dmg:8,splash:28,trap:3,desc:'Puts traps on the road that go boom'},
  {id:'bubble',name:'Bubble',icon:'🫧',cost:65,col:'#5fd0e0',range:88,rate:.95,dmg:1.6,stun:1.3,desc:'Traps an enemy in a bubble'},
  {id:'magnet',name:'Magnet',icon:'🧲',cost:80,col:'#d8402f',range:90,rate:.7,dmg:2.4,loot:.5,desc:'Enemies it hits drop more gold'},
  {id:'radio',name:'Radio',icon:'📻',cost:95,col:'#4f8f86',range:125,rate:1,dmg:0,boost:.25,desc:'Towers near it shoot faster'},
  {id:'rocket',name:'Rocket',icon:'🚀',cost:130,col:'#c9d3dc',range:150,rate:2.4,dmg:9,splash:46,desc:'Big booms from very far away'},
  // Special cannons: you buy them once in the arcade's Shop (js/cannons.js). shop: that price in arcade gold.
  // sticky: slows much more than ice does. lucky: every hit does 1 to this many times the damage. sees: also shoots enemies under palm leaves.
  {id:'honey',name:'Honey',icon:'🍯',shop:150,cost:60,col:'#d98a1a',range:90,rate:1.2,dmg:1.8,splash:34,slow:2.4,sticky:1,desc:'Sticky honey makes a group very slow'},
  {id:'dice',name:'Dice',icon:'🎲',shop:250,cost:70,col:'#e8505a',range:94,rate:.8,dmg:1.3,lucky:6,desc:'Rolls a dice for every shot, and a 6 hits 6 times as hard'},
  {id:'tornado',name:'Tornado',icon:'🌪️',shop:400,cost:95,col:'#8fa8b8',range:86,rate:1.7,dmg:3,pulse:1,push:24,desc:'Blows everyone near it back'},
  {id:'ghost',name:'Ghost',icon:'👻',shop:600,cost:100,col:'#8a78d0',range:125,rate:.8,dmg:5,pierce:1,sees:1,desc:'Shoots through armour and sees enemies under the leaves'},
  {id:'dragon',name:'Dragon',icon:'🐉',shop:1000,cost:140,col:'#3a9a4a',range:112,rate:1.1,dmg:5.5,line:1,burn:4,pierce:1,desc:'Breathes fire through a whole line'},
  // These help on short roads like Crystal Cave. gem: times the damage on a crystal (other towers: TWIST.gem). wall: health of the wall it builds on the road. home: how far back an enemy is sent. pic: drawn with its picture.
  {id:'crystal',name:'Crystal',icon:'💠',cost:70,col:'#3aa8d8',range:96,rate:.75,dmg:3.1,pierce:1,gem:3,pic:1,desc:'Goes through armour, and hits 3 times as hard on a crystal'},
  {id:'wall',name:'Wall',icon:'🧱',cost:65,col:'#b0603a',range:80,rate:6,dmg:0,wall:12,pic:1,desc:'Builds a wall on the road. Enemies must break it, but gulls fly over'},
  {id:'wand',name:'Magic wand',icon:'🪄',cost:85,col:'#6a4ac0',range:92,rate:2.6,dmg:2,home:140,pic:1,desc:'Sends an enemy a long way back'},
  // These help when there is more than one road, like on Pirate Island. roads: shoots at one enemy from every road. far: reaches the whole level. multi: enemies it hits at once.
  {id:'ship',name:'Pirate ship',icon:'⛵',cost:75,col:'#2a6a8a',range:115,rate:.75,dmg:3.2,roads:1,pic:1,desc:'Shoots at every road at the same time'},
  {id:'parrot',name:'Parrot',icon:'🦜',cost:80,col:'#e8c23a',range:600,far:1,rate:.9,dmg:4,pic:1,desc:'Flies to any enemy in the whole level'},
  {id:'octo',name:'Octopus',icon:'🐙',shop:500,cost:110,col:'#c85a9a',range:105,rate:.9,dmg:4.2,multi:4,desc:'Slaps 4 enemies at once, on any road'},
  // More for Pirate Island. roll: a barrel that rolls back up the road and hits everyone on it. curse: a hit enemy takes this many times the damage from everything. view: how much farther the towers in reach can shoot. bite: extra damage, as a part of the HP the enemy has left. peel: its traps are banana peels.
  {id:'barrel',name:'Barrel',icon:'🛢️',cost:85,col:'#9a6a3a',range:105,rate:2.1,dmg:10,roll:1,pic:1,desc:'Rolls a barrel up the road, right through everyone'},
  {id:'swords',name:'Swords',icon:'⚔️',cost:70,col:'#7a8a9a',range:72,rate:.85,dmg:7,pulse:1,pic:1,desc:'Hits everyone very close to it, on all roads'},
  {id:'net',name:'Fishing net',icon:'🕸️',cost:80,col:'#4a8a8a',range:105,rate:1.8,dmg:6.5,splash:36,stun:1.1,roads:1,pic:1,desc:'Catches a group on every road'},
  {id:'curse',name:'Curse',icon:'💀',cost:85,col:'#5a4a6a',range:112,rate:1,dmg:3,roads:1,curse:1.6,pic:1,desc:'A cursed enemy gets hurt more by all your towers'},
  {id:'compass',name:'Compass',icon:'🧭',cost:80,col:'#b8a04a',range:125,rate:1,dmg:0,view:.2,pic:1,desc:'Towers near it can shoot farther'},
  {id:'banana',name:'Banana',icon:'🍌',cost:60,col:'#e8c83a',range:105,rate:1.1,dmg:8.5,splash:24,stun:.9,trap:5,peel:1,pic:1,desc:'Puts banana peels on the roads. Enemies slip on them'},
  {id:'shark',name:'Shark',icon:'🦈',shop:300,cost:100,col:'#5a8ab0',range:105,rate:.9,dmg:9,multi:3,bite:.12,desc:'Bites 3 enemies at once. The more HP an enemy has, the more it hurts'},
  {id:'tide',name:'Tidal wave',icon:'🌊',shop:700,cost:120,col:'#2a7ad0',range:600,far:1,rate:5,dmg:7,pulse:1,push:50,desc:'Washes back everyone in the whole level'}];
// S.cannons: the ids of the special cannons this player bought
const HALF=28,isOn=i=>i<HALF?A.optOn('defTw',i):A.optOn('defTw2',i-HALF);
const owned=T=>!T.shop||(A.S.cannons||[]).includes(T.id);
// Two different towers can merge into one of these (of: the two ids). spell: freezes the healing of healers (for hush seconds) and doesn't slow or stop them; everyone else is slowed. stun: seconds an enemy stands still. pierce: goes through armour.
const MIX=[
  {id:'rock',name:'Rock',icon:'🪨',of:['water','fire'],col:'#8d8378',range:96,rate:1.4,dmg:8,splash:36,stun:.5,desc:'Boulders that stop enemies for a moment'},
  {id:'storm',name:'Storm',icon:'⛈️',of:['water','zap'],col:'#4a63c8',range:96,rate:.95,dmg:4.6,chain:4,push:12,desc:'Lightning that washes enemies back'},
  {id:'hail',name:'Hail',icon:'🌨️',of:['ice','water'],col:'#5fa8d8',range:86,rate:.8,dmg:2.6,splash:34,slow:2,spell:1,hush:2.5,desc:'Slows a whole group. Healers keep walking, but their healing spell freezes'},
  {id:'steam',name:'Steam',icon:'♨️',of:['ice','fire'],col:'#c9b8b0',range:82,rate:.8,dmg:1.8,splash:42,slow:1.2,burn:3.6,desc:'A hot cloud that burns and slows'},
  {id:'meteor',name:'Meteor',icon:'☄️',of:['cata','fire'],col:'#c8452a',range:114,rate:1.5,dmg:6,splash:44,burn:4,desc:'Burning rocks for big groups'},
  {id:'mega',name:'Mega cannon',icon:'💥',of:['cannon','cata'],col:'#3c4650',range:112,rate:1,dmg:7,splash:30,desc:'Cannonballs that explode'},
  {id:'thunder',name:'Thunder gun',icon:'🌩️',of:['cannon','zap'],col:'#b89a1a',range:100,rate:.8,dmg:6.2,chain:2,desc:'Big sparks that go through armour'},
  {id:'frost',name:'Frost ray',icon:'🧊',of:['ice','laser'],col:'#4cc7e8',range:114,rate:.12,dmg:1.5,slow:.6,spell:1,hush:2.5,beam:1,desc:'A freezing beam. Healers keep walking, but their healing spell freezes'},
  {id:'sun',name:'Sun ray',icon:'☀️',of:['fire','laser'],col:'#f0a020',range:118,rate:.12,dmg:1.6,burn:3.4,beam:1,desc:'A beam that sets enemies on fire'},
  {id:'plasma',name:'Plasma',icon:'🔮',of:['zap','laser'],col:'#9a4ae0',range:116,rate:.12,dmg:1.05,chain:3,beam:1,desc:'A beam that jumps between enemies'},
  {id:'acid',name:'Acid rain',icon:'🌧️',of:['poison','water'],col:'#5f9e3a',range:92,rate:.9,dmg:2.4,splash:44,tox:3,push:16,desc:'Poisons a whole group and washes it back'},
  {id:'gas',name:'Toxic fire',icon:'☣️',of:['poison','fire'],col:'#a8b820',range:88,rate:.95,dmg:2.4,splash:42,tox:2.6,burn:2.8,desc:'Burns and poisons at the same time'},
  {id:'venom',name:'Venom spear',icon:'🐍',of:['poison','harpoon'],col:'#3f8f5a',range:128,rate:1.1,dmg:6,hunt:3,tox:4,desc:'Poisons healers from far away'},
  {id:'sniper',name:'Sniper',icon:'🔭',of:['harpoon','cannon'],col:'#4a5a50',range:165,rate:1.5,dmg:12,hunt:2.5,desc:'Hits healers very hard from very far'},
  {id:'spear',name:'Storm spear',icon:'🔱',of:['harpoon','zap'],col:'#3a7ad0',range:118,rate:1,dmg:5,chain:3,hunt:2.5,desc:'Lightning that looks for healers'},
  {id:'drum',name:'Thunder drum',icon:'🥁',of:['horn','zap'],col:'#c07a1a',range:90,rate:1.3,dmg:5,pulse:1,hush:3,pierce:1,desc:'Booms through armour, and healers stop healing'},
  {id:'chill',name:'Ice horn',icon:'🎐',of:['horn','ice'],col:'#7fc4d8',range:86,rate:1.2,dmg:2.2,pulse:1,hush:3,slow:1.6,spell:1,desc:'Slows everyone near it. Healers keep walking, but their healing spell freezes'},
  {id:'quake',name:'Quake',icon:'🌋',of:['horn','cata'],col:'#9a5a3a',range:86,rate:1.8,dmg:5,pulse:1,hush:2.4,stun:.45,desc:'Shakes everyone near it to a stop'},
  {id:'flame',name:'Fire arrow',icon:'🎇',of:['arrow','fire'],col:'#d8602a',range:108,rate:1,dmg:4.4,line:1,burn:3.6,desc:'Sets a whole line on fire'},
  {id:'snow',name:'Snowball',icon:'⛄',of:['bubble','ice'],col:'#9fd4ea',range:92,rate:1.3,dmg:4,splash:36,slow:2,stun:.8,spell:1,hush:2.5,desc:'Freezes a group. Healers keep walking, but their healing spell freezes'},
  {id:'whirl',name:'Whirlpool',icon:'🌀',of:['bubble','water'],col:'#2f9ac8',range:86,rate:1.5,dmg:5,pulse:1,stun:.4,push:16,desc:'Spins everyone near it around and washes them back'},
  {id:'mush',name:'Poison trap',icon:'🍄',of:['trap','poison'],col:'#7a9a3a',range:98,rate:1.5,dmg:8,splash:36,trap:4,tox:3.4,desc:'Traps that poison a group'},
  {id:'bomb',name:'Bomb trap',icon:'🧨',of:['trap','cata'],col:'#a83a2a',range:108,rate:1.6,dmg:14,splash:44,trap:4,desc:'Traps with a very big boom'},
  {id:'gem',name:'Diamond ray',icon:'💎',of:['magnet','laser'],col:'#5ab8e8',range:118,rate:.12,dmg:1.45,beam:1,loot:.7,desc:'A beam that makes enemies drop more gold'},
  {id:'hook',name:'Treasure hook',icon:'🪝',of:['magnet','harpoon'],col:'#c79a2a',range:125,rate:1,dmg:6.4,hunt:2.5,loot:.7,desc:'Goes for healers and takes their gold'},
  {id:'band',name:'Rock band',icon:'🎸',of:['radio','horn'],col:'#b0408a',range:125,rate:1.4,dmg:3.2,pulse:1,hush:3,boost:.3,desc:'Loud music hurts enemies, and towers near it shoot faster'},
  {id:'captain',name:'Captain',icon:'⚓',of:['radio','cannon'],col:'#2f4a7a',range:125,rate:.7,dmg:5.4,boost:.3,desc:'Shoots, and towers near it shoot faster'},
  {id:'boom',name:'Firework',icon:'🎆',of:['rocket','cannon'],col:'#7a3ac0',range:160,rate:1.7,dmg:11,splash:54,desc:'Giant booms that reach almost everywhere'},
  {id:'bee',name:'Bee trap',icon:'🐝',of:['honey','trap'],col:'#e0b020',range:102,rate:1.5,dmg:9,splash:38,trap:4,slow:3,sticky:1,desc:'Sticky traps full of angry bees'},
  {id:'jackpot',name:'Jackpot',icon:'🎰',of:['dice','magnet'],col:'#c02a5a',range:100,rate:.7,dmg:2,lucky:6,loot:1,desc:'Lucky shots, and enemies drop twice the gold'},
  {id:'blizzard',name:'Blizzard',icon:'🌬️',of:['tornado','ice'],col:'#6fb8dc',range:96,rate:1.5,dmg:4,pulse:1,push:26,slow:2,desc:'An icy wind that blows everyone back and slows them'},
  {id:'pumpkin',name:'Pumpkin',icon:'🎃',of:['ghost','bubble'],col:'#e07a1a',range:118,rate:1.1,dmg:6,splash:34,stun:.8,pierce:1,sees:1,desc:'Scares a group so much that they stop'},
  {id:'space',name:'Space dragon',icon:'🐲',of:['dragon','rocket'],col:'#5a3ac8',range:155,rate:1.2,dmg:10,line:1,burn:7,pierce:1,desc:'Star fire through a whole line, from very far'},
  {id:'prism',name:'Prism',icon:'🌈',of:['crystal','laser'],col:'#d8e8ff',range:114,rate:.12,dmg:1.1,beam:1,chain:3,pierce:1,gem:3,desc:'A rainbow beam that jumps, and hits 3 times as hard on a crystal'},
  {id:'fort',name:'Fort',icon:'🏯',of:['wall','arrow'],col:'#a08050',range:108,rate:.95,dmg:5,line:1,wall:20,desc:'Builds walls and shoots arrows through a whole line'},
  {id:'clock',name:'Time machine',icon:'⏰',of:['wand','radio'],col:'#4aa89a',range:125,rate:2,dmg:6,home:170,boost:.3,desc:'Sends enemies back in time, and towers near it shoot faster'},
  {id:'battle',name:'Battleship',icon:'🚢',of:['ship','cannon'],col:'#4a6a80',range:128,rate:.8,dmg:6,roads:1,splash:30,desc:'Exploding cannonballs for every road at the same time'},
  {id:'bird',name:'Thunderbird',icon:'🦅',of:['parrot','zap'],col:'#6a5ad0',range:600,far:1,rate:1,dmg:6,chain:3,desc:'Strikes with lightning anywhere in the level'},
  {id:'squid',name:'Sea monster',icon:'🦑',of:['octo','water'],col:'#a83a6a',range:115,rate:.9,dmg:6.5,multi:6,push:22,desc:'Slaps 6 enemies at once and washes them back'},
  {id:'bowling',name:'Bowling',icon:'🎳',of:['barrel','ship'],col:'#c04a4a',range:115,rate:2,dmg:15,roll:1,roads:1,desc:'Rolls a ball up every road at the same time'},
  {id:'sfish',name:'Swordfish',icon:'🐟',of:['swords','harpoon'],col:'#4a7ab0',range:86,rate:.85,dmg:11,pulse:1,hunt:2.5,desc:'Hits everyone close to it, and healers much more'},
  {id:'jnet',name:'Sticky net',icon:'🕷️',of:['net','poison'],col:'#6a9a4a',range:112,rate:1.7,dmg:10,splash:42,stun:1.2,tox:3.4,roads:1,desc:'Catches a group on every road and poisons it'},
  {id:'eye',name:'Evil eye',icon:'🧿',of:['curse','laser'],col:'#2a4ac0',range:120,rate:.12,dmg:1.5,beam:1,curse:1.7,desc:'A beam that curses. Cursed enemies get hurt more by everything'},
  {id:'map',name:'Treasure map',icon:'🗺️',of:['compass','magnet'],col:'#d0b070',range:130,rate:.7,dmg:6.5,loot:.8,view:.25,desc:'More gold, and towers near it can shoot farther'},
  {id:'monkey',name:'Monkey',icon:'🐒',of:['banana','trap'],col:'#a8743a',range:115,rate:1,dmg:13,splash:32,stun:.9,trap:7,peel:1,desc:'Throws banana peels everywhere, and they go boom'},
  {id:'croc',name:'Crocodile',icon:'🐊',of:['shark','swords'],col:'#4a8a4a',range:90,rate:1.1,dmg:9,pulse:1,bite:.07,desc:'Bites everyone close to it'},
  {id:'tsunami',name:'Tsunami',icon:'🐳',of:['tide','bubble'],col:'#2a5ab0',range:600,far:1,rate:4.5,dmg:13,pulse:1,push:55,stun:.5,desc:'A giant wave that washes back and stops the whole level'}];
for(const m of MIX)m.cost=m.of.reduce((n,id)=>n+BASE.find(t=>t.id===id).cost,0);// only for upgrade prices: you can't buy these
const TW=[...BASE,...MIX],BONUS=1.2;
// Merging again: two merged towers make a double, two doubles a triple, and then it stops (MAXTIER). Such a tower has the weapons (arms) of everything in it, and each does BONUS times more damage for every extra merge.
// They are made when they are needed and get the numbers -2, -3, ... K finds any tower by its number, tier says how many times it was merged.
const COMBO=[],TIERS=['','Merged','Double merged','Triple merged'],MAXTIER=TIERS.length-1,K=i=>i<-1?COMBO[-i-2]:TW[i],tier=i=>K(i).arms?K(i).tier:K(i).of?1:0;
function combo(a,b){const arms=[...(K(a).arms||[a]),...(K(b).arms||[b])].sort((p,q)=>p-q),id=arms.join();let n=COMBO.findIndex(c=>c.id===id);
  if(n<0){const L=arms.map(i=>TW[i]),t=tier(a)+1;n=COMBO.push({id,arms,tier:t,name:TIERS[t],icon:L[0].icon,icons:[...new Set(L.map(q=>q.icon))].slice(0,4).join(''),col:L[0].col,cost:L.reduce((m,q)=>m+q.cost,0),dmg:1,range:Math.max(...L.map(q=>q.range)),boost:Math.max(0,...L.map(q=>q.boost||0)),view:Math.max(0,...L.map(q=>q.view||0))})-1}return-n-2}
const mixOf=(a,b)=>{const t=tier(a);if(t>=MAXTIER)return-1;return t&&t===tier(b)?combo(a,b):TW.findIndex(t=>t.of&&a!==b&&t.of.includes(K(a).id)&&t.of.includes(K(b).id))};
// A merged tower gets the level in the middle of the two, rounded up
const mixLv=(a,b)=>Math.ceil((a+b)/2);
// The last two shop buttons are not towers
const HEART=TW.length,SELL=TW.length+1,TACT=TW.length+2,MERGE=TW.length+3,MORE=TW.length+4,SHOP=[...TW,{name:'+1 heart',icon:'❤️',col:'#e0344c'},{name:'Sell',icon:'💰',col:'#8a97a3'}],TBW=100,MBW=74,MAXLV=10,MAXHEARTS=20,TOPS=[10,9,8,7,6,5,4,3,2,1];
// Tactics: who a tower shoots at first. Each tower unlocks one more per level (up to level 6). by: higher goes first; a tie goes to the enemy that is furthest along.
const TAC=[
  {name:'First in line',icon:'🚩',lv:1,desc:'the enemy closest to the lighthouse',by:()=>0},
  {name:'Most HP',icon:'💪',lv:2,desc:'the enemy with the most HP',by:f=>f.hp},
  {name:'Least HP',icon:'🎯',lv:3,desc:'the enemy that is almost beaten',by:f=>-f.hp},
  {name:'Closest',icon:'📍',lv:4,desc:'the enemy closest to this tower',by:(f,s)=>-Math.hypot(f.x-s.x,f.y-s.y)},
  {name:'Fastest',icon:'💨',lv:5,desc:'gulls and other quick ones',by:f=>FOES[f.k].sp},
  {name:'Healers',icon:'💗',lv:6,desc:'jellyfish, before they heal the others',by:f=>FOES[f.k].heal?1:0}],TCOLS=3,HEALTAC=5;
const FOES={crab:{hp:6,sp:52,gold:3,col:'#d9563c',r:9},gull:{hp:4,sp:88,gold:3,col:'#f4f1e8',r:8,fly:1},hermit:{hp:20,sp:34,gold:8,col:'#c58b4a',r:11},boss:{hp:150,sp:24,gold:60,leak:5,col:'#8a2a3a',r:18},
  lob:{hp:13,sp:44,gold:6,col:'#3f6fb5',r:10,armor:.5},jelly:{hp:11,sp:42,gold:6,col:'#e58ad0',r:9,heal:.05}};
// leak: hearts it costs when it gets in (1 if not given). lob: its armour halves shots, but fire and lightning go straight through. jelly: heals the enemies around it.
const KINDS=['gull','hermit','boss','lob','jelly'];
// good: the towers that are extra useful there (they get a star in the shop).
// The levels. Roads and build spots are [x, y] parts of the beach (y 0 = top road, 1 = lighthouse road). Two roads = enemies come from both.
// hp: how tough the enemies are here. Twists: cover (parts of the road where towers can't see), ice (parts where enemies slide), rest (something stops a tower for a while), night (towers see less far, except next to a lamp: lit),
// spring (parts where enemies heal), sand (sandstorms: towers see less far for a while), power (build spots on a crystal), warp (enemies jump from the first point to the second), kings (every boss brings another one),
// fade (enemies turn invisible now and then), birds and armor (half of the crabs are gulls or lobsters), swarm (twice as many, but weak), giant (half as many, but strong), moon (pushes go farther).
const MAPS=[
  {name:'Sunny Beach',icon:'🏖️',hp:1,tip:'The first beach. Good luck!',bg:['#e8d29a','#d9bf82','#2f86b8'],road:['#c9a86a','#b8965a'],roads:[[[-.05,.044],[.78,.044],[.78,.38],[.2,.38],[.2,.72],[.8,.72],[.8,1],[.5,1]]],spots:[[.3,.19],[.6,.19],[.92,.46],[.5,.55],[.08,.594],[.35,.86],[.62,.86],[.07,.19]]},
  {name:'Palm Jungle',good:'trap,banana,ghost',icon:'🌴',hp:1,tip:'Towers can not see enemies under the palm leaves',bg:['#8fbf6a','#7aaa58','#2f8f7a'],road:['#b98f5a','#9a7444'],cover:[[.13,.21],[.44,.52],[.74,.81]],roads:[[[-.05,.04],[.2,.04],[.2,.62],[.5,.62],[.5,.06],[.82,.06],[.82,1],[.5,1]]],spots:[[.35,.16],[.35,.38],[.66,.26],[.66,.5],[.35,.78],[.66,.76],[.06,.4],[.3,.94]]},
  {name:'Twin Docks',good:'ship,parrot,net,barrel,octo',icon:'⚓',hp:.79,gold:40,tip:'Two roads! Enemies come from both sides',bg:['#b98a5a','#a67848','#2a7a96'],road:['#e0c08a','#b8925a'],plank:1,roads:[[[-.05,.04],[.28,.04],[.28,.34],[.12,.34],[.12,.66],[.5,.66],[.5,1]],[[1.05,.04],[.72,.04],[.72,.34],[.88,.34],[.88,.66],[.5,.66],[.5,1]]],spots:[[.5,.1],[.5,.28],[.5,.48],[.28,.5],[.72,.5],[.33,.82],[.67,.82],[.1,.19],[.9,.19]]},
  {name:'Snowy Bay',good:'wall,bubble,honey',icon:'❄️',hp:1.1,tip:'Enemies slide fast on the blue ice',bg:['#eaf3fa','#d3e3ef','#6fb4d8'],road:['#c3d3e0','#9fb6c8'],ice:[[.08,.22],[.42,.56],[.8,.88]],roads:[[[-.05,.04],[.88,.04],[.88,.9],[.12,.9],[.12,.28],[.64,.28],[.64,.62],[.38,.62]]],spots:[[.5,.16],[.24,.16],[.76,.16],[.76,.45],[.76,.75],[.25,.45],[.25,.75],[.5,.75],[.5,.45]]},
  {name:'Volcano Pass',good:'parrot,rocket',icon:'🌋',hp:.94,tip:'Ash can cover a tower. It stops for a few seconds',bg:['#6a4a42','#5a3c36','#e0562a'],road:['#a37a62','#7f5a48'],rest:'ash',roads:[[[.5,-.11],[.5,.2],[.15,.2],[.15,.5],[.85,.5],[.85,.78],[.3,.78],[.3,1]]],spots:[[.32,.07],[.68,.1],[.32,.35],[.5,.35],[.68,.35],[.5,.64],[.3,.64],[.68,.64],[.5,.92]]},
  {name:'Midnight Harbour',good:'parrot,rocket,compass',icon:'🌙',hp:1.17,tip:'Towers see less far at night, except next to a lamp',bg:['#34466a','#2c3c5e','#16223f'],road:['#6f7fa3','#56668c'],night:1,lit:[0,2,4,7],roads:[[[1.05,.06],[.15,.06],[.15,.3],[.7,.3],[.7,.52],[.15,.52],[.15,.76],[.85,.76],[.85,1],[.5,1]]],spots:[[.4,.18],[.7,.18],[.45,.41],[.87,.42],[.4,.64],[.7,.64],[.4,.9],[.68,.88]]},
  {name:'Candy Crossing',good:'parrot,compass,radio',icon:'🍭',hp:1.63,gold:40,tip:'The road crosses itself, but there are only 6 build spots',bg:['#ffd3e6','#f7b8d4','#c86fc0'],road:['#fff3d8','#e8a0c0'],roads:[[[-.05,.3],[.75,.3],[.75,.08],[.4,.08],[.4,.8],[.12,.8],[.12,.55],[.88,.55],[.88,1],[.6,1]]],spots:[[.24,.42],[.57,.19],[.57,.42],[.26,.67],[.6,.7],[.9,.42]]},
  {name:"Kraken's Cove",good:'ship,parrot,net,barrel,octo',icon:'🐙',hp:.82,tip:'Two roads, and the kraken grabs towers!',bg:['#4f8a8c','#437a7e','#4a2f78'],road:['#c9b98a','#a3936a'],rest:'arm',roads:[[[-.05,.04],[.4,.04],[.4,.25],[.1,.25],[.1,.55],[.9,.55],[.9,.8],[.2,.8],[.2,1],[.5,1]],[[1.05,.14],[.62,.14],[.62,.36],[.9,.36],[.9,.8],[.2,.8],[.2,1],[.5,1]]],spots:[[.23,.145],[.51,.2],[.8,.25],[.25,.4],[.48,.41],[.75,.455],[.3,.67],[.55,.67],[.34,.9]]},
  {name:'Healing Springs',good:'poison',icon:'♨️',hp:.96,tip:'Enemies heal in the warm water. Poison stops that',bg:['#a9d8b0','#92c79c','#3fa8b8'],road:['#d9c79a','#bfa878'],spring:[[.3,.38],[.62,.7]],roads:[[[-.05,.04],[.86,.04],[.86,.3],[.14,.3],[.14,.56],[.86,.56],[.86,.82],[.5,.82],[.5,1]]],spots:[[.2,.17],[.45,.17],[.7,.17],[.3,.43],[.55,.43],[.8,.43],[.25,.7],[.6,.69],[.72,.94]]},
  {name:'Sandstorm Desert',good:'parrot,compass,rocket',icon:'🏜️',hp:.94,tip:'Towers see less far in a sandstorm',bg:['#edc27a','#dfae62','#d98a4a'],road:['#c08a4a','#a5733a'],sand:1,roads:[[[1.05,.04],[.3,.04],[.3,.24],[.8,.24],[.8,.5],[.14,.5],[.14,.78],[.66,.78],[.66,1]]],spots:[[.15,.15],[.5,.14],[.25,.37],[.5,.37],[.93,.4],[.35,.64],[.65,.64],[.45,.9],[.85,.7]]},
  {name:'Crystal Cave',good:'crystal,wall,wand',icon:'💎',hp:1.32,tip:'The road is short, but towers on a crystal hit harder',bg:['#4a4468','#403a5c','#2a2444'],road:['#8478a8','#6a5f8c'],power:[0,3,6],roads:[[[.5,-.11],[.5,.12],[.16,.12],[.16,.44],[.6,.44],[.6,.7],[.3,.7],[.3,1]]],spots:[[.34,.28],[.64,.28],[.7,.05],[.38,.57],[.78,.55],[.13,.6],[.48,.86],[.75,.8]]},
  {name:'Magic Portals',good:'parrot,rocket',icon:'🌀',hp:.78,tip:'Enemies jump from portal to portal',bg:['#5a4a8c','#4e407c','#8a4ac0'],road:['#b0a0e0','#8f7fc8'],warp:[[.22,.42],[.62,.74]],roads:[[[-.05,.04],[.8,.04],[.8,.26],[.2,.26],[.2,.5],[.8,.5],[.8,.76],[.2,.76],[.2,1],[.5,1]]],spots:[[.25,.15],[.5,.15],[.06,.38],[.5,.38],[.93,.4],[.35,.63],[.6,.63],[.06,.63],[.36,.88]]},
  {name:'Pirate Island',good:'ship,parrot,octo,barrel,swords,net,curse,compass,banana,shark,tide',icon:'🏴‍☠️',hp:.75,gold:40,tip:'Three roads! Enemies come from everywhere',bg:['#d8cf8a','#c6bb72','#1f7f9a'],road:['#b89a62','#9a7d48'],roads:[[[-.05,.04],[.2,.04],[.2,.6],[.5,.6],[.5,1]],[[.5,-.11],[.5,1]],[[1.05,.1],[.8,.1],[.8,.6],[.5,.6],[.5,1]]],spots:[[.35,.12],[.65,.12],[.35,.32],[.65,.32],[.35,.48],[.65,.48],[.33,.78],[.67,.78],[.06,.3]]},
  {name:"Emperor's Castle",good:'ship,parrot,octo,shark,curse',icon:'🏰',hp:.84,gold:40,tip:'Every Crab Emperor brings another one!',bg:['#8a8f9c','#7b808e','#5a2a3a'],road:['#c4bca8','#a59c86'],kings:1,roads:[[[-.05,.04],[.3,.04],[.3,.22],[.12,.22],[.12,.46],[.88,.46],[.88,.7],[.5,.7],[.5,1]],[[1.05,.14],[.7,.14],[.7,.3],[.5,.3],[.5,.46],[.88,.46],[.88,.7],[.5,.7],[.5,1]]],spots:[[.5,.15],[.32,.34],[.86,.28],[.3,.58],[.62,.58],[.3,.76],[.7,.83],[.35,.92],[.12,.6]]},
  {name:'Haunted Graveyard',good:'ghost,trap,banana,barrel,tide',icon:'🪦',hp:1.04,tip:'Enemies turn invisible for a moment. A Ghost still sees them',bg:['#5c6b5e','#4f5d52','#2c3a44'],road:['#8d8a78','#737060'],fade:1,roads:[[[-.05,.14],[.3,.14],[.3,.4],[.1,.4],[.1,.7],[.5,.7],[.5,.2],[.82,.2],[.82,.88],[.25,.88]]],spots:[[.4,.3],[.4,.52],[.66,.35],[.66,.6],[.21,.55],[.4,.08],[.94,.5],[.65,.75],[.41,.79]]},
  {name:'Cloud Kingdom',good:'parrot,zap,swords,net',icon:'☁️',hp:1.05,tip:'So many gulls! They are fast, and they fly over walls',bg:['#bfe3fa','#a9d5f2','#7fb8ea'],road:['#ffffff','#c9dff0'],birds:1,roads:[[[1.05,.06],[.12,.06],[.12,.34],[.88,.34],[.88,.62],[.12,.62],[.12,.9],[.6,.9]]],spots:[[.3,.2],[.55,.2],[.8,.2],[.3,.48],[.5,.48],[.7,.48],[.3,.76],[.46,.76],[.8,.78]]},
  {name:'Robot Factory',good:'zap,fire,ghost,crystal,ship',icon:'🏭',hp:.51,gold:80,tip:'So many lobsters in armour! Fire and lightning go through it',bg:['#a4adb5','#949ea7','#c8782a'],road:['#6a737c','#565f68'],plank:1,armor:1,roads:[[[-.05,.3],[.25,.3],[.25,.06],[.55,.06],[.55,.42],[.15,.42],[.15,.74],[.5,.74],[.5,1]],[[1.05,.14],[.76,.14],[.76,.4],[.94,.4],[.94,.74],[.5,.74],[.5,1]]],spots:[[.4,.2],[.655,.25],[.28,.58],[.47,.58],[.68,.57],[.12,.17],[.3,.88],[.82,.57],[.89,.27]]},
  {name:'Stampede Plains',good:'cata,fire,zap,rocket,swords,barrel',icon:'🐾',hp:1.13,tip:'Twice as many enemies, but they are small and weak',bg:['#dcc98a','#cbb673','#b8863a'],road:['#a88850','#8f713f'],swarm:1,roads:[[[.2,-.11],[.2,.3],[.5,.3],[.5,.08],[.84,.08],[.84,.5],[.2,.5],[.2,.8],[.7,.8],[.7,1]]],spots:[[.35,.12],[.66,.24],[.66,.38],[.35,.4],[.35,.65],[.6,.65],[.06,.4],[.5,.92],[.93,.65]]},
  {name:"Giant's Garden",good:'shark,curse,laser,crystal,poison',icon:'🌻',hp:.7,tip:'Only half as many enemies, but they are giants',bg:['#a8d878','#94c866','#4a9a5a'],road:['#c9a86a','#a98a50'],giant:1,roads:[[[-.05,.5],[.2,.5],[.2,.1],[.5,.1],[.5,.5],[.8,.5],[.8,.9],[.2,.9]]],spots:[[.35,.25],[.35,.45],[.65,.38],[.65,.24],[.06,.3],[.3,.7],[.47,.7],[.65,.7],[.93,.6]]},
  {name:'Moon Base',good:'water,tide,tornado,wand,ship,crystal',icon:'🌕',hp:.9,gold:40,tip:'On the moon, water and wind blow enemies back twice as far. But the Emperors come in pairs',bg:['#c4c6d0','#b1b4c0','#1a1c3a'],road:['#8a8d9c','#737686'],moon:1,kings:1,power:[3,7],roads:[[[-.05,.08],[.42,.08],[.42,.32],[.14,.32],[.14,.62],[.5,.62],[.5,1]],[[1.05,.16],[.7,.16],[.7,.36],[.86,.36],[.86,.62],[.5,.62],[.5,1]]],spots:[[.26,.2],[.56,.2],[.86,.26],[.3,.46],[.52,.46],[.7,.49],[.32,.8],[.68,.8],[.1,.2]]}];
// spring: a hurt enemy gets this part of its health back every second (the boss a quarter of it). sand: how far towers see in a sandstorm, and seconds without and with one. gem: times the damage on a crystal.
// fade: an enemy is invisible for the first number of seconds out of every second number. swarm and giant: times the HP and gold of an enemy, and how big it looks. moon: times the push of water and wind.
const TWIST={fade:[1.6,5],swarm:{hp:.5,gold:.5,size:.75},giant:{hp:2.1,gold:2,size:1.45},moon:2,spring:.06,sand:.7,calm:9,gust:5,gem:1.5,night:.82};
// S.defMap[i] = stars won on level i. A level opens when the one before it has a star. Players who already won the old game start with the first star.
const stars=i=>((A.S.defMap||[])[i]|0)||(i===0&&A.S.trophies&&A.S.trophies.defend?1:0),open=i=>i===0||stars(i-1)>0,lastOpen=()=>{let i=0;while(i<MAPS.length-1&&open(i+1))i++;return i};
let okMap=0;
A.TROPHIES.push({id:'defmaps',name:'Defender of every harbour',desc:'Beat all '+MAPS.length+' levels in Harbour Defenders',gold:250,test:()=>MAPS.every((m,i)=>stars(i)>0)});
// A tower on its spot. The base turns silver from level 4, gold from level 7, and level 10 glows and wears a crown.
function drawTower(ctx,s,tt){const T=K(s.tw),l=s.lv,x=s.x,y=s.y,R=(a,b,w,h,c,r=2)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(a,b,w,h,r);ctx.fill()},C=(a,b,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.fill()};
  if(l>=MAXLV)C(x,y-3,21+Math.sin(tt*5)*2,'#ffe48a66');R(x-14,y-10,28,21,l>=7?'#d9a520':l>=4?'#aab7c2':'#6b5a4a',5);R(x-14,y-10,28,4,'#ffffff44',4);
  if(T.arms){const L=14+l*.5,h=13+l*.2,n=T.arms.length;ctx.save();ctx.translate(x,y-4);ctx.rotate(s.ang);for(const q of[-6,6]){R(0,q-3,L,6,'#2e3a44');R(L-3,q-4,4,8,'#ffd34a')}ctx.restore();
    C(x,y-4,h+2,'#ffd34a');T.arms.forEach((a,i)=>{ctx.fillStyle=TW[a].col;ctx.beginPath();ctx.moveTo(x,y-4);ctx.arc(x,y-4,h,Math.PI*2*i/n,Math.PI*2*(i+1)/n);ctx.fill()});C(x,y-4,h-3.5,'#fffdf4');
    const I=[...new Set(T.arms)].slice(0,4);ctx.textAlign='center';ctx.font=(I.length>2?8:I.length>1?10:14)+'px sans-serif';I.forEach((a,i)=>ctx.fillText(TW[a].icon,x+(I.length<2?0:i%2?5:-5),y-4+(I.length>2?(i<2?-1:8):I.length>1?3.5:5)));
    for(let i=0;i<T.tier;i++){const a=tt*2+Math.PI*2*i/T.tier;C(x+Math.cos(a)*(h+5),y-4+Math.sin(a)*(h+5),2.4,'#fff6c0')}}
  else if(T.of){const [p,q]=T.of.map(id=>BASE.find(t=>t.id===id).col),L=13+l*.5,w=7+l*.3;ctx.save();ctx.translate(x,y-4);ctx.rotate(s.ang);R(0,-w/2,L,w,'#2e3a44');R(L-3,-w/2-1.5,4,w+3,T.col);ctx.restore();
    const h=11+l*.2;C(x,y-4,h+1.5,'#fff');for(const [a,b,c] of[[.5,1.5,p],[1.5,2.5,q]]){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y-4,h,Math.PI*a,Math.PI*b);ctx.fill()}C(x,y-4,h-3,T.col);ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillText(T.icon,x,y+.8)}
  else if(T.id==='mine'){R(x-10,y-12,20,19,'#4a3a2e',8);R(x-12,y-14,24,4,'#8a5a34');for(const [a,b] of[[-5,3],[3,4],[-1,-1]])C(x+a,y+b,3.4,Math.sin(tt*4+a)>.6?'#fff6c0':'#ffcf3a')}
  else if(T.shop||T.pic){const ring=T.shop?'#ffd34a':'#d8f6ff';const L=13+l*.5,w=7+l*.3,h=11+l*.2;ctx.save();ctx.translate(x,y-4);ctx.rotate(s.ang);R(0,-w/2,L,w,'#2e3a44');R(L-3,-w/2-1.5,4,w+3,ring);ctx.restore();C(x,y-4,h+1.5,ring);C(x,y-4,h-1,T.col);ctx.textAlign='center';ctx.font='14px sans-serif';ctx.fillText(T.icon,x,y+1)}
  else{C(x,y-4,10+l*.2,T.col);C(x-3,y-8,3.4,'#ffffff55');ctx.save();ctx.translate(x,y-4);ctx.rotate(s.ang);const L=13+l*.5,w=6+l*.3,id=T.id;
    if(id==='zap'){R(0,-2,L,4,'#5b6470');C(L,0,4,'#fff27a');if(Math.sin(tt*20+x)>.5)C(L,0,6,'#fff27a66')}
    else if(id==='laser'){R(0,-2.5,L+3,5,'#3a2440');C(L+2,0,3,'#ffb3dd')}
    else if(id==='water'){R(0,-w/2,L,w,'#1a5cb4');R(L-3,-w/2-1.5,4,w+3,'#cfe9ff')}
    else if(id==='fire'){R(0,-w/2,L,w,'#5a2418');R(L-3,-w/2-1.5,4,w+3,'#ffd34a');C(L+3,0,2.5+Math.sin(tt*14),'#ff8a2a')}
    else if(id==='poison'){R(0,-w/2,L,w,'#2f5a1f');C(L,0,w/2+1.5,'#b8f07a')}
    else if(id==='harpoon'){R(0,-2,L+3,4,'#7a4a2a');ctx.fillStyle='#e6eef4';ctx.beginPath();ctx.moveTo(L+10,0);ctx.lineTo(L+1,-5);ctx.lineTo(L+1,5);ctx.fill()}
    else if(id==='horn'){ctx.fillStyle='#ffd98a';ctx.beginPath();ctx.moveTo(0,-2.5);ctx.lineTo(L+3,-w);ctx.lineTo(L+3,w);ctx.lineTo(0,2.5);ctx.fill()}
    else if(id==='arrow'){ctx.strokeStyle='#6b4420';ctx.lineWidth=3;ctx.beginPath();ctx.arc(2,0,11,-1.2,1.2);ctx.stroke();R(-4,-1.2,L+4,2.4,'#f4e2c0');ctx.fillStyle='#e6eef4';ctx.beginPath();ctx.moveTo(L+6,0);ctx.lineTo(L-1,-4);ctx.lineTo(L-1,4);ctx.fill()}
    else if(id==='trap'){ctx.rotate(-s.ang);for(let a=0;a<8;a++){ctx.rotate(.785);ctx.fillStyle='#d5dde3';ctx.beginPath();ctx.moveTo(6,-3);ctx.lineTo(12,0);ctx.lineTo(6,3);ctx.fill()}C(0,0,4,'#e0344c')}
    else if(id==='bubble'){R(0,-w/2,L-3,w,'#2a8fa0');ctx.strokeStyle='#e8fbff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(L+2,0,5+Math.sin(tt*5+x),0,7);ctx.stroke()}
    else if(id==='magnet'){ctx.lineWidth=5;ctx.strokeStyle='#8a1f14';ctx.beginPath();ctx.arc(8,0,7,1.57,4.71);ctx.stroke();for(const q of[-7,7]){R(8,q-2.5,5,5,'#8a1f14',0);R(13,q-2.5,4,5,'#f2f5f7',0)}}
    else if(id==='radio'){ctx.rotate(-s.ang);R(-8,-5,16,11,'#24433f',3);C(-3,.5,3.4,'#ffd98a');R(3,-2,3,2,'#ff7a5a',1);R(3,2,3,2,'#ffd98a',1);ctx.strokeStyle='#24433f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(5,-5);ctx.lineTo(10,-15);ctx.stroke()}
    else if(id==='rocket'){R(-6,-4,L+3,8,'#f4f7fa',4);ctx.fillStyle='#e0344c';ctx.beginPath();ctx.moveTo(L+4,0);ctx.lineTo(L-4,-5);ctx.lineTo(L-4,5);ctx.fill();ctx.beginPath();ctx.moveTo(-7,-8);ctx.lineTo(0,-3);ctx.lineTo(0,3);ctx.lineTo(-7,8);ctx.fill();C(5,0,2.2,'#2f8dff')}
    else R(0,-w/2,id==='cata'?9:L,w,id==='ice'?'#e4f6ff':'#2e3a44');ctx.restore()}
  if(l>=MAXLV){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.moveTo(x-7,y-15);ctx.lineTo(x-8,y-24);ctx.lineTo(x-3,y-19);ctx.lineTo(x,y-26);ctx.lineTo(x+3,y-19);ctx.lineTo(x+8,y-24);ctx.lineTo(x+7,y-15);ctx.fill()}
  R(x-9,y+8,18,13,'#0e2f3a',5);ctx.fillStyle='#ffd34a';ctx.textAlign='center';ctx.font='800 12px Nunito,sans-serif';ctx.fillText(String(l),x,y+18.5)}
// Levels 1 to 3 climb fast; from level 4 speed and range grow gently while the damage keeps climbing
// see: how much of its reach a tower has right now (1 = all)
const towerSpec=(s,see)=>{const T=K(s.tw),l=s.lv-1,x=Math.max(0,s.lv-3),dm=(1+.6*l)*(s.bonus||1);return{range:T.range*(see||1)*(1+.15*Math.min(l,2)+.05*x),rate:T.rate*(1-.15*Math.min(l,2))*Math.pow(.94,x),dmg:T.dmg*dm,slow:T.slow&&T.slow+.15*x,splash:T.splash&&T.splash*(1+.05*l),
  push:T.push&&T.push+4*l,burn:T.burn&&T.burn*dm,chain:T.chain&&T.chain+Math.floor(l/2),beam:T.beam,tox:T.tox&&T.tox*dm,hunt:T.hunt,pulse:T.pulse,line:T.line,trap:T.trap&&T.trap+Math.floor(l/3),loot:T.loot&&T.loot+.05*l,boost:T.boost&&T.boost+.03*l,pierce:T.pierce,spell:T.spell,sticky:T.sticky,roll:T.roll,curse:T.curse&&T.curse+.03*l,view:T.view&&T.view+.015*l,bite:T.bite,roads:T.roads,multi:T.multi,home:T.home&&T.home+10*l,wall:T.wall&&T.wall*dm,lucky:T.lucky,sees:T.sees,hush:T.hush&&T.hush+.1*x,stun:T.stun&&T.stun+.05*x,mine:T.mine&&Math.round(T.mine*(1+.7*l)),shots:s.lv>=MAXLV?2:1}};
// One weapon of a tower that was merged more than once
const armSpec=(s,tw,see)=>towerSpec({tw,lv:s.lv,bonus:Math.pow(BONUS,Math.max(0,tier(s.tw)-1))*(s.gem?TW[tw].gem||TWIST.gem:1)},see);
const upCost=s=>Math.round(K(s.tw).cost*(s.lv<3?.8+.4*s.lv:1.25+.25*s.lv));
// Normal, Easy, Hard: [enemy health, extra health for every wave]
const DIFF=[[1.03,.18],[.75,.16],[1.08,.18]];
const START=110,SHORT=12,LONG=25,leak=k=>FOES[k].leak||1;
// The enemies of a wave, in order. last: this is the final wave.
function waveKinds(wave,last){const q=[],n=6+wave*2;for(let i=0;i<n;i++){let k='crab';if(wave>=3&&i%4===3)k='gull';if(wave>=5&&i%5===4)k='hermit';if(wave>=8&&i%3===2)k='gull';if(wave>=4&&i%6===2)k='lob';if(wave>=7&&i%7===5)k='jelly';q.push(k)}
  if(wave%6===0||last)q.push('boss');if(wave>12){for(let i=0;i<wave-12;i++)q.push(['lob','hermit','gull','crab','jelly'][i%5]);if(wave%10===0)q.push('boss')}return q}
const firstWave=k=>{for(let w=1;w<=LONG;w++)if(waveKinds(w).includes(k))return w};
// The numbers for the stat book (js/books.js)
A.STATS.defend={FOES,TW,BASE,MIX,mixLv,BONUS,TIERS,TAC,MAPS,TWIST,MAXLV,spec:towerSpec,upCost,START,SHORT,leak,firstWave,draw:drawTower,owned,hpAt:(k,w)=>FOES[k].hp*DIFF[0][0]*MAPS[0].hp*(1+w*DIFF[0][1])};
A.register({
  id:'defend',name:'Harbour Defenders',tag:'Build towers to stop the crab army!',
  blurb:'Crabs, hermit crabs and gulls march along the beach to the lighthouse. Build cannons, ice towers, water, fire, lightning and more on the build spots, and upgrade them all the way to level 10 with the gold you win. Survive every wave and beat the Crab Emperor!',
  how:['Beat a level to open the next one. There are '+MAPS.length+', each with its own road and a surprise. Keep 6 hearts for 2 stars, 9 for 3 stars','◀ ▶ pick a build spot (or tap it)','▲ ▼ pick what to buy (or tap it)','Build (Space) builds or upgrades the tower, up to level 10','The start card lets you choose the cannons, the highest level and the enemies','At level 10 a tower shoots two enemies at once','Upgrade a tower to unlock tactics, like shooting the enemy with the most HP. Pick the tower and press the Tactic button above the shop (or ▲ from the first thing in the shop, then Build)','Merge two different towers into a new one, like Water + Fire = Rock. Pick a tower, press Merge above the shop, then pick what to merge it with. Merging frees a build spot','Merge again! Two merged towers make a double, two doubles make a triple, and that is the highest. The new tower has all the weapons of both, and they get stronger','Special cannons: an Arrow goes through a whole line, a Trap waits on the road, a Bubble holds an enemy, a Magnet gets you more gold, a Radio makes the towers near it shoot faster, and a Rocket reaches very far','For short roads like Crystal Cave: a Wall holds enemies up, a Magic wand sends them back, and a Crystal is very strong on a crystal','When there is more than one road: a Pirate ship shoots at every road at once, and a Parrot flies to any enemy in the level','Cannons with a gold frame in the shop are extra good for the level you are on. Tap More to see the other cannons','You can buy special cannons, like the Dragon, in the Cannons tab of the Shop','Speed (X), or the button at the top right, makes everything go 2 or 3 times as fast','Lobster armour halves shots, but fire and lightning go through it. Pop jellyfish first: they heal the others','To beat healers, build a Poison tower (poisoned enemies can not be healed), a Harpoon (aims at healers) or a Horn (healers near it stop healing)','Each enemy that reaches the lighthouse costs a heart'],
  pad:['left','right','up','down','jump','pet'],jumpLabel:'Build',petLabel:'Speed',topdown:true,grid:true,fmt:s=>'wave '+s,
  opts:[{key:'defMap',
      // Read each time the start card is drawn. Tapping a locked level puts the choice back and says how to open it.
      get label(){const i=A.opt('defMap');if(MAPS[i]&&open(i)){okMap=i;return'Level: '+MAPS[i].tip}A.S.opt.defMap=open(okMap)?okMap:lastOpen();return MAPS[i]?`🔒 Beat ${MAPS[i-1].name} to open ${MAPS[i].name}`:'Level'},
      get items(){return MAPS.map((m,i)=>open(i)?`${m.icon} ${i+1}. ${m.name}${stars(i)?' '+'⭐'.repeat(stars(i)):''}`:`🔒 ${i+1}. ${m.name}`)}},
    {key:'defHard',label:'Difficulty',items:['Normal','Easy','Hard']},{key:'defMode',label:'Waves',items:['12 waves','Endless ♾','25 waves']},
    {key:'defTw',label:'Which cannons? (tap to turn on or off)',multi:true,get items(){return BASE.slice(0,HALF).map(T=>owned(T)?T.name:'')}},
    {key:'defTw2',label:'More cannons',multi:true,get items(){return BASE.slice(HALF).map(T=>owned(T)?T.name:'')}},
    {key:'defTop',label:'Highest cannon level',items:TOPS.map(String)},
    {key:'defFoe',label:'Which enemies? (crabs always come)',multi:true,items:['Gulls','Hermit crabs','Crab Emperor','Lobsters','Jellyfish']},
    {key:'defExtra',label:'Extras in the shop',multi:true,items:['Extra hearts','Selling','Tactics','Merging']}],
  thumb(c,w,h){c.fillStyle='#e8d29a';c.fillRect(0,0,w,h);c.strokeStyle='#c9a86a';c.lineWidth=12;c.beginPath();c.moveTo(0,20);c.lineTo(80,20);c.lineTo(80,60);c.lineTo(w,60);c.stroke();
    c.fillStyle='#5a6a7a';c.fillRect(40,34,14,14);c.fillStyle='#7fd3ff';c.fillRect(96,30,14,14);c.fillStyle='#d9563c';for(const x of [20,50]){c.beginPath();c.arc(x,20,5,0,7);c.fill()}},
  create(env){
    const hard=A.opt('defHard'),[hpM,GROW]=DIFF[hard];
    const mi=open(A.opt('defMap'))&&MAPS[A.opt('defMap')]?A.opt('defMap'):lastOpen(),MAP=MAPS[mi];
    // What the player switched on. At least one tower that shoots is always there.
    const LIST=BASE.map((T,i)=>i).filter(i=>isOn(i)&&owned(BASE[i])).sort((a,b)=>!!BASE[a].mine-!!BASE[b].mine);if(!LIST.some(i=>BASE[i].dmg))LIST.unshift(0);if(A.optOn('defExtra',0))LIST.push(HEART);if(A.optOn('defExtra',1))LIST.push(SELL);
    // The shop bar: two or three rows. PR: row height of the Tactic and Merge panels, always two rows.
    // With more than 24 things to buy it has pages: hearts, Sell and the More button stay in place, and the towers change.
    const PAGED=LIST.length>24,COLS=LIST.length>21?8:LIST.length>10?7:5,ROWS=PAGED?3:Math.max(2,Math.ceil(LIST.length/COLS)),ROW=ROWS>2?31:34,BAR=ROW*ROWS+8,PR=ROW*ROWS/2,po=(PR-34)/2;
    const TOWERS=LIST.filter(i=>i<HEART),EXTRA=LIST.filter(i=>i>=HEART),PER=23-EXTRA.length,PAGES=Math.ceil(TOWERS.length/PER);let page=0;
    const cells=()=>PAGED?[...Array.from({length:PER},(_,n)=>TOWERS[page*PER+n]),...EXTRA,MORE]:LIST,GOOD=(MAP.good||'').split(',');
    const XY=([x,y])=>{const t=50,b=env.viewH-BAR-44;return[W*x,t+(b-t)*y]};
    let spots=MAP.spots.map((q,i)=>{const [x,y]=XY(q);return{x,y,tw:null,lv:0,cds:[],ang:0,out:0,lamp:!!MAP.lit&&MAP.lit.includes(i),gem:!!MAP.power&&MAP.power.includes(i)}});
    let lanes=[],builtFor=0;function build(){builtFor=env.viewH;lanes=MAP.roads.map(R=>{const path=R.map(XY),seg=[];let L=0;for(let i=0;i<path.length-1;i++){const [ax,ay]=path[i],[bx,by]=path[i+1],l=Math.hypot(bx-ax,by-ay);seg.push({ax,ay,bx,by,l,L});L+=l}return{path,seg,total:L}});MAP.spots.forEach((q,i)=>{const [x,y]=XY(q);spots[i].x=x;spots[i].y=y})}build();
    const at=(ln,d)=>{const seg=lanes[ln].seg;for(const s of seg)if(d<=s.L+s.l){const k=(d-s.L)/s.l;return{x:s.ax+(s.bx-s.ax)*k,y:s.ay+(s.by-s.ay)*k}}const s=seg[seg.length-1];return{x:s.bx,y:s.by}};
    const zone=(Z,f)=>!!Z&&Z.some(([a,b])=>f.d>a*lanes[f.ln].total&&f.d<b*lanes[f.ln].total);
    const TOP=TOPS[A.opt('defTop')]||MAXLV,FOE=Object.fromEntries(KINDS.map((k,i)=>[k,A.optOn('defFoe',i)]));
    // Picking Tactic opens a panel over the shop. It is one stop after the last shop button for ▲ ▼. With a low top level, everything unlocks by then.
    const TACON=A.optOn('defExtra',2),MIXON=A.optOn('defExtra',3),STOPS=[...LIST,...(TACON?[TACT]:[]),...(MIXON?[MERGE]:[])],tacLv=(i,s)=>s&&K(s.tw).hunt&&i===HEALTAC?1:Math.min(TAC[i].lv,TOP),firstTac=k=>K(k).hunt?HEALTAC:0;let panel=false,tsel=0,mix=null;// mix: open Merge panel {list: recipes of the picked tower, i: picked recipe, to: spot of the partner or -1}
    const off=KINDS.filter(k=>!FOE[k]).length,pay=1-off*.15;// fewer kinds of enemies pay a little less
    const mode=A.opt('defMode'),endless=mode===1,WAVES=mode===2?LONG:SHORT;let nextLane=0,restT=14,gold=START+(MAP.gold||0),bought=0,tower=LIST[0],zaps=[],waves=[],traps=[],walls=[],rolls=[],lives=10,wave=0,queue=[],spawnT=0,foes=[],shots=[],parts=[],pops=[],sel=0,pick=LIST[0],pre=1,done=false,between=2.5,t=0,kills=0;
    function startWave(){wave++;queue=waveKinds(wave,!endless&&wave===WAVES);queue=queue.filter(k=>k!=='boss'||FOE.boss).map(k=>FOE[k]===false?'crab':k);const swap=k=>{if(FOE[k]!==false)queue=queue.map((q,i)=>q==='crab'&&i%2?k:q)};if(MAP.birds)swap('gull');if(MAP.armor)swap('lob');if(MAP.swarm)queue=queue.flatMap(k=>k==='boss'?[k]:[k,k]);if(MAP.giant)queue=queue.filter((k,i)=>k==='boss'||i%2===0);if(MAP.kings)queue=queue.flatMap(k=>k==='boss'?[k,k]:[k]);spawnT=.5;
      for(const s of spots)if(s.tw!=null&&K(s.tw).mine){const n=spec(s).mine;gold+=n;pops.push({x:s.x,y:s.y-20,t:0,txt:'+'+n+' gold'});A.sfx('coin')}pops.push({x:W/2,y:env.viewH*.35,t:0,txt:wave===WAVES?'Final wave!':wave===1?MAP.name:'Wave '+wave})}
    const SIZE=MAP.swarm?TWIST.swarm:MAP.giant?TWIST.giant:{hp:1,gold:1,size:1};let sandT=0;const see=s=>(MAP.night&&!s.lamp?TWIST.night:MAP.sand&&sandT>TWIST.calm?TWIST.sand:1)*(1+(s.view||0)),spec=s=>towerSpec(s,see(s));
    const heartCost=()=>50+bought*30,worth=s=>Math.round((s.paid||0)*.6);// paid: all the gold that went into a tower
    const no=(s,txt)=>{pops.push({x:A.clamp(s.x,80,W-80),y:s.y-20,t:0,txt});A.sfx('hit')};
    // Hearts and Sell are used once, then the shop goes back to the last tower, so the next press can't sell something by accident
    const aims=T=>!!T.dmg&&!T.trap,canTac=s=>TACON&&s.tw!=null&&aims(K(s.tw));
    function openTac(){const s=spots[sel];if(!canTac(s)){no(s,s.tw==null?'Build a tower first':'This one does not aim');return}mix=null;panel=true;tsel=s.tac||0;A.sfx('click')}
    function setTac(i){const s=spots[sel];if(!TAC[i])return;tsel=i;if(s.lv<tacLv(i,s)){no(s,'Unlocks at level '+tacLv(i,s));return}s.tac=i;panel=false;if(pick===TACT)pick=tower;A.sfx('buy');pops.push({x:A.clamp(s.x,80,W-80),y:s.y-24,t:0,txt:TAC[i].name})}
    // Merging: the picked tower goes to its partner's spot, and both become one new tower
    const canMix=s=>MIXON&&s.tw!=null&&!K(s.tw).mine&&tier(s.tw)<MAXTIER;
    const partners=k=>spots.map((q,i)=>i).filter(i=>i!==sel&&spots[i].tw!=null&&mixOf(spots[sel].tw,spots[i].tw)===k);
    const best=k=>partners(k).sort((a,b)=>spots[b].lv-spots[a].lv)[0]??-1;
    // The tower that recipe k still needs: the one on the best partner spot, or the other half of the recipe
    const other=k=>{const a=K(spots[sel].tw),q=spots[best(k)];return q?K(q.tw):K(k).arms?a:TW.find(t=>K(k).of.includes(t.id)&&t.id!==a.id)};
    const mixTo=i=>{mix.i=i;mix.to=best(mix.list[i])};
    function openMix(){const s=spots[sel];if(!canMix(s)){no(s,s.tw==null?'Build a tower first':K(s.tw).mine?'Mines can not merge':'This is the highest merge!');return}
      panel=false;const lv=tier(s.tw);mix={list:lv?[...new Set(spots.filter(q=>q!==s&&q.tw!=null&&tier(q.tw)===lv).map(q=>mixOf(s.tw,q.tw)))].slice(0,6):TW.map((T,i)=>i).filter(i=>TW[i].of&&TW[i].of.includes(K(s.tw).id)&&TW[i].of.every(id=>id===K(s.tw).id||LIST.some(k=>TW[k]&&TW[k].id===id)||spots.some(q=>q.tw!=null&&K(q.tw).id===id))),i:0,to:-1};if(!mix.list.length){mix=null;no(s,lv?'You need another '+TIERS[Math.min(MAXTIER,lv)].toLowerCase()+' one':'Nothing to merge with');return}mixTo(Math.max(0,mix.list.findIndex(k=>best(k)>=0)));A.sfx('click')}
    function doMix(){const a=spots[sel],k=mix.list[mix.i],b=spots[mix.to],T=K(k);
      if(!b||b.tw==null||mixOf(a.tw,b.tw)!==k){mix.to=best(k);if(mix.to<0)no(a,'Build a '+other(k).name+' tower first'),mix=null,pick=tower;return}
      const lv=Math.min(TOP,mixLv(a.lv,b.lv));Object.assign(b,{tw:k,lv,cds:[],out:Math.max(a.out,b.out),paid:a.paid+b.paid,tac:b.tac&&lv>=tacLv(b.tac,{tw:k})?b.tac:firstTac(k)});Object.assign(a,{tw:null,lv:0,tac:0,paid:0,out:0});
      A.puff(parts,a.x,a.y,14,'#fff',130);A.puff(parts,b.x,b.y,26,T.col,170);A.sfx('record');pops.push({x:A.clamp(b.x,T.arms?145:110,W-(T.arms?145:110)),y:b.y-26,t:-.6,txt:`${T.name}, level ${lv}!`});goSpot(mix.to);pick=tower}
    // Moving to another spot closes the panel, so the next Build goes to the shop again
    const goSpot=i=>{sel=i;panel=false;mix=null;if(pick===TACT||pick===MERGE)pick=tower};
    function act(){const s=spots[sel];
      if(mix){doMix();return}if(pick===MERGE){openMix();return}if(panel){setTac(tsel);return}if(pick===TACT){openTac();return}
      if(pick===HEART){const c=heartCost();if(lives>=MAXHEARTS){no(s,'Hearts are full');return}if(gold<c){no(s,'Need '+c+' gold');return}gold-=c;bought++;lives++;pick=tower;A.sfx('buy');pops.push({x:W/2,y:env.viewH*.4,t:0,txt:'+1 heart'});return}
      if(pick===SELL){if(s.tw==null){no(s,'Nothing to sell');return}const c=worth(s);gold+=c;A.puff(parts,s.x,s.y,12,'#ffd34a',110);pops.push({x:s.x,y:s.y-20,t:0,txt:'+'+c+' gold'});s.tw=null;s.lv=0;s.tac=0;s.paid=0;pick=tower;A.sfx('coin');return}
      if(s.tw==null){const T=TW[pick];if(gold<T.cost){pops.push({x:s.x,y:s.y-20,t:0,txt:'Need '+T.cost+' gold'});return}gold-=T.cost;s.paid=T.cost;s.tw=pick;s.lv=1;s.tac=firstTac(pick);s.cds=[];A.sfx('buy');A.puff(parts,s.x,s.y,10,T.col,100)}
      else if(s.lv<TOP){const c=upCost(s);if(gold<c){pops.push({x:s.x,y:s.y-20,t:0,txt:'Need '+c+' gold'});return}gold-=c;s.paid+=c;s.lv++;A.sfx('level');A.puff(parts,s.x,s.y,12,'#ffd34a',110);pops.push({x:s.x,y:s.y-24,t:0,txt:'Level '+s.lv+'!'});if(canTac(s)){const n=TAC.filter((q,i)=>tacLv(i,s)===s.lv);if(n.length)pops.push({x:A.clamp(s.x,120,W-120),y:s.y+34,t:-.6,txt:n.length>1?n.length+' new tactics!':'New tactic: '+n[0].name})}}
      else pops.push({x:s.x,y:s.y-20,t:0,txt:'Max level'})}
    // A wall right in front of an enemy that walks. The enemy remembers it in f.wall and breaks it down.
    const walled=f=>{if(!walls.length||FOES[f.k].fly)return false;const p=at(f.ln,f.d),q=at(f.ln,f.d+4);f.wall=walls.find(w=>w.hp>0&&Math.hypot(w.x-p.x,w.y-p.y)<17&&Math.hypot(w.x-q.x,w.y-q.y)<Math.hypot(w.x-p.x,w.y-p.y));return!!f.wall};
    function hit(f,d,pierce){if(f.curseT>0)d*=f.curse;if(!pierce&&FOES[f.k].armor)d*=FOES[f.k].armor;f.hp-=d;if(f.hp<=0&&!f.dead){f.dead=1;const g=Math.round(FOES[f.k].gold*(f.k==='boss'?1:SIZE.gold)*(1+(f.loot||0)));gold+=g;if(f.loot)pops.push({x:A.clamp(f.x,40,W-40),y:f.y-14,t:.4,txt:'+'+g});kills++;A.puff(parts,f.x,f.y,8,FOES[f.k].col,100)}}
    const born=[];function add(k,d,ln){if(ln==null){ln=nextLane;nextLane=(nextLane+1)%lanes.length}const hp=FOES[k].hp*hpM*MAP.hp*(k==='boss'?1:SIZE.hp)*(1+wave*GROW)*Math.pow(1.06,Math.max(0,wave-12)),p=at(ln,d);foes.push({k,d,ln,hp,max:hp,slow:0,x:p.x,y:p.y,seed:Math.random()*5})}
    function star(n){const M=A.S.defMap=A.S.defMap||[],was=stars(mi),wasOpen=mi+1<MAPS.length&&open(mi+1);for(let i=0;i<=mi;i++)M[i]=stars(i);M[mi]=Math.max(was,n);const out=['Stars on '+MAP.name+': '+'⭐'.repeat(M[mi])];
      if(mi+1<MAPS.length&&!wasOpen){A.S.opt=A.S.opt||{};A.S.opt.defMap=mi+1;out.push(`New level: ${MAPS[mi+1].name}! Play again to try it`)}A.save();return out}
    function end(win){done=true;const won=win||(endless&&wave>12),more=won?star(!win?1:lives>=9?3:lives>=6?2:1):[];A.sfx(win?'win':'lose');if(endless){env.finish({score:wave-1,big:'Wave '+wave,title:'Endless: you reached wave '+wave+'!',lines:[`${kills} enemies stopped`,...more],gold:Math.round(Math.min(200,wave*5+Math.round(kills/3))*pay),delay:1200});return}env.finish({score:win?WAVES:wave-1,cleared:win,big:win?'Harbour saved!':'Wave '+wave,title:win?(FOE.boss?'You beat the Crab Emperor!':'You stopped them all!'):'The crabs got through!',lines:[`${kills} enemies stopped`,`${lives} hearts left`,...more],gold:Math.round(((win?(WAVES>12?150:60):0)+wave*4+Math.round(kills/3))*pay),delay:1200})}
    let speed=1;const faster=()=>{speed=speed%3+1;A.sfx('click')};
    const step=k=>choose(STOPS[(STOPS.indexOf(pick)+k+STOPS.length)%STOPS.length]);
    const choose=i=>{pick=i;if(i<HEART){tower=i;page=Math.floor(TOWERS.indexOf(i)/PER)}A.sfx('click')};
    return{
      get dbg(){return{get walls(){return walls},get rolls(){return rolls},cells,TOWERS,get page(){return page},set sandT(v){sandT=v},TW,K,tier,canMix,BASE,MIX,openMix,doMix,mixTo,get mix(){return mix},set mix(v){mix=v},MAP,MAPS,get lanes(){return lanes},TAC,openTac,setTac,get panel(){return panel},get speed(){return speed},get t(){return t},LIST,TOP,get queue(){return queue},startWave,spec,upCost,worth,WAVES,set lives(v){lives=v},spots,get foes(){return foes},get wave(){return wave},get lives(){return lives},get gold(){return gold},set gold(v){gold=v},get sel(){return sel},set sel(v){sel=v},get pick(){return pick},set pick(v){pick=v},act,get done(){return done}}},
      // Speed runs whole extra steps instead of longer ones, so shots and enemies behave the same at every speed
      update(dt){if(env.hit('pet')&&!done)faster();const onBtn=q=>q.x>W-72&&q.y<54,n=env.taps.filter(onBtn).length;if(n){const rest=env.taps.filter(q=>!onBtn(q));env.taps.length=0;env.taps.push(...rest);if(!done)faster()}
        for(let i=done?1:speed;i>0;i--)this.tick(dt)},
      tick(dt){t+=dt;parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1.1);
        if(env.viewH&&Math.abs(builtFor-env.viewH)>1)build();
        if(pre>0){pre-=dt;env.pressed();env.taps.length=0;return}
        if(done){env.pressed();env.taps.length=0;return}
        if(mix){const n=mix.list.length;for(const [k,q] of[['left',-1],['right',1]])if(env.hit(k)){mixTo((mix.i+q+n)%n);A.sfx('click')}if(env.hit('up')||env.hit('down')){mix=null;pick=tower;A.sfx('click')}}
        else if(panel){const n=TAC.length;for(const [k,q] of[['left',-1],['right',1],['up',-TCOLS],['down',TCOLS]])if(env.hit(k)){tsel=(tsel+q+n)%n;A.sfx('click')}}
        else{if(env.hit('left'))goSpot((sel+spots.length-1)%spots.length);if(env.hit('right'))goSpot((sel+1)%spots.length);if(env.hit('up'))step(-1);if(env.hit('down'))step(1)}
        for(const tp of env.taps.splice(0)){let bi=-1,bd=40;spots.forEach((s,i)=>{const d=Math.hypot(s.x-tp.x,s.y-tp.y);if(d<bd){bd=d;bi=i}});if(mix){// tap a partner or a recipe to pick it, and again to merge
            const hitTac=TACON&&tp.x>W-TBW-6,bar=tp.y>env.viewH-BAR,top=!bar&&tp.y>env.viewH-BAR-34&&tp.x>W-(TACON?TBW+6:3)-MBW-3;
            if(top){if(hitTac)openTac();else mix=null}
            else if(bar){const i=A.clamp(Math.floor((tp.y-env.viewH+BAR)/PR),0,1)*TCOLS+A.clamp(Math.floor(tp.x/(W/TCOLS)),0,TCOLS-1);if(i>=mix.list.length)continue;if(i===mix.i)doMix();else{mixTo(i);A.sfx('click')}}
            else if(bi===sel)mix=null
            else if(bi>=0&&spots[bi].tw!=null){const i=mix.list.indexOf(mixOf(spots[sel].tw,spots[bi].tw));if(i<0)no(spots[bi],tier(spots[sel].tw)!==tier(spots[bi].tw)&&tier(spots[bi].tw)?tier(spots[sel].tw)?'Needs a '+TIERS[Math.min(MAXTIER,tier(spots[sel].tw))].toLowerCase()+' one':'Merge this one first':'These do not merge');else if(bi===mix.to)doMix();else{mix.i=i;mix.to=bi;A.sfx('click')}}
            else if(bi>=0)goSpot(bi)}
          else if(bi>=0){if(bi!==sel)goSpot(bi);else if(panel)panel=false;else act()}
          else if(tp.x>W-(TACON?TBW+6:3)-MBW-3&&(!TACON||tp.x<=W-TBW-6)&&tp.y>env.viewH-BAR-34&&tp.y<=env.viewH-BAR&&canMix(spots[sel]))openMix()
          else if(tp.x>W-TBW-6&&tp.y>env.viewH-BAR-34&&tp.y<=env.viewH-BAR&&canTac(spots[sel])){if(panel)panel=false;else openTac()}
          else if(panel&&tp.y>env.viewH-BAR)setTac(A.clamp(Math.floor((tp.y-env.viewH+BAR)/PR),0,1)*TCOLS+A.clamp(Math.floor(tp.x/(W/TCOLS)),0,TCOLS-1))
          else if(tp.y>env.viewH-BAR){const i=cells()[A.clamp(Math.floor((tp.y-env.viewH+BAR)/ROW),0,ROWS-1)*COLS+A.clamp(Math.floor(tp.x/(W/COLS)),0,COLS-1)];if(i===undefined)continue;if(i===MORE){page=(page+1)%PAGES;A.sfx('click');continue}if(i===pick&&i>=HEART)act();else choose(i)}}
        if(env.pressed())act();
        if(!queue.length&&!foes.length){if(!endless&&wave>=WAVES){end(true);return}between-=dt;if(between<=0){between=3;startWave()}}
        if(queue.length&&(spawnT-=dt)<=0){const k=queue.shift();add(k,0);spawnT=k==='boss'?2:(.75-Math.min(.35,wave*.03))*(MAP.swarm?.5:MAP.giant?1.6:1)}
        if(MAP.sand){const q=sandT;sandT=(sandT+dt)%(TWIST.calm+TWIST.gust);if(q<=TWIST.calm&&sandT>TWIST.calm)pops.push({x:W/2,y:env.viewH*.3,t:0,txt:'Sandstorm!'})}
        for(const j of foes){const F=FOES[j.k];if(j.iced>0)j.iced-=dt;if(j.hush>0)j.hush-=dt;else if(F.heal)for(const g of foes)if(g!==j&&!g.dead&&!(g.toxT>0)&&g.k!=='boss'&&g.hp<g.max&&Math.hypot(g.x-j.x,g.y-j.y)<48)g.hp=Math.min(g.max,g.hp+g.max*F.heal*dt);
          // the Crab Emperor calls crabs to walk in front of him
          if(j.k==='boss'&&wave>6&&!j.dead&&(j.call=(j.call||3)-dt)<=0){j.call=6;for(const q of[26,44])born.push(['crab',j.d+q,j.ln])}}
        for(const [k,d,ln] of born.splice(0))add(k,d,ln);
        for(const f of foes){const F=FOES[f.k];f.slow=Math.max(0,f.slow-dt);f.stick=(f.stick||0)-dt;const drag=f.stick>0&&f.k!=='boss'?.3:f.slow>0?.5:1;f.wet=(f.wet||0)-dt;f.homed=(f.homed||0)-dt;f.curseT=(f.curseT||0)-dt;const d0=f.d;if(f.hp<f.max&&!(f.toxT>0)&&zone(MAP.spring,f))f.hp=Math.min(f.max,f.hp+f.max*TWIST.spring*(f.k==='boss'?.25:1)*dt);f.held=(f.held||0)-dt;if(f.toxT>0){f.toxT-=dt;hit(f,f.tox*dt,true);if(f.dead)continue}if(f.burnT>0){f.burnT-=dt;hit(f,f.burn*dt,true);if(f.dead)continue}
          if(f.back>0){const q=Math.min(f.back,150*dt);f.back-=q;f.d=Math.max(0,f.d-q-F.sp*drag*dt)}if(f.stun>0)f.stun-=dt;else if(walled(f))f.wall.hp-=(f.k==='boss'?6:1)*dt;else f.d+=F.sp*drag*(zone(MAP.ice,f)?1.6:1)*dt;for(const [a,b] of MAP.warp||[]){const T=lanes[f.ln].total;if(d0<a*T&&f.d>=a*T){A.puff(parts,f.x,f.y,8,'#d9a0ff',100);f.d=b*T;const q=at(f.ln,f.d);A.puff(parts,q.x,q.y,8,'#d9a0ff',100);break}}f.hid=zone(MAP.cover,f)||!!MAP.fade&&(t+f.seed)%TWIST.fade[1]<TWIST.fade[0];const p=at(f.ln,f.d);f.x=p.x;f.y=p.y;
          if(f.d>=lanes[f.ln].total){f.dead=1;lives-=leak(f.k);A.sfx('hit');pops.push({x:p.x,y:p.y-20,t:0,txt:'-'+leak(f.k)+' heart'})}}
        // one hit with everything the tower does: damage, slow, fire, water push and stun
        const strike=(f,S,d=S.dmg,pierce=!!S.pierce)=>{const heals=FOES[f.k].heal;if(S.lucky){const n=1+Math.floor(Math.random()*S.lucky);d*=n;if(n===S.lucky)pops.push({x:A.clamp(f.x,60,W-60),y:f.y-16,t:.3,txt:'Lucky '+n+'!'})}if(S.bite)d+=f.hp*S.bite*(f.k==='boss'?.3:1);if(S.curse){f.curse=Math.max(f.curseT>0?f.curse:0,S.curse);f.curseT=4}if(S.loot)f.loot=Math.max(f.loot||0,S.loot);hit(f,S.hunt&&heals?d*S.hunt:d,pierce);if(S.tox){f.tox=Math.max(f.toxT>0?f.tox:0,S.tox);f.toxT=4}if(S.hush&&heals){f.hush=Math.max(f.hush||0,S.hush);if(S.spell)f.iced=f.hush}if(S.slow&&!(S.spell&&heals)){f.slow=Math.max(f.slow,S.slow);if(S.sticky)f.stick=Math.max(f.stick||0,S.slow)}if(S.burn){f.burn=Math.max(f.burnT>0?f.burn:0,S.burn);f.burnT=3}if(S.push&&f.wet<=0){f.wet=1.4;f.back=S.push*(MAP.moon?TWIST.moon:1)*(f.k==='boss'?.2:1);if(!S.burn)f.burnT=0}if(S.home&&!(f.homed>0)&&!f.dead){f.homed=9;A.puff(parts,f.x,f.y,10,'#c9a0ff',120);const T=lanes[f.ln].total;f.d=Math.max(0,f.d-S.home*(f.k==='boss'?.3:1));for(const [a,b] of MAP.warp||[])if(f.d>=a*T&&f.d<b*T)f.d=a*T-1;const q=at(f.ln,f.d);f.x=q.x;f.y=q.y;A.puff(parts,f.x,f.y,10,'#c9a0ff',120)}if(S.stun&&!(S.spell&&heals)&&!(f.held>0)){f.stun=S.stun*(f.k==='boss'?.3:1);f.held=f.stun+1;f.bub=!S.splash&&!S.pulse}};
        // Radios: the towers in reach shoot faster. Only the best one counts.
        const radios=spots.filter(s=>s.tw!=null&&K(s.tw).boost&&!(s.out>0)).map(s=>[s,spec(s)]);const maps=spots.filter(s=>s.tw!=null&&K(s.tw).view&&!(s.out>0)).map(s=>[s,spec(s)]);for(const s of spots)s.view=maps.reduce((m,[q,S])=>q!==s&&Math.hypot(q.x-s.x,q.y-s.y)<=S.range?Math.max(m,S.view):m,0);
        for(const s of spots)s.fast=radios.reduce((m,[q,S])=>q!==s&&Math.hypot(q.x-s.x,q.y-s.y)<=S.range?Math.max(m,S.boost):m,0);
        for(const s of spots){if(s.tw==null)continue;if(s.out>0){s.out-=dt;continue}const arms=K(s.tw).arms||[s.tw];
          for(let n=0;n<arms.length;n++){const w=arms[n],S=armSpec(s,w,see(s)),tac=s.tac||(arms.length>1?firstTac(w):0);
            if(S.wall&&!walls.some(q=>q.s===s&&q.n===n)){// a new wall some seconds after the last one broke, on the free piece of road closest to the tower
              const W=s.wt=s.wt||[];W[n]=(W[n]||0)-dt*(1+(s.fast||0));if(W[n]<=0){let g=null,gd=S.range;lanes.forEach((l,ln)=>{for(let d=40;d<l.total-30;d+=10){if((MAP.warp||[]).some(([a,b])=>d>a*l.total-20&&d<b*l.total+20))continue;const p=at(ln,d),q=Math.hypot(p.x-s.x,p.y-s.y);if(q<gd&&!walls.some(z=>Math.hypot(z.x-p.x,z.y-p.y)<45)&&!foes.some(f=>Math.hypot(f.x-p.x,f.y-p.y)<20)){const z=at(ln,d+4);gd=q;g={x:p.x,y:p.y,a:Math.atan2(z.y-p.y,z.x-p.x)}}}});if(g){walls.push({...g,s,n,hp:S.wall,max:S.wall,t:0});W[n]=BASE.find(t=>t.id==='wall').rate}}}
            if(!S.dmg)continue;s.cds[n]=(s.cds[n]||0)-dt*(1+(s.fast||0));if(s.cds[n]>0)continue;
          if(S.trap){// a trap on a free piece of road in reach, also under the palm leaves
            for(let m=S.shots;m>0&&traps.filter(q=>q.s===s&&q.n===n).length<S.trap;m--){const P=[];lanes.forEach((l,ln)=>{for(let d=30;d<l.total-20;d+=12){if((MAP.warp||[]).some(([a,b])=>d>a*l.total-8&&d<b*l.total))continue;const p=at(ln,d);if(Math.hypot(p.x-s.x,p.y-s.y)<=S.range&&!traps.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<20))P.push(p)}});if(!P.length)break;const p=P[Math.floor(Math.random()*P.length)];traps.push({x:p.x,y:p.y,s,n,S,tw:w,t:0});s.cds[n]=S.rate}continue}
          const near=foes.filter(f=>!f.dead&&(!f.hid||S.sees)&&!(S.home&&f.homed>0)&&Math.hypot(f.x-s.x,f.y-s.y)<=S.range).map(f=>[TAC[tac].by(f,s),f]).sort((a,b)=>(S.stun?(a[1].held>0)-(b[1].held>0):0)||b[0]-a[0]||b[1].d-a[1].d).map(q=>q[1]).filter((f,i,L)=>S.roads?L.filter(g=>g.ln===f.ln).indexOf(f)<S.shots:i<S.shots*(S.multi||1));
          if(!near.length)continue;s.cds[n]=S.rate;s.ang=Math.atan2(near[0].y-s.y,near[0].x-s.x);
          if(S.pulse){// a sound wave: everyone in reach at once
            for(const f of foes)if(!f.dead&&!f.hid&&Math.hypot(f.x-s.x,f.y-s.y)<=S.range)strike(f,S);waves.push({x:s.x,y:s.y-4,r:S.range,t:0,c:TW[w].col});continue}
          if(S.roll){for(const f of near)rolls.push({ln:f.ln,d:Math.min(lanes[f.ln].total,f.d+60),S,w,got:new Set(),t:0});continue}
          if(S.line){for(const f of near){const a=Math.atan2(f.y-s.y,f.x-s.x),c=Math.cos(a),z=Math.sin(a),R=S.range*1.15;for(const g of foes){const x=g.x-s.x,y=g.y-s.y,q=x*c+y*z;if(!g.dead&&!g.hid&&q>0&&q<=R&&Math.abs(y*c-x*z)<=12)strike(g,S)}zaps.push({p:[[s.x+c*14,s.y-4+z*14],[s.x+c*R,s.y-4+z*R]],t:.16,w:2.5,c:TW[w].col})}continue}
          for(const f of near){if(S.beam&&!S.chain){zaps.push({p:[[s.x,s.y-4],[f.x,f.y]],t:.12,w:2+s.lv*.3,c:TW[w].col});strike(f,S)}
            else if(S.chain){// lightning: from enemy to enemy, a little weaker each jump
              const p=[[s.x,s.y-8]],got=new Set();let c=f,d=S.dmg;while(c&&got.size<S.chain){got.add(c);p.push([c.x,c.y]);const at2=c;strike(c,S,d,true);d*=.85;c=null;let bd=62;for(const g of foes){if(g.dead||got.has(g))continue;const q=Math.hypot(g.x-at2.x,g.y-at2.y);if(q<bd){bd=q;c=g}}}zaps.push({p,t:S.beam?.12:.18,zig:!S.beam,w:2.5,c:TW[w].of?TW[w].col:'#fff27a'})}
            else shots.push({x:s.x,y:s.y,tg:f,tw:w,S,t:0})}}}
        // ash or a kraken arm stops one tower for 3.5 seconds, from wave 3
        if(MAP.rest&&wave>=3&&foes.length&&(restT-=dt)<=0){restT=12;const L=spots.filter(s=>s.tw!=null&&!K(s.tw).mine);if(L.length>1){const s=L[Math.floor(Math.random()*L.length)];s.out=3.5;A.sfx('boom');A.puff(parts,s.x,s.y,14,MAP.rest==='ash'?'#8a7a74':'#8a5fc0',110);pops.push({x:A.clamp(s.x,90,W-90),y:s.y-24,t:0,txt:MAP.rest==='ash'?'Covered in ash!':'Kraken arm!'})}}
        for(const q of traps){q.t+=dt;if(q.t>.4&&foes.some(f=>!f.dead&&Math.hypot(f.x-q.x,f.y-q.y)<13)){q.gone=1;for(const g of foes)if(!g.dead&&Math.hypot(g.x-q.x,g.y-q.y)<q.S.splash)strike(g,q.S);A.puff(parts,q.x,q.y,12,K(q.tw).col,130)}}traps=traps.filter(q=>!q.gone);
        for(const q of rolls){q.t+=dt;q.d-=210*dt;const p=at(q.ln,Math.max(0,q.d));q.x=p.x;q.y=p.y;for(const g of foes)if(!g.dead&&!q.got.has(g)&&Math.hypot(g.x-p.x,g.y-p.y)<17){q.got.add(g);strike(g,q.S)}}rolls=rolls.filter(q=>q.d>0);
        for(const q of walls){q.t+=dt;if(q.hp<=0)A.puff(parts,q.x,q.y,14,'#b0603a',120)}walls=walls.filter(q=>q.hp>0);
        waves=waves.filter(q=>(q.t+=dt)<.35);zaps=zaps.filter(z=>(z.t-=dt)>0);
        for(const sh of shots){const f=sh.tg,dx=f.x-sh.x,dy=f.y-sh.y,d=Math.hypot(dx,dy),v=(K(sh.tw).id==='cata'||K(sh.tw).stun?220:K(sh.tw).hunt?520:360)*dt;
          if(d<=v||f.dead){sh.gone=1;if(f.dead&&d>v)continue;if(sh.S.splash){for(const g of foes)if(Math.hypot(g.x-f.x,g.y-f.y)<sh.S.splash)strike(g,sh.S)}else strike(f,sh.S);if(sh.S.splash||sh.S.push)A.puff(parts,f.x,f.y,10,K(sh.tw).col,120)}
          else{sh.x+=dx/d*v;sh.y+=dy/d*v}}
        shots=shots.filter(s=>!s.gone);foes=foes.filter(f=>!f.dead);
        if(lives<=0){lives=0;end(false)}},
      hud(){return[['wave',endless?wave+' ♾':wave+'/'+WAVES],['hearts',String(lives)],['gold',String(gold)]]},
      draw(ctx,vh){const tt=performance.now()/1000;
        ctx.fillStyle=MAP.bg[0];ctx.fillRect(0,0,W,vh);ctx.fillStyle=MAP.bg[1];if(MAP.plank)for(let y=30;y<vh;y+=26){ctx.fillRect(0,y,W,2);for(let x=(y*7)%90;x<W;x+=90)ctx.fillRect(x,y,2,26)}else for(let i=0;i<60;i++){ctx.beginPath();ctx.arc((i*97)%W,(i*53)%vh,1.5+(i%3)*.8,0,7);ctx.fill()}
        ctx.fillStyle=MAP.bg[2];ctx.fillRect(0,0,W,16);ctx.fillStyle='#ffffff55';for(let x=0;x<W;x+=24)ctx.fillRect(x+Math.sin(tt+x)*4,12,12,2);
        const road=P=>{ctx.beginPath();P.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()};
        ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=MAP.road[0];ctx.lineWidth=30;for(const l of lanes)road(l.path);
        const strip=(Z,fn)=>{if(Z)lanes.forEach((l,n)=>{for(const [a,b] of Z)for(let d=a*l.total;d<=b*l.total;d+=14)fn(at(n,d),d)})};
        strip(MAP.ice,p=>{ctx.fillStyle='#8fd8f7';ctx.beginPath();ctx.arc(p.x,p.y,15,0,7);ctx.fill()});strip(MAP.ice,(p,d)=>{if(Math.round(d/14)%2)return;ctx.strokeStyle='#ffffffcc';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x-6,p.y+3);ctx.lineTo(p.x+4,p.y-5);ctx.stroke()});
        ctx.strokeStyle=MAP.road[1];ctx.lineWidth=2;ctx.setLineDash([6,8]);for(const l of lanes)road(l.path);ctx.setLineDash([]);
        strip(MAP.spring,p=>{ctx.fillStyle='#5fc8d8';ctx.beginPath();ctx.arc(p.x,p.y,15,0,7);ctx.fill()});strip(MAP.spring,(p,d)=>{const k=(tt*.7+d*.13)%1;ctx.strokeStyle='#e8fdff';ctx.globalAlpha=1-k;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.x+Math.sin(d)*8,p.y+Math.cos(d*2)*6,1+k*6,0,7);ctx.stroke();ctx.globalAlpha=1});
        if(MAP.warp){strip(MAP.warp,p=>{ctx.fillStyle=MAP.bg[0];ctx.fillRect(p.x-17,p.y-17,34,34)});for(const ab of MAP.warp)for(const k of ab){const p=at(0,k*lanes[0].total);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(k===ab[0]?tt*3:-tt*3);for(let i=0;i<4;i++){ctx.fillStyle=['#2a1450','#7a3ad0','#c07aff','#fff'][i];ctx.beginPath();ctx.ellipse(0,0,21-i*5.5,17-i*4.5,i*.6,0,7);ctx.fill()}ctx.restore()}}
        const L=lanes[0].path[lanes[0].path.length-1];ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(L[0]-12,L[1]+14);ctx.lineTo(L[0]+12,L[1]+14);ctx.lineTo(L[0]+7,L[1]-30);ctx.lineTo(L[0]-7,L[1]-30);ctx.fill();ctx.fillStyle='#e0344c';ctx.fillRect(L[0]-10,L[1]-8,20,6);ctx.fillRect(L[0]-8,L[1]-22,16,5);
        ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(L[0],L[1]-34,5+Math.sin(tt*4),0,7);ctx.fill();
        for(const q of traps){const c=K(q.tw),k=Math.min(1,q.t*4);if(c.peel){ctx.font=Math.round(15*k)+'px sans-serif';ctx.textAlign='center';ctx.fillText('🍌',q.x,q.y+5);continue}ctx.fillStyle='#3a2a20';ctx.beginPath();for(let a=0;a<16;a++){const R=(a%2?6:10)*k;ctx.lineTo(q.x+Math.cos(a*.3927)*R,q.y+Math.sin(a*.3927)*R)}ctx.fill();ctx.fillStyle=c.of?c.col:'#e0344c';ctx.beginPath();ctx.arc(q.x,q.y,4*k,0,7);ctx.fill()}
        for(const q of walls){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);ctx.scale(1,Math.min(1,q.t*4));ctx.fillStyle='#6b3520';ctx.beginPath();ctx.roundRect(-7,-18,14,36,3);ctx.fill();for(let i=0;i<4;i++)for(const k of[0,1]){ctx.fillStyle=(i+k)%2?'#c9734a':'#b0603a';ctx.fillRect(-5.5+k*6,-16.5+i*8.5,5,7)}ctx.restore();if(q.hp<q.max){ctx.fillStyle='#0e2f3a88';ctx.fillRect(q.x-12,q.y-25,24,4);ctx.fillStyle='#ffb35a';ctx.fillRect(q.x-12,q.y-25,24*q.hp/q.max,4)}}
        spots.forEach((s,i)=>{const on=i===sel;
          if(on&&s.tw!=null){ctx.strokeStyle='#ffffff88';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(s.x,s.y,spec(s).range,0,7);ctx.stroke()}
          if(on&&s.tw==null){ctx.strokeStyle='#ffffff66';ctx.beginPath();ctx.arc(s.x,s.y,TW[tower].range*see(s),0,7);ctx.stroke()}
          ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(s.x,s.y+10,17,6,0,0,7);ctx.fill();
          if(s.gem){ctx.fillStyle='#7af0ff33';ctx.beginPath();ctx.arc(s.x,s.y,27+Math.sin(tt*3+i)*2,0,7);ctx.fill();for(const [a,b,h] of[[-22,8,17],[22,9,14],[-15,14,9],[17,14,8]]){ctx.fillStyle='#8ff4ff';ctx.beginPath();ctx.moveTo(s.x+a-4,s.y+b);ctx.lineTo(s.x+a,s.y+b-h);ctx.lineTo(s.x+a+4,s.y+b);ctx.lineTo(s.x+a,s.y+b+4);ctx.fill();ctx.fillStyle='#ffffff99';ctx.beginPath();ctx.moveTo(s.x+a-4,s.y+b);ctx.lineTo(s.x+a,s.y+b-h);ctx.lineTo(s.x+a,s.y+b+4);ctx.fill()}}
          if(s.lamp){const g=ctx.createRadialGradient(s.x,s.y,6,s.x,s.y,60);g.addColorStop(0,'#ffe48a77');g.addColorStop(1,'#ffe48a00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(s.x,s.y,60,0,7);ctx.fill();ctx.fillStyle='#1c2740';ctx.fillRect(s.x-25,s.y-18,3,30);ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(s.x-23.5,s.y-20,5,0,7);ctx.fill()}
          if(s.tw==null){ctx.fillStyle='#bfa06a';ctx.beginPath();ctx.arc(s.x,s.y,15,0,7);ctx.fill();ctx.fillStyle='#e8d29a';ctx.font='400 16px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('+',s.x,s.y+6)}
          else{drawTower(ctx,s,tt);if(s.out>0){if(MAP.rest==='ash'){ctx.fillStyle='#7d706bdd';for(const [a,b,c] of[[-9,-2,10],[8,-4,11],[0,-12,10],[1,3,9]]){ctx.beginPath();ctx.arc(s.x+a,s.y+b,c,0,7);ctx.fill()}}else for(const [w,c] of[[9,'#4a2f78'],[5,'#9a6fd8']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();for(let k=0;k<=16;k++){const a=k*.75+tt;ctx.lineTo(s.x+Math.cos(a)*(18-k*.3),s.y+14-k*2.3+Math.sin(a)*5)}ctx.stroke()}}if(s.fast){ctx.textAlign='center';ctx.font='800 14px sans-serif';ctx.lineWidth=3;ctx.strokeStyle='#0e2f3a';const q=s.y-13+Math.sin(tt*5)*2;ctx.strokeText('♪',s.x-18,q);ctx.fillStyle='#8ff0c8';ctx.fillText('♪',s.x-18,q)}if(s.tac){ctx.fillStyle='#0e2f3a';ctx.beginPath();ctx.arc(s.x+16,s.y-12,9,0,7);ctx.fill();ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText(TAC[s.tac].icon,s.x+16,s.y-8)}}
          if(mix&&!on&&s.tw!=null&&mix.list.includes(mixOf(spots[sel].tw,s.tw))){const go=i===mix.to;ctx.strokeStyle=go?'#7ee08a':'#ffffffaa';ctx.lineWidth=go?4:2;ctx.beginPath();ctx.arc(s.x,s.y,22+Math.sin(tt*6)*2,0,7);ctx.stroke();if(go){ctx.setLineDash([5,6]);ctx.lineDashOffset=-tt*20;ctx.beginPath();ctx.moveTo(spots[sel].x,spots[sel].y);ctx.lineTo(s.x,s.y);ctx.stroke();ctx.setLineDash([])}}
          if(on){ctx.strokeStyle='#ffc93c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(s.x,s.y,20+Math.sin(tt*6)*2,0,7);ctx.stroke()}});
        for(const f of foes){const F=FOES[f.k],r=F.r;ctx.save();if(SIZE.size!==1&&f.k!=='boss'){ctx.translate(f.x,f.y);ctx.scale(SIZE.size,SIZE.size);ctx.translate(-f.x,-f.y)}if(MAP.fade&&f.hid)ctx.globalAlpha=.22;if(F.fly){const fl=Math.sin(tt*14+f.d)*4;ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(f.x,f.y+10,8,3,0,0,7);ctx.fill();ctx.fillStyle=F.col;ctx.beginPath();ctx.ellipse(f.x,f.y-6,7,5,0,0,7);ctx.fill();ctx.strokeStyle='#9aa7b4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(f.x-12,f.y-8-fl);ctx.lineTo(f.x,f.y-6);ctx.lineTo(f.x+12,f.y-8-fl);ctx.stroke();ctx.fillStyle='#ffb21f';ctx.fillRect(f.x+5,f.y-7,4,2)}
          else if(f.k==='jelly'){const y=f.y-5+Math.sin(tt*4+f.d*.05)*2;if(!(f.hush>0)){ctx.fillStyle='#ff9be022';ctx.beginPath();ctx.arc(f.x,f.y,48,0,7);ctx.fill()}ctx.strokeStyle='#d070ba';ctx.lineWidth=2;ctx.beginPath();for(const q of[-5,-2,2,5]){ctx.moveTo(f.x+q,y);ctx.quadraticCurveTo(f.x+q+Math.sin(tt*6+q)*3,y+6,f.x+q,y+11)}ctx.stroke();ctx.fillStyle=f.slow>0?'#9ad0f0':F.col;ctx.beginPath();ctx.arc(f.x,y,r,Math.PI,0);ctx.quadraticCurveTo(f.x,y+5,f.x-r,y);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(f.x-1.2,y-7,2.4,6);ctx.fillRect(f.x-3,y-5.2,6,2.4)}
          else if(f.k==='lob'){ctx.fillStyle=f.slow>0?'#9ad0f0':F.col;ctx.beginPath();ctx.ellipse(f.x,f.y,r,r*.62,0,0,7);ctx.fill();for(const q of[-1,1]){ctx.beginPath();ctx.ellipse(f.x+q*(r+4),f.y-5,5,3.6,q*.5,0,7);ctx.fill()}ctx.fillStyle='#cfd9e2';ctx.beginPath();ctx.arc(f.x,f.y-1,r*.82,Math.PI,0);ctx.fill();ctx.strokeStyle='#7f8d99';ctx.lineWidth=1.3;ctx.beginPath();for(const q of[-3,1,5]){ctx.moveTo(f.x+q,f.y-1);ctx.lineTo(f.x+q,f.y-r*.7)}ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(f.x-3,f.y+2,2,0,7);ctx.arc(f.x+3,f.y+2,2,0,7);ctx.fill()}
          else{ctx.fillStyle=f.slow>0?'#9ad0f0':F.col;if(f.k==='hermit'){ctx.fillStyle='#e8b86a';ctx.beginPath();ctx.arc(f.x,f.y-4,r,Math.PI,0);ctx.fill();ctx.fillStyle=f.slow>0?'#9ad0f0':'#d9563c'}
            ctx.beginPath();ctx.ellipse(f.x,f.y,r,r*.7,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(f.x-r-2,f.y-3,r*.35,0,7);ctx.arc(f.x+r+2,f.y-3,r*.35,0,7);ctx.fill();
            ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(f.x-3,f.y-r*.6,2,0,7);ctx.arc(f.x+3,f.y-r*.6,2,0,7);ctx.fill();if(f.k==='boss'){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.moveTo(f.x-9,f.y-r*.6);ctx.lineTo(f.x-6,f.y-r-8);ctx.lineTo(f.x,f.y-r*.8);ctx.lineTo(f.x+6,f.y-r-8);ctx.lineTo(f.x+9,f.y-r*.6);ctx.fill()}}
          if(f.burnT>0)for(const q of[-5,1,6]){const h=7+Math.sin(tt*16+q)*3;ctx.fillStyle=q===1?'#ffd34a':'#ff6a2a';ctx.beginPath();ctx.moveTo(f.x+q-3,f.y-r*.4);ctx.quadraticCurveTo(f.x+q-3,f.y-r*.4-h*.6,f.x+q,f.y-r*.4-h);ctx.quadraticCurveTo(f.x+q+3,f.y-r*.4-h*.6,f.x+q+3,f.y-r*.4);ctx.fill()}
          if(f.toxT>0)for(let q=0;q<3;q++){const k=(tt*1.2+q/3)%1;ctx.globalAlpha=1-k;ctx.fillStyle='#8be04a';ctx.beginPath();ctx.arc(f.x-6+q*6,f.y-r*.3-k*14,2.6,0,7);ctx.fill();ctx.globalAlpha=1}
          if(f.stick>0){ctx.fillStyle='#e8a020cc';ctx.beginPath();ctx.ellipse(f.x,f.y+r*.6,r+4,4,0,0,7);ctx.fill()}
          if(f.stun>0&&f.bub){ctx.fillStyle='#bff4ff55';ctx.strokeStyle='#e8fbff';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(f.x,f.y-3,r+6,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#ffffffcc';ctx.beginPath();ctx.arc(f.x-r*.5,f.y-r*.6-4,2.4,0,7);ctx.fill()}
          if(f.curseT>0){ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText('💀',f.x-r-5,f.y-r-2)}
          if(f.hush>0){ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText(f.iced>0?'❄️':'🔇',f.x+r+4,f.y-r-2);if(f.iced>0){ctx.strokeStyle='#bfefff';ctx.lineWidth=2;ctx.setLineDash([4,5]);ctx.beginPath();ctx.arc(f.x,f.y,17,0,7);ctx.stroke();ctx.setLineDash([])}}
          if(f.hp<f.max){ctx.fillStyle='#0e2f3a88';ctx.fillRect(f.x-12,f.y-r-10,24,4);ctx.fillStyle='#7ee08a';ctx.fillRect(f.x-12,f.y-r-10,24*f.hp/f.max,4)}ctx.restore()}
        strip(MAP.cover,(p,d)=>{const n=Math.round(d/14);if(n%2)return;for(let i=0;i<5;i++){const a=i*1.257+n+Math.sin(tt+n)*.06;ctx.fillStyle=i%2?'#2f7f3fdd':'#3f9a4fdd';ctx.beginPath();ctx.ellipse(p.x+Math.cos(a)*11,p.y+Math.sin(a)*11-4,15,6,a,0,7);ctx.fill()}});
        for(const q of rolls)if(q.x!=null){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(-q.t*9);if(TW[q.w].of){ctx.fillStyle='#24304a';ctx.beginPath();ctx.arc(0,0,11,0,7);ctx.fill();ctx.fillStyle='#fff';for(const [a,b] of[[-3,-4],[3,-4],[0,1]]){ctx.beginPath();ctx.arc(a,b,1.8,0,7);ctx.fill()}}else{ctx.fillStyle='#8a5a30';ctx.beginPath();ctx.roundRect(-11,-9,22,18,6);ctx.fill();ctx.fillStyle='#3a2a20';ctx.fillRect(-7,-9,3,18);ctx.fillRect(4,-9,3,18)}ctx.restore()}
        for(const sh of shots){if(sh.tw>=0&&TW[sh.tw].far){ctx.font='15px sans-serif';ctx.textAlign='center';ctx.save();ctx.translate(sh.x,sh.y);if(sh.tg.x>sh.x)ctx.scale(-1,1);ctx.fillText(TW[sh.tw].icon,0,5+Math.sin(tt*18)*2);ctx.restore();continue}ctx.fillStyle=['#2e3a44','#bfe9ff','#8a6a3a','#5fb4ff','#ff8a2a'][sh.tw]||K(sh.tw).col;ctx.beginPath();ctx.arc(sh.x,sh.y,K(sh.tw).of?6.5:sh.tw>=2?5:3.5,0,7);ctx.fill()}
        for(const q of waves){ctx.globalAlpha=1-q.t/.35;ctx.strokeStyle=q.c;ctx.lineWidth=4;for(const k of[1,.7]){ctx.beginPath();ctx.arc(q.x,q.y,Math.max(1,q.r*q.t/.35*k),0,7);ctx.stroke()}ctx.globalAlpha=1}
        for(const z of zaps){ctx.lineCap=ctx.lineJoin='round';ctx.globalAlpha=Math.min(1,z.t*10);for(const [w,c] of[[z.w+3,z.c+'66'],[z.w,z.c],[1,'#fff']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();z.p.forEach(([x,y],i)=>{if(!i){ctx.moveTo(x,y);return}const [a,b]=z.p[i-1];if(z.zig)for(let k=1;k<4;k++)ctx.lineTo(a+(x-a)*k/4+Math.sin(k*9+x)*5,b+(y-b)*k/4+Math.cos(k*7+y)*5);ctx.lineTo(x,y)});ctx.stroke()}ctx.globalAlpha=1}
        A.drawParts(ctx,parts);
        if(MAP.sand&&sandT>TWIST.calm){const k=Math.min(1,(sandT-TWIST.calm)*2,(TWIST.calm+TWIST.gust-sandT)*2);ctx.fillStyle='#d99a4a';ctx.globalAlpha=.3*k;ctx.fillRect(0,0,W,vh);ctx.globalAlpha=.55*k;ctx.fillStyle='#fff0cc';for(let i=0;i<46;i++){const x=W-((tt*(260+i%7*50)+i*83)%(W+80))+40,y=(i*71+Math.sin(tt*2+i)*12)%vh;ctx.fillRect(x,y,18+i%4*8,1.6)}ctx.globalAlpha=1}
        // speed button: one arrow per speed step
        ctx.fillStyle=speed>1?'#ffc93c':'#0e2f3acc';ctx.beginPath();ctx.roundRect(W-66,20,60,28,9);ctx.fill();ctx.fillStyle=speed>1?'#0e2f3a':'#fff';for(let i=0;i<speed;i++){const x=W-60+i*9;ctx.beginPath();ctx.moveTo(x,28);ctx.lineTo(x+8,34);ctx.lineTo(x,40);ctx.fill()}
        ctx.textAlign='right';ctx.font='400 16px "Lilita One",sans-serif';ctx.fillText(speed+'×',W-11,40);
        // the shop: the towers that are switched on, a heart and Sell
        const by=vh-BAR,s=spots[sel],cw=W/COLS;ctx.fillStyle='#0b2530';ctx.fillRect(0,by-26,W,BAR+26);
        const chip=(x,y,w,h,on)=>{ctx.fillStyle=on?'#ffc93c':'#1f4a5a';ctx.beginPath();ctx.roundRect(x,y,w,h,8);ctx.fill();ctx.fillStyle=on?'#0e2f3a':'#fff'};
        if(mix){const tw=W/TCOLS;mix.list.forEach((k,i)=>{const T=K(k),o=other(k),x=(i%TCOLS)*tw+2,y=by+(i/TCOLS|0)*PR+2+po,ok=best(k)>=0,on=i===mix.i;ctx.globalAlpha=ok?1:.6;chip(x,y-po,tw-4,PR-4,on);ctx.textAlign='left';ctx.font='17px sans-serif';ctx.fillText(T.arms?o.icon:T.icon,x+5,y+21);ctx.font='800 13px Nunito,sans-serif';ctx.fillText(T.name,x+29,y+13,tw-36);if(!on)ctx.fillStyle='#ffd34a';ctx.font='800 11px Nunito,sans-serif';ctx.fillText('+ '+(o.icons||o.name),x+29,y+25,tw-36);ctx.globalAlpha=1})}
        else if(panel){const tw=W/TCOLS;TAC.forEach((q,i)=>{const x=(i%TCOLS)*tw+2,y=by+(i/TCOLS|0)*PR+2+po,ok=s.lv>=tacLv(i,s),on=(s.tac||0)===i;ctx.globalAlpha=ok?1:.6;chip(x,y-po,tw-4,PR-4,on);ctx.textAlign='left';ctx.font='15px sans-serif';ctx.fillText(ok?q.icon:'🔒',x+7,y+20);ctx.font='800 13px Nunito,sans-serif';ctx.fillText(q.name,x+29,ok?y+20:y+13,tw-36);if(!ok){ctx.fillStyle='#ffd34a';ctx.font='800 11px Nunito,sans-serif';ctx.fillText('Level '+tacLv(i,s),x+29,y+25)}ctx.globalAlpha=1;
          if(tsel===i){ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(x+1,y+1-po,tw-6,PR-6,7);ctx.stroke()}})}
        else cells().forEach((i,n)=>{if(i===undefined)return;const x=(n%COLS)*cw+2,y=by+(n/COLS|0)*ROW+2;
          if(i===MORE){ctx.fillStyle='#2a9d8f';ctx.beginPath();ctx.roundRect(x,y,cw-4,ROW-4,8);ctx.fill();ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='800 11.5px Nunito,sans-serif';ctx.fillText('More',x+cw/2-2,y+11.5,cw-7);const g=TOWERS.some((t,k)=>Math.floor(k/PER)!==page&&GOOD.includes(BASE[t].id));ctx.font='800 11px Nunito,sans-serif';ctx.fillText((g?'⭐ ':'')+(page+1)+'/'+PAGES,x+cw/2-2,y+ROW-8,cw-7);return}
          const T=SHOP[i],on=i===pick,c=i===HEART?heartCost():i===SELL?(s.tw!=null?worth(s):0):T.cost,ok=i===SELL?s.tw!=null:gold>=c;
          chip(x,y,cw-4,ROW-4,on);if(i<HEART&&GOOD.includes(T.id)){ctx.strokeStyle='#ffd34a';ctx.lineWidth=1.8;ctx.beginPath();ctx.roundRect(x+1,y+1,cw-6,ROW-6,7);ctx.stroke()}ctx.fillStyle=on?'#0e2f3a':'#fff';const pc=on?(ok?'#0e2f3a':'#a3261b'):ok?'#ffd34a':'#ff9d9d',cost=i===SELL?(c?'+'+c:'pick one'):String(c);
          if(COLS>5){ctx.textAlign='center';ctx.font='800 10.5px Nunito,sans-serif';ctx.fillText(T.name.replace(' tower',''),x+cw/2-2,y+11,cw-7);ctx.font='12px sans-serif';if(i!==SELL||c){ctx.fillText(T.icon,x+11,y+ROW-8);ctx.fillStyle=pc;ctx.font='800 12px Nunito,sans-serif';ctx.fillText(cost,x+cw/2+7,y+ROW-8,cw-27)}else{ctx.fillStyle=pc;ctx.font='800 10px Nunito,sans-serif';ctx.fillText(cost,x+cw/2-2,y+ROW-7,cw-7)}return}
          ctx.textAlign='left';ctx.font='15px sans-serif';ctx.fillText(T.icon,x+3,y+21);ctx.font='800 12px Nunito,sans-serif';ctx.fillText(T.name,x+22,y+13,cw-28);ctx.fillStyle=pc;ctx.fillText(i===SELL?cost:cost+' gold',x+22,y+26,cw-28)});
        const tacBtn=canTac(s),mixBtn=canMix(s),mixInfo=()=>{const T=K(mix.list[mix.i]),o=other(mix.list[mix.i]),q=spots[mix.to];return`${K(s.tw).name} + ${o.name} = ${T.name}${q?' level '+Math.min(TOP,mixLv(s.lv,q.lv)):''}. ${q?'Tap again or Build to merge':'Build a '+o.name+' first'}`},info=mix?mixInfo():pick===MERGE?(mixBtn?'Build: choose what to merge with':'Pick a tower that can merge'):panel?`${TAC[tsel].name}: shoots ${TAC[tsel].desc}`:pick===TACT?(tacBtn?'Build: choose a tactic':'Pick a tower to choose its tactic'):pick===HEART?`One more heart for ${heartCost()} gold`:pick===SELL?(s.tw!=null?`Sell this ${K(s.tw).name} for ${worth(s)} gold`:'Pick a tower to sell'):s.tw==null?`${TW[tower].name}: ${TW[tower].desc}`:s.lv<TOP?`${K(s.tw).name}${K(s.tw).icons?' '+K(s.tw).icons:''} level ${s.lv}. Build for level ${s.lv+1}: ${upCost(s)} gold`:`${K(s.tw).name} level ${s.lv}: the highest there is!`;
        // the info line; with buttons next to it, it goes on two lines
        const bw=(tacBtn?TBW+3:0)+(mixBtn?MBW+3:0),iw=W-bw-12;ctx.textAlign='center';ctx.font='800 14px Nunito,sans-serif';ctx.fillStyle='#ffe48a';
        if(ctx.measureText(info).width<=iw)ctx.fillText(info,6+iw/2,by-8);
        else{ctx.font='800 12px Nunito,sans-serif';const ws=info.split(' ');let a='',n=0;while(n<ws.length-1&&ctx.measureText(a+ws[n]).width<ctx.measureText(info).width/2+6)a+=ws[n++]+' ';ctx.fillText(a.trim(),6+iw/2,by-15,iw);ctx.fillText(ws.slice(n).join(' '),6+iw/2,by-3,iw)}
        if(tacBtn){chip(W-TBW-3,by-24,TBW,22,panel||pick===TACT);ctx.font='800 12px Nunito,sans-serif';ctx.fillText(panel?'✕ Close':`${TAC[s.tac||0].icon} ${s.lv>=2||TOP<2||s.tac?TAC[s.tac||0].name:'Tactics'}`,W-TBW/2-3,by-9,TBW-10)}
        if(mixBtn){const x=W-3-(tacBtn?TBW+3:0)-MBW,rdy=!mix&&spots.some((q,i)=>i!==sel&&q.tw!=null&&mixOf(s.tw,q.tw)!==-1);chip(x,by-24,MBW,22,!!mix||pick===MERGE);if(rdy&&pick!==MERGE){ctx.strokeStyle='#7ee08a';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x+1,by-23,MBW-2,20,7);ctx.stroke()}ctx.font='800 12px Nunito,sans-serif';ctx.fillText(mix?'✕ Close':'🧪 Merge',x+MBW/2,by-9,MBW-8)}
        ctx.textAlign='center';ctx.font='400 22px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.min(1,1.1-p.t);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*24);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*24)}ctx.globalAlpha=1}
    }}
});
})();
