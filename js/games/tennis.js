// Beach Tennis: top-down tennis on a beach court. 1 vs 1 or 2 vs 2, a tournament cup against 4 rivals with their own styles,
// smashes, lobs and spin shots, dives, power-up balls (fire, giant, split), and courts (beach, soft sand, wooden pier, windy).
(()=>{
const A=Arcade,W=A.W,G=520,NET=12;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.8,err:34,miss:.14},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.9,err:24,miss:.09},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:1,err:16,miss:.05}];
const TOUR=[{name:'Shelly',style:'Lobber',look:{body:'#f2a5c0',hat:'bandana'},pace:.85,err:26,miss:.1,lob:.45},
  {name:'Rocco',style:'Smasher',look:{body:'#8a5a3a',hat:'cap'},pace:.95,err:22,miss:.08,smash:.95,fast:1.12},
  {name:'Coral',style:'Spinner',look:{body:'#ff7a6a',hat:'beanie'},pace:.95,err:20,miss:.07,spin:.5},
  {name:'Captain Tusk',style:'All-rounder',look:{body:'#5a6a7a',hat:'captain'},pace:1.05,err:14,miss:.045,spin:.2,lob:.12,smash:.7,fast:1.05}];
const COURTS=[{name:'Beach court',b:.65,m:1,sp:1,col:'#2f7fb0',rim:'#3a8fc4'},{name:'Soft sand',b:.56,m:.85,sp:.88,col:'#d9b874',rim:'#c9a864',sand:true},
  {name:'Wooden pier',b:.78,m:1.06,sp:1.15,col:'#a9774a',rim:'#8a5a36',wood:true},{name:'Windy court',b:.65,m:1,sp:1,col:'#3f9a7a',rim:'#4fae8a',wind:true}];
const POWERS={fire:{name:'Fire ball',col:'#ff6a2a'},giant:{name:'Giant ball',col:'#b07aff'},split:{name:'Split ball',col:'#4ad0ff'}};
const CALL=['0','15','30','40'];
A.register({
  id:'tennis',name:'Beach Tennis',tag:'Tennis on the beach: smashes, spin, power-up balls and a tournament cup.',
  blurb:'Hit the ball over the net so it bounces inside the court on the other side. Scoring is like real tennis: 15, 30, 40, game. Smash high balls, lob, or curve a spin shot. Dive for balls that are just out of reach. Try power-up balls, four different courts, and a tournament against four rivals for the cup.',
  how:['Move with the arrow keys or WASD','Swing with Space or M when the ball is near you','Hold Left or Right while you swing to aim','Hold Up (towards the net) for a high lob, Down (away) for a curvy spin shot','Swing at a high ball for a SMASH','Swing when the ball is just out of reach to dive for it','Walk over a power orb: your next shot gets its power'],
  pad:['left','up','down','right','jump'],jumpLabel:'Swing',topdown:true,powers:true,twoP:true,online:'mirror',
  sizes:[['1v1','1 vs 1'],['2v2','2 vs 2']],sizeKey:'tennis',sizeLabel:'How many players?',
  opts:[{key:'tennisMode',label:'Match or cup?',items:['Match','Tournament cup (1 vs 1)']},
        {key:'tennisCourt',label:'Which court?',items:COURTS.map(c=>c.name)},
        {key:'tennisBalls',label:'Balls',items:['Normal balls','Power-up balls']}],
  fmt:s=>s+(s===1?' game':' games'),
  thumb(c,w,h){c.fillStyle='#ecd59c';c.fillRect(0,0,w,h);c.fillStyle='#2f7fb0';c.fillRect(20,8,w-40,h-16);c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeRect(24,12,w-48,h-24);c.beginPath();c.moveTo(w/2,12);c.lineTo(w/2,h-12);c.stroke();
    c.fillStyle='#14303a';c.fillRect(18,h/2-1,w-36,2);c.fillStyle='#ff6a2a';c.beginPath();c.arc(w*.62,h*.35,4,0,7);c.fill();c.fillStyle='#ffd34a';c.fillRect(w*.7,h*.08,14,18);
    c.save();c.translate(w*.35,h*.88);c.scale(.7,.7);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(w*.6,h*.3);c.scale(.6,.6);A.drawAvatar(c,RIVALS[2].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS,{miss:'e'});A.tune(TOUR,{miss:'e'});
    const st=env.stats,two=env.two,dbl=A.boardSize('tennis')===1,vh=env.viewH;
    const tour=A.opt('tennisMode')===1&&!dbl&&!two,C=COURTS[A.opt('tennisCourt')]||COURTS[0],powersOn=A.opt('tennisBalls')===1;
    let GAMES=tour?2:3,tourI=0;
    const CL=34,CR=W-34,CT=86,CB=vh-70,NY=(CT+CB)/2;
    const mk=(name,look,side,col,ctl)=>({name,look,side,col,ctl,x:0,y:0,face:1,swing:0,cd:0,hx:W/2,hy:0,dive:0,power:null,fooled:null,dust:0});
    const P=[];let me,rivals=[];
    if(!dbl){const R=two?{name:'Player 2',look:A.P2LOOK,pace:1,err:0,miss:0}:tour?TOUR[0]:RIVALS[Math.min(2,A.S.stat.tennisWins||0)];
      me=mk(two?'P1':'You',env.look,0,0,'me');const o=mk(R.name,R.look,1,0,two?'p2':'cpu');o.ai=R;P.push(me,o);rivals=two?[]:[o]}
    else{me=mk(two?'P1':'You',env.look,0,-1,'me');const pa=two?mk('P2',A.P2LOOK,0,1,'p2'):mk('Pip',RIVALS[0].look,0,1,'cpu');if(!two)pa.ai={...RIVALS[1],name:'Pip'};
      const o1=mk(RIVALS[1].name,RIVALS[1].look,1,-1,'cpu'),o2=mk(RIVALS[2].name,RIVALS[2].look,1,1,'cpu');o1.ai=RIVALS[1];o2.ai=RIVALS[2];P.push(me,pa,o1,o2);rivals=[o1,o2]}
    me.isMe=true;
    for(const p of P){p.hx=p.col===0?W/2:W/2+p.col*W*.22;p.hy=p.side===0?CB+8:CT-8;p.face=p.side?-1:1}
    const newBall=()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,ax:0,live:false,last:-1,bounces:0,tr:[],fire:false,giant:false,spin:0});
    const B=newBall();let decoy=null,orbs=[],orbT=5,wind=0;
    let pts=[0,0],games=[0,0],server=0,serveWait=99,pre=1.6,pause=0,done=false,rally=0,best=0,parts=[],pops=[],won=[0,0],banner=null,cheer=0;
    const crowd=[...Array(26)].map((_,i)=>({x:8+i*(W-16)/25,row:i%2,c:['#e8602c','#5b7fd1','#7b9e62','#ffc93c','#ff8fb1','#7fd3c6'][i%6],ph:Math.random()*6}));
    const PW=A.makePowers(env,{me,rivals,pos:e=>({x:e.x,y:e.y})});
    const serverOf=s=>P.find(p=>p.side===s&&(s===0?p===me:true));
    function home(){for(const p of P){p.x=p.hx;p.y=p.hy;p.dive=0;p.fooled=null}}
    function newWind(){wind=C.wind?A.rnd(60,115)*(Math.random()<.5?-1:1):0}
    function readyServe(){Object.assign(B,newBall());decoy=null;rally=0;home();newWind();const s=serverOf(server);s.x=W/2+(dbl?s.col*30:0);
      serveWait=s.ctl==='cpu'?A.rnd(.7,1.3):99;placeBall()}
    function placeBall(){const s=serverOf(server);B.x=s.x+(s.side?-12:12);B.y=s.y+(s.side?10:-10);B.z=28+Math.sin(performance.now()/180)*6}
    home();readyServe();
    function say(txt){pops.push({t:0,txt})}
    function call(){const a=pts[0],b=pts[1];if(a>=3&&b>=3)return a===b?'Deuce':(a>b?'Advantage '+(dbl?'your team':two?'P1':'you'):'Advantage '+(two&&!dbl?'P2':'them'));return CALL[Math.min(3,a)]+' - '+CALL[Math.min(3,b)]}
    function point(side,why){if(done)return;pts[side]++;won[side]++;best=Math.max(best,rally);B.live=false;decoy=null;pause=1.3;cheer=1.2;
      A.sfx&&A.sfx(side===0||two?'coin':'hit');
      if(pts[side]>=4&&pts[side]-pts[1-side]>=2){games[side]++;pts=[0,0];server=1-server;say(why+'  Game!');if(games[side]>=GAMES){end();return}}else say(why+'  '+call())}
    function end(){done=true;const win=games[0]>games[1];
      if(two){env.finish({place:0,score:0,big:games[0]+' : '+games[1],title:(dbl?(win?'Team P1':'The CPUs')+' win!':win?'Player 1 wins!':'Player 2 wins!'),lines:[`Longest rally: ${best} hits`],gold:0,delay:1200});return}
      if(tour){const R=TOUR[tourI];
        if(win&&tourI<3){tourI++;const N=TOUR[tourI],o=P[1];Object.assign(o,{name:N.name,look:N.look,ai:N});games=[0,0];pts=[0,0];server=0;done=false;pre=2.4;readyServe();banner={t:2.4,txt:'Round '+(tourI+1)+': '+N.name,sub:N.style+(tourI===3?' · the final!':'')};A.sfx&&A.sfx('level');return}
        env.finish({place:win?1:2,cup:win,score:win?4:tourI,noBest:true,big:win?'🏆 Champion!':'Round '+(tourI+1),title:win?'You won the Tennis Cup!':'Knocked out by '+R.name,
          lines:[win?'You beat all four rivals':'Beat '+tourI+' of 4 rivals',`Court: ${C.name}`,`Longest rally: ${best} hits`],gold:win?160:tourI*25+won[0]*2,delay:1200});return}
      if(win)A.S.stat.tennisWins=(A.S.stat.tennisWins||0)+1;
      env.finish({place:win?1:2,score:games[0],big:games[0]+' : '+games[1],title:win?'Game, set and match!':'Match lost',lines:[dbl?'2 vs 2 with Pip':'Rival: '+P[1].name,`Court: ${C.name}`,`Points won: ${won[0]}`,`Longest rally: ${best} hits`],gold:won[0]*3+(win?50:0),delay:1200})}
    // aim a ball so it lands at (tx,ty) on the other side; kind: lob, spin, smash
    function launch(b,p,tx,ty,kind,speedK){const z0=Math.max(18,b.z);
      let sp=Math.min(430,300+rally*5)*C.sp*(speedK||1)*(kind==='lob'?.6:1)*(kind==='smash'?1.6:1);if(b.fire)sp*=1.45;
      const d=Math.hypot(tx-b.x,ty-b.y);let tf=Math.max(kind==='smash'?.28:.45,d/sp);
      for(let i=0;i<14;i++){const vy=(ty-b.y)/tf,vz=(-z0+.5*G*tf*tf)/tf,tn=(NY-b.y)/vy,zn=z0+vz*tn-.5*G*tn*tn;if(tn<=0||tn>=tf||zn>NET+10)break;tf*=1.1}
      if(kind==='lob')tf=Math.max(tf,1.5);
      b.spin=kind==='spin'?(tx<W/2?-1:1)*-230:0;b.ax=b.spin+wind;const comp=b.spin+wind*.5;
      b.vx=(tx-b.x-.5*comp*tf*tf)/tf;b.vy=(ty-b.y)/tf;b.vz=(-z0+.5*G*tf*tf)/tf;b.z=z0;b.last=p.side;b.bounces=0;b.live=true}
    function strike(p,aim,kind,sloppy){const s=p.side;
      let tx=W/2+aim*(CR-CL)*.34+A.rnd(-25,25),ty=s===0?A.rnd(CT+24,NY-50):A.rnd(NY+50,CB-24);
      if(kind==='smash')ty=s===0?A.rnd(CT+20,CT+70):A.rnd(CB-70,CB-20);
      if(p.ctl==='cpu'){const e=p.ai.err;tx+=A.rnd(-e,e)*1.4;ty+=A.rnd(-e,e)*.6}
      if(sloppy){tx+=A.rnd(-40,40);ty+=A.rnd(-20,20)}
      tx=A.clamp(tx,CL-40,CR+40);
      // power from an orb
      const pw=p.power;p.power=null;B.fire=pw==='fire';B.giant=pw==='giant';decoy=null;
      launch(B,p,tx,ty,kind,p.ai&&p.ai.fast);
      if(pw==='split'){decoy={...newBall(),x:B.x,y:B.y,z:B.z,decoy:true,tr:[]};launch(decoy,p,A.clamp(W-tx+A.rnd(-30,30),CL+10,CR-10),ty+A.rnd(-30,30),kind,p.ai&&p.ai.fast);
        for(const q of P)if(q.side!==s&&q.ctl==='cpu')q.fooled=Math.random()<.5}
      if(pw)say(POWERS[pw].name+'!');
      rally++;p.swing=.25;A.puff(parts,B.x,B.y-B.z*.6,kind==='smash'?14:5,kind==='smash'?'#ffe48a':B.fire?'#ff6a2a':'#fff',kind==='smash'?160:80);A.sfx&&A.sfx(kind==='smash'?'hit':'click');
      if(kind==='smash')pops.push({t:0,txt:'SMASH!',small:true,x:p.x,y:p.y-50});if(kind==='spin'&&p.isMe)pops.push({t:0,txt:'Spin!',small:true,x:p.x,y:p.y-50})}
    const zMax=k=>k==='smash'?100:70;
    const near=p=>B.live&&B.last!==p.side&&B.bounces<2&&(p.side===0?B.y>NY:B.y<NY);
    const reach=(p,big)=>near(p)&&Math.abs(B.x-p.x)<(big?66:40)+(B.giant?8:0)&&Math.abs(B.y-p.y)<(big?54:36)+(B.giant?6:0)&&B.z<(B.z>34&&Math.abs(p.y-NY)<170?100:70);
    function trySwing(p,k){if(p.cd>0||p.frozen>0||p.dive>0)return;p.cd=.3;p.swing=.25;
      const aim=k?(k.right?1:0)-(k.left?1:0):0;
      if(!B.live&&pause<=0&&!done&&serverOf(server)===p&&B.last===-1){strike(p,aim,null);return}
      const towards=k&&(p.side===0?k.up:k.down),away=k&&(p.side===0?k.down:k.up);
      if(reach(p)){const kind=B.z>34&&Math.abs(p.y-NY)<170?'smash':towards?'lob':away?'spin':null;strike(p,aim,kind);return}
      if(reach(p,true)){// dive!
        const dx=B.x-p.x,dy=B.y-p.y,d=Math.hypot(dx,dy)||1;p.x+=dx/d*Math.min(26,d);p.y+=dy/d*Math.min(20,d);p.dive=.55;p.face=dx>0?1:-1;
        A.puff(parts,p.x,p.y,14,C.wood?'#c9a070':'#e9d3a0',120);pops.push({t:0,txt:'Dive!',small:true,x:p.x,y:p.y-46});strike(p,aim,'lob',true)}}
    // where an incoming ball can be hit (null if it is going out)
    function intercept(b){let {x,y,z,vx,vy,vz,ax}=b,bn=b.bounces,since=0;for(let i=0;i<240;i++){const h=1/60;vz-=G*h;vx+=ax*h;x+=vx*h;y+=vy*h;z+=vz*h;
      if(z<=0&&vz<0){z=0;vz=-vz*C.b*(b.giant?1.25:1);vx*=C.m;vy*=C.m;bn++;ax=wind;if(bn===1&&(x<CL||x>CR||y<CT||y>CB||(b.last===0?y>NY:y<NY)))return b.decoy?{x,y}:null;if(bn>=2)return{x,y}}
      if(bn>=1){since+=h;if(since>.22&&z<45)return{x,y}}}return{x,y}}
    function stepBall(b,dt){const n=3;for(let i=0;i<n;i++){const h=dt/n,py=b.y;b.vz-=G*h;b.vx+=b.ax*h;b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h;
        if((py-NY)*(b.y-NY)<=0&&b.z<NET){if(b.decoy)return'gone';b.vx*=-.15;b.vy*=-.15;b.y=py;A.puff(parts,b.x,b.y,6,'#fff',50);point(1-b.last,'Net!');return'end'}
        if(b.z<=0&&b.vz<0){b.z=0;b.vz=-b.vz*C.b*(b.giant?1.25:1);b.vx*=C.m;b.vy*=C.m;b.vx+=b.spin*.15;b.ax=wind;b.bounces++;A.puff(parts,b.x,b.y,b.giant?8:3,'#ffffffaa',30);
          if(b.decoy){A.puff(parts,b.x,b.y,12,'#4ad0ff',90);return'gone'}
          if(b.bounces===1){const side=b.y<NY?1:0,inC=b.x>=CL&&b.x<=CR&&b.y>=CT&&b.y<=CB;if(side===b.last||!inC){point(1-b.last,'Out!');return'end'}}
          else{point(b.last,'Winner!');return'end'}}
        if(b.y<-40||b.y>vh+40||b.x<-40||b.x>W+40){if(b.decoy)return'gone';point(b.bounces>=1?b.last:1-b.last,b.bounces>=1?'Winner!':'Out!');return'end'}}
      b.tr.push({x:b.x,y:b.y-b.z*.6});if(b.tr.length>(b.fire?12:8))b.tr.shift()}
    return{
      netGet(){const fy=y=>(y-CT)/(CB-CT);return A.netPack({P,B,decoy,orbs,pts,games,server,serveWait,pre,pause,rally,best,won,banner,cheer,wind,pops},fy,['ai','look','fooled','ctl','name'])},
      netSet(s){const uy=f=>CT+f*(CB-CT),l0=B.last;const o=A.netUnpack({P,B,decoy:decoy||{},orbs,pts,games,won,banner:banner||{},pops},s,uy);
        decoy=s.decoy?o.decoy:null;orbs=o.orbs;pts=o.pts;games=o.games;won=o.won;banner=s.banner?o.banner:null;pops=o.pops;server=s.server;serveWait=s.serveWait;pre=s.pre;pause=s.pause;rally=s.rally;best=s.best;cheer=s.cheer;wind=s.wind;
        if(B.last!==l0&&B.live)A.sfx&&A.sfx('click')},
      get dbg(){return{P,B,me,get won(){return won},get pts(){return pts},get games(){return games},strike,serverOf,get server(){return server},get tourI(){return tourI},get decoy(){return decoy},get orbs(){return orbs},get done(){return done}}},
      update(dt){parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.4);cheer=Math.max(0,cheer-dt);if(banner&&(banner.t-=dt)<=0)banner=null;
        if(pre>0){pre-=dt;env.pressed();env.pressed2();return}
        if(done){env.pressed();env.pressed2();return}
        PW.update(dt,true);
        if(pause>0){pause-=dt;env.pressed();env.pressed2();if(pause<=0)readyServe();return}
        // power orbs
        if(powersOn){orbT-=dt;if(orbT<=0&&orbs.length<2){orbT=A.rnd(6,10);const ks=Object.keys(POWERS),side=Math.random()<.5?0:1;orbs.push({k:ks[Math.floor(Math.random()*ks.length)],x:A.rnd(CL+30,CR-30),y:side?A.rnd(CT+30,NY-40):A.rnd(NY+40,CB-20),t:0})}
          for(const o of orbs){o.t+=dt;for(const p of P)if(!p.power&&Math.hypot(p.x-o.x,p.y-o.y)<24){p.power=o.k;o.dead=true;pops.push({t:0,txt:(p.isMe?'':p.name+': ')+POWERS[o.k].name,small:true,x:o.x,y:o.y-30,c:POWERS[o.k].col});A.puff(parts,o.x,o.y,12,POWERS[o.k].col,100);if(p.isMe)A.sfx&&A.sfx('coin');break}}
          orbs=orbs.filter(o=>!o.dead&&o.t<14)}
        const k=env.keys,k2=env.keys2,ip=B.live?intercept(B):null,dp=decoy?intercept(decoy):null;
        for(const p of P){p.cd-=dt;p.swing=Math.max(0,p.swing-dt);p.dive=Math.max(0,p.dive-dt);const f=PW.factor(p);let dx=0,dy=0;
          const kk=p.ctl==='me'?k:p.ctl==='p2'?k2:null;
          if(p.dive>0){}
          else if(kk){dx=(kk.right?1:0)-(kk.left?1:0);dy=(kk.down?1:0)-(kk.up?1:0)}
          else if(p.frozen<=0){let tx=p.hx,ty=p.hy;
            if(B.live&&B.last!==p.side&&ip){const team=P.filter(q=>q.side===p.side);const mine=team.sort((a,b)=>Math.hypot(a.x-ip.x,a.y-ip.y)-Math.hypot(b.x-ip.x,b.y-ip.y))[0]===p;
              if(mine){const tgt=p.fooled&&decoy&&dp?dp:ip;tx=tgt.x;ty=tgt.y}}
            else if(!B.live&&pause<=0&&serverOf(server)===p){tx=p.x;ty=p.y}
            else if(powersOn&&!p.power&&orbs.length){const o=orbs.find(o=>(o.y<NY)===(p.side===1)&&Math.hypot(o.x-p.x,o.y-p.y)<150);if(o){tx=o.x;ty=o.y}}
            const ddx=tx-p.x,ddy=ty-p.y,dd=Math.hypot(ddx,ddy);if(dd>5){dx=ddx/dd;dy=ddy/dd}}
          const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}if(Math.abs(dx)>.2)p.face=Math.sign(dx);
          const sp=(p.ctl==='me'?185*st.speed:p.ctl==='p2'?185:185*p.ai.pace)*f*(C.sand?.92:1);
          if(l>.5){p.dust-=dt;if(p.dust<=0){p.dust=.18;parts.push({x:p.x-dx*8,y:p.y,vx:-dx*30,vy:-10,life:.35,c:C.wood?'#c9a07088':'#e9d3a088',r:2.5})}}
          if(!(!B.live&&serverOf(server)===p&&pause<=0)){p.x=A.clamp(p.x+dx*sp*dt,8,W-8);p.y=p.side===0?A.clamp(p.y+dy*sp*dt,NY+18,vh-12):A.clamp(p.y+dy*sp*dt,40,NY-18)}
          else{p.x=A.clamp(p.x+dx*sp*dt,CL+10,CR-10)}}
        if(env.pressed())trySwing(me,k);
        if(two){const p2=P.find(p=>p.ctl==='p2');if(env.pressed2())trySwing(p2,k2)}
        for(const p of P){if(p.ctl!=='cpu'||p.frozen>0||p.cd>0||p.dive>0)continue;
          if(!B.live&&pause<=0&&serverOf(server)===p&&B.last===-1){serveWait-=dt;if(serveWait<=0)strike(p,A.rnd(-1,1),null);continue}
          const ai=p.ai;
          if(reach(p)&&(B.bounces===1||B.z<30&&Math.abs(B.y-NY)<90||B.z>34&&Math.abs(p.y-NY)<170)){p.cd=.4;if(Math.random()<ai.miss+rally*.006){p.swing=.25;p.cd=1;continue}
            const r=Math.random(),high=B.z>34&&Math.abs(p.y-NY)<170;
            const kind=high&&Math.random()<(ai.smash||.35)?'smash':r<(ai.lob||.08)?'lob':r<(ai.lob||.08)+(ai.spin||.1)?'spin':null;strike(p,A.rnd(-1,1),kind)}
          else if(!reach(p)&&reach(p,true)&&B.bounces===1&&B.z<20&&Math.random()<.5){trySwing(p,null)}}
        if(!B.live){if(pause<=0)placeBall();return}
        if(decoy&&stepBall(decoy,dt)==='gone'){decoy=null;for(const q of P)q.fooled=null}
        if(stepBall(B,dt)==='end')return},
      hud(){const a=two&&!dbl?'P1':dbl?'team':'you',b=two&&!dbl?'P2':dbl?'cpus':P[1].name.toLowerCase();return[[a,games[0]+' · '+(pts[0]>=3&&pts[1]>=3?(pts[0]>pts[1]?'AD':'40'):CALL[Math.min(3,pts[0])])],[b,games[1]+' · '+(pts[0]>=3&&pts[1]>=3?(pts[1]>pts[0]?'AD':'40'):CALL[Math.min(3,pts[1])])]]},
      draw(ctx){const tt=performance.now()/1000;
        A.bgFill(ctx,C.wood?'#6b4a36':'#ecd59c',W,vh);if(!C.wood){ctx.fillStyle='#e0c688';for(let i=0;i<70;i++)ctx.fillRect((i*73)%W,(i*137)%vh,3,2)}
        else{ctx.fillStyle='#14303a';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#2a6f8f';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#7a5434';ctx.fillRect(CL-24,0,CR-CL+48,vh);A.tex(ctx,'wood',CL-24,0,CR-CL+48,vh)}
        // crowd behind the far baseline
        ctx.fillStyle='#8a5a36';ctx.fillRect(0,4,W,46);ctx.fillStyle='#6b4a36';ctx.fillRect(0,26,W,3);ctx.fillRect(0,48,W,3);
        for(const c of crowd){const j=cheer>0?Math.abs(Math.sin(tt*14+c.ph))*7:Math.abs(Math.sin(tt*2+c.ph))*1.5,y=(c.row?44:22)-j;ctx.fillStyle=c.c;ctx.beginPath();ctx.roundRect(c.x-6,y-4,12,10,3);ctx.fill();ctx.fillStyle='#f2c9a0';ctx.beginPath();ctx.arc(c.x,y-8,5,0,7);ctx.fill();
          if(cheer>0){ctx.strokeStyle='#f2c9a0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(c.x-5,y-2);ctx.lineTo(c.x-9,y-12);ctx.moveTo(c.x+5,y-2);ctx.lineTo(c.x+9,y-12);ctx.stroke()}}
        // court
        ctx.fillStyle=C.rim;ctx.fillRect(CL-14,CT-14,CR-CL+28,CB-CT+28);ctx.fillStyle=C.col;ctx.fillRect(CL,CT,CR-CL,CB-CT);
        if(C.sand)A.tex(ctx,'sand',CL,CT,CR-CL,CB-CT);if(C.wood){ctx.fillStyle='#0002';for(let x=CL;x<CR;x+=22)ctx.fillRect(x,CT,2,CB-CT)}
        ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(CL,CT,CR-CL,CB-CT);const sy=(CB-CT)*.23;ctx.beginPath();ctx.moveTo(CL,NY-sy);ctx.lineTo(CR,NY-sy);ctx.moveTo(CL,NY+sy);ctx.lineTo(CR,NY+sy);ctx.moveTo(W/2,NY-sy);ctx.lineTo(W/2,NY+sy);ctx.stroke();
        // net
        ctx.fillStyle='#00000030';ctx.fillRect(CL-16,NY,CR-CL+32,6);ctx.strokeStyle='#14303a';ctx.lineWidth=1;for(let x=CL-14;x<CR+14;x+=5){ctx.beginPath();ctx.moveTo(x,NY-10);ctx.lineTo(x,NY);ctx.stroke()}
        ctx.fillStyle='#fff';ctx.fillRect(CL-16,NY-12,CR-CL+32,3);ctx.fillStyle='#6b4a36';ctx.fillRect(CL-20,NY-16,5,18);ctx.fillRect(CR+15,NY-16,5,18);
        // wind flag
        if(C.wind){const fx=CR+17,fy=NY-16;ctx.fillStyle='#fff';ctx.fillRect(fx,fy-30,2,30);const L=Math.abs(wind)/4,dir=Math.sign(wind)||1;ctx.fillStyle='#e8402c';ctx.beginPath();ctx.moveTo(fx+1,fy-30);ctx.lineTo(fx+1+dir*L,fy-26+Math.sin(tt*8)*2);ctx.lineTo(fx+1,fy-22);ctx.fill();
          ctx.strokeStyle='#ffffff55';ctx.lineWidth=1.5;for(let i=0;i<6;i++){const x=((i*83+tt*wind*1.5)%W+W)%W,y=CT+(i*97)%(CB-CT);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dir*18,y);ctx.stroke()}}
        // power orbs
        for(const o of orbs){const P2=POWERS[o.k],b=Math.sin(tt*4+o.x)*3;ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(o.x,o.y+4,9,3,0,0,7);ctx.fill();const g=ctx.createRadialGradient(o.x,o.y-10+b,1,o.x,o.y-10+b,11);g.addColorStop(0,'#fff');g.addColorStop(1,P2.col);ctx.fillStyle=g;ctx.beginPath();ctx.arc(o.x,o.y-10+b,10,0,7);ctx.fill();
          ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(o.k==='fire'?'🔥':o.k==='giant'?'⬤':'✂',o.x,o.y-7+b)}
        const drawP=p=>{ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(p.x,p.y,11,4,0,0,7);ctx.fill();ctx.save();ctx.translate(p.x,p.y);if(p.dive>0){ctx.rotate(p.face*1.2*Math.min(1,p.dive*3));ctx.translate(0,4)}ctx.scale(.9,.9);A.drawAvatar(ctx,p.look,p.face,0,false);ctx.restore();
          const ra=p.swing>0?(1-p.swing/.25)*2.4-1.2:-.6,rx=p.x+p.face*12,ry=p.y-16;ctx.save();ctx.translate(rx,ry);ctx.rotate(ra*p.face);ctx.strokeStyle='#6b4a36';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-10);ctx.stroke();ctx.strokeStyle='#c8553d';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-16,5,7,0,0,7);ctx.stroke();ctx.restore();
          if(p.power){ctx.strokeStyle=POWERS[p.power].col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y-16,18+Math.sin(tt*10)*2,0,7);ctx.stroke()}
          if(!p.isMe){ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#0e2f3acc';ctx.textAlign='center';ctx.fillText(p.name,p.x,p.y-38)}};
        const bdraw=b=>{const r=b.giant?9:4.5;ctx.fillStyle='#00000040';ctx.beginPath();ctx.ellipse(b.x,b.y,r+1-Math.min(3,b.z/30),(r+1)*.45,0,0,7);ctx.fill();
          for(let i=0;i<b.tr.length;i++){const p=b.tr[i];ctx.globalAlpha=(i+1)/b.tr.length*.5;ctx.fillStyle=b.fire?'#ff6a2a':b.spin?'#9be7ff':'#e9ff70';ctx.beginPath();ctx.arc(p.x,p.y,r*(.4+.6*(i+1)/b.tr.length),0,7);ctx.fill()}ctx.globalAlpha=1;
          ctx.fillStyle=b.fire?'#ff8a3a':b.giant?'#c9a0ff':'#e9ff70';ctx.strokeStyle=b.fire?'#c8301c':'#8a9a20';ctx.lineWidth=1;ctx.beginPath();ctx.arc(b.x,b.y-b.z*.6,r,0,7);ctx.fill();ctx.stroke();
          ctx.strokeStyle='#ffffffaa';ctx.beginPath();ctx.arc(b.x,b.y-b.z*.6,r*.6,tt*(b.spin?20:6),tt*(b.spin?20:6)+2);ctx.stroke()};
        const items=P.map(p=>({y:p.y,f:()=>drawP(p)}));items.push({y:B.y,f:()=>bdraw(B)});if(decoy)items.push({y:decoy.y,f:()=>bdraw(decoy)});items.sort((a,b)=>a.y-b.y).forEach(i=>i.f());
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,56);
        // scoreboard
        {const bx=W/2-78,by=6;ctx.fillStyle='#14303add';ctx.beginPath();ctx.roundRect(bx,by,156,24,6);ctx.fill();ctx.strokeStyle='#ffc93c';ctx.lineWidth=1.5;ctx.stroke();ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';
          const a=two&&!dbl?'P1':dbl?'You+Pip':'You',bn=two&&!dbl?'P2':dbl?'CPUs':P[1].name,pt=i=>pts[0]>=3&&pts[1]>=3?(pts[i]>pts[1-i]?'AD':'40'):CALL[Math.min(3,pts[i])];
          ctx.fillStyle='#ffc93c';ctx.fillText(a+' '+games[0]+' ('+pt(0)+')',bx+6,by+16);ctx.textAlign='right';ctx.fillStyle='#fff';ctx.fillText('('+pt(1)+') '+games[1]+' '+bn,bx+150,by+16)}
        if(!B.live&&pause<=0&&!done){const s=serverOf(server);const txt=s.ctl==='me'?(two?'P1':'You')+': press Swing to serve':s.ctl==='p2'?'P2: press Swing to serve':s.name+' serves';ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#0e2f3acc';ctx.fillText(txt,W/2,NY+(server?-40:40)+5)}
        ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.4);if(p.small){ctx.font='400 17px "Lilita One",sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle=p.c||'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*20)}
          else{ctx.font='400 26px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,NY-50-p.t*20);ctx.fillStyle='#ffc93c';ctx.fillText(p.txt,W/2,NY-50-p.t*20)}}ctx.globalAlpha=1;
        if(banner||(tour&&pre>0&&tourI===0)){const bt=banner||{txt:'Round 1: '+TOUR[0].name,sub:TOUR[0].style};ctx.font='400 28px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(bt.txt,W/2,vh*.42);ctx.fillStyle='#ffc93c';ctx.fillText(bt.txt,W/2,vh*.42);
          ctx.font='800 14px Nunito,sans-serif';ctx.lineWidth=4;ctx.strokeText(bt.sub,W/2,vh*.42+24);ctx.fillStyle='#fff';ctx.fillText(bt.sub,W/2,vh*.42+24)}
      }
    };
  }
});
})();
