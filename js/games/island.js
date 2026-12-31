// Island Quest: a little RPG over four islands. Tall grass hides sea creatures that start turn-based battles.
// Story: Captain Blackfin stole the Tide Pearl and gave a shard to each of his three bosses. Beat them, collect
// the shards, sail with Old Salt to Ember Peak and beat Blackfin. Progress is saved in S.isl.
(()=>{
const A=Arcade,W=A.W,TS=36;
// ---------- foes ----------
const FOES={
  crab:{name:'Sand Crab',hp:14,atk:5,def:1,xp:4,gold:3,col:'#e8602c'},
  jelly:{name:'Jellyfish',hp:12,atk:6,def:0,xp:4,gold:3,col:'#ff9ad5',sting:.3},
  gull:{name:'Grumpy Gull',hp:10,atk:7,def:0,xp:5,gold:4,col:'#e9eef2',dodge:.2},
  hermit:{name:'Hermit Crab',hp:24,atk:8,def:5,xp:7,gold:5,col:'#d9844a'},
  eel:{name:'Moray Eel',hp:24,atk:10,def:2,xp:9,gold:7,col:'#7b9e62'},
  parrot:{name:'Pirate Parrot',hp:20,atk:11,def:1,xp:10,gold:9,col:'#3fae5a',dodge:.25},
  king:{name:'Crab King',hp:130,atk:14,def:4,xp:20,gold:40,col:'#c8553d',boss:true,mega:.3},
  monkey:{name:'Coco Monkey',hp:34,atk:14,def:3,xp:12,gold:9,col:'#8a5a3a',dizzy:.15},
  frog:{name:'Dart Frog',hp:28,atk:15,def:2,xp:12,gold:9,col:'#3f8fe0',sting:.35,poison:.2},
  toucan:{name:'Tough Toucan',hp:32,atk:16,def:3,xp:13,gold:10,col:'#262626',dodge:.2},
  snake:{name:'Vine Snake',hp:42,atk:17,def:4,xp:15,gold:11,col:'#4caf50',poison:.35},
  beetle:{name:'Rhino Beetle',hp:52,atk:16,def:9,xp:16,gold:12,col:'#6a3a8a'},
  chief:{name:'Coco Chief',hp:260,atk:23,def:7,xp:40,gold:70,col:'#7a4a2a',boss:true,multi:.3,dizzy:.12},
  puffer:{name:'Puffer',hp:52,atk:22,def:9,xp:20,gold:14,col:'#f2a541',spike:.3},
  urchin:{name:'Sea Urchin',hp:44,atk:22,def:13,xp:20,gold:14,col:'#5a3a7a',spike:.4},
  moray:{name:'Giant Moray',hp:62,atk:24,def:7,xp:22,gold:15,col:'#5e7f4a'},
  squid:{name:'Ink Squid',hp:58,atk:24,def:8,xp:24,gold:16,col:'#e07ab0',ink:.35},
  lantern:{name:'Lantern Fish',hp:64,atk:26,def:8,xp:26,gold:17,col:'#2f3f5f',dodge:.2},
  gsquid:{name:'Giant Squid',hp:420,atk:31,def:11,xp:60,gold:100,col:'#c8558a',boss:true,ink:.3,multi:.25},
  magma:{name:'Magma Crab',hp:80,atk:32,def:14,xp:30,gold:20,col:'#a8331f',burn:.3},
  bat:{name:'Ember Bat',hp:64,atk:34,def:10,xp:30,gold:20,col:'#5a2a2a',dodge:.3},
  golem:{name:'Rock Golem',hp:120,atk:30,def:20,xp:36,gold:24,col:'#6b625a'},
  sala:{name:'Fire Salamander',hp:86,atk:34,def:12,xp:34,gold:22,col:'#f07a2a',burn:.35},
  blackfin:{name:'Captain Blackfin',hp:580,atk:36,def:15,xp:0,gold:0,col:'#4a5a6a',boss:true,angry:true,mega:.25}
};
// ---------- islands ----------
const NPCLOOK={elder:{body:'#c9b28a',hat:'wizard'},salt:{body:'#2f5f8f',hat:'captain'},mo:{body:'#f2a541',hat:'chef'},
  kiki:{body:'#7b9e62',hat:'cowboy'},pell:{body:'#3fae9a',hat:'astro'},rook:{body:'#8a8f98',hat:'bandana'}};
const AREAS=[
  {id:'shore',name:'Shellport Shore',w:28,h:36,seed:11,trees:.09,south:['crab','jelly','gull'],north:['hermit','eel','parrot'],boss:'king',need:0,rec:5,village:true,npc:'elder',
   pal:{sea:'#2a8a96',wave:'#d9f4f255',sand:'#ecd59c',grass:'#79b85a',tall:'#4f9a45',tree:'palm',rock:'#8a8f98',rockHi:'#a8adb5',sky:['#ffb07a','#ffe2b0'],ground:['#79b85a','#5aa65a']}},
  {id:'jungle',name:'Palm Jungle',w:32,h:40,seed:23,trees:.16,south:['monkey','frog','toucan'],north:['snake','beetle','monkey'],boss:'chief',need:1,rec:9,npc:'kiki',
   pal:{sea:'#1f6f78',wave:'#cfeee855',sand:'#d6bf86',grass:'#4f8f3f',tall:'#2f6f2f',tree:'jungle',rock:'#6f7a6a',rockHi:'#8a9585',sky:['#9fd88a','#e0f2c0'],ground:['#4f8f3f','#3f7a35']}},
  {id:'caves',name:'Coral Caves',w:32,h:40,seed:37,trees:.1,south:['puffer','urchin','moray'],north:['squid','lantern','urchin'],boss:'gsquid',need:2,rec:13,npc:'pell',
   pal:{sea:'#0b1d30',wave:'#5fc0c433',sand:'#5d6b7a',grass:'#465a70',tall:'#e86a8a',tree:'crystal',rock:'#2f3a48',rockHi:'#4a5a6a',sky:['#1a2a44','#34507a'],ground:['#465a70','#34465a'],dark:true}},
  {id:'peak',name:'Ember Peak',w:34,h:44,seed:51,trees:.08,south:['magma','bat','sala'],north:['golem','bat','magma'],boss:'blackfin',need:3,rec:17,npc:'rook',
   pal:{sea:'#c8401f',wave:'#ffd36a66',sand:'#4f423c',grass:'#5e4f46',tall:'#2e2622',tree:'dead',rock:'#1f1b22',rockHi:'#3a3340',sky:['#5a1f1f','#c8553d'],ground:['#4f423c','#3a302c'],lava:true}}
];
const SPECIAL='HMNSDBC';
function mkRng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Each island is built from its seed, so it is the same every visit (chests stay opened by position).
function gen(a){const R=mkRng(a.seed),w=a.w,h=a.h,g=[...Array(h)].map(()=>Array(w).fill('~'));
  const p=[0,1,2,3,4].map(()=>R()*6.28);
  const n1=(x,y)=>Math.sin(x*.45+p[0])*Math.sin(y*.38+p[1])*.6+Math.sin((x-y)*.21+p[2])*.4;
  const n2=(x,y)=>Math.sin(x*.7+p[3])*Math.cos(y*.6+p[4])+Math.sin((x+y)*.33+p[2]*2)*.6;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const dx=(x-(w-1)/2)/((w-3)/2),dy=(y-(h-1)/2)/((h-3)/2);if(dx*dx+dy*dy<.8+.2*n1(x,y))g[y][x]=','}
  const isW=(x,y)=>x<0||y<0||x>=w||y>=h||g[y][x]==='~';
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(g[y][x]===','){let c=false;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(isW(x+i,y+j))c=true;if(c)g[y][x]='.'}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(g[y][x]===','&&n2(x,y)>.1)g[y][x]='"';
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(g[y][x]===','||g[y][x]==='"'){const r=R();if(r<a.trees)g[y][x]='T';else if(r<a.trees+.04)g[y][x]='#'}
  const sx=(w-1)/2|0;let by=h-2;while(by>0&&g[by][sx]==='~')by--;
  let ty=1;while(ty<h&&g[ty][sx]==='~')ty++;
  // camp
  for(let y=by-5;y<=by-1;y++)for(let x=sx-3;x<=sx+3;x++)g[y][x]='.';
  g[by][sx]='D';g[by-4][sx+2]='M';g[by-2][sx-2]='N';g[by-2][sx+2]='S';if(a.village)g[by-4][sx-2]='H';
  const boss={x:sx,y:ty+2};for(let y=boss.y-1;y<=boss.y+1;y++)for(let x=sx-1;x<=sx+1;x++)g[y][x]=',';g[boss.y][sx]='B';
  // chests spread out, one more spring half way up
  const land=(x,y)=>g[y][x]!=='~'&&!SPECIAL.includes(g[y][x]);
  const pts=[{x:sx,y:by-1},boss],chests=[];
  for(let k=0;k<400&&chests.length<5;k++){const x=1+R()*(w-2)|0,y=1+R()*(by-6)|0;if(!land(x,y))continue;if(pts.some(q=>Math.hypot(q.x-x,q.y-y)<7))continue;chests.push({x,y});pts.push({x,y})}
  for(const c of chests)g[c.y][c.x]='C';
  let spring=null;for(let k=0;k<200&&!spring;k++){const x=3+R()*(w-6)|0,y=(h*.42|0)+(R()*4|0);if(land(x,y)&&!pts.some(q=>Math.hypot(q.x-x,q.y-y)<4))spring={x,y}}
  if(spring)g[spring.y][spring.x]='S';
  // carve a wandering path from the camp to everything
  const goals=[{x:sx,y:boss.y+1},...chests,...(spring?[spring]:[])];
  for(const t of goals){let x=sx,y=by-5;for(let s=0;s<600&&(x!==t.x||y!==t.y);s++){const dx=t.x-x,dy=t.y-y;
      if(R()<.25&&Math.abs(dx)+Math.abs(dy)>3){if(R()<.5)x+=R()<.5?-1:1;else y+=R()<.5?-1:1}else if(Math.abs(dx)>Math.abs(dy))x+=Math.sign(dx);else y+=Math.sign(dy);
      x=Math.max(1,Math.min(w-2,x));y=Math.max(1,Math.min(h-2,y));if(x===t.x&&y===t.y)break;const c=g[y][x];if('~T#'.includes(c))g[y][x]=c==='~'?'.':'"'}}
  return{g:g.map(r=>r.join('')),w,h,spawn:{x:sx,y:by-1},boss,chests,heart:chests[0]}}
const MAPS=AREAS.map(gen);
const STORY={
  intro:[['Elder Nori','Welcome to Shellport, little climber! Something terrible has happened.'],
    ['Elder Nori','Captain Blackfin, the shark pirate, stole our Tide Pearl. Without it the sea creatures have gone wild!'],
    ['Elder Nori','He broke the pearl into three shards and gave them to his bosses: the Crab King, the Coco Chief and the Giant Squid.'],
    ['Elder Nori','Get all three shards and Old Salt can sail you to Ember Peak, where Blackfin hides.'],
    ['Elder Nori','Get strong in the tall grass first. The Crab King lives at the top of this island. Good luck!']],
  pre:{king:[['Crab King','Snip snap! You want MY shiny shard? Captain Blackfin said I could keep it!']],
    chief:[['Coco Chief','Ooh-ooh! Nobody takes the Coco Chief’s shard! Coconut time!']],
    gsquid:[['Giant Squid','Bloooorb… The shard glows so nicely down here. You cannot have it.']],
    blackfin:[['Captain Blackfin','Arr! So you’re the one beating my crew. The Tide Pearl is MINE!'],['Captain Blackfin','Let’s see you swim with the sharks, little climber!']]},
  post:{king:[['Crab King','Ow ow ow! Fine, take the shard! Blackfin made me do it!'],['','You got the first Pearl Shard! You learned Wave Crash, a huge hit.'],['','Talk to Old Salt at the dock to sail to Palm Jungle.']],
    chief:[['Coco Chief','Ooh… you are strong. The shard is yours.'],['','You got the second Pearl Shard! You learned Tidal Heal.'],['','Old Salt can sail you to the Coral Caves now.']],
    gsquid:[['Giant Squid','Blub… take it. It was too shiny anyway.'],['','You got the third Pearl Shard! The shards glow and point to Ember Peak.'],['','Old Salt can sail you to Ember Peak. Captain Blackfin is waiting!']],
    blackfin:[['Captain Blackfin','No! My pearl! Arrr, I’ll be swimming away now…'],['','The three shards join together. The Tide Pearl shines again!'],['Elder Nori','The sea is calm and the creatures are friendly again. You saved our islands!'],['','THE END. Thanks for playing Island Quest!']]}};
function npcLines(id,P){const s=P.shards,b=P.beaten;
  if(id==='elder')return s===0?[['Elder Nori','The Crab King is at the top of this island. Level '+AREAS[0].rec+' or higher is a good idea.'],['Elder Nori','Rest in your hut or at the spring to heal. Mo sells potions.']]:P.cleared?[['Elder Nori','Our hero! The Tide Pearl keeps the sea calm. Come and visit any time.']]:[['Elder Nori','You have '+s+' of the 3 shards. Keep going!'],['Elder Nori','Old Salt at the dock can sail you to the next island.']];
  if(id==='kiki')return b.includes('jungle')?[['Ranger Kiki','The monkeys are calm now. Thank you!']]:[['Ranger Kiki','Hi! I’m Ranger Kiki. The Coco Chief throws coconuts so hard they make you dizzy.'],['Ranger Kiki','Vine Snakes and Dart Frogs are poisonous. Bring potions, and get to level '+AREAS[1].rec+'.']];
  if(id==='pell')return b.includes('caves')?[['Diver Pell','The caves are glowing again. What a sight!']]:[['Diver Pell','I’m Diver Pell. It’s dark down here, so stay close to the light.'],['Diver Pell','Squid ink makes your Bonk miss. Splash and Wave Crash never miss! Level '+AREAS[2].rec+' for the Giant Squid.']];
  return b.includes('peak')?[['Rook','We did it, matey! No more pirates.']]:[['Rook','I was on Blackfin’s crew, but I quit! He’s at the top of Ember Peak.'],['Rook','When he gets angry he attacks twice. Fire creatures can burn you. Level '+AREAS[3].rec+' is a good idea.']]}
// ---------- drawing foes ----------
function drawFoe(c,id,x,y,s,t,hurt){const f=FOES[id];c.save();c.translate(x,y);c.scale(s,s);if(hurt)c.globalAlpha=.5+.5*Math.sin(t*40);
  c.fillStyle='#00000030';c.beginPath();c.ellipse(0,26,30,7,0,0,7);c.fill();const b=Math.sin(t*3)*3;
  const eyes=(ex,ey,r=5)=>{c.fillStyle='#fff';for(const d of[-1,1]){c.beginPath();c.arc(d*ex,ey,r,0,7);c.fill()}c.fillStyle='#111';for(const d of[-1,1]){c.beginPath();c.arc(d*ex,ey+1,r*.48,0,7);c.fill()}};
  if(['crab','king','hermit','magma'].includes(id)){c.fillStyle=f.col;c.beginPath();c.ellipse(0,8+b,26,17,0,0,7);c.fill();for(const d of[-1,1]){c.beginPath();c.arc(d*30,-6+b-Math.sin(t*5)*3*d,10,0,7);c.fill();c.fillStyle=A.shade(f.col,-.3);c.fillRect(d*30-1,-6+b,2,8);c.fillStyle=f.col}
    c.strokeStyle=A.shade(f.col,-.3);c.lineWidth=3;for(const d of[-1,1])for(let i=0;i<3;i++){c.beginPath();c.moveTo(d*14,16+b);c.lineTo(d*(26+i*5),27);c.stroke()}
    if(id==='hermit'){c.fillStyle='#e9d8b4';c.beginPath();c.arc(4,-4+b,18,Math.PI,0);c.fill();c.strokeStyle='#b89a6a';c.lineWidth=3;c.beginPath();c.arc(4,-6+b,10,Math.PI,Math.PI*2.2);c.stroke()}
    if(id==='magma'){c.strokeStyle='#ffb347';c.lineWidth=2;c.beginPath();c.moveTo(-14,6+b);c.lineTo(-4,12+b);c.lineTo(6,4+b);c.lineTo(16,12+b);c.stroke()}
    eyes(8,-6+b);
    if(id==='king'){c.fillStyle='#ffc93c';c.beginPath();c.moveTo(-14,-14+b);c.lineTo(-14,-28+b);c.lineTo(-7,-20+b);c.lineTo(0,-32+b);c.lineTo(7,-20+b);c.lineTo(14,-28+b);c.lineTo(14,-14+b);c.closePath();c.fill()}}
  else if(id==='jelly'){c.strokeStyle='#ff9ad5aa';c.lineWidth=3;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*7,4+b);c.quadraticCurveTo(i*9+Math.sin(t*3+i)*6,16+b,i*7,28+b);c.stroke()}c.fillStyle=f.col;c.beginPath();c.ellipse(0,4+b,24,22,0,Math.PI,0);c.fill();c.fillStyle='#5a1a40';for(const d of[-1,1]){c.beginPath();c.arc(d*8,-4+b,2.5,0,7);c.fill()}}
  else if(['gull','parrot','toucan','bat'].includes(id)){const w=Math.sin(t*(id==='bat'?16:10))*10;c.strokeStyle=id==='gull'?'#cfd8de':id==='parrot'?'#2f8f4a':id==='bat'?'#3a1a1a':'#111';c.lineWidth=id==='bat'?9:7;c.lineCap='round';c.beginPath();c.moveTo(-34,-4-w);c.quadraticCurveTo(-14,-14,0,0);c.quadraticCurveTo(14,-14,34,-4-w);c.stroke();c.lineCap='butt';
    c.fillStyle=f.col;c.beginPath();c.ellipse(0,4+b,13,15,0,0,7);c.fill();
    if(id==='toucan'){c.fillStyle='#fff3c4';c.beginPath();c.ellipse(0,8+b,8,8,0,0,7);c.fill();c.fillStyle='#ff9a3c';c.beginPath();c.ellipse(-12,0+b,12,5,0,0,7);c.fill()}
    else if(id==='bat'){c.fillStyle='#ff6a3c';for(const d of[-1,1]){c.beginPath();c.arc(d*5,-2+b,2.5,0,7);c.fill()}c.fillStyle=f.col;c.beginPath();c.moveTo(-9,-8+b);c.lineTo(-5,-18+b);c.lineTo(-2,-9+b);c.moveTo(9,-8+b);c.lineTo(5,-18+b);c.lineTo(2,-9+b);c.fill()}
    else{c.fillStyle=id==='gull'?'#ffc93c':'#333';c.beginPath();c.moveTo(-4,4+b);c.lineTo(4,4+b);c.lineTo(0,14+b);c.fill()}
    if(id!=='bat'){c.fillStyle='#111';for(const d of[-1,1]){c.beginPath();c.arc(d*5,-2+b,2,0,7);c.fill()}}
    if(id==='parrot'){c.fillStyle='#111';c.fillRect(-10,-14+b,20,5);c.fillRect(-6,-20+b,12,7)}}
  else if(id==='eel'||id==='moray'||id==='snake'){c.strokeStyle=f.col;c.lineWidth=id==='moray'?18:14;c.lineCap='round';c.beginPath();c.moveTo(-30,26);c.bezierCurveTo(-30,0,10,20+b,8,-10+b);c.stroke();c.lineCap='butt';c.fillStyle=f.col;c.beginPath();c.ellipse(10,-14+b,12,9,.3,0,7);c.fill();
    if(id==='snake'){c.fillStyle='#2f7f35';for(let i=0;i<4;i++){c.beginPath();c.arc(-24+i*8,14-i*5,3,0,7);c.fill()}c.strokeStyle='#e8402c';c.lineWidth=2;c.beginPath();c.moveTo(20,-12+b);c.lineTo(28,-12+b+Math.sin(t*12)*3);c.stroke()}
    c.fillStyle='#ffe48a';c.beginPath();c.arc(14,-17+b,3,0,7);c.fill();c.fillStyle='#fff';c.fillRect(14,-9+b,8,2)}
  else if(id==='puffer'||id==='urchin'){const r=22+Math.sin(t*4)*2,n=id==='urchin'?20:12,L=id==='urchin'?14:7;c.strokeStyle=id==='urchin'?'#2a1a3a':'#a8432f';c.lineWidth=2;for(let i=0;i<n;i++){const a=i*6.283/n+t*.2;c.beginPath();c.moveTo(Math.cos(a)*r,4+b+Math.sin(a)*r);c.lineTo(Math.cos(a)*(r+L),4+b+Math.sin(a)*(r+L));c.stroke()}
    c.fillStyle=f.col;c.beginPath();c.arc(0,4+b,r,0,7);c.fill();eyes(8,-2+b,4)}
  else if(id==='monkey'||id==='chief'){c.strokeStyle=f.col;c.lineWidth=5;c.beginPath();c.moveTo(16,16);c.quadraticCurveTo(34,10,28,-6+Math.sin(t*3)*4);c.stroke();
    c.fillStyle=f.col;c.beginPath();c.ellipse(0,12+b,17,15,0,0,7);c.fill();c.beginPath();c.arc(0,-10+b,14,0,7);c.fill();for(const d of[-1,1]){c.beginPath();c.arc(d*15,-12+b,6,0,7);c.fill()}
    c.fillStyle='#e9c79a';c.beginPath();c.ellipse(0,-6+b,9,8,0,0,7);c.fill();eyes(5,-13+b,3.5);
    if(id==='chief'){c.fillStyle='#3fae5a';for(let i=-2;i<=2;i++){c.beginPath();c.ellipse(i*6,-26+b,3,10,i*.3,0,7);c.fill()}c.fillStyle='#6b4a2a';c.beginPath();c.arc(-22,10+b,8,0,7);c.fill()}}
  else if(id==='frog'){c.fillStyle=f.col;c.beginPath();c.ellipse(0,10+b,22,15,0,0,7);c.fill();for(const d of[-1,1]){c.beginPath();c.arc(d*11,-4+b,8,0,7);c.fill()}eyes(11,-4+b,5);c.fillStyle='#111';for(const [sx2,sy] of[[-8,12],[6,16],[10,6]]){c.beginPath();c.arc(sx2,sy+b,3,0,7);c.fill()}}
  else if(id==='beetle'){c.fillStyle=f.col;c.beginPath();c.ellipse(0,10+b,24,16,0,0,7);c.fill();c.strokeStyle='#2a1a3a';c.lineWidth=2;c.beginPath();c.moveTo(0,-4+b);c.lineTo(0,26+b);c.stroke();c.fillStyle='#3a2a4a';c.beginPath();c.arc(-20,0+b,10,0,7);c.fill();c.beginPath();c.moveTo(-26,-4+b);c.lineTo(-36,-22+b);c.lineTo(-22,-8+b);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-23,-2+b,2.5,0,7);c.fill()}
  else if(id==='squid'||id==='gsquid'){c.strokeStyle=f.col;c.lineWidth=5;c.lineCap='round';for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*5,10+b);c.quadraticCurveTo(i*10+Math.sin(t*3+i)*8,22+b,i*9,32);c.stroke()}c.lineCap='butt';
    c.fillStyle=f.col;c.beginPath();c.moveTo(-16,12+b);c.quadraticCurveTo(-18,-20+b,0,-34+b);c.quadraticCurveTo(18,-20+b,16,12+b);c.fill();eyes(7,2+b,5)}
  else if(id==='lantern'){c.fillStyle=f.col;c.beginPath();c.ellipse(0,8+b,24,18,0,0,7);c.fill();c.strokeStyle='#5a6a8a';c.lineWidth=2;c.beginPath();c.moveTo(-6,-8+b);c.quadraticCurveTo(-4,-30+b,-20,-26+b);c.stroke();
    c.fillStyle='#ffe48a';c.globalAlpha=.4+.3*Math.sin(t*5);c.beginPath();c.arc(-20,-26+b,10,0,7);c.fill();c.globalAlpha=hurt?.7:1;c.beginPath();c.arc(-20,-26+b,4,0,7);c.fill();
    c.fillStyle='#fff';for(let i=0;i<5;i++){c.beginPath();c.moveTo(-20+i*5,14+b);c.lineTo(-18+i*5,8+b);c.lineTo(-16+i*5,14+b);c.fill()}eyes(6,0+b,4)}
  else if(id==='golem'){c.fillStyle=f.col;c.fillRect(-20,-6+b,40,30);c.fillRect(-14,-24+b,28,20);c.fillStyle=A.shade(f.col,-.25);c.fillRect(-32,-2+b,12,22);c.fillRect(20,-2+b,12,22);c.fillStyle='#ff9a3c';c.fillRect(-8,-17+b,5,4);c.fillRect(3,-17+b,5,4)}
  else if(id==='sala'){c.fillStyle=f.col;c.beginPath();c.ellipse(0,14+b,24,10,0,0,7);c.fill();c.beginPath();c.ellipse(-22,6+b,12,9,0,0,7);c.fill();c.strokeStyle=f.col;c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(20,14+b);c.quadraticCurveTo(36,10,34,-4+Math.sin(t*4)*4);c.stroke();c.lineCap='butt';
    c.fillStyle='#ffe48a';for(let i=0;i<3;i++){c.beginPath();c.arc(-6+i*10,10+b,3,0,7);c.fill()}eyes(5,2+b,3);c.save();c.translate(-22,0);c.restore()}
  else if(id==='blackfin'){c.fillStyle=f.col;c.beginPath();c.ellipse(0,8+b,34,20,0,0,7);c.fill();c.beginPath();c.moveTo(-4,-10+b);c.lineTo(8,-34+b);c.lineTo(14,-8+b);c.fill();c.beginPath();c.moveTo(30,6+b);c.lineTo(46,-8+b);c.lineTo(44,22+b);c.fill();
    c.fillStyle='#e9eef2';c.beginPath();c.ellipse(-6,16+b,24,9,0,0,7);c.fill();c.fillStyle='#fff';for(let i=0;i<6;i++){c.beginPath();c.moveTo(-28+i*6,12+b);c.lineTo(-25+i*6,18+b);c.lineTo(-22+i*6,12+b);c.fill()}
    c.fillStyle='#111';c.beginPath();c.arc(-18,0+b,3.5,0,7);c.fill();c.fillRect(-12,-4+b,8,7);c.strokeStyle='#111';c.lineWidth=1.5;c.beginPath();c.moveTo(-24,-8+b);c.lineTo(-2,6+b);c.stroke();
    c.fillStyle='#1a1a1a';c.beginPath();c.moveTo(-30,-10+b);c.quadraticCurveTo(-14,-36+b,4,-10+b);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-13,-18+b,3,0,7);c.fill()}
  c.restore()}
function drawMan(c,look,x,y,s){c.save();c.translate(x,y);c.scale(s,s);A.drawAvatar(c,look,1,0,false);c.restore()}
const MULTI=3,ANGRY={at:.5,hits:2};// hits in a multi attack; an angry boss attacks this often when its HP is under that part
// The numbers for the stat book (js/books.js)
A.STATS.island={FOES,AREAS,MULTI,ANGRY,draw:drawFoe};
A.register({
  id:'island',name:'Island Quest',tag:'Four islands, a pirate story and turn-based battles. Beat Captain Blackfin!',
  blurb:'Captain Blackfin the shark pirate stole the Tide Pearl! Explore four big islands: Shellport Shore, Palm Jungle, the dark Coral Caves and fiery Ember Peak. Tall grass hides wild creatures that start turn-based battles. Level up, learn new moves, beat each island’s boss for a Pearl Shard, and sail on with Old Salt. Your adventure is saved, so you can come back and carry on.',
  how:['Walk with the arrow keys or WASD. Walk into people to talk to them','In a battle, pick with Up and Down, choose with Space or M (OK)','Press OK while walking to see the island map','Springs and your hut heal you. Mo sells potions. Old Salt at the dock sails you between islands, or home to bank your gold'],
  pad:['left','up','down','right','jump'],jumpLabel:'OK',topdown:true,fmt:s=>s+(s===1?' battle won':' battles won'),
  opts:[{key:'islSave',label:'Your adventure',items:['Continue','New adventure (starts over)']}],
  thumb(c,w,h){c.fillStyle='#2a8a96';c.fillRect(0,0,w,h);c.fillStyle='#ecd59c';c.beginPath();c.ellipse(w/2,h/2+6,w*.4,h*.38,0,0,7);c.fill();c.fillStyle='#5aa65a';c.beginPath();c.ellipse(w/2,h/2,w*.28,h*.26,0,0,7);c.fill();
    c.fillStyle='#3f7f3f';c.beginPath();c.arc(w*.4,h*.35,7,0,7);c.arc(w*.6,h*.4,7,0,7);c.fill();drawFoe(c,'crab',w*.66,h*.62,.35,0,false);c.save();c.translate(w*.38,h*.72);c.scale(.6,.6);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const S=A.S,pet=S.look.pet&&S.look.pet!=='none'?S.look.pet:null,petLv=pet&&A.petLv?A.petLv():1,bonus=5*(env.stats.hearts||0);
    const fresh=()=>({v:1,lv:1,xp:0,mx:30,hp:30,sp:10,maxsp:10,atk:6,def:2,pots:3,gold:0,area:0,x:MAPS[0].spawn.x,y:MAPS[0].spawn.y,shards:0,opened:[],beaten:[],wins:0,intro:false,cleared:false});
    if(A.opt('islSave')===1||!S.isl||S.isl.v!==1){S.isl=fresh();if(S.opt)S.opt.islSave=0}
    const P=Object.assign(fresh(),S.isl);P.px=P.x;P.py=P.y;P.mv=0;P.face=1;P.dot=null;
    const MX=()=>P.mx+bonus;P.hp=Math.min(Math.max(1,P.hp),MX());
    let AR=AREAS[P.area],M=MAPS[P.area],wins0=P.wins;
    let mode='walk',done=false,pre=.4,msg='',msgT=0,bt=null,prev={},pops=[],safe=3,talkQ=[],talkDone=null,menu=null,curArea=-1;
    const save=()=>{const o={...P};delete o.px;delete o.py;delete o.mv;delete o.face;delete o.dot;S.isl=o;A.save()};
    const tileAt=(x,y)=>x<0||y<0||x>=M.w||y>=M.h?'~':M.g[y][x];
    const walkable=(x,y)=>!'~T#HMNDC'.includes(tileAt(x,y))||(tileAt(x,y)==='C');
    const opened=(x,y)=>P.opened.includes(P.area+':'+x+','+y);
    const need=()=>8+P.lv*6,potHeal=()=>20+P.lv*3;
    function toast(t){msg=t;msgT=2.6}
    function heal(){P.hp=MX();P.sp=P.maxsp;toast('You feel refreshed! HP and SP are full.');A.sfx&&A.sfx('level')}
    function talk(lines,then){talkQ=lines.slice();talkDone=then||null;mode='talk'}
    function openMenu(title,items){menu={title,items,cur:Math.max(0,items.findIndex(i=>!i[2]))};mode='menu'}
    function arrive(i,toSpawn){P.area=i;AR=AREAS[i];M=MAPS[i];if(toSpawn){P.x=M.spawn.x;P.y=M.spawn.y}P.px=P.x;P.py=P.y;P.mv=0;safe=3;toast(AR.name);save()}
    function ferry(){const it=AREAS.map((a,i)=>[a.name,i===P.area?'You are here':P.shards>=a.need?'Sail there'+(P.beaten.includes(a.id)?' (boss beaten)':''):'Needs '+a.need+' Pearl Shard'+(a.need>1?'s':''),i===P.area||P.shards<a.need,()=>{arrive(i,true);A.sfx&&A.sfx('splash')}]);
      it.push(['Head home','End the trip and bank '+P.gold+' gold. Your adventure is saved',false,()=>end(false)]);it.push(['Stay here','',false,()=>{}]);
      talk([['Old Salt','Ahoy! Where shall we sail?']],()=>openMenu('Old Salt’s boat',it))}
    function shop(){const it=[['Potion · 15 gold','Heals '+potHeal()+' HP in battle (you have '+P.pots+')',P.gold<15,()=>{P.gold-=15;P.pots++;A.sfx&&A.sfx('coin');save();shop()}],
        ['Sea tea · 8 gold','Fills your SP right now',P.gold<8||P.sp>=P.maxsp,()=>{P.gold-=8;P.sp=P.maxsp;A.sfx&&A.sfx('coin');save();shop()}],['Leave','',false,()=>{}]];
      openMenu('Mo’s shop · you have '+P.gold+' gold',it)}
    function interact(tl,nx,ny){
      if(tl==='N')return talk(npcLines(AR.npc,P));
      if(tl==='M')return talk([['Mo','Hello hello! Potions, tea, all good stuff.']],shop);
      if(tl==='D')return ferry();
      if(tl==='H')return heal();
      if(tl==='B'&&!P.beaten.includes(AR.id))return talk(STORY.pre[AR.boss],()=>startBattle(AR.boss))}
    function startBattle(id){const f=FOES[id];bt={id,f,hp:f.hp,max:f.hp,atk:f.atk,def:f.def,cur:0,phase:'intro',t:0,log:(f.boss?f.name+' wants to fight!':'A wild '+f.name+' jumps out!'),shake:0,hurt:0,meHurt:0,ink:0,dizzy:false};P.dot=null;mode='battle';A.sfx&&A.sfx(f.boss?'boom':'go')}
    const MENU=()=>{const boss=!!bt.f.boss,m=[['Bonk','A solid hit'+(bt.ink?' (ink: might miss)':''),false,'bonk'],['Splash','Strong hit, 4 SP, never misses',P.sp<4,'splash']];
      if(P.shards>=1)m.push(['Wave Crash','Huge hit, 8 SP',P.sp<8,'wave']);if(P.shards>=2)m.push(['Tidal Heal','Heal half your HP, 6 SP',P.sp<6||P.hp>=MX(),'heal']);
      m.push(['Potion','Heal '+potHeal()+' HP ('+P.pots+' left)',P.pots<=0||P.hp>=MX(),'pot']);m.push(['Run',boss?'You can’t run from a boss':'Try to get away',boss,'run']);return m};
    function dmg(atk,def,mult){return Math.max(1,Math.round(atk*mult*A.rnd(.88,1.12)-def))}
    function choose(i){const m=MENU()[i];if(!m||m[2]){A.sfx&&A.sfx('hit');return}const k=m[3];
      if(k==='bonk'||k==='splash'||k==='wave'){if(k==='splash')P.sp-=4;if(k==='wave')P.sp-=8;
        if(k==='bonk'&&bt.ink&&Math.random()<.4)bt.log='The ink is in your eyes. You missed!';
        else if(k==='bonk'&&bt.f.dodge&&Math.random()<bt.f.dodge)bt.log=bt.f.name+' dodged!';
        else{const crit=Math.random()<.1,d=dmg(P.atk,bt.def,(k==='splash'?1.8:k==='wave'?2.8:1)*(crit?1.5:1));bt.hp-=d;bt.hurt=.4;bt.log=(k==='splash'?'Splash! ':k==='wave'?'Wave Crash! ':'Bonk! ')+(crit?'Critical! ':'')+d+' damage.';A.sfx&&A.sfx(k==='wave'?'boom':'hit');
          if(bt.f.spike&&Math.random()<bt.f.spike){const s=Math.max(1,Math.round(d*.3));P.hp-=s;bt.log+=' Ouch, spikes! You take '+s+'.'}}}
      else if(k==='heal'){P.sp-=6;const h=Math.min(Math.round(MX()/2),MX()-P.hp);P.hp+=h;bt.log='Tidal Heal! +'+h+' HP.';A.sfx&&A.sfx('level')}
      else if(k==='pot'){P.pots--;const h=Math.min(potHeal(),MX()-P.hp);P.hp+=h;bt.log='You drink a potion: +'+h+' HP.';A.sfx&&A.sfx('coin')}
      else{if(Math.random()<.65){bt.log='You got away!';bt.phase='flee';bt.t=0;return}bt.log='Couldn’t get away!'}
      if(pet&&bt.hp>0&&Math.random()<.35){const d=2+petLv+P.lv;bt.hp-=d;bt.log+=' Your '+(A.petName?A.petName(pet):'pet')+' bites for '+d+'!'}
      if(bt.ink)bt.ink--;bt.phase='mine';bt.t=0;if(P.hp<=0){P.hp=0;bt.phase='lose';bt.t=0}}
    function foeTurn(){if(bt.hp<=0)return;const f=bt.f;let log='';
      if(P.dot&&P.dot.n>0){P.hp-=P.dot.d;P.dot.n--;log+=P.dot.name+' hurts: -'+P.dot.d+' HP. ';if(P.hp<=0){bt.log=log;return}}
      const hits=f.angry&&bt.hp<bt.max*ANGRY.at?ANGRY.hits:1;if(hits>1)log+='Blackfin is ANGRY! ';
      for(let h=0;h<hits&&P.hp>0;h++){
        if(f.multi&&Math.random()<f.multi){let tot=0;for(let i=0;i<MULTI;i++)tot+=dmg(bt.atk,P.def,.75);P.hp-=tot;log+=(f.id==='gsquid'||bt.id==='gsquid'?'Tentacle storm! ':'Coconut barrage! ')+tot+' damage. '}
        else{const big=f.mega&&Math.random()<f.mega,d=dmg(bt.atk,P.def,big?1.5:1);P.hp-=d;log+=f.name+(big?(bt.id==='blackfin'?' uses Shark Bite! ':' uses Mega Pinch! '):' attacks! ')+d+' damage. '}}
      bt.meHurt=.4;bt.shake=.3;A.sfx&&A.sfx('hit');
      if(f.sting&&Math.random()<f.sting){P.sp=Math.max(0,P.sp-3);log+='It stings: -3 SP. '}
      if(f.poison&&!P.dot&&Math.random()<f.poison){P.dot={n:3,d:Math.max(2,Math.round(MX()*.05)),name:'Poison'};log+='You are poisoned! '}
      if(f.burn&&!P.dot&&Math.random()<f.burn){P.dot={n:3,d:Math.max(3,Math.round(MX()*.06)),name:'Burn'};log+='You are burned! '}
      if(f.ink&&Math.random()<f.ink){bt.ink=2;log+='Ink in your eyes! '}
      if(f.dizzy&&Math.random()<f.dizzy){bt.dizzy=true;log+='Bonk on the head, you feel dizzy! '}
      bt.log=log.trim()}
    function winBattle(){P.wins++;P.xp+=bt.f.xp;P.gold+=bt.f.gold;let t='You won! +'+bt.f.xp+' XP, +'+bt.f.gold+' gold.';if(Math.random()<.25){P.pots++;t+=' Found a potion!'}
      while(P.xp>=need()){P.xp-=need();P.lv++;P.mx+=6;P.atk+=2;P.def+=1;P.maxsp+=3;P.hp=MX();P.sp=P.maxsp;t+=' Level up! Now level '+P.lv+'.';A.sfx&&A.sfx('level')}
      bt.log=t;A.sfx&&A.sfx('coin');save()}
    function bossDone(){const id=bt.f===FOES.blackfin;P.beaten.push(AR.id);P.wins++;P.gold+=bt.f.gold;P.xp+=bt.f.xp;while(P.xp>=need()){P.xp-=need();P.lv++;P.mx+=6;P.atk+=2;P.def+=1;P.maxsp+=3}
      P.hp=MX();P.sp=P.maxsp;const lines=STORY.post[AR.boss].slice();
      if(!id){P.shards=Math.max(P.shards,P.area+1);if(bt.f.gold)lines.splice(1,0,['','You found '+bt.f.gold+' gold and feel stronger (level '+P.lv+').'])}else P.cleared=true;
      save();const final=id;mode='walk';bt=null;talk(lines,()=>{if(final)end(true)})}
    function faint(){P.gold=Math.floor(P.gold/2);P.hp=MX();P.sp=P.maxsp;P.dot=null;bt=null;mode='walk';P.x=M.spawn.x;P.y=M.spawn.y;P.px=P.x;P.py=P.y;P.mv=0;save();
      talk([['','You fainted… Friends carried you back to the camp.'],['','You dropped half of your gold. You have '+P.gold+' left.']])}
    function end(won){done=true;const g=Math.min(400,P.gold+(won?150:0));P.gold=0;save();
      env.finish({score:P.wins-wins0,big:won?'Island saved!':'Level '+P.lv,title:won?'You beat Captain Blackfin!':'Trip saved',cleared:won,
        lines:[`Level ${P.lv} · ${P.shards} of 3 Pearl Shards`,`${P.wins-wins0} battles won this trip`],gold:g,delay:600})}
    if(!P.intro)talk(STORY.intro,()=>{P.intro=true;save()});else toast(AR.name);
    return{
      get dbg(){return{P,get mode(){return mode},get bt(){return bt},get menu(){return menu},get talkQ(){return talkQ},choose,startBattle,MENU,bossDone,MAPS,AREAS,arrive,get M(){return M},interact,MX}},
      update(dt){pops=pops.filter(p=>(p.t+=dt)<1);msgT=Math.max(0,msgT-dt);
        const k=env.keys,jp=env.pressed();const edge=key=>k[key]&&!prev[key];
        const E={up:edge('up'),down:edge('down')};for(const kk of['up','down','left','right'])prev[kk]=k[kk];
        if(pre>0){pre-=dt;return}if(done)return;
        if(mode==='talk'){if(jp){talkQ.shift();A.sfx&&A.sfx('click');if(!talkQ.length){mode='walk';const f=talkDone;talkDone=null;if(f)f()}}return}
        if(mode==='menu'){const n=menu.items.length;if(E.up){do menu.cur=(menu.cur+n-1)%n;while(menu.items[menu.cur][2]&&menu.items.some(i=>!i[2]))}if(E.down){do menu.cur=(menu.cur+1)%n;while(menu.items[menu.cur][2]&&menu.items.some(i=>!i[2]))}
          if(jp){const it=menu.items[menu.cur];if(it[2]){A.sfx&&A.sfx('hit');return}mode='walk';menu=null;it[3]()}return}
        if(mode==='map'){if(jp)mode='walk';return}
        if(mode==='walk'){if(jp&&P.mv===0){mode='map';return}
          if(P.mv>0){P.mv-=dt*6;if(P.mv<=0){P.mv=0;P.px=P.x;P.py=P.y;const tl=tileAt(P.x,P.y);
              if(tl==='S'&&(P.hp<MX()||P.sp<P.maxsp))heal();
              if(tl==='C'&&!opened(P.x,P.y)){P.opened.push(P.area+':'+P.x+','+P.y);const hc=M.heart.x===P.x&&M.heart.y===P.y;
                if(hc){P.mx+=10;P.hp=MX();toast('Heart shell! Max HP +10.')}else{const g=10+P.area*15;P.pots+=2;P.gold+=g;toast('Chest! 2 potions and '+g+' gold.')}A.sfx&&A.sfx('chest');save()}
              if(tl==='"'){safe--;if(safe<=0&&Math.random()<.13){safe=3;const list=P.y<M.h*.45?AR.north:AR.south;startBattle(list[Math.random()*list.length|0]);return}}}}
          if(P.mv===0){let dx=0,dy=0;if(k.left)dx=-1;else if(k.right)dx=1;else if(k.up)dy=-1;else if(k.down)dy=1;
            if(dx)P.face=dx;if(dx||dy){const nx=P.x+dx,ny=P.y+dy,tl=tileAt(nx,ny);
              if('NMDHB'.includes(tl)&&!(tl==='B'&&P.beaten.includes(AR.id))){prev.left=prev.right=prev.up=prev.down=true;k.left=k.right=k.up=k.down=false;interact(tl,nx,ny)}
              else if(walkable(nx,ny)){P.px=P.x;P.py=P.y;P.x=nx;P.y=ny;P.mv=1}}}
          return}
        // battle
        bt.t+=dt;bt.hurt=Math.max(0,bt.hurt-dt);bt.meHurt=Math.max(0,bt.meHurt-dt);bt.shake=Math.max(0,bt.shake-dt);
        if(bt.phase==='intro'){if(bt.t>1||jp){bt.phase='menu';bt.log='What will you do?'}return}
        if(bt.phase==='menu'){if(bt.dizzy){bt.dizzy=false;bt.log='You are too dizzy to move!';bt.phase='mine';bt.t=0;return}
          const n=MENU().length;if(E.up)bt.cur=(bt.cur+n-1)%n;if(E.down)bt.cur=(bt.cur+1)%n;if(E.up||E.down)A.sfx&&A.sfx('click');if(jp)choose(bt.cur);return}
        if(bt.phase==='mine'&&(bt.t>1.1||jp&&bt.t>.3)){if(bt.hp<=0){bt.phase='won';bt.t=0;if(bt.f.boss){bt.log=bt.f.name+' is beaten!';A.sfx&&A.sfx('win')}else winBattle()}else{foeTurn();bt.phase='foe';bt.t=0;if(P.hp<=0){P.hp=0;bt.phase='lose';bt.t=0}}return}
        if(bt.phase==='foe'&&(bt.t>1.1||jp&&bt.t>.3)){bt.phase='menu';bt.log='What will you do?';bt.cur=Math.min(bt.cur,MENU().length-1);return}
        if(bt.phase==='won'&&(bt.t>2.2||jp&&bt.t>.5)){if(bt.f.boss){bossDone();return}mode='walk';bt=null;P.dot=null;return}
        if(bt.phase==='flee'&&(bt.t>.9||jp&&bt.t>.3)){mode='walk';bt=null;P.dot=null;return}
        if(bt.phase==='lose'){bt.log='You fainted…';if(bt.t>1.6)faint()}},
      hud(){return[['level',String(P.lv)],['HP',Math.max(0,P.hp)+'/'+MX()],['shards',P.shards+'/3']]},
      draw(ctx,vh){const t=performance.now()/1000;
        if(mode==='battle'&&bt){drawBattle(ctx,vh,t);return}
        const pal=AR.pal,kk=P.mv,fx=P.x+(P.px-P.x)*kk,fy=P.y+(P.py-P.y)*kk,camX=fx*TS+TS/2-W/2,camY=fy*TS+TS/2-vh*.5;
        ctx.fillStyle=pal.sea;ctx.fillRect(0,0,W,vh);
        for(let y=Math.max(0,Math.floor(camY/TS)-1);y<Math.min(M.h,Math.ceil((camY+vh)/TS)+1);y++)for(let x=Math.max(0,Math.floor(camX/TS)-1);x<Math.min(M.w,Math.ceil((camX+W)/TS)+1);x++){
          const tl=M.g[y][x],X=x*TS-camX,Y=y*TS-camY;
          if(tl==='~'){if(pal.lava){ctx.fillStyle='#ff9a3c'+(Math.sin(t*2+x*1.3+y)>.6?'66':'22');ctx.fillRect(X+4,Y+8,TS-8,TS-16)}else if((x+y)%3===0){ctx.strokeStyle=pal.wave;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X+6,Y+18+Math.sin(t*2+x)*2);ctx.lineTo(X+20,Y+18+Math.sin(t*2+x)*2);ctx.stroke()}continue}
          ctx.fillStyle='.HMNDS'.includes(tl)?pal.sand:pal.grass;ctx.fillRect(X,Y,TS+1,TS+1);
          if(tl==='"'){if(pal.tree==='crystal'){ctx.strokeStyle=pal.tall;ctx.lineWidth=3;for(let i=0;i<2;i++){const gx=X+10+i*16,sw=Math.sin(t*2+x+y+i)*2;ctx.beginPath();ctx.moveTo(gx,Y+30);ctx.lineTo(gx+sw,Y+14);ctx.moveTo(gx+sw*.5,Y+22);ctx.lineTo(gx+6,Y+14);ctx.moveTo(gx+sw*.5,Y+22);ctx.lineTo(gx-6,Y+15);ctx.stroke()}}
            else{ctx.fillStyle=pal.tall;for(let i=0;i<3;i++){const gx=X+6+i*10,sw=Math.sin(t*2+x+y+i)*2;ctx.beginPath();ctx.moveTo(gx,Y+28);ctx.lineTo(gx+3+sw,Y+12);ctx.lineTo(gx+6,Y+28);ctx.fill()}if(pal.lava&&(x*7+y*3)%4===0){ctx.fillStyle='#ff9a3c';ctx.fillRect(X+18,Y+14-((t*12+x*5)%10),2,2)}}}
          if(tl==='T'){if(pal.tree==='palm'){ctx.fillStyle='#6b4a2a';ctx.fillRect(X+15,Y+16,6,18);ctx.fillStyle='#3f7f3f';ctx.beginPath();ctx.arc(X+18,Y+14,14,0,7);ctx.fill();ctx.fillStyle='#4f9a45';ctx.beginPath();ctx.arc(X+14,Y+10,7,0,7);ctx.fill()}
            else if(pal.tree==='jungle'){ctx.fillStyle='#4a3020';ctx.fillRect(X+14,Y+18,8,16);ctx.fillStyle='#1f5a25';ctx.beginPath();ctx.arc(X+12,Y+14,12,0,7);ctx.arc(X+24,Y+12,12,0,7);ctx.arc(X+18,Y+4,10,0,7);ctx.fill();ctx.fillStyle='#2f7a35';ctx.beginPath();ctx.arc(X+14,Y+8,6,0,7);ctx.fill()}
            else if(pal.tree==='crystal'){ctx.fillStyle='#5fc0c4';ctx.globalAlpha=.85;ctx.beginPath();ctx.moveTo(X+10,Y+32);ctx.lineTo(X+15,Y+4);ctx.lineTo(X+20,Y+32);ctx.fill();ctx.fillStyle='#9fe8f0';ctx.beginPath();ctx.moveTo(X+18,Y+32);ctx.lineTo(X+25,Y+12);ctx.lineTo(X+30,Y+32);ctx.fill();ctx.globalAlpha=1}
            else{ctx.strokeStyle='#2a2024';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(X+18,Y+34);ctx.lineTo(X+18,Y+10);ctx.lineTo(X+9,Y+3);ctx.moveTo(X+18,Y+16);ctx.lineTo(X+28,Y+6);ctx.stroke()}}
          if(tl==='#'){ctx.fillStyle=pal.rock;ctx.beginPath();ctx.ellipse(X+18,Y+22,15,11,0,0,7);ctx.fill();ctx.fillStyle=pal.rockHi;ctx.beginPath();ctx.ellipse(X+14,Y+18,7,4,0,0,7);ctx.fill()}
          if(tl==='S'){ctx.fillStyle='#5fc0c4';ctx.beginPath();ctx.ellipse(X+18,Y+20,15,10,0,0,7);ctx.fill();ctx.fillStyle='#fff';for(let i=0;i<3;i++){const a=t*3+i*2;ctx.fillRect(X+18+Math.cos(a)*8-1,Y+18+Math.sin(a)*4-6-((t*20+i*7)%10),2,2)}}
          if(tl==='H'){ctx.fillStyle='#c8885a';ctx.fillRect(X+4,Y+12,28,22);ctx.fillStyle='#c8553d';ctx.beginPath();ctx.moveTo(X,Y+14);ctx.lineTo(X+18,Y);ctx.lineTo(X+36,Y+14);ctx.fill();ctx.fillStyle='#4a3326';ctx.fillRect(X+14,Y+22,8,12)}
          if(tl==='C'){const o=opened(x,y);ctx.fillStyle='#a8432f';ctx.fillRect(X+8,Y+16,20,14);ctx.fillStyle=o?'#6b4a36':'#c8553d';ctx.fillRect(X+8,Y+(o?8:12),20,6);ctx.fillStyle='#ffc93c';ctx.fillRect(X+16,Y+18,4,4)}
          if(tl==='D'){ctx.fillStyle=pal.sea;ctx.fillRect(X,Y+18,TS,18);ctx.fillStyle='#8a5a3a';ctx.fillRect(X+6,Y,24,26);ctx.fillStyle='#6b4a2a';for(let i=0;i<4;i++)ctx.fillRect(X+6,Y+3+i*6,24,1.5);
            ctx.fillStyle='#c8553d';ctx.beginPath();ctx.ellipse(X+18,Y+34,17,6,0,0,Math.PI);ctx.fill();drawMan(ctx,NPCLOOK.salt,X+18,Y+22,.7)}
          if(tl==='N')drawMan(ctx,NPCLOOK[AR.npc],X+18,Y+32,.8);
          if(tl==='M'){ctx.fillStyle='#c8553d';ctx.fillRect(X+2,Y+18,32,14);ctx.fillStyle='#fff';ctx.fillRect(X+2,Y+18,32,3);drawMan(ctx,NPCLOOK.mo,X+18,Y+22,.7)}
          if(tl==='B'){if(!P.beaten.includes(AR.id))drawFoe(ctx,AR.boss,X+18,Y+12,.42,t,false);else{ctx.fillStyle='#ffc93c';ctx.font='400 20px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('★',X+18,Y+26)}}}
        const X=fx*TS-camX+TS/2,Y=fy*TS-camY+TS-4;ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(X,Y,10,4,0,0,7);ctx.fill();ctx.save();ctx.translate(X,Y-(kk>0?Math.abs(Math.sin(kk*Math.PI))*3:0));ctx.scale(.85,.85);A.drawAvatar(ctx,S.look,P.face,0,false);ctx.restore();
        if(pal.dark){const g=ctx.createRadialGradient(X,Y-14,50,X,Y-14,230);g.addColorStop(0,'#0000');g.addColorStop(1,'#000000d8');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh)}
        // status
        ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(8,8,W-16,26,13);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='left';
        ctx.fillText(`Lv ${P.lv}  HP ${P.hp}/${MX()}  SP ${P.sp}/${P.maxsp}  Potions ${P.pots}  Gold ${P.gold}`,18,26);
        if(mode==='walk'&&!P.beaten.includes(AR.id)&&Math.abs(P.y-M.boss.y)<=4&&Math.abs(P.x-M.boss.x)<=6){ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(16,40,W-32,24,12);ctx.fill();ctx.fillStyle='#ffc93c';ctx.textAlign='center';ctx.font='800 12px Nunito,sans-serif';ctx.fillText(FOES[AR.boss].name+' is just ahead. Level '+AR.rec+'+ is a good idea!',W/2,56)}
        if(msgT>0&&mode==='walk'){ctx.globalAlpha=Math.min(1,msgT);ctx.fillStyle='#0e2f3add';ctx.beginPath();ctx.roundRect(16,vh-60,W-32,40,12);ctx.fill();ctx.fillStyle='#ffe48a';ctx.textAlign='center';ctx.font='800 13px Nunito,sans-serif';ctx.fillText(msg,W/2,vh-35);ctx.globalAlpha=1}
        if(mode==='map')drawMap(ctx,vh,t);
        if(mode==='talk'&&talkQ.length)drawTalk(ctx,vh,talkQ[0]);
        if(mode==='menu')drawMenu(ctx,vh);
      }
    };
    function wrap(ctx,text,x,y,maxW,lh){const words=text.split(' ');let line='',ly=y;for(const w of words){if(ctx.measureText(line+w).width>maxW&&line){ctx.fillText(line,x,ly);line='';ly+=lh}line+=w+' '}ctx.fillText(line,x,ly);return ly}
    function drawTalk(ctx,vh,[who,txt]){const h=118,y=vh-h-12;ctx.fillStyle='#0e2f3aee';ctx.beginPath();ctx.roundRect(10,y,W-20,h,14);ctx.fill();ctx.strokeStyle='#ffc93c88';ctx.lineWidth=2;ctx.stroke();
      let tx=22;if(who){const key=who==='Elder Nori'?'elder':who==='Old Salt'?'salt':who==='Mo'?'mo':who==='Ranger Kiki'?'kiki':who==='Diver Pell'?'pell':who==='Rook'?'rook':null;
        if(key){drawMan(ctx,NPCLOOK[key],44,y+70,1.1);tx=80}else{const fid=Object.keys(FOES).find(k=>FOES[k].name===who);if(fid){drawFoe(ctx,fid,46,y+54,.6,performance.now()/1000,false);tx=86}}
        ctx.fillStyle='#ffc93c';ctx.font='400 16px "Lilita One",sans-serif';ctx.textAlign='left';ctx.fillText(who,tx,y+24)}
      ctx.fillStyle='#fff';ctx.font='700 13px Nunito,sans-serif';ctx.textAlign='left';wrap(ctx,txt,tx,y+(who?46:30),W-tx-26,18);
      ctx.fillStyle='#ffffff88';ctx.font='700 11px Nunito,sans-serif';ctx.textAlign='right';ctx.fillText('OK ▶',W-22,y+h-10)}
    function drawMenu(ctx,vh){const n=menu.items.length,rowH=40,h=44+n*rowH,y=Math.max(40,vh-h-12);ctx.fillStyle='#0e2f3af2';ctx.beginPath();ctx.roundRect(10,y,W-20,h,14);ctx.fill();
      ctx.fillStyle='#ffc93c';ctx.font='400 16px "Lilita One",sans-serif';ctx.textAlign='left';ctx.fillText(menu.title,22,y+26);
      menu.items.forEach(([n2,d,off],i)=>{const yy=y+38+i*rowH;if(i===menu.cur){ctx.fillStyle='#ffc93c33';ctx.beginPath();ctx.roundRect(18,yy,W-36,rowH-4,8);ctx.fill()}
        ctx.fillStyle=off?'#ffffff55':i===menu.cur?'#ffc93c':'#fff';ctx.font='400 15px "Lilita One",sans-serif';ctx.fillText((i===menu.cur?'▶ ':'   ')+n2,26,yy+16);ctx.font='700 11px Nunito,sans-serif';ctx.fillStyle=off?'#ffffff44':'#d9f4f2';ctx.fillText(d,44,yy+31)})}
    function drawMap(ctx,vh,t){ctx.fillStyle='#0e2f3aee';ctx.fillRect(0,0,W,vh);const s=Math.min((W-30)/M.w,(vh-90)/M.h),ox=(W-M.w*s)/2,oy=50;
      ctx.fillStyle='#fff';ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(AR.name+' · map',W/2,32);
      const pal=AR.pal;for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const tl=M.g[y][x];ctx.fillStyle=tl==='~'?pal.sea:tl==='T'?A.shade(pal.grass,-.35):tl==='#'?pal.rock:tl==='"'?pal.tall:'.HMNDS'.includes(tl)?pal.sand:pal.grass;ctx.fillRect(ox+x*s,oy+y*s,s+.5,s+.5)}
      const dot=(x,y,col,r)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(ox+(x+.5)*s,oy+(y+.5)*s,r,0,7);ctx.fill()};
      for(const c of M.chests)if(!opened(c.x,c.y))dot(c.x,c.y,'#c8553d',s*.45);
      for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++)if(M.g[y][x]==='S')dot(x,y,'#5fc0c4',s*.5);
      dot(M.spawn.x,M.spawn.y+1,'#8a5a3a',s*.5);
      ctx.font='400 '+(s*1.4|0)+'px "Lilita One",sans-serif';ctx.fillStyle=P.beaten.includes(AR.id)?'#ffc93c':'#ff6a5a';ctx.fillText(P.beaten.includes(AR.id)?'★':'☠',ox+(M.boss.x+.5)*s,oy+(M.boss.y+.9)*s);
      if(Math.sin(t*8)>-.3)dot(P.x,P.y,'#ffc93c',s*.6);
      ctx.fillStyle='#d9f4f2';ctx.font='700 11px Nunito,sans-serif';ctx.fillText('● you   ● chest   ● spring   ☠ boss      OK to close',W/2,vh-18)}
    function drawBattle(ctx,vh,t){const pal=AR.pal;
      const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,pal.sky[0]);g.addColorStop(.45,pal.sky[1]);g.addColorStop(.46,pal.ground[0]);g.addColorStop(1,pal.ground[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
      const sh=bt.shake>0?Math.sin(t*80)*4:0;
      ctx.fillStyle='#0000002a';ctx.beginPath();ctx.ellipse(W*.68,vh*.36,70,16,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(W*.3,vh*.62,70,16,0,0,7);ctx.fill();
      if(!(bt.phase==='won'&&bt.t>.6))drawFoe(ctx,bt.id,W*.68,vh*.36-28,bt.f.boss?1.7:1.3,t,bt.hurt>0);
      ctx.save();ctx.translate(W*.3+sh,vh*.62);ctx.scale(1.8,1.8);if(bt.meHurt>0)ctx.globalAlpha=.5+.5*Math.sin(t*40);A.drawAvatar(ctx,S.look,1,0,false);ctx.restore();
      const bar=(x,y,w,name,hp,max,extra)=>{ctx.fillStyle='#fff8ecee';ctx.beginPath();ctx.roundRect(x,y,w,extra?52:40,10);ctx.fill();ctx.fillStyle='#0e2f3a';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(name,x+10,y+16);
        ctx.fillStyle='#0003';ctx.fillRect(x+10,y+22,w-20,8);const r=Math.max(0,hp)/max;ctx.fillStyle=r>.5?'#5aa65a':r>.2?'#f2a541':'#c8553d';ctx.fillRect(x+10,y+22,(w-20)*r,8);ctx.textAlign='right';ctx.fillStyle='#0e2f3a';ctx.font='800 10px Nunito,sans-serif';ctx.fillText(Math.max(0,hp)+' / '+max,x+w-10,y+16);
        if(extra){ctx.textAlign='left';ctx.fillText(extra,x+10,y+44)}};
      bar(12,48,W*.5,bt.f.name+(bt.f.boss?' 👑':''),bt.hp,bt.max);
      const st=(P.dot?' · '+P.dot.name:'')+(bt.ink?' · Ink':'')+(bt.dizzy?' · Dizzy':'');
      bar(W*.46,vh*.62-70,W*.52,'You · Lv '+P.lv+st,P.hp,MX(),'SP '+P.sp+'/'+P.maxsp+'   XP '+P.xp+'/'+need());
      const my=vh*.66;ctx.fillStyle='#0e2f3aee';ctx.beginPath();ctx.roundRect(10,my,W-20,vh-my-10,14);ctx.fill();
      ctx.fillStyle='#fff';ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='left';const ly=wrap(ctx,bt.log,22,my+24,W-44,18);
      if(bt.phase==='menu'){const Mn=MENU(),rowH=Math.min(30,(vh-ly-24)/Mn.length);Mn.forEach(([n,d,off],i)=>{const y=ly+12+i*rowH;if(i===bt.cur){ctx.fillStyle='#ffc93c33';ctx.beginPath();ctx.roundRect(18,y-4,W-36,rowH-3,8);ctx.fill()}
        ctx.fillStyle=off?'#ffffff55':i===bt.cur?'#ffc93c':'#fff';ctx.font='400 16px "Lilita One",sans-serif';ctx.fillText((i===bt.cur?'▶ ':'   ')+n,26,y+rowH/2+2);ctx.font='700 11px Nunito,sans-serif';ctx.fillStyle=off?'#ffffff44':'#d9f4f2';ctx.fillText(d,150,y+rowH/2+1)})}
      else{ctx.fillStyle='#ffffff88';ctx.font='700 11px Nunito,sans-serif';ctx.textAlign='right';ctx.fillText('OK to continue',W-24,vh-22)}}
  }
});
})();
