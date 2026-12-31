// Wizard Isles: an original math-wizard adventure in the style of Prodigy. Walk a big world, bump into wild monsters
// (sometimes in groups) and win battles by answering questions to cast spells. Switch your monster pets into battle,
// drink potions, buy gear and potions in town, take on CPU wizards in the arena, do NPC quests, open treasure chests,
// and beat the 4 island guardians to open the gates. Monsters join your team and evolve. Progress is saved in S.wiz.
(()=>{
const A=Arcade,W=A.W,T=32,ZW=26,ROWS=18,COLS=ZW*4;
const EL={fire:{n:'Fire',c:'#ff6a1f',beats:['ice','grass'],i:'🔥'},ice:{n:'Ice',c:'#7fd3ff',beats:['storm'],i:'❄️'},storm:{n:'Storm',c:'#b48cff',beats:['water'],i:'⚡'},water:{n:'Water',c:'#3f9ad8',beats:['fire'],i:'💧'},
  shadow:{n:'Shadow',c:'#5a3a7a',beats:['astral'],i:'🌑'},astral:{n:'Astral',c:'#f0c8ff',beats:['shadow'],i:'✨'},grass:{n:'Grass',c:'#5cc25a',beats:['water','storm'],i:'🌿'}};
const ELS=['fire','ice','storm','water','shadow','astral','grass'];
const beats=(a,b)=>!!a&&!!b&&EL[a].beats.includes(b);
const SECOND={fire:'storm',ice:'water',storm:'fire',water:'ice',grass:'ice',shadow:'fire',astral:'water'};
const ZONES=[
  {name:'Willow Glade',g1:'#8fce7a',g2:'#7cbf68',tree:'#3f8f4a',els:['water','storm','grass'],lv:[1,3],boss:{name:'Old Tidebeard',el:'water',lv:4,kind:'crab'},npc:'Farmer Fern',qk:4},
  {name:'Frostfang Hills',g1:'#e6f2fb',g2:'#d4e6f4',tree:'#5f8fa8',els:['ice','astral'],lv:[4,6],boss:{name:'Queen Frostfang',el:'ice',lv:7,kind:'wolf'},npc:'Snowy Sam',qk:5},
  {name:'Ember Isle',g1:'#d99a6c',g2:'#c98a5c',tree:'#6a3a2a',els:['fire','shadow'],lv:[7,9],boss:{name:'Magmaw',el:'fire',lv:10,kind:'mole'},npc:'Captain Coal',qk:5},
  {name:'Thunder Peak',g1:'#9aa0c8',g2:'#8a90b8',tree:'#4a4a7a',els:['storm','shadow','astral','grass'],lv:[10,12],boss:{name:'Stormcrown',el:'storm',lv:13,kind:'bird'},npc:'Old Nimbus',qk:6}];
const KINDS={water:[['Puddlepup','pup'],['Bubblefin','fish'],['Tidecrab','crab']],ice:[['Frostbun','bun'],['Icicle Imp','imp'],['Snowgrub','grub']],fire:[['Embertail','pup'],['Cinderbat','bat'],['Magma Mole','mole']],storm:[['Zapling','imp'],['Cloudpuff','bun'],['Thunderhog','grub']],grass:[['Sproutpup','pup'],['Leafbun','bun'],['Thornimp','imp']],shadow:[['Gloomfin','fish'],['Duskbat','bat'],['Shadegrub','grub']],astral:[['Starbun','bun'],['Cometfin','fish'],['Moonimp','imp']]};
const ARENA=[{name:'Apprentice Ash',lv:3,el:'fire',body:'#e8602c'},{name:'Sorcerer Sol',lv:7,el:'ice',body:'#5b7fd1'},{name:'Archmage Aria',lv:11,el:'storm',body:'#8a5ad8'},{name:'Grand Wizard Grim',lv:15,el:'water',body:'#2a4a6a'}];
const GEAR={wand:['Wand',[40,90,170,280,420],'+15% spell power'],robe:['Robe',[40,90,170,280,420],'+15 max HP'],hat:['Hat',[60,120,220,340,500],'+8% spell power']};
const GEARCOL=['#6a4a2a','#3a8fd8','#8a5ad8','#e8602c','#ffd34a','#ff6fa8'];
// fixed world map
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const MAP=[];for(let r=0;r<ROWS;r++){MAP.push([]);for(let c=0;c<COLS;c++)MAP[r].push(0)}
for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const edge=r===0||r===ROWS-1||c===0||c===COLS-1,z=c/ZW|0,lc=c%ZW;
  if(edge){MAP[r][c]=1;continue}
  if(lc===ZW-1&&z<3){MAP[r][c]=(r===8||r===9)?3:1;continue}
  const town=z===0&&lc<9&&r>4&&r<13,path=r===8||r===9;
  if(!town&&!path&&rnd()<.13)MAP[r][c]=1}
for(let z=0;z<4;z++)for(let k=0;k<2;k++){const cx=z*ZW+5+Math.floor(rnd()*15),cy=2+Math.floor(rnd()*4)+(k?9:0);if(z===0&&cx<10)continue;for(let r=cy;r<cy+2;r++)for(let c=cx;c<cx+3;c++)if(MAP[r]&&MAP[r][c]===0)MAP[r][c]=2}
const at=(c,r)=>({x:c*T+T/2,y:r*T+T/2});
const FOUNT={x:5*T,y:7*T},HOME=at(2,10),SHOP=at(7,6),ARENA_P=at(7,11),MAIL=at(4,11);
const NPCS=ZONES.map((Zn,z)=>{const c=z?z*ZW+3:11,r=7;MAP[r][c]=0;return{...at(c,r),z,name:Zn.npc}});
const CHESTS=[];for(let z=0;z<4;z++){let n=0;for(let k=0;k<200&&n<3;k++){const c=z*ZW+4+Math.floor(rnd()*(ZW-7)),r=1+Math.floor(rnd()*(ROWS-2));if(MAP[r][c]!==1)continue;MAP[r][c]=0;CHESTS.push({...at(c,r),z,id:z*3+n});n++}}
A.TROPHIES.push({id:'wizard',name:'Grand wizard',desc:'Beat all 4 guardians in Wizard Isles',gold:200,test:e=>e.game==='wizard'&&e.cleared},
  {id:'wizarena',name:'Arena champion',desc:'Beat Grand Wizard Grim in the Wizard Isles arena',gold:150,test:()=>((A.S.wiz||{}).arena||0)>=4});
const drawMon=(ctx,kind,el,r,t,face=-1,evo)=>{const c=EL[el].c,dk=A.shade(c,-.3),lt=A.shade(c,.35);ctx.save();ctx.scale(face,1);if(evo)r*=1.25;
  ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(0,r*.85,r*.9,r*.25,0,0,7);ctx.fill();
  const b=Math.sin(t*4)*r*.05;
  if(evo){ctx.fillStyle=lt;ctx.globalAlpha=.35+.2*Math.sin(t*3);ctx.beginPath();ctx.arc(0,b,r*1.25,0,7);ctx.fill();ctx.globalAlpha=1}
  if(kind==='bat'||kind==='bird'){const f=Math.sin(t*10)*r*.5;ctx.fillStyle=dk;for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*r*.3,-r*.1+b);ctx.lineTo(s*r*1.3,-r*.5-f+b);ctx.lineTo(s*r*.9,r*.2+b);ctx.fill()}}
  ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(0,b,r,r*.82,0,0,7);ctx.fill();ctx.fillStyle=lt;ctx.beginPath();ctx.ellipse(-r*.35,-r*.35+b,r*.32,r*.2,-.4,0,7);ctx.fill();
  ctx.fillStyle=dk;
  if(kind==='pup'||kind==='wolf'){for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*r*.25,-r*.6+b);ctx.lineTo(s*r*.6,-r*1.15+b);ctx.lineTo(s*r*.75,-r*.45+b);ctx.fill()}}
  if(kind==='bun'){for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(s*r*.35,-r*1.05+b,r*.18,r*.45,s*.2,0,7);ctx.fill()}}
  if(kind==='imp'){for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*r*.2,-r*.7+b);ctx.lineTo(s*r*.45,-r*1.2+b);ctx.lineTo(s*r*.55,-r*.6+b);ctx.fill()}}
  if(kind==='crab'){for(const s of[-1,1]){ctx.beginPath();ctx.arc(s*r*1.1,-r*.2+b,r*.32,0,7);ctx.fill()}}
  if(kind==='mole'||kind==='grub'){ctx.fillStyle=lt;ctx.beginPath();ctx.ellipse(r*.55,r*.15+b,r*.28,r*.2,0,0,7);ctx.fill()}
  if(kind==='fish'){ctx.beginPath();ctx.moveTo(-r*.8,b);ctx.lineTo(-r*1.4,-r*.5+b);ctx.lineTo(-r*1.4,r*.5+b);ctx.fill()}
  if(evo||kind==='wolf'||kind==='bird'||kind==='crab'&&r>30||kind==='mole'&&r>30){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.moveTo(-r*.4,-r*.72+b);ctx.lineTo(-r*.3,-r*1.05+b);ctx.lineTo(0,-r*.82+b);ctx.lineTo(r*.3,-r*1.05+b);ctx.lineTo(r*.4,-r*.72+b);ctx.fill()}
  if(el==='fire'){ctx.fillStyle='#ffd27a';ctx.beginPath();ctx.moveTo(-r*.2,-r*.7+b);ctx.quadraticCurveTo(0,-r*1.3-Math.sin(t*9)*r*.15+b,r*.2,-r*.7+b);ctx.fill()}
  if(el==='ice'){ctx.fillStyle='#fff';for(const x of[-.4,0,.4]){ctx.beginPath();ctx.moveTo(r*(x-.12),-r*.72+b);ctx.lineTo(r*x,-r*1.0+b);ctx.lineTo(r*(x+.12),-r*.72+b);ctx.fill()}}
  if(el==='grass'){ctx.fillStyle='#2f8f3a';ctx.beginPath();ctx.ellipse(-r*.15,-r*.9+b,r*.12,r*.3,-.5,0,7);ctx.ellipse(r*.15,-r*.92+b,r*.12,r*.3,.5,0,7);ctx.fill()}
  if(el==='shadow'){ctx.globalAlpha=.35+.15*Math.sin(t*4);ctx.fillStyle='#1a0a2a';ctx.beginPath();ctx.ellipse(0,b,r*1.25,r*1.05,0,0,7);ctx.fill();ctx.globalAlpha=1}
  if(el==='astral'){ctx.fillStyle='#fff6a0';for(let i=0;i<3;i++){const a=t*2+i*2.1;ctx.beginPath();ctx.arc(Math.cos(a)*r*1.2,-r*.3+Math.sin(a)*r*.5+b,r*.09,0,7);ctx.fill()}}
  if(el==='storm'&&Math.sin(t*6)>.6){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(r*.9,-r*.8);ctx.lineTo(r*1.1,-r*.4);ctx.lineTo(r*.95,-r*.4);ctx.lineTo(r*1.2,0);ctx.stroke()}
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(r*.05,-r*.12+b,r*.2,0,7);ctx.arc(r*.5,-r*.12+b,r*.2,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(r*.12,-r*.1+b,r*.09,0,7);ctx.arc(r*.57,-r*.1+b,r*.09,0,7);ctx.fill();
  ctx.strokeStyle='#14303a';ctx.lineWidth=Math.max(1,r*.06);ctx.beginPath();ctx.arc(r*.3,r*.15+b,r*.15,.2,Math.PI-.2);ctx.stroke();ctx.restore()};
const wizHat=(ctx,col,face=1)=>{ctx.save();ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-13,-25);ctx.lineTo(13,-25);ctx.lineTo(face*4,-48);ctx.closePath();ctx.fill();ctx.fillStyle=A.shade(col,-.25);ctx.fillRect(-14,-27,28,4);ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(face*-2,-36,2,0,7);ctx.fill();ctx.restore()};
const foeStats=m=>({hp:Math.round((22+m.lv*9)*(m.boss?3.4:m.arena?2.2:1)),atk:(4+m.lv*1.7)*(m.boss?1.3:m.arena?1.15:1)});
const GOOD=2,BAD=.5;// damage of the right and the wrong type
// The numbers for the stat book (js/books.js)
A.STATS.wizard={EL,ZONES,KINDS,ARENA,GEAR,GOOD,BAD,draw:drawMon,foe:foeStats};
A.register({
  id:'wizard',name:'Wizard Isles',tag:'Explore, battle monsters with math spells and build a monster team!',
  blurb:'Pick your wizard school and explore 4 islands. Walk into wild monsters (sometimes a whole group!) to battle: pick a spell, then answer a question to cast it. Switch your monster pets into battle, drink potions, buy gear in town, battle CPU wizards in the arena, do quests for the townsfolk, find treasure chests and beat the 4 guardians. Your progress is saved.',
  how:['Walk with the arrows (you only move while you hold them)','Walk into a monster to battle it, or into a door or person to talk','In a battle: pick a spell, then answer the question. ▼ More = switch pets, potions, run','Fire beats Ice and Grass, Ice beats Storm, Storm beats Water, Water beats Fire, Grass beats Water and Storm, Shadow and Astral beat each other','The fountain heals you and your team. Your house door takes you home'],
  pad:['left','up','down','right'],topdown:true,grid:true,fmt:s=>'wizard level '+s,
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts(),{key:'wizSave',label:'Adventure',items:['Continue','New wizard']},{key:'wizSchool',label:'School (new wizard)',items:['🔥 Fire','❄️ Ice','⚡ Storm','💧 Water','🌑 Shadow','✨ Astral','🌿 Grass']}],
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a2a6a');g.addColorStop(1,'#8fce7a');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.save();c.translate(32,h-14);A.drawAvatar(c,{...A.S.look,hat:'none',pet:'none'},1,0,false);wizHat(c,'#8a5ad8');c.restore();c.save();c.translate(w-34,h-26);drawMon(c,'pup','fire',16,0);c.restore();
    c.fillStyle='#b48cff';c.shadowColor='#fff';c.shadowBlur=8;c.beginPath();c.arc(w/2,h/2,7,0,7);c.fill();c.shadowBlur=0},
  create(env){
    const S=A.S,qlv=A.opt('quizLv'),today=A.today?A.today():new Date().toDateString();
    if(A.opt('wizSave')===1||!S.wiz||S.wiz.v!==1)S.wiz={v:1,lv:1,xp:0,school:ELS[A.opt('wizSchool')],team:[],bosses:0,hp:0};
    const Z=S.wiz;Z.gold=Z.gold||0;Z.pots=Z.pots==null?2:Z.pots;Z.gear=Z.gear||{wand:0,robe:0,hat:0};Z.quests=Z.quests||[0,0,0,0];Z.qdone=Z.qdone||[0,0,0,0];Z.chests=Z.chests||[];Z.arena=Z.arena||0;
    for(const m of Z.team){m.max=50+m.lv*10;if(m.hp==null||m.hp>m.max)m.hp=m.max}
    const maxHp=()=>70+Z.lv*12+Z.gear.robe*15,power=()=>(1+.15*Z.gear.wand+.08*Z.gear.hat);if(!Z.hp||Z.hp>maxHp())Z.hp=maxHp();
    const me={x:FOUNT.x+T*1.5,y:FOUNT.y+T*1.5,face:1};
    let state='world',t=0,inv=1.2,banner={txt:ZONES[0].name,t:2.5},zoneAt=0,gold=0,wins=0,parts=[],anim=[],prev={},rects=null,log=[],B=null,Q=null,fb=null,ask=null,timers=[],done=false,learned=[];
    const say=s=>{log.unshift(s);log=log.slice(0,3)};
    const solid=(x,y)=>{const c=Math.floor(x/T),r=Math.floor(y/T);if(r<0||r>=ROWS||c<0||c>=COLS)return true;const v=MAP[r][c];if(v===3)return Z.bosses<=Math.floor(c/ZW);return v===1||v===2};
    const free=(x,y)=>!solid(x-7,y-7)&&!solid(x+7,y-7)&&!solid(x-7,y+7)&&!solid(x+7,y+7);
    const mons=[];const mkMon=z=>{const Zn=ZONES[z],el=Zn.els[Math.random()*Zn.els.length|0],[name,kind]=KINDS[el][Math.random()*3|0];return{el,name,kind,z,lv:Zn.lv[0]+Math.floor(Math.random()*(Zn.lv[1]-Zn.lv[0]+1))}};
    const spawn=z=>{for(let k=0;k<40;k++){const c=z*ZW+2+Math.floor(Math.random()*(ZW-4)),r=1+Math.floor(Math.random()*(ROWS-2));const x=c*T+T/2,y=r*T+T/2;
        if(!free(x,y)||(z===0&&c<12))continue;if(Math.hypot(x-me.x,y-me.y)<T*5)continue;mons.push({...mkMon(z),x,y,vx:0,vy:0,wt:0});return}};
    for(let z=0;z<4;z++)for(let i=0;i<7;i++)spawn(z);
    const bosses=ZONES.map((Zn,z)=>({...Zn.boss,x:(z*ZW+ZW-3)*T+T/2,y:9*T,z,boss:1}));
    // ---- battle
    const fighters=()=>[{me:1,name:'You'},...Z.team.slice(0,3).map(m=>({mon:m,name:m.name}))];
    const act=()=>B.active===0?null:Z.team[B.active-1];
    const actHp=()=>B.active===0?Z.hp:act().hp;
    const spellsMe=()=>{const s=Z.school,w2=SECOND[s];return[
      Z.lv>=8?{n:EL[s].i+' '+EL[s].n+' storm (hits all)',el:s,p:1.35,all:1}:{n:EL[s].i+' '+EL[s].n+' bolt',el:s,p:1.15},
      Z.lv>=5?{n:EL[w2].i+' '+EL[w2].n+' bolt',el:w2,p:1}:{n:'✨ Arcane spark',el:null,p:.85},
      {n:Z.lv>=3?'💖 Healing rain':'💖 Small heal',heal:1},{n:'▼ More…',more:1}]};
    const spellsPet=m=>[{n:EL[m.el].i+' '+m.name+' attack',el:m.el,p:1.1,pet:1},{n:'💥 Tackle',el:null,p:.8,pet:1},{n:'💖 Heal '+m.name,heal:1,pet:1},{n:'▼ More…',more:1}];
    const moreMenu=()=>[{n:'🐾 Switch fighter',sw:1},{n:`🧪 Potion (${Z.pots})`,pot:1},B.boss||B.arena?{n:'🛡️ Shield',shield:1}:{n:'🏃 Run away',run:1},{n:'↩ Back',back:1}];
    const menu=()=>B.page==='more'?moreMenu():B.page==='switch'?fighters().map((f,i)=>({n:(i===B.active?'✓ ':'')+(f.me?'🧙 You':f.name+' Lv'+f.mon.lv+(f.mon.hp<=0?' (resting)':'')),swto:i})).concat([{n:'↩ Back',back:1},{n:'',back:1},{n:'',back:1}]).slice(0,4):B.active?spellsPet(act()):spellsMe();
    const mkFoe=m=>{const f={...m,...foeStats(m),shake:0};f.max=f.hp;return f};
    function startBattle(m,opts={}){state='battle';const foes=[mkFoe(m)];if(!m.boss&&!m.arena){const z=m.z,extra=z>=2?Math.floor(Math.random()*3):z>=1?Math.floor(Math.random()*2):0;for(let i=0;i<extra;i++)foes.push(mkFoe(mkMon(z)))}
      B={m,foes,boss:!!m.boss,arena:!!m.arena,phase:'intro',pt:1.2,shield:0,active:0,page:'main',z:m.z||0};
      log=[];say(m.boss?`The guardian ${m.name} blocks the gate!`:m.arena?`${m.name} challenges you!`:foes.length>1?`A group of ${foes.length} monsters appears!`:`A wild ${m.name} (Lv ${m.lv}) appears!`);A.sfx('go');for(const k of A.QUIZ_KEYS)env.hit&&env.hit(k);env.taps.length=0}
    const later=(f,d)=>timers.push({f,d});
    const fx=(x,y,col,txt)=>{A.puff(parts,x,y,12,col,140);if(txt)anim.push({x,y:y-20,txt,t:0})};
    const alive=()=>B.foes.filter(f=>f.hp>0);
    const fpos=i=>{const n=B.foes.length;return{x:W*(n===1?.74:n===2?.66+i*.18:.6+(i%2)*.24),y:env.viewH*(n===1?.28:.18+i*.1)}};
    const mpos=()=>({x:W*.22,y:env.viewH*.38});
    function choose(sp){if(sp.more){B.page='more';return}if(sp.back){B.page='main';return}
      if(sp.sw){B.page='switch';return}
      if(sp.swto!=null){const f=fighters()[sp.swto];if(!f||(f.mon&&f.mon.hp<=0)){say('That pet needs a rest!');return}if(sp.swto!==B.active){B.active=sp.swto;say(f.me?'You step back in!':`Go, ${f.name}!`);B.page='main';B.phase='act';later(foeTurn,.7);return}B.page='main';return}
      if(sp.pot){if(Z.pots<=0){say('No potions left! Buy them in town');return}Z.pots--;if(B.active===0){Z.hp=Math.min(maxHp(),Z.hp+Math.round(maxHp()*.5))}else{const m=act();m.hp=Math.min(m.max,m.hp+Math.round(m.max*.5))}fx(mpos().x,mpos().y-20,'#ff8fb1','Potion!');A.sfx('coin');say('You drink a potion');B.page='main';B.phase='act';later(foeTurn,.7);return}
      B.sp=sp;B.page='main';Q=A.quizMake(qlv);B.phase='quiz';fb=null}
    function cast(ok){const sp=B.sp,P=mpos();
      if(sp.run){if(ok){say('You got away!');later(()=>endBattle(false,true),.6)}else{say('You tripped and could not run!');later(foeTurn,.7)}return}
      if(!ok){say('The spell fizzled!');A.sfx('lose');later(foeTurn,.7);return}
      A.sfx('coin');
      if(sp.heal){if(sp.pet){const m=act(),a=Math.round(15+m.lv*4);m.hp=Math.min(m.max,m.hp+a);fx(P.x,P.y-20,'#ff8fb1','+'+a);say(`${m.name} heals ${a} HP`)}else{const a=Math.round((Z.lv>=3?28:16)+Z.lv*4);Z.hp=Math.min(maxHp(),Z.hp+a);for(const m of Z.team)if(m.hp>0)m.hp=Math.min(m.max,m.hp+Math.round(a*.5));fx(P.x,P.y-20,'#ff8fb1','+'+a);say('Healing rain: +'+a+' HP')}}
      else if(sp.shield){B.shield=2;fx(P.x,P.y-20,'#7fd3ff');say('A magic shield blocks the next hits!')}
      else{const targets=sp.all?alive():[alive()[0]],base=sp.pet?(10+act().lv*2.4):(10+Z.lv*2.6)*power();
        for(const f of targets){let d=Math.round(base*sp.p*(.9+Math.random()*.25)),note='';if(sp.el){if(beats(sp.el,f.el)){d*=GOOD;note=' Super effective!'}else if(beats(f.el,sp.el)){d=Math.round(d*BAD);note=' Not very effective...'}}
          f.hp=Math.max(0,f.hp-d);f.shake=.4;const fp=fpos(B.foes.indexOf(f));fx(fp.x,fp.y,sp.el?EL[sp.el].c:'#ffe48a','-'+d);say(`${sp.n.replace(/^\S+ /,'').replace(' (hits all)','')} hits ${f.name} for ${d}!${note}`)}}
      if(!alive().length){later(winBattle,.6);return}later(foeTurn,.7)}
    function foeTurn(){const P=mpos();for(const f of alive()){let d=Math.round(f.atk*(.8+Math.random()*.45)*(B.foes.length>1?.7:1));const tgtEl=B.active?act().el:Z.school;if(beats(f.el,tgtEl))d=Math.round(d*1.2);
        if((B.boss||B.arena)&&Math.random()<.3){d=Math.round(d*1.5);say(`${f.name} uses a BIG attack!`)}else say(`${f.name} hits ${B.active?act().name:'you'} for ${d}`);
        if(B.shield>0){d=Math.round(d*.25);B.shield--}
        if(B.active){const m=act();m.hp=Math.max(0,m.hp-d);if(m.hp<=0){say(`${m.name} needs a rest! You step back in.`);B.active=0}}else Z.hp=Math.max(0,Z.hp-d);
        fx(P.x,P.y-20,EL[f.el].c,'-'+d)}
      A.sfx('hit');if(Z.hp<=0){later(faint,.8);return}later(()=>{B.phase='menu';B.page='main'},.5)}
    function gainXP(x){Z.xp+=x;while(Z.xp>=30+Z.lv*25){Z.xp-=30+Z.lv*25;Z.lv++;Z.hp=maxHp();const nw=Z.lv===3?'Healing rain':Z.lv===5?EL[SECOND[Z.school]].n+' bolt':Z.lv===8?EL[Z.school].n+' storm':'';if(nw)learned.push(nw);A.sfx('level');say(`LEVEL UP! You are wizard level ${Z.lv}!${nw?' New spell: '+nw+'!':''}`);banner={txt:'Level '+Z.lv+'!'+(nw?' New spell: '+nw:''),t:2.5}}}
    function petXP(m,x){m.xp=(m.xp||0)+x;while(m.xp>=2+Math.floor(m.lv/2)){m.xp-=2+Math.floor(m.lv/2);m.lv++;m.max=50+m.lv*10;m.hp=m.max;say(`${m.name} grew to Lv ${m.lv}!`);
        if(m.lv>=8&&!m.evo){m.evo=1;m.name='Mega '+m.name;banner={txt:'Your pet evolved into '+m.name+'!',t:3};A.sfx('rare')}}}
    function winBattle(){wins++;const m=B.m,lvSum=B.foes.reduce((a,f)=>a+f.lv,0),g=B.boss?40+m.lv*6:B.arena?60+m.lv*8:4+lvSum*2;Z.gold+=g;gold+=Math.round(g/2);A.sfx('win');say(`You won! +${g} wizard gold`);
      gainXP(B.boss?(10+m.lv*6)*3:B.arena?(10+m.lv*6)*2:B.foes.reduce((a,f)=>a+10+f.lv*6,0));for(const tm of Z.team.slice(0,3))if(tm.hp>0)petXP(tm,1);
      if(B.boss){Z.bosses=Math.max(Z.bosses,m.z+1);A.save();if(Z.bosses>=4){banner={txt:'You saved Wizard Isles!',t:4};later(()=>end(true),2.4);B.phase='won';return}banner={txt:'The gate to '+ZONES[m.z+1].name+' is open!',t:3}}
      else if(B.arena){Z.arena=Math.max(Z.arena,m.rank+1);banner={txt:m.rank+1>=4?'You are the Arena Champion!':'Arena rank up!',t:3};A.metaTrophies&&A.metaTrophies()}
      else{Z.quests[m.z]=(Z.quests[m.z]||0)+B.foes.length;mons.splice(mons.indexOf(m),1);later(()=>spawn(m.z),.1);
        if(Z.team.length<8&&Math.random()<.45){const f=B.foes[0];ask={q:`${f.name} wants to join your team!`,choices:['Yes, join me!','No thanks','',''],kind:'join',m:f};B.phase='ask';A.save();return}}
      B.phase='won';later(()=>endBattle(true),1.4);A.save()}
    function endBattle(won,ran){state='world';B=null;inv=2;if(ran){me.x-=me.face*T*.8;if(!free(me.x,me.y))me.x+=me.face*T*.8}}
    function faint(){A.sfx('lose');say('You fainted!');B.phase='faint';later(()=>{Z.gold=Math.floor(Z.gold*.8);heal();me.x=FOUNT.x+T*1.5;me.y=FOUNT.y+T*1.5;state='world';B=null;inv=2;banner={txt:'You fainted and woke up at the fountain',t:3};A.save()},1.6)}
    function heal(){Z.hp=maxHp();for(const m of Z.team)m.hp=m.max}
    function end(cleared){if(done)return;done=true;Z.hp=Math.max(1,Z.hp);A.save();
      env.finish({score:Z.lv,cleared,big:'Wizard level '+Z.lv,title:cleared?'You saved Wizard Isles!':'Home sweet home',lines:[`${wins} battle${wins===1?'':'s'} won`,`Guardians beaten: ${Z.bosses}/4 · Arena rank ${Z.arena}/4`,`Monster team: ${Z.team.map(m=>m.name+' Lv'+m.lv).join(', ')||'none yet'}`,...learned.map(n=>'New spell: '+n)],gold,delay:600})}
    // ---- talk menus
    function openAsk(a){state='ask';ask=a;for(const k of A.QUIZ_KEYS)env.hit&&env.hit(k);env.taps.length=0}
    const shopPage=p=>p===0?{q:`Gear shop · you have ${Z.gold} wizard gold`,choices:['wand','robe','hat'].map(k=>{const lv=Z.gear[k],cost=GEAR[k][1][lv];return cost?`${GEAR[k][0]} Lv${lv+1}: ${cost}g`:`${GEAR[k][0]} maxed!`}).concat(['Potions ▶']),kind:'shop',page:0}
      :{q:`Potion shop · you have ${Z.pots} potions and ${Z.gold} gold`,choices:['1 potion: 25g','3 potions: 65g','◀ Gear','Leave'],kind:'shop',page:1};
    function talkNPC(n){const Zn=ZONES[n.z],k=Z.quests[n.z]||0,need=Zn.qk;
      if(Z.qdone[n.z])openAsk({q:`${n.name}: Thanks again, wizard! Good luck out there.`,choices:['Bye!','','',''],kind:'bye'});
      else if(k>=need){Z.qdone[n.z]=1;const g=60*(n.z+1);Z.gold+=g;Z.pots+=2;A.sfx('chest');A.save();openAsk({q:`${n.name}: You did it! Here are ${g} gold and 2 potions!`,choices:['Yay!','','',''],kind:'bye'})}
      else openAsk({q:`${n.name}: The monsters in ${Zn.name} are causing trouble! Beat ${need} of them for me? (${Math.min(k,need)}/${need})`,choices:['I will!','','',''],kind:'bye'})}
    function answerAsk(i){const a=ask;
      if(a.kind==='join'){ask=null;if(i===0){const f=a.m;Z.team.push({name:f.name,el:f.el,kind:f.kind,lv:f.lv,xp:0,max:50+f.lv*10,hp:50+f.lv*10});A.sfx('rare');say(`${f.name} joined your team!`)}else say('Okay, bye bye!');A.save();B.phase='won';later(()=>endBattle(true),1.1);return}
      if(a.kind==='shop'){if(a.page===0){if(i===3){ask=shopPage(1);return}const k=['wand','robe','hat'][i],cost=GEAR[k][1][Z.gear[k]];if(!cost){A.sfx('click');return}if(Z.gold<cost){A.sfx('hit');ask={...shopPage(0),q:`You need ${cost-Z.gold} more gold for that!`};return}Z.gold-=cost;Z.gear[k]++;if(k==='robe')Z.hp=maxHp();A.sfx('buy');A.save();ask={...shopPage(0),q:`New ${GEAR[k][0]} Lv${Z.gear[k]}! ${GEAR[k][2]} · ${Z.gold} gold left`};return}
        if(i===2){ask=shopPage(0);return}if(i===3){closeAsk();return}const [n,c]=i===0?[1,25]:[3,65];if(Z.gold<c){A.sfx('hit');ask={...shopPage(1),q:'Not enough gold!'};return}Z.gold-=c;Z.pots+=n;A.sfx('buy');A.save();ask=shopPage(1);return}
      if(a.kind==='arena'){if(i<4&&a.ops[i]){const o=a.ops[i];closeAsk();startBattle({...o,kind:'wiz',arena:1,rank:ARENA.indexOf(o),z:0});return}closeAsk();return}
      if(a.kind==='home'){if(i===0)end(false);else closeAsk();return}
      closeAsk()}
    function closeAsk(){ask=null;state='world';inv=1.2;me.y+=T*.7;if(!free(me.x,me.y))me.y-=T*.7}
    return{
      get dbg(){return{me,Z,get state(){return state},get B(){return B},get Q(){return Q},mons,bosses,startBattle,ask:()=>ask,menu:()=>menu(),
        pick:i=>{if(B&&B.phase==='menu')choose(menu()[i])},answer:i=>{if(B&&B.phase==='quiz'&&!fb)fb={pick:i,ok:i===Q.correct,t:.5}},
        choose:i=>{if(ask)answerAsk(i)},warp:(x,y)=>{me.x=x;me.y=y},spots:{SHOP,ARENA_P,MAIL,HOME,FOUNT,NPCS,CHESTS}}},
      update(dt){t+=dt;parts=A.stepParts(parts,dt,200);anim=anim.filter(a=>(a.t+=dt)<1);if(banner)banner.t-=dt;
        for(const tm of timers)tm.d-=dt;const due=timers.filter(x=>x.d<=0);timers=timers.filter(x=>x.d>0);for(const tm of due)tm.f();
        if(done){env.taps.length=0;return}
        if(state==='ask'){const i=A.quizInput(env,prev,rects);if(i>=0&&ask&&ask.choices[i]!=='')answerAsk(i);return}
        if(state==='world'){const k=env.keys,sp=130;inv-=dt;let dx=(k.right?1:0)-(k.left?1:0),dy=(k.down?1:0)-(k.up?1:0);if(dx&&dy){dx*=.71;dy*=.71}if(dx)me.face=dx>0?1:-1;
          const nx=me.x+dx*sp*dt;if(free(nx,me.y))me.x=nx;const ny=me.y+dy*sp*dt;if(free(me.x,ny))me.y=ny;me.moving=!!(dx||dy);
          const z=Math.min(3,Math.floor(me.x/T/ZW));if(z!==zoneAt){zoneAt=z;banner={txt:ZONES[z].name,t:2.5}}
          for(const m of mons){if(m.z!==z&&Math.abs(m.x-me.x)>W)continue;m.wt-=dt;if(m.wt<=0){m.wt=1+Math.random()*2;const a=Math.random()*7;const go=Math.random()<.6;m.vx=go?Math.cos(a)*30:0;m.vy=go?Math.sin(a)*30:0}
            const mx=m.x+m.vx*dt,my=m.y+m.vy*dt;if(free(mx,my)&&!(m.z===0&&mx<12*T)&&Math.floor(mx/T/ZW)===m.z){m.x=mx;m.y=my}else m.wt=0}
          const near=(p,r=24)=>Math.hypot(p.x-me.x,p.y-me.y)<r;
          if(Math.hypot(FOUNT.x+T/2-me.x,FOUNT.y+T/2-me.y)<34){if(Z.hp<maxHp()||Z.team.some(m=>m.hp<m.max)){heal();fx(me.x,me.y-20,'#7fd3ff','Healed!');A.sfx('coin');A.save()}}
          for(const c of CHESTS)if(!Z.chests.includes(c.id)&&near(c,26)){Z.chests.push(c.id);const g=20+c.z*25;Z.gold+=g;Z.pots++;A.sfx('chest');fx(c.x,c.y-10,'#ffd34a',`+${g} gold, +1 potion`);banner={txt:'Treasure chest! +'+g+' gold and a potion',t:2.2};A.save()}
          if(inv<=0){
            for(const m of mons)if(near(m)){startBattle(m);return}
            for(const b of bosses)if(Z.bosses===b.z&&near(b,34)){startBattle(b);return}
            if(near(HOME)){openAsk({q:'Go home and keep your gold?',choices:['Go home','Keep exploring','',''],kind:'home'});return}
            if(near(SHOP)){openAsk(shopPage(0));return}
            if(near(MAIL)){if(Z.mail!==today){Z.mail=today;const g=30+Z.lv*5;Z.gold+=g;Z.pots++;A.sfx('chest');A.save();openAsk({q:`Daily mailbox: a gift of ${g} wizard gold and a potion! Come back tomorrow.`,choices:['Thanks!','','',''],kind:'bye'})}else openAsk({q:'The mailbox is empty. Come back tomorrow!',choices:['Okay','','',''],kind:'bye'});return}
            if(near(ARENA_P)){const ops=ARENA.map((o,i)=>i<=Z.arena?o:null);openAsk({q:`Wizard Arena · your rank: ${Z.arena}/4. Pick an opponent!`,choices:ops.map((o,i)=>o?`${o.name} Lv${o.lv}${i<Z.arena?' ✓':''}`:'🔒 Locked'),kind:'arena',ops});return}
            for(const n of NPCS)if(near(n)){talkNPC(n);return}}
          env.taps.length=0;return}
        // battle
        for(const f of B.foes)f.shake=Math.max(0,f.shake-dt);
        if(B.phase==='intro'){B.pt-=dt;env.taps.length=0;if(B.pt<=0)B.phase='menu';return}
        if(B.phase==='menu'){const i=A.quizInput(env,prev,rects);if(i>=0){const sp=menu()[i];if(sp&&sp.n!=='')choose(sp)}return}
        if(B.phase==='quiz'){if(fb){fb.t-=dt;env.taps.length=0;if(fb.t<=0){const ok=fb.ok;fb=null;B.phase='act';cast(ok)}return}
          const i=A.quizInput(env,prev,rects);if(i>=0)fb={pick:i,ok:i===Q.correct,t:i===Q.correct?.6:1.4};return}
        if(B.phase==='ask'){const i=A.quizInput(env,prev,rects);if(i>=0&&ask.choices[i]!=='')answerAsk(i);return}
        env.taps.length=0},
      hud(){return[['Lv',String(Z.lv)],['HP',Z.hp+'/'+maxHp()],['gold',String(Z.gold)]]},
      draw(ctx,vh){const tt=t;
        if((state==='battle'||(state==='ask'&&B))&&B)return drawBattle(ctx,vh,tt);
        const cx=Math.max(0,Math.min(COLS*T-W,me.x-W/2)),cy=Math.max(0,Math.min(ROWS*T-vh,me.y-vh/2));ctx.save();ctx.translate(-Math.round(cx),-Math.round(cy));
        if(ROWS*T<vh){ctx.fillStyle='#1a2a3a';ctx.fillRect(cx,ROWS*T,W,vh)}
        const c0=Math.max(0,Math.floor(cx/T)),c1=Math.min(COLS-1,Math.ceil((cx+W)/T)),r0=Math.max(0,Math.floor(cy/T)),r1=Math.min(ROWS-1,Math.ceil((cy+vh)/T));
        for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const Zn=ZONES[Math.floor(c/ZW)],v=MAP[r][c],x=c*T,y=r*T;ctx.fillStyle=(r+c)%2?Zn.g1:Zn.g2;ctx.fillRect(x,y,T,T);
          if(v===2){ctx.fillStyle=Math.floor(c/ZW)===2?'#ff7a1a':'#4aa3d8';ctx.fillRect(x,y,T,T);ctx.fillStyle='#ffffff40';ctx.fillRect(x+4+Math.sin(tt*2+c)*3,y+10,10,2)}
          if((r===8||r===9)&&v===0){ctx.fillStyle='#00000012';ctx.fillRect(x,y,T,T)}}
        for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const z=Math.floor(c/ZW),Zn=ZONES[z],v=MAP[r][c],x=c*T,y=r*T;
          if(v===1){if(r===0||r===ROWS-1||c===0||c===COLS-1||c%ZW===ZW-1){ctx.fillStyle=A.shade(Zn.tree,-.2);ctx.fillRect(x,y,T,T);ctx.fillStyle=A.shade(Zn.tree,.1);ctx.fillRect(x+2,y+2,T-4,T/2-2)}
            else if(z===1){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x+4,y+T-4);ctx.lineTo(x+T/2,y+2);ctx.lineTo(x+T-4,y+T-4);ctx.fill();ctx.fillStyle=Zn.tree;ctx.beginPath();ctx.moveTo(x+8,y+T-4);ctx.lineTo(x+T/2,y+10);ctx.lineTo(x+T-8,y+T-4);ctx.fill()}
            else if(z===2){ctx.fillStyle='#5a3a2a';ctx.beginPath();ctx.ellipse(x+T/2,y+T/2+4,13,10,0,0,7);ctx.fill();ctx.fillStyle='#ff7a1a';ctx.fillRect(x+12,y+T/2+2,8,2)}
            else{ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(x+T/2,y+T-4,12,4,0,0,7);ctx.fill();ctx.fillStyle='#6a4a2a';ctx.fillRect(x+T/2-3,y+T/2,6,T/2-4);ctx.fillStyle=Zn.tree;ctx.beginPath();ctx.arc(x+T/2,y+T/2-2,13,0,7);ctx.fill();ctx.fillStyle=A.shade(Zn.tree,.25);ctx.beginPath();ctx.arc(x+T/2-4,y+T/2-6,5,0,7);ctx.fill()}}
          if(v===3&&Z.bosses<=z){ctx.fillStyle=`rgba(180,140,255,${.5+.3*Math.sin(tt*4)})`;ctx.fillRect(x+6,y,T-12,T);ctx.fillStyle='#fff';ctx.fillRect(x+T/2-1,y,2,T)}}
        // town
        ctx.fillStyle='#b8c4cc';ctx.beginPath();ctx.ellipse(FOUNT.x+T/2,FOUNT.y+T/2+4,20,12,0,0,7);ctx.fill();ctx.fillStyle='#4aa3d8';ctx.beginPath();ctx.ellipse(FOUNT.x+T/2,FOUNT.y+T/2+3,15,8,0,0,7);ctx.fill();ctx.fillStyle='#bfe9ff';for(let i=0;i<3;i++){const k=(tt*1.4+i/3)%1;ctx.globalAlpha=1-k;ctx.beginPath();ctx.arc(FOUNT.x+T/2+(i-1)*5,FOUNT.y+T/2-k*16,2.4,0,7);ctx.fill()}ctx.globalAlpha=1;
        const house=(p,wall,roof,label,sign)=>{ctx.fillStyle=wall;ctx.fillRect(p.x-28,p.y-44,56,32);ctx.fillStyle=roof;ctx.beginPath();ctx.moveTo(p.x-34,p.y-42);ctx.lineTo(p.x,p.y-70);ctx.lineTo(p.x+34,p.y-42);ctx.fill();ctx.fillStyle='#5a3a2a';ctx.fillRect(p.x-8,p.y-30,16,18);ctx.fillStyle='#ffe48a';ctx.fillRect(p.x-22,p.y-38,9,9);ctx.fillRect(p.x+13,p.y-38,9,9);
          if(sign){ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText(sign,p.x,p.y-48)}ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3a';ctx.fillText(label,p.x,p.y+2)};
        house(HOME,'#c46a3a','#8a3a2a','Home','🏠');house(SHOP,'#e8d0a0','#3a8fd8','Gear & potions','🪄');house(ARENA_P,'#c0b8d8','#5a4aa8','Arena','⚔️');
        ctx.fillStyle='#6a4a2a';ctx.fillRect(MAIL.x-2,MAIL.y-18,4,18);ctx.fillStyle=Z.mail===today?'#9aa7b4':'#e8602c';ctx.beginPath();ctx.roundRect(MAIL.x-9,MAIL.y-30,18,13,4);ctx.fill();if(Z.mail!==today){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.arc(MAIL.x+9,MAIL.y-32,4+Math.sin(tt*5),0,7);ctx.fill()}
        ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3a';ctx.fillText('Mail',MAIL.x,MAIL.y+8);ctx.fillText('Healing fountain',FOUNT.x+T/2,FOUNT.y+T+10);
        for(const c of CHESTS){if(Math.abs(c.x-me.x)>W)continue;const open=Z.chests.includes(c.id);ctx.fillStyle='#8a5a2a';ctx.fillRect(c.x-11,c.y-6,22,14);ctx.fillStyle=open?'#5a3a1a':'#a06a3a';ctx.fillRect(c.x-11,c.y-12+(open?-4:0),22,7);ctx.fillStyle='#ffd34a';ctx.fillRect(c.x-2,c.y-6,4,5);if(!open){ctx.globalAlpha=.5+.5*Math.sin(tt*4);ctx.fillStyle='#fff';ctx.fillRect(c.x+8,c.y-16,2,2);ctx.globalAlpha=1}}
        // monsters, bosses, npcs, you (sorted by y)
        const list=[...mons.filter(m=>Math.abs(m.x-me.x)<W),...bosses.filter(b=>Z.bosses===b.z),...NPCS.filter(n=>Math.abs(n.x-me.x)<W).map(n=>({...n,npc:1})),{me:1,y:me.y}].sort((a,b)=>a.y-b.y);
        for(const o of list){if(o.me){ctx.save();ctx.translate(me.x,me.y+12);if(inv>0&&Math.floor(tt*10)%2)ctx.globalAlpha=.5;const bob=me.moving?Math.abs(Math.sin(tt*12))*2:0;ctx.translate(0,-bob);ctx.scale(.9,.9);A.drawAvatar(ctx,{...env.look,hat:Z.gear.hat?'none':env.look.hat},me.face,0,true);if(Z.gear.hat)wizHat(ctx,GEARCOL[Z.gear.hat],me.face);ctx.restore();continue}
          if(o.npc){ctx.save();ctx.translate(o.x,o.y+12);ctx.scale(.85,.85);A.drawAvatar(ctx,{body:['#7b9e62','#5b7fd1','#e8602c','#8a90b8'][o.z],hat:'none',face:'plain',pet:'none'},-1,0,true);ctx.restore();const q=Z.qdone[o.z]?'':(Z.quests[o.z]||0)>=ZONES[o.z].qk?'✔':'!';
            if(q){ctx.fillStyle='#ffd34a';ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(q,o.x,o.y-28+Math.sin(tt*4)*2)}ctx.font='800 9px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.fillText(o.name,o.x,o.y+22);continue}
          ctx.save();ctx.translate(o.x,o.y);drawMon(ctx,o.kind,o.el,o.boss?24:12,tt+o.x,o.vx>0?1:-1);ctx.restore();ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3a';ctx.fillText((o.boss?'👑 ':'')+'Lv '+o.lv,o.x,o.y-(o.boss?30:16))}
        A.drawParts(ctx,parts);for(const a of anim){ctx.globalAlpha=1-a.t;ctx.font='400 14px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#0e2f3a';ctx.strokeText(a.txt,a.x,a.y-a.t*30);ctx.fillStyle='#fff';ctx.fillText(a.txt,a.x,a.y-a.t*30)}ctx.globalAlpha=1;ctx.restore();
        const mw=W-20,mh=26,sx=mw/(COLS*T),mx0=10,my0=vh-mh-10;ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(mx0-2,my0-2,mw+4,mh+4,6);ctx.fill();for(let z=0;z<4;z++){ctx.fillStyle=ZONES[z].g2;ctx.globalAlpha=Z.bosses>=z?1:.35;ctx.fillRect(mx0+z*ZW*T*sx,my0,ZW*T*sx-1,mh)}ctx.globalAlpha=1;
        ctx.fillStyle='#ff4d6d';for(const b of bosses)if(Z.bosses===b.z){ctx.fillRect(mx0+b.x*sx-2,my0+b.y/(ROWS*T)*mh-2,4,4)}ctx.fillStyle='#ffd34a';for(const c of CHESTS)if(!Z.chests.includes(c.id)&&Z.bosses>=c.z)ctx.fillRect(mx0+c.x*sx-1,my0+c.y/(ROWS*T)*mh-1,2,2);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(mx0+me.x*sx,my0+me.y/(ROWS*T)*mh,3,0,7);ctx.fill();
        ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(8,8,128,22,8);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(`🧪 ${Z.pots}   🐾 ${Z.team.length}   ⚔️ ${Z.arena}/4`,16,23);
        if(banner&&banner.t>0)drawBanner(ctx,banner.txt,Math.min(1,banner.t));
        if(state==='ask'&&ask){ctx.fillStyle='#0e2f3a99';ctx.fillRect(0,0,W,vh);rects=A.drawQuiz(ctx,{...ask,correct:-1,noType:true},20,vh*.28,W-40,Math.min(260,vh*.55),null)}},
    };
    function drawBanner(ctx,txt,a){ctx.save();ctx.globalAlpha=a;ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';const w=Math.min(W-20,ctx.measureText(txt).width+30);ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(W/2-w/2,54,w,36,12);ctx.fill();ctx.fillStyle='#fff';let fs=22;while(fs>12&&ctx.measureText(txt).width>w-16){fs-=2;ctx.font=`400 ${fs}px "Lilita One",sans-serif`}ctx.fillText(txt,W/2,79);ctx.restore()}
    function bar(c,x,y,w,f,col,label){c.fillStyle='#0e2f3a99';c.beginPath();c.roundRect(x,y,w,7,3);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(x,y,w*Math.max(0,Math.min(1,f)),7,3);c.fill();c.fillStyle='#0e2f3a';c.font='800 9px Nunito,sans-serif';c.textAlign='center';c.fillText(label,x+w/2,y-2)}
    function drawBattle(ctx,vh,tt){const Zn=ZONES[B.z],P=mpos();const g=ctx.createLinearGradient(0,0,0,vh*.55);g.addColorStop(0,B.boss?'#3a2a6a':B.arena?'#5a4aa8':'#cfe6ff');g.addColorStop(1,B.arena?'#c0b8d8':Zn.g1);ctx.fillStyle=g;ctx.fillRect(0,0,W,vh*.55);ctx.fillStyle=B.arena?'#8a80b0':Zn.g2;ctx.fillRect(0,vh*.5,W,vh*.05);ctx.fillStyle='#e8eef4';ctx.fillRect(0,vh*.55,W,vh*.45);
      ctx.fillStyle='#ffffff30';ctx.beginPath();ctx.ellipse(P.x,P.y+4,40,10,0,0,7);ctx.fill();
      const m=act();if(m){ctx.save();ctx.translate(P.x+8,P.y-14);drawMon(ctx,m.kind,m.el,20,tt,1,m.evo);ctx.restore();bar(ctx,P.x-30,P.y-58,60,m.hp/m.max,'#ffd34a',m.name+' Lv'+m.lv);ctx.save();ctx.translate(W*.07,P.y+30);ctx.scale(.9,.9);A.drawAvatar(ctx,{...env.look,pet:'none'},1,0,false);ctx.restore()}
      else{ctx.save();ctx.translate(P.x,P.y);ctx.scale(1.4,1.4);A.drawAvatar(ctx,{...env.look,pet:'none',hat:Z.gear.hat?'none':env.look.hat},1,0,false);if(Z.gear.hat)wizHat(ctx,GEARCOL[Z.gear.hat]);ctx.restore();bar(ctx,P.x-30,P.y-(Z.gear.hat?80:62),60,Z.hp/maxHp(),'#7ee08a','You Lv'+Z.lv)}
      if(B.shield>0){ctx.strokeStyle='#7fd3ffcc';ctx.lineWidth=3;ctx.beginPath();ctx.arc(P.x,P.y-18,30,0,7);ctx.stroke()}
      B.foes.forEach((f,i)=>{if(f.hp<=0&&B.phase!=='won')return;if(f.hp<=0)return;const fp=fpos(i),sx=Math.sin(tt*40)*f.shake*8,r=B.boss?34:B.foes.length>1?16:22;ctx.save();ctx.translate(fp.x+sx,fp.y);
        if(f.kind==='wiz'){ctx.scale(-1.4,1.4);A.drawAvatar(ctx,{body:f.body,hat:'none',face:'plain',pet:'none'},1,0,false);wizHat(ctx,EL[f.el].c);ctx.restore();bar(ctx,fp.x-34,fp.y-78,68,f.hp/f.max,'#ff8f8f',f.name+' '+EL[f.el].i)}
        else{drawMon(ctx,f.kind,f.el,r,tt+i,-1);ctx.restore();bar(ctx,fp.x-30,fp.y-r-16,60,f.hp/f.max,'#ff8f8f',f.name+' Lv'+f.lv+' '+EL[f.el].i)}});
      A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';for(const a of anim){ctx.globalAlpha=1-a.t;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(a.txt,a.x,a.y-a.t*30);ctx.fillStyle='#fff';ctx.fillText(a.txt,a.x,a.y-a.t*30)}ctx.globalAlpha=1;
      const ly=vh*.56;ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(10,ly,W-20,54,10);ctx.fill();ctx.textAlign='left';ctx.font='700 11px Nunito,sans-serif';log.forEach((l,i)=>{ctx.fillStyle=i?'#ffffffaa':'#fff';ctx.fillText(l.length>56?l.slice(0,55)+'…':l,18,ly+17+i*15)});
      const qy=ly+62,qh=Math.min(250,vh-qy-10);
      if(B.phase==='menu')rects=A.drawQuiz(ctx,{q:B.page==='more'?'More options':B.page==='switch'?'Who fights?':B.active?`${act().name}'s turn`:'Pick a spell',choices:menu().map(s=>s.n),correct:-1,noType:true},20,qy,W-40,qh,null);
      else if(B.phase==='quiz'&&Q)rects=A.drawQuiz(ctx,Q,20,qy,W-40,qh,fb);
      else if(B.phase==='ask'&&ask)rects=A.drawQuiz(ctx,{...ask,correct:-1,noType:true},20,qy,W-40,qh,null);
      else{rects=null;ctx.textAlign='center';ctx.font='400 24px "Lilita One",sans-serif';ctx.fillStyle='#0e2f3a';ctx.fillText(B.phase==='intro'?(B.boss?'Guardian battle!':B.arena?'Arena battle!':'Battle!'):B.phase==='won'?'Victory!':B.phase==='faint'?'Oh no...':'',W/2,qy+50)}
      if(banner&&banner.t>0)drawBanner(ctx,banner.txt,Math.min(1,banner.t))}
  }});
})();
