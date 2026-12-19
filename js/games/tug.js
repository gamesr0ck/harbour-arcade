// Pier Tug-of-War: three rounds against the CPUs across a gap between two piers. Tap fast to pull!
(()=>{
const A=Arcade,W=A.W,ROUND=25,STEP=.045;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},rate:4.2},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},rate:5.2},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},rate:6.2}
];
A.register({
  id:'tug',name:'Pier Tug-of-War',tag:'Tap as fast as you can to pull Pip, Marlo and Juno into the harbour.',
  blurb:'Three rounds, three rivals, one rope across the gap between two piers. Tap faster than them to pull them into the water.',
  how:['Tap Space, Up or the screen as fast as you can','Pull your rival into the gap to win the round','After 25 seconds, whoever is ahead wins','Spring boots make every pull stronger'],
  pad:['jump'],jumpLabel:'Pull!',tapJump:true,powers:true,fmt:s=>s+'/3 wins',
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffb07a');g.addColorStop(1,'#ffe2b0');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#1f6f80';c.fillRect(0,62,w,24);c.fillStyle='#6b4a36';c.fillRect(0,56,48,8);c.fillRect(72,56,48,8);
    c.strokeStyle='#c8a46a';c.lineWidth=2;c.beginPath();c.moveTo(30,44);c.lineTo(92,44);c.stroke();c.fillStyle='#c8553d';c.fillRect(58,44,4,8);
    c.save();c.translate(24,56);c.rotate(-.25);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(98,56);c.rotate(.25);A.drawAvatar(c,RIVALS[1].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats,POW=STEP*Math.sqrt(st.jump);
    const me={name:'You',look:env.look,isMe:true,sq:0,x:0,y:0};
    const cpus=RIVALS.map(r=>({...r,ai:r,out:true,sq:0,x:0,y:0,tapT:0}));
    let round=0,p=0,rt=ROUND,pre=1.8,gap=0,wins=0,results=[],done=false,parts=[],splash=null,t=0;
    const cur=()=>cpus[round];
    cpus[0].out=false;
    const geo=vh=>({deck:vh*.6,cx:W/2});
    const PW=A.makePowers(env,{me,rivals:cpus,pos:e=>({x:e.x,y:e.y}),cpuWants:()=>p>.25});
    function endRound(won){results.push(won);if(won)wins++;const g=geo(env.viewH);
      splash={who:won?cur():me,t:0};A.puff(parts,won?g.cx+20:g.cx-20,g.deck+20,20,'#e9f6f4',160);
      gap=2;}
    function next(){cur().out=true;round++;if(round>=3){done=true;
        env.finish({place:wins===3?1:4,score:wins,big:wins+'/3',title:wins===3?'Tug champion!':wins?'Good pulling!':'Soaked!',lines:[results.map((w,i)=>`${RIVALS[i].name}: ${w?'won':'lost'}`).join(' · ')],gold:wins*15+(wins===3?20:0),delay:400});return}
      cur().out=false;cur().frozen=0;cur().slow=0;p=0;rt=ROUND;pre=1.4;splash=null}
    return{
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,500);me.sq*=Math.pow(.001,dt);for(const c of cpus)c.sq*=Math.pow(.001,dt);
        if(splash)splash.t+=dt;
        if(done){env.pressed();return}
        if(gap>0){gap-=dt;env.pressed();if(gap<=0)next();return}
        if(pre>0){pre-=dt;env.pressed();return}
        PW.update(dt,true);
        const c=cur();rt-=dt;
        if(env.pressed()&&me.frozen<=0){p+=POW*PW.factor(me);me.sq=.18}
        const f=PW.factor(c);
        if(f>0){c.tapT-=dt*f;if(c.tapT<=0){const rate=c.rate*(1+.25*Math.sin(t*1.3+round))+round*.15*(rt<10?1:0);p-=STEP;c.sq=.18;c.tapT=A.rnd(.6,1.4)/rate}}
        if(p>=1){p=1;endRound(true)}else if(p<=-1){p=-1;endRound(false)}
        else if(rt<=0)endRound(p>0);
      },
      hud(){return[['round',Math.min(3,round+1)+'/3'],['time',Math.ceil(Math.max(0,rt))+'s']]},
      draw(ctx,vh){
        const g=geo(vh),tt=performance.now()/1000,c=cpus[Math.min(round,2)];
        const sky=ctx.createLinearGradient(0,0,0,g.deck);sky.addColorStop(0,'#d9728a');sky.addColorStop(1,'#ffe2b0');ctx.fillStyle=sky;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#fff1c4cc';ctx.beginPath();ctx.arc(W*.7,g.deck-90,40,0,7);ctx.fill();
        ctx.fillStyle='#8a4a6a55';for(let i=0;i<8;i++){const bh=30+((i*37)%50);ctx.fillRect(i*48-10,g.deck-30-bh,40,bh+30)}
        ctx.fillStyle='#1f6f80';ctx.fillRect(0,g.deck+14,W,vh);
        ctx.strokeStyle='#d9f4f2';ctx.lineWidth=2;ctx.beginPath();for(let x=0;x<=W;x+=8){const y=g.deck+16+Math.sin(x*.06+tt*2)*2;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
        for(const [x0,x1] of [[0,g.cx-34],[g.cx+34,W]]){ctx.fillStyle='#6b4a36';ctx.fillRect(x0,g.deck,x1-x0,10);ctx.fillStyle='#8a6247';ctx.fillRect(x0,g.deck,x1-x0,3);
          ctx.fillStyle='#4a3326';for(let x=x0+14;x<x1-8;x+=44)ctx.fillRect(x,g.deck+10,7,vh)}
        const shift=(splash?Math.sign(splash.who===me?-1:1):0)*0,ropeX=g.cx-p*70;
        me.x=ropeX-96;me.y=g.deck;c.x=ropeX+96;c.y=g.deck;
        const fall=e=>{if(!splash||splash.who!==e)return 0;return Math.min(splash.t*2.2,1)};
        const fy=e=>e.y+fall(e)*fall(e)*50,lean=-.22;
        // rope
        ctx.strokeStyle='#c8a46a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(me.x+12,fy(me)-18);ctx.quadraticCurveTo(ropeX,g.deck-12+Math.sin(tt*8)*1.5,c.x-12,fy(c)-18);ctx.stroke();
        ctx.fillStyle='#c8553d';ctx.beginPath();ctx.moveTo(ropeX,g.deck-12);ctx.lineTo(ropeX+12,g.deck-2);ctx.lineTo(ropeX,g.deck+6);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(ropeX-1,g.deck-14,2,22);
        ctx.fillStyle='#ffffff55';ctx.fillRect(g.cx-1,g.deck-30,2,16);
        for(const [e,face] of [[me,1],[c,-1]]){if(splash&&splash.who===e&&splash.t>.5)continue;ctx.save();ctx.translate(e.x,fy(e));ctx.rotate(lean*face+(splash&&splash.who===e?face*splash.t*3:0));ctx.scale(1.5,1.5);A.drawAvatar(ctx,e.look,face,e.sq);ctx.restore()}
        A.drawParts(ctx,parts);PW.draw(ctx);
        // tug meter
        ctx.fillStyle='#0e2f3aa8';ctx.beginPath();ctx.roundRect(40,36,W-80,14,7);ctx.fill();
        ctx.fillStyle='#ffc93c';const mx=W/2-p*(W/2-46);ctx.beginPath();ctx.arc(mx,43,9,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(W/2-1,32,2,22);
        ctx.font='800 11px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.textAlign='left';ctx.fillText('You',40,66);ctx.textAlign='right';ctx.fillText(c.name,W-40,66);
        PW.drawBar(ctx,8,8);
        ctx.textAlign='center';const banner=(s,z)=>{ctx.font=`400 ${z}px "Lilita One",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(s,W/2,vh*.3);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.3)};
        if(pre>0&&!done)banner(pre>.5?'Round '+(round+1)+': '+c.name:'Pull!',pre>.5?32:48);
        else if(gap>0)banner(results[results.length-1]?'Splash! You win':'Splash! You lose',32);
        else if(!done&&rt<6)banner(Math.ceil(rt),48);
      }
    };
  }
});
})();
