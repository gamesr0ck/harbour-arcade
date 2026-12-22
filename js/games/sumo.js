// Crab Sumo: one on one sumo in a sandy ring. Shove the CPU crab out of the ring. First to 3 rounds wins.
(()=>{
const A=Arcade,W=A.W,WIN=3,RAD=130;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.72,aggr:.6,mass:1},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.82,aggr:.8,mass:1.1},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.92,aggr:1,mass:1.2}];
A.register({
  id:'sumo',name:'Crab Sumo',tag:'Shove the CPU out of the sandy ring. First to win 3 rounds is the champion!',
  blurb:'One on one sumo in a ring of rope. Push and dash into your rival to shove them over the edge, and don’t get pushed out yourself. First to win 3 rounds wins, and each win brings a tougher, heavier rival.',
  how:['Move with the arrow keys or WASD','Dash (Space or Shift) to shove hard','Stay inside the rope ring','Power-ups work here: a frozen rival can’t push back'],
  pad:['left','up','down','right','jump'],jumpLabel:'Shove',topdown:true,powers:true,twoP:true,online:'mirror',fmt:s=>s+(s===1?' round':' rounds'),
  thumb(c,w,h){c.fillStyle='#2a8a96';c.fillRect(0,0,w,h);c.fillStyle='#e9cf98';c.beginPath();c.ellipse(w/2,h/2+4,52,38,0,0,7);c.fill();c.strokeStyle='#c8553d';c.lineWidth=3;c.stroke();
    c.save();c.translate(44,h/2+16);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(78,h/2+16);A.drawAvatar(c,RIVALS[2].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats,two=env.two,R=two?{name:'Player 2',look:A.P2LOOK,pace:1,aggr:0,mass:1}:RIVALS[Math.min(2,A.S.stat.sumoWins||0)],cx=W/2;let cy=0;
    const mk=(name,look)=>({name,look,x:0,y:0,vx:0,vy:0,face:1,cd:0,dashT:0,mass:1,out:false});
    const me=mk(two?'P1':'You',env.look);me.isMe=true;me.acc=900*st.speed;me.dash=380*Math.sqrt(st.jump);
    const cpu=mk(R.name,R.look);cpu.ai=R;cpu.acc=900*R.pace;cpu.dash=380*(two?Math.sqrt(st.jump):1);cpu.mass=R.mass;
    let wins=[0,0],pre=1.6,done=false,between=0,parts=[],pops=[],fall=null,round=0;
    function reset(){cy=env.viewH/2+16;me.x=cx-60;me.y=cy;cpu.x=cx+60;cpu.y=cy;for(const b of [me,cpu]){b.vx=b.vy=0;b.cd=.5;b.dashT=0}me.face=1;cpu.face=-1;fall=null;round++;pre=1.2}
    reset();
    const PW=A.makePowers(env,{me,rivals:[cpu],pos:b=>({x:b.x,y:b.y}),cpuWants:()=>wins[0]>=wins[1]});
    function dash(b,dx,dy){const l=Math.hypot(dx,dy)||1;b.vx+=dx/l*b.dash;b.vy+=dy/l*b.dash;b.cd=1;b.dashT=.25;if(Math.abs(dx)>.1)b.face=Math.sign(dx)}
    function brain(b,dt){if(b.frozen>0)return[0,0];const dx=me.x-b.x,dy=me.y-b.y,d=Math.hypot(dx,dy)||1;
      // stay between the player and the centre, push toward the edge
      const ox=b.x-cx,oy=(b.y-cy)*1.3,od=Math.hypot(ox,oy);let mx=dx/d,my=dy/d;if(od>RAD*.7){mx=mx*.4-ox/od*.8;my=my*.4-oy/od*.8}
      if(b.cd<=0&&d<90&&Math.random()<dt*2.2*b.ai.aggr)dash(b,dx,dy);return[mx,my]}
    function lose(side){wins[side===0?1:0]++;fall={who:side===0?me:cpu,t:0};pops.push({x:W/2,y:cy-RAD-10,t:0,txt:two?(side===0?'Player 2 wins the round':'Player 1 wins the round'):side===0?R.name+' wins the round':'You win the round!'});
      if(wins[0]>=WIN||wins[1]>=WIN){done=true;const won=wins[0]>wins[1];if(two){env.finish({place:0,score:0,big:wins[0]+' : '+wins[1],title:won?'Player 1 wins!':'Player 2 wins!',lines:['Sumo on one screen'],gold:0,delay:1300});return}if(won)A.S.stat.sumoWins=(A.S.stat.sumoWins||0)+1;
        env.finish({place:won?1:2,score:wins[0],big:wins[0]+' : '+wins[1],title:won?'Sumo champion!':R.name+' wins',lines:['Rival: '+R.name],gold:wins[0]*12+(won?40:0),delay:1300})}
      else between=1.6}
    let dirX=1,dirY=0,dirX2=-1,dirY2=0;
    return{
      get dbg(){return{me,cpu,wins,cx,cy:()=>cy}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.3);if(fall)fall.t+=dt;if(done)return;
        if(between>0){between-=dt;if(between<=0)reset();return}
        if(pre>0){pre-=dt;env.pressed();return}
        PW.update(dt,true);
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy){dirX=ix;dirY=iy}
        if(env.pressed()&&me.cd<=0&&me.frozen<=0)dash(me,dirX,dirY);
        const k2=env.keys2,ix2=(k2.right?1:0)-(k2.left?1:0),iy2=(k2.down?1:0)-(k2.up?1:0);if(ix2||iy2){dirX2=ix2;dirY2=iy2}
        if(two&&env.pressed2()&&cpu.cd<=0&&cpu.frozen<=0)dash(cpu,dirX2,dirY2);
        for(const b of [me,cpu]){let [mx,my]=b.isMe?[ix,iy]:two?[ix2,iy2]:brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b);
          b.vx+=mx*b.acc*f*dt;b.vy+=my*b.acc*f*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx*(f<0?-1:1));b.vx*=Math.exp(-3.5*dt);b.vy*=Math.exp(-3.5*dt);b.cd-=dt;b.dashT-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt}
        let dx=cpu.x-me.x,dy=cpu.y-me.y,d=Math.hypot(dx,dy);if(d<30&&d>0){dx/=d;dy/=d;const o=(30-d)/2;me.x-=dx*o;me.y-=dy*o;cpu.x+=dx*o;cpu.y+=dy*o;const rel=(me.vx-cpu.vx)*dx+(me.vy-cpu.vy)*dy;
          if(rel>0){const pm=me.dashT>0?1.7:1,pc=cpu.dashT>0?1.7:1,fm=cpu.frozen>0?1.4:1,j=rel*1.1+40;me.vx-=dx*j*pc/me.mass;me.vy-=dy*j*pc/me.mass;cpu.vx+=dx*j*pm*fm/cpu.mass;cpu.vy+=dy*j*pm*fm/cpu.mass;A.puff(parts,(me.x+cpu.x)/2,(me.y+cpu.y)/2,6,'#e9cf98',110)}}
        for(const [i,b] of [[0,me],[1,cpu]]){if(Math.hypot(b.x-cx,(b.y-cy)*1.3)>RAD){A.puff(parts,b.x,b.y,18,'#bfe9ee',160);lose(i);return}}
      },
      // online: y is sent from the ring centre
      netGet(){const fy=y=>y-cy;return{m:A.netPack(me,fy,['ai','look','name','isMe','ctrl']),c:A.netPack(cpu,fy,['ai','look','name','isMe','ctrl']),wins,pre,between,round,pops:A.netPack(pops,fy),fall:fall?[fall.who===me?0:1,fall.t]:null}},
      netSet(s){const uy=v=>v+cy,w0=wins[0]+wins[1];A.netUnpack(me,s.m,uy);A.netUnpack(cpu,s.c,uy);wins=s.wins;pre=s.pre;between=s.between;round=s.round;pops=A.netUnpack([],s.pops,uy);
        fall=s.fall?{who:s.fall[0]?cpu:me,t:s.fall[1]}:null;if(wins[0]+wins[1]>w0){A.puff(parts,fall?fall.who.x:W/2,fall?fall.who.y:cy,18,'#bfe9ee',160);A.sfx('splash')}},
      netTick(dt){parts=A.stepParts(parts,dt,300)},
      hud(){return two?[['P1',String(wins[0])],['P2',String(wins[1])]]:[['you',String(wins[0])],[R.name.toLowerCase(),String(wins[1])]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;A.bgFill(ctx,'#2a8a96',W,vh);ctx.strokeStyle='#ffffff18';ctx.lineWidth=2;for(let y=20;y<vh;y+=26){ctx.beginPath();for(let x=0;x<=W;x+=10)ctx.lineTo(x,y+Math.sin(x*.05+tt*2+y)*3);ctx.stroke()}
        ctx.fillStyle='#d9bb80';ctx.beginPath();ctx.ellipse(cx,cy+8,RAD+16,(RAD+16)/1.3,0,0,7);ctx.fill();ctx.fillStyle='#e9cf98';ctx.beginPath();ctx.ellipse(cx,cy,RAD+8,(RAD+8)/1.3,0,0,7);ctx.fill();
        ctx.strokeStyle='#c8553d';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(cx,cy,RAD,RAD/1.3,0,0,7);ctx.stroke();ctx.strokeStyle='#ffffff40';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-20,cy-10);ctx.lineTo(cx-20,cy+10);ctx.moveTo(cx+20,cy-10);ctx.lineTo(cx+20,cy+10);ctx.stroke();
        for(const b of [me,cpu].sort((p,q)=>p.y-q.y)){let sy=0,al=1;if(fall&&fall.who===b){sy=fall.t*60;al=Math.max(0,1-fall.t)}ctx.globalAlpha=al;ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(b.x,b.y+2,16,5,0,0,7);ctx.fill();
          ctx.save();ctx.translate(b.x,b.y+sy);A.drawAvatar(ctx,b.look,b.face,b.dashT>0?-.2:0,false);ctx.restore();ctx.globalAlpha=1;
          ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle=b.isMe?'#ffc93c':'#0e2f3acc';ctx.beginPath();ctx.roundRect(b.x-17,b.y+6,34,13,6);ctx.fill();ctx.fillStyle=b.isMe?'#0e2f3a':'#fff';ctx.fillText(b.isMe?me.name:two?'P2':b.name,b.x,b.y+16)}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.min(1,1.3-p.t);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*16);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*16)}ctx.globalAlpha=1;
        if(pre>0&&!done){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const bt=pre>.5?'Round '+round:'Shove!';ctx.strokeText(bt,W/2,cy-RAD/1.3-24);ctx.fillStyle='#ffc93c';ctx.fillText(bt,W/2,cy-RAD/1.3-24)}
      }
    };
  }
});
})();
