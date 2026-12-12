// Starfall Pier: catch falling stars in your net. Special stars (gold, rainbow, shooting), bombs, jellyfish, star-stealing gulls,
// combo multiplier, net power-ups (giant, magnet, double), 4 levels with goals, and a race against CPU catchers on the same pier.
(()=>{
const A=Arcade,W=A.W,BASEV=230,BASEJ=560,TIME=70;
const sky=Array.from({length:80},()=>[Math.random()*W,Math.random(),Math.random()*1.3+.3,Math.random()*6]);
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.5,think:1.05,err:34},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.58,think:.85,err:26},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.66,think:.65,err:18}];
const LEVELS=[
  {name:'Night pier',goal:45,sky:['#0b1430','#263a72','#4a5d9a'],g:1800,fall:1,bad:'anchor'},
  {name:'Meteor shower',goal:60,sky:['#1a0c30','#4a2a6a','#8a4a7a'],g:1800,fall:1.15,bad:'meteor',extra:.5},
  {name:'Lightning storm',goal:40,sky:['#10161e','#2a3440','#46566a'],g:1800,fall:1,bad:'anchor',storm:true},
  {name:'Space',goal:40,sky:['#000008','#0a0a2a','#1a1a4a'],g:760,fall:.7,bad:'meteor',space:true}];
const PUPS={giant:{name:'Giant net',col:'#7fd3c6'},magnet:{name:'Star magnet',col:'#ff8fb1'},double:{name:'Double net',col:'#ffc93c'}};
function star(ctx,x,y,r,rot,c){ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fill()}
function anchor(ctx,x,y,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.strokeStyle='#2b3440';ctx.lineWidth=3.5;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(0,-11,4,0,7);ctx.moveTo(0,-7);ctx.lineTo(0,11);ctx.moveTo(-7,-3);ctx.lineTo(7,-3);ctx.moveTo(-10,5);ctx.quadraticCurveTo(-8,13,0,12);ctx.quadraticCurveTo(8,13,10,5);ctx.stroke();
  ctx.strokeStyle='#9aa7b4';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-1,-6);ctx.lineTo(-1,9);ctx.stroke();ctx.restore()}
function net(ctx,face,sc,col){ctx.strokeStyle='#6b4a36';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(face*8,-12);ctx.lineTo(face*4,-40);ctx.stroke();
  ctx.strokeStyle=col||'#f4f1e8';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(face*2,-44,13*sc,5,0,0,7);ctx.stroke();
  ctx.strokeStyle='#f4f1e866';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(face*2-12*sc,-44);ctx.lineTo(face*2,-34);ctx.lineTo(face*2+12*sc,-44);ctx.stroke()}

A.register({
  id:'catch',name:'Starfall Pier',tag:'Catch falling stars in your net: 4 levels, power-ups and a race vs CPUs.',
  blurb:'Stars are falling into the harbour tonight. Run along the pier and catch them in your net. Gold stars are worth 5, rainbow stars double your points, shooting stars zoom sideways. Keep clear of anchors, bombs and jellyfish, and don’t let the gulls steal your stars. Catch stars in a row for a combo. Play 4 levels with a goal each, or race Pip, Marlo and Juno on the same pier.',
  how:['Move with arrow keys or A and D','Jump with Space, W or Up to catch high stars','Star 1, shooting star 3, gold star 5; rainbow star = double points for 10 s','Catch in a row to grow your combo (x2, x3...); a missed star resets it','Anchors and meteors cost a heart, bombs stun you, jellyfish sting','Jump into a gull to bonk it before it steals your stars','Boxes give a giant net, a star magnet or a double net'],
  pad:['left','right','jump'],fmt:s=>s+' stars',
  opts:[{key:'catchMode',label:'How do you want to play?',items:['Solo level','Race vs CPUs']},{key:'catchLevel',label:'Which level?',items:LEVELS.map(l=>l.name)}],
  cpuIf:()=>A.opt('catchMode')===1,
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0e1838');g.addColorStop(1,'#2b3f78');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#1f6f80';c.fillRect(0,h-14,w,14);c.fillStyle='#6b4a36';c.fillRect(0,h-22,w,6);
    star(c,30,20,7,0,'#ffe48a');star(c,90,34,9,.3,'#ffc93c');star(c,104,14,6,.3,'#ff8fb1');anchor(c,62,16,.2);
    c.save();c.translate(50,h-22);net(c,1,1);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats,race=A.opt('catchMode')===1,L=LEVELS[A.opt('catchLevel')]||LEVELS[0],G=L.g,MV=BASEV*st.speed,JV=BASEJ*Math.sqrt(st.jump)*(L.space?.72:1);
    const catcher=(name,look,x,ai,me)=>({name,look,ai,me,x,y:-26,w:22,h:26,vx:0,vy:0,ground:true,face:1,sq:0,hurt:0,stun:0,slow:0,score:0,caught:0,streak:0,bs:0,rain:0,pu:{},airLeft:0,tx:x,th:0});
    const P=catcher('You',env.look,W/2-11,null,true);
    const cpus=race?RIVALS.map((r,i)=>catcher(r.name,r.look,[40,W-70,W/2+60][i],r,false)):[];
    const all=[P,...cpus];
    let items=[],parts=[],lives=race?99:3+st.hearts,t=0,spawnT=.6,done=false,shake=0,pop=[],bolts=[],boltT=6,flash=0,clouds=[...Array(5)].map((_,i)=>({x:i*110,y:30+i*23%80,s:A.rnd(8,16),w:A.rnd(70,120)})),trails=[],splash=[];
    const pierY=()=>env.viewH-70;
    function spawn(){
      const bad=Math.min(.3,.12+t*.003),r=Math.random();let type;
      if(r<bad)type=Math.random()<.5?L.bad:(Math.random()<.5?'bomb':'jelly');
      else if(r<bad+.07)type='gold';else if(r<bad+.1)type='rainbow';else if(r<bad+.16)type='shoot';else if(r<bad+.2)type='box';else type='star';
      const it={type,x:A.rnd(16,W-16),y:-30,vy:(type===L.bad||type==='bomb'?A.rnd(140,190)+t*2.2:A.rnd(90,150)+t*1.8)*L.fall,vx:0,ph:Math.random()*6,rot:0,vr:A.rnd(-2,2)};
      if(type==='shoot'){it.vx=(Math.random()<.5?-1:1)*A.rnd(160,220);it.x=it.vx>0?-10:W+10;it.y=A.rnd(60,pierY()-180);it.vy=A.rnd(40,70)*L.fall}
      if(type==='meteor'){it.vx=A.rnd(-80,80)}
      if(type==='box')it.pu=Object.keys(PUPS)[Math.floor(Math.random()*3)];
      if(type==='jelly')it.vy*=.7;
      items.push(it);
      if(L.extra&&Math.random()<L.extra)items.push({type:'star',x:A.rnd(16,W-16),y:-60,vy:A.rnd(110,170)*L.fall,vx:0,ph:Math.random()*6,rot:0,vr:A.rnd(-2,2)});
      if(Math.random()<.04+t*.0008&&!items.some(i=>i.type==='gull'))items.push({type:'gull',x:Math.random()<.5?-30:W+30,y:pierY()-A.rnd(70,120),vy:0,vx:0,ph:0,rot:0,vr:0,dir:0});
    }
    function netAt(c,side){const s=side||c.face;return{x:c.x+c.w/2+s*2,y:pierY()+c.y+c.h-44}}
    const netR=c=>17*(1+.35*(c.me?st.net:0))*(c.pu.giant>0?1.9:1);
    function mult(c){return (c.me?Math.min(5,1+Math.floor(c.streak/5)):1)*(c.rain>0?2:1)}
    function hurt(c,kind,it){if(c.hurt>0||c.stun>0)return;c.streak=0;shake=c.me?.35:shake;A.puff(parts,it.x,it.y,14,kind==='bomb'?'#ff9a3a':'#9aa7b4',160);
      if(kind==='bomb'){c.stun=1.2;c.hurt=1.4;if(c.me)pop.push({x:it.x,y:it.y-20,t:0,txt:'Boom! Stunned'})}
      else if(kind==='jelly'){c.slow=2.5;c.hurt=1;it.vy=-260;it.bounced=true;if(c.me)pop.push({x:it.x,y:it.y-20,t:0,txt:'Sting! Slow'});return}
      else{c.hurt=1;if(race){c.stun=1}else if(c.me){lives--;if(lives<=0)finish()}}
      it.dead=true;A.sfx&&c.me&&A.sfx('hit')}
    function collect(c,it){it.dead=true;
      if(it.type==='box'){c.pu[it.pu]=10;if(c.me){pop.push({x:it.x,y:it.y-10,t:0,txt:PUPS[it.pu].name+'!',c:PUPS[it.pu].col});A.sfx&&A.sfx('coin')}A.puff(parts,it.x,it.y,12,PUPS[it.pu].col,120);return}
      c.caught++;c.streak++;c.bs=Math.max(c.bs,c.streak);
      if(it.type==='rainbow'){c.rain=10;if(c.me)pop.push({x:it.x,y:it.y-24,t:0,txt:'Rainbow! x2 points',c:'#ff8fb1'})}
      const v=(it.type==='gold'?5:it.type==='shoot'?3:1)*mult(c);c.score+=v;
      if(c.me){pop.push({x:it.x,y:it.y,t:0,txt:'+'+v,c:c.rain>0?'#ff8fb1':null});A.sfx&&A.sfx('coin')}
      A.puff(parts,it.x,it.y,8,it.type==='gold'?'#ffc93c':it.type==='rainbow'?'#ff8fb1':'#fff3b8',110)}
    function finish(){if(done)return;done=true;
      if(race){const rank=[...all].sort((a,b)=>b.score-a.score),place=rank.indexOf(P)+1;
        env.finish({place,score:P.score,big:['','1st!','2nd','3rd','4th'][place],title:place===1?'Star champion!':'Race over',lines:[L.name+' race',...rank.map(c=>(c.me?'You':c.name)+': '+c.score)],gold:Math.floor(P.score/2)+[0,40,25,15,8][place],delay:1100});return}
      const ok=P.score>=L.goal;
      env.finish({score:P.score,big:P.score+' stars',title:ok?L.name+' cleared!':lives<=0?'Night over':'Time up',cleared:ok,lines:[`Goal: ${L.goal} stars`+(ok?' ✓':''),`${P.caught} caught, best combo ${P.bs}`],gold:Math.floor(P.score/2)+(ok?30:0),delay:1100})}
    function cpuThink(c,dt){c.th-=dt;if(c.th>0)return;c.th=c.ai.think;
      const n=netAt(c);let best=null,bv=0;
      for(const it of items){if(it.dead||['anchor','meteor','bomb','jelly','gull'].includes(it.type))continue;const tl=(n.y-it.y)/Math.max(30,it.vy);if(tl<0)continue;
        const ix=it.x+(it.vx||0)*tl,dist=Math.abs(ix-n.x),need=dist/(BASEV*c.ai.pace);if(need>tl+.15)continue;
        const v=(it.type==='gold'?1.6:it.type==='rainbow'?1.6:it.type==='box'?1.3:it.type==='shoot'?1.3:1)/(1+tl);if(v>bv){bv=v;best={x:ix,tl}}}
      c.tx=best?best.x+A.rnd(-c.ai.err,c.ai.err):c.tx;
      for(const it of items)if(['anchor','meteor','bomb'].includes(it.type)&&Math.abs(it.x-(c.x+c.w/2))<36&&it.y>n.y-200&&it.y<n.y+30){c.tx=c.x+c.w/2+(it.x>c.x+c.w/2?-70:70)}}
    function move(c,dt,dir,jump){
      const mv=(c.me?MV:BASEV*c.ai.pace)*(c.slow>0?.55:1);
      if(c.stun>0)dir=0,jump=false;
      if(dir){c.vx+=dir*3000*dt;c.face=dir}else{const f=2800*dt;c.vx=Math.abs(c.vx)<=f?0:c.vx-Math.sign(c.vx)*f}
      c.vx=A.clamp(c.vx,-mv,mv);
      if(jump){if(c.ground){c.vy=-(c.me?JV:BASEJ*(L.space?.72:1));c.ground=false;c.sq=-.25}else if(c.me&&c.airLeft>0){c.airLeft--;c.vy=-JV*.85;c.sq=-.2;A.puff(parts,c.x+c.w/2,pierY()+c.y+c.h,8,'#bfe9ee',90)}}
      c.vy+=G*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;
      if(c.x<0){c.x=0;c.vx=0}if(c.x+c.w>W){c.x=W-c.w;c.vx=0}
      if(c.y>=-c.h){if(c.vy>400)c.sq=.25;c.y=-c.h;c.vy=0;c.ground=true;c.airLeft=c.me?st.air:0}
      c.sq*=Math.pow(.0001,dt)}
    return{
      get dbg(){return{P,cpus,items,get lives(){return lives},get t(){return t},L}},
      update(dt){
        parts=A.stepParts(parts,dt,500);shake=Math.max(0,shake-dt);flash=Math.max(0,flash-dt);pop=pop.filter(p=>(p.t+=dt)<.9);
        for(const c of clouds){c.x+=c.s*dt;if(c.x>W+80)c.x=-c.w-40}
        splash=splash.filter(s=>(s.t+=dt)<.6);
        const k=env.keys,pier=pierY();
        if(done){env.pressed();for(const it of items)it.y+=it.vy*dt;return}
        t+=dt;if(t>=TIME){finish();return}
        for(const c of all){c.hurt=Math.max(0,c.hurt-dt);c.stun=Math.max(0,c.stun-dt);c.slow=Math.max(0,c.slow-dt);c.rain=Math.max(0,c.rain-dt);for(const q in c.pu)c.pu[q]=Math.max(0,c.pu[q]-dt)}
        move(P,dt,(k.right?1:0)-(k.left?1:0),env.pressed());if(!k.jump&&P.vy<-260)P.vy=-260;
        for(const c of cpus){cpuThink(c,dt);const cx=c.x+c.w/2,d=c.tx-cx;const tgt=items.find(it=>!it.dead&&['star','gold','rainbow','shoot','box'].includes(it.type)&&Math.abs(it.x-cx)<20&&it.y<pier+c.y-70&&it.y>pier+c.y-150&&it.vy>0);
          move(c,dt,Math.abs(d)>8?Math.sign(d):0,!!tgt&&Math.random()<.4)}
        spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(.28,.85-t*.01)*A.rnd(.7,1.3)*(race?.75:1)}
        // lightning
        if(L.storm){boltT-=dt;if(boltT<=0){boltT=A.rnd(3,5);const tg=all[Math.floor(Math.random()*all.length)];bolts.push({x:A.clamp(tg.x+tg.w/2+A.rnd(-30,30),20,W-20),t:1.2})}
          for(const b of bolts){const was=b.t;b.t-=dt;if(was>0&&b.t<=0){flash=.25;shake=.3;A.puff(parts,b.x,pier,20,'#fff7a0',200);for(const c of all)if(Math.abs(c.x+c.w/2-b.x)<26&&c.hurt<=0){c.stun=1.4;c.hurt=1.6;c.streak=0;if(c.me)pop.push({x:b.x,y:pier-60,t:0,txt:'Zap!'})}}}
          bolts=bolts.filter(b=>b.t>-.25)}
        for(const it of items){
          if(it.type==='gull'){if(!it.dir)it.dir=it.x<0?1:-1;it.x+=it.dir*120*dt;it.y+=Math.sin(t*3)*20*dt;if(it.x<-50||it.x>W+50)it.dead=true;
            for(const c of all){const n=netAt(c),body={x:c.x+c.w/2,y:pier+c.y};
              if(c.vy<0&&Math.abs(it.x-body.x)<20&&Math.abs(it.y-(body.y-14))<22){it.dead=true;c.score+=2;A.puff(parts,it.x,it.y,12,'#fff',140);if(c.me)pop.push({x:it.x,y:it.y-20,t:0,txt:'Bonk! +2'});break}
              if(Math.abs(it.x-n.x)<20&&Math.abs(it.y-n.y)<16&&!it.stole){it.stole=true;const s=Math.min(3,c.score);c.score-=s;if(s&&c.me)pop.push({x:it.x,y:it.y-20,t:0,txt:'Gull stole '+s+'!',c:'#ff9a7a'})}}
            continue}
          it.vy+=(it.type==='jelly'&&it.bounced?G*.35:0)*dt;it.y+=it.vy*dt;it.x+=(it.vx||0)*dt;it.rot+=it.vr*dt;if(it.type!=='shoot')it.x+=Math.sin(t*2+it.ph)*12*dt;
          if(L.storm)it.x+=Math.sin(t*.5)*30*dt;
          if(it.type==='star'||it.type==='gold'||it.type==='rainbow'||it.type==='shoot')if(Math.random()<.5)trails.push({x:it.x,y:it.y,t:0,c:it.type==='gold'?'#ffc93c':it.type==='rainbow'?`hsl(${(t*300)%360},90%,70%)`:'#fff3b8'});
          for(const c of all){const n=netAt(c);
            if(c.me&&st.magnet&&!['anchor','meteor','bomb','jelly'].includes(it.type)&&Math.hypot(it.x-n.x,it.y-n.y)<st.magnet*.6+10)it.x+=Math.sign(n.x-it.x)*Math.min(Math.abs(n.x-it.x),150*dt);
            if(c.pu.magnet>0&&!['anchor','meteor','bomb','jelly'].includes(it.type)&&Math.hypot(it.x-n.x,it.y-n.y)<140)it.x+=Math.sign(n.x-it.x)*Math.min(Math.abs(n.x-it.x),220*dt);
            if(['anchor','meteor','bomb','jelly'].includes(it.type)){
              if(!it.dead&&!(it.type==='jelly'&&it.bounced)&&Math.abs(it.x-(c.x+c.w/2))<18&&it.y>pier+c.y-38&&it.y<pier+c.y+c.h+6){hurt(c,it.type,it);if(done)return}}
            else if(!it.dead){const R=netR(c),sides=c.pu.double>0?[-1,1]:[c.face];
              for(const s of sides){const nn=netAt(c,s);if(Math.abs(it.x-nn.x)<R&&Math.abs(it.y-nn.y)<12+(c.pu.giant>0?4:0)){collect(c,it);break}}}
            if(it.dead)break}
          if(it.y>pier+30&&!it.dead){it.dead=true;splash.push({x:it.x,t:0});A.puff(parts,it.x,pier+24,6,'#bfe9ee',80);
            if(['star','gold','rainbow','shoot'].includes(it.type)){P.streak=0}}
          if(it.type==='shoot'&&(it.x<-30||it.x>W+30))it.dead=true;
          if(it.y<-200)it.dead=true}
        items=items.filter(i=>!i.dead);
        trails=trails.filter(tr=>(tr.t+=dt)<.4);
      },
      hud(){const h=[[race?'stars':'stars',String(P.score)+(race?'':'/'+L.goal)],['time',Math.max(0,Math.ceil(TIME-t))+'s']];if(!race)h.unshift(['lives','♥'.repeat(Math.max(0,lives))||'0']);
        else{const ahead=cpus.filter(c=>c.score>P.score).length;h.push(['place',['1st','2nd','3rd','4th'][ahead]])}return h},
      draw(ctx,vh){
        const pier=vh-70,tt=performance.now()/1000;
        ctx.save();if(shake>0)ctx.translate(A.rnd(-4,4)*shake*3,A.rnd(-4,4)*shake*3);
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,L.sky[0]);g.addColorStop(.7,L.sky[1]);g.addColorStop(1,L.sky[2]);ctx.fillStyle=g;ctx.fillRect(-10,-10,W+20,vh+20);
        for(const s of sky){ctx.globalAlpha=.4+.4*Math.sin(tt*1.5+s[3]);ctx.fillStyle='#fffbe6';ctx.fillRect(s[0],s[1]*pier*.9,s[2]*(L.space?1.5:1),s[2]*(L.space?1.5:1))}ctx.globalAlpha=1;
        if(L.space){ctx.fillStyle='#c46a8a';ctx.beginPath();ctx.arc(W-70,90,34,0,7);ctx.fill();ctx.strokeStyle='#ffd9a0';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(W-70,90,54,10,-.3,0,7);ctx.stroke();ctx.fillStyle='#7fd3c6';ctx.beginPath();ctx.arc(60,150,14,0,7);ctx.fill()}
        else{ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.arc(70,70,22,0,7);ctx.fill();ctx.fillStyle=L.sky[0];ctx.beginPath();ctx.arc(80,64,20,0,7);ctx.fill()}
        if(!L.space)for(const c of clouds){ctx.fillStyle=L.storm?'#3a4656cc':'#ffffff18';ctx.beginPath();ctx.ellipse(c.x,c.y,c.w/2,12,0,0,7);ctx.ellipse(c.x+c.w*.2,c.y-8,c.w/3,12,0,0,7);ctx.fill()}
        if(L.storm){ctx.strokeStyle='#9ab4d055';ctx.lineWidth=1;for(let i=0;i<40;i++){const x=(i*53+tt*60)%W,y=(i*97+tt*500)%vh;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-3,y+10);ctx.stroke()}}
        if(L.space){ctx.fillStyle='#2a2a4a';ctx.fillRect(0,pier-14,W,14);for(let x=10;x<W;x+=46){ctx.fillStyle='#3a3a5a';ctx.beginPath();ctx.ellipse(x,pier-12,14,4,0,0,7);ctx.fill()}}
        else{ctx.fillStyle='#16224a';ctx.beginPath();ctx.moveTo(0,pier-10);for(let x=0;x<=W;x+=30)ctx.lineTo(x,pier-26-((x*31)%23));ctx.lineTo(W,pier);ctx.lineTo(0,pier);ctx.fill()}
        ctx.fillStyle=L.space?'#1a1a3a':'#1f6f80';ctx.fillRect(0,pier+6,W,vh);
        ctx.strokeStyle='#bfe9ee66';ctx.lineWidth=1.5;for(let r=0;r<3;r++){ctx.beginPath();for(let x=0;x<=W;x+=8){const y=pier+22+r*14+Math.sin(x*.05+tt*2+r)*2;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
        for(const s of splash){ctx.strokeStyle=`rgba(191,233,238,${1-s.t/.6})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(s.x,pier+24,6+s.t*40,2+s.t*8,0,0,7);ctx.stroke()}
        ctx.fillStyle='#6b4a36';ctx.fillRect(0,pier,W,9);A.tex(ctx,'wood',0,pier,W,9);ctx.fillStyle='#8a6247';ctx.fillRect(0,pier,W,3);
        ctx.fillStyle='#4a3326';for(let x=14;x<W;x+=60)ctx.fillRect(x,pier+9,7,50);
        for(const lx of [40,W-40]){ctx.fillStyle='#2b3440';ctx.fillRect(lx-2,pier-64,4,64);ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(lx,pier-66,6,0,7);ctx.fill();ctx.fillStyle='#ffe48a22';ctx.beginPath();ctx.arc(lx,pier-66,22,0,7);ctx.fill()}
        for(const b of bolts){if(b.t>0){ctx.globalAlpha=.4+.4*Math.sin(tt*30);ctx.fillStyle='#fff7a0';ctx.fillRect(b.x-14,pier-4,28,4);ctx.globalAlpha=1}else{ctx.strokeStyle='#fff7a0';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(b.x+A.rnd(-10,10),0);for(let y=40;y<pier;y+=40)ctx.lineTo(b.x+A.rnd(-14,14),y);ctx.lineTo(b.x,pier);ctx.stroke()}}
        for(const tr of trails){ctx.globalAlpha=(1-tr.t/.4)*.6;ctx.fillStyle=tr.c;ctx.beginPath();ctx.arc(tr.x,tr.y,2.5*(1-tr.t/.4)+.5,0,7);ctx.fill()}ctx.globalAlpha=1;
        for(const it of items){
          if(it.type==='anchor')anchor(ctx,it.x,it.y,it.rot*.3);
          else if(it.type==='meteor'){ctx.fillStyle='#ff7a2a55';ctx.beginPath();ctx.moveTo(it.x-8,it.y);ctx.lineTo(it.x-it.vx*.2,it.y-40);ctx.lineTo(it.x+8,it.y);ctx.fill();ctx.fillStyle='#6a4a3a';ctx.beginPath();ctx.arc(it.x,it.y,10,0,7);ctx.fill();ctx.fillStyle='#4a3326';ctx.beginPath();ctx.arc(it.x-3,it.y-2,3,0,7);ctx.fill()}
          else if(it.type==='bomb'){ctx.fillStyle='#222';ctx.beginPath();ctx.arc(it.x,it.y,9,0,7);ctx.fill();ctx.fillStyle='#ffe48a';ctx.fillRect(it.x-1,it.y-14,2,5);ctx.fillStyle=Math.sin(tt*30)>0?'#ff5a2a':'#ffd34a';ctx.beginPath();ctx.arc(it.x,it.y-15,2.5,0,7);ctx.fill()}
          else if(it.type==='jelly'){ctx.fillStyle='#ff9ad5cc';ctx.beginPath();ctx.arc(it.x,it.y,10,Math.PI,0);ctx.fill();ctx.strokeStyle='#ff9ad5';ctx.lineWidth=1.5;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(it.x+i*4,it.y);ctx.lineTo(it.x+i*4+Math.sin(tt*6+i)*3,it.y+12);ctx.stroke()}}
          else if(it.type==='gull'){const f=Math.sin(tt*12)*6;ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(it.x,it.y,11,6,0,0,7);ctx.fill();ctx.strokeStyle='#f4f1e8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(it.x-12,it.y-4-f);ctx.lineTo(it.x,it.y-2);ctx.lineTo(it.x+12,it.y-4-f);ctx.stroke();ctx.fillStyle='#ffb02a';ctx.fillRect(it.x+(it.dir||1)*10,it.y-1,(it.dir||1)*6,3)}
          else if(it.type==='box'){const C=PUPS[it.pu].col;ctx.fillStyle=C+'44';ctx.beginPath();ctx.arc(it.x,it.y,15,0,7);ctx.fill();ctx.fillStyle=C;ctx.fillRect(it.x-9,it.y-9,18,18);ctx.fillStyle='#fff';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(it.pu==='giant'?'N':it.pu==='magnet'?'M':'2',it.x,it.y+4)}
          else{const gold=it.type==='gold',rb=it.type==='rainbow',sh=it.type==='shoot',col=gold?'#ffc93c':rb?`hsl(${(tt*300)%360},90%,70%)`:sh?'#9be7ff':'#fff3b8',r=gold?11:rb?10:7;
            ctx.fillStyle=col.startsWith('hsl')?'#ff8fb133':col+'33';ctx.beginPath();ctx.arc(it.x,it.y,r+6,0,7);ctx.fill();star(ctx,it.x,it.y,r,it.rot,col);
            if(sh){ctx.strokeStyle='#9be7ff88';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(it.x,it.y);ctx.lineTo(it.x-it.vx*.25,it.y-it.vy*.25);ctx.stroke()}}}
        for(const c of all){ctx.save();ctx.translate(c.x+c.w/2,pier+c.y+c.h);if(c.hurt&&Math.floor(c.hurt*12)%2)ctx.globalAlpha=.4;if(!c.me)ctx.globalAlpha*=.9;
          const sc=(1+.35*(c.me?st.net:0))*(c.pu.giant>0?1.9:1),col=c.pu.magnet>0?'#ff8fb1':c.rain>0?`hsl(${(tt*300)%360},90%,70%)`:null;
          net(ctx,c.face,sc,col);if(c.pu.double>0)net(ctx,-c.face,sc,'#ffc93c');A.drawAvatar(ctx,c.look,c.face,c.sq);
          if(c.stun>0){ctx.fillStyle='#ffe48a';for(let i=0;i<3;i++){const a=tt*6+i*2.1;star(ctx,Math.cos(a)*12,-40+Math.sin(a)*4,4,a,'#ffe48a')}}
          ctx.restore();ctx.globalAlpha=1;if(!c.me){ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(c.name+' '+c.score,c.x+c.w/2,pier+c.y-48)}}
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';
        for(const p of pop){ctx.globalAlpha=1-p.t/.9;ctx.lineWidth=4;ctx.strokeStyle='#0b1430';ctx.strokeText(p.txt,p.x,p.y-p.t*40);ctx.fillStyle=p.c||'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*40)}ctx.globalAlpha=1;
        const m=mult(P);if(P.streak>=3||m>1){ctx.font='800 14px Nunito,sans-serif';ctx.fillStyle='#ffe48a';ctx.fillText(P.streak+' in a row · x'+m,W/2,22)}
        const pu=Object.keys(P.pu).filter(q=>P.pu[q]>0);if(pu.length){ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText(pu.map(q=>PUPS[q].name+' '+Math.ceil(P.pu[q])+'s').join(' · '),W/2,40)}
        if(t<2.2){ctx.font='400 30px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0b1430';const s=L.name+(race?' race':' · goal '+L.goal);ctx.strokeText(s,W/2,vh*.38);ctx.fillStyle='#ffe48a';ctx.fillText(s,W/2,vh*.38)}
        ctx.restore();
        if(flash>0){ctx.fillStyle=`rgba(255,255,230,${flash*2})`;ctx.fillRect(0,0,W,vh)}
      }
    };
  }
});
})();
