// Fish Keepaway: grab the big fish and keep it away from three CPUs. You score every second you hold it. Dash into the holder to steal it.
(()=>{
const A=Arcade,W=A.W,TIME=60,BASEACC=900,BASEDASH=340;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.8,aggr:.7},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.86,aggr:.85},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.92,aggr:1}
];
A.register({
  id:'keepaway',name:'Fish Keepaway',tag:'Grab the big fish and keep it away from the CPUs. Dash into whoever has it to steal it!',
  blurb:'A big silver fish lands on the beach. Whoever holds it scores a point every second, but carrying it slows you down a bit. Bump or dash into the holder to knock it loose and steal it. Most points after 60 seconds wins.',
  how:['Move with the arrow keys or WASD','Dash with Space or Shift','Bump or dash into the holder to steal the fish','Power-ups work here: freeze whoever has the fish'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dash',topdown:true,powers:true,twoP:true,online:'mirror',fmt:s=>s+(s===1?' point':' points'),
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);c.fillStyle='#d9bb80';for(let i=0;i<20;i++)c.fillRect((i*37)%w,(i*23)%h,2,2);
    c.save();c.translate(55,70);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.fillStyle='#d8dde2';c.beginPath();c.ellipse(60,34,14,6,0,0,7);c.fill();c.beginPath();c.moveTo(47,34);c.lineTo(40,28);c.lineTo(40,40);c.fill();
    c.save();c.translate(98,60);A.drawAvatar(c,RIVALS[1].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const mk=(name,look,x,y)=>({name,look,x,y,vx:0,vy:0,face:1,cd:0,dashT:0,pts:0,rt:0,grab:0,wob:A.rnd(-1,1)});
    const two=env.two,guest=()=>A.net&&A.net.game==='keepaway'&&A.net.role==='guest';
    const me=mk(two?'Player 1':'You',env.look,W/2,0);me.isMe=true;me.acc=BASEACC*(two?1:st.speed);me.dash=BASEDASH*(two?1:Math.sqrt(st.jump));
    const cpus=RIVALS.map(r=>{const b=mk(r.name,r.look,0,0);b.ai=r;b.acc=BASEACC*r.pace;b.dash=BASEDASH;return b});
    // 2 players: Player 2 takes the first CPU's place
    let p2=null;if(two){p2=mk('Player 2',A.P2LOOK,0,0);p2.isP2=true;p2.frozen=0;p2.acc=BASEACC;p2.dash=BASEDASH;cpus[0]=p2}
    const mine=b=>guest()?b===p2:b===me;
    const all=[me,...cpus];
    let time=TIME,pre=1.6,done=false,parts=[],pops=[],top=0,bot=0,built=0,holder=null,F={x:W/2,y:0,vx:0,vy:0};
    function build(){top=40;bot=env.viewH-20;built=env.viewH;F.x=W/2;F.y=(top+bot)/2;[[W/2,bot-30],[40,top+30],[W-40,top+30],[W/2,top+20]].forEach((p,i)=>{all[i].x=p[0];all[i].y=p[1]})}
    build();
    const PW=A.makePowers(env,{me,rivals:cpus.filter(c=>c.ai),pos:b=>({x:b.x,y:b.y}),cpuWants:()=>holder===me||me.pts>=Math.max(...cpus.map(c=>c.pts))});
    function dash(b,dx,dy){const l=Math.hypot(dx,dy)||1;b.vx+=dx/l*b.dash;b.vy+=dy/l*b.dash;b.cd=1.1;b.dashT=.25;if(Math.abs(dx)>.1)b.face=Math.sign(dx)}
    function drop(b,dx,dy){holder=null;F.x=b.x;F.y=b.y-10;const l=Math.hypot(dx,dy)||1;F.vx=dx/l*220;F.vy=dy/l*220;for(const o of all)o.grab=o===b?1.2:.25;A.puff(parts,b.x,b.y-14,10,'#d8dde2',120)}
    function brain(b,dt){if(b.frozen>0)return[0,0];
      if(holder===b){let fx=0,fy=0;for(const o of all){if(o===b)continue;const dx=b.x-o.x,dy=b.y-o.y,d=Math.hypot(dx,dy)||1;fx+=dx/d/d*100;fy+=dy/d/d*100}
        fx+=(W/2-b.x)*.004;fy+=((top+bot)/2-b.y)*.004;const l=Math.hypot(fx,fy)||1;return[fx/l,fy/l]}
      const t=holder||F;const dx=t.x-b.x+b.wob*10,dy=t.y-b.y,d=Math.hypot(dx,dy)||1;
      if(holder&&b.cd<=0&&d<95&&Math.random()<dt*3*b.ai.aggr)dash(b,dx,dy);
      if(!holder&&b.cd<=0&&d>140&&Math.random()<dt*.8)dash(b,dx,dy);
      return d<6?[0,0]:[dx/d,dy/d]}
    function finish(){done=true;const order=[...all].sort((a,b)=>b.pts-a.pts),place=order.indexOf(me)+1,sc=Math.floor(me.pts);
      if(two){const a=Math.floor(me.pts),b=Math.floor(p2.pts);env.finish({place:0,score:0,big:a+' : '+b,title:a===b?"It's a tie!":a>b?'Player 1 wins!':'Player 2 wins!',
        extra:`<ol class="stand">${order.map((c,i)=>`<li><span>${i+1}. ${c.name}</span><span>${Math.floor(c.pts)}</span></li>`).join('')}</ol>`,gold:0,delay:1100});return}
      env.finish({place,score:sc,big:sc+(sc===1?' point':' points'),title:place===1?'Keepaway king!':['1st','2nd','3rd','4th'][place-1]+' place',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${Math.floor(c.pts)}</span></li>`).join('')}</ol>`,
        gold:sc*2+[40,22,12,4][place-1],delay:1100})}
    let dirX=0,dirY=-1,dirX2=0,dirY2=1;
    return{
      get dbg(){return{me,cpus,F,holder}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.9);
        if(pre>0){if(Math.abs(env.viewH-built)>2)build();pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        time-=dt;PW.update(dt,true);
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy){dirX=ix;dirY=iy}
        if(env.pressed()&&me.cd<=0&&me.frozen<=0)dash(me,dirX,dirY);
        const k2=env.keys2||{},ix2=(k2.right?1:0)-(k2.left?1:0),iy2=(k2.down?1:0)-(k2.up?1:0);if(ix2||iy2){dirX2=ix2;dirY2=iy2}
        if(two&&env.pressed2()&&p2.cd<=0&&p2.frozen<=0)dash(p2,dirX2,dirY2);
        for(const b of all){let [mx,my]=b.isMe?[ix,iy]:b.isP2?[ix2,iy2]:brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b)*(holder===b?.85:1);
          b.vx+=mx*b.acc*f*dt;b.vy+=my*b.acc*f*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx*(f<0?-1:1));b.vx*=Math.exp(-4*dt);b.vy*=Math.exp(-4*dt);b.cd-=dt;b.dashT-=dt;b.grab-=dt;
          b.x=A.clamp(b.x+b.vx*dt,14,W-14);b.y=A.clamp(b.y+b.vy*dt,top+14,bot)}
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=26||d===0)continue;dx/=d;dy/=d;
          const o=(26-d)/2;a.x-=dx*o;a.y-=dy*o;b.x+=dx*o;b.y+=dy*o;const rel=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy;
          if(rel>0){const j2=rel*1.1+50;a.vx-=dx*j2;a.vy-=dy*j2;b.vx+=dx*j2;b.vy+=dy*j2;A.puff(parts,(a.x+b.x)/2,(a.y+b.y)/2,4,'#fff',90)}
          // a dash into the holder knocks the fish loose
          if(holder===b&&b.grab<=0&&(a.dashT>0||Math.random()<.5))drop(b,dx,dy);else if(holder===a&&a.grab<=0&&(b.dashT>0||Math.random()<.5))drop(a,-dx,-dy)}
        if(holder){if(holder.frozen>0&&holder.grab<=0&&Math.random()<dt*.5)drop(holder,A.rnd(-1,1),A.rnd(-1,1));if(holder){holder.pts+=dt;F.x=holder.x;F.y=holder.y-34}}
        else{F.x+=F.vx*dt;F.y+=F.vy*dt;F.vx*=Math.exp(-3*dt);F.vy*=Math.exp(-3*dt);F.x=A.clamp(F.x,14,W-14);F.y=A.clamp(F.y,top+10,bot-10);
          for(const b of all){if(b.grab>0||b.frozen>0)continue;if(Math.hypot(b.x-F.x,b.y-14-F.y)<22+(b.isMe&&!two?st.magnet*.1:0)){holder=b;b.grab=1;pops.push({x:b.x,y:b.y-50,t:0,txt:mine(b)?'Got it!':(b.isMe?'P1':b.isP2?'P2':b.name)+' has it'});break}}}
        if(time<=0){time=0;finish()}
      },
      hud(){return two?[['time',Math.ceil(time)+'s'],['P1',String(Math.floor(me.pts))],['P2',String(Math.floor(p2.pts))]]:[['time',Math.ceil(time)+'s'],['points',String(Math.floor(me.pts))]]},
      // online: y as a fraction of the beach
      netGet(){const fy=y=>(y-top)/(bot-top);return{a:A.netPack(all,fy,['ai','look','name','isMe','isP2']),F:A.netPack(F,fy),h:all.indexOf(holder),time,pre,pops:A.netPack(pops,fy)}},
      netSet(s){if(Math.abs(env.viewH-built)>2)build();const uy=f=>top+f*(bot-top),h0=holder;A.netUnpack(all,s.a,uy);A.netUnpack(F,s.F,uy);holder=s.h>=0?all[s.h]:null;time=s.time;pre=s.pre;pops=A.netUnpack([],s.pops,uy);if(holder!==h0)A.sfx(holder?'coin':'hit')},
      netTick(dt){parts=A.stepParts(parts,dt,300)},
      draw(ctx,vh){
        const tt=performance.now()/1000;A.bgFill(ctx,'#e9cf98',W,vh);ctx.fillStyle='#d9bb80';for(let i=0;i<70;i++)ctx.fillRect((i*71)%W,(i*137)%vh,2,2);
        ctx.fillStyle='#2a8a96';ctx.fillRect(0,0,W,top);ctx.fillStyle='#bfe9ee';for(let x=0;x<W;x+=20)ctx.fillRect(x+Math.sin(tt*2+x)*3,top-4,12,3);
        const order=[...all].sort((a,b)=>a.y-b.y);
        for(const b of order){ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(b.x,b.y+2,14,4,0,0,7);ctx.fill();ctx.save();ctx.translate(b.x,b.y);A.drawAvatar(ctx,b.look,b.face,b.dashT>0?-.15:0,false);ctx.restore();
          ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle=mine(b)?'#ffc93c':'#0e2f3acc';ctx.beginPath();ctx.roundRect(b.x-15,b.y+5,30,13,6);ctx.fill();ctx.fillStyle=mine(b)?'#0e2f3a':'#fff';ctx.fillText(Math.floor(b.pts),b.x,b.y+15)}
        ctx.save();ctx.translate(F.x,F.y+(holder?0:Math.sin(tt*6)*2));const fl=Math.sin(tt*10)*.2;ctx.rotate(holder?fl:0);ctx.fillStyle='#d8dde2';ctx.beginPath();ctx.ellipse(0,0,13,6,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-11,0);ctx.lineTo(-19,-6);ctx.lineTo(-19,6);ctx.fill();
        ctx.fillStyle='#9aa7b4';ctx.fillRect(-6,-2,10,1.5);ctx.fillStyle='#14303a';ctx.fillRect(7,-2,2,2);ctx.restore();
        if(holder){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(holder.x,holder.y,18+Math.sin(tt*6)*2,6,0,0,7);ctx.stroke()}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*24);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*24)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const bt=pre>.5?'Ready...':'Grab it!';ctx.strokeText(bt,W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText(bt,W/2,vh*.4)}
      }
    };
  }
});
})();
