// Sinking Docks: the dock planks shake and sink one by one. Hop to safe planks. Last climber standing wins (vs 3 CPUs).
(()=>{
const A=Arcade,W=A.W,COLS=5,ROWS=6,TS=W/COLS,HOP=.55;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.78,think:.5,err:.5},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.86,think:.38,err:.35},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.94,think:.28,err:.22}
];
A.register({
  id:'sinkdock',name:'Sinking Docks',tag:'The planks are sinking! Be the last one standing.',
  blurb:'The dock is made of planks that shake, then sink into the sea. Run to safe planks and hop over the water. Anyone who stands on a sunk plank falls in. The last climber on the dock wins!',
  how:['Move with the arrow keys or WASD','Jump (Space) hops over water','Shaking planks sink soon, so get off them','Power-ups and automatic upgrades work here'],
  pad:['left','right','up','down','jump'],jumpLabel:'Hop',topdown:true,powers:true,online:true,netOpts:['sinkSpeed'],fmt:s=>['','1st','2nd','3rd','4th'][s]||String(s),
  opts:[{key:'sinkSpeed',label:'Sinking',items:['Normal','Fast','Slow']}],
  thumb(c,w,h){c.fillStyle='#2f86b8';c.fillRect(0,0,w,h);const s=w/5;for(let i=0;i<5;i++)for(let j=0;j<3;j++){if((i+j)%3===1)continue;c.fillStyle=(i*j)%4===2?'#b88a5a':'#8a6247';c.fillRect(i*s+2,j*(h/3)+2,s-4,h/3-4)}
    c.save();c.translate(w/2,h*.6);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats,spd=[1,1.5,.7][A.opt('sinkSpeed')];
    const top=()=>Math.max(30,(env.viewH-ROWS*TS)/2);
    const tiles=[];for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++)tiles.push({i,j,s:0,t:0});
    const T=(i,j)=>i<0||j<0||i>=COLS||j>=ROWS?null:tiles[j*COLS+i];
    const tileAt=(x,y)=>T(Math.floor(x/TS),Math.floor((y-top())/TS));
    const mk=(name,look,i,j)=>({name,look,x:(i+.5)*TS,y:0,j,face:1,air:0,out:false,outT:0,mv:150,rt:0,tx:0,ty:0,place:0,sq:0});
    let me=mk('You',env.look,1,1);me.isMe=true;me.mv=150*st.speed;
    const cpus=RIVALS.map((r,k)=>{const b=mk(r.name,r.look,[3,1,3][k],[1,4,4][k]);b.ai=r;b.mv=150*r.pace;return b});
    // Online: the host runs the dock and sends snapshots; the friend takes the place of the first CPU.
    const net=A.net&&A.net.game==='sinkdock'?A.net:null,guest=net&&net.role==='guest';let friend=null,snapT=0,sendT=0,atkN=0,sentAtk=0;
    if(net){friend=cpus[0];friend.ai0=friend.ai;friend.ai=null;friend.mv=150;friend.name=net.friendName;friend.look=net.friendLook||A.P2LOOK;
      if(guest){const h=me;h.isMe=false;h.name=net.friendName;h.look=net.friendLook||A.P2LOOK;h.mv=150;friend.isMe=true;friend.name='You';friend.look=env.look;me=friend;friend=h}}
    const all=[me,...cpus];for(const b of all){b.y=top()+(b.j+.5)*TS;b.tx=b.x;b.ty=b.y}
    let pre=1.4,done=false,t=0,next=1.5,parts=[],pops=[],outs=0,splash=[];
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>b.out?null:{x:b.x,y:b.y},cpuWants:()=>true});
    function sinkSome(){const ok=tiles.filter(q=>q.s===0),keep=t>75?0:2;if(ok.length<=keep)return;const n=1+Math.floor(t/18);for(let k=0;k<n&&ok.length>keep;k++){const q=ok.splice(Math.random()*ok.length|0,1)[0];q.s=1;q.t=1.3/spd}}
    function score(q,b){if(!q||q.s!==0)return-1e9;let s=0;for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=T(q.i+a,q.j+c);s+=n&&n.s===0?3:0}
      const cx=(q.i+.5)*TS,cy=top()+(q.j+.5)*TS;return s-Math.hypot(cx-b.x,cy-b.y)/TS*1.5+(Math.random()-.5)*b.ai.err*4}
    function brain(b,dt){const ctl={dx:0,dy:0,jump:false};if(b.frozen>0)return ctl;b.rt-=dt;
      const here=tileAt(b.x,b.y);
      if(b.rt<=0||(here&&here.s===1&&!b.flee)){b.rt=b.ai.think;let best=null,bs=-1e9;for(const q of tiles){const s=score(q,b);if(s>bs){bs=s;best=q}}if(best){b.tx=(best.i+.5)*TS+A.rnd(-8,8);b.ty=top()+(best.j+.5)*TS+A.rnd(-8,8)}b.flee=here&&here.s===1}
      const dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy);if(d>6){ctl.dx=dx/d;ctl.dy=dy/d}
      const ahead=tileAt(b.x+ctl.dx*TS*.45,b.y+ctl.dy*TS*.45);if(b.air<=0&&ahead&&ahead.s===2&&d>TS*.3)ctl.jump=true;
      return ctl}
    function knockOut(b){b.out=true;b.outT=0;outs++;b.place=all.length-outs+1;A.puff(parts,b.x,b.y,14,'#bfe9ee',140);splash.push({x:b.x,y:b.y,t:0});pops.push({x:b.x,y:b.y-30,t:0,txt:b.isMe?'Splash!':b.name+' fell in!'});A.sfx('splash')}
    function finish(){if(done)return;done=true;if(net&&!guest)net.send({fin:{end:1}});const left=all.filter(b=>!b.out);for(const b of left)b.place=1;const place=me.place||1;
      const order=[...all].sort((a,b)=>a.place-b.place);
      env.finish({place,score:place,big:['','1st','2nd','3rd','4th'][place]+' place',title:place===1?'Last one standing!':'Splash!',
        extra:`<ol class="stand">${order.map(c=>`<li class="${c===me?'me':''}"><span>${c.place}. ${c.name}</span><span>${c.place===1?'stayed dry':'fell in'}</span></li>`).join('')}</ol>`,gold:[0,45,25,12,4][place]+Math.round(t/3),delay:1200})}
    const r1=v=>Math.round(v*10)/10;
    const snap=()=>({t:r1(t),pre:r1(pre),Q:tiles.map(q=>q.s).join(''),P:all.map(b=>[r1(b.x),r1(b.y-top()),b.face,b.air>0?1:0,b.out?1:0,b.place,r1(b.sq)])});
    function guestStep(dt){parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1);splash=splash.filter(s=>(s.t+=dt)<1);
      const k=env.keys;if(env.pressed())atkN++;sendT-=dt;if(sendT<=0||atkN!==sentAtk){sendT=1/30;sentAtk=atkN;net.send({in:{l:k.left?1:0,r:k.right?1:0,u:k.up?1:0,d:k.down?1:0,atk:atkN}})}
      const S0=net.snap;if(S0){net.snap=null;t=S0.t;pre=S0.pre;[...S0.Q].forEach((c,i)=>{const q=tiles[i];if(q){if(q.s===1&&+c===2)A.puff(parts,(q.i+.5)*TS,top()+(q.j+.5)*TS,8,'#bfe9ee',90);q.s=+c}});
        S0.P.forEach((v,i)=>{const b=all[i];if(!b)return;const was=b.out;let air,out;[b.x,b.y,b.face,air,out,b.place,b.sq]=v;b.y+=top();b.air=air?.1:0;b.out=!!out;
          if(b.out&&!was){outs++;A.puff(parts,b.x,b.y,14,'#bfe9ee',140);splash.push({x:b.x,y:b.y,t:0});pops.push({x:b.x,y:b.y-30,t:0,txt:b.isMe?'Splash!':b.name+' fell in!'});A.sfx('splash')}})}
      if(net.fin||net.gone)finish()}
    return{
      get dbg(){return{me,cpus,tiles,tileAt,get t(){return t}}},
      update(dt){if(guest){if(!done)guestStep(dt);return}
        if(net&&!done){snapT-=dt;if(snapT<=0){snapT=1/30;net.send({s:snap()})}if(net.gone&&!friend.ai&&!friend.out){friend.ai=friend.ai0;friend.mv=150*friend.ai.pace}}
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1);splash=splash.filter(s=>(s.t+=dt)<1);
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        t+=dt;PW.update(dt,true);
        next-=dt;if(next<=0){next=Math.max(.9,2.6-t/25)/spd;sinkSome()}
        for(const q of tiles){if(q.s===1&&(q.t-=dt)<=0){q.s=2;q.t=9/spd;A.puff(parts,(q.i+.5)*TS,top()+(q.j+.5)*TS,8,'#bfe9ee',90)}
          else if(q.s===2&&(q.t-=dt)<=0&&t<60){q.s=0}}
        const k=env.keys,edge=env.pressed();
        for(const b of all){if(b.out){b.outT+=dt;continue}b.sq*=Math.pow(.001,dt);
          let ctl;if(b.isMe)ctl={dx:(k.right?1:0)-(k.left?1:0),dy:(k.down?1:0)-(k.up?1:0),jump:edge};
          else if(b===friend&&!b.ai){const I=net.in||{};ctl={dx:(I.r?1:0)-(I.l?1:0),dy:(I.d?1:0)-(I.u?1:0),jump:net.atk>0};net.atk=0}else ctl=brain(b,dt);
          const f=PW.factor(b),n=Math.hypot(ctl.dx,ctl.dy)||1,v=b.mv*f*(b.air>0?1.25:1);
          b.x=A.clamp(b.x+ctl.dx/n*v*dt,8,W-8);b.y=A.clamp(b.y+ctl.dy/n*v*dt,top()+6,top()+ROWS*TS-6);if(ctl.dx)b.face=Math.sign(ctl.dx*(f<0?-1:1));
          if(ctl.jump&&b.air<=0&&b.frozen<=0){b.air=HOP;b.sq=-.2}
          if(b.air>0){b.air-=dt;if(b.air<=0)b.sq=.2}
          else{const q=tileAt(b.x,b.y);if(!q||q.s===2){if(!(b.isMe&&me.ghost>0))knockOut(b)}}}
        const left=all.filter(b=>!b.out);if((me.out&&(!friend||friend.out||friend.ai))||left.length<=1)finish()},
      hud(){return[['left',String(all.filter(b=>!b.out).length)],['time',Math.floor(t)+'s']]},
      draw(ctx,vh){const tt=performance.now()/1000;
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#2f86b8');g.addColorStop(1,'#1d5f8a');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.strokeStyle='#ffffff22';ctx.lineWidth=2;for(let y=10;y<vh;y+=26){ctx.beginPath();for(let x=0;x<=W;x+=12)ctx.lineTo(x,y+Math.sin(x*.05+tt*2+y)*3);ctx.stroke()}
        for(const q of tiles){const x=q.i*TS,y=top()+q.j*TS;if(q.s===2){ctx.fillStyle='#ffffff18';ctx.beginPath();ctx.roundRect(x+6,y+6,TS-12,TS-12,8);ctx.fill();continue}
          const sh=q.s===1?Math.sin(tt*40)*2.5:0,sink=q.s===1?(1-q.t*spd/1.3)*6:0;ctx.save();ctx.translate(sh,sink);
          ctx.fillStyle='#00000033';ctx.fillRect(x+4,y+8,TS-6,TS-6);ctx.fillStyle=q.s===1?'#c28a5a':'#8a6247';ctx.beginPath();ctx.roundRect(x+3,y+3,TS-6,TS-6,6);ctx.fill();
          ctx.strokeStyle='#6b4a36';ctx.lineWidth=1.5;for(let k=1;k<3;k++){ctx.beginPath();ctx.moveTo(x+5,y+k*TS/3);ctx.lineTo(x+TS-5,y+k*TS/3);ctx.stroke()}
          ctx.fillStyle='#4a3424';for(const [a,c] of [[8,8],[TS-8,8],[8,TS-8],[TS-8,TS-8]]){ctx.beginPath();ctx.arc(x+a,y+c,1.6,0,7);ctx.fill()}
          if(q.s===1){ctx.fillStyle='#ffe48a';ctx.font='400 20px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('!',x+TS/2,y+TS/2+7)}ctx.restore()}
        for(const s of splash){ctx.strokeStyle=`rgba(255,255,255,${1-s.t})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(s.x,s.y,10+s.t*30,0,7);ctx.stroke()}
        ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const b of [...all].sort((a,c)=>a.y-c.y)){if(b.out)continue;const lift=b.air>0?Math.sin((1-b.air/HOP)*Math.PI)*16:0;
          ctx.fillStyle='#00000033';ctx.beginPath();ctx.ellipse(b.x,b.y+2,10-lift*.2,4,0,0,7);ctx.fill();
          ctx.save();ctx.translate(b.x,b.y-lift);A.drawAvatar(ctx,b.look,b.face,b.sq);ctx.restore();
          ctx.fillStyle=b.isMe?'#ffc93c':'#fff';ctx.lineWidth=3;ctx.strokeStyle='#0e2f3a';ctx.strokeText(b.isMe?'You':b.name,b.x,b.y-40-lift);ctx.fillText(b.isMe?'You':b.name,b.x,b.y-40-lift)}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const bt=pre>.5?'Ready...':'Stay dry!';ctx.strokeText(bt,W/2,vh*.18);ctx.fillStyle='#ffc93c';ctx.fillText(bt,W/2,vh*.18)}}
    }}
});
})();
