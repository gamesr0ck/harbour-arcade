// Swarm Survivor: walk around while your weapons fire by themselves. Pick up gems, choose a power card at every level, and stay alive until the time is up.
(()=>{
const A=Arcade,W=A.W;
// Weapons at level 1. Every level adds DMGUP damage; n: how many, more: levels that add one more.
const WEAP={
 bubble:{name:'Bubble blaster',icon:'🫧',dmg:14,every:.65,n:1,more:[2,4,6,8],desc:'Shoots the nearest enemy'},
 shell:{name:'Spinning shells',icon:'🐚',dmg:9,every:.45,n:2,more:[2,3,4,5,7],r:44,desc:'Fly around you and bump enemies'},
 bolt:{name:'Lightning',icon:'⚡',dmg:26,every:1.2,n:1,more:[2,3,5,6,8],desc:'Hits enemies out of nowhere'},
 bomb:{name:'Coconut bomb',icon:'🥥',dmg:20,every:2.3,n:1,more:[4,6,8],splash:46,desc:'Explodes in a big circle'},
 frost:{name:'Frost ring',icon:'❄️',dmg:4,every:.5,r:52,grow:7,slow:.62,desc:'Hurts and slows everyone close to you'},
 star:{name:'Starfish',icon:'⭐',dmg:13,every:1.5,n:1,more:[3,5,7],desc:'Flies through enemies and comes back'}};
const PASS={
 power:{name:'Big muscles',icon:'💪',by:.15,desc:p=>`All weapons do ${Math.round(p*100)}% more damage`},
 quick:{name:'Quick hands',icon:'⏱️',by:.1,desc:p=>`Weapons fire ${Math.round(p*100)}% faster`},
 boots:{name:'Fast boots',icon:'👟',by:.1,desc:p=>`You walk ${Math.round(p*100)}% faster`},
 heart:{name:'Big heart',icon:'❤️',by:25,desc:p=>`${p} more HP, and you heal that much`},
 magnet:{name:'Magnet',icon:'🧲',by:.4,desc:p=>`Gems come to you from ${Math.round(p*100)}% farther`},
 shield:{name:'Thick coat',icon:'🧥',by:1.5,desc:p=>`Every hit hurts ${p} less`}};
const TOP=8,DMGUP=.3,WMAX=5,HERO={hp:100,sp:96,pick:44,grace:.45},NEED=l=>Math.round(3+l*2.5+l*l/20);// again: how many times you get back up. WMAX weapons at most. NEED: gems for the next level
// Enemies. from: seconds before they come. gem: what they drop.
const FOE={
 snail:{name:'Snail',icon:'🐌',hp:12,dmg:6,sp:26,r:9,from:0,gem:1},
 bat:{name:'Bat',icon:'🦇',hp:9,dmg:6,sp:54,r:8,from:25,gem:1},
 boar:{name:'Boar',icon:'🐗',hp:38,dmg:11,sp:36,r:11,from:60,gem:2},
 ghost:{name:'Ghost',icon:'👻',hp:26,dmg:10,sp:47,r:9,from:100,gem:2},
 zombie:{name:'Zombie',icon:'🧟',hp:85,dmg:15,sp:29,r:12,from:140,gem:4},
 scorpion:{name:'Scorpion',icon:'🦂',hp:60,dmg:16,sp:46,r:10,from:205,gem:4},
 ogre:{name:'Ogre',icon:'👹',hp:150,dmg:20,sp:30,r:14,from:285,gem:7},
 dragon:{name:'Dragon',icon:'🐲',hp:190,dmg:24,sp:38,r:14,from:370,gem:9},
 boss:{name:'Giant crab',icon:'🦀',hp:480,dmg:24,sp:39,r:24,gem:25,boss:1},
 last:{name:'Swarm Queen',icon:'🐙',hp:1500,dmg:30,sp:44,r:30,gem:50,boss:1}};
const MAPS=[{name:'Meadow',icon:'🌼',mul:1,land:['#8fc46a','#84b85f'],deco:'🌼🌿🍄'},{name:'Beach',icon:'🏖️',mul:1.1,land:['#ecd49a','#e2c888'],deco:'🐚🌴🪨'},{name:'Snow',icon:'⛄',mul:1.2,land:['#e4eef4','#d6e4ee'],deco:'🌲⛄🪨'},{name:'Haunted Woods',icon:'🎃',mul:1.28,land:['#4a5a58','#42504e'],deco:'🎃🪦🌲'},{name:'Volcano',icon:'🌋',mul:1.36,land:['#5a4448','#503a3e'],deco:'🔥🪨🦴'},{name:'Desert',icon:'🏜️',mul:1.44,land:['#e4b878','#daac6a'],deco:'🌵🪨🦴'},{name:'Candy Land',icon:'🍭',mul:1.52,land:['#f4bcd4','#ecaeca'],deco:'🍭🍬🧁'},{name:'Space',icon:'🌌',mul:1.6,land:['#2e2a54','#27244a'],deco:'🪐⭐🪨'}];
const HARD=[{name:'Normal',foe:1,stars:2,again:1},{name:'Easy',foe:.6,stars:1,again:2},{name:'Super hard',foe:1.4,stars:3,again:0}];
// TIME to survive. BOSSAT: seconds at which a boss comes; LASTAT: the queen. GROW: what a minute adds to enemy HP, damage and speed (late: more HP the longer it goes on). SPAWN: enemies a second at the start, and more every minute. CAP: most at once.
const TIME=480,BOSSAT=[80,160,240,310,380],LASTAT=435,GROW={hp:.35,late:.045,dmg:.1,sp:.08},SPAWN={base:1.3,up:.9},CAP=130;
const foeHp=(k,t,m)=>FOE[k].hp*m*(1+GROW.hp*t/60+GROW.late*(t/60)**2),foeDmg=(k,t,m)=>FOE[k].dmg*Math.sqrt(m)*(1+GROW.dmg*t/60),wDmg=(k,lv)=>WEAP[k].dmg*(1+DMGUP*(lv-1)),count=(k,lv)=>(WEAP[k].n||0)+(WEAP[k].more||[]).filter(n=>n<=lv).length;
A.STATS.swarm={WEAP,PASS,TOP,WMAX,HERO,NEED,FOE,MAPS,HARD,TIME,BOSSAT,LASTAT,GROW,foeHp,foeDmg,wDmg,count};
const stars=i=>(A.S.swarmMap||[])[i]|0,open=i=>i===0||stars(i-1)>0,lastOpen=()=>{let i=0;while(i<MAPS.length-1&&open(i+1))i++;return i};
A.TROPHIES.push(
 {id:'swarm1',name:'Still standing',desc:'Survive your first map in Swarm Survivor',gold:60,test:()=>stars(0)>0},
 {id:'swarm5',name:'Nothing can stop you',desc:'Survive all '+MAPS.length+' maps in Swarm Survivor',gold:220,test:()=>MAPS.every((m,i)=>stars(i)>0)},
 {id:'swarm300',name:'Swarm sweeper',desc:'Beat 300 enemies in one game of Swarm Survivor',gold:70,test:e=>e.game==='swarm'&&e.kills>=300});
let okLv=0;const TAU=Math.PI*2,cache={};
function em(c,ch,x,y,s,flip){let q=cache[ch];if(!q){q=cache[ch]=document.createElement('canvas');q.width=q.height=96;const g=q.getContext('2d');g.font='72px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,48,52)}if(flip){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(q,-s*.66,-s*.66,s*1.32,s*1.32);c.restore()}else c.drawImage(q,x-s*.66,y-s*.66,s*1.32,s*1.32)}
const bx=(c,x,y,w,h,f,r=0)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},el=(c,x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()},txt=(c,s,x,y,f,z=11,w)=>{c.font=`800 ${z}px Nunito,sans-serif`;c.fillStyle=f;c.fillText(s,x,y,w)};
A.register({
  id:'swarm',name:'Swarm Survivor',tag:'Hundreds of enemies, and your weapons fire by themselves!',
  blurb:'A giant swarm is coming from every side. Your weapons fire by themselves, so all you do is walk. Pick up gems to level up, choose power cards, and stay alive for '+TIME/60+' minutes!',
  how:['Walk with the arrows, or hold the mouse or your finger where you want to go','Your weapons fire by themselves','Pick up the gems that enemies drop. Enough gems give you a new level','Pick one of three cards at every level: a new weapon, a better one, or a power','You can have '+WMAX+' weapons, so choose ones that work well together','If you run out of HP you get one second chance (two on Easy, none on Super hard)',BOSSAT.length+' bosses come, and the Swarm Queen comes near the end'],
  pad:['left','right','up','down','jump'],jumpLabel:'OK',topdown:true,grid:true,drag:true,fmt:s=>s+' beaten',
  opts:[{key:'swarmMap',get label(){const i=A.opt('swarmMap');if(MAPS[i]&&open(i)){okLv=i;return'Map'}A.S.opt.swarmMap=open(okLv)?okLv:lastOpen();return MAPS[i]?`🔒 Survive the ${MAPS[i-1].name} to open ${MAPS[i].name}`:'Map'},get items(){return MAPS.map((m,i)=>open(i)?`${m.icon} ${i+1}. ${m.name}${stars(i)?' '+'⭐'.repeat(stars(i)):''}`:`🔒 ${i+1}. ${m.name}`)}},{key:'swarmHard',label:'Difficulty',items:HARD.map(h=>h.name)},{key:'swarmGun',label:'First weapon',items:Object.values(WEAP).map(w=>w.icon+' '+w.name)}],
  thumb(c,w,h){c.fillStyle='#8fc46a';c.fillRect(0,0,w,h);for(const [i,x,y]of[['🐌',16,16],['🦇',w-20,18],['🐗',20,h-16],['👻',w-18,h-18],['🦇',w/2+6,12]])em(c,i,x,y,18);el(c,w/2,h/2+4,24,24,'#9fe4ff50');c.save();c.translate(w/2,h/2+16);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const mi=MAPS[A.opt('swarmMap')]&&open(A.opt('swarmMap'))?A.opt('swarmMap'):lastOpen(),M=MAPS[mi],H=HARD[A.opt('swarmHard')]||HARD[0],mul=M.mul*H.foe,deco=[...M.deco];
    const me={again:H.again,x:0,y:0,hp:HERO.hp,max:HERO.hp,face:1,safe:1,w:0};let t=0,foes=[],shots=[],gems=[],parts=[],pops=[],rings=[],prev={},spawnT=1,kills=0,xp=0,lv=1,cards=null,cc=1,done=false,spin=0,bosses=[...BOSSAT],last=false,held=false,due=0;
    const weap={[Object.keys(WEAP)[A.opt('swarmGun')]||'bubble']:1},pass={},cds={},P=k=>(pass[k]||0)*PASS[k].by,view=()=>env.viewH,CX=W/2,CY=()=>view()/2+8;
    function add(k,near){const a=Math.random()*TAU,R=Math.hypot(W,view())/2+24,d=FOE[k],hp=foeHp(k,t,mul);foes.push({k,d,x:me.x+Math.cos(a)*R,y:me.y+Math.sin(a)*R,hp,max:hp,dmg:foeDmg(k,t,mul),hit:0,slow:0,sc:0,w:Math.random()*6});if(d.boss){pops.push({x:CX,y:CY()-70,t:0,txt:d.name+'!',big:1,fix:1});A.sfx&&A.sfx('boom')}}
    function hurt(f,n,kx,ky){if(f.hp<=0)return;f.hp-=n;f.hit=.1;if(kx!=null&&!f.d.boss){f.x+=kx*4;f.y+=ky*4}if(f.hp<=0){kills++;gems.push({x:f.x,y:f.y,n:f.d.gem});if(parts.length<120)A.puff(parts,f.x,f.y,f.d.boss?30:4,'#fff',f.d.boss?200:80);if(Math.random()<.012||f.d.boss)gems.push({x:f.x+8,y:f.y,heal:1});if(f.k==='last')win()}}
    const near=(x,y,r,n)=>{const l=[];for(const f of foes){if(f.hp<=0)continue;const d=Math.hypot(f.x-x,f.y-y);if(d<r)l.push([d,f])}return l.sort((a,b)=>a[0]-b[0]).slice(0,n).map(q=>q[1])};
    function fire(k,l){const w=WEAP[k],dm=wDmg(k,l)*(1+P('power')),n=count(k,l);
      if(k==='bubble')for(const f of near(me.x,me.y,230,n)){const a=Math.atan2(f.y-me.y,f.x-me.x);shots.push({k,x:me.x,y:me.y-8,vx:Math.cos(a)*270,vy:Math.sin(a)*270,dm,life:1,hits:new Set(),left:1})}
      else if(k==='bolt'){const c=near(me.x,me.y,210,40);for(let i=0;i<n&&c.length;i++){const f=c.splice(Math.floor(Math.random()*c.length),1)[0];rings.push({x:f.x,y:f.y,t:0,k});hurt(f,dm)}}
      else if(k==='bomb')for(const f of near(me.x,me.y,190,12).filter((f,i)=>i%5===2||i===0).slice(0,n))shots.push({k,x:me.x,y:me.y,sx:me.x,sy:me.y,tx:f.x,ty:f.y,life:.55,dm});
      else if(k==='star')for(let i=0;i<n;i++){const f=near(me.x,me.y,240,1)[0],a=(f?Math.atan2(f.y-me.y,f.x-me.x):Math.random()*TAU)+(i-(n-1)/2)*.6;shots.push({k,x:me.x,y:me.y,a,life:1.5,dm,hits:new Set(),t:0})}
      else if(k==='frost'){const r=w.r+w.grow*(l-1);for(const f of near(me.x,me.y,r+6,200)){hurt(f,dm);f.slow=.6}}}
    function deal(){const l=[];for(const k in WEAP)if(weap[k]?weap[k]<TOP:Object.keys(weap).length<WMAX)l.push({w:k},...(weap[k]?[{w:k}]:[]));for(const k in PASS)if((pass[k]||0)<TOP)l.push({p:k});cards=[];while(cards.length<3&&l.length){const c=l.splice(Math.floor(Math.random()*l.length),1)[0];if(!cards.some(q=>q.w===c.w&&q.p===c.p))cards.push(c)}if(!cards.length){cards=null;me.hp=Math.min(me.max,me.hp+20)}cc=Math.min(1,cards?cards.length-1:0)}
    function take(i){const c=cards&&cards[i];if(!c)return;if(c.w)weap[c.w]=(weap[c.w]||0)+1;else{pass[c.p]=(pass[c.p]||0)+1;if(c.p==='heart'){me.max+=PASS.heart.by;me.hp+=PASS.heart.by}}cards=null;me.safe=.6;A.sfx&&A.sfx('coin');if(--due>0)deal()}
    const info=c=>{if(c.p){const p=PASS[c.p];return{icon:p.icon,name:p.name,tag:`level ${(pass[c.p]||0)+1}`,desc:p.desc(p.by)}}const w=WEAP[c.w],l=weap[c.w]||0;return{icon:w.icon,name:w.name,tag:l?'level '+(l+1):'NEW!',desc:l?`${Math.round(DMGUP*100)}% more damage`+(w.more&&w.more.includes(l+1)?', and one more of them':w.grow?', and it gets bigger':''):w.desc}};
    const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),cardY=()=>Math.max(40,view()/2-78);
    function win(){if(done)return;done=true;const S=A.S.swarmMap=A.S.swarmMap||[],was=mi+1<MAPS.length&&open(mi+1),out=['Stars: '+'⭐'.repeat(H.stars)];for(let i=0;i<=mi;i++)S[i]=stars(i);S[mi]=Math.max(S[mi],H.stars);if(mi+1<MAPS.length&&!was){A.S.opt=A.S.opt||{};A.S.opt.swarmMap=mi+1;out.push(`New map: ${MAPS[mi+1].name}!`)}A.save();env.finish({place:1,score:kills,kills,cleared:true,big:'You survived!',title:`The ${M.name} is safe!`,lines:[...out,`You beat ${kills} enemies and got to level ${lv}`],gold:Math.round((34+mi*14)*(H.foe>1?1.4:H.foe<1?.7:1)),delay:1500})}
    function lose(){done=true;me.hp=0;A.puff(parts,me.x,me.y,30,'#e8503c',180);env.finish({place:0,score:kills,kills,cleared:false,big:clock(t),title:'The swarm got you!',lines:[`You lasted ${clock(t)} of ${clock(TIME)}`,`You beat ${kills} enemies and got to level ${lv}`],gold:Math.round(t/12+kills/25)+2,delay:1400})}
    function sim(dt,k){t+=dt;me.safe=Math.max(0,me.safe-dt);let dx=(k.right?1:0)-(k.left?1:0),dy=(k.down?1:0)-(k.up?1:0);if(held&&env.ptr.down){const x=env.ptr.x-CX,y=env.ptr.y-CY(),d=Math.hypot(x,y);if(d>10){dx=x/d;dy=y/d}}const d=Math.hypot(dx,dy);if(d){const s=HERO.sp*(1+P('boots'));me.x+=dx/d*s*dt;me.y+=dy/d*s*dt;me.w+=dt*10;if(dx)me.face=dx>0?1:-1}
      if(bosses.length&&t>=bosses[0]){bosses.shift();add('boss')}if(!last&&t>=LASTAT){last=true;add('last')}
      spawnT-=dt*(SPAWN.base+SPAWN.up*t/60);while(spawnT<=0){spawnT+=1;if(foes.length<CAP){const l=Object.keys(FOE).filter(k=>!FOE[k].boss&&FOE[k].from<=t);add(l[Math.max(0,l.length-1-Math.floor(Math.random()*Math.random()*l.length*1.4))]||l[0])}}
      for(const w in weap)if(w!=='shell'){cds[w]=(cds[w]==null?.3:cds[w])-dt*(1+P('quick'));if(cds[w]<=0){cds[w]=WEAP[w].every;fire(w,weap[w])}}
      if(weap.shell){const n=count('shell',weap.shell),r=WEAP.shell.r+weap.shell*3,dm=wDmg('shell',weap.shell)*(1+P('power'));spin+=dt*3.1*(1+P('quick'));for(let i=0;i<n;i++){const a=spin+i*TAU/n,x=me.x+Math.cos(a)*r,y=me.y+Math.sin(a)*r;for(const f of foes)if(f.sc<=0&&f.hp>0&&Math.hypot(f.x-x,f.y-y)<f.d.r+9){f.sc=WEAP.shell.every;hurt(f,dm,Math.cos(a),Math.sin(a))}}}
      for(const s of shots){s.life-=dt;if(s.k==='bubble'){s.x+=s.vx*dt;s.y+=s.vy*dt;for(const f of foes)if(f.hp>0&&Math.hypot(f.x-s.x,f.y-s.y)<f.d.r+6){hurt(f,s.dm,s.vx/270,s.vy/270);s.life=0;break}}else if(s.k==='star'){s.t+=dt;const r=Math.sin(Math.min(1,s.t/1.5)*Math.PI)*125;s.x=me.x+Math.cos(s.a)*r;s.y=me.y+Math.sin(s.a)*r;if(s.t>.75&&!s.back){s.back=1;s.hits.clear()}for(const f of foes)if(f.hp>0&&!s.hits.has(f)&&Math.hypot(f.x-s.x,f.y-s.y)<f.d.r+11){s.hits.add(f);hurt(f,s.dm)}}
        else{const q=1-s.life/.55;s.x=s.sx+(s.tx-s.sx)*q;s.y=s.sy+(s.ty-s.sy)*q;if(s.life<=0){const r=WEAP.bomb.splash+weap.bomb*4;rings.push({x:s.tx,y:s.ty,t:0,k:'bomb',r});for(const f of near(s.tx,s.ty,r,200))hurt(f,s.dm);A.sfx&&A.sfx('stomp')}}}shots=shots.filter(s=>s.life>0);
      let worst=0;for(const f of foes){if(f.hp<=0)continue;f.hit=Math.max(0,f.hit-dt);f.sc-=dt;f.slow=Math.max(0,f.slow-dt);f.w+=dt*7;const x=me.x-f.x,y=me.y-f.y,d=Math.hypot(x,y)||1,s=f.d.sp*(1+GROW.sp*t/60)*(f.slow>0?WEAP.frost.slow+(f.d.boss?.2:0):1);if(d>6){f.x+=x/d*s*dt;f.y+=y/d*s*dt}if(d<f.d.r+8)worst=Math.max(worst,f.dmg);if(d>420&&!f.d.boss){f.x=me.x+x*.9;f.y=me.y+y*.9}}
      for(let i=0;i<foes.length;i++)for(let j=i+1;j<foes.length;j++){const a=foes[i],b=foes[j],x=b.x-a.x;if(x>24||x<-24)continue;const y=b.y-a.y,m=(a.d.r+b.d.r)*.8;if(y>m||y<-m)continue;const d=Math.hypot(x,y)||1;if(d<m){const p=(m-d)*.2;a.x-=x/d*p;a.y-=y/d*p;b.x+=x/d*p;b.y+=y/d*p}}
      if(worst&&me.safe<=0){me.hp-=Math.max(1,worst-P('shield'));me.safe=HERO.grace;A.sfx&&A.sfx('hit');A.puff(parts,me.x,me.y-8,5,'#e8503c',90)}
      foes=foes.filter(f=>f.hp>0);const pr=HERO.pick*(1+P('magnet'));for(const g of gems){const x=me.x-g.x,y=me.y-g.y,d=Math.hypot(x,y)||1;if(d<pr||g.on){g.on=1;const s=Math.min(d,(220+(g.v=(g.v||0)+500*dt))*dt);g.x+=x/d*s;g.y+=y/d*s}if(d<14){g.dead=1;if(g.heal){me.hp=Math.min(me.max,me.hp+me.max*.25);pops.push({x:me.x,y:me.y-30,t:0,txt:'Yum!'})}else{xp+=g.n;while(xp>=NEED(lv)){xp-=NEED(lv);lv++;due++}}}}gems=gems.filter(g=>!g.dead);if(gems.length>160)gems.splice(0,gems.length-160);
      if(me.hp<=0){if(me.again>0){me.again--;me.hp=me.max;me.safe=3;for(const f of foes){const x=f.x-me.x,y=f.y-me.y,d=Math.hypot(x,y)||1;if(d<150){f.x=me.x+x/d*(150+d*.5);f.y=me.y+y/d*(150+d*.5)}}A.puff(parts,me.x,me.y,40,'#ffe48a',220);pops.push({x:CX,y:CY()-70,t:0,txt:'Second chance!',big:1,fix:1});A.sfx&&A.sfx('record')}else{lose();return}}if(t>=TIME){win();return}if(due>0&&!cards){deal();A.sfx&&A.sfx('record');if(!cards)due=0}}
    return{
      get dbg(){return{me,weap,pass,get foes(){return foes},get gems(){return gems},get cards(){return cards},get t(){return t},set t(v){t=v},get lv(){return lv},get kills(){return kills},get done(){return done},take,add,win,cardY,get due(){return due},set due(v){due=v}}},
      update(dt){if(done){env.taps.length=0;env.pressed()}else if(cards){const k=env.keys,e=n=>k[n]&&!prev[n],n=cards.length;if(e('left'))cc=(cc+n-1)%n;if(e('right'))cc=(cc+1)%n;const ok=env.pressed();prev={...k};held=false;for(const q of env.taps.splice(0))if(q.x!=null&&cards&&q.y>cardY()+20&&q.y<cardY()+156)take(Math.floor((q.x-8)/((W-16)/3)));if(ok&&cards)take(cc)}
        else{env.pressed();for(const q of env.taps.splice(0))held=true;if(!env.ptr.down)held=false;prev={...env.keys};sim(dt,env.keys)}
        parts=A.stepParts(parts,dt,0);rings=rings.filter(r=>(r.t+=dt)<.3);pops=pops.filter(p=>(p.t+=dt)<(p.big?1.6:.8))},
      hud(){return[['left',clock(Math.max(0,TIME-t))],['beaten',kills],['level',lv],...(H.again?[['chances',me.again]]:[])]},
      draw(ctx,vh){ctx.textAlign='center';const cy=CY(),ox=CX-me.x,oy=cy-me.y;ctx.fillStyle=M.land[0];ctx.fillRect(0,0,W,vh);ctx.fillStyle=M.land[1];const gx=((ox%96)+96)%96,gy=((oy%96)+96)%96;for(let y=gy-96;y<vh;y+=96)for(let x=gx-96;x<W;x+=96){ctx.fillRect(x,y,48,48);ctx.fillRect(x+48,y+48,48,48)}
        const q=130,ax=Math.floor((me.x-CX)/q)-1,ay=Math.floor((me.y-cy)/q)-1;for(let i=ax;i<ax+5;i++)for(let j=ay;j<ay+7;j++){const h=Math.abs((i*73856093)^(j*19349663))%997;if(h%5<2)em(ctx,deco[h%deco.length],i*q+h%90+ox,j*q+h%77+oy,16+h%8)}
        ctx.save();ctx.translate(ox,oy);
        if(weap.frost){const r=WEAP.frost.r+WEAP.frost.grow*(weap.frost-1);el(ctx,me.x,me.y,r,r,'#9fe4ff38');ctx.strokeStyle='#dff6ff90';ctx.lineWidth=2;ctx.beginPath();ctx.arc(me.x,me.y,r,0,TAU);ctx.stroke()}
        for(const g of gems){if(g.heal)em(ctx,'🍎',g.x,g.y,15);else{const s=g.n>20?8:g.n>2?6:4.4;ctx.fillStyle=g.n>20?'#ffd34a':g.n>2?'#ff8ac0':g.n>1?'#6ff0a0':'#5fc0ff';ctx.beginPath();ctx.moveTo(g.x,g.y-s*1.2);ctx.lineTo(g.x+s*.8,g.y);ctx.lineTo(g.x,g.y+s*1.2);ctx.lineTo(g.x-s*.8,g.y);ctx.fill()}}
        const hero=()=>{ctx.save();ctx.translate(me.x,me.y+12);ctx.globalAlpha=me.safe>0&&t>1&&!done?.55+.45*Math.sin(t*40):1;ctx.scale(.85,.85);A.drawAvatar(ctx,env.look,me.face,0);ctx.restore()};let drawn=false;for(const f of foes.sort((a,b)=>a.y-b.y)){if(!drawn&&f.y>me.y){hero();drawn=true}const s=f.d.r*2.3;if(f.slow>0)el(ctx,f.x,f.y+s*.3,f.d.r,f.d.r*.4,'#9fe4ff80');em(ctx,f.d.icon,f.x+(f.hit>0?Math.sin(t*90)*2:0),f.y-Math.abs(Math.sin(f.w))*2,s,me.x>f.x);if(f.d.boss){bx(ctx,f.x-26,f.y-s*.7,52,5,'#0e2f3aaa',2);bx(ctx,f.x-26,f.y-s*.7,52*Math.max(0,f.hp/f.max),5,'#e8503c',2)}}if(!drawn)hero();
        if(weap.shell){const n=count('shell',weap.shell),r=WEAP.shell.r+weap.shell*3;for(let i=0;i<n;i++){const a=spin+i*TAU/n;em(ctx,'🐚',me.x+Math.cos(a)*r,me.y+Math.sin(a)*r,17)}}
        for(const s of shots){if(s.k==='bubble'){el(ctx,s.x,s.y,6,6,'#bfefffcc');el(ctx,s.x-2,s.y-2,1.8,1.8,'#fff')}else if(s.k==='star'){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(t*12);em(ctx,'⭐',0,0,20);ctx.restore()}else em(ctx,'🥥',s.x,s.y-Math.sin((1-s.life/.55)*Math.PI)*34,16)}
        for(const r of rings){ctx.globalAlpha=1-r.t/.3;if(r.k==='bolt'){ctx.strokeStyle='#fff6a0';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(r.x+6,r.y-120);ctx.lineTo(r.x-7,r.y-62);ctx.lineTo(r.x+6,r.y-50);ctx.lineTo(r.x,r.y);ctx.stroke()}else el(ctx,r.x,r.y,r.r*(.5+r.t*1.7),r.r*(.5+r.t*1.7),'#ffb03a90');ctx.globalAlpha=1}
        A.drawParts(ctx,parts);ctx.textAlign='center';for(const p of pops)if(!p.fix)txt(ctx,p.txt,p.x,p.y-p.t*20,'#fff',13);ctx.restore();
        bx(ctx,8,7,W-16,9,'#0e2f3acc',4);bx(ctx,9,8,(W-18)*Math.min(1,xp/NEED(lv)),7,'#5fc0ff',3);bx(ctx,CX-21,cy+18,42,6,'#0e2f3acc',3);bx(ctx,CX-20,cy+19,40*Math.max(0,me.hp/me.max),4,me.hp<me.max*.35?'#e8503c':'#4fc870',2);
        let x=18;for(const k in weap){em(ctx,WEAP[k].icon,x,30,16);txt(ctx,weap[k],x+9,38,'#fff',9);x+=26}for(const k in pass){em(ctx,PASS[k].icon,x,30,12);txt(ctx,pass[k],x+7,37,'#fff',8);x+=19}
        for(const p of pops)if(p.fix){ctx.globalAlpha=Math.max(0,1-p.t/1.6);ctx.font='400 30px "Lilita One",sans-serif';ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y);ctx.fillStyle='#ff9a8a';ctx.fillText(p.txt,p.x,p.y);ctx.globalAlpha=1}
        if(cards){const y=cardY(),w=(W-16)/3;ctx.fillStyle='#0b2530c0';ctx.fillRect(0,0,W,vh);ctx.font='400 21px "Lilita One",sans-serif';ctx.fillStyle='#ffe48a';ctx.fillText('Level '+lv+'! Pick a card',CX,y+8);cards.forEach((c,i)=>{const q=info(c),x=8+i*w;bx(ctx,x+4,y+20,w-8,136,i===cc?'#fff3dc':'#e4d6bc',10);if(i===cc){ctx.strokeStyle='#ffb03a';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x+4,y+20,w-8,136,10);ctx.stroke()}em(ctx,q.icon,x+w/2,y+44,28);txt(ctx,q.name,x+w/2,y+74,'#14303a',12,w-16);txt(ctx,q.tag,x+w/2,y+88,q.tag==='NEW!'?'#d8433c':'#2f8a5a',10);let l='',yy=y+104;for(const s of[...q.desc.split(' '),null]){if(s==null||(l+' '+s).length>17){txt(ctx,l,x+w/2,yy,'#4a5a60',10,w-14);yy+=12;l=s}else l=l?l+' '+s:s}})}}
    }}
});
})();
