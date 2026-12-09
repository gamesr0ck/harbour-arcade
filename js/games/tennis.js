// Beach Tennis: top-down tennis on a beach court. Choose 1 vs 1 or 2 vs 2 (you and a CPU partner against two CPUs).
// Real tennis scoring (15, 30, 40, deuce), first to 3 games. Two players can play on one screen.
(()=>{
const A=Arcade,W=A.W,G=520,NET=12,GAMES=3;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.8,err:34,miss:.14},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.9,err:24,miss:.09},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:1,err:16,miss:.05}];
const CALL=['0','15','30','40'];
A.register({
  id:'tennis',name:'Beach Tennis',tag:'Tennis on the beach! Play 1 vs 1, or 2 vs 2 with a CPU partner. First to 3 games.',
  blurb:'Hit the ball over the net so it bounces inside the court on the other side. If it bounces twice before they hit it back, you win the point. Hit it out or into the net and they win it. Scoring is like real tennis: 15, 30, 40, game. First to 3 games wins. Pick 1 vs 1, or 2 vs 2 where a CPU partner plays next to you.',
  how:['Move with the arrow keys or WASD','Swing with Space or M when the ball is near you','Hold Left or Right while you swing to aim. Hold Up for a high lob','Serve by pressing Swing'],
  pad:['left','up','down','right','jump'],jumpLabel:'Swing',topdown:true,powers:true,twoP:true,
  sizes:[['1v1','1 vs 1'],['2v2','2 vs 2']],sizeKey:'tennis',sizeLabel:'How many players?',
  fmt:s=>s+(s===1?' game':' games'),
  thumb(c,w,h){c.fillStyle='#ecd59c';c.fillRect(0,0,w,h);c.fillStyle='#2f7fb0';c.fillRect(20,8,w-40,h-16);c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeRect(24,12,w-48,h-24);c.beginPath();c.moveTo(w/2,12);c.lineTo(w/2,h-12);c.stroke();
    c.fillStyle='#14303a';c.fillRect(18,h/2-1,w-36,2);c.fillStyle='#e9ff70';c.beginPath();c.arc(w*.62,h*.35,3.5,0,7);c.fill();
    c.save();c.translate(w*.35,h*.88);c.scale(.7,.7);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(w*.6,h*.3);c.scale(.6,.6);A.drawAvatar(c,RIVALS[2].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS,{miss:'e'});
    const st=env.stats,two=env.two,dbl=A.boardSize('tennis')===1,vh=env.viewH;
    const CL=34,CR=W-34,CT=86,CB=vh-70,NY=(CT+CB)/2;
    const mk=(name,look,side,col,ctl)=>({name,look,side,col,ctl,x:0,y:0,face:1,swing:0,cd:0,hx:W/2,hy:0});
    const P=[];let me,rivals=[];
    if(!dbl){const R=two?{name:'Player 2',look:A.P2LOOK,pace:1,err:0,miss:0}:RIVALS[Math.min(2,A.S.stat.tennisWins||0)];
      me=mk(two?'P1':'You',env.look,0,0,'me');const o=mk(R.name,R.look,1,0,two?'p2':'cpu');o.ai=R;P.push(me,o);rivals=two?[]:[o]}
    else{me=mk(two?'P1':'You',env.look,0,-1,'me');const pa=two?mk('P2',A.P2LOOK,0,1,'p2'):mk('Pip',RIVALS[0].look,0,1,'cpu');if(!two)pa.ai={...RIVALS[1],name:'Pip'};
      const o1=mk(RIVALS[1].name,RIVALS[1].look,1,-1,'cpu'),o2=mk(RIVALS[2].name,RIVALS[2].look,1,1,'cpu');o1.ai=RIVALS[1];o2.ai=RIVALS[2];P.push(me,pa,o1,o2);rivals=[o1,o2]}
    me.isMe=true;
    for(const p of P){p.hx=p.col===0?W/2:W/2+p.col*W*.22;p.hy=p.side===0?CB+8:CT-8;p.face=p.side?-1:1}
    const B={x:0,y:0,z:0,vx:0,vy:0,vz:0,live:false,last:-1,bounces:0,tr:[]};
    let pts=[0,0],games=[0,0],server=0,serveWait=99,pre=1.6,pause=0,done=false,rally=0,best=0,parts=[],pops=[],won=[0,0];
    const PW=A.makePowers(env,{me,rivals,pos:e=>({x:e.x,y:e.y})});
    const serverOf=s=>P.find(p=>p.side===s&&(s===0?p===me:true));
    function home(){for(const p of P){p.x=p.hx;p.y=p.hy}}
    function readyServe(){B.live=false;B.last=-1;B.bounces=0;B.tr=[];rally=0;home();const s=serverOf(server);s.x=W/2+(dbl?s.col*30:0);
      serveWait=s.ctl==='cpu'?A.rnd(.7,1.3):99;placeBall()}
    function placeBall(){const s=serverOf(server);B.x=s.x+(s.side?-12:12);B.y=s.y+(s.side?10:-10);B.z=28+Math.sin(performance.now()/180)*6}
    home();readyServe();
    function say(txt){pops.push({t:0,txt})}
    function call(){const a=pts[0],b=pts[1];if(a>=3&&b>=3)return a===b?'Deuce':(a>b?'Advantage '+(dbl?'your team':two?'P1':'you'):'Advantage '+(two&&!dbl?'P2':'them'));return CALL[Math.min(3,a)]+' - '+CALL[Math.min(3,b)]}
    function point(side,why){if(done)return;pts[side]++;won[side]++;best=Math.max(best,rally);B.live=false;pause=1.3;
      A.sfx&&A.sfx(side===0||two?'coin':'hit');
      if(pts[side]>=4&&pts[side]-pts[1-side]>=2){games[side]++;pts=[0,0];server=1-server;say(why+'  Game!');if(games[side]>=GAMES){end();return}}else say(why+'  '+call())}
    function end(){done=true;const win=games[0]>games[1];
      if(two){env.finish({place:0,score:0,big:games[0]+' : '+games[1],title:(dbl?(win?'Team P1':'The CPUs')+' win!':win?'Player 1 wins!':'Player 2 wins!'),lines:[`Longest rally: ${best} hits`],gold:0,delay:1200});return}
      if(win)A.S.stat.tennisWins=(A.S.stat.tennisWins||0)+1;
      env.finish({place:win?1:2,score:games[0],big:games[0]+' : '+games[1],title:win?'Game, set and match!':'Match lost',lines:[dbl?'2 vs 2 with Pip':'Rival: '+P[1].name,`Points won: ${won[0]}`,`Longest rally: ${best} hits`],gold:won[0]*3+(win?50:0),delay:1200})}
    // hit the ball so it lands at a spot on the other side
    function strike(p,aim,lob){const s=p.side;let tx=W/2+aim*(CR-CL)*.34+A.rnd(-25,25),ty=s===0?A.rnd(CT+24,NY-50):A.rnd(NY+50,CB-24);
      if(p.ctl==='cpu'){const e=p.ai.err;tx+=A.rnd(-e,e)*1.4;ty+=A.rnd(-e,e)*.6}
      tx=A.clamp(tx,CL-40,CR+40);const z0=Math.max(18,B.z);let sp=Math.min(430,300+rally*5)*(lob?.6:1),d=Math.hypot(tx-B.x,ty-B.y),tf=Math.max(.45,d/sp);
      for(let i=0;i<14;i++){const vy=(ty-B.y)/tf,vz=(-z0+.5*G*tf*tf)/tf,tn=(NY-B.y)/vy,zn=z0+vz*tn-.5*G*tn*tn;if(tn<=0||tn>=tf||zn>NET+10)break;tf*=1.1}
      if(lob)tf=Math.max(tf,1.5);
      B.vx=(tx-B.x)/tf;B.vy=(ty-B.y)/tf;B.vz=(-z0+.5*G*tf*tf)/tf;B.z=z0;B.last=s;B.bounces=0;B.live=true;rally++;p.swing=.25;A.puff(parts,B.x,B.y-B.z*.6,5,'#fff',80);A.sfx&&A.sfx('click')}
    const reach=p=>B.live&&B.last!==p.side&&B.bounces<2&&(p.side===0?B.y>NY:B.y<NY)&&Math.abs(B.x-p.x)<40&&Math.abs(B.y-p.y)<36&&B.z<70;
    function trySwing(p,k){if(p.cd>0||p.frozen>0)return;p.cd=.3;p.swing=.25;
      const aim=k?(k.right?1:0)-(k.left?1:0):0;
      if(!B.live&&pause<=0&&!done&&serverOf(server)===p&&B.last===-1){strike(p,aim,false);return}
      if(reach(p))strike(p,aim,!!(k&&(p.side===0?k.up:k.down)))}
    // where an incoming ball can be hit (null if it is going out)
    function intercept(){let {x,y,z,vx,vy,vz}=B,b=B.bounces,since=0;for(let i=0;i<240;i++){const h=1/60;vz-=G*h;x+=vx*h;y+=vy*h;z+=vz*h;
      if(z<=0&&vz<0){z=0;vz=-vz*.65;b++;if(b===1&&(x<CL||x>CR||y<CT||y>CB||(B.last===0?y>NY:y<NY)))return null;if(b>=2)return{x,y}}
      if(b>=1){since+=h;if(since>.22&&z<45)return{x,y}}}return{x,y}}
    return{
      get dbg(){return{P,B,me,get won(){return won},pts,games,strike,serverOf,get server(){return server}}},
      update(dt){parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.4);
        if(pre>0){pre-=dt;env.pressed();env.pressed2();return}
        if(done){env.pressed();env.pressed2();return}
        PW.update(dt,true);
        if(pause>0){pause-=dt;env.pressed();env.pressed2();if(pause<=0)readyServe();return}
        const k=env.keys,k2=env.keys2,ip=B.live?intercept():null;
        for(const p of P){p.cd-=dt;p.swing=Math.max(0,p.swing-dt);const f=PW.factor(p);let dx=0,dy=0;
          const kk=p.ctl==='me'?k:p.ctl==='p2'?k2:null;
          if(kk){dx=(kk.right?1:0)-(kk.left?1:0);dy=(kk.down?1:0)-(kk.up?1:0)}
          else if(p.frozen<=0){let tx=p.hx,ty=p.hy;
            if(B.live&&B.last!==p.side&&ip){const team=P.filter(q=>q.side===p.side);const mine=team.sort((a,b)=>Math.hypot(a.x-ip.x,a.y-ip.y)-Math.hypot(b.x-ip.x,b.y-ip.y))[0]===p;if(mine){tx=ip.x;ty=ip.y}}
            else if(!B.live&&pause<=0&&serverOf(server)===p){tx=p.x;ty=p.y}
            const ddx=tx-p.x,ddy=ty-p.y,dd=Math.hypot(ddx,ddy);if(dd>5){dx=ddx/dd;dy=ddy/dd}}
          const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}if(Math.abs(dx)>.2)p.face=Math.sign(dx);
          const sp=(p.ctl==='me'?185*st.speed:p.ctl==='p2'?185:185*p.ai.pace)*f;
          if(!(!B.live&&serverOf(server)===p&&pause<=0)){p.x=A.clamp(p.x+dx*sp*dt,8,W-8);p.y=p.side===0?A.clamp(p.y+dy*sp*dt,NY+18,vh-12):A.clamp(p.y+dy*sp*dt,40,NY-18)}
          else{p.x=A.clamp(p.x+dx*sp*dt,CL+10,CR-10)}}
        if(env.pressed())trySwing(me,k);
        if(two){const p2=P.find(p=>p.ctl==='p2');if(env.pressed2())trySwing(p2,k2)}
        for(const p of P){if(p.ctl!=='cpu'||p.frozen>0||p.cd>0)continue;
          if(!B.live&&pause<=0&&serverOf(server)===p&&B.last===-1){serveWait-=dt;if(serveWait<=0)strike(p,A.rnd(-1,1),false);continue}
          if(reach(p)&&(B.bounces===1||B.z<30&&Math.abs(B.y-NY)<90)){p.cd=.4;if(Math.random()<p.ai.miss){p.swing=.25;p.cd=1}else strike(p,A.rnd(-1,1),Math.random()<.08)}}
        if(!B.live){if(pause<=0)placeBall();return}
        const n=3;for(let i=0;i<n;i++){const h=dt/n,py=B.y;B.vz-=G*h;B.x+=B.vx*h;B.y+=B.vy*h;B.z+=B.vz*h;
          if((py-NY)*(B.y-NY)<=0&&B.z<NET){B.vx*=-.15;B.vy*=-.15;B.y=py;A.puff(parts,B.x,B.y,6,'#fff',50);point(1-B.last,'Net!');return}
          if(B.z<=0&&B.vz<0){B.z=0;B.vz=-B.vz*.65;B.bounces++;A.puff(parts,B.x,B.y,3,'#ffffffaa',30);
            if(B.bounces===1){const side=B.y<NY?1:0,inC=B.x>=CL&&B.x<=CR&&B.y>=CT&&B.y<=CB;if(side===B.last||!inC){point(1-B.last,'Out!');return}}
            else{point(B.last,'Winner!');return}}
          if(B.y<-40||B.y>vh+40||B.x<-40||B.x>W+40){point(B.bounces>=1?B.last:1-B.last,B.bounces>=1?'Winner!':'Out!');return}}
        B.tr.push({x:B.x,y:B.y-B.z*.6});if(B.tr.length>6)B.tr.shift()},
      hud(){const a=two&&!dbl?'P1':dbl?'team':'you',b=two&&!dbl?'P2':dbl?'cpus':P[1].name.toLowerCase();return[[a,games[0]+' · '+(pts[0]>=3&&pts[1]>=3?(pts[0]>pts[1]?'AD':'40'):CALL[Math.min(3,pts[0])])],[b,games[1]+' · '+(pts[0]>=3&&pts[1]>=3?(pts[1]>pts[0]?'AD':'40'):CALL[Math.min(3,pts[1])])]]},
      draw(ctx){const tt=performance.now()/1000;
        ctx.fillStyle='#ecd59c';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#e0c688';for(let i=0;i<70;i++)ctx.fillRect((i*73)%W,(i*137)%vh,3,2);
        ctx.fillStyle='#3a8fc4';ctx.fillRect(CL-14,CT-14,CR-CL+28,CB-CT+28);ctx.fillStyle='#2f7fb0';ctx.fillRect(CL,CT,CR-CL,CB-CT);
        ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(CL,CT,CR-CL,CB-CT);const sy=(CB-CT)*.23;ctx.beginPath();ctx.moveTo(CL,NY-sy);ctx.lineTo(CR,NY-sy);ctx.moveTo(CL,NY+sy);ctx.lineTo(CR,NY+sy);ctx.moveTo(W/2,NY-sy);ctx.lineTo(W/2,NY+sy);ctx.stroke();
        // net
        ctx.fillStyle='#00000030';ctx.fillRect(CL-16,NY,CR-CL+32,6);ctx.strokeStyle='#14303a';ctx.lineWidth=1;for(let x=CL-14;x<CR+14;x+=5){ctx.beginPath();ctx.moveTo(x,NY-10);ctx.lineTo(x,NY);ctx.stroke()}
        ctx.fillStyle='#fff';ctx.fillRect(CL-16,NY-12,CR-CL+32,3);ctx.fillStyle='#6b4a36';ctx.fillRect(CL-20,NY-16,5,18);ctx.fillRect(CR+15,NY-16,5,18);
        const drawP=p=>{ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(p.x,p.y,11,4,0,0,7);ctx.fill();ctx.save();ctx.translate(p.x,p.y);ctx.scale(.9,.9);A.drawAvatar(ctx,p.look,p.face,0,false);ctx.restore();
          const ra=p.swing>0?(1-p.swing/.25)*2.4-1.2:-.6,rx=p.x+p.face*12,ry=p.y-16;ctx.save();ctx.translate(rx,ry);ctx.rotate(ra*p.face);ctx.strokeStyle='#6b4a36';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-10);ctx.stroke();ctx.strokeStyle='#c8553d';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-16,5,7,0,0,7);ctx.stroke();ctx.restore();
          if(!p.isMe){ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#0e2f3acc';ctx.textAlign='center';ctx.fillText(p.name,p.x,p.y-38)}};
        const bdraw=()=>{ctx.fillStyle='#00000040';ctx.beginPath();ctx.ellipse(B.x,B.y,5,2.2,0,0,7);ctx.fill();ctx.fillStyle='#e9ff7055';for(const p of B.tr){ctx.beginPath();ctx.arc(p.x,p.y,3,0,7);ctx.fill()}ctx.fillStyle='#e9ff70';ctx.strokeStyle='#8a9a20';ctx.lineWidth=1;ctx.beginPath();ctx.arc(B.x,B.y-B.z*.6,4.5,0,7);ctx.fill();ctx.stroke()};
        const items=P.map(p=>({y:p.y,f:()=>drawP(p)}));items.push({y:B.y,f:bdraw});items.sort((a,b)=>a.y-b.y).forEach(i=>i.f());
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        if(!B.live&&pause<=0&&!done){const s=serverOf(server);const txt=s.ctl==='me'?(two?'P1':'You')+': press Swing to serve':s.ctl==='p2'?'P2: press Swing to serve':s.name+' serves';ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3acc';ctx.fillText(txt,W/2,NY+(server?-40:40)+5)}
        ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.4);ctx.font='400 26px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,NY-50-p.t*20);ctx.fillStyle='#ffc93c';ctx.fillText(p.txt,W/2,NY-50-p.t*20)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
