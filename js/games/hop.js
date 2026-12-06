// Harbour Hop: hop across the busy quay (dodge carts), then over the water on floating crates and logs, to reach the far dock.
(()=>{
const A=Arcade,W=A.W,COLS=9,ROWS=12;
A.register({
  id:'hop',name:'Harbour Hop',tag:'Hop over the busy quay and across floating crates to reach the far dock.',
  blurb:'First dodge the fish carts rolling along the quay. Then cross the water by hopping on floating crates and logs. Fall in and you lose a heart. Every crossing scores, and every 3 crossings the harbour gets busier.',
  how:['Hop with the arrow keys or WASD','Dodge the carts on the quay','In the water, only stand on crates and logs','Starfish on the way are worth bonus points'],
  pad:['left','up','down','right'],topdown:true,fmt:s=>s+(s===1?' crossing':' crossings'),
  thumb(c,w,h){c.fillStyle='#8a6247';c.fillRect(0,h-40,w,40);c.fillStyle='#2a8a96';c.fillRect(0,10,w,h-50);c.fillStyle='#c8853a';c.fillRect(10,24,40,12);c.fillRect(60,48,50,12);c.fillStyle='#c8553d';c.fillRect(70,h-30,22,14);
    c.fillStyle='#7b9e62';c.fillRect(0,0,w,10);c.save();c.translate(30,h-4);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats,cell=Math.min(W/COLS,(env.viewH-60)/ROWS),oy=Math.max(4,(env.viewH-cell*ROWS)/2+8),ox=(W-cell*COLS)/2,GW=cell*COLS;
    // row 0 start dock, 1-4 quay carts, 5 safe, 6-10 water, 11 goal dock
    const kind=r=>r===0||r===5?'safe':r===ROWS-1?'goal':r<5?'road':'water';
    let lanes=[],P={c:4,r:0,x:0,hop:0},crossings=0,level=0,hearts=3+(st.hearts||0),done=false,prev={},parts=[],pops=[],dead=0,stars=[],score=0,best=0;
    function build(){lanes=[];const mul=1+level*.18;for(let r=0;r<ROWS;r++){const k=kind(r);if(k!=='road'&&k!=='water'){lanes.push(null);continue}
        const dir=r%2?1:-1,sp=(k==='road'?A.rnd(40,80):A.rnd(30,60))*mul*dir,items=[];
        if(k==='road'){const n=2+(Math.random()<.4+level*.1?1:0),len=cell*A.rnd(1.1,1.7);for(let i=0;i<n;i++)items.push({x:i*GW/n+A.rnd(0,30),w:len})}
        else{const n=Math.random()<.5?2:3,len=cell*Math.max(1.6,A.rnd(2.2,3.4)-level*.15);for(let i=0;i<n;i++)items.push({x:i*GW/n+A.rnd(0,20),w:len,log:Math.random()<.5})}
        lanes.push({k,sp,items})}
      stars=[];for(let i=0;i<2;i++){const r=1+Math.floor(Math.random()*4);stars.push({r,c:Math.floor(Math.random()*COLS)})}}
    function reset(){P.c=4;P.r=0;P.x=ox+(P.c+.5)*cell;P.hop=0;best=0}
    build();reset();
    const rowY=r=>oy+(ROWS-1-r)*cell;
    function die(txt){hearts--;dead=1;pops.push({x:P.x,y:rowY(P.r),t:0,txt});A.puff(parts,P.x,rowY(P.r)+cell/2,14,kind(P.r)==='water'?'#bfe9ee':'#f4f1e8',140);if(hearts<=0){done=true;env.finish({score:crossings,big:crossings+(crossings===1?' crossing':' crossings'),title:crossings>=10?'Harbour hero!':'Splash!',lines:[`${score} points`],gold:crossings*7+Math.round(score/20),delay:800})}}
    const wrap=x=>{const T=GW+cell*3;return(((x+cell*1.5)%T)+T)%T-cell*1.5};
    return{
      get dbg(){return{P,lanes,crossings,hearts,cell,ox,oy,level,dead}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1);P.hop=Math.max(0,P.hop-dt);if(done)return;
        for(const l of lanes)if(l)for(const it of l.items)it.x=wrap(it.x+l.sp*dt);
        if(dead>0){dead-=dt;if(dead<=0)reset();return}
        const k=env.keys,ed=d=>k[d]&&!prev[d];let mv=null;
        if(ed('up'))mv=[0,1];else if(ed('down'))mv=[0,-1];else if(ed('left'))mv=[-1,0];else if(ed('right'))mv=[1,0];prev={up:k.up,down:k.down,left:k.left,right:k.right};
        if(mv){P.r=A.clamp(P.r+mv[1],0,ROWS-1);P.x=A.clamp(P.x+mv[0]*cell,ox+cell/2,ox+GW-cell/2);if(mv[1]!==0&&kind(P.r)!=='water')P.x=ox+(Math.round((P.x-ox)/cell-.5)+.5)*cell;P.hop=.12;
          if(P.r>best){best=P.r;score+=10}
          for(const s of stars)if(!s.got&&s.r===P.r&&Math.abs(ox+(s.c+.5)*cell-P.x)<cell*.6+st.magnet*.1){s.got=true;score+=50;pops.push({x:P.x,y:rowY(P.r),t:0,txt:'+50'})}}
        const l=lanes[P.r];
        if(l&&l.k==='road'){for(const it of l.items){const x0=ox+it.x;if(P.x>x0-cell*.3&&P.x<x0+it.w+cell*.3-cell*.0){if(P.x>x0-cell*.25&&P.x<x0+it.w+cell*.25){die('Bonk!');return}}}}
        if(l&&l.k==='water'){let on=null;for(const it of l.items){const x0=ox+it.x;if(P.x>x0+3&&P.x<x0+it.w-3){on=it;break}}
          if(!on&&P.hop<=0){die('Splash!');return}if(on)P.x+=l.sp*dt;if(P.x<ox+4||P.x>ox+GW-4){die('Swept away!');return}}
        if(kind(P.r)==='goal'){crossings++;score+=100;pops.push({x:W/2,y:env.viewH*.4,t:0,txt:'Crossing '+crossings+'!'});A.puff(parts,P.x,rowY(P.r)+cell/2,20,'#ffe48a',160);
          if(crossings%3===0){level++;pops.push({x:W/2,y:env.viewH*.5,t:0,txt:'Busier harbour!'})}build();reset()}
      },
      hud(){return[['crossings',String(crossings)],['score',String(score)],['hearts','♥'.repeat(Math.max(0,Math.min(hearts,6)))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;ctx.fillStyle='#7b9e62';ctx.fillRect(0,0,W,rowY(ROWS-1)+2);ctx.fillStyle='#6b8f55';for(let i=0;i<40;i++)ctx.fillRect((i*67)%W,(i*29)%Math.max(1,rowY(ROWS-1)),3,6);ctx.fillStyle='#8a6247';ctx.fillRect(0,rowY(0),W,vh);
        for(let r=0;r<ROWS;r++){const y=rowY(r),k=kind(r);ctx.fillStyle=k==='water'?(r%2?'#2a8a96':'#2f949f'):k==='road'?'#7a6a5a':k==='goal'?'#7b9e62':'#8a6247';ctx.fillRect(ox,y,GW,cell);
          if(k==='road'){ctx.fillStyle='#ffffff30';for(let x=ox;x<ox+GW;x+=24)ctx.fillRect(x,y+cell-2,12,2)}
          if(k==='water'){ctx.strokeStyle='#ffffff22';ctx.lineWidth=1.5;ctx.beginPath();for(let x=ox;x<=ox+GW;x+=6)ctx.lineTo(x,y+cell/2+Math.sin(x*.08+tt*2+r)*2);ctx.stroke()}
          if(k==='safe'||k==='goal'){ctx.fillStyle='#00000020';for(let x=ox;x<ox+GW;x+=20)ctx.fillRect(x,y,2,cell)}}
        ctx.save();ctx.beginPath();ctx.rect(ox,0,GW,vh);ctx.clip();
        for(let r=0;r<ROWS;r++){const l=lanes[r];if(!l)continue;const y=rowY(r);for(const it of l.items){const x=ox+it.x;
          if(l.k==='road'){ctx.fillStyle=['#c8553d','#5b7fd1','#f2a541'][r%3];ctx.beginPath();ctx.roundRect(x,y+cell*.18,it.w,cell*.58,6);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(x+8,y+cell*.8,4,0,7);ctx.arc(x+it.w-8,y+cell*.8,4,0,7);ctx.fill();ctx.fillStyle='#bfe9ee';ctx.fillRect(l.sp>0?x+it.w-12:x+4,y+cell*.26,8,cell*.2)}
          else if(it.log){ctx.fillStyle='#8a5a2a';ctx.beginPath();ctx.roundRect(x,y+cell*.15,it.w,cell*.7,cell*.35);ctx.fill();ctx.strokeStyle='#6b4a36';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x+10,y+cell*.4);ctx.lineTo(x+it.w-10,y+cell*.4);ctx.stroke()}
          else{for(let i=0;i<Math.round(it.w/cell);i++){A.drawCrate(ctx,{x:x+i*(it.w/Math.round(it.w/cell)),y:y+cell*.12,w:it.w/Math.round(it.w/cell)-2,h:cell*.76,c:A.CRATES[(r+i)%A.CRATES.length]})}}}}
        ctx.restore();
        for(const s of stars){if(s.got)continue;const x=ox+(s.c+.5)*cell,y=rowY(s.r)+cell/2;ctx.fillStyle='#ffc93c';ctx.beginPath();for(let j=0;j<10;j++){const b=j*Math.PI/5-Math.PI/2+tt,r=j%2?3:7;ctx.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r)}ctx.fill()}
        if(dead<=0||Math.floor(tt*10)%2){ctx.save();ctx.translate(P.x,rowY(P.r)+cell*.85-Math.sin(P.hop/.12*Math.PI)*8);const s=cell/44;ctx.scale(s,s);A.drawAvatar(ctx,env.look,1,0,true);ctx.restore()}
        A.drawParts(ctx,parts);
        ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*24);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*24)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
