// Crab Maze: find every pearl in a sandy maze before the tide clock runs out. Each maze is bigger.
(()=>{
const A=Arcade,W=A.W;
A.register({
  id:'maze',name:'Crab Maze',tag:'Scuttle through sandy mazes and collect every pearl before time runs out.',
  blurb:'Each maze hides pearls in its corners. Collect them all to open the exit shell and move on to a bigger maze. You have 60 seconds, and every maze you finish adds 10 more.',
  how:['Move with the arrow keys or WASD','Collect every pearl, then reach the glowing exit','Each maze finished adds 10 seconds','Shell magnet pulls pearls from further away'],
  pad:['left','up','down','right'],topdown:true,fmt:s=>s+(s===1?' maze':' mazes'),
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);c.fillStyle='#8a6247';for(const [x,y,ww,hh] of [[0,0,w,6],[0,h-6,w,6],[0,0,6,h],[w-6,0,6,h],[30,0,6,60],[60,30,6,h],[90,0,6,50]])c.fillRect(x,y,ww,hh);
    c.fillStyle='#fff';c.beginPath();c.arc(48,80,4,0,7);c.arc(78,16,4,0,7);c.fill();c.fillStyle='#d9563c';c.beginPath();c.ellipse(16,80,6,4,0,0,7);c.fill()},
  create(env){
    const st=env.stats;
    let lvl=0,cols=0,rows=0,cell=0,ox=0,oy=0,walls=[],pearls=[],exit=null,P={x:0,y:0},time=60,done=false,parts=[],pops=[],got=0,next=0,total=0;
    function gen(){cols=5+Math.min(6,lvl);rows=Math.round(cols*Math.min(1.8,(env.viewH-80)/W));cell=Math.min((W-20)/cols,(env.viewH-80)/rows);ox=(W-cell*cols)/2;oy=50+((env.viewH-80)-cell*rows)/2;
      walls=Array.from({length:cols*rows},()=>[1,1,1,1]);// top right bottom left
      const seen=new Set([0]),stack=[0];while(stack.length){const c=stack[stack.length-1],x=c%cols,y=c/cols|0,opts=[];
        if(y>0&&!seen.has(c-cols))opts.push([c-cols,0,2]);if(x<cols-1&&!seen.has(c+1))opts.push([c+1,1,3]);if(y<rows-1&&!seen.has(c+cols))opts.push([c+cols,2,0]);if(x>0&&!seen.has(c-1))opts.push([c-1,3,1]);
        if(!opts.length){stack.pop();continue}const [n,a,b]=opts[Math.random()*opts.length|0];walls[c][a]=0;walls[n][b]=0;seen.add(n);stack.push(n)}
      for(let i=0;i<cols*rows/6;i++){const c=Math.random()*cols*rows|0,s=Math.random()*4|0,x=c%cols,y=c/cols|0;const n=s===0?(y>0?c-cols:-1):s===1?(x<cols-1?c+1:-1):s===2?(y<rows-1?c+cols:-1):(x>0?c-1:-1);if(n>=0){walls[c][s]=0;walls[n][(s+2)%4]=0}}
      const dead=[];for(let c=1;c<cols*rows;c++)if(walls[c].reduce((a,b)=>a+b,0)===3)dead.push(c);dead.sort(()=>Math.random()-.5);
      const np=Math.min(dead.length,3+lvl);pearls=dead.slice(0,np).map(c=>({c,got:false}));exit={c:cols*rows-1};P.x=ox+cell/2;P.y=oy+cell/2;total+=0}
    gen();
    const cen=c=>({x:ox+(c%cols+.5)*cell,y:oy+((c/cols|0)+.5)*cell});
    function move(dx,dy){const r=cell*.28;let nx=P.x+dx,ny=P.y+dy;
      // collide against walls of the current and neighbouring cells
      const cx=Math.floor((P.x-ox)/cell),cy=Math.floor((P.y-oy)/cell),c=cy*cols+cx,w=walls[c];if(!w)return;
      const left=ox+cx*cell,top=oy+cy*cell;
      if(w[3]&&nx-r<left)nx=left+r;if(w[1]&&nx+r>left+cell)nx=left+cell-r;if(w[0]&&ny-r<top)ny=top+r;if(w[2]&&ny+r>top+cell)ny=top+cell-r;
      // keep away from corners when sliding between cells
      if(Math.floor((nx-ox)/cell)!==cx&&(ny-r<top||ny+r>top+cell))nx=P.x;if(Math.floor((ny-oy)/cell)!==cy&&(nx-r<left||nx+r>left+cell))ny=P.y;
      P.x=A.clamp(nx,ox+r,ox+cols*cell-r);P.y=A.clamp(ny,oy+r,oy+rows*cell-r)}
    function end(){done=true;env.finish({score:lvl,big:lvl+(lvl===1?' maze':' mazes'),title:lvl>=6?'Maze master!':'Tide’s in!',lines:[`${got} pearls collected`],gold:lvl*8+got,delay:600})}
    return{
      get dbg(){return{P,pearls,exit,cols,rows,cell,ox,oy,walls,lvl}},
      update(dt){
        parts=A.stepParts(parts,dt,0);pops=pops.filter(p=>(p.t+=dt)<1);if(done)return;
        if(next>0){next-=dt;if(next<=0)gen();return}
        time-=dt;if(time<=0){time=0;end();return}
        const k=env.keys,sp=cell*3.2*st.speed;let ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);
        if(ix&&iy)iy=0;
        // corner assist: drift toward the middle of the lane so turns don't snag on wall corners
        {const ccx=ox+(Math.floor((P.x-ox)/cell)+.5)*cell,ccy=oy+(Math.floor((P.y-oy)/cell)+.5)*cell,as=sp*dt*.8;if(ix&&!iy)P.y+=A.clamp(ccy-P.y,-as,as);if(iy&&!ix)P.x+=A.clamp(ccx-P.x,-as,as)}
        const steps=4;for(let i=0;i<steps;i++)move(ix*sp*dt/steps,iy*sp*dt/steps);
        for(const p of pearls){if(p.got)continue;const c=cen(p.c);if(Math.hypot(c.x-P.x,c.y-P.y)<cell*.4+st.magnet*.1){p.got=true;got++;A.puff(parts,c.x,c.y,10,'#fff',100);pops.push({x:c.x,y:c.y-10,t:0,txt:'+1'})}}
        const open=pearls.every(p=>p.got),ec=cen(exit.c);if(open&&Math.hypot(ec.x-P.x,ec.y-P.y)<cell*.4){lvl++;time+=10;next=1;pops.push({x:W/2,y:env.viewH*.4,t:0,txt:'Maze '+lvl+' done! +10s'});A.puff(parts,ec.x,ec.y,20,'#ffe48a',160)}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['mazes',String(lvl)],['pearls',pearls.filter(p=>!p.got).length+' left']]},
      draw(ctx,vh){
        const tt=performance.now()/1000;A.bgFill(ctx,'#2a8a96',W,vh);ctx.fillStyle='#e9cf98';ctx.fillRect(ox,oy,cols*cell,rows*cell);A.tex(ctx,'sand',ox,oy,cols*cell,rows*cell);
        ctx.strokeStyle='#8a6247';ctx.lineWidth=Math.max(3,cell*.12);ctx.lineCap='round';ctx.beginPath();
        for(let c=0;c<walls.length;c++){const x=ox+(c%cols)*cell,y=oy+(c/cols|0)*cell,w=walls[c];if(w[0]){ctx.moveTo(x,y);ctx.lineTo(x+cell,y)}if(w[3]){ctx.moveTo(x,y);ctx.lineTo(x,y+cell)}if(w[1]&&c%cols===cols-1){ctx.moveTo(x+cell,y);ctx.lineTo(x+cell,y+cell)}if(w[2]&&(c/cols|0)===rows-1){ctx.moveTo(x,y+cell);ctx.lineTo(x+cell,y+cell)}}ctx.stroke();
        for(const p of pearls){if(p.got)continue;const c=cen(p.c);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(c.x,c.y,cell*.16,0,7);ctx.fill();ctx.fillStyle='#bfe9ee';ctx.beginPath();ctx.arc(c.x-cell*.05,c.y-cell*.05,cell*.05,0,7);ctx.fill()}
        const open=pearls.every(p=>p.got),ec=cen(exit.c);ctx.fillStyle=open?`rgba(255,228,138,${.6+.4*Math.sin(tt*6)})`:'#c9b48a';ctx.beginPath();ctx.arc(ec.x,ec.y,cell*.3,Math.PI,0);ctx.fill();ctx.strokeStyle='#8a6247';ctx.lineWidth=1.5;ctx.stroke();
        const s=cell/34;ctx.save();ctx.translate(P.x,P.y);ctx.scale(s,s);ctx.fillStyle='#d9563c';ctx.beginPath();ctx.ellipse(0,0,10,7,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(-12,-5,4,0,7);ctx.arc(12,-5,4,0,7);ctx.fill();
        ctx.fillStyle=env.look.body||'#ffc93c';ctx.beginPath();ctx.arc(0,-1,4,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(-4,-6,2.5,2.5);ctx.fillRect(1.5,-6,2.5,2.5);ctx.restore();
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
