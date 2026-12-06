// Tightrope Walk: walk the rope between ship masts. Lean left and right to keep your balance while the wind gusts.
(()=>{
const A=Arcade,W=A.W;
A.register({
  id:'rope',name:'Tightrope Walk',tag:'Balance on the rope between the masts. Lean against the wind and don’t fall!',
  blurb:'You walk along a rope strung between ship masts. You keep tipping over, so lean the other way to stay upright. Gusts of wind push you about, and each rope is longer and windier. Fall off and you lose a heart. You have 3 hearts, plus one for each Extra heart upgrade.',
  how:['Lean with the left and right arrows or A and D','Keep the balance needle in the middle','Arrows on screen show which way the wind blows','Distance walked is your score'],
  pad:['left','right'],fmt:s=>s+' m',
  thumb(c,w,h){c.fillStyle='#9ad0f0';c.fillRect(0,0,w,h);c.fillStyle='#8a5a2a';c.fillRect(6,20,6,h);c.fillRect(w-12,20,6,h);c.strokeStyle='#d9b08a';c.lineWidth=2;c.beginPath();c.moveTo(9,40);c.quadraticCurveTo(w/2,48,w-9,40);c.stroke();
    c.save();c.translate(w/2,45);c.rotate(.2);A.drawAvatar(c,A.S.look,1,0,false);c.fillStyle='#c8553d';c.fillRect(-26,-20,52,3);c.restore()},
  create(env){
    const st=env.stats,H=env.viewH,RY=H*.55;
    let th=0,om=0,dist=0,ropeN=1,ropeLen=40,pos=0,wind=0,windT=2,windTarget=0,hearts=3+(st.hearts||0),fall=0,done=false,parts=[],pops=[],pre=1.2,total=0,speed=1;
    function end(){done=true;const s=Math.floor(total);env.finish({score:s,big:s+' m',title:s>=300?'Daredevil!':'Splash!',lines:[`Crossed ${ropeN-1} rope${ropeN===2?'':'s'}`],gold:Math.round(s*.25),delay:800})}
    return{
      get dbg(){return{th,om,total,hearts,wind,ropeN,fall}},
      update(dt){
        parts=A.stepParts(parts,dt,500);pops=pops.filter(p=>(p.t+=dt)<1.2);if(done)return;
        if(pre>0){pre-=dt;return}
        if(fall>0){fall-=dt;if(fall<=0){th=0;om=0;pos=Math.max(0,pos-5)}return}
        const k=env.keys,lean=(k.right?1:0)-(k.left?1:0);
        windT-=dt;if(windT<=0){windT=A.rnd(1.5,3.5);windTarget=A.rnd(-1,1)*(.6+ropeN*.18)}wind+=(windTarget-wind)*Math.min(1,dt*1.5);
        // inverted pendulum: gravity tips you over, leaning pushes back
        const g=2.6+ropeN*.15;om+=(Math.sin(th)*g+wind*.9-lean*5.2*Math.sqrt(st.speed)-om*1.4)*dt;th+=om*dt;
        const steady=1-Math.min(1,Math.abs(th)/.8);speed=.9+ropeN*.08;const step=dt*speed*(2+steady*3);pos+=step;total+=step;
        if(pos>=ropeLen){pops.push({x:W/2,y:H*.3,t:0,txt:'Rope '+ropeN+' crossed!'});ropeN++;pos=0;ropeLen=40+ropeN*10}
        if(Math.abs(th)>1.15){hearts--;fall=1.3;A.puff(parts,W/2,H-40,22,'#bfe9ee',180);pops.push({x:W/2,y:H*.4,t:0,txt:'Splash!'});if(hearts<=0){end()}}
      },
      hud(){return[['metres',String(Math.floor(total))],['rope',String(ropeN)],['hearts','♥'.repeat(Math.max(0,Math.min(hearts,6)))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#7fbfe6');g.addColorStop(1,'#d9eef6');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffffff80';for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse((i*110-tt*20*wind*3+1000)%(W+120)-60,40+i*30,40,11,0,0,7);ctx.fill()}
        ctx.fillStyle='#2a8a96';ctx.fillRect(0,vh-50,W,50);ctx.fillStyle='#ffffff30';for(let x=0;x<W;x+=18)ctx.fillRect(x+Math.sin(tt*2+x)*4,vh-48,10,2);
        // masts and rope: the far mast gets closer as you walk
        const k=pos/ropeLen,farX=W-30-(1-k)*0,nearX=30-k*200;ctx.fillStyle='#8a5a2a';ctx.fillRect(nearX-5,RY-60,10,vh);ctx.fillRect(W-30-5+(1-k)*120,RY-60,10,vh);
        ctx.strokeStyle='#d9b08a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-10,RY+8);ctx.quadraticCurveTo(W/2,RY+16,W+10,RY+8);ctx.stroke();
        if(fall<=0||fall>1.1){ctx.save();ctx.translate(W/2,RY+12);ctx.rotate(th);A.drawAvatar(ctx,env.look,1,0,false);ctx.fillStyle='#c8553d';ctx.fillRect(-40,-22,80,3);ctx.fillStyle='#14303a';ctx.fillRect(-42,-24,5,7);ctx.fillRect(37,-24,5,7);ctx.restore()}
        else{ctx.save();ctx.translate(W/2,RY+12+(1.1-fall)*300);ctx.rotate(th*3);A.drawAvatar(ctx,env.look,1,0,false);ctx.restore()}
        // balance meter
        const mw=200,mx=W/2-mw/2,my=vh-80;ctx.fillStyle='#0e2f3aaa';ctx.beginPath();ctx.roundRect(mx,my,mw,12,6);ctx.fill();ctx.fillStyle='#7b9e62';ctx.fillRect(W/2-24,my+2,48,8);
        ctx.fillStyle='#ffc93c';ctx.fillRect(W/2+A.clamp(th/1.15,-1,1)*mw/2-2,my-3,4,18);
        // wind arrow
        if(Math.abs(wind)>.15){ctx.fillStyle='#ffffffcc';ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('wind',W/2,62);ctx.save();ctx.translate(W/2,76);ctx.scale(Math.sign(wind),1);const L=20+Math.abs(wind)*30;ctx.fillRect(-L/2,-2,L,4);ctx.beginPath();ctx.moveTo(L/2+8,0);ctx.lineTo(L/2-2,-7);ctx.lineTo(L/2-2,7);ctx.fill();ctx.restore()}
        A.drawParts(ctx,parts);
        ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.min(1,1.2-p.t);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*16);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*16)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
