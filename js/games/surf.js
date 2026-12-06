// Wave Rider: surf across three lanes of waves. Switch lanes, hop rocks, grab coins.
(()=>{
const A=Arcade,W=A.W,PX=80;
A.register({
  id:'surf',name:'Wave Rider',tag:'Surf three lanes of waves. Switch lanes, hop the rocks, grab coins.',
  blurb:'Your surfboard rides faster and faster. Switch between three lanes to dodge rocks and buoys, or hop over them. Ramps launch you high for bonus coins. Three wipeouts and you are done.',
  how:['Up and Down (or W and S) switch lanes','Space hops over a rock','Ramps launch you: coins up high are worth 3','Extra hearts give more wipeouts'],
  pad:['up','down','jump'],jumpLabel:'Hop',topdown:true,fmt:s=>s+' m',
  thumb(c,w,h){c.fillStyle='#2a8a96';c.fillRect(0,0,w,h);c.strokeStyle='#bfe9ee';c.lineWidth=2;for(const y of[30,55,80]){c.beginPath();for(let x=0;x<=w;x+=6)c.lineTo(x,y+Math.sin(x*.15)*2);c.stroke()}
    c.fillStyle='#6f7c89';c.beginPath();c.arc(95,52,8,Math.PI,0);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.arc(70,28,4,0,7);c.fill();c.fillStyle='#e8602c';c.fillRect(22,58,30,4);c.save();c.translate(36,58);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats;
    let lane=1,ly=0,z=0,vz=0,things=[],parts=[],pops=[],dist=0,coins=0,lives=3+st.hearts,hurt=0,done=false,t=0,spawn=1,prev={},ramp=0;
    const laneY=i=>{const vh=env.viewH;return vh*.35+i*vh*.18};ly=laneY(1);
    function end(){done=true;const d=Math.floor(dist);env.finish({score:d,big:d+' m',title:d>=1500?'Wave master!':'Wipeout!',lines:[`${coins} coins grabbed`],gold:Math.floor(d/50+coins/2),delay:700})}
    return{
      get dbg(){return{lane,things,z,dist}},
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.8);hurt=Math.max(0,hurt-dt);
        const pr=env.pressed();if(done)return;
        const k=env.keys;if(k.up&&!prev.up&&lane>0)lane--;if(k.down&&!prev.down&&lane<2)lane++;prev.up=k.up;prev.down=k.down;
        ly+=(laneY(lane)-ly)*Math.min(1,14*dt);
        if(pr&&z<=0){vz=330*Math.sqrt(st.jump);z=.01}
        if(z>0||vz>0){vz-=900*dt;z+=vz*dt;if(z<=0){z=0;vz=0;if(ramp){ramp=0}}}
        const sp=170+Math.min(260,dist/6);dist+=sp*dt/10;
        spawn-=dt;if(spawn<=0){spawn=A.rnd(.45,.85)*Math.max(.55,1-dist/3000);const L=Math.random()*3|0,r=Math.random();
          if(r<.42){things.push({k:'rock',lane:L,x:W+30});if(Math.random()<Math.min(.6,dist/2500))things.push({k:'rock',lane:(L+1+(Math.random()*2|0))%3,x:W+30})}else if(r<.52)things.push({k:'ramp',lane:L,x:W+30});else{for(let i=0;i<4;i++)things.push({k:'coin',lane:L,x:W+30+i*26,high:Math.random()<.25})}}
        for(const o of things){o.x-=sp*dt;if(o.got||Math.abs(o.x-PX)>16)continue;if(o.lane!==lane)continue;
          if(o.k==='coin'){if(o.high?z>60:z<40){o.got=true;const v=o.high?3:1;coins+=v;A.puff(parts,o.x,laneY(o.lane)-(o.high?80:14),6,'#ffc93c',80)}}
          else if(o.k==='ramp'){if(z<10){vz=560;z=.01;ramp=1;o.got=true;pops.push({x:PX,y:ly-40,t:0,txt:'Air!'})}}
          else if(o.k==='rock'&&z<22&&hurt<=0){hurt=1.2;lives--;o.got=true;A.puff(parts,PX,ly,16,'#f4f1e8',150);pops.push({x:PX,y:ly-30,t:0,txt:'Wipeout!'});if(lives<=0){end();return}}}
        things=things.filter(o=>o.x>-40&&!(o.got&&o.k==='coin'));
      },
      hud(){return[['distance',Math.floor(dist)+' m'],['coins',String(coins)],['lives','♥'.repeat(Math.max(0,lives))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000,g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#f2a07a');g.addColorStop(.25,'#9ad0f0');g.addColorStop(.3,'#2a8a96');g.addColorStop(1,'#173c4a');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        for(let i=0;i<3;i++){const y=laneY(i);ctx.strokeStyle='#bfe9ee88';ctx.lineWidth=3;ctx.beginPath();for(let x=0;x<=W;x+=8)ctx.lineTo(x,y+8+Math.sin(x*.05+tt*4+i)*3);ctx.stroke()}
        const ord=[...things].sort((a,b)=>a.lane-b.lane);
        for(const o of ord){if(o.got&&o.k!=='ramp')continue;const y=laneY(o.lane);
          if(o.k==='rock'){ctx.fillStyle='#6f7c89';ctx.beginPath();ctx.moveTo(o.x-16,y+8);ctx.lineTo(o.x-8,y-12);ctx.lineTo(o.x+6,y-16);ctx.lineTo(o.x+16,y+8);ctx.fill();ctx.fillStyle='#9aa7b4';ctx.beginPath();ctx.moveTo(o.x-8,y-12);ctx.lineTo(o.x+6,y-16);ctx.lineTo(o.x,y-4);ctx.fill()}
          else if(o.k==='ramp'){ctx.fillStyle='#8a6247';ctx.beginPath();ctx.moveTo(o.x-18,y+8);ctx.lineTo(o.x+18,y-14);ctx.lineTo(o.x+18,y+8);ctx.fill();ctx.fillStyle='#ffc93c';ctx.fillRect(o.x-14,y+2,30,2)}
          else{const cy=y-(o.high?80:14);ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.ellipse(o.x,cy,6*Math.abs(Math.cos(tt*4+o.x*.05))+1,6,0,0,7);ctx.fill()}}
        ctx.save();ctx.translate(PX,ly-z);if(hurt>0&&Math.floor(hurt*10)%2)ctx.globalAlpha=.4;ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(0,z+8,22,4,0,0,7);ctx.fill();
        ctx.rotate(z>0?-vz/2000:Math.sin(tt*5)*.04);ctx.fillStyle='#e8602c';ctx.beginPath();ctx.ellipse(0,2,24,4,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(-18,1,36,1.5);A.drawAvatar(ctx,env.look,1,0,false);ctx.restore();ctx.globalAlpha=1;
        if(z<=0&&Math.random()<.5)parts.push({x:PX-20,y:ly+4,vx:-80,vy:-30,life:.3,c:'#ffffffaa'});
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 20px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
