// Pet Brawl: a free-for-all battle on the beach. You and three CPUs throw shells at each other, and everyone's pet fights too.
// Your pet bites rivals by itself every few seconds, and the Pet button sends it in for a big charge attack. Higher pet level = stronger pet.
(()=>{
const A=Arcade,W=A.W,HP=150,TIME=90;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pet:'gull',plv:2,pace:.8,think:.5,err:.35},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pet:'turtle',plv:3,pace:.85,think:.42,err:.28},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pet:'cat',plv:4,pace:.92,think:.35,err:.2}];
const FLY=['gull','dragon','ghost','jelly','bee','owl','phoenix','comet','ufo','parrot','starwhale','icedragon','manta'];
A.register({
  id:'petbrawl',name:'Pet Brawl',tag:'Battle three CPUs on the beach, and your pet fights by your side!',
  blurb:'Everyone for themselves! Throw shells at the CPUs, dodge theirs, and let your pet help. Your pet bites nearby rivals on its own, and the Pet button sends it charging in for a big hit. The higher your pet’s level, the harder it bites. Last one standing wins.',
  how:['Move with the arrow keys or WASD','Throw a shell with Space or M (it aims at the nearest rival)','Pet button (or X): your pet uses its own special move: crabs pinch, dragons breathe fire, octopuses squirt ink, ghosts scare...','No pet? A crab buddy helps you. Get a pet in the shop!'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Throw',topdown:true,powers:true,fmt:s=>s+(s===1?' knockout':' knockouts'),
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);c.strokeStyle='#c8553d';c.lineWidth=3;c.strokeRect(4,4,w-8,h-8);
    c.save();c.translate(36,62);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(84,40);A.drawAvatar(c,RIVALS[2].look,-1,0,false);c.restore();
    c.save();c.translate(58,58);c.scale(1.2,1.2);A.drawPet(c,A.S.look.pet&&A.S.look.pet!=='none'&&!FLY.includes(A.S.look.pet)?A.S.look.pet:'crab',1);c.restore();
    c.fillStyle='#fff';c.beginPath();c.arc(62,36,4,0,7);c.fill();c.fillStyle='#ffc93c';c.font='400 16px "Lilita One",sans-serif';c.fillText('Pow!',70,22)},
  create(env){A.tune(RIVALS);
    const st=env.stats,top=40,H=env.viewH,bot=H-16,myPet=env.look.pet&&env.look.pet!=='none'?env.look.pet:'crab',myLv=env.look.pet&&env.look.pet!=='none'?A.petLv(myPet):1;
    const mk=(name,look,x,y,pet,plv,ai)=>({name,look,x,y,vx:0,vy:0,hp:HP,face:1,cd:0,hurt:0,out:false,ai,kos:0,hits:0,
      pet:{id:pet,lv:plv,x:x-20,y:y+6,t:A.rnd(1,3),charge:0,tgt:null,cd:0,face:1}});
    const me=mk('You',env.look,W/2,bot-60,myPet,myLv,null);me.isMe=true;
    const cpus=RIVALS.map((r,i)=>mk(r.name,r.look,[50,W/2,W-50][i],i===1?top+50:(top+bot)/2-20,r.pet,r.plv,r));
    const all=[me,...cpus];let shots=[],parts=[],pops=[],t=0,pre=1.8,done=false,order=[],petCd=0,petPrev=false;
    const MYMOVE=A.petMove(myPet);
    const PW=A.makePowers(env,{me,rivals:cpus,pos:e=>({x:e.x,y:e.y})});
    const live=()=>all.filter(e=>!e.out),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    function nearest(e){let b=null,bd=1e9;for(const o of live())if(o!==e){const d=dist(e,o);if(d<bd){bd=d;b=o}}return b}
    function hit(tg,dmg,by,txt){if(tg.out||done)return;if(tg.shield>0){pops.push({x:tg.x,y:tg.y-40,t:0,txt:'Blocked!'});return}tg.hp-=dmg;tg.hurt=.3;if(by)by.hits++;pops.push({x:tg.x,y:tg.y-40,t:0,txt:txt||'-'+dmg});A.puff(parts,tg.x,tg.y-14,8,txt?'#ff8fb1':'#fff',120);if(tg===me||by===me)A.sfx('hit');
      if(tg.hp<=0){tg.hp=0;tg.out=true;order.unshift(tg);if(by)by.kos++;A.puff(parts,tg.x,tg.y-14,24,'#ffe48a',200);pops.push({x:tg.x,y:tg.y-60,t:0,txt:tg.isMe?'Knocked out!':tg.name+' is out!'});
        if(me.out||live().length<=1)end()}}
    function throwShell(e){const tg=e.isMe?nearest(e):(e.tg&&!e.tg.out?e.tg:nearest(e));if(!tg)return;let ax=tg.x+tg.vx*.25,ay=tg.y+tg.vy*.25;if(e.ai){const er=e.ai.err*60;ax+=A.rnd(-er,er);ay+=A.rnd(-er,er)}
      const dx=ax-e.x,dy=ay-e.y,d=Math.hypot(dx,dy)||1;shots.push({x:e.x,y:e.y-14,vx:dx/d*290,vy:dy/d*290,by:e,t:0});e.cd=e.isMe?.6:A.rnd(1.2,1.9)/e.ai.pace;e.face=dx>0?1:-1}
    let rings=[];
    function applyMove(owner,p,tg){const M=A.petMove(p.id),dmg=Math.round((16+3*p.lv)*M.dmg);const L=[tg];
      if(M.area)for(const o of live())if(o!==owner&&o!==tg&&dist(o,tg)<M.area)L.push(o);
      rings.push({x:tg.x,y:tg.y-10,r:Math.min(M.area||26,160),col:M.col,t:0,txt:M.name});
      L.forEach((o,i)=>{if(o.out)return;hit(o,i?Math.round(dmg*.7):dmg,owner,i?'-'+Math.round(dmg*.7):M.name+'! -'+dmg);if(o.out)return;
        if(M.stun){o.frozen=Math.max(o.frozen||0,M.stun);o.zap=true}if(M.ink)o.ink=Math.max(o.ink||0,M.ink);if(M.slow)o.slow=Math.max(o.slow||0,M.slow);
        if(M.poison){o.poison=M.poison;o.poisonBy=owner}if(M.knock){const dx=o.x-p.x,dy=o.y-p.y,d=Math.hypot(dx,dy)||1;o.vx+=dx/d*M.knock;o.vy+=dy/d*M.knock;o.knockT=.35}});
      if(M.shield)owner.shield=M.shield;if(M.heal){owner.hp=Math.min(HP,owner.hp+M.heal);pops.push({x:owner.x,y:owner.y-50,t:0,txt:'+'+M.heal+' HP'})}
      for(let i=0;i<16;i++)parts.push({x:tg.x,y:tg.y-14,vx:A.rnd(-160,160),vy:A.rnd(-160,40),life:A.rnd(.3,.7),c:M.col})}
    function petBite(owner,big){const p=owner.pet,tg=nearest(owner);if(!tg)return;p.tgt=tg;p.charge=big?.9:.6;p.big=big}
    function end(){if(done)return;done=true;const rest=live().sort((a,b)=>b.hp-a.hp);const ranking=[...rest,...order];const place=ranking.indexOf(me)+1;
      env.finish({place,score:me.kos,big:['','1st','2nd','3rd','4th'][place],title:place===1?'Champion of the beach!':me.out?'Knocked out!':'Time up!',
        lines:[`${A.esc(A.petName(myPet))} (pet level ${myLv}) fought with you using ${A.esc(MYMOVE.name)}`,`Knockouts: ${me.kos} · hits landed: ${me.hits}`],extra:`<ol class="stand">${ranking.map(e=>`<li class="${e.isMe?'me':''}"><span>${e.isMe?'You':e.name}</span><span>${e.out?'out':e.hp+' HP'}</span></li>`).join('')}</ol>`,
        gold:[0,45,25,12,4][place]+me.kos*8+Math.round(me.hits*1.5),delay:1300})}
    return{
      get dbg(){return{me,cpus,shots,t}},
      update(dt){
        parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1);rings=rings.filter(r=>(r.t+=dt)<.6);
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        t+=dt;PW.update(dt,true);if(t>=TIME){end();return}
        const k=env.keys;
        for(const e of all){if(e.out)continue;e.cd-=dt;e.hurt=Math.max(0,e.hurt-dt);e.shield=Math.max(0,(e.shield||0)-dt);e.knockT=Math.max(0,(e.knockT||0)-dt);
          if(e.poison>0){e.poison-=dt;e.pt=(e.pt||0)-dt;if(e.pt<=0){e.pt=.5;hit(e,2,e.poisonBy,'-2');if(e.out)continue}}const f=PW.factor(e),sp=(e.isMe?150*st.speed:150*e.ai.pace)*Math.abs(f)*(f<0?-1:1);let mx=0,my=0;
          if(e.isMe){mx=(k.right?1:0)-(k.left?1:0);my=(k.down?1:0)-(k.up?1:0);if(env.pressed()&&e.cd<=0&&e.frozen<=0){throwShell(e);A.sfx('click')}}
          else if(e.frozen<=0){e.th=(e.th||0)-dt;if(e.th<=0){e.th=e.ai.think;if(!e.tg||e.tg.out||Math.random()<.15)e.tg=!me.out&&Math.random()<.3?me:nearest(e);const tg=e.tg;if(tg){const d=dist(e,tg),want=d<90?-1:d>170?1:0;e.mx=(tg.x-e.x)/d*want+A.rnd(-.6,.6);e.my=(tg.y-e.y)/d*want+A.rnd(-.6,.6)}
            // dodge incoming shells
            for(const s of shots)if(s.by!==e&&Math.hypot(s.x-e.x,s.y-e.y)<80){e.mx=-s.vy/290;e.my=s.vx/290}}
            mx=e.mx||0;my=e.my||0;if(e.cd<=0&&Math.random()<dt*1.2)throwShell(e);
            if(e.pet.cd<=0&&Math.random()<dt*.25){petBite(e,true);e.pet.cd=8}}
          const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}if(e.frozen>0){mx=my=0}
          if(e.knockT<=0){e.vx+=(mx*sp-e.vx)*Math.min(1,10*dt);e.vy+=(my*sp-e.vy)*Math.min(1,10*dt)}if(Math.abs(mx)>.2)e.face=mx>0?1:-1;
          e.x=A.clamp(e.x+e.vx*dt,14,W-14);e.y=A.clamp(e.y+e.vy*dt,top+30,bot);
          // pets: follow their owner, bite rivals that come close, or charge when told to
          const p=e.pet;p.cd-=dt;p.t-=dt;
          if(p.tgt&&(p.tgt.out||p.charge<=0))p.tgt=null;
          if(p.tgt){p.charge-=dt;const dx=p.tgt.x-p.x,dy=p.tgt.y-p.y,d=Math.hypot(dx,dy)||1,v=(p.big?420:300)*dt;p.face=dx>0?1:-1;
            if(d<16){if(p.big)applyMove(e,p,p.tgt);else{const dmg=6+2*p.lv;hit(p.tgt,dmg,e,'Bite! -'+dmg)}p.tgt=null;p.charge=0}
            else{const vv=p.big&&A.petMove(p.id).range?v*2:v;p.x+=dx/d*Math.min(vv,d);p.y+=dy/d*Math.min(vv,d)}}
          else{const hx=e.x-e.face*22,hy=e.y+4;p.x+=(hx-p.x)*Math.min(1,6*dt);p.y+=(hy-p.y)*Math.min(1,6*dt);p.face=e.face;
            if(p.t<=0){p.t=Math.max(1.6,3.6-p.lv*.2);const tg=nearest(e);if(tg&&dist(e,tg)<130)petBite(e,false)}}}
        // your Pet button
        if(k.pet&&!petPrev&&petCd<=0&&!me.out&&me.frozen<=0){petBite(me,true);petCd=Math.max(3,6-myLv*.3);A.sfx('go')}petPrev=k.pet;petCd-=dt;
        // shells
        for(const s of shots){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;for(const e of all)if(!e.out&&e!==s.by&&Math.hypot(e.x-s.x,e.y-14-s.y)<16){s.dead=true;hit(e,10,s.by);break}
          if(s.t>1.6||s.x<0||s.x>W||s.y<top||s.y>H)s.dead=true}
        shots=shots.filter(s=>!s.dead);
        // bumping
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(a.out||b.out)continue;const d=dist(a,b);if(d<24&&d>0){const o=(24-d)/2,nx=(b.x-a.x)/d,ny=(b.y-a.y)/d;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o}}
      },
      hud(){return[['HP',String(Math.max(0,Math.round(me.hp)))],['left',String(live().length)],['time',Math.max(0,Math.ceil(TIME-t))+'s']]},
      draw(ctx,vh){const tt=performance.now()/1000;
        A.bgFill(ctx,'#2a8a96',W,vh);ctx.fillStyle='#e9cf98';ctx.fillRect(4,top,W-8,bot-top+12);A.tex(ctx,'sand',4,top,W-8,bot-top+12);ctx.fillStyle='#d9bb8066';for(let i=0;i<50;i++)ctx.fillRect((i*71)%W,top+(i*53)%(bot-top),3,2);
        ctx.strokeStyle='#c8553d';ctx.lineWidth=4;ctx.strokeRect(4,top,W-8,bot-top+12);
        for(const e of [...all].sort((a,b)=>a.y-b.y)){
          if(e.out){ctx.globalAlpha=.35}
          // pet
          const p=e.pet,fly=FLY.includes(p.id);ctx.save();ctx.translate(p.x,p.y+(fly?32:0));ctx.scale(1.5,1.5);if(p.tgt)ctx.rotate(Math.sin(tt*30)*.15);A.drawPet(ctx,p.id,p.face);ctx.restore();
          if(p.tgt&&p.big){ctx.strokeStyle='#ff8fb1';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y-4,12+Math.sin(tt*20)*2,0,7);ctx.stroke()}
          ctx.save();ctx.translate(e.x,e.y);if(e.hurt>0&&Math.floor(e.hurt*20)%2)ctx.globalAlpha=.5;A.drawAvatar(ctx,{...e.look,pet:'none'},e.face,0);ctx.restore();ctx.globalAlpha=e.out?.35:1;
          // name + hp bar
          ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(e.x-18,e.y+5,36,7,3);ctx.fill();ctx.fillStyle=e.isMe?'#ffc93c':e.hp>40?'#7fd3c6':'#e8602c';ctx.beginPath();ctx.roundRect(e.x-17,e.y+6,34*e.hp/HP,5,2);ctx.fill();
          ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle=e.isMe?'#c8553d':'#0e2f3a';ctx.fillText(e.isMe?'You':e.name,e.x,e.y+22);ctx.globalAlpha=1}
        for(const r of rings){ctx.globalAlpha=1-r.t/.6;ctx.strokeStyle=r.col;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(r.x,r.y,r.r*(.4+r.t),r.r*(.4+r.t)*.7,0,0,7);ctx.stroke()}ctx.globalAlpha=1;
        for(const e of all){if(e.out)continue;if(e.shield>0){ctx.strokeStyle='#7b9e62';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y-14,20,0,7);ctx.stroke()}if(e.poison>0){ctx.fillStyle='#9bd46a';for(let i=0;i<3;i++)ctx.fillRect(e.x-8+i*8,e.y-44-((tt*30+i*7)%14),3,3)}}
        for(const s of shots){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.t*14);ctx.fillStyle=s.by.isMe?'#ffc93c':'#f4f1e8';ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(5,4);ctx.lineTo(-5,4);ctx.fill();ctx.restore()}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,top+4);
        // pet button cooldown
        const ready=petCd<=0;ctx.fillStyle=ready?'#c46a8acc':'#0e2f3a88';ctx.beginPath();ctx.roundRect(W-124,top+6,116,20,10);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(ready?MYMOVE.name+' ready!':MYMOVE.name+' '+Math.ceil(petCd)+'s',W-62,top+20);
        ctx.font='400 16px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=pre>.6?'Pets ready...':'Brawl!';ctx.strokeText(s,W/2,vh*.45);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.45)}
      }
    };
  }
});
})();
