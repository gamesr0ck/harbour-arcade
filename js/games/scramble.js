// Shell Scramble: top-down beach race against three CPUs. Carry up to 10 shells in your bag and bank them in your bucket.
// Special shells (pearl, golden conch, magic freeze shell), crabs, gulls that steal, waves, holes, 4 beaches,
// and modes: classic, team scramble, steal the bucket, race to 30.
(()=>{
const A=Arcade,W=A.W,TIME=60,BASEACC=950,BASEDASH=330,BAG=10;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.55,think:.9},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.62,think:.75},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.68,think:.6}
];
const BEACHES=[{name:'Sunny bay',sand:'#f2dcae',dot:'#e8cc98',sea:'#2a8a96'},{name:'Rocky cove',sand:'#d9c9a8',dot:'#c4b290',sea:'#1f6f80',rocks:true},
  {name:'Night beach',sand:'#c9b48a',dot:'#b8a37a',sea:'#14304a',night:true},{name:'Jungle beach',sand:'#e9d39a',dot:'#d4bc80',sea:'#2a9a86',palms:true}];
const VAL={shell:1,pearl:3,conch:10,magic:1};
function shell(ctx,x,y,k,s=1,tt=0){ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  if(k==='pearl'){ctx.fillStyle='#f6d6e4';ctx.beginPath();ctx.arc(0,0,6,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-2,-2,2,0,7);ctx.fill();ctx.restore();return}
  if(k==='conch'){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.moveTo(-10,4);ctx.quadraticCurveTo(-6,-10,8,-6);ctx.lineTo(10,2);ctx.quadraticCurveTo(0,8,-10,4);ctx.fill();ctx.strokeStyle='#c8902a';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(2,-1,4,0,5);ctx.stroke();ctx.restore();return}
  const magic=k==='magic';ctx.fillStyle=magic?`hsl(${(tt*200)%360},80%,75%)`:'#ffd1b0';ctx.beginPath();ctx.moveTo(0,5);ctx.arc(0,0,8,Math.PI*1.05,Math.PI*1.95);ctx.closePath();ctx.fill();
  ctx.strokeStyle=magic?'#fff':'#e8946a';ctx.lineWidth=1.2;ctx.beginPath();for(const a of[-.8,-.4,0,.4,.8]){ctx.moveTo(0,5);ctx.lineTo(Math.sin(a)*7.5,-Math.cos(a)*7.5)}ctx.stroke();
  ctx.fillStyle=magic?'#fff':'#e8946a';ctx.fillRect(-3,4,6,2.5);ctx.restore()}
function crab(ctx,x,y,t){ctx.save();ctx.translate(x,y);ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(0,5,13,4,0,0,7);ctx.fill();
  ctx.strokeStyle='#b8402c';ctx.lineWidth=2;const k=Math.sin(t*16)*2;
  for(const s of[-1,1])for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(s*6,i*2-1);ctx.lineTo(s*12,i*3+2+(i%2?k:-k));ctx.stroke()}
  ctx.fillStyle='#d9563c';ctx.beginPath();ctx.ellipse(0,0,10,7,0,0,7);ctx.fill();
  for(const s of[-1,1]){ctx.beginPath();ctx.arc(s*13,-6+(s>0?k:-k)*.5,4,0,7);ctx.fill()}
  ctx.fillStyle='#fff';ctx.fillRect(-4,-8,3,3);ctx.fillRect(2,-8,3,3);ctx.fillStyle='#14303a';ctx.fillRect(-3,-7,1.5,1.5);ctx.fillRect(3,-7,1.5,1.5);ctx.restore()}
function bucket(ctx,x,y,col,n){ctx.save();ctx.translate(x,y);ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(0,6,16,5,0,0,7);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-13,-12);ctx.lineTo(13,-12);ctx.lineTo(10,6);ctx.lineTo(-10,6);ctx.fill();
  ctx.fillStyle='#ffffff55';ctx.fillRect(-12,-12,24,3);ctx.strokeStyle='#555';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,-12,12,Math.PI,0);ctx.stroke();
  if(n>0){ctx.fillStyle='#ffd1b0';for(let i=0;i<Math.min(5,Math.ceil(n/4));i++){ctx.beginPath();ctx.arc(-8+i*4,-13,3,0,7);ctx.fill()}}
  ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(n,0,2);ctx.restore()}

A.register({
  id:'scramble',name:'Shell Scramble',tag:'Grab shells, bank them in your bucket, and beat three CPUs. 4 beaches, 4 modes.',
  blurb:'The tide has left shells all over the beach. You can carry 10 at a time, so run back to your bucket to bank them. Bump rivals to make them drop shells. Grab pearls, golden conches and magic shells that freeze everyone else. Watch out for crabs, thieving gulls, waves and holes. Play classic, team scramble, steal the bucket or race to 30.',
  how:['Move with arrow keys or WASD','Dash with Space or Shift: dash into a rival to knock shells out of their bag','Your bag holds 10 shells. Walk into your bucket to bank them','Shell 1, pearl 3, golden conch 10. Magic shell freezes your rivals','Only banked shells count!','Crabs pinch, gulls steal, waves wash shells away, holes trip you'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dash',topdown:true,powers:true,fmt:s=>s+(s===1?' shell':' shells'),
  opts:[{key:'scrMode',label:'Which mode?',items:['Classic (60 s)','Team scramble','Steal the bucket','Race to 30']},{key:'scrBeach',label:'Which beach?',items:BEACHES.map(b=>b.name)}],
  thumb(c,w,h){c.fillStyle='#f2dcae';c.fillRect(0,0,w,h);c.fillStyle='#2a8a96';c.fillRect(0,0,w,14);c.fillStyle='#e9f6f4';c.fillRect(0,12,w,3);
    shell(c,24,40,'shell');shell(c,86,66,'conch');shell(c,60,30,'pearl');crab(c,90,36,0);bucket(c,104,82,'#ffc93c',4);
    c.save();c.translate(40,72);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(70,52);c.scale(.85,.85);A.drawAvatar(c,RIVALS[0].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats,mode=A.opt('scrMode'),BCH=BEACHES[A.opt('scrBeach')]||BEACHES[0],team=mode===1,steal=mode===2,race=mode===3,LIMIT=race?120:TIME;
    const mk=(name,look,x,y,tm,col)=>({name,look,x,y,vx:0,vy:0,face:1,n:0,bag:0,stun:0,cd:0,dashT:0,tgt:null,rt:0,team:tm,col,frozen:0,slow:0,ink:0,turbo:0});
    const me=mk('You',env.look,W/2,0,0,'#ffc93c');me.isMe=true;me.acc=BASEACC*st.speed;me.dash=BASEDASH*Math.sqrt(st.jump);
    const cpus=RIVALS.map((r,i)=>{const b=mk(r.name,r.look,[60,W/2,W-60][i],0,team?(i===1?0:1):i+1,r.look.body);b.ai=r;b.acc=BASEACC*r.pace;b.dash=BASEDASH;return b});
    const all=[me,...cpus];
    const PW=A.makePowers(env,{me,rivals:cpus.filter(c=>c.team!==0),pos:b=>({x:b.x,y:b.y}),cpuWants:()=>me.n>=Math.max(...cpus.map(c=>c.n))});
    let time=LIMIT,pre=1.6,done=false,parts=[],shells=[],crabs=[],spawnT=0,vh0=0,dirX=0,dirY=-1,pops=[],buckets=[],holes=[],rocks=[],gulls=[],gullT=8,wave={t:10,on:0},steps=[],banner=null;
    const top=()=>48,bot=()=>env.viewH-24;
    const bucketOf=b=>buckets.find(k=>k.team===b.team);
    const score=b=>team?buckets.find(k=>k.team===b.team).n:bucketOf(b).n;
    function blocked(x,y,r){return rocks.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+r)}
    function freeSpot(r){for(let k=0;k<50;k++){const x=A.rnd(20,W-20),y=A.rnd(top()+14,bot()-40);if(!blocked(x,y,r+6)&&!holes.some(h=>Math.hypot(h.x-x,h.y-y)<h.r+12)&&!buckets.some(b=>Math.hypot(b.x-x,b.y-y)<30))return{x,y}}return{x:W/2,y:(top()+bot())/2}}
    function place(){const vh=env.viewH;vh0=vh;const B=bot();
      buckets=team?[{team:0,x:W*.2,y:B-4,n:0,col:'#ffc93c'},{team:1,x:W*.8,y:B-4,n:0,col:'#e8602c'}]:all.map((b,i)=>({team:b.team,x:W*[.5,.14,.86,.32][i],y:i===3?top()+40:B-4,n:0,col:b.col}));
      if(!team){buckets[3].x=W*.5;buckets[3].y=top()+30;buckets[0].y=B-4}
      me.y=vh*.6;cpus.forEach((b,i)=>b.y=vh*[.4,.7,.4][i]);
      rocks=BCH.rocks?[...Array(5)].map((_,i)=>({x:W*(.15+i*.18)+A.rnd(-20,20),y:top()+(bot()-top())*(.25+(i%3)*.22),r:A.rnd(14,20)})):BCH.palms?[...Array(4)].map((_,i)=>({x:W*(.2+i*.2),y:top()+(bot()-top())*(i%2?.35:.6),r:10,palm:true})):[];
      holes=[...Array(3)].map(()=>{const s=freeSpot(16);return{x:s.x,y:s.y,r:14}});
      crabs=[0,1,2].map(i=>({y:top()+(bot()-top())*(.25+i*.27),x:A.rnd(30,W-30),v:A.rnd(55,90)*(Math.random()<.5?-1:1),ph:Math.random()*6}));
      shells=[];for(let i=0;i<9;i++)addShell()}
    function addShell(){const s=freeSpot(8),r=Math.random();shells.push({x:s.x,y:s.y,k:r<.04?'conch':r<.08?'magic':r<.2?'pearl':'shell',t:0})}
    place();
    function pop(x,y,txt,c){pops.push({x,y,t:0,txt,c})}
    function drop(b,n,why){n=Math.min(n,b.bag);if(n<=0)return;b.bag-=n;for(let i=0;i<n;i++){const a=Math.random()*6.28,d=A.rnd(20,50);shells.push({x:A.clamp(b.x+Math.cos(a)*d,20,W-20),y:A.clamp(b.y+Math.sin(a)*d,top()+14,bot()-6),k:'shell',t:0})}
      if(b.isMe||why)pop(b.x,b.y-46,(b.isMe?'':b.name+' ')+(why||'dropped')+' -'+n,'#ff9a7a')}
    function dash(b,dx,dy){const l=Math.hypot(dx,dy)||1;b.vx+=dx/l*b.dash;b.vy+=dy/l*b.dash;b.cd=1.2;b.dashT=.25}
    function brain(b,dt){
      if(b.frozen>0)return[0,0];
      b.rt-=dt;const bk=bucketOf(b);
      const goHome=b.bag>=BAG||(b.bag>=6&&Math.hypot(bk.x-b.x,bk.y-b.y)<120)||(b.bag>0&&!race&&time<6)||(race&&b.bag+bk.n>=30);
      if(goHome)b.tgt=bk;
      else if(b.rt<=0||!b.tgt||b.tgt.gone||b.tgt===bk){let best=null,bs=1e9;
        for(const s of shells){const d=Math.hypot(s.x-b.x,s.y-b.y)-(s.k==='conch'?160:s.k==='pearl'?60:s.k==='magic'?50:0);
          const rival=all.some(o=>o!==b&&Math.hypot(s.x-o.x,s.y-o.y)<d*.6);if(d+(rival?120:0)<bs){bs=d+(rival?120:0);best=s}}
        if(steal&&Math.random()<.35){const rb=buckets.filter(k=>k.team!==b.team&&k.n>=4).sort((p,q)=>q.n-p.n)[0];if(rb&&Math.hypot(rb.x-b.x,rb.y-b.y)<bs+60)best=rb}
        // bump a rival with a full bag
        const victim=all.find(o=>o!==b&&o.team!==b.team&&o.bag>=6&&Math.hypot(o.x-b.x,o.y-b.y)<100);if(victim&&Math.random()<.22)best=victim;
        b.tgt=best;b.rt=b.ai.think*A.rnd(.7,1.5)}
      if(!b.tgt)return[0,0];
      let dx=b.tgt.x-b.x,dy=b.tgt.y-b.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
      for(const c of crabs){const cx=b.x-c.x,cy=b.y-c.y,cd=Math.hypot(cx,cy);if(cd<48){dx+=cx/cd*1.4;dy+=cy/cd*1.4}}
      for(const h of [...holes,...rocks]){const ox=h.x-b.x,oy=h.y-b.y,pr=ox*dx+oy*dy,lat=-ox*dy+oy*dx;if(pr>-4&&pr<Math.min(d,h.r+50)&&Math.abs(lat)<h.r+16){const sg=lat>0?-1:1;const nx=dx+(-dy)*sg*1.8,ny=dy+dx*sg*1.8;dx=nx;dy=ny}}
      if(wave.on>0&&b.y<top()+(bot()-top())*.45){dy+=1.5}
      if(b.cd<=0&&((d>90&&Math.random()<dt*.4)||(b.tgt.bag!==undefined&&d<70)))dash(b,dx,dy);
      return[dx,dy];
    }
    function finishRace(){if(done)return;done=true;
      if(team){const a=buckets[0].n,c=buckets[1].n,place=a>=c?1:2;
        env.finish({place,score:a,big:a+' : '+c,title:place===1?'Your team wins!':'Their team wins',lines:['You and Marlo vs Pip and Juno',`You banked ${me.n} yourself`],gold:me.n*2+(place===1?35:10),delay:1200});return}
      const order=[...all].sort((a,b)=>score(b)-score(a)),place=order.indexOf(me)+1;
      env.finish({place,score:score(me),big:score(me)+(score(me)===1?' shell':' shells'),title:place===1?(race?'First to 30!':'Beach champ!'):['1st','2nd','3rd','4th'][place-1]+' place',lines:[BCH.name+(steal?' · steal the bucket':race?' · race to 30':'')],
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${score(c)}</span></li>`).join('')}</ol>`,
        gold:score(me)*2+[30,18,10,3][place-1],delay:1200})}
    return{
      get dbg(){return{me,cpus,get buckets(){return buckets},get shells(){return shells},get time(){return time},get done(){return done}}},
      update(dt){
        if(Math.abs(env.viewH-vh0)>1&&pre>0)place();
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.9);steps=steps.filter(s=>(s.t+=dt)<1.2);if(banner&&(banner.t-=dt)<=0)banner=null;
        const T=top(),B=bot();
        for(const c of crabs){c.ph+=dt;if(pre>0)continue;c.x+=c.v*dt*(done?0:1);if(c.x<20||c.x>W-20){c.v=-c.v;c.x=A.clamp(c.x,20,W-20)}}
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        time-=dt;PW.update(dt,true);
        // waves and gulls
        wave.t-=dt;if(wave.t<=0){wave.t=A.rnd(9,13);wave.on=2.2;banner={txt:'Wave coming!',t:1}}
        const wy=T+(B-T)*.45*Math.min(1,Math.sin(Math.max(0,wave.on)/2.2*Math.PI)*1.3);
        if(wave.on>0){wave.on-=dt;for(const s of shells)if(s.y<wy&&Math.random()<dt*.5){s.y=Math.min(B-6,s.y+A.rnd(40,90));s.x=A.clamp(s.x+A.rnd(-40,40),20,W-20)}}
        gullT-=dt;if(gullT<=0){gullT=A.rnd(7,11);const tg=[...all].sort((a,b)=>b.bag-a.bag)[0];if(tg.bag>0){const fromL=Math.random()<.5;gulls.push({x:fromL?-30:W+30,y:tg.y-20,v:fromL?170:-170,tg,stole:false})}}
        for(const g of gulls){g.x+=g.v*dt;g.y+=((g.tg.y-20)-g.y)*Math.min(1,2*dt);if(!g.stole&&Math.hypot(g.x-g.tg.x,g.y-(g.tg.y-20))<22){g.stole=true;const n=Math.min(2,g.tg.bag);g.tg.bag-=n;if(n)pop(g.tg.x,g.tg.y-50,(g.tg.isMe?'':g.tg.name+': ')+'Gull stole '+n+'!','#ff9a7a')}}
        gulls=gulls.filter(g=>g.x>-60&&g.x<W+60);
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy){dirX=ix;dirY=iy}
        if(env.pressed()&&me.cd<=0&&me.stun<=0&&me.frozen<=0)dash(me,dirX,dirY);
        for(const b of all){b.cd-=dt;b.dashT-=dt;
          if(b.stun>0){b.stun-=dt;b.vx*=Math.exp(-8*dt);b.vy*=Math.exp(-8*dt)}
          else{let [mx,my]=b.isMe?[ix,iy]:brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b)*(wave.on>0&&b.y<wy?.5:1)*(b.bag>=BAG?.9:1);mx*=f;my*=f;
            b.vx+=mx*b.acc*dt;b.vy+=my*b.acc*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx);
            if(l>.3&&Math.random()<dt*8)steps.push({x:b.x+A.rnd(-4,4),y:b.y,t:0})}
          b.vx*=Math.exp(-4*dt);b.vy*=Math.exp(-4*dt);b.x+=b.vx*dt;b.y+=b.vy*dt;
          if(b.x<12){b.x=12;b.vx=0}if(b.x>W-12){b.x=W-12;b.vx=0}if(b.y<T+10){b.y=T+10;b.vy=0}if(b.y>B){b.y=B;b.vy=0}
          for(const o of rocks){const dx=b.x-o.x,dy=b.y-o.y,d=Math.hypot(dx,dy);if(d<o.r+10&&d>0){b.x=o.x+dx/d*(o.r+10);b.y=o.y+dy/d*(o.r+10)}}
          if(b.stun<=0){for(const c of crabs)if(Math.abs(c.x-b.x)<18&&Math.abs(c.y-(b.y-8))<16){b.stun=1;b.vx=(b.x-c.x)*12;b.vy=(b.y-c.y)*8;A.puff(parts,b.x,b.y-10,8,'#d9563c',120);drop(b,1,b.isMe?'Pinched!':null)}
            for(const h of holes)if(Math.hypot(h.x-b.x,h.y-b.y)<h.r-2){b.stun=1.2;b.vx=b.vy=0;A.puff(parts,b.x,b.y,10,BCH.dot,100);drop(b,2,b.isMe?'Tripped!':null);b.y=h.y+h.r+6}}
          if(wave.on>0&&b.y<wy&&b.bag>0&&Math.random()<dt*.6)drop(b,1,b.isMe?'Washed away':null);
          // bank at your bucket, steal from others
          const bk=bucketOf(b);if(b.bag>0&&Math.hypot(bk.x-b.x,bk.y-b.y)<26){bk.n+=b.bag;b.n+=b.bag;if(b.isMe){pop(bk.x,bk.y-30,'Banked '+b.bag+'!','#9bffb0');A.sfx&&A.sfx('coin')}A.puff(parts,bk.x,bk.y-12,10,'#fff',100);b.bag=0;
            if(race&&score(b)>=30){finishRace();return}}
          if(steal&&b.bag<BAG)for(const o of buckets)if(o.team!==b.team&&o.n>0&&Math.hypot(o.x-b.x,o.y-b.y)<26){b.stealT=(b.stealT||0)-dt;if(b.stealT<=0){b.stealT=.35;o.n--;b.bag++;if(b.isMe)pop(o.x,o.y-30,'Stolen +1','#ffc93c');else if(o===bucketOf(me))pop(o.x,o.y-30,b.name+' is stealing!','#ff9a7a')}}
        }
        // bumping: a dash knocks shells out of a bag
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
          if(d>0&&d<22){const o=(22-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o;
            if(a.team!==b.team){if(a.dashT>0&&!b.hitT){drop(b,Math.ceil(b.bag/2),a.isMe||b.isMe?'bumped':null);b.vx+=dx/d*200;b.vy+=dy/d*200;b.hitT=.6}if(b.dashT>0&&!a.hitT){drop(a,Math.ceil(a.bag/2),a.isMe||b.isMe?'bumped':null);a.vx-=dx/d*200;a.vy-=dy/d*200;a.hitT=.6}}}}
        for(const b of all)if(b.hitT){b.hitT-=dt;if(b.hitT<=0)b.hitT=0}
        for(const s of shells){s.t+=dt;
          if(st.magnet&&me.bag<BAG){const dx=me.x-s.x,dy=me.y-8-s.y,d=Math.hypot(dx,dy);if(d<st.magnet&&d>1){s.x+=dx/d*200*dt;s.y+=dy/d*200*dt}}
          for(const b of all)if(!s.gone&&b.stun<=0&&b.frozen<=0&&b.bag<BAG&&Math.hypot(s.x-b.x,s.y-(b.y-6))<18){s.gone=true;
            if(s.k==='magic'){for(const o of all)if(o.team!==b.team){o.frozen=Math.max(o.frozen||0,3)}pop(s.x,s.y-20,(b.isMe?'':b.name+': ')+'Magic shell! Freeze!','#9be7ff');A.puff(parts,s.x,s.y,20,'#9be7ff',160);b.bag++}
            else{const v=VAL[s.k];b.bag=Math.min(BAG,b.bag+v);if(b.isMe)pop(s.x,s.y,s.k==='conch'?'Golden conch! +10':'+'+v,s.k==='conch'?'#ffd34a':null)}
            A.puff(parts,s.x,s.y,6,s.k==='pearl'?'#fff':s.k==='conch'?'#ffd34a':'#ffd1b0',90);if(b.isMe&&b.bag>=BAG)banner={txt:'Bag full! Go to your bucket',t:1.4}}}
        shells=shells.filter(s=>!s.gone);
        spawnT-=dt;if(spawnT<=0&&shells.length<12){addShell();spawnT=A.rnd(.35,.8)}
        if(time<=0){time=0;finishRace()}
      },
      hud(){const h=[['time',Math.ceil(time)+'s'],['banked',team?buckets[0].n+' : '+buckets[1].n:String(score(me))+(race?'/30':'')],['bag',me.bag+'/'+BAG]];return h},
      draw(ctx,vh){
        const tt=performance.now()/1000,T=top(),B=bot();
        A.bgFill(ctx,BCH.sand,W,vh);
        ctx.fillStyle=BCH.dot;for(let i=0;i<40;i++){const x=(i*97)%W,y=(i*53)%vh;ctx.fillRect(x,y,3,2)}
        for(const s of steps){ctx.fillStyle=`rgba(120,90,50,${.25*(1-s.t/1.2)})`;ctx.beginPath();ctx.ellipse(s.x,s.y+2,2.5,1.5,0,0,7);ctx.fill()}
        ctx.fillStyle=BCH.sea;ctx.fillRect(0,0,W,40);
        ctx.fillStyle='#e9f6f4';ctx.beginPath();ctx.moveTo(0,36);for(let x=0;x<=W;x+=10)ctx.lineTo(x,40+Math.sin(x*.05+tt*1.5)*4);ctx.lineTo(W,30);ctx.lineTo(0,30);ctx.fill();
        ctx.fillStyle=BCH.sea;ctx.fillRect(0,0,W,32);
        if(wave.on>0){const wy=T+(B-T)*.45*Math.min(1,Math.sin(Math.max(0,wave.on)/2.2*Math.PI)*1.3);ctx.fillStyle=BCH.sea+'bb';ctx.beginPath();ctx.moveTo(0,0);for(let x=0;x<=W;x+=10)ctx.lineTo(x,wy+Math.sin(x*.06+tt*4)*6);ctx.lineTo(W,0);ctx.fill();
          ctx.strokeStyle='#ffffffcc';ctx.lineWidth=3;ctx.beginPath();for(let x=0;x<=W;x+=10)ctx.lineTo(x,wy+Math.sin(x*.06+tt*4)*6);ctx.stroke()}
        for(const h of holes){ctx.fillStyle='#5a4228';ctx.beginPath();ctx.ellipse(h.x,h.y,h.r,h.r*.6,0,0,7);ctx.fill();ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.ellipse(h.x,h.y+2,h.r-4,h.r*.6-3,0,0,7);ctx.fill()}
        for(const bk of buckets)bucket(ctx,bk.x,bk.y,bk.col,bk.n);
        for(const s of shells){if(s.k!=='shell'){ctx.fillStyle=s.k==='conch'?'#ffd34a33':s.k==='magic'?'#9be7ff33':'#ffffff33';ctx.beginPath();ctx.arc(s.x,s.y,12+Math.sin(tt*5)*2,0,7);ctx.fill()}shell(ctx,s.x,s.y,s.k,Math.min(1,s.t*4),tt)}
        for(const c of crabs)crab(ctx,c.x,c.y,c.ph);
        const drawRock=o=>{if(o.palm){ctx.fillStyle='#0002';ctx.beginPath();ctx.ellipse(o.x,o.y+4,16,5,0,0,7);ctx.fill();ctx.fillStyle='#8a6a3a';ctx.fillRect(o.x-4,o.y-40,8,44);ctx.fillStyle='#3d8a52';for(let i=0;i<5;i++){const a=i*1.26+Math.sin(tt+i)*.05;ctx.beginPath();ctx.ellipse(o.x+Math.cos(a)*16,o.y-42+Math.sin(a)*7,18,6,a,0,7);ctx.fill()}}
          else{ctx.fillStyle='#0002';ctx.beginPath();ctx.ellipse(o.x,o.y+4,o.r,o.r*.4,0,0,7);ctx.fill();ctx.fillStyle='#8a8a8a';ctx.beginPath();ctx.ellipse(o.x,o.y-o.r*.3,o.r,o.r*.75,0,0,7);ctx.fill();ctx.fillStyle='#a8a8a8';ctx.beginPath();ctx.ellipse(o.x-o.r*.3,o.y-o.r*.55,o.r*.45,o.r*.3,0,0,7);ctx.fill()}};
        ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        const objs=[...all.map(b=>({y:b.y,b})),...rocks.map(o=>({y:o.y,o}))].sort((p,q)=>p.y-q.y);
        for(const ob of objs){if(ob.o){drawRock(ob.o);continue}const b=ob.b;ctx.save();ctx.translate(b.x,b.y);if(b.stun>0)ctx.rotate(Math.sin(b.stun*30)*.2);
          if(b.dashT>0){ctx.fillStyle='#ffffff60';ctx.beginPath();ctx.ellipse(0,0,16,6,0,0,7);ctx.fill()}
          A.drawAvatar(ctx,b.look,b.face,0);
          if(b.bag>0){ctx.fillStyle='#c9a06a';ctx.beginPath();ctx.ellipse(-b.face*10,-14,5+b.bag*.4,6+b.bag*.4,0,0,7);ctx.fill();ctx.strokeStyle='#8a6a3a';ctx.lineWidth=1;ctx.stroke()}
          if(b.frozen>0){ctx.fillStyle='#9be7ff55';ctx.beginPath();ctx.roundRect(-14,-34,28,36,6);ctx.fill()}
          ctx.restore();
          ctx.fillStyle=b.isMe?'#c8553d':team&&b.team===0?'#1f7a3a':'#0e2f3acc';ctx.fillText((b.isMe?'You':b.name)+' '+b.bag+(b.bag>=BAG?' FULL':''),b.x,b.y-36-(['antenna','beanie'].includes(b.look.hat)?6:0));
          if(b.stun>0){ctx.fillStyle='#ffc93c';for(let i=0;i<3;i++){const a=tt*6+i*2.1;ctx.fillRect(b.x+Math.cos(a)*10-1.5,b.y-32+Math.sin(a)*3,3,3)}}}
        for(const g of gulls){const f=Math.sin(tt*12)*6;ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(g.x,g.y,11,6,0,0,7);ctx.fill();ctx.strokeStyle='#f4f1e8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(g.x-12,g.y-4-f);ctx.lineTo(g.x,g.y-2);ctx.lineTo(g.x+12,g.y-4-f);ctx.stroke();ctx.fillStyle='#ffb02a';ctx.fillRect(g.x+Math.sign(g.v)*10,g.y-1,Math.sign(g.v)*6,3)}
        if(BCH.night){ctx.save();const g=ctx.createRadialGradient(me.x,me.y-10,40,me.x,me.y-10,170);g.addColorStop(0,'rgba(10,16,40,0)');g.addColorStop(1,'rgba(10,16,40,.82)');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);ctx.restore();
          ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(me.x+me.face*12,me.y-22,3,0,7);ctx.fill();for(const bk of buckets){ctx.fillStyle='#ffe48a55';ctx.beginPath();ctx.arc(bk.x,bk.y-6,18,0,7);ctx.fill()}}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.font='400 17px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/.9);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*40);ctx.fillStyle=p.c||'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*40)}ctx.globalAlpha=1;
        if(!done&&me.cd>0){ctx.fillStyle='#0e2f3a55';ctx.fillRect(me.x-12,me.y+5,24,3);ctx.fillStyle='#ffc93c';ctx.fillRect(me.x-12,me.y+5,24*A.clamp(1-me.cd/1.2,0,1),3)}
        const ban=(t,s,y)=>{ctx.font=`400 ${s}px "Lilita One",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(t,W/2,y);ctx.fillStyle='#ffc93c';ctx.fillText(t,W/2,y)};
        if(pre>0)ban(pre>.5?(team?'Team up!':steal?'Steal the bucket!':race?'Race to 30!':'Ready...'):'Scramble!',40,vh*.3);else if(done)ban(race&&time>0?'Done!':"Time's up!",44,vh*.3);
        else if(banner)ban(banner.txt,22,vh*.22);
        else if(time<10){ctx.font='400 56px "Lilita One",sans-serif';ctx.fillStyle=`rgba(14,47,58,${.15+.15*(time%1)})`;ctx.fillText(Math.ceil(time),W/2,vh*.25)}
      }
    };
  }
});
})();
