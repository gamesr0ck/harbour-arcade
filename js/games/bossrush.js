// Boss Rush: five bosses one after another on the same dock. Your hearts carry over between fights (you get one back after each win).
(()=>{
const A=Arcade,W=A.W;
const BOSSES=[
  {id:'kraken',name:'Kraken',hp:16,col:'#7a3b6e',hw:24,y:96,sp:50},
  {id:'crab',name:'Crab King',hp:20,col:'#d9563c',hw:26,y:92,sp:85},
  {id:'gull',name:'Storm Gull',hp:18,col:'#9aa7b4',hw:22,y:84,sp:120},
  {id:'ship',name:'Ghost Ship',hp:24,col:'#5a6478',hw:32,y:92,sp:42},
  {id:'levi',name:'Leviathan',hp:30,col:'#2a6f8f',hw:26,y:98,sp:70}
];
const ANGRY={at:.5,rage:1.5};// under this part of its HP a boss gets this much faster
// The numbers for the stat book (js/books.js)
A.STATS.rush={BOSSES,ANGRY};
A.register({
  id:'rush',name:'Boss Rush',tag:'Five bosses in a row: the Kraken, Crab King, Storm Gull, Ghost Ship and Leviathan.',
  blurb:'Fight five bosses one after another. Throw harpoons at each boss’s weak spot and dodge its attacks. Your hearts carry over from fight to fight, and you get one heart back after every boss you beat.',
  how:['Move with the arrow keys or A and D','Throw a harpoon straight up with Space, W or Up','Red marks show where an attack will land','Harpoons also pop the Ghost Ship’s wisps','Power-ups work on the bosses'],
  pad:['left','right','jump'],jumpLabel:'Throw',powers:true,twoP:true,online:'mirror',fmt:s=>s+' of 5 bosses',
  thumb(c,w,h){c.fillStyle='#2b2a5c';c.fillRect(0,0,w,h);const cs=['#7a3b6e','#d9563c','#9aa7b4','#5a6478','#2a6f8f'];cs.forEach((col,i)=>{c.fillStyle=col;c.beginPath();c.arc(14+i*23,22+(i%2)*8,10,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(14+i*23,22+(i%2)*8,3.5,0,7);c.fill()});
    c.fillStyle='#6b4a36';c.fillRect(0,h-10,w,10);c.save();c.translate(60,h-10);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.fillStyle='#d8dde2';c.fillRect(59,44,2,20);
    c.fillStyle='#ff8fb1';c.font='400 14px "Lilita One",sans-serif';c.fillText('x5',94,62)},
  create(env){
    const two=env.two,guest=()=>A.net&&A.net.game==='rush'&&A.net.role==='guest';
    // 2 players fight together and share the hearts (one extra heart for the team)
    const st=env.stats,MV=220*(two?1:st.speed),MAXH=two?5:3+st.hearts;
    const P={x:two?W/2-60:W/2,face:1,vx:0,hurt:0,cd:0,sq:0};
    const Q=two?{x:W/2+60,face:-1,vx:0,hurt:0,cd:0,sq:0,frozen:0}:null,PL=two?[P,Q]:[P];
    const B={name:'',x:W/2,y:96,vx:50,hp:1,max:1,hit:0,atk:2,t:0};
    let idx=0,beaten=0,hearts=MAXH,harp=[],slams=[],drops=[],wisps=[],parts=[],pops=[],done=false,phase='pre',pt=2.2,t=0;
    const deck=()=>env.viewH-60,BD=()=>BOSSES[idx];
    function setup(){const b=BD();B.name=b.name;B.x=W/2;B.y=b.y;B.vx=b.sp;B.hp=B.max=Math.round(b.hp*(A.cpu().s>1?1.15:A.cpu().s<1?.85:1));B.hit=0;B.atk=2;B.t=0;slams=[];drops=[];wisps=[];harp=[];B.frozen=0;B.slow=0;B.ink=0}
    setup();
    const PW=A.makePowers(env,{me:P,rivals:[B],pos:e=>e===P?{x:P.x,y:deck()}:{x:B.x,y:B.y+30},cpuIce:0});
    function hurt(who=P){if(who.hurt>0||done)return;hearts--;who.hurt=1.2;A.sfx('hit');A.puff(parts,who.x,deck()-14,14,'#c46a8a',150);if(hearts<=0)end()}
    function end(){if(done)return;done=true;phase='done';const all=beaten>=5;
      if(two){env.finish({place:0,score:0,big:all?'All 5!':beaten+' / 5',title:all?'Boss Rush cleared together!':beaten?`Your team beat ${beaten} boss${beaten>1?'es':''}`:'The Kraken wins',
        lines:[all?`In ${Math.round(t)} seconds with ${hearts} heart${hearts===1?'':'s'} left`:`Stopped by the ${BD().name}`],gold:0,delay:1200});return}
      A.S.stat.rush=Math.max(A.S.stat.rush||0,beaten);
      env.finish({place:all?1:beaten>=3?2:3,score:beaten,big:all?'All 5!':beaten+' / 5',title:all?'Boss Rush cleared!':beaten?`You beat ${beaten} boss${beaten>1?'es':''}`:'The Kraken wins',
        lines:[all?`In ${Math.round(t)} seconds with ${hearts} heart${hearts===1?'':'s'} left`:`Stopped by the ${BD().name}`],gold:35*beaten+(all?100+12*hearts:0),delay:1200})}
    function defeated(){beaten++;A.puff(parts,B.x,B.y+20,40,'#ffe48a',260);pops.push({x:W/2,y:B.y+60,t:0,txt:B.name+' defeated!'});A.sfx('win');
      if(beaten>=5){end();return}phase='between';pt=2.6;hearts=Math.min(MAXH,hearts+1)}
    function slam(x,w,warn){slams.push({x:A.clamp(x,w/2,W-w/2),w,warn,hit:0,col:BD().col,kind:BD().id})}
    function attack(rage){const id=BD().id,r=Math.random(),aim=()=>Math.random()<.65?PL[Math.random()*PL.length|0].x:A.rnd(30,W-30);
      if(id==='kraken'){if(r<.55)slam(aim(),60,.9/Math.sqrt(rage));else for(let i=0;i<(rage>1?3:2);i++)drops.push({x:B.x+A.rnd(-40,40),y:B.y+30,vx:A.rnd(-70,70),vy:A.rnd(-60,20),g:500,r:6,col:'#2b2140'})}
      else if(id==='crab'){if(r<.5)slam(aim(),80,1);else{const n=rage>1?7:5;for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*1.6;drops.push({x:B.x,y:B.y+34,vx:Math.sin(a)*150,vy:Math.cos(a)*60,g:120,r:8,col:'#bfe9ee',bub:1})}}}
      else if(id==='gull'){if(r<.5)slam(aim(),46,.85);else for(let i=0;i<(rage>1?4:3);i++)drops.push({x:A.rnd(20,W-20),y:B.y+10-i*30,vx:0,vy:0,g:380,r:6,col:'#f4f1e8',egg:1})}
      else if(id==='ship'){if(r<.55){const x=aim();slam(x,70,1.25)}else if(wisps.length<4)wisps.push({x:B.x,y:B.y+40,t:0})}
      else{if(r<.3)slam(aim(),56,.8);else if(r<.55){slam(aim(),40,.7);slam(A.rnd(30,W-30),40,.7)}else if(r<.8){for(let i=0;i<6;i++){const a=(i/5-.5)*1.8;drops.push({x:B.x,y:B.y+34,vx:Math.sin(a)*160,vy:Math.cos(a)*70,g:140,r:8,col:'#7fd3c6',bub:1})}}else if(wisps.length<3)wisps.push({x:B.x,y:B.y+40,t:0})}}
    return{
      get dbg(){return{P,B,idx,beaten,hearts,phase}},skipTo(k){idx=beaten=k;setup();phase='fight'},
      update(dt){
        parts=A.stepParts(parts,dt,500);pops=pops.filter(p=>(p.t+=dt)<1.4);B.hit=Math.max(0,B.hit-dt);P.hurt=Math.max(0,P.hurt-dt);P.sq*=Math.pow(.001,dt);
        if(phase==='pre'){pt-=dt;env.pressed();if(pt<=0)phase='fight';return}
        if(phase==='between'){pt-=dt;env.pressed();B.y-=40*dt;if(pt<=0){idx++;setup();phase='pre';pt=1.8}return}
        if(done){env.pressed();B.y-=20*dt;return}
        t+=dt;B.t+=dt;PW.update(dt,true);
        const f=PW.factor(B)*A.cpu().s,rage=B.hp<B.max*ANGRY.at?ANGRY.rage:1,bd=BD();
        B.x+=B.vx*rage*f*dt;if(B.x<60||B.x>W-60){B.vx=-B.vx;B.x=A.clamp(B.x,60,W-60)}
        if(bd.id==='gull')B.y=bd.y+Math.sin(B.t*2.2)*16;
        if(f!==0){B.atk-=dt*Math.abs(f);if(B.atk<=0){B.atk=A.rnd(1.1,1.9)/rage*(bd.id==='levi'?.85:1);attack(rage)}}
        // player
        const k=env.keys,dir=(k.right?1:0)-(k.left?1:0),pf=P.frozen>0?0:PW.factor(P);
        if(dir){P.vx+=dir*2600*dt;P.face=dir}else P.vx*=Math.exp(-12*dt);P.vx=A.clamp(P.vx,-MV*Math.abs(pf),MV*Math.abs(pf));P.x=A.clamp(P.x+P.vx*dt,14,W-14);
        P.cd-=dt;if(env.pressed()&&P.cd<=0&&P.frozen<=0){P.cd=.33;P.sq=-.15;harp.push({x:P.x,y:deck()-30})}
        if(Q){const k2=env.keys2||{},d2=(k2.right?1:0)-(k2.left?1:0);Q.hurt=Math.max(0,Q.hurt-dt);Q.sq*=Math.pow(.001,dt);
          if(d2){Q.vx+=d2*2600*dt;Q.face=d2}else Q.vx*=Math.exp(-12*dt);Q.vx=A.clamp(Q.vx,-MV,MV);Q.x=A.clamp(Q.x+Q.vx*dt,14,W-14);
          Q.cd-=dt;if(env.pressed2()&&Q.cd<=0){Q.cd=.33;Q.sq=-.15;harp.push({x:Q.x,y:deck()-30})}}
        for(const h of harp){h.y-=560*dt;
          for(const w of wisps)if(!w.dead&&Math.hypot(w.x-h.x,w.y-h.y)<16){w.dead=true;h.done=true;A.puff(parts,w.x,w.y,10,'#bfe9ee',120)}
          if(!h.done&&h.y<B.y+34){h.done=true;
            if(Math.abs(h.x-B.x)<bd.hw){B.hp--;B.hit=.25;A.sfx('hit');A.puff(parts,h.x,B.y+20,12,'#ffe48a',160);pops.push({x:h.x,y:B.y+50,t:.4,txt:'-1'});if(B.hp<=0){defeated();return}}
            else A.puff(parts,h.x,B.y+30,5,'#9aa7b4',80)}}
        harp=harp.filter(h=>!h.done&&h.y>-20);
        for(const s of slams){if(s.warn>0){s.warn-=dt;continue}s.hit+=dt;for(const p of PL)if(s.hit<.45&&Math.abs(s.x-p.x)<s.w/2)hurt(p)}
        slams=slams.filter(s=>s.hit<.7);
        const D=deck();for(const b of drops){b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<b.r||b.x>W-b.r)b.vx=-b.vx;
          for(const p of PL)if(!b.dead&&Math.abs(b.x-p.x)<b.r+8&&b.y>D-30&&b.y<D){b.dead=true;hurt(p)}if(b.y>D){b.dead=true;A.puff(parts,b.x,D,5,b.col,60)}}
        drops=drops.filter(b=>!b.dead);
        for(const w of wisps){w.t+=dt;const T=PL.reduce((a,b)=>Math.abs(b.x-w.x)<Math.abs(a.x-w.x)?b:a),dx=T.x-w.x,dy=D-16-w.y,d=Math.hypot(dx,dy)||1,sp=(45+w.t*4)*Math.abs(f||.2);w.x+=dx/d*sp*dt;w.y+=dy/d*sp*dt;if(d<16){w.dead=true;hurt(T)}if(w.t>9)w.dead=true}
        wisps=wisps.filter(w=>!w.dead);
      },
      // online: y is sent as a fraction of the deck height
      netGet(){const fy=y=>y/deck();return{PL:A.netPack(PL),B:A.netPack(B,fy),idx,beaten,hearts,phase,pt,t,h:A.netPack(harp,fy),sl:A.netPack(slams),dr:A.netPack(drops,fy),wi:A.netPack(wisps,fy),pops:A.netPack(pops,fy),done}},
      netSet(s){const uy=f=>f*deck(),hp=B.hp,he=hearts;if(s.idx!==idx){idx=s.idx;setup()}A.netUnpack(PL,s.PL);A.netUnpack(B,s.B,uy);beaten=s.beaten;hearts=s.hearts;phase=s.phase;pt=s.pt;t=s.t;
        harp=A.netUnpack([],s.h,uy);slams=A.netUnpack([],s.sl);drops=A.netUnpack([],s.dr,uy);wisps=A.netUnpack([],s.wi,uy);pops=A.netUnpack([],s.pops,uy);done=s.done;
        if(B.hp<hp)A.sfx('hit');if(hearts<he)A.sfx('hit')},
      netTick(dt){parts=A.stepParts(parts,dt,500)},
      hud(){return[['boss',(idx+1)+'/5'],['hp',Math.max(0,B.hp)+'/'+B.max],['hearts','♥'.repeat(Math.max(0,hearts))||'0']]},
      draw(ctx,vh){
        const tt=performance.now()/1000,D=deck(),bd=BD();
        const bgs={kraken:['#2b2a5c','#173c4a'],crab:['#7a3b2a','#2a5a6a'],gull:['#33415c','#5a6478'],ship:['#14202a','#2b2140'],levi:['#0b2e38','#2b2a5c']}[bd.id];
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,bgs[0]);g.addColorStop(1,bgs[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        if(bd.id==='gull'){ctx.strokeStyle='#ffe48a33';ctx.lineWidth=2;for(let i=0;i<3;i++){const x=(i*130+tt*40)%W;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-10,60);ctx.lineTo(x+5,60);ctx.lineTo(x-8,130);ctx.stroke()}}
        ctx.strokeStyle='#bfe9ee18';ctx.lineWidth=2;for(let i=0;i<10;i++){const y=140+i*(D-140)/10;ctx.beginPath();for(let x=0;x<=W;x+=10)ctx.lineTo(x,y+Math.sin(x*.04+tt+i)*3);ctx.stroke()}
        // boss
        const frozen=B.frozen>0,col=B.hit>0?'#ffb0c8':frozen?'#9ad0f0':bd.col,rage=B.hp<B.max/2;
        if(phase!=='done'||B.y>-80)drawBoss(ctx,bd.id,col,tt,rage);
        // hp bar
        ctx.fillStyle='#0e2f3aa8';ctx.beginPath();ctx.roundRect(40,12,W-80,12,6);ctx.fill();ctx.fillStyle=rage?'#e8602c':'#c46a8a';ctx.beginPath();ctx.roundRect(40,12,(W-80)*Math.max(0,B.hp)/B.max,12,6);ctx.fill();
        ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(B.name.toUpperCase()+'  ·  BOSS '+(idx+1)+' OF 5',W/2,21);
        // attacks
        for(const s of slams){if(s.warn>0){ctx.fillStyle=`rgba(232,96,44,${.25+.25*Math.sin(tt*20)})`;ctx.fillRect(s.x-s.w/2,D-6,s.w,8);ctx.fillStyle='#e8602c';ctx.font='800 16px Nunito,sans-serif';ctx.fillText('!',s.x,D-14);continue}
          const k=Math.min(1,s.hit*6),y=B.y+40+(D-B.y-40)*k;
          if(s.kind==='kraken'||s.kind==='levi'){ctx.strokeStyle=s.col;ctx.lineWidth=s.kind==='levi'?20:26;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(B.x,B.y+30);ctx.quadraticCurveTo(s.x,B.y+60,s.x,y);ctx.stroke()}
          if(s.kind==='levi'&&s.w<50){ctx.strokeStyle='#ffe48a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(s.x,0);for(let i=1;i<8;i++)ctx.lineTo(s.x+(i%2?-8:8),y*i/7);ctx.stroke()}
          if(s.kind==='crab'){ctx.fillStyle=s.col;ctx.fillRect(s.x-6,B.y+30,12,y-B.y-30);ctx.beginPath();ctx.ellipse(s.x-14,y-10,16,12,.3,0,7);ctx.ellipse(s.x+14,y-10,16,12,-.3,0,7);ctx.fill()}
          if(s.kind==='gull'){ctx.save();ctx.translate(s.x,y-14);drawGull(ctx,'#9aa7b4',1.2,tt,true);ctx.restore()}
          if(s.kind==='ship'){const kk=Math.min(1,s.hit*3);ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(s.x,D-10-(1-kk)*200,9,0,7);ctx.fill();if(kk>=1){ctx.fillStyle='#ffc93c88';ctx.beginPath();ctx.arc(s.x,D-8,s.w/2*(1-s.hit*.6),0,7);ctx.fill()}}}
        for(const b of drops){ctx.fillStyle=b.col;ctx.beginPath();b.egg?ctx.ellipse(b.x,b.y,b.r*.8,b.r,0,0,7):ctx.arc(b.x,b.y,b.r,0,7);ctx.fill();if(b.bub){ctx.fillStyle='#fff9';ctx.beginPath();ctx.arc(b.x-2,b.y-2,2,0,7);ctx.fill()}}
        for(const w of wisps){ctx.fillStyle=`rgba(191,233,238,${.6+.3*Math.sin(tt*8)})`;ctx.beginPath();ctx.arc(w.x,w.y,9,Math.PI,0);ctx.lineTo(w.x+9,w.y+9);for(let i=0;i<3;i++)ctx.lineTo(w.x+6-i*6,w.y+(i%2?5:9));ctx.lineTo(w.x-9,w.y+9);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(w.x-4,w.y-2,2,3);ctx.fillRect(w.x+2,w.y-2,2,3)}
        // deck and player
        ctx.fillStyle='#6b4a36';ctx.fillRect(0,D,W,vh);A.tex(ctx,'wood',0,D,W,vh);ctx.fillStyle='#8a6247';ctx.fillRect(0,D,W,4);ctx.fillStyle='#4a3326';for(let x=20;x<W;x+=44)ctx.fillRect(x,D+4,5,vh);
        for(const h of harp){ctx.fillStyle='#d8dde2';ctx.fillRect(h.x-1,h.y,2,26);ctx.beginPath();ctx.moveTo(h.x-5,h.y+4);ctx.lineTo(h.x,h.y-6);ctx.lineTo(h.x+5,h.y+4);ctx.fill()}
        ctx.save();ctx.translate(P.x,D);if(P.hurt&&Math.floor(P.hurt*12)%2)ctx.globalAlpha=.4;A.drawAvatar(ctx,env.look,P.face,P.sq);ctx.restore();ctx.globalAlpha=1;
        if(Q){ctx.save();ctx.translate(Q.x,D);if(Q.hurt&&Math.floor(Q.hurt*12)%2)ctx.globalAlpha=.4;A.drawAvatar(ctx,A.P2LOOK,Q.face,Q.sq);ctx.restore();ctx.globalAlpha=1;ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffe48a';const lb=guest()?['P1','You']:A.net&&A.net.game==='rush'?['You','P2']:['P1','P2'];ctx.fillText(lb[0],P.x,D-44);ctx.fillText(lb[1],Q.x,D-44)}
        A.drawParts(ctx,parts);PW.draw(ctx);
        ctx.font='400 20px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.4);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y+p.t*20);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y+p.t*20)}ctx.globalAlpha=1;
        PW.drawBar(ctx,8,32);
        if(phase==='pre'||phase==='between'){ctx.font='400 34px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=phase==='between'?(hearts<MAXH||true?'Next boss! +1 heart':''):pt>.6?`Boss ${idx+1}: ${bd.name}`:'Fight!';
          ctx.strokeText(s,W/2,vh*.5);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.5)}
      }
    };
    function drawGull(ctx,col,s,tt,dive){ctx.save();ctx.scale(s,s);const w=dive?-8:Math.sin(tt*10)*14;ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,22,12,0,0,7);ctx.fill();
      ctx.strokeStyle=col;ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-40,-w);ctx.lineTo(-10,0);ctx.moveTo(40,-w);ctx.lineTo(10,0);ctx.stroke();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.moveTo(-4,8);ctx.lineTo(4,8);ctx.lineTo(0,18);ctx.fill();ctx.restore()}
    function eye(ctx,x,y,r,rage){ctx.fillStyle='#fdf6e9';ctx.beginPath();ctx.ellipse(x,y,r,r*.8,0,0,7);ctx.fill();const px=A.clamp((P.x-B.x)/20,-r*.4,r*.4);ctx.fillStyle=rage?'#e8602c':'#2a9d8f';ctx.beginPath();ctx.arc(x+px,y+1,r*.45,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.ellipse(x+px,y+1,r*.14,r*.36,0,0,7);ctx.fill()}
    function drawBoss(ctx,id,col,tt,rage){const x=B.x,y=B.y;
      if(id==='kraken'){ctx.strokeStyle=col;ctx.lineWidth=12;ctx.lineCap='round';for(let i=0;i<6;i++){const a=(i-2.5)*.5,sx=x+Math.sin(a)*48;ctx.beginPath();ctx.moveTo(sx,y+20);ctx.quadraticCurveTo(sx+Math.sin(tt*2+i)*30+a*40,y+90,sx+a*70+Math.sin(tt*1.5+i)*20,y+150);ctx.stroke()}
        ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,62,48,0,Math.PI,0);ctx.lineTo(x+62,y+26);ctx.quadraticCurveTo(x,y+46,x-62,y+26);ctx.fill();eye(ctx,x,y+12,22,rage)}
      else if(id==='crab'){for(const s of[-1,1]){ctx.strokeStyle=col;ctx.lineWidth=7;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(x+s*40,y+10+i*8);ctx.lineTo(x+s*70,y+26+i*10+Math.sin(tt*6+i)*3);ctx.stroke()}
          ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x+s*80,y-14,22,16,s*.4,0,7);ctx.fill();ctx.fillStyle='#0e2f3a';ctx.beginPath();ctx.moveTo(x+s*80,y-14);ctx.lineTo(x+s*102,y-22+Math.sin(tt*5)*4);ctx.lineTo(x+s*100,y-8);ctx.fill()}
        ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y+10,56,34,0,0,7);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.moveTo(x-22,y-20);for(let i=0;i<5;i++)ctx.lineTo(x-22+i*11,y-(i%2?24:38));ctx.lineTo(x+22,y-20);ctx.fill();eye(ctx,x-14,y+8,11,rage);eye(ctx,x+14,y+8,11,rage)}
      else if(id==='gull'){ctx.save();ctx.translate(x,y);drawGull(ctx,col,1.5,tt,false);ctx.restore();eye(ctx,x,y-2,12,rage);ctx.fillStyle='#5a6478';for(const s of[-1,1]){ctx.beginPath();ctx.arc(x+s*60,y-40,22,0,7);ctx.arc(x+s*40,y-46,18,0,7);ctx.fill()}}
      else if(id==='ship'){ctx.globalAlpha=.85+.15*Math.sin(tt*3);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x-70,y+10);ctx.lineTo(x+70,y+10);ctx.lineTo(x+52,y+44);ctx.lineTo(x-52,y+44);ctx.fill();
        ctx.fillStyle='#3a4250';ctx.fillRect(x-3,y-60,6,72);ctx.fillStyle='#d8dde2aa';ctx.beginPath();ctx.moveTo(x-40,y-54);ctx.quadraticCurveTo(x,y-40+Math.sin(tt*2)*4,x+40,y-54);ctx.lineTo(x+36,y);ctx.quadraticCurveTo(x,y+6,x-36,y);ctx.fill();
        ctx.fillStyle='#14303a';for(const dx of[-40,-14,14,40]){ctx.beginPath();ctx.arc(x+dx,y+24,5,0,7);ctx.fill()}ctx.globalAlpha=1;eye(ctx,x,y-26,13,rage)}
      else{ctx.strokeStyle=col;ctx.lineWidth=26;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-130,y+60);for(let i=0;i<=10;i++){const px=x-130+i*20;ctx.lineTo(px,y+40+Math.sin(tt*3+i*.8)*18)}ctx.stroke();
        ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y+6,48,36,0,0,7);ctx.fill();ctx.fillStyle='#7fd3c6';for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(x-30+i*15,y-24);ctx.lineTo(x-24+i*15,y-46);ctx.lineTo(x-18+i*15,y-24);ctx.fill()}
        eye(ctx,x-18,y,12,rage);eye(ctx,x+18,y,12,rage);ctx.fillStyle='#fdf6e9';for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(x-22+i*8,y+22);ctx.lineTo(x-18+i*8,y+32);ctx.lineTo(x-14+i*8,y+22);ctx.fill()}}}
  }
});
})();
