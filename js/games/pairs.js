// Lantern Pairs: flip paper lanterns two at a time to find matching symbols. Three boards, 100 seconds.
(()=>{
const A=Arcade,W=A.W,TIME=100,BOARDS=[[4,3],[4,4],[4,5]];
const SYM=['star','moon','fish','anchor','shell','heart','sun','boat','wave','flower'];
const COL={star:'#ffc93c',moon:'#f4f1e8',fish:'#2a9d8f',anchor:'#33415c',shell:'#ffb3a0',heart:'#e8602c',sun:'#f2a541',boat:'#5b7fd1',wave:'#7fd3c6',flower:'#c46a8a'};
function sym(ctx,s,x,y,r){ctx.save();ctx.translate(x,y);ctx.fillStyle=COL[s];ctx.strokeStyle=COL[s];ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();
  switch(s){
    case 'star':for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.fill();break;
    case 'moon':ctx.arc(0,0,r,.6,Math.PI*2-.6);ctx.arc(r*.45,0,r*.75,Math.PI*2-.9,.9,true);ctx.fill();break;
    case 'fish':ctx.ellipse(-2,0,r*.8,r*.45,0,0,7);ctx.moveTo(r*.5,0);ctx.lineTo(r,-r*.45);ctx.lineTo(r,r*.45);ctx.fill();break;
    case 'anchor':ctx.arc(0,-r*.6,r*.25,0,7);ctx.moveTo(0,-r*.35);ctx.lineTo(0,r*.8);ctx.moveTo(-r*.7,r*.2);ctx.quadraticCurveTo(-r*.5,r*.9,0,r*.8);ctx.quadraticCurveTo(r*.5,r*.9,r*.7,r*.2);ctx.stroke();break;
    case 'shell':ctx.moveTo(0,r*.6);ctx.arc(0,0,r,Math.PI*1.05,Math.PI*1.95);ctx.closePath();ctx.fill();break;
    case 'heart':ctx.moveTo(0,r*.8);ctx.bezierCurveTo(-r*1.3,-r*.2,-r*.5,-r*1.1,0,-r*.35);ctx.bezierCurveTo(r*.5,-r*1.1,r*1.3,-r*.2,0,r*.8);ctx.fill();break;
    case 'sun':ctx.arc(0,0,r*.5,0,7);ctx.fill();ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.stroke();break;
    case 'boat':ctx.moveTo(-r,r*.2);ctx.lineTo(r,r*.2);ctx.lineTo(r*.6,r*.7);ctx.lineTo(-r*.6,r*.7);ctx.fill();ctx.beginPath();ctx.moveTo(0,r*.1);ctx.lineTo(0,-r);ctx.lineTo(r*.7,0);ctx.fill();break;
    case 'wave':ctx.moveTo(-r,0);for(let i=0;i<=8;i++)ctx.lineTo(-r+i*r/4,Math.sin(i*1.57)*r*.35);ctx.stroke();ctx.beginPath();ctx.moveTo(-r,r*.5);for(let i=0;i<=8;i++)ctx.lineTo(-r+i*r/4,r*.5+Math.sin(i*1.57)*r*.35);ctx.stroke();break;
    case 'flower':for(let i=0;i<5;i++){const a=i*1.2566;ctx.beginPath();ctx.arc(Math.cos(a)*r*.5,Math.sin(a)*r*.5,r*.4,0,7);ctx.fill()}ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(0,0,r*.3,0,7);ctx.fill();break;
  }ctx.restore()}
A.register({
  id:'pairs',name:'Lantern Pairs',tag:'Flip the lanterns two at a time and find all the matching pairs.',
  blurb:'Paper lanterns hang over the dock. Flip two at a time to find matching symbols. Clear three boards before the 100 seconds run out.',
  how:['Tap or click a lantern to flip it','Keyboard: arrows move, Space flips','Match all pairs to move to the next board','Gold for pairs found, plus a bonus for time left'],
  pad:['left','up','down','right','jump'],jumpLabel:'Flip',topdown:true,grid:true,fmt:s=>s+' pairs',
  thumb(c,w,h){c.fillStyle='#2b2a5c';c.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=16+i*28,y=30+(i%2)*20;c.fillStyle=i===1||i===2?'#fdf6e9':'#e8602c';c.beginPath();c.roundRect(x,y,22,28,8);c.fill();
    if(i===1||i===2)sym(c,'fish',x+11,y+14,8)}c.strokeStyle='#ffe48a55';c.beginPath();c.moveTo(0,22);c.quadraticCurveTo(60,36,w,22);c.stroke()},
  create(env){
    let board=0,cards=[],open=[],lock=0,pairs=0,time=TIME,done=false,parts=[],cur=0,flips=0,pops=[],cols=4,rows=3,next=0;
    function deal(){[cols,rows]=BOARDS[board];const n=cols*rows/2,pick=SYM.slice().sort(()=>Math.random()-.5).slice(0,n);
      cards=[...pick,...pick].sort(()=>Math.random()-.5).map(s=>({s,up:0,matched:false,flip:0}));open=[];cur=0}
    deal();
    const lay=vh=>{const cw=(W-40)/cols,ch=Math.min((vh-110)/rows,cw*1.3);return{cw,ch,x0:20,y0:60+((vh-110)-ch*rows)/2}};
    function flip(i){if(lock>0||done||i<0||i>=cards.length)return;const c=cards[i];if(c.up||c.matched)return;c.up=1;open.push(i);flips++;
      if(open.length===2){const [a,b]=open.map(j=>cards[j]);if(a.s===b.s){a.matched=b.matched=true;pairs++;open=[];const L=lay(env.viewH),p=i;
          A.puff(parts,L.x0+(p%cols+.5)*L.cw,L.y0+((p/cols|0)+.5)*L.ch,14,COL[a.s],140);
          if(cards.every(c=>c.matched)){board++;pops.push({t:0,txt:board>=BOARDS.length?'All clear!':'Board clear!'});if(board>=BOARDS.length){end();return}next=1.2}}
        else lock=.8}}
    function end(){done=true;const bonus=Math.floor(Math.max(0,time)/5);env.finish({cleared:board>=BOARDS.length,score:pairs,big:pairs+' pairs',title:board>=BOARDS.length?'All lanterns lit!':'Time up!',lines:[`${board} of ${BOARDS.length} boards cleared`+(bonus?`, +${bonus} time bonus`:'')],gold:pairs*2+bonus,delay:700})}
    let prev={};
    return{
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.2);for(const c of cards)c.flip+=((c.up||c.matched?1:0)-c.flip)*Math.min(1,dt*12);
        if(done){env.taps.length=0;env.pressed();return}
        time-=dt;if(time<=0){time=0;end();return}
        if(next>0){next-=dt;if(next<=0)deal();env.taps.length=0;return}
        if(lock>0){lock-=dt;if(lock<=0){for(const j of open)cards[j].up=0;open=[]}}
        const k=env.keys;for(const d of['left','right','up','down']){if(k[d]&&!prev[d]){const x=cur%cols,y=cur/cols|0;
          if(d==='left'&&x>0)cur--;if(d==='right'&&x<cols-1)cur++;if(d==='up'&&y>0)cur-=cols;if(d==='down'&&y<rows-1)cur+=cols}prev[d]=k[d]}
        if(env.pressed())flip(cur);
        const L=lay(env.viewH);
        for(const tp of env.taps.splice(0)){if(tp.x==null)continue;const cx=Math.floor((tp.x-L.x0)/L.cw),cy=Math.floor((tp.y-L.y0)/L.ch);if(cx>=0&&cy>=0&&cx<cols&&cy<rows){cur=cy*cols+cx;flip(cur)}}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['pairs',String(pairs)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#15173c');g.addColorStop(1,'#4a3f86');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#fffbe6';for(let i=0;i<40;i++){ctx.globalAlpha=.3+.3*Math.sin(tt+i);ctx.fillRect((i*67)%W,(i*41)%(vh*.5),1.5,1.5)}ctx.globalAlpha=1;
        ctx.fillStyle='#6b4a36';ctx.fillRect(0,vh-30,W,30);A.tex(ctx,'wood',0,vh-30,W,30);
        const L=lay(vh);
        for(let r=0;r<rows;r++){ctx.strokeStyle='#ffe48a55';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,L.y0+r*L.ch+4);ctx.quadraticCurveTo(W/2,L.y0+r*L.ch+18,W,L.y0+r*L.ch+4);ctx.stroke()}
        cards.forEach((c,i)=>{const x=L.x0+(i%cols)*L.cw,y=L.y0+(i/cols|0)*L.ch,w=L.cw-10,h=L.ch-10,cx=x+L.cw/2,cy=y+L.ch/2+Math.sin(tt*2+i)*2;
          const sx=Math.abs(Math.cos(c.flip*Math.PI)),front=c.flip>.5;ctx.save();ctx.translate(cx,cy);ctx.scale(Math.max(.05,sx),1);
          ctx.fillStyle=c.matched?'#ffe48a33':'#00000033';ctx.beginPath();ctx.arc(0,0,w*.6,0,7);ctx.fill();
          ctx.fillStyle=front?'#fdf6e9':'#e8602c';ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,w*.35);ctx.fill();
          ctx.fillStyle='#33415c';ctx.fillRect(-w*.25,-h/2-3,w*.5,5);ctx.fillRect(-w*.25,h/2-2,w*.5,5);
          if(front)sym(ctx,c.s,0,0,Math.min(w,h)*.28);else{ctx.strokeStyle='#c8553d';ctx.lineWidth=1.5;for(let k=-1;k<=1;k++){ctx.beginPath();ctx.moveTo(-w/2+3,k*h*.2);ctx.lineTo(w/2-3,k*h*.2);ctx.stroke()}}
          if(c.matched){ctx.globalAlpha=.35;ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,w*.35);ctx.fill();ctx.globalAlpha=1}
          ctx.restore();
          if(i===cur&&!done){ctx.strokeStyle='#ffc93c';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(cx-w/2-4,cy-h/2-4,w+8,h+8,w*.35);ctx.stroke()}});
        ctx.save();ctx.translate(W-26,vh-30);A.drawAvatar(ctx,env.look,-1,0);ctx.restore();
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText(`Board ${Math.min(board+1,BOARDS.length)} of ${BOARDS.length}`,W/2,30);
        for(const p of pops){ctx.globalAlpha=1-p.t/1.2;ctx.font='400 36px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,vh*.45);ctx.fillStyle='#ffc93c';ctx.fillText(p.txt,W/2,vh*.45)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
