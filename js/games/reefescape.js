// Reef Base Escape: a co-op escape through a sunken base. Answer questions at safe terminals for team energy; energy fires
// blasters, opens doors and buys blasters, gadgets and upgrades. The base is a 3-wide grid of rooms: the main path goes up the
// middle, side rooms hold keys, switches, code posters and treasure. Modes: story escape, hard escape, endless floors.
(()=>{
const A=Arcade,W=A.W,RW=360,RH=420,COLS=3,WW=RW*COLS,WT=12,DOOR=35;
const BL={
  basic:{name:'Bubble blaster',desc:'1 energy a shot',cost:0,e:1,dmg:2,rate:.32,range:300,speed:420,col:'#7fd3c6'},
  spray:{name:'Spray blaster',desc:'3 bubbles at once, short range',cost:30,e:2,dmg:1.5,rate:.5,range:220,speed:380,n:3,col:'#ffe48a'},
  zapper:{name:'Long zapper',desc:'Far and strong, goes through monsters',cost:35,e:2,dmg:4,rate:.7,range:520,speed:720,pierce:1,col:'#b48cff'},
  mortar:{name:'Bubble mortar',desc:'Lobs over walls, big splash',cost:40,e:3,dmg:6,rate:1,range:360,lob:1,splash:60,col:'#ff8fb1'},
  rainbow:{name:'Rainbow ray',desc:'Treasure blaster: fast and strong',cost:-1,e:1,dmg:3,rate:.2,range:380,speed:620,col:'rainbow'}};
const GD={slow:{name:'Slow zapper',desc:'Slows monsters near you',cost:20,cd:12,icon:'❄️'},shield:{name:'Shield bubble',desc:'No damage for 4 seconds',cost:25,cd:15,icon:'🛡️'},speed:{name:'Speed boost',desc:'Run fast for 4 seconds',cost:15,cd:10,icon:'💨'}};
const PADS={dmg:{name:'Blaster power up',cost:20,lbl:'POWER'},hp:{name:'Max health +40',cost:25,lbl:'HEALTH'},rate:{name:'Faster blasting',cost:30,lbl:'SPEED'}};
const KEYC={blue:'#4f8fe8',gold:'#ffc93c'},SYM=['🐚','⭐','🐟','🦀'];
const FOE={crab:{hp:5,r:12,dmg:10,sp:62},weed:{hp:8,r:14,shot:8},turtle:{hp:10,r:14,dmg:12,sp:40},jelly:{hp:3,r:11,dmg:8,sp:105},pincher:{hp:90,r:24,dmg:18,sp:48},boss:{hp:420,r:34,shot:12},pod:{hp:22,r:14,shot:8},nest:{hp:30,r:18},queen:{hp:120,r:26,dmg:14,sp:38,shot:8}};
const CLASSES=[{id:'blaster',name:'Blaster',desc:'+35% blaster damage'},{id:'medic',name:'Medic',desc:'Heals you and friends, revives fast'},{id:'scout',name:'Scout',desc:'Runs faster, sees the whole map, sees further in the dark'},{id:'engineer',name:'Engineer',desc:'Doors, shop and gadgets cost less'}];
const PALS4={Kai:{look:{body:'#2a9d8f',hat:'cap'},skill:'fast',sk:'fast blaster'},Bo:{look:{body:'#c46a8a',hat:'bow'},skill:'heal',sk:'heals you'},Nia:{look:{body:'#5b7fd1',hat:'crown'},skill:'shield',sk:'shields you'},Rex:{look:{body:'#e8602c',hat:'bandana'},skill:'finder',sk:'points to keys and secrets'}};
const PAIRS=[['Kai','Bo'],['Kai','Nia'],['Kai','Rex'],['Bo','Nia'],['Bo','Rex'],['Nia','Rex']];
const NOTES=K=>[`Day 1: Welcome to ${K.place}! The terminals give energy to anyone who answers questions. Easy!`,`Day 9: Something is growing in the lower rooms. The crabs have started acting strange…`,`Day 14: The lights went out on floor 4. Keep a flashlight handy, or find the light switch.`,`Day 20: The ${K.queen} keeps making more jellies. Our blasters barely tickle her!`,`Day 27: Monster nests everywhere. Blast the nest and the monsters stop coming.`,`Day 31: The ${K.mini} got loose again. It guards the blue key upstairs.`,`Day 33: Only two floors left. Save your energy for the top!`,`Last note: The ${K.boss} took over the top floor. The ${K.veh} is still up there. If you read this… escape!`];
const FRIENDS=[{name:'Kai',look:{body:'#2a9d8f',hat:'cap'}},{name:'Bo',look:{body:'#c46a8a',hat:'bow'}}];
const SKINS={
  harbour:{queen:'Jelly Queen',floor:['#235a6b','#1f4f60'],side:'#284a5c',top:'#24485a',bg:'#071a22',rock:['#0d1f27','#132b35','#1b3a45'],deco:'#c46a8a55',light:'#7fd3c6',amb:'#bfe9ee',crab:'#d9563c',pinch:'#a8324f',weed:['#5d9a4a','#3f6e2e'],wall:['#b7c2cc','#7d8a97'],place:'a sunken reef base',boss:'Overgrowth Heart',mini:'Big Pincher',veh:'sub',sub:'#ffc93c'},
  volcano:{queen:'Ember Queen',floor:['#4a2216','#3d1c12'],side:'#33170e',top:'#5a2414',bg:'#120503',rock:['#1a0805','#2a0d08','#3a1208'],deco:'#ff6a2c88',light:'#ff9a3c',amb:'#ffb347',crab:'#ff7a2c',pinch:'#c8401c',weed:['#c8401c','#8a2a14'],wall:['#6a5a55','#3a2e2a'],place:'the heart of an erupting volcano',boss:'Magma Heart',mini:'Lava Pincher',veh:'escape pod',sub:'#9aa7b4'},
  space:{queen:'Nebula Queen',floor:['#2a2a5a','#24244e'],side:'#2e2a5e',top:'#30306a',bg:'#05041a',rock:['#0b0a24','#14123a','#1c1a4a'],deco:'#c9b8ff66',light:'#b48cff',amb:'#e0d8ff',crab:'#5fd38a',pinch:'#2a9d6f',weed:['#b48cff','#6a3fbf'],wall:['#c9cde6','#7d82a8'],place:'a broken space station',boss:'Star Heart',mini:'Alien Pincher',veh:'rocket',sub:'#f4f1e8'},
  jungle:{queen:'Swamp Queen',floor:['#3a5a2a','#33502a'],side:'#2e4a26',top:'#40662e',bg:'#0a1a0c',rock:['#14240f','#1c3216','#26401c'],deco:'#ffc93c66',light:'#ffe48a',amb:'#d8f0c0',crab:'#e8a33c',pinch:'#b86a1c',weed:['#3f8f3a','#2a6a28'],wall:['#a89a7a','#6a5e48'],place:'a lost jungle temple',boss:'Jungle Heart',mini:'Temple Pincher',veh:'escape raft',sub:'#c8885a'},
  snow:{queen:'Frost Queen',floor:['#5a7a9a','#527090'],side:'#4a6a8a',top:'#6a8aaa',bg:'#0c1622',rock:['#1a2a3a','#24384c','#30485e'],deco:'#ffffff66',light:'#ffffff',amb:'#ffffff',crab:'#4f8fe8',pinch:'#2a5fae',weed:['#7fd3c6','#2a9d8f'],wall:['#e8f1f6','#a9c0d6'],place:'a frozen ice castle',boss:'Frost Heart',mini:'Ice Pincher',veh:'escape sled',sub:'#c8553d'},
  candy:{queen:'Jelly Bean Queen',floor:['#c46a9a','#b45f8c'],side:'#a8577f',top:'#d07aa6',bg:'#2a0f22',rock:['#4a1a3d','#5a2449','#6a2e57'],deco:'#ffd23c88',light:'#fff0f8',amb:'#ffffff',crab:'#ff5fa2',pinch:'#d43f86',weed:['#7ee08a','#3faa5a'],wall:['#fff5fa','#e0a9c8'],place:'a candy factory gone wild',boss:'Sour Heart',mini:'Gummy Pincher',veh:'escape cart',sub:'#ffd23c'}};
const MODES=['Story escape','Hard escape','Endless floors','Daily base','My base'];
// story base, floor 0 at the bottom. Room coords: x 0..360, y as a fraction of the room height
const STORY=[
 {gate:{t:'energy',cost:15},main:{tele:[290,.85],term:[70,.55],foes:[['crab',250,.35],['crab',120,.25]],walls:[[150,.62,80,16]]},
  L:{foes:[['crab',200,.4]],items:[['orb',80,.3],['coin',250,.7],['coin',290,.75],['key',40,.15,'gold']]}},
 {gate:{t:'switch'},main:{lasers:[[0,.62,360,0]],term:[300,.72],pad:['dmg',60,.3],foes:[['weed',80,.42],['weed',280,.25],['crab',180,.5],['turtle',220,.18]],walls:[[100,.56,60,16],[220,.44,60,16]],items:[['switch',180,.86]]},
  L:{door:'gold',items:[['chest',180,.45,'A'],['coin',80,.3],['coin',280,.3],['coin',80,.7],['coin',280,.7]]},
  R:{foes:[['jelly',180,.3],['jelly',250,.62],['turtle',100,.5]],items:[['switch',300,.2],['orb',60,.85],['note',180,.85,0]]}},
 {gate:{t:'key',key:'blue'},main:{heal:[300,.45],term:[60,.85],pad:['hp',300,.65],foes:[['pincher',180,.35],['crab',80,.6],['crab',280,.6]]},
  L:{foes:[['weed',60,.3],['weed',300,.3],['turtle',180,.62]],items:[['key',180,.15,'blue'],['orb',300,.82],['note',60,.82,1]]},
  R:{foes:[['jelly',100,.3],['jelly',260,.3],['jelly',180,.7]],items:[['key',300,.15,'gold'],['coin',60,.8]]}},
 {gate:{t:'energy',cost:30},main:{tele:[180,.85],dark:1,term:[60,.82],pad:['dmg',300,.82],foes:[['nest',180,.3],['crab',100,.5],['jelly',260,.45]],items:[['light',330,.62]]},
  L:{dark:1,foes:[['turtle',180,.4],['weed',60,.2]],items:[['note',300,.2,2],['orb',80,.8],['coin',200,.8]]}},
 {gate:{t:'code'},main:{term:[180,.86],pad:['rate',300,.15],foes:[['weed',60,.6],['weed',300,.55],['weed',180,.3],['crab',120,.42],['turtle',250,.35],['jelly',180,.15]],walls:[[90,.6,16,80],[254,.6,16,80]]},
  L:{door:'gold',items:[['chest',180,.45,'B'],['coin',80,.3],['coin',280,.3],['coin',80,.7],['coin',280,.7]]},
  R:{search:1,foes:[['weed',300,.5],['crab',100,.3],['turtle',200,.7]],items:[['poster',180,.22],['orb',60,.85],['note',300,.85,3]]}},
 {gate:{t:'key',key:'blue'},main:{heal:[180,.9],term:[300,.86],pad:['hp',60,.86],foes:[['queen',180,.32],['jelly',80,.6],['jelly',280,.6]]},
  L:{dark:1,foes:[['weed',300,.3],['nest',180,.6]],items:[['key',60,.2,'blue'],['note',300,.85,4]]},
  R:{foes:[['crab',180,.4],['turtle',100,.7]],items:[['orb',300,.2],['coin',180,.8]]}},
 {gate:{t:'cell'},main:{tele:[300,.5],term:[180,.86],pad:['rate',60,.62],foes:[['nest',80,.3],['nest',280,.3],['weed',180,.5],['turtle',180,.2]],walls:[[140,.68,80,16]]},
  L:{foes:[['jelly',180,.4],['crab',100,.7]],items:[['cell',60,.2],['orb',300,.82]]},
  R:{dark:1,foes:[['weed',180,.3],['turtle',100,.6]],items:[['part',300,.2],['orb',60,.85]]}},
 {gate:{t:'lift'},main:{term:[60,.86],pad:['dmg',300,.86],foes:[['jelly',100,.3],['jelly',260,.3],['nest',180,.5],['turtle',180,.2]],walls:[[60,.62,80,16],[220,.62,80,16]]},
  R:{dark:1,foes:[['crab',100,.3],['crab',260,.3],['weed',180,.6]],items:[['note',300,.85,5],['orb',60,.85],['coin',180,.2]]}},
 {gate:{t:'plate'},main:{heal:[180,.88],dark:1,term:[300,.86],pad:['hp',60,.86],foes:[['pincher',180,.35],['nest',80,.6],['jelly',280,.55]],items:[['light',40,.2],['plate',60,.25]]},
  L:{foes:[['weed',60,.3],['weed',300,.3],['turtle',180,.6]],items:[['part',180,.15],['note',60,.82,6]]},
  R:{search:1,foes:[['jelly',180,.4],['crab',100,.7]],items:[['orb',300,.2],['coin',180,.8],['coin',60,.8]]}},
 {top:1,main:{tele:[300,.88],term:[60,.88],boss:1,foes:[['crab',80,.55],['crab',280,.55]],items:[['note',300,.88,7]]}}];
// ---------- Build your own base: saved in S.reefBuild, edited with a simple form ----------
const GATES=[['energy','🔒 Energy door'],['switch','⚙ Switches'],['key','🔑 Blue key'],['code','🔢 Code door'],['cell','🔋 Power cell'],['plate','🟩 Pressure plate'],['lift','🛗 Elevator waves']];
const MONS=['crab','jelly','weed','turtle','nest'],MON_N={crab:'🦀 Crabs',jelly:'🪼 Jellies',weed:'🌿 Spore weeds',turtle:'🐢 Turtles',nest:'🕳️ Nests'};
const BOSSES=[['heart','Overgrowth Heart'],['pincher','Big Pincher'],['queen','Jelly Queen'],['none','No boss']];
const defBuild=()=>({boss:'heart',floors:[{gate:'energy',mons:{crab:2},side:'L',extra:{}},{gate:'switch',mons:{weed:2,crab:1},side:'R',extra:{laser:1}},{gate:'key',mons:{jelly:2,turtle:1},side:'both',extra:{dark:1}},{gate:'energy',mons:{crab:2},side:'none',extra:{heal:1}}]});
function mineFloors(B){B=B&&B.floors&&B.floors.length?B:defBuild();const R=(a,b)=>a+Math.random()*(b-a),out=[],n=B.floors.length;
  const place=(list,k,cnt,avoid)=>{for(let i=0;i<cnt;i++){let x,f,g=0;do{x=R(50,310);f=R(.15,.7)}while(g++<30&&avoid.some(([ax,af])=>Math.hypot(x-ax,(f-af)*RH)<80));list.push([k,x,f]);avoid.push([x,f])}};
  B.floors.forEach((F,r)=>{const top=r===n-1,ex=F.extra||{},term=[60,.82],avoid=[term],foes=[];for(const k of MONS)place(foes,k,Math.min(4,F.mons&&F.mons[k]|0),avoid);
    const main={term,foes,items:[],dark:ex.dark?1:0};if(ex.laser&&!top)main.lasers=[[0,.5,360,0]];if(ex.heal)main.heal=[300,.82];if(ex.tele)main.tele=[180,.9];
    const fl={main};const sides=F.side==='both'?['L','R']:F.side==='L'||F.side==='R'?[F.side]:[];for(const sd of sides)fl[sd]={foes:[['crab',180,.4]],items:[['orb',80,.8],['coin',280,.8]],search:ex.search?1:0};
    if(ex.search&&!sides.length)main.search=1;
    if(top){fl.top=1;if(B.boss==='heart')main.boss=1;else if(B.boss!=='none')main.foes.push([B.boss,180,.3]);out.push(fl);return}
    const g=F.gate||'energy';fl.gate=g==='energy'?{t:g,cost:Math.min(60,15+r*5)}:g==='key'?{t:g,key:'blue'}:{t:g};
    const where=sides.length?fl[sides[0]]:main,w2=sides.length>1?fl[sides[1]]:main;
    if(g==='switch'){where.items.push(['switch',180,.2]);w2.items.push(['switch',sides.length>1?180:300,sides.length>1?.2:.3])}
    else if(g==='key')where.items.push(['key',180,.15,'blue']);else if(g==='code')where.items.push(['poster',180,.2]);else if(g==='cell')where.items.push(['cell',180,.2]);else if(g==='plate')main.items.push(['plate',300,.25]);
    out.push(fl)});return out}
function editBase(done){const S=A.S;S.reefBuild=S.reefBuild&&S.reefBuild.floors?S.reefBuild:defBuild();const B=S.reefBuild;const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:9999;background:#0b2530;color:#fff;overflow:auto;font-family:Nunito,sans-serif;padding:14px';
  const sel=(id,opts,v)=>`<select data-k="${id}" style="font-size:15px;padding:6px;border-radius:8px;border:2px solid #7fd3c6;background:#fffaf1;color:#0e2f3a">${opts.map(([k,l])=>`<option value="${k}"${k===v?' selected':''}>${l}</option>`).join('')}</select>`;
  const chk=(id,l,v)=>`<label style="display:inline-flex;align-items:center;gap:4px;margin:3px 8px 3px 0;font-weight:700"><input type="checkbox" data-k="${id}"${v?' checked':''} style="width:20px;height:20px">${l}</label>`;
  const btn=(id,l,bg)=>`<button id="${id}" style="flex:1;font-size:16px;padding:10px;border-radius:12px;border:0;background:${bg};color:#fff;font-weight:800">${l}</button>`;
  const draw=()=>{const n=B.floors.length;box.innerHTML=`<div style="max-width:440px;margin:0 auto"><h2 style="font-family:'Lilita One',sans-serif;font-weight:400;margin:4px 0">🛠 Build my base</h2>
    <p style="margin:0 0 8px;opacity:.85">Room 1 is at the bottom. Each room has a door to the room above. The top room has the escape ${'sub'} and your boss. Then pick "My base" and press Play!</p>
    ${B.floors.map((F,i)=>{const top=i===n-1,ex=F.extra||{};return`<div style="background:#ffffff14;border-radius:12px;padding:10px;margin:8px 0"><b style="font-size:17px">Room ${i+1}${top?' (top: escape!)':''}</b><br>
      ${top?`Boss: ${sel(i+'.boss',BOSSES,B.boss)}`:`Door up: ${sel(i+'.gate',GATES,F.gate)}`} Side rooms: ${sel(i+'.side',[['none','None'],['L','Left'],['R','Right'],['both','Both']],F.side||'none')}<br>
      ${MONS.map(k=>`<span style="display:inline-block;margin:3px 6px 3px 0">${MON_N[k]} ${sel(i+'.m.'+k,[0,1,2,3,4].map(v=>[String(v),String(v)]),String(F.mons&&F.mons[k]|0))}</span>`).join('')}<br>
      ${chk(i+'.x.dark','🌑 Dark',ex.dark)}${top?'':chk(i+'.x.laser','🔴 Laser',ex.laser)}${chk(i+'.x.heal','❤️ Heal station',ex.heal)}${chk(i+'.x.tele','🌀 Teleport',ex.tele)}${chk(i+'.x.search','🔦 Searchlights',ex.search)}</div>`}).reverse().join('')}
    <div style="display:flex;gap:8px;margin:8px 0">${btn('badd','+ Add a room',n>=10?'#4c6a74':'#2a9d8f')}${btn('brem','− Remove a room',n<=2?'#4c6a74':'#c8553d')}</div>
    <div style="display:flex;gap:8px;margin:8px 0">${btn('breset','Start over','#5b7fd1')}${btn('bdone','Done','#e8602c')}</div></div>`;
    for(const el of box.querySelectorAll('[data-k]'))el.onchange=()=>{const [i,a,b]=el.dataset.k.split('.'),F=B.floors[+i];
      if(a==='gate')F.gate=el.value;else if(a==='side')F.side=el.value;else if(a==='boss')B.boss=el.value;else if(a==='m'){F.mons=F.mons||{};F.mons[b]=+el.value}else if(a==='x'){F.extra=F.extra||{};F.extra[b]=el.checked?1:0}if(S.reefSave&&S.reefSave.mode===4)S.reefSave=null;A.save()};
    const $=id=>box.querySelector('#'+id);
    $('badd').onclick=()=>{if(B.floors.length>=10)return;B.floors.splice(B.floors.length-1,0,{gate:'energy',mons:{crab:2},side:'none',extra:{}});A.save();draw()};
    $('brem').onclick=()=>{if(B.floors.length<=2)return;B.floors.splice(B.floors.length-2,1);A.save();draw()};
    $('breset').onclick=()=>{S.reefBuild=defBuild();box.remove();editBase(done)};$('bdone').onclick=()=>{if(S.reefSave&&S.reefSave.mode===4)S.reefSave=null;A.save();box.remove();done&&done()}};
  document.body.appendChild(box);draw()}
function endlessFloor(r,rnd=Math.random){
  const R=(a,b)=>a+rnd()*(b-a),pk=a=>a[Math.floor(rnd()*a.length)];
  const pool=['crab','crab','weed'];if(r>=2)pool.push('turtle');if(r>=3)pool.push('jelly','weed');
  const tc=pk([[60,.82],[300,.82],[60,.2],[300,.2]]),foes=[],n=Math.min(10,2+Math.floor(r*.7));
  for(let i=0;i<n;i++){let x,f,g=0;do{x=R(40,320);f=R(.12,.7)}while(g++<20&&Math.hypot(x-tc[0],(f-tc[1])*RH)<90);foes.push([pk(pool),x,f])}
  if(r%5===4)foes.push([r%10===9?'queen':'pincher',180,.3]);if(r>=3&&rnd()<.35)foes.push(['nest',R(80,280),R(.2,.5)]);
  const walls=[],nw=Math.floor(R(0,3));for(let i=0;i<nw;i++)walls.push(rnd()<.5?[R(40,200),R(.32,.58),R(60,110),16]:[R(70,280),R(.3,.5),16,R(50,90)]);
  const t=['energy','switch','key','code','cell','plate','energy','lift'][r%8],gate=t==='energy'?{t,cost:Math.min(60,12+r*3)}:t==='key'?{t,key:'blue'}:{t};
  const side=rnd()<.5?'L':'R',fl={gate,main:{term:tc,foes,walls,items:[],dark:r>=4&&rnd()<.25?1:0}};
  if(r>=2&&rnd()<.3)fl.main.lasers=[[0,R(.35,.6),360,rnd()*3]];if(r%4===3)fl.main.heal=[180,tc[1]>.5?.15:.88];if(r%5===0)fl.main.tele=[tc[0]===60?300:60,tc[1]>.5?.2:.85];if(t==='plate')fl.main.items.push(['plate',tc[0]===60?300:60,tc[1]>.5?.25:.75]);
  if(r%3===2)fl.main.pad=[pk(['dmg','hp','rate']),tc[0]===60?300:60,tc[1]];
  if(t!=='energy'&&t!=='plate'&&t!=='lift'){const sf=[],nf=Math.min(5,1+Math.floor(r*.4));for(let i=0;i<nf;i++)sf.push([pk(pool),R(60,300),R(.2,.8)]);
    const it=t==='switch'?['switch',R(60,300),R(.15,.3)]:t==='cell'?['cell',R(60,300),R(.15,.3)]:t==='key'?['key',R(60,300),R(.15,.3),'blue']:['poster',R(80,280),R(.15,.3)];
    fl[side]={search:r>=3&&rnd()<.3?1:0,foes:sf,items:[it,['orb',R(60,300),R(.75,.85)],['coin',R(60,300),R(.4,.6)]]};
    if(t==='switch')fl.main.items.push(['switch',R(100,260),R(.8,.88)])}
  else if(rnd()<.4)fl[side]={foes:[[pk(pool),R(80,280),R(.3,.7)]],items:[['coin',R(60,300),R(.2,.8)],['coin',R(60,300),R(.2,.8)],['orb',R(60,300),R(.2,.8)]]};
  return fl}
// HARD: the Hard escape. PODS: vine pods around the Heart. PHASE: the Heart gets angrier under these parts of its HP. CALL: the Pincher calls crabs under this part.
const HARD={hp:1.5,dmg:1.4},PODS=3,PHASE=[.66,.33],CALL={at:.5,n:2};
// The numbers for the stat book (js/books.js)
A.STATS.reefescape={FOE,BL,GD,PADS,HARD,PODS,PHASE,CALL};
A.register({
  id:'reefescape',name:'Reef Base Escape',tag:'Escape a sunken base! Answer questions for energy, find keys and blast your way out.',
  themeBlurb:id=>{const K=SKINS[id]||SKINS.harbour;return`You and two friends are trapped in ${K.place}. Answer questions at the glowing terminals for team energy, then spend it on blasters, gadgets, doors and upgrades. Explore side rooms for keys, switches, door codes and treasure, beat the ${K.mini} and the ${K.boss}, and reach the ${K.veh}!`},
  blurb:'You and two friends are trapped in a sunken reef base. Answer questions at the glowing terminals for team energy, then spend it on blasters, gadgets, doors and upgrades. Explore side rooms for keys, switches, door codes and treasure, beat the Big Pincher and the Overgrowth Heart, and reach the escape sub!',
  how:['Move with the arrow buttons. Blast (Space) shoots the nearest monster','Use (X or C): answer questions at a terminal, open doors, open chests, or fire your gadget','At a terminal press Blast to switch between Questions and the Shop','Terminals are safe zones. Tap the little map (top right) to see the whole base','5 right answers in a row = Energy rush: double energy for 30 seconds!'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Blast',petLabel:'Use',topdown:true,grid:true,themed:true,
  fmt:s=>s+(s===1?' room':' rooms'),cardBtns:[{label:'🛠 Build my base',showIf:()=>A.opt('reefMode')===4,run:reopen=>editBase(reopen)},...A.quizCardBtns],
  opts:[{key:'reefMode',label:'Mode',items:MODES},{key:'reefSave',label:'Saved game',items:['Continue','New game'],showIf:()=>{const v=A.S.reefSave;return!!v&&v.mode===A.opt('reefMode')}},
    {key:'reefClass',label:'Class',items:CLASSES.map(c=>c.name+': '+c.desc)},{key:'reefPals',label:'Friends',items:PAIRS.map(([a,b])=>`${a} (${PALS4[a].sk}) + ${b} (${PALS4[b].sk})`)},{key:'reefAns',label:'Answers',items:['Answer buttons','Type answers only (+2 energy)']},...A.quizOpts()],
  thumb(c,w,h){c.fillStyle='#173c4a';c.fillRect(0,0,w,h);c.fillStyle='#2a6f8f';c.fillRect(8,8,w-16,h-16);c.fillStyle='#9aa7b4';c.fillRect(8,8,w-16,6);c.fillStyle='#ffc93c';c.fillRect(w/2-14,8,28,6);
    c.fillStyle='#7fd3c644';c.beginPath();c.arc(26,60,16,0,7);c.fill();c.fillStyle='#7fd3c6';c.fillRect(22,54,8,12);c.fillStyle='#5d9a4a';c.beginPath();c.arc(90,40,9,0,7);c.fill();c.fillStyle='#d9563c';c.beginPath();c.ellipse(70,66,8,5,0,0,7);c.fill();
    c.fillStyle='#4f8fe8';c.fillRect(96,62,10,5);c.beginPath();c.arc(94,64,5,0,7);c.fill();
    c.save();c.translate(52,60);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const SK=SKINS[A.theme?A.theme().id:'harbour']||SKINS.harbour,mode=A.opt('reefMode'),hard=mode===1,daily=mode===3,endless=mode===2||daily,lv=A.opt('quizLv'),st=env.stats,S=A.S;
    const CL=CLASSES[A.opt('reefClass')]||CLASSES[0],cls=CL.id,PR=PAIRS[A.opt('reefPals')]||PAIRS[0],TXT=NOTES(SK);
    const today=new Date().toISOString().slice(0,10);let sd=0;for(const ch of today)sd=(sd*31+ch.charCodeAt(0))>>>0;const drng=()=>{sd=(sd+0x6D2B79F5)>>>0;let t=sd;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
    const cost=c=>Math.round(c*(cls==='engineer'?.75:1));
    const SAVE=!endless&&A.opt('reefSave')===0&&S.reefSave&&S.reefSave.mode===mode?S.reefSave:null;
    const HM=hard?HARD.hp:1,DM=hard?HARD.dmg:1,CDM=hard?.75:1,EA=hard?4:5;
    const FL=endless?Array.from({length:40},(_,r)=>endlessFloor(r,daily?drng:Math.random)):mode===4?mineFloors(S.reefBuild):STORY,NR=FL.length,MH=RH*NR;
    const roomTop=r=>MH-(r+1)*RH,gy=(r,f)=>roomTop(r)+RH*f,gx=(c,x)=>c*RW+x;
    const floorOf=y=>A.clamp(Math.floor((MH-y)/RH),0,NR-1),colOf=x=>A.clamp(Math.floor(x/RW),0,COLS-1),cellOf=o=>floorOf(o.y)*COLS+colOf(o.x);
    // ---------- build the base ----------
    const walls=[],gates=[],terms=[],pads=[],items=[],foes=[],rocks=[],lasers=[],heals=[],teles=[],lights=[];
    walls.push([0,0,WW,WT],[0,MH-WT,WW,WT],[0,0,WT,MH],[WW-WT,0,WT,MH]);
    const code=SAVE?SAVE.code:[0,1,2].map(()=>SYM[Math.floor((daily?drng():Math.random())*4)]).join('');const darkC=new Set(),lit=new Set();
    FL.forEach((F,r)=>{const t=roomTop(r);
      const side=[F.L||null,F.main,F.R||null];
      side.forEach((R,c)=>{if(!R){rocks.push({r,c});walls.push([c*RW,t,RW,RH]);return}if(R.dark)darkC.add(r*COLS+c);
        for(const [x,f,w,h] of R.walls||[])walls.push([gx(c,x),gy(r,f),w,h]);
        if(R.term)terms.push({x:gx(c,R.term[0]),y:gy(r,R.term[1]),r});
        for(const [x,f,w,ph] of R.lasers||[])lasers.push({x:gx(c,Math.max(WT/2,x)),y:gy(r,f),w:Math.min(w,RW-WT),ph:ph||0,r,c});
        if(R.heal)heals.push({x:gx(c,R.heal[0]),y:gy(r,R.heal[1]),r,cd:0});if(R.tele)teles.push({x:gx(c,R.tele[0]),y:gy(r,R.tele[1]),r,on:false});
        if(R.search)for(const fx of[.28,.72])lights.push({x:gx(c,RW*fx),y:t+WT+4,r,c,a:Math.random()*6,sp:A.rnd(.7,1.1)*(fx<.5?1:-1)});
        if(R.pad)pads.push({k:R.pad[0],x:gx(c,R.pad[1]),y:gy(r,R.pad[2]),r,bought:false});
        for(const [k,x,f,v] of R.items||[])items.push({k,x:gx(c,x),y:gy(r,f),v,r,c,taken:false});
        for(const [k,x,f] of R.foes||[])foes.push(mkFoe(k,gx(c,x),gy(r,f),r));
        if(R.boss)foes.push(mkFoe('boss',gx(c,RW/2),gy(r,.32),r))});
      // side doorways
      [[RW,F.L],[2*RW,F.R]].forEach(([bx,S])=>{const x=bx-WT/2;if(!S)return;
        walls.push([x,t,WT,RH/2-DOOR],[x,t+RH/2+DOOR,WT,RH/2-DOOR]);
        if(S.door)gates.push({r,x,y:t+RH/2-DOOR,w:WT,h:DOOR*2,t:'key',key:S.door,vert:true,open:false})});
      // ceiling of this floor (floor above's floor)
      if(r<NR-1){walls.push([0,t-WT/2,RW,WT],[2*RW,t-WT/2,RW,WT],[RW,t-WT/2,RW/2-34,WT],[RW+RW/2+34,t-WT/2,RW/2-34,WT]);
        gates.push({r,x:RW+RW/2-34,y:t-WT/2,w:68,h:WT,...F.gate,open:false})}});
    // walls between a missing side room and the main room are covered by the rock blocks
    // wall buckets by floor for fast collision
    const WB=Array.from({length:NR},()=>[]);for(const w of walls){const a=floorOf(w[1]+w[3]-.01),b=floorOf(w[1]);for(let r=a;r<=b;r++)WB[r].push(w)}
    function mkFoe(k,x,y,r){const hp=Math.round(FOE[k].hp*HM*(endless?1+r*.06:1));return{k,x,y,r,hp,max:hp,cd:A.rnd(.5,2),hit:0,ph:Math.random()*6,slow:0,shell:false,shT:A.rnd(1,2.5),chg:0,cv:null,phase:1}}
    const solid=(x,y,rr)=>{const f0=floorOf(y);for(let r=Math.max(0,f0-1);r<=Math.min(NR-1,f0+1);r++)for(const [wx,wy,ww,wh] of WB[r])if(x+rr>wx&&x-rr<wx+ww&&y+rr>wy&&y-rr<wy+wh)return true;
      for(const g of gates)if(!g.open&&x+rr>g.x&&x-rr<g.x+g.w&&y+rr>g.y&&y-rr<g.y+g.h)return true;return false};
    // nudge anything placed inside a wall to the nearest free spot
    for(const o of [...items,...foes,...terms,...pads,...heals,...teles]){if(!solid(o.x,o.y,12))continue;for(let d=10;d<120;d+=10){let ok=false;for(let a=0;a<8&&!ok;a++){const x=o.x+Math.cos(a*Math.PI/4)*d,y=o.y+Math.sin(a*Math.PI/4)*d;if(!solid(x,y,12)&&colOf(x)===colOf(o.x)&&floorOf(y)===floorOf(o.y)){o.x=x;o.y=y;ok=true}}if(ok)break}}
    const move=(o,dx,dy,rr)=>{if(!solid(o.x+dx,o.y,rr))o.x+=dx;if(!solid(o.x,o.y+dy,rr))o.y+=dy};
    const safe=(x,y)=>terms.some(t=>Math.abs(t.y-y)<60&&Math.hypot(t.x-x,t.y-y)<56);
    const start={x:RW+RW/2,y:MH-60};
    const me={x:start.x,y:start.y,hp:100,max:100,dmgLv:0,rateM:1,cd:0,face:1,down:0,energy:6,isMe:1,keys:{blue:0,gold:0},bl:'basic',own:{basic:1},gd:null,gown:{},gcd:0,shield:0,boost:0,vineT:0,blv:{},glv:{},flash:0,rev:0,carry:0,parts:0,pp:0,kits:0};
    const pals=PR.map((n,i)=>({name:n,...PALS4[n],x:start.x+(i?30:-30),y:start.y+20,hp:60,max:60,cd:Math.random(),down:0,rev:0,ansT:A.rnd(2,3.5),vineT:0,skT:8}));
    let forceUse=false,room=0,shots=[],spores=[],parts=[],pops=[],rings=[],vines=[],bubbles=[],drips=[],ui=null,quiz=null,fb=null,qPrev={},rects=null,sel=0,done=false;
    let camX=RW,camY=MH-600,msg='',msgT=0,right=0,asked=0,kos=0,time=0,useHint='',streak=0,rush=0,coins=0,bonusGold=0,codeSeen=false,shake=0,lives=3,mapRect=null,tabRects=null,rowRects=null,notes=0,petCd=1,bite=null,saveT=0,lastFloor=0,shopTop=0,turrets=[],alarmCd=0,regT=hard?180:300,regN=0,partMsg=0;
    const typeOnly=A.opt('reefAns')===1,ST={You:{ans:0,dmg:0,rev:0}};for(const p of pals)ST[p.name]={ans:0,dmg:0,rev:0};
    const N0I=items.length,N0F=foes.length;
    const visited=new Set();
    if(SAVE){const v=SAVE;Object.assign(me,v.me);me.down=0;me.shield=0;me.boost=0;me.rev=0;(v.gates||[]).forEach((o,i)=>{if(gates[i])gates[i].open=o});(v.items||[]).forEach((t,i)=>{if(items[i])items[i].taken=t});(v.pads||[]).forEach((b,i)=>{if(pads[i])pads[i].bought=b});
      (v.foes||[]).forEach((h,i)=>{if(foes[i])foes[i].hp=h});time=v.time||0;right=v.right||0;asked=v.asked||0;kos=v.kos||0;coins=v.coins||0;bonusGold=v.bonusGold||0;codeSeen=!!v.codeSeen;notes=v.notes||0;room=v.room||0;lastFloor=room;
      (v.visited||[]).forEach(c=>visited.add(c));(v.lit||[]).forEach(c=>lit.add(c));(v.teles||[]).forEach((o,i)=>{if(teles[i])teles[i].on=o});pals.forEach(p=>{p.x=me.x+20;p.y=me.y+20});camY=A.clamp(me.y-400,0,MH-600)}
    function saveRun(){if(endless||done)return;S.reefSave={mode,code,me:{x:Math.round(me.x),y:Math.round(me.y),hp:Math.max(1,me.hp),max:me.max,energy:me.energy,dmgLv:me.dmgLv,rateM:me.rateM,keys:{...me.keys},bl:me.bl,own:{...me.own},gd:me.gd,gown:{...me.gown},blv:{...me.blv},glv:{...me.glv},flash:me.flash,carry:me.carry,parts:me.parts,pp:me.pp,kits:me.kits},teles:teles.map(t=>t.on),
      gates:gates.map(g=>g.open),items:items.slice(0,N0I).map(i=>i.taken),pads:pads.map(p=>p.bought),foes:foes.slice(0,N0F).map(f=>f.hp),time,right,asked,kos,coins,bonusGold,codeSeen,notes,room,visited:[...visited],lit:[...lit]};A.save()}
    const sfx=n=>A.sfx&&A.sfx(n);
    const say=t=>{msg=t;msgT=2.4};
    const pop=(t,c)=>pops.push({txt:t,t:0,c});
    function blocked(a,b){const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/14);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(solid(x,y,1))return true}return false}
    const nearest=(o,range,lob)=>{let b=null,bd=range;for(const f of foes){if(f.hp<=0||Math.abs(f.y-o.y)>range)continue;const d=Math.hypot(f.x-o.x,f.y-o.y);if(d<bd&&(lob?cellOf(f)===cellOf(o):!blocked(o,f))){bd=d;b=f}}return b};
    function boom(x,y,col,big){A.puff(parts,x,y,big?34:14,col,big?240:140);rings.push({x,y,t:0,R:big?80:34,col});if(big)shake=Math.max(shake,.35)}
    function fire(o,t,B,dmg){const a=Math.atan2(t.y-o.y,t.x-o.x),own=o.name||'You';
      if(B.lob){shots.push({x:o.x,y:o.y-10,sx:o.x,sy:o.y-10,tx:t.x,ty:t.y,T:.6,t:0,lob:1,dmg,splash:B.splash,col:B.col,own});return}
      const n=B.n||1;for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*.22;shots.push({x:o.x,y:o.y-10,vx:Math.cos(aa)*B.speed,vy:Math.sin(aa)*B.speed,dmg,col:B.col,t:0,life:B.range/B.speed+.1,pierce:B.pierce,hitSet:B.pierce?new Set():null,own})}}
    function hurt(o,n){if(o.down>0||safe(o.x,o.y)||(o===me&&me.shield>0))return;o.hp-=n*DM;o.hit=.2;if(o===me)shake=Math.max(shake,.12);
      if(o.hp<=0){o.hp=0;o.down=o===me?8:25;o.rev=0;sfx(o===me?'lose':'hit');
        if(o===me){kos++;const lose=Math.min(me.energy,Math.max(2,Math.floor(me.energy*.25)));me.energy-=lose;if(lose>0)items.push({k:'orb',x:me.x,y:me.y,v:lose,r:floorOf(me.y),taken:false,drop:1});me.koF=floorOf(me.y);dropCell();
          if(endless){lives--;if(lives<=0){finishEndless();return}say(`Knocked out! ${lives} ${lives===1?'life':'lives'} left. A friend can revive you!`)}else say(lose?`Knocked out! Dropped ${lose} energy. Wait for a friend to revive you!`:'Knocked out! Wait for a friend to revive you!')}else say(o.name+' is knocked out! Stand next to them to revive.')}}
    function dropCell(){if(!me.carry)return;me.carry=0;const it=items.find(i=>i.k==='cell'&&i.held);if(it){it.held=0;it.taken=false;it.x=me.x;it.y=me.y;it.r=floorOf(me.y);say('You dropped the power cell!')}}
    const mmss=t=>`${Math.floor(t/60)}:${String(Math.round(t)%60).padStart(2,'0')}`;
    function finish(){if(done)return;done=true;const t=Math.round(time),lim=hard?[720,1080]:[600,900],medal=t<=lim[0]?['🥇 Gold medal',30]:t<=lim[1]?['🥈 Silver medal',15]:['🥉 Bronze medal',5];
      S.reefBest=S.reefBest||{};const prevB=S.reefBest[mode],nb=!prevB||t<prevB;if(nb)S.reefBest[mode]=t;S.reefSave=null;
      const unl=[];const give=(id,nm)=>{if(!S.owned.includes(id)){S.owned.push(id);unl.push(nm)}};if(mode<2)give('divemask','Diving mask');if(hard)give('subcap','Sub captain cap');if(mode<2&&medal[1]===30)give('coralcrown','Coral crown');A.save();sfx('win');
      const sc=o=>o.ans*10+Math.round(o.dmg)+o.rev*30,names=Object.keys(ST),mvp=names.reduce((a,b)=>sc(ST[b])>sc(ST[a])?b:a,names[0]);
      const team=names.map(n=>`${n===mvp?'⭐ ':''}${n}: ${ST[n].ans} answers · ${Math.round(ST[n].dmg)} damage · ${ST[n].rev} revives`);
      env.finish({place:1,score:NR,cleared:true,big:'You escaped!',title:hard?'Hard escape complete!':'You got out!',
      lines:[`Time: ${mmss(t)} · ${medal[0]} (+${medal[1]} gold)`,unl.length?'Unlocked for your climber: '+unl.join(', ')+'!':'',...team,nb?(prevB?`New best time! (was ${mmss(prevB)})`:'First escape time set!'):`Best time: ${mmss(prevB)}`,`Right answers: ${right} of ${asked}`,`Knock-outs: ${kos} · Notes found: ${notes} of ${TXT.length}`,coins?`Coins found: ${coins}`:''].filter(Boolean),
      gold:Math.round((60+right*2+coins*2+bonusGold+medal[1]+Math.max(0,40-kos*8))*(hard?1.4:1)),delay:1200})}
    function finishEndless(){if(done)return;done=true;const n=room+1;let dl='';if(daily){const d=S.reefDaily&&S.reefDaily.date===today?S.reefDaily:{date:today,best:0};if(n>d.best){d.best=n;dl='New best for today!'}else dl=`Today's best: floor ${d.best}`;S.reefDaily=d;A.save()}
      env.finish({place:1,score:n,cleared:false,big:'Floor '+n,title:daily?`Daily base (${today})`:'Endless run over',
      lines:[`You reached floor ${n}`,dl,`Right answers: ${right} of ${asked}`,coins?`Coins found: ${coins}`:''].filter(Boolean),gold:n*10+right*2+coins*2+bonusGold,delay:1200})}
    const nearTerm=()=>terms.find(t=>Math.abs(t.y-me.y)<50&&Math.hypot(t.x-me.x,t.y-me.y)<40);
    const gateNear=()=>gates.find(g=>!g.open&&Math.abs(me.x-(g.x+g.w/2))<(g.vert?46:50)&&Math.abs(me.y-(g.y+g.h/2))<(g.vert?50:46));
    const switchesOf=r=>items.filter(i=>i.k==='switch'&&i.r===r);
    function codeQuiz(){const set=new Set([code]);while(set.size<4)set.add([0,1,2].map(()=>SYM[Math.floor(Math.random()*4)]).join(''));const choices=[...set].sort(()=>Math.random()-.5);return{q:'Which code opens the door?',ans:code,choices,correct:choices.indexOf(code),noType:true}}
    const upCost=lv=>cost(15+10*lv);
    function shopRows(){const r=[{kind:'up',of:'bl',id:'basic'}];for(const id of ['spray','zapper','mortar','rainbow']){if(id==='rainbow'&&!me.own.rainbow)continue;r.push({kind:'bl',id});if(me.own[id])r.push({kind:'up',of:'bl',id})}
      for(const id of Object.keys(GD)){r.push({kind:'gd',id});if(me.gown[id])r.push({kind:'up',of:'gd',id})}if(!me.flash)r.push({kind:'tool',id:'flash'});r.push({kind:'tool',id:'turret'});return r}
    function buy(row){if(!row)return;
      if(row.kind==='up'){const L=row.of==='bl'?me.blv:me.glv,lv=L[row.id]||0,nm=row.of==='bl'?BL[row.id].name:GD[row.id].name;if(lv>=3){say(nm+' is fully upgraded!');return}const c=upCost(lv);if(me.energy<c){say(`Needs ${c} energy. You have ${me.energy}.`);return}me.energy-=c;L[row.id]=lv+1;say(`${nm} upgraded to level ${lv+2}!`);sfx('buy');return}
      if(row.kind==='tool'&&row.id==='turret'){const c=cost(25);if(me.kits>=3){say('You can carry 3 turret kits.');return}if(me.energy<c){say(`Needs ${c} energy.`);return}me.energy-=c;me.kits++;say('Turret kit! Press Use in a room to build it.');sfx('buy');return}
      if(row.kind==='tool'){const c=cost(15);if(me.energy<c){say(`Needs ${c} energy.`);return}me.energy-=c;me.flash=1;say('Flashlight! Dark rooms are easier to see.');sfx('buy');return}
      if(row.kind==='bl'){const B=BL[row.id];if(me.own[row.id]){me.bl=me.bl===row.id?'basic':row.id;say(me.bl==='basic'?'Back to the bubble blaster':B.name+' equipped!');return}
        if(me.energy<cost(B.cost)){say(`Needs ${cost(B.cost)} energy. You have ${me.energy}.`);return}me.energy-=cost(B.cost);me.own[row.id]=1;me.bl=row.id;say(B.name+'! Equipped.');A.sfx&&A.sfx('buy')}
      else{const G=GD[row.id];if(me.gown[row.id]){me.gd=row.id;say(G.name+' ready! Press Use to fire it.');return}
        if(me.energy<cost(G.cost)){say(`Needs ${cost(G.cost)} energy. You have ${me.energy}.`);return}me.energy-=cost(G.cost);me.gown[row.id]=1;me.gd=row.id;me.gcd=0;say(G.name+'! Press Use away from things to fire it.');A.sfx&&A.sfx('buy')}}
    function gadget(){if(!me.gd){ui={kind:'map'};return}if(me.gcd>0){say('Gadget recharging…');return}const G=GD[me.gd],gl=me.glv[me.gd]||0;me.gcd=Math.max(3,(G.cd-2*gl)*(cls==='engineer'?.7:1));sfx('zap');
      if(me.gd==='slow'){let n=0;for(const f of foes)if(f.hp>0&&Math.hypot(f.x-me.x,f.y-me.y)<180+30*gl){f.slow=3.5+gl;n++}rings.push({x:me.x,y:me.y,t:0,R:180+30*gl,col:'#bfe9ee'});say(n?`Slowed ${n} monster${n>1?'s':''}!`:'Slow zap!')}
      else if(me.gd==='shield'){me.shield=4+gl;say('Shield bubble!')}else{me.boost=4+gl;say('Speed boost!')}}
    function openChest(it){it.taken=true;setTimeout(saveRun,0);boom(it.x,it.y,'#ffc93c',true);A.sfx&&A.sfx('chest');
      if(it.v==='A'){me.own.rainbow=1;me.bl='rainbow';me.energy+=15;bonusGold+=20;say('Treasure! The Rainbow ray blaster, +15 energy!')}
      else{const S=A.S;if(!S.owned.includes('reefhelm')){S.owned.push('reefhelm');A.save();say('Treasure! A diving helmet hat for your climber!')}else{bonusGold+=30;say('Treasure! +30 bonus gold')}bonusGold+=20}}
    function answer(i){if(!quiz||fb)return;const ok=i===quiz.correct;
      if(ui&&ui.kind==='code'){if(ok){const g=ui.gate;g.open=true;boom(g.x+g.w/2,g.y,'#ffc93c',true);sfx('door');setTimeout(saveRun,0);say('Code accepted! Door open.');ui=null;quiz=null;return}fb={pick:i,ok,t:1.2};say(codeSeen?'Wrong code!':'Wrong code! Find the code poster in a side room.');return}
      asked++;if(ok){right++;streak++;ST.You.ans++;const e=(EA+(typeOnly&&!quiz.noType?2:0))*(rush>0?2:1);me.energy+=e;pop('+'+e+' energy','#7ee08a');A.sfx&&A.sfx('coin');if(streak===5){rush=30;pop('🔥 ENERGY RUSH! x2 for 30 s','#ffb347');streak=0}}
      else{streak=0;pop('Not quite!','#ff8fb1');A.sfx&&A.sfx('hit')}fb={pick:i,ok,t:ok?.4:1.2}}
    function respawn(){me.hp=me.max;me.rev=0;const r=me.koF;me.x=start.x;me.y=roomTop(r)+RH-50;say('Back in action!')}
    return{
      typeOn(){return!!(ui&&ui.kind==='quiz'&&quiz&&!fb&&!quiz.noType)},
      get dbg(){return{me,pals,foes,gates,terms,pads,items,code,solid,NR,RH,RW,roomTop,start,get ui(){return ui},get quiz(){return quiz},get room(){return room},get fb(){return fb},get lives(){return lives},
        answer:i=>answer(i),tp:(x,y)=>{me.x=x;me.y=y},use:()=>{forceUse=true},buy:i=>buy(shopRows()[i]),rows:()=>shopRows(),openMap:()=>{ui={kind:'map'}},near:()=>nearest(me,BL[me.bl].range,BL[me.bl].lob),blocked}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.4);rings=rings.filter(r=>(r.t+=dt)<.5);msgT-=dt;shake=Math.max(0,shake-dt);
        const k=env.keys,jp=env.pressed(),use=(env.hit?env.hit('pet'):false)||forceUse;forceUse=false;
        if(done){env.taps.length=0;return}
        // ---- overlays ----
        if(ui){
          if(ui.kind==='map'||ui.kind==='note'){if(use||jp||env.taps.length){ui=null;env.taps.length=0}return}
          const taps=env.taps.splice(0),rest=[];for(const t of taps){let hitTab=-1;if(tabRects&&ui.kind!=='code')tabRects.forEach((r,i)=>{if(t.x>=r.x&&t.x<=r.x+r.w&&t.y>=r.y&&t.y<=r.y+r.h)hitTab=i});
            if(hitTab>=0){ui.kind=hitTab?'shop':'quiz';continue}if(ui.kind==='shop'&&rowRects){const R=rowRects.find(r=>t.x>=r.x&&t.x<=r.x+r.w&&t.y>=r.y&&t.y<=r.y+r.h);if(R){sel=R.i;buy(shopRows()[R.i]);continue}}rest.push(t)}
          env.taps.push(...rest);
          if(ui.kind!=='code'&&jp){ui.kind=ui.kind==='quiz'?'shop':'quiz';sel=0}
          if(ui.kind==='shop'){const rows=shopRows();if(env.hit('up'))sel=(sel+rows.length-1)%rows.length;if(env.hit('down'))sel=(sel+1)%rows.length;if(env.hit('right')||env.hit('left'))buy(rows[sel]);env.taps.length=0}
          else{if(fb){fb.t-=dt;if(fb.t<=0){fb=null;quiz=ui&&ui.kind==='code'?codeQuiz():A.quizMake(lv)}env.taps.length=0}else{let i=A.quizTyped(quiz);if(i<0&&!(typeOnly&&ui.kind==='quiz'&&!quiz.noType))i=A.quizInput(env,qPrev,rects);else if(i<0)env.taps.length=0;if(i>=0)answer(i)}}
          if(ui&&(use||(ui.kind==='code'?!gateNear():!nearTerm()))){ui=null;quiz=null;fb=null;A.quizType.buf=''}
          // friends answer too while you're at a terminal
          if(ui&&ui.kind!=='code')for(const p of pals){if(p.down>0)continue;p.ansT-=dt;if(p.ansT<=0){p.ansT=A.rnd(2.4,3.6);if(Math.random()<.75){const e=3*(rush>0?2:1);me.energy+=e;ST[p.name].ans++;pop(`${p.name} answered! +${e}`,'#bfe9ee')}}}
          qPrev={...k};time+=dt;rush=Math.max(0,rush-dt);stepWorld(dt,false);return}
        time+=dt;rush=Math.max(0,rush-dt);
        // map tap
        for(const t of env.taps.splice(0))if(mapRect&&t.x>=mapRect.x-6&&t.x<=mapRect.x+mapRect.w+6&&t.y>=mapRect.y-6&&t.y<=mapRect.y+mapRect.h+6)ui={kind:'map'};
        if(ui)return;
        // ---- player ----
        me.gcd=Math.max(0,me.gcd-dt);me.shield=Math.max(0,me.shield-dt);me.boost=Math.max(0,me.boost-dt);
        if(me.down>0){me.down-=dt;const hp_=pals.find(p=>p.down<=0&&Math.hypot(p.x-me.x,p.y-me.y)<32);if(hp_){me.rev+=dt;if(me.rev>=2){me.down=0;me.rev=0;me.hp=me.max*.5;ST[hp_.name].rev++;say(`${hp_.name} revived you!`);sfx('level')}}if(me.down<=0&&me.hp<=0)respawn()}
        else{let dx=(k.right?1:0)-(k.left?1:0),dy=(k.down?1:0)-(k.up?1:0);const l=Math.hypot(dx,dy);if(l){dx/=l;dy/=l;if(dx)me.face=Math.sign(dx)}
          const sp=150*st.speed*(me.boost>0?1.8:1)*(me.inVine?.5:1)*(cls==='scout'?1.25:1)*(me.carry?.7:1);if(cls==='medic')me.hp=Math.min(me.max,me.hp+2*dt);move(me,dx*sp*dt,dy*sp*dt,10);
          me.cd-=dt;const B=BL[me.bl];if((jp||k.jump)&&me.cd<=0){const t=nearest(me,B.range,B.lob);if(t){if(me.energy>=B.e){me.energy-=B.e;const L=me.blv[me.bl]||0;fire(me,t,B,B.dmg*(1+.5*me.dmgLv)*(1+.25*L)*(1+.15*me.pp)*(cls==='blaster'?1.35:1));me.cd=B.rate*me.rateM*(1-.1*L);sfx('zap')}else if(jp)say(`No energy! Answer questions at a terminal.`)}else if(jp)say('No monster in sight')}
          // pick-ups
          for(const it of items){if(it.taken||Math.abs(it.y-me.y)>30||Math.hypot(it.x-me.x,it.y-me.y)>22)continue;
            if(it.k==='orb'){it.taken=true;const v=it.v||3;me.energy+=v;pop('+'+v+' energy','#ffe48a');A.sfx&&A.sfx('coin')}
            else if(it.k==='note'){it.taken=true;notes++;ui={kind:'note',i:it.v};sfx('page')}
            else if(it.k==='light'){if(!lit.has(cellOf(it))){lit.add(cellOf(it));it.taken=true;say('Lights on!');sfx('door');boom(it.x,it.y,'#ffe48a',false)}}
            else if(it.k==='cell'){if(!me.carry){it.taken=true;it.held=1;me.carry=1;say('Power cell! Carry it to the power door (you move slower).');sfx('buy')}}
            else if(it.k==='part'){it.taken=true;me.parts++;sfx('buy');if(me.parts%3===0&&me.pp<5){me.pp++;say(`3 blaster parts! Your blasters are ${me.pp*15}% stronger!`);boom(me.x,me.y,'#b48cff',true)}else say(`Blaster part! ${me.parts%3} of 3`)}
            else if(it.k==='coin'){it.taken=true;coins++;pop('+2 gold','#ffc93c');A.sfx&&A.sfx('coin')}
            else if(it.k==='key'){it.taken=true;me.keys[it.v]++;say(it.v==='gold'?'Gold key! It opens a treasure room.':'Blue key! It opens the locked door on this floor.');boom(it.x,it.y,KEYC[it.v],false)}
            else if(it.k==='switch'){it.taken=true;const sw=switchesOf(it.r),on=sw.filter(s=>s.taken).length;boom(it.x,it.y,'#7ee08a',false);
              if(on===sw.length){const g=gates.find(g=>g.r===it.r&&g.t==='switch');if(g){g.open=true;boom(g.x+g.w/2,g.y,'#7ee08a',true);sfx('door');saveRun()}say('All switches on! The door is open.')}else say(`Switch ${on} of ${sw.length} on! Find the other one.`)}}
          for(const it of items)if(it.k==='poster'&&!codeSeen&&Math.hypot(it.x-me.x,it.y-me.y)<80){codeSeen=true;say('Door code: '+code+'  Remember it!')}
          // use
          useHint='';const tm=nearTerm(),g=gateNear(),pd=pads.find(p=>!p.bought&&Math.hypot(p.x-me.x,p.y-me.y)<30),ch=items.find(i=>i.k==='chest'&&!i.taken&&Math.hypot(i.x-me.x,i.y-me.y)<34);
          const hl=heals.find(h=>Math.hypot(h.x-me.x,h.y-me.y)<34),tl=teles.find(t=>Math.hypot(t.x-me.x,t.y-me.y)<30);
          const dp=pals.find(p=>p.down>0&&Math.hypot(p.x-me.x,p.y-me.y)<32);if(dp)useHint=`Reviving ${dp.name}… stay close`;else if(tm)useHint='Use: questions and shop';
          else if(hl)useHint=hl.cd>0?`Healing station recharging (${Math.ceil(hl.cd)} s)`:`Use: heal the whole team (${cost(10)} energy)`;
          else if(tl)useHint=tl.on?(teles.filter(t=>t.on).length>1?'Use: teleport to the next pad':'Turn on another teleport pad to travel'):`Use: turn on the teleport pad (${cost(10)} energy)`;
          else if(g){if(g.t==='energy')useHint=`Use: unlock the door (${cost(g.cost)} energy)`;else if(g.t==='switch'){const sw=switchesOf(g.r);useHint=`Step on the switches to open (${sw.filter(s=>s.taken).length}/${sw.length})`}
            else if(g.t==='cell')useHint=me.carry?'Use: put in the power cell':'Power door: bring a power cell from a side room';else if(g.t==='plate')useHint='Pressure door: stand on the plate so a friend can hold it';else if(g.t==='lift')useHint=g.lift?`Elevator coming: wave ${Math.min(3,g.lift.wave)} of 3`:'Use: call the elevator (monsters will come!)';
            else if(g.t==='key')useHint=me.keys[g.key]?`Use: unlock with the ${g.key} key`:(g.key==='gold'?'Treasure door: find a gold key':'Locked: find the blue key in a side room');else useHint=codeSeen?'Use: enter the door code':'Code door: find the code poster first'}
          else if(pd)useHint=`Use: ${PADS[pd.k].name} (${cost(PADS[pd.k].cost)} energy)`;else if(ch)useHint='Use: open the treasure chest!';
          if(use){if(tm){ui={kind:'quiz'};quiz=A.quizMake(lv);fb=null;qPrev={...k}}
            else if(g){if(g.t==='energy'){if(me.energy>=cost(g.cost)){me.energy-=cost(g.cost);g.open=true;boom(g.x+g.w/2,g.y,'#ffc93c',true);say('Door unlocked!');sfx('door');saveRun()}else say(`This door needs ${cost(g.cost)} energy. You have ${me.energy}.`)}
              else if(g.t==='key'){if(me.keys[g.key]){me.keys[g.key]--;g.open=true;boom(g.x+g.w/2,g.y+g.h/2,KEYC[g.key],true);sfx('door');saveRun();say(g.key==='gold'?'Treasure room open!':'Door unlocked!')}else say(g.key==='gold'?'You need a gold key.':'You need the blue key.')}
              else if(g.t==='code'){ui={kind:'code',gate:g};quiz=codeQuiz();fb=null;qPrev={...k}}
              else if(g.t==='cell'){if(me.carry){me.carry=0;const it=items.find(i=>i.k==='cell'&&i.held);if(it)it.held=0;g.open=true;boom(g.x+g.w/2,g.y,'#7ee08a',true);sfx('door');saveRun();say('Power on! The door is open.')}else say('This door needs a power cell. Look in the side rooms.')}
              else if(g.t==='lift'){if(!g.lift){g.lift={wave:0,t:0};sfx('alarm');say('Elevator called! Hold off the monsters until it arrives!')}}
              else if(g.t==='plate')say('Step on the pressure plate in this room.');else say('Find and step on all the switches.')}
            else if(hl){if(hl.cd>0)say('Still recharging…');else if(me.energy<cost(10))say(`Needs ${cost(10)} energy.`);else{me.energy-=cost(10);hl.cd=20;me.hp=me.max;for(const p of pals)if(p.down<=0)p.hp=p.max;rings.push({x:hl.x,y:hl.y,t:0,R:120,col:'#7ee08a'});sfx('level');say('Team healed!')}}
            else if(tl){if(!tl.on){if(me.energy<cost(10))say(`Needs ${cost(10)} energy.`);else{me.energy-=cost(10);tl.on=true;sfx('buy');boom(tl.x,tl.y,'#b48cff',false);saveRun();say('Teleport pad on!')}}
              else{const on=teles.filter(t=>t.on);if(on.length<2)say('Turn on another teleport pad first.');else{const nx=on[(on.indexOf(tl)+1)%on.length];me.x=nx.x;me.y=nx.y+24;boom(nx.x,nx.y,'#b48cff',true);sfx('zap');pals.forEach((p,i)=>{if(!p.hold){p.x=me.x+(i?16:-16);p.y=me.y+12}});say(`Teleported to ${endless?'floor':'room'} ${nx.r+1}!`)}}}
            else if(me.kits>0&&!ch&&!pd){me.kits--;turrets.push({x:me.x,y:me.y,t:cls==='engineer'?120:60,cd:0,name:'You'});if(turrets.length>2)turrets.shift();sfx('buy');say('Turret built!')}
            else if(pd){const P=PADS[pd.k];if(me.energy>=cost(P.cost)){me.energy-=cost(P.cost);pd.bought=true;if(pd.k==='dmg')me.dmgLv++;else if(pd.k==='hp'){me.max+=40;me.hp=me.max}else me.rateM*=.7;say(P.name+'!');boom(pd.x,pd.y,'#ffc93c',false);sfx('buy')}else say(`Needs ${cost(P.cost)} energy.`)}
            else if(ch)openChest(ch);else gadget()}}
        room=Math.max(room,floorOf(me.y));visited.add(cellOf(me));if(floorOf(me.y)!==lastFloor){lastFloor=floorOf(me.y);saveRun()}
        {const bn=foes.some(f=>f.hp>0&&(f.k==='boss'||f.k==='queen'||f.k==='pincher')&&cellOf(f)===cellOf(me))?'boss':'play';if(bn!==this._mus){this._mus=bn;A.music&&A.music(bn)}}
        stepWorld(dt,true);
      },
      hud(){return[['energy','⚡'+me.energy],['room',endless?'Floor '+(floorOf(me.y)+1):(floorOf(me.y)+1)+'/'+NR]].concat(endless?[]:[['time',mmss(time)]])},
      draw(ctx,vh){
        camX+=((A.clamp(me.x-W/2,0,WW-W))-camX)*.15;camY+=((A.clamp(me.y-vh*.6,0,MH-vh))-camY)*.15;const tt=performance.now()/1000;
        const sx=shake>0?A.rnd(-4,4)*shake/.35:0,sy=shake>0?A.rnd(-4,4)*shake/.35:0;
        ctx.fillStyle=SK.bg;ctx.fillRect(0,0,W,vh);ctx.save();ctx.translate(-Math.round(camX)+sx,-Math.round(camY)+sy);
        const vis=(x,y,w,h)=>x+w>camX-20&&x<camX+W+20&&y+h>camY-20&&y<camY+vh+20;
        // floors
        for(let r=0;r<NR;r++){const t=roomTop(r);if(t>camY+vh||t+RH<camY)continue;
          for(let c=0;c<COLS;c++){const x=c*RW;if(!vis(x,t,RW,RH))continue;
            if(rocks.some(o=>o.r===r&&o.c===c)){ctx.fillStyle=SK.rock[0];ctx.fillRect(x,t,RW,RH);for(let i=0;i<14;i++){const h=(r*7+c*13+i*29)%97,px=x+(h*37)%RW,py=t+(h*53)%RH;ctx.fillStyle=i%3?SK.rock[1]:SK.rock[2];ctx.beginPath();ctx.ellipse(px,py,18+h%20,12+h%14,h,0,7);ctx.fill();if(i%5===0){ctx.fillStyle=SK.deco;ctx.beginPath();ctx.arc(px,py-8,5,0,7);ctx.fill()}}continue}
            const main=c===1,top=r===NR-1&&!endless;ctx.fillStyle=top?SK.top:main?SK.floor[r%2]:SK.side;ctx.fillRect(x,t,RW,RH);
            ctx.strokeStyle='#ffffff12';ctx.lineWidth=1;for(let y=t;y<=t+RH;y+=60){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+RW,y);ctx.stroke()}for(let xx=x;xx<=x+RW;xx+=60){ctx.beginPath();ctx.moveTo(xx,t);ctx.lineTo(xx,t+RH);ctx.stroke()}
            ctx.fillStyle='#ffffff18';for(let y=t+6;y<t+RH;y+=60)for(let xx=x+6;xx<x+RW;xx+=60){ctx.fillRect(xx,y,2,2);ctx.fillRect(xx+48,y,2,2)}
            // moving light from the water above
            for(let i=0;i<3;i++){const lx=x+RW*(.2+.3*i)+Math.sin(tt*.6+i*2+r)*40,ly=t+RH*(.3+.2*((i+r)%3))+Math.cos(tt*.5+i)*30,g=ctx.createRadialGradient(lx,ly,4,lx,ly,90);g.addColorStop(0,SK.light+'1c');g.addColorStop(1,SK.light+'00');ctx.fillStyle=g;ctx.fillRect(lx-90,ly-90,180,180)}
            if(main){ctx.fillStyle='#ffffff1a';ctx.font='400 40px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(top?('ESCAPE '+SK.veh.replace('escape ','')).toUpperCase():(endless?'FLOOR ':'ROOM ')+(r+1),x+RW/2,t+RH/2+14)}}}
        // escape sub
        if(!endless){const subY=roomTop(NR-1)+46,sxx=RW+RW/2,bossDead=!foes.some(f=>f.k==='boss'&&f.hp>0);ctx.save();ctx.translate(sxx,subY+Math.sin(tt*1.5)*3);
          ctx.fillStyle=A.shade(SK.sub,-.25);ctx.beginPath();ctx.ellipse(0,4,64,24,0,0,7);ctx.fill();ctx.fillStyle=SK.sub;ctx.beginPath();ctx.ellipse(0,0,62,22,0,0,7);ctx.fill();ctx.fillStyle='#e0ac2c';ctx.fillRect(-10,-36,20,18);ctx.fillStyle='#14303a';ctx.fillRect(-2,-46,4,12);
          for(const xx of[-32,0,32]){ctx.fillStyle='#8a6a1d';ctx.beginPath();ctx.arc(xx,0,8,0,7);ctx.fill();ctx.fillStyle=bossDead?`rgba(191,233,238,${.7+.3*Math.sin(tt*5)})`:'#4c6a74';ctx.beginPath();ctx.arc(xx,0,6,0,7);ctx.fill()}ctx.restore();
          if(bossDead){ctx.fillStyle='#fff';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(`Walk to the ${SK.veh} to escape!`,sxx,subY+44)}}
        // vines
        for(const v of vines){ctx.globalAlpha=Math.min(1,v.t);ctx.fillStyle=SK.weed[1]+'99';ctx.beginPath();ctx.arc(v.x,v.y,26,0,7);ctx.fill();ctx.strokeStyle='#5d9a4a';ctx.lineWidth=3;for(let i=0;i<5;i++){const a=i*1.26+v.x;ctx.beginPath();ctx.moveTo(v.x,v.y);ctx.quadraticCurveTo(v.x+Math.cos(a)*14,v.y+Math.sin(a+tt)*14,v.x+Math.cos(a)*26,v.y+Math.sin(a)*22);ctx.stroke()}ctx.globalAlpha=1}
        // terminals
        for(const t of terms){if(!vis(t.x-60,t.y-60,120,120))continue;const g=ctx.createRadialGradient(t.x,t.y,10,t.x,t.y,56);g.addColorStop(0,'#7fd3c655');g.addColorStop(1,'#7fd3c600');ctx.fillStyle=g;ctx.beginPath();ctx.arc(t.x,t.y,56,0,7);ctx.fill();ctx.strokeStyle='#7fd3c666';ctx.setLineDash([6,6]);ctx.lineDashOffset=-tt*10;ctx.beginPath();ctx.arc(t.x,t.y,56,0,7);ctx.stroke();ctx.setLineDash([]);
          ctx.fillStyle='#1d2a40';ctx.beginPath();ctx.roundRect(t.x-14,t.y-26,28,34,5);ctx.fill();ctx.fillStyle='#33415c';ctx.beginPath();ctx.roundRect(t.x-12,t.y-24,24,30,4);ctx.fill();
          const fl=Math.random()<.03?.3:.7+.3*Math.sin(tt*4);ctx.fillStyle=`rgba(127,211,198,${fl})`;ctx.fillRect(t.x-8,t.y-20,16,12);ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('?',t.x,t.y-11)}
        // healing stations, teleport pads, turrets
        for(const h of heals){if(!vis(h.x-40,h.y-50,80,90))continue;ctx.fillStyle='#1d2a40';ctx.beginPath();ctx.roundRect(h.x-16,h.y-30,32,38,6);ctx.fill();ctx.fillStyle=h.cd>0?'#4c6a74':'#f4f1e8';ctx.beginPath();ctx.roundRect(h.x-13,h.y-27,26,26,5);ctx.fill();
          ctx.fillStyle=h.cd>0?'#7d8a97':'#ff5a6e';ctx.fillRect(h.x-3,h.y-23,6,18);ctx.fillRect(h.x-9,h.y-17,18,6);ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(h.cd>0?Math.ceil(h.cd)+' s':'HEAL '+cost(10)+'⚡',h.x,h.y+20)}
        for(const t of teles){if(!vis(t.x-40,t.y-40,80,80))continue;ctx.save();ctx.translate(t.x,t.y);ctx.fillStyle='#2a1d4a';ctx.beginPath();ctx.ellipse(0,0,22,11,0,0,7);ctx.fill();
          if(t.on){for(let i=0;i<3;i++){ctx.strokeStyle=`rgba(180,140,255,${.8-i*.25})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-i*6-((tt*20)%6),18-i*3,8-i*1.5,0,0,7);ctx.stroke()}}
          ctx.strokeStyle=t.on?'#b48cff':'#7d82a8';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,22,11,0,0,7);ctx.stroke();ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(t.on?'TELEPORT':'TELEPORT '+cost(10)+'⚡',0,22);ctx.restore()}
        for(const u of turrets){ctx.save();ctx.translate(u.x,u.y);ctx.fillStyle='#33415c';ctx.beginPath();ctx.roundRect(-10,-4,20,14,4);ctx.fill();ctx.fillStyle='#7fd3c6';ctx.beginPath();ctx.arc(0,-6,8,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(-2,-20,4,12);
          ctx.fillStyle='#0008';ctx.fillRect(-12,14,24,3);ctx.fillStyle='#7ee08a';ctx.fillRect(-12,14,24*Math.min(1,u.t/60),3);ctx.restore()}
        // pads and items
        for(const p of pads){if(!vis(p.x-30,p.y-40,60,70))continue;ctx.fillStyle=p.bought?'#ffffff1a':`rgba(255,201,60,${.3+.15*Math.sin(tt*3)})`;ctx.beginPath();ctx.arc(p.x,p.y,20,0,7);ctx.fill();if(!p.bought){ctx.fillStyle='#ffe48a';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(PADS[p.k].cost+'⚡',p.x,p.y+4);ctx.fillText(PADS[p.k].lbl,p.x,p.y-24)}}
        for(const it of items){if(!vis(it.x-40,it.y-40,80,80))continue;const bob=Math.sin(tt*3+it.x)*2;ctx.save();ctx.translate(it.x,it.y);ctx.textAlign='center';
          if(it.k==='switch'){ctx.fillStyle=it.taken?'#7ee08a':'#c8553d';ctx.beginPath();ctx.arc(0,0,14,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fill();ctx.fillStyle=it.taken?'#bfffc6':'#ff9b85';ctx.beginPath();ctx.arc(0,it.taken?0:-2,6,0,7);ctx.fill();if(!it.taken){ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.fillText('SWITCH',0,-18)}}
          else if(it.k==='light'){ctx.fillStyle='#33415c';ctx.fillRect(-9,-14,18,26);ctx.fillStyle=it.taken?'#ffe48a':'#9aa7b4';ctx.fillRect(-4,it.taken?-10:-2,8,10);if(!it.taken){ctx.fillStyle='#ffe48a';ctx.font='800 9px Nunito,sans-serif';ctx.fillText('LIGHTS',0,-18)}}
          else if(it.k==='note'&&!it.taken){ctx.translate(0,bob);ctx.fillStyle='#f4f1e8';ctx.rotate(-.15);ctx.fillRect(-10,-12,20,24);ctx.fillStyle='#9aa7b4';for(let i=0;i<4;i++)ctx.fillRect(-7,-7+i*5,14,1.5);ctx.rotate(.15);const g=ctx.createRadialGradient(0,0,2,0,0,24);g.addColorStop(0,'#ffffff44');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,24,0,7);ctx.fill()}
          else if(it.k==='plate'){const held=[me,...pals].some(o=>o.down<=0&&Math.hypot(o.x-it.x,o.y-it.y)<22);ctx.fillStyle='#14303a';ctx.fillRect(-20,-8,40,16);ctx.fillStyle=held?'#7ee08a':'#9aa7b4';ctx.fillRect(-17,held?-3:-6,34,held?8:11);ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.fillText('PLATE',0,-14)}
          else if(it.k==='cell'&&!it.taken){ctx.translate(0,bob);const g=ctx.createRadialGradient(0,0,2,0,0,24);g.addColorStop(0,'#7ee08a88');g.addColorStop(1,'#7ee08a00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,24,0,7);ctx.fill();ctx.fillStyle='#33415c';ctx.fillRect(-8,-13,16,26);ctx.fillStyle='#7ee08a';ctx.fillRect(-6,-6+3*Math.sin(tt*4),12,16-3*Math.sin(tt*4));ctx.fillStyle='#9aa7b4';ctx.fillRect(-4,-17,8,4);ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.fillText('POWER CELL',0,-22)}
          else if(it.k==='part'&&!it.taken){ctx.translate(0,bob);ctx.rotate(tt*1.5);ctx.fillStyle='#b48cff';for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.fillRect(-2.5,-10,5,5)}ctx.beginPath();ctx.arc(0,0,7,0,7);ctx.fill();ctx.fillStyle='#2a1d4a';ctx.beginPath();ctx.arc(0,0,3,0,7);ctx.fill()}
          else if(it.k==='poster'){ctx.fillStyle='#f4f1e8';ctx.fillRect(-34,-22,68,40);ctx.strokeStyle='#8a6a1d';ctx.lineWidth=3;ctx.strokeRect(-34,-22,68,40);ctx.fillStyle='#0e2f3a';ctx.font='800 9px Nunito,sans-serif';ctx.fillText('DOOR CODE',0,-10);ctx.font='16px sans-serif';ctx.fillText(code,0,10)}
          else if(!it.taken){ctx.translate(0,bob);
            if(it.k==='orb'){const g=ctx.createRadialGradient(0,0,2,0,0,14);g.addColorStop(0,'#fff6c8');g.addColorStop(1,'#ffc93c00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,14,0,7);ctx.fill();ctx.fillStyle='#ffe48a';ctx.font='800 11px Nunito,sans-serif';ctx.fillText('⚡',0,4);if(it.v>3){ctx.fillStyle='#fff';ctx.fillText(it.v,0,-12)}}
            else if(it.k==='coin'){ctx.fillStyle='#c99a2e';ctx.beginPath();ctx.ellipse(0,1,7*Math.abs(Math.cos(tt*3+it.x)),8,0,0,7);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(0,0,6*Math.abs(Math.cos(tt*3+it.x)),7,0,0,7);ctx.fill()}
            else if(it.k==='key'){const c=KEYC[it.v];const g=ctx.createRadialGradient(0,0,2,0,0,22);g.addColorStop(0,c+'88');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,22,0,7);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.arc(-6,0,6,0,7);ctx.fill();ctx.fillRect(-1,-2,14,4);ctx.fillRect(9,2,3,4);ctx.fillRect(5,2,3,3);ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-6,0,2.5,0,7);ctx.fill()}
            else if(it.k==='chest'){ctx.fillStyle='#8a5a2b';ctx.fillRect(-18,-8,36,22);ctx.fillStyle='#a8703a';ctx.beginPath();ctx.ellipse(0,-8,18,9,0,Math.PI,0);ctx.fill();ctx.fillStyle='#ffc93c';ctx.fillRect(-18,-2,36,4);ctx.fillRect(-3,-6,6,8);const g=ctx.createRadialGradient(0,0,4,0,0,40);g.addColorStop(0,'#ffe48a33');g.addColorStop(1,'#ffe48a00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,40,0,7);ctx.fill()}}
          ctx.restore()}
        // walls with lamps
        for(const [x,y,w,h] of walls){if(!vis(x,y,w,h)||w>=RW&&h>=RH)continue;const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,SK.wall[0]);g.addColorStop(1,SK.wall[1]);ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.fillStyle='#5c6874';ctx.fillRect(x,y+h-3,w,3);ctx.fillStyle='#ffffff55';ctx.fillRect(x,y,w,2);
          if(w>60&&h<20)for(let lx=x+30;lx<x+w-10;lx+=120){const a=.55+.45*Math.sin(tt*2+lx*.05),gg=ctx.createRadialGradient(lx,y+h/2,1,lx,y+h/2,26);gg.addColorStop(0,`rgba(255,228,138,${.5*a})`);gg.addColorStop(1,'rgba(255,228,138,0)');ctx.fillStyle=gg;ctx.fillRect(lx-26,y+h/2-26,52,52);ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(lx,y+h/2,2.5,0,7);ctx.fill()}}
        for(const g of gates){if(g.open||!vis(g.x,g.y,g.w,g.h))continue;const col=g.t==='key'?KEYC[g.key]:g.t==='switch'?'#7ee08a':g.t==='code'?'#b48cff':'#c8553d';ctx.fillStyle='#14303a';ctx.fillRect(g.x,g.y,g.w,g.h);ctx.fillStyle=col;
          if(g.vert){for(let y=g.y+4;y<g.y+g.h;y+=12)ctx.fillRect(g.x+2,y,g.w-4,6)}else for(let x=g.x+4;x<g.x+g.w;x+=12)ctx.fillRect(x,g.y+2,6,g.h-4);
          ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';const lbl=g.t==='energy'?'🔒 '+g.cost+'⚡':g.t==='switch'?'⚙ switches':g.t==='code'?'🔢 code':'🔑 '+g.key;
          if(g.vert){ctx.save();ctx.translate(g.x+g.w/2+(colOf(g.x-1)===1?-24:24),g.y+g.h/2);ctx.fillText(lbl,0,4);ctx.restore()}else ctx.fillText(lbl,g.x+g.w/2,g.y+30)}
        for(const L of lasers){if(!vis(L.x,L.y-10,L.w,20))continue;ctx.fillStyle='#33415c';ctx.fillRect(L.x-2,L.y-8,8,16);ctx.fillRect(L.x+L.w-6,L.y-8,8,16);
          if(L.on){ctx.strokeStyle='#ff5a6e';ctx.lineWidth=4+Math.sin(tt*40);ctx.globalAlpha=.85;ctx.beginPath();ctx.moveTo(L.x+4,L.y);ctx.lineTo(L.x+L.w-4,L.y);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(L.x+4,L.y);ctx.lineTo(L.x+L.w-4,L.y);ctx.stroke();ctx.globalAlpha=1}
          else{ctx.strokeStyle='#ff5a6e55';ctx.lineWidth=1;ctx.setLineDash([4,8]);ctx.beginPath();ctx.moveTo(L.x+4,L.y);ctx.lineTo(L.x+L.w-4,L.y);ctx.stroke();ctx.setLineDash([])}
          ctx.fillStyle=L.on?'#ff5a6e':'#7ee08a';ctx.beginPath();ctx.arc(L.x+2,L.y,3,0,7);ctx.arc(L.x+L.w-2,L.y,3,0,7);ctx.fill()}
        for(const L of lights){if(!vis(L.x-340,L.y,680,340))continue;const a=L.ang||Math.PI/2,red=L.hit>0;ctx.fillStyle=red?'rgba(255,90,110,.28)':'rgba(255,240,170,.16)';ctx.beginPath();ctx.moveTo(L.x,L.y);ctx.arc(L.x,L.y,330,a-.2,a+.2);ctx.closePath();ctx.fill();ctx.fillStyle='#33415c';ctx.beginPath();ctx.arc(L.x,L.y,8,0,7);ctx.fill();ctx.fillStyle=red?'#ff5a6e':'#ffe48a';ctx.beginPath();ctx.arc(L.x+Math.cos(a)*5,L.y+Math.sin(a)*5,4,0,7);ctx.fill()}
        // monsters
        for(const f of foes){if(f.hp<=0||!vis(f.x-60,f.y-60,120,120))continue;drawFoe(ctx,f,tt)}
        for(const s of spores){ctx.fillStyle=s.zap?'#ffe48a':s.big?'#d9563c':'#c46a8a';ctx.beginPath();ctx.arc(s.x,s.y,s.big?7:5,0,7);ctx.fill();ctx.fillStyle='#ffd1dc';ctx.beginPath();ctx.arc(s.x-1,s.y-1,2,0,7);ctx.fill()}
        for(const s of shots){const c=s.col==='rainbow'?`hsl(${(tt*400+s.t*900)%360},90%,65%)`:s.col;
          if(s.lob){const h=Math.sin(Math.PI*s.t/s.T)*60;ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(s.x,s.y,6,3,0,0,7);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.arc(s.x,s.y-h,7,0,7);ctx.fill();ctx.fillStyle='#fff8';ctx.beginPath();ctx.arc(s.x-2,s.y-h-2,2.5,0,7);ctx.fill()}
          else{ctx.strokeStyle=c;ctx.lineWidth=s.pierce?4:3;ctx.globalAlpha=.5;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-s.vx*.03,s.y-s.vy*.03);ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle=c;ctx.beginPath();ctx.arc(s.x,s.y,s.pierce?5:4,0,7);ctx.fill()}}
        for(const o of [...pals,me]){ctx.save();ctx.translate(o.x,o.y+10);if(o.down>0){ctx.globalAlpha=.4;ctx.rotate(1.2)}A.drawAvatar(ctx,o.look||env.look,o.face||1,0);ctx.restore();ctx.globalAlpha=1;
          if(o===me&&me.shield>0){ctx.strokeStyle=`rgba(191,233,238,${.5+.4*Math.sin(tt*10)})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(me.x,me.y-6,24,0,7);ctx.stroke()}
          if(o===me&&me.carry){ctx.fillStyle='#33415c';ctx.fillRect(me.x-6,me.y-46,12,16);ctx.fillStyle='#7ee08a';ctx.fillRect(me.x-4,me.y-43,8,11)}
          if(o===me&&me.boost>0&&Math.random()<.5)A.puff(parts,me.x,me.y+8,1,'#bfe9ee',40);
          if(o.hp<o.max&&o.down<=0){ctx.fillStyle='#0008';ctx.fillRect(o.x-14,o.y-36,28,4);ctx.fillStyle=o===me?'#ffc93c':'#7fd3c6';ctx.fillRect(o.x-14,o.y-36,28*o.hp/o.max,4)}
          if(o.name){ctx.fillStyle='#ffffffaa';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(o.name,o.x,o.y+24)}}
        // revive rings
        for(const o of [me,...pals])if(o.down>0&&o.rev>0){ctx.strokeStyle='#7ee08a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(o.x,o.y-6,22,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,o.rev/2));ctx.stroke()}
        for(const p of pals)if(p.down>0){ctx.fillStyle='#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('HELP!',p.x,p.y-34)}
        if(bite){ctx.strokeStyle='#ffffffcc';ctx.lineWidth=3;ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(bite.x1,bite.y1-10);ctx.lineTo(bite.x2,bite.y2);ctx.stroke();ctx.setLineDash([]);ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText('💥',bite.x2,bite.y2-14)}
        // Rex points to the nearest secret on this floor
        if(pals.some(p=>p.skill==='finder'&&p.down<=0)&&me.down<=0){const fl=floorOf(me.y);let b=null,bd=1e9;for(const it of items){if(it.taken||it.r!==fl||!['key','switch','poster','chest','note','light'].includes(it.k))continue;if(it.k==='poster'&&codeSeen)continue;const d=Math.hypot(it.x-me.x,it.y-me.y);if(d<bd&&d>40){bd=d;b=it}}
          if(b){const a=Math.atan2(b.y-me.y,b.x-me.x),ax=me.x+Math.cos(a)*40,ay=me.y-6+Math.sin(a)*40;ctx.save();ctx.translate(ax,ay);ctx.rotate(a);ctx.fillStyle=`rgba(232,96,44,${.6+.3*Math.sin(tt*6)})`;ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-7);ctx.lineTo(-6,7);ctx.fill();ctx.restore()}}
        // dark rooms you're not standing in stay black
        for(const id of darkC){if(lit.has(id)||id===cellOf(me))continue;const r=Math.floor(id/COLS),c=id%COLS;if(!vis(c*RW,roomTop(r),RW,RH))continue;ctx.fillStyle='#000000e8';ctx.fillRect(c*RW,roomTop(r),RW,RH)}
        for(const r of rings){ctx.strokeStyle=r.col;ctx.globalAlpha=1-r.t/.5;ctx.lineWidth=4;ctx.beginPath();ctx.arc(r.x,r.y,8+r.R*r.t/.5,0,7);ctx.stroke()}ctx.globalAlpha=1;
        A.drawParts(ctx,parts);
        // bubbles and drips
        if(bubbles.length<26&&Math.random()<.3)bubbles.push({x:camX+Math.random()*W,y:camY+vh+10,r:A.rnd(1.5,4),v:A.rnd(30,70),ph:Math.random()*6});
        for(const b of bubbles){b.y-=b.v/60;b.x+=Math.sin(tt*2+b.ph)*.3;ctx.strokeStyle=SK.amb+'66';ctx.lineWidth=1;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.stroke()}bubbles=bubbles.filter(b=>b.y>camY-10);
        if(drips.length<6&&Math.random()<.05){const r=floorOf(camY+vh/2),x=camX+Math.random()*W;if(!solid(x,roomTop(r)+WT+2,1))drips.push({x,y:roomTop(r)+WT,vy:0,end:roomTop(r)+A.rnd(80,RH-20)})}
        for(const d of drips){d.vy+=500/60;d.y+=d.vy/60;ctx.fillStyle=SK.amb+'cc';ctx.beginPath();ctx.ellipse(d.x,d.y,1.6,3.2,0,0,7);ctx.fill();if(d.y>=d.end){d.dead=1;A.puff(parts,d.x,d.y,3,'#bfe9ee',40)}}drips=drips.filter(d=>!d.dead);
        ctx.restore();
        if(darkC.has(cellOf(me))&&!lit.has(cellOf(me))){const px=me.x-camX+sx,py=me.y-camY+sy-6,R0=90+(me.flash?110:0)+(cls==='scout'?60:0),g=ctx.createRadialGradient(px,py,R0*.45,px,py,R0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.94)');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
          ctx.fillStyle='#ffe48a';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(me.flash?'Dark room: find the light switch 💡':'Dark room! Buy a flashlight or find the light switch 💡',W/2,vh-52)}
        if(me.down>0){ctx.fillStyle='rgba(120,0,20,.25)';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#fff';ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(pals.some(p=>p.down<=0)?'Knocked out! A friend is coming…':'Knocked out!',W/2,vh*.4)}
        if(rush>0){ctx.fillStyle=`rgba(255,140,40,${.08+.05*Math.sin(tt*6)})`;ctx.fillRect(0,0,W,vh)}
        // ---- HUD ----
        ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(8,8,W-16,22,10);ctx.fill();ctx.fillStyle='#ff5a6e';ctx.fillRect(16,15,(W/2-60)*me.hp/me.max,8);ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText('❤ '+Math.ceil(me.hp),16,23);
        ctx.fillStyle='#ffe48a';ctx.textAlign='right';ctx.fillText('Team ⚡ '+me.energy,W-16,23);
        let hx=W/2-34;ctx.textAlign='left';ctx.font='800 11px Nunito,sans-serif';
        if(rush>0){ctx.fillStyle='#ffb347';ctx.fillText('🔥'+Math.ceil(rush),hx,23);hx+=34}else if(streak>0){ctx.fillStyle='#ffb347';ctx.fillText('🔥'+streak+'/5',hx,23);hx+=34}
        if(me.keys.blue){ctx.fillStyle=KEYC.blue;ctx.fillText('🔑',hx,23);hx+=16}if(me.keys.gold){ctx.fillStyle=KEYC.gold;ctx.fillText('🗝',hx,23);hx+=16}
        if(endless){ctx.fillStyle='#ff8fb1';ctx.fillText('♥'.repeat(Math.max(0,lives)),hx,23)}
        // gadget + blaster chip
        ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(8,34,150,20,9);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(BL[me.bl].name+(me.gd?'  '+GD[me.gd].icon+(me.gcd>0?Math.ceil(me.gcd):' ready'):''),15,48);{let cx=164;ctx.font='800 10px Nunito,sans-serif';for(const t of [me.carry?'🔋 cell':'',me.parts||me.pp?`🔩 ${me.parts%3}/3${me.pp?' +'+me.pp*15+'%':''}`:'',me.kits?'🗼×'+me.kits:''].filter(Boolean)){const w=ctx.measureText(t).width+14;ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(cx,34,w,20,9);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(t,cx+7,48);cx+=w+4}}
        drawMini(ctx);
        if(useHint&&!ui){ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='center';const w=ctx.measureText(useHint).width+20;ctx.fillStyle='#fffaf1ee';ctx.beginPath();ctx.roundRect(W/2-w/2,vh-40,w,26,13);ctx.fill();ctx.fillStyle='#0e2f3a';ctx.fillText(useHint,W/2,vh-22)}
        if(msgT>0){ctx.globalAlpha=Math.min(1,msgT);let fs=20;ctx.textAlign='center';do{ctx.font=`400 ${fs}px "Lilita One",sans-serif`;fs-=2}while(ctx.measureText(msg).width>W-20&&fs>12);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(msg,W/2,80);ctx.fillStyle='#ffe48a';ctx.fillText(msg,W/2,80);ctx.globalAlpha=1}
        if(ui)drawUI(ctx,vh,tt);
        ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.4);ctx.font='400 20px "Lilita One",sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';const y=ui?vh-60:110;ctx.strokeText(p.txt,W/2,y-p.t*20);ctx.fillStyle=p.c;ctx.fillText(p.txt,W/2,y-p.t*20)}ctx.globalAlpha=1;
      }
    };
    function drawFoe(ctx,f,tt){ctx.save();ctx.translate(f.x,f.y);const hit=f.hit>0;if(f.slow>0){ctx.fillStyle='#bfe9ee44';ctx.beginPath();ctx.arc(0,0,FOE[f.k].r+8,0,7);ctx.fill()}
      ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(0,FOE[f.k].r*.7,FOE[f.k].r,FOE[f.k].r*.35,0,0,7);ctx.fill();
      if(f.k==='crab'||f.k==='pincher'){const s=f.k==='pincher'?2:1,col=hit?'#fff':f.k==='pincher'?SK.pinch:SK.crab,leg=Math.sin(tt*12+f.ph)*2;
        ctx.strokeStyle=col;ctx.lineWidth=2*s;for(const sd of[-1,1])for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(sd*8*s,(i-1)*3*s);ctx.lineTo(sd*15*s,(i-1)*4*s+5*s+(i%2?leg:-leg));ctx.stroke()}
        ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,12*s,8*s,0,0,7);ctx.fill();ctx.fillStyle='#ffffff33';ctx.beginPath();ctx.ellipse(-3*s,-3*s,6*s,3*s,0,0,7);ctx.fill();
        const open=f.chg>0?.6:.2+.15*Math.sin(tt*6+f.ph);for(const sd of[-1,1]){ctx.fillStyle=col;ctx.beginPath();ctx.arc(sd*15*s,-6*s,5*s,sd>0?-open:Math.PI+open,sd>0?Math.PI*1.5+open:Math.PI*1.5-open,sd<0);ctx.lineTo(sd*15*s,-6*s);ctx.fill()}
        ctx.fillStyle='#9aa7b4';ctx.fillRect(-3*s,-12*s,2*s,5*s);ctx.fillRect(1*s,-12*s,2*s,5*s);ctx.fillStyle=f.k==='pincher'?'#ffe48a':'#ff5a6e';ctx.beginPath();ctx.arc(-2*s,-12*s,1.8*s,0,7);ctx.arc(2*s,-12*s,1.8*s,0,7);ctx.fill()}
      else if(f.k==='nest'){const pul=1+.08*Math.sin(tt*4+f.ph);ctx.fillStyle=hit?'#fff':A.shade(SK.rock[2],.25);ctx.beginPath();ctx.ellipse(0,0,20*pul,15*pul,0,0,7);ctx.fill();ctx.fillStyle=SK.deco;for(let i=0;i<6;i++){const a=i/6*Math.PI*2;ctx.beginPath();ctx.arc(Math.cos(a)*14,Math.sin(a)*9-4,4,0,7);ctx.fill()}
        ctx.fillStyle='#0b0810';ctx.beginPath();ctx.ellipse(0,-2,8,5,0,0,7);ctx.fill();ctx.fillStyle=`rgba(255,90,110,${.5+.5*Math.sin(tt*6)})`;ctx.beginPath();ctx.arc(-3,-2,1.6,0,7);ctx.arc(3,-2,1.6,0,7);ctx.fill()}
      else if(f.k==='queen'){const pul=1+.1*Math.sin(tt*3+f.ph);const g=ctx.createRadialGradient(0,-4,2,0,-4,48);g.addColorStop(0,'#ff8fd866');g.addColorStop(1,'#ff8fd800');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-4,48,0,7);ctx.fill();
        ctx.strokeStyle=hit?'#fff':'#e46ab8';ctx.lineWidth=3;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(i*6,4);ctx.quadraticCurveTo(i*6+Math.sin(tt*6+i)*7,18,i*6,32);ctx.stroke()}
        ctx.fillStyle=hit?'#fff':'#ff8fd8dd';ctx.beginPath();ctx.ellipse(0,-2,26*pul,20/pul,0,Math.PI,0);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.moveTo(-12,-20);ctx.lineTo(-8,-32);ctx.lineTo(-3,-22);ctx.lineTo(0,-34);ctx.lineTo(3,-22);ctx.lineTo(8,-32);ctx.lineTo(12,-20);ctx.fill();
        ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-7,-8,2.5,0,7);ctx.arc(7,-8,2.5,0,7);ctx.fill()}
      else if(f.k==='turtle'){ctx.fillStyle=hit?'#fff':'#5d9a4a';if(!f.shell){ctx.beginPath();ctx.arc(f.face||0,-12,5,0,7);ctx.fill();for(const [x,y] of[[-10,-6],[10,-6],[-10,7],[10,7]]){ctx.beginPath();ctx.arc(x,y+Math.sin(tt*8+x)*1.5,4,0,7);ctx.fill()}}
        ctx.fillStyle=hit?'#fff':f.shell?'#3d5e2e':'#6b8f3a';ctx.beginPath();ctx.ellipse(0,0,13,11,0,0,7);ctx.fill();ctx.strokeStyle='#2c4420';ctx.lineWidth=1.5;for(let i=0;i<6;i++){const a=i/6*Math.PI*2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*12,Math.sin(a)*10);ctx.stroke()}ctx.beginPath();ctx.arc(0,0,5,0,7);ctx.stroke();
        if(f.shell){ctx.strokeStyle='#bfe9ee';ctx.globalAlpha=.6;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.stroke();ctx.globalAlpha=1}}
      else if(f.k==='jelly'){const pul=1+.12*Math.sin(tt*6+f.ph);const g=ctx.createRadialGradient(0,-2,1,0,-2,22);g.addColorStop(0,'#ff8fd855');g.addColorStop(1,'#ff8fd800');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-2,22,0,7);ctx.fill();
        ctx.strokeStyle=hit?'#fff':'#e46ab8';ctx.lineWidth=2;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*4,0);ctx.quadraticCurveTo(i*4+Math.sin(tt*8+i)*4,8,i*4,15);ctx.stroke()}
        ctx.fillStyle=hit?'#fff':'#ff8fd8cc';ctx.beginPath();ctx.ellipse(0,-2,11*pul,9/pul,0,Math.PI,0);ctx.fill();ctx.fillStyle='#fff9';ctx.beginPath();ctx.arc(-3,-6,2,0,7);ctx.fill();if(Math.random()<.2){ctx.strokeStyle='#ffe48a';ctx.beginPath();ctx.moveTo(-6,-4);ctx.lineTo(0,2);ctx.lineTo(6,-4);ctx.stroke()}}
      else if(f.k==='boss'){const pul=1+.07*Math.sin(tt*(f.phase===3?9:5)),guard=(f.pods||[]).some(p=>p.hp>0);
        ctx.strokeStyle=SK.weed[1];ctx.lineWidth=6;for(let i=0;i<8;i++){const a=i/8*Math.PI*2+Math.sin(tt+i)*.2;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(Math.cos(a+.4)*40,Math.sin(a+.4)*40,Math.cos(a)*62,Math.sin(a)*52);ctx.stroke()}
        if(guard){ctx.strokeStyle=`rgba(126,224,138,${.5+.3*Math.sin(tt*5)})`;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-4,44,0,7);ctx.stroke()}
        ctx.save();ctx.scale(pul,pul);ctx.fillStyle=hit?'#fff':f.phase===3?'#e8402c':'#c8384f';ctx.beginPath();ctx.moveTo(0,22);ctx.bezierCurveTo(-40,-2,-30,-36,0,-18);ctx.bezierCurveTo(30,-36,40,-2,0,22);ctx.fill();
        ctx.fillStyle='#ffffff33';ctx.beginPath();ctx.ellipse(-12,-14,8,5,-.5,0,7);ctx.fill();ctx.restore();
        ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-9,-4,3.5,0,7);ctx.arc(9,-4,3.5,0,7);ctx.fill();if(f.phase===3){ctx.strokeStyle='#14303a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-14,-12);ctx.lineTo(-5,-8);ctx.moveTo(14,-12);ctx.lineTo(5,-8);ctx.stroke()}}
      else if(f.k==='pod'){const pul=1+.1*Math.sin(tt*4+f.ph);ctx.strokeStyle=SK.weed[1];ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(0,18);ctx.stroke();ctx.fillStyle=hit?'#fff':SK.weed[0];ctx.beginPath();ctx.ellipse(0,0,12*pul,14*pul,0,0,7);ctx.fill();ctx.fillStyle='#ff8fb1';ctx.beginPath();ctx.arc(0,-2,4,0,7);ctx.fill()}
      else{const big=f.k==='boss',s=big?3:1,angry=big&&f.phase===3;ctx.fillStyle=hit?'#fff':angry?'#7a3b2a':big?SK.weed[1]:SK.weed[0];
        for(let i=0;i<(big?7:5);i++){const a=i/(big?7:5)*Math.PI*2+Math.sin(tt*(angry?5:2)+f.ph)*.25;ctx.beginPath();ctx.ellipse(Math.cos(a)*9*s,Math.sin(a)*9*s,7*s,4*s,a,0,7);ctx.fill()}
        ctx.fillStyle=angry?'#e8402c':big?'#a8432f':'#c46a8a';ctx.beginPath();ctx.arc(0,0,7*s*(1+(big?.05*Math.sin(tt*4):0)),0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(-3*s,-2*s,2*s,2*s);ctx.fillRect(1*s,-2*s,2*s,2*s);
        if(angry){ctx.strokeStyle='#14303a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-4*s,-4*s);ctx.lineTo(-1*s,-3*s);ctx.moveTo(4*s,-4*s);ctx.lineTo(1*s,-3*s);ctx.stroke()}}
      if(f.hp<f.max){const big=f.k==='boss'||f.k==='pincher'||f.k==='queen',w=big?120:26,y=-(FOE[f.k].r+14);ctx.fillStyle='#0008';ctx.fillRect(-w/2,y,w,big?6:4);ctx.fillStyle=f.k==='boss'?'#ff5a6e':'#7ee08a';ctx.fillRect(-w/2,y,w*f.hp/f.max,big?6:4);
        if(big){ctx.fillStyle='#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText((f.k==='boss'?SK.boss:f.k==='queen'?SK.queen:SK.mini).toUpperCase(),0,y-4)}}
      ctx.restore()}
    function cellsWindow(){const r0=endless?Math.max(0,Math.min(NR-6,room-2)):0,n=endless?6:NR;return{r0,n}}
    function drawCells(ctx,x0,y0,cw,ch,icons){const {r0,n}=cellsWindow(),cur=cellOf(me);
      for(let i=0;i<n;i++){const r=r0+i,y=y0+(n-1-i)*ch;for(let c=0;c<COLS;c++){const x=x0+c*cw,id=r*COLS+c,rock=rocks.some(o=>o.r===r&&o.c===c);
        ctx.fillStyle=rock?SK.rock[0]:id===cur?'#ffe48a':visited.has(id)?'#2a6f8f':'#ffffff22';ctx.fillRect(x+1,y+1,cw-2,ch-2);
        if(icons&&!rock&&(visited.has(id)||id===cur||cls==='scout')){ctx.font=`${Math.round(ch*.28)}px sans-serif`;ctx.textAlign='center';const ic=[];if(terms.some(t=>t.r===r&&colOf(t.x)===c))ic.push('❓');
          for(const it of items)if(!it.taken&&it.r===r&&colOf(it.x)===c){if(it.k==='key')ic.push(it.v==='gold'?'🗝️':'🔑');else if(it.k==='chest')ic.push('💰');else if(it.k==='switch')ic.push('⚙️');else if(it.k==='poster')ic.push('🔢');else if(it.k==='note')ic.push('📜');else if(it.k==='cell')ic.push('🔋');else if(it.k==='light')ic.push('💡')}
          if(darkC.has(id)&&!lit.has(id))ic.push('🌑');if(foes.some(f=>f.hp>0&&f.k==='queen'&&f.r===r&&colOf(f.x)===c))ic.push('👑');if(foes.some(f=>f.hp>0&&f.k==='nest'&&f.r===r&&colOf(f.x)===c))ic.push('🕳️');
          if(foes.some(f=>f.hp>0&&f.k==='boss'&&f.r===r&&colOf(f.x)===c))ic.push('🌿');if(foes.some(f=>f.hp>0&&f.k==='pincher'&&f.r===r&&colOf(f.x)===c))ic.push('🦀');
          ic.slice(0,3).forEach((s,j)=>ctx.fillText(s,x+cw/2+(j-(Math.min(3,ic.length)-1)/2)*ch*.32,y+ch*.62));if(id===cur){ctx.fillStyle='#0e2f3a';ctx.font=`800 ${Math.round(ch*.2)}px Nunito,sans-serif`;ctx.fillText('YOU',x+cw/2,y+ch*.25)}}}
        // gate marks
        const g=gates.find(g=>g.r===r&&!g.vert);if(g&&i<n-1&&!g.open){ctx.fillStyle=g.t==='key'?KEYC[g.key]:'#c8553d';ctx.fillRect(x0+cw+cw/2-ch*.15,y-2,ch*.3,4)}
        for(const gg of gates)if(gg.r===r&&gg.vert&&!gg.open){ctx.fillStyle=KEYC.gold;const gx2=x0+(colOf(gg.x+gg.w)===1?cw:2*cw);ctx.fillRect(gx2-2,y+ch/2-ch*.15,4,ch*.3)}}}
    function drawMini(ctx){const {n}=cellsWindow(),cw=12,ch=8,x=W-8-cw*COLS,y=36;ctx.fillStyle='#0e2f3acc';ctx.fillRect(x-3,y-3,cw*COLS+6,ch*n+6);drawCells(ctx,x,y,cw,ch,false);mapRect={x:x-3,y:y-3,w:cw*COLS+6,h:ch*n+6}}
    function drawUI(ctx,vh,tt){ctx.fillStyle='#0b2530ee';ctx.fillRect(0,36,W,vh-36);ctx.textAlign='center';
      if(ui.kind==='map'){const {n}=cellsWindow(),cw=96,ch=Math.min(70,(vh-140)/n),x=(W-cw*COLS)/2,y=70;ctx.fillStyle='#ffe48a';ctx.font='400 22px "Lilita One",sans-serif';ctx.fillText(endless?'Base map (floors near you)':'Base map',W/2,60);drawCells(ctx,x,y,cw,ch,true);
        ctx.fillStyle='#fff';ctx.font='800 12px Nunito,sans-serif';ctx.fillText('❓ terminal  🔑 key  ⚙️ switch  🔢 code  💰 treasure',W/2,y+ch*n+22);ctx.fillText('Tap or press Use to close',W/2,y+ch*n+42);return}
      if(ui.kind==='note'){const x=26,y=90,w=W-52;ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.roundRect(x,y,w,250,10);ctx.fill();ctx.fillStyle='#8a6a1d';ctx.font='400 20px "Lilita One",sans-serif';ctx.fillText(`📜 Note ${ui.i+1} of ${TXT.length}`,W/2,y+34);
        ctx.fillStyle='#33415c';ctx.font='700 15px Nunito,sans-serif';const words=TXT[ui.i].split(' ');let line='',ly=y+70;for(const wd of words){const t=line?line+' '+wd:wd;if(ctx.measureText(t).width>w-30){ctx.fillText(line,W/2,ly);ly+=22;line=wd}else line=t}ctx.fillText(line,W/2,ly);
        ctx.fillStyle='#ffe48a';ctx.font='800 12px Nunito,sans-serif';ctx.fillText(`Notes found: ${notes} of ${TXT.length} · Tap or press Use to close`,W/2,y+280);return}
      if(ui.kind!=='code'){tabRects=[{x:20,y:42,w:(W-50)/2,h:30},{x:30+(W-50)/2,y:42,w:(W-50)/2,h:30}];['Questions','Shop'].forEach((l,i)=>{const r=tabRects[i],on=(ui.kind==='shop')===!!i;ctx.fillStyle=on?'#7fd3c6':'#ffffff22';ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,10);ctx.fill();ctx.fillStyle=on?'#0e2f3a':'#fff';ctx.font='400 17px "Lilita One",sans-serif';ctx.fillText(l,r.x+r.w/2,r.y+21)})}
      if(ui.kind==='shop'){const rows=shopRows();rowRects=[];const y0=84,rh=42,nv=Math.max(3,Math.floor((vh-130)/rh));sel=A.clamp(sel,0,rows.length-1);if(sel<shopTop)shopTop=sel;if(sel>=shopTop+nv)shopTop=sel-nv+1;shopTop=A.clamp(shopTop,0,Math.max(0,rows.length-nv));
        if(shopTop>0){ctx.fillStyle='#ffffff88';ctx.fillText('▲ more',W/2,y0-2)}if(shopTop+nv<rows.length){ctx.fillStyle='#ffffff88';ctx.fillText('▼ more',W/2,y0+nv*rh+8)}
        rows.forEach((row,i)=>{if(i<shopTop||i>=shopTop+nv)return;
          if(row.kind==='up'||row.kind==='tool'){const y=y0+(i-shopTop)*rh,r={x:16,y,w:W-32,h:rh-5,i};rowRects.push(r);ctx.fillStyle=i===sel?'#2a6f8f':'#ffffff0c';ctx.beginPath();ctx.roundRect(r.x+(row.kind==='up'?18:0),r.y,r.w-(row.kind==='up'?18:0),r.h,9);ctx.fill();if(i===sel){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.stroke()}
            ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='800 12px Nunito,sans-serif';let nm,lvN=0,c;if(row.kind==='tool'){const tu=row.id==='turret';nm=tu?`🗼 Turret kit (you have ${me.kits})`:'🔦 Flashlight';c=cost(tu?25:15);ctx.fillText(nm,r.x+10,r.y+16);ctx.fillStyle='#bfe9ee';ctx.font='700 10px Nunito,sans-serif';ctx.fillText(tu?'Build with Use: blasts monsters near it for a minute':'See much further in dark rooms',r.x+10,r.y+30)}
            else{lvN=(row.of==='bl'?me.blv:me.glv)[row.id]||0;nm=(row.of==='bl'?BL[row.id].name:GD[row.id].name);c=upCost(lvN);ctx.fillText(`⬆ Upgrade ${nm}`,r.x+28,r.y+16);ctx.fillStyle='#bfe9ee';ctx.font='700 10px Nunito,sans-serif';ctx.fillText('Level '+(lvN+1)+' of 4 '+'★'.repeat(lvN+1)+'☆'.repeat(3-lvN),r.x+28,r.y+30)}
            ctx.textAlign='right';ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle=lvN>=3?'#7ee08a':me.energy>=c?'#ffe48a':'#ff8fb1';ctx.fillText(lvN>=3?'MAX':c+'⚡',r.x+r.w-10,r.y+22);return}
          const D=row.kind==='bl'?BL[row.id]:GD[row.id],own=row.kind==='bl'?me.own[row.id]:me.gown[row.id],eq=row.kind==='bl'?me.bl===row.id:me.gd===row.id,y=y0+(i-shopTop)*rh,r={x:16,y,w:W-32,h:rh-5,i};rowRects.push(r);
          ctx.fillStyle=i===sel?'#2a6f8f':'#ffffff14';ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,9);ctx.fill();if(i===sel){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.stroke()}
          ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='800 13px Nunito,sans-serif';ctx.fillText((row.kind==='gd'?GD[row.id].icon+' ':'🔫 ')+D.name,r.x+10,r.y+17);ctx.fillStyle='#bfe9ee';ctx.font='700 10px Nunito,sans-serif';ctx.fillText(D.desc+(row.kind==='bl'?` · ${D.e}⚡/shot`:` · recharge ${D.cd}s`),r.x+10,r.y+31);
          ctx.textAlign='right';ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle=eq?'#7ee08a':own?'#fff':me.energy>=cost(D.cost)?'#ffe48a':'#ff8fb1';ctx.fillText(eq?'Equipped':own?'Equip':cost(D.cost)+'⚡',r.x+r.w-10,r.y+24)});
        ctx.textAlign='center';ctx.fillStyle='#ffe48a';ctx.font='800 12px Nunito,sans-serif';ctx.font="800 11px Nunito,sans-serif";ctx.fillText(`⚡ ${me.energy} · ▲▼ pick · ▶ buy or equip · Blast: questions`,W/2,vh-16);return}
      ctx.fillStyle='#7fd3c6';ctx.font='400 16px "Lilita One",sans-serif';const e=EA*(rush>0?2:1);
      ctx.fillText(ui.kind==='code'?'Door code: pick the right symbols':`+${e} energy per right answer${rush>0?' (RUSH!)':''}  ·  🔥 ${streak}/5`,W/2,ui.kind==='code'?60:94);
      if(typeOnly&&ui.kind==='quiz'&&!quiz.noType){rects=null;A.drawQuizTypeOnly(ctx,quiz,20,104,W-40,fb)}else{rects=A.drawQuiz(ctx,quiz,20,ui.kind==='code'?76:104,W-40,Math.min(300,vh-190),fb);if(!fb&&ui.kind!=='code')A.drawQuizType(ctx,quiz,20,104+Math.min(300,vh-190)+12,W-40)}ctx.fillStyle='#ffe48a';ctx.font='800 13px Nunito,sans-serif';ctx.fillText(ui.kind==='code'?'Use (X) to close':`Team ⚡ ${me.energy}   Blast: shop · Use (X): close`,W/2,vh-16)}
    function spawn(k,x,y,f){if(solid(x,y,14)||cellOf({x,y})!==cellOf(f)){x=f.x;y=f.y+30}const n=mkFoe(k,x,y,f.r);foes.push(n);return n}
    function stepWorld(dt,live){
      // healing stations recharge
      for(const h of heals)h.cd=Math.max(0,h.cd-dt);
      // laser traps: on for 1.4 s, off for 1.6 s
      for(const L of lasers){L.on=((time+L.ph)%3)<1.4;if(!L.on||me.down>0||safe(me.x,me.y))continue;if(me.x>L.x&&me.x<L.x+L.w&&Math.abs(me.y-L.y)<10&&(me.lz||0)<=time){me.lz=time+.8;hurt(me,15);A.puff(parts,me.x,me.y,8,'#ff5a6e',120);say('Ouch! Wait for the laser to switch off.')}}
      // pressure plates: a friend holds the plate while you go through
      for(const g of gates){if(g.t!=='plate'||g.done)continue;const pl=items.find(i=>i.k==='plate'&&i.r===g.r);if(!pl)continue;
        const on=[me,...pals].filter(o=>o.down<=0&&Math.hypot(o.x-pl.x,o.y-pl.y)<22);
        if(on.includes(me)&&!pals.some(p=>p.hold===pl)){const p=pals.filter(p=>p.down<=0).sort((a,b)=>Math.hypot(a.x-pl.x,a.y-pl.y)-Math.hypot(b.x-pl.x,b.y-pl.y))[0];if(p){p.hold=pl;say(`${p.name} will hold the plate. Go through the door!`)}}
        const inGate=me.x+10>g.x&&me.x-10<g.x+g.w&&me.y+10>g.y&&me.y-10<g.y+g.h;if(on.length)g.open=true;else if(!inGate&&g.open){g.open=false}
        if(floorOf(me.y)>g.r&&g.open){g.done=true;for(const p of pals)if(p.hold===pl)p.hold=null;saveRun()}}
      for(const p of pals)if(p.hold&&p.down>0)p.hold=null;
      // elevator: 3 waves of monsters, then the door opens
      for(const g of gates){if(g.t!=='lift'||!g.lift||g.open)continue;const L=g.lift;L.t+=dt;if(Math.random()<dt*3)shake=Math.max(shake,.06);
        if(L.wave<3&&L.t>=L.wave*8){const n=3+L.wave,ks=['crab','jelly','crab','turtle','weed'];L.kids=(L.kids||[]).filter(x=>x.hp>0);for(let i=0;i<n;i++){let x,y,tries=0;do{x=A.rnd(RW+40,2*RW-40);y=roomTop(g.r)+A.rnd(40,RH-60);tries++}while(tries<20&&(solid(x,y,14)||safe(x,y)||Math.hypot(x-me.x,y-me.y)<90));const f=mkFoe(ks[(i+L.wave)%ks.length],x,y,g.r);foes.push(f);L.kids.push(f)}L.wave++;say(`Elevator wave ${L.wave} of 3!`);sfx('alarm')}
        if(L.wave>=3&&L.t>=24&&!L.kids.some(x=>x.hp>0)){g.open=true;g.lift=null;boom(g.x+g.w/2,g.y,'#ffc93c',true);sfx('door');saveRun();say('The elevator is here! Go up!')}}
      // weeds grow back in cleared rooms if you take a long time
      if(live&&!endless&&regN<6&&time>regT){regT=time+45;const fr=floorOf(me.y),cands=[];for(let r=0;r<fr;r++)if(visited.has(r*COLS+1)&&!foes.some(f=>f.hp>0&&f.r===r&&colOf(f.x)===1))cands.push(r);
        if(cands.length){const r=cands[Math.floor(Math.random()*cands.length)];regN++;for(const k2 of['weed','weed','crab']){let x,y,tr=0;do{x=A.rnd(RW+40,2*RW-40);y=roomTop(r)+A.rnd(50,RH-60);tr++}while(tr<20&&(solid(x,y,14)||safe(x,y)));foes.push(mkFoe(k2,x,y,r))}say(`Weeds are growing back in ${endless?'floor':'room'} ${r+1}!`)}}
      // searchlights: get spotted and the alarm calls monsters
      alarmCd=Math.max(0,alarmCd-dt);for(const L of lights){L.a+=L.sp*dt;const ang=Math.PI/2+Math.sin(L.a)*.9;L.ang=ang;
        if(alarmCd>0||me.down>0||floorOf(me.y)!==L.r||colOf(me.x)!==L.c||safe(me.x,me.y))continue;const d=Math.hypot(me.x-L.x,me.y-L.y),da=Math.atan2(me.y-L.y,me.x-L.x)-ang;
        if(d<330&&Math.abs(Math.atan2(Math.sin(da),Math.cos(da)))<.2){alarmCd=8;L.hit=1.5;sfx('alarm');shake=.25;for(let i=0;i<2;i++){let x,y,tr=0;do{x=me.x+A.rnd(-120,120);y=me.y+A.rnd(-120,120);tr++}while(tr<20&&(solid(x,y,14)||colOf(x)!==L.c||floorOf(y)!==L.r||safe(x,y)));foes.push(mkFoe(i?'jelly':'crab',x,y,L.r))}say('Spotted! The alarm calls monsters!')}}
      for(const L of lights)L.hit=Math.max(0,(L.hit||0)-dt);
      // turrets you built
      turrets=turrets.filter(u=>(u.t-=dt)>0);for(const u of turrets){u.cd-=dt;if(u.cd<=0){const f=nearest(u,260);if(f&&cellOf(f)===cellOf(u)){fire(u,f,BL.basic,2.5);u.cd=.6}else u.cd=.25}}
      // vines hurt and slow
      vines=vines.filter(v=>(v.t-=dt)>0);
      for(const o of [me,...pals]){o.inVine=o.down<=0&&vines.some(v=>Math.hypot(v.x-o.x,v.y-o.y)<26);if(o.inVine){o.vineT+=dt;if(o.vineT>.5){o.vineT=0;hurt(o,3)}}}
      // friends
      pals.forEach((p,i)=>{if(p.down>0){p.down-=dt;if(me.down<=0&&Math.hypot(me.x-p.x,me.y-p.y)<32){p.rev+=dt*(cls==='medic'?2:1);if(p.rev>=2){p.down=0;p.rev=0;p.hp=p.max*.6;ST.You.rev++;say(`You revived ${p.name}!`);sfx('level')}}else p.rev=Math.max(0,p.rev-dt*.5);if(p.down<=0&&p.hp<=0)p.hp=p.max;return}p.hit=Math.max(0,(p.hit||0)-dt);
        if(cls==='medic'&&Math.hypot(me.x-p.x,me.y-p.y)<90)p.hp=Math.min(p.max,p.hp+5*dt);
        if(p.skill==='heal'&&me.down<=0&&Math.hypot(me.x-p.x,me.y-p.y)<90&&me.hp<me.max){me.hp=Math.min(me.max,me.hp+3*dt);if(Math.random()<dt*4)A.puff(parts,me.x,me.y-14,1,'#7ee08a',30)}
        if(p.skill==='shield'){p.skT-=dt;if(p.skT<=0&&foes.some(f=>f.hp>0&&cellOf(f)===cellOf(me)&&Math.hypot(f.x-me.x,f.y-me.y)<220)){p.skT=14;me.shield=Math.max(me.shield,2.5);pop(p.name+' shields you!','#bfe9ee')}}
        const tx=p.hold?p.hold.x:me.down>0?me.x:me.x+(i?34:-34),ty=p.hold?p.hold.y:me.down>0?me.y:me.y+30,d=Math.hypot(tx-p.x,ty-p.y);if(d>(p.hold?2:8)){const sp=Math.min(170,d*3)*(p.inVine?.5:1);move(p,(tx-p.x)/d*sp*dt,(ty-p.y)/d*sp*dt,9)}if(!p.hold&&(d>260||cellOf(p)!==cellOf(me)&&d>120)){p.x=me.x+(i?16:-16);p.y=me.y+12}
        p.cd-=dt;if(p.cd<=0){const t=nearest(p,240);if(t){fire(p,t,BL.basic,1);p.cd=(p.skill==='fast'?.45:.9)+Math.random()*.3}else p.cd=.3}});
      // monsters
      for(const f of foes){if(f.hp<=0)continue;f.hit=Math.max(0,f.hit-dt);if(Math.abs(f.y-me.y)>RH*1.3)continue;f.slow=Math.max(0,f.slow-dt);const sm=f.slow>0?.3:1,cf=cellOf(f);
        const tgts=[me,...pals].filter(o=>o.down<=0&&cellOf(o)===cf);let t=null,td=1e9;for(const o of tgts){const d=Math.hypot(o.x-f.x,o.y-f.y);if(d<td){td=d;t=o}}
        if(f.k==='turtle'){f.shT-=dt;if(f.shT<=0){f.shell=!f.shell;f.shT=f.shell?2:2.6}}
        if(!t)continue;const a=Math.atan2(t.y-f.y,t.x-f.x);
        const chase=sp=>{if(!safe(f.x+Math.cos(a)*24,f.y+Math.sin(a)*24))move(f,Math.cos(a)*sp*sm*dt,Math.sin(a)*sp*sm*dt,FOE[f.k].r-2)};
        const melee=(n,cd)=>{if(td<FOE[f.k].r+12){f.cd-=dt*sm;if(f.cd<=0){hurt(t,n);f.cd=cd*CDM}}};
        if(f.k==='nest'){f.spT=(f.spT??2.5)-dt*sm;f.kids=(f.kids||[]).filter(x=>x.hp>0);if(f.spT<=0){f.spT=6*CDM;if(f.kids.length<3){f.kids.push(spawn((f.n=(f.n||0)+1)%2?'crab':'jelly',f.x+A.rnd(-30,30),f.y+28,f));A.puff(parts,f.x,f.y,8,SK.deco,80)}}}
        else if(f.k==='queen'){chase(FOE.queen.sp);melee(FOE.queen.dmg,1);f.kids=(f.kids||[]).filter(x=>x.hp>0);f.spT=(f.spT??2)-dt*sm;if(f.spT<=0){f.spT=3*CDM;if(f.kids.length<4)f.kids.push(spawn('jelly',f.x+A.rnd(-40,40),f.y+30,f))}
          f.zT=(f.zT??1.5)-dt*sm;if(f.zT<=0){f.zT=2.2*CDM;for(let i=0;i<6;i++){const aa=i/6*Math.PI*2+time;spores.push({dmg:FOE.queen.shot,x:f.x,y:f.y,vx:Math.cos(aa)*130,vy:Math.sin(aa)*130,t:0,zap:1})}}}
        else if(f.k==='crab'){chase(FOE.crab.sp);melee(FOE.crab.dmg,.9)}
        else if(f.k==='turtle'){f.face=Math.cos(a)*6;if(!f.shell)chase(FOE.turtle.sp);melee(FOE.turtle.dmg,1)}
        else if(f.k==='jelly'){const aa=a+Math.sin(time*4+f.ph)*.8;if(!safe(f.x+Math.cos(aa)*20,f.y+Math.sin(aa)*20))move(f,Math.cos(aa)*FOE.jelly.sp*sm*dt,Math.sin(aa)*FOE.jelly.sp*sm*dt,9);melee(FOE.jelly.dmg,.8)}
        else if(f.k==='pincher'){if(f.chg>0){f.chg-=dt;move(f,f.cv.x*dt*sm,f.cv.y*dt*sm,20)}else{chase(FOE.pincher.sp);f.cd2=(f.cd2??3)-dt*sm;if(f.cd2<=0&&td<260){f.chg=.6;f.cv={x:Math.cos(a)*270,y:Math.sin(a)*270};f.cd2=4*CDM;say(`The ${SK.mini} charges!`)}}
          melee(FOE.pincher.dmg,.7);if(!f.spawned&&f.hp<f.max*CALL.at){f.spawned=1;for(let i=0;i<CALL.n;i++)spawn('crab',f.x+(i%2?40:-40),f.y,f);say(`The ${SK.mini} calls for help!`)}}
        else if(f.k==='weed'){f.cd-=dt*sm;if(f.cd<=0&&td<320&&!blocked(f,t)){spores.push({dmg:FOE.weed.shot,x:f.x,y:f.y,vx:Math.cos(a)*150,vy:Math.sin(a)*150,t:0});f.cd=(1.8+Math.random())*CDM}}
        else if(f.k==='pod'){f.cd-=dt*sm;if(f.cd<=0&&td<300&&!blocked(f,t)){spores.push({dmg:FOE.pod.shot,x:f.x,y:f.y,vx:Math.cos(a)*140,vy:Math.sin(a)*140,t:0});f.cd=(2.4+Math.random())*CDM}}
        else if(f.k==='boss'){const ph=f.hp>f.max*PHASE[0]?1:f.hp>f.max*PHASE[1]?2:3;
          const grow=()=>{f.pods=Array.from({length:PODS},(_,i)=>{const aa=i/PODS*Math.PI*2+Math.PI/2;return spawn('pod',f.x+Math.cos(aa)*95,f.y+Math.sin(aa)*80,f)});rings.push({x:f.x,y:f.y,t:0,R:110,col:'#7ee08a'})};
          if(!f.pods){grow();say(`The ${SK.boss}! Blast its ${PODS} vine pods first!`);sfx('alarm')}
          if(ph!==f.phase){f.phase=ph;shake=.5;sfx('alarm');if(ph===2){say(`The ${SK.boss} regrows its pods!`);grow()}else say(`The ${SK.boss} breaks free and comes for you!`)}
          if(ph===3)chase(34);
          f.cd-=dt*sm;if(f.cd<=0&&td<380){const n=ph===3?12:8;for(let i=0;i<n;i++){const aa=i/n*Math.PI*2+f.ph;spores.push({dmg:FOE.boss.shot,x:f.x,y:f.y,vx:Math.cos(aa)*(ph===3?140:120),vy:Math.sin(aa)*(ph===3?140:120),t:0,big:1})}f.ph+=.3;f.cd=(ph===3?1.1:1.8)*CDM}
          if(ph>=2){f.vcd=(f.vcd??2)-dt*sm;if(f.vcd<=0){f.vcd=ph===3?2.5:3.5;vines.push({x:t.x+A.rnd(-20,20),y:t.y+A.rnd(-20,20),t:6});if(foes.filter(x=>x.k==='weed'&&x.hp>0&&x.r===f.r).length<2&&Math.random()<.3)spawn('weed',A.rnd(RW+60,2*RW-60),f.y+A.rnd(40,140),f)}}
          if(ph===3){f.acd=(f.acd??2)-dt*sm;if(f.acd<=0){f.acd=2*CDM;for(const d of[-.2,0,.2])spores.push({dmg:FOE.boss.shot,x:f.x,y:f.y,vx:Math.cos(a+d)*200,vy:Math.sin(a+d)*200,t:0,big:1})}}}}
      for(const s of spores){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(solid(s.x,s.y,2)||safe(s.x,s.y)){s.dead=1;continue}
        for(const o of [me,...pals]){if(o.down<=0&&Math.hypot(o.x-s.x,o.y-10-s.y)<14){s.dead=1;if(o===me&&me.shield>0){A.puff(parts,s.x,s.y,4,'#bfe9ee',60);break}hurt(o,s.dmg);break}}}
      spores=spores.filter(s=>!s.dead&&s.t<4);
      const dmgFoe=(f,n,own)=>{if(f.k==='turtle'&&f.shell){A.puff(parts,f.x,f.y,3,'#bfe9ee',60);return false}
        if(f.k==='boss'&&(f.pods||[]).some(p=>p.hp>0)){A.puff(parts,f.x,f.y,3,'#7ee08a',60);if(time-(f.podMsg||-9)>3){f.podMsg=time;say('Blast the vine pods first! They protect the heart.')}return false}
        f.hp-=n;f.hit=.12;if(own&&ST[own])ST[own].dmg+=n;
        if(f.hp<=0){boom(f.x,f.y,f.k==='crab'||f.k==='pincher'?SK.crab:f.k==='jelly'?'#ff8fd8':SK.weed[0],f.k==='boss'||f.k==='pincher'||f.k==='queen'||f.k==='nest');if(Math.random()<.35&&f.k!=='boss')items.push({k:'orb',x:f.x,y:f.y,v:2,r:f.r,taken:false});if(['nest','queen','pincher'].includes(f.k)||f.k!=='boss'&&f.k!=='pod'&&Math.random()<.06)items.push({k:'part',x:f.x+8,y:f.y+8,r:f.r,taken:false});
          if(f.k==='boss'){say(`The ${SK.boss} is beaten! Get to the ${SK.veh}!`);vines=[]}else if(f.k==='pincher')say(`You beat the ${SK.mini}!`);else if(f.k==='queen')say(`You beat the ${SK.queen}!`);else if(f.k==='nest')say('Nest destroyed!')}return true};
      // your pet comes along and bites monsters
      const pet=env.look&&env.look.pet;if(pet&&pet!=='none'&&me.down<=0){petCd-=dt;if(petCd<=0){const f=nearest(me,130);if(f){petCd=1.4;bite={x1:me.x,y1:me.y,x2:f.x,y2:f.y,t:.25};dmgFoe(f,1.5+.3*(A.petLv?A.petLv():1),'You');sfx('stomp')}else petCd=.3}}if(bite&&(bite.t-=dt)<=0)bite=null;
      for(const s of shots){s.t+=dt;
        if(s.lob){const p=Math.min(1,s.t/s.T);s.x=s.sx+(s.tx-s.sx)*p;s.y=s.sy+(s.ty-s.sy)*p;if(p>=1){s.dead=1;boom(s.x,s.y,'#ff8fb1',false);rings.push({x:s.x,y:s.y,t:0,R:s.splash,col:'#ff8fb1'});for(const f of foes)if(f.hp>0&&Math.hypot(f.x-s.x,f.y-s.y)<s.splash+FOE[f.k].r)dmgFoe(f,s.dmg,s.own)}continue}
        s.x+=s.vx*dt;s.y+=s.vy*dt;if(solid(s.x,s.y,2)){s.dead=1;continue}
        for(const f of foes){if(f.hp<=0||Math.abs(f.y-s.y)>40)continue;if(s.hitSet&&s.hitSet.has(f))continue;if(Math.hypot(f.x-s.x,f.y-s.y)<FOE[f.k].r+3){const ok=dmgFoe(f,s.dmg,s.own);if(s.pierce&&ok){s.hitSet.add(f);continue}s.dead=1;break}}}
      shots=shots.filter(s=>!s.dead&&(s.lob||s.t<s.life));
      for(const o of [me,...pals])if(o.hit>0)o.hit-=dt;
      if(live&&!endless&&!foes.some(f=>f.k==='boss'&&f.hp>0)&&me.y<roomTop(NR-1)+90&&colOf(me.x)===1&&me.down<=0)finish()}
  }
});
})();
