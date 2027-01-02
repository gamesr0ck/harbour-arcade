// Seaglass Saga: an original real-time action adventure. You and two friends (Mira the healer, Tok the archer) explore
// Shellbrook village, the Whispering Woods, the Tidepool Caves and the Sunken Ruins to find 3 pieces of the shattered
// Seaglass. Attacks use a power gauge (wait for 100% for full damage, hold Attack to charge a special), weapons level up
// with orbs from bosses, and the Magic button opens a wheel of spells, weapons and items. Progress saves in S.saga.
(()=>{
const A=Arcade,W=A.W,TS=28,CW=34,CH=26;
const AREAS=[
  {id:'village',name:'Shellbrook Village',safe:1,floor:['#7cc46a','#74bb62'],wall:'#3f8f3a',path:'#d9c38a',music:'hub'},
  {id:'woods',name:'Whispering Woods',floor:['#5da34f','#579a49'],wall:'#2c6a2a',path:'#b8a06a',lv:1},
  {id:'caves',name:'Tidepool Caves',floor:['#5e6b78','#56636f'],wall:'#2e3640',path:'#7d8a97',lv:2,water:1},
  {id:'ruins',name:'Sunken Ruins',floor:['#6a8aa0','#627f95'],wall:'#33475a',path:'#a9c0d6',lv:3,water:1}];
// exits: [edge, to area, needs shards]
const EXITS={village:[['n',1,0]],woods:[['s',0,0],['n',2,1]],caves:[['s',1,0],['e',3,2]],ruins:[['w',2,0]]};
const FOES={
  puff:{name:'Puffball',hp:14,atk:5,sp:40,r:11,xp:4,gold:2,col:'#ff8fb1',kind:'hop'},
  bee:{name:'Buzzbee',hp:10,atk:6,sp:85,r:9,xp:5,gold:2,col:'#ffc93c',kind:'weave'},
  shroom:{name:'Sporecap',hp:18,atk:6,sp:0,r:12,xp:6,gold:3,col:'#c8553d',kind:'shoot'},
  crab:{name:'Rockcrab',hp:30,atk:9,sp:45,r:13,xp:8,gold:4,col:'#d9563c',kind:'chase'},
  bat:{name:'Cave bat',hp:16,atk:8,sp:95,r:10,xp:7,gold:3,col:'#7d6aa8',kind:'weave'},
  eel:{name:'Spark eel',hp:24,atk:10,sp:0,r:12,xp:9,gold:4,col:'#4f8fe8',kind:'shoot'},
  ghost:{name:'Ghostfish',hp:30,atk:12,sp:55,r:12,xp:11,gold:5,col:'#bfe9ee',kind:'chase',ghost:1},
  mage:{name:'Drowned mage',hp:34,atk:13,sp:30,r:12,xp:13,gold:6,col:'#b48cff',kind:'mage'},
  beetle:{name:'Thorn Beetle',hp:320,atk:12,sp:60,r:26,xp:60,gold:40,col:'#5d9a4a',kind:'boss1',boss:1},
  hermit:{name:'Stone Hermit',hp:460,atk:13,sp:70,r:30,xp:110,gold:70,col:'#9aa7b4',kind:'boss2',boss:1},
  wyrm:{name:'Tide Wyrm',hp:820,atk:18,sp:80,r:32,xp:200,gold:120,col:'#2a9d8f',kind:'boss3',boss:1}};
const SPAWNS={woods:['puff','puff','bee','shroom'],caves:['crab','bat','bat','eel','puff'],ruins:['ghost','mage','eel','crab','bat']};
const BOSSOF={woods:'beetle',caves:'hermit',ruins:'wyrm'};
const WEAP={sword:{name:'Coral sword',icon:'🗡️',reach:34,arc:1.9,dmg:1},spear:{name:'Driftwood spear',icon:'🔱',reach:52,arc:.7,dmg:1.15},bow:{name:'Gull bow',icon:'🏹',reach:0,arc:0,dmg:.9,shot:1}};
const SPELLS={heal:{name:'Heal',icon:'💚',mp:4,desc:'Heals the friend who needs it most'},spark:{name:'Spark',icon:'⚡',mp:5,desc:'Lightning hits nearby monsters'},wave:{name:'Tide wave',icon:'🌊',mp:8,desc:'A wave hits every monster on screen'}};
const ITEMS={candy:{name:'Sea candy',icon:'🍬',desc:'Heals 60 for everyone',cost:12},herb:{name:'Wake-up herb',icon:'🌿',desc:'Wakes a knocked-out friend',cost:20}};
const STORY={
  intro:[['Elder Coral','Wake up! Something terrible happened last night.'],['Elder Coral','The Seaglass that keeps our sea bright broke into 3 pieces!'],['Elder Coral','Monsters took them: one in the Whispering Woods, one in the Tidepool Caves and one in the Sunken Ruins.'],['Mira','We\'ll go with you! I can heal, and Tok is great with a bow.'],['Tok','Remember: wait for the power gauge to reach 100% for the strongest hits!'],['Elder Coral','The woods are north of the village. Rest at the inn when you need to. Good luck!']],
  beetle:[['Mira','We beat the Thorn Beetle! It dropped the first Seaglass piece!'],['Tok','I feel a new power... You learned the Spark spell! And the spear!'],['Mira','The path north to the Tidepool Caves is open now.']],
  hermit:[['Tok','The Stone Hermit is beaten! Second Seaglass piece!'],['Mira','You learned Tide wave! And look, a bow!'],['Tok','The caves go east to the Sunken Ruins. One more piece!']],
  wyrm:[['Mira','The Tide Wyrm is gone... we have all 3 pieces!'],['Elder Coral','You did it! The Seaglass shines again and the sea is bright!'],['Elder Coral','Shellbrook will tell this story for a hundred years. Thank you, heroes!']]};
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
// build an area: 0 floor, 1 wall, 2 path, 3 water, 4 house
function build(ai){const AR=AREAS[ai],r=rng(77+ai*131),g=Array.from({length:CH},()=>Array(CW).fill(0));
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){if(x===0||y===0||x===CW-1||y===CH-1)g[y][x]=1;else if(!AR.safe&&r()<.16)g[y][x]=1;else if(AR.water&&r()<.04)g[y][x]=3}
  // clumps
  if(!AR.safe)for(let i=0;i<14;i++){const cx=2+Math.floor(r()*(CW-4)),cy=2+Math.floor(r()*(CH-4)),k=AR.water&&i%3===0?3:1;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(r()<.7)g[cy+dy][cx+dx]=k}
  const mid={x:CW>>1,y:CH>>1},ex={},pts=[mid];
  for(const [e] of EXITS[AR.id]){const p=e==='n'?{x:CW>>1,y:0}:e==='s'?{x:CW>>1,y:CH-1}:e==='e'?{x:CW-1,y:CH>>1}:{x:0,y:CH>>1};ex[e]=p;pts.push(p)}
  const boss=BOSSOF[AR.id]?{x:AR.id==='caves'?6:CW-7,y:5}:null;if(boss)pts.push(boss);
  const carve=(a,b)=>{let x=a.x,y=a.y;const step=()=>{for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const yy=A.clamp(y+dy,0,CH-1),xx=A.clamp(x+dx,0,CW-1);if(g[yy][xx]!==4)g[yy][xx]=2}};while(x!==b.x){step();x+=Math.sign(b.x-x)}while(y!==b.y){step();y+=Math.sign(b.y-y)}step()};
  for(const p of pts)if(p!==mid)carve(mid,p);
  // exits must sit on the border: re-open the edge tiles
  for(const p of Object.values(ex)){for(let d=-1;d<=1;d++){const x=A.clamp(p.x+(p.y===0||p.y===CH-1?d:0),0,CW-1),y=A.clamp(p.y+(p.x===0||p.x===CW-1?d:0),0,CH-1);g[y][x]=2}}
  // boss arena: clear a room
  if(boss)for(let dy=-3;dy<=3;dy++)for(let dx=-4;dx<=4;dx++){const x=boss.x+dx,y=boss.y+dy;if(x>0&&y>0&&x<CW-1&&y<CH-1)g[y][x]=0}
  const houses=[];if(AR.safe){for(const [hx,hy,w,h,kind] of[[5,4,5,4,'inn'],[24,4,5,4,'shop'],[5,16,5,4,'elder'],[24,16,5,4,'home']]){for(let y=hy;y<hy+h;y++)for(let x=hx;x<hx+w;x++)g[y][x]=4;houses.push({x:hx,y:hy,w,h,kind,door:{x:hx+(w>>1),y:hy+h}});g[hy+h][hx+(w>>1)]=2}
    carve(mid,{x:7,y:8});carve(mid,{x:26,y:8});carve(mid,{x:7,y:20});carve(mid,{x:26,y:20});for(let i=0;i<10;i++){const x=2+Math.floor(r()*(CW-4)),y=2+Math.floor(r()*(CH-4));if(g[y][x]===0)g[y][x]=1}}
  // flood fill from the middle: unreachable floor becomes wall so monsters never spawn where you can't go
  const seen=Array.from({length:CH},()=>Array(CW).fill(false)),q=[mid];seen[mid.y][mid.x]=true;while(q.length){const p=q.pop();for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,y=p.y+dy;if(x<0||y<0||x>=CW||y>=CH||seen[y][x]||g[y][x]===1||g[y][x]===4||g[y][x]===3)continue;seen[y][x]=true;q.push({x,y})}}
  const open=[];for(let y=1;y<CH-1;y++)for(let x=1;x<CW-1;x++){if((g[y][x]===0||g[y][x]===2)&&!seen[y][x])g[y][x]=1;if((g[y][x]===0||g[y][x]===2)&&seen[y][x])open.push({x,y})}
  const deco=[];for(let i=0;i<60;i++){const p=open[Math.floor(r()*open.length)];if(g[p.y][p.x]===0)deco.push({x:p.x*TS+r()*TS,y:p.y*TS+r()*TS,k:Math.floor(r()*3)})}
  const shrine=AR.safe?null:(()=>{const e=Object.values(ex)[0];let best=null,bd=1e9;for(const p of open){const d=Math.abs(p.x-e.x)+Math.abs(p.y-e.y);if(d>=3&&d<bd&&g[p.y][p.x]!==3){bd=d;best=p}}return best})();
  const chests=[];if(!AR.safe){for(let i=0;i<3;i++){let p,t=0;do{p=open[Math.floor(r()*open.length)];t++}while(t<50&&(Math.hypot(p.x-mid.x,p.y-mid.y)<6||g[p.y][p.x]===3));chests.push({x:p.x*TS+TS/2,y:p.y*TS+TS/2,id:AR.id+i,k:i===0?'herb':i===1?'candy':'gold'})}}
  return{g,ex,boss,houses,open,deco,shrine,chests,mid}}
const MAPS=AREAS.map((_,i)=>build(i));

// Normal enemies get stronger in every new area. MAGE: the angles of a mage's bolts
const areaMul=lv=>1+(lv-1)*.35,MAGE=[-.25,0,.25];
// The numbers for the stat book (js/books.js)
A.STATS.saga={FOES,AREAS,SPAWNS,BOSSOF,WEAP,SPELLS,ITEMS,areaMul,MAGE};
A.register({
  id:'saga',name:'Seaglass Saga',tag:'Action adventure! Fight in real time with two friends, cast spells and beat 3 guardians.',
  blurb:'The Seaglass that keeps the sea bright has shattered! Explore the Whispering Woods, the Tidepool Caves and the Sunken Ruins with Mira and Tok. Fight monsters in real time, wait for your power gauge to fill for strong hits, hold Attack to charge a special, level up your weapons and cast spells from the magic wheel. Beat the 3 guardians to bring the Seaglass home!',
  how:['Move with the arrows. Attack with Space or the Attack button','The power gauge under your health refills after each swing. At 100% you hit hardest','Hold Attack after the gauge is full to charge a special move, then let go','Magic (X or C) opens the wheel: pick spells, swap weapons and use items. The game pauses while it is open','Walk into the inn, shop and the elder in Shellbrook. Blue shrines heal you and save your game'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Attack',petLabel:'Magic',topdown:true,
  fmt:s=>s+(s===1?' piece':' pieces'),
  opts:[{key:'sagaSave',label:'Saved game',items:['Continue','New game'],showIf:()=>!!(A.S.saga&&A.S.saga.v===1)}],
  thumb(c,w,h){c.fillStyle='#5da34f';c.fillRect(0,0,w,h);c.fillStyle='#2c6a2a';for(const [x,y] of[[10,10],[100,14],[16,66],[96,70]]){c.beginPath();c.arc(x,y,12,0,7);c.fill()}
    c.fillStyle='#b8a06a';c.fillRect(0,40,w,10);c.fillStyle='#bfe9ee';c.beginPath();c.moveTo(60,6);c.lineTo(68,20);c.lineTo(60,34);c.lineTo(52,20);c.fill();c.fillStyle='#ffffff99';c.fillRect(57,14,3,8);
    c.fillStyle='#ff8fb1';c.beginPath();c.ellipse(90,52,9,7,0,0,7);c.fill();c.fillStyle='#14303a';c.fillRect(87,50,2,2);c.fillRect(92,50,2,2);
    c.save();c.translate(50,60);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.strokeStyle='#e0e6ea';c.lineWidth=3;c.beginPath();c.moveTo(60,48);c.lineTo(74,36);c.stroke()},
  create(env){
    const S=A.S,st=env.stats;
    const fresh=()=>({v:1,area:0,x:(CW>>1)*TS+TS/2,y:(CH>>1)*TS+TS/2+40,lv:1,xp:0,gold:0,shards:0,weap:{sword:1},wlv:{sword:1,spear:1,bow:1},wxp:{sword:0,spear:0,bow:0},eq:'sword',spells:{heal:1},slv:{heal:1,spark:1,wave:1},items:{candy:3,herb:1},opened:[],beaten:[],intro:false,mira:{lv:1},tok:{lv:1},armor:0});
    if(A.opt('sagaSave')===1||!S.saga||S.saga.v!==1){S.saga=fresh();if(S.opt)S.opt.sagaSave=0}
    const P=Object.assign(fresh(),JSON.parse(JSON.stringify(S.saga)));
    const maxHp=lv=>40+lv*12+P.armor*15,maxMp=lv=>10+lv*3;
    const mk=(name,look,role)=>({name,look,role,x:P.x,y:P.y,hp:0,mp:0,face:1,dir:{x:0,y:1},gauge:1,swing:0,cd:Math.random(),down:false,hit:0,kx:0,ky:0,trail:[]});
    const hero=mk('You',env.look,'hero'),mira=mk('Mira',{body:'#c46a8a',hat:'bow',face:'smile'},'heal'),tok=mk('Tok',{body:'#e8a33c',hat:'cap'},'archer');
    const party=[hero,mira,tok];const lvOf=m=>m===hero?P.lv:m===mira?P.lv:P.lv;
    const fullHeal=()=>{for(const m of party){m.max=maxHp(lvOf(m))-(m===hero?0:10);m.hp=m.max;m.mmax=maxMp(lvOf(m))+(m===mira?6:0);m.mp=m.mmax;m.down=false}};fullHeal();
    let area=P.area,M=MAPS[area],AR=AREAS[area],foes=[],shots=[],parts=[],pops=[],talkQ=[],talkCb=null,wheel=null,toastT=0,toastTxt='',done=false,camX=0,camY=0,charge=0,holdT=0,flash=0,shake=0,time=0,bossFight=null,deadT=0,goldRun=0;
    const sfx=n=>A.sfx&&A.sfx(n),pop=(x,y,t,c)=>pops.push({x,y,t,c,a:0}),toast=t=>{toastTxt=t;toastT=2.6};
    const tile=(px,py)=>{const x=Math.floor(px/TS),y=Math.floor(py/TS);if(x<0||y<0||x>=CW||y>=CH)return 1;return M.g[y][x]};
    const solidAt=(px,py,ghost)=>{const t=tile(px,py);return t===1||t===4||(t===3&&!ghost)};
    const solid=(x,y,r,ghost)=>solidAt(x-r,y-r,ghost)||solidAt(x+r,y-r,ghost)||solidAt(x-r,y+r,ghost)||solidAt(x+r,y+r,ghost);
    const move=(o,dx,dy,r,ghost)=>{if(!solid(o.x+dx,o.y,r,ghost))o.x+=dx;if(!solid(o.x,o.y+dy,r,ghost))o.y+=dy};
    function save(){Object.assign(S.saga,JSON.parse(JSON.stringify({...P,area,x:Math.round(hero.x),y:Math.round(hero.y)})));A.save()}
    function talk(lines,cb){talkQ=lines.slice();talkCb=cb||null}
    function spawnFoes(){foes=[];const pool=SPAWNS[AR.id];if(!pool)return;const lvA=AR.lv;const n=16+lvA*3;
      for(let i=0;i<n;i++){let p,t=0;do{p=M.open[Math.floor(Math.random()*M.open.length)];t++}while(t<40&&(Math.hypot(p.x*TS-hero.x,p.y*TS-hero.y)<200||M.g[p.y][p.x]===3||M.boss&&Math.abs(p.x-M.boss.x)<6&&Math.abs(p.y-M.boss.y)<5));
        foes.push(mkFoe(pool[i%pool.length],p.x*TS+TS/2,p.y*TS+TS/2))}
      const bk=BOSSOF[AR.id];if(bk&&!P.beaten.includes(bk))foes.push(mkFoe(bk,M.boss.x*TS+TS/2,M.boss.y*TS+TS/2))}
    function mkFoe(k,x,y){const F=FOES[k],sc=F.boss?1:areaMul(AR.lv);return{k,F,x,y,hx:x,hy:y,hp:Math.round(F.hp*sc),max:Math.round(F.hp*sc),atk:F.atk*sc,cd:A.rnd(.5,2),hit:0,kx:0,ky:0,ph:Math.random()*6,stun:0,awake:!F.boss,phase:1,t:0}}
    function arrive(ai,from){area=ai;M=MAPS[ai];AR=AREAS[ai];P.area=ai;const back={n:'s',s:'n',e:'w',w:'e'}[from];let p=M.ex[back]||M.mid;
      const off=back==='n'?[0,1.6]:back==='s'?[0,-1.6]:back==='e'?[-1.6,0]:[1.6,0];hero.x=p.x*TS+TS/2+off[0]*TS+(back==='n'||back==='s'?TS/2:0);hero.y=p.y*TS+TS/2+off[1]*TS+(back==='e'||back==='w'?TS/2:0);
      if(!from){hero.x=P.x;hero.y=P.y}for(const m of party){m.x=hero.x;m.y=hero.y;m.trail=[]}shots=[];bossFight=null;spawnFoes();toast(AR.name);if(from)A.music&&A.music(AR.safe?'hub':'play');save()}
    // ---------- combat ----------
    const wDmg=m=>{const w=m===hero?P.eq:m===tok?'bow':'sword';return (6+P.lv*2.2)*(WEAP[w].dmg)*(1+.25*((m===hero?P.wlv[w]:1)-1))*(m===hero?(st.speed>1?1.05:1):.7)};
    function hurtFoe(f,n,from,kb){if(f.hp<=0)return;if(f.k==='hermit'&&f.shell){pop(f.x,f.y-20,'Blocked!','#bfe9ee');sfx('hit');return}
      n=Math.max(1,Math.round(n*(0.9+Math.random()*.2)));f.hp-=n;f.hit=.15;f.stun=Math.max(f.stun,.18);if(from&&kb){const a=Math.atan2(f.y-from.y,f.x-from.x);f.kx=Math.cos(a)*kb*(f.F.boss?.2:1);f.ky=Math.sin(a)*kb*(f.F.boss?.2:1)}
      pop(f.x,f.y-f.F.r-6,String(n),'#fff');sfx('hit');if(!f.awake&&f.F.boss){f.awake=true}
      if(f.hp<=0){A.puff(parts,f.x,f.y,f.F.boss?40:14,f.F.col,f.F.boss?240:140);shake=f.F.boss?.5:.1;P.xp+=f.F.xp;P.gold+=f.F.gold;goldRun+=f.F.gold;pop(f.x,f.y-24,'+'+f.F.gold+' gold','#ffc93c');
        if(Math.random()<.08)drops.push({x:f.x,y:f.y,k:Math.random()<.6?'candy':'herb',t:12});
        while(P.xp>=xpNeed()){P.xp-=xpNeed();P.lv++;const oh=party.map(m=>m.hp);fullHeal();party.forEach((m,i)=>{if(oh[i]<=0&&!m.down)m.hp=m.max});toast('Level up! Level '+P.lv);sfx('level')}
        if(f.F.boss)bossDown(f)}}
    let drops=[];
    const xpNeed=()=>20+P.lv*P.lv*8;
    function bossDown(f){P.beaten.push(f.k);P.shards++;bossFight=null;
      if(f.k==='beetle'){P.spells.spark=1;P.weap.spear=1;P.wlv.sword++}else if(f.k==='hermit'){P.spells.wave=1;P.weap.bow=1;P.wlv.spear++;P.wlv.sword++}else{P.wlv.bow++}
      fullHeal();save();sfx('win');talk(STORY[f.k],()=>{if(f.k==='wyrm')end(true)})}
    function heroAttack(power,special){const w=P.eq,Wp=WEAP[w],d=hero.dir,ang=Math.atan2(d.y,d.x),dmg=wDmg(hero)*(.25+.75*power)*(special?1.6+.6*special:1);hero.swing=.22;hero.gauge=0;sfx(special?'boom':'jump');
      P.wxp[w]=(P.wxp[w]||0)+1;
      if(Wp.shot){const n=special?3+special:1;for(let i=0;i<n;i++){const a=ang+(i-(n-1)/2)*.18;shots.push({x:hero.x,y:hero.y-8,vx:Math.cos(a)*360,vy:Math.sin(a)*360,dmg,t:0,good:1,col:'#ffe48a'})}return}
      const reach=Wp.reach+(special?18*special:0),arc=special&&w==='sword'?Math.PI*2:Wp.arc;
      for(const f of foes){if(f.hp<=0)continue;const dx=f.x-hero.x,dy=f.y-hero.y,dist=Math.hypot(dx,dy);if(dist>reach+f.F.r)continue;let da=Math.atan2(dy,dx)-ang;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>arc/2+.25)continue;hurtFoe(f,dmg,hero,power>=1?160:60)}
      if(special){A.puff(parts,hero.x+Math.cos(ang)*20,hero.y+Math.sin(ang)*20,18,w==='sword'?'#ffe48a':'#bfe9ee',160);shake=.15}}
    function castSpell(id){const Sp=SPELLS[id],caster=id==='heal'&&mira.hp>0?mira:hero;if(caster.mp<Sp.mp){toast((caster===mira?'Mira':'You')+' need'+(caster===mira?'s':'')+' more magic (MP)');return false}
      caster.mp-=Sp.mp;const lvS=P.slv[id]||1;P.slv[id]=Math.min(5,lvS+(Math.random()<.2?1:0));sfx('rare');
      if(id==='heal'){const t=party.filter(m=>!m.down).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];const n=Math.round(20+P.lv*5+lvS*6);t.hp=Math.min(t.max,t.hp+n);pop(t.x,t.y-30,'+'+n,'#7ee08a');A.puff(parts,t.x,t.y-10,14,'#7ee08a',90)}
      else if(id==='spark'){let n=0;for(const f of foes){if(f.hp<=0||Math.hypot(f.x-hero.x,f.y-hero.y)>170)continue;bolts.push({x1:hero.x,y1:hero.y-20,x2:f.x,y2:f.y,t:.3});hurtFoe(f,14+P.lv*3+lvS*4,hero,80);if(++n>=4)break}if(!n)toast('No monsters close enough')}
      else{flash=.4;shake=.3;for(const f of foes){if(f.hp<=0)continue;if(Math.abs(f.x-camX-W/2)<W/2+20&&Math.abs(f.y-camY-env.viewH/2)<env.viewH/2+20)hurtFoe(f,18+P.lv*3+lvS*5,hero,120)}}
      return true}
    let bolts=[];
    function useItem(id){if(!P.items[id]){toast('None left');return}
      if(id==='candy'){P.items.candy--;for(const m of party)if(!m.down){m.hp=Math.min(m.max,m.hp+60);pop(m.x,m.y-30,'+60','#7ee08a')}sfx('coin')}
      else{const d=party.find(m=>m.down);if(!d){toast('Nobody is knocked out');return}P.items.herb--;d.down=false;d.hp=Math.round(d.max/2);pop(d.x,d.y-30,'Awake!','#7ee08a');sfx('level')}}
    function hurtMember(m,n,src){if(m.down||m.hit>0)return;n=Math.max(1,Math.round(n*(1-.06*P.armor)));m.hp-=n;m.hit=.6;pop(m.x,m.y-30,String(n),'#ff5a6e');if(src){const a=Math.atan2(m.y-src.y,m.x-src.x);m.kx=Math.cos(a)*180;m.ky=Math.sin(a)*180}
      if(m===hero)shake=Math.max(shake,.12);sfx('hit');if(m.hp<=0){m.hp=0;m.down=true;toast(m.name==='You'?'You are knocked out!':m.name+' is knocked out! Use a Wake-up herb');if(m===hero){const o=party.find(x=>!x.down&&x!==hero);if(o){/* a friend takes over until you wake */}}}}
    function end(won){if(done)return;done=true;const g=Math.min(500,goldRun+(won?200:0));goldRun=0;save();
      env.finish({score:P.shards,big:won?'Seaglass restored!':P.shards+' of 3 pieces',title:won?'You saved Shellbrook!':'Adventure saved',cleared:won,lines:[`Level ${P.lv} · ${P.shards} of 3 Seaglass pieces`,`Weapons: ${Object.keys(P.weap).map(w=>WEAP[w].name+' Lv '+P.wlv[w]).join(', ')}`],gold:g,delay:600})}
    // ---------- interact ----------
    function interact(){if(AR.safe){for(const h of M.houses){const dx=h.door.x*TS+TS/2-hero.x,dy=h.door.y*TS+TS/2-hero.y;if(Math.hypot(dx,dy)>34)continue;
        if(h.kind==='inn'){talk([['Innkeeper Pearl','Rest well! Everyone is healed and your adventure is saved.']],()=>{fullHeal();save();sfx('level')});return true}
        if(h.kind==='shop'){wheel={shop:1,i:0};return true}
        if(h.kind==='elder'){talk(P.shards>=3?[['Elder Coral','The Seaglass shines again! You are true heroes.']]:[['Elder Coral',`You have ${P.shards} of 3 Seaglass pieces. ${['The woods are north.','The caves are north of the woods.','The ruins are east of the caves.'][P.shards]}`]]);return true}
        if(h.kind==='home'){homeAsk=true;talk([['Home','Do you want to take your gold home to the arcade? (Your adventure is saved.)'],['Home',`You found ${goldRun} gold this trip. Press Attack to go home, or Magic to stay.`]]);return true}}}
      if(M.shrine){const sx=M.shrine.x*TS+TS/2,sy=M.shrine.y*TS+TS/2;if(Math.hypot(sx-hero.x,sy-hero.y)<34){fullHeal();save();sfx('level');toast('The shrine heals everyone and saves your game');A.puff(parts,sx,sy,20,'#bfe9ee',120);return true}}
      for(const c of M.chests){if(P.opened.includes(c.id)||Math.hypot(c.x-hero.x,c.y-hero.y)>30)continue;P.opened.push(c.id);sfx('chest');A.puff(parts,c.x,c.y,18,'#ffc93c',140);
        if(c.k==='gold'){const g=20*AR.lv;P.gold+=g;goldRun+=g;toast(`Treasure! ${g} gold`)}else{P.items[c.k]=(P.items[c.k]||0)+2;toast(`Treasure! 2 × ${ITEMS[c.k].name}`)}save();return true}
      return false}
    let homeAsk=false;
    if(!P.intro)talk(STORY.intro,()=>{P.intro=true;save()});
    arrive(area,null);
    // ---------- wheel ----------
    function wheelItems(){if(wheel.shop)return[...Object.keys(ITEMS).map(k=>({k:'buy',id:k,icon:ITEMS[k].icon,name:`${ITEMS[k].name} (${ITEMS[k].cost} gold)`,desc:ITEMS[k].desc+` · you have ${P.items[k]||0}`})),{k:'buy',id:'armor',icon:'🛡️',name:`Shell armor ${P.armor+1} (${60+P.armor*60} gold)`,desc:'Everyone takes less damage'},{k:'close',icon:'✖',name:'Leave the shop',desc:''}];
      return[...Object.keys(P.spells).map(k=>({k:'spell',id:k,icon:SPELLS[k].icon,name:`${SPELLS[k].name} Lv ${P.slv[k]} (${SPELLS[k].mp} MP)`,desc:SPELLS[k].desc})),
        ...Object.keys(P.weap).map(k=>({k:'weap',id:k,icon:WEAP[k].icon,name:`${WEAP[k].name} Lv ${P.wlv[k]}${P.eq===k?' (holding)':''}`,desc:k==='sword'?'Wide swing. Charge: spin attack':k==='spear'?'Long reach. Charge: big thrust':'Shoots arrows. Charge: many arrows'})),
        ...Object.keys(ITEMS).map(k=>({k:'item',id:k,icon:ITEMS[k].icon,name:`${ITEMS[k].name} × ${P.items[k]||0}`,desc:ITEMS[k].desc}))]}
    function wheelPick(it){if(it.k==='close'){wheel=null;return}
      if(it.k==='buy'){const c=it.id==='armor'?60+P.armor*60:ITEMS[it.id].cost;if(it.id==='armor'&&P.armor>=4){toast('Best armor already!');return}if(P.gold<c){toast('Not enough gold');return}P.gold-=c;goldRun=Math.max(0,goldRun-c);if(it.id==='armor'){P.armor++;fullHeal()}else P.items[it.id]=(P.items[it.id]||0)+1;sfx('buy');save();return}
      wheel=null;if(it.k==='spell')castSpell(it.id);else if(it.k==='weap'){P.eq=it.id;toast(WEAP[it.id].name+' ready!')}else useItem(it.id)}
    // weapon level ups from use
    function weapXp(){const w=P.eq,need=40*P.wlv[w];if(P.wlv[w]<5&&(P.wxp[w]||0)>=need){P.wxp[w]-=need;P.wlv[w]++;toast(`${WEAP[w].name} reached level ${P.wlv[w]}! Charge goes higher.`);sfx('level')}}
    return{
      get dbg(){return{P,hero,mira,tok,party,get foes(){return foes},get area(){return area},get talkQ(){return talkQ},get wheel(){return wheel},arrive,M:()=>M,MAPS,interact,castSpell,useItem,wheelItems,wheelPick,heroAttack,tp:(x,y)=>{hero.x=x;hero.y=y;for(const m of party){m.x=x;m.y=y}},end,skip:()=>{talkQ=[];homeAsk=false;if(talkCb){const c=talkCb;talkCb=null;c()}},get bossFight(){return bossFight}}},
      update(dt){time+=dt;parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.a+=dt)<.9);toastT=Math.max(0,toastT-dt);flash=Math.max(0,flash-dt);shake=Math.max(0,shake-dt);bolts=bolts.filter(b=>(b.t-=dt)>0);
        const k=env.keys,atk=env.hit('jump'),mg=env.hit('pet');if(done)return;
        if(talkQ.length){if(atk||mg){if(homeAsk&&talkQ.length===1){homeAsk=false;talkQ=[];if(atk){end(false);return}return}talkQ.shift();if(!talkQ.length&&talkCb){const c=talkCb;talkCb=null;c()}}return}
        if(wheel){const its=wheelItems();if(env.hit('left')||env.hit('up'))wheel.i=(wheel.i+its.length-1)%its.length;if(env.hit('right')||env.hit('down'))wheel.i=(wheel.i+1)%its.length;if(atk)wheelPick(its[wheel.i%its.length]);else if(mg)wheel=null;return}
        if(mg){wheel={i:0};sfx('click');return}
        // party wiped: back to the last save
        if(party.every(m=>m.down)){deadT+=dt;if(deadT>1.5){deadT=0;const s=S.saga;P.gold=Math.floor(P.gold*.8);goldRun=Math.floor(goldRun*.8);fullHeal();talk([['','Everyone fainted... The sea spirits carried you to safety.'],['','You lost a little gold.']]);area=-1;const ai=s.area;P.x=s.x;P.y=s.y;arrive(ai,null)}return}
        // ---- hero (when knocked out, Mira takes the lead) ----
        const lead=hero.down?party.find(m=>!m.down):hero;
        let dx=(k.right?1:0)-(k.left?1:0),dy=(k.down?1:0)-(k.up?1:0);const l=Math.hypot(dx,dy);if(l){dx/=l;dy/=l;lead.dir={x:dx,y:dy};if(dx)lead.face=Math.sign(dx)}
        const sp=(110+12*(st.speed-1)*10)*(charge>0?.5:1);if(!lead.swing||lead.swing<.1)move(lead,dx*sp*dt+lead.kx*dt,dy*sp*dt+lead.ky*dt,9);
        // power gauge and charging
        hero.gauge=Math.min(1,hero.gauge+dt/(P.eq==='spear'?1.1:P.eq==='bow'?.9:1));hero.swing=Math.max(0,hero.swing-dt);
        if(!hero.down){if(atk){if(interact())return;heroAttack(hero.gauge,0);holdT=0;charge=0}
          else if(k.jump&&hero.gauge>=1){holdT+=dt;if(holdT>.25){const mx=Math.min(P.wlv[P.eq]-1,4);const prev=Math.floor(charge);charge=Math.min(mx+.999,charge+dt/.8);if(mx<1){charge=0}else if(Math.floor(charge)>prev)sfx('click')}}
          else{if(charge>=1)heroAttack(1,Math.floor(charge));charge=0;holdT=0}}
        weapXp();
        // edges and exits
        if(lead===hero||true){for(const [e,to,need] of EXITS[AR.id]){const out=e==='n'?lead.y<TS*.6:e==='s'?lead.y>(CH-.6)*TS:e==='e'?lead.x>(CW-.6)*TS:lead.x<TS*.6;if(!out)continue;
          if(P.shards<need){toast(['','Find the Seaglass piece in this area to go on','Find the Seaglass piece in the caves to go on'][need]);lead.x=A.clamp(lead.x,TS*.6+2,(CW-.6)*TS-2);lead.y=A.clamp(lead.y,TS*.6+2,(CH-.6)*TS-2);continue}
          if(bossFight){lead.x=A.clamp(lead.x,TS,(CW-1)*TS);lead.y=A.clamp(lead.y,TS,(CH-1)*TS);continue}
          hero.x=lead.x;hero.y=lead.y;arrive(to,e);return}}
        // ---- friends follow and fight ----
        lead.trail.unshift({x:lead.x,y:lead.y});if(lead.trail.length>40)lead.trail.length=40;
        party.forEach((m,i)=>{m.hit=Math.max(0,m.hit-dt);m.kx*=.85;m.ky*=.85;if(m.down||m===lead)return;m.gauge=Math.min(1,m.gauge+dt/1.2);
          const near=foes.filter(f=>f.hp>0&&f.awake!==false||f.hp>0&&!f.F.boss).filter(f=>Math.hypot(f.x-m.x,f.y-m.y)<(m.role==='archer'?200:120)).sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y))[0];
          const slot=lead.trail[Math.min(lead.trail.length-1,i*10)]||lead;let tx=slot.x,ty=slot.y;
          if(m===hero&&lead!==hero){}else if(near&&m.role!=='archer'&&m!==hero){tx=near.x;ty=near.y}
          const d=Math.hypot(tx-m.x,ty-m.y);if(d>(near?26:14)){const s=Math.min(130,d*4);move(m,(tx-m.x)/d*s*dt+m.kx*dt,(ty-m.y)/d*s*dt+m.ky*dt,9);m.face=Math.sign(tx-m.x)||m.face}if(d>320){m.x=lead.x;m.y=lead.y}
          if(m===hero)return;
          // Mira heals
          if(m.role==='heal'){const low=party.filter(o=>!o.down).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];m.cd-=dt;if(low&&low.hp/low.max<.45&&m.mp>=4&&m.cd<=0){m.mp-=4;const n=18+P.lv*4;low.hp=Math.min(low.max,low.hp+n);pop(low.x,low.y-30,'+'+n,'#7ee08a');A.puff(parts,low.x,low.y-10,10,'#7ee08a',80);m.cd=3}
            m.mp=Math.min(m.mmax,m.mp+dt*.25)}
          if(near&&m.gauge>=1){if(m.role==='archer'){const a=Math.atan2(near.y-m.y,near.x-m.x);shots.push({x:m.x,y:m.y-8,vx:Math.cos(a)*330,vy:Math.sin(a)*330,dmg:wDmg(m),t:0,good:1,col:'#e8a33c'});m.gauge=0}
            else if(Math.hypot(near.x-m.x,near.y-m.y)<near.F.r+26){hurtFoe(near,wDmg(m),m,90);m.gauge=0;m.swing=.2}}
          m.swing=Math.max(0,m.swing-dt)});
        hero.hit=Math.max(0,hero.hit-dt);hero.kx*=.85;hero.ky*=.85;hero.mp=Math.min(hero.mmax,hero.mp+dt*.15);
        // ---- monsters ----
        for(const f of foes){if(f.hp<=0)continue;f.hit=Math.max(0,f.hit-dt);f.t+=dt;const F=f.F;
          if(F.boss&&!f.awake){if(Math.hypot(f.x-lead.x,f.y-lead.y)<170){f.awake=true;bossFight=f;sfx('alarm');toast(F.name+'!');A.music&&A.music('boss')}else continue}
          if(F.boss)bossFight=f;
          if(Math.abs(f.x-lead.x)>W*1.2||Math.abs(f.y-lead.y)>700)continue;
          f.x+=f.kx*dt;f.y+=f.ky*dt;if(solid(f.x,f.y,F.r*.7,F.ghost)){f.x-=f.kx*dt;f.y-=f.ky*dt}f.kx*=.88;f.ky*=.88;if(f.stun>0){f.stun-=dt;continue}
          const tgts=party.filter(m=>!m.down);let t=null,td=1e9;for(const m of tgts){const d=Math.hypot(m.x-f.x,m.y-f.y);if(d<td){td=d;t=m}}if(!t)continue;
          const a=Math.atan2(t.y-f.y,t.x-f.x),aggro=td<(F.boss?400:190);
          const go=(s,ang)=>move(f,Math.cos(ang)*s*dt,Math.sin(ang)*s*dt,F.r*.7,F.ghost);
          const touch=()=>{if(td<F.r+12){f.cd-=dt;if(f.cd<=0){hurtMember(t,f.atk,f);f.cd=1}}};
          if(F.kind==='hop'){if(aggro){const h=Math.sin(f.t*5+f.ph);if(h>0)go(F.sp*1.6,a)}else go(F.sp*.4,f.ph+f.t*.3);touch()}
          else if(F.kind==='weave'){if(aggro)go(F.sp,a+Math.sin(f.t*4+f.ph)*.9);else go(F.sp*.3,f.ph+f.t*.5);touch()}
          else if(F.kind==='chase'){if(aggro)go(F.sp,a);touch()}
          else if(F.kind==='shoot'){f.cd-=dt;if(aggro&&f.cd<=0){shots.push({x:f.x,y:f.y,vx:Math.cos(a)*150,vy:Math.sin(a)*150,dmg:f.atk,t:0,col:F.col});f.cd=2.2}}
          else if(F.kind==='mage'){f.cd-=dt;if(aggro&&f.cd<=0){for(const d of MAGE)shots.push({x:f.x,y:f.y,vx:Math.cos(a+d)*170,vy:Math.sin(a+d)*170,dmg:f.atk,t:0,col:'#b48cff'});f.cd=2.6;
              if(td<80){let p,tr=0;do{p=M.open[Math.floor(Math.random()*M.open.length)];tr++}while(tr<20&&Math.hypot(p.x*TS-f.x,p.y*TS-f.y)>200);A.puff(parts,f.x,f.y,10,'#b48cff',90);f.x=p.x*TS+TS/2;f.y=p.y*TS+TS/2}}}
          else{// bosses
            const ph=f.hp>f.max*.5?1:2;if(ph!==f.phase){f.phase=ph;sfx('alarm');toast(F.name+' is angry!');shake=.3}
            f.cd-=dt;f.cd2=(f.cd2??3)-dt;
            if(F.kind==='boss1'){if(f.chg>0){f.chg-=dt;go(F.sp*4.5,f.ca);if(td<F.r+14)hurtMember(t,f.atk*1.3,f)}else{go(F.sp*(ph===2?.8:.5),a);touch();if(f.cd2<=0){f.chg=.7;f.ca=a;f.cd2=ph===2?2.4:3.4;toast('The Thorn Beetle charges!')}
              if(f.cd<=0){const n=ph===2?10:6;for(let i=0;i<n;i++){const aa=i/n*Math.PI*2+f.t;shots.push({x:f.x,y:f.y,vx:Math.cos(aa)*130,vy:Math.sin(aa)*130,dmg:f.atk*.8,t:0,col:'#7ee08a'})}f.cd=ph===2?2:3}}}
            else if(F.kind==='boss2'){if(f.shell){f.shT-=dt;go(F.sp*2.6,f.sa);if(solid(f.x+Math.cos(f.sa)*F.r,f.y+Math.sin(f.sa)*F.r,4))f.sa=a+A.rnd(-.4,.4);if(td<F.r+12)hurtMember(t,f.atk,f);if(f.shT<=0){f.shell=false;f.cd2=ph===2?3:4.5}}
              else{go(F.sp*.35,a);touch();if(f.cd2<=0){f.shell=true;f.shT=ph===2?3:2.2;f.sa=a;toast('It hides in its shell and spins! Wait for it to come out')}
                if(f.cd<=0){for(const d of ph===2?[-.3,0,.3]:[0]){shots.push({x:f.x,y:f.y,vx:Math.cos(a+d)*190,vy:Math.sin(a+d)*190,dmg:f.atk,t:0,col:'#9aa7b4',big:1})}f.cd=1.8}}}
            else{// wyrm: swims around the arena, sprays and makes waves
              f.ang=(f.ang??0)+dt*(ph===2?.9:.6);const cx=M.boss.x*TS+TS/2,cy=M.boss.y*TS+TS/2+40,tx=cx+Math.cos(f.ang)*100,ty=cy+Math.sin(f.ang)*70;move(f,(tx-f.x)*2*dt,(ty-f.y)*2*dt,F.r*.6,true);touch();
              if(f.cd<=0){for(const d of[-.35,-.12,.12,.35])shots.push({x:f.x,y:f.y,vx:Math.cos(a+d)*180,vy:Math.sin(a+d)*180,dmg:f.atk*.8,t:0,col:'#7fd3c6'});f.cd=ph===2?1.5:2.2}
              if(f.cd2<=0){f.cd2=ph===2?4:6;const n=14;for(let i=0;i<n;i++){const aa=i/n*Math.PI*2;shots.push({x:f.x,y:f.y,vx:Math.cos(aa)*120,vy:Math.sin(aa)*120,dmg:f.atk,t:0,col:'#bfe9ee',big:1})}toast('Tidal ring!');
                if(ph===2&&foes.filter(x=>x.hp>0&&x.k==='ghost').length<4){for(const s of[-1,1])foes.push(mkFoe('ghost',f.x+s*60,f.y+60))}}}}}
        if(bossFight&&bossFight.hp<=0)bossFight=null;
        // ---- shots ----
        for(const s of shots){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(solidAt(s.x,s.y,true)&&tile(s.x,s.y)!==3){s.dead=1;continue}
          if(s.good){for(const f of foes){if(f.hp>0&&Math.hypot(f.x-s.x,f.y-s.y)<f.F.r+4){hurtFoe(f,s.dmg,s,70);s.dead=1;break}}}
          else for(const m of party){if(!m.down&&Math.hypot(m.x-s.x,m.y-10-s.y)<(s.big?14:11)){hurtMember(m,s.dmg,s);s.dead=1;break}}}
        shots=shots.filter(s=>!s.dead&&s.t<2.5);
        // drops
        for(const d of drops){d.t-=dt;if(Math.hypot(d.x-lead.x,d.y-lead.y)<20){P.items[d.k]=(P.items[d.k]||0)+1;d.t=0;pop(d.x,d.y-20,ITEMS[d.k].icon+' +1','#fff');sfx('coin')}}drops=drops.filter(d=>d.t>0);
        if(!bossFight&&this._mb){this._mb=0;A.music&&A.music(AR.safe?'hub':'play')}if(bossFight)this._mb=1;
        foes=foes.filter(f=>f.hp>0||f.F.boss);
      },
      hud(){return[['level','Lv '+P.lv],['gold','🪙'+P.gold],['seaglass',P.shards+'/3']]},
      draw(ctx,vh){const lead=hero.down?party.find(m=>!m.down)||hero:hero;
        camX+=((A.clamp(lead.x-W/2,0,CW*TS-W))-camX)*.2;camY+=((A.clamp(lead.y-vh*.5,0,CH*TS-vh))-camY)*.2;if(CH*TS<vh)camY=(CH*TS-vh)/2;const tt=performance.now()/1000;
        const sx=shake>0?A.rnd(-4,4)*shake/.3:0,sy=shake>0?A.rnd(-4,4)*shake/.3:0;
        ctx.fillStyle=AR.wall;ctx.fillRect(0,0,W,vh);ctx.save();ctx.translate(-Math.round(camX)+sx,-Math.round(camY)+sy);
        const x0=Math.max(0,Math.floor(camX/TS)-1),x1=Math.min(CW-1,Math.ceil((camX+W)/TS)+1),y0=Math.max(0,Math.floor(camY/TS)-1),y1=Math.min(CH-1,Math.ceil((camY+vh)/TS)+1);
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=M.g[y][x],px=x*TS,py=y*TS;
          if(t===2){ctx.fillStyle=AR.path;ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#00000010';if((x*7+y*3)%5===0)ctx.fillRect(px+6,py+8,5,3)}
          else if(t===3){ctx.fillStyle='#2a6f8f';ctx.fillRect(px,py,TS,TS);ctx.strokeStyle='#bfe9ee66';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px+4,py+10+Math.sin(tt*2+x)*2);ctx.quadraticCurveTo(px+14,py+6,px+24,py+10+Math.sin(tt*2+x)*2);ctx.stroke()}
          else{ctx.fillStyle=AR.floor[(x+y)%2];ctx.fillRect(px,py,TS,TS)}}
        // decorations
        for(const d of M.deco){if(d.x<camX-20||d.x>camX+W+20||d.y<camY-20||d.y>camY+vh+20)continue;ctx.fillStyle=AR.id==='woods'||AR.id==='village'?['#ff8fb1','#ffe48a','#f4f1e8'][d.k]:['#7d8a97','#a9c0d6','#7fd3c6'][d.k];ctx.beginPath();ctx.arc(d.x,d.y,2.5,0,7);ctx.fill()}
        // walls drawn as trees / rocks / pillars, sorted top to bottom
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=M.g[y][x],px=x*TS,py=y*TS;if(t!==1)continue;
          if(AR.id==='woods'||AR.id==='village'){ctx.fillStyle='#6b4a2b';ctx.fillRect(px+11,py+14,6,14);ctx.fillStyle=AR.wall;ctx.beginPath();ctx.arc(px+14,py+10,13,0,7);ctx.fill();ctx.fillStyle=A.shade(AR.wall,.18);ctx.beginPath();ctx.arc(px+10,py+6,6,0,7);ctx.fill()}
          else if(AR.id==='caves'){ctx.fillStyle=AR.wall;ctx.beginPath();ctx.roundRect(px+1,py+1,TS-2,TS-2,8);ctx.fill();ctx.fillStyle='#ffffff14';ctx.fillRect(px+5,py+4,10,4)}
          else{ctx.fillStyle=AR.wall;ctx.fillRect(px+2,py+2,TS-4,TS-4);ctx.fillStyle='#a9c0d644';ctx.fillRect(px+2,py+2,TS-4,4);ctx.fillStyle='#5d9a4a88';ctx.fillRect(px+4,py+TS-8,8,6)}}
        // houses
        for(const h of M.houses){const px=h.x*TS,py=h.y*TS,w=h.w*TS,hh=h.h*TS;ctx.fillStyle='#f4f1e8';ctx.fillRect(px+4,py+hh*.35,w-8,hh*.65);ctx.fillStyle=h.kind==='inn'?'#c8553d':h.kind==='shop'?'#2a9d8f':h.kind==='elder'?'#8a6a1d':'#5b7fd1';ctx.beginPath();ctx.moveTo(px-4,py+hh*.4);ctx.lineTo(px+w/2,py);ctx.lineTo(px+w+4,py+hh*.4);ctx.fill();
          ctx.fillStyle='#6b4a2b';ctx.fillRect(h.door.x*TS+6,py+hh-26,16,26);ctx.fillStyle='#bfe9ee';ctx.fillRect(px+16,py+hh*.5,14,12);ctx.fillRect(px+w-30,py+hh*.5,14,12);
          ctx.fillStyle='#14303a';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText({inn:'INN',shop:'SHOP',elder:'ELDER',home:'HOME'}[h.kind],px+w/2,py+hh*.35-4)}
        if(AR.safe){const sx2=(CW>>1)*TS+TS/2,sy2=(CH>>1)*TS-20;ctx.fillStyle='#9aa7b4';ctx.fillRect(sx2-14,sy2+10,28,14);ctx.save();ctx.translate(sx2,sy2+Math.sin(tt*2)*3);const pieces=P.shards;ctx.globalAlpha=.35+.65*pieces/3;ctx.fillStyle='#bfe9ee';ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(11,0);ctx.lineTo(0,18);ctx.lineTo(-11,0);ctx.fill();ctx.restore();ctx.globalAlpha=1}
        // shrine and chests and drops
        if(M.shrine){const x=M.shrine.x*TS+TS/2,y=M.shrine.y*TS+TS/2;const g=ctx.createRadialGradient(x,y,2,x,y,30);g.addColorStop(0,'#bfe9eeaa');g.addColorStop(1,'#bfe9ee00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,30,0,7);ctx.fill();ctx.fillStyle='#4f8fe8';ctx.beginPath();ctx.moveTo(x,y-18+Math.sin(tt*3)*2);ctx.lineTo(x+8,y);ctx.lineTo(x,y+8);ctx.lineTo(x-8,y);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('SHRINE',x,y+20)}
        for(const c of M.chests){const op=P.opened.includes(c.id);ctx.fillStyle='#8a5a2b';ctx.fillRect(c.x-11,c.y-6,22,14);ctx.fillStyle=op?'#5a3a1b':'#a8703a';ctx.fillRect(c.x-11,c.y-11,22,6);if(!op){ctx.fillStyle='#ffc93c';ctx.fillRect(c.x-2,c.y-8,4,6)}}
        for(const d of drops){ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText(ITEMS[d.k].icon,d.x,d.y+5)}
        // exits
        for(const [e,to,need] of EXITS[AR.id]){const p=M.ex[e],x=p.x*TS+TS/2,y=p.y*TS+TS/2;ctx.fillStyle=P.shards>=need?'#ffe48a':'#ff8fb1';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText((P.shards>=need?'→ ':'🔒 ')+AREAS[to].name,A.clamp(x,camX+60,camX+W-60),A.clamp(y+(e==='n'?24:e==='s'?-14:0),camY+60,camY+vh-30))}
        // sprites sorted by y
        const spr=[...foes.filter(f=>f.hp>0&&(f.awake||!f.F.boss||true)).map(f=>({y:f.y,f})),...party.map(m=>({y:m.y,m}))].sort((a,b)=>a.y-b.y);
        for(const s of spr){if(s.f)drawFoe(ctx,s.f,tt);else drawMember(ctx,s.m,tt)}
        for(const s of shots){ctx.fillStyle=s.col;ctx.beginPath();ctx.arc(s.x,s.y,s.big?6:s.good?3.5:4.5,0,7);ctx.fill();if(s.good){ctx.strokeStyle=s.col;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-s.vx*.03,s.y-s.vy*.03);ctx.stroke()}}
        for(const b of bolts){ctx.strokeStyle='#ffe48a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(b.x1,b.y1);for(let i=1;i<6;i++)ctx.lineTo(b.x1+(b.x2-b.x1)*i/6+A.rnd(-8,8),b.y1+(b.y2-b.y1)*i/6+A.rnd(-8,8));ctx.lineTo(b.x2,b.y2);ctx.stroke()}
        A.drawParts(ctx,parts);
        for(const p of pops){ctx.globalAlpha=1-p.a/.9;ctx.font='400 15px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#14303a';ctx.strokeText(p.t,p.x,p.y-p.a*30);ctx.fillStyle=p.c;ctx.fillText(p.t,p.x,p.y-p.a*30)}ctx.globalAlpha=1;
        ctx.restore();
        if(flash>0){ctx.fillStyle=`rgba(191,233,238,${flash})`;ctx.fillRect(0,0,W,vh)}
        // ---- HUD: party at the bottom ----
        const bw=(W-24)/3;party.forEach((m,i)=>{const x=8+i*(bw+4),y=vh-58;ctx.fillStyle='#0e2f3add';ctx.beginPath();ctx.roundRect(x,y,bw,50,8);ctx.fill();if(m===lead){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.stroke()}
          ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(m.name+(m.down?' 💤':''),x+6,y+13);ctx.textAlign='right';ctx.fillStyle='#bfe9ee';ctx.font='800 9px Nunito,sans-serif';ctx.fillText(Math.ceil(m.hp)+'/'+m.max,x+bw-5,y+13);
          ctx.fillStyle='#ffffff22';ctx.fillRect(x+6,y+18,bw-12,6);ctx.fillStyle=m.hp/m.max<.3?'#ff5a6e':'#7ee08a';ctx.fillRect(x+6,y+18,(bw-12)*m.hp/m.max,6);
          ctx.fillStyle='#ffffff22';ctx.fillRect(x+6,y+27,bw-12,4);ctx.fillStyle='#4f8fe8';ctx.fillRect(x+6,y+27,(bw-12)*m.mp/m.mmax,4);
          const gp=Math.floor(m.gauge*100);ctx.fillStyle=gp>=100?'#ffc93c':'#ffffff88';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(m===hero&&charge>=1?'CHARGE '+'★'.repeat(Math.floor(charge)):gp+'%',x+6,y+44);
          if(m===hero){ctx.textAlign='right';ctx.fillStyle='#fff';ctx.fillText(WEAP[P.eq].icon+' Lv'+P.wlv[P.eq],x+bw-5,y+44)}});
        if(bossFight){const f=bossFight;ctx.fillStyle='#0e2f3add';ctx.beginPath();ctx.roundRect(20,8,W-40,24,8);ctx.fill();ctx.fillStyle='#ff5a6e';ctx.fillRect(26,22,(W-52)*Math.max(0,f.hp)/f.max,6);ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(f.F.name,W/2,19)}
        if(toastT>0){ctx.globalAlpha=Math.min(1,toastT);ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';let fs=18;while(ctx.measureText(toastTxt).width>W-20&&fs>11){fs--;ctx.font=`400 ${fs}px "Lilita One",sans-serif`}ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(toastTxt,W/2,bossFight?56:40);ctx.fillStyle='#ffe48a';ctx.fillText(toastTxt,W/2,bossFight?56:40);ctx.globalAlpha=1}
        if(wheel)drawWheel(ctx,vh,tt);
        if(talkQ.length){const [who,txt]=talkQ[0],x=12,y=vh-150,w=W-24;ctx.fillStyle='#fffaf1f2';ctx.beginPath();ctx.roundRect(x,y,w,88,12);ctx.fill();ctx.strokeStyle='#0e2f3a';ctx.lineWidth=2.5;ctx.stroke();
          if(who){ctx.fillStyle='#e8602c';ctx.font='400 15px "Lilita One",sans-serif';ctx.textAlign='left';ctx.fillText(who,x+12,y+20)}ctx.fillStyle='#14303a';ctx.font='700 13px Nunito,sans-serif';ctx.textAlign='left';
          const words=txt.split(' ');let line='',ly=y+(who?40:28);for(const wd of words){const t=line?line+' '+wd:wd;if(ctx.measureText(t).width>w-24){ctx.fillText(line,x+12,ly);ly+=17;line=wd}else line=t}ctx.fillText(line,x+12,ly);
          ctx.fillStyle='#8a6a1d';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='right';ctx.fillText(homeAsk&&talkQ.length===1?'Attack: go home · Magic: stay':'Attack ▶',x+w-10,y+82)}
        if(party.every(m=>m.down)){ctx.fillStyle='rgba(40,0,20,.4)';ctx.fillRect(0,0,W,vh)}
      }};
    function drawMember(ctx,m,tt){ctx.save();ctx.translate(m.x,m.y+10);if(m.down){ctx.globalAlpha=.5;ctx.rotate(1.3)}if(m.hit>0&&Math.floor(tt*20)%2)ctx.globalAlpha=.4;A.drawAvatar(ctx,m.look,m.face||1,0);ctx.restore();ctx.globalAlpha=1;
      if(m.swing>0&&!m.down){const d=m.dir||{x:m.face,y:0},a=m===hero?Math.atan2(d.y,d.x):Math.atan2(0,m.face),w=m===hero?P.eq:m===tok?'bow':'sword';
        if(w==='sword'){ctx.strokeStyle='#e0e6ea';ctx.lineWidth=4;ctx.beginPath();ctx.arc(m.x,m.y-6,28,a-.9+(.22-m.swing)*6,a-.5+(.22-m.swing)*6);ctx.stroke()}
        else if(w==='spear'){ctx.strokeStyle='#8a6a1d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(m.x,m.y-6);ctx.lineTo(m.x+Math.cos(a)*48,m.y-6+Math.sin(a)*48);ctx.stroke();ctx.fillStyle='#e0e6ea';ctx.beginPath();ctx.arc(m.x+Math.cos(a)*50,m.y-6+Math.sin(a)*50,4,0,7);ctx.fill()}}
      if(m===hero&&charge>=1){ctx.strokeStyle=`hsla(${(tt*400)%360},90%,65%,.8)`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y-6,18+Math.floor(charge)*4,0,7);ctx.stroke()}
      if(m!==hero){ctx.fillStyle='#ffffffcc';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(m.name,m.x,m.y+26)}}
    function drawFoe(ctx,f,tt){const F=f.F,r=F.r,hit=f.hit>0;ctx.save();ctx.translate(f.x,f.y);ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(0,r*.8,r,r*.35,0,0,7);ctx.fill();const col=hit?'#fff':F.col;
      if(F.kind==='hop'){const h=Math.max(0,Math.sin(f.t*5+f.ph))*6;ctx.translate(0,-h);ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,r,r*.85,0,0,7);ctx.fill();ctx.fillStyle='#ffffff55';ctx.beginPath();ctx.arc(-4,-4,3,0,7);ctx.fill()}
      else if(f.k==='bee'||f.k==='bat'){const fl=Math.sin(tt*30)*4;ctx.fillStyle=f.k==='bee'?'#ffffffaa':A.shade(col,-.2);ctx.beginPath();ctx.ellipse(-8,-4-fl,7,4,0,0,7);ctx.ellipse(8,-4-fl,7,4,0,0,7);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,r,r*.75,0,0,7);ctx.fill();if(f.k==='bee'){ctx.fillStyle='#14303a';ctx.fillRect(-3,-6,2,12);ctx.fillRect(3,-6,2,12)}}
      else if(f.k==='shroom'){ctx.fillStyle='#f4f1e8';ctx.fillRect(-5,-2,10,12);ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,-4,r,r*.7,0,Math.PI,0);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-4,-9,2,0,7);ctx.arc(4,-7,2,0,7);ctx.fill()}
      else if(f.k==='eel'){ctx.strokeStyle=col;ctx.lineWidth=7;ctx.beginPath();for(let i=0;i<5;i++)ctx.lineTo(i*5-10,Math.sin(tt*6+i)*4);ctx.stroke();ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(10,0,2,0,7);ctx.fill()}
      else if(f.k==='mage'){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-r,r);ctx.lineTo(0,-r-6);ctx.lineTo(r,r);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(0,-2,5,0,7);ctx.fill();ctx.fillStyle='#ffe48a';ctx.fillRect(-3,-3,2,2);ctx.fillRect(1,-3,2,2)}
      else if(f.k==='beetle'){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,r,r*.8,0,0,7);ctx.fill();ctx.strokeStyle='#2c4420';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-r*.8);ctx.lineTo(0,r*.8);ctx.stroke();ctx.fillStyle='#e8402c';for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(Math.cos(i)*r*.6,Math.sin(i*2)*r*.5,3,0,7);ctx.fill()}ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-8,-r*.7,4,0,7);ctx.arc(8,-r*.7,4,0,7);ctx.fill();if(f.chg>0){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r+6,0,7);ctx.stroke()}}
      else if(f.k==='hermit'){if(f.shell)ctx.rotate(tt*12);ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.strokeStyle='#5c6874';ctx.lineWidth=3;ctx.beginPath();for(let a=0;a<12;a+=.3)ctx.lineTo(Math.cos(a)*a*2.4,Math.sin(a)*a*2.4);ctx.stroke();if(!f.shell){ctx.fillStyle='#d9563c';ctx.beginPath();ctx.ellipse(0,r*.6,12,8,0,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-4,r*.5,2,0,7);ctx.arc(4,r*.5,2,0,7);ctx.fill()}}
      else if(f.k==='wyrm'){ctx.strokeStyle=hit?'#fff':A.shade(col,-.2);ctx.lineWidth=18;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<6;i++)ctx.lineTo(-i*12,10+Math.sin(tt*4+i)*8);ctx.stroke();ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,r*.8,r*.6,0,0,7);ctx.fill();ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(-8,-6,4,0,7);ctx.arc(8,-6,4,0,7);ctx.fill();ctx.fillStyle='#bfe9ee';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*12,-14);ctx.lineTo(s*20,-30);ctx.lineTo(s*6,-16);ctx.fill()}ctx.lineCap='butt'}
      else{ctx.globalAlpha=F.ghost?.75:1;ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,r,r*.75,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(-r-8,-6);ctx.lineTo(-r-8,6);ctx.fill();if(f.k==='crab'){ctx.fillStyle=col;ctx.beginPath();ctx.arc(-r,-6,5,0,7);ctx.arc(r,-6,5,0,7);ctx.fill()}ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-4,-3,2,0,7);ctx.arc(4,-3,2,0,7);ctx.fill();ctx.globalAlpha=1}
      if(f.hp<f.max&&!F.boss){ctx.fillStyle='#0008';ctx.fillRect(-r,-r-10,r*2,4);ctx.fillStyle='#7ee08a';ctx.fillRect(-r,-r-10,r*2*f.hp/f.max,4)}
      ctx.restore()}
    function drawWheel(ctx,vh,tt){const its=wheelItems(),n=its.length,cx=W/2,cy=vh*.42,R=Math.min(120,W*.33);ctx.fillStyle='#0b2530cc';ctx.fillRect(0,0,W,vh);
      ctx.fillStyle='#ffe48a';ctx.font='400 20px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(wheel.shop?'Shop · '+P.gold+' gold':'Magic wheel',cx,cy-R-34);
      const sel=wheel.i%n;its.forEach((it,i)=>{const a=-Math.PI/2+(i-sel)/n*Math.PI*2,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,on=i===sel;ctx.fillStyle=on?'#ffe48a':'#ffffff22';ctx.beginPath();ctx.arc(x,y,on?26:20,0,7);ctx.fill();ctx.font=(on?'24':'18')+'px sans-serif';ctx.fillText(it.icon,x,y+(on?8:6))});
      const it=its[sel];ctx.fillStyle='#fff';ctx.font='400 17px "Lilita One",sans-serif';ctx.fillText(it.name,cx,cy+6);ctx.fillStyle='#bfe9ee';ctx.font='700 11px Nunito,sans-serif';ctx.fillText(it.desc,cx,cy+24);
      ctx.fillStyle='#7fd3c6';ctx.font='700 11px Nunito,sans-serif';ctx.fillText(`MP: you ${Math.floor(hero.mp)} · Mira ${Math.floor(mira.mp)}`,cx,cy+R+40);ctx.fillStyle='#ffe48a';ctx.fillText('◀ ▶ turn · Attack: choose · Magic: close',cx,cy+R+58)}
  }
});
})();
