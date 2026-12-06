// Crane Drop: the crane swings a container across the dock; drop it so it lands on the stack.
// Whatever hangs over the edge is sliced off. Stack as high as you can.
(()=>{
const A=Arcade,W=A.W,BH=26;
A.register({
  id:'crane',name:'Crane Drop',tag:'Time each drop to stack containers as high as you can. Overhangs get chopped.',
  blurb:'You run the dock crane. Drop each container onto the stack; any part hanging over the edge falls into the harbour. A perfect drop keeps your width.',
  how:['Drop with Space, Up or tap the screen','Overhanging parts are cut off','Perfect drops give bonus points','1 gold per floor, plus 2 per perfect drop'],
  pad:['jump'],jumpLabel:'Drop',tapJump:true,fmt:s=>s+' floors',
  thumb(c,w,h){c.fillStyle='#ffd9a0';c.fillRect(0,0,w,h);c.fillStyle='#33415c';c.fillRect(8,6,104,4);c.fillRect(100,6,4,80);
    [[30,70,60,'#2a7f8f'],[34,56,54,'#c8553d'],[36,42,50,'#f2a541']].forEach(([x,y,ww,col])=>A.drawCrate(c,{x,y,w:ww,h:14,c:col}));
    c.strokeStyle='#14303a';c.lineWidth=1;c.beginPath();c.moveTo(70,10);c.lineTo(70,18);c.stroke();A.drawCrate(c,{x:50,y:18,w:44,h:14,c:'#7b9e62'});
    c.save();c.translate(60,42);c.scale(.8,.8);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats;
    let camY0=0,stack=[{x:W/2-70,w:140,y:0,c:'#6b4a36',base:true}],cur=null,falling=null,chips=[],parts=[],score=0,perfects=0,floors=0,done=false,camY=60-env.viewH,t=0,pops=[],combo=0;
    function newBlock(){const top=stack[stack.length-1],sp=Math.min(260,120+floors*7)/Math.sqrt(st.speed);
      cur={x:Math.random()<.5?-top.w:W,w:top.w,y:top.y-BH-110,dir:1,sp,c:A.CRATES[Math.random()*A.CRATES.length|0]};if(cur.x>0)cur.dir=-1}
    newBlock();
    function land(){const top=stack[stack.length-1],b=falling;falling=null;
      const l=Math.max(b.x,top.x),r=Math.min(b.x+b.w,top.x+top.w),ov=r-l;
      if(ov<=0){chips.push({...b,vy:0,vr:A.rnd(-2,2),rot:0});done=true;
        env.finish({score:floors,big:floors+(floors===1?' floor':' floors'),title:'Missed the stack!',lines:[`${perfects} perfect drop${perfects===1?'':'s'}`],gold:floors+perfects*2,delay:1100});return}
      if(Math.abs(b.x-top.x)<=4){b.x=top.x;b.w=top.w;perfects++;combo++;score+=2;pops.push({x:b.x+b.w/2,y:top.y-BH-10,t:0,txt:combo>2?'Perfect x'+combo:'Perfect!'});
        if(combo>=3&&b.w<140){b.w=Math.min(140,b.w+8);b.x=Math.max(0,b.x-4)}A.puff(parts,b.x+b.w/2,top.y,10,'#ffe48a',100)}
      else{combo=0;if(b.x<l)chips.push({x:b.x,w:l-b.x,y:top.y-BH,c:b.c,vy:0,vr:-1.5,rot:0});if(b.x+b.w>r)chips.push({x:r,w:b.x+b.w-r,y:top.y-BH,c:b.c,vy:0,vr:1.5,rot:0});b.x=l;b.w=ov}
      b.y=top.y-BH;stack.push(b);floors++;score++;newBlock()}
    return{
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt);pops=pops.filter(p=>(p.t+=dt)<.9);
        for(const c of chips){c.vy+=1400*dt;c.y+=c.vy*dt;c.rot+=c.vr*dt}chips=chips.filter(c=>c.y<camY+env.viewH+200);
        const vh=env.viewH,topY=stack[stack.length-1].y;camY+=(Math.min(topY-vh*.6,60-vh)-camY)*Math.min(1,dt*4);
        if(done){env.pressed();return}
        if(falling){falling.vy+=1600*dt;falling.y+=falling.vy*dt;if(falling.y>=stack[stack.length-1].y-BH)land();env.pressed();return}
        if(cur){cur.x+=cur.dir*cur.sp*dt;if(cur.x>W-cur.w*.3){cur.dir=-1}if(cur.x<-cur.w*.7){cur.dir=1}
          if(env.pressed()){falling={...cur,vy:0};cur=null}}
      },
      get cur(){return cur},get top(){return stack[stack.length-1]},
      hud(){return[['floors',String(floors)],['perfect',String(perfects)]]},
      draw(ctx,vh){
        const m=Math.max(0,(-camY-(vh-60))/1500);const sky=ctx.createLinearGradient(0,0,0,vh);sky.addColorStop(0,A.mix('#ffb07a','#2b2a5c',Math.min(1,m)));sky.addColorStop(1,A.mix('#ffe2b0','#7a4a86',Math.min(1,m)));
        ctx.fillStyle=sky;ctx.fillRect(0,0,W,vh);
        ctx.save();ctx.translate(0,-camY*.3);ctx.fillStyle='#8a4a6a44';for(let i=0;i<8;i++){const bh=40+((i*37)%60);ctx.fillRect(i*48-10,vh*.75-bh,40,bh+vh)}ctx.restore();
        ctx.save();ctx.translate(0,-camY);
        ctx.fillStyle='#1f6f80';ctx.fillRect(0,10,W,2000);ctx.fillStyle='#6b4a36';ctx.fillRect(W/2-90,0,180,40);ctx.fillStyle='#8a6247';ctx.fillRect(W/2-90,0,180,4);
        for(const b of stack){if(b.base)continue;if(b.y>camY+vh||b.y+BH<camY)continue;A.drawCrate(ctx,{x:b.x,y:b.y,w:b.w,h:BH,c:b.c})}
        for(const c of chips){ctx.save();ctx.translate(c.x+c.w/2,c.y+BH/2);ctx.rotate(c.rot);A.drawCrate(ctx,{x:-c.w/2,y:-BH/2,w:c.w,h:BH,c:c.c});ctx.restore()}
        const top=stack[stack.length-1];ctx.save();ctx.translate(top.x+top.w/2,top.y);A.drawAvatar(ctx,env.look,Math.sin(t)>0?1:-1,0);ctx.restore();
        const hb=cur||falling;
        if(hb){const ty=(cur?cur.y:hb.y)-60;ctx.fillStyle='#33415c';ctx.fillRect(0,(cur||{y:stack[stack.length-1].y-BH-110}).y-70,W,6);
          if(cur){ctx.strokeStyle='#14303a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cur.x+cur.w/2,cur.y-64);ctx.lineTo(cur.x+cur.w/2,cur.y);ctx.stroke();ctx.fillStyle='#ffc93c';ctx.fillRect(cur.x+cur.w/2-8,cur.y-70,16,8)}
          A.drawCrate(ctx,{x:hb.x,y:hb.y,w:hb.w,h:BH,c:hb.c});
          if(cur){ctx.fillStyle='#ffffff22';ctx.fillRect(cur.x,cur.y+BH,cur.w,top.y-cur.y-BH)}}
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.fillStyle='#ffe48a';ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        ctx.restore();
        const best=env.best;if(best>0&&floors<best){ctx.font='800 11px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.textAlign='left';ctx.fillText('best '+best+' floors',8,16)}
      }
    };
  }
});
})();
