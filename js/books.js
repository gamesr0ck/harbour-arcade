// Stat books: one book for every game with enemies, sold in the Shop's Stat books tab. A book lists the health, damage and
// more of the enemies, and of your own weapons. The numbers come from the games (A.STATS), so they stay right when a game changes.
// A few numbers are written inside a game's rules and not in a table; those are repeated here (marked "by hand").
(()=>{
const A=Arcade,S=A.S,$=id=>document.getElementById(id),esc=A.esc,T=A.STATS;
const r1=n=>typeof n==='number'?String(Math.round(n*10)/10):n,hearts=n=>n+(n===1?' heart':' hearts');
// One entry: name, picture (an emoji, or a function that draws around 0,0), colour, stats [label, value], note. hp sets the length of the health bar.
const E=(n,pic,col,st,note,hp)=>({n,pic,col,st:st.filter(x=>x&&x[1]!=null&&x[1]!==''),note,hp});
const HP=n=>['HP',r1(n)],DMG=n=>['Damage',r1(n)],SPD=n=>['Speed',n?r1(n):'Stays still'],GOLD=n=>['Gold',r1(n)],XP=n=>['XP',n];
const every=s=>['Shoots every',r1(s)+' s'];
const word=s=>s[0].toUpperCase()+s.slice(1);

const BOOKS={
defend:{cost:200,cover:'#2f86b8',make(){const {FOES:F,TW,TAC,MAPS,MAXLV,spec,upCost,hpAt}=T.defend;
  const N={crab:['Crab','🦀','Marches along the road.'],gull:['Gull','🐦','The fastest enemy.'],hermit:['Hermit crab','🐚','Slow, with a thick shell.'],lob:['Lobster','🦞','Armour: normal shots only do half damage. Fire and lightning go straight through.'],jelly:['Jellyfish','🪼','Heals the enemies around it. Pop it first!'],boss:['Crab Emperor','👑','The boss. Costs 5 hearts if it reaches the lighthouse.']};
  const W1={crab:1,gull:3,hermit:5,lob:4,jelly:7,boss:6};// by hand: see startWave in defend.js
  const tw=(t,i)=>[1,5,MAXLV].map(lv=>{const q=spec({tw:i,lv},0);return[`Level ${lv}`,t.mine?`${q.mine} gold a wave`:`${r1(q.dmg)} damage every ${q.rate.toFixed(2)}\u00a0s`]});
  const last=i=>{let c=TW[i].cost;for(let lv=1;lv<MAXLV;lv++)c+=upCost({tw:i,lv});return c};
  return[['Enemies','On Normal, on Sunny Beach. Enemies get more HP every wave.',Object.keys(F).map(k=>E(N[k][0],N[k][1],F[k].col,[['First in wave',W1[k]],[`HP in wave ${W1[k]}`,r1(hpAt(k,W1[k]))],['HP in wave 12',r1(hpAt(k,12))],SPD(F[k].sp),GOLD(F[k].gold),['If it gets in','-'+hearts(k==='boss'?5:1)]],N[k][2],hpAt(k,W1[k])))],
   ['Towers','What each tower does at level 1, 5 and '+MAXLV+'.',TW.map((t,i)=>E(t.name,t.mine?'⛏️':{cannon:'💣',ice:'❄️',cata:'🪨',water:'💧',fire:'🔥',zap:'⚡',laser:'🔴'}[t.id],t.col,[['Price',t.cost+' gold'],...tw(t,i),t.range?['Reach',`${r1(t.range)} to ${r1(spec({tw:i,lv:MAXLV},0).range)}`]:null,[`All ${MAXLV} levels cost`,last(i)+' gold']],t.desc+'.'))],
   ['Levels','How tough the enemies are on each level.',MAPS.map(m=>E(m.name,m.icon,m.bg[0],[['Enemy HP','×'+m.hp],['Roads',m.roads.length],['Build spots',m.spots.length],['Start gold',110+(m.gold||0)]],m.tip+(/[.!]$/.test(m.tip)?'':'.')))],
   ['Tactics','Upgrade a tower to unlock these.',TAC.map(t=>E(t.name,t.icon,'#ffe48a',[['Unlocks at','level '+t.lv]],'Shoots '+t.desc+' first.'))]]}},

blaster:{cost:200,cover:'#d9563c',make(){const {FOES:F,GUNS,UPS}=T.blaster,ic={crab:'🦀',robo:'🤖',jelly:'🪼',sniper:'🐦',fort:'🐙'};
  return[['Enemies','On level 1. Each level adds 20% HP (15% for the fort) and 10% damage.',Object.entries(F).map(([k,f])=>E(f.name,ic[k],f.col,[HP(f.hp),DMG(f.dmg),every(f.rate),['Reach',f.range],['Shot speed',f.spd],GOLD(f.coin)],f.boss?'The boss, on every third level.':f.spread?`Fires ${f.spread} shots at once.`:f.spin?'Sprays shots all the way around.':f.aimT?'Takes aim before it fires, and its shots are very fast.':'',f.hp))],
   ['Your blasters','',GUNS.map(g=>E(g.name,'🔫',g.col,[['Price',g.cost?g.cost+' gold':'Free'],DMG(g.dmg),['Shots at once',g.shots],['Shoots',g.rate+' times a second'],['Shot speed',g.speed],g.pierce?['Goes through',g.pierce]:null,g.chain?['Jumps to',g.chain+' more']:null,g.boom?['Blast size',g.boom]:null],g.desc+'.'))],
   ['Upgrades','',UPS.map(u=>E(u.name,'⬆️','#7fd3c6',[['Highest level',u.max]],u.desc+' for every level.'))]]}},

saga:{cost:200,cover:'#3f8f3a',make(){const {FOES:F,AREAS,SPAWNS,BOSSOF,WEAP,SPELLS,ITEMS}=T.saga;
  const ic={puff:'🐡',bee:'🐝',shroom:'🍄',crab:'🦀',bat:'🦇',eel:'⚡',ghost:'👻',mage:'🧙',beetle:'🪲',hermit:'🐚',wyrm:'🐉'},how={hop:'Hops at you.',weave:'Zigzags when it flies at you.',shoot:'Stays still and shoots.',chase:'Runs after you.',mage:'Shoots 3 magic bolts at once.'};
  const boss={beetle:'Charges, and shoots thorns all around.',hermit:'Hides in its shell. Your hits are blocked until it comes out.',wyrm:'Makes tidal rings and calls ghostfish when it is angry.'};
  const pages=AREAS.filter(a=>!a.safe).map(a=>{const k=1+(a.lv-1)*.35;return[a.name,'',[...new Set(SPAWNS[a.id])].map(id=>{const f=F[id];return E(f.name,ic[id],f.col,[HP(Math.round(f.hp*k)),DMG(f.atk*k),SPD(f.sp),XP(f.xp),GOLD(f.gold)],how[f.kind]||'',f.hp*k)}).concat([BOSSOF[a.id]].map(id=>{const f=F[id];return E(f.name+' 👑',ic[id],f.col,[HP(f.hp),DMG(f.atk),SPD(f.sp),XP(f.xp),GOLD(f.gold)],boss[id],f.hp)}))]});
  return[...pages,['Your things','',[...Object.values(WEAP).map(w=>E(w.name,w.icon,'#ffe48a',[['Damage','×'+w.dmg],w.reach?['Reach',w.reach]:['Reach','Shoots far']])),...Object.values(SPELLS).map(s=>E(s.name,s.icon,'#bfe9ee',[['Magic',s.mp+' MP']],s.desc+'.')),...Object.values(ITEMS).map(s=>E(s.name,s.icon,'#ffd3e6',[['Price',s.cost+' gold']],s.desc+'.'))]]]}},

island:{cost:250,cover:'#2a8a96',make(){const {FOES:F,AREAS,draw}=T.island,p=n=>Math.round(n*100)+'%';
  const ab=f=>[f.sting&&`stings (${p(f.sting)})`,f.poison&&`poisons you (${p(f.poison)})`,f.burn&&`burns you (${p(f.burn)})`,f.dodge&&`dodges (${p(f.dodge)})`,f.dizzy&&`makes you dizzy (${p(f.dizzy)})`,f.ink&&`squirts ink (${p(f.ink)})`,f.spike&&`has spikes that hurt you back (${p(f.spike)})`,f.multi&&`hits 3 times (${p(f.multi)})`,f.mega&&`does a mega hit (${p(f.mega)})`,f.angry&&'attacks twice when it has less than half its HP'].filter(Boolean);
  const e=id=>{const f=F[id],a=ab(f);return E(f.name+(f.boss?' 👑':''),(c,t)=>draw(c,id,0,-4,.8,t),f.col,[HP(f.hp),['Attack',f.atk],['Defence',f.def],f.xp?XP(f.xp):null,f.gold?GOLD(f.gold):null],a.length?word(a.join(', '))+'.':'No special moves.',f.hp)};
  return AREAS.map(a=>[a.name,`Be about level ${a.rec} for the boss. The % is how often a move happens. Your defence takes some damage off each hit.`,[...new Set([...a.south,...a.north])].map(e).concat(e(a.boss))])}},

wizard:{cost:250,cover:'#5a4aa8',make(){const {EL,ZONES,KINDS,ARENA,GEAR,draw,foe}=T.wizard,ty=e=>['Type',EL[e].i+' '+EL[e].n],rg=(a,b)=>r1(a)===r1(b)?r1(a):r1(a)+' to '+r1(b);
  const one=(m,pic)=>{const q=foe(m);return E(m.name+(m.boss?' 👑':''),pic,EL[m.el].c,[ty(m.el),['Level',m.lv],HP(q.hp),['Attack',r1(q.atk)]],'',q.hp)};
  return[...ZONES.map(z=>{const a=foe({lv:z.lv[0]}),b=foe({lv:z.lv[1]});return[z.name,`Wild monsters here are level ${z.lv[0]} to ${z.lv[1]}.`,z.els.flatMap(el=>KINDS[el].map(([n,k])=>E(n,(c,t)=>draw(c,k,el,20,t),EL[el].c,[ty(el),['HP',rg(a.hp,b.hp)],['Attack',rg(a.atk,b.atk)]],'',b.hp))).concat(one({...z.boss,boss:1},(c,t)=>draw(c,z.boss.kind,z.boss.el,24,t)))]}),
   ['Arena','The wizards you can duel in town.',ARENA.map(w=>one({...w,arena:1},c=>{c.translate(0,24);c.scale(1.4,1.4);A.drawAvatar(c,{body:w.body,hat:'none',face:'plain',pet:'none'},1,0,false)}))],
   ['Types','The right type does double damage. The wrong one does half.',Object.values(EL).map(e=>E(e.n,e.i,e.c,[['Strong against',e.beats.map(b=>EL[b].i+' '+EL[b].n).join(', ')],['Weak against',Object.values(EL).filter(o=>o.beats.some(b=>EL[b]===e)).map(o=>o.i+' '+o.n).join(', ')||'Nothing']]))],
   ['Gear','',Object.entries(GEAR).map(([k,g])=>E(g[0],{wand:'🪄',robe:'🥋',hat:'🎩'}[k],'#ffe48a',[['Prices',g[1].join(', ')+' gold']],g[2]+' for every level.'))]]}},

petduel:{cost:150,cover:'#4a6a3a',make(){const {FOES:F,BOSS,EL,ZONES,HP:h,ATK:a}=T.petduel,by=el=>Object.keys(EL).find(k=>EL[k].beats===el);
  const e=(f,where)=>E(f.name+(f.boss?' 👑':''),{fire:'🔥',water:'💧',leaf:'🍃'}[f.el],EL[f.el].col,[['Type',word(f.el)],HP(Math.round(f.hp*h)),['Attack',r1(f.atk*a)],['Hit it with',word(by(f.el))]],where,f.hp*h);
  return[['Enemies','On Normal. A hit does a bit less or more than the attack number.',F.map((f,i)=>e(f,'Lives in '+ZONES.slice(0,4).filter((z,b)=>i>=b*2&&i<b*2+4).map(z=>z[0]).join(' and ')+'.')).concat(e(BOSS,'The last battle. Its Root Slam does 1.5 times the damage.'))]]}},

// by hand: spore damage and what each monster does
reefescape:{cost:250,cover:'#235a6b',make(){const {FOE:F,BL,GD,PADS}=T.reefescape;
  const N=[['crab','Crab','🦀','#d9563c','Runs after you.'],['jelly','Jelly','🪼','#ff9ad5','Fast and wobbly.'],['weed','Spore weed','🌿','#5d9a4a','Stays still and shoots spores.'],['turtle','Turtle','🐢','#7b9e62','Nothing hurts it while it hides in its shell.'],['nest','Monster nest','🕳️','#6b5a4a','Makes new crabs and jellies until you blast it.'],['pincher','Big Pincher','🦀','#a8324f','Boss. Charges, and calls 2 crabs at half HP.',1],['queen','Jelly Queen','👑','#c78aff','Boss. Makes jellies and shoots all around.',1],['pod','Vine pod','🌱','#7ee08a','Guards the Overgrowth Heart. Blast all 3 pods first.'],['boss','Overgrowth Heart','💚','#3f6e2e','The last boss. Gets angrier at 2 thirds and 1 third of its HP.',1]];
  const spore={weed:8,pod:8,queen:8,boss:12};
  return[['Monsters','In the Story escape. In the Hard escape they have 1.5 times the HP and do 1.4 times the damage. Bosses have other names in other bases.',N.map(([k,n,i,c,d,b])=>E(n+(b?' 👑':''),i,c,[HP(F[k].hp),F[k].dmg?['Touch damage',F[k].dmg]:null,spore[k]?['Shot damage',spore[k]]:null,F[k].sp?SPD(F[k].sp):null],d,F[k].hp))],
   ['Blasters','',Object.values(BL).map(b=>E(b.name,'🔫',b.col==='rainbow'?'#ff8fb1':b.col,[['Price',b.cost<0?'Find it':b.cost?b.cost+' energy':'Free'],DMG(b.dmg),b.n?['Shots at once',b.n]:null,every(b.rate),['Reach',b.range],['Uses',b.e+' energy']],b.desc+'.'))],
   ['Gadgets','',[...Object.values(GD).map(g=>E(g.name,g.icon,'#bfe9ee',[['Price',g.cost+' energy'],['Wait',g.cd+' s']],g.desc+'.')),...Object.values(PADS).map(g=>E(g.name,'⬆️','#ffe48a',[['Price',g.cost+' energy']]))]]]}},

// by hand: the dreadnought and its generators
starknights:{cost:150,cover:'#1a2a5a',make(){const {FOE:F,draw}=T.starknights,N={drone:['Drone','Flies at you and shoots.'],bomber:['Bomber','Slow, but tough.'],turret:['Turret','Does not move, but shoots fast.'],raider:['Raider','Turns nearly invisible. You can only lock on when you see it.']};
  return[['Enemies','Your laser does 1 damage. A hit costs you 1 health (2 on the hardest setting).',Object.entries(F).map(([k,f])=>E(N[k][0],(c,t)=>{c.scale(1.4,1.4);draw(c,{k,x:0,y:0,ang:-Math.PI/2,hurt:0,cloak:0},t)},'#141a3a',[HP(f.hp),SPD(f.sp),every(f.fire),['Points',f.pts]],N[k][1],f.hp)).concat([E('Generator','🟢','#3a6a3a',[HP(10),every(1.4),['Points',40]],'There are 4. Break them all to open the core.',10),E('Void Dreadnought 👑','🛸','#5a5ad9',[HP(40)],'The boss. You can only hurt the core when it is open.',40)])]]}},

// by hand: damage of each weapon, small enemies
...Object.fromEntries(T.bolt.GAMES.map((g,gi)=>[g.id,{cost:150,cover:['#e8604a','#3b8fd1','#e85a2c','#b45aff','#5a4a7a'][gi],make(){const {WEAP,draw}=T.bolt,D={spread:'2, 3 shots',homing:2,wave:2,bomb:4,boomer:2,ice:2,zap:3,orb:'2, 3 orbs',mine:4,twister:2},x=Math.floor(gi/2);
  // each boss is weak to the weapon of the one before it (see spawnBoss in bolt.js)
  const mv={jump:'jumps',shoot3:'fires 3 shots',dash:'dashes',hover:'flies',rain:'makes shots rain down',wave:'sends big waves'};
  const small=[['Walker bot',3,'🤖','Walks back and forth.'],['Flyer bot',1,'🛸','Flies toward you.'],['Turret',4,'🔫','Shoots at you. Its shots do 2.'],['Hopper bot',3,'🐸','Hops at you.'],['Bat',2,'🦇','Sleeps until you come close.'],['Shield bot',4,'🛡️','Blocks small shots from the front. Charge up, or hit it from behind.']];
  return[['Bosses','Each boss gives you its weapon. You have 16 health, and touching a boss costs 3.',g.bosses.map((b,i)=>E(b[0],c=>{c.translate(0,20);draw(c,{x:0,y:0,face:1,hurt:0,col:b[1],feat:b[2],w:36,h:40,st:'idle',vx:0,vy:0,ground:true},1.1)},'#1f4f60',[HP(28),['Stage',b[5]],['Weak to',WEAP[g.bosses[(i+7)%8][3]].name],['Gives you',WEAP[b[3]].name]],word(b[4].map(m=>mv[m]).join(', '))+'.',28)).concat(E(g.boss+' 👑','💀','#5a2a3a',[HP(40)],'The last boss, in the fortress.',40))],
   ['Small enemies','They have 1 more HP in the fortress. Touching one costs 2 health.',small.map(([n,h,i,d])=>E(n,i,'#8a97a3',[HP(h+x)],d,h+x)).concat(E('Crusher','🧱','#6b5a4a',[HP('Can’t be beaten'),DMG(4)],'Drops when you walk under it.'))],
   ['Weapons','A boss takes triple damage and 2 more from the weapon it is weak to.',[E('Blaster','🔵','#7fd3ff',[DMG('1'),['Charged',3],['Fully charged',5]],'Never runs out.'),...[...new Set(g.bosses.map(b=>b[3]))].map(w=>E(WEAP[w].name,'✨',WEAP[w].col,[DMG(D[w]),['Uses',WEAP[w].cost+' ammo'],['From',g.bosses.filter(b=>b[3]===w).map(b=>b[0]).join(', ')]]))]]]}}])),

crew:{cost:200,cover:'#2f8dff',make(){const {level,champHp,CANNONS,CHAMPS,UPS}=T.crew,c=S.crew||{},n=Math.max(1,c.lv||1),up=c.up||{};
  const page=n=>{const l=level(n,0),st=l.stages[l.stages.length-1];return[E('Small crab','🦀','#f0372f',[HP(1),SPD(40),['If it gets in','-1 heart'],['In a wave',st.wave]],'',1),E('Runner','🦀','#ff8a1f',[HP(1),SPD(74),['If it gets in','-1 heart']],n<2?'You meet these from level 2.':'',1),E('Shell crab','🐚','#c58b4a',[HP(3),SPD(40),['If it gets in','-1 heart']],n<4?'You meet these from level 4.':'',3),...(st.big?[E('Big crab','🦀','#b3172f',[HP(st.big),SPD(28),['If it gets in','-3 hearts']],'',st.big)]:[]),E('Fort','🏰','#7d5630',[HP(st.hp),['How many',st.L.t.length]],'In the last part of the level.',st.hp),...(st.boss?[E('Crab King 👑','👑','#a3247c',[HP(st.boss),SPD(17)],'If he gets in, you lose right away.',st.boss)]:[])]};
  const next=Math.ceil(n/5)*5;
  return[['Level '+n,'You are on level '+n+', so these are your numbers on Normal.',page(n)],...(next!==n?[['Boss level '+next,'The Crab King comes every 5 levels.',page(next)]]:[]),
   ['Your crew','',[...CANNONS.map(k=>E(k.name+' cannon','💣','#8fb3d9',[['Unlocks at','level '+k.lv],['Barrels',k.off.length]])),...CHAMPS.map((k,i)=>E(k.name,['💪','🦈','🐙'][i],'#7fd3ff',[['Unlocks at','level '+k.lv],HP(champHp(up.champ|0))],k.desc+'.')),...UPS.map(u=>E(u.name,'⬆️','#ffe48a',[['Now',u.desc(up[u.id]|0)],['At level 8',u.desc(8)]]))]]]}},

// by hand: castle health and enemy speeds
castle:{cost:100,cover:'#d9b77a',make(){const {LEVELS}=T.castle,sp=(b,w,k,l)=>r1((b+w*k)*l.sp);
  const rng=(b,k,m=1)=>LEVELS.map(l=>[l.name,`${r1((b+k)*l.sp*m)} to ${r1((b+l.waves*k)*l.sp*m)}`]);
  return[['Enemies','Your castle has 12 hearts. Enemies are faster on every wave, so the speeds go from the first wave to the last.',[E('Crab','🦀','#d9563c',[['Stomps to beat',1],['Hurts the castle','-1 heart'],...rng(34,4)],'',1),E('Hermit crab','🐚','#c58b4a',[['Stomps to beat',2],['Hurts the castle','-2 hearts'],...rng(34,4,.75)],'Comes from wave 3.',2),E('Gull','🐦','#9ad0f0',[['Hits to beat',1],['Hurts the castle','-1 heart'],...rng(70,5)],'Comes from wave 2. Jump into it in the air.',1)]],
   ['Your things','',[E('Sand wall','🧱','#d9b77a',[['Price','4 shells'],HP(3),['At once',4]],'Holds crabs back. They break it bit by bit.'),...LEVELS.map(l=>E(l.name,'🏖️',l.sky[0],[['Waves',l.waves],['Enemy speed','×'+l.sp]]))]]]}},

// by hand: slam and ink timings
kraken:{cost:80,cover:'#7a3b6e',make(){const {HP:h}=T.kraken;return[['The Kraken','',[E('Kraken 👑','🐙','#7a3b6e',[HP(h),['Your harpoon','1 damage'],['Attacks every','1.1 to 2 s']],`Only hits on the eye count. When it has less than ${h/2} HP it gets 1.6 times as fast.`,h),E('Tentacle slam','💥','#e8602c',[DMG('1 heart'),['Warning','0.9 s']],'A red mark shows where it lands. A bit more than half of its attacks are slams.'),E('Ink blobs','⚫','#2b2140',[DMG('1 heart'),['How many','2, or 3 when angry']],'Keep moving, they fall down.')]]]}},

rush:{cost:100,cover:'#5a6478',make(){const {BOSSES}=T.rush,ic={kraken:'🐙',crab:'🦀',gull:'🐦',ship:'👻',levi:'🐉'};return[['Bosses','You fight them in this order. They have a bit more HP against good CPUs and a bit less on Easy.',BOSSES.map((b,i)=>E(`${i+1}. ${b.name}`,ic[b.id],b.col,[HP(b.hp),SPD(b.sp),['How wide',b.hw*2]],'Gets 1.5 times as fast when it has less than half its HP.',b.hp))]]}},

// by hand: hit damage
petbrawl:{cost:150,cover:'#7b9e62',make(){const {HP:h,BOSSES,RIVALS}=T.petbrawl,base=l=>16+3*l,pets=A.PETS.filter(p=>p.id!=='none'),mv={};for(const p of pets){const m=A.petMove(p.id);(mv[m.id]=mv[m.id]||{m,p:[]}).p.push(p)}
  return[['Rivals','On Normal. Everyone has the same HP as you.',RIVALS.map(r=>{const m=A.petMove(r.pet);return E(r.name,c=>{c.translate(-6,24);c.scale(1.4,1.4);A.drawAvatar(c,{...r.look,face:'plain',pet:'none'},1,0,false);c.translate(18,0);A.drawPet(c,r.pet,-1)},'#bfe9ee',[HP(h),['Pet',A.petName(r.pet)+', level '+r.plv],['Pet bite',6+2*r.plv],[m.name,Math.round(base(r.plv)*m.dmg)+' damage']],'',h)})],
   ['Boss pets','In the boss brawl.',BOSSES.map(b=>E(b.name+' 👑',{crab:'🦀',octopus:'🐙',shark:'🦈'}[b.id],'#c8553d',[HP(1100),['Slam',22],['Shell',12]],'You meet one of the three.',1100))],
   ['Shells and items','',[E('Shell','🐚','#ecd59b',[DMG(10)]),E('Mega shell','⭐','#ffc93c',[DMG(20)],'Three at once.'),E('Beach ball','🏐','#ff5a5a',[DMG(8)],'Bonks everyone it rolls into.'),E('Lava','🌋','#e8602c',[DMG(5)],'Every 0.4 seconds you stand in it.'),E('Water','🌊','#2a8a96',[DMG(3)],'Every half a second you swim.'),E('Hole in the dock','🕳️','#14303a',[DMG(15)])]],
   ['Pet moves','The damage is for a level 5 pet. A super move does 1.5 times as much.',Object.values(mv).map(({m,p})=>E(m.name,c=>{c.translate(0,14);c.scale(2,2);A.drawPet(c,p[0].id,1)},m.col,[DMG(Math.round(base(5)*m.dmg)),m.area?['Hits all within',m.area>500?'the whole beach':m.area]:null,m.stun?['Stuns',m.stun+' s']:null,m.slow?['Slows',m.slow+' s']:null,m.poison?['Keeps hurting',m.poison+' s']:null,m.ink?['Ink',m.ink+' s']:null,m.shield?['Shield',m.shield+' s']:null,m.heal?['Heals you',m.heal]:null],word(m.desc)+'. Pets: '+p.slice(0,6).map(q=>q.name).join(', ')+(p.length>6?` and ${p.length-6} more`:'')+'.'))]]}},

shipclash:{cost:100,cover:'#c8885a',make(){const {HP:h,WEP,RIVALS}=T.shipclash;return[['Rivals','Everyone starts with the same HP.',RIVALS.map(r=>E(r.name,c=>{c.translate(0,24);c.scale(1.5,1.5);A.drawAvatar(c,{...r.look,face:'plain',pet:'none'},1,0,false)},'#bfe9ee',[HP(h),['Running speed',Math.round(r.pace*100)+'%']],'',h))],
   ['Weapons','',Object.entries(WEP).map(([k,w])=>E(w.name,{sword:'⚔️',spear:'🔱',bow:'🏹',blade:'🗡️'}[k],w.col,[DMG(w.dmg),['Reach',w.range],['Attack every',w.cd+' s'],['Pushes back',w.kb],['Damage a second',Math.round(w.dmg/w.cd)]]))]]}},

skyrider:{cost:200,cover:'#c02a2a',make(){const {BOOKS:B,draw,wizard}=T.skyrider,k={fire:['🔥 Fire','Shoots 3 fireballs, and 4 with falling meteors when it is angry.'],ice:['❄️ Ice','Shoots fans of ice, icy chasers and walls with one gap.'],shadow:['🌑 Shadow','Shoots fans of shadow, shadow chasers and walls with one gap.']};
  return[['Story bosses','They get angry at half HP. Every hit costs you 1 heart. Ruskin’s fire does 2 damage, and the other dragons’ fire does 1.',B.flatMap(b=>b.bosses.map(o=>E(o.name,(c,t)=>{if(o.wiz)wizard(c,0,4,1.1,t,0,0);else{c.scale(-.62,.62);draw(c,0,0,t,null,false,0,o.pal)}},'#5d4c9c',[HP(o.hp),['Type',k[o.kind][0]],['Story',b.t]],k[o.kind][1],o.hp)))]]}},

// by hand: the hearts of the quiz bosses
brainybots:{cost:80,cover:'#3ac0a0',make(){const {BADDIES,BOSSES}=T.brainybots;return[['Pet battles','You meet the next one each time you win.',BADDIES.map(([n,c],k)=>E(n,['👺','🟢','🐛','🤖','👾'][k],c,[HP(40+k*18),['Attack',r1(6+k*2.2)]],'It hits when you get a question wrong, and sometimes strikes back when you get one right.',40+k*18))],
   ['Quiz bosses','They wait at levels 4, 8, 12 and 16.',BOSSES.map((n,i)=>E(n+' 👑',['🍬','🔧','💎','⛈️'][i],['#ff8fb1','#9aa7b4','#7fd3ff','#8a8ad8'][i],[HP(5),['Your hit','1 for each right answer'],['Questions',8]],'Get 5 right to win.',5))]]}},

// by hand
gulls:{cost:50,cover:'#5b7fd1',make(){return[['Gulls','',[E('Gull','🐦','#9ad0f0',[HP(1),['Points',10]],'',1),E('Tough gull','🐦','#5b7fd1',[HP(2),['Points',10]],'In the back row from wave 3. It wears blue.',2),E('Golden gull','🌟','#ffc93c',[HP('1, or 2 in the back'),['Points',50]],'About 1 in 14 gulls is golden.',1)]],
   ['Waves','',[1,3,5,7,9].map(w=>E('Wave '+w,'🌊','#bfe9ee',[['Gulls',Math.min(5,2+Math.ceil(w/2))*6],['Speed',26+w*8],['Bonus',50*w+' points']],'They speed up when there are only a few left.'))]]}},

// by hand
maker:{cost:50,cover:'#33415c',make(){return[['Enemies','For the levels you build and play. You have 3 hearts, and every hit costs 1.',[E('Crab','🦀','#d9563c',[HP(1),['Points',10]],'Walks back and forth.',1),E('Guard','💂','#5b7fd1',[HP(2),['Points',15]],'Comes after you.',2),E('Sentry','🎯','#e8602c',[HP(3),['Points',20]],'Stays still and shoots.',3)]]]}},

// The main screen isn't a game, but it has enemies too. by hand
dock:{name:'The dock and the sea',cost:100,cover:'#0e2f3a',make(){const {HEARTS,DAY,KRAKEN}=T.dock;return[['Enemies',`On the main screen you have ${HEARTS} hearts, and every hit costs 1. You can win up to ${DAY} gold a day here.`,[E('Crab','🦀','#e8602c',[HP(1),GOLD(3),['Comes back after','25 s']],'Jump on it.',1),E('Seagull','🐦','#9ad0f0',[HP(1),GOLD(3),['Comes back after','25 s']],'Jump into it when it dives, or on it when it is dazed.',1),E('Jellyfish','🪼','#ff9ad5',[HP(1),GOLD(2),['Comes back after','20 s']],'Stings your boat. Pop it with a cannonball.',1),E('Shark','🦈','#6b8a99',[HP(1),GOLD(4),['Comes back after','30 s']],'Chases your boat.',1),E('Pirate ship','🏴‍☠️','#333f4a',[HP(3),GOLD(15),['Comes back after','45 s']],'Fires back at you.',3),E('Kraken 👑','🐙','#6b4a9a',[HP(KRAKEN),GOLD(40),['Comes back after','90 s']],'Far out at sea. It slams when you are close and squirts ink when you are not.',KRAKEN)]]]}}
};
const has=id=>S.statBooks.includes(id);if(!Array.isArray(S.statBooks))S.statBooks=[];
const game=id=>A.games.find(g=>g.id===id),nameOf=id=>BOOKS[id].name||(game(id)||{}).name||id;
const ids=()=>Object.keys(BOOKS).filter(id=>BOOKS[id].name||game(id));
A.bookFor=id=>Object.prototype.hasOwnProperty.call(BOOKS,id);A.hasBook=has;A.STATBOOKS=BOOKS;
function buy(id){const b=BOOKS[id];if(!b||has(id)||S.gold<b.cost)return false;S.gold-=b.cost;S.statBooks.push(id);A.sfx('buy');A.save();A.refreshHub&&A.refreshHub();return true}

// ---------- the open book ----------
const box=document.createElement('div');box.className='minibox bookbox';box.hidden=true;box.innerHTML='<div class="bookcard" role="dialog" aria-modal="true" aria-label="Stat book"></div>';document.body.appendChild(box);
const card=box.firstChild;let cur=null,tab=0,after=null,back=null;
function close(){if(box.hidden)return;const id=cur,f=after;box.hidden=true;cur=after=null;render();if(f)f();else{const b=back&&back.isConnected?back:pane.querySelector(`[data-read="${id}"]`);if(b)b.focus()}}
function picture(cv,e){const c=cv.getContext('2d');c.save();c.scale(cv.width/72,cv.height/72);c.fillStyle=e.col;c.beginPath();c.roundRect(0,0,72,72,14);c.fill();c.fillStyle=typeof e.pic==='function'&&e.col!=='#141a3a'?'#ffffffb0':'#ffffff40';c.beginPath();c.arc(36,36,31,0,7);c.fill();c.translate(36,36);
  if(typeof e.pic==='function'){c.save();try{e.pic(c,1)}catch(err){console.warn('book picture',e.n,err)}c.restore()}
  else{c.fillStyle='#000';c.font='36px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(e.pic,0,3)}c.restore()}
function show(){const b=BOOKS[cur],own=has(cur),n=esc(nameOf(cur));card.style.setProperty('--cv',b.cover);
  const secs=b.make();tab=Math.min(tab,secs.length-1);
  const head=`<header><h2>📖 ${n}</h2><button class="alt" id="bkx">Close</button></header>`;
  if(!own){const c=secs.reduce((a,s)=>a+s[2].length,0);
    card.innerHTML=head+`<div class="bkcover"><b>${n}</b><span>Stat book</span></div><p>This book shows the stats of ${c} things: ${esc(secs.map(s=>s[0]).join(', '))}.</p><button class="go" id="bkbuy" ${S.gold>=b.cost?'':'disabled'}>${S.gold>=b.cost?`Buy for ${b.cost} gold`:`${b.cost} gold: you need ${Math.ceil(b.cost-S.gold)} more`}</button><p class="sub">You have ${Math.floor(S.gold).toLocaleString()} gold.</p>`;
    $('bkbuy').onclick=()=>{if(buy(cur)){tab=0;show();$('bkx').focus()}}}
  else{const [t,note,L]=secs[tab],max=Math.max(...L.map(e=>e.hp||0));
    card.innerHTML=head+(secs.length>1?`<nav class="tabs">${secs.map((s,i)=>`<button data-i="${i}" aria-selected="${i===tab}">${esc(s[0])}</button>`).join('')}</nav>`:'')+`${note?`<p class="sub">${esc(note)}</p>`:''}<div class="bklist">${L.map((e,i)=>`<article><canvas width="144" height="144" data-e="${i}"></canvas><div><h3>${esc(e.n)}</h3>${e.hp&&max>1?`<div class="bkhp" title="Health next to the others on this page"><i style="width:${Math.max(3,e.hp/max*100).toFixed(1)}%"></i></div>`:''}<dl>${e.st.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${e.note?`<p>${esc(e.note)}</p>`:''}</div></article>`).join('')}</div>`;
    card.querySelectorAll('canvas').forEach(cv=>picture(cv,L[+cv.dataset.e]));
    card.querySelectorAll('[data-i]').forEach(q=>q.onclick=()=>{tab=+q.dataset.i;A.sfx('click');show();card.scrollTop=0;card.querySelector(`[data-i="${tab}"]`).focus()})}
  $('bkx').onclick=close}
A.openStatBook=(id,then)=>{if(!A.bookFor(id))return;back=document.activeElement;cur=id;tab=0;after=then||null;box.hidden=false;show();card.scrollTop=0;$('bkx').focus()};
box.addEventListener('click',e=>{if(e.target===box)close()});
// The game and the main screen don't see keys while a book is open
box.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close()}
  if(e.key==='Tab'){const f=[...card.querySelectorAll('button:not(:disabled)')],i=f.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===f.length-1){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}});

// ---------- shop: Stat books tab ----------
const tb=document.createElement('button');tb.setAttribute('role','tab');tb.dataset.t='statbooks';tb.innerHTML='&#128214; Stat books';$('tabs').appendChild(tb);
const pane=document.createElement('div');pane.className='pane';pane.dataset.p='statbooks';pane.hidden=true;document.querySelector('#shop .pane[data-p="track"]').after(pane);
function render(){if(pane.hidden)return;const L=ids();
  pane.innerHTML=`<h3>📖 Stat books</h3><p class="sub">There is a book for every game with enemies. It shows how much HP they have, how hard they hit and more. You own ${L.filter(has).length} of ${L.length}.</p><div class="stkgrid">${L.map(id=>{const b=BOOKS[id],own=has(id);return`<div class="stk s1 bookshop"><div class="bcover" style="background:${b.cover}"><span>${esc(nameOf(id))}</span></div>${own?`<button class="alt sbuy" data-read="${id}">Read</button>`:`<button class="go sbuy" data-buy="${id}" aria-label="Buy the ${esc(nameOf(id))} book for ${b.cost} gold" ${S.gold>=b.cost?'':'disabled'}>${b.cost} gold</button>`}</div>`}).join('')}</div>`;
  pane.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const id=b.dataset.buy;if(buy(id)){render();const r=pane.querySelector(`[data-read="${id}"]`);if(r)r.focus()}});
  pane.querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>A.openStatBook(b.dataset.read))}
tb.onclick=()=>{for(const b of $('tabs').children)b.setAttribute('aria-selected',String(b===tb));for(const p of document.querySelectorAll('#shop .pane'))p.hidden=p!==pane;render()};
})();
