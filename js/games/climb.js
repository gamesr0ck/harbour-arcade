// Clock Climb: the Tide Climb idea with a countdown instead of the tide, containers fixed in place,
// and three CPU climbers racing you. Highest climber when time runs out wins.
(()=>{
const A=Arcade,W=A.W,PX=30,G=1900,TIME=60,BASEJ=650,BASEV=200;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},think:1.4,pace:.7,err:.22},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},think:.95,pace:.8,err:.15},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},think:.55,pace:.88,err:.1}
];
const SKY=[[0,'#ffb07a','#ffe2b0'],[60,'#d9728a','#ffb07a'],[150,'#4a3f86','#c46a8a'],[260,'#15173c','#3a3577']];
function skyAt(m){for(let i=SKY.length-1;i>=0;i--)if(m>=SKY[i][0]){const a=SKY[i],b=SKY[i+1]||a;const t=b===a?0:Math.min(1,(m-a[0])/(b[0]-a[0]));return[A.mix(a[1],b[1],t),A.mix(a[2],b[2],t)]}return[SKY[0][1],SKY[0][2]]}
const stars=Array.from({length:60},()=>[Math.random()*W,Math.random(),Math.random()*1.4+.4]);
const TOWERS=[{name:'Containers',cols:A.CRATES},{name:'Lighthouse',cols:['#f4f1e8','#c8553d','#e9dcc0','#a8432f'],move:.35,narrow:.85},{name:'Ice tower',cols:['#bfe9ee','#9ad0f0','#e6f7fb','#7fc4dc'],ice:true}];
let TW=TOWERS[0];
const col=()=>TW.cols[Math.random()*TW.cols.length|0];

// A tower of fixed containers. The main chain is always reachable with base stats; side ledges add choices.
function level(){
  const ps=[{x:-60,y:0,w:W+120,h:600,ground:true}];
  let cx=W/2,y=0;
  for(let i=0;i<240;i++){
    y-=A.rnd(58,80);const w=Math.round(A.rnd(64,104)*(TW.narrow||1)/4)*4;
    let d=A.rnd(50,130)*(Math.random()<.5?-1:1);if(cx+d<w/2+6||cx+d>W-w/2-6)d=-d;
    cx=A.clamp(cx+d,w/2+6,W-w/2-6);
    const p={x:Math.round(cx-w/2),y:Math.round(y),w,h:20,c:col(),main:true};ps.push(p);
    if(TW.move&&i>2&&Math.random()<TW.move){p.ox=p.x;p.amp=Math.min(46,p.x-6,W-p.w-6-p.x);p.spd=A.rnd(.8,1.5);p.ph=A.rnd(0,6);if(p.amp<12)delete p.ox}
    if(Math.random()<.45){const w2=Math.round(A.rnd(48,80)/4)*4,x2=Math.round(cx<W/2?A.rnd(W-w2-60,W-w2-6):A.rnd(6,60));
      if(x2>p.x+p.w+30||x2+w2<p.x-30)ps.push({x:x2,y:Math.round(y+A.rnd(-22,22)),w:w2,h:20,c:col(),side:true})}
  }
  return ps.sort((a,b)=>b.y-a.y);
}

function climber(name,look,x){return{name,look,x,y:-26,w:22,h:26,vx:0,vy:0,ground:null,coyote:0,buf:0,face:1,sq:0,maxH:0,jv:BASEJ,mv:BASEV,ctl:{left:false,right:false,jump:false,edge:false}}}

A.register({
  id:'climb',name:'Clock Climb',tag:'Race three CPU climbers up the container stack before the clock runs out.',
  blurb:'Race three CPU climbers up a stack of containers. Nothing moves this time, but the clock is ticking. Highest climber when time runs out wins.',
  how:['Move with arrow keys or A and D','Jump with Space, W or Up. Hold for a higher jump','Touch a flag to save a checkpoint: a big fall brings you back to it','Coins are 1 gold each, clocks add 5 seconds. Pick a tower: containers, a lighthouse with moving ledges, or a slippery ice tower'],
  pad:['left','right','jump'],powers:true,fmt:s=>s+' m',
  opts:[{key:'climbTower',label:'Which tower?',items:TOWERS.map(t=>t.name)}],
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#d9728a');g.addColorStop(1,'#ffe2b0');c.fillStyle=g;c.fillRect(0,0,w,h);
    [[10,62,40],[60,46,36],[24,30,30],[70,14,34]].forEach(([x,y,ww],i)=>A.drawCrate(c,{x,y,w:ww,h:12,c:A.CRATES[i+1]}));
    c.fillStyle='#6b4a36';c.fillRect(0,h-8,w,8);
    c.save();c.translate(80,46);A.drawAvatar(c,A.S.look,-1,0,false);c.restore();
    c.save();c.translate(36,30);c.scale(.8,.8);A.drawAvatar(c,RIVALS[2].look,1,0,false);c.restore();
    c.fillStyle='#fdf6e9';c.beginPath();c.arc(w-16,14,10,0,7);c.fill();c.strokeStyle='#0e2f3a';c.lineWidth=2;c.beginPath();c.moveTo(w-16,14);c.lineTo(w-16,8);c.moveTo(w-16,14);c.lineTo(w-11,14);c.stroke()},
  create(env){A.tune(RIVALS);TW=TOWERS[A.opt('climbTower')]||TOWERS[0];
    const plats=level(),st=env.stats;
    // checkpoint flags every 25 m, coins and +5 s clocks
    const flags=[],items=[];let nextF=25*PX;
    for(const p of plats){if(p.ground)continue;if(p.main&&-p.y>=nextF){flags.push({p,mine:false});nextF+=25*PX}
      else if(Math.random()<.33)items.push({p,off:A.rnd(10,p.w-10),kind:Math.random()<.13?'clock':'coin',got:false})}
    let coins=0,clocks=0,tt=0;
    const xs=[40,120,200,280].sort(()=>Math.random()-.5);
    const me=climber('You',env.look,xs[0]);me.jv=BASEJ*Math.sqrt(st.jump);me.mv=BASEV*st.speed;me.isMe=true;me.airMax=st.air;
    const cpus=RIVALS.map((r,i)=>{const c=climber(r.name,r.look,xs[i+1]);c.ai=r;c.mv=BASEV*r.pace;c.wait=0;c.stuck=0;c.slop=0;c.hes=0;return c});
    const all=[...cpus,me];
    const PW=A.makePowers(env,{me,rivals:cpus,pos:c=>({x:c.x+c.w/2,y:c.y+c.h}),cpuWants:()=>me.maxH>=Math.max(...cpus.map(c=>c.maxH))});
    let time=TIME,pre=1.8,done=false,camY=60-env.viewH,parts=[],endT=0;

    function stepC(c,dt){
      const k=c.ctl,dir=(k.right?1:0)-(k.left?1:0);
      if(dir){c.vx+=dir*(c.ground?(TW.ice&&c.isMe?1400:2600):1600)*dt;c.face=dir}
      else{const f=(c.ground?(TW.ice&&c.isMe?320:TW.ice?1200:2400):500)*dt;c.vx=Math.abs(c.vx)<=f?0:c.vx-Math.sign(c.vx)*f}
      const mv=c.mv*(c.slow>0?.5:1)*(c.turbo>0?1.6:1);c.vx=A.clamp(c.vx,-mv,mv);
      if(c.ground)c.coyote=.1;else c.coyote-=dt;
      if(k.edge){c.buf=.13;k.edge=false}c.buf-=dt;
      if(c.buf>0&&c.coyote>0){c.vy=-c.jv;c.buf=0;c.coyote=0;c.ground=null;c.sq=-.25;if(c.isMe)A.puff(parts,c.x+c.w/2,c.y+c.h,4,'#ffffff66',60)}
      else if(c.buf>0&&c.airLeft>0&&!c.ground){c.vy=-c.jv*.85;c.buf=0;c.airLeft--;c.sq=-.2;A.puff(parts,c.x+c.w/2,c.y+c.h,8,'#bfe9ee',90)}
      if(!k.jump&&c.vy<-280)c.vy=-280;
      c.vy=Math.min(c.vy+G*dt,900);
      c.x+=c.vx*dt;if(c.x<0){c.x=0;c.vx=0}if(c.x+c.w>W){c.x=W-c.w;c.vx=0}
      const prevB=c.y+c.h;c.y+=c.vy*dt;c.ground=null;
      if(c.vy>=0){let hit=null;
        for(const p of plats){if(p.y<prevB-1)break;if(c.x+c.w>p.x+2&&c.x<p.x+p.w-2&&prevB<=p.y+.5&&c.y+c.h>=p.y&&(!hit||p.y<hit.y))hit=p}
        if(hit){c.y=hit.y-c.h;if(c.vy>420){c.sq=.3;if(c.isMe)A.puff(parts,c.x+c.w/2,c.y+c.h,5,'#ffffff55',70)}c.vy=0;c.ground=hit;c.airLeft=c.airMax||0}}
      c.sq*=Math.pow(.0001,dt);
      const h=-(c.y+c.h);if(h>c.maxH)c.maxH=h;
      for(const f of flags)if(c.ground===f.p&&(!c.cp||f.p.y<c.cp.y)){c.cp=f.p;if(c.isMe){f.mine=true;A.sfx&&A.sfx('coin');A.puff(parts,f.p.x+8,f.p.y-30,14,'#ffc93c',120)}}
      if(c.cp&&c.vy>0&&c.y+c.h>c.cp.y+4*PX){c.x=c.cp.x+c.cp.w/2-c.w/2;c.y=c.cp.y-c.h;c.vy=0;c.vx=0;A.puff(parts,c.x+c.w/2,c.y+c.h/2,12,'#bfe9ee',100);if(c.isMe)A.sfx&&A.sfx('jump')}
    }

    function pick(c,rand){
      const fy=c.y+c.h,C=c.ground,reach=c.jv*c.jv/(2*G)-16;let best=null,bs=-1e9;
      for(const p of plats){if(p===C||p.ground)continue;const dy=fy-p.y;if(dy<15)continue;if(dy>reach)break;
        const gap=Math.max(p.x-(C.x+C.w),C.x-(p.x+p.w),0);if(gap>70)continue;
        const s=dy-(p.side?45:0)+(rand?A.rnd(0,90):0);if(s>bs){bs=s;best=p}}
      return best;
    }
    function think(c,dt){
      const k=c.ctl;k.left=k.right=false;const mid=c.x+c.w/2;
      if(c.ground){
        k.jump=false;
        if(c.from!==c.ground){c.from=c.ground;c.wait=c.ai.think*A.rnd(.6,1.5);c.tgt=pick(c);c.stuck=0}
        if(c.wait>0){c.wait-=dt;return}
        c.stuck+=dt;if(c.stuck>2.5){c.tgt=pick(c,true);c.stuck=0}
        const T=c.tgt,C=c.ground;
        if(!T){if(mid<W/2)k.right=true;else k.left=true;return}
        const ov=Math.min(C.x+C.w,T.x+T.w)-Math.max(C.x,T.x);let aim,go=false;
        if(C.ground||ov>26){aim=A.clamp(T.x+T.w/2,Math.max(C.x,T.x)+12,Math.min(C.x+C.w,T.x+T.w)-12);go=Math.abs(mid-aim)<7}
        else if(T.x+T.w/2>C.x+C.w/2){aim=C.x+C.w;go=mid>C.x+C.w-14}
        else{aim=C.x;go=mid<C.x+14}
        if(go){k.edge=true;k.jump=true;c.hes=Math.random()<c.ai.err?A.rnd(.15,.35):0}
        else if(aim>mid+2)k.right=true;else if(aim<mid-2)k.left=true;
      }else{
        k.jump=c.vy<0;const T=c.tgt;
        if(c.hes>0){c.hes-=dt;return}
        if(T){if(mid<T.x+14)k.right=true;else if(mid>T.x+T.w-14)k.left=true}
      }
    }

    function finishRace(){
      done=true;const order=[...all].sort((a,b)=>b.maxH-a.maxH),place=order.indexOf(me)+1,m=Math.floor(me.maxH/PX);
      const ord=['1st','2nd','3rd','4th'][place-1];
      env.finish({place,score:m,big:m+' m',title:place===1?'You win!':ord+' place',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${Math.floor(c.maxH/PX)} m</span></li>`).join('')}</ol>`,
        gold:Math.floor(m/2)+[40,25,15,5][place-1]+coins,lines:[TW.name+(coins||clocks?` · ${coins} coins, ${clocks} clocks`:'')],delay:1300});
    }

    return{
      update(dt){
        if(pre>0){pre-=dt;env.pressed()}
        else if(!done){
          time-=dt;const k=env.keys;me.ctl.left=k.left;me.ctl.right=k.right;me.ctl.jump=k.jump;if(env.pressed())me.ctl.edge=true;
          tt+=dt;for(const p of plats)if(p.ox!=null){const nx=Math.round(p.ox+Math.sin(tt*p.spd+p.ph)*p.amp),dx=nx-p.x;p.x=nx;if(dx)for(const c of all)if(c.ground===p)c.x+=dx}
          for(const it of items){if(it.got)continue;const ix=it.p.x+it.off,iy=it.p.y-16;if(Math.abs(me.x+me.w/2-ix)<16&&Math.abs(me.y+me.h/2-iy)<22){it.got=true;if(it.kind==='coin'){coins++;A.puff(parts,ix,iy,5,'#ffe48a',80)}else{clocks++;time+=5;A.puff(parts,ix,iy,12,'#bfe9ee',120);A.sfx&&A.sfx('go')}}}
          PW.update(dt,true);for(const c of cpus)if(c.frozen<=0){think(c,dt);if(c.ink>0){const l=c.ctl.left;c.ctl.left=c.ctl.right;c.ctl.right=l}}for(const c of all)if(c.frozen<=0)stepC(c,dt);
          if(time<=0){time=0;finishRace()}
        }else{endT+=dt;env.pressed()}
        parts=A.stepParts(parts,dt);
        const vh=env.viewH,target=Math.min(me.y-vh*.58,80-vh);camY+=(target-camY)*Math.min(1,dt*6);
      },
      get dbg(){return{me,cpus,plats,flags,items,get coins(){return coins},get time(){return time}}},
      hud(){return[['time',Math.ceil(time)+'s'],['height',Math.floor(me.maxH/PX)+' m']]},
      draw(ctx,vh){
        const mTop=-camY/PX,mBot=-(camY+vh)/PX,top=skyAt(mTop),bot=skyAt(mBot);
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,top[0]);g.addColorStop(1,bot[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        const sa=Math.max(0,Math.min(1,(mTop-110)/120));
        if(sa>0){ctx.fillStyle=`rgba(255,250,230,${sa})`;for(const s of stars){const yy=((s[1]*vh*2-camY*.05)%vh+vh)%vh;ctx.fillRect(s[0],yy,s[2],s[2])}}
        ctx.fillStyle='#fff1c4cc';ctx.beginPath();ctx.arc(250,-camY*.15-140+vh*.2,46,0,7);ctx.fill();
        ctx.save();ctx.translate(0,-camY*.35);const base=vh*.35+40;ctx.fillStyle='#8a4a6a66';
        for(let i=0;i<8;i++){const bh=30+((i*37)%50);ctx.fillRect(i*48-10,base-bh,40,bh+400)}
        ctx.fillStyle='#5a2f5a88';ctx.fillRect(40,base-120,6,140);ctx.fillRect(20,base-124,90,6);ctx.fillRect(280,base-100,6,120);ctx.fillRect(250,base-104,80,6);
        ctx.restore();
        ctx.save();ctx.translate(0,-camY);
        ctx.font='600 11px Nunito,sans-serif';ctx.textAlign='left';
        for(let m=Math.ceil(-(camY+vh)/PX/10)*10;m*PX<-camY+40;m+=10){if(m<=0)continue;const yy=-m*PX;
          ctx.fillStyle='#ffffff30';ctx.fillRect(0,yy,10,1.5);ctx.fillStyle='#ffffff90';ctx.fillText(m+' m',13,yy+4)}
        const best=env.best;if(best>0){const yy=-best*PX;ctx.fillStyle='#ffc93c';for(let i=0;i<W;i+=12)ctx.fillRect(i,yy,7,2);ctx.textAlign='right';ctx.fillText('best '+best+' m',W-6,yy-5)}
        const d=plats[0];ctx.fillStyle='#6b4a36';ctx.fillRect(d.x,0,d.w,d.h);ctx.fillStyle='#8a6247';ctx.fillRect(d.x,0,d.w,6);
        ctx.fillStyle='#4a3326';for(let i=0;i<W;i+=40)ctx.fillRect(i+18,6,6,d.h);
        for(const p of plats){if(p.ground||p.y>camY+vh||p.y+p.h<camY)continue;A.drawCrate(ctx,p);if(TW.ice){ctx.fillStyle='#ffffffaa';ctx.fillRect(p.x+2,p.y,p.w-4,3)}if(p.ox!=null){ctx.fillStyle='#ffc93c';ctx.fillRect(p.x+p.w/2-6,p.y+p.h-4,12,3)}}
        for(const f of flags){const p=f.p;if(p.y>camY+vh+40||p.y<camY-60)continue;ctx.fillStyle='#4a3326';ctx.fillRect(p.x+6,p.y-34,3,34);ctx.fillStyle=f.mine?me.look.body:'#ffffffcc';ctx.beginPath();ctx.moveTo(p.x+9,p.y-34);ctx.lineTo(p.x+28,p.y-28+Math.sin(tt*5)*2);ctx.lineTo(p.x+9,p.y-22);ctx.fill()}
        for(const it of items){if(it.got)continue;const x=it.p.x+it.off,y=it.p.y-16+Math.sin(tt*4+x)*2;if(y>camY+vh||y<camY-20)continue;
          if(it.kind==='coin'){const sx=Math.abs(Math.cos(tt*4+x*.05));ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(x,y,6*sx+1,6,0,0,7);ctx.fill()}
          else{ctx.fillStyle='#fdf6e9';ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.fill();ctx.strokeStyle='#0e2f3a';ctx.lineWidth=1.5;ctx.stroke();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-5);ctx.moveTo(x,y);ctx.lineTo(x+4,y);ctx.stroke();ctx.fillStyle='#2a7f8f';ctx.font='800 8px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('+5',x,y-11)}}
        ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const c of all){ctx.save();ctx.translate(c.x+c.w/2,c.y+c.h);A.drawAvatar(ctx,c.look,c.face,c.sq);ctx.restore();
          if(!c.isMe){ctx.fillStyle='#0e2f3a99';ctx.fillText(c.name,c.x+c.w/2,c.y-16+(['antenna','beanie'].includes(c.look.hat)?-10:c.look.hat==='none'?0:-6))}}
        A.drawParts(ctx,parts);PW.draw(ctx);
        ctx.restore();PW.drawBar(ctx,8,8);
        // rivals off screen
        ctx.font='800 11px Nunito,sans-serif';
        for(const c of cpus){const sy=c.y-camY;if(sy>-20&&sy<vh)continue;const up=sy<=-20,yy=up?14:vh-14,xx=A.clamp(c.x+c.w/2,20,W-20);
          ctx.fillStyle=c.look.body;ctx.beginPath();if(up){ctx.moveTo(xx-7,yy+2);ctx.lineTo(xx+7,yy+2);ctx.lineTo(xx,yy-8)}else{ctx.moveTo(xx-7,yy-2);ctx.lineTo(xx+7,yy-2);ctx.lineTo(xx,yy+8)}ctx.fill();
}
        // standings
        const order=[...all].sort((a,b)=>b.maxH-a.maxH);
        ctx.fillStyle='#0e2f3aa8';ctx.beginPath();ctx.roundRect(W-104,26,96,order.length*16+8,8);ctx.fill();
        order.forEach((c,i)=>{const yy=42+i*16;ctx.fillStyle=c.look.body;ctx.beginPath();ctx.arc(W-94,yy-4,4,0,7);ctx.fill();
          ctx.fillStyle=c.isMe?'#ffc93c':'#fff';ctx.textAlign='left';ctx.fillText((i+1)+'. '+c.name,W-86,yy);ctx.textAlign='right';ctx.fillText(Math.floor(c.maxH/PX)+' m',W-14,yy)});
        // banners
        ctx.textAlign='center';
        const banner=(t,s)=>{ctx.font=`400 ${s}px "Lilita One",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(t,W/2,vh*.38);ctx.fillStyle='#ffc93c';ctx.fillText(t,W/2,vh*.38)};
        if(pre>0)banner(pre>.6?'Ready...':'Go!',48);
        else if(done)banner("Time's up!",44);
        else if(time<10){ctx.font='400 64px "Lilita One",sans-serif';ctx.fillStyle=`rgba(255,255,255,${.25+.25*(time%1)})`;ctx.fillText(Math.ceil(time),W/2,vh*.3)}
      }
    };
  }
});
})();
