// Lighthouse Keeper: the beam sweeps back and forth. Flash when it lights a boat to guide it away from the rocks.
(()=>{
const A=Arcade,W=A.W,MAXA=1.22;
const SAILS=['#f4f1e8','#ffc93c','#e8602c','#9ad0d6','#c46a8a'];
function boat(ctx,x,y,s,col,flip,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(s*flip,s);
  ctx.fillStyle='#6b4a36';ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(12,0);ctx.lineTo(8,6);ctx.lineTo(-8,6);ctx.fill();
  ctx.fillStyle='#3b2a20';ctx.fillRect(-.8,-18,1.6,18);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(1,-17);ctx.lineTo(11,-2);ctx.lineTo(1,-2);ctx.fill();
  ctx.beginPath();ctx.moveTo(-1,-14);ctx.lineTo(-8,-2);ctx.lineTo(-1,-2);ctx.fill();ctx.restore()}

A.register({
  id:'beam',name:'Lighthouse Keeper',tag:'Flash the lighthouse beam on boats to steer them clear of the rocks.',
  blurb:'Fog has rolled in. When the sweeping beam lights up a boat, flash the lamp to guide it to safety before it hits the rocks.',
  how:['Flash with Space, Up or tap the screen','Only boats inside the beam are guided','Guide them early for more points','3 boats on the rocks and your shift is over'],
  pad:['jump'],jumpLabel:'Flash',tapJump:true,fmt:s=>s+' pts',
  thumb(c,w,h){c.fillStyle='#14203f';c.fillRect(0,0,w,h);c.fillStyle='#ffe48a55';c.beginPath();c.moveTo(w/2,h-24);c.lineTo(10,0);c.lineTo(50,0);c.fill();
    boat(c,28,22,.8,'#ffc93c',1,1);boat(c,94,40,.8,'#e8602c',-1,1);
    c.fillStyle='#4a5568';c.beginPath();c.ellipse(w/2,h-4,40,10,0,0,7);c.fill();
    c.fillStyle='#f4f1e8';c.fillRect(w/2-7,h-40,14,34);c.fillStyle='#c8553d';c.fillRect(w/2-7,h-30,14,6);c.fillRect(w/2-7,h-16,14,6);c.fillStyle='#ffe48a';c.fillRect(w/2-5,h-48,10,8)},
  create(env){
    const st=env.stats,HALF=.15*st.speed;
    let ang=-MAXA,dir=1,spd=1.1,hearts=3+st.hearts,score=0,boats=[],parts=[],t=0,spawnT=.8,flash=0,cd=0,done=false,pops=[],shake=0;
    const geo=()=>{const vh=env.viewH,O={x:W/2,y:vh-86},R=Math.min(vh-150,360),Rr=46;return{O,R,Rr,kx:(W/2-14)/(R*Math.sin(MAXA))}};
    const pos=(b,g)=>({x:g.O.x+Math.sin(b.a)*b.d*g.kx,y:g.O.y-Math.cos(b.a)*b.d});
    function spawn(){const g=geo();boats.push({a:A.rnd(-MAXA+.08,MAXA-.08),d:g.R,v:A.rnd(22,34)+t*.45,col:SAILS[Math.random()*SAILS.length|0],saved:0,wreck:0})}
    return{
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<.9);flash=Math.max(0,flash-dt);cd-=dt;shake=Math.max(0,shake-dt);
        const g=geo();
        for(const b of boats){if(b.saved){b.saved+=dt;b.d+=50*dt;b.a+=Math.sign(b.a||1)*.25*dt}else if(b.wreck)b.wreck+=dt}
        boats=boats.filter(b=>b.saved<1.6&&b.wreck<1.4);
        if(done){env.pressed();return}
        spd=Math.min(2.6,1.1+t*.018);ang+=dir*spd*dt;if(ang>MAXA){ang=MAXA;dir=-1}if(ang<-MAXA){ang=-MAXA;dir=1}
        if(env.pressed()&&cd<=0){cd=.3;flash=.18;let hit=0;
          for(const b of boats)if(!b.saved&&!b.wreck&&Math.abs(b.a-ang)<HALF){b.saved=.001;hit++;const pts=1+Math.floor(3*(b.d-g.Rr)/(g.R-g.Rr));score+=pts;const p=pos(b,g);pops.push({x:p.x,y:p.y-20,t:0,txt:'+'+pts});A.puff(parts,p.x,p.y,8,'#ffe48a',80)}
          if(hit>1){score+=hit;pops.push({x:W/2,y:g.O.y-120,t:0,txt:'Double! +'+hit})}}
        for(const b of boats){if(b.saved||b.wreck)continue;b.d-=b.v*dt;
          if(b.d<=g.Rr){b.wreck=.001;hearts--;shake=.4;const p=pos(b,g);A.puff(parts,p.x,p.y,16,'#6b4a36',140);
            if(hearts<=0){done=true;env.finish({score,big:score+' pts',title:'Shift over',lines:['The boats thank you, keeper'],gold:score,delay:1100})}}}
        spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(.7,2.1-t*.025)*A.rnd(.7,1.3)}
      },
      hud(){return[['hearts','♥'.repeat(Math.max(0,hearts))||'0'],['points',String(score)]]},
      draw(ctx,vh){
        const g=geo(),tt=performance.now()/1000,O=g.O;
        ctx.save();if(shake>0)ctx.translate(A.rnd(-3,3)*shake*3,A.rnd(-3,3)*shake*3);
        const bg=ctx.createLinearGradient(0,0,0,vh);bg.addColorStop(0,'#0a1230');bg.addColorStop(1,'#1b3550');ctx.fillStyle=bg;ctx.fillRect(-10,-10,W+20,vh+20);
        ctx.strokeStyle='#bfe9ee18';ctx.lineWidth=1.5;for(let i=0;i<14;i++){const y=40+i*(vh-40)/14;ctx.beginPath();for(let x=0;x<=W;x+=10)ctx.lineTo(x,y+Math.sin(x*.04+tt+i)*3);ctx.stroke()}
        // beam
        ctx.save();ctx.translate(O.x,O.y);ctx.scale(g.kx,1);
        const grd=ctx.createRadialGradient(0,0,10,0,0,g.R+60);grd.addColorStop(0,flash?'#fff6d0f0':'#ffe48aa0');grd.addColorStop(1,'#ffe48a00');
        ctx.fillStyle=grd;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,g.R+60,-Math.PI/2+ang-HALF,-Math.PI/2+ang+HALF);ctx.closePath();ctx.fill();
        ctx.strokeStyle='#ffffff14';ctx.setLineDash([4,8]);ctx.beginPath();ctx.arc(0,0,g.Rr,Math.PI,0);ctx.stroke();ctx.setLineDash([]);
        ctx.restore();
        // fog
        ctx.fillStyle='#c9d6e612';for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse((i*83+tt*12)%(W+120)-60,60+i*((vh-200)/6),90,22,0,0,7);ctx.fill()}
        for(const b of boats){const p=pos(b,g),inBeam=Math.abs(b.a-ang)<HALF;const s=1+.6*(1-b.d/g.R);
          if(b.wreck){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(b.wreck*1.5);boat(ctx,0,b.wreck*8,s,b.col,1,Math.max(0,1-b.wreck/1.4));ctx.restore();continue}
          const lit=inBeam||b.saved;boat(ctx,p.x,p.y,s,lit?b.col:'#9aa8bd',b.a>0?-1:1,b.saved?Math.max(0,1-b.saved/1.6):lit?1:.75);
          if(!b.saved&&b.d<g.Rr+60){ctx.fillStyle='#e8602c';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('!',p.x,p.y-26*s)}}
        // rocks and lighthouse
        ctx.fillStyle='#3a4558';ctx.beginPath();ctx.ellipse(O.x,O.y+40,W*.42,52,0,Math.PI,0);ctx.fill();
        for(const [dx,r] of [[-120,16],[-80,12],[90,14],[128,10],[-30,20],[40,18]]){ctx.fillStyle='#4a5568';ctx.beginPath();ctx.arc(O.x+dx,O.y+26,r,Math.PI,0);ctx.fill();ctx.fillStyle='#ffffff18';ctx.fillRect(O.x+dx-r*.5,O.y+26-r*.8,r*.4,2)}
        ctx.fillStyle='#1b3550';ctx.fillRect(0,O.y+40,W,vh);
        ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(O.x-16,O.y+34);ctx.lineTo(O.x+16,O.y+34);ctx.lineTo(O.x+11,O.y-22);ctx.lineTo(O.x-11,O.y-22);ctx.fill();
        ctx.fillStyle='#c8553d';ctx.fillRect(O.x-14,O.y+2,28,9);ctx.fillRect(O.x-12,O.y-16,24,8);
        ctx.fillStyle='#33415c';ctx.fillRect(O.x-15,O.y-26,30,5);
        ctx.fillStyle=flash?'#ffffff':'#ffe48a';ctx.fillRect(O.x-8,O.y-40,16,14);ctx.fillStyle='#33415c';ctx.beginPath();ctx.moveTo(O.x-10,O.y-40);ctx.lineTo(O.x,O.y-50);ctx.lineTo(O.x+10,O.y-40);ctx.fill();
        ctx.save();ctx.translate(O.x+22,O.y-21);ctx.scale(.85,.85);A.drawAvatar(ctx,env.look,-1,0,false);ctx.restore();
        ctx.fillStyle='#33415c';ctx.fillRect(O.x+10,O.y-22,26,2);
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';
        for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        ctx.restore();
      }
    };
  }
});
})();
