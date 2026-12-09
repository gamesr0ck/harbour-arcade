// Cargo Drop: shaped stacks of containers fall into the ship's hold. Turn and slide them so they fill whole rows, which ship out.
(()=>{
const A=Arcade,W=A.W,CW=10,CH=18;
const SH=[[[0,1],[1,1],[2,1],[3,1]],[[1,0],[2,0],[1,1],[2,1]],[[1,0],[0,1],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[0,1],[1,1],[2,1]],[[2,0],[0,1],[1,1],[2,1]]];
const COL=['#2a7f8f','#ffc93c','#c46a8a','#7b9e62','#c8553d','#5b7fd1','#f2a541'];
const PTS=[0,100,300,500,800];
function cell(c,x,y,s,col){c.fillStyle=col;c.fillRect(x+1,y+1,s-2,s-2);c.fillStyle=A.shade(col,-.22);for(let i=1;i<4;i++)c.fillRect(x+1+i*(s-2)/4,y+2,1,s-4);c.fillStyle=A.shade(col,.25);c.fillRect(x+1,y+1,s-2,2)}
A.register({
  id:'cargo',name:'Cargo Drop',tag:'Stack falling container shapes in the ship’s hold. Fill a whole row and it ships out!',
  blurb:'Container shapes drop into the hold one at a time. Slide them left and right, turn them, and fit them together. Every full row is loaded onto a ship and cleared. Clear lots of rows at once for big points. It speeds up as you go, and if the stack reaches the top, the hold is full.',
  how:['Slide with Left and Right','Turn with Space or M (the Turn button)','Down drops faster, Up drops it straight down','Full rows ship out. Four at once is a big bonus'],
  pad:['left','right','down','up','jump'],jumpLabel:'Turn',topdown:true,fmt:s=>s+' pts',
  thumb(c,w,h){c.fillStyle='#14303a';c.fillRect(0,0,w,h);const s=h/9,x0=(w-s*6)/2;const B=['......','..aa..','...a..','b....c','bb.ccc','bbddcc','eedddc'];
    B.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch!=='.')cell(c,x0+x*s,(y+1.5)*s,s,COL['abcde'.indexOf(ch)])}))},
  create(env){
    const B=Array.from({length:CH},()=>new Array(CW).fill(null));
    let cur=null,next=Math.random()*7|0,bag=[],score=0,lines=0,level=1,fall=0,done=false,pre=.6,prev={},hold={left:0,right:0},pops=[],flash=[],clears=[0,0,0,0,0];
    const take=()=>{if(!bag.length)bag=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5);return bag.pop()};next=take();
    const fits=(cells,x,y)=>cells.every(([cx,cy])=>{const X=x+cx,Y=y+cy;return X>=0&&X<CW&&Y<CH&&(Y<0||!B[Y][X])});
    function spawn(){const k=next;next=take();cur={k,cells:SH[k].map(p=>p.slice()),x:3,y:-1};if(!fits(cur.cells,cur.x,cur.y+1)){cur.y=-1;end()}else cur.y=0}
    function rot(){if(cur.k===1)return;const n=cur.k===0?3:2,nc=cur.cells.map(([x,y])=>[n-y,x]);for(const dx of[0,-1,1,-2,2])if(fits(nc,cur.x+dx,cur.y)){cur.cells=nc;cur.x+=dx;A.sfx&&A.sfx('click');return}}
    function lock(){let top=false;for(const [cx,cy] of cur.cells){const Y=cur.y+cy;if(Y<0)top=true;else B[Y][cur.x+cx]=COL[cur.k]}
      if(top){end();return}
      const full=[];for(let y=0;y<CH;y++)if(B[y].every(Boolean))full.push(y);
      if(full.length){for(const y of full){B.splice(y,1);B.unshift(new Array(CW).fill(null))}flash=full.map(y=>({y,t:0}));
        const p=PTS[full.length]*level;score+=p;lines+=full.length;clears[full.length]++;level=1+Math.floor(lines/8);pops.push({t:0,txt:full.length===4?'Full ship! +'+p:'+'+p});A.sfx&&A.sfx(full.length>=3?'coin':'click')}
      else A.sfx&&A.sfx('hit');
      cur=null;spawn()}
    function down(){if(fits(cur.cells,cur.x,cur.y+1)){cur.y++;return true}lock();return false}
    function end(){if(done)return;done=true;env.finish({score,big:score+' pts',title:lines>=40?'Harbour master!':'The hold is full',lines:[`${lines} rows shipped`,clears[4]?`${clears[4]} full ships (4 rows at once)`:`Level ${level}`],gold:Math.min(150,lines*2+Math.round(score/300)),delay:900})}
    spawn();
    return{
      get dbg(){return{B,get cur(){return cur},get lines(){return lines},rot,down}},
      update(dt){pops=pops.filter(p=>(p.t+=dt)<1);flash=flash.filter(f=>(f.t+=dt)<.3);
        if(pre>0){pre-=dt;env.pressed();return}
        if(done||!cur){env.pressed();return}
        const k=env.keys;
        if(env.pressed())rot();
        for(const [key,dx] of[['left',-1],['right',1]]){if(k[key]){if(!prev[key]){hold[key]=0;if(fits(cur.cells,cur.x+dx,cur.y))cur.x+=dx}else{hold[key]+=dt;if(hold[key]>.17){hold[key]-=.05;if(fits(cur.cells,cur.x+dx,cur.y))cur.x+=dx}}}prev[key]=k[key]}
        if(k.up&&!prev.up){let n=0;while(cur&&down())n++;score+=n*2;prev.up=true;return}prev.up=k.up;
        const speed=Math.max(.06,.8*Math.pow(.84,level-1));fall+=dt*(k.down?Math.max(1,speed/.04):1);
        while(cur&&fall>=speed){fall-=speed;if(k.down)score+=1;down()}},
      hud(){return[['score',String(score)],['rows',String(lines)],['level',String(level)]]},
      draw(ctx,vh){
        ctx.fillStyle='#173c4a';ctx.fillRect(0,0,W,vh);
        const s=Math.floor(Math.min((W-90)/CW,(vh-40)/CH)),bw=s*CW,bh=s*CH,x0=Math.round((W-bw)/2)-30,y0=Math.round((vh-bh)/2)+6;
        ctx.fillStyle='#6b4a36';ctx.fillRect(x0-8,y0-4,bw+16,bh+12);ctx.fillStyle='#0e2f3a';ctx.fillRect(x0,y0,bw,bh);
        ctx.strokeStyle='#ffffff0d';ctx.lineWidth=1;for(let x=1;x<CW;x++){ctx.beginPath();ctx.moveTo(x0+x*s,y0);ctx.lineTo(x0+x*s,y0+bh);ctx.stroke()}
        for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(B[y][x])cell(ctx,x0+x*s,y0+y*s,s,B[y][x]);
        for(const f of flash){ctx.fillStyle=`rgba(255,240,170,${.8-f.t*2.6})`;ctx.fillRect(x0,y0+f.y*s,bw,s)}
        if(cur&&!done){let gy=cur.y;while(fits(cur.cells,cur.x,gy+1))gy++;ctx.globalAlpha=.25;for(const [cx,cy] of cur.cells)if(gy+cy>=0)cell(ctx,x0+(cur.x+cx)*s,y0+(gy+cy)*s,s,COL[cur.k]);ctx.globalAlpha=1;
          for(const [cx,cy] of cur.cells)if(cur.y+cy>=0)cell(ctx,x0+(cur.x+cx)*s,y0+(cur.y+cy)*s,s,COL[cur.k])}
        // next piece
        const nx=x0+bw+18,ns=Math.round(s*.7);ctx.fillStyle='#ffffff14';ctx.beginPath();ctx.roundRect(nx-6,y0,ns*4+12,ns*3+26,8);ctx.fill();
        ctx.fillStyle='#d9f4f2';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText('Next',nx,y0+14);for(const [cx,cy] of SH[next])cell(ctx,nx+cx*ns,y0+20+cy*ns,ns,COL[next]);
        ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.font='400 24px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,x0+bw/2,y0+bh*.4-p.t*30);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,x0+bw/2,y0+bh*.4-p.t*30)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
