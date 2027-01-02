// Soldier Factory: recruits ride a belt past your machines and get a weapon or armour from each one. Then they hold the wall against waves of rusty robots.
(()=>{
const A=Arcade,W=A.W;
// Machines. Every recruit that rides by gets what each machine makes. Numbers are for level 1; from: the level of the game that unlocks it.
const MACH={
 sword:{name:'Sword',icon:'⚔️',col:'#8fa8c8',from:1,dmg:9,every:.7,range:46,desc:'Hits hard, but only up close'},
 bow:{name:'Bow',icon:'🏹',col:'#3f9a55',from:1,dmg:5,every:.9,range:250,desc:'Shoots far'},
 helmet:{name:'Helmet',icon:'🪖',col:'#7a8a5a',from:1,hp:22,desc:'More HP'},
 bomb:{name:'Bomb',icon:'💣',col:'#4a4454',from:1,dmg:8,every:2.1,range:190,splash:34,desc:'Hurts a whole group'},
 medkit:{name:'Medkit',icon:'❤️‍🩹',col:'#e8708a',from:2,heal:2,desc:'The soldier heals all the time'},
 ice:{name:'Ice wand',icon:'❄️',col:'#6fc8f0',from:3,dmg:3,every:1.3,range:200,slow:1.4,desc:'Slows robots down'},
 drum:{name:'Drum',icon:'🥁',col:'#d8703c',from:4,haste:.12,desc:'The soldier attacks faster'},
 laser:{name:'Laser',icon:'🔦',col:'#e8503c',from:5,dmg:4,every:.35,range:220,pierce:1,desc:'Very fast, and goes through armour'}};
// A machine of level n works GROW times as well for every level (drums add up). HASTE: the most that drums can do.
const GROW=1.85,DRUM=1.35,MAXLV=8,SOLDIER={hp:32,dmg:3,every:.8,range:40,max:12,every0:4.2},HASTE=1.5;
// Robots on level 1, wave 1. cost: points of a wave. hits: damage to soldiers and to the wall.
const BOT={
 bolt:{name:'Boltbot',icon:'🔩',cost:10,gold:4,hp:26,dmg:5,every:1,range:15,sp:22,col:'#c87a4a',from:1},
 wheel:{name:'Wheelie',icon:'🛞',cost:12,gold:4,hp:18,dmg:5,every:.8,range:15,sp:46,col:'#e8b04a',from:2},
 tin:{name:'Tin tank',icon:'🛢️',cost:26,gold:9,hp:78,dmg:9,every:1.2,range:16,sp:15,armor:3,col:'#8a98a8',from:3},
 zap:{name:'Zapper',icon:'⚡',cost:22,gold:8,hp:34,dmg:7,every:1.5,range:120,sp:18,col:'#9a5fd8',from:4},
 split:{name:'Splitbot',icon:'🥚',cost:28,gold:8,hp:60,dmg:8,every:1,range:15,sp:18,col:'#5fb89a',split:2,from:6},
 crush:{name:'Crusher',icon:'🦾',cost:80,gold:26,hp:330,dmg:24,every:1.5,range:20,sp:11,splash:22,col:'#a8503c',from:7},
 boss:{name:'Mega Crusher',icon:'🤖',cost:0,gold:70,hp:620,dmg:30,every:1.4,range:26,sp:9,splash:34,armor:3,boss:1,col:'#5a4a6a',from:5}};
const WORLDS=[
 {name:'Green Hills',icon:'🌳',mul:1,bots:'bolt wheel tin',land:['#9cc874','#86b45e'],sky:'#bfe8f0'},
 {name:'Sandy Road',icon:'🏜️',mul:1.3,bots:'bolt wheel tin zap',land:['#ecd49a','#d8bc7c'],sky:'#f8e0b0'},
 {name:'Snow Pass',icon:'🏔️',mul:1.6,bots:'bolt tin zap wheel split',land:['#e4f0f6','#c8dce8'],sky:'#a8c8e0'},
 {name:'Candy Woods',icon:'🍭',mul:1.9,bots:'wheel split bolt zap tin',land:['#f8c8dc','#eca8c4'],sky:'#ffe4ee'},
 {name:'Lava Works',icon:'🌋',mul:2.2,bots:'tin crush bolt zap split',land:['#6a5458','#54424a'],sky:'#e87848'},
 {name:'Robot City',icon:'🌃',mul:2.6,bots:'bolt wheel tin zap split crush',land:['#4a5468','#3a4456'],sky:'#1f2a48'}];
const HARD=[{name:'Normal',foe:1,stars:2},{name:'Easy',foe:.7,stars:1},{name:'Super hard',foe:1.5,stars:3}];
// START gold. CRATE: price of a new machine and how much more each one costs. WAVES in a level; a boss comes every BOSSES waves. UP: what every wave adds to robot HP and damage. POINTS of a wave.
const START=60,CRATE={cost:20,up:3,top:110},WAVES=10,BOSSES=5,UP={hp:.3,dmg:.18},WALL={hp:200,fix:35,part:.3},POINTS=w=>30+16*w+w*w*2,SPOTS=12,SELLS=8,BONUS=w=>14+w*3;
const botHp=(k,w,m)=>BOT[k].hp*m*Math.pow(1+UP.hp,w-1),botDmg=(k,w,m)=>BOT[k].dmg*m*Math.pow(1+UP.dmg,w-1),power=(k,lv)=>k==='drum'?Math.pow(DRUM,lv-1):Math.pow(GROW,lv-1),crateAt=n=>Math.min(CRATE.top,CRATE.cost+CRATE.up*n);
// Cards: pick one of three after every wave
const CARDS=[
 {id:'dmg',icon:'💪',name:'Strong arms',by:.2,desc:c=>`All weapons do ${Math.round(c.by*100)}% more damage`},
 {id:'hp',icon:'🛡️',name:'Tough soldiers',by:.25,desc:c=>`Soldiers have ${Math.round(c.by*100)}% more HP`},
 {id:'belt',icon:'⏩',name:'Fast belt',by:.2,desc:c=>`Recruits come ${Math.round(c.by*100)}% faster`},
 {id:'men',icon:'🪖',name:'Bigger team',by:2,desc:c=>`${c.by} more soldiers can stand at the wall`},
 {id:'gold',icon:'🪙',name:'Scrap dealer',by:.25,desc:c=>`Robots drop ${Math.round(c.by*100)}% more gold`},
 {id:'bag',icon:'💰',name:'Bag of gold',by:90,desc:c=>`${c.by} gold right now`},
 {id:'wall',icon:'🧱',name:'Thick wall',by:80,desc:c=>`The wall gets ${c.by} more HP, and is repaired`},
 {id:'luck',icon:'🍀',name:'Lucky crates',by:.25,desc:c=>`${Math.round(c.by*100)}% more chance of a level 2 machine in a crate`},
 {id:'crit',icon:'🎯',name:'Sharp eyes',by:.12,desc:c=>`${Math.round(c.by*100)}% more chance to hit twice as hard`},
 {id:'up',icon:'⬆️',name:'Upgrade',by:1,desc:()=>'Your best machine that can still grow goes up a level',ok:s=>s.some(q=>q&&q.lv<MAXLV)}];
A.STATS.factory={MACH,GROW,MAXLV,SOLDIER,HASTE,BOT,WORLDS,HARD,START,CRATE,WAVES,BOSSES,UP,WALL,SPOTS,SELLS,CARDS,botHp,botDmg,power,crateAt,BONUS};
// S.facMap[i] = stars won on level i. A level opens when the one before it has a star.
const stars=i=>(A.S.facMap||[])[i]|0,open=i=>i===0||stars(i-1)>0,lastOpen=()=>{let i=0;while(i<WORLDS.length-1&&open(i+1))i++;return i};
A.TROPHIES.push(
 {id:'fac1',name:'Factory boss',desc:'Beat your first level in Soldier Factory',gold:50,test:()=>stars(0)>0},
 {id:'fac6',name:'Robot recycler',desc:'Beat all '+WORLDS.length+' levels in Soldier Factory',gold:220,test:()=>WORLDS.every((l,i)=>stars(i)>0)},
 {id:'fac20',name:'The line that never stops',desc:'Get to wave 20 in Endless in Soldier Factory',gold:130,test:e=>e.game==='factory'&&e.endless&&e.score>=20});
let okLv=0;const TAU=Math.PI*2;
const el=(c,x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()},bx=(c,x,y,w,h,f,r=0)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},ln=(c,x,y,X,Y,f,w=2)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()},txt=(c,s,x,y,f,sz=11,w)=>{c.font=`800 ${sz}px Nunito,sans-serif`;c.fillStyle=f;c.fillText(s,x,y,w)};
// A soldier facing right, feet at 0,0. g: what it carries (machine kind: level)
function man(c,g,st,w){const l=Math.sin(w)*3;ln(c,-2,-6,-2-l,0,'#3a3040',2.6);ln(c,2,-6,2+l,0,'#3a3040',2.6);bx(c,-5,-15,10,10,g.medkit?'#f4f8f4':'#3f78c8',3);if(g.medkit){c.fillStyle='#e8405a';c.fillRect(-1,-13,2,6);c.fillRect(-3,-11,6,2)}el(c,0,-19,4.6,4.6,'#f2c79a');c.fillStyle='#22202a';c.fillRect(1,-20,1.5,2);c.fillRect(3.5,-20,1.2,2);
  if(g.helmet){c.fillStyle=g.helmet>4?'#ffd34a':g.helmet>2?'#b8c0cc':'#6a7a4a';c.beginPath();c.arc(0,-20,5.4,Math.PI,0);c.fill();c.fillRect(-6,-21,12,2)}else{c.fillStyle='#8a5a32';c.beginPath();c.arc(0,-20.5,4.8,Math.PI,0);c.fill()}
  if(g.drum){el(c,-7,-10,4,5,'#d8703c');el(c,-7,-10,2.5,3.6,'#f4e4c8')}if(g.bow){c.strokeStyle='#8a5a32';c.lineWidth=2;c.beginPath();c.arc(4,-10,6.5,-1.3,1.3);c.stroke()}
  if(g.laser){bx(c,3,-14,10,3.4,'#4a4454',1);c.fillStyle='#ff5a4a';c.fillRect(13,-13.6,2,2.4)}if(g.ice){ln(c,6,-5,10,-20,'#a8d8f0',2);el(c,10,-21,2.6,2.6,'#dff6ff')}if(g.bomb){el(c,-5,-5,3.4,3.4,'#2a2834')}
  if(g.sword){c.save();c.translate(5,-10);c.rotate(-.7+st*1.7);ln(c,0,0,0,-11-Math.min(6,g.sword),g.sword>4?'#ffe48a':'#e8eef4',2.4);ln(c,-3,-2,3,-2,'#8a6a3a',2);c.restore()}}
// Robots face left, feet at 0,0
const ART={
 bolt(c,st,w){const l=Math.sin(w)*3;ln(c,-3,-6,-3-l,0,'#5a4a44',2.6);ln(c,3,-6,3+l,0,'#5a4a44',2.6);bx(c,-7,-17,14,12,'#c87a4a',3);bx(c,-5,-25,10,8,'#d8905c',2);el(c,-3,-21,1.8,1.8,'#9ff0ff');el(c,2,-21,1.8,1.8,'#9ff0ff');ln(c,0,-25,0,-29,'#5a4a44',1.4);el(c,0,-30,1.8,1.8,'#ff5a4a');ln(c,-7,-13,-12-st*5,-11,'#8a5a3a',2.6)},
 wheel(c,st,w){c.save();c.translate(0,-8);c.rotate(-w);el(c,0,0,8,8,'#3a3440');el(c,0,0,4.5,4.5,'#8a8490');for(let i=0;i<4;i++){const a=i*TAU/4;ln(c,0,0,Math.cos(a)*7,Math.sin(a)*7,'#8a8490',1.4)}c.restore();bx(c,-5,-22,11,8,'#e8b04a',3);el(c,-3,-18,2,2,'#fff');c.fillStyle='#22202a';c.fillRect(-4,-19,1.5,2)},
 tin(c,st,w){for(const x of[-6,0,6])el(c,x,-3,4,3.4,'#3a3440');bx(c,-11,-24,22,20,'#8a98a8',4);for(const y of[-20,-13])bx(c,-12,y,24,2.4,'#6a7888',1);bx(c,-9,-18,8,4,'#22202a',1);el(c,-6,-16,1.5,1.5,'#ff5a4a');bx(c,-18-st*5,-12,8,4,'#5a6878',1)},
 zap(c,st,w){const l=Math.sin(w)*3;ln(c,-3,-6,-3-l,0,'#4a3a5a',2.4);ln(c,3,-6,3+l,0,'#4a3a5a',2.4);bx(c,-6,-20,12,15,'#9a5fd8',5);el(c,-2,-15,3,3,'#ffe48a');for(const x of[-4,4]){ln(c,x,-20,x*1.5,-27,'#6a4a88',1.6);el(c,x*1.5,-28,2+st*2,2+st*2,'#ffe48a')}},
 split(c,st,w){c.translate(0,Math.abs(Math.sin(w*.7))*-3);el(c,0,-11,10,12,'#5fb89a');c.fillStyle='#4a9a80';c.fillRect(-10,-12,20,2);ln(c,-4,-22,-6,-27,'#3a7a64',1.6);ln(c,4,-22,6,-27,'#3a7a64',1.6);el(c,-5,-15,2.4,2.4,'#fff');el(c,1,-15,2.4,2.4,'#fff');c.fillStyle='#22202a';c.fillRect(-6.5,-16,1.6,2.4);c.fillRect(-.5,-16,1.6,2.4)},
 crush(c,st,w){const l=Math.sin(w*.8)*3;bx(c,-10-l/2,-11,8,11,'#5a4440',2);bx(c,3+l/2,-11,8,11,'#5a4440',2);bx(c,-15,-38,30,28,'#a8503c',5);bx(c,-8,-48,16,11,'#c86a50',3);bx(c,-6,-45,11,4,'#22202a',1);el(c,-3,-43,1.6,1.6,'#ffe48a');ln(c,-13,-30,-22-st*8,-24+st*8,'#7a3a2c',6);bx(c,-31-st*8,-30+st*10,11,12,'#8a8490',3)},
 boss(c,st,w){c.scale(1.5,1.5);ART.crush(c,st,w);bx(c,-15,-30,30,4,'#ffd34a');el(c,0,-20,5,5,'#9ff0ff');ln(c,-5,-48,-9,-55,'#ffd34a',2);ln(c,5,-48,9,-55,'#ffd34a',2)}},TALL={crush:50,boss:84,bolt:31};
A.register({
  id:'factory',name:'Soldier Factory',tag:'Build machines, arm your soldiers and hold the wall!',
  blurb:'Recruits ride your belt, and every machine gives them something: swords, bows, helmets, bombs and more. Merge two machines that are the same to make a better one. Then your soldiers hold the wall against waves of rusty robots!',
  how:['Crate: buy a surprise machine with your gold','Merge: drag a machine onto one that is the same and has the same level. You can also click one, then the other','Every recruit gets something from every machine on the belt, so more machines and higher levels make stronger soldiers','When the wall is full, a new soldier takes the place of the weakest one','Pick a card after every wave','Fix repairs the wall. Drag a machine onto the bin to sell it','Beat wave '+WAVES+' to win. You get '+HARD.map(h=>h.stars+(h.stars>1?' stars':' star')+' on '+h.name).join(', '),'No mouse? Arrows pick a machine, OK (Space) picks it up and puts it down, and the other button buys a crate'],
  pad:['left','right','up','down','jump','pet'],jumpLabel:'OK',petLabel:'Crate',topdown:true,grid:true,drag:true,fmt:s=>'wave '+s,
  opts:[{key:'facMap',
      get label(){const i=A.opt('facMap');if(WORLDS[i]&&open(i)){okLv=i;const n=Object.values(MACH).filter(m=>m.from===i+1&&i);return'Level'+(n.length?': new '+n.map(m=>m.name).join(' and '):'')}A.S.opt.facMap=open(okLv)?okLv:lastOpen();return WORLDS[i]?`🔒 Beat ${WORLDS[i-1].name} to open ${WORLDS[i].name}`:'Level'},
      get items(){return WORLDS.map((m,i)=>open(i)?`${m.icon} ${i+1}. ${m.name}${stars(i)?' '+'⭐'.repeat(stars(i)):''}`:`🔒 ${i+1}. ${m.name}`)}},
    {key:'facHard',label:'Difficulty',items:HARD.map(h=>h.name)},{key:'facMode',label:'Waves',items:[WAVES+' waves','Endless ♾']}],
  thumb(c,w,h){c.fillStyle='#9cc874';c.fillRect(0,0,w,h);c.fillStyle='#4a5464';c.fillRect(0,h-20,w,20);c.fillStyle='#2f3844';for(let x=4;x<w;x+=12)c.fillRect(x,h-12,7,4);for(const [x,g]of[[22,{sword:1,helmet:1}],[46,{bow:1,helmet:5}]]){c.save();c.translate(x,h-22);man(c,g,.3,1);c.restore()}for(const [x,k]of[[w-22,'bolt'],[w-50,'tin']]){c.save();c.translate(x,h-22);ART[k](c,0,1);c.restore()}},
  create(env){
    const mi=WORLDS[A.opt('facMap')]&&open(A.opt('facMap'))?A.opt('facMap'):lastOpen(),L=WORLDS[mi],H=HARD[A.opt('facHard')]||HARD[0],endless=A.opt('facMode')===1,mul=L.mul*H.foe;
    const CW=W/6,RH=40,BELT=22,BAR=38,FAC=RH*2+BELT,WX=34,F=()=>env.viewH-BAR-FAC,kinds=Object.keys(MACH).filter(k=>MACH[k].from<=mi+1),robots=L.bots.split(' ');
    let gold=START,wave=0,queue=[],gap=0,pause=3,wall=WALL.hp,wallMax=WALL.hp,bought=0,fixes=0,done=false,t=0,rt=1,wcd=0,shake=0;
    const up={dmg:0,hp:0,belt:0,men:0,gold:0,luck:0,crit:0};
    let slots=Array(SPOTS).fill(null),riders=[],men=[],bots=[],shots=[],parts=[],pops=[],prev={},cards=null,cc=1,cur=0,pick=-1,held=null,note='Buy a crate!',noteT=6;
    slots[0]={k:'sword',lv:1};slots[1]={k:'bow',lv:1};
    const say=s=>{note=s;noteT=2},maxMen=()=>SOLDIER.max+up.men,price=()=>crateAt(bought),fixCost=()=>WALL.fix+fixes*12,top=()=>42,mid=()=>(top()+F())/2,half=()=>Math.min(95,(F()-top())/2-6);
    const same=(a,b)=>a&&b&&a!==b&&a.k===b.k&&a.lv===b.lv&&a.lv<MAXLV;
    const cell=i=>({x:(i%6)*CW,y:F()+(i>5?RH+BELT:0)});
    function crate(){const i=slots.indexOf(null);if(i<0){say('No room! Merge or sell a machine');return false}if(gold<price()){say('Not enough gold');return false}gold-=price();bought++;
      // mostly machines that you can use: the same kind three times in a row never happens
      let k;do k=kinds[Math.floor(Math.random()*kinds.length)];while(k===slots.last&&k===slots.last2);slots.last2=slots.last;slots.last=k;slots[i]={k,lv:Math.random()<up.luck?2:1,t:.3};A.sfx&&A.sfx('click');return true}
    function put(a,b){const p=slots[a],q=slots[b];if(!p||a===b)return false;if(same(p,q)){slots[b]={k:p.k,lv:p.lv+1,t:.35};slots[a]=null;const c=cell(b);A.puff(parts,c.x+CW/2,c.y+20,14,'#ffe48a',120);pops.push({x:c.x+CW/2,y:c.y+6,t:0,txt:'Level '+(p.lv+1)+'!'});A.sfx&&A.sfx('coin');return true}slots[a]=q;slots[b]=p;return true}
    const worth=p=>SELLS*Math.pow(2,p.lv-1);
    function sell(i){const p=slots[i];if(!p)return false;if(slots.filter(Boolean).length<2){say('Keep one machine!');return false}gold+=worth(p);slots[i]=null;say(`Sold for ${worth(p)} gold`);return true}
    function fix(){if(wall>=wallMax){say('The wall is as good as new');return false}if(gold<fixCost()){say('Not enough gold');return false}gold-=fixCost();fixes++;wall=Math.min(wallMax,wall+wallMax*WALL.part);A.puff(parts,WX,mid(),14,'#c9b288',100);return true}
    const beltT=()=>SOLDIER.every0/(1+up.belt);
    function kit(){const g={};for(const s of slots)if(s)(g[s.k]=g[s.k]||[]).push(s.lv);return g}
    function soldier(r){const g=r.g;let hp=SOLDIER.hp,heal=0,haste=0;const arms=[],look={};for(const k in g){const M=MACH[k],p=g[k].reduce((n,lv)=>n+power(k,lv),0);look[k]=Math.max(...g[k]);if(M.hp)hp+=M.hp*p;if(M.heal)heal+=M.heal*p;if(M.haste)haste+=M.haste*p;if(M.dmg)arms.push({k,M,dmg:M.dmg*p*(1+up.dmg),cd:Math.random()*M.every})}
      if(!arms.length)arms.push({k:'fist',M:SOLDIER,dmg:SOLDIER.dmg*(1+up.dmg),cd:0});hp*=1+up.hp;haste=Math.min(HASTE,haste);return{look,arms,hp,max:hp,heal,haste:1+haste,val:hp*.4+arms.reduce((n,a)=>n+a.dmg/a.M.every*(1+haste),0)*6,x:WX,y:0,st:0,w:0,hit:0}}
    function post(u){let i=0;const n=maxMen();if(men.length>=n){let b=men[0];for(const m of men)if(m.val*(.4+.6*m.hp/m.max)<b.val*(.4+.6*b.hp/b.max))b=m;if(b.val*(.4+.6*b.hp/b.max)>u.val)return;men=men.filter(m=>m!==b);A.puff(parts,b.x,mid()+b.o,5,'#fff',60)}
      const used=new Set(men.map(m=>m.slot));while(used.has(i))i++;u.slot=i;const rows=4;u.tx=WX+34+Math.floor(i/rows)*17+(u.arms.some(a=>a.M.range<60)?10:0);u.o=((i%rows)-(rows-1)/2)/(rows/2)*half()*.9+(Math.floor(i/rows)%2?6:-6);men.push(u)}
    function startWave(){wave++;let p=POINTS(wave);queue=[];const ok=robots.filter(k=>BOT[k].from<=wave||BOT[k].from<=mi+2&&wave>2);while(p>=10){const l=ok.filter(k=>BOT[k].cost<=p),k=l[Math.floor(Math.random()*l.length)]||'bolt';queue.push(k);p-=BOT[k].cost}if(wave%BOSSES===0)queue.splice(Math.floor(queue.length/2),0,'boss');gap=.3;pops.push({x:W/2,y:mid()-20,t:0,txt:wave%BOSSES?'Wave '+wave:'Boss wave!',big:1})}
    const addBot=(k,x,o,part=1)=>{const d=BOT[k],hp=botHp(k,wave,mul)*part;bots.push({k,d,hp,max:hp,dmg:botDmg(k,wave,mul)*(part<1?.6:1),x:x==null?W+14:x,o:o==null?(Math.random()*2-1)*half()*(d.boss?.3:.95):o,cd:.3,st:0,w:Math.random()*6,hit:0,slow:0,small:part<1})};
    function hurt(b,n,pierce){if(b.hp<=0)return;if(Math.random()<up.crit){n*=2;pops.push({x:b.x,y:mid()+b.o-26,t:.2,txt:'Pow!'})}b.hp-=Math.max(1,n-(pierce?0:(b.d.armor||0)*(1+.1*wave)));b.hit=.1;if(b.hp<=0){const g=Math.max(1,Math.round(b.d.gold*(b.small?.3:1)*(1+up.gold)));gold+=g;A.puff(parts,b.x,mid()+b.o-10,b.d.boss?34:8,b.d.col,b.d.boss?200:110);if(!b.small)pops.push({x:b.x,y:mid()+b.o-20,t:0,txt:'+'+g});if(b.d.split&&!b.small)for(let i=0;i<b.d.split;i++)addBot(b.k,b.x+i*12-4,A.clamp(b.o+i*16-8,-half(),half()),.4);if(b.d.boss)A.sfx&&A.sfx('boom')}}
    function deal(){const l=CARDS.filter(c=>!c.ok||c.ok(slots)),r=[];while(r.length<3){const c=l[Math.floor(Math.random()*l.length)];if(!r.includes(c))r.push(c)}cards=r;cc=1;pick=-1;held=null}
    function take(i){const c=cards[i];if(!c)return;cards=null;if(c.id==='bag')gold+=c.by;else if(c.id==='wall'){wallMax+=c.by;wall=wallMax}else if(c.id==='up'){const b=slots.filter(q=>q&&q.lv<MAXLV).sort((a,b)=>b.lv-a.lv)[0];if(b){b.lv++;b.t=.4}}else up[c.id]+=c.by;A.sfx&&A.sfx('coin');pause=2.4}
    const cardY=()=>Math.max(44,env.viewH/2-72);
    // pointer: cells 0-11 are machines; 'crate', 'fix' and 'bin' are the buttons at the bottom
    function where(x,y){const f=F(),b=env.viewH-BAR;if(y>=b)return x<W*.42?'crate':x<W*.74?'fix':'bin';if(y>=f&&y<f+RH)return Math.min(5,Math.floor(x/CW));if(y>=f+RH+BELT)return 6+Math.min(5,Math.floor(x/CW));return null}
    function doAt(w,from){if(w==='crate')crate();else if(w==='fix')fix();else if(w==='bin'){if(from>=0)sell(from);else say('Pick a machine first, then tap the bin')}else if(w!=null&&from>=0)put(from,w)}
    function press(x,y){if(cards){const i=Math.floor((x-8)/((W-16)/3));if(y>cardY()+20&&y<cardY()+150)take(i);return}const w=where(x,y);held={w,x,y,was:pick}}
    function release(){const h=held,x=env.ptr.x,y=env.ptr.y,w=where(x,y),moved=Math.hypot(x-h.x,y-h.y)>12;held=null;
      if(moved&&typeof h.w==='number'){if(slots[h.w]&&w!=null&&w!=='crate'&&w!=='fix')doAt(w,h.w);pick=-1;return}if(w!==h.w)return;
      if(typeof w==='string'||w==null){doAt(w,pick);if(w!=='crate')pick=-1;return}cur=w;if(pick>=0){if(pick!==w)put(pick,w);pick=-1}else if(slots[w])pick=w}
    function keys(k){const e=n=>k[n]&&!prev[n],ok=env.pressed();if(cards){if(e('left'))cc=(cc+2)%3;if(e('right'))cc=(cc+1)%3;if(ok)take(cc);prev={...k};return}
      if(e('left'))cur=cur<12?(cur%6?cur-1:cur+5):12+(cur-12+2)%3;if(e('right'))cur=cur<12?(cur%6<5?cur+1:cur-5):12+(cur-12+1)%3;if(e('down'))cur=cur<6?cur+6:cur<12?12+Math.floor((cur-6)/2):cur;if(e('up'))cur=cur>=12?6+(cur-12)*2:cur>=6?cur-6:cur;
      if(ok){if(cur>=12){doAt(['crate','fix','bin'][cur-12],pick);if(cur>12)pick=-1}else if(pick>=0){if(pick!==cur)put(pick,cur);pick=-1}else if(slots[cur])pick=cur}if(e('pet'))crate();prev={...k}}
    function win(){done=true;const q=wall/wallMax,s=H.stars,M=A.S.facMap=A.S.facMap||[],was=mi+1<WORLDS.length&&open(mi+1),out=['Stars: '+'⭐'.repeat(s)];for(let i=0;i<=mi;i++)M[i]=stars(i);M[mi]=Math.max(M[mi],s);
      if(mi+1<WORLDS.length&&!was){A.S.opt=A.S.opt||{};A.S.opt.facMap=mi+1;const n=Object.values(MACH).filter(m=>m.from===mi+2);out.push(`New level: ${WORLDS[mi+1].name}!`+(n.length?` New machine: ${n.map(m=>m.name).join(' and ')}`:''))}A.save();
      env.finish({place:1,score:wave,cleared:true,noBest:true,big:'The wall held!',title:L.name+' is safe!',lines:[...out,`Wall left: ${Math.round(q*100)}%`+(s<3?'. Win on Super hard for 3 stars':'')],gold:Math.round((30+mi*12)*(H.foe>1?1.4:H.foe<1?.7:1)),delay:1400})}
    function lose(){done=true;wall=0;A.puff(parts,WX,mid(),40,'#c9b288',200);env.finish({place:0,score:endless?wave:wave-1,endless,cleared:false,noBest:!endless,big:'Wave '+wave,title:'The robots got in!',lines:[endless?`You held the wall for ${wave-1} ${wave===2?'wave':'waves'}`:`You beat ${wave-1} of ${WAVES} waves`,'Tip: merge machines as soon as you can, and have both a helmet and a bow'],gold:Math.round((wave-1)*(endless?4:2)+3),delay:1300})}
    const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.o-b.o)*.35;
    function sim(dt){t+=dt;
      // recruits ride along the belt
      rt-=dt;if(rt<=0){rt=beltT();riders.push({x:-10,g:{},seen:0,w:0})}
      for(const r of riders){r.x+=95*dt;r.w+=dt*3;while(r.seen<6&&r.x>=(r.seen+.5)*CW){for(const i of[r.seen,r.seen+6]){const s=slots[i];if(s){(r.g[s.k]=r.g[s.k]||[]).push(s.lv);s.b=.25;r.look=r.look||{};r.look[s.k]=Math.max(r.look[s.k]||0,s.lv)}}r.seen++}if(r.x>W+12){r.dead=1;const u=soldier(r);post(u)}}riders=riders.filter(r=>!r.dead);
      for(const s of slots)if(s){s.b=Math.max(0,(s.b||0)-dt);s.t=Math.max(0,(s.t||0)-dt)}
      if(pause>0){pause-=dt;if(pause<=0)startWave()}else if(queue.length){gap-=dt;if(gap<=0){addBot(queue.shift());gap=Math.max(.28,1.5-wave*.06)}}
      else if(!bots.length){gold+=BONUS(wave);if(!endless&&wave>=WAVES){win();return}deal();pause=99;return}
      for(const m of men){m.st=Math.max(0,m.st-dt*4);m.hit=Math.max(0,m.hit-dt);m.hp=Math.min(m.max,m.hp+m.heal*dt);if(Math.abs(m.x-m.tx)>2){m.x+=Math.sign(m.tx-m.x)*60*dt;m.w+=dt*9}
        for(const a of m.arms){a.cd-=dt*m.haste;if(a.cd>0)continue;let b=null,d=a.M.range;for(const q of bots)if(q.hp>0&&q.x<W+2){const n=dist(m,q);if(n<d){d=n;b=q}}if(!b){a.cd=.1;continue}a.cd=a.M.every;
          if(a.M.range<60){m.st=1;hurt(b,a.dmg)}else shots.push({x:m.x+8,y:mid()+m.o-12,v:b,a,sp:a.k==='laser'?520:a.k==='bomb'?190:300})}}
      for(const s of shots){const ty=mid()+s.v.o-12,dx=s.v.x-s.x,dy=ty-s.y,q=Math.hypot(dx,dy),n=s.sp*dt;s.r=Math.atan2(dy,dx);if(s.v.hp<=0&&!s.a.M.splash){s.dead=1;continue}if(q<=n+5){s.dead=1;const M=s.a.M;if(M.splash){A.puff(parts,s.v.x,ty,9,'#ffb03a',130);for(const b of bots)if(b.hp>0&&Math.hypot(b.x-s.v.x,(b.o-s.v.o)*.8)<M.splash)hurt(b,s.a.dmg)}else{hurt(s.v,s.a.dmg,M.pierce);if(M.slow)s.v.slow=M.slow}}else{s.x+=dx/q*n;s.y+=dy/q*n}}shots=shots.filter(s=>!s.dead);
      for(const b of bots){if(b.hp<=0)continue;b.cd-=dt*(b.slow>0?.6:1);b.slow=Math.max(0,b.slow-dt);b.st=Math.max(0,b.st-dt*4);b.hit=Math.max(0,b.hit-dt);let v=null,d=b.d.range+4;for(const m of men)if(m.hp>0){const n=dist(b,m);if(n<d){d=n;v=m}}
        if(v||b.x<=WX+10+(b.d.range>60?b.d.range-20:0)){if(b.cd<=0){b.cd=b.d.every;b.st=1;if(!v){wall-=b.dmg;shake=.15}else for(const m of men)if(m===v||b.d.splash&&dist(m,v)<b.d.splash){m.hp-=b.dmg;m.hit=.1}if(b.d.range>60)parts.push({x:b.x-20,y:mid()+b.o-16,vx:-220,vy:0,life:.3,c:'#ffe48a',r:4})}}
        else{const s=b.d.sp*(b.slow>0?.45:1)*dt;b.x-=s;b.w+=dt*(3+b.d.sp*.18)}}
      for(const m of men)if(m.hp<=0)A.puff(parts,m.x,mid()+m.o-8,7,'#3f78c8',90);men=men.filter(m=>m.hp>0);bots=bots.filter(b=>b.hp>0);if(wall<=0)lose()}
    function machine(ctx,s,x,y,on,ghost){const M=MACH[s.k],k=1+(s.t||0)*.6+(s.b||0)*.25;ctx.save();ctx.translate(x+CW/2,y+RH/2);ctx.scale(k,k);if(ghost)ctx.globalAlpha=.85;bx(ctx,-CW/2+4,-RH/2+3,CW-8,RH-6,M.col,6);bx(ctx,-CW/2+4,-RH/2+3,CW-8,9,'#ffffff30',6);ctx.textAlign='center';ctx.font='17px sans-serif';ctx.fillStyle='#fff';ctx.fillText(M.icon,-8,5);el(ctx,14,-4,9,9,'#0e2f3a');txt(ctx,s.lv,14,0,s.lv>=MAXLV?'#ffe48a':'#fff',12);txt(ctx,M.name,0,15,'#fff',8.5,CW-12);ctx.restore();if(on){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2.6;ctx.beginPath();ctx.roundRect(x+2,y+1,CW-4,RH-2,7);ctx.stroke()}}
    return{
      get dbg(){return{MACH,BOT,slots,up,men:null,get army(){return men},get bots(){return bots},get gold(){return gold},set gold(v){gold=v},get wall(){return wall},set wall(v){wall=v},get wallMax(){return wallMax},get wave(){return wave},set wave(v){wave=v},get cards(){return cards},get t(){return t},get done(){return done},get pick(){return pick},get cur(){return cur},get note(){return note},crate,put,sell,fix,take,price,fixCost,same,F,CW,RH,BELT,BAR,cardY,addBot,maxMen,win,mi}},
      update(dt){if(!done){for(const q of env.taps.splice(0))if(q.x!=null){if(held)release();press(q.x,q.y)}if(held&&!env.ptr.down)release();keys(env.keys);if(!cards)sim(dt)}else{env.taps.length=0;env.pressed()}
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<(p.big?1.4:.7));noteT-=dt;shake-=dt},
      hud(){return[['wave',endless?Math.max(1,wave):Math.max(1,wave)+'/'+WAVES],['gold',Math.floor(gold)],['soldiers',men.length+'/'+maxMen()]]},
      draw(ctx,vh){const f=F(),M=mid(),hh=half(),now=performance.now()/1000;ctx.fillStyle=L.sky;ctx.fillRect(0,0,W,M-hh-10);ctx.fillStyle=L.land[0];ctx.fillRect(0,M-hh-16,W,f-M+hh+16);ctx.fillStyle=L.land[1];for(let i=0;i<7;i++){ctx.beginPath();ctx.ellipse(i*64,M-hh-15,46,10+i%3*5,0,Math.PI,0);ctx.fill()}for(let i=0;i<50;i++)ctx.fillRect((i*71+mi*9)%W,M-hh-4+(i*43)%Math.max(10,f-M+hh),3+i%3,2);
        if(mi===5)for(let i=0;i<9;i++){bx(ctx,i*42,M-hh-40-i%3*12,30,26+i%3*12,'#2a3450');ctx.fillStyle='#ffe48a80';for(let n=0;n<4;n++)ctx.fillRect(i*42+5+n%2*12,M-hh-34-i%3*12+Math.floor(n/2)*9,5,4)}
        // wall
        ctx.save();if(shake>0)ctx.translate(Math.sin(now*90)*2,0);const wt=M-hh-14,wh=Math.min(f-wt,hh*2+26);bx(ctx,WX-26,wt,26,wh,'#b89f86',3);ctx.fillStyle='#9a8270';for(let y=0;y<wh-8;y+=12)for(let x=0;x<2;x++)ctx.fillRect(WX-24+x*12+(y/12%2)*4-(y/12%2)*2,wt+4+y,9,8);ctx.fillStyle='#b89f86';for(let y=0;y<wh-6;y+=16)ctx.fillRect(WX,wt+y,6,9);ctx.restore();
        const all=[...men.map(m=>({m,y:m.o})),...bots.map(b=>({b,y:b.o}))].sort((a,b)=>a.y-b.y);
        for(const {m,b}of all){const u=m||b,y=M+u.o;ctx.save();ctx.translate(u.x,y);el(ctx,0,0,b&&b.d.boss?24:b&&b.k==='crush'?15:7,b&&b.d.boss?6:2.6,'#00000030');if(u.hit>0)ctx.translate(Math.sin(now*80)*1.5,0);if(m)man(ctx,m.look,m.st,m.w);else{if(b.small)ctx.scale(.65,.65);ART[b.k](ctx,b.st,b.w)}ctx.restore();if(b&&b.slow>0)el(ctx,u.x,y,10,4,'#9fe4ff80');const h=m?28:(TALL[b.k]||28)*(b.small?.65:1);if(u.hp<u.max*.98||b&&b.d.boss){const w=b&&b.d.boss?44:16;bx(ctx,u.x-w/2,y-h-4,w,3,'#0e2f3aaa',1.5);bx(ctx,u.x-w/2,y-h-4,w*Math.max(0,u.hp/u.max),3,m?'#4fc870':'#e8503c',1.5)}}
        for(const s of shots){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.r||0);const k=s.a.k;if(k==='bomb')el(ctx,0,0,4.5,4.5,'#2a2834');else if(k==='laser')ln(ctx,-8,0,6,0,'#ff5a4a',2.4);else if(k==='ice')el(ctx,0,0,3.6,3.6,'#dff6ff');else ln(ctx,-7,0,5,0,'#6a4424',2);ctx.restore()}
        bx(ctx,8,8,120,16,'#0e2f3acc',7);bx(ctx,10,10,Math.max(0,wall/wallMax)*116,12,wall>wallMax*.35?'#4fc870':'#e8503c',6);ctx.textAlign='center';txt(ctx,'Wall '+Math.max(0,Math.ceil(wall)),68,20,'#fff',10);
        // factory
        bx(ctx,0,f,W,FAC,'#38424e');const by=f+RH;bx(ctx,0,by,W,BELT,'#22282f');ctx.fillStyle='#4a5664';for(let x=(now*95/2%24)-24;x<W;x+=24)ctx.fillRect(x,by+3,12,BELT-6);
        slots.forEach((s,i)=>{const c=cell(i),on=i===pick,cu=i===cur;if(!s||held&&held.w===i&&env.ptr.down&&Math.hypot(env.ptr.x-held.x,env.ptr.y-held.y)>12){bx(ctx,c.x+4,c.y+3,CW-8,RH-6,'#2c343e',6);if(cu||on){ctx.strokeStyle='#ffffff90';ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(c.x+3,c.y+2,CW-6,RH-4,6);ctx.stroke()}}else machine(ctx,s,c.x,c.y,on);
          if(s&&!on&&cu){ctx.strokeStyle='#ffffff90';ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(c.x+3,c.y+2,CW-6,RH-4,6);ctx.stroke()}
          const from=pick>=0?slots[pick]:held&&typeof held.w==='number'?slots[held.w]:null;if(from&&same(from,s)){ctx.strokeStyle='#4ff08a';ctx.globalAlpha=.6+.4*Math.sin(now*8);ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(c.x+2,c.y+1,CW-4,RH-2,7);ctx.stroke();ctx.globalAlpha=1}});
        for(const r of riders){ctx.save();ctx.translate(r.x,by+BELT-3);ctx.scale(.8,.8);man(ctx,r.look||{},0,0);ctx.restore()}
        // buttons
        const b=vh-BAR,B=[['📦 Crate',price()+' gold',0,W*.42,gold>=price()&&slots.includes(null),'#2f8a5a'],['🔧 Fix',fixCost()+' gold',W*.42,W*.32,gold>=fixCost()&&wall<wallMax,'#2f6f88'],['🗑️ Sell',pick>=0&&slots[pick]?'+'+worth(slots[pick]):'',W*.74,W*.26,pick>=0||!!(held&&env.ptr.down),'#8a4a3a']];bx(ctx,0,b,W,BAR,'#10303c');B.forEach(([n,s,x,w,ok,col],i)=>{bx(ctx,x+3,b+3,w-6,BAR-6,ok?col:'#24424e',8);if(cur===12+i){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x+3,b+3,w-6,BAR-6,8);ctx.stroke()}txt(ctx,n,x+w/2,s?b+17:b+23,ok?'#fff':'#b8c8cc',13);s&&txt(ctx,s,x+w/2,b+30,'#ffe48a',10)});
        if(held&&env.ptr.down&&typeof held.w==='number'&&slots[held.w]&&Math.hypot(env.ptr.x-held.x,env.ptr.y-held.y)>12)machine(ctx,slots[held.w],env.ptr.x-CW/2,env.ptr.y-RH/2,false,true);
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.lineJoin='round';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/(p.big?1.4:.7));ctx.font=p.big?'400 30px "Lilita One",sans-serif':'400 12px "Lilita One",sans-serif';ctx.lineWidth=p.big?5:3;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*18);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*18)}ctx.globalAlpha=1;
        if(noteT>0&&!cards){ctx.font='800 12px Nunito,sans-serif';const w=ctx.measureText(note).width+20;bx(ctx,W/2-w/2,f-24,w,20,'#0e2f3ae6',10);txt(ctx,note,W/2,f-10,'#ffe48a',12)}
        if(cards){const y=cardY(),w=(W-16)/3;ctx.fillStyle='#0b2530d0';ctx.fillRect(0,0,W,vh);ctx.font='400 20px "Lilita One",sans-serif';ctx.fillStyle='#ffe48a';ctx.fillText('Pick a card!',W/2,y+6);cards.forEach((c,i)=>{const x=8+i*w;bx(ctx,x+4,y+20,w-8,128,i===cc?'#fff3dc':'#e4d6bc',10);if(i===cc){ctx.strokeStyle='#ffb03a';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x+4,y+20,w-8,128,10);ctx.stroke()}ctx.font='26px sans-serif';ctx.fillStyle='#000';ctx.fillText(c.icon,x+w/2,y+52);txt(ctx,c.name,x+w/2,y+71,'#14303a',12,w-16);const ws=c.desc(c).split(' ');let l='',yy=y+87;for(const q of[...ws,null]){if(q==null||(l+' '+q).length>17){txt(ctx,l,x+w/2,yy,'#4a5a60',10,w-14);yy+=12;l=q}else l=l?l+' '+q:q}})}}
    }}
});
})();
