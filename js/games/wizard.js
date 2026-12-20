// Wizard Isles: an original math-wizard adventure. Walk a big world, bump into wild monsters and win battles by
// answering questions to cast spells. Level up to learn new spells, make monsters join your team, and beat
// the 4 island guardians to open the gates. Progress is saved in S.wiz.
(()=>{
const A=Arcade,W=A.W,T=32,ZW=26,ROWS=18,COLS=ZW*4;
const EL={fire:{n:'Fire',c:'#ff6a1f',beats:'ice',i:'🔥'},ice:{n:'Ice',c:'#7fd3ff',beats:'storm',i:'❄️'},storm:{n:'Storm',c:'#b48cff',beats:'water',i:'⚡'},water:{n:'Water',c:'#3f9ad8',beats:'fire',i:'💧'}};
const ELS=['fire','ice','storm','water'];
const beater=e=>ELS.find(x=>EL[x].beats===e);
const ZONES=[
  {name:'Willow Glade',g1:'#8fce7a',g2:'#7cbf68',tree:'#3f8f4a',els:['water','storm'],lv:[1,3],boss:{name:'Old Tidebeard',el:'water',lv:4,kind:'crab'}},
  {name:'Frostfang Hills',g1:'#e6f2fb',g2:'#d4e6f4',tree:'#5f8fa8',els:['ice'],lv:[4,6],boss:{name:'Queen Frostfang',el:'ice',lv:7,kind:'wolf'}},
  {name:'Ember Isle',g1:'#d99a6c',g2:'#c98a5c',tree:'#6a3a2a',els:['fire'],lv:[7,9],boss:{name:'Magmaw',el:'fire',lv:10,kind:'mole'}},
  {name:'Thunder Peak',g1:'#9aa0c8',g2:'#8a90b8',tree:'#4a4a7a',els:['storm','water'],lv:[10,12],boss:{name:'Stormcrown',el:'storm',lv:13,kind:'bird'}}];
const KINDS={water:[['Puddlepup','pup'],['Bubblefin','fish'],['Tidecrab','crab']],ice:[['Frostbun','bun'],['Icicle Imp','imp'],['Snowgrub','grub']],fire:[['Embertail','pup'],['Cinderbat','bat'],['Magma Mole','mole']],storm:[['Zapling','imp'],['Cloudpuff','bun'],['Thunderhog','grub']]};
// fixed world map
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const MAP=[];for(let r=0;r<ROWS;r++){MAP.push([]);for(let c=0;c<COLS;c++)MAP[r].push(0)}
for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const edge=r===0||r===ROWS-1||c===0||c===COLS-1,z=c/ZW|0,lc=c%ZW;
  if(edge){MAP[r][c]=1;continue}
  if(lc===ZW-1&&z<3){MAP[r][c]=(r===8||r===9)?3:1;continue}
  const town=z===0&&lc<9&&r>4&&r<13,path=r===8||r===9;
  if(!town&&!path&&rnd()<.13)MAP[r][c]=1}
for(let z=0;z<4;z++)for(let k=0;k<2;k++){const cx=z*ZW+5+Math.floor(rnd()*15),cy=2+Math.floor(rnd()*4)+(k?9:0);if(z===0&&cx<10)continue;for(let r=cy;r<cy+2;r++)for(let c=cx;c<cx+3;c++)if(MAP[r]&&MAP[r][c]===0)MAP[r][c]=2}
const FOUNT={x:5*T,y:7*T},HOME={x:2*T,y:10*T};
A.TROPHIES.push({id:'wizard',name:'Grand wizard',desc:'Beat all 4 guardians in Wizard Isles',gold:200,test:e=>e.game==='wizard'&&e.cleared});
const drawMon=(ctx,kind,el,r,t,face=-1)=>{const c=EL[el].c,dk=A.shade(c,-.3),lt=A.shade(c,.35);ctx.save();ctx.scale(face,1);
  ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(0,r*.85,r*.9,r*.25,0,0,7);ctx.fill();
  const b=Math.sin(t*4)*r*.05;
  if(kind==='bat'||kind==='bird'){const f=Math.sin(t*10)*r*.5;ctx.fillStyle=dk;for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*r*.3,-r*.1+b);ctx.lineTo(s*r*1.3,-r*.5-f+b);ctx.lineTo(s*r*.9,r*.2+b);ctx.fill()}}
  ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(0,b,r,r*.82,0,0,7);ctx.fill();ctx.fillStyle=lt;ctx.beginPath();ctx.ellipse(-r*.35,-r*.35+b,r*.32,r*.2,-.4,0,7);ctx.fill();
  ctx.fillStyle=dk;
  if(kind==='pup'||kind==='wolf'){for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*r*.25,-r*.6+b);ctx.lineTo(s*r*.6,-r*1.15+b);ctx.lineTo(s*r*.75,-r*.45+b);ctx.fill()}}
  if(kind==='bun'){for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(s*r*.35,-r*1.05+b,r*.18,r*.45,s*.2,0,7);ctx.fill()}}
  if(kind==='imp'){for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*r*.2,-r*.7+b);ctx.lineTo(s*r*.45,-r*1.2+b);ctx.lineTo(s*r*.55,-r*.6+b);ctx.fill()}}
  if(kind==='crab'){for(const s of[-1,1]){ctx.beginPath();ctx.arc(s*r*1.1,-r*.2+b,r*.32,0,7);ctx.fill()}}
  if(kind==='mole'||kind==='grub'){ctx.fillStyle=lt;ctx.beginPath();ctx.ellipse(r*.55,r*.15+b,r*.28,r*.2,0,0,7);ctx.fill()}
  if(kind==='fish'){ctx.beginPath();ctx.moveTo(-r*.8,b);ctx.lineTo(-r*1.4,-r*.5+b);ctx.lineTo(-r*1.4,r*.5+b);ctx.fill()}
  if(kind==='wolf'||kind==='bird'||kind==='crab'&&r>30||kind==='mole'&&r>30){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.moveTo(-r*.4,-r*.72+b);ctx.lineTo(-r*.3,-r*1.05+b);ctx.lineTo(0,-r*.82+b);ctx.lineTo(r*.3,-r*1.05+b);ctx.lineTo(r*.4,-r*.72+b);ctx.fill()}
  if(el==='fire'){ctx.fillStyle='#ffd27a';ctx.beginPath();ctx.moveTo(-r*.2,-r*.7+b);ctx.quadraticCurveTo(0,-r*1.3-Math.sin(t*9)*r*.15+b,r*.2,-r*.7+b);ctx.fill()}
  if(el==='ice'){ctx.fillStyle='#fff';for(const x of[-.4,0,.4]){ctx.beginPath();ctx.moveTo(r*(x-.12),-r*.72+b);ctx.lineTo(r*x,-r*1.0+b);ctx.lineTo(r*(x+.12),-r*.72+b);ctx.fill()}}
  if(el==='storm'&&Math.sin(t*6)>.6){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(r*.9,-r*.8);ctx.lineTo(r*1.1,-r*.4);ctx.lineTo(r*.95,-r*.4);ctx.lineTo(r*1.2,0);ctx.stroke()}
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(r*.05,-r*.12+b,r*.2,0,7);ctx.arc(r*.5,-r*.12+b,r*.2,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(r*.12,-r*.1+b,r*.09,0,7);ctx.arc(r*.57,-r*.1+b,r*.09,0,7);ctx.fill();
  ctx.strokeStyle='#14303a';ctx.lineWidth=Math.max(1,r*.06);ctx.beginPath();ctx.arc(r*.3,r*.15+b,r*.15,.2,Math.PI-.2);ctx.stroke();ctx.restore()};
A.register({
  id:'wizard',name:'Wizard Isles',tag:'Explore, battle monsters with math spells and build a monster team!',
  blurb:'Pick your wizard school and explore 4 islands. Walk into a wild monster to start a battle: pick a spell, then answer a question to cast it. Right answers make your spells hit! Level up to learn new spells, make monsters join your team, and beat the 4 guardians to open the gates. Your progress is saved.',
  how:['Walk with the arrows (you only move while you hold them)','Walk into a monster to battle it','In a battle: pick a spell, then answer the question','Fire beats Ice, Ice beats Storm, Storm beats Water, Water beats Fire','The fountain heals you and saves; the door of your house takes you home'],
  pad:['left','up','down','right'],topdown:true,grid:true,fmt:s=>'wizard level '+s,
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts(),{key:'wizSave',label:'Adventure',items:['Continue','New wizard']},{key:'wizSchool',label:'School (new wizard)',items:['🔥 Fire','❄️ Ice','⚡ Storm','💧 Water']}],
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a2a6a');g.addColorStop(1,'#8fce7a');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.save();c.translate(32,h-14);A.drawAvatar(c,{...A.S.look,hat:'wizard',pet:'none'},1,0,false);c.restore();c.save();c.translate(w-34,h-26);drawMon(c,'pup','fire',16,0);c.restore();
    c.fillStyle='#b48cff';c.shadowColor='#fff';c.shadowBlur=8;c.beginPath();c.arc(w/2,h/2,7,0,7);c.fill();c.shadowBlur=0},
  create(env){
    const S=A.S,qlv=A.opt('quizLv');
    if(A.opt('wizSave')===1||!S.wiz||S.wiz.v!==1)S.wiz={v:1,lv:1,xp:0,school:ELS[A.opt('wizSchool')],team:[],bosses:0,hp:0,seen:0};
    const Z=S.wiz;
    const maxHp=()=>70+Z.lv*12;if(!Z.hp||Z.hp>maxHp())Z.hp=maxHp();
    const me={x:FOUNT.x+T*1.5,y:FOUNT.y+T*1.5,face:1};
    let state='world',t=0,inv=1.2,banner={txt:ZONES[0].name,t:2.5},zoneAt=0,gold=0,wins=0,parts=[],anim=[],prev={},rects=null,log=[],B=null,Q=null,fb=null,ask=null,timers=[],done=false,learned=[];
    const say=s=>{log.unshift(s);log=log.slice(0,3)};
    const solid=(x,y)=>{const c=Math.floor(x/T),r=Math.floor(y/T);if(r<0||r>=ROWS||c<0||c>=COLS)return true;const v=MAP[r][c];if(v===3)return Z.bosses<=Math.floor(c/ZW);return v===1||v===2};
    const free=(x,y)=>!solid(x-7,y-7)&&!solid(x+7,y-7)&&!solid(x-7,y+7)&&!solid(x+7,y+7);
    // monsters
    const mons=[];const spawn=z=>{const Zn=ZONES[z];for(let k=0;k<40;k++){const c=z*ZW+2+Math.floor(Math.random()*(ZW-4)),r=1+Math.floor(Math.random()*(ROWS-2));const x=c*T+T/2,y=r*T+T/2;
        if(!free(x,y)||(z===0&&c<10))continue;if(Math.hypot(x-me.x,y-me.y)<T*5)continue;const el=Zn.els[Math.random()*Zn.els.length|0],[name,kind]=KINDS[el][Math.random()*3|0];
        mons.push({x,y,z,el,name,kind,lv:Zn.lv[0]+Math.floor(Math.random()*(Zn.lv[1]-Zn.lv[0]+1)),vx:0,vy:0,wt:0});return}};
    for(let z=0;z<4;z++)for(let i=0;i<7;i++)spawn(z);
    const bosses=ZONES.map((Zn,z)=>({...Zn.boss,x:(z*ZW+ZW-3)*T+T/2,y:9*T,z,boss:1}));
    // spells
    const spells=()=>{const s=Z.school,w2=beater(beater(s));return[
      Z.lv>=8?{n:EL[s].i+' '+EL[s].n+' storm',el:s,p:1.7}:{n:EL[s].i+' '+EL[s].n+' bolt',el:s,p:1.15},
      Z.lv>=5?{n:EL[w2].i+' '+EL[w2].n+' bolt',el:w2,p:1}:{n:'✨ Arcane spark',el:null,p:.85},
      {n:Z.lv>=3?'💖 Healing rain':'💖 Small heal',heal:1},
      B&&B.boss?{n:'🛡️ Shield',shield:1}:{n:'🏃 Run away',run:1}]};
    const buddies=()=>{const out=[];const pet=S.look.pet;if(pet&&pet!=='none'){const pl=A.petLv(pet);out.push({pet,name:A.petName(pet),atk:3+pl*1.5,el:null})}
      for(const m of Z.team.slice(0,2))out.push({mon:m,name:m.name,atk:3+m.lv*1.5,el:m.el});return out};
    function startBattle(m){state='battle';const boss=!!m.boss,hpM=boss?3.4:1;
      B={m,boss,name:m.name,el:m.el,kind:m.kind,lv:m.lv,hp:Math.round((22+m.lv*9)*hpM),atk:(4+m.lv*1.7)*(boss?1.3:1),phase:'intro',pt:1.2,shield:0,shake:0,team:buddies()};B.max=B.hp;
      log=[];say(boss?`The guardian ${m.name} blocks the gate!`:`A wild ${m.name} (Lv ${m.lv}) appears!`);A.sfx('go');for(const k of A.QUIZ_KEYS)env.hit&&env.hit(k);env.taps.length=0}
    const later=(f,d)=>timers.push({f,d});
    const fx=(x,y,col,txt)=>{A.puff(parts,x,y,12,col,140);if(txt)anim.push({x,y:y-20,txt,t:0})};
    const bpos=()=>({me:{x:W*.22,y:env.viewH*.38},foe:{x:W*.74,y:env.viewH*.28}});
    function cast(ok){const sp=B.sp,P=bpos();
      if(sp.run){if(ok){say('You got away!');later(()=>endBattle(false,true),.6)}else{say('You tripped and could not run!');later(foeTurn,.7)}return}
      if(!ok){say('The spell fizzled!');A.sfx('lose');later(teamTurn,.6);return}
      A.sfx('coin');
      if(sp.heal){const a=Math.round((Z.lv>=3?28:16)+Z.lv*4);Z.hp=Math.min(maxHp(),Z.hp+a);fx(P.me.x,P.me.y-20,'#ff8fb1','+'+a);say('You heal '+a+' HP')}
      else if(sp.shield){B.shield=2;fx(P.me.x,P.me.y-20,'#7fd3ff');say('A magic shield blocks the next hit!')}
      else{let d=Math.round((10+Z.lv*2.6)*sp.p*(.9+Math.random()*.25)),note='';if(sp.el){if(EL[sp.el].beats===B.el){d*=2;note=' Super effective!'}else if(EL[B.el].beats===sp.el){d=Math.round(d*.5);note=' Not very effective...'}}
        B.hp=Math.max(0,B.hp-d);B.shake=.4;fx(P.foe.x,P.foe.y,sp.el?EL[sp.el].c:'#ffe48a','-'+d);say(`${sp.n.replace(/^\S+ /,'')} hits for ${d}!${note}`)}
      if(B.hp<=0){later(winBattle,.6);return}later(teamTurn,.6)}
    function teamTurn(){const P=bpos();for(const b of B.team){if(B.hp<=0)break;let d=Math.round(b.atk*(.8+Math.random()*.4));if(b.el&&EL[b.el].beats===B.el)d=Math.round(d*1.5);B.hp=Math.max(0,B.hp-d);B.shake=.3;fx(P.foe.x,P.foe.y,b.el?EL[b.el].c:'#ffd34a','-'+d);say(`${b.name} attacks for ${d}!`)}
      if(B.hp<=0){later(winBattle,.6);return}later(foeTurn,B.team.length?.7:.1)}
    function foeTurn(){const P=bpos();let d=Math.round(B.atk*(.8+Math.random()*.45));if(EL[B.el].beats===Z.school)d=Math.round(d*1.2);
      if(B.boss&&Math.random()<.3){d=Math.round(d*1.5);say(`${B.name} uses a BIG attack!`)}
      if(B.shield>0){d=Math.round(d*.25);B.shield--}
      Z.hp=Math.max(0,Z.hp-d);fx(P.me.x,P.me.y-20,EL[B.el].c,'-'+d);if(!log[0]||!log[0].includes('BIG'))say(`${B.name} hits you for ${d}`);A.sfx('hit');
      if(Z.hp<=0){later(faint,.8);return}later(()=>{B.phase='menu'},.5)}
    function gainXP(x){Z.xp+=x;while(Z.xp>=30+Z.lv*25){Z.xp-=30+Z.lv*25;Z.lv++;Z.hp=maxHp();const nw=Z.lv===3?'Healing rain':Z.lv===5?EL[beater(beater(Z.school))].n+' bolt':Z.lv===8?EL[Z.school].n+' storm':'';if(nw)learned.push(nw);A.sfx('level');say(`LEVEL UP! You are wizard level ${Z.lv}!${nw?' New spell: '+nw+'!':''}`);banner={txt:'Level '+Z.lv+'!'+(nw?' New spell: '+nw:''),t:2.5}}}
    function winBattle(){wins++;const m=B.m,g=B.boss?40+m.lv*6:4+m.lv*2;gold+=g;A.sfx('win');say(`You won! +${g} gold`);gainXP(B.boss?(10+m.lv*6)*3:10+m.lv*6);
      for(const b of B.team)if(b.mon){b.mon.xp=(b.mon.xp||0)+1;if(b.mon.xp>=3+Math.floor(b.mon.lv/2)){b.mon.xp=0;b.mon.lv++;say(`${b.mon.name} grew to Lv ${b.mon.lv}!`)}}
      if(B.boss){Z.bosses=Math.max(Z.bosses,m.z+1);A.save();if(Z.bosses>=4){banner={txt:'You saved Wizard Isles!',t:4};later(()=>end(true),2.4);B.phase='won';return}banner={txt:'The gate to '+ZONES[m.z+1].name+' is open!',t:3}}
      else{mons.splice(mons.indexOf(m),1);later(()=>spawn(m.z),.1);
        if(Z.team.length<6&&Math.random()<.35){ask={q:`${m.name} wants to join your team!`,choices:['Yes, join me!','No thanks','',''],kind:'join',m};B.phase='ask';A.save();return}}
      B.phase='won';later(()=>endBattle(true),1.4);A.save()}
    function endBattle(won,ran){state='world';B=null;inv=2;if(ran){me.x-=me.face*T*.8;if(!free(me.x,me.y))me.x+=me.face*T*.8}}
    function faint(){A.sfx('lose');say('You fainted!');B.phase='faint';later(()=>{gold=Math.floor(gold/2);Z.hp=maxHp();me.x=FOUNT.x+T*1.5;me.y=FOUNT.y+T*1.5;state='world';B=null;inv=2;banner={txt:'You fainted and woke up at the fountain',t:3};A.save()},1.6)}
    function end(cleared){if(done)return;done=true;Z.hp=Math.max(1,Z.hp);A.save();
      env.finish({score:Z.lv,cleared,big:'Wizard level '+Z.lv,title:cleared?'You saved Wizard Isles!':'Home sweet home',lines:[`${wins} battle${wins===1?'':'s'} won`,`Guardians beaten: ${Z.bosses}/4`,`Monster team: ${Z.team.map(m=>m.name+' Lv'+m.lv).join(', ')||'none yet'}`,...learned.map(n=>'New spell: '+n)],gold,delay:600})}
    return{
      get dbg(){return{me,Z,get state(){return state},get B(){return B},get Q(){return Q},mons,bosses,startBattle,ask:()=>ask,
        pick:i=>{if(B&&B.phase==='menu'){B.sp=spells()[i];Q=A.quizMake(qlv);B.phase='quiz';fb=null}},answer:i=>{if(B&&B.phase==='quiz'&&!fb)fb={pick:i,ok:i===Q.correct,t:.5}},
        choose:i=>{if(ask)answerAsk(i)},spells,warp:(x,y)=>{me.x=x;me.y=y}}},
      update(dt){t+=dt;parts=A.stepParts(parts,dt,200);anim=anim.filter(a=>(a.t+=dt)<1);if(banner)banner.t-=dt;
        for(const tm of timers)tm.d-=dt;const due=timers.filter(x=>x.d<=0);timers=timers.filter(x=>x.d>0);for(const tm of due)tm.f();
        if(done){env.taps.length=0;return}
        if(state==='ask'){const i=A.quizInput(env,prev,rects);if(i>=0)answerAsk(i);return}
        if(state==='world'){const k=env.keys,sp=130;inv-=dt;let dx=(k.right?1:0)-(k.left?1:0),dy=(k.down?1:0)-(k.up?1:0);if(dx&&dy){dx*=.71;dy*=.71}if(dx)me.face=dx>0?1:-1;
          const nx=me.x+dx*sp*dt;if(free(nx,me.y))me.x=nx;const ny=me.y+dy*sp*dt;if(free(me.x,ny))me.y=ny;me.moving=!!(dx||dy);
          const z=Math.min(3,Math.floor(me.x/T/ZW));if(z!==zoneAt){zoneAt=z;banner={txt:ZONES[z].name,t:2.5}}
          for(const m of mons){if(m.z!==z&&Math.abs(m.x-me.x)>W)continue;m.wt-=dt;if(m.wt<=0){m.wt=1+Math.random()*2;const a=Math.random()*7;const go=Math.random()<.6;m.vx=go?Math.cos(a)*30:0;m.vy=go?Math.sin(a)*30:0}
            const mx=m.x+m.vx*dt,my=m.y+m.vy*dt;if(free(mx,my)&&!(m.z===0&&mx<10*T)&&Math.floor(mx/T/ZW)===m.z){m.x=mx;m.y=my}else m.wt=0}
          if(inv<=0){for(const m of mons)if(Math.hypot(m.x-me.x,m.y-me.y)<24){startBattle(m);return}
            for(const b of bosses)if(Z.bosses===b.z&&Math.hypot(b.x-me.x,b.y-me.y)<34){startBattle(b);return}}
          if(Math.hypot(FOUNT.x+T/2-me.x,FOUNT.y+T/2-me.y)<34){if(Z.hp<maxHp()){Z.hp=maxHp();fx(me.x,me.y-20,'#7fd3ff','Healed!');A.sfx('coin');A.save()}}
          if(inv<=0&&Math.hypot(HOME.x+T/2-me.x,HOME.y+T/2-me.y)<24){state='ask';ask={q:'Go home and keep your gold?',choices:['Go home','Keep exploring','',''],kind:'home'};for(const k of A.QUIZ_KEYS)env.hit&&env.hit(k);env.taps.length=0}
          env.taps.length=0;return}
        // battle
        B.shake=Math.max(0,B.shake-dt);
        if(B.phase==='intro'){B.pt-=dt;env.taps.length=0;if(B.pt<=0)B.phase='menu';return}
        if(B.phase==='menu'){const i=A.quizInput(env,prev,rects);if(i>=0){B.sp=spells()[i];Q=A.quizMake(qlv);B.phase='quiz';fb=null}return}
        if(B.phase==='quiz'){if(fb){fb.t-=dt;env.taps.length=0;if(fb.t<=0){const ok=fb.ok;fb=null;B.phase='act';cast(ok)}return}
          const i=A.quizInput(env,prev,rects);if(i>=0)fb={pick:i,ok:i===Q.correct,t:i===Q.correct?.6:1.4};return}
        if(B.phase==='ask'){const i=A.quizInput(env,prev,rects);if(i>=0)answerAsk(i);return}
        env.taps.length=0},
      hud(){return[['Lv',String(Z.lv)],['HP',Z.hp+'/'+maxHp()]]},
      draw(ctx,vh){const tt=t;
        if(state==='battle'&&B)return drawBattle(ctx,vh,tt);
        const cx=Math.max(0,Math.min(COLS*T-W,me.x-W/2)),cy=Math.max(0,Math.min(ROWS*T-vh,me.y-vh/2));ctx.save();ctx.translate(-Math.round(cx),-Math.round(cy));
        if(ROWS*T<vh){ctx.fillStyle='#1a2a3a';ctx.fillRect(cx,ROWS*T,W,vh)}
        const c0=Math.max(0,Math.floor(cx/T)),c1=Math.min(COLS-1,Math.ceil((cx+W)/T)),r0=Math.max(0,Math.floor(cy/T)),r1=Math.min(ROWS-1,Math.ceil((cy+vh)/T));
        for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const Zn=ZONES[Math.floor(c/ZW)],v=MAP[r][c],x=c*T,y=r*T;ctx.fillStyle=(r+c)%2?Zn.g1:Zn.g2;ctx.fillRect(x,y,T,T);
          if(v===2){ctx.fillStyle=Math.floor(c/ZW)===2?'#ff7a1a':'#4aa3d8';ctx.fillRect(x,y,T,T);ctx.fillStyle='#ffffff40';ctx.fillRect(x+4+Math.sin(tt*2+c)*3,y+10,10,2)}
          if(r===8||r===9)if(MAP[r][c]===0){ctx.fillStyle='#00000012';ctx.fillRect(x,y,T,T)}}
        for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const z=Math.floor(c/ZW),Zn=ZONES[z],v=MAP[r][c],x=c*T,y=r*T;
          if(v===1){if(r===0||r===ROWS-1||c===0||c===COLS-1||c%ZW===ZW-1){ctx.fillStyle=A.shade(Zn.tree,-.2);ctx.fillRect(x,y,T,T);ctx.fillStyle=A.shade(Zn.tree,.1);ctx.fillRect(x+2,y+2,T-4,T/2-2)}
            else if(z===1){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x+4,y+T-4);ctx.lineTo(x+T/2,y+2);ctx.lineTo(x+T-4,y+T-4);ctx.fill();ctx.fillStyle=Zn.tree;ctx.beginPath();ctx.moveTo(x+8,y+T-4);ctx.lineTo(x+T/2,y+10);ctx.lineTo(x+T-8,y+T-4);ctx.fill()}
            else if(z===2){ctx.fillStyle='#5a3a2a';ctx.beginPath();ctx.ellipse(x+T/2,y+T/2+4,13,10,0,0,7);ctx.fill();ctx.fillStyle='#ff7a1a';ctx.fillRect(x+12,y+T/2+2,8,2)}
            else{ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(x+T/2,y+T-4,12,4,0,0,7);ctx.fill();ctx.fillStyle='#6a4a2a';ctx.fillRect(x+T/2-3,y+T/2,6,T/2-4);ctx.fillStyle=Zn.tree;ctx.beginPath();ctx.arc(x+T/2,y+T/2-2,13,0,7);ctx.fill();ctx.fillStyle=A.shade(Zn.tree,.25);ctx.beginPath();ctx.arc(x+T/2-4,y+T/2-6,5,0,7);ctx.fill()}}
          if(v===3&&Z.bosses<=z){ctx.fillStyle=`rgba(180,140,255,${.5+.3*Math.sin(tt*4)})`;ctx.fillRect(x+6,y,T-12,T);ctx.fillStyle='#fff';ctx.fillRect(x+T/2-1,y,2,T)}}
        // town
        ctx.fillStyle='#b8c4cc';ctx.beginPath();ctx.ellipse(FOUNT.x+T/2,FOUNT.y+T/2+4,20,12,0,0,7);ctx.fill();ctx.fillStyle='#4aa3d8';ctx.beginPath();ctx.ellipse(FOUNT.x+T/2,FOUNT.y+T/2+3,15,8,0,0,7);ctx.fill();ctx.fillStyle='#bfe9ff';for(let i=0;i<3;i++){const k=(tt*1.4+i/3)%1;ctx.globalAlpha=1-k;ctx.beginPath();ctx.arc(FOUNT.x+T/2+(i-1)*5,FOUNT.y+T/2-k*16,2.4,0,7);ctx.fill()}ctx.globalAlpha=1;
        ctx.fillStyle='#c46a3a';ctx.fillRect(HOME.x-12,HOME.y-30,T+24,30);ctx.fillStyle='#8a3a2a';ctx.beginPath();ctx.moveTo(HOME.x-18,HOME.y-28);ctx.lineTo(HOME.x+T/2,HOME.y-56);ctx.lineTo(HOME.x+T+18,HOME.y-28);ctx.fill();ctx.fillStyle='#5a3a2a';ctx.fillRect(HOME.x+8,HOME.y-18,16,18);ctx.fillStyle='#ffe48a';ctx.fillRect(HOME.x-6,HOME.y-24,8,8);ctx.fillRect(HOME.x+T-2,HOME.y-24,8,8);
        ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3a';ctx.fillText('Home',HOME.x+T/2,HOME.y+14);ctx.fillText('Healing fountain',FOUNT.x+T/2,FOUNT.y+T+10);
        // monsters, bosses, you (sorted by y)
        const list=[...mons.filter(m=>Math.abs(m.x-me.x)<W),...bosses.filter(b=>Z.bosses===b.z),{me:1,y:me.y}].sort((a,b)=>a.y-b.y);
        for(const o of list){if(o.me){ctx.save();ctx.translate(me.x,me.y+12);if(inv>0&&Math.floor(tt*10)%2)ctx.globalAlpha=.5;const bob=me.moving?Math.abs(Math.sin(tt*12))*2:0;ctx.translate(0,-bob);ctx.scale(.9,.9);A.drawAvatar(ctx,env.look,me.face,0,true);ctx.restore();continue}
          ctx.save();ctx.translate(o.x,o.y);drawMon(ctx,o.kind,o.el,o.boss?24:12,tt+o.x,o.vx>0?1:-1);ctx.restore();ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3a';ctx.fillText((o.boss?'👑 ':'')+'Lv '+o.lv,o.x,o.y-(o.boss?30:16))}
        A.drawParts(ctx,parts);ctx.restore();
        // mini map
        const mw=W-20,mh=26,sx=mw/(COLS*T),mx0=10,my0=vh-mh-10;ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(mx0-2,my0-2,mw+4,mh+4,6);ctx.fill();for(let z=0;z<4;z++){ctx.fillStyle=ZONES[z].g2;ctx.globalAlpha=Z.bosses>=z?1:.35;ctx.fillRect(mx0+z*ZW*T*sx,my0,ZW*T*sx-1,mh)}ctx.globalAlpha=1;
        ctx.fillStyle='#ff4d6d';for(const b of bosses)if(Z.bosses===b.z){ctx.fillRect(mx0+b.x*sx-2,my0+b.y/(ROWS*T)*mh-2,4,4)}ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(mx0+me.x*sx,my0+me.y/(ROWS*T)*mh,3,0,7);ctx.fill();
        if(banner&&banner.t>0)drawBanner(ctx,banner.txt,Math.min(1,banner.t));
        if(state==='ask'&&ask){ctx.fillStyle='#0e2f3a99';ctx.fillRect(0,0,W,vh);rects=A.drawQuiz(ctx,{...ask,correct:-1,noType:true},20,vh*.3,W-40,Math.min(240,vh*.5),null)}},
    };
    function answerAsk(i){const a=ask;ask=null;
      if(a.kind==='home'){if(i===0){end(false)}else{state='world';inv=2;me.y+=T*.6;if(!free(me.x,me.y))me.y-=T*.6}return}
      if(a.kind==='join'){if(i===0){Z.team.push({name:a.m.name,el:a.m.el,kind:a.m.kind,lv:a.m.lv,xp:0});A.sfx('rare');say(`${a.m.name} joined your team!`)}else say('Okay, bye bye!');A.save();B.phase='won';later(()=>endBattle(true),1.1)}}
    function drawBanner(ctx,txt,a){ctx.save();ctx.globalAlpha=a;ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';const w=Math.min(W-20,ctx.measureText(txt).width+30);ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(W/2-w/2,54,w,36,12);ctx.fill();ctx.fillStyle='#fff';let fs=22;while(fs>12&&ctx.measureText(txt).width>w-16){fs-=2;ctx.font=`400 ${fs}px "Lilita One",sans-serif`}ctx.fillText(txt,W/2,79);ctx.restore()}
    function bar(c,x,y,w,f,col,label){c.fillStyle='#0e2f3a99';c.beginPath();c.roundRect(x,y,w,7,3);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(x,y,w*Math.max(0,Math.min(1,f)),7,3);c.fill();c.fillStyle='#0e2f3a';c.font='800 9px Nunito,sans-serif';c.textAlign='center';c.fillText(label,x+w/2,y-2)}
    function drawBattle(ctx,vh,tt){const Zn=ZONES[B.m.z||0],P=bpos();const g=ctx.createLinearGradient(0,0,0,vh*.55);g.addColorStop(0,B.boss?'#3a2a6a':'#cfe6ff');g.addColorStop(1,Zn.g1);ctx.fillStyle=g;ctx.fillRect(0,0,W,vh*.55);ctx.fillStyle=Zn.g2;ctx.fillRect(0,vh*.5,W,vh*.05);
      ctx.fillStyle='#ffffff30';ctx.beginPath();ctx.ellipse(P.foe.x,P.foe.y+30,50,12,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(P.me.x,P.me.y+4,40,10,0,0,7);ctx.fill();
      ctx.save();ctx.translate(P.me.x,P.me.y);ctx.scale(1.4,1.4);A.drawAvatar(ctx,{...env.look,pet:'none'},1,0,false);ctx.restore();if(B.shield>0){ctx.strokeStyle='#7fd3ffcc';ctx.lineWidth=3;ctx.beginPath();ctx.arc(P.me.x,P.me.y-18,30,0,7);ctx.stroke()}
      bar(ctx,P.me.x-30,P.me.y-62,60,Z.hp/maxHp(),'#7ee08a','You Lv'+Z.lv);
      B.team.forEach((b,i)=>{const x=W*.08+(i%2)*W*.2,y=P.me.y+30+(i>1?20:0);ctx.save();ctx.translate(x,y);if(b.pet){ctx.scale(1.4,1.4);A.drawPet(ctx,b.pet,1)}else drawMon(ctx,b.mon.kind,b.mon.el,11,tt+i,1);ctx.restore();ctx.font='800 8px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.textAlign='center';ctx.fillText(b.name,x,y+16)});
      if(B.hp>0||B.phase!=='won'){const sx=Math.sin(tt*40)*B.shake*8;ctx.save();ctx.translate(P.foe.x+sx,P.foe.y);drawMon(ctx,B.kind,B.el,B.boss?34:22,tt,-1);ctx.restore();bar(ctx,P.foe.x-34,P.foe.y-(B.boss?58:44),68,B.hp/B.max,'#ff8f8f',B.name+' Lv'+B.lv+' '+EL[B.el].i)}
      A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';for(const a of anim){ctx.globalAlpha=1-a.t;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(a.txt,a.x,a.y-a.t*30);ctx.fillStyle='#fff';ctx.fillText(a.txt,a.x,a.y-a.t*30)}ctx.globalAlpha=1;
      const ly=vh*.56;ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(10,ly,W-20,54,10);ctx.fill();ctx.textAlign='left';ctx.font='700 11px Nunito,sans-serif';log.forEach((l,i)=>{ctx.fillStyle=i?'#ffffffaa':'#fff';ctx.fillText(l.length>56?l.slice(0,55)+'…':l,18,ly+17+i*15)});
      const qy=ly+62,qh=Math.min(250,vh-qy-10);
      if(B.phase==='menu')rects=A.drawQuiz(ctx,{q:'Pick a spell',choices:spells().map(s=>s.n),correct:-1,noType:true},20,qy,W-40,qh,null);
      else if(B.phase==='quiz'&&Q)rects=A.drawQuiz(ctx,Q,20,qy,W-40,qh,fb);
      else if(B.phase==='ask'&&ask)rects=A.drawQuiz(ctx,{...ask,correct:-1,noType:true},20,qy,W-40,qh,null);
      else{rects=null;ctx.textAlign='center';ctx.font='400 24px "Lilita One",sans-serif';ctx.fillStyle='#0e2f3a';ctx.fillText(B.phase==='intro'?(B.boss?'Guardian battle!':'Battle!'):B.phase==='won'?'Victory!':B.phase==='faint'?'Oh no...':'',W/2,qy+50)}
      if(banner&&banner.t>0)drawBanner(ctx,banner.txt,Math.min(1,banner.t))}
  }});
})();
