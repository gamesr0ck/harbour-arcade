
// Rooftop Dash: auto-runner over harbour warehouse roofs. Jump gaps and chimneys, slide under washing lines
// and signs, stomp pigeons, dodge swinging crane hooks. Solo run, or race CPU runners to the 300 m flag.
(()=>{
const A=Arcade,W=A.W,PX=30,G=2100,BASEJ=680,RACE_M=300,STAND=26,LOW=13;
const ROOF=['#7a3b3b','#5b4a6e','#3f5a6a','#6b4a36'];
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},col:'#e8602c',pace:.9,jerr:.16,think:.24},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},col:'#5b7fd1',pace:.94,jerr:.1,think:.18},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},col:'#7b9e62',pace:.97,jerr:.06,think:.13}
];
const MODES=['Solo run','Race vs CPUs'];
A.register({
  id:'run',name:'Rooftop Dash',tag:'Run the warehouse roofs at dusk. Jump, slide and wall-jump. Race the CPUs to the flag.',
  blurb:'Run across the warehouse roofs on your own, or race Pip, Marlo and Juno to the 300 m flag. Jump the gaps, slide under washing lines and signs, stomp pigeons, and watch out for swinging crane hooks.',
  how:['Jump with Space, W, Up or tap the screen. You get a free double jump in the air','Slide with Down or S (the ▼ button) to get under washing lines, signs and crane hooks','Run into a chimney or a roof wall and you grab on for a moment: jump to wall-jump over it','Land on pigeons for a coin. Grappling hook and Jetpack from the shop save you from gaps'],
  pad:['down','jump'],tapJump:true,fmt:s=>s+' m',
  opts:[{key:'runMode',label:'How do you want to run?',items:MODES},{key:'runObs',label:'Which obstacles? (tap to turn on or off)',multi:true,items:['Chimneys','Washing lines','Signs','Pigeons','Crane hooks','Wide gaps']}],
  cpuIf:()=>A.opt('runMode')===1,
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2b2a5c');g.addColorStop(1,'#c46a8a');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#fff1c4';c.beginPath();c.arc(w-22,18,9,0,7);c.fill();
    c.fillStyle=ROOF[0];c.fillRect(0,60,52,30);c.fillStyle=ROOF[2];c.fillRect(74,52,60,40);c.fillStyle='#ffd36a';c.fillRect(10,70,6,6);c.fillRect(30,70,6,6);c.fillRect(86,64,6,6);
    c.fillStyle='#ffc93c';[[56,40],[64,34],[72,40]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,3.5,0,7);c.fill()});
    c.save();c.translate(40,50);A.drawAvatar(c,A.S.look,1,-.15,false);c.restore()},
  create(env){
    const race=A.opt('runMode')===1;if(race)A.tune(RIVALS);
    const st=env.stats,JV=BASEJ*Math.sqrt(st.jump),FIN=RACE_M*PX+40;
    function runner(o){return Object.assign({x:40,y:-STAND,w:20,h:STAND,vy:0,ground:null,last:null,coyote:0,buf:0,sq:0,run:0,air:1,slide:0,cling:0,clingObj:null,vault:null,
      stun:0,slow:0,out:0,grap:null,fin:0,dist:0,dec:new Map(),hold:true},o)}
    const me=runner({isMe:true,name:'You',look:env.look,col:'#ffc93c',air:st.air+1,hold:false,spd:race?1+(st.speed-1)*.5:1});
    const cpus=race?RIVALS.map((r,i)=>runner({ai:r,name:r.name,look:r.look,col:r.col,x:40-(i+1)*26,air:1,spd:r.pace})):[];
    const all=[me,...cpus];
    let speed=race?235:190,coins=0,done=false,camX=0,parts=[],pops=[],t=0,hooks=st.hook,jets=st.jet,place=0,finished=[],dn=false,nRoof=0;
    const roofs=[{x:-260,y:0,w:700,c:ROOF[0]}],chims=[],gold=[],haz=[];
    function addRoof(){
      const L=roofs[roofs.length-1],s=Math.max(speed,200)+60,air=2*BASEJ/G;nRoof++;
      const y=A.clamp(L.y+Math.round(A.rnd(-50,45)),-70,60),up=L.y-y;
      let gmax=s*air*.62;if(up>0)gmax*=1-up/160;if(!A.optOn('runObs',5))gmax=Math.min(gmax,70);
      const gap=Math.round(A.rnd(34,Math.max(46,Math.min(gmax,190)))),w=Math.round(A.rnd(170,420));
      const R={x:L.x+L.w+gap,y,w,c:ROOF[Math.random()*ROOF.length|0]};roofs.push(R);
      for(let i=0;i<5;i++){const k=i/4;gold.push({x:L.x+L.w-12+(gap+24)*k,y:Math.min(L.y,R.y)-34-Math.sin(k*Math.PI)*44,got:false})}
      // up to two things on each roof, 90 px in from either end and 150 px apart
      const n=nRoof<2?0:w>300&&Math.random()<.55?2:1;let x0=R.x+90;
      for(let k=0;k<n;k++){const room=R.x+w-70-x0;if(room<40)break;const x=Math.round(x0+A.rnd(0,Math.min(room,n===2&&k===0?room/2-40:room)));
        const OB=['chim','line','sign','pigeon','crane'],ok=OB.filter((o,i)=>A.optOn('runObs',i)),early=ok.filter(o=>o==='chim'||o==='line'),pool=nRoof<4&&early.length?early:ok;if(!pool.length)break;
        const kind=pool[Math.random()*pool.length|0];
        if(kind==='chim'){const cw=Math.round(A.rnd(20,30)),ch=Math.round(A.rnd(22,40));chims.push({x,y:R.y-ch,w:cw,h:ch});if(Math.random()<.6)gold.push({x:x+cw/2,y:R.y-ch-30,got:false})}
        else if(kind==='line')haz.push({kind,x,w:84,top:R.y-24,bot:R.y-15,base:R.y,hit:new Set()});
        else if(kind==='sign')haz.push({kind,x,w:32,top:R.y-62,bot:R.y-16,base:R.y,hit:new Set(),txt:['FISH','ICE','NETS','INN'][Math.random()*4|0]});
        else if(kind==='pigeon')haz.push({kind,x,w:18,top:R.y-16,bot:R.y,base:R.y,hit:new Set(),ph:Math.random()*6,fly:0,vx:-28});
        else haz.push({kind,x,ax:x,ay:R.y-200,len:175,amp:.75,spd:A.rnd(1.6,2.3),ph:Math.random()*6,w:24,base:R.y,hit:new Set(),hx:x,hy:R.y-25});
        x0=x+150}
      if(n===0&&Math.random()<.5)for(let i=0;i<4;i++)gold.push({x:R.x+60+i*22,y:R.y-20,got:false});
    }
    const ahead=()=>Math.max(camX+W,...all.map(r=>r.x+W));
    while(roofs[roofs.length-1].x<ahead()+400)addRoof();
    const solids=()=>roofs.concat(chims);
    const roofUnder=(x0,x1)=>roofs.find(o=>x1>o.x+1&&x0<o.x+o.w-1);
    const nextRoof=r=>roofs.find(o=>o.x+o.w>r.x+r.w+2&&o.x>r.x-4)||roofs.find(o=>o.x>r.x);
    const pop=(r,txt)=>pops.push({x:r.x+r.w/2,y:r.y-26,t:0,txt});
    function endSolo(why){if(done)return;done=true;A.puff(parts,me.x+me.w/2,me.y+me.h/2,20,'#ffc93c',200);
      const m=Math.floor(me.dist/PX),T={fall:'Missed the roof',bonk:'Bonk! Chimney',sign:'Bonk! A sign',crane:'Hit by a crane hook'};
      env.finish({score:m,big:m+' m',title:T[why]||'Ouch!',lines:[`${coins} coins grabbed`],gold:coins+Math.floor(m/20)})}
    function grapple(r){const T=roofs.find(o=>o.x>r.x+r.w-30&&o!==r.last)||nextRoof(r);if(!T)return false;
      r.grap={t:0,x0:r.x,y0:r.y,tx:T.x+40,ty:T.y-r.h,ax:T.x+10,ay:T.y-170,roof:T};r.cling=0;r.vault=null;r.vy=0;r.ground=null;hooks--;pop(r,'Grapple!');A.sfx&&A.sfx('jump');return true}
    // something knocks a runner: solo ends the run, race costs time
    function hurt(r,why){
      if(!race&&r.isMe){if((why==='fall'||why==='bonk'&&roofs.includes(r.clingObj))&&hooks>0&&grapple(r))return;endSolo(why);return}
      if(why==='fall'){r.out=1;r.vy=0;A.puff(parts,r.x+r.w/2,Math.min(r.y,400),10,'#bfe9ee',90);pop(r,r.isMe?'Splash!':r.name+' fell!');return}
      r.stun=.6;r.cling=0;r.vault=null;r.x-=22;if(r.ground===null)r.vy=Math.max(r.vy,0);pop(r,r.isMe?'Ouch!':r.name+': ouch!');A.puff(parts,r.x+r.w,r.y+r.h/2,8,'#ffffffaa',90)}
    function respawn(r){const R=r.last&&roofs.includes(r.last)?r.last:roofUnder(r.x,r.x+r.w)||roofs.find(o=>o.x+o.w>r.x)||roofs[0];
      r.x=Math.max(R.x+4,Math.min(r.x-60,R.x+R.w-110));for(const c of chims)if(r.x+r.w>c.x-30&&r.x<c.x+c.w)r.x=c.x-r.w-34;r.x=Math.max(R.x+4,r.x);
      setH(r,STAND);r.y=R.y-r.h;r.vy=0;r.ground=R;r.air=r.isMe?st.air+1:1;r.out=0;r.stun=.25;r.vault=null;r.cling=0;r.slide=0;r.big=false;r.dec.clear()}
    function setH(r,h){if(r.h===h)return;r.y+=r.h-h;r.h=h}
    function headClear(r){for(const z of haz)if((z.kind==='line'||z.kind==='sign')&&r.x+r.w>z.x&&r.x<z.x+z.w&&r.y+r.h-STAND<z.bot&&r.y+r.h>z.top)return false;
      for(const z of haz)if(z.kind==='crane'&&Math.abs(z.hx-(r.x+r.w/2))<22&&z.hy+12>r.y+r.h-STAND&&z.hy-12<r.y+r.h)return false;return true}
    // CPU brain: decides once per obstacle, with a chance to get the timing wrong
    function decide(r,key,base){let d=r.dec.get(key);if(d==null){d=Math.random()<r.ai.jerr?base-A.rnd(18,45):base+A.rnd(-5,6);r.dec.set(key,d)}return d}
    function brain(r,dt){
      let jump=false,slide=false;const fr=r.x+r.w;
      if(r.cling>0){r.ct=(r.ct||0)+dt;if(r.ct>r.ai.think)jump=true;return[jump,slide]}r.ct=0;
      if(r.ground){
        const g=r.ground;if(roofs.includes(g)&&g.x+g.w-fr<decide(r,g,16))jump=true;
        if(chims.includes(g)&&g.x+g.w-fr<decide(r,g,8))jump=true;
        for(const c of chims)if(c!==g&&c.x>fr-2&&c.x-fr<decide(r,c,34)&&c.y<r.y+r.h-4)jump=true;
        for(const z of haz){if(z.x+z.w<r.x||z.x-fr>120||z.hit.has(r))continue;
          if(z.kind==='pigeon'&&!z.fly&&z.x-fr<decide(r,z,30)&&z.x>fr-4)jump=true;
          if((z.kind==='line'||z.kind==='sign')&&z.x-fr<decide(r,z,46))slide=true;
          if(z.kind==='crane'&&z.x-fr<decide(r,z,60))slide=true}
      }else{const N=nextRoof(r),under=roofUnder(r.x,fr);
        if(N&&!under&&r.vy>60&&r.air>0&&r.y+r.h>N.y-8&&!r.dec.get('dj'+N.x)){r.dec.set('dj'+N.x,1);if(Math.random()>r.ai.jerr*.6)jump=true}}
      return[jump,slide]}
    function step(r,dt){
      if(r.fin){r.x+=150*dt;if(!r.ground){r.vy=Math.min(r.vy+G*dt,1000);const pb=r.y+r.h;r.y+=r.vy*dt;const R=roofUnder(r.x,r.x+r.w);if(R&&pb<=R.y+.5&&r.y+r.h>=R.y){r.y=R.y-r.h;r.vy=0;r.ground=R}}return}
      if(r.out>0){r.out-=dt;if(r.out<=0)respawn(r);return}
      if(r.grap){const g=r.grap;g.t+=dt/.55;const k=Math.min(1,g.t),cx=g.ax-30,cy=g.ay+40,u=1-k;
        const nx=u*u*g.x0+2*u*k*cx+k*k*g.tx,ny=u*u*g.y0+2*u*k*cy+k*k*g.ty;r.dist+=Math.max(0,nx-r.x);r.x=nx;r.y=ny;
        if(k>=1){r.grap=null;r.ground=g.roof;r.last=g.roof;r.vy=0;r.air=r.isMe?st.air+1:1}return}
      let jp=false,slideKey=false;
      if(r.isMe&&!r.bot){if(env.pressed())r.buf=.14;slideKey=env.keys.down;r.hold=env.keys.jump;if(slideKey&&!r.prevDown)r.slide=Math.max(r.slide,.5);r.prevDown=slideKey}
      else{const [j,s]=brain(r,dt);if(j)r.buf=.1;if(s)r.slide=Math.max(r.slide,.25);slideKey=s}
      r.buf-=dt;r.stun-=dt;r.slow-=dt;
      let v=speed*r.spd*(r.slow>0?.55:1);if(r.stun>0)v=0;
      // wall cling: hold on, jump to vault
      if(r.cling>0){r.cling-=dt;r.vy=Math.min(r.vy+300*dt,60);const pb=r.y+r.h;r.y+=r.vy*dt;
        for(const o of solids())if(o!==r.clingObj&&r.x+r.w>o.x+1&&r.x<o.x+o.w-1&&pb<=o.y+.5&&r.y+r.h>=o.y){r.y=o.y-r.h;r.vy=0}
        if(r.buf>0){r.buf=0;r.vault=r.clingObj;r.big=true;r.cling=0;r.vy=-JV*.95*(r.isMe?1:Math.sqrt(1/st.jump));r.sq=-.25;A.puff(parts,r.x+r.w,r.y+r.h/2,6,'#ffffffaa',70);if(r.isMe)A.sfx&&A.sfx('jump');setH(r,STAND)}
        else if(r.cling<=0){hurt(r,'bonk');return}
        else return}
      if(r.vault&&r.y+r.h>r.vault.y+1)v=0;else r.vault=null;
      // slide (only on the ground; in the air Down drops faster)
      if(r.ground&&(r.slide>0||slideKey)){r.slide-=dt;setH(r,LOW)}
      else{r.slide=Math.max(0,r.slide-dt);if(r.h!==STAND&&(headClear(r)||!r.ground))setH(r,STAND);if(!r.ground&&slideKey&&r.vy>-200)r.vy+=1400*dt}
      const dx=v*dt;r.x+=dx;r.dist+=dx;r.run+=dx;
      if(r.ground)r.coyote=.1;else r.coyote-=dt;
      const jv=r.isMe?JV:BASEJ;
      if(r.buf>0&&r.coyote>0&&r.stun<=0){r.vy=-jv;r.buf=0;r.coyote=0;r.ground=null;r.sq=-.25;setH(r,STAND);r.slide=0;A.puff(parts,r.x+r.w/2,r.y+r.h,4,'#ffffff66',50)}
      else if(r.buf>0&&r.air>0&&!r.ground){r.vy=-jv*.85;r.buf=0;r.air--;r.sq=-.2;A.puff(parts,r.x+r.w/2,r.y+r.h,8,'#bfe9ee',90)}
      else if(r.isMe&&r.buf>0&&!r.ground&&r.air<=0&&jets>0){r.vy=-jv*1.05;r.buf=0;jets--;pop(r,'Jetpack!');A.sfx&&A.sfx('boom');for(let i=0;i<14;i++)parts.push({x:r.x+r.w/2+A.rnd(-4,4),y:r.y+r.h,vx:A.rnd(-40,40),vy:A.rnd(120,260),life:.5,t:0,col:i%2?'#ff9a3c':'#ffe48a',r:3})}
      if(r.vy>=0)r.big=false;if(!r.hold&&!r.big&&r.vy<-300)r.vy=-300;
      r.vy=Math.min(r.vy+G*dt,1000);
      const S=solids();
      for(const o of S){const oh=o.h||600;if(r.x+r.w>o.x&&r.x<o.x+o.w&&r.y+r.h>o.y&&r.y<o.y+oh){
        if(r.y+r.h<=o.y+12&&r.vy>=-50){r.y=o.y-r.h;r.vy=0;r.ground=o;continue}           // small step: hop up onto it
        if(r.x+r.w-dx<=o.x+2){r.x=o.x-r.w;r.cling=.38;r.clingObj=o;r.vy=Math.min(r.vy,0)*.2;r.ground=null;r.coyote=0;if(r.isMe)pop(r,'Jump!');return}
        r.x=o.x-r.w}}
      const prevB=r.y+r.h;r.y+=r.vy*dt;r.ground=null;
      if(r.vy>=0)for(const o of S){if(r.x+r.w>o.x+1&&r.x<o.x+o.w-1&&prevB<=o.y+.5&&r.y+r.h>=o.y){r.y=o.y-r.h;if(r.vy>500)r.sq=.25;r.vy=0;r.ground=o;if(roofs.includes(o))r.last=o;r.air=r.isMe?st.air+1:1;break}}
      r.sq*=Math.pow(.0001,dt);
      // hazards
      for(const z of haz){if(z.hit.has(r))continue;
        if(z.kind==='crane'){const qx=A.clamp(z.hx,r.x,r.x+r.w),qy=A.clamp(z.hy,r.y,r.y+r.h);if(Math.hypot(z.hx-qx,z.hy-qy)<10){z.hit.add(r);hurt(r,'crane');if(done)return}continue}
        if(r.x+r.w<=z.x||r.x>=z.x+z.w||r.y+r.h<=z.top||r.y>=z.bot)continue;
        if(z.kind==='pigeon'){if(z.fly)continue;z.hit.add(r);z.fly=1;
          if(r.vy>0&&prevB<=z.top+8){r.vy=-JV*.6;r.big=true;r.air=Math.max(r.air,1);if(r.isMe){coins++;pop(r,'Stomp! +1');A.sfx&&A.sfx('stomp')}A.puff(parts,z.x+9,z.top+6,10,'#c9c9d6',110)}
          else{r.slow=.8;pop(r,r.isMe?'Pigeon!':r.name+': pigeon!');A.puff(parts,z.x+9,z.top+6,10,'#c9c9d6',110)}continue}
        z.hit.add(r);
        if(z.kind==='line'){r.slow=1.1;pop(r,r.isMe?'Tangled!':r.name+': tangled!');A.puff(parts,r.x+r.w,r.y,8,'#ffffff',80)}
        else{hurt(r,'sign');if(done)return}}
      if(r.y>420){r.y=420;hurt(r,'fall')}
    }
    return{
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt);pops=pops.filter(p=>(p.t+=dt)<1);for(const g of gold)if(g.got)g.t+=dt;
        for(const z of haz){if(z.kind==='crane'){const a=Math.sin(t*z.spd+z.ph)*z.amp;z.hx=z.ax+Math.sin(a)*z.len;z.hy=z.ay+Math.cos(a)*z.len}
          if(z.kind==='pigeon'){if(z.fly){z.fly+=dt;z.x+=60*dt;z.top-=140*dt;z.bot-=140*dt}else if(!done)z.x+=z.vx*dt*(Math.sin(t*3+z.ph)>0?1:.2)}}
        if(done){env.pressed();if(!race){me.vy+=G*dt;me.y+=me.vy*dt}else for(const r of cpus)step(r,dt);return}
        if(!race)speed=Math.min(330,speed+4*dt);
        for(const r of all){step(r,dt);if(done)return;
          if(race&&!r.fin&&r.x>=FIN){r.fin=1;finished.push(r);if(!r.isMe)pop(r,r.name+' finished!')}}
        if(race&&me.fin&&!dn){dn=true;place=finished.indexOf(me)+1;
          const order=[...finished,...cpus.filter(c=>!c.fin).sort((a,b)=>b.x-a.x)];
          done=true;
          env.finish({place,score:RACE_M,noBest:true,big:['1st','2nd','3rd','4th'][place-1]+' place',title:place===1?'Roof champion!':'You made it to the flag',
            extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.fin?'finished':Math.floor(c.x/PX)+' m'}</span></li>`).join('')}</ol>`,
            lines:[`${coins} coins grabbed`],gold:coins+[40,25,14,6][place-1],delay:900})}
        for(const g of gold){if(!g.got&&st.magnet){const dx=me.x+me.w/2-g.x,dy=me.y+me.h/2-g.y,d=Math.hypot(dx,dy);if(d<st.magnet&&d>1){g.x+=dx/d*420*dt;g.y+=dy/d*420*dt}}}
        for(const g of gold)if(!g.got&&Math.abs(g.x-(me.x+me.w/2))<18&&Math.abs(g.y-(me.y+me.h/2))<22){g.got=true;g.t=0;coins++;A.puff(parts,g.x,g.y,5,'#ffe48a',80)}
        camX+=(me.x-70-camX)*Math.min(1,dt*10);
        while(roofs[roofs.length-1].x<ahead()+400)addRoof();
        const back=Math.min(camX,...all.map(r=>r.x))-260;
        while(roofs.length>3&&roofs[1].x+roofs[1].w<back)roofs.shift();
        while(chims.length&&chims[0].x+chims[0].w<back)chims.shift();
        while(haz.length&&haz[0].x+haz[0].w<back-200)haz.shift();
        while(gold.length&&gold[0].x<camX-60)gold.shift();
      },
      hud(){const h=race?[['place',['1st','2nd','3rd','4th'][place?place-1:all.filter(r=>r!==me&&(r.fin&&!me.fin||!r.fin&&r.x>me.x)).length]],['to go',Math.max(0,Math.ceil((FIN-me.x)/PX))+' m']]:[['coins',String(coins)],['distance',Math.floor(me.dist/PX)+' m']];
        if(st.hook&&st.jet)h.push(['hook · jet',hooks+' · '+jets]);else if(st.hook)h.push(['hooks',String(hooks)]);else if(st.jet)h.push(['jets',String(jets)]);return h},
      canMath(){return !!me.ground&&!me.vault&&!me.cling},
      get dbg(){return{me,cpus,roofs,chims,haz,race,get hooks(){return hooks},get jets(){return jets},get done(){return done},get place(){return place},grapple:()=>grapple(me),auto(ai){me.ai=ai;me.bot=true}}},
      draw(ctx,vh){
        const base=vh*.64;
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#1f1d4a');g.addColorStop(.6,'#7a4a86');g.addColorStop(1,'#e98a7a');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.arc(280,vh*.16,26,0,7);ctx.fill();ctx.fillStyle='#fff6d033';ctx.beginPath();ctx.arc(280,vh*.16,40,0,7);ctx.fill();
        const layer=(par,colr,hmin,hmax,wd,yoff)=>{ctx.fillStyle=colr;const off=camX*par;const i0=Math.floor(off/wd)-1;
          for(let i=i0;i<i0+W/wd+3;i++){const hh=hmin+((i*7919)%97)/97*(hmax-hmin);ctx.fillRect(i*wd-off,base+yoff-hh,wd-6,hh+vh)}};
        layer(.15,'#3b2f63',60,140,46,-30);layer(.35,'#2c2550',30,100,60,10);
        ctx.save();ctx.translate(-camX,base);
        const vis=(x,w)=>x<camX+W+40&&x+w>camX-40;
        // crane arms behind the roofs
        for(const z of haz)if(z.kind==='crane'&&vis(z.ax-200,400)){ctx.fillStyle='#e0a030';ctx.fillRect(z.ax-120,z.ay-12,240,10);ctx.fillStyle='#00000040';for(let xx=z.ax-116;xx<z.ax+116;xx+=14)ctx.fillRect(xx,z.ay-12,2,10)}
        for(const r of roofs){if(!vis(r.x,r.w))continue;
          ctx.fillStyle=r.c;ctx.fillRect(r.x,r.y,r.w,vh);ctx.fillStyle='#00000030';ctx.fillRect(r.x+r.w-6,r.y,6,vh);
          ctx.fillStyle='#ffffff30';ctx.fillRect(r.x-3,r.y,r.w+6,5);
          for(let wx=r.x+18;wx<r.x+r.w-24;wx+=34)for(let wy=r.y+26;wy<r.y+vh;wy+=40){const lit=((wx*13+wy*7)|0)%5<2;ctx.fillStyle=lit?'#ffd36acc':'#00000040';ctx.fillRect(wx,wy,12,16)}}
        if(race){const fx=FIN;if(vis(fx-20,60)){ctx.fillStyle='#ddd';ctx.fillRect(fx,-260,4,400);for(let i=0;i<6;i++)for(let j=0;j<3;j++){ctx.fillStyle=(i+j)%2?'#222':'#fff';ctx.fillRect(fx+4+i*8,-260+j*8,8,8)}
          ctx.fillStyle='#ffc93c';ctx.font='900 14px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText('FINISH',fx+6,-226)}}
        for(const c of chims){if(!vis(c.x,c.w))continue;ctx.fillStyle='#8a4a3a';ctx.fillRect(c.x,c.y,c.w,c.h);ctx.fillStyle='#5e2f26';ctx.fillRect(c.x-3,c.y,c.w+6,6);
          ctx.fillStyle='#00000030';for(let yy=c.y+10;yy<c.y+c.h;yy+=8)ctx.fillRect(c.x,yy,c.w,2)}
        for(const z of haz){if(!vis(z.x-200,z.w+400))continue;
          if(z.kind==='line'){ctx.strokeStyle='#5a4636';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(z.x,z.base);ctx.lineTo(z.x,z.top-14);ctx.moveTo(z.x+z.w,z.base);ctx.lineTo(z.x+z.w,z.top-14);ctx.stroke();
            if(!z.hit.size){ctx.strokeStyle='#eee';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(z.x,z.top-12);ctx.quadraticCurveTo(z.x+z.w/2,z.top+2,z.x+z.w,z.top-12);ctx.stroke();
              ['#e85b5b','#5bb8e8','#f2d04a','#8ad07a'].forEach((cl,i)=>{const xx=z.x+14+i*16,yy=z.top-6+Math.sin((i+1)/5*Math.PI)*3;ctx.fillStyle=cl;ctx.fillRect(xx,yy,11,12+Math.sin(t*3+i)*1.5)})}}
          else if(z.kind==='sign'){ctx.fillStyle='#4a3a2a';ctx.fillRect(z.x-4,z.top-40,3,z.base-z.top+40);ctx.fillRect(z.x+z.w+1,z.top-40,3,z.base-z.top+40);ctx.fillRect(z.x-4,z.top-40,z.w+8,3);
            ctx.fillStyle='#c9a35a';ctx.fillRect(z.x,z.top,z.w,z.bot-z.top);ctx.strokeStyle='#6b4a2a';ctx.lineWidth=2;ctx.strokeRect(z.x,z.top,z.w,z.bot-z.top);
            ctx.fillStyle='#3b2a1a';ctx.font='900 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(z.txt,z.x+z.w/2,(z.top+z.bot)/2+3)}
          else if(z.kind==='pigeon'){const bx=z.x+9,by=z.top+8,f=z.fly?Math.sin(t*30):Math.sin(t*6+z.ph)*.3;ctx.fillStyle='#a9a9b8';ctx.beginPath();ctx.ellipse(bx,by+2,9,6,0,0,7);ctx.fill();
            ctx.fillStyle='#7b7b8e';ctx.beginPath();ctx.arc(bx-6,by-4,4.5,0,7);ctx.fill();ctx.fillStyle='#ffb347';ctx.beginPath();ctx.moveTo(bx-10,by-4);ctx.lineTo(bx-14,by-3);ctx.lineTo(bx-10,by-2);ctx.fill();
            ctx.fillStyle='#8e8ea0';ctx.beginPath();ctx.ellipse(bx+2,by-f*8,7,3,-.5-f,0,7);ctx.fill()}
          else if(z.kind==='crane'){ctx.strokeStyle='#333';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(z.ax,z.ay);ctx.lineTo(z.hx,z.hy-10);ctx.stroke();
            ctx.fillStyle='#e0a030';ctx.fillRect(z.ax-6,z.ay-4,12,6);ctx.fillStyle='#6b6b78';ctx.beginPath();ctx.arc(z.hx,z.hy,12,0,7);ctx.fill();
            ctx.strokeStyle='#cfcfd8';ctx.lineWidth=3;ctx.beginPath();ctx.arc(z.hx,z.hy+4,6,.2,Math.PI-.2,true);ctx.stroke()}}
        for(const o of gold){if(o.got&&o.t>.3)continue;const yy=o.y-(o.got?o.t*80:0),sx=Math.abs(Math.cos(t*4+o.x*.05));
          ctx.globalAlpha=o.got?1-o.t/.3:1;ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(o.x,yy,7*sx+1,7,0,0,7);ctx.fill();
          ctx.fillStyle='#fff3b8';ctx.fillRect(o.x-1,yy-4,2*sx,8);ctx.globalAlpha=1}
        for(const r of [...cpus,me]){if(r.out>0)continue;
          if(r.grap){ctx.strokeStyle='#d8c8a0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(r.grap.ax,r.grap.ay);ctx.lineTo(r.x+r.w/2,r.y+4);ctx.stroke();ctx.fillStyle='#888';ctx.beginPath();ctx.arc(r.grap.ax,r.grap.ay,4,0,7);ctx.fill()}
          const bob=r.ground&&r.h===STAND?Math.abs(Math.sin(r.run*.06))*2:0;
          ctx.save();ctx.translate(r.x+r.w/2,r.y+r.h-bob);if(!r.isMe)ctx.globalAlpha=.92;
          if(r.h!==STAND){ctx.scale(1.3,.55)}if(r.cling>0)ctx.rotate(-.2);
          A.drawAvatar(ctx,r.look,1,r.h!==STAND?0:r.sq);ctx.restore();ctx.globalAlpha=1;
          if(race){ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle=r.col;ctx.beginPath();ctx.roundRect(r.x+r.w/2-17,r.y-40,34,12,5);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(r.isMe?'You':r.name,r.x+r.w/2,r.y-31)}
          if(r.stun>0){ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('✦',r.x+r.w/2+Math.sin(t*12)*8,r.y-6)}}
        A.drawParts(ctx,parts);
        ctx.font='900 13px Nunito,sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.fillStyle='#fff';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        ctx.restore();
        if(race){const y=8,x0=12,x1=W-12;ctx.fillStyle='#00000055';ctx.fillRect(x0,y+3,x1-x0,4);
          for(const r of [...cpus,me]){const k=A.clamp((r.x-40)/(FIN-40),0,1);ctx.fillStyle=r.col;ctx.beginPath();ctx.arc(x0+k*(x1-x0),y+5,r.isMe?6:4.5,0,7);ctx.fill()}
          ctx.fillStyle='#fff';ctx.fillRect(x1-2,y,3,10)}
        else{const best=env.best;
          if(best>0){const bx=best*PX+40-camX;if(bx>0&&bx<W){ctx.fillStyle='#ffc93c';ctx.fillRect(bx,0,2,vh);ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText('best',bx+4,14)}}}
      }
    };
  }
});
})();
