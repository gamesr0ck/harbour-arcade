// Quick Draw Fishing: four anglers watch their floats. When the "!" appears, the first to strike lands the fish. Strike too early and you miss the round.
(()=>{
const A=Arcade,W=A.W,ROUNDS=10;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},react:[.36,.6],jumpy:.07},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},react:[.3,.5],jumpy:.05},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},react:[.26,.44],jumpy:.03}];
A.register({
  id:'quickdraw',name:'Quick Draw Fishing',tag:'Wait for the bite… then strike first! Faster than the CPU anglers wins the fish.',
  blurb:'Four anglers on the pier watch their floats. When the big "!" appears, strike as fast as you can: the quickest angler lands the fish. Strike before the "!" and you’re out for that round. Watch out for nibbles that only wiggle the float. 10 rounds; most fish wins.',
  how:['Strike with Space, or tap the Strike button or the screen','Only strike when the big ! appears','Nibbles wiggle the float but are not a bite','Big fish rounds are worth 2'],
  pad:['jump'],jumpLabel:'Strike!',tapJump:true,fmt:s=>s+' fish',
  thumb(c,w,h){c.fillStyle='#5b7fd1';c.fillRect(0,0,w,h*.45);c.fillStyle='#2a8a96';c.fillRect(0,h*.45,w,h);c.fillStyle='#8a6247';c.fillRect(0,h-22,w,22);
    c.fillStyle='#e8466a';c.beginPath();c.arc(70,62,5,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(70,58,3,Math.PI,0);c.fill();c.fillStyle='#ffc93c';c.font='bold 30px sans-serif';c.fillText('!',62,40)},
  create(env){A.tune(RIVALS);
    const H=env.viewH,DOCK=H-70;
    const ppl=[{name:'You',look:env.look,isMe:true,n:0},...RIVALS.map(r=>({name:r.name,look:r.look,ai:r,n:0}))];
    ppl.forEach((p,i)=>{p.x=45+i*90});
    let round=0,phase='wait',t=0,bite=0,nibbles=[],winner=null,early=new Set(),pre=1.4,done=false,parts=[],pops=[],big=false,reactT={},myTime=null,best=9;
    function start(){round++;phase='wait';t=0;bite=A.rnd(1.6,4.5);big=round%4===0;early=new Set();winner=null;myTime=null;nibbles=[];let n=Math.random()*3|0;for(let i=0;i<n;i++)nibbles.push(A.rnd(.6,bite-.4));
      for(const p of ppl)if(!p.isMe){p.strikeAt=bite+A.rnd(...p.ai.react);p.falseAt=nibbles.length&&Math.random()<p.ai.jumpy*3?nibbles[0]+A.rnd(.05,.2):null}}
    function strike(p,at){if(winner||early.has(p))return;if(phase==='wait'){early.add(p);pops.push({x:A.clamp(p.x,50,W-50),y:DOCK-70,t:0,txt:'Too early!'});return}
      winner=p;const v=big?2:1;p.n+=v;if(p.isMe){myTime=at-bite;best=Math.min(best,myTime)}phase='caught';A.puff(parts,p.x+30,DOCK+30,16,'#bfe9ee',140);pops.push({x:A.clamp(p.x,80,W-80),y:DOCK-80,t:0,txt:(p.isMe?'You':p.name)+' +'+v+(p.isMe?' ('+(myTime*1000|0)+' ms)':'')});t=0}
    function end(){done=true;const order=[...ppl].sort((a,b)=>b.n-a.n),me=ppl[0],place=order.indexOf(me)+1;
      env.finish({place,score:me.n,big:me.n+' fish',title:place===1?'Fastest rod in the harbour!':['1st','2nd','3rd','4th'][place-1]+' place',lines:[best<9?`Fastest strike: ${best*1000|0} ms`:'No strikes landed'],
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.n}</span></li>`).join('')}</ol>`,gold:me.n*5+[35,20,10,3][place-1],delay:1100})}
    return{
      get dbg(){return{phase,t,bite,round,ppl,winner,early}},
      update(dt){
        parts=A.stepParts(parts,dt,400);pops=pops.filter(p=>(p.t+=dt)<1.2);if(done){env.pressed();return}
        if(pre>0){pre-=dt;env.pressed();if(pre<=0)start();return}
        t+=dt;const press=env.pressed();
        if(phase==='wait'||phase==='bite'){if(phase==='wait'&&t>=bite){phase='bite'}
          if(press)strike(ppl[0],t);
          for(const p of ppl){if(p.isMe||winner)continue;if(phase==='wait'&&p.falseAt&&t>=p.falseAt){p.falseAt=null;strike(p,t)}if(phase==='bite'&&t>=p.strikeAt&&!early.has(p))strike(p,t)}
          if(early.size===ppl.length||(phase==='bite'&&t>bite+1.5&&!winner)){phase='caught';t=0;pops.push({x:W/2,y:H*.35,t:0,txt:'It got away!'})}}
        else if(phase==='caught'){if(t>1.4){if(round>=ROUNDS)end();else start()}}
      },
      hud(){return[['round',Math.min(round,ROUNDS)+'/'+ROUNDS],['fish',String(ppl[0].n)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#f2a07a');g.addColorStop(.45,'#5b7fd1');g.addColorStop(.46,'#2a8a96');g.addColorStop(1,'#1f6f7f');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(W*.8,vh*.3,26,0,7);ctx.fill();
        ctx.fillStyle='#8a6247';ctx.fillRect(0,DOCK,W,vh-DOCK);ctx.fillStyle='#6b4a36';for(let x=0;x<W;x+=24)ctx.fillRect(x,DOCK,2,vh-DOCK);
        for(const [i,p] of ppl.entries()){const fx=p.x+30,fy=DOCK-120+((i%2)*20);
          let wig=0;if(phase==='wait')for(const n of nibbles)if(t>n&&t<n+.25)wig=Math.sin(t*60)*3;const dip=phase==='bite'&&!early.has(p)?6+Math.sin(tt*30)*2:0;
          ctx.strokeStyle='#ffffffaa';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x+10,DOCK-40);ctx.quadraticCurveTo(p.x+30,DOCK-100,fx,fy+wig+dip);ctx.stroke();
          ctx.strokeStyle='#6b4a36';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(p.x,DOCK-14);ctx.lineTo(p.x+12,DOCK-42);ctx.stroke();
          if(!(winner===p&&phase==='caught')){ctx.fillStyle='#e8466a';ctx.beginPath();ctx.arc(fx,fy+wig+dip,5,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(fx,fy-3+wig+dip,3.5,Math.PI,0);ctx.fill()}
          else{const k=Math.min(1,t/.5);ctx.fillStyle=big?'#ffc93c':'#d8dde2';ctx.beginPath();ctx.ellipse(fx-k*20,fy-k*60,big?14:9,big?7:5,.5,0,7);ctx.fill()}
          ctx.save();ctx.translate(p.x,DOCK);if(early.has(p))ctx.rotate(Math.sin(tt*20)*.05);A.drawAvatar(ctx,p.look,1,0,false);ctx.restore();
          ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle=p.isMe?'#ffc93c':'#0e2f3acc';ctx.beginPath();ctx.roundRect(p.x-20,DOCK+8,40,14,6);ctx.fill();ctx.fillStyle=p.isMe?'#0e2f3a':'#fff';ctx.fillText((p.isMe?'You':p.name)+' '+p.n,p.x,DOCK+18)}
        if(phase==='bite'&&!winner){ctx.font='400 110px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=8;ctx.strokeStyle='#0e2f3a';ctx.strokeText('!',W/2,vh*.36);ctx.fillStyle='#ffc93c';ctx.fillText('!',W/2,vh*.36)}
        else if(phase==='wait'&&!done&&pre<=0){ctx.font='800 14px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffffffcc';ctx.fillText(big?'Big fish round! Wait for it…':'Wait for it…',W/2,vh*.2)}
        A.drawParts(ctx,parts);
        ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.min(1,1.2-p.t);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
