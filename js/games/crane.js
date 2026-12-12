// Crane Drop: the crane swings a container across the dock; drop it so it lands on the stack.
// Whatever hangs over the edge is sliced off. Special containers (gold, ice, heavy), combo widening,
// harbour scenes that change as the tower grows, and a race against a CPU crane.
(()=>{
const A=Arcade,W=A.W,BH=26;
const RIVALS=[{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},col:'#5b7fd1',jerr:.35,think:.5}];
const SCENES=[['Sunny harbour',['#8fd3f4','#e0f4ff'],'#2a8a96'],['Sunset harbour',['#ff9a6a','#ffe2b0'],'#2a6f86'],['Night harbour',['#0f1236','#3a2f6a'],'#122a4a'],['Stormy harbour',['#2a3140','#5a6372'],'#1f3a48']];
const KINDS={gold:{c:'#ffc93c',label:'★'},ice:{c:'#bfe9f5',label:'❄'},heavy:{c:'#55606e',label:'⚓'}};
A.register({
  id:'crane',name:'Crane Drop',tag:'Stack containers as high as you can. Gold, ice and heavy containers. Race a CPU crane!',
  blurb:'You run the dock crane. Drop each container onto the stack; any part hanging over the edge falls into the harbour. A perfect drop keeps your width, and 5 perfect drops in a row make your stack wider again. Gold containers give bonus gold, ice containers make the next one slide, heavy ones swing slowly. Build past 10, 20 and 30 floors to see the harbour change. Or race Marlo’s crane for 60 seconds!',
  how:['Drop with Space, Up or tap the screen. From 5 floors the wind blows falling containers: watch the flag!','Overhanging parts are cut off. Perfect drops give bonus points','5 perfect drops in a row make the stack wider','★ gold = bonus gold, ❄ ice = the next one slides, ⚓ heavy = slow swing'],
  pad:['jump'],jumpLabel:'Drop',tapJump:true,fmt:s=>s+' floors',
  opts:[{key:'craneMode',label:'How do you want to play?',items:['Solo tower','Race vs CPU crane']}],
  cpuIf:()=>A.opt('craneMode')===1,
  thumb(c,w,h){c.fillStyle='#ffd9a0';c.fillRect(0,0,w,h);c.fillStyle='#33415c';c.fillRect(8,6,104,4);c.fillRect(100,6,4,80);
    [[30,70,60,'#2a7f8f'],[34,56,54,'#c8553d'],[36,42,50,'#f2a541']].forEach(([x,y,ww,col])=>A.drawCrate(c,{x,y,w:ww,h:14,c:col}));
    c.strokeStyle='#14303a';c.lineWidth=1;c.beginPath();c.moveTo(70,10);c.lineTo(70,18);c.stroke();A.drawCrate(c,{x:50,y:18,w:44,h:14,c:'#7b9e62'});
    c.save();c.translate(60,42);c.scale(.8,.8);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats,race=A.opt('craneMode')===1;if(race)A.tune(RIVALS);
    let t=0,done=false,time=60,scene=0,banner=null,parts=[],flash=0,shake=0,wind=0,windT=0,windGoal=0;
    const ships=[0,1,2].map(i=>({x:Math.random()*W,sp:A.rnd(6,14)*(i%2?1:-1),s:A.rnd(.6,1),c:['#c8553d','#e9dcc0','#33415c'][i]}));
    function lane(x0,lw,bw,cpu){const L={x0,lw,cpu,stack:[{x:x0+lw/2-bw/2,w:bw,y:0,base:true}],cur:null,falling:null,chips:[],floors:0,perfects:0,combo:0,golds:0,camY:60-env.viewH,pops:[],maxW:bw,pen:0,aim:0,passes:0};newBlock(L);return L}
    function newBlock(L){const top=L.stack[L.stack.length-1],r=Math.random(),kind=L.floors<2?null:r<.1?'gold':r<.18?'ice':r<.26?'heavy':null;
      let sp=Math.min(260,120+L.floors*7)/Math.sqrt(L.cpu?1:st.speed);if(kind==='heavy')sp*=.6;
      L.cur={x:Math.random()<.5?L.x0-top.w*.6:L.x0+L.lw-top.w*.4,w:top.w,y:top.y-BH-110,dir:1,sp,kind,c:kind?KINDS[kind].c:A.CRATES[Math.random()*A.CRATES.length|0]};if(L.cur.x>L.x0)L.cur.dir=-1;
      if(L.cpu){const e=RIVALS[0].jerr;L.aim=Math.random()<.42-e*.4?A.rnd(-2,2):A.rnd(-1,1)*(8+e*40);L.passes=1+(Math.random()<RIVALS[0].think?1:0)}}
    const me=lane(race?0:0,race?W/2:W,race?100:140,false),cpu=race?lane(W/2,W/2,100,true):null,lanes=cpu?[me,cpu]:[me];
    function pop(L,x,y,txt,col){L.pops.push({x,y,t:0,txt,col})}
    function land(L){const top=L.stack[L.stack.length-1],b=L.falling;L.falling=null;
      if(top.kind==='ice'){b.x+=b.dir*A.rnd(6,14);pop(L,b.x+b.w/2,top.y-BH-26,'Slide!','#bfe9f5')}
      const l=Math.max(b.x,top.x),r=Math.min(b.x+b.w,top.x+top.w),ov=r-l;
      if(ov<=0){L.chips.push({...b,vy:0,vr:A.rnd(-2,2),rot:0});L.combo=0;
        if(!race){done=true;env.finish({score:L.floors,big:L.floors+(L.floors===1?' floor':' floors'),title:'Missed the stack!',lines:[`${L.perfects} perfect drop${L.perfects===1?'':'s'} · ${L.golds} gold container${L.golds===1?'':'s'}`,`Reached the ${SCENES[scene][0].toLowerCase()}`],gold:L.floors+L.perfects*2+L.golds*3,delay:1100});return}
        L.pen=.8;pop(L,top.x+top.w/2,top.y-BH-20,'Missed!','#ff8a7a');newBlock(L);return}
      if(Math.abs(b.x-top.x)<=4){b.x=top.x;b.w=top.w;L.perfects++;L.combo++;
        if(L.combo%5===0){const g=Math.min(24,L.maxW-b.w);if(g>0){b.w+=g;b.x-=g/2;pop(L,b.x+b.w/2,top.y-BH-34,'Combo x'+L.combo+'! Wider!','#9fe8a0')}else pop(L,b.x+b.w/2,top.y-BH-34,'Combo x'+L.combo+'!','#9fe8a0')}
        else pop(L,b.x+b.w/2,top.y-BH-10,L.combo>1?'Perfect x'+L.combo:'Perfect!','#ffe48a');A.puff(parts,b.x+b.w/2,top.y,10,'#ffe48a',100);if(!L.cpu)A.sfx&&A.sfx('coin')}
      else{L.combo=0;if(b.x<l)L.chips.push({x:b.x,w:l-b.x,y:top.y-BH,c:b.c,vy:0,vr:-1.5,rot:0});if(b.x+b.w>r)L.chips.push({x:r,w:b.x+b.w-r,y:top.y-BH,c:b.c,vy:0,vr:1.5,rot:0});b.x=l;b.w=ov;if(!L.cpu)A.sfx&&A.sfx('hit')}
      if(b.kind==='gold'){L.golds++;pop(L,b.x+b.w/2,top.y-BH-48,'Gold! +3','#ffc93c');A.puff(parts,b.x+b.w/2,top.y-BH,14,'#ffc93c',140)}
      if(b.kind==='heavy'&&!L.cpu)shake=.25;
      b.y=top.y-BH;L.stack.push(b);L.floors++;
      if(race&&b.w<14){const nw=Math.round(L.maxW*.7);L.stack.push({x:A.clamp(b.x+b.w/2-nw/2,L.x0+4,L.x0+L.lw-nw-30),w:nw,y:b.y-BH,c:'#6b4a36',fresh:true});L.pen=1.5;pop(L,b.x+b.w/2,b.y-BH-30,'Too thin! New base','#ff8a7a')}
      if(!L.cpu){const s=Math.min(3,L.floors/10|0);if(s>scene){scene=s;banner={t:0,txt:SCENES[s][0]+'!'};A.sfx&&A.sfx('level');A.S.stat.craneScene=Math.max(A.S.stat.craneScene||0,s)}}
      newBlock(L)}
    function step(L,dt,press){
      for(const c of L.chips){c.vy+=1400*dt;c.y+=c.vy*dt;c.rot+=c.vr*dt;if(!c.sp&&c.y>14){c.sp=1;for(let i=0;i<10;i++)parts.push({x:c.x+c.w/2+A.rnd(-c.w/2,c.w/2),y:12,vx:A.rnd(-60,60),vy:A.rnd(-260,-120),life:.6,t:0,col:'#d9f4f2',r:3});if(!L.cpu)A.sfx&&A.sfx('splash')}}
      L.chips=L.chips.filter(c=>c.y<200);L.pops=L.pops.filter(p=>(p.t+=dt)<1);
      const vh=env.viewH,topY=L.stack[L.stack.length-1].y;L.camY+=(Math.min(topY-vh*.6,60-vh)-L.camY)*Math.min(1,dt*4);
      if(done)return;
      if(L.pen>0){L.pen-=dt;return}
      if(L.falling){L.falling.vy+=1600*dt;L.falling.y+=L.falling.vy*dt;L.falling.x+=wind*dt;if(L.falling.y>=L.stack[L.stack.length-1].y-BH)land(L);return}
      const c=L.cur;if(!c)return;const ox=c.x;c.x+=c.dir*c.sp*dt;if(c.x>L.x0+L.lw-c.w*.3)c.dir=-1;if(c.x<L.x0-c.w*.7)c.dir=1;
      if(L.cpu){const tx=L.stack[L.stack.length-1].x+L.aim-wind*.36*(1-RIVALS[0].jerr*.8);if((ox-tx)*(c.x-tx)<=0){if(L.passes>0)L.passes--;else press=true}}
      if(press){L.falling={...c,vy:0};L.cur=null}}
    return{
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt);flash=Math.max(0,flash-dt);shake=Math.max(0,shake-dt);if(banner&&(banner.t+=dt)>2.2)banner=null;
        if(scene===3&&Math.random()<dt*.15)flash=.25;
        for(const s of ships){s.x+=s.sp*dt;if(s.x>W+80)s.x=-80;if(s.x<-80)s.x=W+80}
        {const fl=Math.max(me.floors,cpu?cpu.floors:0);windT-=dt;if(windT<=0){windT=A.rnd(3,6);const mx=fl<5?0:Math.min(70,18+fl*2);windGoal=Math.random()<.25?0:A.rnd(-1,1)*mx}wind+=(windGoal-wind)*Math.min(1,dt*1.5)}
        const p=env.pressed();
        if(done){for(const L of lanes)step(L,dt,false);return}
        step(me,dt,p);if(cpu)step(cpu,dt,false);
        if(race&&!done){time-=dt;if(time<=0){time=0;done=true;const win=me.floors>cpu.floors,tie=me.floors===cpu.floors,place=win||tie?1:2;
          env.finish({place,score:me.floors,noBest:true,big:me.floors+' vs '+cpu.floors,title:win?'You win the race!':tie?'A tie!':'Marlo wins this time',
            lines:[`${me.perfects} perfect drops · ${me.golds} gold containers`],gold:me.floors+me.golds*3+(win?30:tie?15:5),delay:900})}}
      },
      get cur(){return me.cur},get top(){return me.stack[me.stack.length-1]},
      get dbg(){return{me,cpu,get scene(){return scene},get time(){return time}}},
      hud(){return race?[['time',Math.ceil(time)+'s'],['you',String(me.floors)],[RIVALS[0].name,String(cpu.floors)]]:[['floors',String(me.floors)],['perfect',String(me.perfects)],['combo',String(me.combo)]]},
      draw(ctx,vh){
        const sx=shake>0?Math.sin(t*90)*4:0;ctx.save();ctx.translate(sx,0);
        for(const L of lanes){ctx.save();ctx.beginPath();ctx.rect(L.x0,0,L.lw,vh);ctx.clip();drawLane(ctx,vh,L);ctx.restore()}
        ctx.restore();
        if(race){ctx.fillStyle='#0e2f3a';ctx.fillRect(W/2-2,0,4,vh);ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';
          for(const [L,n,col] of [[me,'You','#ffc93c'],[cpu,RIVALS[0].name,RIVALS[0].col]]){ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(L.x0+L.lw/2-30,vh-26,60,18,9);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(n+' · '+L.floors,L.x0+L.lw/2,vh-13)}}
        drawWind(ctx);
        if(scene===3){ctx.strokeStyle='#cfe3ff55';ctx.lineWidth=1.2;for(let i=0;i<60;i++){const x=(i*53+t*260)%(W+60)-30,y=(i*97+t*700)%vh;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-5,y+14);ctx.stroke()}}
        if(flash>0){ctx.fillStyle='rgba(255,255,255,'+flash*2.4+')';ctx.fillRect(0,0,W,vh)}
        if(banner){const a=Math.min(1,banner.t*4,(2.2-banner.t)*3);ctx.globalAlpha=a;ctx.fillStyle='#0e2f3add';ctx.beginPath();ctx.roundRect(W/2-120,vh*.3,240,44,14);ctx.fill();ctx.fillStyle='#ffe48a';ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(banner.txt,W/2,vh*.3+30);ctx.globalAlpha=1}
        const best=env.best;if(!race&&best>0&&me.floors<best){ctx.font='800 11px Nunito,sans-serif';ctx.fillStyle=scene>=2?'#fff':'#0e2f3a';ctx.textAlign='left';ctx.fillText('best '+best+' floors',8,16)}
      }
    };
    function drawLane(ctx,vh,L){const camY=L.camY,x0=L.x0,lw=L.lw,sc=SCENES[scene],night=scene>=2;
      const sky=ctx.createLinearGradient(0,0,0,vh);sky.addColorStop(0,sc[1][0]);sky.addColorStop(1,sc[1][1]);ctx.fillStyle=sky;ctx.fillRect(x0,0,lw,vh);
      // sun or moon and stars
      if(night){ctx.fillStyle='#fff';for(let i=0;i<40;i++){const x=(i*71)%W,y=((i*137)%400)-camY*.05-400;const yy=((y%vh)+vh)%vh;ctx.globalAlpha=.4+.4*Math.sin(t*2+i);ctx.fillRect(x,yy,2,2)}ctx.globalAlpha=1;if(scene===2){ctx.fillStyle='#f4f1d8';ctx.beginPath();ctx.arc(W*.78,70,22,0,7);ctx.fill();ctx.fillStyle=sc[1][0];ctx.beginPath();ctx.arc(W*.78+9,64,19,0,7);ctx.fill()}}
      else if(scene<3){ctx.fillStyle=scene===1?'#ffdf8a':'#fff6c8';ctx.beginPath();ctx.arc(W*.78,90-camY*.02,26,0,7);ctx.fill();ctx.fillStyle='#ffffff33';ctx.beginPath();ctx.arc(W*.78,90-camY*.02,40,0,7);ctx.fill()}
      if(scene===3){ctx.fillStyle='#3a4250aa';for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse((i*90+t*12)%(W+160)-80,50+(i%3)*30,70,24,0,0,7);ctx.fill()}}
      // far city
      const cy=-camY*.3;ctx.save();ctx.translate(0,cy);
      for(let i=0;i<12;i++){const bx=i*40-10,bh=50+((i*37)%70),by=vh*.75-bh;ctx.fillStyle=night?'#1a1d3a':scene===1?'#8a4a6a88':'#6a8aa066';ctx.fillRect(bx,by,34,bh+vh);
        if(night)for(let wy=by+8;wy<by+bh;wy+=12)for(let wx=bx+5;wx<bx+30;wx+=9)if(((wx*7+wy*13)|0)%3===0){ctx.fillStyle='#ffd36acc';ctx.fillRect(wx,wy,4,5)}}
      ctx.restore();
      ctx.save();ctx.translate(0,-camY);
      // sea, ships, reflections
      ctx.fillStyle=sc[2];ctx.fillRect(x0,10,lw,2000);
      for(const s of ships){ctx.save();ctx.translate(s.x,18);ctx.scale(s.s*(s.sp>0?1:-1),s.s);ctx.fillStyle=s.c;ctx.beginPath();ctx.moveTo(-40,0);ctx.lineTo(40,0);ctx.lineTo(30,14);ctx.lineTo(-34,14);ctx.closePath();ctx.fill();
        ctx.fillStyle='#e9dcc0';ctx.fillRect(-16,-14,26,14);ctx.fillStyle='#33415c';ctx.fillRect(14,-22,6,22);if(night){ctx.fillStyle='#ffd36a';ctx.fillRect(-12,-10,4,4);ctx.fillRect(-2,-10,4,4)}ctx.restore()}
      ctx.fillStyle='#ffffff22';for(let i=0;i<14;i++){const y=34+i*14,x=((i*61+t*(i%2?20:-20))%(W+40))-20;ctx.fillRect(x,y,30+(i%3)*14,2)}
      // dock base and crane tower
      const base=L.stack[0];ctx.fillStyle='#6b4a36';ctx.fillRect(base.x-20,0,base.w+40,40);ctx.fillStyle='#8a6247';ctx.fillRect(base.x-20,0,base.w+40,4);ctx.fillStyle='#4a3326';for(let i=0;i<5;i++)ctx.fillRect(base.x-14+i*(base.w+28)/4,40,6,60);
      const top=L.stack[L.stack.length-1],boomY=(L.cur?L.cur.y:top.y-BH-110)-70,tx=x0+lw-22;
      ctx.strokeStyle='#d8a030';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(tx-8,0);ctx.lineTo(tx-8,boomY);ctx.moveTo(tx+8,0);ctx.lineTo(tx+8,boomY);ctx.stroke();
      ctx.lineWidth=1.5;for(let y=0;y>boomY;y-=22){ctx.beginPath();ctx.moveTo(tx-8,y);ctx.lineTo(tx+8,y-22);ctx.moveTo(tx+8,y);ctx.lineTo(tx-8,y-22);ctx.stroke()}
      // boom with lattice
      ctx.fillStyle='#e0a030';ctx.fillRect(x0-10,boomY,lw+20,6);ctx.fillRect(x0-10,boomY-14,lw+20,3);ctx.strokeStyle='#e0a030';ctx.lineWidth=1.5;for(let x=x0-10;x<x0+lw+10;x+=16){ctx.beginPath();ctx.moveTo(x,boomY);ctx.lineTo(x+8,boomY-12);ctx.lineTo(x+16,boomY);ctx.stroke()}
      ctx.fillStyle='#33415c';ctx.fillRect(tx-16,boomY-34,30,24);ctx.fillStyle=night?'#ffd36a':'#9fd3e8';ctx.fillRect(tx-12,boomY-30,12,10);if(night){ctx.fillStyle='#ff3b3b';ctx.globalAlpha=.5+.5*Math.sin(t*4);ctx.beginPath();ctx.arc(tx,boomY-38,3,0,7);ctx.fill();ctx.globalAlpha=1}
      // stack
      for(const b of L.stack){if(b.base)continue;if(b.y>camY+vh||b.y+BH<camY)continue;A.drawCrate(ctx,{x:b.x,y:b.y,w:b.w,h:BH,c:b.c});if(b.kind)kindMark(ctx,b);if(night){ctx.fillStyle='#ffd36a44';ctx.fillRect(b.x+4,b.y+BH-4,b.w-8,2)}}
      for(const c of L.chips){ctx.save();ctx.translate(c.x+c.w/2,c.y+BH/2);ctx.rotate(c.rot);A.drawCrate(ctx,{x:-c.w/2,y:-BH/2,w:c.w,h:BH,c:c.c});ctx.restore()}
      ctx.save();ctx.translate(top.x+top.w/2,top.y);A.drawAvatar(ctx,L.cpu?RIVALS[0].look:env.look,Math.sin(t)>0?1:-1,0);ctx.restore();
      const hb=L.cur||L.falling;
      if(hb){if(L.cur){const cx=L.cur.x+L.cur.w/2;ctx.fillStyle='#ffc93c';ctx.fillRect(cx-10,boomY-2,20,10);ctx.strokeStyle='#14303a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx-3,boomY+8);ctx.lineTo(cx-3,L.cur.y-10);ctx.moveTo(cx+3,boomY+8);ctx.lineTo(cx+3,L.cur.y-10);ctx.stroke();
          ctx.beginPath();ctx.moveTo(cx,L.cur.y-10);ctx.lineTo(L.cur.x+6,L.cur.y);ctx.moveTo(cx,L.cur.y-10);ctx.lineTo(L.cur.x+L.cur.w-6,L.cur.y);ctx.stroke();ctx.fillStyle='#555';ctx.beginPath();ctx.arc(cx,L.cur.y-10,4,0,7);ctx.fill()}
        A.drawCrate(ctx,{x:hb.x,y:hb.y,w:hb.w,h:BH,c:hb.c});if(hb.kind)kindMark(ctx,hb);
        if(L.cur){ctx.fillStyle='#ffffff1e';ctx.fillRect(L.cur.x,L.cur.y+BH,L.cur.w,top.y-L.cur.y-BH)}}
      A.drawParts(ctx,parts);
      ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';for(const p of L.pops){ctx.globalAlpha=Math.max(0,1-p.t);ctx.fillStyle=p.col||'#ffe48a';ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
      ctx.restore()}
    function drawWind(ctx){if(Math.abs(wind)<4&&Math.abs(windGoal)<4)return;const x=race?W/2:W-56,y=22,d=Math.sign(wind)||1,len=10+Math.min(1,Math.abs(wind)/70)*30;
      ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(x-44,y-16,88,34,10);ctx.fill();ctx.fillStyle='#e9eef2';ctx.fillRect(x-26,y-10,2,24);
      ctx.fillStyle='#ff7a5a';ctx.beginPath();const w2=Math.sin(t*12)*2;ctx.moveTo(x-24,y-10);ctx.lineTo(x-24+d*len,y-6+w2);ctx.lineTo(x-24,y-1);ctx.fill();if(d<0){ctx.save();ctx.restore()}
      ctx.fillStyle='#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText('Wind',x+2,y-2);ctx.font='400 14px "Lilita One",sans-serif';ctx.fillText((wind>0?'→':'←').repeat(Math.max(1,Math.min(3,Math.round(Math.abs(wind)/22)))),x+2,y+12);
      ctx.strokeStyle='#ffffff30';ctx.lineWidth=1;for(let i=0;i<6;i++){const yy=60+i*80,xx=((t*wind*3+i*97)%(W+80)+W+80)%(W+80)-40;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx-d*24,yy);ctx.stroke()}}
    function kindMark(ctx,b){ctx.fillStyle=b.kind==='heavy'?'#fff':'#0e2f3a';ctx.font='400 16px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(KINDS[b.kind].label,b.x+b.w/2,b.y+BH/2+6);
      if(b.kind==='gold'){ctx.fillStyle='#ffffff66';ctx.fillRect(b.x+4+((t*60)%Math.max(1,b.w-12)),b.y+3,4,BH-6)}}
  }
});
})();
