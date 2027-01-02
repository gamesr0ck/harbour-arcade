// Ship Clash: you and CPUs battle on the deck of a ship. Weapons: sword, spear, bow and arrows, energy blade
// (our own glowing blade), plus a shield on the Shield button and deck cannons you can fire. Pirate cannonballs
// rain from an enemy ship. Free-for-all or 2 vs 2 teams. Weapon crates and hearts appear on deck.
(()=>{
const A=Arcade,W=A.W,HP=120,TIME=99;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.8,think:.55,err:.35},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.86,think:.45,err:.27},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.92,think:.36,err:.2}];
const KAI={name:'Kai',look:{body:'#f2c14e',hat:'cap'},pace:.88,think:.42,err:.25};
// range: reach in px, arc: swing width in radians, cd: seconds between attacks
const WEP={
  sword:{name:'Sword',dmg:12,range:34,arc:2.2,cd:.36,kb:180,col:'#d9e2ea'},
  spear:{name:'Spear',dmg:11,range:58,arc:.7,cd:.5,kb:240,col:'#c8885a'},
  bow:{name:'Bow and arrows',dmg:9,range:170,cd:.55,kb:120,col:'#8a5a2b',shoot:true},
  blade:{name:'Energy blade',dmg:17,range:38,arc:2.4,cd:.3,kb:220,col:'#5ff0ff',glow:true}};
const WK=['sword','spear','bow','blade'];
const BLADECOL=['#5ff0ff','#ff5ad8','#9bff5a','#ffd34a'];
// The numbers for the stat book (js/books.js)
A.STATS.shipclash={HP,WEP,RIVALS};
A.register({
  id:'shipclash',name:'Ship Clash',tag:'Battle CPUs on a ship with swords, shields, spears, bows, cannons and energy blades!',
  blurb:'Fight on the deck of a pirate ship. Swing a sword, poke with a spear, shoot arrows or slash with a glowing energy blade. Hold up your shield to block, and fire the deck cannons at your rivals. Watch out for cannonballs from the enemy ship! Grab weapon crates and hearts. Free-for-all or 2 vs 2 teams.',
  how:['Move with the arrow keys or WASD','Attack with Space or M (it turns toward the nearest rival)','Hold Shield (or X) to block hits from the front. With the sword, your shield also comes up by itself each time you swing','Stand next to a deck cannon and Attack to fire it','Red circles = enemy cannonballs coming, move away!','Walk over crates to get a new weapon, hearts heal you'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Attack',petLabel:'Shield',topdown:true,powers:true,online:true,netOpts:['shipMode','shipBalls'],fmt:s=>s+(s===1?' knockout':' knockouts'),
  opts:[{key:'shipMode',label:'Which battle?',items:['Free-for-all','Team 2 vs 2']},
        {key:'shipWeapon',label:'Start with',items:['Sword','Spear','Bow and arrows','Energy blade']},
        {key:'shipBalls',label:'Enemy cannonballs',items:['Some','Lots','None']}],
  thumb(c,w,h){c.fillStyle='#2a6f8f';c.fillRect(0,0,w,h);c.fillStyle='#a8743f';c.beginPath();c.moveTo(w/2,4);c.lineTo(w-14,30);c.lineTo(w-14,h-6);c.lineTo(14,h-6);c.lineTo(14,30);c.closePath();c.fill();
    c.strokeStyle='#5a3a1f';c.lineWidth=1;for(let y=34;y<h;y+=9){c.beginPath();c.moveTo(16,y);c.lineTo(w-16,y);c.stroke()}
    c.save();c.translate(42,66);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(82,60);A.drawAvatar(c,RIVALS[1].look,-1,0,false);c.restore();
    c.save();c.shadowColor='#5ff0ff';c.shadowBlur=8;c.strokeStyle='#bffaff';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(50,52);c.lineTo(66,26);c.stroke();c.restore();
    c.strokeStyle='#d9e2ea';c.lineWidth=3;c.beginPath();c.moveTo(74,50);c.lineTo(60,28);c.stroke()},
  create(env){A.tune(RIVALS);A.tune([KAI]);
    const st=env.stats,top=40,H=env.viewH,bot=H-16,mode=A.opt('shipMode'),ballLv=A.opt('shipBalls');
    const cx=W/2,dT=top+14,dB=bot-6,AW=W/2-30,DH=dB-dT;
    const halfW=y=>{const t=(y-dT)/120;return t<1?24+(AW-24)*Math.sqrt(Math.max(0,t)):AW};
    const masts=[{x:cx,y:dT+DH*.36,r:13},{x:cx,y:dT+DH*.74,r:13}];
    const cannons=[.47,.86].flatMap(f=>[-1,1].map(s=>({x:cx+s*(AW-10),y:dT+DH*f,dir:-s,cd:0})));
    const mk=(name,look,x,y,ai,team,wep)=>({name,look,x,y,vx:0,vy:0,kx:0,ky:0,hp:HP,max:HP,ang:-Math.PI/2,face:1,cd:0,hurt:0,swing:0,out:false,ai,kos:0,hits:0,team,
      wep,col:BLADECOL[Math.floor(Math.random()*4)],sh:1,block:false,r:14,frozen:0,slow:0,ink:0,turbo:0,think:0,tx:x,ty:y,tgt:null,blockT:0});
    const myW=WK[A.opt('shipWeapon')]||'sword';
    const net=A.net&&A.net.game==='shipclash'?A.net:null,guest=net&&net.role==='guest';
    let me=mk('You',env.look,cx-60,dB-60,null,0,myW);me.isMe=true;me.col='#5ff0ff';
    const cpuW=()=>['sword','spear','bow','sword','spear','bow','blade'][Math.floor(Math.random()*7)];
    let people=[me];
    if(mode===1){people.push(mk(KAI.name,KAI.look,cx+60,dB-60,KAI,0,cpuW()),mk(RIVALS[0].name,RIVALS[0].look,cx-60,dT+150,RIVALS[0],1,cpuW()),mk(RIVALS[1].name,RIVALS[1].look,cx+60,dT+150,RIVALS[1],1,cpuW()))}
    else{const sp=[[cx+70,dB-60],[cx-70,dT+160],[cx+70,dT+160]];RIVALS.forEach((r,i)=>people.push(mk(r.name,r.look,sp[i][0],sp[i][1],r,i+1,cpuW())))}
    // online: the friend takes Kai's place (team) or Pip's place (free-for-all)
    const fi=net?1:-1;if(net){const f=people[1];f.name=net.friendName;f.look=net.friendLook||A.P2LOOK;f.ai=null;f.isFriend=true;f.col='#ff5ad8'}
    const friend=net?people[1]:null;
    const foes=e=>people.filter(o=>!o.out&&o!==e&&o.team!==e.team);
    const PW=A.makePowers(env,{me,rivals:people.filter(e=>e.team!==0),pos:e=>({x:e.x,y:e.y})});
    if(guest){me.isMe=false;me.name=net.friendName;me.look=net.friendLook||A.P2LOOK;friend.isMe=true;friend.isFriend=false;friend.name='You';friend.look=env.look;me=friend}
    let snapT=0,lastHp=HP;
    let t=0,pre=1.4,done=false,tt=0,arrows=[],balls=[],marks=[],rings=[],crates=[],parts=[],pops=[],order=[],markT=7,crateT=5,banner=null,slashes=[];
    const pop=(x,y,txt,c)=>pops.push({x,y,txt,c,t:0});
    const live=()=>people.filter(e=>!e.out);
    function clampDeck(e){e.y=Math.max(dT+18,Math.min(dB-10,e.y));const hw=halfW(e.y)-e.r;e.x=Math.max(cx-hw,Math.min(cx+hw,e.x));
      for(const m of masts){const dx=e.x-m.x,dy=e.y-m.y,d=Math.hypot(dx,dy),min=m.r+e.r;if(d<min&&d>0.01){e.x=m.x+dx/d*min;e.y=m.y+dy/d*min}}}
    const nearest=e=>{let b=null,bd=1e9;for(const o of foes(e)){const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<bd){bd=d;b=o}}return b?{o:b,d:bd}:null};
    const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;return Math.abs(d)};
    function damage(v,amt,src,fx,fy,kb){if(v.out||pre>0)return 0;
      const from=Math.atan2(fy-v.y,fx-v.x);
      if((v.block||v.guard>0)&&angDiff(from,v.ang)<1.5){amt*=.2;kb*=.3;A.puff(parts,v.x+Math.cos(v.ang)*16,v.y-10+Math.sin(v.ang)*16,6,'#ffe48a',90);if(v.isMe||src&&src.isMe)A.sfx('stomp');pop(v.x,v.y-40,'Blocked!','#ffe48a')}
      else{A.puff(parts,v.x,v.y-12,8,v.isMe?'#ff8fb1':'#fff',110);if(v.isMe||src&&src.isMe)A.sfx('hit')}
      amt=Math.round(amt*(v.isMe?1/(1+(st.armor||0)*.1):1));v.hp-=amt;v.hurt=.25;
      const a=Math.atan2(v.y-fy,v.x-fx);v.kx+=Math.cos(a)*kb;v.ky+=Math.sin(a)*kb;
      if(src&&src!==v){src.hits++}
      if(v.hp<=0){v.hp=0;v.out=true;order.unshift(v);A.puff(parts,v.x,v.y-10,20,'#ffc93c',160);A.sfx('boom');
        if(src&&src!==v){src.kos++;pop(v.x,v.y-46,(src.isMe?'You':src.name)+' knocked out '+(v.isMe?'you':v.name)+'!','#ffc93c')}
        else pop(v.x,v.y-46,(v.isMe?'You were':v.name+' was')+' knocked out!','#ffc93c')}
      return amt}
    function attack(e){if(e.cd>0||e.block||e.frozen>0)return;
      const cn=cannons.find(c=>Math.hypot(c.x-e.x,c.y-e.y)<30);
      if(cn){if(cn.cd<=0){cn.cd=4;e.cd=.5;balls.push({x:cn.x+cn.dir*14,y:cn.y,vx:cn.dir*330,by:e,hit:new Set()});A.puff(parts,cn.x+cn.dir*16,cn.y,12,'#ddd',90);A.sfx('boom');return}
        else if(e.isMe){pop(cn.x,cn.y-24,'Reloading...','#fff');e.cd=.3;return}}
      const W0=WEP[e.wep],n=nearest(e);
      if(n&&n.d<W0.range+80)e.ang=Math.atan2(n.o.y-e.y,n.o.x-e.x);
      e.face=Math.cos(e.ang)<0?-1:1;e.cd=W0.cd;e.swing=.22;if(e.wep==='sword')e.guard=.45;
      if(W0.shoot){arrows.push({x:e.x+Math.cos(e.ang)*16,y:e.y-12+Math.sin(e.ang)*16,vx:Math.cos(e.ang)*390,vy:Math.sin(e.ang)*390,by:e,t:0});if(e.isMe)A.sfx('jump');return}
      slashes.push({x:e.x,y:e.y-12,ang:e.ang,arc:W0.arc,r:W0.range+6,col:W0.glow?e.col:'#ffffff',t:0,glow:W0.glow});
      if(e.isMe)A.sfx(W0.glow?'zap':'click');
      for(const o of foes(e)){const d=Math.hypot(o.x-e.x,o.y-e.y);if(d>W0.range+o.r)continue;const a=Math.atan2(o.y-e.y,o.x-e.x);if(angDiff(a,e.ang)>W0.arc/2+.25)continue;
        damage(o,W0.dmg,e,e.x,e.y,W0.kb)}
      if(W0.glow)for(const ar of arrows){if(ar.by.team===e.team)continue;const d=Math.hypot(ar.x-e.x,ar.y-12-e.y+12);if(d<W0.range+14){ar.vx*=-1.1;ar.vy*=-1.1;ar.by=e;pop(ar.x,ar.y-10,'Deflect!','#5ff0ff')}}}
    function cpu(e,dt){const ai=e.ai;e.think-=dt;
      const n=nearest(e);if(!n)return{mx:0,my:0};const o=n.o,W0=WEP[e.wep];
      // pick up a nearby crate if wanted
      let goal=null;const cr=crates.find(c=>Math.hypot(c.x-e.x,c.y-e.y)<120&&(c.k==='heart'?e.hp<60:WK.indexOf(c.k)>WK.indexOf(e.wep)));
      if(cr)goal={x:cr.x,y:cr.y};
      // dodge cannonball marks
      const mk0=marks.find(m=>Math.hypot(m.x-e.x,m.y-e.y)<m.r+16);
      if(mk0&&Math.random()>ai.err*.6)goal={x:e.x+(e.x-mk0.x)*2,y:e.y+(e.y-mk0.y)*2};
      if(!goal){const want=W0.shoot?140:W0.range*.7;const a=Math.atan2(e.y-o.y,e.x-o.x)+(e.ai.side||(e.ai.side=Math.random()<.5?-.6:.6));
        if(e.think<=0){e.think=ai.think*A.rnd(.6,1.4);e.tx=o.x+Math.cos(a)*want;e.ty=o.y+Math.sin(a)*want;
          // sometimes go fire a cannon if a rival is across the deck in its line
          const cn=cannons.find(c=>c.cd<=0&&Math.hypot(c.x-e.x,c.y-e.y)<90&&Math.abs(o.y-c.y)<26);if(cn&&Math.random()<.6){e.tx=cn.x-cn.dir*6;e.ty=cn.y}}
        goal={x:e.tx,y:e.ty}}
      // shield when a rival is swinging close or an arrow is coming
      const threat=foes(e).some(f=>f.swing>0&&Math.hypot(f.x-e.x,f.y-e.y)<WEP[f.wep].range+30)||arrows.some(a=>a.by.team!==e.team&&Math.hypot(a.x-e.x,a.y-e.y)<70);
      if(threat&&e.sh>.3&&Math.random()<(1-ai.err)*dt*14)e.blockT=.45;
      e.blockT-=dt;e.block=e.blockT>0&&e.sh>0;
      if(e.block)e.ang=Math.atan2(o.y-e.y,o.x-e.x);
      const atCannon=cannons.find(c=>Math.hypot(c.x-e.x,c.y-e.y)<30&&c.cd<=0&&Math.abs(o.y-c.y)<30);
      if(!e.block&&(atCannon||n.d<W0.range+o.r-2)&&Math.random()<dt*(1.6+(1-ai.err)*3))attack(e);
      const dx=goal.x-e.x,dy=goal.y-e.y,d=Math.hypot(dx,dy);return d<6?{mx:0,my:0}:{mx:dx/d,my:dy/d}}
    function end(){if(done)return;done=true;
      let place,title;
      const ranking=[...live().sort((a,b)=>b.hp-a.hp),...order];
      if(mode===1){const myTeamUp=live().some(e=>e.team===0),theirUp=live().some(e=>e.team===1);
        const myHp=people.filter(e=>e.team===0).reduce((s,e)=>s+e.hp,0),thHp=people.filter(e=>e.team===1).reduce((s,e)=>s+e.hp,0);
        const win=myTeamUp&&(!theirUp||myHp>thHp);place=win?1:2;title=win?'Your crew wins!':'Your crew lost!'}
      else{place=ranking.indexOf(me)+1;title=place===1?'Captain of the ship!':me.out?'Knocked out!':'Time up!'}
      const rows=ranking.map(e=>[(e.isMe?'You':e.name)+(mode===1&&e.team===0?' (your crew)':''),(e.out?'out':e.hp+' HP')+' · '+WEP[e.wep].name]);
      if(net){let fp,ft;if(mode===1){fp=place;ft=place===1?'Your crew wins!':'Your crew lost!'}else{fp=ranking.indexOf(friend)+1;ft=fp===1?'Captain of the ship!':friend.out?'Knocked out!':'Time up!'}
        const fr=ranking.map(e=>[(e===friend?'You':e.isMe?net.friendName:e.name)+(mode===1&&e.team===0?' (your crew)':''),(e.out?'out':e.hp+' HP')+' · '+WEP[e.wep].name]);
        net.send({fin:{place:fp,title:ft,kos:friend.kos,hits:friend.hits,wep:friend.wep,rows:fr}})}
      env.finish({place,score:me.kos,big:['','1st','2nd','3rd','4th'][place]||'',title,cleared:place===1,
        lines:[`Knockouts: ${me.kos} · hits landed: ${me.hits}`,`You ended with: ${WEP[me.wep].name}`],
        extra:`<ol class="stand">${rows.map(r=>`<li class="${r[0].startsWith('You')?'me':''}"><span>${r[0]}</span><span>${r[1]}</span></li>`).join('')}</ol>`,
        gold:[0,45,25,12,4][place]+me.kos*10+Math.round(me.hits*1.5),delay:1300})}
    const r1=v=>Math.round(v*10)/10;
    function snap(){return{t:r1(t),pre:r1(pre),dT,DH,P:people.map(e=>[r1(e.x),r1(e.y),e.hp,r1(e.ang),e.face,r1(e.swing),e.block?1:0,e.out?1:0,e.wep,e.col,r1(e.hurt),e.kos,r1(e.guard||0),r1(e.sh),e.frozen>0?1:0]),
      A:arrows.map(a=>[r1(a.x),r1(a.y),r1(a.vx),r1(a.vy)]),B:balls.map(b=>[r1(b.x),r1(b.y),r1(b.vx)]),M:marks.map(m=>[r1(m.x),r1(m.y),m.r,r1(m.t)]),R:rings.map(q=>[r1(q.x),r1(q.y),q.r,r1(q.t)]),
      C:crates.map(c=>[r1(c.x),r1(c.y),c.k]),N:cannons.map(c=>r1(c.cd)),S:slashes.map(q=>[r1(q.x),r1(q.y),r1(q.ang),q.arc,q.r,q.col,r1(q.t),q.glow?1:0]),
      Q:pops.map(p=>[r1(p.x),r1(p.y),p.txt,p.c,r1(p.t)]),bn:banner?[banner.txt,r1(banner.t)]:0}}
    let sentAtk=0,atkN=0,sendT=0;
    function guestStep(dt){parts=A.stepParts(parts,dt,300);
      // send my buttons
      if(env.pressed())atkN++;const k=env.keys;sendT-=dt;if(sendT<=0||atkN!==sentAtk){sendT=1/30;sentAtk=atkN;net.send({in:{l:k.left?1:0,r:k.right?1:0,u:k.up?1:0,d:k.down?1:0,b:k.pet?1:0,atk:atkN}})}
      const S0=net.snap;if(S0){net.snap=null;const ys=y=>dT+(y-S0.dT)*(DH/S0.DH);t=S0.t;pre=S0.pre;
        S0.P.forEach((v,i)=>{const e=people[i];if(!e)return;[e.x,e.y,e.hp,e.ang,e.face,e.swing,e.block,e.out,e.wep,e.col,e.hurt,e.kos,e.guard,e.sh,e.frozen]=v;e.y=ys(e.y);e.block=!!e.block;e.out=!!e.out});
        arrows=S0.A.map(a=>({x:a[0],y:ys(a[1]),vx:a[2],vy:a[3],by:me,t:0}));balls=S0.B.map(b=>({x:b[0],y:ys(b[1]),vx:b[2]}));marks=S0.M.map(m=>({x:m[0],y:ys(m[1]),r:m[2],t:m[3]}));rings=S0.R.map(q=>({x:q[0],y:ys(q[1]),r:q[2],t:q[3]}));
        crates=S0.C.map(c=>({x:c[0],y:ys(c[1]),k:c[2]}));S0.N.forEach((cd,i)=>{if(cannons[i])cannons[i].cd=cd});slashes=S0.S.map(q=>({x:q[0],y:ys(q[1]),ang:q[2],arc:q[3],r:q[4],col:q[5],t:q[6],glow:!!q[7]}));
        pops=S0.Q.map(p=>({x:p[0],y:ys(p[1]),txt:String(p[2]).replace(/^You\b/,net.friendName).replace(/knocked out you!/,'knocked out '+net.friendName+'!'),c:p[3],t:p[4]}));banner=S0.bn?{txt:S0.bn[0],t:S0.bn[1]}:null;
        if(me.hp<lastHp)A.sfx('hit');lastHp=me.hp}
      if(net.fin&&!done){done=true;const f=net.fin;
        env.finish({place:f.place,score:f.kos,big:['','1st','2nd','3rd','4th'][f.place]||'',title:f.title,cleared:f.place===1,lines:[`Knockouts: ${f.kos} · hits landed: ${f.hits}`,`You ended with: ${WEP[f.wep].name}`,`&#127760; Online battle with ${A.esc(net.friendName)}`],
          extra:`<ol class="stand">${f.rows.map(r=>`<li class="${r[0].startsWith('You')?'me':''}"><span>${A.esc(r[0])}</span><span>${r[1]}</span></li>`).join('')}</ol>`,gold:[0,45,25,12,4][f.place]+f.kos*10+Math.round(f.hits*1.5),delay:600})}
      if(net.gone&&!done){done=true;env.finish({place:0,score:me.kos,big:'Connection lost',title:'Your friend left the game',lines:['The battle stopped because the connection was lost.'],gold:5,noBest:true,delay:300})}}
    return{
      get dbg(){return{me,people,friend,arrows,balls,marks,crates,cannons,masts,attack,end,halfW,dT,dB,cx,get t(){return t},get pre(){return pre}}},
      update(dt){tt+=dt;
        if(guest){guestStep(dt);return}
        if(net&&!done){snapT-=dt;if(snapT<=0){snapT=1/30;net.send({s:snap()})}}
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.2);slashes=slashes.filter(s=>(s.t+=dt)<.18);if(banner&&(banner.t-=dt)<=0)banner=null;
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        t+=dt;PW.update(dt,true);if(t>=TIME){end();return}
        const k=env.keys;if(env.pressed()&&!me.out)attack(me);
        if(friend&&!friend.out&&!friend.ai&&net.atk>0){net.atk=0;attack(friend)}
        if(net&&net.gone&&!friend.ai){friend.ai=RIVALS[0];pop(friend.x,friend.y-40,friend.name+' left, a CPU takes over','#fff')}
        for(const c of cannons)c.cd=Math.max(0,c.cd-dt);
        for(const e of people){if(e.out)continue;e.cd=Math.max(0,e.cd-dt);e.swing=Math.max(0,e.swing-dt);e.guard=Math.max(0,(e.guard||0)-dt);e.hurt=Math.max(0,e.hurt-dt);
          let mx=0,my=0;
          if(e.isMe){mx=(k.right?1:0)-(k.left?1:0);my=(k.down?1:0)-(k.up?1:0);const l=Math.hypot(mx,my);if(l){mx/=l;my/=l}e.block=!!k.pet&&e.sh>0}
          else if(e.isFriend&&!e.ai){const q=net.in||{};mx=(q.r?1:0)-(q.l?1:0);my=(q.d?1:0)-(q.u?1:0);const l=Math.hypot(mx,my);if(l){mx/=l;my/=l}e.block=!!q.b&&e.sh>0}
          else{const m=cpu(e,dt);mx=m.mx;my=m.my}
          if(e.block)e.sh=Math.max(0,e.sh-dt*.45);else e.sh=Math.min(1,e.sh+dt*.25);
          const f=PW.factor(e),sp=(e.isMe?140*st.speed:140*(e.ai?e.ai.pace:1))*Math.abs(f)*(f<0?-1:1)*(e.block?.45:1);
          if(e.frozen>0)mx=my=0;
          if(mx||my){if(!e.block)e.ang=Math.atan2(my,mx);if(mx)e.face=mx<0?-1:1}
          e.x+=(mx*sp+e.kx)*dt;e.y+=(my*sp+e.ky)*dt;e.kx*=Math.pow(.02,dt);e.ky*=Math.pow(.02,dt);clampDeck(e);
          for(const c of crates)if(!c.dead&&Math.hypot(c.x-e.x,c.y-e.y)<20){c.dead=true;
            if(c.k==='heart'){e.hp=Math.min(e.max,e.hp+25);pop(e.x,e.y-40,(e.isMe?'':e.name+': ')+'+25','#ff8fb1')}
            else{e.wep=c.k;pop(e.x,e.y-40,(e.isMe?'':e.name+': ')+WEP[c.k].name+'!',WEP[c.k].col)}
            A.puff(parts,c.x,c.y,10,'#ffc93c',100);if(e.isMe)A.sfx('coin')}}
        crates=crates.filter(c=>!c.dead);
        // fighters push apart
        const L=live();for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=a.r+b.r;if(d<min&&d>.01){const p=(min-d)/2;a.x-=dx/d*p;a.y-=dy/d*p;b.x+=dx/d*p;b.y+=dy/d*p}}
        // arrows
        for(const a of arrows){a.t+=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;
          if(a.t>1.2||a.y<dT-20||a.y>dB+20||Math.abs(a.x-cx)>halfW(Math.max(dT,a.y))+10){a.dead=true;continue}
          if(masts.some(m=>Math.hypot(m.x-a.x,m.y-a.y+12)<m.r)){a.dead=true;A.puff(parts,a.x,a.y,4,'#c8885a',60);continue}
          for(const o of people){if(o.out||o.team===a.by.team)continue;if(Math.hypot(o.x-a.x,o.y-12-a.y)<o.r+4){damage(o,WEP.bow.dmg,a.by,a.x-a.vx*.05,a.y+12-a.vy*.05,WEP.bow.kb);a.dead=true;break}}}
        arrows=arrows.filter(a=>!a.dead);
        // deck cannonballs
        for(const b of balls){b.x+=b.vx*dt;if(Math.abs(b.x-cx)>AW+20){b.dead=true;continue}
          for(const o of people){if(o.out||o===b.by||(mode===1&&o.team===b.by.team)||b.hit.has(o))continue;if(Math.hypot(o.x-b.x,o.y-12-b.y)<o.r+9){b.hit.add(o);damage(o,24,b.by,b.x-b.vx*.05,b.y+12,320)}}}
        balls=balls.filter(b=>!b.dead);
        // enemy ship cannonballs
        if(ballLv!==2){markT-=dt;if(markT<=0){markT=(ballLv===1?5:10)*A.rnd(.8,1.2);const n=ballLv===1?4:2;
            for(let i=0;i<n;i++){const y=A.rnd(dT+60,dB-20),hw=halfW(y)-16;marks.push({x:cx+A.rnd(-hw,hw),y,r:26,t:1.4})}
            banner={txt:'Cannonballs incoming!',t:1.2}}}
        for(const m of marks){m.t-=dt;if(m.t<=0){m.dead=true;rings.push({x:m.x,y:m.y,r:m.r*1.6,t:0});A.puff(parts,m.x,m.y,18,'#ffb35a',170);A.sfx('boom');
            for(const o of people)if(!o.out&&Math.hypot(o.x-m.x,o.y-m.y)<m.r+o.r*.5)damage(o,18,null,m.x,m.y,260)}}
        marks=marks.filter(m=>!m.dead);rings=rings.filter(r=>(r.t+=dt)<.5);
        // crates
        crateT-=dt;if(crateT<=0&&crates.length<3){crateT=A.rnd(5,8);const y=A.rnd(dT+60,dB-20),hw=halfW(y)-20,r=Math.random();
          let c={x:cx+A.rnd(-hw,hw),y,k:r<.3?'heart':r<.82?['sword','spear','bow'][Math.floor(Math.random()*3)]:'blade'};
          if(!masts.some(m=>Math.hypot(m.x-c.x,m.y-c.y)<30))crates.push(c)}
        // end checks
        if(me.out&&mode===0&&(!friend||friend.out||friend.ai)){end();return}
        if(mode===1){if(!live().some(e=>e.team===0)||!live().some(e=>e.team===1)){end();return}}
        else if(live().length<=1){end();return}
      },
      hud(){return[['Weapon',{sword:'Sword',spear:'Spear',bow:'Bow',blade:'Blade'}[me.wep]],['Health',me.hp],['Time',Math.max(0,Math.ceil(TIME-t))],['KOs',me.kos]]},
      draw(ctx,vh){
        A.bgFill(ctx,'#2a6f8f',W,vh);
        const path=(pad)=>{ctx.beginPath();ctx.moveTo(cx,dT-pad-8);for(let y=dT;y<=dB;y+=6)ctx.lineTo(cx+halfW(y)+pad,y);ctx.lineTo(cx+AW+pad,dB+pad);ctx.lineTo(cx-AW-pad,dB+pad);for(let y=dB;y>=dT;y-=6)ctx.lineTo(cx-halfW(y)-pad,y);ctx.closePath()};
        // waves rolling past
        ctx.strokeStyle='#ffffff22';ctx.lineWidth=2;for(let i=0;i<9;i++){const y=((i*83+tt*30)%(vh+40))-20,x=(i*137)%W;ctx.beginPath();ctx.moveTo(x-18,y);ctx.quadraticCurveTo(x,y-5,x+18,y);ctx.stroke()}
        // wake behind the stern and foam around the hull
        ctx.fillStyle='#ffffff26';for(let i=0;i<4;i++){const k=(tt*.6+i/4)%1;ctx.beginPath();ctx.ellipse(cx,dB+14+k*40,AW*(.7+k*.4),6+k*4,0,0,7);ctx.globalAlpha=1-k;ctx.fill()}ctx.globalAlpha=1;
        for(let r=0;r<2;r++){ctx.strokeStyle=`rgba(255,255,255,${.35-r*.15})`;ctx.lineWidth=3;ctx.setLineDash([10,8]);ctx.lineDashOffset=-tt*20*(r?1:-1);path(16+r*7+Math.sin(tt*2+r)*2);ctx.stroke()}ctx.setLineDash([]);
        // enemy ship, bobbing
        {const ex=W-34,ey=top+34+Math.sin(tt*1.6)*2,fl=marks.some(m=>m.t>1.25);ctx.save();ctx.translate(ex,ey);ctx.rotate(Math.sin(tt*1.3)*.05);
          ctx.fillStyle='#ffffff30';ctx.beginPath();ctx.ellipse(0,6,42,9,0,0,7);ctx.fill();
          const g=ctx.createLinearGradient(0,-6,0,8);g.addColorStop(0,'#5a3320');g.addColorStop(1,'#26140b');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-38,-4);ctx.lineTo(38,-6);ctx.lineTo(28,7);ctx.lineTo(-30,7);ctx.closePath();ctx.fill();
          ctx.fillStyle='#d9a441';for(let i=-2;i<=2;i++)ctx.fillRect(i*12-2,-2,4,3);
          ctx.strokeStyle='#2b1a10';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-6,-4);ctx.lineTo(-6,-36);ctx.moveTo(14,-4);ctx.lineTo(14,-28);ctx.stroke();
          ctx.fillStyle='#1b1b1b';ctx.beginPath();ctx.moveTo(-6,-34);ctx.quadraticCurveTo(8,-26,-6,-12);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(14,-26);ctx.quadraticCurveTo(25,-20,14,-10);ctx.closePath();ctx.fill();
          ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-2,-24,2.4,0,7);ctx.fill();ctx.fillStyle='#e8402c';ctx.beginPath();ctx.moveTo(-6,-36);ctx.lineTo(4,-39);ctx.lineTo(-6,-41);ctx.fill();
          if(fl){ctx.fillStyle='#ffd34acc';ctx.beginPath();ctx.arc(-34,-2,7,0,7);ctx.fill();ctx.fillStyle='#dddddd99';ctx.beginPath();ctx.arc(-44,-6,9,0,7);ctx.fill()}
          ctx.restore()}
        // hull with shadow, gradient and gold trim
        ctx.fillStyle='#0005';ctx.save();ctx.translate(6,8);path(12);ctx.fill();ctx.restore();
        let g=ctx.createLinearGradient(cx-AW,0,cx+AW,0);g.addColorStop(0,'#3b2416');g.addColorStop(.5,'#6b4423');g.addColorStop(1,'#3b2416');ctx.fillStyle=g;path(12);ctx.fill();
        ctx.strokeStyle='#d9a441';ctx.lineWidth=2;path(9);ctx.stroke();
        // deck planks
        ctx.save();path(0);ctx.clip();
        for(let i=0,x=cx-AW;x<cx+AW;x+=14,i++){const sh=[0,8,-6,4,-3,10][i%6];ctx.fillStyle=`rgb(${168+sh},${116+sh},${63+sh/2})`;ctx.fillRect(x,dT-20,14,DH+30);
          ctx.fillStyle='#00000030';ctx.fillRect(x,dT-20,1,DH+30);
          for(let y=dT-20+(i%3)*37;y<dB;y+=110){ctx.fillStyle='#00000030';ctx.fillRect(x,y,14,1);ctx.fillStyle='#3b2416aa';ctx.fillRect(x+3,y+4,2,2);ctx.fillRect(x+9,y+4,2,2)}}
        // light from above
        g=ctx.createRadialGradient(cx,dT+DH*.45,20,cx,dT+DH*.45,DH*.7);g.addColorStop(0,'#fff3d022');g.addColorStop(1,'#00000030');ctx.fillStyle=g;ctx.fillRect(cx-AW,dT-20,AW*2,DH+30);
        // raised back deck, hatch and ship wheel
        ctx.fillStyle='#00000022';ctx.fillRect(cx-AW,dB-34,AW*2,34);ctx.fillStyle='#e8c08a55';ctx.fillRect(cx-AW,dB-35,AW*2,2);
        const hy=(masts[0].y+masts[1].y)/2;ctx.fillStyle='#5a3a1f';ctx.fillRect(cx-26,hy-18,52,36);ctx.strokeStyle='#3b2416';ctx.lineWidth=2;for(let i=-20;i<=20;i+=8){ctx.beginPath();ctx.moveTo(cx+i,hy-16);ctx.lineTo(cx+i,hy+16);ctx.stroke()}for(let j=-12;j<=12;j+=8){ctx.beginPath();ctx.moveTo(cx-24,hy+j);ctx.lineTo(cx+24,hy+j);ctx.stroke()}
        ctx.strokeStyle='#d9a441';ctx.strokeRect(cx-26,hy-18,52,36);
        ctx.save();ctx.translate(cx,dB-14);ctx.strokeStyle='#5a3320';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,9,0,7);ctx.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*13,Math.sin(a)*13);ctx.stroke()}ctx.fillStyle='#d9a441';ctx.beginPath();ctx.arc(0,0,3,0,7);ctx.fill();ctx.restore();
        // sail shadows on the deck
        ctx.fillStyle='#00000028';for(const m of masts){ctx.beginPath();ctx.ellipse(m.x+16,m.y+18,AW*.78,16,0,0,7);ctx.fill()}
        // ropes from masts to the rails
        ctx.strokeStyle='#e8d6a866';ctx.lineWidth=1.2;for(const m of masts)for(const s of[-1,1])for(const dy of[-40,0,40]){const y=m.y+dy;ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(cx+s*(halfW(y)-2),y);ctx.stroke()}
        ctx.restore();
        // railing with posts
        ctx.strokeStyle='#3b2416';ctx.lineWidth=7;path(2);ctx.stroke();ctx.strokeStyle='#c8955a';ctx.lineWidth=3;path(2);ctx.stroke();
        ctx.fillStyle='#e8c08a';for(let y=dT+6;y<dB;y+=22)for(const s of[-1,1]){ctx.beginPath();ctx.arc(cx+s*(halfW(y)+2),y,2.6,0,7);ctx.fill()}
        // lanterns
        for(const[f,s]of[[.2,-1],[.2,1],[.6,-1],[.6,1]]){const y=dT+DH*f,x=cx+s*(halfW(y)-6),fl=.8+Math.sin(tt*9+f*20+s)*.1;
          const lg=ctx.createRadialGradient(x,y,2,x,y,34*fl);lg.addColorStop(0,'#ffd36a66');lg.addColorStop(1,'#ffd36a00');ctx.fillStyle=lg;ctx.beginPath();ctx.arc(x,y,34,0,7);ctx.fill();
          ctx.fillStyle='#2b2b2b';ctx.fillRect(x-4,y-5,8,10);ctx.fillStyle='#ffe48a';ctx.fillRect(x-2.5,y-3.5,5,7)}
        // marks
        for(const m of marks){const k=1-m.t/1.4;ctx.strokeStyle=`rgba(255,60,60,${.5+k*.5})`;ctx.lineWidth=3;ctx.setLineDash([6,4]);ctx.lineDashOffset=tt*30;ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,7);ctx.stroke();ctx.setLineDash([]);
          ctx.fillStyle=`rgba(255,60,60,${.15+k*.25})`;ctx.beginPath();ctx.arc(m.x,m.y,m.r*k,0,7);ctx.fill();
          ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(m.x,m.y,4+k*6,2+k*3,0,0,7);ctx.fill();
          const by=m.y-m.t*220;ctx.fillStyle='#1b1b1b';ctx.beginPath();ctx.arc(m.x,by,6+k*3,0,7);ctx.fill();ctx.fillStyle='#777';ctx.beginPath();ctx.arc(m.x-2,by-2,2+k,0,7);ctx.fill();
          ctx.fillStyle='#ff9a3c';ctx.beginPath();ctx.arc(m.x+4,by-6,2+Math.random()*2,0,7);ctx.fill()}
        for(const r of rings){const k=r.t/.5;ctx.strokeStyle=`rgba(255,220,150,${1-k})`;ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.ellipse(r.x,r.y,r.r*(.3+k),r.r*(.3+k)*.7,0,0,7);ctx.stroke()}
        // cannons on wheeled carriages
        for(const c of cannons){ctx.save();ctx.translate(c.x,c.y);if(c.dir<0)ctx.scale(-1,1);const rec=c.cd>3.7?(c.cd-3.7)*20:0;
          ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(2,7,15,5,0,0,7);ctx.fill();
          ctx.fillStyle='#5a3320';ctx.fillRect(-12-rec,-8,18,16);ctx.fillStyle='#2b1a10';for(const wy of[-8,8]){ctx.beginPath();ctx.arc(-8-rec,wy,3.5,0,7);ctx.arc(2-rec,wy,3.5,0,7);ctx.fill()}
          const bg=ctx.createLinearGradient(0,-6,0,6);bg.addColorStop(0,'#6b6b6b');bg.addColorStop(.4,'#3a3a3a');bg.addColorStop(1,'#111');ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(-8-rec,-5,28,10,5);ctx.fill();
          ctx.fillStyle='#d9a441';ctx.fillRect(-2-rec,-5.5,2,11);ctx.fillRect(15-rec,-5.5,2,11);ctx.fillStyle='#000';ctx.beginPath();ctx.arc(20-rec,0,3,0,7);ctx.fill();
          if(rec>0){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.arc(26,0,8*rec/6,0,7);ctx.fill()}
          ctx.restore();
          ctx.fillStyle=c.cd>0?'#ff8f8f':'#9bff9b';ctx.beginPath();ctx.arc(c.x,c.y-13,3,0,7);ctx.fill();
          if(c.cd>0){ctx.strokeStyle='#ffffffaa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(c.x,c.y-13,6,-Math.PI/2,-Math.PI/2+6.28*(1-c.cd/4));ctx.stroke()}
          if(!me.out&&Math.hypot(c.x-me.x,c.y-me.y)<30&&c.cd<=0){ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Attack = fire!',c.x+c.dir*30,c.y-16)}}
        // crates and hearts
        for(const c of crates){const b=Math.sin(tt*4+c.x)*2;ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(c.x,c.y+11,10-b,3,0,0,7);ctx.fill();ctx.save();ctx.translate(c.x,c.y+b-2);
          if(c.k==='heart'){ctx.shadowColor='#ff5a7a';ctx.shadowBlur=10;ctx.fillStyle='#ff5a7a';ctx.beginPath();ctx.moveTo(0,7);ctx.bezierCurveTo(-13,-4,-7,-13,0,-5);ctx.bezierCurveTo(7,-13,13,-4,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.ellipse(-4,-5,2.5,1.5,-.6,0,7);ctx.fill()}
          else{if(c.k==='blade'){ctx.shadowColor='#5ff0ff';ctx.shadowBlur=14+Math.sin(tt*6)*4}
            const cg=ctx.createLinearGradient(0,-11,0,11);cg.addColorStop(0,'#d9a066');cg.addColorStop(1,'#a8743f');ctx.fillStyle=cg;ctx.fillRect(-11,-11,22,22);ctx.shadowBlur=0;
            ctx.strokeStyle='#5a3a1f';ctx.lineWidth=2;ctx.strokeRect(-11,-11,22,22);ctx.beginPath();ctx.moveTo(-11,-11);ctx.lineTo(11,11);ctx.stroke();
            ctx.fillStyle='#0e2f3add';ctx.beginPath();ctx.arc(0,0,7,0,7);ctx.fill();ctx.fillStyle=c.k==='blade'?'#5ff0ff':'#fff';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(c.k==='blade'?'⚡':c.k==='bow'?'🏹':c.k==='spear'?'↑':'⚔',0,3)}
          ctx.restore()}
        // fighters (sorted by y), masts mixed in
        const things=[...people.filter(e=>!e.out).map(e=>({y:e.y,e})),...masts.map(m=>({y:m.y,m}))].sort((a,b)=>a.y-b.y);
        for(const th of things){
          if(th.m){const m=th.m;ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(m.x+3,m.y+4,m.r,m.r*.6,0,0,7);ctx.fill();ctx.fillStyle='#6b4423';ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,7);ctx.fill();ctx.fillStyle='#8a5a2b';ctx.beginPath();ctx.arc(m.x-3,m.y-3,m.r*.55,0,7);ctx.fill();continue}
          const e=th.e;ctx.globalAlpha=e.hurt>0&&Math.floor(tt*20)%2?.5:1;
          const back=Math.sin(e.ang)<-.3;
          const drawWep=()=>{const W0=WEP[e.wep];ctx.save();ctx.translate(e.x,e.y-12);let a=e.ang;if(e.swing>0&&W0.arc)a+=(e.swing/.22-.5)*W0.arc*.9;ctx.rotate(a);
            if(e.wep==='sword'){ctx.fillStyle='#8a5a2b';ctx.fillRect(6,-2,6,4);ctx.fillStyle='#ffd34a';ctx.fillRect(11,-5,3,10);ctx.fillStyle='#d9e2ea';ctx.beginPath();ctx.moveTo(14,-2);ctx.lineTo(32,0);ctx.lineTo(14,2);ctx.fill()}
            if(e.wep==='spear'){const p=e.swing>0?10:0;ctx.strokeStyle='#8a5a2b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-4+p,0);ctx.lineTo(40+p,0);ctx.stroke();ctx.fillStyle='#d9e2ea';ctx.beginPath();ctx.moveTo(40+p,-4);ctx.lineTo(52+p,0);ctx.lineTo(40+p,4);ctx.fill()}
            if(e.wep==='bow'){ctx.strokeStyle='#8a5a2b';ctx.lineWidth=3;ctx.beginPath();ctx.arc(10,0,12,-1.2,1.2);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(10+12*Math.cos(-1.2),12*Math.sin(-1.2));ctx.lineTo(e.cd>.3?4:10,0);ctx.lineTo(10+12*Math.cos(1.2),12*Math.sin(1.2));ctx.stroke()}
            if(e.wep==='blade'){ctx.fillStyle='#555';ctx.fillRect(4,-2.5,10,5);ctx.fillStyle='#aaa';ctx.fillRect(12,-3.5,2,7);ctx.shadowColor=e.col;ctx.shadowBlur=12;ctx.strokeStyle=e.col;ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(38,0);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(38,0);ctx.stroke()}
            ctx.restore()};
          const drawShield=()=>{if(!e.block&&!(e.guard>0))return;ctx.save();ctx.translate(e.x+Math.cos(e.ang)*14,e.y-12+Math.sin(e.ang)*12);ctx.fillStyle='#b8c2cc';ctx.strokeStyle='#5a6b7a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=mode===1&&e.team===0||e.isMe?'#e8602c':'#5b7fd1';ctx.beginPath();ctx.arc(0,0,4,0,7);ctx.fill();ctx.restore()};
          if(back){drawWep();drawShield()}
          ctx.save();ctx.translate(e.x,e.y);ctx.scale(.9,.9);A.drawAvatar(ctx,e.look,e.face,0,true);ctx.restore();
          if(!back){drawWep();drawShield()}
          // hp bar and name
          ctx.fillStyle='#0e2f3a99';ctx.fillRect(e.x-15,e.y-44,30,5);ctx.fillStyle=e.hp>50?'#7ee08a':e.hp>25?'#ffc93c':'#ff5a5a';ctx.fillRect(e.x-15,e.y-44,30*e.hp/e.max,5);
          if(e.isMe&&e.sh<1){ctx.fillStyle='#b8c2cc';ctx.fillRect(e.x-15,e.y-38,30*e.sh,2)}
          ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle=e.isMe?'#ffe48a':mode===1&&e.team===0?'#9bffb0':'#fff';ctx.fillText(e.isMe?'You':e.name+(mode===1&&e.team===0?' ★':''),e.x,e.y+16);ctx.globalAlpha=1}
        // sails over the deck (see-through so you can see fighters under them)
        for(const m of masts){const w=AW*.78,bil=Math.sin(tt*1.5+m.y)*2;ctx.save();ctx.globalAlpha=.62;ctx.fillStyle='#5a3320';ctx.fillRect(m.x-w-4,m.y-3,w*2+8,5);
          const sg=ctx.createLinearGradient(0,m.y-14,0,m.y+12);sg.addColorStop(0,'#fffaf0');sg.addColorStop(1,'#d9cfb6');ctx.fillStyle=sg;ctx.beginPath();ctx.moveTo(m.x-w,m.y-2);ctx.quadraticCurveTo(m.x,m.y-14-bil,m.x+w,m.y-2);ctx.lineTo(m.x+w,m.y+4);ctx.quadraticCurveTo(m.x,m.y+12+bil,m.x-w,m.y+4);ctx.closePath();ctx.fill();
          ctx.strokeStyle='#b8ab8a';ctx.lineWidth=1;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(m.x+i*w/3,m.y-8);ctx.lineTo(m.x+i*w/3,m.y+8);ctx.stroke()}
          ctx.globalAlpha=.8;ctx.fillStyle='#1b1b1b';ctx.beginPath();ctx.arc(m.x,m.y,7,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(m.x,m.y-1,2.5,0,7);ctx.fill();ctx.fillRect(m.x-3,m.y+2,6,1.5);ctx.restore()}
        // crow's nest flag at the bow
        ctx.fillStyle='#e8402c';ctx.beginPath();ctx.moveTo(cx,dT-12);ctx.lineTo(cx+14+Math.sin(tt*6)*2,dT-8);ctx.lineTo(cx,dT-4);ctx.fill();
        // slashes
        for(const s of slashes){ctx.save();const k=1-s.t/.18;ctx.globalAlpha=k;if(s.glow){ctx.shadowColor=s.col;ctx.shadowBlur=16}const a0=s.ang-s.arc/2,a1=s.ang+s.arc/2;ctx.fillStyle=s.col+'40';ctx.beginPath();ctx.arc(s.x,s.y,s.r,a0,a1);ctx.arc(s.x,s.y,s.r*.55,a1,a0,true);ctx.closePath();ctx.fill();ctx.strokeStyle=s.col;ctx.lineWidth=s.glow?5:3;ctx.beginPath();ctx.arc(s.x,s.y,s.r,a0,a1);ctx.stroke();if(s.glow){ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()}ctx.restore()}
        for(const a of arrows){ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(a.vy,a.vx));ctx.strokeStyle='#ffffff55';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-30,0);ctx.lineTo(-10,0);ctx.stroke();ctx.strokeStyle='#5a3a1f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(6,0);ctx.stroke();ctx.fillStyle='#d9e2ea';ctx.beginPath();ctx.moveTo(6,-3);ctx.lineTo(11,0);ctx.lineTo(6,3);ctx.fill();ctx.fillStyle=a.by.isMe?'#ffc93c':'#fff';ctx.fillRect(-11,-2,4,4);ctx.restore()}
        for(const b of balls){ctx.fillStyle='#dddddd55';for(let i=1;i<4;i++){ctx.beginPath();ctx.arc(b.x-Math.sign(b.vx)*i*10,b.y+Math.sin(tt*20+i)*2,5-i,0,7);ctx.fill()}ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(b.x,b.y+12,7,3,0,0,7);ctx.fill();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(b.x,b.y,8,0,7);ctx.fill();ctx.fillStyle='#666';ctx.beginPath();ctx.arc(b.x-2,b.y-2,3,0,7);ctx.fill()}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,top+4);
        ctx.textAlign='center';ctx.font='400 15px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.2);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle=p.c||'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        if(banner){ctx.globalAlpha=Math.min(1,banner.t*2);ctx.font='400 22px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(banner.txt,W/2,vh*.2);ctx.fillStyle='#ff8f8f';ctx.fillText(banner.txt,W/2,vh*.2);ctx.globalAlpha=1}
        if(pre>0){ctx.font='400 38px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=pre>.6?(mode===1?'Crews ready...':'Swords up...'):'Fight!';ctx.strokeText(s,W/2,vh*.45);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.45)}
      }
    };
  }
});
})();
