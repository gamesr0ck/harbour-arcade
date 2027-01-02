// Kraken Showdown: boss battle. Throw harpoons at the Kraken's eye, dodge slamming tentacles and falling ink.
(()=>{
const A=Arcade,W=A.W,HP=30;
// ATK: seconds between attacks. ANGRY: under half its HP (at) it gets faster (rage). SLAM: chance of a slam (the rest are ink), and its warning in seconds. INK: blobs, calm and angry.
const HARPOON=1,ATK=[1.1,2],ANGRY={at:.5,rage:1.6},SLAM={chance:.55,warn:.9},INK=[2,3],HURT=1;
// The numbers for the stat book (js/books.js)
A.STATS.kraken={HP,HARPOON,ATK,ANGRY,SLAM,INK,HURT};
A.register({
  id:'kraken',name:'Kraken Showdown',tag:'Boss battle! Hit the giant Kraken in the eye while dodging its tentacles.',
  blurb:'The Kraken has surfaced in the harbour! Throw harpoons at its big eye. Watch for the red warning marks: a tentacle is about to slam there. It gets angrier as it weakens.',
  how:['Move with arrow keys or A and D','Throw a harpoon straight up with Space, W or Up','Only hits on the eye do damage','Freeze the Kraken with ice to stop its attacks'],
  pad:['left','right','jump'],jumpLabel:'Throw',powers:true,fmt:s=>s===HP?'Defeated it!':s+' damage',
  thumb(c,w,h){c.fillStyle='#173c4a';c.fillRect(0,0,w,h);c.fillStyle='#7a3b6e';c.beginPath();c.ellipse(60,16,40,22,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(60,18,9,0,7);c.fill();c.fillStyle='#14303a';c.beginPath();c.arc(60,19,4,0,7);c.fill();
    c.strokeStyle='#7a3b6e';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(24,30);c.quadraticCurveTo(10,60,22,80);c.moveTo(96,30);c.quadraticCurveTo(110,50,98,70);c.stroke();
    c.fillStyle='#6b4a36';c.fillRect(0,h-10,w,10);c.save();c.translate(60,h-10);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.fillStyle='#d8dde2';c.fillRect(59,40,2,22)},
  create(env){
    const st=env.stats,MV=220*st.speed;
    const P={x:W/2,face:1,vx:0,hurt:0,cd:0,sq:0};
    const K={name:'Kraken',x:W/2,y:96,vx:50,hp:HP,hit:0,atk:2,rage:0};
    let hearts=3+st.hearts,harp=[],slams=[],ink=[],parts=[],pops=[],done=false,pre=1.8,t=0,dmg=0;
    const deck=()=>env.viewH-60;
    const PW=A.makePowers(env,{me:P,rivals:[K],pos:e=>e===P?{x:P.x,y:deck()}:{x:K.x,y:K.y+30},cpuIce:0});
    function hurt(){if(P.hurt>0)return;hearts-=HURT;P.hurt=1.2;A.puff(parts,P.x,deck()-14,14,'#c46a8a',150);if(hearts<=0)end(false)}
    function end(won){if(done)return;done=true;const gold=won?80+hearts*10+Math.max(0,Math.floor(60-t)):dmg*2;
      env.finish({place:won?1:2,score:won?HP:dmg,big:won?'Victory!':dmg+'/'+HP,title:won?'Kraken defeated!':'The Kraken wins',lines:[won?`In ${Math.round(t)} seconds with ${hearts} heart${hearts===1?'':'s'} left`:`You hit its eye ${dmg} time${dmg===1?'':'s'}`],gold,delay:1100})}
    return{
      update(dt){
        parts=A.stepParts(parts,dt,500);pops=pops.filter(p=>(p.t+=dt)<.8);K.hit=Math.max(0,K.hit-dt);P.hurt=Math.max(0,P.hurt-dt);P.sq*=Math.pow(.001,dt);
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();K.y-=20*dt;return}
        t+=dt;PW.update(dt,true);
        const f=PW.factor(K)*A.cpu().s,rage=K.hp<HP*ANGRY.at?ANGRY.rage:1;
        // kraken drifts
        K.x+=K.vx*rage*f*dt;if(K.x<70||K.x>W-70){K.vx=-K.vx;K.x=A.clamp(K.x,70,W-70)}
        if(f!==0){K.atk-=dt*Math.abs(f);if(K.atk<=0){K.atk=A.rnd(ATK[0],ATK[1])/rage;
          const r=Math.random();
          if(r<SLAM.chance){const tx=f<0?A.rnd(30,W-30):Math.random()<.6?P.x:A.rnd(30,W-30);slams.push({x:A.clamp(tx,28,W-28),warn:SLAM.warn/Math.sqrt(rage),hit:0})}
          else{for(let i=0;i<INK[rage>1?1:0];i++)ink.push({x:K.x+A.rnd(-40,40),y:K.y+30,vx:A.rnd(-70,70),vy:A.rnd(-60,20)})}}}
        // player
        const k=env.keys,dir=(k.right?1:0)-(k.left?1:0),pf=P.frozen>0?0:PW.factor(P);
        if(dir){P.vx+=dir*2600*dt;P.face=dir}else P.vx*=Math.exp(-12*dt);P.vx=A.clamp(P.vx,-MV*Math.abs(pf),MV*Math.abs(pf));P.x=A.clamp(P.x+P.vx*dt,14,W-14);
        P.cd-=dt;if(env.pressed()&&P.cd<=0&&P.frozen<=0){P.cd=.35;P.sq=-.15;harp.push({x:P.x,y:deck()-30})}
        for(const h of harp){h.y-=560*dt;if(h.y<K.y+34&&!h.done){h.done=true;
          if(Math.abs(h.x-K.x)<24){K.hp-=HARPOON;dmg+=HARPOON;K.hit=.25;A.puff(parts,h.x,K.y+20,12,'#ffe48a',160);pops.push({x:h.x,y:K.y+50,t:0,txt:K.hp<=0?'K.O.!':'-1'});if(K.hp<=0){end(true);return}}
          else A.puff(parts,h.x,K.y+30,5,'#9aa7b4',80)}}
        harp=harp.filter(h=>!h.done&&h.y>-20);
        for(const s of slams){if(s.warn>0){s.warn-=dt;continue}s.hit+=dt;if(s.hit<.45&&Math.abs(s.x-P.x)<30)hurt()}
        slams=slams.filter(s=>s.hit<.7);
        for(const b of ink){b.vy+=500*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.abs(b.x-P.x)<14&&b.y>deck()-28&&b.y<deck()){b.dead=true;hurt()}if(b.y>deck()){b.dead=true;A.puff(parts,b.x,deck(),5,'#2b2140',60)}}
        ink=ink.filter(b=>!b.dead);
      },
      hud(){return[['kraken',Math.max(0,K.hp)+'/'+HP],['hearts','♥'.repeat(Math.max(0,hearts))||'0']]},
      draw(ctx,vh){
        const tt=performance.now()/1000,D=deck();
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#2b2a5c');g.addColorStop(.5,'#173c4a');g.addColorStop(1,'#0b2e38');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#e8f6f422';ctx.beginPath();ctx.arc(60,50,16,0,7);ctx.fill();
        ctx.strokeStyle='#bfe9ee18';ctx.lineWidth=2;for(let i=0;i<10;i++){const y=140+i*(D-140)/10;ctx.beginPath();for(let x=0;x<=W;x+=10)ctx.lineTo(x,y+Math.sin(x*.04+tt+i)*3);ctx.stroke()}
        // kraken
        const frozen=K.frozen>0,body=K.hit>0?'#c46a8a':frozen?'#9ad0f0':'#7a3b6e';
        ctx.strokeStyle=body;ctx.lineWidth=12;ctx.lineCap='round';
        for(let i=0;i<6;i++){const a=(i-2.5)*.5,sx=K.x+Math.sin(a)*48;ctx.beginPath();ctx.moveTo(sx,K.y+20);ctx.quadraticCurveTo(sx+Math.sin(tt*2+i)*30+a*40,K.y+90,sx+a*70+Math.sin(tt*1.5+i)*20,K.y+150);ctx.stroke()}
        ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(K.x,K.y,62,48,0,Math.PI,0);ctx.lineTo(K.x+62,K.y+26);ctx.quadraticCurveTo(K.x,K.y+46,K.x-62,K.y+26);ctx.fill();
        ctx.fillStyle='#ffffff20';for(const [dx,dy,r] of [[-30,-20,6],[22,-30,5],[38,-8,4],[-44,0,4]]){ctx.beginPath();ctx.arc(K.x+dx,K.y+dy,r,0,7);ctx.fill()}
        ctx.fillStyle='#fdf6e9';ctx.beginPath();ctx.ellipse(K.x,K.y+12,22,17,0,0,7);ctx.fill();
        const px=A.clamp((P.x-K.x)/20,-8,8);ctx.fillStyle=K.hp<HP/2?'#e8602c':'#2a9d8f';ctx.beginPath();ctx.arc(K.x+px,K.y+14,10,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.ellipse(K.x+px,K.y+14,3,8,0,0,7);ctx.fill();
        if(K.hp<HP/2){ctx.strokeStyle='#14303a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(K.x-24,K.y-12);ctx.lineTo(K.x-4,K.y-4);ctx.moveTo(K.x+24,K.y-12);ctx.lineTo(K.x+4,K.y-4);ctx.stroke()}
        // hp bar
        ctx.fillStyle='#0e2f3aa8';ctx.beginPath();ctx.roundRect(40,12,W-80,12,6);ctx.fill();ctx.fillStyle=K.hp<HP/2?'#e8602c':'#c46a8a';ctx.beginPath();ctx.roundRect(40,12,(W-80)*Math.max(0,K.hp)/HP,12,6);ctx.fill();
        ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText('KRAKEN',W/2,21);
        // slams
        for(const s of slams){if(s.warn>0){ctx.fillStyle=`rgba(232,96,44,${.25+.25*Math.sin(tt*20)})`;ctx.fillRect(s.x-30,D-6,60,8);ctx.fillStyle='#e8602c';ctx.font='800 16px Nunito,sans-serif';ctx.fillText('!',s.x,D-14);continue}
          const k=Math.min(1,s.hit*6),y=K.y+40+(D-K.y-40)*k;ctx.strokeStyle=body;ctx.lineWidth=26;ctx.beginPath();ctx.moveTo(K.x,K.y+30);ctx.quadraticCurveTo(s.x,K.y+60,s.x,y);ctx.stroke();ctx.fillStyle='#c46a8a55';for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(s.x+(i%2?5:-5),y-20-i*22,4,0,7);ctx.fill()}}
        for(const b of ink){ctx.fillStyle='#2b2140';ctx.beginPath();ctx.arc(b.x,b.y,6,0,7);ctx.fill()}
        // deck and player
        ctx.fillStyle='#6b4a36';ctx.fillRect(0,D,W,vh);A.tex(ctx,'wood',0,D,W,vh);ctx.fillStyle='#8a6247';ctx.fillRect(0,D,W,4);ctx.fillStyle='#4a3326';for(let x=20;x<W;x+=44)ctx.fillRect(x,D+4,5,vh);
        for(const h of harp){ctx.fillStyle='#d8dde2';ctx.fillRect(h.x-1,h.y,2,26);ctx.beginPath();ctx.moveTo(h.x-5,h.y+4);ctx.lineTo(h.x,h.y-6);ctx.lineTo(h.x+5,h.y+4);ctx.fill()}
        ctx.save();ctx.translate(P.x,D);if(P.hurt&&Math.floor(P.hurt*12)%2)ctx.globalAlpha=.4;A.drawAvatar(ctx,env.look,P.face,P.sq);ctx.restore();ctx.globalAlpha=1;
        A.drawParts(ctx,parts);PW.draw(ctx);
        ctx.font='400 20px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y+p.t*20)}ctx.globalAlpha=1;
        PW.drawBar(ctx,8,32);
        if(pre>0){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const s=pre>.6?'Here it comes...':'Fight!';ctx.strokeText(s,W/2,vh*.5);ctx.fillStyle='#ffc93c';ctx.fillText(s,W/2,vh*.5)}
      }
    };
  }
});
})();
