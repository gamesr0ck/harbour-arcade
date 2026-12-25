// Pier Ping Pong: side-on table tennis on a pier table. The ball must bounce once on the other side. First to 7. Two players can play on one screen.
(()=>{
const A=Arcade,W=A.W,G=650,WIN=7,BR=5;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.75,err:40,miss:.16},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.88,err:28,miss:.1},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:1,err:18,miss:.05}];
A.register({
  id:'pingpong',name:'Pier Ping Pong',tag:'Real table tennis on the pier: hit it over the net so it bounces on their side. First to 7.',
  blurb:'Stand at your end of the table and swing when the ball comes to you. It has to clear the net and bounce once on the other side. Swing early to hit it short, late to hit it long. Miss, hit the net or hit it off the table and your rival scores. First to 7 wins, and each win brings a tougher rival.',
  how:['Move with the arrow keys or A and D','Swing with Space or M when the ball is near you','Early swing = short shot, late swing = long shot','Serve by pressing Swing'],
  pad:['left','right','jump'],jumpLabel:'Swing',powers:true,twoP:true,online:'mirror',fmt:s=>s+(s===1?' point':' points'),
  thumb(c,w,h){c.fillStyle='#ffb07a';c.fillRect(0,0,w,h);c.fillStyle='#6b4a36';c.fillRect(0,h-14,w,14);c.fillStyle='#2a7f8f';c.fillRect(14,h-34,w-28,6);c.fillStyle='#f4f1e8';c.fillRect(14,h-34,w-28,1.5);c.fillRect(w/2-1,h-46,2,12);
    c.fillStyle='#4a3326';c.fillRect(20,h-28,3,14);c.fillRect(w-23,h-28,3,14);c.fillStyle='#fff';c.beginPath();c.arc(72,30,3.5,0,7);c.fill();c.strokeStyle='#fff8';c.setLineDash([2,3]);c.beginPath();c.moveTo(40,44);c.quadraticCurveTo(58,14,72,30);c.stroke();c.setLineDash([]);
    c.save();c.translate(12,h-14);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(w-12,h-14);A.drawAvatar(c,RIVALS[1].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats,two=env.two,R=two?{name:'Player 2',look:A.P2LOOK,pace:1,err:0,miss:0}:RIVALS[Math.min(2,A.S.stat.pingWins||0)];
    const H=env.viewH,FL=H-50,T=FL-56,TL=30,TR=W-30,NET=18;
    const mk=(name,look,x,side)=>({name,look,x,side,face:side?-1:1,swing:0,cd:0,vx:0});
    const me=mk(two?'P1':'You',env.look,22,0),cpu=mk(R.name,R.look,W-22,1);me.isMe=true;cpu.tx=W-22;cpu.plan=0;
    const B={x:0,y:0,vx:0,vy:0,live:false,last:-1,bounced:-1,bounces:0,tr:[]};
    let pts=[0,0],server=0,serveWait=1,pre=1.6,done=false,parts=[],pops=[],rally=0,best=0,pause=0;
    const PW=A.makePowers(env,{me,rivals:[cpu],pos:e=>({x:e.x,y:FL})});
    const P=[me,cpu];
    function readyServe(){B.live=false;B.last=-1;B.bounced=-1;B.bounces=0;B.tr=[];rally=0;const s=P[server];B.x=s.x+(server?-14:14);B.y=T-60;B.vx=B.vy=0;serveWait=server===1&&!two?A.rnd(.8,1.4):99}
    readyServe();
    function point(side,why){pts[side]++;best=Math.max(best,rally);pops.push({x:W/2,y:T-110,t:0,txt:why});A.sfx(side===0||two?'coin':'hit');
      if(pts[side]>=WIN){end();return}if((pts[0]+pts[1])%2===0)server=1-server;pause=1.1;B.live=false}
    function end(){done=true;const won=pts[0]>pts[1];
      if(two){env.finish({place:0,score:0,big:pts[0]+' : '+pts[1],title:won?'Player 1 wins!':'Player 2 wins!',lines:[`Longest rally: ${best} hits`],gold:0,delay:1100});return}
      if(won)A.S.stat.pingWins=(A.S.stat.pingWins||0)+1;
      env.finish({place:won?1:2,score:pts[0],big:pts[0]+' : '+pts[1],title:won?'Ping pong champion!':R.name+' wins',lines:['Rival: '+R.name,`Longest rally: ${best} hits`],gold:pts[0]*6+(won?40:0),delay:1100})}
    // hit the ball so it lands at tx on the other side after tf seconds
    function strike(p,timing){const side=p.side,dir=side?-1:1;let tx=side?W/2-30-timing*70:W/2+30+timing*70;
      if(p===cpu&&!two)tx+=A.rnd(-R.err,R.err);tx=side?A.clamp(tx,TL-40,W/2-6):A.clamp(tx,W/2+6,TR+40);
      const tf=Math.max(.55,.95-rally*.012);B.vx=(tx-B.x)/tf;B.vy=(T-B.y-.5*G*tf*tf)/tf;
      // make sure it clears the net
      const tn=(W/2-B.x)/B.vx;if(tn>0&&tn<tf){const yn=B.y+B.vy*tn+.5*G*tn*tn;if(yn>T-NET-6)B.vy-=((yn-(T-NET-14))/tn)}
      B.last=side;B.bounced=-1;B.bounces=0;B.live=true;rally++;p.swing=.25;A.puff(parts,B.x,B.y,5,'#fff',80);A.sfx('click')}
    function trySwing(p){if(p.cd>0||p.frozen>0)return;p.cd=.35;p.swing=.25;
      if(!B.live&&pause<=0&&server===p.side&&B.last===-1){strike(p,.5);return}
      const reach=Math.abs(B.x-p.x)<38&&B.y>T-130&&B.y<T+14&&B.live&&B.last!==p.side&&(B.bounced===p.side||B.bounces===0&&false);
      if(reach){const timing=A.clamp((p.side?(p.x-B.x):(B.x-p.x))/38*.5+.5+(B.vy>0?.2:-.1),0,1);strike(p,timing)}}
    return{
      get dbg(){return{me,cpu,B,pts}},
      // online: y is sent from the floor line
      netGet(){const fy=y=>y-FL;return{P:A.netPack(P,fy,['ai','look','name','isMe','ctrl']),B:A.netPack(B,fy),pts,server,pre,pause,rally,best,pops:A.netPack(pops,fy)}},
      netSet(s){const uy=v=>v+FL,l0=B.last,p0=pts[0]+pts[1];A.netUnpack(P,s.P,uy);A.netUnpack(B,s.B,uy);pts=s.pts;server=s.server;pre=s.pre;pause=s.pause;rally=s.rally;best=s.best;pops=A.netUnpack([],s.pops,uy);
        if(B.last!==l0&&B.live)A.sfx('click');if(pts[0]+pts[1]>p0)A.sfx('coin')},
      netTick(dt){parts=A.stepParts(parts,dt,300)},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.1);
        if(pre>0){pre-=dt;env.pressed();env.pressed2();return}
        if(done){env.pressed();return}
        PW.update(dt,true);
        if(pause>0){pause-=dt;if(pause<=0)readyServe();env.pressed();env.pressed2();}
        const k=env.keys,k2=env.keys2;
        for(const p of P){p.cd-=dt;p.swing=Math.max(0,p.swing-dt);const f=PW.factor(p);let dir=0;
          if(p===me)dir=(k.right?1:0)-(k.left?1:0);else if(two)dir=(k2.right?1:0)-(k2.left?1:0);
          else if(p.frozen<=0){// CPU: head to where the ball will bounce on its side
            if(B.live&&B.last===0){let x=B.x,y=B.y,vx=B.vx,vy=B.vy,bn=B.bounced===1;for(let i=0;i<240;i++){vy+=G/60;x+=vx/60;y+=vy/60;if(y>=T&&!bn&&x>W/2){bn=true;vy=-Math.abs(vy)*.85}else if(bn&&vy>0&&y>T-70)break}cpu.tx=x+14}else cpu.tx=W-24;
            const dx=cpu.tx-cpu.x;dir=Math.abs(dx)>4?Math.sign(dx):0}
          const sp=(p===me?190*st.speed:190*R.pace)*Math.abs(f)*(f<0?-1:1);p.vx=dir*sp;
          p.x=p.side?A.clamp(p.x+p.vx*dt,W/2+18,W-8):A.clamp(p.x+p.vx*dt,8,W/2-18)}
        if(env.pressed())trySwing(me);
        if(two){if(env.pressed2())trySwing(cpu)}
        else if(cpu.frozen<=0){if(!B.live&&pause<=0&&server===1){serveWait-=dt;if(serveWait<=0)strike(cpu,A.rnd(.3,.8))}
          else if(B.live&&B.last===0&&B.bounced===1&&Math.abs(B.x-cpu.x)<26&&B.y>T-110&&cpu.cd<=0){cpu.cd=.4;if(Math.random()<R.miss){cpu.swing=.25;cpu.cd=1}else strike(cpu,A.rnd(.2,.85))}}
        // ball
        if(!B.live){if(pause<=0){const s=P[server];B.x=s.x+(server?-14:14);B.y=T-60+Math.sin(performance.now()/200)*6}return}
        const n=3;for(let i=0;i<n;i++){const h=dt/n,px=B.x;B.vy+=G*h;B.x+=B.vx*h;B.y+=B.vy*h;
          // net
          if((px-W/2)*(B.x-W/2)<=0&&B.y>T-NET){B.vx=-B.vx*.25;B.x=px;A.puff(parts,B.x,B.y,4,'#fff',40)}
          if(B.y>=T&&B.vy>0&&B.x>=TL&&B.x<=TR){B.y=T;B.vy=-Math.abs(B.vy)*.85;const side=B.x<W/2?0:1;A.puff(parts,B.x,T,3,'#bfe9ee',40);
            if(side===B.last){point(1-side,side===0&&!two?'Into the net!':'Fault!');return}
            if(B.bounced===side){point(B.last,B.last===0?(two?'Player 1 scores':'Point!'):(two?'Player 2 scores':R.name+' scores'));return}
            B.bounced=side;B.bounces++}
          if(B.y>FL||B.x<-20||B.x>W+20){if(B.bounced!==-1&&B.bounced!==B.last)point(B.last,B.last===0?(two?'Player 1 scores':'Point!'):(two?'Player 2 scores':R.name+' scores'));else point(1-B.last,'Out!');return}}
        B.tr.push({x:B.x,y:B.y});if(B.tr.length>6)B.tr.shift();
      },
      hud(){return two?[['P1',String(pts[0])],['P2',String(pts[1])]]:[['you',String(pts[0])],[R.name.toLowerCase(),String(pts[1])]]},
      draw(ctx,vh){const tt=performance.now()/1000;
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#d9728a');g.addColorStop(.5,'#ffb07a');g.addColorStop(1,'#ffe2b0');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#fff1c4aa';ctx.beginPath();ctx.arc(W*.75,T-150,34,0,7);ctx.fill();ctx.fillStyle='#1f6f80';ctx.fillRect(0,T-70,W,FL-T+70);
        ctx.strokeStyle='#d9f4f266';ctx.lineWidth=2;ctx.beginPath();for(let x=0;x<=W;x+=8)ctx.lineTo(x,T-70+Math.sin(x/20+tt*2)*2);ctx.stroke();
        ctx.fillStyle='#6b4a36';ctx.fillRect(0,FL,W,vh);A.tex(ctx,'wood',0,FL,W,vh);ctx.fillStyle='#8a6247';ctx.fillRect(0,FL,W,4);ctx.fillStyle='#4a3326';for(let x=18;x<W;x+=40)ctx.fillRect(x,FL+4,5,vh);
        // table
        ctx.fillStyle='#4a3326';ctx.fillRect(TL+8,T+6,5,FL-T-6);ctx.fillRect(TR-13,T+6,5,FL-T-6);ctx.fillStyle='#1f5f6f';ctx.fillRect(TL,T,TR-TL,7);ctx.fillStyle='#2a7f8f';ctx.fillRect(TL,T-1,TR-TL,4);ctx.fillStyle='#f4f1e8';ctx.fillRect(TL,T-1,TR-TL,1.5);ctx.fillRect(W/2-1,T-NET,2,NET);
        ctx.fillStyle='#f4f1e8aa';for(let y=T-NET;y<T;y+=4)ctx.fillRect(W/2-4,y,8,1);
        ctx.font='400 46px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffffff40';ctx.fillText(pts[0],W/4,T-110);ctx.fillText(pts[1],W*3/4,T-110);
        // players with paddles
        for(const p of P){ctx.save();ctx.translate(p.x,FL);A.drawAvatar(ctx,{...p.look,pet:'none'},p.face,0);ctx.restore();
          const a=p.swing>0?(1-p.swing/.25)*2-1:-.6,px=p.x+p.face*14,py=FL-24;ctx.save();ctx.translate(px,py);ctx.rotate(p.face*(a*1.1));ctx.fillStyle='#8a6247';ctx.fillRect(-1.5,-2,3,10);ctx.fillStyle=p.side?'#2b2a5c':'#c8553d';ctx.beginPath();ctx.ellipse(0,-9,6,8,0,0,7);ctx.fill();ctx.restore();
          ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText(p.isMe?me.name:two?'P2':p.name,p.x,FL+16)}
        if(B.live||pause<=0){ctx.fillStyle='#ffffff55';for(const [i,q] of B.tr.entries()){ctx.beginPath();ctx.arc(q.x,q.y,1.5+i*.4,0,7);ctx.fill()}
          ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(B.x,B.x>TL&&B.x<TR?T:FL,4,1.5,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(B.x,B.y,BR,0,7);ctx.fill();ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(B.x-1.5,B.y-1.5,1.6,0,7);ctx.fill()}
        if(!B.live&&pause<=0&&!done){ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';const who=server===0?(two?'Player 1':'You'):(two?'Player 2':R.name);ctx.fillText(server===0||two?who+': press Swing to serve':R.name+' is serving',W/2,T-140)}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.font='400 24px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.1);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=pre>.5?(two?'P1 vs P2':'vs '+R.name):'Ping pong!';ctx.strokeText(s,W/2,vh*.35);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.35)}
      }
    };
  }
});
})();
