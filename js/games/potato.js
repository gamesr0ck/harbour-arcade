// Hot Potato: a fizzing pufferfish bomb gets passed by touch. Whoever holds it when it pops is out. Last one standing wins.
(()=>{
const A=Arcade,W=A.W,BASEACC=900;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.8},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.87},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.94}
];
function puffer(ctx,x,y,s,fuse){ctx.save();ctx.translate(x,y);ctx.scale(s,s);const k=1+Math.max(0,1-fuse/3)*.35*Math.abs(Math.sin(performance.now()/90));ctx.scale(k,k);
  ctx.fillStyle='#f2a541';ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fill();ctx.strokeStyle='#b8861a';ctx.lineWidth=1.2;for(let i=0;i<10;i++){const a=i*.628;ctx.beginPath();ctx.moveTo(Math.cos(a)*8,Math.sin(a)*8);ctx.lineTo(Math.cos(a)*11,Math.sin(a)*11);ctx.stroke()}
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(3,-2,2.5,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(3.5,-2.5,1.5,1.5);ctx.fillStyle=fuse<2?'#e8602c':'#c8553d';ctx.fillRect(5,2,3,1.5);ctx.restore()}
A.register({
  id:'potato',name:'Hot Puffer',tag:'Pass the puffing pufferfish by tagging someone before it pops!',
  blurb:'One player holds a pufferfish that is about to pop. Tag someone to pass it on. Whoever is holding it when it pops is out. Last one left wins!',
  how:['Move with arrow keys or WASD','Dash with Space or Shift','Holding the puffer? Bump into someone to pass it. Not holding it? Run!'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dash',topdown:true,fmt:s=>['','4th','3rd','2nd','1st'][s]||'',
  thumb(c,w,h){c.fillStyle='#c8885a';c.fillRect(0,0,w,h);c.fillStyle='#b87a4e';for(let y=0;y<h;y+=12)c.fillRect(0,y,w,2);
    c.save();c.translate(36,60);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(86,52);A.drawAvatar(c,RIVALS[0].look,-1,0,false);c.restore();puffer(c,86,24,1.2,5)},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const mk=(name,look,x,y)=>({name,look,x,y,vx:0,vy:0,face:1,cd:0,dashT:0,out:false,fall:0,imm:0});
    const vh=env.viewH;
    const me=mk('You',env.look,W/2,vh*.7);me.isMe=true;me.acc=BASEACC*st.speed;me.dash=330*Math.sqrt(st.jump);
    const cpus=RIVALS.map((r,i)=>{const b=mk(r.name,r.look,[70,W/2,W-70][i],vh*[.35,.25,.35][i]);b.ai=r;b.acc=BASEACC*r.pace;b.dash=330;return b});
    const all=[me,...cpus];
    let lock=null,pre=1.6,done=false,parts=[],holder=null,fuse=0,gap=1,outs=[],pops=[];
    // no power-ups in this game (frozen rivals could never be tagged)
    const PW={update(){},factor:()=>1,draw(){},drawBar(){}};for(const b of all)b.frozen=0;
    const alive=()=>all.filter(b=>!b.out);
    function newBomb(){const a=alive();holder=a[Math.random()*a.length|0];fuse=A.rnd(7,11);pops.push({x:holder.x,y:holder.y-50,t:0,txt:holder.isMe?'You have it!':holder.name+' has it!'})}
    function dash(b,dx,dy){const l=Math.hypot(dx,dy)||1;b.vx+=dx/l*b.dash;b.vy+=dy/l*b.dash;b.cd=1.3;b.dashT=.2}
    function brain(b,dt){
      if(b.frozen>0)return[0,0];
      let dx=0,dy=0;
      if(holder===b){let t=null,td=1e9;for(const o of alive()){if(o===b)continue;const d=Math.hypot(o.x-b.x,o.y-b.y)-(o.isMe?30:0);if(d<td){td=d;t=o}}
        if(t){dx=t.x-b.x;dy=t.y-b.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;if(b.cd<=0&&d<90&&Math.random()<dt*2)dash(b,dx,dy)}}
      else if(holder){const hx=b.x-holder.x,hy=b.y-holder.y,d=Math.hypot(hx,hy)||1;if(d<200){dx=hx/d;dy=hy/d;if(b.cd<=0&&d<60&&Math.random()<dt*2)dash(b,dx,dy)}
        const cx=W/2-b.x,cy=env.viewH/2-b.y,cd=Math.hypot(cx,cy)||1;dx+=cx/cd*.6;dy+=cy/cd*.6}
      return[dx,dy];
    }
    function end(place){done=true;const order=[...alive(),...outs.slice().reverse()];
      env.finish({place,score:5-place,big:['1st','2nd','3rd','4th'][place-1],title:place===1?'Last one standing!':'Popped!',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.out?'popped':'safe'}</span></li>`).join('')}</ol>`,
        gold:[45,25,12,4][place-1],delay:1100})}
    let dirX=0,dirY=-1;
    return{
      get dbg(){return{me,cpus,get holder(){return holder},set holder(v){holder=v;fuse=8}}},
      update(dt){
        parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1.1);for(const b of all)if(b.out)b.fall+=dt;
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        PW.update(dt,true);
        if(!holder){gap-=dt;if(gap<=0)newBomb()}
        else{fuse-=dt;if(fuse<=0){const h=holder;h.out=true;h.fall=0;outs.push(h);A.puff(parts,h.x,h.y-14,40,'#f2a541',260);pops.push({x:h.x,y:h.y-50,t:0,txt:'POP!'});holder=null;gap=1.5;
          const left=alive();if(h===me){end(left.length+1);return}if(left.length===1){end(1);return}}}
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy){dirX=ix;dirY=iy}
        if(env.pressed()&&me.cd<=0&&me.frozen<=0&&!me.out)dash(me,dirX,dirY);
        for(const b of alive()){b.cd-=dt;b.dashT-=dt;b.imm-=dt;b.stun=(b.stun||0)-dt;
          let [mx,my]=b.stun>0?[0,0]:b.isMe?[ix,iy]:brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b)*(holder===b?1.08:1);
          b.vx+=mx*b.acc*f*dt;b.vy+=my*b.acc*f*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx);
          b.vx*=Math.exp(-4.5*dt);b.vy*=Math.exp(-4.5*dt);b.x=A.clamp(b.x+b.vx*dt,16,W-16);b.y=A.clamp(b.y+b.vy*dt,40,env.viewH-12)}
        const live=alive();
        // the two who just swapped must step apart before it can go back
        if(lock&&(lock[0].out||lock[1].out||Math.hypot(lock[0].x-lock[1].x,lock[0].y-lock[1].y)>44))lock=null;
        for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
          if(d<30){if(d<24&&d>0){const o=(24-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o}
            const locked=lock&&(lock[0]===a&&lock[1]===b||lock[0]===b&&lock[1]===a);
            if(!locked&&(holder===a||holder===b)){const from=holder,to=holder===a?b:a;holder=to;lock=[from,to];to.stun=.6;const kx=(to.x-from.x)/(d||1),ky=(to.y-from.y)/(d||1);to.vx+=kx*240;to.vy+=ky*240;from.vx-=kx*240;from.vy-=ky*240;A.puff(parts,to.x,to.y-30,14,'#f2a541',140);A.sfx&&A.sfx('hit');pops.push({x:to.x,y:to.y-50,t:0,txt:to.isMe?'You have it!':'Tagged '+to.name+'!'})}}}
      },
      hud(){return[['left',String(alive().length)],['fuse',holder?Math.ceil(fuse)+'s':'-']]},
      draw(ctx,vh){
        ctx.fillStyle='#c8885a';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#b87a4e';for(let y=0;y<vh;y+=30)ctx.fillRect(0,y,W,3);ctx.fillStyle='#a86c44';for(let y=0;y<vh;y+=30)for(let x=((y/30)%2)*60;x<W;x+=120)ctx.fillRect(x,y,3,30);
        ctx.strokeStyle='#6b4a36';ctx.lineWidth=6;ctx.strokeRect(3,3,W-6,vh-6);
        ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const b of [...all].sort((p,q)=>p.y-q.y)){if(b.out&&b.fall>.8)continue;ctx.save();ctx.translate(b.x,b.y);if(b.out){ctx.globalAlpha=1-b.fall/.8;ctx.rotate(b.fall*6)}
          if(b.dashT>0){ctx.fillStyle='#ffffff50';ctx.beginPath();ctx.ellipse(0,0,16,6,0,0,7);ctx.fill()}A.drawAvatar(ctx,b.look,b.face,0);ctx.restore();ctx.globalAlpha=1;
          if(!b.out){ctx.fillStyle=b.isMe?'#ffc93c':'#fff';ctx.fillText(b.isMe?'You':b.name,b.x,b.y-38-(['antenna','beanie'].includes(b.look.hat)?6:0))}}
        if(holder)puffer(ctx,holder.x+holder.face*10,holder.y-30,1.2,fuse);
        A.drawParts(ctx,parts);PW.draw(ctx);
        ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/1.1;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        PW.drawBar(ctx,10,10);
        if(holder===me){ctx.fillStyle=`rgba(232,96,44,${.15+.1*Math.sin(performance.now()/100)})`;ctx.fillRect(0,0,W,vh)}
        if(pre>0){ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=pre>.5?'Ready...':'Run!';ctx.strokeText(s,W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.4)}
      }
    };
  }
});
})();
