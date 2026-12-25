// Sky Steps: a Don't Look Down style quiz climb (our own version) vs CPUs.
// 4 zones (hills, snowy peaks with wind + ice, cloud kingdom with mushrooms + crumbling, outer space with low gravity),
// ladders and ropes, springs, teleporters, jetpacks, secret chests, enemies (birds, snowballs, meteors), a robot boss at the top,
// coins for a hat + trail stand at the bottom, a pet buddy, a ghost of your best climb, speedrun medals,
// Hard and Lava modes, a daily course and 2-player split screen.
(()=>{
const A=Arcade,W=A.W,{QB,drawChoose,pickIn,popDraw,fmtT}=A.QM;
const SKR=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.8,err:.3},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.9,err:.25},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:1,err:.2}];
const SKB=[{id:'dbl',name:'Double jump',desc:'jump again in the air'},{id:'spring',name:'Spring shoes',desc:'+15% jump height'},{id:'feather',name:'Feather',desc:'fall slower'},{id:'energy',name:'+8 energy',desc:'for checkpoints'}];
// [name, sky, platform top, platform body]
const SKZ=[['Grassy Hills','#bfe6ff','#8ad07a','#6a4a2a'],['Snowy Peaks','#dfeefa','#f4f8ff','#8aa0b8'],['Cloud Kingdom','#ffd6f0','#ffffff','#c8b8ff'],['Outer Space','#0a0a2a','#c8c8ff','#5a5a8a']];
const SHOP=[['cap','🧢','Cap',15],['crown','👑','Crown',40],['top','🎩','Top hat',80],['star','🌟','Star',150],['grad','🎓','Grad cap',30],['cowboy','🤠','Cowboy hat',60],['uni','🦄','Unicorn',120],['helm','⛑️','Helmet',50],
  ['tr_spark','✨','Sparkle trail',60],['tr_fire','🔥','Fire trail',90],['tr_rain','🌈','Rainbow trail',140]];
const TRC={tr_spark:['#fff6a0','#ffffff'],tr_fire:['#ff6a1f','#ffd27a'],tr_rain:['#ff4d6d','#ffd34a','#7ee08a','#7fb8ff','#b48cff']};
const ZH=1200,TOP=ZH*4;
A.register({
  id:'skysteps',name:'Sky Steps',tag:'Don\'t look down! Climb to space, pay for checkpoints with right answers',
  blurb:'A giant climb through Grassy Hills, Snowy Peaks, the Cloud Kingdom and Outer Space. Dodge birds, snowballs and meteors, bounce on springs and mushrooms, ride teleporters and jetpacks, climb ladders and find secret chests, then sneak past the robot boss to the rocket. If you fall, you go back to your last flag, and flags cost energy: press ❓ to answer questions for energy. Race the CPUs, your ghost or a friend!',
  how:['◀ ▶ move, Jump button jumps, hold ▲ on a ladder or rope to climb','Flags save your spot if you have enough ⚡ energy','❓ opens the questions for energy. Every 4 right = a power-up','Press ▼ at the bottom to open the hat and trail stand'],
  pad:['left','up','down','right','jump','pet'],petLabel:'❓ Questions',topdown:true,grid:true,twoP:true,online:'mirror',fmt:s=>s+' m',
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts(),{key:'skyHard',label:'Mode',items:['Normal','Hard (fewer flags)','Lava rising!']},{key:'skyCourse',label:'Course',items:['Classic','Daily climb (new every day)']}],
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0a0a2a');g.addColorStop(1,'#bfe6ff');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#8a6a4a';[[10,h-12],[50,h-34],[20,h-56],[64,h-74]].forEach(([x,y])=>c.fillRect(x,y,34,7));c.fillStyle='#ff4d6d';c.fillRect(80,h-92,2,16);c.beginPath();c.moveTo(82,h-92);c.lineTo(94,h-88);c.lineTo(82,h-84);c.fill();c.font='14px sans-serif';c.fillText('🍄',8,h-60);c.fillText('🤖',w-26,22)},
  create(env){A.tune(SKR);const lv=A.opt('quizLv'),mode=A.opt('skyHard'),hard=mode===1,lavaMode=mode===2,daily=A.opt('skyCourse')===1,two=env.two,S=A.S;
    S.sky=S.sky||{};const SV=S.sky;SV.coins=SV.coins||0;SV.hats=SV.hats||[];SV.hat=SV.hat||'';SV.trail=SV.trail||'';SV.bestT=SV.bestT||0;
    const FLAGN=hard?16:10,FLAGC=two?0:hard?8:5,GKEY=(daily?'d':'c')+mode;
    // seeded course
    let sd=hard?4321:1234;if(daily){const d=A.today?A.today():new Date().toDateString();sd=7;for(const ch of String(d))sd=(sd*31+ch.charCodeAt(0))%2147483647;sd=sd||99}
    const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
    const P=[{x:0,y:0,w:W,k:'ground',z:0}],MAIN=[],LAD=[],COINS=[],ITEMS=[],ENE=[];let px=W/2,y=0,n=0;
    while(y>-TOP+100){y-=76+rnd()*14;n++;const z=Math.min(3,Math.floor(-y/ZH)),flag=n%FLAGN===0,w=flag?120:58+rnd()*26-(z>1?6:0)-(hard?6:0);let x=A.clamp(px+(rnd()<.5?-1:1)*(50+rnd()*85),10+w/2,W-10-w/2);
      const r=rnd();let k='plain';if(!flag){if(z===0)k=r<.12?'spring':'plain';else if(z===1)k=r<.25?'move':r<.5?'ice':'plain';else if(z===2)k=r<.2?'move':r<.45?'crumble':r<.6?'mush':'plain';else k=r<.3?'move':r<.5?'ice':r<.65?'mush':'plain'}else k='flag';
      if(hard&&k==='plain'&&rnd()<.25)k=z>=1?'crumble':'plain';
      const pl={x,y,w,k,z,bx:x,ph:rnd()*6,cr:0,gone:0};P.push(pl);MAIN.push(pl);if(rnd()<.45&&k!=='move')COINS.push({x,y:y-26,got:0});
      if(n%7===3&&(z===0||z===2)){const lx=x+(rnd()<.5?-1:1)*Math.min(w/2-8,20);LAD.push({x:lx,y1:y,y2:y-170,k:z===0?'ladder':'rope'})}
      if(n%9===5)ITEMS.push({x,y:y-24,k:'jet',got:0});
      if(n%11===6){const sx=x<W/2?W-30:30;P.push({x:sx,y:y-40,w:44,k:'secret',z,bx:sx,ph:0,cr:0,gone:0,chest:1})}
      px=x}
    for(const L of LAD)P.push({x:L.x,y:L.y2,w:54,k:'plain',z:Math.min(3,Math.floor(-L.y2/ZH)),bx:L.x,ph:0,cr:0,gone:0});
    // teleporters: every 13th plain platform jumps you 4 platforms up
    MAIN.forEach((p,i)=>{if(i%13===8&&p.k==='plain'&&MAIN[i+4]&&MAIN[i+4].k!=='move'){p.k='tele';p.to=MAIN[i+4]}});
    const TOPP={x:W/2,y:-TOP,w:W*.8,k:'top',z:3};P.push(TOPP);
    // enemies: birds fly across the hills, snowballs and meteors fall (spawned near players)
    for(let yy=-260;yy>-ZH;yy-=230)ENE.push({k:'bird',x:rnd()*W,y:yy-rnd()*60,dir:rnd()<.5?-1:1,sp:55+rnd()*40});
    const boss={x:W/2,y:-TOP-70,cd:2,hurt:0};
    const mkP=(id,look)=>({id,look,x:W/2+(id?30:-30)*(two?1:0),y:-10,vx:0,vy:0,on:null,lad:null,cp:P[0],jumps:0,dbl:0,spring:1,feather:0,energy:3,right:0,face:1,falls:0,best:0,coins:0,jet:0,stun:0,out:0,cam:-env.viewH*.6,petT:20,pp:{x:W/2,y:0},win:0});
    const me=mkP(0,env.look),p2=two?mkP(1,A.net&&A.net.game==='skysteps'?A.P2LOOK:{...env.look,body:'#5bc0eb',hat:'cap'}):null,PL=two?[me,p2]:[me];
    const cpus=two?[]:SKR.map(r=>({...r,h:0,cp:0,t:2+rnd()*3,done:0}));
    let t=0,quiz=false,choose=null,hats=null,hpage=0,qb=QB(env,lv),prev={},prev2={},crect=null,done=false,pops=[],parts=[],pre=1.2,finishers=[],time=300,dj=false,dj2=false;
    let wind=0,windT=4,lava=260,shots=[],falls=[],fallT=2;const ghostRec=[],ghost=two?null:(SV.ghosts&&SV.ghosts[GKEY]);let recT=0;
    const pf=p=>p.k==='move'?A.clamp(p.bx+Math.sin(t*1.2+p.ph)*50,p.w/2+4,W-p.w/2-4):p.x;
    const zoneOf=yy=>Math.min(3,Math.max(0,Math.floor(-yy/ZH)));
    const pop=(txt,c)=>pops.push({txt,t:0,c});
    function boost(p,id){if(id==='dbl')p.dbl++;else if(id==='spring')p.spring*=1.15;else if(id==='feather')p.feather=1;else if(id==='energy')p.energy+=8;pop(SKB.find(b=>b.id===id).name+'!')}
    function answered(ok){if(ok){me.right++;me.energy+=2;A.sfx('coin');pop('+2 ⚡','#ffe48a');if(me.right%4===0)choose=[...SKB].sort(()=>Math.random()-.5)}else{A.sfx('hit');pop('Oops!','#ff8fb1')}}
    const shopItem=it=>{const [id,ic,name,cost]=it,tr=id.startsWith('tr_'),own=SV.hats.includes(id),wear=tr?SV.trail===id:SV.hat===id;return{id,name:ic+' '+name,desc:wear?'wearing ✓ (pick to take off)':own?'owned · pick to wear':cost+' coins (you have '+SV.coins+')',off:!own&&SV.coins<cost}};
    const hatItems=()=>{const pages=Math.ceil(SHOP.length/3),a=SHOP.slice(hpage*3,hpage*3+3).map(shopItem);while(a.length<3)a.push({id:'x',name:'',desc:'',off:1});a.push({id:'more',name:'More ▶',desc:`page ${hpage+1} of ${pages}`});return a};
    function buyHat(i){const it=hats&&hats[i];if(!it||it.id==='x')return;if(it.id==='more'){hpage=(hpage+1)%Math.ceil(SHOP.length/3);hats=hatItems();return}
      const s=SHOP.find(h=>h[0]===it.id),[id,,name,cost]=s,tr=id.startsWith('tr_');if(SV.hats.includes(id)){if(tr)SV.trail=SV.trail===id?'':id;else SV.hat=SV.hat===id?'':id}else{if(SV.coins<cost){A.sfx('hit');return}SV.coins-=cost;SV.hats.push(id);if(tr)SV.trail=id;else SV.hat=id;A.sfx('buy');pop(name+'!')}A.save();hats=hatItems()}
    const clearHits=()=>{for(const k of ['up','down','left','right','jump','pet'])env.hit(k);env.taps.length=0};
    const medal=s=>s<=150?['🥇','Gold']:s<=210?['🥈','Silver']:['🥉','Bronze'];
    function end(){if(done)return;done=true;const el=Math.round(300-time),meTop=finishers.find(f=>f.name==='You');
      if(two){const w=finishers[0]?finishers[0].name:(-me.best>=-p2.best?'You':'Player 2');env.finish({score:Math.round(-me.best/10),noBest:true,big:w==='You'?'Player 1 wins!':'Player 2 wins!',title:'2-player climb',lines:[`Player 1: ${Math.round(-me.best/10)} m${me.win?' (top!)':''}`,`Player 2: ${Math.round(-p2.best/10)} m${p2.win?' (top!)':''}`],gold:20+Math.round(-me.best/40),delay:1000});return}
      const all=[{name:'You',h:-Math.min(0,me.best)},...cpus.map(c=>({name:c.name,h:c.h}))];const order=[...finishers,...all.filter(a=>!finishers.find(f=>f.name===a.name)).sort((a,b)=>b.h-a.h)];
      const pl=order.findIndex(o=>o.name==='You')+1,mh=Math.round(-me.best/10);
      const score=meTop?100000-el:-me.best;let newG=false;SV.ghosts=SV.ghosts||{};const og=SV.ghosts[GKEY];if(!og||score>(og.score||0)){SV.ghosts[GKEY]={score,pts:ghostRec};newG=true}
      let ml='';if(meTop){const m=medal(el);ml=`${m[0]} ${m[1]} medal: ${fmtT(el)}`;if(!SV.bestT||el<SV.bestT){SV.bestT=el;ml+=' (new best time!)'}}A.save();
      env.finish({place:pl,score:mh,cleared:finishers[0]&&finishers[0].name==='You',big:meTop?medal(el)[0]+' '+fmtT(el):pl===1?'Top of the sky!':['1st','2nd','3rd','4th'][pl-1]+' place',title:pl===1?'You climbed to space first!':lavaMode&&me.out?'The lava got you!':'Good climb!',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c.name==='You'?'me':''}"><span>${i+1}. ${c.name}</span><span>${finishers.includes(c)?'top!':Math.round(c.h/10)+' m'}</span></li>`).join('')}</ol>`,
        lines:[ml,`Highest point: ${mh} m of ${TOP/10}`,`Falls: ${me.falls} · coins: ${me.coins}`,`Right answers: ${me.right}`,newG?'New ghost saved: race it next time!':''].filter(Boolean),gold:me.right*2+Math.round(mh/10)+[45,25,12,5][pl-1]+(meTop?20:0),delay:1000})}
    function knock(p,dir){if(p.stun>0||p.jet>0)return;p.stun=.7;p.on=null;p.lad=null;p.vx=dir*230;p.vy=120;A.sfx('hit');A.puff(parts,p.x,p.y-14,10,'#ffffff',120);if(p===me)pop('Ouch!','#ff8fb1')}
    function stepP(p,c,dt){if(p.out||p.win)return;const z=zoneOf(p.y),G=z===3?820:1500;p.stun=Math.max(0,p.stun-dt);
      if(p===me&&!two&&env.look.pet&&env.look.pet!=='none'){p.petT-=dt;if(p.petT<=0){p.petT=25;p.energy++;pop('Your pet found +1 ⚡!','#ffe48a')}}
      p.pp.x+=(p.x-p.face*24-p.pp.x)*Math.min(1,4*dt);p.pp.y+=(p.y-p.pp.y)*Math.min(1,4*dt);
      const trc=SV.trail&&TRC[SV.trail];if(trc&&(!two||p===me)&&(Math.abs(p.vx)>20||Math.abs(p.vy)>20)&&Math.random()<.6)parts.push({x:p.x+(Math.random()-.5)*8,y:p.y-8,vx:(Math.random()-.5)*20,vy:20,life:.6,max:.6,c:trc[Math.random()*trc.length|0],r:2.5});
      if(p.jet>0){p.jet-=dt;p.on=null;p.lad=null;p.vy=-430;p.vx+=(c.mx*175-p.vx)*Math.min(1,7*dt);p.y+=p.vy*dt;p.x=A.clamp(p.x+p.vx*dt,10,W-10);parts.push({x:p.x,y:p.y,vx:(Math.random()-.5)*30,vy:120,life:.4,max:.4,c:Math.random()<.5?'#ff6a1f':'#ffd27a',r:3});p.best=Math.min(p.best,p.y);collect(p);return}
      if(!p.lad&&c.my<0&&p.stun<=0){const L=LAD.find(L=>Math.abs(p.x-L.x)<16&&p.y<=L.y1+2&&p.y>L.y2+2);if(L){p.lad=L;p.on=null;p.vx=p.vy=0}}
      if(p.lad){const L=p.lad,sway=L.k==='rope'?Math.sin(t*2)*6:0;p.x+=(L.x+sway-p.x)*Math.min(1,10*dt);p.y+=c.my*120*dt;p.y=Math.min(L.y1,p.y);
        if(p.y<=L.y2){p.y=L.y2;p.lad=null;p.on=P.find(q=>q.y===L.y2&&Math.abs(q.x-L.x)<2)||null}else if(c.jump){p.lad=null;p.vy=-450;c.jump=false}else if(c.mx&&!c.my)p.lad=null;
        if(p.lad){collect(p);return}}
      const onIce=p.on&&p.on.k==='ice',grip=p.stun>0?0:p.on?(onIce?1.6:14):7,mx=p.stun>0?0:c.mx;
      p.vx+=(mx*175-p.vx)*Math.min(1,grip*dt);if(mx)p.face=mx;
      if(wind&&z===1)p.vx+=wind*(p.on?160:260)*dt;
      if(c.jump&&p.stun<=0){if(p.on){p.vy=-630*Math.sqrt(p.spring);p.on=null;p.jumps=0;A.sfx('jump')}else if(p.jumps<p.dbl){p.jumps++;p.vy=-540*Math.sqrt(p.spring);A.puff(parts,p.x,p.y,6,'#fff',60);A.sfx('jump')}}
      const oldY=p.y;if(p.on){const q=p.on;if(q.k==='move')p.x+=(pf(q)-(q.lx??pf(q)));if(q.k==='crumble'){q.cr+=dt;if(q.cr>1.4){q.gone=3;p.on=null}}if(p.on&&Math.abs(p.x-pf(q))>q.w/2+6)p.on=null}
      if(!p.on){p.vy+=G*dt;const cap=p.feather?260:z===3?520:900;if(p.vy>cap)p.vy=cap;p.y+=p.vy*dt}
      p.x=A.clamp(p.x+p.vx*dt,10,W-10);
      if(!p.on&&p.vy>=0)for(const q of P){if(q.gone>0)continue;const x=pf(q);if(oldY<=q.y+1&&p.y>=q.y&&Math.abs(p.x-x)<q.w/2+4){p.y=q.y;p.vy=0;p.on=q;p.jumps=0;
        if(q.k==='mush'||q.k==='spring'){p.on=null;p.vy=(q.k==='spring'?-820:-900)*Math.sqrt(p.spring);A.sfx('jump');A.puff(parts,p.x,p.y,8,q.k==='spring'?'#ffd34a':'#ff6fa8',90);break}
        if(q.k==='tele'&&q.to){A.sfx('rare');A.puff(parts,p.x,p.y-14,14,'#b48cff',140);p.x=pf(q.to);p.y=q.to.y;p.on=q.to;A.puff(parts,p.x,p.y-14,14,'#b48cff',140);if(p===me)pop('Zap! Teleported up!','#d8c8ff');break}
        if(q.chest){q.chest=0;p.coins+=10;SV.coins+=10;p.energy+=5;A.sfx('chest');A.puff(parts,p.x,p.y-10,16,'#ffd34a',140);pop('Secret chest! +10 coins +5 ⚡','#ffe48a')}
        if(q.k==='flag'&&p.cp!==q){if(p.energy>=FLAGC){p.energy-=FLAGC;p.cp=q;A.sfx('level');pop(FLAGC?`Checkpoint saved! (-${FLAGC} ⚡)`:'Checkpoint saved!','#7ee08a')}else if(p===me&&(!q.warned||t-q.warned>3)){q.warned=t;pop(`Need ${FLAGC} ⚡ to save here! Press ❓`,'#ff8fb1')}}
        if(q.k==='top'){p.win=1;finishers.push({name:p===me?'You':'Player 2',h:TOP});A.sfx('win');if(!two||PL.every(o=>o.win||o.out))end();return}break}}
      p.best=Math.min(p.best,p.y);collect(p);
      if(p.y>p.cp.y+env.viewH*.75){p.falls++;p.x=pf(p.cp);p.y=p.cp.y;p.vx=p.vy=0;p.on=p.cp;A.sfx('splash');pop(two?(p===me?'P1':'P2')+' fell! Back to the flag':'Don\'t look down! Back to your flag','#ff8fb1')}}
    function collect(p){for(const c of COINS){if(!c.got&&Math.abs(c.x-p.x)<16&&Math.abs(c.y-(p.y-14))<22){c.got=1;p.coins++;SV.coins++;A.sfx('coin')}}
      for(const it of ITEMS){if(!it.got&&Math.abs(it.x-p.x)<18&&Math.abs(it.y-(p.y-14))<24){it.got=1;p.jet=2.6;A.sfx('rare');pop('JETPACK!','#ffd27a')}}}
    return{
      // online: players and moving things are sent; platform links (on / ladder / checkpoint) go as indexes
      netGet(){return{L:PL.map(p=>Object.assign(A.netPack(p,null,['on','lad','cp','look','id','cam']),{onI:P.indexOf(p.on),ladI:LAD.indexOf(p.lad),cpI:P.indexOf(p.cp)})),
        Pc:P.reduce((a,p,i)=>{if(p.cr||p.gone)a.push([i,Math.round(p.cr*100)/100,Math.round(p.gone*100)/100]);return a},[]),Cg:COINS.map(c=>c.got?1:0).join(''),Ig:ITEMS.map(c=>c.got?1:0).join(''),
        E:A.netPack(ENE),b:A.netPack(boss),t,wind,lava,sh:A.netPack(shots),fa:A.netPack(falls),time,pre,pops:A.netPack(pops),fin:A.netPack(finishers)}},
      netSet(s){s.L.forEach((d,i)=>{const p=PL[i];if(!p)return;A.netUnpack(p,d);p.on=d.onI>=0?P[d.onI]:null;p.lad=d.ladI>=0?LAD[d.ladI]:null;p.cp=d.cpI>=0?P[d.cpI]:P[0]});
        for(const p of P){p.cr=0;p.gone=0}for(const[i,c,g]of s.Pc)if(P[i]){P[i].cr=c;P[i].gone=g}[...s.Cg].forEach((c,i)=>{if(COINS[i])COINS[i].got=+c});[...s.Ig].forEach((c,i)=>{if(ITEMS[i])ITEMS[i].got=+c});
        A.netUnpack(ENE,s.E);A.netUnpack(boss,s.b);t=s.t;wind=s.wind;lava=s.lava;shots=s.sh;falls=s.fa;time=s.time;pre=s.pre;pops=s.pops;finishers=s.fin},
      netTick(dt){for(const p of PL){const tc=p.y-(two?env.viewH*.33:env.viewH*.6);p.cam=p.cam==null?tc:p.cam+(tc-p.cam)*Math.min(1,5*dt)}},
      get dbg(){return{me,p2,cpus,P,MAIN,LAD,COINS,ITEMS,ENE,SV,boss,get shots(){return shots},get lava(){return lava},get quiz(){return quiz},get choose(){return choose},get Q(){return qb.Q},get wind(){return wind},open:()=>{quiz=true;clearHits()},close:()=>{quiz=false},
        answer:i=>{const ok=qb.answer(i);if(ok!=null)answered(ok)},pick:i=>{if(choose){boost(me,choose[i].id);choose=null}},warp:(x,y)=>{me.x=x;me.y=y;me.vx=me.vy=0;me.on=null;me.lad=null},pf,jump:()=>{dj=true},
        buyHat,openHats:()=>{hats=hatItems()},closeHats:()=>{hats=null}}},
      update(dt){t+=dt;pops=pops.filter(p=>(p.t+=dt)<1);parts=A.stepParts(parts,dt,220);if(done)return;if(pre>0){pre-=dt;env.taps.length=0;return}
        time-=dt;if(time<=0){end();return}
        recT-=dt;if(recT<=0){recT=.2;ghostRec.push(Math.round(me.x),Math.round(me.y))}
        windT-=dt;if(windT<=0){if(wind){wind=0;windT=3+Math.random()*3}else{wind=Math.random()<.5?-1:1;windT=2.2}}
        for(const c of cpus){if(c.done)continue;c.t-=dt;c.h+=28*c.pace*dt*(.6+Math.random()*.8);if(c.t<=0){c.t=4+Math.random()*5;if(Math.random()<c.err*(hard?1.3:1)){c.h=Math.max(c.cp,c.h-150-Math.random()*250);}}
          if(c.h-c.cp>(hard?1300:820)&&Math.random()<dt)c.cp=c.h;if(c.h>=TOP){c.done=1;c.h=TOP;finishers.push({name:c.name,h:TOP});pop(c.name+' reached space!','#ff8fb1')}}
        if(hats){const i=pickIn(env,prev,crect);if(env.hit('pet')||env.hit('jump')){hats=null;clearHits()}else if(i>=0)buyHat(i);prev={...env.keys};return}
        if(env.hit('pet')&&!two&&(me.on||me.lad)){quiz=!quiz;choose=null;clearHits()}else if(quiz&&!me.on&&!me.lad)quiz=false;
        const k=env.keys,c1={mx:0,my:0,jump:false};
        if(quiz){if(choose){const i=pickIn(env,prev,crect);if(i>=0){boost(me,choose[i].id);choose=null}}else qb.step(dt,answered)}
        else{c1.mx=(k.right?1:0)-(k.left?1:0);c1.my=(k.up?-1:0)+(k.down?1:0);c1.jump=env.hit('jump')||dj;dj=false;const up=env.hit('up'),dn=env.hit('down');
          if(dn&&me.on===P[0]&&!two){hats=hatItems();clearHits();return}
          if(up&&!me.lad&&!LAD.find(L=>Math.abs(me.x-L.x)<16&&me.y<=L.y1+2&&me.y>=L.y2-2))c1.jump=true}
        stepP(me,c1,dt);
        if(p2){const k2=env.keys2,c2={mx:(k2.right?1:0)-(k2.left?1:0),my:(k2.up?-1:0)+(k2.down?1:0),jump:env.pressed2()||dj2};dj2=false;
          if(k2.up&&!prev2.up&&!p2.lad&&!LAD.find(L=>Math.abs(p2.x-L.x)<16&&p2.y<=L.y1+2&&p2.y>=L.y2-2))c2.jump=true;prev2={...k2};stepP(p2,c2,dt)}
        for(const q of P){q.lx=pf(q);if(q.gone>0){q.gone-=dt;if(q.gone<=0)q.cr=0}}
        for(const e of ENE){e.x+=e.dir*e.sp*dt;if(e.x<-20)e.dir=1;if(e.x>W+20)e.dir=-1}
        fallT-=dt;if(fallT<=0){fallT=1.6+Math.random()*1.6;for(const p of PL){const z=zoneOf(p.y);if(z===1&&!p.win)falls.push({k:'snow',x:20+Math.random()*(W-40),y:p.y-env.viewH*.7,vx:0,vy:160});if(z===3&&!p.win)falls.push({k:'meteor',x:Math.random()*W,y:p.y-env.viewH*.7,vx:(Math.random()<.5?-1:1)*70,vy:190})}}
        falls=falls.filter(f=>{f.x+=f.vx*dt;f.y+=f.vy*dt;return PL.some(p=>f.y<p.y+env.viewH)&&f.y<60});
        boss.x=W/2+Math.sin(t*.9)*(W*.32);
        if(PL.some(p=>p.y<-TOP+700&&!p.win)){boss.cd-=dt;if(boss.cd<=0){boss.cd=hard?.9:1.3;shots.push({x:boss.x,y:boss.y+30,vy:300});A.sfx('click')}}
        shots=shots.filter(s=>(s.y+=s.vy*dt)<-TOP+800);
        for(const p of PL){if(p.out||p.win)continue;const cy=p.y-14;
          for(const e of ENE)if(Math.abs(e.x-p.x)<16&&Math.abs(e.y-cy)<16)knock(p,e.dir);
          for(const f of falls)if(Math.abs(f.x-p.x)<16&&Math.abs(f.y-cy)<18){knock(p,f.vx?Math.sign(f.vx):(p.x<f.x?-1:1));f.y=99999}
          for(const s of shots)if(Math.abs(s.x-p.x)<12&&Math.abs(s.y-cy)<18){knock(p,p.x<s.x?-1:1);s.y=99999}}
        if(lavaMode&&t>8){lava-=(12+Math.min(10,t/20))*dt;for(const p of PL){if(!p.out&&!p.win&&p.y>lava-4){p.out=1;A.sfx('lose');pop((two?(p===me?'P1':'P2'):'You')+' got caught by the lava!','#ff8f5a');if(PL.every(o=>o.out||o.win))end()}}}
        for(const p of PL){const tc=p.y-(two?env.viewH*.33:env.viewH*.6);p.cam+=(tc-p.cam)*Math.min(1,5*dt)}
        prev={...k}},
      hud(){return two?[['P1',Math.round(-me.y/10)+' m'],['P2',Math.round(-p2.y/10)+' m']]:[['height',Math.round(-me.y/10)+' m'],['⚡',String(me.energy)]]},
      draw(ctx,vh){
        if(two){const h=vh/2;ctx.save();ctx.beginPath();ctx.rect(0,0,W,h);ctx.clip();scene(ctx,h,me,0);ctx.restore();ctx.save();ctx.translate(0,h);ctx.beginPath();ctx.rect(0,0,W,h);ctx.clip();scene(ctx,h,p2,1);ctx.restore();
          ctx.fillStyle='#0e2f3a';ctx.fillRect(0,h-2,W,4);ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillStyle='#ffe48a';ctx.fillText('Player 1 '+(me.win?'🏆':''),8,16);ctx.fillText('Player 2 '+(p2.win?'🏆':''),8,h+16);
          ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('⏱ '+fmtT(Math.max(0,300-time)),W/2,16);popDraw(ctx,pops,vh*.5);preDraw(ctx,vh);return}
        scene(ctx,vh,me,0);
        const bx=W-16,bt=40,bh=vh-120,z=zoneOf(me.y);ctx.fillStyle='#0e2f3a55';ctx.fillRect(bx-3,bt,6,bh);const dot=(h,col,lab,i)=>{const yy=bt+bh*(1-Math.min(1,h/TOP));ctx.fillStyle=col;ctx.beginPath();ctx.arc(bx,yy,6,0,7);ctx.fill();ctx.fillStyle=z===3?'#fff':'#0e2f3a';ctx.font='800 8px Nunito,sans-serif';ctx.textAlign='right';ctx.fillText(lab,bx-9,yy+3+i*9)};
        cpus.forEach((c,i)=>dot(c.h,c.look.body,c.name,i));if(lavaMode)dot(-lava,'#ff6a1f','lava',0);dot(-me.y,'#ffc93c','You',0);
        ctx.fillStyle='#0e2f3acc';ctx.fillRect(0,0,W,26);ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(`${SKZ[z][0]} · ⚡ ${me.energy} · 🪙 ${me.coins} · ⏱ ${fmtT(Math.max(0,300-time))}${daily?' · DAILY':''}${hard?' · HARD':''}${lavaMode?' · LAVA':''}`,W/2,17);
        if(hats){ctx.fillStyle='#0e2f3ae0';ctx.fillRect(0,vh*.38,W,vh*.62);crect=drawChoose(ctx,`Hats and trails · ${SV.coins} coins`,hats,20,vh*.38+10,W-40,Math.min(280,vh*.56));ctx.fillStyle='#ffe48a';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Jump or ❓ to close',W/2,vh-10)}
        else if(quiz){ctx.fillStyle='#0e2f3ae0';ctx.fillRect(0,vh*.38,W,vh*.62);ctx.fillStyle='#ffe48a';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Right answers = ⚡ energy. Press ❓ again to climb',W/2,vh*.38+16);
          if(choose)crect=drawChoose(ctx,'Pick a power-up!',choose,20,vh*.38+24,W-40,Math.min(270,vh*.56));else qb.draw(ctx,20,vh*.38+26,W-40,Math.min(260,vh*.56))}
        else{ctx.fillStyle=z===3?'#fff':'#0e2f3a';ctx.font='700 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(me.y>-30?'▼ = hat and trail stand · Jump to climb':`Jump to climb · ▲ on ladders · flags cost ${FLAGC} ⚡ · ❓ = questions`,W/2,vh-6)}
        popDraw(ctx,pops,vh*.2);preDraw(ctx,vh)}
    };
    function preDraw(ctx,vh){if(pre>0){ctx.font='400 36px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.textAlign='center';const s=lavaMode?'The lava is rising!':'Don\'t look down!';ctx.strokeText(s,W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.4)}}
    function scene(ctx,vh,F){const cam=F.cam+(two?-env.viewH*.08:0),z=zoneOf(F.y),Z=SKZ[z],g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,Z[1]);g.addColorStop(1,z===3?'#2a2a5a':'#ffffff');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
      if(z>=2){ctx.fillStyle='#ffffff';for(let i=0;i<40;i++){const sx=(i*89)%W,sy=((i*137-cam*.1)%vh+vh)%vh;ctx.globalAlpha=z===3?.8:.25;ctx.fillRect(sx,sy,2,2)}ctx.globalAlpha=1}
      if(z===3){ctx.fillStyle='#c8a0ff';ctx.beginPath();ctx.arc(W*.75,90,26,0,7);ctx.fill();ctx.strokeStyle='#ffe0a0';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(W*.75,90,40,9,-.3,0,7);ctx.stroke()}
      else{ctx.fillStyle='#ffffffa0';for(let i=0;i<6;i++){const cy=((i*173-cam*.3)%(vh+60)+vh+60)%(vh+60)-30,cx=(i*97+t*6)%(W+80)-40;ctx.beginPath();ctx.ellipse(cx,cy,34,11,0,0,7);ctx.ellipse(cx+20,cy-5,22,11,0,0,7);ctx.fill()}}
      if(z===1){ctx.fillStyle='#ffffff';for(let i=0;i<30;i++){const sx=((i*53+t*(40+wind*160))%W+W)%W,sy=(i*71+t*50)%vh;ctx.fillRect(sx,sy,2,2)}}
      const Y=yy=>yy-cam,vis=yy=>{const v=Y(yy);return v>-40&&v<vh+40};
      for(const L of LAD){const y1=Y(L.y1),y2=Y(L.y2);if(y1<-10||y2>vh+10)continue;if(L.k==='ladder'){ctx.strokeStyle='#8a5a3a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(L.x-9,y1);ctx.lineTo(L.x-9,y2);ctx.moveTo(L.x+9,y1);ctx.lineTo(L.x+9,y2);ctx.stroke();ctx.lineWidth=2;for(let yy=y2+8;yy<y1;yy+=14){ctx.beginPath();ctx.moveTo(L.x-9,yy);ctx.lineTo(L.x+9,yy);ctx.stroke()}}
        else{ctx.strokeStyle='#c8a06a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(L.x,y2);ctx.quadraticCurveTo(L.x+Math.sin(t*2)*12,(y1+y2)/2,L.x+Math.sin(t*2)*6,y1);ctx.stroke()}}
      for(const p of P){const y=Y(p.y);if(y<-20||y>vh+20||p.gone>0)continue;const x=pf(p),zz=SKZ[p.z||0];
        if(p.k==='ground'){ctx.fillStyle='#8ad07a';ctx.fillRect(0,y,W,vh);if(!two){ctx.fillStyle='#8a5a3a';ctx.fillRect(30,y-34,40,34);ctx.fillStyle='#ff4d6d';ctx.fillRect(26,y-40,48,8);ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('🎩',50,y-14);ctx.fillStyle='#0e2f3a';ctx.font='800 9px Nunito,sans-serif';ctx.fillText('▼ Hat stand',50,y-46)}continue}
        if(p.k==='mush'){ctx.fillStyle='#f4e8d8';ctx.fillRect(x-6,y,12,12);ctx.fillStyle='#ff4d6d';ctx.beginPath();ctx.ellipse(x,y+2,p.w/2,12,0,Math.PI,0);ctx.fill();ctx.fillStyle='#fff';for(const dx of[-.25,0,.25]){ctx.beginPath();ctx.arc(x+dx*p.w,y-5,3,0,7);ctx.fill()}continue}
        ctx.fillStyle=p.k==='crumble'?'#c8a07a':p.k==='move'?'#7fb8ff':p.k==='ice'?'#a8e4ff':p.k==='tele'?'#8a5ad8':p.k==='secret'?'#a87a4a':p.k==='top'?'#ffd34a':zz[3];ctx.globalAlpha=p.k==='crumble'&&p.cr>0?1-p.cr*.5:1;const sh=p.k==='crumble'&&p.cr>0?Math.sin(t*60)*2:0;
        ctx.beginPath();ctx.roundRect(x-p.w/2+sh,y,p.w,12,5);ctx.fill();ctx.fillStyle=p.k==='ice'?'#ffffff':p.k==='tele'?'#d8c8ff':zz[2];ctx.beginPath();ctx.roundRect(x-p.w/2+sh,y,p.w,5,3);ctx.fill();ctx.globalAlpha=1;
        if(p.k==='spring'){ctx.strokeStyle='#ffd34a';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<4;i++){ctx.moveTo(x-10,y-2-i*4);ctx.lineTo(x+10,y-4-i*4)}ctx.stroke();ctx.fillStyle='#ff4d6d';ctx.fillRect(x-12,y-18,24,4)}
        if(p.k==='tele'){ctx.strokeStyle='#d8c8ff';ctx.lineWidth=2;ctx.globalAlpha=.5+.4*Math.sin(t*6);ctx.beginPath();ctx.ellipse(x,y-6,p.w/2-6,6,0,0,7);ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.font='800 8px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('TELEPORT ▲',x,y-14)}
        if(p.k==='secret'&&p.chest){ctx.fillStyle='#8a5a2a';ctx.fillRect(x-10,y-14,20,14);ctx.fillStyle='#ffd34a';ctx.fillRect(x-10,y-9,20,3);ctx.fillRect(x-2,y-11,4,6)}
        if(p.k==='ice'){ctx.fillStyle='#ffffffaa';ctx.fillRect(x-p.w/4,y+6,8,2);ctx.fillRect(x+p.w/6,y+7,6,2)}
        if(p.k==='flag'){ctx.fillStyle='#4a3024';ctx.fillRect(x+p.w/2-14,y-30,3,30);ctx.fillStyle=F.cp===p?'#7ee08a':'#ff4d6d';ctx.beginPath();ctx.moveTo(x+p.w/2-11,y-30);ctx.lineTo(x+p.w/2+4,y-25);ctx.lineTo(x+p.w/2-11,y-20);ctx.fill()}
        if(p.k==='top'){ctx.font='34px sans-serif';ctx.textAlign='center';ctx.fillText('🚀',x+p.w/2-24,y-4);ctx.fillStyle='#ffe48a';ctx.font='400 16px "Lilita One",sans-serif';ctx.fillText('THE TOP',x-20,y-10)}}
      for(const c of COINS){if(c.got||!vis(c.y))continue;const y=Y(c.y);ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.ellipse(c.x,y+Math.sin(t*3+c.x)*2,6*Math.abs(Math.cos(t*3+c.x))+1.5,6,0,0,7);ctx.fill()}
      for(const it of ITEMS){if(it.got||!vis(it.y))continue;const y=Y(it.y)+Math.sin(t*3)*3;ctx.fillStyle='#8a8aa0';ctx.beginPath();ctx.roundRect(it.x-7,y-10,14,18,4);ctx.fill();ctx.fillStyle='#ff6a1f';ctx.beginPath();ctx.moveTo(it.x-5,y+8);ctx.lineTo(it.x,y+16+Math.sin(t*20)*3);ctx.lineTo(it.x+5,y+8);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 7px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('JET',it.x,y)}
      for(const e of ENE){if(!vis(e.y))continue;const y=Y(e.y),f=Math.sin(t*12+e.x)*5;ctx.fillStyle='#4a4a5a';ctx.beginPath();ctx.ellipse(e.x,y,10,7,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(e.x-4,y);ctx.lineTo(e.x-14,y-8+f);ctx.lineTo(e.x+2,y-2);ctx.moveTo(e.x+4,y);ctx.lineTo(e.x+14,y-8+f);ctx.lineTo(e.x-2,y-2);ctx.fill();ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.moveTo(e.x+e.dir*9,y-1);ctx.lineTo(e.x+e.dir*15,y+1);ctx.lineTo(e.x+e.dir*9,y+3);ctx.fill()}
      for(const f of falls){if(!vis(f.y))continue;const y=Y(f.y);if(f.k==='snow'){ctx.fillStyle='#ffffff';ctx.strokeStyle='#a8c8e0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,y,9,0,7);ctx.fill();ctx.stroke()}else{ctx.fillStyle='#ff8a3a55';ctx.beginPath();ctx.moveTo(f.x-6,y-4);ctx.lineTo(f.x-f.vx*.25,y-40);ctx.lineTo(f.x+6,y+4);ctx.fill();ctx.fillStyle='#8a5a4a';ctx.beginPath();ctx.arc(f.x,y,9,0,7);ctx.fill();ctx.fillStyle='#ff8a3a';ctx.beginPath();ctx.arc(f.x-2,y-2,3,0,7);ctx.fill()}}
      if(vis(boss.y)){const y=Y(boss.y);ctx.fillStyle='#8a9aaa';ctx.beginPath();ctx.roundRect(boss.x-26,y-24,52,44,10);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(boss.x-18,y-14,36,14);ctx.fillStyle=Math.sin(t*6)>0?'#ff4d6d':'#ff8f8f';ctx.fillRect(boss.x-14,y-10,10,6);ctx.fillRect(boss.x+4,y-10,10,6);
        ctx.fillStyle='#5a6a7a';ctx.fillRect(boss.x-2,y-34,4,10);ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.arc(boss.x,y-36,4,0,7);ctx.fill();ctx.fillStyle='#7fd3ff88';ctx.beginPath();ctx.ellipse(boss.x,y+26,22,6,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('ROBO-GUARD',boss.x,y-44)}
      for(const s of shots){if(!vis(s.y))continue;ctx.fillStyle='#ff4d6d';ctx.fillRect(s.x-2,Y(s.y)-10,4,16)}
      if(lavaMode){const ly=Y(lava);if(ly<vh){ctx.fillStyle='#ff6a1f';ctx.beginPath();ctx.moveTo(0,vh);for(let x=0;x<=W;x+=10)ctx.lineTo(x,ly+Math.sin(x*.08+t*4)*4);ctx.lineTo(W,vh);ctx.fill();ctx.fillStyle='#ffd27a';for(let i=0;i<8;i++){ctx.beginPath();ctx.arc((i*61+t*20)%W,ly+8+Math.sin(t*3+i)*3,3,0,7);ctx.fill()}}}
      if(ghost&&ghost.pts){const i=Math.min(ghost.pts.length/2-1,Math.floor((300-time)/.2))*2;if(i>=0&&vis(ghost.pts[i+1])){ctx.save();ctx.globalAlpha=.35;ctx.translate(ghost.pts[i],Y(ghost.pts[i+1]));A.drawAvatar(ctx,env.look,1,0,false);ctx.restore();ctx.fillStyle='#ffffffaa';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('ghost',ghost.pts[i],Y(ghost.pts[i+1])+12)}}
      A.drawParts(ctx,parts.map(q=>({...q,y:q.y-cam})));
      for(const p of PL){if(p.out)continue;if(!two&&env.look.pet&&env.look.pet!=='none'&&A.drawPet){ctx.save();ctx.translate(p.pp.x,Y(p.pp.y)-4);ctx.scale(.8,.8);try{A.drawPet(ctx,env.look.pet,p.face)}catch(e){}ctx.restore()}
        ctx.save();ctx.translate(p.x,Y(p.y));if(p.stun>0)ctx.rotate(Math.sin(t*30)*.2);A.drawAvatar(ctx,{...p.look,pet:'none'},p.face,0,!p.on&&!p.lad);const H=!two||p===me?SHOP.find(h=>h[0]===SV.hat):null;if(H){ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText(H[1],0,-36)}ctx.restore()}
      if(wind&&z===1){ctx.fillStyle='#0e2f3a';ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(wind>0?'WIND →→→':'←←← WIND',W/2,52)}}
  }
});
A.TROPHIES.push({id:'skysteps',name:'Sky high',desc:'Reach space first in Sky Steps',gold:100,test:e=>e.game==='skysteps'&&e.cleared});
})();
