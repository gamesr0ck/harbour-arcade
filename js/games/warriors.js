// Warrior Village: build a village with gold, summon warriors from its buildings, and knock down the enemy fort on the other side.
(()=>{
const A=Arcade,W=A.W;
// What you can build. cost: first level, from: the level of the game that unlocks it, makes: the warrior it trains.
const BUILD=[
 {id:'barracks',name:'Barracks',icon:'⚔️',cost:50,from:1,makes:'knight',roof:'#c8553d',desc:'Trains knights'},
 {id:'mine',name:'Gold mine',icon:'⛏️',cost:55,from:1,gold:1.3,roof:'#d8a530',desc:'Digs up gold for you'},
 {id:'house',name:'House',icon:'🏠',cost:45,from:1,room:4,roof:'#4f8fc8',desc:'Room for a bigger army'},
 {id:'range',name:'Archery',icon:'🏹',cost:70,from:1,makes:'archer',roof:'#3f9a55',desc:'Trains archers. They can hit flyers'},
 {id:'tower',name:'Watchtower',icon:'🗼',cost:80,from:1,shot:{dmg:9,every:1,range:150},roof:'#7a6a8a',desc:'Shoots enemies near your castle'},
 {id:'hut',name:'Healer hut',icon:'💚',cost:90,from:2,makes:'healer',roof:'#5fc08a',desc:'Trains healers'},
 {id:'stable',name:'Stable',icon:'🐴',cost:110,from:3,makes:'rider',roof:'#a8703c',desc:'Trains fast riders'},
 {id:'wall',name:'Castle wall',icon:'🧱',cost:70,from:3,wall:200,fix:3,roof:'#8a8f98',desc:'More HP for your castle, and it gets repaired'},
 {id:'smith',name:'Blacksmith',icon:'🔨',cost:120,from:4,forge:.12,roof:'#5a5f6a',desc:'Makes all your warriors stronger'},
 {id:'mage',name:'Magic tower',icon:'🧙',cost:140,from:5,makes:'wizard',roof:'#7a4fc8',desc:'Trains wizards. Their magic hits groups'},
 {id:'cave',name:'Giant cave',icon:'🗿',cost:180,from:6,makes:'giant',roof:'#7a8a5a',desc:'Trains huge giants'},
 {id:'nest',name:'Dragon nest',icon:'🐉',cost:260,from:8,makes:'dragon',roof:'#d8433c',desc:'Trains dragons that fly and breathe fire'}];
// Your warriors at level 1. They get the level of their building. room: places in your army, wait: seconds between two of them.
const MEN={
 hero:{name:'You',icon:'👑',cost:0,hp:170,dmg:17,every:.7,range:15,sp:30,room:0,wait:25,col:'#ffd34a'},
 knight:{name:'Knight',icon:'⚔️',cost:25,hp:62,dmg:9,every:.8,range:14,sp:24,room:1,wait:1,col:'#c8553d'},
 archer:{name:'Archer',icon:'🏹',cost:35,hp:30,dmg:9,every:1,range:88,sp:23,room:1,wait:1.4,air:1,col:'#3f9a55'},
 healer:{name:'Healer',icon:'💚',cost:50,hp:42,heal:11,every:1,range:60,sp:23,room:1,wait:3,col:'#5fc08a'},
 rider:{name:'Rider',icon:'🐴',cost:55,hp:110,dmg:21,every:.9,range:16,sp:52,room:2,wait:2,col:'#a8703c'},
 wizard:{name:'Wizard',icon:'🧙',cost:80,hp:44,dmg:19,every:1.5,range:78,sp:21,room:2,splash:28,wait:2.5,air:1,col:'#7a4fc8'},
 giant:{name:'Giant',icon:'🗿',cost:130,hp:360,dmg:30,every:1.4,range:18,sp:15,room:3,splash:20,wait:5,col:'#7a8a5a'},
 dragon:{name:'Dragon',icon:'🐉',cost:200,hp:270,dmg:27,every:.9,range:56,sp:30,room:4,splash:22,wait:6,air:1,fly:1,col:'#d8433c'}};
// Enemies on level 1. cost: what the enemy fort pays to send one. armor: taken off every hit.
const FOE={
 crab:{name:'Crab',icon:'🦀',cost:10,gold:6,hp:38,dmg:6,every:.9,range:13,sp:22,col:'#d9563c'},
 gull:{name:'Gull',icon:'🐦',cost:15,gold:8,hp:30,dmg:7,every:1,range:22,sp:36,air:1,fly:1,col:'#f4f1e8'},
 urchin:{name:'Urchin',icon:'🟣',cost:17,gold:9,hp:28,dmg:8,every:1.2,range:80,sp:19,air:1,col:'#6a3f8a'},
 lob:{name:'Lobster',icon:'🦞',cost:28,gold:14,hp:105,dmg:13,every:1,range:15,sp:18,armor:4,col:'#a8324a'},
 jelly:{name:'Jellyfish',icon:'🪼',cost:24,gold:12,hp:50,heal:9,every:1,range:60,sp:18,col:'#ff9ac8'},
 puffer:{name:'Puffer',icon:'🐡',cost:20,gold:10,hp:46,dmg:42,every:1,range:13,sp:34,boom:36,col:'#f2c541'},
 shark:{name:'Shark',icon:'🦈',cost:75,gold:36,hp:350,dmg:26,every:1.3,range:18,sp:15,splash:18,col:'#6a8aa0'},
 king:{name:'Crab King',icon:'👑',cost:0,gold:120,hp:750,dmg:32,every:1.3,range:20,sp:13,splash:26,armor:3,boss:1,col:'#e8324a'},
 kraken:{name:'Kraken',icon:'🐙',cost:0,gold:250,hp:800,dmg:20,every:1.2,range:46,sp:10,splash:28,air:1,boss:1,col:'#7a3fa8'}};
// The levels. mul: enemy HP and damage, rate: points a second that the fort spends on enemies, hp: of the fort.
const LEVELS=[
 {name:'Crab Beach',icon:'🏖️',mul:1,rate:2.2,hp:1500,foes:'crab',sky:['#7fc8e8','#f6e2b0'],land:['#e9cf98','#d9b77a']},
 {name:'Gull Cliffs',icon:'🐦',mul:1.05,rate:2.6,hp:2000,foes:'crab crab gull',sky:['#8fd0f0','#dff2f8'],land:['#9cc874','#7fb05a']},
 {name:'Urchin Reef',icon:'🟣',mul:1.1,rate:3,hp:2500,foes:'crab crab urchin',boss:'shark',sky:['#4fb8c8','#bff0e8'],land:['#e8c8a8','#d0a888']},
 {name:'Lobster Rocks',icon:'🦞',mul:1.15,rate:3.3,hp:3000,foes:'crab lob urchin',sky:['#f0a878','#f8dcb0'],land:['#c89878','#a87858']},
 {name:"King's Camp",icon:'👑',mul:1.15,rate:3.5,hp:3300,foes:'crab lob gull crab',boss:'king',sky:['#e87868','#f8c888'],land:['#d8a868','#b88848']},
 {name:'Jelly Swamp',icon:'🪼',mul:1.2,rate:3.7,hp:3600,foes:'crab lob jelly urchin',sky:['#5a7a68','#a8c8a0'],land:['#6a8a58','#4f6f48']},
 {name:'Puffer Bay',icon:'🐡',mul:1.2,rate:3.7,hp:4000,foes:'crab puffer gull urchin',boss:'shark',sky:['#5fa8e8','#f8e8a8'],land:['#f0d890','#d8b868']},
 {name:'Shark Harbour',icon:'🦈',mul:1.18,rate:3.4,hp:4200,foes:'lob shark jelly crab gull',sky:['#3f5f88','#90a8c0'],land:['#8a8f98','#6a707a']},
 {name:'Storm Castle',icon:'⛈️',mul:1.16,rate:3.2,hp:4300,foes:'lob gull urchin puffer jelly shark',boss:'king',storm:1,sky:['#3a4460','#6a7890'],land:['#5f7068','#4a5850']},
 {name:"Kraken's Fortress",icon:'🐙',mul:1.15,rate:2.9,hp:4400,foes:'crab lob gull urchin puffer jelly shark',boss:'kraken',night:1,sky:['#16204a','#5a3f7a'],land:['#4a4070','#383058']}];
const HARD=[{name:'Normal',foe:1,rate:1},{name:'Easy',foe:.8,rate:.75},{name:'Super hard',foe:1.25,rate:1.3}];
// STARS: seconds for 2 and for 3 stars. FIRST: the part of its points that the fort starts with. START gold, PAY: gold a second without mines, ARMY: places without houses, GROW: what each level adds to a warrior, LATE: what every minute adds to the enemies and to how many come.
const START=150,PAY=3,ARMY=8,GROW=.3,MAXLV=5,FIRST=.2,LATE={mul:.06,rate:.3},CASTLE={hp:500,dmg:12,every:1,range:95},FORT={dmg:12,every:1,range:85,splash:24},
 RAGE=[.66,.33],RAGERS=14,BOSSAT=.5,SELLS=.5,STARS=[360,240],NEXT={mul:1.18,hp:1.25,gold:150},PLOTS=8;
const menAt=(k,lv)=>1+GROW*(lv-1),upCost=(B,lv)=>Math.round(B.cost*(.7+.6*lv)/5)*5,foeMul=(L,H,t)=>L.mul*H.foe*(1+LATE.mul*t/60);
// The numbers for the stat book (js/books.js)
A.STATS.warriors={BUILD,MEN,FOE,LEVELS,HARD,START,PAY,ARMY,MAXLV,FIRST,LATE,CASTLE,FORT,RAGE,BOSSAT,SELLS,STARS,PLOTS,menAt,upCost,foeMul};
// S.warMap[i] = stars won on level i. A level opens when the one before it has a star.
const stars=i=>(A.S.warMap||[])[i]|0,open=i=>i===0||stars(i-1)>0,lastOpen=()=>{let i=0;while(i<LEVELS.length-1&&open(i+1))i++;return i};
const SHOW=['hero','knight','archer','healer','rider','wizard','giant','dragon'],maker=k=>BUILD.find(b=>b.makes===k);
A.TROPHIES.push(
 {id:'war1',name:'Village chief',desc:'Knock down your first fort in Warrior Village',gold:40,test:()=>stars(0)>0},
 {id:'war5',name:'King of the crabs',desc:"Beat King's Camp in Warrior Village",gold:100,test:()=>stars(4)>0},
 {id:'war10',name:'Kraken crusher',desc:'Beat all '+LEVELS.length+' levels in Warrior Village',gold:250,test:()=>LEVELS.every((l,i)=>stars(i)>0)},
 {id:'warend',name:'Fort breaker',desc:'Knock down 3 forts in one Endless game of Warrior Village',gold:120,test:e=>e.game==='warriors'&&e.endless&&e.score>=3});
let okLv=0;
const TAU=Math.PI*2,el=(c,x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()},bx=(c,x,y,w,h,f,r=0)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},ln=(c,x,y,X,Y,f,w=2)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
const poly=(c,f,...p)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()};
// Pictures of everyone, facing right, feet at 0,0. st: 0 to 1 just after a hit (swings the weapon), w: walking wobble.
function person(c,col,st,w,hat){const l=Math.sin(w)*3;ln(c,-2,-6,-2-l,0,'#3a3040',2.6);ln(c,2,-6,2+l,0,'#3a3040',2.6);bx(c,-5,-15,10,10,col,3);el(c,0,-19,4.6,4.6,'#f2c79a');c.fillStyle='#22202a';c.fillRect(1,-20,1.5,2);c.fillRect(3.4,-20,1.2,2);hat&&hat()}
const ART={
 knight(c,st,w){person(c,'#c8553d',st,w,()=>{c.fillStyle='#b8c0cc';c.beginPath();c.arc(0,-20,5,Math.PI,0);c.fill();c.fillRect(-5,-21,10,1.8);ln(c,0,-25,-3,-29,'#e8324a',2.4)});c.save();c.translate(5,-11);c.rotate(-.7+st*1.7);ln(c,0,0,0,-12,'#e8eef4',2.4);ln(c,-3,-2,3,-2,'#8a6a3a',2);c.restore();bx(c,-8,-14,5,8,'#8fa8c8',2)},
 archer(c,st,w){person(c,'#3f9a55',st,w,()=>poly(c,'#2f7a42',-6,-20,5,-21,-3,-27));c.strokeStyle='#8a5a32';c.lineWidth=2;c.beginPath();c.arc(5,-11,7,-1.3,1.3);c.stroke();ln(c,7,-18,7-st*5,-11,'#fff',.8);ln(c,7-st*5,-11,7,-4,'#fff',.8)},
 healer(c,st,w){person(c,'#f4f8f4',st,w,()=>{bx(c,-5,-25,10,4,'#5fc08a',2)});ln(c,7,0,7,-20,'#a8804a',2);el(c,7,-22,3.5+st*3,3.5+st*3,'#8ff0b0');c.fillStyle='#3fae70';c.fillRect(-1,-13,2,6);c.fillRect(-3,-11,6,2)},
 rider(c,st,w){const l=Math.sin(w*1.3)*4;for(const x of[-8,-5,5,8])ln(c,x,-7,x+(x%2?l:-l),0,'#7a4a24',2.6);el(c,0,-10,11,5.5,'#a8703c');poly(c,'#a8703c',7,-12,12,-22,17,-20,12,-9);poly(c,'#4a2c14',6,-13,11,-22,8,-22,4,-13);ln(c,-10,-11,-14,-5,'#4a2c14',3);c.save();c.translate(-1,-9);person(c,'#4f78c8',0,0,()=>{c.fillStyle='#d8dee8';c.beginPath();c.arc(0,-20,5,Math.PI,0);c.fill()});c.restore();ln(c,-2+st*6,-18,18+st*8,-19,'#e8d0a0',2.2)},
 wizard(c,st,w){poly(c,'#7a4fc8',-7,0,7,0,4,-15,-4,-15);el(c,0,-19,4.6,4.6,'#f2c79a');poly(c,'#f4f4f8',-4,-17,4,-17,1,-9);poly(c,'#5a34a8',-8,-22,8,-22,1,-36);el(c,1,-29,1.4,1.4,'#ffe48a');ln(c,8,0,8,-22,'#8a5a32',2);el(c,8,-25,3+st*4,3+st*4,'#c8a0ff')},
 giant(c,st,w){const l=Math.sin(w*.7)*4;bx(c,-10-l/2,-12,8,12,'#5f6f48',3);bx(c,2+l/2,-12,8,12,'#5f6f48',3);bx(c,-14,-38,28,28,'#7a8a5a',8);bx(c,-13,-18,26,7,'#8a5a32',2);el(c,3,-43,10,9,'#8fa06a');c.fillStyle='#22202a';c.fillRect(5,-46,2.4,3);c.fillRect(10,-46,2,3);ln(c,4,-39,10,-39,'#3a4428',1.6);c.save();c.translate(12,-30);c.rotate(-.5+st*1.9);ln(c,0,0,2,-22,'#8a5a32',5);el(c,3,-25,6,7,'#6a4424');c.restore()},
 dragon(c,st,w){c.translate(0,-34+Math.sin(w)*3);const f=Math.sin(w*1.6)*10;poly(c,'#a82a2a',-2,-3,-16,-18-f,-20,-4);poly(c,'#d8433c',-8,3,-28,4,-10,-4);el(c,0,0,13,7.5,'#d8433c');el(c,1,3,9,4,'#f2b25a');poly(c,'#d8433c',8,-3,15,-14,20,-10,12,3);el(c,18,-12,7,5,'#d8433c');el(c,24,-11,4,3,'#e8604a');c.fillStyle='#ffe48a';c.fillRect(18,-15,2.4,2.4);poly(c,'#ffe48a',14,-16,12,-22,17,-17);poly(c,'#c83a34',2,-4,-8,-22-f,12,-16-f*.6);if(st>.4)poly(c,'#ffb03a',28,-12,46,-19,50,-10,44,-4)},
 crab(c,st,w){const l=Math.sin(w*1.4)*2;for(const s of[-1,1])for(let i=0;i<3;i++)ln(c,s*(4+i*2),-4,s*(8+i*3),(i%2?l:-l)*.5,'#a8432f',1.6);el(c,0,-7,9,6,'#d9563c');el(c,11+st*4,-11,4,3.4,'#d9563c');el(c,-10,-11,3.4,3,'#d9563c');ln(c,3,-11,4,-15,'#d9563c',1.6);ln(c,-1,-11,-1,-15,'#d9563c',1.6);el(c,4,-16,2,2,'#fff');el(c,-1,-16,2,2,'#fff');c.fillStyle='#22202a';c.fillRect(4,-17,1.4,2);c.fillRect(-1,-17,1.4,2)},
 gull(c,st,w){c.translate(0,-38+Math.sin(w)*3+st*8);const f=Math.sin(w*2)*7;poly(c,'#c8d0d8',-3,-1,-12,-9-f,4,-3);el(c,0,0,10,5.5,'#f4f1e8');el(c,9,-4,4.5,4.5,'#f4f1e8');poly(c,'#f2a541',13,-5,19,-3,13,-2);poly(c,'#dfe4ea',-4,-2,-10,-14-f,7,-4);c.fillStyle='#22202a';c.fillRect(10,-6,1.6,2)},
 urchin(c,st,w){for(let i=0;i<12;i++){const a=i/12*TAU+w*.1;ln(c,0,-9,Math.cos(a)*(12+st*3),-9+Math.sin(a)*(12+st*3),'#4a2a68',1.8)}el(c,0,-9,7.5,7.5,'#6a3f8a');el(c,3,-11,2.2,2.2,'#fff');el(c,-1,-11,2.2,2.2,'#fff');c.fillStyle='#22202a';c.fillRect(3,-12,1.4,2);c.fillRect(-1,-12,1.4,2)},
 lob(c,st,w){const l=Math.sin(w)*2;for(const x of[-5,0,5])ln(c,x,-5,x+l,0,'#7a1f34',2);poly(c,'#8a2840',-8,-8,-17,-3,-17,-13);bx(c,-9,-17,18,12,'#a8324a',5);bx(c,-8,-18,15,5,'#8f98a8',2);el(c,8,-18,5,5,'#a8324a');ln(c,10,-22,16,-28,'#a8324a',1.2);el(c,15+st*5,-14,6,4.5,'#c8405a');c.fillStyle='#fff';c.fillRect(8,-20,2.4,2.4)},
 jelly(c,st,w){c.translate(0,-6+Math.sin(w)*2);for(const x of[-6,-2,2,6])ln(c,x,-8,x+Math.sin(w+x)*2,3,'#ffb8d8',2);c.fillStyle='#ff9ac8';c.beginPath();c.arc(0,-9,9.5,Math.PI,0);c.fill();el(c,-3,-13,2.6,1.8,'#ffd8ea');c.fillStyle='#22202a';c.fillRect(1,-12,1.6,2.4);c.fillRect(5,-12,1.6,2.4);if(st>0){c.globalAlpha=st*.5;c.strokeStyle='#8ff0b0';c.lineWidth=2;c.beginPath();c.arc(0,-8,12+(1-st)*16,0,TAU);c.stroke();c.globalAlpha=1}},
 puffer(c,st,w){for(let i=0;i<10;i++){const a=i/10*TAU;ln(c,0,-10,Math.cos(a)*13,-10+Math.sin(a)*13,'#c89a28',1.6)}el(c,0,-10,10,10,'#f2c541');el(c,0,-6,7.5,5,'#fff3c8');poly(c,'#e0a830',-9,-10,-17,-15,-17,-5);el(c,4,-13,3,3,'#fff');c.fillStyle='#22202a';c.fillRect(4,-14,2,2.6);ln(c,1,-17,7,-16,'#8a5a10',1.6)},
 shark(c,st,w){const l=Math.sin(w*.8)*3;bx(c,-8-l/2,-9,6,9,'#54707f',2);bx(c,3+l/2,-9,6,9,'#54707f',2);poly(c,'#54707f',-12,-20,-24,-32,-20,-12);el(c,0,-22,17,14,'#6a8aa0');poly(c,'#54707f',-4,-33,-8,-46,6,-34);el(c,5,-15,10,7,'#e4ecf2');poly(c,'#fff',6,-20,18+st*3,-20,9,-13);el(c,8,-27,2.6,2.6,'#fff');c.fillStyle='#22202a';c.fillRect(8,-28,2,2.6)},
 king(c,st,w){c.scale(2.5,2.5);ART.crab(c,st,w);poly(c,'#ffd34a',-6,-15,-7,-22,-3,-18,1,-24,5,-18,9,-22,8,-15);el(c,1,-18,1.2,1.2,'#e8324a')},
 kraken(c,st,w){for(let i=0;i<6;i++){const x=-25+i*10;c.strokeStyle=i%2?'#6a3294':'#8a4fb8';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x*.5,-22);c.quadraticCurveTo(x*1.2,-10,x*1.3+Math.sin(w+i)*5,0);c.stroke()}el(c,0,-42,22,26,'#7a3fa8');el(c,-8,-56,5,4,'#a070cc');for(const x of[1,13]){el(c,x,-40,5,6,'#ffe48a');c.fillStyle='#22202a';c.fillRect(x,-43,2.6,6)}ln(c,-3,-49,5,-46,'#4a2068',2.4);ln(c,18,-49,11,-46,'#4a2068',2.4);ln(c,16,-22,34+st*12,-34+st*16,'#8a4fb8',6)}};
const TALL={giant:54,shark:46,king:62,kraken:72,dragon:56,gull:54,wizard:38,rider:36};
function plotArt(c,B,lv){// a little building in a 40 x 34 box around 0,0 (its foot)
  const h=12+lv*1.2;bx(c,-14,-h,28,h,'#f0dcb8',2);c.fillStyle='#00000018';c.fillRect(4,-h,10,h);poly(c,B.roof,-18,-h,0,-h-13,18,-h);bx(c,-4,-9,8,9,'#7a5236',2);
  if(B.id==='tower'||B.id==='mage'){bx(c,5,-h-12,8,h+12,'#d8cbb8',1);poly(c,B.roof,2,-h-12,9,-h-21,16,-h-12)}}
A.register({
  id:'warriors',name:'Warrior Village',tag:'Build a village, summon warriors and knock down the enemy fort!',
  blurb:'Build a village with gold mines, houses, barracks and more. Then summon knights, archers, wizards and even dragons to fight the sea monsters and knock down their fort. Keep your own castle safe!',
  how:['Tap an empty spot in your village to build something. Time stops while you choose','Tap a warrior at the bottom to summon it. Every warrior needs its own building, and you can fight too: tap the crown!','Your army waits by the castle until you tap Attack! Get a big army first, then attack together. Tap Hold back to call them home','Tap a building to upgrade it, up to level '+MAXLV+'. Its warriors get stronger','Gold mines give you more gold, and houses let you have a bigger army','Only archers, wizards and dragons can hit flyers','The fort gets angry when it is hurt, and sends a lot of enemies at once','Knock down the fort to win. Win in '+STARS[1]/60+' minutes for 3 stars, or '+STARS[0]/60+' for 2. Each level you beat opens the next one and new buildings','No mouse? Arrows pick, OK (Space) does it, and Speed makes it go faster'],
  pad:['left','right','up','down','jump','pet'],jumpLabel:'OK',petLabel:'Speed',topdown:true,grid:true,fmt:s=>s+(s===1?' fort':' forts'),
  opts:[{key:'warMap',
      get label(){const i=A.opt('warMap');if(LEVELS[i]&&open(i)){okLv=i;const n=BUILD.filter(b=>b.from===i+1&&i);return'Level'+(n.length?': new '+n.map(b=>b.name).join(' and '):'')}A.S.opt.warMap=open(okLv)?okLv:lastOpen();return LEVELS[i]?`🔒 Beat ${LEVELS[i-1].name} to open ${LEVELS[i].name}`:'Level'},
      get items(){return LEVELS.map((m,i)=>open(i)?`${m.icon} ${i+1}. ${m.name}${stars(i)?' '+'⭐'.repeat(stars(i)):''}`:`🔒 ${i+1}. ${m.name}`)}},
    {key:'warHard',label:'Difficulty',items:HARD.map(h=>h.name)},{key:'warMode',label:'Forts',items:['One fort','Endless ♾']}],
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7fc8e8');g.addColorStop(1,'#f6e2b0');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#9cc874';c.fillRect(0,h-18,w,18);
    for(const [x,s,k]of[[22,1,'knight'],[42,1,'wizard'],[w-26,-1,'crab'],[w-50,-1,'lob']]){c.save();c.translate(x,h-7);c.scale(s,1);ART[k](c,.3,1);c.restore()}},
  create(env){
    const mi=LEVELS[A.opt('warMap')]&&open(A.opt('warMap'))?A.opt('warMap'):lastOpen(),L=LEVELS[mi],H=HARD[A.opt('warHard')]||HARD[0],endless=A.opt('warMode')===1;
    const HOLD=140,BAR=48,VIL=50,PW=W/PLOTS,CX=30,FX=W-30,EDGE=24;
    const field=()=>env.viewH-BAR-VIL,mid=()=>Math.max(field()-Math.min(150,(field()-64)*.8)/2-10,96),half=()=>Math.min(150,(field()-64)*.8)/2;
    let gold=START,t=0,castle=CASTLE.hp,fort=L.hp,fortMax=L.hp,forts=0,extra=1,pts=8,next=null,raged=0,bossed=false,done=false,speed=1,uid=0,shake=0,fshake=0,ccd=0,fcd=0;
    let attack=false,hinted=false;let units=[],shots=[],parts=[],pops=[],prev={},panel=null,row=0,col=0,note='',noteT=0;const wait={},kinds=L.foes.split(' '),tcd=Array(PLOTS).fill(0);
    const plots=Array.from({length:PLOTS},()=>null);plots[0]={b:'barracks',lv:1,paid:BUILD[0].cost};
    const B=p=>BUILD.find(b=>b.id===p.b),sum=f=>plots.reduce((n,p)=>n+(p&&B(p)[f]||0)*(p?p.lv:0),0);
    const castleMax=()=>CASTLE.hp+sum('wall'),room=()=>ARMY+sum('room'),used=()=>units.reduce((n,u)=>n+(u.s>0?u.d.room:0),0),income=()=>PAY+sum('gold'),forge=()=>1+sum('forge');
    const lvOf=k=>k==='hero'?1+Math.floor(plots.reduce((n,p)=>n+(p?p.lv:0),0)/6):Math.max(0,...plots.map(p=>p&&B(p).makes===k?p.lv:0));
    const say=s=>{note=s;noteT=2.2},pop=(x,y,txt,big)=>pops.push({x,y,t:0,txt,big});
    const order=()=>{attack=!attack;hinted=true;say(attack?'Attack!':'Hold: your army waits by the castle');A.sfx&&A.sfx('click')};
    const spread=()=>(Math.random()*2-1)*half()*.85;
    function add(s,k,x,mul){const d=s>0?MEN[k]:FOE[k],u={id:++uid,s,k,d,x:x==null?(s>0?CX+18:FX-18):x,o:spread()*(d.boss?.3:1),hp:d.hp*mul,max:d.hp*mul,dmg:(d.dmg||0)*mul,heal:(d.heal||0)*mul,cd:.3,st:0,w:Math.random()*6,hit:0,face:s};units.push(u);return u}
    function summon(k){const d=MEN[k],lv=lvOf(k);if(!lv){const b=maker(k);say(b.from>mi+1?`${d.name}: opens on level ${b.from}`:`Build ${/^[AEIOU]/.test(b.name)?'an':'a'} ${b.name} first!`);return false}
      if(k==='hero'&&units.some(u=>u.k==='hero')){say('You are already fighting!');return false}
      if(wait[k]>0){if(k==='hero')say('You need to rest first');return false}if(gold<d.cost){say('Not enough gold');return false}
      if(d.room&&used()+d.room>room()){say('Your army is full. Build or upgrade a House!');return false}
      gold-=d.cost;wait[k]=k==='hero'?0:d.wait;add(1,k,null,menAt(k,lv)*forge());A.sfx&&A.sfx('click');return true}
    const canBuild=b=>b.from<=mi+1&&!(b.makes&&plots.some(p=>p&&p.b===b.id));
    function build(i,b){if(b.from>mi+1){say(`${b.name} opens on level ${b.from}`);return false}if(!canBuild(b)){say('You already have one. Upgrade it!');return false}if(gold<b.cost){say('Not enough gold');return false}
      gold-=b.cost;plots[i]={b:b.id,lv:1,paid:b.cost};if(b.wall)castle+=b.wall;panel=null;A.puff(parts,(i+.5)*PW,env.viewH-BAR-12,12,'#f0dcb8',110);A.sfx&&A.sfx('coin');return true}
    function upgrade(i){const p=plots[i],b=B(p);if(p.lv>=MAXLV){say('That is the highest level');return false}const c=upCost(b,p.lv);if(gold<c){say('Not enough gold');return false}gold-=c;p.paid+=c;p.lv++;if(b.wall)castle+=b.wall;panel=null;A.puff(parts,(i+.5)*PW,env.viewH-BAR-12,14,'#ffe48a',120);return true}
    const sellFor=p=>Math.floor(p.paid*SELLS);
    function sell(i){gold+=sellFor(plots[i]);plots[i]=null;castle=Math.min(castle,castleMax());panel=null;return true}
    // The panel over the field: 12 buildings in two rows, or Upgrade, Sell and Close
    const cells=()=>plots[panel.i]?['up','sell','x']:BUILD,COL=()=>plots[panel.i]?3:6,PH=()=>plots[panel.i]?46:88,PY=()=>field()-PH()-2;
    const openPanel=i=>{panel={i,c:0};row=0;col=i};
    function choose(){const c=cells()[panel.c];if(c==='x')panel=null;else if(c==='up')upgrade(panel.i);else if(c==='sell')sell(panel.i);else build(panel.i,c)}
    function tap(x,y){const bar=env.viewH-BAR,vil=bar-VIL;
      if(x>W-62&&y<34&&!panel){speed=speed%3+1;return}
      if(x<108&&y<38&&!panel){row=-1;order();return}
      if(y>=bar){panel=null;row=1;col=Math.min(7,Math.floor(x/(W/8)));summon(SHOW[col]);return}
      if(y>=vil){const i=Math.min(PLOTS-1,Math.floor(x/PW));if(panel&&panel.i===i)panel=null;else openPanel(i);return}
      if(panel){if(y>=PY()){const n=COL(),c=Math.floor((y-PY())/44)*n+Math.floor(x/(W/n));if(cells()[c]){if(plots[panel.i]){panel.c=c;choose()}else if(panel.c===c&&panel.seen)choose();else{panel.c=c;panel.seen=true}}}else if(y<PY()-24)panel=null}}
    function keys(k){const e=n=>k[n]&&!prev[n],ok=env.pressed();if(e('pet'))speed=speed%3+1;
      if(panel){const n=COL(),N=cells().length;if(e('left'))panel.c=(panel.c+N-1)%N;if(e('right'))panel.c=(panel.c+1)%N;if(e('up'))panel.c-n>=0?panel.c-=n:panel=null;else if(e('down'))panel.c+n<N?panel.c+=n:panel=null;if(ok&&panel)choose()}
      else{if(e('left'))col=(col+7)%8;if(e('right'))col=(col+1)%8;if(e('up'))row=Math.max(-1,row-1);if(e('down'))row=Math.min(1,row+1);if(ok)row<0?order():row?summon(SHOW[col]):openPanel(col)}prev={...k}}
    const gy=u=>mid()+u.o,dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.o-b.o)*.3;
    function hurt(u,n){if(u.hp<=0)return;u.hp-=Math.max(1,n-(u.d.armor||0));u.hit=.12;if(u.hp<=0){A.puff(parts,u.x,gy(u)-10,u.d.boss?30:8,u.d.col,120);if(u.s<0){const g=u.d.gold;gold+=g;pop(u.x,gy(u)-26,'+'+g)}if(u.k==='hero'){wait.hero=MEN.hero.wait;say('You got knocked out! Back in '+MEN.hero.wait+' seconds')}if(u.d.boss){pop(W/2,mid()-70,u.d.name+' is beaten!',1);A.sfx&&A.sfx('boom')}}}
    function blast(s,x,o,n,r,main){for(const v of units)if(v.s!==s&&v.hp>0&&(v===main||Math.hypot(v.x-x,(v.o-o)*.6)<r))hurt(v,n)}
    const baseHit=(s,n)=>{if(s>0){fort-=n;fshake=.15}else{castle-=n;shake=.15}};
    function strike(u,v){u.st=1;const d=u.d;u.face=(v?v.x:u.s>0?FX:CX)>=u.x?1:-1;
      if(d.boom){u.hp=0;A.puff(parts,u.x,gy(u)-8,20,'#ffb03a',180);A.sfx&&A.sfx('hit');blast(u.s,u.x,u.o,u.dmg,d.boom,v);if(!v)baseHit(u.s,u.dmg);return}
      if(d.range>30)shots.push({s:u.s,x:u.x+u.face*8,y:gy(u)-(d.fly?34:d.boss?34:14),v,dmg:u.dmg,splash:d.splash,sp:230,col:d.col,o:u.o});
      else if(!v)baseHit(u.s,u.dmg);else if(d.splash)blast(u.s,v.x,v.o,u.dmg,d.splash,v);else hurt(v,u.dmg)}
    function move(u,dt){const d=u.d,base=u.s>0?FX-EDGE:CX+EDGE;u.cd-=dt;u.st=Math.max(0,u.st-dt*4);u.hit=Math.max(0,u.hit-dt);
      if(d.heal){let v=null,low=.99,ahead=false;for(const q of units)if(q.s===u.s&&q!==u&&q.hp>0){if((q.x-u.x)*u.s>18&&(u.s<0||attack||u.x<HOLD-40)&&!q.d.heal)ahead=true;if(q.hp/q.max<low&&dist(u,q)<d.range){low=q.hp/q.max;v=q}}
        if(v&&u.cd<=0){v.hp=Math.min(v.max,v.hp+u.heal);u.cd=d.every;u.st=1;parts.push({x:v.x,y:gy(v)-24,vx:0,vy:-60,life:.5,c:'#8ff0b0'})}
        if(ahead&&(base-u.x)*u.s>0){u.x+=u.s*d.sp*dt;u.w+=dt*8}return}
      let v=null,bd=1e9;for(const q of units)if(q.s!==u.s&&q.hp>0&&(!q.d.fly||d.air)){const n=dist(u,q);if(n<bd){bd=n;v=q}}
      const r=d.range+(v&&v.d.boss?8:0);
      if(v&&bd<=r){if(u.cd<=0){strike(u,v);u.cd=d.every}return}
      const wait=u.s>0&&!attack,line=HOLD-(d.range>30?26:0)-Math.abs(u.o)*.1;
      if(wait&&!(v&&bd<75&&v.x<HOLD+60)){if(Math.abs(u.x-line)>3){u.face=u.x<line?1:-1;u.x+=u.face*d.sp*dt;u.w+=dt*6}else u.face=1;return}
      const left=(base-u.x)*u.s;
      if(left<=Math.max(0,d.range-14)&&!(v&&bd<40)){if(u.cd<=0){strike(u,null);u.cd=d.every}return}
      u.w+=dt*(4+d.sp*.16);
      if(v&&bd<75){const dx=v.x-u.x,q=Math.abs(dx)||1;u.face=dx>=0?1:-1;if(q>6)u.x+=u.face*d.sp*dt;u.o+=Math.sign(v.o-u.o)*Math.min(Math.abs(v.o-u.o),d.sp*.8*dt)}
      else{u.face=u.s;u.x+=u.s*d.sp*dt}}
    function rage(){for(let n=RAGERS*L.rate/2;n>0;){const k=kinds[Math.floor(Math.random()*kinds.length)],c=FOE[k].cost;if(c>n&&n<10)break;const q=c>n?'crab':k;add(-1,q,FX-10-Math.random()*26,foeMul(L,H,t)*extra);n-=FOE[q].cost}pop(W/2,mid()-64,'The fort is angry!',1);A.sfx&&A.sfx('boom')}
    function fortDown(){forts++;A.puff(parts,FX,mid()-20,50,'#8a8f98',220);A.sfx&&A.sfx('boom');
      if(!endless){win();return}
      extra*=NEXT.mul;gold+=NEXT.gold;fortMax=Math.round(fortMax*NEXT.hp);fort=fortMax;raged=0;bossed=false;for(const u of units)if(u.s<0)u.hp=0;for(const u of units)if(u.s>0)u.x=Math.min(u.x,W*.45);castle=Math.min(castleMax(),castle+castleMax()*.25);pop(W/2,mid()-60,'Fort '+(forts+1)+'!',1)}
    function star(){const s=t<=STARS[1]?3:t<=STARS[0]?2:1,M=A.S.warMap=A.S.warMap||[],was=mi+1<LEVELS.length&&open(mi+1);for(let i=0;i<=mi;i++)M[i]=stars(i);M[mi]=Math.max(M[mi],s);const out=['Stars: '+'⭐'.repeat(s)];
      if(mi+1<LEVELS.length&&!was){A.S.opt=A.S.opt||{};A.S.opt.warMap=mi+1;const n=BUILD.filter(b=>b.from===mi+2);out.push(`New level: ${LEVELS[mi+1].name}!`+(n.length?` New: ${n.map(b=>b.name).join(' and ')}`:''))}A.save();return out}
    const ready=()=>!attack&&used()>=room()*.6;const time=()=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
    function win(){done=true;env.finish({place:1,score:1,cleared:true,noBest:true,big:'Victory!',title:L.name+' is yours!',lines:[...star(),`You knocked down the fort in ${time()}`],gold:Math.round((20+mi*9)*(H.foe>1?1.4:H.foe<1?.7:1)),delay:1600})}
    function lose(){done=true;castle=0;A.puff(parts,CX,mid()-20,40,'#d9b77a',200);const pc=Math.round(Math.max(0,fort)/fortMax*100);
      env.finish({place:endless&&forts?1:0,score:forts,endless,cleared:false,noBest:!endless,big:endless?forts+(forts===1?' fort':' forts'):'So close!',title:'Your castle fell!',lines:endless?[`You knocked down ${forts} ${forts===1?'fort':'forts'} in ${time()}`]:[`The fort had ${pc}% of its HP left`,'Tip: build gold mines early, and upgrade the warriors you use most'],gold:endless?Math.round(forts*(20+mi*9)*.8)+5:Math.round((100-pc)*.1)+3,delay:1400})}
    function shoot(s,x,C,dmg){let v=null,bd=C.range;for(const q of units)if(q.s!==s&&q.hp>0){const n=Math.abs(q.x-x);if(n<bd){bd=n;v=q}}if(!v)return false;shots.push({s,x,y:mid()-50,v,dmg,splash:C.splash,sp:260,col:'#3a3040',o:0});return true}
    function sim(dt){
      t+=dt;gold+=income()*dt;for(const k in wait)wait[k]=Math.max(0,wait[k]-dt);castle=Math.min(castleMax(),castle+sum('fix')*dt);
      // the enemy fort saves up points and spends them on the next enemy
      pts+=L.rate*H.rate*extra*(FIRST+LATE.rate*t/60)*dt;if(!next)next=t<20?'crab':kinds[Math.floor(Math.random()*kinds.length)];
      if(pts>=FOE[next].cost&&units.length<70){pts-=FOE[next].cost;add(-1,next,null,foeMul(L,H,t)*extra);next=null}
      while(raged<RAGE.length&&fort<fortMax*RAGE[raged]){raged++;rage()}
      if(!bossed&&L.boss&&fort<fortMax*BOSSAT){bossed=true;add(-1,L.boss,FX-14,foeMul(L,H,t)*extra);pop(W/2,mid()-92,FOE[L.boss].name+'!',1)}
      for(const u of units)if(u.hp>0)move(u,dt);
      for(let i=0;i<units.length;i++)for(let j=i+1;j<units.length;j++){const a=units[i],b=units[j];if(a.s!==b.s)continue;const dx=b.x-a.x,dy=b.o-a.o;if(Math.abs(dx)<9&&Math.abs(dy)<8){const p=dt*14*(dy===0?(i%2?1:-1):Math.sign(dy));a.o-=p;b.o+=p}}
      for(const u of units)u.o=A.clamp(u.o,-half(),half());
      ccd-=dt;if(ccd<=0&&shoot(1,CX,CASTLE,CASTLE.dmg))ccd=CASTLE.every;
      fcd-=dt;if(fcd<=0&&shoot(-1,FX,FORT,FORT.dmg*foeMul(L,H,t)*extra))fcd=FORT.every;
      plots.forEach((p,i)=>{const s=p&&B(p).shot;if(s&&(tcd[i]-=dt)<=0&&shoot(1,CX,s,s.dmg*p.lv))tcd[i]=s.every});
      for(const s of shots){const v=s.v,tx=v?v.x:s.s>0?FX:CX,ty=v?gy(v)-(v.d.fly?36:10):mid()-20,dx=tx-s.x,dy=ty-s.y,q=Math.hypot(dx,dy),m=s.sp*dt;if(v&&v.hp<=0&&!s.splash){s.dead=1;continue}
        if(q<=m+4){s.dead=1;if(!v)baseHit(s.s,s.dmg);else if(s.splash){A.puff(parts,tx,ty,6,s.col,90);blast(s.s,v.x,v.o,s.dmg,s.splash,v)}else hurt(v,s.dmg)}else{s.x+=dx/q*m;s.y+=dy/q*m;s.a=Math.atan2(dy,dx)}}
      shots=shots.filter(s=>!s.dead);units=units.filter(u=>u.hp>0);
      if(!hinted&&ready()){hinted=true;say('Your army is ready. Tap Attack!')}
      if(castle<=0)lose();else if(fort<=0)fortDown()}
    function keep(ctx,x,s,hp,max,sh){const y=mid()+8,c=s>0?['#e8d6b0','#c9b288','#3f7fc8']:['#6a6072','#4f4658','#c8324a'];ctx.save();ctx.translate(x+(sh>0?Math.sin(t*90)*2:0),y);ctx.scale(s,1);
      el(ctx,0,4,34,7,'#00000030');bx(ctx,-26,-44,52,48,c[0],2);ctx.fillStyle=c[1];for(let i=0;i<4;i++)ctx.fillRect(-26+i*14,-51,9,8);bx(ctx,-30,-60,16,64,c[0],2);bx(ctx,14,-66,16,70,c[0],2);poly(ctx,c[2],-33,-60,-22,-78,-11,-60);poly(ctx,c[2],11,-66,22,-86,33,-66);ctx.fillStyle=c[1];for(const [a,b]of[[-20,-34],[4,-30],[-6,-14],[18,-40]])ctx.fillRect(a,b,8,4);bx(ctx,-8,-20,16,24,'#4a3020',[8,8,0,0]);
      if(s<0){el(ctx,0,-32,6,5,'#f4f1e8');ctx.fillStyle='#4f4658';ctx.fillRect(-3.5,-33,2.5,2.5);ctx.fillRect(1,-33,2.5,2.5)}if(hp<max*.5){ln(ctx,-10,-44,-4,-34,'#2a2430',1.6);ln(ctx,-4,-34,-12,-26,'#2a2430',1.6);ln(ctx,18,-50,24,-40,'#2a2430',1.6)}ctx.restore();
      bx(ctx,x-27,y-98,54,13,'#0e2f3acc',6);bx(ctx,x-25,y-96,Math.max(0,hp/max)*50,9,s>0?'#4fc870':'#e8503c',4);ctx.fillStyle='#fff';ctx.font='800 8px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(Math.max(0,Math.ceil(hp)),x,y-88.5)}
    const fit=(ctx,s,x,y,w)=>ctx.fillText(s,x,y,w);
    return{
      get dbg(){return{plots,BUILD,MEN,FOE,SHOW,get units(){return units},get gold(){return gold},set gold(v){gold=v},get castle(){return castle},set castle(v){castle=v},get fort(){return fort},set fort(v){fort=v},get t(){return t},get done(){return done},get forts(){return forts},get panel(){return panel},get speed(){return speed},get row(){return row},get col(){return col},get note(){return note},mi,wait,summon,build,upgrade,sell,canBuild,order,get attack(){return attack},upCost,room,used,income,castleMax,lvOf,add,win,BAR,VIL,field,PY,COL,H}},
      update(dt){for(const q of env.taps.splice(0))if(!done&&q.x!=null)tap(q.x,q.y);if(!done)keys(env.keys);else env.pressed();
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<(p.big?1.6:.7));noteT-=dt;shake-=dt;fshake-=dt;
        if(!panel&&!done)for(let i=0;i<speed&&!done;i++)sim(dt)},
      hud(){return[['gold',Math.floor(gold)],['army',used()+'/'+room()],['gold/s','+'+income().toFixed(1)]]},
      draw(ctx,vh){
        const F=field(),M=mid(),hh=half(),bar=vh-BAR,vil=bar-VIL,now=performance.now()/1000,top=M-hh-26,g=ctx.createLinearGradient(0,0,0,top+10);g.addColorStop(0,L.sky[0]);g.addColorStop(1,L.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,top+12);
        if(L.night){ctx.fillStyle='#fff';for(let i=0;i<26;i++)ctx.fillRect((i*71)%W,(i*37)%Math.max(20,top),1.4,1.4);el(ctx,290,34,13,13,'#f4f1e8')}else if(!L.storm)el(ctx,70,30,14,14,'#ffe9a0');
        ctx.fillStyle='#ffffff55';for(let i=0;i<4;i++){const x=(i*117+now*6)%(W+80)-40,y=16+(i*29)%Math.max(20,top-20);ctx.beginPath();ctx.ellipse(x,y,26,7,0,0,TAU);ctx.ellipse(x+12,y-5,14,7,0,0,TAU);ctx.fill()}
        ctx.fillStyle=L.night?'#26336a':'#3f9ab8';ctx.fillRect(0,top-8,W,24);ctx.fillStyle='#ffffff40';for(let i=0;i<14;i++)ctx.fillRect((i*29+now*9)%W,top-4+(i*7)%14,11,1.6);
        ctx.fillStyle=L.land[0];ctx.beginPath();ctx.moveTo(0,top+14);for(let x=0;x<=W;x+=20)ctx.lineTo(x,top+12+Math.sin(x*.05+mi)*4);ctx.lineTo(W,vil);ctx.lineTo(0,vil);ctx.fill();
        ctx.fillStyle=L.land[1];for(let i=0;i<46;i++)ctx.fillRect((i*67+mi*13)%W,top+24+(i*41)%Math.max(10,vil-top-30),3+i%3,2);el(ctx,W/2,M+4,W*.47,hh*.6,L.land[1]+'66');
        keep(ctx,CX,1,castle,castleMax(),shake);keep(ctx,FX,-1,fort,fortMax,fshake);
        for(const u of[...units].sort((a,b)=>(a.d.fly||0)-(b.d.fly||0)||a.o-b.o)){const y=gy(u),h=TALL[u.k]||30;ctx.save();ctx.translate(u.x,y);el(ctx,0,0,u.d.boss?24:u.k==='giant'||u.k==='shark'?15:8,u.d.boss?6:3,'#00000030');if(u.hit>0)ctx.translate(Math.sin(now*80)*1.5,0);ctx.scale(u.face,1);
          if(u.k==='hero'){ctx.save();ctx.scale(.62,.62);A.drawAvatar(ctx,env.look,1,0,false);ctx.restore();ctx.save();ctx.translate(8,-12);ctx.rotate(-.6+u.st*1.7);ln(ctx,0,0,0,-16,'#ffe48a',3);ln(ctx,-4,-2,4,-2,'#8a6a3a',2.2);ctx.restore()}else ART[u.k](ctx,u.st,u.w);ctx.restore();
          if(u.hp<u.max||u.d.boss||u.k==='hero'){const w=u.d.boss?44:18;bx(ctx,u.x-w/2,y-h-5,w,3.4,'#0e2f3aaa',1.7);bx(ctx,u.x-w/2,y-h-5,w*Math.max(0,u.hp/u.max),3.4,u.s>0?'#4fc870':'#e8503c',1.7)}}
        for(const s of shots){ctx.save();ctx.translate(s.x,s.y);if(s.splash)el(ctx,0,0,4.5,4.5,s.col);else{ctx.rotate(s.a||0);ln(ctx,-6,0,5,0,s.col==='#3f9a55'?'#6a4424':s.col,2)}ctx.restore()}
        if(L.storm){ctx.fillStyle='#ffffff30';for(let i=0;i<40;i++)ctx.fillRect((i*53+now*80)%W,(i*97+now*420)%vil,1,8)}
        // village
        bx(ctx,0,vil,W,VIL,'#7fa858');ctx.fillStyle='#6a9248';ctx.fillRect(0,vil,W,3);ctx.textAlign='center';
        plots.forEach((p,i)=>{const x=(i+.5)*PW,on=panel?panel.i===i:row===0&&col===i;bx(ctx,x-PW/2+2,vil+4,PW-4,VIL-7,on?'#ffe48a66':'#00000018',6);if(on){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-PW/2+2,vil+4,PW-4,VIL-7,6);ctx.stroke()}
          if(!p){ctx.fillStyle='#ffffffcc';ctx.font='800 20px Nunito,sans-serif';ctx.fillText('+',x,vil+33);return}
          const b=B(p);ctx.save();ctx.translate(x,vil+38);plotArt(ctx,b,p.lv);ctx.restore();ctx.font='12px sans-serif';ctx.fillStyle='#fff';ctx.fillText(b.icon,x-12,vil+17);for(let n=0;n<MAXLV;n++)el(ctx,x-12+n*6,vil+42.5,2,2,n<p.lv?'#ffe48a':'#00000040');
          if(p.lv<MAXLV&&gold>=upCost(b,p.lv))poly(ctx,'#4ff08a',x+9,vil+16,x+14,vil+8,x+19,vil+16)});
        // warriors
        bx(ctx,0,bar,W,BAR,'#10303c');SHOW.forEach((k,i)=>{const d=MEN[k],w=W/8,x=i*w,lv=lvOf(k),busy=wait[k]>0||k==='hero'&&units.some(u=>u.k==='hero'),can=lv&&gold>=d.cost&&!busy&&(!d.room||used()+d.room<=room()),on=!panel&&row===1&&col===i;
          bx(ctx,x+2,bar+3,w-4,BAR-6,can?'#2f6f88':'#1c4454',6);if(on){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x+2,bar+3,w-4,BAR-6,6);ctx.stroke()}ctx.globalAlpha=lv?1:.45;ctx.font='16px sans-serif';ctx.fillStyle='#fff';ctx.fillText(lv?d.icon:'🔒',x+w/2,bar+20);ctx.font='800 8.5px Nunito,sans-serif';fit(ctx,d.name,x+w/2,bar+31,w-7);
          ctx.fillStyle=gold>=d.cost?'#ffe48a':'#ff9a8a';ctx.font='800 10px Nunito,sans-serif';ctx.fillText(!lv?'':wait[k]>1.5?Math.ceil(wait[k])+' s':k==='hero'?(busy?'fighting':'free'):d.cost,x+w/2,bar+42,w-6);ctx.globalAlpha=1;
          if(wait[k]>0){ctx.fillStyle='#0008';const q=wait[k]/d.wait;ctx.fillRect(x+2,bar+3,(w-4)*q,BAR-6)}});
        if(!panel){bx(ctx,W-60,6,54,24,'#0e2f3acc',8);ctx.fillStyle='#fff3e6';ctx.font='800 13px Nunito,sans-serif';ctx.fillText('▶ '+speed+'×',W-33,23)}
        if(!panel){const on=row===-1,pu=ready()?.5+.5*Math.sin(now*6):0;bx(ctx,6,6,98,28,attack?'#c8553d':'#2f6f88',9);if(on||pu){ctx.globalAlpha=on?1:pu;ctx.strokeStyle='#ffe48a';ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(6,6,98,28,9);ctx.stroke();ctx.globalAlpha=1}ctx.fillStyle='#fff';ctx.font='800 13px Nunito,sans-serif';ctx.fillText(attack?'🛡️ Hold back':'⚔️ Attack!',55,25)}
        if(panel){const p=plots[panel.i],n=COL(),y0=PY(),w=W/n;ctx.fillStyle='#0e2f3a66';ctx.fillRect(0,0,W,vil);bx(ctx,0,y0-26,W,PH()+28,'#10303cf2',[10,10,0,0]);ctx.fillStyle='#ffe48a';ctx.font='800 12px Nunito,sans-serif';const c=cells()[panel.c];
          const info=p?(b=>{const nx=p.lv+1;return p.lv>=MAXLV?`${b.name}, level ${p.lv}: the highest`:`${b.name} ${p.lv} → ${nx}: `+(b.gold?`+${(b.gold*nx).toFixed(1)} gold a second`:b.room?`room for ${b.room*nx} more`:b.shot?`${b.shot.dmg*nx} damage a shot`:b.wall?`+${b.wall*nx} castle HP`:b.forge?`warriors +${Math.round(b.forge*nx*100)}%`:`${Math.round(MEN[b.makes].hp*menAt(0,nx))} HP`+(MEN[b.makes].dmg?`, ${Math.round(MEN[b.makes].dmg*menAt(0,nx))} damage`:`, heals ${Math.round(MEN[b.makes].heal*menAt(0,nx))}`))})(B(p)):noteT>0?note:c.from>mi+1?`${c.name}: beat level ${c.from-1} to open it`:`${c.name}: ${c.desc}`;
          fit(ctx,p&&noteT>0?note:info,W/2,y0-9,W-16);
          cells().forEach((b,i)=>{const x=(i%n)*w,y=y0+Math.floor(i/n)*44,on=panel.c===i,cost=b==='up'?(p.lv<MAXLV?upCost(B(p),p.lv):null):b==='sell'||b==='x'?0:b.cost,ok=b==='up'?cost!=null&&gold>=cost:typeof b==='string'||canBuild(b)&&gold>=cost;
            bx(ctx,x+2,y+1,w-4,42,on?'#c8553d':ok?'#2f6f88':'#1c4454',7);if(on){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x+2,y+1,w-4,42,7);ctx.stroke()}ctx.globalAlpha=ok?1:.55;ctx.fillStyle='#fff';
            if(typeof b==='string'){ctx.font='800 13px Nunito,sans-serif';ctx.fillText({up:'⬆️ Upgrade',sell:'💰 Sell',x:'✖ Close'}[b],x+w/2,y+19);ctx.fillStyle='#ffe48a';ctx.font='800 12px Nunito,sans-serif';ctx.fillText(b==='up'?(cost==null?'highest':cost+' gold'):b==='sell'?'+'+sellFor(p):'',x+w/2,y+35)}
            else{const shut=b.from>mi+1,have=!shut&&!canBuild(b);ctx.font='14px sans-serif';ctx.fillText(shut?'🔒':b.icon,x+w/2,y+16);ctx.font='800 9px Nunito,sans-serif';fit(ctx,b.name,x+w/2,y+27,w-7);ctx.fillStyle=gold>=cost?'#ffe48a':'#ff9a8a';ctx.font='800 11px Nunito,sans-serif';ctx.fillText(shut?'Level '+b.from:have?'built':cost,x+w/2,y+38.5)}ctx.globalAlpha=1})}
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.lineJoin='round';
        for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/(p.big?1.6:.7));ctx.font=p.big?'400 28px "Lilita One",sans-serif':'400 12px "Lilita One",sans-serif';ctx.lineWidth=p.big?5:3;ctx.strokeStyle='#0e2f3a';const y=Math.max(p.big?44:10,p.y-p.t*18);ctx.strokeText(p.txt,p.x,y);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,y)}ctx.globalAlpha=1;
        if(noteT>0&&!panel){ctx.font='800 12px Nunito,sans-serif';const w=ctx.measureText(note).width+20;bx(ctx,W/2-w/2,vil-24,w,20,'#0e2f3ae6',10);ctx.fillStyle='#ffe48a';ctx.fillText(note,W/2,vil-10)}
      }
    };
  }
});
})();
