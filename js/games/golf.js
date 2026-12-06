// Mini Golf Pier: six holes of crazy golf on the pier. Aim, hold to charge, let go to putt.
(()=>{
const A=Arcade,W=A.W,HOLES=6,MAXS=8;
A.register({
  id:'golf',name:'Mini Golf Pier',tag:'Six holes of crazy golf. Aim, charge your putt and sink it in as few shots as you can.',
  blurb:'Turn to aim, hold the putt button to charge, and let go to hit. Bounce off the walls, keep out of the sand, and don’t fall in the water. Each hole scores 5 points at par, more under par, fewer over. Six holes.',
  how:['Aim with the left and right arrows or A and D','Hold Space (or Putt) to charge, let go to hit','Sand slows the ball, water costs a shot','Score 5 per hole at par, +1 per shot under'],
  pad:['left','jump','right'],jumpLabel:'Putt',fmt:s=>s+' pts',
  thumb(c,w,h){c.fillStyle='#8a6247';c.fillRect(0,0,w,h);c.fillStyle='#7b9e62';c.fillRect(8,8,w-16,h-16);c.fillStyle='#e9cf98';c.beginPath();c.ellipse(80,30,16,9,0,0,7);c.fill();c.fillStyle='#2a8a96';c.fillRect(30,50,30,16);c.fillStyle='#8a6247';c.fillRect(64,56,8,40);
    c.fillStyle='#14303a';c.beginPath();c.arc(100,80,5,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(22,90,4,0,7);c.fill();c.strokeStyle='#e8466a';c.lineWidth=2;c.beginPath();c.moveTo(100,80);c.lineTo(100,62);c.stroke()},
  create(env){
    const st=env.stats,H=env.viewH,X0=14,Y0=48,X1=W-14,Y1=H-14;
    let hole=0,strokes=0,total=0,pts=0,par=3,ball,cup,blocks=[],sand=[],water=[],aim=-Math.PI/2,charge=0,charging=false,cdir=1,last=null,done=false,next=0,parts=[],pops=[],sunk=false,card=[];
    const inR=(x,y,r,m=0)=>x>r.x-m&&x<r.x+r.w+m&&y>r.y-m&&y<r.y+r.h+m;
    function build(){hole++;strokes=0;blocks=[];sand=[];water=[];sunk=false;
      const cw=X1-X0,ch=Y1-Y0;ball={x:X0+cw*A.rnd(.25,.75),y:Y1-40,vx:0,vy:0};cup={x:X0+cw*A.rnd(.2,.8),y:Y0+50};
      const n=1+Math.min(3,Math.floor(hole/2));for(let i=0;i<n;i++){const w=A.rnd(40,cw*.45),h=A.rnd(14,24),y=Y0+90+(ch-200)*(i+.5)/n,x=X0+A.rnd(0,cw-w);blocks.push({x,y,w,h})}
      if(hole>=2)sand.push({x:X0+A.rnd(10,cw-110),y:Y0+A.rnd(80,ch-160),w:A.rnd(60,100),h:A.rnd(30,50)});
      if(hole>=3)water.push({x:X0+A.rnd(10,cw-110),y:Y0+A.rnd(100,ch-170),w:A.rnd(60,110),h:A.rnd(26,40)});
      if(hole>=5)blocks.push({x:cup.x-30,y:cup.y+22,w:60,h:10,move:A.rnd(40,70),base:cup.x-30});
      // keep hazards off the ball and cup
      for(const list of [blocks,sand,water])for(const r of list){if(inR(ball.x,ball.y,r,20)||inR(cup.x,cup.y,r,20)){r.y+=60;if(r.y+r.h>Y1-60)r.y=Y0+90}}
      last={x:ball.x,y:ball.y};par=Math.min(4,2+Math.floor(Math.hypot(ball.x-cup.x,ball.y-cup.y)/260)+(water.length?1:0));aim=Math.atan2(cup.y-ball.y,cup.x-ball.x)}
    function finishHole(){const p=Math.max(0,5+par-strokes);pts+=p;total+=strokes;card.push(strokes);const word=strokes===1?'Hole in one!':strokes<=par-2?'Eagle!':strokes===par-1?'Birdie!':strokes===par?'Par':strokes===par+1?'Bogey':'+'+(strokes-par);
      pops.push({x:W/2,y:H*.4,t:0,txt:word+' (+'+p+')'});next=1.6;if(hole>=HOLES){done=true;env.finish({score:pts,big:pts+' pts',title:pts>=36?'Golf pro!':'Round complete',lines:[`${total} shots over ${HOLES} holes`,`Card: ${card.join(' · ')}`],gold:pts*2,delay:1500})}}
    build();
    const moving=()=>Math.hypot(ball.vx,ball.vy)>2;
    return{
      get dbg(){return{ball,cup,blocks,water,sand,hole,strokes,pts,aim,charge,charging,moving:moving()}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.4);if(done)return;
        if(next>0){next-=dt;if(next<=0)build();return}
        for(const b of blocks)if(b.move)b.x=b.base+Math.sin(performance.now()/1000*1.5)*b.move*.8;
        const k=env.keys;
        if(!moving()&&!sunk){aim+=((k.right?1:0)-(k.left?1:0))*1.8*dt;
          if(k.jump){if(!charging){charging=true;charge=0;cdir=1}charge+=cdir*dt*.9;if(charge>1){charge=1;cdir=-1}if(charge<0){charge=0;cdir=1}}
          else if(charging){charging=false;if(charge>.03){const v=60+charge*560;ball.vx=Math.cos(aim)*v;ball.vy=Math.sin(aim)*v;strokes++;last={x:ball.x,y:ball.y}}charge=0}}
        env.pressed();
        if(moving()&&!sunk){const n=4;for(let i=0;i<n;i++){const h=dt/n;ball.x+=ball.vx*h;ball.y+=ball.vy*h;
            if(ball.x<X0+5){ball.x=X0+5;ball.vx=Math.abs(ball.vx)*.85}if(ball.x>X1-5){ball.x=X1-5;ball.vx=-Math.abs(ball.vx)*.85}if(ball.y<Y0+5){ball.y=Y0+5;ball.vy=Math.abs(ball.vy)*.85}if(ball.y>Y1-5){ball.y=Y1-5;ball.vy=-Math.abs(ball.vy)*.85}
            for(const b of blocks){if(inR(ball.x,ball.y,b,5)){const l=ball.x-(b.x-5),r=b.x+b.w+5-ball.x,t=ball.y-(b.y-5),bo=b.y+b.h+5-ball.y,m=Math.min(l,r,t,bo);
              if(m===l){ball.x=b.x-5;ball.vx=-Math.abs(ball.vx)*.85}else if(m===r){ball.x=b.x+b.w+5;ball.vx=Math.abs(ball.vx)*.85}else if(m===t){ball.y=b.y-5;ball.vy=-Math.abs(ball.vy)*.85}else{ball.y=b.y+b.h+5;ball.vy=Math.abs(ball.vy)*.85}}}}
          const fr=sand.some(s=>inR(ball.x,ball.y,s))?4:1.1;const f=Math.exp(-fr*dt);ball.vx*=f;ball.vy*=f;const sp=Math.hypot(ball.vx,ball.vy);if(sp<14){ball.vx=ball.vy=0}
          if(water.some(w=>inR(ball.x,ball.y,w))){A.puff(parts,ball.x,ball.y,12,'#bfe9ee',100);pops.push({x:ball.x,y:ball.y-10,t:0,txt:'Splash! +1'});strokes++;ball.x=last.x;ball.y=last.y;ball.vx=ball.vy=0}
          const d=Math.hypot(ball.x-cup.x,ball.y-cup.y),sink=7+(st.magnet||0)*.03;if(d<sink&&sp<300){sunk=true;ball.x=cup.x;ball.y=cup.y;ball.vx=ball.vy=0;A.puff(parts,cup.x,cup.y,14,'#ffe48a',120);finishHole()}
          else if(d<sink+6&&sp<120){ball.vx+=(cup.x-ball.x)*4*dt;ball.vy+=(cup.y-ball.y)*4*dt}}
        if(!moving()&&!sunk&&strokes>=MAXS){sunk=true;strokes=MAXS+1;pops.push({x:W/2,y:H*.5,t:0,txt:'Picked up'});finishHole()}
      },
      hud(){return[['hole',Math.max(1,hole)+'/'+HOLES],['par',String(par)],['shots',String(strokes)],['pts',String(pts)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;ctx.fillStyle='#2a8a96';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#8a6247';ctx.fillRect(X0-8,Y0-8,X1-X0+16,Y1-Y0+16);
        ctx.fillStyle='#7b9e62';ctx.fillRect(X0,Y0,X1-X0,Y1-Y0);ctx.fillStyle='#86a96c';for(let y=Y0;y<Y1;y+=24)ctx.fillRect(X0,y,X1-X0,12);
        for(const s of sand){ctx.fillStyle='#e9cf98';ctx.beginPath();ctx.ellipse(s.x+s.w/2,s.y+s.h/2,s.w/2+4,s.h/2+4,0,0,7);ctx.fill()}
        for(const w of water){ctx.fillStyle='#2a8a96';ctx.beginPath();ctx.roundRect(w.x,w.y,w.w,w.h,10);ctx.fill();ctx.strokeStyle='#bfe9ee66';ctx.lineWidth=1.5;ctx.beginPath();for(let x=w.x+6;x<w.x+w.w-6;x+=4)ctx.lineTo(x,w.y+w.h/2+Math.sin(x*.2+tt*3)*2);ctx.stroke()}
        for(const b of blocks){ctx.fillStyle='#8a6247';ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle='#a87a55';ctx.fillRect(b.x,b.y,b.w,3)}
        ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(cup.x,cup.y,8,0,7);ctx.fill();ctx.strokeStyle='#f4f1e8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cup.x,cup.y);ctx.lineTo(cup.x,cup.y-26);ctx.stroke();ctx.fillStyle='#e8466a';ctx.beginPath();ctx.moveTo(cup.x,cup.y-26);ctx.lineTo(cup.x+12+Math.sin(tt*4)*2,cup.y-22);ctx.lineTo(cup.x,cup.y-18);ctx.fill();
        if(!moving()&&!sunk&&!done&&next<=0){ctx.strokeStyle='#ffffffaa';ctx.setLineDash([4,4]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ball.x,ball.y);ctx.lineTo(ball.x+Math.cos(aim)*(40+charge*70),ball.y+Math.sin(aim)*(40+charge*70));ctx.stroke();ctx.setLineDash([]);
          ctx.fillStyle='#0e2f3a99';ctx.fillRect(W/2-60,Y1-16,120,8);ctx.fillStyle=charge>.75?'#e8466a':'#ffc93c';ctx.fillRect(W/2-60,Y1-16,120*charge,8);
          ctx.save();ctx.translate(ball.x-Math.cos(aim)*18,ball.y-Math.sin(aim)*18+14);ctx.scale(.6,.6);A.drawAvatar(ctx,env.look,Math.cos(aim)>0?1:-1,0,false);ctx.restore()}
        if(!sunk){ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(ball.x+1,ball.y+2,5,3,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ball.x,ball.y,5,0,7);ctx.fill()}
        A.drawParts(ctx,parts);
        ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.min(1,1.4-p.t);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*16);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*16)}ctx.globalAlpha=1;
        if(next>0&&!done||strokes===0&&hole>0&&!moving()&&tt%1<2){ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText('Hole '+hole+' · Par '+par,W/2,Y0+16)}
      }
    };
  }
});
})();
