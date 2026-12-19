// Treasure Dig: dig sand squares. Numbers tell you how many treasures are next door. Avoid the crabs.
(()=>{
const A=Arcade,W=A.W,COLS=6,ROWS=8,TIME=90;
A.register({
  id:'dig',name:'Treasure Dig',tag:'Dig the beach for buried treasure. Numbers tell you how close it is.',
  blurb:'Each beach hides treasure chests and grumpy crabs. Dig a square: a number shows how many chests are touching it (sideways or corners). Find every chest to move to the next beach. Crabs cost a heart.',
  how:['Tap a square, or move with the arrows and dig with Space','A number = chests in the 8 squares around it','Crabs pinch: 3 hearts (Extra heart adds more)','Shell magnet makes chests sparkle at the start'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dig',topdown:true,grid:true,fmt:s=>s+(s===1?' chest':' chests'),
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<6;x++){c.fillStyle=(x+y)%2?'#e0c288':'#ecd6a4';c.fillRect(x*20+1,y*20+1,18,18)}
    c.fillStyle='#8a6247';c.fillRect(42,22,16,12);c.fillStyle='#ffc93c';c.fillRect(42,26,16,3);c.fillStyle='#2a6f8f';c.font='800 13px sans-serif';c.fillText('2',66,35);c.fillText('1',25,15);
    c.fillStyle='#d9563c';c.beginPath();c.ellipse(90,55,7,5,0,0,7);c.fill()},
  create(env){
    const st=env.stats;
    let beach=0,tiles=[],cur=0,time=TIME,hearts=3+st.hearts,found=0,done=false,parts=[],pops=[],next=0,hurt=0,prev={};
    const adj=i=>{const x=i%COLS,y=i/COLS|0,o=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<COLS&&ny<ROWS)o.push(ny*COLS+nx)}return o};
    function deal(){const T=Math.min(8,4+beach),Cr=Math.min(10,3+beach*2);tiles=Array.from({length:COLS*ROWS},()=>({t:0,dug:false,n:0,sp:0}));
      const idx=[...tiles.keys()].sort(()=>Math.random()-.5);idx.slice(0,T).forEach(i=>tiles[i].t=1);idx.slice(T,T+Cr).forEach(i=>tiles[i].t=2);
      tiles.forEach((t,i)=>t.n=adj(i).filter(j=>tiles[j].t===1).length);
      idx.slice(0,Math.min(T-1,st.magnet?Math.round(st.magnet/30):0)).forEach(i=>tiles[i].sp=1);
      // open one safe empty square to start
      const safe=idx.slice(T+Cr).find(i=>tiles[i].n>0);if(safe!=null)tiles[safe].dug=true}
    deal();
    const lay=vh=>{const s=Math.min((W-24)/COLS,(vh-90)/ROWS);return{s,x0:(W-s*COLS)/2,y0:50+((vh-90)-s*ROWS)/2}};
    const cen=(i,L)=>({x:L.x0+(i%COLS+.5)*L.s,y:L.y0+((i/COLS|0)+.5)*L.s});
    function end(){if(done)return;done=true;env.finish({score:found,big:found+(found===1?' chest':' chests'),title:hearts<=0?'Pinched!':'Sun’s setting',lines:[`Reached beach ${beach+1}`],gold:found*4+beach*10,delay:900})}
    function dig(i){if(done||next>0)return;const t=tiles[i];if(!t||t.dug)return;t.dug=true;const L=lay(env.viewH),c=cen(i,L);
      if(t.t===1){found++;A.puff(parts,c.x,c.y,16,'#ffc93c',150);pops.push({x:c.x,y:c.y-20,t:0,txt:'Treasure!'});
        if(tiles.every(q=>q.t!==1||q.dug)){beach++;time+=10;pops.push({x:W/2,y:env.viewH*.35,t:0,txt:'Beach cleared! +10s'});next=1.4}}
      else if(t.t===2){hearts--;hurt=.4;A.puff(parts,c.x,c.y,14,'#d9563c',160);pops.push({x:c.x,y:c.y-20,t:0,txt:'Pinch!',bad:1});if(hearts<=0)end()}
      else A.puff(parts,c.x,c.y,6,'#e0c288',80)}
    return{
      get dbg(){return{tiles,found,beach,hearts}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.1);hurt=Math.max(0,hurt-dt);
        if(done){env.taps.length=0;env.pressed();return}
        time-=dt;if(time<=0){time=0;end();return}
        if(next>0){next-=dt;if(next<=0)deal();env.taps.length=0;env.pressed();return}
        const k=env.keys;for(const d of['left','right','up','down']){if(k[d]&&!prev[d]){const x=cur%COLS,y=cur/COLS|0;
          if(d==='left'&&x>0)cur--;if(d==='right'&&x<COLS-1)cur++;if(d==='up'&&y>0)cur-=COLS;if(d==='down'&&y<ROWS-1)cur+=COLS}prev[d]=k[d]}
        if(env.pressed())dig(cur);
        const L=lay(env.viewH);for(const tp of env.taps.splice(0)){if(tp.x==null)continue;const cx=Math.floor((tp.x-L.x0)/L.s),cy=Math.floor((tp.y-L.y0)/L.s);if(cx>=0&&cy>=0&&cx<COLS&&cy<ROWS){cur=cy*COLS+cx;dig(cur)}}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['chests',String(found)],['hearts','♥'.repeat(Math.max(0,hearts))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000,L=lay(vh);A.bgFill(ctx,'#2a8a96',W,vh);ctx.fillStyle='#e9cf98';ctx.fillRect(0,30,W,vh);A.tex(ctx,'sand',0,30,W,vh);
        ctx.strokeStyle='#bfe9ee';ctx.lineWidth=3;ctx.beginPath();for(let x=0;x<=W;x+=10)ctx.lineTo(x,30+Math.sin(x*.05+tt*2)*3);ctx.stroke();
        tiles.forEach((t,i)=>{const x=L.x0+(i%COLS)*L.s,y=L.y0+(i/COLS|0)*L.s,s=L.s-4,c=cen(i,L);
          if(!t.dug){ctx.fillStyle=((i%COLS)+(i/COLS|0))%2?'#e0c288':'#ecd6a4';ctx.beginPath();ctx.roundRect(x+2,y+2,s,s,6);ctx.fill();ctx.fillStyle='#ffffff30';ctx.fillRect(x+6,y+5,s-8,3);
            if(t.sp){ctx.fillStyle='#fff';const a=(Math.sin(tt*4+i)+1)/2;ctx.globalAlpha=a;ctx.fillRect(c.x-1,c.y-6,2,12);ctx.fillRect(c.x-6,c.y-1,12,2);ctx.globalAlpha=1}}
          else{ctx.fillStyle='#b89a62';ctx.beginPath();ctx.roundRect(x+2,y+2,s,s,6);ctx.fill();ctx.fillStyle='#a2864f';ctx.beginPath();ctx.ellipse(c.x,c.y+2,s*.32,s*.22,0,0,7);ctx.fill();
            if(t.t===1){ctx.fillStyle='#8a6247';ctx.fillRect(c.x-11,c.y-6,22,14);ctx.fillStyle='#6b4a36';ctx.fillRect(c.x-11,c.y-9,22,5);ctx.fillStyle='#ffc93c';ctx.fillRect(c.x-11,c.y-3,22,2.5);ctx.fillRect(c.x-2,c.y-4,4,5)}
            else if(t.t===2){ctx.fillStyle='#d9563c';ctx.beginPath();ctx.ellipse(c.x,c.y+2,9,6,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(c.x-11,c.y-3,3,0,7);ctx.arc(c.x+11,c.y-3,3,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(c.x-3,c.y-2,2,2);ctx.fillRect(c.x+1,c.y-2,2,2)}
            else if(t.n){ctx.fillStyle=['','#2a6f8f','#2a9d8f','#c8553d','#7a3b6e','#14303a'][Math.min(5,t.n)];ctx.font=`400 ${Math.round(L.s*.45)}px "Lilita One",sans-serif`;ctx.textAlign='center';ctx.fillText(t.n,c.x,c.y+L.s*.16)}}
          if(i===cur&&!done){ctx.strokeStyle='#ffffff';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x+2,y+2,s,s,6);ctx.stroke()}});
        if(hurt>0){ctx.fillStyle=`rgba(217,86,60,${hurt*.6})`;ctx.fillRect(0,0,W,vh)}
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.1);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*25);ctx.fillStyle=p.bad?'#f08a8a':'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*25)}ctx.globalAlpha=1;
        ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.fillText('Beach '+(beach+1)+' · '+tiles.filter(t=>t.t===1&&!t.dug).length+' chests left',W/2,L.y0-10);
      }
    };
  }
});
})();
