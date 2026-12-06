// Eel Eats: steer a growing eel around the harbour floor, eat fish and never bite your own tail.
(()=>{
const A=Arcade,W=A.W,C=20,COLS=W/C;
A.register({
  id:'eel',name:'Eel Eats',tag:'Steer a hungry eel, gobble fish and grow longer without biting your tail.',
  blurb:'Your eel never stops swimming. Turn it towards the fish to eat them and grow. Hitting the walls or your own tail ends the run. Golden fish are worth 3.',
  how:['Turn with the arrow keys or WASD','Each fish makes you one longer','Golden fish give 3 points','Quick laces make the eel swim slower and easier'],
  pad:['left','up','down','right'],topdown:true,fmt:s=>s+(s===1?' fish':' fish'),
  thumb(c,w,h){c.fillStyle='#123a46';c.fillRect(0,0,w,h);c.fillStyle='#3bb88a';for(let i=0;i<6;i++){c.beginPath();c.arc(20+i*12,50-Math.sin(i)*8,6,0,7);c.fill()}
    c.fillStyle='#fff';c.beginPath();c.arc(84,44,2.5,0,7);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.ellipse(100,24,7,4,0,0,7);c.fill()},
  create(env){
    const st=env.stats,step=.13*Math.sqrt(st.speed);
    let rows=0,top=0,body=[],dir=[1,0],next=[1,0],acc=0,fish=null,score=0,eaten=0,done=false,parts=[],pops=[],pre=1,t=0;
    function lay(){rows=Math.max(10,Math.floor((env.viewH-24)/C));top=Math.floor((env.viewH-rows*C)/2)}
    lay();const mid=Math.floor(rows/2);body=[[6,mid],[5,mid],[4,mid]];
    function place(){const free=[];for(let x=0;x<COLS;x++)for(let y=0;y<rows;y++)if(!body.some(b=>b[0]===x&&b[1]===y))free.push([x,y]);
      const p=free[Math.floor(Math.random()*free.length)];fish={x:p[0],y:p[1],gold:Math.random()<.15}}
    place();
    function end(){done=true;env.finish({score,big:score+' fish',title:score>=30?'Mega eel!':'Chomp!',lines:[`Eel length ${body.length}`],gold:Math.round(score*1.5),delay:700})}
    return{
      get dbg(){return{body,fish,score,dir}},
      update(dt){
        parts=A.stepParts(parts,dt,0);pops=pops.filter(p=>(p.t+=dt)<.8);t+=dt;
        if(done)return;
        const k=env.keys,want=k.left?[-1,0]:k.right?[1,0]:k.up?[0,-1]:k.down?[0,1]:null;
        if(want&&!(want[0]===-dir[0]&&want[1]===-dir[1]))next=want;
        if(pre>0){pre-=dt;return}
        acc+=dt;const sp=Math.max(.06,step-eaten*.0015);
        while(acc>=sp&&!done){acc-=sp;dir=next;const h=body[0],nx=h[0]+dir[0],ny=h[1]+dir[1];
          const grow=fish&&nx===fish.x&&ny===fish.y;
          if(nx<0||ny<0||nx>=COLS||ny>=rows||body.slice(0,grow?body.length:body.length-1).some(b=>b[0]===nx&&b[1]===ny)){A.puff(parts,nx*C+C/2,top+ny*C+C/2,16,'#3bb88a',160);end();return}
          body.unshift([nx,ny]);
          if(grow){const v=fish.gold?3:1;score+=v;eaten++;if(fish.gold)body.unshift([nx,ny]);pops.push({x:nx*C+C/2,y:top+ny*C,t:0,txt:'+'+v});A.puff(parts,nx*C+C/2,top+ny*C+C/2,10,fish.gold?'#ffc93c':'#9fd4e0',110);place()}
          else body.pop()}
      },
      hud(){return[['fish',String(score)],['length',String(body.length)]]},
      draw(ctx,vh){
        if(Math.floor((vh-24)/C)!==rows&&!eaten&&pre>0){lay();body=[[6,Math.floor(rows/2)],[5,Math.floor(rows/2)],[4,Math.floor(rows/2)]];place()}
        ctx.fillStyle='#0f2f3a';ctx.fillRect(0,0,W,vh);
        for(let x=0;x<COLS;x++)for(let y=0;y<rows;y++){ctx.fillStyle=(x+y)%2?'#154552':'#174b59';ctx.fillRect(x*C,top+y*C,C,C)}
        ctx.strokeStyle='#e8602c';ctx.lineWidth=2;ctx.strokeRect(1,top-1,W-2,rows*C+2);
        if(fish){const fx=fish.x*C+C/2,fy=top+fish.y*C+C/2+Math.sin(t*5)*1.5;ctx.fillStyle=fish.gold?'#ffc93c':'#9fd4e0';ctx.beginPath();ctx.ellipse(fx,fy,7,4.5,0,0,7);ctx.fill();
          ctx.beginPath();ctx.moveTo(fx-6,fy);ctx.lineTo(fx-11,fy-4);ctx.lineTo(fx-11,fy+4);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(fx+3,fy-1,1.2,0,7);ctx.fill()}
        const col=env.look.body||'#3bb88a';
        for(let i=body.length-1;i>=0;i--){const b=body[i],r=i===0?9:Math.max(4,8-i*.08);ctx.fillStyle=i%2?col:A.shade?A.shade(col,-.15):col;ctx.globalAlpha=i%2?1:.85;
          ctx.beginPath();ctx.arc(b[0]*C+C/2,top+b[1]*C+C/2,r,0,7);ctx.fill()}ctx.globalAlpha=1;
        const h=body[0],hx=h[0]*C+C/2,hy=top+h[1]*C+C/2;ctx.fillStyle='#fff';for(const s of[-1,1]){const ex=hx+dir[0]*3+dir[1]*s*4,ey=hy+dir[1]*3-dir[0]*s*4;ctx.beginPath();ctx.arc(ex,ey,2.6,0,7);ctx.fill()}
        ctx.fillStyle='#14303a';for(const s of[-1,1]){const ex=hx+dir[0]*4+dir[1]*s*4,ey=hy+dir[1]*4-dir[0]*s*4;ctx.beginPath();ctx.arc(ex,ey,1.2,0,7);ctx.fill()}
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='800 14px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText('Get ready…',W/2,top+40)}
      }
    };
  }
});
})();
