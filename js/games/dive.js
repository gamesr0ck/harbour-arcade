// Splash Dive: diving contest against three CPUs. Press to flip in the air, stop flipping before you hit the water.
(()=>{
const A=Arcade,W=A.W,G=1300,BASEJ=560,FLIP=.34,ROUNDS=3;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},flips:[1,2],err:.3},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},flips:[2,2],err:.2},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},flips:[2,3],err:.15}
];
A.register({
  id:'dive',name:'Splash Dive',tag:'Diving contest vs three CPUs. Flip as many times as you dare, then land clean.',
  blurb:'Three dives each for you, Pip, Marlo and Juno. In the air, press to start a flip. Each flip scores, but if you are still flipping when you hit the water it is a belly flop!',
  how:['Press Space, Up or tap to flip while in the air','Each flip is 2 points','Finish flipping before the water for a clean entry (+4)','Freeze a rival during their dive to spoil it'],
  pad:['jump'],jumpLabel:'Flip',tapJump:true,powers:true,fmt:s=>['','4th','3rd','2nd','1st'][s]||'',
  thumb(c,w,h){c.fillStyle='#ffd9a0';c.fillRect(0,0,w,h);c.fillStyle='#1f6f80';c.fillRect(0,60,w,26);c.fillStyle='#6b4a36';c.fillRect(0,26,44,5);c.fillRect(10,31,4,30);
    c.save();c.translate(70,36);c.rotate(2.2);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.strokeStyle='#fff8';c.lineWidth=2;c.beginPath();c.arc(70,26,16,-.5,1.5);c.stroke()},
  create(env){A.tune(RIVALS);
    const st=env.stats;
    const me={name:'You',look:env.look,isMe:true,total:0,scores:[],x:0,y:0};
    const cpus=RIVALS.map(r=>({...r,ai:r,total:0,scores:[],x:0,y:0}));
    const order=[me,...cpus];
    let round=0,turn=0,d=null,parts=[],pops=[],done=false,wait=1.2,judged=null;
    const PW=A.makePowers(env,{me,rivals:cpus,pos:e=>({x:e.x,y:e.y}),cpuIce:0});
    const geo=vh=>{const water=vh-110;return{water,board:water-220,edge:110}};
    function begin(){const who=order[turn],g=geo(env.viewH);
      d={who,ph:'run',x:30,y:g.board,vx:0,vy:0,rot:0,flips:0,flipT:0,lastEnd:-1,t:0,frozenStart:who.frozen>0,plan:who.isMe?0:A.rnd(who.ai.flips[0],who.ai.flips[1]+.99)|0,
        jv:who.isMe?BASEJ*Math.sqrt(st.jump):BASEJ*(1+(who.ai.flips[1]-2)*.05),mis:!who.isMe&&Math.random()<who.ai.err}}
    function score(){const who=d.who,flop=d.flipT>0||d.frozenStart||who.frozen>0;
      let s=flop?1:d.flips*2+(d.t-d.lastEnd>.06||d.flips===0?4:2)+(Math.random()*2|0);
      who.scores.push(s);who.total+=s;judged={who,s,flop,t:0};
      A.puff(parts,d.x,geo(env.viewH).water,flop?30:12,'#e9f6f4',flop?220:120)}
    function next(){turn++;if(turn>=order.length){turn=0;round++}
      if(round>=ROUNDS){done=true;const rank=[...order].sort((a,b)=>b.total-a.total),place=rank.indexOf(me)+1;
        env.finish({place,score:5-place,big:['1st','2nd','3rd','4th'][place-1],title:place===1?'Gold medal dive!':'Contest over',
          extra:`<ol class="stand">${rank.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.total} (${c.scores.join(', ')})</span></li>`).join('')}</ol>`,
          gold:[40,25,15,5][place-1]+Math.floor(me.total/2),delay:300});return}
      d=null;wait=1}
    return{
      update(dt){
        parts=A.stepParts(parts,dt,400);pops=pops.filter(p=>(p.t+=dt)<.9);if(judged)judged.t+=dt;
        if(done){env.pressed();return}
        PW.update(dt,true);
        if(!d){wait-=dt;env.pressed();if(wait<=0)begin();return}
        const g=geo(env.viewH),who=d.who;d.t+=dt;
        const press=env.pressed();
        if(d.ph==='run'){d.x+=150*dt;if(d.x>=g.edge){d.ph='air';d.vx=95;d.vy=-d.jv;d.t=0}return}
        if(d.ph==='air'){
          const frozen=who.frozen>0;
          let want=false;if(who.isMe)want=press;
          else if(!frozen){const remaining=d.plan-d.flips;const tl=(d.vy+Math.sqrt(d.vy*d.vy+2*G*(g.water-d.y)))/G;
            if(remaining>0&&d.flipT<=0&&d.t>.12&&tl>FLIP*(d.mis?.6:1.15))want=true}
          if(want&&!frozen&&d.flipT<=0){d.flipT=FLIP}
          if(d.flipT>0){d.flipT-=dt;d.rot+=Math.PI*2/FLIP*dt;if(d.flipT<=0){d.flipT=0;d.flips++;d.lastEnd=d.t;d.rot=Math.round(d.rot/(Math.PI*2))*Math.PI*2}}
          d.vy+=G*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;
          if(d.y>=g.water){score();d.ph='splash';d.wait=1.3}}
        else if(d.ph==='splash'){d.wait-=dt;if(d.wait<=0)next()}
      },
      hud(){return[['round',Math.min(ROUNDS,round+1)+'/'+ROUNDS],['score',String(me.total)]]},
      draw(ctx,vh){
        const g=geo(vh),tt=performance.now()/1000;
        const sky=ctx.createLinearGradient(0,0,0,g.water);sky.addColorStop(0,'#8fd0dc');sky.addColorStop(1,'#ffe2b0');ctx.fillStyle=sky;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#fff1c4';ctx.beginPath();ctx.arc(W-60,70,26,0,7);ctx.fill();
        ctx.fillStyle='#1f6f80';ctx.fillRect(0,g.water,W,vh);ctx.strokeStyle='#d9f4f2';ctx.lineWidth=2;ctx.beginPath();for(let x=0;x<=W;x+=8){const y=g.water+Math.sin(x*.06+tt*2)*2;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
        // tower and board
        ctx.fillStyle='#8a6247';ctx.fillRect(10,g.board,12,g.water-g.board);ctx.fillStyle='#6b4a36';ctx.fillRect(0,g.board,g.edge+6,7);A.tex(ctx,'wood',0,g.board,g.edge+6,7);ctx.fillStyle='#c8553d';ctx.fillRect(g.edge-14,g.board-2,20,3);
        for(let y=g.board+20;y<g.water;y+=18){ctx.fillStyle='#6b4a36';ctx.fillRect(22,y,14,3)}
        // waiting divers on the ladder platform
        const queue=order.filter(o=>!d||o!==d.who);
        queue.forEach((o,i)=>{o.x=94-i*26;o.y=g.board;ctx.save();ctx.translate(o.x,o.y);ctx.scale(.85,.85);A.drawAvatar(ctx,o.look,1,0);ctx.restore()});
        if(d&&d.ph!=='splash'){d.who.x=d.x;d.who.y=d.y;ctx.save();ctx.translate(d.x,d.y-12);ctx.rotate(d.rot);ctx.translate(0,12);A.drawAvatar(ctx,d.who.look,1,d.flipT>0?.15:0,false);ctx.restore();
          if(d.ph==='air'&&d.flipT>0){ctx.strokeStyle='#ffffff88';ctx.lineWidth=2;ctx.beginPath();ctx.arc(d.x,d.y-12,20,d.rot-1,d.rot+.5);ctx.stroke()}
          ctx.font='800 11px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.textAlign='center';ctx.fillText(d.who.isMe?'Your dive':d.who.name+"'s dive",W/2,24)}
        A.drawParts(ctx,parts);PW.draw(ctx);
        if(judged&&judged.t<1.6){ctx.textAlign='center';ctx.font='400 30px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';const s=judged.flop?`Belly flop! ${judged.s}`:`${judged.who.isMe?'You':judged.who.name}: ${judged.s} pts`;
          ctx.strokeText(s,W/2,vh*.25);ctx.fillStyle=judged.flop?'#e8602c':'#ffc93c';ctx.fillText(s,W/2,vh*.25)}
        // scoreboard
        ctx.fillStyle='#0e2f3aa8';ctx.beginPath();ctx.roundRect(W-110,34,102,order.length*16+8,8);ctx.fill();ctx.font='800 11px Nunito,sans-serif';
        [...order].sort((a,b)=>b.total-a.total).forEach((c,i)=>{const y=50+i*16;ctx.fillStyle=c.isMe?'#ffc93c':'#fff';ctx.textAlign='left';ctx.fillText(c.name,W-102,y);ctx.textAlign='right';ctx.fillText(String(c.total),W-14,y)});
        PW.drawBar(ctx,8,34);
        if(d&&d.who.isMe&&d.ph!=='splash'){ctx.textAlign='center';ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText(d.ph==='run'?'Get ready to flip...':'Flips: '+d.flips,W/2,g.water+40)}
      }
    };
  }
});
})();
