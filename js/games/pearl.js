// Pearl Diver: dive deeper and deeper, grab pearls and air bubbles, dodge the jellyfish.
(()=>{
const A=Arcade,W=A.W;
A.register({
  id:'pearl',name:'Pearl Diver',tag:'Dive deep for pearls. Grab air bubbles before your breath runs out.',
  blurb:'You sink deeper every second. Swim around to grab pearls (gold ones are worth 5) and air bubbles to refill your breath. Jellyfish sting and steal air. The deeper you go, the faster it gets.',
  how:['Swim with the arrow keys or WASD','Air bubbles refill your breath bar','Jellyfish sting: you lose air','Shell magnet pulls pearls toward you'],
  pad:['left','up','down','right'],topdown:true,fmt:s=>s+(s===1?' pearl':' pearls'),
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a8a96');g.addColorStop(1,'#0b1c3a');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#f4f1e8';c.beginPath();c.arc(30,60,5,0,7);c.fill();c.fillStyle='#ffd23c';c.beginPath();c.arc(90,40,6,0,7);c.fill();c.strokeStyle='#bfe9ee';c.beginPath();c.arc(70,70,6,0,7);c.stroke();
    c.fillStyle='#c79bf0aa';c.beginPath();c.arc(40,25,9,Math.PI,0);c.fill();c.save();c.translate(60,50);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats,SP=200*st.speed,MAXAIR=20;
    const P={x:W/2,y:0,vx:0,vy:0,face:1,hurt:0};
    let items=[],parts=[],pops=[],air=MAXAIR,depth=0,pearls=0,score=0,done=false,t=0,spawn=0,bubbles=[];
    P.y=env.viewH*.35;
    function end(){done=true;env.finish({score,big:score+(score===1?' pearl':' pearls'),title:depth>300?'Deep sea legend!':'Out of breath!',lines:[`Reached ${Math.floor(depth)} m deep`],gold:score+Math.floor(depth/10),delay:800})}
    return{
      get dbg(){return{P,items,air,score}},
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,-60);pops=pops.filter(p=>(p.t+=dt)<.8);P.hurt=Math.max(0,P.hurt-dt);
        if(done)return;
        const sink=60+Math.min(140,depth*.35);depth+=sink*dt/10;air-=dt*(1+depth/600);
        const k=env.keys;let ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);const l=Math.hypot(ix,iy)||1;
        P.vx+=(ix/l*SP-P.vx)*Math.min(1,8*dt);P.vy+=(iy/l*SP-P.vy)*Math.min(1,8*dt);if(ix)P.face=ix;
        P.x=A.clamp(P.x+P.vx*dt,16,W-16);P.y=A.clamp(P.y+P.vy*dt,60,env.viewH-30);
        spawn-=dt;if(spawn<=0){spawn=A.rnd(.25,.5);const r=Math.random(),y=env.viewH+30,x=A.rnd(20,W-20);
          if(r<.45)items.push({k:Math.random()<.12?'gold':'pearl',x,y});else if(r<.62)items.push({k:'air',x,y});
          else items.push({k:'jelly',x,y,vx:A.rnd(-40,40),ph:Math.random()*6})}
        if(Math.random()<dt*6)bubbles.push({x:P.x+A.rnd(-4,4),y:P.y-26,t:0});bubbles=bubbles.filter(b=>(b.t+=dt)<1.2);
        for(const it of items){it.y-=sink*dt;if(it.k==='jelly'){it.x+=it.vx*dt+Math.sin(t*2+it.ph)*20*dt;if(it.x<20||it.x>W-20)it.vx=-it.vx}
          if((it.k==='pearl'||it.k==='gold')&&st.magnet){const dx=P.x-it.x,dy=P.y-12-it.y,d=Math.hypot(dx,dy);if(d<st.magnet*.8+10){it.x+=dx/d*120*dt;it.y+=dy/d*120*dt}}
          const d=Math.hypot(it.x-P.x,it.y-(P.y-12));
          if(d<(it.k==='jelly'?18:20)&&!it.got){
            if(it.k==='jelly'){if(P.hurt<=0){P.hurt=1;air-=5;A.puff(parts,P.x,P.y-12,14,'#c79bf0',150);pops.push({x:P.x,y:P.y-30,t:0,txt:'Sting! -5 air',bad:1})}continue}
            it.got=true;if(it.k==='air'){air=Math.min(MAXAIR,air+6);pops.push({x:it.x,y:it.y,t:0,txt:'+air'});A.puff(parts,it.x,it.y,10,'#bfe9ee',100)}
            else{const v=it.k==='gold'?5:1;score+=v;pearls++;pops.push({x:it.x,y:it.y,t:0,txt:'+'+v});A.puff(parts,it.x,it.y,10,it.k==='gold'?'#ffd23c':'#f4f1e8',100)}}}
        items=items.filter(i=>!i.got&&i.y>-40);
        if(air<=0){air=0;end()}
      },
      hud(){return[['pearls',String(score)],['depth',Math.floor(depth)+' m']]},
      draw(ctx,vh){
        const tt=performance.now()/1000,dk=Math.min(1,depth/400);const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,`rgb(${42-30*dk|0},${138-110*dk|0},${150-100*dk|0})`);g.addColorStop(1,`rgb(${11},${28-10*dk|0},${58-20*dk|0})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffffff10';for(let i=0;i<20;i++){const y=((i*83-depth*30)%vh+vh)%vh;ctx.fillRect((i*137)%W,y,2,2)}
        for(const it of items){if(it.k==='pearl'||it.k==='gold'){ctx.fillStyle='#8a6247';ctx.beginPath();ctx.ellipse(it.x,it.y+4,11,4,0,0,7);ctx.fill();ctx.fillStyle=it.k==='gold'?'#ffd23c':'#f4f1e8';ctx.beginPath();ctx.arc(it.x,it.y,6,0,7);ctx.fill();ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.arc(it.x-2,it.y-2,2,0,7);ctx.fill()}
          else if(it.k==='air'){ctx.strokeStyle='#bfe9ee';ctx.lineWidth=2;ctx.beginPath();ctx.arc(it.x,it.y,9+Math.sin(tt*5)*1,0,7);ctx.stroke();ctx.fillStyle='#bfe9ee40';ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(it.x-3,it.y-3,2,0,7);ctx.fill()}
          else{ctx.fillStyle='#c79bf0bb';ctx.beginPath();ctx.arc(it.x,it.y,11,Math.PI,0);ctx.closePath();ctx.fill();ctx.strokeStyle='#c79bf0bb';ctx.lineWidth=1.5;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(it.x+i*4,it.y);ctx.quadraticCurveTo(it.x+i*4+Math.sin(tt*5+i)*3,it.y+8,it.x+i*4,it.y+16);ctx.stroke()}}}
        for(const b of bubbles){ctx.strokeStyle=`rgba(255,255,255,${.6*(1-b.t/1.2)})`;ctx.lineWidth=1;ctx.beginPath();ctx.arc(b.x+Math.sin(b.t*8)*2,b.y-b.t*50,2,0,7);ctx.stroke()}
        ctx.save();ctx.translate(P.x,P.y);if(P.hurt>0&&Math.floor(P.hurt*10)%2)ctx.globalAlpha=.4;A.drawAvatar(ctx,env.look,P.face,0,false);ctx.fillStyle='#7fd3c6';ctx.fillRect(-8,-2,6,4);ctx.fillRect(2,-2,6,4);ctx.restore();ctx.globalAlpha=1;
        A.drawParts(ctx,parts);
        ctx.fillStyle='#0e2f3aaa';ctx.beginPath();ctx.roundRect(10,10,W-20,14,7);ctx.fill();ctx.fillStyle=air<5?'#f08a8a':'#bfe9ee';ctx.beginPath();ctx.roundRect(12,12,(W-24)*air/20,10,5);ctx.fill();
        ctx.fillStyle='#0e2f3a';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('AIR',W/2,20);
        ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.fillStyle=p.bad?'#f08a8a':'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
