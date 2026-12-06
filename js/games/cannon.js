// Cannon Clash: four ships, one harbour. Sail left and right, fire cannonballs, last ship afloat wins.
(()=>{
const A=Arcade,W=A.W,HP=4,BALL=270,HIT=20;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},aim:.5,rate:[2.4,3.4],pace:.6},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},aim:.35,rate:[2.1,3],pace:.7},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},aim:.25,rate:[1.8,2.7],pace:.8}
];
A.register({
  id:'cannon',name:'Cannon Clash',tag:'Sail your ship, dodge cannonballs and sink the three CPU ships.',
  blurb:'Four ships in one harbour. Sail left and right to dodge, and fire at the rival you are aiming at. Each ship takes 4 hits. Last ship afloat wins.',
  how:['Sail with the arrow keys or A and D','Fire with Space','Up or W switches which ship you aim at','Power-ups and automatic upgrades work here'],
  pad:['left','up','right','jump'],jumpLabel:'Fire',topdown:true,powers:true,fmt:s=>['','4th','3rd','2nd','1st'][s]||'',
  thumb(c,w,h){c.fillStyle='#2a6f8f';c.fillRect(0,0,w,h);const ship=(x,y,col)=>{c.fillStyle='#6b4a36';c.beginPath();c.moveTo(x-16,y);c.lineTo(x+16,y);c.lineTo(x+11,y+8);c.lineTo(x-11,y+8);c.fill();c.fillStyle=col;c.beginPath();c.moveTo(x,y-18);c.lineTo(x+12,y-2);c.lineTo(x,y-2);c.fill()};
    ship(30,24,'#e8602c');ship(90,24,'#5b7fd1');ship(60,76,A.S.look.body||'#ffc93c');c.fillStyle='#14303a';c.beginPath();c.arc(70,48,4,0,7);c.fill();c.fillStyle='#ffffffaa';c.beginPath();c.arc(32,20,8,0,7);c.fill()},
  create(env){A.tune(RIVALS,{rate:'t'});
    const st=env.stats;
    const mk=(name,look,x,y,col)=>({name,look,x,y,home:y,col,hp:HP,out:false,vx:0,cd:1.5,dir:1,sink:0,face:1,hitT:0});
    const me=mk('You',env.look,W/2,0,env.look.body||'#ffc93c');me.isMe=true;me.hp=HP+1+st.hearts;me.max=150*st.speed;
    const cpus=RIVALS.map((r,i)=>{const b=mk(r.name,r.look,[70,W/2,W-70][i],0,r.look.body);b.ai=r;b.max=110*r.pace;b.dir=i%2?1:-1;b.cd=A.rnd(1.5,3);return b});
    const all=[me,...cpus];
    let balls=[],parts=[],pops=[],pre=1.6,done=false,t=0,order=[],tgt=0,prevUp=false,built=0;
    function build(){const vh=env.viewH;built=vh;me.y=me.home=vh-70;cpus[0].y=cpus[0].home=110;cpus[1].y=cpus[1].home=60;cpus[2].y=cpus[2].home=160}
    build();
    const live=()=>all.filter(b=>!b.out);
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x,y:b.y}),cpuWants:()=>true});
    function fire(b,target,err){const lead=target.vx*Math.hypot(target.x-b.x,target.y-b.y)/BALL;const tx=target.x+lead+A.rnd(-1,1)*err*80,ty=target.y;const dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy)||1;
      balls.push({x:b.x,y:b.y-6,vx:dx/d*BALL,vy:dy/d*BALL,from:b,t:0});b.cd=b.isMe?Math.max(.5,1/st.speed):A.rnd(...b.ai.rate);A.puff(parts,b.x+dx/d*16,b.y-6+dy/d*16,8,'#ffffffcc',90)}
    function sink(b){b.out=true;b.sink=0;order.unshift(b);A.puff(parts,b.x,b.y,30,'#bfe9ee',200);pops.push({x:b.x,y:b.y-40,t:0,txt:b.isMe?'Sunk!':b.name+' sunk!'});
      const l=live();if(me.out||l.length===1)finish()}
    function finish(){if(done)return;done=true;const place=me.out?live().length+1:1;
      const ranking=[...live(),...order];
      env.finish({place,score:5-place,big:['1st','2nd','3rd','4th'][place-1],title:place===1?'Admiral of the harbour!':'Ship sunk',
        extra:`<ol class="stand">${ranking.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.out?'sunk':'afloat'}</span></li>`).join('')}</ol>`,gold:[50,28,14,5][place-1]+(HP*3-cpus.reduce((s,c)=>s+Math.max(0,c.hp),0))*3,delay:1100})}
    return{
      get dbg(){return{me,cpus,balls}},
      update(dt){
        parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1.1);t+=dt;
        for(const b of all){if(b.out)b.sink+=dt;b.hitT-=dt}
        if(pre>0){if(Math.abs(env.viewH-built)>2)build();pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        PW.update(dt,true);
        const k=env.keys,targets=cpus.filter(c=>!c.out);if(k.up&&!prevUp)tgt++;prevUp=k.up;const T=targets.length?targets[tgt%targets.length]:null;
        const dir=(k.right?1:0)-(k.left?1:0),f=PW.factor(me);me.vx+=((me.frozen>0?0:dir*me.max*f)-me.vx)*Math.min(1,5*dt);
        me.cd-=dt;if(env.pressed()&&me.cd<=0&&me.frozen<=0&&T)fire(me,T,0);
        for(const c of cpus){if(c.out)continue;const fc=PW.factor(c);c.cd-=dt*Math.abs(fc);
          if(Math.random()<dt*.5)c.dir=-c.dir;if(c.x<40)c.dir=1;if(c.x>W-40)c.dir=-1;
          for(const bl of balls)if(bl.from!==c&&bl.vy<0===(bl.y>c.y)&&Math.abs(bl.y-c.y)<90&&Math.abs(bl.x-c.x)<30&&Math.random()<dt*3)c.dir=bl.x<c.x?1:-1;
          c.vx+=(c.dir*c.max*fc-c.vx)*Math.min(1,3*dt);
          if(c.cd<=0&&c.frozen<=0){const opts=live().filter(o=>o!==c),pick=Math.random()<.34&&!me.out?me:opts[Math.random()*opts.length|0];if(pick)fire(c,pick,c.ai.aim)}}
        for(const b of all){if(b.out)continue;b.x=A.clamp(b.x+b.vx*dt,26,W-26);if(Math.abs(b.vx)>5)b.face=Math.sign(b.vx)}
        for(const bl of balls){bl.t+=dt;bl.x+=bl.vx*dt;bl.y+=bl.vy*dt;
          for(const b of all){if(b.out||b===bl.from)continue;if(Math.abs(bl.x-b.x)<HIT&&Math.abs(bl.y-b.y)<HIT*.7){bl.done=true;
            if(b.isMe&&PW.shield>0){PW.shield--;pops.push({x:b.x,y:b.y-30,t:0,txt:'Blocked!'});break}
            b.hp--;b.hitT=.3;A.puff(parts,bl.x,bl.y,14,'#e8602c',160);pops.push({x:b.x,y:b.y-30,t:0,txt:'-1'});if(b.hp<=0)sink(b);break}}
          if(bl.y<-20||bl.y>env.viewH+20||bl.x<-20||bl.x>W+20){bl.done=true}}
        balls=balls.filter(b=>!b.done);
      },
      hud(){return[['hull',String(Math.max(0,me.hp))],['ships left',String(live().length)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;ctx.fillStyle='#2a6f8f';ctx.fillRect(0,0,W,vh);ctx.strokeStyle='#bfe9ee33';ctx.lineWidth=2;
        for(let i=0;i<14;i++){const y=20+i*vh/14;ctx.beginPath();for(let x=0;x<=W;x+=12)ctx.lineTo(x,y+Math.sin(x*.04+tt*1.5+i)*4);ctx.stroke()}
        const targets=cpus.filter(c=>!c.out),T=targets.length?targets[tgt%targets.length]:null;
        if(T&&!me.out){ctx.strokeStyle='#ffe48a88';ctx.setLineDash([5,6]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(me.x,me.y-6);ctx.lineTo(T.x,T.y);ctx.stroke();ctx.setLineDash([]);
          ctx.strokeStyle='#ffe48a';ctx.beginPath();ctx.arc(T.x,T.y-4,26+Math.sin(tt*6)*2,0,7);ctx.stroke()}
        for(const b of all){const sk=b.out?Math.min(1,b.sink):0;if(sk>=1)continue;const y=b.y+Math.sin(tt*2+b.x*.02)*2+sk*24;ctx.save();ctx.globalAlpha=1-sk;ctx.translate(b.x,y);if(b.hitT>0)ctx.translate(A.rnd(-2,2),0);
          ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(0,10,24,6,0,0,7);ctx.fill();
          ctx.fillStyle='#6b4a36';ctx.beginPath();ctx.moveTo(-24,0);ctx.lineTo(24,0);ctx.lineTo(17,11);ctx.lineTo(-17,11);ctx.closePath();ctx.fill();ctx.fillStyle='#8a6247';ctx.fillRect(-24,0,48,3);
          ctx.fillStyle='#4a3326';ctx.fillRect(-1.5,-30,3,30);ctx.fillStyle=b.col;ctx.beginPath();ctx.moveTo(1.5,-30);ctx.lineTo(18*b.face,-8);ctx.lineTo(1.5,-8);ctx.fill();
          ctx.save();ctx.translate(-12*b.face,0);ctx.scale(.7,.7);A.drawAvatar(ctx,b.look,b.face,0,false);ctx.restore();
          for(let i=0;i<Math.max(0,b.hp);i++){ctx.fillStyle=b.isMe?'#ffc93c':'#f08a8a';ctx.fillRect(-12+i*7,16,5,4)}
          ctx.restore();ctx.globalAlpha=1;
          if(!b.out){ctx.fillStyle='#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(b.isMe?'You':b.name,b.x,y+32)}}
        for(const bl of balls){ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(bl.x,bl.y,4.5,0,7);ctx.fill();ctx.fillStyle='#ffffff30';ctx.beginPath();ctx.arc(bl.x-bl.vx*.03,bl.y-bl.vy*.03,3,0,7);ctx.fill()}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,vh-22);
        ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.1);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*25);ctx.fillStyle='#ffc93c';ctx.fillText(p.txt,p.x,p.y-p.t*25)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 44px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';const bt=pre>.5?'Ready...':'Fire!';ctx.strokeText(bt,W/2,vh*.45);ctx.fillStyle='#ffc93c';ctx.fillText(bt,W/2,vh*.45)}
      }
    };
  }
});
})();
