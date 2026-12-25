// Quick Draw Fishing: four anglers watch their floats. When the "!" appears, the first to strike lands the fish. Strike too early and you miss the round.
(()=>{
const A=Arcade,W=A.W,ROUNDS=10;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},react:[.36,.6],jumpy:.07},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},react:[.3,.5],jumpy:.05},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},react:[.26,.44],jumpy:.03}];
A.register({
  id:'quickdraw',name:'Quick Draw Fishing',tag:'Wait for the bite… then strike first! Faster than the CPU anglers wins the fish.',
  blurb:'Four anglers on the pier watch their floats. When the big "!" appears, strike as fast as you can: the quickest angler lands the fish. Strike before the "!" and you’re out for that round. Watch out for nibbles that only wiggle the float. 10 rounds; most fish wins.',
  how:['Strike with Space, or tap the Strike button or the screen','Only strike when the big ! appears','Nibbles wiggle the float but are not a bite','Big fish rounds are worth 2'],
  pad:['jump'],jumpLabel:'Strike!',tapJump:true,twoP:true,online:'mirror',fmt:s=>s+' fish',
  thumb(c,w,h){c.fillStyle='#5b7fd1';c.fillRect(0,0,w,h*.45);c.fillStyle='#2a8a96';c.fillRect(0,h*.45,w,h);c.fillStyle='#8a6247';c.fillRect(0,h-22,w,22);
    c.fillStyle='#e8466a';c.beginPath();c.arc(70,62,5,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(70,58,3,Math.PI,0);c.fill();c.fillStyle='#ffc93c';c.font='bold 30px sans-serif';c.fillText('!',62,40)},
  create(env){A.tune(RIVALS);
    const H=env.viewH,DOCK=H-70;
    const two=env.two,guest=()=>A.net&&A.net.game==='quickdraw'&&A.net.role==='guest';
    const ppl=[{name:two?'Player 1':'You',look:env.look,isMe:true,n:0},...RIVALS.map(r=>({name:r.name,look:r.look,ai:r,n:0}))];
    // 2 players: Player 2 takes the first CPU's place
    const p2=two?(ppl[1]={name:'Player 2',look:A.P2LOOK,isP2:true,n:0}):null;
    const mine=p=>guest()?p===p2:p.isMe,tag=p=>mine(p)?'You':p.isMe?'P1':p.isP2?'P2':p.name;
    ppl.forEach((p,i)=>{p.x=45+i*90});
    let round=0,phase='wait',t=0,bite=0,nibbles=[],winner=null,early=new Set(),pre=1.4,done=false,parts=[],pops=[],big=false,reactT={},myTime=null,best=9;
    function start(){round++;phase='wait';t=0;bite=A.rnd(1.6,4.5);big=round%4===0;early=new Set();winner=null;myTime=null;nibbles=[];let n=Math.random()*3|0;for(let i=0;i<n;i++)nibbles.push(A.rnd(.6,bite-.4));
      for(const p of ppl)if(p.ai){p.strikeAt=bite+A.rnd(...p.ai.react);p.falseAt=nibbles.length&&Math.random()<p.ai.jumpy*3?nibbles[0]+A.rnd(.05,.2):null}}
    function strike(p,at){if(winner||early.has(p))return;if(phase==='wait'){early.add(p);pops.push({x:A.clamp(p.x,50,W-50),y:DOCK-70,t:0,txt:'Too early!'});return}
      winner=p;const v=big?2:1;p.n+=v;if(p.isMe||p.isP2){p.ms=at-bite;p.best=Math.min(p.best||9,p.ms)}if(p.isMe){myTime=at-bite;best=Math.min(best,myTime)}phase='caught';A.puff(parts,p.x+30,DOCK+30,16,'#bfe9ee',140);pops.push({x:A.clamp(p.x,80,W-80),y:DOCK-80,t:0,txt:tag(p)+' +'+v+(p.isMe||p.isP2?' ('+(p.ms*1000|0)+' ms)':'')});t=0}
    function end(){done=true;const order=[...ppl].sort((a,b)=>b.n-a.n),me=ppl[0],place=order.indexOf(me)+1;
      if(two){env.finish({place:0,score:0,big:me.n+' : '+p2.n,title:me.n===p2.n?"It's a tie!":me.n>p2.n?'Player 1 wins!':'Player 2 wins!',lines:[me.best?`P1 fastest: ${me.best*1000|0} ms`:'P1 no strikes',p2.best?`P2 fastest: ${p2.best*1000|0} ms`:'P2 no strikes'],
        extra:`<ol class="stand">${order.map((c,i)=>`<li><span>${i+1}. ${c.name}</span><span>${c.n}</span></li>`).join('')}</ol>`,gold:0,delay:1100});return}
      env.finish({place,score:me.n,big:me.n+' fish',title:place===1?'Fastest rod in the harbour!':['1st','2nd','3rd','4th'][place-1]+' place',lines:[best<9?`Fastest strike: ${best*1000|0} ms`:'No strikes landed'],
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.n}</span></li>`).join('')}</ol>`,gold:me.n*5+[35,20,10,3][place-1],delay:1100})}
    return{
      get dbg(){return{phase,t,bite,round,ppl,winner,early}},
      update(dt){
        parts=A.stepParts(parts,dt,400);pops=pops.filter(p=>(p.t+=dt)<1.2);if(done){env.pressed();return}
        if(pre>0){pre-=dt;env.pressed();if(pre<=0)start();return}
        t+=dt;const press=env.pressed();
        if(phase==='wait'||phase==='bite'){if(phase==='wait'&&t>=bite){phase='bite'}
          if(press)strike(ppl[0],t);if(two&&env.pressed2())strike(p2,t);
          for(const p of ppl){if(!p.ai||winner)continue;if(phase==='wait'&&p.falseAt&&t>=p.falseAt){p.falseAt=null;strike(p,t)}if(phase==='bite'&&t>=p.strikeAt&&!early.has(p))strike(p,t)}
          if(early.size===ppl.length||(phase==='bite'&&t>bite+1.5&&!winner)){phase='caught';t=0;pops.push({x:W/2,y:H*.35,t:0,txt:'It got away!'})}}
        else if(phase==='caught'){if(t>1.4){if(round>=ROUNDS)end();else start()}}
      },
      hud(){return two?[['round',Math.min(round,ROUNDS)+'/'+ROUNDS],['P1',String(ppl[0].n)],['P2',String(p2.n)]]:[['round',Math.min(round,ROUNDS)+'/'+ROUNDS],['fish',String(ppl[0].n)]]},
      netGet(){return{n:ppl.map(p=>[p.n,p.best||0]),round,phase,t,bite,big,w:ppl.indexOf(winner),e:[...early].map(p=>ppl.indexOf(p)),pre,pops:A.netPack(pops)}},
      netSet(s){const w0=winner;s.n.forEach((d,i)=>{ppl[i].n=d[0];if(d[1])ppl[i].best=d[1]});round=s.round;phase=s.phase;t=s.t;bite=s.bite;big=s.big;winner=s.w>=0?ppl[s.w]:null;early=new Set(s.e.map(i=>ppl[i]));pre=s.pre;pops=s.pops;
        if(winner&&winner!==w0){A.puff(parts,winner.x+30,DOCK+30,16,'#bfe9ee',140);A.sfx('splash')}},
      netTick(dt){parts=A.stepParts(parts,dt,400)},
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
          ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle=mine(p)?'#ffc93c':'#0e2f3acc';ctx.beginPath();ctx.roundRect(p.x-20,DOCK+8,40,14,6);ctx.fill();ctx.fillStyle=mine(p)?'#0e2f3a':'#fff';ctx.fillText(tag(p)+' '+p.n,p.x,DOCK+18)}
        if(phase==='bite'&&!winner){ctx.font='400 110px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=8;ctx.strokeStyle='#0e2f3a';ctx.strokeText('!',W/2,vh*.36);ctx.fillStyle='#ffc93c';ctx.fillText('!',W/2,vh*.36)}
        else if(phase==='wait'&&!done&&pre<=0){ctx.font='800 14px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffffffcc';ctx.fillText(big?'Big fish round! Wait for it…':'Wait for it…',W/2,vh*.2)}
        A.drawParts(ctx,parts);
        ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.min(1,1.2-p.t);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
