// Dockside Fishing: steer your hook underwater, hook fish and bring them up to the boat to bank them.
// Jellyfish sting: you lose what you're carrying and a heart. Deeper fish are worth more.
(()=>{
const A=Arcade,W=A.W,TIME=60,BASEV=170,CAP=3;
const KINDS=[{id:'sprat',pts:1,len:14,col:'#bfd6e0',fin:'#8fb0c0',sp:[70,110],d:[.05,.4]},{id:'mack',pts:3,len:22,col:'#5b9fb5',fin:'#2f6f85',sp:[50,80],d:[.3,.7]},{id:'blue',pts:8,len:32,col:'#33415c',fin:'#ffc93c',sp:[30,55],d:[.65,.95]}];
function fishDraw(ctx,f,t){ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.dir,1);const L=f.k.len,wig=Math.sin(t*10+f.ph)*2;
  ctx.fillStyle=f.k.fin;ctx.beginPath();ctx.moveTo(-L*.45,0);ctx.lineTo(-L*.8,-L*.25+wig);ctx.lineTo(-L*.8,L*.25+wig);ctx.fill();
  ctx.fillStyle=f.k.col;ctx.beginPath();ctx.ellipse(0,0,L*.5,L*.22,0,0,7);ctx.fill();
  ctx.fillStyle='#ffffff40';ctx.beginPath();ctx.ellipse(0,-L*.06,L*.35,L*.07,0,0,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(L*.3,-L*.04,2,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(L*.3,-L*.05,1.2,1.2);ctx.restore()}
function jelly(ctx,j,t){ctx.save();ctx.translate(j.x,j.y);const p=1+Math.sin(t*4+j.ph)*.08;
  ctx.strokeStyle='#e7a6d6aa';ctx.lineWidth=1.5;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*3.5,2);for(let y=0;y<18;y+=3)ctx.lineTo(i*3.5+Math.sin(t*5+y*.4+i)*2,2+y);ctx.stroke()}
  ctx.fillStyle='#f0b6e2d0';ctx.beginPath();ctx.ellipse(0,0,11*p,9/p,0,Math.PI,0);ctx.closePath();ctx.fill();ctx.fillStyle='#fff6';ctx.fillRect(-5,-6,3,3);ctx.restore()}

A.register({
  id:'fish',name:'Dockside Fishing',tag:'Steer your hook, catch fish and reel them up to the boat. Dodge jellyfish.',
  blurb:'Steer your hook through the harbour. Touch a fish to hook it, then bring it up to the boat to bank it. Jellyfish sting!',
  how:['Steer the hook with arrow keys or WASD','Carry up to 3 fish (more with Big net), bank them at the surface','Sprat 1, mackerel 3, deep bluefin 8 points','Jellyfish sting: lose your catch and a heart'],
  pad:['left','up','down','right'],topdown:true,fmt:s=>s+' pts',
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a8a96');g.addColorStop(1,'#0c2f3c');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#ffd9a0';c.fillRect(0,0,w,14);c.fillStyle='#8a6247';c.beginPath();c.moveTo(24,12);c.lineTo(66,12);c.lineTo(60,20);c.lineTo(30,20);c.fill();
    c.save();c.translate(42,12);c.scale(.7,.7);A.drawAvatar(c,A.S.look,1,0,false);c.restore();
    c.strokeStyle='#fff';c.lineWidth=1;c.beginPath();c.moveTo(56,6);c.lineTo(70,50);c.stroke();
    fishDraw(c,{x:96,y:66,dir:-1,k:KINDS[2],ph:0},0);fishDraw(c,{x:30,y:44,dir:1,k:KINDS[1],ph:0},0);jelly(c,{x:84,y:34,ph:0},0)},
  create(env){
    const st=env.stats,V=BASEV*st.speed,CAP=3+st.net;
    let time=TIME,pre=1.2,done=false,score=0,hearts=3+st.hearts,parts=[],fish=[],jellies=[],carry=[],hurt=0,boatX=W/2,pops=[],t=0;
    const H={x:W/2,y:120};const surf=()=>64,floor=()=>env.viewH-20;
    function addFish(){const k=KINDS[Math.random()<.5?0:Math.random()<.65?1:2],dir=Math.random()<.5?1:-1,S=surf()+30,F=floor()-20;
      fish.push({k,dir,x:dir>0?-30:W+30,y:S+(F-S)*A.rnd(k.d[0],k.d[1]),v:A.rnd(k.sp[0],k.sp[1]),ph:Math.random()*6})}
    function addJelly(){const S=surf()+60,F=floor()-20;jellies.push({x:A.rnd(20,W-20),y:F+30,vy:-A.rnd(18,34),ph:Math.random()*6,base:0})}
    for(let i=0;i<7;i++){addFish();const f=fish[fish.length-1];f.x=A.rnd(20,W-20)}
    for(let i=0;i<3;i++){addJelly();jellies[i].y=A.rnd(surf()+80,floor())}
    let fT=0,jT=2;
    function end(why){done=true;env.finish({score,big:score+' pts',title:why==='time'?'Nice haul!':'Stung out',lines:[carry.length?`${carry.length} fish still on the line were lost`:'Every fish banked'],gold:Math.ceil(score/2),delay:1000})}
    return{
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,0);pops=pops.filter(p=>(p.t+=dt)<.9);hurt=Math.max(0,hurt-dt);
        const S=surf(),F=floor();
        for(const f of fish)if(!f.hooked)f.x+=f.dir*f.v*dt*(pre>0?.3:1);
        fish=fish.filter(f=>f.hooked||(f.x>-50&&f.x<W+50));
        for(const j of jellies){j.y+=j.vy*dt;j.x+=Math.sin(t+j.ph)*10*dt;if(j.y<S+40)j.vy=Math.abs(j.vy);if(j.y>F+40)j.vy=-Math.abs(j.vy)}
        if(pre>0){pre-=dt;return}if(done)return;
        time-=dt;
        const k=env.keys;let ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);const l=Math.hypot(ix,iy)||1;
        const slow=1-carry.length*.08;H.x=A.clamp(H.x+ix/l*V*slow*dt,10,W-10);H.y=A.clamp(H.y+iy/l*V*slow*dt,S+4,F);
        boatX+=(H.x-boatX)*Math.min(1,dt*1.5);
        for(const f of fish){if(f.hooked)continue;const d=Math.hypot(f.x-H.x,f.y-H.y);
          if(st.magnet&&d<st.magnet&&carry.length<CAP){f.x+=(H.x-f.x)/d*120*dt;f.y+=(H.y-f.y)/d*120*dt}
          if(d<f.k.len*.5+6&&carry.length<CAP){f.hooked=true;carry.push(f);A.puff(parts,f.x,f.y,6,'#e9f6f4',60)}}
        carry.forEach((f,i)=>{f.x=H.x+Math.sin(t*6+i*2)*4;f.y=H.y+10+i*10;f.dir=Math.sin(t*3+i)>0?1:-1});
        if(H.y<=S+8&&carry.length){const v=carry.reduce((a,f)=>a+f.k.pts,0);score+=v;pops.push({x:H.x,y:S-6,t:0,txt:'+'+v});
          for(const f of carry){A.puff(parts,f.x,f.y,8,'#ffc93c',90);f.gone=true}carry=[];fish=fish.filter(f=>!f.gone)}
        if(!hurt)for(const j of jellies)if(Math.abs(j.x-H.x)<13&&H.y>j.y-10&&H.y<j.y+20){hurt=1.2;hearts--;A.puff(parts,H.x,H.y,12,'#f0b6e2',120);
          for(const f of carry){f.hooked=false;f.dir=Math.random()<.5?1:-1;f.v*=1.6}carry=[];if(hearts<=0){end('stung');return}break}
        fT-=dt;if(fT<=0&&fish.length<10){addFish();fT=A.rnd(.5,1.1)}
        jT-=dt;if(jT<=0&&jellies.length<3+Math.floor((TIME-time)/15)){addJelly();jT=A.rnd(2,4)}
        if(time<=0){time=0;end('time')}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['points',String(score)]]},
      draw(ctx,vh){
        const S=surf(),tt=performance.now()/1000;
        const sky=ctx.createLinearGradient(0,0,0,S);sky.addColorStop(0,'#ffb07a');sky.addColorStop(1,'#ffe2b0');ctx.fillStyle=sky;ctx.fillRect(0,0,W,S);
        const g=ctx.createLinearGradient(0,S,0,vh);g.addColorStop(0,'#2a8a96');g.addColorStop(.5,'#16586a');g.addColorStop(1,'#071e28');ctx.fillStyle=g;ctx.fillRect(0,S,W,vh-S);
        ctx.fillStyle='#ffffff10';for(let i=0;i<5;i++){ctx.beginPath();const x=(i*90+tt*8)%(W+80)-40;ctx.moveTo(x,S);ctx.lineTo(x+30,S);ctx.lineTo(x+70,vh);ctx.lineTo(x+20,vh);ctx.fill()}
        ctx.fillStyle='#5a4630';ctx.beginPath();for(let x=0;x<=W;x+=20)ctx.lineTo(x,vh-12-((x*37)%17));ctx.lineTo(W,vh);ctx.lineTo(0,vh);ctx.fill();
        for(let x=16;x<W;x+=46){ctx.strokeStyle='#3f8a4a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,vh-12);for(let y=0;y<40;y+=6)ctx.lineTo(x+Math.sin(tt*2+y*.2+x)*4,vh-12-y);ctx.stroke()}
        // boat
        ctx.save();ctx.translate(boatX,S);ctx.rotate(Math.sin(tt*1.6)*.04);
        ctx.fillStyle='#c8553d';ctx.beginPath();ctx.moveTo(-36,-10);ctx.lineTo(36,-10);ctx.lineTo(26,4);ctx.lineTo(-26,4);ctx.fill();ctx.fillStyle='#f4f1e8';ctx.fillRect(-36,-12,72,3);
        ctx.save();ctx.translate(-10,-12);A.drawAvatar(ctx,env.look,H.x>boatX?1:-1,0,false);ctx.restore();
        ctx.strokeStyle='#6b4a36';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-2,-24);ctx.lineTo(14,-40);ctx.stroke();ctx.restore();
        ctx.fillStyle='#e9f6f4';ctx.beginPath();ctx.moveTo(0,S);for(let x=0;x<=W;x+=8)ctx.lineTo(x,S+Math.sin(x*.06+tt*2)*2);ctx.lineTo(W,S+4);ctx.lineTo(0,S+4);ctx.fill();
        // line + hook
        ctx.strokeStyle='#ffffffcc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(boatX+14,S-40);ctx.quadraticCurveTo((boatX+H.x)/2,S+20,H.x,H.y-6);ctx.stroke();
        for(const j of jellies)jelly(ctx,j,tt);
        for(const f of fish)fishDraw(ctx,f,tt);
        ctx.save();ctx.translate(H.x,H.y);if(hurt&&Math.floor(hurt*12)%2)ctx.globalAlpha=.4;
        ctx.strokeStyle='#d8dde2';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(0,4);ctx.arc(-4,4,4,0,Math.PI*.9);ctx.stroke();
        ctx.fillStyle='#e8602c';ctx.beginPath();ctx.arc(0,-9,3.5,0,7);ctx.fill();ctx.restore();ctx.globalAlpha=1;
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 22px "Lilita One",sans-serif';
        for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.fillStyle='#ffc93c';ctx.strokeStyle='#0e2f3a';ctx.lineWidth=4;ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        if(carry.length){ctx.font='800 11px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText(carry.length>=CAP?'Line full! Reel up':'On the line: '+carry.length,H.x,H.y-18)}
        ctx.textAlign='left';ctx.font='400 20px "Lilita One",sans-serif';ctx.fillStyle='#c8553d';ctx.fillText('\u2665'.repeat(Math.max(0,hearts)),8,22);ctx.textAlign='center';
        if(pre>0){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText('Lines in!',W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText('Lines in!',W/2,vh*.4)}
      }
    };
  }
});
})();
