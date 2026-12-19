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
A.register({
  id:'shipclash',name:'Ship Clash',tag:'Battle CPUs on a ship with swords, shields, spears, bows, cannons and energy blades!',
  blurb:'Fight on the deck of a pirate ship. Swing a sword, poke with a spear, shoot arrows or slash with a glowing energy blade. Hold up your shield to block, and fire the deck cannons at your rivals. Watch out for cannonballs from the enemy ship! Grab weapon crates and hearts. Free-for-all or 2 vs 2 teams.',
  how:['Move with the arrow keys or WASD','Attack with Space or M (it turns toward the nearest rival)','Hold Shield (or X) to block hits from the front','Stand next to a deck cannon and Attack to fire it','Red circles = enemy cannonballs coming, move away!','Walk over crates to get a new weapon, hearts heal you'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Attack',petLabel:'Shield',topdown:true,powers:true,fmt:s=>s+(s===1?' knockout':' knockouts'),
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
    const me=mk('You',env.look,cx-60,dB-60,null,0,myW);me.isMe=true;me.col='#5ff0ff';
    const cpuW=()=>['sword','spear','bow','sword','spear','bow','blade'][Math.floor(Math.random()*7)];
    let people=[me];
    if(mode===1){people.push(mk(KAI.name,KAI.look,cx+60,dB-60,KAI,0,cpuW()),mk(RIVALS[0].name,RIVALS[0].look,cx-60,dT+150,RIVALS[0],1,cpuW()),mk(RIVALS[1].name,RIVALS[1].look,cx+60,dT+150,RIVALS[1],1,cpuW()))}
    else{const sp=[[cx+70,dB-60],[cx-70,dT+160],[cx+70,dT+160]];RIVALS.forEach((r,i)=>people.push(mk(r.name,r.look,sp[i][0],sp[i][1],r,i+1,cpuW())))}
    const foes=e=>people.filter(o=>!o.out&&o!==e&&o.team!==e.team);
    const PW=A.makePowers(env,{me,rivals:people.filter(e=>e.team!==0),pos:e=>({x:e.x,y:e.y})});
    let t=0,pre=1.4,done=false,tt=0,arrows=[],balls=[],marks=[],crates=[],parts=[],pops=[],order=[],markT=7,crateT=5,banner=null,slashes=[];
    const pop=(x,y,txt,c)=>pops.push({x,y,txt,c,t:0});
    const live=()=>people.filter(e=>!e.out);
    function clampDeck(e){e.y=Math.max(dT+18,Math.min(dB-10,e.y));const hw=halfW(e.y)-e.r;e.x=Math.max(cx-hw,Math.min(cx+hw,e.x));
      for(const m of masts){const dx=e.x-m.x,dy=e.y-m.y,d=Math.hypot(dx,dy),min=m.r+e.r;if(d<min&&d>0.01){e.x=m.x+dx/d*min;e.y=m.y+dy/d*min}}}
    const nearest=e=>{let b=null,bd=1e9;for(const o of foes(e)){const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<bd){bd=d;b=o}}return b?{o:b,d:bd}:null};
    const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;return Math.abs(d)};
    function damage(v,amt,src,fx,fy,kb){if(v.out||pre>0)return 0;
      const from=Math.atan2(fy-v.y,fx-v.x);
      if(v.block&&angDiff(from,v.ang)<1.5){amt*=.2;kb*=.3;A.puff(parts,v.x+Math.cos(v.ang)*16,v.y-10+Math.sin(v.ang)*16,6,'#ffe48a',90);if(v.isMe||src&&src.isMe)A.sfx('stomp');pop(v.x,v.y-40,'Blocked!','#ffe48a')}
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
      e.face=Math.cos(e.ang)<0?-1:1;e.cd=W0.cd;e.swing=.22;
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
      env.finish({place,score:me.kos,big:['','1st','2nd','3rd','4th'][place]||'',title,cleared:place===1,
        lines:[`Knockouts: ${me.kos} · hits landed: ${me.hits}`,`You ended with: ${WEP[me.wep].name}`],
        extra:`<ol class="stand">${rows.map(r=>`<li class="${r[0].startsWith('You')?'me':''}"><span>${r[0]}</span><span>${r[1]}</span></li>`).join('')}</ol>`,
        gold:[0,45,25,12,4][place]+me.kos*10+Math.round(me.hits*1.5),delay:1300})}
    return{
      get dbg(){return{me,people,arrows,balls,marks,crates,cannons,masts,attack,end,halfW,dT,dB,cx,get t(){return t},get pre(){return pre}}},
      update(dt){tt+=dt;
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.2);slashes=slashes.filter(s=>(s.t+=dt)<.18);if(banner&&(banner.t-=dt)<=0)banner=null;
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        t+=dt;PW.update(dt,true);if(t>=TIME){end();return}
        const k=env.keys;if(env.pressed()&&!me.out)attack(me);
        for(const c of cannons)c.cd=Math.max(0,c.cd-dt);
        for(const e of people){if(e.out)continue;e.cd=Math.max(0,e.cd-dt);e.swing=Math.max(0,e.swing-dt);e.hurt=Math.max(0,e.hurt-dt);
          let mx=0,my=0;
          if(e.isMe){mx=(k.right?1:0)-(k.left?1:0);my=(k.down?1:0)-(k.up?1:0);const l=Math.hypot(mx,my);if(l){mx/=l;my/=l}e.block=!!k.pet&&e.sh>0}
          else{const m=cpu(e,dt);mx=m.mx;my=m.my}
          if(e.block)e.sh=Math.max(0,e.sh-dt*.45);else e.sh=Math.min(1,e.sh+dt*.25);
          const f=PW.factor(e),sp=(e.isMe?140*st.speed:140*e.ai.pace)*Math.abs(f)*(f<0?-1:1)*(e.block?.45:1);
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
        for(const m of marks){m.t-=dt;if(m.t<=0){m.dead=true;A.puff(parts,m.x,m.y,18,'#ffb35a',170);A.sfx('boom');
            for(const o of people)if(!o.out&&Math.hypot(o.x-m.x,o.y-m.y)<m.r+o.r*.5)damage(o,18,null,m.x,m.y,260)}}
        marks=marks.filter(m=>!m.dead);
        // crates
        crateT-=dt;if(crateT<=0&&crates.length<3){crateT=A.rnd(5,8);const y=A.rnd(dT+60,dB-20),hw=halfW(y)-20,r=Math.random();
          let c={x:cx+A.rnd(-hw,hw),y,k:r<.3?'heart':r<.82?['sword','spear','bow'][Math.floor(Math.random()*3)]:'blade'};
          if(!masts.some(m=>Math.hypot(m.x-c.x,m.y-c.y)<30))crates.push(c)}
        // end checks
        if(me.out&&mode===0){end();return}
        if(mode===1){if(!live().some(e=>e.team===0)||!live().some(e=>e.team===1)){end();return}}
        else if(live().length<=1){end();return}
      },
      hud(){return[['Weapon',{sword:'Sword',spear:'Spear',bow:'Bow',blade:'Blade'}[me.wep]],['Health',me.hp],['Time',Math.max(0,Math.ceil(TIME-t))],['KOs',me.kos]]},
      draw(ctx,vh){
        A.bgFill(ctx,'#2a6f8f',W,vh);
        // enemy ship in the distance
        ctx.fillStyle='#3b2416';ctx.beginPath();ctx.ellipse(W-24,top+30,30,8,0,0,7);ctx.fill();ctx.fillStyle='#222';ctx.fillRect(W-26,top+4,3,24);ctx.fillStyle='#111';ctx.beginPath();ctx.moveTo(W-23,top+6);ctx.lineTo(W-8,top+14);ctx.lineTo(W-23,top+20);ctx.fill();
        // hull and deck
        const path=(pad)=>{ctx.beginPath();ctx.moveTo(cx,dT-pad-8);for(let y=dT;y<=dB;y+=6)ctx.lineTo(cx+halfW(y)+pad,y);ctx.lineTo(cx+AW+pad,dB+pad);ctx.lineTo(cx-AW-pad,dB+pad);for(let y=dB;y>=dT;y-=6)ctx.lineTo(cx-halfW(y)-pad,y);ctx.closePath()};
        ctx.fillStyle='#0004';ctx.save();ctx.translate(4,6);path(10);ctx.fill();ctx.restore();
        ctx.fillStyle='#5a3a1f';path(10);ctx.fill();ctx.fillStyle='#a8743f';path(0);ctx.fill();
        ctx.save();path(0);ctx.clip();ctx.strokeStyle='#7d5530';ctx.lineWidth=1;for(let x=cx-AW;x<cx+AW;x+=16){ctx.beginPath();ctx.moveTo(x,dT-10);ctx.lineTo(x,dB);ctx.stroke()}
        ctx.fillStyle='#ffffff10';for(let y=dT;y<dB;y+=40)ctx.fillRect(cx-AW,y,AW*2,2);ctx.restore();
        ctx.strokeStyle='#3b2416';ctx.lineWidth=4;path(2);ctx.stroke();
        // marks
        for(const m of marks){const k=1-m.t/1.4;ctx.strokeStyle=`rgba(255,60,60,${.5+k*.5})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,7);ctx.stroke();ctx.fillStyle=`rgba(255,60,60,${.15+k*.25})`;ctx.beginPath();ctx.arc(m.x,m.y,m.r*k,0,7);ctx.fill();
          ctx.fillStyle='#222';ctx.beginPath();ctx.arc(m.x,m.y-m.t*220,6+k*3,0,7);ctx.fill()}
        // cannons
        for(const c of cannons){ctx.save();ctx.translate(c.x,c.y);ctx.fillStyle='#4a3024';ctx.fillRect(-9,-7,18,14);ctx.fillStyle='#2b2b2b';ctx.beginPath();ctx.roundRect(c.dir>0?-4:-18,-5,22,10,4);ctx.fill();
          ctx.fillStyle=c.cd>0?'#ff8f8f':'#9bff9b';ctx.beginPath();ctx.arc(0,-11,3,0,7);ctx.fill();ctx.restore();
          if(!me.out&&Math.hypot(c.x-me.x,c.y-me.y)<30&&c.cd<=0){ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Attack = fire!',c.x+c.dir*30,c.y-14)}}
        // crates
        for(const c of crates){const b=Math.sin(tt*4+c.x)*2;ctx.save();ctx.translate(c.x,c.y+b);
          if(c.k==='heart'){ctx.fillStyle='#ff5a7a';ctx.beginPath();ctx.moveTo(0,6);ctx.bezierCurveTo(-12,-4,-6,-12,0,-5);ctx.bezierCurveTo(6,-12,12,-4,0,6);ctx.fill()}
          else{ctx.fillStyle='#c8885a';ctx.fillRect(-10,-10,20,20);ctx.strokeStyle='#5a3a1f';ctx.lineWidth=2;ctx.strokeRect(-10,-10,20,20);ctx.fillStyle=c.k==='blade'?'#5ff0ff':'#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(c.k==='blade'?'⚡':c.k==='bow'?'🏹':c.k==='spear'?'↑':'⚔',0,4)}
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
          const drawShield=()=>{if(!e.block)return;ctx.save();ctx.translate(e.x+Math.cos(e.ang)*14,e.y-12+Math.sin(e.ang)*12);ctx.fillStyle='#b8c2cc';ctx.strokeStyle='#5a6b7a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=mode===1&&e.team===0||e.isMe?'#e8602c':'#5b7fd1';ctx.beginPath();ctx.arc(0,0,4,0,7);ctx.fill();ctx.restore()};
          if(back){drawWep();drawShield()}
          ctx.save();ctx.translate(e.x,e.y);ctx.scale(.8,.8);A.drawAvatar(ctx,e.look,e.face,0,true);ctx.restore();
          if(!back){drawWep();drawShield()}
          // hp bar and name
          ctx.fillStyle='#0e2f3a99';ctx.fillRect(e.x-15,e.y-44,30,5);ctx.fillStyle=e.hp>50?'#7ee08a':e.hp>25?'#ffc93c':'#ff5a5a';ctx.fillRect(e.x-15,e.y-44,30*e.hp/e.max,5);
          if(e.isMe&&e.sh<1){ctx.fillStyle='#b8c2cc';ctx.fillRect(e.x-15,e.y-38,30*e.sh,2)}
          ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle=e.isMe?'#ffe48a':mode===1&&e.team===0?'#9bffb0':'#fff';ctx.fillText(e.isMe?'You':e.name+(mode===1&&e.team===0?' ★':''),e.x,e.y+16);ctx.globalAlpha=1}
        // slashes
        for(const s of slashes){ctx.save();ctx.globalAlpha=1-s.t/.18;if(s.glow){ctx.shadowColor=s.col;ctx.shadowBlur=14}ctx.strokeStyle=s.col;ctx.lineWidth=s.glow?5:3;ctx.beginPath();ctx.arc(s.x,s.y,s.r,s.ang-s.arc/2,s.ang+s.arc/2);ctx.stroke();ctx.restore()}
        for(const a of arrows){ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(a.vy,a.vx));ctx.strokeStyle='#5a3a1f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(6,0);ctx.stroke();ctx.fillStyle='#d9e2ea';ctx.beginPath();ctx.moveTo(6,-3);ctx.lineTo(11,0);ctx.lineTo(6,3);ctx.fill();ctx.fillStyle=a.by.isMe?'#ffc93c':'#fff';ctx.fillRect(-11,-2,4,4);ctx.restore()}
        for(const b of balls){ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(b.x,b.y+12,7,3,0,0,7);ctx.fill();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(b.x,b.y,8,0,7);ctx.fill();ctx.fillStyle='#666';ctx.beginPath();ctx.arc(b.x-2,b.y-2,3,0,7);ctx.fill()}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,top+4);
        ctx.textAlign='center';ctx.font='400 15px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.2);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle=p.c||'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        if(banner){ctx.globalAlpha=Math.min(1,banner.t*2);ctx.font='400 22px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(banner.txt,W/2,vh*.2);ctx.fillStyle='#ff8f8f';ctx.fillText(banner.txt,W/2,vh*.2);ctx.globalAlpha=1}
        if(pre>0){ctx.font='400 38px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=pre>.6?(mode===1?'Crews ready...':'Swords up...'):'Fight!';ctx.strokeText(s,W/2,vh*.45);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.45)}
      }
    };
  }
});
})();
