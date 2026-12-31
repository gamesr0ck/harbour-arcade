// Spellpaw Duels: turn-based battles where you and your pets fight wild creatures. Pick a spell, then answer a question to cast it.
// Right answers fill your power meter; three in a row makes your next spell a SUPER spell that hits every enemy. Your pets attack on their own each turn.
(()=>{
const A=Arcade,W=A.W;
const EL={fire:{name:'Fire',col:'#ff6a1f',beats:'leaf',icon:'🔥'},water:{name:'Water',col:'#3f9ad8',beats:'fire',icon:'💧'},leaf:{name:'Leaf',col:'#4caf50',beats:'water',icon:'🍃'}};
const SPELLS=[{id:'fire',name:'🔥 Fire blast'},{id:'water',name:'💧 Tidal splash'},{id:'leaf',name:'🍃 Vine whip'},{id:'heal',name:'💖 Healing light'}];
const FOES=[
  {name:'Ember Newt',el:'fire',hp:34,atk:7},{name:'Puddle Pup',el:'water',hp:36,atk:6},{name:'Thorn Hog',el:'leaf',hp:40,atk:7},
  {name:'Lava Toad',el:'fire',hp:52,atk:9},{name:'Reef Ray',el:'water',hp:50,atk:9},{name:'Moss Golem',el:'leaf',hp:62,atk:8},
  {name:'Cinder Wolf',el:'fire',hp:64,atk:11},{name:'Storm Eel',el:'water',hp:60,atk:11},{name:'Bramble Bear',el:'leaf',hp:72,atk:10}];
const BOSS={name:'Grumblewood King',el:'leaf',hp:180,atk:13,boss:1,shift:1};
const ZONES=[['Sunny Meadow','#9fd39a','#6fb35f'],['Coral Cove','#7fd3c6','#2a8a96'],['Ember Hills','#f2a46b','#9a4a3a'],['Misty Marsh','#9ab9a9','#4a6a5a'],['Grumblewood','#4a6a3a','#2a3a22']];
// SLAM: the boss's Root Slam. pool: the enemies you can meet in battle b
const SLAM=1.5,pool=b=>FOES.slice(b*2,b*2+4);
// The numbers for the stat book (js/books.js)
A.STATS.petduel={FOES,BOSS,EL,ZONES,HP:1.6,ATK:1.35,SLAM,pool};
A.register({
  id:'petduel',name:'Spellpaw Duels',tag:'You and your pets battle wild creatures with spells and questions!',
  blurb:'A turn-based adventure. Each turn you pick a spell: Fire, Water, Leaf or Healing. Then answer a question to cast it. Right answers fill your power meter, and 3 in a row makes a SUPER spell that hits every enemy. Your pets fight beside you every turn and earn pet XP. Fire beats Leaf, Leaf beats Water, Water beats Fire. Win 5 battles and beat the Grumblewood King!',
  how:['Pick a spell with the arrow buttons (or tap it)','Then answer the question the same way','Fire beats Leaf, Leaf beats Water, Water beats Fire','3 right answers in a row = SUPER spell'],
  pad:['left','up','down','right'],topdown:true,grid:true,fmt:s=>s+(s===1?' battle won':' battles won'),
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts(),{key:'duelPets',label:'Pets in your team',items:['1 pet (the one you have on)','2 pets','3 pets']},{key:'duelHard',label:'Difficulty',items:['Normal','Easy','Hard']}],
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#b9d9ff');g.addColorStop(1,'#9fd39a');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.save();c.translate(30,h-14);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(52,h-12);A.drawPet(c,'cat',1);c.restore();
    c.fillStyle='#4caf50';c.beginPath();c.ellipse(w-30,h-26,18,14,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(w-36,h-30,3,0,7);c.arc(w-26,h-30,3,0,7);c.fill();
    c.fillStyle='#ff6a1f';c.beginPath();c.arc(w/2+4,h/2,6,0,7);c.fill();c.fillStyle='#ffd27a';c.beginPath();c.arc(w/2+4,h/2,3,0,7);c.fill()},
  create(env){
    const lv=A.opt('quizLv'),hard=A.opt('duelHard'),fm=[1,.75,1.3][hard],hm=fm*A.STATS.petduel.HP,am=fm*A.STATS.petduel.ATK,S=A.S,st=env.stats;
    const owned=A.PETS.filter(p=>p.id!=='none'&&(!p.cost||S.owned.includes('p:'+p.id))&&!(p.lv&&A.level()<p.lv)&&!(p.pearl&&!S.owned.includes('p:'+p.id))).map(p=>p.id);
    const first=S.look.pet&&S.look.pet!=='none'?S.look.pet:(owned[0]||'crab');
    const petIds=[first,...owned.filter(i=>i!==first)].slice(0,1+A.opt('duelPets'));
    const me={name:'You',hp:100+20*(st.hearts||0),max:100+20*(st.hearts||0),me:1};
    const pets=petIds.map(id=>{const pl=A.petLv(id);return{id,name:A.petName(id),lv:pl,hp:40+pl*6,max:40+pl*6,atk:5+pl*2}});
    let battle=0,foes=[],phase='intro',spell=-1,Q=null,fb=null,prev={},rects=null,streak=0,power=0,log=[],t=0,done=false,pre=.6,anim=[],parts=[],wins=0,phT=1.4,right=0,asked=0,gold=0,petXP=0;
    function newBattle(){const z=ZONES[Math.min(battle,4)];if(battle===4){foes=[{...BOSS,hp:Math.round(BOSS.hp*hm),max:Math.round(BOSS.hp*hm),atk:BOSS.atk*am,x:0,shake:0}]}
      else{const from=pool(battle),n=battle===0?1:2;foes=[];for(let i=0;i<n;i++){const f=from[Math.random()*from.length|0];foes.push({...f,hp:Math.round(f.hp*hm),max:Math.round(f.hp*hm),atk:f.atk*am,shake:0})}}
      phase='intro';phT=1.6;say(battle===4?'The Grumblewood King appears!':`Battle ${battle+1}: ${z[0]}`)}
    function say(s){log.unshift(s);log=log.slice(0,3)}
    const alive=a=>a.filter(x=>x.hp>0);
    const fx=(x,y,col,txt)=>{A.puff(parts,x,y,10,col,120);if(txt)anim.push({x,y:y-20,txt,t:0,col:'#fff'})};
    const pos={me:()=>({x:W*.2,y:env.viewH*.36}),pet:i=>({x:W*.1+i*0,y:env.viewH*.36+28*(i+1)}),foe:i=>({x:W*.74+(i%2)*40,y:env.viewH*.24+i*58})};
    const petPos=i=>({x:W*.32+((i%2)?-28:0),y:env.viewH*.42+i*26-10});
    function cast(ok){asked++;const sp=SPELLS[spell],sup=ok&&power>=3;
      if(!ok){streak=0;power=0;say('The spell fizzled!');A.sfx('lose')}
      else{right++;streak++;power=Math.min(3,power+1);A.sfx('coin');
        if(sp.id==='heal'){const amt=Math.round((30+streak*4)*(sup?2:1));me.hp=Math.min(me.max,me.hp+amt);for(const p of pets)if(p.hp>0)p.hp=Math.min(p.max,p.hp+Math.round(amt*.6));else if(sup){p.hp=Math.round(p.max*.5)}fx(pos.me().x,pos.me().y,'#ff8fb1','+'+amt);say(sup?'SUPER heal! Everyone feels great!':'Healing light: +'+amt+' HP')}
        else{const targets=sup?alive(foes):[alive(foes)[0]];for(const f of targets){if(!f)continue;let d=14+right%3*2+Math.round(Math.random()*6);const E=EL[sp.id];let note='';if(E.beats===f.el){d*=2;note=' Super effective!'}else if(EL[f.el].beats===sp.id){d=Math.round(d*.5);note=' Not very effective...'}
            if(sup)d=Math.round(d*1.6);f.hp=Math.max(0,f.hp-d);f.shake=.4;const fp=pos.foe(foes.indexOf(f));fx(fp.x,fp.y,E.col,'-'+d);say(`${sup?'SUPER ':''}${sp.name.slice(2)} hits ${f.name} for ${d}!${note}`)}}
        if(sup)power=0}
      setTimeout0(()=>petsTurn(),.7)}
    let timers=[];const setTimeout0=(f,d)=>timers.push({f,d});
    function petsTurn(){for(const [i,p] of pets.entries()){if(p.hp<=0)continue;const f=alive(foes)[Math.random()*alive(foes).length|0];if(!f)break;const d=Math.round(p.atk*(.8+Math.random()*.4));f.hp=Math.max(0,f.hp-d);f.shake=.3;const fp=pos.foe(foes.indexOf(f));fx(fp.x,fp.y,'#ffd34a','-'+d);say(`${p.name} attacks ${f.name} for ${d}!`)}
      if(!alive(foes).length){winBattle();return}setTimeout0(()=>foesTurn(),.8)}
    function foesTurn(){for(const f of alive(foes)){const team=[me,...pets.filter(p=>p.hp>0)],tg=team[Math.random()<.55?0:Math.random()*team.length|0];let d=Math.round(f.atk*(.8+Math.random()*.5));
        if(f.boss&&Math.random()<.3){d=Math.round(d*SLAM);say(`${f.name} uses Root Slam!`)}tg.hp=Math.max(0,tg.hp-d);const tp=tg===me?pos.me():petPos(pets.indexOf(tg));fx(tp.x,tp.y,EL[f.el].col,'-'+d);if(tg!==me&&tg.hp<=0)say(`${tg.name} needs a rest!`);else say(`${f.name} hits ${tg===me?'you':tg.name} for ${d}`);
        if(f.shift&&Math.random()<.5){const els=['fire','water','leaf'].filter(e=>e!==f.el);f.el=els[Math.random()*2|0];say(`${f.name} changes to ${EL[f.el].name}!`)}}
      A.sfx('hit');if(me.hp<=0){lose();return}setTimeout0(()=>{phase='menu';spell=-1},.6)}
    function winBattle(){wins++;const g=battle===4?80:12+battle*6;gold+=g;petXP+=battle===4?30:10;for(const p of pets)S.petxp[p.id]=(S.petxp[p.id]||0)+(battle===4?30:10);A.sfx('win');say(`You won! +${g} gold`);
      if(battle===4){done=true;finish(true);return}phase='won';phT=1.8;battle++;for(const p of pets)if(p.hp<=0)p.hp=Math.round(p.max*.4);me.hp=Math.min(me.max,me.hp+20)}
    function lose(){done=true;A.sfx('lose');finish(false)}
    function finish(cleared){env.finish({score:wins,cleared,big:cleared?'Grumblewood King beaten!':wins+(wins===1?' battle won':' battles won'),title:cleared?'Champion of the wild!':'Your team needs a rest',
      lines:[`${right} of ${asked} questions right`,`Your pet${pets.length>1?'s':''} earned ${petXP} pet XP each: ${pets.map(p=>p.name).join(', ')}`],gold:gold+right*2,delay:1400})}
    newBattle();
    const menuQ=()=>({q:power>=3?'⭐ SUPER spell ready! Pick a spell':'Pick a spell',choices:SPELLS.map(s=>s.name),correct:-1,noType:true});
    return{
      get dbg(){return{me,pets,get foes(){return foes},get phase(){return phase},get Q(){return Q},get battle(){return battle},pickSpell:i=>{if(phase==='menu'){spell=i;Q=A.quizMake(lv);phase='quiz'}},answer:i=>{if(phase==='quiz'&&!fb){fb={pick:i,ok:i===Q.correct,t:.9}}}}},
      update(dt){t+=dt;parts=A.stepParts(parts,dt,200);anim=anim.filter(a=>(a.t+=dt)<1);for(const f of foes)f.shake=Math.max(0,f.shake-dt);
        for(const tm of timers)tm.d-=dt;const due=timers.filter(x=>x.d<=0);timers=timers.filter(x=>x.d>0);for(const tm of due)tm.f();
        if(pre>0){pre-=dt;env.taps.length=0;return}
        if(done){env.taps.length=0;return}
        if(phase==='intro'||phase==='won'){phT-=dt;env.taps.length=0;if(phT<=0){if(phase==='won')newBattle();else{phase='menu';spell=-1}}return}
        if(phase==='menu'){const i=A.quizInput(env,prev,rects);if(i>=0){spell=i;Q=A.quizMake(lv);phase='quiz';fb=null}return}
        if(phase==='quiz'){if(fb){fb.t-=dt;env.taps.length=0;if(fb.t<=0){const ok=fb.ok;fb=null;phase='act';cast(ok)}return}
          const i=A.quizInput(env,prev,rects);if(i>=0)fb={pick:i,ok:i===Q.correct,t:i===Q.correct?.6:1.4};return}
        env.taps.length=0},
      hud(){return[['battle',Math.min(battle+1,5)+'/5'],['HP',String(me.hp)]]},
      draw(ctx,vh){const z=ZONES[Math.min(battle,4)],tt=performance.now()/1000;
        const g=ctx.createLinearGradient(0,0,0,vh*.55);g.addColorStop(0,'#cfe6ff');g.addColorStop(1,z[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,vh*.55);ctx.fillStyle=z[2];ctx.fillRect(0,vh*.5,W,vh*.05);
        ctx.fillStyle='#ffffff55';for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse((i*150+tt*8)%(W+100)-50,30+i*24,40,10,0,0,7);ctx.fill()}
        // team
        const mp=pos.me();ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(mp.x,mp.y+2,14,5,0,0,7);ctx.fill();ctx.save();ctx.translate(mp.x,mp.y);ctx.scale(1.3,1.3);A.drawAvatar(ctx,{...env.look,pet:'none'},1,0,false);ctx.restore();
        bar(ctx,mp.x-26,mp.y-56,52,me.hp/me.max,'#7ee08a','You');
        pets.forEach((p,i)=>{const pp=petPos(i);ctx.save();ctx.translate(pp.x,pp.y);if(p.hp<=0){ctx.globalAlpha=.35}ctx.scale(1.6,1.6);A.drawPet(ctx,p.id,1);ctx.restore();ctx.globalAlpha=1;bar(ctx,pp.x-20,pp.y+6,40,p.hp/p.max,'#ffd34a',p.name+' Lv'+p.lv)});
        // foes
        foes.forEach((f,i)=>{if(f.hp<=0)return;const fp=pos.foe(i),sx=Math.sin(tt*40)*f.shake*8,r=f.boss?34:20,col=EL[f.el].col;ctx.save();ctx.translate(fp.x+sx,fp.y+Math.sin(tt*2+i)*2);
          ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(0,r*.8,r,r*.25,0,0,7);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,r,r*.8,0,0,7);ctx.fill();ctx.fillStyle=A.shade(col,.3);ctx.beginPath();ctx.ellipse(-r*.3,-r*.3,r*.35,r*.22,0,0,7);ctx.fill();
          if(f.boss){ctx.fillStyle='#6a4a2a';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*r*.5,-r*.6);ctx.lineTo(s*r*.9,-r*1.4);ctx.lineTo(s*r*.2,-r*.7);ctx.fill()}ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.moveTo(-12,-r*.75);ctx.lineTo(-8,-r*1.1);ctx.lineTo(0,-r*.85);ctx.lineTo(8,-r*1.1);ctx.lineTo(12,-r*.75);ctx.fill()}
          ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-r*.35,-r*.15,r*.2,0,7);ctx.arc(r*.1,-r*.15,r*.2,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-r*.4,-r*.12,r*.09,0,7);ctx.arc(r*.05,-r*.12,r*.09,0,7);ctx.fill();
          ctx.font=`${f.boss?18:12}px sans-serif`;ctx.textAlign='center';ctx.fillText(EL[f.el].icon,r*.7,-r*.6);ctx.restore();bar(ctx,fp.x-28,fp.y-r-18,56,f.hp/f.max,'#ff8f8f',f.name)});
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';for(const a of anim){ctx.globalAlpha=1-a.t;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(a.txt,a.x,a.y-a.t*30);ctx.fillStyle='#fff';ctx.fillText(a.txt,a.x,a.y-a.t*30)}ctx.globalAlpha=1;
        // power meter + log
        const ly=vh*.56;ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(10,ly,W-20,62,10);ctx.fill();ctx.textAlign='left';ctx.font='700 11px Nunito,sans-serif';log.forEach((l,i)=>{ctx.fillStyle=i?'#ffffffaa':'#fff';ctx.fillText(l,18,ly+16+i*15)});
        ctx.fillStyle='#ffffff33';ctx.fillRect(18,ly+52,W-36,5);ctx.fillStyle=power>=3?'#ffd34a':'#7fd3ff';ctx.fillRect(18,ly+52,(W-36)*power/3,5);
        const qy=ly+70,qh=Math.min(260,vh-qy-10);
        if(phase==='menu')rects=A.drawQuiz(ctx,menuQ(),20,qy,W-40,qh,null);
        else if(phase==='quiz'&&Q){ctx.fillStyle='#0e2f3a';ctx.textAlign='center';ctx.font='800 12px Nunito,sans-serif';rects=A.drawQuiz(ctx,Q,20,qy,W-40,qh,fb)}
        else{rects=null;ctx.textAlign='center';ctx.font='400 24px "Lilita One",sans-serif';ctx.fillStyle='#0e2f3a';ctx.fillText(phase==='intro'?(battle===4?'Boss battle!':'Battle '+(battle+1)):phase==='won'?'Victory!':'...',W/2,qy+50)}
        function bar(c,x,y,w,f,col,label){c.fillStyle='#0e2f3a99';c.beginPath();c.roundRect(x,y,w,7,3);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(x,y,w*Math.max(0,f),7,3);c.fill();c.fillStyle='#0e2f3a';c.font='800 9px Nunito,sans-serif';c.textAlign='center';c.fillText(label,x+w/2,y-2)}}
    }}
});
})();
