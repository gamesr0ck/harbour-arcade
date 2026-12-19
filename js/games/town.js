// Seaside Town: a side-view walk-around adventure. Walk left and right through the town, beach, forest and cave, go through doors with Up,
// talk to villagers and carry items between them to light the lighthouse for the festival.
(()=>{
const A=Arcade,W=A.W,G=1700,S=A.S;
// areas: w = width; doors {x,to,toX,label,lock}; npcs {id,x}; plats {x,y,w} (y = height above ground); pits {x,w}; edges {left,right} = neighbour area
const AREAS={
  town:{name:'Town street',w:1200,sky:['#7fc8e8','#f6e2b0'],ground:'#c9a27a',edges:{left:'beach',right:'forest'},
    doors:[{x:260,to:'bakery',label:'Bakery',col:'#f2a07a',roof:'#c8553d'},{x:560,to:'shop',label:'Shop',col:'#9ad0f0',roof:'#33415c'},{x:1000,to:'house',label:'Your house',col:'#ffc93c',roof:'#6b4a36'}],
    npcs:[{id:'mayor',x:760}],plats:[{x:400,y:60,w:70},{x:470,y:110,w:60},{x:1110,y:56,w:44,wall:1}],coins:[[150,0],[400,90],[490,140],[700,0],[900,0],[1100,0]]},
  beach:{name:'Sandy beach',w:1100,sky:['#7fc8e8','#cfeaf5'],ground:'#ecd59c',sea:1,edges:{left:'docks',right:'town'},
    doors:[{x:140,to:'light',label:'Lighthouse',col:'#f4f1e8',roof:'#c8553d',tower:1}],npcs:[{id:'fisher',x:640,y:30}],plats:[{x:560,y:30,w:260,pier:1},{x:220,y:50,w:40,wall:1,rock:1}],
    crabs:[[350],[850],[950]],coins:[[300,0],[480,0],[600,60],[760,60],[900,0],[1000,0]]},
  forest:{name:'Whispering woods',w:1300,sky:['#9cd3b0','#e8f3d8'],ground:'#7bb661',trees:1,edges:{left:'town',right:'hills'},
    doors:[{x:480,y:90,to:'mill',label:'Old mill',col:'#c7a26a',roof:'#8a6247',mill:1},{x:1220,to:'cave',label:'Cave gate',lock:'key',col:'#6b6070',cave:1}],
    pits:[{x:300,w:64,water:1},{x:1120,w:60,water:1}],plats:[{x:420,y:90,w:120,hill:1},{x:370,y:45,w:40},{x:700,y:50,w:80},{x:810,y:100,w:80},{x:920,y:150,w:80},{x:1030,y:90,w:70}],coins:[[200,0],[480,90],[740,80],[850,130],[960,180],[1060,120]]},
  cave:{name:'Glow cave',w:1400,sky:['#1a1420','#3a2a36'],ground:'#4a3a46',dark:1,
    doors:[{x:70,to:'forest',toX:1220,label:'Way out',col:'#4a3a46',exit:1}],pits:[{x:330,w:70},{x:610,w:90},{x:900,w:80},{x:1130,w:70}],
    plats:[{x:600,y:70,w:110},{x:890,y:90,w:100},{x:1210,y:60,w:40,wall:1,rock:1}],bats:[[480,120],[760,140],[1040,110]],coins:[[250,0],[455,0],[650,100],[940,120],[1050,0],[1250,0]],crystal:1310},
  docks:{name:'Harbour docks',w:1400,sky:['#8fb8d8','#dfeef5'],ground:'#8a6247',sea:1,planks:1,edges:{right:'beach'},
    pits:[{x:260,w:70,water:1},{x:520,w:80,water:1},{x:760,w:60,water:1},{x:980,w:90,water:1}],
    plats:[{x:640,y:44,w:50,wall:1},{x:880,y:60,w:44,wall:1},{x:1100,y:40,w:40,wall:1}],
    birds:[[400,150],[700,170],[1050,150]],npcs:[{id:'captain',x:1300,y:0}],doors:[{x:1380,to:'jbeach',toX:160,label:'Sail to Jungle Isle',need:13,col:'#8a6247',boat:1}],coins:[[150,0],[295,90],[560,110],[630,100],[900,100],[1200,0]],ship:1300},
  hills:{name:'Rocky hills',w:1500,sky:['#a8c8e8','#e8e0d0'],ground:'#9a8a72',edges:{left:'forest',right:'peak'},
    plats:[{x:200,y:50,w:130,hill:1},{x:330,y:100,w:130,hill:1},{x:460,y:150,w:130,hill:1},{x:640,y:110,w:120,hill:1},{x:760,y:60,w:120,hill:1},{x:950,y:60,w:110,hill:1},{x:1060,y:120,w:110,hill:1},{x:1170,y:170,w:110,hill:1},{x:1280,y:70,w:120,hill:1}],
    pits:[{x:590,w:50},{x:890,w:50}],rolls:1,coins:[[260,80],[400,130],[525,180],[700,140],[1000,90],[1115,150],[1225,200],[1340,100]]},
  peak:{name:'Snowy peak',w:1000,sky:['#c8d8f0','#f4f8fb'],ground:'#e8f1f6',snow:1,edges:{left:'hills'},doors:[{x:110,to:'tower',toX:110,label:'Sky tower',need:19,col:'#d8dde2',roof:'#5b7fd1',skytower:1}],
    plats:[{x:190,y:50,w:90},{x:300,y:100,w:90},{x:410,y:150,w:90},{x:540,y:110,w:80},{x:650,y:170,w:90},{x:770,y:230,w:110}],
    npcs:[{id:'parrot',x:830,y:230}],coins:[[235,80],[345,130],[455,180],[580,140],[695,200]]},
  jbeach:{name:'Jungle Isle beach',w:1200,sky:['#6fc6d8','#f2f0c8'],ground:'#f2dcae',sea:1,edges:{right:'jungle'},
    doors:[{x:90,to:'docks',toX:1300,label:'Sail home',col:'#8a6247',boat:1}],plats:[{x:300,y:40,w:44,wall:1,rock:1},{x:520,y:60,w:70},{x:640,y:120,w:70},{x:760,y:180,w:80},{x:950,y:50,w:40,wall:1,rock:1}],
    crabs:[[450],[880],[1100]],items:[{id:'idol1',x:800,y:180,name:'Golden idol',stage:15}],coins:[[200,0],[555,90],[675,150],[400,0],[1050,0],[1150,0]]},
  jungle:{name:'Deep jungle',w:1700,sky:['#5e9a6a','#c8e0a8'],ground:'#5d8a3e',trees:1,jungle:1,edges:{left:'jbeach'},
    doors:[{x:1620,to:'temple',toX:60,label:'Old temple',col:'#9a8a62',temple:1}],npcs:[{id:'koa',x:560}],
    pits:[{x:260,w:70,water:1},{x:900,w:160,water:1},{x:1300,w:70,water:1}],plats:[{x:920,y:50,w:60,mx:40,ms:1.4},{x:1180,y:60,w:44,wall:1},{x:1430,y:70,w:100,hill:1}],
    birds:[[750,140],[1200,160]],items:[{id:'idol2',x:1480,y:70,name:'Golden idol',stage:15}],coins:[[150,0],[295,90],[450,0],[700,0],[960,100],[1250,0],[1550,0]]},
  temple:{name:'Old temple',w:1700,sky:['#2a2418','#4a3e2a'],ground:'#6b5d42',dark:1,temple:1,rolls:1,
    doors:[{x:60,to:'jungle',toX:1620,label:'Way out',col:'#4a3e2a',exit:1}],
    pits:[{x:300,w:90},{x:620,w:200},{x:1000,w:90},{x:1250,w:220}],plats:[{x:640,y:50,w:60,mx:50,ms:1.2},{x:1270,y:60,w:60,mx:70,ms:1},{x:1500,y:60,w:70},{x:1590,y:120,w:90}],
    bats:[[480,120],[900,130],[1150,120]],items:[{id:'idol3',x:500,y:0,name:'Golden idol',stage:15},{id:'flower',x:1640,y:120,name:'Fire Flower',stage:17}],coins:[[200,0],[345,100],[700,110],[1045,100],[1360,120],[1530,90]]},
  tower:{name:'Sky tower',w:1500,sky:['#4a6aa8','#c8d8f0'],ground:'#d8dde2',clouds:1,rolls:0,
    doors:[{x:60,to:'peak',toX:140,label:'Back down',col:'#9aa7b4',exit:1},{x:1465,to:'peak',toX:140,label:'Slide down',col:'#9aa7b4',exit:1}],pits:[{x:220,w:1180}],
    plats:[{x:240,y:40,w:80},{x:370,y:90,w:70,mx:40,ms:1.3},{x:520,y:140,w:70},{x:650,y:100,w:60,mx:50,ms:1.1},{x:800,y:150,w:70},{x:930,y:200,w:60,mx:40,ms:1.5},{x:1060,y:150,w:70},{x:1200,y:100,w:70,mx:50,ms:1.2},{x:1330,y:60,w:70}],
    birds:[[560,230],[900,260],[1250,220]],items:[{id:'bell',x:1420,y:0,name:'Wind Bell',stage:19}],coins:[[280,70],[555,170],[835,180],[965,230],[1095,180],[1365,90]]},
  bakery:{name:'Bakery',w:W,inside:'#f6e2b0',wall:'#e8b98a',parent:'town',doorX:260,npcs:[{id:'baker',x:240}]},
  shop:{name:'Shop',w:W,inside:'#dfeef5',wall:'#9ad0f0',parent:'town',doorX:560,npcs:[{id:'granny',x:240}]},
  house:{name:'Your house',w:W,inside:'#fff3d6',wall:'#ffc93c',parent:'town',doorX:1000,coins:[[250,0],[300,0]]},
  mill:{name:'Old mill',w:W,inside:'#e9d8b8',wall:'#c7a26a',parent:'forest',doorX:480,flour:250},
  light:{name:'Lighthouse',w:W,inside:'#f4f1e8',wall:'#c8553d',parent:'beach',doorX:140,npcs:[{id:'keeper',x:250}]}};
const NPC={mayor:{name:'Mayor Mo',look:{body:'#4a4f73',hat:'tophat',face:'stache'}},baker:{name:'Baker Bea',look:{body:'#f4f1e8',hat:'chef'}},
  fisher:{name:'Fisher Fin',look:{body:'#2f5fa8',hat:'captain',face:'beard'}},granny:{name:'Granny Kelp',look:{body:'#c46a8a',hat:'flower',face:'glasses'}},keeper:{name:'Keeper Lu',look:{body:'#7b9e62',hat:'lamp'}},captain:{name:'Captain Gale',look:{body:'#14303a',hat:'pirate',face:'patch'}},parrot:{name:'Pepper the parrot',bird:1},koa:{name:'Chief Koa',look:{body:'#c8553d',hat:'flowercrown',face:'warpaint'}}};
const GOALS=['Talk to Mayor Mo in the middle of town','Visit Baker Bea in the bakery','Get a bag of flour from the old mill in the woods','Bring the flour to Baker Bea','Bring the bread to Fisher Fin on the beach pier','Open the cave gate at the end of the woods','Find the glow crystal at the far end of the cave','Bring the crystal to Keeper Lu in the lighthouse','Buy a rope from Granny Kelp in the town shop (10 coins)','Take the rope to Captain Gale at the far end of the docks (left of the beach)','Find Pepper the parrot on the snowy peak (right of the woods, over the hills)','Bring the compass back to Captain Gale at the docks','Tell Mayor Mo the ship is safe',
  'Sail to Jungle Isle on Captain Gale\'s ship (end of the docks)','Find Chief Koa in the deep jungle','Find 3 golden idols on Jungle Isle','Bring the 3 golden idols to Chief Koa','Find the Fire Flower at the end of the old temple','Sail home and give the Fire Flower to Mayor Mo',
  'Climb the Sky tower on the snowy peak and get the Wind Bell','Ring the Wind Bell: give it to Keeper Lu in the lighthouse','The big festival!'];const END=21;
A.register({
  id:'town',name:'Seaside Town',tag:'Walk around a seaside town, help the villagers and light the lighthouse!',
  blurb:'A side-view adventure. Walk through the town, the beach, the woods and a glowing cave, and go in and out of houses. Talk to the villagers and carry things between them: flour, bread, an old key and a glow crystal. Light the lighthouse in time for the festival! Grab coins along the way and watch out for crabs and bats.',
  how:['Walk with Left and Right, jump with Space or Jump','Up goes through a door and talks to people','The goal at the top says what to do next','Walk off the edge of the screen to go to the next place'],
  pad:['left','right','up','jump'],jumpLabel:'Jump',topdown:true,opts:[{key:'townSave',label:'Your adventure',items:['Continue','New game (starts over)']}],fmt:s=>s+(s===1?' coin':' coins'),
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7fc8e8');g.addColorStop(1,'#f6e2b0');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#c9a27a';c.fillRect(0,h-14,w,14);
    for(const [x,col,roof] of [[8,'#f2a07a','#c8553d'],[44,'#9ad0f0','#33415c'],[80,'#ffc93c','#6b4a36']]){c.fillStyle=col;c.fillRect(x,h-44,30,30);c.fillStyle=roof;c.beginPath();c.moveTo(x-3,h-44);c.lineTo(x+15,h-58);c.lineTo(x+33,h-44);c.fill();c.fillStyle='#6b4a36';c.fillRect(x+11,h-28,8,14)}
    c.save();c.translate(60,h-14);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.fillStyle='#ffc93c';c.beginPath();c.arc(100,h-26,4,0,7);c.fill()},
  create(env){
    const st=env.stats,gy=()=>env.viewH-60,mv=170*st.speed,jv=620*Math.sqrt(st.jump);
    const me={x:620,y:0,vx:0,vy:0,ground:true,face:1,sq:0,stun:0,inv:0,safeX:620};
    let T=0,area='town',camX=0,stage=0,coins=0,inv=[],talk=null,hint='',done=false,fade=0,fadeTo=null,parts=[],pops=[],prev={},fw=null,party=0;
    const got=new Set(),taken=new Set();// collected coin keys, picked-up items
    if(A.opt('townSave')===1||!S.town||S.town.v!==1){S.town=null;if(S.opt)S.opt.townSave=0}
    if(S.town){const t=S.town;area=AREAS[t.area]?t.area:'town';me.x=t.x;me.safeX=t.x;stage=t.stage;coins=t.coins;inv=[...t.inv];t.got.forEach(k=>got.add(k));(t.taken||[]).forEach(k=>taken.add(k))}
    function save(){if(done)return;S.town={v:1,area,x:Math.round(me.x),stage,coins,inv:[...inv],got:[...got],taken:[...taken]};A.save()}
    const crabs={},bats={},rolls={};for(const id in AREAS)rolls[id]=[];let rollT=0;for(const [id,a] of Object.entries(AREAS)){crabs[id]=(a.crabs||[]).map(([x])=>({x:x+A.rnd(-50,50),dir:Math.random()<.5?-1:1,sp:A.rnd(.8,1.25)}));bats[id]=(a.bats||a.birds||[]).map(([x,y])=>({x:x+A.rnd(-40,40),y:y+A.rnd(-15,15),bx:x+A.rnd(-40,40),t:Math.random()*6,bird:!!a.birds}))}
    // a little different every play: weather, bonus coins and one hidden treasure chest
    const RUN=Math.random().toString(36).slice(2,6),OUT=Object.keys(AREAS).filter(id=>!AREAS[id].inside&&!AREAS[id].dark&&!AREAS[id].clouds);
    const WX=['clear','clear','sunset','night','snow','rain','fog'][Math.floor(Math.random()*7)];
    const okX=(a,x)=>x>60&&x<a.w-60&&!(a.pits||[]).some(p=>x>p.x-20&&x<p.x+p.w+20)&&!(a.plats||[]).some(p=>(p.hill||p.wall)&&x>p.x-14&&x<p.x+p.w+14)&&!(a.doors||[]).some(d=>Math.abs(d.x-x)<40)&&!(a.npcs||[]).some(n=>Math.abs(n.x-x)<40);
    const spot=a=>{for(let g=0;g<40;g++){const x=A.rnd(80,a.w-80);if(okX(a,x))return x}return null};
    const bonus={};for(const id in AREAS)bonus[id]=[];for(let i=0;i<4;i++){const id=OUT[Math.floor(Math.random()*OUT.length)],x=spot(AREAS[id]);if(x!=null)bonus[id].push({x,key:'b'+RUN+id+i})}
    const chest=(()=>{for(let g=0;g<10;g++){const id=OUT[Math.floor(Math.random()*OUT.length)],x=spot(AREAS[id]);if(x!=null)return{area:id,x,open:false}}return null})();
    const flakes=Array.from({length:40},(_,i)=>({x:Math.random()*W,y:Math.random()*600,v:A.rnd(30,70),ph:Math.random()*6}));
    const A_=()=>AREAS[area];
    function go(to,x){fadeTo={to,x};fade=0}
    function arrive(){const {to,x}=fadeTo;fadeTo=null;area=to;me.x=x;me.y=Math.max(0,...(A_().plats||[]).filter(p=>(p.hill||p.wall)&&x>p.x-8&&x<p.x+p.w+8).map(p=>p.y));me.vy=0;me.vx=0;me.ground=true;me.safeX=x;me.safeY=me.y;camX=A.clamp(me.x-W/2,0,A_().w-W);fade=-.35;
      if(to==='cave'&&stage===5){stage=6;say('Gate opened! Find the glow crystal.')}
      if(to==='jbeach'&&stage===13)say('Welcome to Jungle Isle! Find Chief Koa in the jungle.');save()}
    function say(t){pops.push({txt:t,t:0})}
    say({sunset:'A golden sunset today!',night:'It is night time. Look at the stars!',snow:'It is snowing today!',rain:'Rainy day today!',fog:'A foggy morning today!',clear:'A sunny day! Look for a hidden chest.'}[WX]);
    function lines(id){const s=stage;switch(id){
      case 'mayor':if(s===0){stage=1;return'The festival is tonight, but the lighthouse lamp went dark! Keeper Lu needs help. Baker Bea knows the town best. Go see her in the bakery.'}
        if(s===12){stage=13;return'The ship is safe! But oh no, the fireworks got wet in the storm! Only a Fire Flower from Jungle Isle can light them. Captain Gale will lend you his ship. It is at the end of the docks.'}
        if(s===18){inv=inv.filter(i=>i!=='Fire Flower');stage=19;return'The Fire Flower! The fireworks are ready! But look, the Storm King is blowing clouds over the town! Only the Wind Bell can chase him away. It hangs at the top of the Sky tower on the snowy peak.'}
        if(s>=21)return'Best festival ever!';
        return'Keep going! The goal at the top tells you what to do next.';
      case 'baker':if(s<=1){stage=2;return'Oh, a helper! I can\'t bake festival bread without flour. Can you get a bag from the old mill in the woods? The woods are past the right end of town.'}
        if(s===2)return'The old mill is in the woods, to the right of town.';
        if(s===3){inv=inv.filter(i=>i!=='Flour');inv.push('Bread');stage=4;return'Flour! Here is a warm loaf. Fisher Fin on the beach has been fishing all day and must be starving. The beach is past the left end of town.'}
        return'Smell that bread? Mmm.';
      case 'fisher':if(s<4)return'Shh, I\'m fishing. Hungry, too...';
        if(s===4){inv=inv.filter(i=>i!=='Bread');inv.push('Old key');stage=5;return'Bread! Thank you! I fished up this old key this morning. I think it opens the cave gate at the far end of the woods. The glow crystal for the lighthouse is in that cave!'}
        return'Good luck in the cave. Mind the bats and the holes!';
      case 'granny':if(s===8){if(coins>=10){coins-=10;inv.push('Rope');stage=9;return'A rope for Captain Gale? That will be 10 coins, dear. Here you go! The docks are past the left end of the beach.'}return'A good strong rope costs 10 coins, dear. You have '+coins+'. Coins hide up high all over the island!'}
        return['The shop is closed for the festival, dear. But here is a tip: in the cave, jump over the dark holes!','Coins are hidden up high. Try jumping on things!','Your house is at the right end of town. I hear there are coins inside.'][Math.floor(performance.now()/4000)%3];
      case 'keeper':if(s<7)return'The lamp went dark and the festival starts tonight! Only a glow crystal from the cave can light it.';
        if(s===20){inv=inv.filter(i=>i!=='Wind Bell');stage=21;party=5;return'The Wind Bell! DING DONG! Look, the Storm King is blown far away! The sky is clear and the festival can begin. Hooray for our hero!'}
        if(s===7){inv=inv.filter(i=>i!=='Glow crystal');stage=8;return'The glow crystal! Watch this... The lighthouse shines again! But look out there: a ship is stuck by the docks! Captain Gale needs a rope to pull free. Granny Kelp sells rope in the town shop.'}
        return'The light is shining. Go help Captain Gale!';
      case 'captain':if(s<9)return'Ahoy! My ship is stuck. If only I had a strong rope...';
        if(s===9){inv=inv.filter(i=>i!=='Rope');stage=10;return'A rope! Heave ho... we are free! But my parrot Pepper got scared and flew off with my compass, all the way to the snowy peak. Go through the woods and over the rocky hills. Please bring it back!'}
        if(s===10)return'Pepper loves high places. Look on the very top of the snowy peak!';
        if(s===11){inv=inv.filter(i=>i!=='Compass');stage=12;return'My compass! Now I can sail home safe. Tell Mayor Mo that the ship is safe, and here, take some fireworks for the festival!'}
        return'Fair winds, friend!';
      case 'koa':if(s<14)return'Welcome to Jungle Isle, traveller!';
        if(s===14){stage=15;return'The Fire Flower? It grows at the end of the old temple, but the temple door only opens for someone who returns our 3 golden idols. Monkeys scattered them: one on the beach up high, one in the jungle, one inside the temple!'}
        if(s===15)return'Find all 3 golden idols. You have '+inv.filter(i=>i==='Golden idol').length+'.';
        if(s===16){inv=inv.filter(i=>i!=='Golden idol');stage=17;return'All 3 idols! Thank you! The temple will let you through to the Fire Flower now. It is at the far end, past the rolling boulders. Be brave!'}
        return'Good luck, friend of the jungle!';
      case 'parrot':if(s===10){inv.push('Compass');stage=11;return'Squawk! Shiny compass! Shiny! ...Fine, take it back to the Captain. Squawk!'}return'Squawk! Pretty bird! Squawk!'}}
    function finish(){if(done)return;S.town=null;A.save();done=true;env.finish({place:1,score:coins,cleared:true,big:'Festival saved!',title:'You are the hero of Seaside Town!',lines:[`Coins left: ${coins}`,'The whole town says thank you!'],gold:coins*2+150,delay:900})}
    const ground=(x)=>{const a=A_();return!(a.pits||[]).some(p=>x>p.x+6&&x<p.x+p.w-6)};
    return{
      get dbg(){return{me,WX,bonus,chest,get area(){return area},get stage(){return stage},set stage(v){stage=v},get inv(){return inv},get coins(){return coins},get talk(){return talk},AREAS,go:(a,x)=>{area=a;me.x=x;me.y=0;me.vy=0;me.ground=true;camX=A.clamp(me.x-W/2,0,A_().w-W)}}},
      update(dt){
        parts=A.stepParts(parts,dt,500);pops=pops.filter(p=>(p.t+=dt)<2.2);
        const k=env.keys,jp=env.pressed(),up=k.up&&!prev.up;prev={...k};
        if(done)return;
        if(fadeTo){fade+=dt/.3;if(fade>=1)arrive();return}if(fade<0)fade=Math.min(0,fade+dt);
        if(party>0){party-=dt;if(Math.random()<dt*8){const x=A.rnd(30,W-30),y=A.rnd(60,env.viewH*.4),c=['#ffc93c','#e8466a','#7fd3c6','#b9a6e0'][Math.random()*4|0];for(let i=0;i<16;i++){const a=i/16*Math.PI*2;parts.push({x,y,vx:Math.cos(a)*120,vy:Math.sin(a)*120,life:.9,t:0,c,r:2})}}if(party<=0)finish();return}
        if(talk){if(up||jp){talk=null}return}
        const a=A_();T+=dt;for(const p of a.plats||[])if(p.mx){if(p.ox==null)p.ox=p.x;const nx=p.ox+Math.sin(T*p.ms)*p.mx;p.dx=nx-p.x;p.x=nx;if(me.ground&&Math.abs(me.y-p.y)<1&&me.x>p.x-p.dx-6&&me.x<p.x-p.dx+p.w+6)me.x+=p.dx}
        me.stun=Math.max(0,me.stun-dt);me.inv=Math.max(0,me.inv-dt);me.sq*=Math.pow(.001,dt);
        const dir=me.stun>0?0:(k.right?1:0)-(k.left?1:0);me.vx+=(dir*mv-me.vx)*Math.min(1,14*dt);if(dir)me.face=dir;
        if(jp&&me.ground&&me.stun<=0){me.vy=jv;me.ground=false;me.sq=-.2}
        {const ox=me.x;me.x+=me.vx*dt;for(const p of a.plats||[]){if(!p.wall&&!p.hill)continue;if(me.y<p.y-2&&me.x>p.x-8&&me.x<p.x+p.w+8){me.x=ox<=p.x-8?p.x-8:ox>=p.x+p.w+8?p.x+p.w+8:ox;me.vx=0}}}
        // edges
        if(area==='jungle'&&stage===13)stage=14;
        if(me.x<10){if(a.edges&&a.edges.left){go(a.edges.left,AREAS[a.edges.left].w-30);return}me.x=10}
        if(me.x>a.w-10){if(a.edges&&a.edges.right){go(a.edges.right,30);return}me.x=a.w-10}
        // vertical: me.y = height above ground
        const oy=me.y;me.vy-=G*dt;me.y+=me.vy*dt;let floor=ground(me.x)?0:-9999;
        let onMv=false;for(const p of a.plats||[])if(me.x>p.x-6&&me.x<p.x+p.w+6&&oy>=p.y-1&&me.y<=p.y&&p.y>=floor){floor=p.y;onMv=!!p.mx}
        if(me.y<=floor){if(!me.ground&&floor>-999)me.sq=.2;me.y=floor;me.vy=0;me.ground=true}else me.ground=false;
        if(me.ground&&!onMv){me.safeX=me.x;me.safeY=me.y}
        if(me.y<-140){me.x=me.safeX;me.y=me.safeY||0;me.vy=0;me.stun=.4;say(a.clouds?'Whoa! Back to the last safe spot.':a.dark?'Oops! Mind the hole.':'Splash! Jump over the water.')}
        camX+=(A.clamp(me.x-W/2,0,a.w-W)-camX)*Math.min(1,8*dt);
        // coins
        for(const b of bonus[area]){if(got.has(b.key))continue;if(Math.abs(b.x-me.x)<16&&me.y<30){got.add(b.key);coins++;A.sfx&&A.sfx('coin');A.puff(parts,b.x-camX,gy()-14,8,'#ffc93c',90)}}
        if(chest&&!chest.open&&chest.area===area&&Math.abs(chest.x-me.x)<22&&me.y<30){chest.open=true;coins+=5;A.sfx&&A.sfx('chest');A.puff(parts,chest.x-camX,gy()-16,24,'#ffc93c',160);say('A hidden treasure chest! +5 coins')}
        (a.coins||[]).forEach(([cx,cy],i)=>{const key=area+i;if(got.has(key))return;if(Math.abs(cx-me.x)<16&&Math.abs(cy+14-(me.y+16))<26){got.add(key);coins++;A.sfx&&A.sfx('coin');A.puff(parts,cx-camX,gy()-cy-14,8,'#ffc93c',90)}});
        // items lying around
        if(a.flour&&stage===2&&Math.abs(a.flour-me.x)<20){stage=3;inv.push('Flour');say('Got a bag of flour!')}
        if(a.crystal&&stage===6&&Math.abs(a.crystal-me.x)<22&&me.y<40){stage=7;inv.push('Glow crystal');say('Got the glow crystal!');A.puff(parts,a.crystal-camX,gy()-30,20,'#7fd3c6',150)}
        for(const it of a.items||[]){if(taken.has(it.id)||stage!==it.stage)continue;if(it.id==='idol3'&&stage<15)continue;if(Math.abs(it.x-me.x)<22&&Math.abs(it.y-me.y)<30){taken.add(it.id);inv.push(it.name);say('Got the '+it.name+'!');A.puff(parts,it.x-camX,gy()-it.y-20,18,'#ffc93c',150);
          if(it.name==='Golden idol'&&inv.filter(i=>i==='Golden idol').length>=3){stage=16;say('All 3 idols! Back to Chief Koa!')}if(it.id==='flower')stage=18;if(it.id==='bell')stage=20;save()}}
        // hazards
        for(const c of crabs[area]){c.x+=c.dir*45*(c.sp||1)*dt;if(c.x<220||c.x>a.w-40)c.dir*=-1;
          if(me.inv<=0&&Math.abs(c.x-me.x)<18){if(me.vy<0&&me.y>6&&me.y<30){c.flip=1.2;me.vy=jv*.55;say('Boing!')}else if(me.y<10&&!(c.flip>0)){me.vx=(me.x<c.x?-1:1)*300;me.stun=.4;me.inv=1;say('Pinch!')}}if(c.flip>0)c.flip-=dt}
        for(const b of bats[area]){b.t+=dt;b.x=b.bx+Math.sin(b.t*1.3)*70;const by=b.y+Math.sin(b.t*3)*20;if(me.inv<=0&&Math.abs(b.x-me.x)<18&&Math.abs(by-(me.y+18))<22){me.vx=(me.x<b.x?-1:1)*260;me.stun=.35;me.inv=1;say(b.bird?'Squawk! A gull!':'Eek, a bat!')}}
        if(a.rolls){rollT-=dt;if(rollT<=0){rollT=A.rnd(2.2,3.6);rolls[area].push({x:a.w+20,y:0,vy:0,r:12})}
          for(const r of rolls[area]){r.x-=150*dt;let fl=ground(r.x)?0:-9999;for(const p of a.plats)if(p.hill&&r.x>p.x-4&&r.x<p.x+p.w+4)fl=Math.max(fl,p.y);if(r.y>fl+2){r.vy-=G*dt;r.y=Math.max(fl,r.y+r.vy*dt);if(r.y===fl)r.vy=0}else{r.y=fl;r.vy=0}
            if(me.inv<=0&&Math.abs(r.x-me.x)<20&&me.y<r.y+22&&me.y>r.y-10){me.vx=-260;me.stun=.4;me.inv=1;say('Bonk! Jump over the rocks!')}}
          rolls[area]=rolls[area].filter(r=>r.x>-30&&r.y>-200)}
        // doors and people
        hint='';talk=null;let door=null,npc=null;
        for(const d of a.doors||[])if(Math.abs(d.x-me.x)<26&&Math.abs(me.y-(d.y||0))<5&&!(d.need&&stage<d.need))door=d;
        if(a.inside&&Math.abs(180-me.x)<26)door={x:180,to:a.parent,toX:a.doorX,label:'Go outside'};
        for(const n of a.npcs||[])if(Math.abs(n.x-me.x)<34&&Math.abs(me.y-(n.y||0))<40)npc=n;
        if(npc){hint='▲ Talk to '+NPC[npc.id].name;if(up){talk={who:NPC[npc.id],text:lines(npc.id)};save();return}}
        else if(door&&door.need&&stage<door.need){hint=''}
        else if(door){const locked=door.lock&&!inv.includes('Old key')&&stage<5||door.temple&&stage<15;hint=locked?(door.temple?'The temple is sealed. Talk to Chief Koa.':'Locked. It needs a key.'):'▲ '+(door.label==='Go outside'?'Go outside':'Go in: '+door.label);
          if(up&&!locked){if(door.lock&&inv.includes('Old key'))inv=inv.filter(i=>i!=='Old key');go(door.to,door.toX!=null?door.toX:AREAS[door.to].inside?180:60)}}
      },
      hud(){return[['coins',String(coins)]]},
      draw(ctx,vh){
        const a=A_(),tt=performance.now()/1000,G0=gy();
        if(a.inside){ctx.fillStyle=a.inside;ctx.fillRect(0,0,W,vh);ctx.fillStyle=a.wall;ctx.fillRect(0,0,W,G0-150);ctx.fillStyle=A.shade(a.wall,-.15);for(let x=0;x<W;x+=40)ctx.fillRect(x,0,2,G0-150);
          ctx.fillStyle='#8a6247';ctx.fillRect(0,G0,W,vh-G0);ctx.fillStyle='#6b4a36';for(let x=0;x<W;x+=48)ctx.fillRect(x,G0,2,vh-G0);
          ctx.fillStyle='#cfeaf5';ctx.fillRect(40,G0-130,60,50);ctx.fillRect(260,G0-130,60,50);ctx.strokeStyle='#6b4a36';ctx.lineWidth=3;ctx.strokeRect(40,G0-130,60,50);ctx.strokeRect(260,G0-130,60,50);
          ctx.fillStyle='#6b4a36';ctx.fillRect(165,G0-62,30,62);ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(189,G0-30,2.5,0,7);ctx.fill();
          if(area==='bakery'){ctx.fillStyle='#a8763e';ctx.fillRect(210,G0-36,110,36);for(let i=0;i<4;i++){ctx.fillStyle='#d9a05a';ctx.beginPath();ctx.ellipse(226+i*26,G0-42,11,7,0,0,7);ctx.fill()}}
          if(area==='mill'){ctx.save();ctx.translate(80,G0-120);ctx.rotate(tt*.6);ctx.fillStyle='#8a6247';ctx.beginPath();ctx.arc(0,0,40,0,7);ctx.fill();ctx.fillStyle='#6b4a36';for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.fillRect(-3,0,6,40)}ctx.restore();
            if(stage===2){ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.roundRect(a.flour-12,G0-30,24,30,6);ctx.fill();ctx.fillStyle='#c7a26a';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('FLOUR',a.flour,G0-12)}}
          if(area==='light'){ctx.strokeStyle='#6b4a36';ctx.lineWidth=4;for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(300,G0-i*24);ctx.lineTo(340,G0-i*24);ctx.stroke()}const lit=stage>=8;ctx.fillStyle=lit?'#fff3b8':'#9aa7b4';ctx.beginPath();ctx.arc(320,G0-170,16,0,7);ctx.fill();if(lit){const g=ctx.createRadialGradient(320,G0-170,0,320,G0-170,90);g.addColorStop(0,'#fff3b8cc');g.addColorStop(1,'#fff3b800');ctx.fillStyle=g;ctx.fillRect(220,G0-270,200,200)}}
          if(area==='shop'){ctx.fillStyle='#a8763e';ctx.fillRect(40,G0-40,100,40);for(let i=0;i<3;i++){ctx.fillStyle=['#e8466a','#7fd3c6','#ffc93c'][i];ctx.fillRect(50+i*30,G0-56,20,16)}}
          if(area==='house'){ctx.fillStyle='#c46a8a';ctx.beginPath();ctx.roundRect(230,G0-30,110,30,8);ctx.fill();ctx.fillStyle='#ffd1dc';ctx.beginPath();ctx.roundRect(236,G0-40,40,14,6);ctx.fill()}}
        else{const g=ctx.createLinearGradient(0,0,0,G0);g.addColorStop(0,a.sky[0]);g.addColorStop(1,a.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
          if(!a.dark){ctx.fillStyle='#ffffffb0';for(let i=0;i<4;i++){const x=((i*170-camX*.2)%(W+200)+W+200)%(W+200)-100;ctx.beginPath();ctx.ellipse(x,60+i*22,44,12,0,0,7);ctx.ellipse(x+28,54+i*22,28,10,0,0,7);ctx.fill()}}
          else{ctx.fillStyle='#2a2230';for(let i=-1;i<12;i++){const x=i*120-camX*.6%120;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+60,60+Math.sin(i*2.3)*25);ctx.lineTo(x+120,0);ctx.fill()}}
          if(a.sea){ctx.fillStyle='#2a8a96';ctx.fillRect(0,G0-70,W,70);ctx.fillStyle='#bfe9ee66';for(let x=0;x<W;x+=26)ctx.fillRect((x-camX*.5+tt*15)%W,G0-60+Math.sin(x+tt*2)*3,12,2)}
          if(a.trees){for(let i=0;i<14;i++){const x=i*110+30-camX*.7;if(x<-60||x>W+60)continue;ctx.fillStyle='#5a8a4a';ctx.fillRect(x-5,G0-120,10,120);ctx.fillStyle='#4f8a3e';ctx.beginPath();ctx.arc(x,G0-130,36,0,7);ctx.fill();ctx.fillStyle='#6aa857';ctx.beginPath();ctx.arc(x-12,G0-140,20,0,7);ctx.fill()}}
          if(a.clouds){ctx.fillStyle='#ffffff55';for(let i=0;i<10;i++){const x=((i*140-camX*.4)%(W+300)+W+300)%(W+300)-150,y=120+(i*67)%(G0-160);ctx.beginPath();ctx.ellipse(x,y,70,22,0,0,7);ctx.ellipse(x+40,y-12,40,18,0,0,7);ctx.fill()}}
          if(a.rolls&&!a.temple||a.snow){ctx.fillStyle=a.snow?'#b8c8dc':'#b0a088';for(let i=-1;i<8;i++){const x=i*200-camX*.3%200;ctx.beginPath();ctx.moveTo(x,G0);ctx.lineTo(x+100,G0-260-(i%2)*60);ctx.lineTo(x+200,G0);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x+70,G0-200-(i%2)*45);ctx.lineTo(x+100,G0-260-(i%2)*60);ctx.lineTo(x+130,G0-200-(i%2)*45);ctx.fill();ctx.fillStyle=a.snow?'#b8c8dc':'#b0a088'}}
          if(a.jungle){ctx.strokeStyle='#3f6e2e';ctx.lineWidth=3;for(let i=0;i<14;i++){const x=i*90+20-camX*.8%90;ctx.beginPath();ctx.moveTo(x,0);ctx.quadraticCurveTo(x+Math.sin(tt+i)*8,60,x,90+(i%3)*30);ctx.stroke()}}
          if(area==='town'){ctx.fillStyle='#d6c3ae';for(let i=0;i<8;i++){const x=i*180-camX*.5;ctx.fillRect(x,G0-170,90,170);ctx.fillStyle='#c4ae96';ctx.fillRect(x+20,G0-150,16,16);ctx.fillRect(x+54,G0-150,16,16);ctx.fillStyle='#d6c3ae'}}
          ctx.save();ctx.translate(-camX,0);
          // ground with pits
          if(a.ship&&stage<13){const x=a.ship+40,b=Math.sin(tt*1.5)*3;ctx.fillStyle='#6b4a36';ctx.beginPath();ctx.moveTo(x-10,G0-30+b);ctx.lineTo(x+150,G0-30+b);ctx.lineTo(x+130,G0+10+b);ctx.lineTo(x+10,G0+10+b);ctx.fill();ctx.fillStyle='#8a6247';ctx.fillRect(x-10,G0-34+b,160,6);ctx.fillStyle='#4a3024';ctx.fillRect(x+66,G0-170+b,6,140);ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(x+74,G0-165+b);ctx.lineTo(x+140,G0-60+b);ctx.lineTo(x+74,G0-60+b);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(x+66,G0-185+b,22,14);ctx.fillStyle='#fff';ctx.fillRect(x+72,G0-181+b,8,5)}
          ctx.fillStyle=a.ground;ctx.fillRect(camX-10,G0,W+20,vh-G0);ctx.fillStyle=A.shade(a.ground,-.12);ctx.fillRect(camX-10,G0,W+20,5);
          if(a.planks){ctx.fillStyle='#6b4a36';for(let x=Math.floor(camX/40)*40;x<camX+W+40;x+=40)ctx.fillRect(x,G0,2,vh-G0)}
          if(a.snow){ctx.fillStyle='#fff';for(let i=0;i<40;i++){const x=camX+((i*67+tt*20)%(W+20)),y=(i*53+tt*40)%G0;ctx.fillRect(x,y,2,2)}}
          for(const p of a.pits||[]){ctx.fillStyle=a.clouds?a.sky[1]:p.water?'#2a8a96':'#0b0810';ctx.fillRect(p.x,G0+(p.water?8:-1),p.w,vh-G0+2);if(p.water){ctx.fillStyle='#bfe9ee88';for(let x=p.x+4;x<p.x+p.w-8;x+=14)ctx.fillRect(x+Math.sin(tt*3+x)*3,G0+14,8,2)}}
          for(const p of a.plats||[]){if(p.pier){ctx.fillStyle='#8a6247';ctx.fillRect(p.x,G0-p.y,p.w,8);ctx.fillStyle='#6b4a36';for(let x=p.x+10;x<p.x+p.w;x+=50)ctx.fillRect(x,G0-p.y+8,6,p.y-8);continue}
            if(p.hill){ctx.fillStyle=a.rolls?'#a89878':'#6aa857';ctx.beginPath();ctx.roundRect(p.x,G0-p.y,p.w,p.y+4,[16,16,0,0]);ctx.fill();ctx.fillStyle=a.rolls?'#8a7a62':'#5d9a4a';ctx.fillRect(p.x,G0-p.y+10,p.w,p.y-10);continue}
            if(p.wall){if(p.rock){ctx.fillStyle=a.dark?'#6b6070':'#9aa7b4';ctx.beginPath();ctx.moveTo(p.x-4,G0);ctx.lineTo(p.x+4,G0-p.y+6);ctx.lineTo(p.x+p.w/2,G0-p.y);ctx.lineTo(p.x+p.w-2,G0-p.y+8);ctx.lineTo(p.x+p.w+4,G0);ctx.fill();ctx.fillStyle='#ffffff30';ctx.fillRect(p.x+8,G0-p.y+6,p.w/2,3)}
              else for(let i=0;i<2;i++){ctx.fillStyle='#a8763e';ctx.fillRect(p.x,G0-(i+1)*p.y/2,p.w,p.y/2);ctx.strokeStyle='#6b4a36';ctx.lineWidth=2;ctx.strokeRect(p.x+1,G0-(i+1)*p.y/2+1,p.w-2,p.y/2-2);ctx.beginPath();ctx.moveTo(p.x+2,G0-(i+1)*p.y/2+2);ctx.lineTo(p.x+p.w-2,G0-i*p.y/2-2);ctx.stroke()}continue}
            ctx.fillStyle=a.clouds?'#ffffff':a.temple?'#9a8a62':a.snow?'#bfe9ee':a.dark?'#6b6070':a.trees?'#8a6247':'#a8763e';ctx.beginPath();ctx.roundRect(p.x,G0-p.y,p.w,12,4);ctx.fill();ctx.fillStyle='#ffffff22';ctx.fillRect(p.x+3,G0-p.y+2,p.w-6,2);if(!a.trees&&!a.dark&&!a.snow&&!a.planks&&!a.clouds&&!a.sea){ctx.fillStyle='#a8763e';ctx.fillRect(p.x+6,G0-p.y+12,p.w-12,p.y-12);ctx.strokeStyle='#6b4a36';ctx.lineWidth=2;ctx.strokeRect(p.x+6,G0-p.y+12,p.w-12,p.y-12)}}
          for(const d of a.doors||[]){if(d.need&&stage<d.need)continue;
            if(d.boat){const x=d.x,b=Math.sin(tt*1.5)*3;ctx.fillStyle='#6b4a36';ctx.beginPath();ctx.moveTo(x-70,G0-26+b);ctx.lineTo(x+70,G0-26+b);ctx.lineTo(x+56,G0+10+b);ctx.lineTo(x-56,G0+10+b);ctx.fill();ctx.fillStyle='#4a3024';ctx.fillRect(x-3,G0-150+b,6,124);ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(x+4,G0-146+b);ctx.lineTo(x+60,G0-50+b);ctx.lineTo(x+4,G0-50+b);ctx.fill();
              ctx.font='400 13px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3acc';const tw=ctx.measureText(d.label).width+12;ctx.beginPath();ctx.roundRect(d.x-tw/2,G0-176,tw,17,6);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(d.label,d.x,G0-163);continue}
            if(d.temple){ctx.fillStyle='#9a8a62';for(let i=0;i<4;i++)ctx.fillRect(d.x-80+i*12,G0-40-i*36,160-i*24,40);ctx.fillStyle='#14303a';ctx.fillRect(d.x-16,G0-50,32,50);ctx.fillStyle='#6b5d42';ctx.fillRect(d.x-80,G0-6,160,6);
              if(stage<15){ctx.fillStyle='#7a6a48';ctx.fillRect(d.x-16,G0-50,32,50);ctx.fillStyle='#ffc93c';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(d.x-9+i*9,G0-30,3,0,7);ctx.fill()}}
              ctx.font='400 13px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(d.x-44,G0-178,88,17,6);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(d.label,d.x,G0-165);continue}
            if(d.skytower){ctx.fillStyle='#d8dde2';ctx.fillRect(d.x-26,G0-300,52,300);ctx.fillStyle='#5b7fd1';ctx.beginPath();ctx.moveTo(d.x-34,G0-300);ctx.lineTo(d.x,G0-350);ctx.lineTo(d.x+34,G0-300);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.roundRect(d.x-14,G0-44,28,44,[12,12,0,0]);ctx.fill();ctx.fillStyle='#ffe48a';for(const y of[90,160,230])ctx.fillRect(d.x-6,G0-y,12,16);
              ctx.font='400 13px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(d.x-38,G0-66,76,17,6);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(d.label,d.x,G0-53);continue}
            if(d.exit){ctx.fillStyle='#14303a';ctx.beginPath();ctx.ellipse(d.x,G0-30,30,34,0,Math.PI,0);ctx.fill();ctx.fillRect(d.x-30,G0-30,60,30);continue}
            if(d.tower){ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(d.x-36,G0);ctx.lineTo(d.x-22,G0-260);ctx.lineTo(d.x+22,G0-260);ctx.lineTo(d.x+36,G0);ctx.fill();ctx.fillStyle='#c8553d';for(const y of[60,140,220]){ctx.beginPath();ctx.moveTo(d.x-34+y*.054,G0-y);ctx.lineTo(d.x+34-y*.054,G0-y);ctx.lineTo(d.x+33-(y+30)*.054,G0-y-30);ctx.lineTo(d.x-33+(y+30)*.054,G0-y-30);ctx.fill()}
              ctx.fillStyle='#33415c';ctx.fillRect(d.x-28,G0-272,56,12);const lit=stage>=8;ctx.fillStyle=lit?'#fff3b8':'#9aa7b4';ctx.fillRect(d.x-16,G0-300,32,28);ctx.fillStyle='#c8553d';ctx.beginPath();ctx.moveTo(d.x-22,G0-300);ctx.lineTo(d.x,G0-320);ctx.lineTo(d.x+22,G0-300);ctx.fill();
              if(lit){ctx.fillStyle='#fff3b855';ctx.beginPath();ctx.moveTo(d.x,G0-286);const sw=Math.sin(tt*1.5)*60;ctx.lineTo(d.x+260+sw,G0-330);ctx.lineTo(d.x+260+sw,G0-250);ctx.fill()}}
            else if(d.cave){ctx.fillStyle='#6b6070';ctx.beginPath();ctx.ellipse(d.x,G0,70,110,0,Math.PI,0);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.ellipse(d.x,G0,34,60,0,Math.PI,0);ctx.fill();
              if(stage<6){ctx.strokeStyle='#9aa7b4';ctx.lineWidth=3;for(let x=-28;x<=28;x+=11){ctx.beginPath();ctx.moveTo(d.x+x,G0);ctx.lineTo(d.x+x,G0-Math.sqrt(1-(x/34)**2)*58);ctx.stroke()}ctx.fillStyle='#ffc93c';ctx.fillRect(d.x-6,G0-34,12,10)}}
            else{ctx.save();ctx.translate(0,-(d.y||0));const hw=d.mill?70:60,hh=d.mill?120:96;ctx.fillStyle=d.col;ctx.fillRect(d.x-hw,G0-hh,hw*2,hh);ctx.fillStyle=d.roof;ctx.beginPath();ctx.moveTo(d.x-hw-10,G0-hh);ctx.lineTo(d.x,G0-hh-50);ctx.lineTo(d.x+hw+10,G0-hh);ctx.fill();
              ctx.fillStyle='#6b4a36';ctx.beginPath();ctx.roundRect(d.x-15,G0-48,30,48,[12,12,0,0]);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(d.x+9,G0-24,2.5,0,7);ctx.fill();
              ctx.fillStyle='#cfeaf5';ctx.fillRect(d.x-hw+10,G0-hh+16,24,22);ctx.fillRect(d.x+hw-34,G0-hh+16,24,22);
              if(d.mill){ctx.save();ctx.translate(d.x,G0-hh-30);ctx.rotate(tt*.8);ctx.fillStyle='#f4f1e8';for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.fillRect(-6,0,12,62)}ctx.restore()}
              ctx.font='400 13px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3acc';const tw=ctx.measureText(d.label).width+12;ctx.beginPath();ctx.roundRect(d.x-tw/2,G0-hh-8,tw,17,6);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(d.label,d.x,G0-hh+5);ctx.restore()}}
          for(const b of bonus[area]){if(got.has(b.key))continue;const y=G0-14+Math.sin(tt*3+b.x)*3;ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(b.x,y,6*Math.abs(Math.cos(tt*3+b.x))+1,7,0,0,7);ctx.fill();ctx.fillStyle='#fff3b8';ctx.fillRect(b.x-1,y-4,2,3)}
          if(chest&&chest.area===area){const x=chest.x;ctx.fillStyle='#8a5a2b';ctx.fillRect(x-14,G0-18,28,18);ctx.fillStyle='#a8703a';if(chest.open){ctx.fillRect(x-14,G0-30,28,6)}else{ctx.beginPath();ctx.ellipse(x,G0-18,14,8,0,Math.PI,0);ctx.fill()}ctx.fillStyle='#ffc93c';ctx.fillRect(x-14,G0-13,28,3);ctx.fillRect(x-2,G0-17,4,6);
            if(!chest.open){const g=ctx.createRadialGradient(x,G0-14,2,x,G0-14,30);g.addColorStop(0,'#ffe48a55');g.addColorStop(1,'#ffe48a00');ctx.fillStyle=g;ctx.fillRect(x-30,G0-44,60,60)}}
          (a.coins||[]).forEach(([cx,cy],i)=>{if(got.has(area+i))return;const y=G0-cy-14+Math.sin(tt*3+i)*3;ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(cx,y,6*Math.abs(Math.cos(tt*3+cx))+1,7,0,0,7);ctx.fill();ctx.fillStyle='#fff3b8';ctx.fillRect(cx-1,y-4,2,3)});
          for(const it of a.items||[]){if(taken.has(it.id))continue;const x=it.x,y=G0-it.y-22+Math.sin(tt*2+x)*4;ctx.globalAlpha=stage===it.stage?1:.35;
            if(it.name==='Golden idol'){ctx.shadowColor='#ffe48a';ctx.shadowBlur=14;ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.roundRect(x-8,y-12,16,22,5);ctx.fill();ctx.beginPath();ctx.arc(x,y-14,7,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#a8821f';ctx.fillRect(x-4,y-16,2,2);ctx.fillRect(x+2,y-16,2,2);ctx.fillRect(x-3,y-11,6,1.5)}
            else if(it.id==='flower'){ctx.shadowColor='#ff8a3c';ctx.shadowBlur=18;for(let i=0;i<6;i++){const an=i/6*Math.PI*2+tt;ctx.fillStyle=i%2?'#e8602c':'#ffc93c';ctx.beginPath();ctx.ellipse(x+Math.cos(an)*7,y+Math.sin(an)*7,6,3.5,an,0,7);ctx.fill()}ctx.fillStyle='#fff3b8';ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#4f8a3e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y+6);ctx.lineTo(x,y+22);ctx.stroke()}
            else{ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(tt*3)*.3);ctx.fillStyle='#bfe9ee';ctx.shadowColor='#bfe9ee';ctx.shadowBlur=14;ctx.beginPath();ctx.moveTo(-12,8);ctx.quadraticCurveTo(-11,-14,0,-14);ctx.quadraticCurveTo(11,-14,12,8);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(0,10,3,0,7);ctx.fill();ctx.restore()}
            ctx.globalAlpha=1}
          if(a.crystal&&stage<7){const y=G0-26+Math.sin(tt*2)*4;ctx.shadowColor='#7fd3c6';ctx.shadowBlur=20;ctx.fillStyle='#7fd3c6';ctx.beginPath();ctx.moveTo(a.crystal,y-18);ctx.lineTo(a.crystal+10,y);ctx.lineTo(a.crystal,y+12);ctx.lineTo(a.crystal-10,y);ctx.fill();ctx.shadowBlur=0}
          for(const c of crabs[area]){ctx.save();ctx.translate(c.x,G0);if(c.flip>0)ctx.scale(1,.4);ctx.fillStyle='#d9563c';ctx.beginPath();ctx.ellipse(0,-7,11,7,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(-13,-12,4,0,7);ctx.arc(13,-12,4,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(-4,-14,2,3);ctx.fillRect(2,-14,2,3);ctx.restore()}
          for(const r of rolls[area]||[]){ctx.save();ctx.translate(r.x,G0-r.y-r.r);ctx.rotate(-r.x/r.r);ctx.fillStyle='#8a7a68';ctx.beginPath();ctx.arc(0,0,r.r,0,7);ctx.fill();ctx.fillStyle='#6b5d4e';ctx.fillRect(-4,-6,5,4);ctx.fillRect(2,3,4,3);ctx.restore()}
          for(const b of bats[area]){const by=G0-b.y-Math.sin(b.t*3)*20,fl=Math.sin(b.t*18)*6;if(b.bird){ctx.strokeStyle='#f4f1e8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(b.x-14,by-fl);ctx.quadraticCurveTo(b.x-6,by-6,b.x,by);ctx.quadraticCurveTo(b.x+6,by-6,b.x+14,by-fl);ctx.stroke();ctx.fillStyle='#f2a541';ctx.fillRect(b.x-1,by,3,2);continue}ctx.fillStyle='#3a2a46';ctx.beginPath();ctx.ellipse(b.x,by,7,6,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(b.x-5,by);ctx.lineTo(b.x-18,by-fl);ctx.lineTo(b.x-10,by+4);ctx.moveTo(b.x+5,by);ctx.lineTo(b.x+18,by-fl);ctx.lineTo(b.x+10,by+4);ctx.fill();ctx.fillStyle='#ff8fb1';ctx.fillRect(b.x-3,by-2,2,2);ctx.fillRect(b.x+1,by-2,2,2)}
          ctx.restore()}
        ctx.save();ctx.translate(-(a.inside?0:camX),0);
        for(const n of a.npcs||[]){const N=NPC[n.id];ctx.save();ctx.translate(n.x,G0-(n.y||0));ctx.scale(1.3,1.3);if(N.bird){if(stage>10){ctx.restore();continue}const fl=Math.sin(tt*10)*4;ctx.fillStyle='#e8466a';ctx.beginPath();ctx.ellipse(0,-14,7,10,0,0,7);ctx.fill();ctx.fillStyle='#5b7fd1';ctx.beginPath();ctx.moveTo(-4,-14);ctx.lineTo(-14,-10-fl);ctx.lineTo(-4,-6);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.moveTo(4,-22);ctx.lineTo(10,-19);ctx.lineTo(4,-17);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(1,-22,2,2);ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(-1,-3,3.5,0,7);ctx.fill()}else A.drawAvatar(ctx,N.look,me.x<n.x?-1:1,Math.sin(tt*2+n.x)*.03);ctx.restore();
          const want=(n.id==='koa'&&(stage===14||stage===16))||(n.id==='keeper'&&stage===20)||(n.id==='mayor'&&(stage===0||stage===12||stage===18))||(n.id==='baker'&&(stage===1||stage===3))||(n.id==='fisher'&&stage===4)||(n.id==='keeper'&&stage===7)||(n.id==='granny'&&stage===8)||(n.id==='captain'&&(stage===9||stage===11))||(n.id==='parrot'&&stage===10);
          if(want){ctx.fillStyle='#ffc93c';ctx.font='400 26px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText('!',n.x,G0-(n.y||0)-56+Math.sin(tt*5)*3);ctx.fillText('!',n.x,G0-(n.y||0)-56+Math.sin(tt*5)*3)}}
        if(!(me.inv>0&&Math.floor(tt*12)%2)){ctx.save();ctx.translate(me.x,G0-me.y);ctx.scale(1.3,1.3);if(me.stun>0)ctx.rotate(Math.sin(tt*30)*.12);A.drawAvatar(ctx,env.look,me.face,me.sq);ctx.restore()}
        ctx.restore();
        if(!a.inside&&!a.dark&&WX!=='clear'){ctx.save();
          if(WX==='sunset'){ctx.fillStyle='rgba(255,120,60,.16)';ctx.fillRect(0,0,W,vh)}
          else if(WX==='night'){ctx.fillStyle='rgba(10,20,60,.38)';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#fff';for(let i=0;i<30;i++){ctx.globalAlpha=.4+.4*Math.sin(tt*2+i);ctx.fillRect((i*97+(-camX*.05))%W+(i*97-camX*.05<0?W:0),(i*53)%(G0*.6),1.6,1.6)}ctx.globalAlpha=1;
            const px=me.x-camX,py=G0-me.y-20,g=ctx.createRadialGradient(px,py,40,px,py,200);g.addColorStop(0,'rgba(255,240,180,.16)');g.addColorStop(1,'rgba(255,240,180,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh)}
          else if(WX==='fog'){const g=ctx.createLinearGradient(0,G0-160,0,G0);g.addColorStop(0,'rgba(235,240,245,0)');g.addColorStop(1,'rgba(235,240,245,.5)');ctx.fillStyle=g;ctx.fillRect(0,G0-160,W,vh-G0+160)}
          else{const snow=WX==='snow';ctx.fillStyle=snow?'#ffffff':'#bfe9ee';ctx.strokeStyle='#bfe9eeaa';ctx.lineWidth=1.2;for(const f of flakes){const y=(f.y+tt*(snow?f.v:f.v*6))%(G0+10),x=((f.x+Math.sin(tt+f.ph)*(snow?12:0)-camX*.2+(snow?0:-tt*40))%W+W)%W;
              if(snow){ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(x,y,1.8,0,7);ctx.fill()}else{ctx.globalAlpha=.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-3,y+10);ctx.stroke()}}ctx.globalAlpha=1;if(!snow){ctx.fillStyle='rgba(40,60,80,.12)';ctx.fillRect(0,0,W,vh)}}
          ctx.restore()}
        if(a.dark){const px=me.x-camX,py=G0-me.y-20,g=ctx.createRadialGradient(px,py,60,px,py,280);g.addColorStop(0,'#00000000');g.addColorStop(1,'#00000080');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh)}
        A.drawParts(ctx,parts);
        // goal + bag
        ctx.font='800 12px Nunito,sans-serif';const rows=['📍 '+a.name,'Goal: '+GOALS[Math.min(stage,END)]].concat(inv.length?['Carrying: '+inv.join(', ')]:[]);
        ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(8,8,W-16,rows.length*16+8,10);ctx.fill();ctx.textAlign='left';rows.forEach((r,i)=>{ctx.fillStyle=['#fff3e6','#ffe48a','#bfe9ee'][i];ctx.fillText(r,16,23+i*16)});
        if(hint&&!talk){ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='center';const hw=ctx.measureText(hint).width+20;ctx.fillStyle='#fffaf1ee';ctx.beginPath();ctx.roundRect(W/2-hw/2,G0-150,hw,24,12);ctx.fill();ctx.fillStyle='#0e2f3a';ctx.fillText(hint,W/2,G0-133)}
        if(talk){ctx.font='700 14px Nunito,sans-serif';const words=talk.text.split(' '),L=[];let cur='';for(const w of words){if(ctx.measureText(cur+' '+w).width>W-64){L.push(cur);cur=w}else cur=cur?cur+' '+w:w}L.push(cur);
          const bh=L.length*19+50,by=vh*.18;ctx.fillStyle='#fffaf1f5';ctx.beginPath();ctx.roundRect(16,by,W-32,bh,14);ctx.fill();ctx.strokeStyle='#0e2f3a';ctx.lineWidth=2.5;ctx.stroke();ctx.textAlign='left';
          ctx.fillStyle='#c8553d';ctx.font='400 17px "Lilita One",sans-serif';ctx.fillText(talk.who.name,30,by+24);ctx.fillStyle='#0e2f3a';ctx.font='700 14px Nunito,sans-serif';L.forEach((l,i)=>ctx.fillText(l,30,by+46+i*19));ctx.fillStyle='#6b7c85';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='right';ctx.fillText('▲ or Jump to close',W-30,by+bh-8)}
        ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.min(1,2.2-p.t);ctx.font='400 22px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,vh*.42-p.t*14);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,W/2,vh*.42-p.t*14)}ctx.globalAlpha=1;
        if(fadeTo||fade<0){ctx.fillStyle=`rgba(14,47,58,${fadeTo?Math.min(1,fade):-fade/.35})`;ctx.fillRect(0,0,W,vh)}
      }
    };
  }
});
})();
