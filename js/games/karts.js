// Beach Karts: three laps round an oval track on the beach against three CPU karts. You drive forward on your own and steer.
// Stay on the track (the sand slows you right down) and drive over the yellow arrows for a boost. Power-ups work.
(()=>{
const A=Arcade,W=A.W,LAPS=3,TW=66,BASEV=175;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.86,err:.22},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.92,err:.14},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.97,err:.07}];
const wrap=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a};
function kart(c,x,y,h,col,look,s){c.save();c.translate(x,y);c.save();c.rotate(h);c.fillStyle='#00000035';c.fillRect(-12*s+2,-8*s+3,24*s,16*s);
  c.fillStyle='#222';for(const [ax,ay] of[[-8,-9],[8,-9],[-8,9],[8,9]])c.fillRect((ax-4)*s,(ay-2)*s,8*s,4*s);
  c.fillStyle=col;c.beginPath();c.roundRect(-13*s,-8*s,26*s,16*s,5*s);c.fill();c.fillStyle=A.shade(col,.3);c.fillRect(6*s,-6*s,6*s,12*s);c.restore();
  c.translate(0,4*s);c.scale(.55*s,.55*s);A.drawAvatar(c,look,Math.cos(h)>=0?1:-1,0,false);c.restore()}
A.register({
  id:'karts',name:'Beach Karts',tag:'Three laps round the beach track against three CPU karts. Steer, boost, and don’t hit the sand!',
  blurb:'Race Pip, Marlo and Juno three times round the oval track on the beach. Your kart drives forward by itself, so you only steer. The soft sand at the edges slows you right down, and the yellow arrows give you a burst of speed. Bump the CPUs out of your way!',
  how:['Steer with Left and Right (or A and D)','Your kart drives forward by itself','Sand slows you down, yellow arrows speed you up','3 laps. Power-ups work'],
  pad:['left','right'],powers:true,twoP:true,online:'mirror',fmt:s=>['','4th','3rd','2nd','1st'][s]||'',
  thumb(c,w,h){c.fillStyle='#ecd59c';c.fillRect(0,0,w,h);c.strokeStyle='#5d6b78';c.lineWidth=16;c.beginPath();c.ellipse(w/2,h/2,w*.36,h*.32,0,0,7);c.stroke();
    c.strokeStyle='#fff';c.lineWidth=1.5;c.setLineDash([5,5]);c.beginPath();c.ellipse(w/2,h/2,w*.36,h*.32,0,0,7);c.stroke();c.setLineDash([]);
    kart(c,w/2-10,h/2+h*.32,Math.PI,A.S.look.body,A.S.look,.8);kart(c,w/2+w*.36,h/2,-Math.PI/2,'#5b7fd1',RIVALS[1].look,.8)},
  create(env){A.tune(RIVALS);
    const st=env.stats,vh=env.viewH,cx=W/2,cy=vh*.5,rx=W/2-TW/2-10,ry=Math.min(vh*.5-TW/2-50,rx*1.9);
    const at=(a,off=0)=>({x:cx+(rx+off)*Math.cos(a),y:cy+(ry+off)*Math.sin(a)});
    const head=a=>Math.atan2(ry*Math.cos(a),-rx*Math.sin(a));
    const param=(x,y)=>Math.atan2((y-cy)/ry,(x-cx)/rx);
    const offTrack=(x,y)=>{const d=Math.hypot((x-cx)/rx,(y-cy)/ry);return Math.abs((d-1)*(rx+ry)/2)>TW/2-4};
    const START=Math.PI/2;
    const mk=(name,look,col,i)=>{const a=START-.13-i*.11,off=(i%2?-1:1)*14,p=at(a,off);return{name,look,col,x:p.x,y:p.y,h:head(a),v:0,last:param(p.x,p.y),tot:0,fin:0,boost:0,i}};
    const two=env.two,guest=()=>A.net&&A.net.game==='karts'&&A.net.role==='guest';
    const me=mk(two?'Player 1':'You',env.look,env.look.body,0);me.isMe=true;me.top=BASEV*(two?1:st.speed);
    const cpus=RIVALS.map((r,i)=>{const b=mk(r.name,r.look,r.look.body,i+1);b.ai=r;b.top=BASEV*r.pace;b.lane=A.rnd(-12,12);b.wob=0;return b});
    // 2 players: Player 2 takes the first CPU's kart
    let p2=null;if(two){p2=mk('Player 2',A.P2LOOK,A.P2LOOK.body||'#5bc0eb',1);p2.isP2=true;p2.frozen=0;p2.top=BASEV;cpus[0]=p2}
    const human=b=>b.isMe||b.isP2,mine=b=>guest()?b===p2:b===me;
    const all=[me,...cpus];for(const b of all)b.tot=wrap(b.last-START);
    const PADS=[.25,1.4,2.6,3.7,5.0].map(a=>({a,off:A.rnd(-16,16)}));
    let pre=2.2,t=0,done=false,parts=[],finished=[],pops=[];
    const PW=A.makePowers(env,{me,rivals:cpus.filter(c=>c.ai),pos:b=>({x:b.x,y:b.y}),cpuWants:()=>prog(me)>=Math.max(...cpus.map(prog))});
    const prog=b=>b.fin?1e6-b.fin:b.tot;
    function end(){done=true;const order=[...finished,...all.filter(b=>!b.fin).sort((a,b)=>b.tot-a.tot)],place=order.indexOf(me)+1;
      if(two){const a=order.indexOf(me),b=order.indexOf(p2);env.finish({place:0,score:0,big:['1st','2nd','3rd','4th'][a]+' vs '+['1st','2nd','3rd','4th'][b],title:a<b?'Player 1 wins!':'Player 2 wins!',
        extra:`<ol class="stand">${order.map((c,i)=>`<li><span>${i+1}. ${c.name}</span><span>${c.fin?c.fin.toFixed(1)+'s':'racing'}</span></li>`).join('')}</ol>`,gold:0,delay:1100});return}
      env.finish({place,score:5-place,big:['1st','2nd','3rd','4th'][place-1],title:place===1?'Chequered flag!':'Race over',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.fin?c.fin.toFixed(1)+'s':'lap '+Math.min(LAPS,1+Math.floor(Math.max(0,c.tot)/(Math.PI*2)))}</span></li>`).join('')}</ol>`,
        gold:[45,28,16,6][place-1],delay:1100})}
    return{
      get dbg(){return{me,cpus,at,head,param}},
      update(dt){parts=A.stepParts(parts,dt);pops=pops.filter(p=>(p.t+=dt)<1);
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){for(const b of all){b.v*=Math.exp(-2*dt);b.x+=Math.cos(b.h)*b.v*dt;b.y+=Math.sin(b.h)*b.v*dt}return}
        t+=dt;PW.update(dt,true);env.pressed();
        const k=env.keys;
        for(const b of all){const f=PW.factor(b),sp=Math.abs(f),dirS=f<0?-1:1;let steer=0;
          if(b.isMe)steer=((k.right?1:0)-(k.left?1:0))*dirS;
          else if(b.isP2){const k2=env.keys2||{};steer=((k2.right?1:0)-(k2.left?1:0))*dirS}
          else{const a=param(b.x,b.y);b.wob+=dt*A.rnd(.5,1.5);const tp=at(a+.42,b.lane+Math.sin(b.wob)*b.ai.err*60),want=Math.atan2(tp.y-b.y,tp.x-b.x);steer=A.clamp(wrap(want-b.h)*3,-1,1)*dirS}
          b.h+=steer*3.1*dt*(b.v>20?1:.4);
          b.boost=Math.max(0,b.boost-dt);const off=offTrack(b.x,b.y),top=b.fin&&!human(b)?b.top*.5:b.top*(b.boost>0?1.5:1)*(off?.42:1)*sp;
          b.v+=(top-b.v)*Math.min(1,dt*(top>b.v?1.3:3.5));
          b.x+=Math.cos(b.h)*b.v*dt;b.y+=Math.sin(b.h)*b.v*dt;b.x=A.clamp(b.x,8,W-8);b.y=A.clamp(b.y,40,vh-8);
          if(off&&b.v>60&&Math.random()<dt*20)A.puff(parts,b.x,b.y,1,'#e9cf98',40);
          const a=param(b.x,b.y);b.tot+=wrap(a-b.last);b.last=a;
          for(const p of PADS){const q=at(p.a,p.off);if(Math.hypot(q.x-b.x,q.y-b.y)<18&&b.boost<1.1){if(b.boost<=0&&mine(b)&&A.sfx)A.sfx('go');b.boost=1.3}}
          if(!b.fin&&b.tot>=LAPS*Math.PI*2){b.fin=t;finished.push(b);if(mine(b)){A.sfx&&A.sfx('win')}}
          if(human(b)&&!b.fin){const lap=Math.floor(Math.max(0,b.tot)/(Math.PI*2));if(lap>(b.lapShown||0)){b.lapShown=lap;pops.push({t:0,txt:(two?(b.isMe?'P1: ':'P2: '):'')+(lap===LAPS-1?'Final lap!':'Lap '+(lap+1))})}}}
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<22&&d>0){const o=(22-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o;a.v*=.97;b.v*=.97}}
        if(two){env.pressed2();const f=[me,p2].filter(b=>b.fin);if(f.length===2||f.length===1&&t-f[0].fin>12)end()}else if(me.fin)end()},
      // online: y is sent as a fraction of the oval
      netGet(){const fy=y=>(y-cy)/ry;return{a:A.netPack(all,fy,['ai','look','name','isMe','isP2','col','lapShown']),f:finished.map(b=>all.indexOf(b)),pre,t,pops:A.netPack(pops)}},
      netSet(s){const uy=f=>cy+f*ry,n0=finished.length;A.netUnpack(all,s.a,uy);finished=s.f.map(i=>all[i]);pre=s.pre;t=s.t;pops=s.pops;if(finished.length>n0&&mine(finished[finished.length-1]))A.sfx('win');},
      netTick(dt){parts=A.stepParts(parts,dt);pops=pops.filter(p=>(p.t+=dt)<1)},
      hud(){const pl=u=>all.filter(b=>b!==u&&prog(b)>prog(u)).length+1,lp=u=>Math.min(LAPS,1+Math.floor(Math.max(0,u.tot)/(Math.PI*2)));
        if(two)return[['P1',['1st','2nd','3rd','4th'][pl(me)-1]+' · lap '+lp(me)],['P2',['1st','2nd','3rd','4th'][pl(p2)-1]+' · lap '+lp(p2)]];
        return[['place',['1st','2nd','3rd','4th'][pl(me)-1]],['lap',lp(me)+'/'+LAPS]]},
      draw(ctx,vh2){const tt=performance.now()/1000;
        ctx.fillStyle='#ecd59c';ctx.fillRect(0,0,W,vh2);A.tex(ctx,'sand',0,0,W,vh2);ctx.fillStyle='#e0c688';for(let i=0;i<60;i++){ctx.fillRect((i*73)%W,(i*137)%vh2,3,2)}
        ctx.fillStyle='#5fc0c4';ctx.beginPath();ctx.ellipse(cx,cy,Math.max(8,rx-TW/2-6),Math.max(8,ry-TW/2-6),0,0,7);ctx.fill();
        ctx.strokeStyle='#d9f4f2aa';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,cy,Math.max(4,rx-TW/2-14+Math.sin(tt*2)*2),Math.max(4,ry-TW/2-14),0,0,7);ctx.stroke();
        ctx.strokeStyle='#c8553d';ctx.lineWidth=TW+8;ctx.setLineDash([16,16]);ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.stroke();ctx.setLineDash([]);
        ctx.strokeStyle='#5d6b78';ctx.lineWidth=TW;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.stroke();
        ctx.strokeStyle='#ffffff88';ctx.lineWidth=2;ctx.setLineDash([10,12]);ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.stroke();ctx.setLineDash([]);
        // start line
        const s0=at(START,-TW/2),s1=at(START,TW/2);for(let i=0;i<8;i++)for(let j=0;j<2;j++){ctx.fillStyle=(i+j)%2?'#fff':'#14303a';ctx.fillRect(s0.x-6+j*6,s0.y+(s1.y-s0.y)*i/8,6,(s1.y-s0.y)/8)}
        for(const p of PADS){const q=at(p.a,p.off),hh=head(p.a);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(hh);ctx.fillStyle='#ffc93c';for(const dx of[-7,3]){ctx.beginPath();ctx.moveTo(dx,-8);ctx.lineTo(dx+9,0);ctx.lineTo(dx,8);ctx.lineTo(dx+4,0);ctx.closePath();ctx.fill()}ctx.restore()}
        A.drawParts(ctx,parts);
        for(const b of [...all].sort((p,q)=>p.y-q.y)){kart(ctx,b.x,b.y,b.h,b.col,b.look,1);if(b.boost>0){ctx.fillStyle='#ffc93c88';ctx.beginPath();ctx.arc(b.x-Math.cos(b.h)*16,b.y-Math.sin(b.h)*16,5+Math.random()*3,0,7);ctx.fill()}
          if(!mine(b)){ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle=human(b)?'#c8553d':'#0e2f3acc';ctx.textAlign='center';ctx.fillText(human(b)?(b.isMe?'P1':'P2'):b.name,b.x,b.y-24)}}
        PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.font='400 30px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,cx,cy);ctx.fillStyle='#ffc93c';ctx.fillText(p.txt,cx,cy)}ctx.globalAlpha=1;
        if(pre>0){const s=pre>1.5?'3':pre>.8?'2':pre>0.1?'1':'Go!';ctx.font='400 54px "Lilita One",sans-serif';ctx.lineWidth=7;ctx.strokeStyle='#0e2f3a';ctx.strokeText(s,cx,cy+18);ctx.fillStyle='#ffc93c';ctx.fillText(s,cx,cy+18)}
      }
    };
  }
});
})();
