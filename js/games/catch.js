// Starfall Pier: catch falling stars in your net at the end of the pier; dodge the falling anchors.
(()=>{
const A=Arcade,W=A.W,G=1800,BASEV=230,BASEJ=560;
const sky=Array.from({length:80},()=>[Math.random()*W,Math.random(),Math.random()*1.3+.3,Math.random()*6]);
function star(ctx,x,y,r,rot,c){ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fill()}
function anchor(ctx,x,y,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.strokeStyle='#2b3440';ctx.lineWidth=3.5;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(0,-11,4,0,7);ctx.moveTo(0,-7);ctx.lineTo(0,11);ctx.moveTo(-7,-3);ctx.lineTo(7,-3);ctx.moveTo(-10,5);ctx.quadraticCurveTo(-8,13,0,12);ctx.quadraticCurveTo(8,13,10,5);ctx.stroke();
  ctx.strokeStyle='#9aa7b4';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-1,-6);ctx.lineTo(-1,9);ctx.stroke();ctx.restore()}
function net(ctx,face){ctx.strokeStyle='#6b4a36';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(face*8,-12);ctx.lineTo(face*4,-40);ctx.stroke();
  ctx.strokeStyle='#f4f1e8';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(face*2,-44,13*(1+.35*(Arcade.S.upg.net||0)),5,0,0,7);ctx.stroke();
  ctx.strokeStyle='#f4f1e866';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(face*2-12,-44);ctx.lineTo(face*2,-34);ctx.lineTo(face*2+12,-44);ctx.stroke()}

A.register({
  id:'catch',name:'Starfall Pier',tag:'Catch falling stars in your net on the pier. Watch out for anchors.',
  blurb:'Stars are falling into the harbour tonight. Run along the pier and catch them in your net, but keep clear of the anchors.',
  how:['Move with arrow keys or A and D','Jump with Space, W or Up to catch high','Star 1 point, gold star 5 points','3 anchor hits and the night is over (Extra heart adds more)'],
  pad:['left','right','jump'],fmt:s=>s+' stars',
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0e1838');g.addColorStop(1,'#2b3f78');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#1f6f80';c.fillRect(0,h-14,w,14);c.fillStyle='#6b4a36';c.fillRect(0,h-22,w,6);
    star(c,30,20,7,0,'#ffe48a');star(c,90,34,9,.3,'#ffc93c');anchor(c,62,16,.2);
    c.save();c.translate(50,h-22);net(c,1);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats,MV=BASEV*st.speed,JV=BASEJ*Math.sqrt(st.jump);
    const P={x:W/2-11,y:-26,w:22,h:26,vx:0,vy:0,ground:true,face:1,sq:0,hurt:0};
    let items=[],parts=[],score=0,lives=3+st.hearts,airLeft=0,t=0,spawnT=.6,done=false,shake=0,caught=0,streak=0,pop=[];
    function spawn(){
      const bad=Math.min(.38,.14+t*.004),gold=.08,r=Math.random();
      const type=r<bad?'anchor':r<bad+gold?'gold':'star';
      items.push({type,x:A.rnd(16,W-16),y:-30,vy:type==='anchor'?A.rnd(140,190)+t*2.4:A.rnd(90,150)+t*2,ph:Math.random()*6,rot:0,vr:A.rnd(-2,2)});
    }
    return{
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,500);shake=Math.max(0,shake-dt);P.hurt=Math.max(0,P.hurt-dt);
        pop=pop.filter(p=>(p.t+=dt)<.8);
        const k=env.keys,pier=env.viewH-70;
        if(!done){
          const dir=(k.right?1:0)-(k.left?1:0);
          if(dir){P.vx+=dir*3000*dt;P.face=dir}else{const f=2800*dt;P.vx=Math.abs(P.vx)<=f?0:P.vx-Math.sign(P.vx)*f}
          P.vx=A.clamp(P.vx,-MV,MV);
          if(env.pressed()){if(P.ground){P.vy=-JV;P.ground=false;P.sq=-.25}else if(airLeft>0){airLeft--;P.vy=-JV*.85;P.sq=-.2;A.puff(parts,P.x+P.w/2,env.viewH-70+P.y+P.h,8,'#bfe9ee',90)}}
          if(!k.jump&&P.vy<-260)P.vy=-260;
        }else env.pressed();
        P.vy+=G*dt;P.x+=P.vx*dt;P.y+=P.vy*dt;
        if(P.x<0){P.x=0;P.vx=0}if(P.x+P.w>W){P.x=W-P.w;P.vx=0}
        if(P.y>=-P.h){if(P.vy>400)P.sq=.25;P.y=-P.h;P.vy=0;P.ground=true;airLeft=st.air}
        P.sq*=Math.pow(.0001,dt);
        if(done){for(const it of items)it.y+=it.vy*dt;return}
        spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(.3,.95-t*.012)*A.rnd(.7,1.3)}
        const hx=P.x+P.w/2+P.face*2,hy=pier+P.y+P.h-44;
        for(const it of items){
          it.y+=it.vy*dt;it.rot+=it.vr*dt;it.x+=Math.sin(t*2+it.ph)*12*dt;
          if(st.magnet&&it.type!=='anchor'&&Math.hypot(it.x-hx,it.y-hy)<st.magnet*.6+10)it.x+=Math.sign(hx-it.x)*Math.min(Math.abs(hx-it.x),150*dt);
          if(it.type==='anchor'){
            if(!P.hurt&&Math.abs(it.x-(P.x+P.w/2))<18&&it.y>pier+P.y-38&&it.y<pier+P.y+P.h+6){
              it.dead=true;lives--;streak=0;P.hurt=1;shake=.35;A.puff(parts,it.x,it.y,14,'#9aa7b4',160);
              if(lives<=0){done=true;env.finish({score,big:score+(score===1?' star':' stars'),title:'Night over',lines:[`${caught} caught, best streak ${P.bs||0}`],gold:Math.floor(score/2),delay:1100})}
            }
          }else if(Math.abs(it.x-hx)<17*(1+.35*st.net)&&Math.abs(it.y-hy)<12){
            it.dead=true;caught++;streak++;P.bs=Math.max(P.bs||0,streak);const v=it.type==='gold'?5:1;
            const bonus=streak>0&&streak%10===0?5:0;score+=v+bonus;
            pop.push({x:it.x,y:it.y,t:0,txt:'+'+(v+bonus)});A.puff(parts,it.x,it.y,8,it.type==='gold'?'#ffc93c':'#fff3b8',110)}
          if(it.y>pier+30&&!it.dead){it.dead=true;A.puff(parts,it.x,pier+24,5,'#bfe9ee',70);if(it.type!=='anchor')streak=0}
        }
        items=items.filter(i=>!i.dead);
      },
      hud(){return[['lives','♥'.repeat(Math.max(0,lives))||'0'],['stars',String(score)]]},
      draw(ctx,vh){
        const pier=vh-70,tt=performance.now()/1000;
        ctx.save();if(shake>0)ctx.translate(A.rnd(-4,4)*shake*3,A.rnd(-4,4)*shake*3);
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#0b1430');g.addColorStop(.7,'#263a72');g.addColorStop(1,'#4a5d9a');ctx.fillStyle=g;ctx.fillRect(-10,-10,W+20,vh+20);
        for(const s of sky){ctx.globalAlpha=.4+.4*Math.sin(tt*1.5+s[3]);ctx.fillStyle='#fffbe6';ctx.fillRect(s[0],s[1]*pier*.9,s[2],s[2])}ctx.globalAlpha=1;
        ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.arc(70,70,22,0,7);ctx.fill();ctx.fillStyle='#0b1430';ctx.beginPath();ctx.arc(80,64,20,0,7);ctx.fill();
        ctx.fillStyle='#16224a';ctx.beginPath();ctx.moveTo(0,pier-10);for(let x=0;x<=W;x+=30)ctx.lineTo(x,pier-26-((x*31)%23));ctx.lineTo(W,pier);ctx.lineTo(0,pier);ctx.fill();
        ctx.fillStyle='#1f6f80';ctx.fillRect(0,pier+6,W,vh);
        ctx.strokeStyle='#bfe9ee66';ctx.lineWidth=1.5;for(let r=0;r<3;r++){ctx.beginPath();for(let x=0;x<=W;x+=8){const y=pier+22+r*14+Math.sin(x*.05+tt*2+r)*2;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
        ctx.fillStyle='#6b4a36';ctx.fillRect(0,pier,W,9);A.tex(ctx,'wood',0,pier,W,9);ctx.fillStyle='#8a6247';ctx.fillRect(0,pier,W,3);
        ctx.fillStyle='#4a3326';for(let x=14;x<W;x+=60)ctx.fillRect(x,pier+9,7,50);
        for(const lx of [40,W-40]){ctx.fillStyle='#2b3440';ctx.fillRect(lx-2,pier-64,4,64);ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(lx,pier-66,6,0,7);ctx.fill();ctx.fillStyle='#ffe48a22';ctx.beginPath();ctx.arc(lx,pier-66,22,0,7);ctx.fill()}
        for(const it of items){if(it.type==='anchor')anchor(ctx,it.x,it.y,it.rot*.3);
          else{const gold=it.type==='gold';ctx.fillStyle=gold?'#ffc93c33':'#fff3b822';ctx.beginPath();ctx.arc(it.x,it.y,gold?16:11,0,7);ctx.fill();star(ctx,it.x,it.y,gold?11:7,it.rot,gold?'#ffc93c':'#fff3b8')}}
        ctx.save();ctx.translate(P.x+P.w/2,pier+P.y+P.h);if(P.hurt&&Math.floor(P.hurt*12)%2)ctx.globalAlpha=.4;
        net(ctx,P.face);A.drawAvatar(ctx,env.look,P.face,P.sq);ctx.restore();ctx.globalAlpha=1;
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';
        for(const p of pop){ctx.globalAlpha=1-p.t/.8;ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*40)}ctx.globalAlpha=1;
        if(streak>=3){ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#ffe48a';ctx.fillText(streak+' in a row',W/2,22)}
        ctx.restore();
      }
    };
  }
});
})();
