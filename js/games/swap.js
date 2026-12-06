// Shell Swap: swap neighbouring shells to line up three or more of a kind. 60 seconds; big matches add time.
(()=>{
const A=Arcade,W=A.W,COLS=7,ROWS=8,TYPES=6,TIME=60;
const COL=['#e8466a','#ffc93c','#5b7fd1','#7b9e62','#c79bf0','#f2a541'];
A.register({
  id:'swap',name:'Shell Swap',tag:'Swap shells to line up three of a kind. Chain combos before the timer runs out.',
  blurb:'Swap two neighbouring shells to make a line of three or more of the same kind. Matched shells wash away and new ones fall in, which can set off combos. Lines of four or more add 2 seconds. You have 60 seconds.',
  how:['Tap a shell, then tap a neighbour to swap','Or: move the cursor with the arrows, Space picks up, then an arrow swaps','Lines of 4+ add 2 seconds','Combos score more'],
  pad:['left','up','down','right','jump'],jumpLabel:'Pick',topdown:true,grid:true,fmt:s=>s.toLocaleString()+' pts',
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<6;x++){c.fillStyle=COL[(x*7+y*3+(x>2&&y==1?0:x))%6];c.beginPath();c.arc(12+x*20,14+y*22,8,Math.PI,0);c.lineTo(12+x*20,22+y*22);c.fill()}},
  create(env){
    const cell=Math.min((W-16)/COLS,(env.viewH-80)/ROWS),ox=(W-cell*COLS)/2,oy=50+((env.viewH-60)-cell*ROWS)/2;
    let g=[],time=TIME,score=0,done=false,sel=-1,cur=Math.floor(ROWS/2)*COLS+3,busy=0,parts=[],pops=[],combo=0,bestCombo=0,anim=[],prev={},swapBack=null,moves=0;
    const at=(x,y)=>g[y*COLS+x];
    function runs(){const hit=new Set(),lines=[];
      for(let y=0;y<ROWS;y++){let s=0;for(let x=1;x<=COLS;x++){if(x<COLS&&at(x,y)===at(s,y)&&at(s,y)>=0)continue;if(x-s>=3){const l=[];for(let i=s;i<x;i++){hit.add(y*COLS+i);l.push(y*COLS+i)}lines.push(l)}s=x}}
      for(let x=0;x<COLS;x++){let s=0;for(let y=1;y<=ROWS;y++){if(y<ROWS&&at(x,y)===at(x,s)&&at(x,s)>=0)continue;if(y-s>=3){const l=[];for(let i=s;i<y;i++){hit.add(i*COLS+x);l.push(i*COLS+x)}lines.push(l)}s=y}}
      return{hit,lines}}
    function fill(){g=[];for(let i=0;i<COLS*ROWS;i++){let t;do{t=Math.random()*TYPES|0;g[i]=t}while(runs().hit.size)}if(!hasMove())fill()}
    function hasMove(){for(let i=0;i<g.length;i++){const x=i%COLS;for(const j of [x<COLS-1?i+1:-1,i+COLS<g.length?i+COLS:-1]){if(j<0)continue;[g[i],g[j]]=[g[j],g[i]];const ok=runs().hit.size>0;[g[i],g[j]]=[g[j],g[i]];if(ok)return true}}return false}
    fill();
    const cen=i=>({x:ox+(i%COLS+.5)*cell,y:oy+((i/COLS|0)+.5)*cell});
    function trySwap(a,b){if(a<0||b<0||a>=g.length||b>=g.length)return;const ax=a%COLS,bx=b%COLS;if(Math.abs(ax-bx)+Math.abs((a/COLS|0)-(b/COLS|0))!==1)return;
      [g[a],g[b]]=[g[b],g[a]];anim=[{i:a,from:b,t:0},{i:b,from:a,t:0}];busy=.15;moves++;
      if(runs().hit.size){combo=0;swapBack=null}else swapBack=[a,b];sel=-1}
    function resolve(){const {hit,lines}=runs();if(!hit.size){combo=0;if(!hasMove()){pops.push({x:W/2,y:env.viewH*.45,t:0,txt:'Reshuffle!'});fill()}return false}
      combo++;bestCombo=Math.max(bestCombo,combo);let pts=0;for(const l of lines){pts+=l.length*10;if(l.length>=4){time+=2;pops.push({x:cen(l[0]).x,y:cen(l[0]).y-12,t:0,txt:'+2s'})}}
      pts*=combo;score+=pts;const c0=cen([...hit][0]);pops.push({x:c0.x,y:c0.y,t:0,txt:(combo>1?'Combo x'+combo+' ':'')+'+'+pts});
      for(const i of hit){const c=cen(i);A.puff(parts,c.x,c.y,5,COL[g[i]],110);g[i]=-1}
      // gravity + refill
      anim=[];for(let x=0;x<COLS;x++){let w=ROWS-1;for(let y=ROWS-1;y>=0;y--){const v=at(x,y);if(v>=0){if(w!==y){g[w*COLS+x]=v;g[y*COLS+x]=-1;anim.push({i:w*COLS+x,dy:(w-y),t:0})}w--}}
        for(let y=w;y>=0;y--){g[y*COLS+x]=Math.random()*TYPES|0;anim.push({i:y*COLS+x,dy:w+1,t:0})}}
      busy=.22;return true}
    function end(){done=true;env.finish({score,big:score.toLocaleString()+' pts',title:score>=3000?'Shell shocker!':'Time’s up!',lines:[`Best combo x${bestCombo}`,`${moves} swaps`],gold:Math.round(score/40),delay:700})}
    return{
      get dbg(){return{g,COLS,ROWS,score,time,cell,ox,oy,busy,sel,cur,trySwap}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1);for(const a of anim)a.t+=dt;if(done){env.taps.length=0;env.pressed();return}
        time-=dt;if(time<=0){time=0;end();return}
        if(busy>0){busy-=dt;env.taps.length=0;if(busy<=0){if(swapBack){const [a,b]=swapBack;swapBack=null;[g[a],g[b]]=[g[b],g[a]];anim=[{i:a,from:b,t:0},{i:b,from:a,t:0}];busy=.15;pops.push({x:cen(a).x,y:cen(a).y,t:0,txt:'No match'})}else resolve()}return}
        for(const tp of env.taps.splice(0)){if(tp.x==null)continue;const x=Math.floor((tp.x-ox)/cell),y=Math.floor((tp.y-oy)/cell);if(x<0||y<0||x>=COLS||y>=ROWS)continue;const i=y*COLS+x;cur=i;
          if(sel>=0&&sel!==i){const adj=Math.abs(sel%COLS-x)+Math.abs((sel/COLS|0)-y)===1;if(adj){trySwap(sel,i);break}sel=i}else sel=sel===i?-1:i}
        const k=env.keys,ed=d=>k[d]&&!prev[d];const dirs={left:-1,right:1,up:-COLS,down:COLS};
        for(const d in dirs){if(!ed(d))continue;const x=cur%COLS,y=cur/COLS|0;const ok=(d==='left'&&x>0)||(d==='right'&&x<COLS-1)||(d==='up'&&y>0)||(d==='down'&&y<ROWS-1);if(!ok)continue;
          if(sel>=0){trySwap(sel,sel+dirs[d]);cur=cur+dirs[d]}else cur+=dirs[d];break}
        if(env.pressed())sel=sel===cur?-1:cur;
        prev={left:k.left,right:k.right,up:k.up,down:k.down};
      },
      hud(){return[['time',Math.ceil(time)+'s'],['score',score.toLocaleString()]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;ctx.fillStyle='#e9cf98';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#d9bb80';for(let i=0;i<80;i++)ctx.fillRect((i*71)%W,(i*137)%vh,2,2);
        ctx.fillStyle='#2a8a96';ctx.beginPath();ctx.roundRect(ox-6,oy-6,cell*COLS+12,cell*ROWS+12,12);ctx.fill();
        for(let i=0;i<g.length;i++){if((i%COLS+(i/COLS|0))%2){ctx.fillStyle='#ffffff10';ctx.fillRect(ox+(i%COLS)*cell,oy+(i/COLS|0)*cell,cell,cell)}}
        for(let i=0;i<g.length;i++){const v=g[i];if(v<0)continue;let {x,y}=cen(i);const a=anim.find(q=>q.i===i);
          if(a){const k=Math.min(1,a.t/(a.dy!=null?.22:.15));if(a.dy!=null)y-=a.dy*cell*(1-k);else{const f=cen(a.from);x=f.x+(x-f.x)*k;y=f.y+(y-f.y)*k}}
          const r=cell*.38;ctx.save();ctx.translate(x,y);if(i===sel)ctx.scale(1.12+Math.sin(tt*8)*.04,1.12+Math.sin(tt*8)*.04);
          ctx.fillStyle=COL[v];ctx.beginPath();
          if(v===0){ctx.arc(0,r*.2,r,Math.PI,0);ctx.lineTo(0,r*.9);ctx.closePath()}else if(v===1){for(let j=0;j<10;j++){const b=j*Math.PI/5-Math.PI/2,rr=j%2?r*.45:r;ctx.lineTo(Math.cos(b)*rr,Math.sin(b)*rr)}}
          else if(v===2){ctx.arc(0,0,r*.9,0,7)}else if(v===3){ctx.moveTo(0,-r);ctx.lineTo(r,0);ctx.lineTo(0,r);ctx.lineTo(-r,0)}else if(v===4){ctx.ellipse(0,0,r*.6,r,0,0,7)}else{ctx.roundRect(-r*.8,-r*.8,r*1.6,r*1.6,r*.4)}
          ctx.fill();ctx.fillStyle='#ffffff60';ctx.beginPath();ctx.arc(-r*.3,-r*.3,r*.22,0,7);ctx.fill();ctx.restore()}
        const c=cen(cur);ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.strokeRect(c.x-cell/2+2,c.y-cell/2+2,cell-4,cell-4);
        if(sel>=0){const s=cen(sel);ctx.strokeStyle='#ffe48a';ctx.lineWidth=3;ctx.strokeRect(s.x-cell/2+1,s.y-cell/2+1,cell-2,cell-2)}
        A.drawParts(ctx,parts);
        ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*26);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*26)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
