// Eel Trails: four eels leave glowing trails across the reef. Bump into any trail or the wall and you're out. 3 rounds vs CPUs.
(()=>{
const A=Arcade,W=A.W,C=12,STEP=.085,ROUNDS=3;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c'},err:.22,depth:40},
  {name:'Marlo',look:{body:'#5b7fd1'},err:.12,depth:90},
  {name:'Juno',look:{body:'#7b9e62'},err:.05,depth:160}
];
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
A.register({
  id:'trails',name:'Eel Trails',tag:'Steer your eel and leave a glowing trail. Make the CPU eels crash into it!',
  blurb:'Four eels swim across the reef, each leaving a glowing trail behind it. Touch any trail or the wall and you are out for the round. The last eel swimming scores the most. Three rounds; most points wins.',
  how:['Turn with the arrow keys or WASD','You can’t turn straight back','Last eel swimming gets 3 points','Power-ups and automatic upgrades work here (frozen eels stop still)'],
  pad:['left','up','down','right'],topdown:true,powers:true,twoP:true,online:'mirror',fmt:s=>s+(s===1?' point':' points'),
  thumb(c,w,h){c.fillStyle='#0e2f3a';c.fillRect(0,0,w,h);c.lineWidth=5;c.lineCap='square';for(const [col,pts] of [['#ffc93c',[[10,90],[10,40],[60,40],[60,20]]],['#e8602c',[[110,10],[110,70],[70,70]]],['#7fd3c6',[[20,10],[90,10],[90,50]]]]){c.strokeStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}},
  create(env){A.tune(RIVALS);
    const st=env.stats,cols=Math.floor((W-8)/C);let rows=Math.floor((env.viewH-44)/C),cs=C,ox=(W-cols*C)/2,oy=36+((env.viewH-44)-rows*C)/2;
    const two=env.two,net=()=>A.net&&A.net.game==='trails',guest=()=>net()&&A.net.role==='guest';
    // a friend online may have a shorter screen: draw the host's grid at a size that fits
    const fit=()=>{cs=Math.min(C,(env.viewH-44)/rows);ox=(W-cols*cs)/2;oy=36+((env.viewH-44)-rows*cs)/2};
    const mk=(name,look)=>({name,look,pts:0,x:0,y:0,d:0,nd:0,acc:0,alive:true});
    const me=mk(two?'Player 1':'You',env.look);me.isMe=true;const cpus=RIVALS.map(r=>{const b=mk(r.name,r.look);b.ai=r;return b});
    let p2=null;if(two){p2=mk('Player 2',A.P2LOOK);p2.isP2=true;p2.frozen=0;cpus[0]=p2}
    const all=[me,...cpus],human=e=>e.isMe||e.isP2;
    const tag=e=>e===me?(guest()?'P1':two&&!net()?'P1':'You'):e===p2?(guest()?'You':'P2'):e.name;
    const mine=e=>guest()?e===p2:e===me;
    let grid,round=0,pre=1.6,done=false,between=0,parts=[],pops=[],outCount=0;
    const PW=A.makePowers(env,{me,rivals:cpus.filter(c=>c.ai),pos:e=>({x:ox+(e.x+.5)*cs,y:oy+(e.y+.5)*cs+8}),cpuWants:()=>me.alive});
    const col=e=>human(e)?(e.look.body||'#ffc93c'):e.look.body;
    function startRound(){round++;grid=new Int8Array(cols*rows);outCount=0;
      const spots=[[3,rows-4,0],[cols-4,3,2],[3,3,1],[cols-4,rows-4,3]];
      all.forEach((e,i)=>{const s=spots[i];e.x=s[0];e.y=s[1];e.d=s[2];e.nd=s[2];e.acc=0;e.alive=true;e.out=false;grid[e.y*cols+e.x]=i+1});pre=1.4}
    const free=(x,y)=>x>=0&&y>=0&&x<cols&&y<rows&&!grid[y*cols+x];
    function space(x,y,lim){if(!free(x,y))return 0;const seen=new Set([y*cols+x]),q=[[x,y]];let n=0;while(q.length&&n<lim){const [a,b]=q.shift();n++;for(const [dx,dy] of DIRS){const nx=a+dx,ny=b+dy,k=ny*cols+nx;if(free(nx,ny)&&!seen.has(k)){seen.add(k);q.push([nx,ny])}}}return n}
    function think(e){const opts=[e.d,(e.d+1)%4,(e.d+3)%4];let best=e.d,bs=-1;
      for(const d of opts){const nx=e.x+DIRS[d][0],ny=e.y+DIRS[d][1];let s=space(nx,ny,e.ai.depth);
        // keep a little distance from the player's head
        if(s>0&&me.alive)s-=Math.max(0,3-Math.abs(nx-me.x)-Math.abs(ny-me.y));if(d===e.d)s+=.5;if(s>bs){bs=s;best=d}}
      if(Math.random()<e.ai.err){const nx=e.x+DIRS[e.d][0],ny=e.y+DIRS[e.d][1];if(free(nx,ny))best=e.d}
      if(e.ink>0&&Math.random()<.3)best=opts[Math.random()*3|0];e.nd=best}
    function crash(e){e.alive=false;e.out=true;e.pts+=outCount;outCount++;const p={x:ox+(e.x+.5)*cs,y:oy+(e.y+.5)*cs};A.puff(parts,p.x,p.y,16,col(e),150);if(human(e))pops.push({x:p.x,y:p.y-10,t:0,txt:'Crash!'})}
    function endRound(){const alive=all.filter(e=>e.alive);for(const e of alive)e.pts+=alive.length===1?3:outCount;
      pops.push({x:W/2,y:env.viewH*.45,t:0,txt:alive.length===1?(mine(alive[0])?'You win the round!':tag(alive[0])+' wins the round'):'Round over'});
      if(round>=ROUNDS&&two){done=true;const order=[...all].sort((a,b)=>b.pts-a.pts),t=me.pts===p2.pts?"It's a tie!":me.pts>p2.pts?'Player 1 wins!':'Player 2 wins!';
        env.finish({place:0,score:0,big:me.pts+' : '+p2.pts,title:t,extra:`<ol class="stand">${order.map((c,i)=>`<li><span>${i+1}. ${c.name}</span><span>${c.pts}</span></li>`).join('')}</ol>`,gold:0,delay:1300});return}
      if(round>=ROUNDS){done=true;const order=[...all].sort((a,b)=>b.pts-a.pts||(b.isMe?1:0)-(a.isMe?1:0)),place=order.indexOf(me)+1;
        env.finish({place,score:me.pts,big:me.pts+(me.pts===1?' point':' points'),title:place===1?'Reef champion!':['1st','2nd','3rd','4th'][place-1]+' place',
          extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.pts}</span></li>`).join('')}</ol>`,gold:me.pts*6+[35,20,10,3][place-1],delay:1300})}
      else between=1.6}
    startRound();
    return{
      get dbg(){return{me,cpus,grid,cols,rows,round,free}},
      update(dt){
        parts=A.stepParts(parts,dt,0);pops=pops.filter(p=>(p.t+=dt)<1.4);if(done)return;
        if(between>0){between-=dt;if(between<=0)startRound();return}
        const k=env.keys;let want=k.up?0:k.right?1:k.down?2:k.left?3:-1;if(want>=0&&want!==(me.d+2)%4)me.nd=want;
        if(two){const k2=env.keys2||{};env.pressed2();const w2=k2.up?0:k2.right?1:k2.down?2:k2.left?3:-1;if(w2>=0&&w2!==(p2.d+2)%4)p2.nd=w2}
        if(pre>0){pre-=dt;return}
        PW.update(dt,true);
        for(const e of all){if(!e.alive)continue;const f=PW.factor(e);if(f===0)continue;const sp=Math.abs(f)*(e.isMe&&!two?Math.sqrt(st.speed):1);e.acc+=dt*sp;
          while(e.acc>=STEP&&e.alive){e.acc-=STEP;if(e.ai)think(e);e.d=e.nd;const nx=e.x+DIRS[e.d][0],ny=e.y+DIRS[e.d][1];
            if(!free(nx,ny)){crash(e);break}e.x=nx;e.y=ny;grid[ny*cols+nx]=all.indexOf(e)+1}}
        const alive=all.filter(e=>e.alive);if(alive.length<=1||(two?!me.alive&&!p2.alive:!me.alive))endRound();
      },
      hud(){return two?[['round',Math.min(round,ROUNDS)+'/'+ROUNDS],['P1',String(me.pts)],['P2',String(p2.pts)]]:[['round',Math.min(round,ROUNDS)+'/'+ROUNDS],['points',String(me.pts)]]},
      // online: the trail grid goes as a string of digits, one per cell
      netGet(){return{r:rows,g:grid?Array.from(grid).join(''):'',e:all.map(e=>[e.x,e.y,e.d,e.pts,e.alive?1:0,e.frozen||0]),round,pre,between,pops:pops.map(p=>[(p.x-ox)/cs,(p.y-oy)/cs,p.t,p.txt])}},
      netSet(s){if(s.r!==rows||!grid||grid.length!==cols*s.r){rows=s.r;grid=new Int8Array(cols*rows);fit()}
        for(let i=0;i<s.g.length&&i<grid.length;i++)grid[i]=s.g.charCodeAt(i)-48;
        s.e.forEach((d,i)=>{const e=all[i];if(!e)return;const was=e.alive;[e.x,e.y,e.d,e.pts]=d;e.alive=!!d[4];e.frozen=d[5];
          if(was&&!e.alive){A.puff(parts,ox+(e.x+.5)*cs,oy+(e.y+.5)*cs,16,col(e),150);A.sfx('hit')}});
        round=s.round;pre=s.pre;between=s.between;pops=s.pops.map(([x,y,t,txt])=>({x:ox+x*cs,y:oy+y*cs,t,txt}))},
      netTick(dt){parts=A.stepParts(parts,dt,0)},
      draw(ctx,vh){
        const tt=performance.now()/1000;A.bgFill(ctx,'#0b2530',W,vh);ctx.fillStyle='#103542';ctx.fillRect(ox,oy,cols*cs,rows*cs);
        ctx.fillStyle='#ffffff08';for(let x=0;x<cols;x+=2)ctx.fillRect(ox+x*cs,oy,C,rows*cs);
        ctx.strokeStyle='#7fd3c6';ctx.lineWidth=2;ctx.strokeRect(ox-1,oy-1,cols*cs+2,rows*cs+2);
        if(grid)for(let i=0;i<grid.length;i++){const g=grid[i];if(!g)continue;const e=all[g-1];ctx.fillStyle=e.alive?col(e):col(e)+'66';ctx.fillRect(ox+(i%cols)*cs+1,oy+(i/cols|0)*cs+1,cs-2,cs-2)}
        for(const e of all){if(!e.alive)continue;const x=ox+(e.x+.5)*cs,y=oy+(e.y+.5)*cs;ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.arc(x,y,cs*.55,0,7);ctx.fill();ctx.fillStyle=col(e);ctx.beginPath();ctx.arc(x,y,cs*.42,0,7);ctx.fill();
          ctx.fillStyle='#14303a';const [dx,dy]=DIRS[e.d];ctx.fillRect(x+dx*2-dy*2.5-1,y+dy*2+dx*2.5-1,2,2);ctx.fillRect(x+dx*2+dy*2.5-1,y+dy*2-dx*2.5-1,2,2);
          ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle=mine(e)?'#ffc93c':'#fff';ctx.fillText(tag(e),x,y-10)}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='right';ctx.fillStyle='#bfe9ee';ctx.fillText(all.map(e=>tag(e)+' '+e.pts).join('  ·  '),W-8,vh-6);
        ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.min(1,1.4-p.t);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*16);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*16)}ctx.globalAlpha=1;
        if(pre>0&&!done){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const bt=pre>.5?'Round '+round:'Swim!';ctx.strokeText(bt,W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText(bt,W/2,vh*.4)}
      }
    };
  }
});
})();
