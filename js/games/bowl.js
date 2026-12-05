// Pier Bowling: 5 frames, 2 rolls each. Lock your spot, then your angle, and knock down the bottle pins.
(()=>{
const A=Arcade,W=A.W,FRAMES=5,LX=70,LW=220,PINR=8,BALLR=12;
A.register({
  id:'bowl',name:'Pier Bowling',tag:'Roll a coconut down the pier and knock over ten bottle pins.',
  blurb:'Five frames with two rolls each. First press locks where you stand, the second locks your angle and rolls. Strikes earn 10 bonus points, spares 5.',
  how:['Press Space, Up or tap to lock your position','Press again to set the angle and roll','Strike = all 10 on the first roll','Quick laces slow the sliders down'],
  pad:['jump'],jumpLabel:'Roll',tapJump:true,fmt:s=>s+' pts',
  thumb(c,w,h){c.fillStyle='#2a6f8f';c.fillRect(0,0,w,h);c.fillStyle='#c79a6b';c.fillRect(25,0,70,h);c.strokeStyle='#a87d52';for(let x=35;x<95;x+=10){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}
    for(let r=0;r<4;r++)for(let i=0;i<=r;i++){c.fillStyle='#f4f1e8';c.beginPath();c.arc(60+(i-r/2)*11,10+r*9,4,0,7);c.fill();c.fillStyle='#c8553d';c.fillRect(60+(i-r/2)*11-4,10+r*9-1,8,2)}
    c.fillStyle='#6b4a36';c.beginPath();c.arc(60,h-14,8,0,7);c.fill()},
  create(env){
    const st=env.stats,slow=1/Math.sqrt(st.speed);
    let frame=0,roll=0,phase='pos',pos=0,pdir=1,ang=0,adir=1,ball=null,pins=[],score=0,first=0,lines=[],parts=[],pops=[],wait=0,done=false,t=0,strikes=0;
    const head=()=>110,foot=()=>env.viewH-70;
    function rack(){pins=[];for(let r=0;r<4;r++)for(let i=0;i<=r;i++)pins.push({x:W/2+(i-r/2)*30,y:head()+r*26,vx:0,vy:0,down:false,gone:false,rot:0})}
    rack();
    const standing=()=>pins.filter(p=>!p.down&&!p.gone).length;
    function throwBall(){const x=LX+BALLR+pos*(LW-2*BALLR),sp=A.rnd(560,640);ang+=A.rnd(-.035,.035);ball={x,y:foot(),vx:Math.sin(ang)*sp,vy:-Math.cos(ang)*sp};phase='roll'}
    function settle(){const knocked=pins.filter(p=>p.down&&!p.gone).length;pins.forEach(p=>{if(p.down)p.gone=true});
      if(roll===0){first=knocked;if(knocked===10){score+=20;strikes++;pops.push({t:0,txt:'STRIKE!'});lines.push('X');next()}else{score+=knocked;pops.push({t:0,txt:knocked+' down'});roll=1;phase='pos'}}
      else{const tot=first+knocked;score+=knocked;if(tot===10){score+=5;pops.push({t:0,txt:'SPARE!'});lines.push(first+'/')}else{pops.push({t:0,txt:knocked+' down'});lines.push(first+'-'+knocked)}next()}}
    function next(){frame++;roll=0;if(frame>=FRAMES){done=true;env.finish({score,big:score+' pts',title:strikes>=3?'Bowling champ!':'Game over',lines:['Frames: '+lines.join('  '),`${strikes} strike${strikes===1?'':'s'}`],gold:Math.round(score/2),delay:700});return}rack();phase='pos'}
    return{
      get dbg(){return{phase,pos,ang,score,frame,pins}},
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1.1);
        const pr=env.pressed();if(done)return;
        if(phase==='pos'){pos+=pdir*.9*slow*dt;if(pos>1){pos=1;pdir=-1}if(pos<0){pos=0;pdir=1}if(pr){phase='ang';ang=0;adir=1}}
        else if(phase==='ang'){ang+=adir*.5*slow*dt;if(Math.abs(ang)>.22){ang=Math.sign(ang)*.22;adir=-adir}if(pr)throwBall()}
        else if(phase==='roll'){const sub=4,h=dt/sub;for(let s=0;s<sub;s++){
            if(ball){ball.x+=ball.vx*h;ball.y+=ball.vy*h;if(ball.x<LX+BALLR||ball.x>LX+LW-BALLR){ball.vx=0;ball.x=A.clamp(ball.x,LX+BALLR,LX+LW-BALLR)}
              for(const p of pins){if(p.gone)continue;const dx=p.x-ball.x,dy=p.y-ball.y,d=Math.hypot(dx,dy);if(d<PINR+BALLR&&d>0){const nx=dx/d,ny=dy/d;p.x=ball.x+nx*(PINR+BALLR);p.y=ball.y+ny*(PINR+BALLR);
                const rv=(ball.vx-p.vx)*nx+(ball.vy-p.vy)*ny;if(rv>0){p.vx+=nx*rv*1.6;p.vy+=ny*rv*1.6;ball.vx-=nx*rv*.25;ball.vy-=ny*rv*.25}if(!p.down){p.down=true;A.puff(parts,p.x,p.y,5,'#f4f1e8',80)}}}
              if(ball.y<head()-80)ball=null}
            for(const p of pins){if(p.gone)continue;p.x+=p.vx*h;p.y+=p.vy*h;p.vx*=Math.exp(-2.2*h);p.vy*=Math.exp(-2.2*h);if(p.down)p.rot+=h*Math.hypot(p.vx,p.vy)*.05;
              if(p.x<LX||p.x>LX+LW){p.vx*=-.3;p.x=A.clamp(p.x,LX,LX+LW)}}
            for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++){const a=pins[i],b=pins[j];if(a.gone||b.gone)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<PINR*2&&d>0){const nx=dx/d,ny=dy/d,o=(PINR*2-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;
              const rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rv>0){a.vx-=nx*rv*.9;a.vy-=ny*rv*.9;b.vx+=nx*rv*.9;b.vy+=ny*rv*.9}if(rv>45){if(!a.down&&Math.hypot(a.vx,a.vy)>40)a.down=true;if(!b.down&&Math.random()<.85)b.down=true}}}}
          const moving=pins.some(p=>!p.gone&&Math.hypot(p.vx,p.vy)>6);if(!ball&&!moving){wait+=dt;if(wait>.5){wait=0;phase='wait';settle()}}else wait=0}
        else if(phase==='wait')phase='pos';
      },
      hud(){return[['frame',Math.min(FRAMES,frame+1)+'/'+FRAMES],['roll',String(roll+1)],['score',String(score)]]},
      draw(ctx,vh){
        ctx.fillStyle='#2a6f8f';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#14303a55';ctx.fillRect(LX-16,0,LW+32,vh);
        ctx.fillStyle='#c79a6b';ctx.fillRect(LX,0,LW,vh);ctx.strokeStyle='#a87d52';ctx.lineWidth=1;for(let x=LX+20;x<LX+LW;x+=20){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,vh);ctx.stroke()}
        ctx.fillStyle='#8a6247';for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(W/2+(i-2)*24,foot()-150);ctx.lineTo(W/2+(i-2)*24-6,foot()-140);ctx.lineTo(W/2+(i-2)*24+6,foot()-140);ctx.fill()}
        for(const p of pins){if(p.gone)continue;ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(0,4,PINR,PINR*.5,0,0,7);ctx.fill();
          if(p.down){ctx.rotate(p.rot+Math.atan2(p.vy,p.vx));ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.roundRect(-PINR*1.5,-PINR*.6,PINR*3,PINR*1.2,4);ctx.fill();ctx.fillStyle='#c8553d';ctx.fillRect(PINR*.4,-PINR*.6,3,PINR*1.2)}
          else{ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.arc(0,0,PINR,0,7);ctx.fill();ctx.strokeStyle='#c8553d';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,PINR*.6,0,7);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-2,-2,2,0,7);ctx.fill()}ctx.restore()}
        const bx=ball?ball.x:LX+BALLR+pos*(LW-2*BALLR),by=ball?ball.y:foot();
        if(phase==='ang'){ctx.strokeStyle='#ffffffaa';ctx.setLineDash([6,6]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+Math.sin(ang)*300,by-Math.cos(ang)*300);ctx.stroke();ctx.setLineDash([])}
        if(phase==='pos'){ctx.fillStyle='#ffffff40';ctx.fillRect(LX,foot()-2,LW,4)}
        if(ball||phase==='pos'||phase==='ang'){ctx.fillStyle='#6b4a36';ctx.beginPath();ctx.arc(bx,by,BALLR,0,7);ctx.fill();ctx.fillStyle='#4a3326';for(const [ox,oy] of [[-3,-3],[3,-3],[0,2]]){ctx.beginPath();ctx.arc(bx+ox,by+oy,1.6,0,7);ctx.fill()}}
        if(!ball){ctx.save();ctx.translate(bx,foot()+40);A.drawAvatar(ctx,env.look,1,0);ctx.restore()}
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 34px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.1);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,vh*.42-p.t*20);ctx.fillStyle='#ffc93c';ctx.fillText(p.txt,W/2,vh*.42-p.t*20)}ctx.globalAlpha=1;
        ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle='#fff';if(phase==='pos')ctx.fillText('Press to lock your spot',W/2,vh-12);if(phase==='ang')ctx.fillText('Press to roll',W/2,vh-12);
        ctx.textAlign='left';ctx.font='800 11px Nunito,sans-serif';lines.forEach((l,i)=>{ctx.fillStyle='#0e2f3a99';ctx.fillRect(6,20+i*20,52,17);ctx.fillStyle='#fff';ctx.fillText((i+1)+': '+l,10,32+i*20)})
      }
    };
  }
});
})();
