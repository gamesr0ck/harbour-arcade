// Treasure Hunt: one chest at a time pops up on the beach. Race three CPUs to grab it. Most chests in 60 seconds wins.
(()=>{
const A=Arcade,W=A.W,TIME=60,BASEACC=900;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.74,think:.35},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.8,think:.25},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.88,think:.18}
];
A.register({
  id:'hunt',name:'Treasure Hunt',tag:'A chest pops up somewhere on the beach. Race the CPUs to grab it first!',
  blurb:'One treasure chest at a time appears on the beach. The first to reach it scores. Big gold chests are worth 3. Most points after 60 seconds wins. A map shows where the next chest is about to pop up.',
  how:['Move with arrow keys or WASD','Dash with Space or Shift','A sparkle shows where the next chest will appear','Power-ups and automatic upgrades work here'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dash',topdown:true,powers:true,fmt:s=>s+' pts',
  thumb(c,w,h){c.fillStyle='#e9cf98';c.fillRect(0,0,w,h);c.fillStyle='#2a8a96';c.fillRect(0,0,w,14);c.fillStyle='#8a6247';c.fillRect(70,40,20,14);c.fillStyle='#6b4a36';c.fillRect(70,36,20,6);c.fillStyle='#ffc93c';c.fillRect(70,44,20,2);
    c.save();c.translate(40,70);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(100,70);A.drawAvatar(c,RIVALS[0].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const mk=(name,look,x,y)=>({name,look,x,y,vx:0,vy:0,face:1,cd:0,dashT:0,pts:0,acc:0,dash:300});
    const me=mk('You',env.look,W/2,0);me.isMe=true;me.acc=BASEACC*st.speed;me.dash=320*Math.sqrt(st.jump);
    const cpus=RIVALS.map(r=>{const b=mk(r.name,r.look,0,0);b.ai=r;b.acc=BASEACC*r.pace;b.rt=0;return b});
    const all=[me,...cpus];
    let time=TIME,pre=1.6,done=false,parts=[],pops=[],chest=null,next=null,top=0,bot=0,built=0;
    function build(){top=50;bot=env.viewH-20;built=env.viewH;[[W/2,bot-30],[40,top+40],[W/2,top+30],[W-40,top+40]].forEach((p,i)=>{all[i].x=p[0];all[i].y=p[1]});spawn(true)}
    function spawn(now){const c={x:A.rnd(30,W-30),y:A.rnd(top+30,bot-20),big:Math.random()<.2,t:0};if(now){chest=c;next=null}else{chest=null;next=c;next.wait=.9}}
    build();
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x,y:b.y}),cpuWants:()=>me.pts>=Math.max(...cpus.map(c=>c.pts))});
    function dash(b,dx,dy){const l=Math.hypot(dx,dy)||1;b.vx+=dx/l*b.dash;b.vy+=dy/l*b.dash;b.cd=1.2;b.dashT=.22;if(Math.abs(dx)>.1)b.face=Math.sign(dx)}
    function brain(b,dt){if(b.frozen>0)return[0,0];const T=chest||next;if(!T)return[0,0];
      b.rt-=dt;if(b.rt<=0){b.rt=b.ai.think;b.tx=T.x+A.rnd(-10,10);b.ty=T.y+A.rnd(-6,6)}
      const dx=(b.tx??T.x)-b.x,dy=(b.ty??T.y)-b.y,d=Math.hypot(dx,dy)||1;if(b.cd<=0&&d>90&&chest&&Math.random()<dt*1.2)dash(b,dx,dy);return d<6?[0,0]:[dx/d,dy/d]}
    function finish(){done=true;const order=[...all].sort((a,b)=>b.pts-a.pts),place=order.indexOf(me)+1;
      env.finish({place,score:me.pts,big:me.pts+' pts',title:place===1?'Treasure king!':['1st','2nd','3rd','4th'][place-1]+' place',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.pts} pts</span></li>`).join('')}</ol>`,gold:me.pts*3+[35,20,10,3][place-1],delay:1100})}
    let dirX=0,dirY=-1;
    return{
      get dbg(){return{me,cpus,chest,next}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.9);
        if(pre>0){if(Math.abs(env.viewH-built)>2)build();pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        time-=dt;PW.update(dt,true);
        if(next){next.wait-=dt;if(next.wait<=0){chest=next;next=null}}
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy){dirX=ix;dirY=iy}
        if(env.pressed()&&me.cd<=0&&me.frozen<=0)dash(me,dirX,dirY);
        for(const b of all){let [mx,my]=b.isMe?[ix,iy]:brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b);
          b.vx+=mx*b.acc*f*dt;b.vy+=my*b.acc*f*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx*(f<0?-1:1));b.vx*=Math.exp(-4.5*dt);b.vy*=Math.exp(-4.5*dt);b.cd-=dt;b.dashT-=dt;
          b.x=A.clamp(b.x+b.vx*dt,12,W-12);b.y=A.clamp(b.y+b.vy*dt,top+12,bot)}
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>0&&d<22){const o=(22-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o}}
        if(chest){chest.t+=dt;for(const b of all)if(b.frozen<=0&&Math.hypot(b.x-chest.x,b.y-chest.y)<18+(b.isMe?st.magnet*.15:0)){const v=chest.big?3:1;b.pts+=v;A.puff(parts,chest.x,chest.y,18,'#ffc93c',160);pops.push({x:chest.x,y:chest.y-20,t:0,txt:(b.isMe?'+':b.name+' +')+v});spawn(false);break}}
        if(time<=0){time=0;finish()}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['points',String(me.pts)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;A.bgFill(ctx,'#2a8a96',W,vh);ctx.fillStyle='#e9cf98';ctx.fillRect(0,top-10,W,vh);A.tex(ctx,'sand',0,top-10,W,vh);
        ctx.strokeStyle='#bfe9ee';ctx.lineWidth=3;ctx.beginPath();for(let x=0;x<=W;x+=10)ctx.lineTo(x,top-10+Math.sin(x*.05+tt*2)*3);ctx.stroke();
        ctx.fillStyle='#e0c28866';for(let i=0;i<40;i++)ctx.fillRect((i*71)%W,top+(i*53)%(bot-top),3,2);
        if(next){ctx.strokeStyle='#c8553d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(next.x-7,next.y-7);ctx.lineTo(next.x+7,next.y+7);ctx.moveTo(next.x+7,next.y-7);ctx.lineTo(next.x-7,next.y+7);ctx.stroke()}
        if(chest){const c=chest,s=c.big?1.3:1,y=c.y-Math.max(0,.3-c.t)*60;ctx.save();ctx.translate(c.x,y);ctx.scale(s,s);ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(0,8,13,4,0,0,7);ctx.fill();
          ctx.fillStyle=c.big?'#d9b23c':'#8a6247';ctx.fillRect(-11,-6,22,13);ctx.fillStyle=c.big?'#a8821f':'#6b4a36';ctx.fillRect(-11,-10,22,5);ctx.fillStyle='#ffc93c';ctx.fillRect(-11,-3,22,2.5);ctx.fillRect(-2,-5,4,5);
          if(Math.sin(tt*6)>.6){ctx.fillStyle='#fff';ctx.fillRect(6,-14,2,6);ctx.fillRect(4,-12,6,2)}ctx.restore()}
        ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const b of [...all].sort((p,q)=>p.y-q.y)){ctx.save();ctx.translate(b.x,b.y);if(b.dashT>0){ctx.fillStyle='#ffffff50';ctx.beginPath();ctx.ellipse(0,0,16,6,0,0,7);ctx.fill()}A.drawAvatar(ctx,b.look,b.face,0);ctx.restore();
          ctx.fillStyle=b.isMe?'#ffc93c':'#0e2f3acc';ctx.beginPath();ctx.roundRect(b.x-16,b.y+4,32,13,6);ctx.fill();ctx.fillStyle=b.isMe?'#0e2f3a':'#fff';ctx.fillText(b.pts,b.x,b.y+14)}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const bt=pre>.5?'Ready...':'Dig in!';ctx.strokeText(bt,W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText(bt,W/2,vh*.4)}
      }
    };
  }
});
})();
