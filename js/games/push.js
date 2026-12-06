// Crate Pusher: push the cargo crates onto the marked spots on the dock. You can only push, never pull. Six puzzles.
(()=>{
const A=Arcade,W=A.W,TIME=240;
const LEVELS=[
['#######','#     #','# $ . #','#  @  #','#######'],
['########','#  .   #','#  $   #','# @$ . #','#      #','########'],
['#######','#.  ..#','#  $  #','# $$  #','#  @  #','#######'],
['########','#   #  #','# $   .#','#  ##  #','#.$  $ #','#  @ . #','########'],
['########','#      #','# .$$. #','# $..$ #','#  @   #','########'],
['#########','#.  #  .#','# $   $ #','##  @  ##','# $   $ #','#.  #  .#','#########']
];
A.LEVELS_PUSH=LEVELS;
A.register({
  id:'push',name:'Crate Pusher',tag:'Push the cargo crates onto the marked spots. You can push, but you can’t pull!',
  blurb:'Six dock puzzles. Walk into a crate to push it, and get every crate onto a marked spot to finish the puzzle. You can’t pull crates, so think ahead. Made a mistake? Undo it. You have 4 minutes for all six.',
  how:['Move with the arrow keys or WASD','Walk into a crate to push it','Space (or Undo) takes back a move','Fewer moves scores more'],
  pad:['left','up','down','right','jump'],jumpLabel:'Undo',topdown:true,fmt:s=>s+(s===1?' puzzle':' puzzles'),
  thumb(c,w,h){c.fillStyle='#8a6247';c.fillRect(0,0,w,h);c.fillStyle='#6b4a36';for(let y=0;y<h;y+=14)c.fillRect(0,y,w,2);c.strokeStyle='#ffe48a';c.lineWidth=2;c.strokeRect(78,40,24,24);
    A.drawCrate(c,{x:50,y:40,w:24,h:24,c:A.CRATES[1]});A.drawCrate(c,{x:22,y:70,w:24,h:24,c:A.CRATES[0]});c.save();c.translate(30,62);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    let lvl=-1,map,goals,crates,P,hist=[],moves=0,time=TIME,solved=0,done=false,next=0,prev={},parts=[],pops=[],cell=40,ox=0,oy=0,face=1,score=0;
    function load(){lvl++;const L=LEVELS[lvl];map=[];goals=[];crates=[];hist=[];moves=0;
      L.forEach((row,y)=>{map.push([]);[...row].forEach((ch,x)=>{map[y][x]=ch==='#'?1:0;if('.*+'.includes(ch))goals.push([x,y]);if('$*'.includes(ch))crates.push([x,y]);if('@+'.includes(ch))P=[x,y]})});
      const cols=Math.max(...L.map(r=>r.length)),rows=L.length;cell=Math.min((W-16)/cols,(env.viewH-80)/rows,44);ox=(W-cols*cell)/2;oy=46+((env.viewH-60)-rows*cell)/2}
    load();
    const crateAt=(x,y)=>crates.findIndex(c=>c[0]===x&&c[1]===y);
    const wall=(x,y)=>!map[y]||map[y][x]!==0;
    function step(dx,dy){const nx=P[0]+dx,ny=P[1]+dy;if(wall(nx,ny))return;if(dx)face=dx;const ci=crateAt(nx,ny);
      if(ci>=0){const bx=nx+dx,by=ny+dy;if(wall(bx,by)||crateAt(bx,by)>=0)return;hist.push({P:[...P],crates:crates.map(c=>[...c])});crates[ci]=[bx,by];
        if(goals.some(g=>g[0]===bx&&g[1]===by))A.puff(parts,ox+(bx+.5)*cell,oy+(by+.5)*cell,8,'#ffe48a',90)}
      else hist.push({P:[...P],crates:crates.map(c=>[...c])});
      P=[nx,ny];moves++;
      if(crates.every(c=>goals.some(g=>g[0]===c[0]&&g[1]===c[1]))){solved++;const bonus=Math.max(0,60-moves);score+=100+bonus;pops.push({x:W/2,y:env.viewH*.4,t:0,txt:'Solved in '+moves+' moves!'});
        if(lvl>=LEVELS.length-1){end(true)}else next=1.4}}
    function end(all){done=true;env.finish({score:solved,big:solved+(solved===1?' puzzle':' puzzles'),title:all?'Dock master!':'Time’s up!',lines:[`${score} points`],cleared:all,gold:solved*15+Math.round(score/20),delay:900})}
    return{
      get dbg(){return{P,crates,goals,map,lvl,solved,moves,step}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.4);if(done){env.pressed();return}
        time-=dt;if(time<=0){time=0;end(false);return}
        if(next>0){next-=dt;env.pressed();if(next<=0)load();return}
        const k=env.keys,ed=d=>k[d]&&!prev[d];
        if(ed('up'))step(0,-1);else if(ed('down'))step(0,1);else if(ed('left'))step(-1,0);else if(ed('right'))step(1,0);
        prev={up:k.up,down:k.down,left:k.left,right:k.right};
        if(env.pressed()&&hist.length){const h=hist.pop();P=h.P;crates=h.crates;moves++}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['puzzle',(lvl+1)+'/'+LEVELS.length],['moves',String(moves)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;ctx.fillStyle='#2a8a96';ctx.fillRect(0,0,W,vh);
        for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){const X=ox+x*cell,Y=oy+y*cell;if(map[y][x]===1){ctx.fillStyle='#6b4a36';ctx.fillRect(X,Y,cell,cell);ctx.fillStyle='#5a3a2a';ctx.fillRect(X,Y+cell-4,cell,4)}
          else{ctx.fillStyle=(x+y)%2?'#a87a55':'#9c704d';ctx.fillRect(X,Y,cell,cell)}}
        for(const [x,y] of goals){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2.5;ctx.setLineDash([5,4]);ctx.strokeRect(ox+x*cell+5,oy+y*cell+5,cell-10,cell-10);ctx.setLineDash([])}
        crates.forEach(([x,y],i)=>{const on=goals.some(g=>g[0]===x&&g[1]===y);A.drawCrate(ctx,{x:ox+x*cell+3,y:oy+y*cell+3,w:cell-6,h:cell-6,c:on?'#7b9e62':A.CRATES[(i+1)%A.CRATES.length]});if(on){ctx.fillStyle='#ffe48a';ctx.font='800 14px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('✓',ox+(x+.5)*cell,oy+(y+.5)*cell+5)}});
        ctx.save();ctx.translate(ox+(P[0]+.5)*cell,oy+(P[1]+.9)*cell);const s=cell/44;ctx.scale(s,s);A.drawAvatar(ctx,env.look,face,0,false);ctx.restore();
        A.drawParts(ctx,parts);
        ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.min(1,1.4-p.t);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*16);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*16)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
