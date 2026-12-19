// Blast Grid: a grid-maze bomb battle vs three CPUs (or a friend on the same screen). Drop bombs to break crates,
// grab power-ups and catch rivals in the blast. Last one standing wins. Ported from the standalone Blast Grid
// (github.com/gamesr0ck/blast-grid); its online version is the separate "Blast Grid online" entry in the hub.
(()=>{
const A=Arcade,W=A.W;
const GW=15,GH=13,T=48; // grid size; T is the internal tile size, scaled to fit the play area when drawn
const EMPTY=0,WALL=1,SOFT=2,IT_BOMB=1,IT_FIRE=2,IT_SPEED=3;
const FUSE=2.5,FLAME_T=.55,BURN_T=.5,DROP_WARN=1.2,DROP_FUSE=2,BASE_SPEED=3.6;
const SPAWNS=[[1,1],[GW-2,GH-2],[GW-2,1],[1,GH-2]];
const DIRS=[[0,0],[0,-1],[1,0],[0,1],[-1,0]]; // none, up, right, down, left
const I=(x,y)=>y*GW+x;
const TIMES=[['1 min',60],['30 s',30],['2 min',120],['3 min',180],['No limit',0]];
const DROPS=[['Off','off'],['Random drops','random'],["When time's almost up",'final']];
// floor checker, wall (base, top, highlight, rivet), crate (fill, line)
const ARENAS=[
  {name:'Grass',floor:['#468a55','#3f7d4c'],wall:['#454c66','#727c9c','#8b95b6','#535b78'],crate:['#c4874a','#7a4b22']},
  {name:'Desert',floor:['#e0c07e','#d6b26c'],wall:['#8a5432','#b8794a','#d4996a','#7a4a2a'],crate:['#9a6a3c','#5a3816']},
  {name:'Ice',floor:['#d3ecf7','#c2e1ef'],wall:['#3d6d8f','#5e95bd','#8cc0e2','#335d7a'],crate:['#8ccbe8','#3f84ab']},
  {name:'Night',floor:['#2e3350','#282c46'],wall:['#15182a','#363c5e','#50587f','#20243a'],crate:['#8a5bb8','#45276a']}];
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.92,think:.24,err:.2},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.97,think:.18,err:.13},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:1.02,think:.14,err:.08}];
const ALT=['#c46a8a','#ffc93c','#2a9d8f','#f2a541','#9a6fd1','#e8602c','#5b7fd1','#7b9e62'];
const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
const close=(a,b)=>{const x=hex(a),y=hex(b);return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2])<120};
const solidCol=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#ffc93c';

A.register({
  id:'blastgrid',name:'Blast Grid',tag:'Drop bombs, break crates and blast three CPUs in a grid maze. Last one standing wins!',
  blurb:'A maze of stone pillars and wooden crates. Drop bombs to clear a path and catch rivals in the blast, but get out of the way: bombs go off after a couple of seconds and the flames shoot along the rows. Crates hide power-ups for more bombs, bigger flames and speed. Last one standing wins. Pick the round length, falling bombs and the arena below.',
  how:['Move with the arrow keys or WASD','Drop a bomb with Space (or the Bomb button)','Walk off your own bomb, then hide round a corner','Bomb (+1 bomb at a time), fire (+1 blast range) and lightning (+speed) power-ups hide in crates','When bombs drop from the sky, a red target shows where'],
  pad:['left','up','down','right','jump'],jumpLabel:'Bomb',topdown:true,twoP:true,themed:false,
  fmt:s=>s+(s===1?' pt':' pts'),
  opts:[{key:'bgTime',label:'Round length',items:TIMES.map(t=>t[0])},{key:'bgDrops',label:'Bomb drops',items:DROPS.map(d=>d[0])},{key:'bgArena',label:'Arena',items:ARENAS.map(a=>a.name)}],
  thumb(c,w,h){const S=17,a=ARENAS[0];for(let y=0;y<6;y++)for(let x=0;x<8;x++){const px=x*S-8,py=y*S-8,wall=x%2===0&&y%2===0;c.fillStyle=a.floor[(x+y)%2];c.fillRect(px,py,S,S);
      if(wall){c.fillStyle=a.wall[0];c.fillRect(px,py,S,S);c.fillStyle=a.wall[1];c.fillRect(px+1,py+1,S-2,S-5)}else if((x*7+y*3)%5===0){c.fillStyle=a.crate[0];c.fillRect(px+1,py+1,S-2,S-2);c.strokeStyle=a.crate[1];c.lineWidth=1.5;c.strokeRect(px+1.5,py+1.5,S-3,S-3)}}
    c.fillStyle='#ff6a1f';c.fillRect(60,36,44,9);c.fillRect(77,18,9,44);c.fillStyle='#ffe28a';c.fillRect(62,38.5,40,4);c.fillRect(79.5,20,4,40);
    c.fillStyle='#15161f';c.beginPath();c.arc(40,30,8,0,7);c.fill();c.fillStyle='#ffffff99';c.beginPath();c.arc(37,27,2,0,7);c.fill();c.fillStyle='#ffb52e';c.beginPath();c.arc(47,21,2.5,0,7);c.fill();
    c.save();c.translate(28,74);c.scale(.8,.8);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const two=env.two,st=env.stats;
    const dur=(TIMES[A.opt('bgTime')]||TIMES[0])[1],dropPick=(DROPS[A.opt('bgDrops')]||DROPS[0])[1],arena=ARENAS[A.opt('bgArena')]||ARENAS[0];
    const dropMode=dropPick==='final'&&!dur?'off':dropPick;
    // ---------- players ----------
    const used=[];const pickCol=c=>{c=solidCol(c);if(!used.some(u=>close(u,c))){used.push(c);return c}const a=ALT.find(x=>!used.some(u=>close(u,x)))||c;used.push(a);return a};
    const mk=(id,name,look,o)=>{const[x,y]=SPAWNS[id];return{id,name,look,col:pickCol(look.body),x,y,alive:true,face:3,hface:id%2?-1:1,moving:false,bombs:1,range:2,speed:BASE_SPEED,deadAt:0,score:0,kos:0,cur:0,prev:[],...o}};
    const me=mk(0,two?'Player 1':'You',env.look,{me:true,speed:BASE_SPEED*Math.min(1.2,st.speed||1)});
    const p2=two?mk(1,'Player 2',A.P2LOOK,{p2:true}):null;
    const cpus=RIVALS.slice(two?1:0).map((r,i)=>mk(two?i+2:i+1,r.name,r.look,{ai:r,speed:BASE_SPEED*r.pace,mem:{target:-1,cool:.6+Math.random(),wait:0}}));
    const all=[me,...(p2?[p2]:[]),...cpus];
    const byId=id=>all.find(p=>p.id===id);
    // ---------- board ----------
    const tiles=[],hidden=[],items=new Array(GW*GH).fill(0),flames=new Array(GW*GH).fill(0),fown=new Array(GW*GH).fill(-1),burn=new Array(GW*GH).fill(0);
    for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){
      const wall=x===0||y===0||x===GW-1||y===GH-1||(x%2===0&&y%2===0),near=SPAWNS.some(([sx,sy])=>Math.abs(sx-x)+Math.abs(sy-y)<=1);
      let t=EMPTY,h=0;if(wall)t=WALL;else if(!near&&Math.random()<.72){t=SOFT;const r=Math.random();h=r<.12?IT_BOMB:r<.24?IT_FIRE:r<.31?IT_SPEED:0}
      tiles.push(t);hidden.push(h)}
    let bombs=[],drops=[],time=0,pre=1.5,done=false,endIn=-1,parts=[],pops=[],result=null;
    let nextDrop=dropMode==='random'?5:dropMode==='final'?dur-Math.min(20,dur/3):Infinity;
    const bombAt=(x,y)=>bombs.find(b=>b.x===x&&b.y===y);
    const overlaps=(q,x,y)=>Math.abs(q.x-x)<.99&&Math.abs(q.y-y)<.99;
    const tileOf=p=>I(Math.round(p.x),Math.round(p.y));
    const cen=i=>({x:(i%GW)*T+T/2,y:((i/GW)|0)*T+T/2});
    function blocked(x,y,p){if(x<0||y<0||x>=GW||y>=GH)return true;if(tiles[I(x,y)]!==EMPTY)return true;const b=bombAt(x,y);return!!b&&!b.pass.includes(p.id)}
    // grid movement with lane alignment and corner sliding
    function move(p,dir,dt){p.moving=false;if(!dir)return;p.face=dir;if(DIRS[dir][0])p.hface=DIRS[dir][0];
      const[dx,dy]=DIRS[dir],horiz=dx!==0,da=horiz?dx:dy;let a=horiz?p.x:p.y,b=horiz?p.y:p.x,m=p.speed*dt;
      const blk=(aa,bb)=>horiz?blocked(aa,bb,p):blocked(bb,aa,p);
      const ca=Math.round(a),cb=Math.round(b),off=b-cb;let lane=cb;
      if(Math.abs(off)>.2&&blk(ca+da,cb)){const nb=cb+Math.sign(off);if(!blk(ca+da,nb)&&!blk(ca,nb))lane=nb}
      const db=lane-b;if(Math.abs(db)>1e-6){const s=Math.min(m,Math.abs(db));b+=Math.sign(db)*s;m-=s}
      if(m>0){let na=a+da*m;const c=Math.round(a);if(blk(c+da,Math.round(b)))na=da>0?Math.min(na,Math.max(c,a)):Math.max(na,Math.min(c,a));a=na}
      p.moving=true;if(horiz){p.x=a;p.y=b}else{p.y=a;p.x=b}}
    function placeBomb(p){const x=Math.round(p.x),y=Math.round(p.y);
      if(bombAt(x,y)||tiles[I(x,y)]!==EMPTY||bombs.filter(b=>b.owner===p.id).length>=p.bombs)return;
      bombs.push({x,y,t:FUSE,range:p.range,owner:p.id,pass:all.filter(q=>q.alive&&overlaps(q,x,y)).map(q=>q.id)});A.sfx('click')}
    // cells a blast reaches (out) and the crates it breaks (soft)
    function blast(x,y,r){const out=[I(x,y)],soft=[];
      for(let d=1;d<=4;d++){const[dx,dy]=DIRS[d];for(let k=1;k<=r;k++){const nx=x+dx*k,ny=y+dy*k,i=I(nx,ny),t=tiles[i];
        if(t===WALL)break;if(t===SOFT){soft.push(i);break}out.push(i);if(items[i]||bombAt(nx,ny))break}}
      return{out,soft}}
    function explode(b){bombs.splice(bombs.indexOf(b),1);const{out,soft}=blast(b.x,b.y,b.range),owner=byId(b.owner);
      for(const i of out){flames[i]=FLAME_T;fown[i]=b.owner;items[i]=0;const o=bombs.find(q=>I(q.x,q.y)===i);if(o)o.t=0}
      for(const i of soft)if(!burn[i]){burn[i]=BURN_T;if(owner)owner.score++}
      const c=cen(I(b.x,b.y));A.puff(parts,c.x,c.y,10,'#ffb52e',260);A.sfx('boom')}
    // bombs from the sky: a target marker, then a bomb lands DROP_WARN seconds later
    function spawnDrop(){const free=i=>tiles[i]===EMPTY&&!bombs.some(b=>I(b.x,b.y)===i)&&!drops.some(m=>I(m.x,m.y)===i);
      const alive=all.filter(p=>p.alive),c=[];
      if(alive.length&&Math.random()<.6){const p=alive[Math.random()*alive.length|0],px=Math.round(p.x),py=Math.round(p.y);
        for(let y=py-3;y<=py+3;y++)for(let x=px-3;x<=px+3;x++)if(x>0&&y>0&&x<GW-1&&y<GH-1&&Math.abs(x-px)+Math.abs(y-py)<=3&&free(I(x,y)))c.push(I(x,y))}
      if(!c.length)for(let i=0;i<GW*GH;i++)if(free(i))c.push(i);
      if(c.length){const i=c[Math.random()*c.length|0];drops.push({x:i%GW,y:(i/GW)|0,t:DROP_WARN})}}
    function stepWorld(dt,playing){
      for(const b of bombs){b.pass=b.pass.filter(id=>{const q=byId(id);return q&&q.alive&&overlaps(q,b.x,b.y)});b.t-=dt;if(flames[I(b.x,b.y)]>0)b.t=0}
      for(const m of drops){m.t-=dt;if(m.t<=0&&tiles[I(m.x,m.y)]===EMPTY&&!bombAt(m.x,m.y))bombs.push({x:m.x,y:m.y,t:DROP_FUSE,range:2,owner:-1,pass:all.filter(q=>q.alive&&overlaps(q,m.x,m.y)).map(q=>q.id)})}
      drops=drops.filter(m=>m.t>0);
      if(playing&&time>=nextDrop){spawnDrop();nextDrop=time+(dropMode==='random'?A.rnd(5,10):A.rnd(.8,1.5))}
      let b;while((b=bombs.find(o=>o.t<=0)))explode(b);
      for(let i=0;i<GW*GH;i++){if(flames[i]>0)flames[i]=Math.max(0,flames[i]-dt);
        if(burn[i]>0){burn[i]-=dt;if(burn[i]<=0){burn[i]=0;tiles[i]=EMPTY;items[i]=hidden[i]}}}}
    // ---------- CPU brains ----------
    function dangerMap(){const dS=new Array(GW*GH).fill(Infinity),dE=new Array(GW*GH).fill(-Infinity);
      flames.forEach((f,i)=>{if(f>0){dS[i]=0;dE[i]=f}});
      const bs=bombs.map(b=>({b,t:b.t,cells:blast(b.x,b.y,b.range).out}));
      for(let n=0;n<3;n++)for(const a of bs)for(const c of bs)if(c!==a&&a.cells.includes(I(c.b.x,c.b.y)))c.t=Math.min(c.t,a.t);
      for(const a of bs)for(const i of a.cells){dS[i]=Math.min(dS[i],a.t);dE[i]=Math.max(dE[i],a.t+FLAME_T)}
      for(const m of drops){const t=m.t+DROP_FUSE;for(const i of blast(m.x,m.y,2).out){dS[i]=Math.min(dS[i],t);dE[i]=Math.max(dE[i],t+FLAME_T)}}
      return{dS,dE}}
    const walkable=i=>tiles[i]===EMPTY&&!bombs.some(b=>I(b.x,b.y)===i);
    function bfs(start,dS,dE,speed){const dist=new Array(GW*GH).fill(-1),prev=new Array(GW*GH).fill(-1),q=[start];dist[start]=0;
      for(let h=0;h<q.length;h++){const c=q[h],cx=c%GW,cy=(c/GW)|0;
        for(let d=1;d<=4;d++){const n=I(cx+DIRS[d][0],cy+DIRS[d][1]);if(dist[n]>=0||!walkable(n))continue;
          const arrive=(dist[c]+1)/speed;if(!(dS[n]===Infinity||arrive+.45<dS[n]||arrive>dE[n]+.12))continue;
          dist[n]=dist[c]+1;prev[n]=c;q.push(n)}}
      return{dist,prev}}
    const nearest=(g,ok)=>{let best=-1;for(let i=0;i<GW*GH;i++)if(g.dist[i]>=0&&ok(i)&&(best<0||g.dist[i]<g.dist[best]))best=i;return best};
    function brain(p,dt){const mem=p.mem,ai=p.ai,hx=Math.round(p.x),hy=Math.round(p.y),here=I(hx,hy);
      const{dS,dE}=dangerMap(),g=bfs(here,dS,dE,p.speed),safe=i=>dS[i]===Infinity;
      mem.cool-=dt;mem.wait-=dt;let target,bomb=false;
      if(!safe(here))target=nearest(g,safe); // fleeing is never delayed
      else{
        const foes=all.filter(q=>q.alive&&q!==p);
        if(mem.wait<=0){mem.wait=ai.think*A.rnd(.7,1.3);
          const mine=bombs.filter(b=>b.owner===p.id).length;
          if(mine<p.bombs&&mem.cool<=0&&!bombAt(hx,hy)&&Math.random()>ai.err*.5){
            const bl=blast(hx,hy,p.range),hitsCrate=bl.soft.some(i=>!burn[i]),hitsFoe=foes.some(q=>bl.out.includes(tileOf(q)));
            if(hitsCrate||hitsFoe){const dS2=dS.slice(),dE2=dE.slice();for(const i of bl.out){dS2[i]=Math.min(dS2[i],FUSE);dE2[i]=Math.max(dE2[i],FUSE+FLAME_T)}
              const g2=bfs(here,dS2,dE2,p.speed);if(nearest(g2,i=>dS2[i]===Infinity&&g2.dist[i]<=6)>=0){mem.cool=A.rnd(.4,1.6);mem.target=-1;bomb=true}}}
          if(!bomb&&(mem.target<0||mem.target===here||!safe(mem.target)||g.dist[mem.target]<0||Math.random()<.12)){
            let best=-1,bv=-1e9;const wild=Math.random()<ai.err;
            for(let i=0;i<GW*GH;i++){if(g.dist[i]<0||!safe(i))continue;const x=i%GW,y=(i/GW)|0;
              let v=wild?Math.random()*20:(items[i]?14:0);
              if(!wild){for(let d=1;d<=4;d++){const n=I(x+DIRS[d][0],y+DIRS[d][1]);if(tiles[n]===SOFT&&!burn[n])v+=4}
                for(const q of foes){const qx=Math.round(q.x),qy=Math.round(q.y),md=Math.abs(qx-x)+Math.abs(qy-y);if(md<=p.range&&(qx===x||qy===y))v+=6;v+=Math.max(0,4-md*.5)}}
              v-=g.dist[i]*.8-Math.random()*2;if(v>bv){bv=v;best=i}}
            mem.target=best}}
        target=mem.target}
      if(bomb)return{dir:0,bomb:true};
      if(target<0||target===here){const tol=p.speed*dt*.6,ox=p.x-hx,oy=p.y-hy; // settle on the tile centre
        if(Math.abs(ox)>tol)return{dir:ox>0?4:2};if(Math.abs(oy)>tol)return{dir:oy>0?1:3};return{dir:0}}
      let c=target;while(g.prev[c]!==here&&g.prev[c]>=0)c=g.prev[c];
      const dx=(c%GW)-hx,dy=((c/GW)|0)-hy;return{dir:dy<0?1:dx>0?2:dy>0?3:4}}
    // the most recently pressed direction wins when several are held
    function humanDir(p,k){const held=[k.up&&1,k.right&&2,k.down&&3,k.left&&4].filter(Boolean);
      for(const d of held)if(!p.prev.includes(d))p.cur=d;if(!held.includes(p.cur))p.cur=held[held.length-1]||0;p.prev=held;return p.cur}
    // ---------- results ----------
    const standing=()=>[...all].sort((a,b)=>(b.alive-a.alive)||(a.alive?b.score-a.score:b.deadAt-a.deadAt)||b.score-a.score);
    function finish(why){if(done)return;done=true;const order=standing();
      if(two){const w1=me.alive&&(!p2.alive||me.score>=p2.score),w2=p2.alive&&(!me.alive||p2.score>me.score),draw=!me.alive&&!p2.alive&&me.deadAt===p2.deadAt;
        const title=draw?'A draw':w1?'Player 1 wins!':w2?'Player 2 wins!':me.deadAt>p2.deadAt?'Player 1 wins!':'Player 2 wins!';
        result={title};env.finish({place:0,score:0,big:why==='time'?"Time's up!":'Blast!',title,lines:['Blast Grid on one screen'],gold:0,delay:1200});return}
      let place;
      if(!me.alive)place=1+all.filter(q=>q!==me&&(q.alive||q.deadAt>me.deadAt)).length;
      else place=1+all.filter(q=>q!==me&&q.alive&&q.score>me.score).length;
      result={place};
      env.finish({place,score:me.score,big:me.score+(me.score===1?' pt':' pts'),
        title:place===1?(why==='time'?"Time's up: you're on top!":'Last one standing!'):['1st','2nd','3rd','4th'][place-1]+' place',
        lines:[`${me.kos} knock-out${me.kos===1?'':'s'}, ${me.score-me.kos*10} from crates and power-ups`],
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${A.esc(c.name)}</span><span>${c.alive?'standing':'out'} &middot; ${c.score} pts</span></li>`).join('')}</ol>`,
        gold:Math.floor(me.score/3)+[40,22,10,3][place-1],delay:1100})}
    return{
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1);
        if(pre>0){pre-=dt;env.pressed();if(two)env.pressed2();if(pre<=0)A.sfx('go');return}
        if(done){env.pressed();if(two)env.pressed2();stepWorld(dt,false);return}
        time+=dt;
        const bombIn={};bombIn[me.id]=env.pressed();if(two)bombIn[p2.id]=env.pressed2();
        for(const p of all){if(!p.alive)continue;
          let dir,bomb;
          if(p.ai){const o=brain(p,dt);dir=o.dir;bomb=o.bomb}
          else{dir=humanDir(p,p.p2?env.keys2:env.keys);bomb=bombIn[p.id]}
          move(p,dir,dt);if(bomb)placeBomb(p);
          const k=tileOf(p),it=items[k];
          if(it){if(it===IT_BOMB)p.bombs=Math.min(8,p.bombs+1);if(it===IT_FIRE)p.range=Math.min(8,p.range+1);if(it===IT_SPEED)p.speed=Math.min(6.6,p.speed+.6);
            items[k]=0;p.score+=2;A.sfx('coin');const c=cen(k);pops.push({x:c.x,y:c.y-30,t:0,txt:['','+1 bomb','+1 fire','Speed!'][it]})}}
        stepWorld(dt,true);
        for(const p of all)if(p.alive&&flames[tileOf(p)]>0){p.alive=false;p.deadAt=time;const k=byId(fown[tileOf(p)]);
          if(k&&k!==p){k.kos++;k.score+=10}const c=cen(tileOf(p));A.puff(parts,c.x,c.y,16,p.col,220);A.sfx('hit');
          pops.push({x:c.x,y:c.y-34,t:0,txt:p.me&&!two?'Blasted!':p.name+' is out!'})}
        const alive=all.filter(p=>p.alive);
        if(dur&&time>=dur){finish('time');return}
        if(two){if((!me.alive||!p2.alive)&&endIn<0)endIn=.9}
        else if((!me.alive||alive.length<=1)&&endIn<0)endIn=me.alive?.6:.9;
        if(endIn>=0&&(endIn-=dt)<=0)finish('ko')},
      canMath(){return !bombs.length&&!drops.length},
      get dbg(){return{me,p2,cpus,all,tiles,items,bombs,drops,flames,get time(){return time},get done(){return done},get pre(){return pre},result,dur,dropMode,arena:arena.name}},
      hud(){const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
        return[['time',dur?clock(Math.max(0,Math.ceil(dur-time))):clock(time)],['bombs',String(me.bombs)],['fire',String(me.range)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#173c4a');g.addColorStop(1,'#0b1c24');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        const k=Math.min(W/(GW*T),(vh-16)/(GH*T)),ox=(W-GW*T*k)/2,oy=Math.max(8,(vh-GH*T*k)/2);
        ctx.save();ctx.translate(ox,oy);ctx.scale(k,k);
        const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)},dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()};
        for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){ctx.fillStyle=arena.floor[(x+y)%2];ctx.fillRect(x*T,y*T,T,T);if(y>0&&tiles[I(x,y-1)]!==EMPTY){ctx.fillStyle='#0002';ctx.fillRect(x*T,y*T,T,7)}}
        for(let i=0;i<GW*GH;i++){const px=(i%GW)*T,py=((i/GW)|0)*T;
          if(tiles[i]===WALL){const[b0,t0,h0,r0]=arena.wall;ctx.fillStyle=b0;ctx.fillRect(px,py,T,T);ctx.fillStyle=t0;rr(px+2,py+2,T-4,T-12,6);ctx.fill();ctx.fillStyle=h0;ctx.fillRect(px+6,py+5,T-12,3);
            for(const[a,b]of[[9,12],[T-9,12],[9,T-18],[T-9,T-18]])dot(px+a,py+b,2.2,r0)}
          else if(tiles[i]===SOFT){const kk=burn[i]>0?burn[i]/BURN_T:1,h=T/2-3;ctx.save();ctx.translate(px+T/2,py+T/2);ctx.scale(.6+.4*kk,.6+.4*kk);ctx.globalAlpha=kk;
            ctx.fillStyle=arena.crate[0];rr(-h,-h,h*2,h*2,6);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=arena.crate[1];ctx.stroke();
            ctx.beginPath();ctx.moveTo(-h,-h/3);ctx.lineTo(h,-h/3);ctx.moveTo(-h,h/3);ctx.lineTo(h,h/3);ctx.moveTo(-h+3,h-3);ctx.lineTo(h-3,-h+3);ctx.lineWidth=2.5;ctx.stroke();
            if(burn[i]>0){ctx.globalAlpha=1-kk*.6;ctx.fillStyle='#ff7a1f';rr(-h,-h,h*2,h*2,6);ctx.fill()}ctx.restore()}
          else if(items[i]){const it=items[i],cx=px+T/2,cy=py+T/2+Math.sin(tt*4+px)*2,h=T*.36;
            ctx.fillStyle=['','#3c44a8','#c2381f','#16917c'][it];rr(cx-h,cy-h,h*2,h*2,8);ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#fff';ctx.stroke();
            if(it===IT_BOMB){dot(cx-1,cy+2,9,'#111');dot(cx-4,cy-1,2.5,'#fff');ctx.strokeStyle='#ffd24d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx+5,cy-5);ctx.lineTo(cx+9,cy-10);ctx.stroke()}
            else if(it===IT_FIRE){for(const[s,c]of[[1,'#ffb52e'],[.55,'#fff3b0']]){ctx.beginPath();ctx.moveTo(cx,cy-12*s);ctx.quadraticCurveTo(cx+11*s,cy+2*s,cx,cy+10*s);ctx.quadraticCurveTo(cx-11*s,cy+2*s,cx,cy-12*s);ctx.fillStyle=c;ctx.fill()}}
            else{ctx.beginPath();ctx.moveTo(cx+3,cy-12);ctx.lineTo(cx-7,cy+2);ctx.lineTo(cx,cy+2);ctx.lineTo(cx-3,cy+12);ctx.lineTo(cx+7,cy-2);ctx.lineTo(cx,cy-2);ctx.closePath();ctx.fillStyle='#ffe14d';ctx.fill()}}}
        for(const b of bombs){const cx=b.x*T+T/2,cy=b.y*T+T/2+2,kk=1-b.t/FUSE,r=T*.33*(1+.07*Math.sin(tt*(8+kk*22)));
          ctx.fillStyle='#0005';ctx.beginPath();ctx.ellipse(cx,cy+T*.3,r*.9,r*.3,0,0,7);ctx.fill();
          const gg=ctx.createRadialGradient(cx-r*.4,cy-r*.4,1,cx,cy,r);gg.addColorStop(0,'#5a5f78');gg.addColorStop(1,'#0d0e15');dot(cx,cy,r,gg);
          const ow=byId(b.owner);ctx.strokeStyle=ow?ow.col:'#ff3b3b';ctx.globalAlpha=.75;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(cx,cy,r-2,0,7);ctx.stroke();ctx.globalAlpha=1;
          ctx.strokeStyle='#c9b48a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx+r*.5,cy-r*.7);ctx.quadraticCurveTo(cx+r*.9,cy-r*1.3,cx+r*1.1,cy-r*1.1);ctx.stroke();
          const sp=3+Math.random()*3;dot(cx+r*1.1,cy-r*1.1,sp,'#ff8a1f');dot(cx+r*1.1,cy-r*1.1,sp*.5,'#fff3b0')}
        for(const[col,f]of[['#ff5a1f',.86],['#ffb52e',.56],['#fff6c8',.26]]){ctx.fillStyle=col;
          for(let i=0;i<GW*GH;i++){const fl=flames[i];if(fl<=0)continue;const x=i%GW,y=(i/GW)|0,cx=x*T+T/2,cy=y*T+T/2,kk=Math.min(1,fl/FLAME_T*1.6),w=T*f*(.55+.45*kk)*(.94+.06*Math.sin(tt*40+i));
            ctx.beginPath();ctx.arc(cx,cy,w/2,0,7);ctx.fill();
            for(let d=1;d<=4;d++){const[dx,dy]=DIRS[d];if(flames[I(x+dx,y+dy)]<=0)continue;if(dx)ctx.fillRect(dx>0?cx:cx-T/2,cy-w/2,T/2,w);else ctx.fillRect(cx-w/2,dy>0?cy:cy-T/2,w,T/2)}}}
        for(const m of drops){const cx=m.x*T+T/2,cy=m.y*T+T/2,kk=Math.max(0,m.t/DROP_WARN);ctx.save();
          ctx.strokeStyle='#ff3b3b';ctx.lineWidth=3;ctx.globalAlpha=.55+.45*Math.abs(Math.sin(tt*10));ctx.beginPath();ctx.arc(cx,cy,T*.4,0,7);
          ctx.moveTo(cx-T*.22,cy);ctx.lineTo(cx+T*.22,cy);ctx.moveTo(cx,cy-T*.22);ctx.lineTo(cx,cy+T*.22);ctx.stroke();ctx.globalAlpha=1;
          const sh=1-kk*.6;ctx.fillStyle='#0005';ctx.beginPath();ctx.ellipse(cx,cy+T*.3,T*.3*sh,T*.1*sh,0,0,7);ctx.fill();
          if(kk<.6){const fy=cy-(kk/.6)*T*4;dot(cx,fy,T*.3,'#15161f');dot(cx-4,fy-4,3,'#ffffff99')}ctx.restore()}
        ctx.textAlign='center';ctx.font='800 15px Nunito,sans-serif';
        for(const p of [...all].sort((a,b)=>a.y-b.y)){let al=1,sc=1,rot=0;
          if(!p.alive){const d=time-p.deadAt;if(d>.9)continue;al=1-d/.9;sc=1+d*.6;rot=d*9}
          const cx=p.x*T+T/2,cy=p.y*T+T/2,walk=p.moving&&p.alive?Math.sin(tt*16)*2:0;
          ctx.save();ctx.globalAlpha=al;ctx.strokeStyle=p.col;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy+T*.34,T*.32,T*.12,0,0,7);ctx.stroke();
          ctx.translate(cx,cy+T*.36-Math.abs(walk));ctx.rotate(rot);ctx.scale(1.4*sc,1.4*sc);A.drawAvatar(ctx,p.look,p.hface,0);ctx.restore();
          if(p.alive){const ly=cy-T*1.12;ctx.fillStyle=p.col;rr(cx-24,ly-10,48,17,8);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(p.me&&!two?'You':p.name,cx,ly+3)}}
        A.drawParts(ctx,parts);
        ctx.font='400 26px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.fillStyle='#ffe48a';ctx.strokeStyle='#0e2f3a';ctx.lineWidth=5;ctx.strokeText(p.txt,p.x,p.y-p.t*40);ctx.fillText(p.txt,p.x,p.y-p.t*40)}ctx.globalAlpha=1;
        ctx.restore();
        ctx.textAlign='center';const banner=(t,s)=>{ctx.font=`400 ${s}px "Lilita One",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(t,W/2,vh*.42);ctx.fillStyle='#ffc93c';ctx.fillText(t,W/2,vh*.42)};
        if(pre>0)banner(pre>.5?'Ready...':'Go!',44);
        else if(done&&result)banner(two?result.title:result.place===1?'You win!':'Blasted!',40);
        else if(dur&&dur-time<10&&dur-time>0){ctx.font='400 64px "Lilita One",sans-serif';ctx.fillStyle=`rgba(255,255,255,${.25+.2*((dur-time)%1)})`;ctx.fillText(Math.ceil(dur-time),W/2,vh*.3)}
      }
    };
  }
});
})();
