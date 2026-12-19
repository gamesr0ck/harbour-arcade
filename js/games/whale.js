// Whale Watch: whales and dolphins surface for a moment. Tap them to snap a photo before they dive.
(()=>{
const A=Arcade,W=A.W,TIME=45;
const KINDS=[{k:'dolphin',pts:1,life:1.4,w:22},{k:'whale',pts:3,life:1.8,w:36},{k:'orca',pts:5,life:1.1,w:28},{k:'narwhal',pts:10,life:.8,w:24}];
A.register({
  id:'whale',name:'Whale Watch',tag:'Snap photos of whales and dolphins before they dive back down.',
  blurb:'Sea creatures pop up all over the bay for just a moment. Tap them, or point the camera with the arrows and press Space, to take a photo. Rare ones score more. Do not snap the rubbish floating by!',
  how:['Tap a creature to photograph it','Or move the camera with the arrows and press Space','Dolphin 1, whale 3, orca 5, narwhal 10','Photographing rubbish costs 3 points'],
  pad:['left','up','down','right','jump'],jumpLabel:'Snap',topdown:true,grid:true,fmt:s=>s+' pts',
  thumb(c,w,h){c.fillStyle='#2a6f8f';c.fillRect(0,0,w,h);c.fillStyle='#33415c';c.beginPath();c.ellipse(60,58,30,12,0,Math.PI,0);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(60,46);c.lineTo(56,30);c.lineTo(66,40);c.fill();
    c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(36,30,48,36);c.fillStyle='#9aa7b4';c.beginPath();c.ellipse(20,24,10,5,0,Math.PI,0);c.fill()},
  create(env){
    const st=env.stats;
    let time=TIME,pre=1,done=false,mobs=[],parts=[],pops=[],score=0,shots=0,hits=0,spawn=.5,cam={x:W/2,y:0},flash=0,best={};
    cam.y=env.viewH/2;
    function spawnOne(){const r=Math.random();const kd=r<.5?KINDS[0]:r<.8?KINDS[1]:r<.95?KINDS[2]:KINDS[3];const trash=Math.random()<.15;
      mobs.push({...(trash?{k:'trash',pts:-3,life:2,w:18}:kd),x:A.rnd(30,W-30),y:A.rnd(70,env.viewH-60),t:0,face:Math.random()<.5?-1:1,life:(trash?2:kd.life)*Math.sqrt(st.speed)**.6})}
    function snap(x,y){shots++;flash=.12;let hit=null,bd=1e9;for(const m of mobs){if(m.got||m.t>m.life)continue;const d=Math.hypot(m.x-x,(m.y-y)*1.4);if(d<m.w+14&&d<bd){bd=d;hit=m}}
      if(hit){hit.got=true;score=Math.max(0,score+hit.pts);if(hit.pts>0){hits++;best[hit.k]=(best[hit.k]||0)+1}pops.push({x:hit.x,y:hit.y-20,t:0,txt:(hit.pts>0?'+':'')+hit.pts,bad:hit.pts<0});A.puff(parts,hit.x,hit.y,hit.pts>0?12:6,hit.pts>0?'#fff':'#9aa7b4',120)}
      else pops.push({x,y,t:0,txt:'Missed',bad:1})}
    function end(){done=true;env.finish({score,big:score+' pts',title:best.narwhal?'Narwhal spotted!':'Album full!',lines:[`${hits} photos, ${shots} snaps`,Object.entries(best).map(([k,n])=>n+' '+k+(n>1?'s':'')).join(', ')||'No animals snapped'],gold:Math.round(score*.45),delay:600})}
    return{
      get dbg(){return{mobs,score}},
      update(dt){
        parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<.8);flash=Math.max(0,flash-dt);
        if(pre>0){pre-=dt;env.pressed();env.taps.length=0;return}
        if(done){env.pressed();env.taps.length=0;return}
        time-=dt;spawn-=dt;if(spawn<=0){spawn=A.rnd(.35,.8);spawnOne()}
        for(const m of mobs)m.t+=dt;mobs=mobs.filter(m=>!m.got&&m.t<m.life+.4);
        const k=env.keys,sp=260*st.speed;cam.x=A.clamp(cam.x+((k.right?1:0)-(k.left?1:0))*sp*dt,20,W-20);cam.y=A.clamp(cam.y+((k.down?1:0)-(k.up?1:0))*sp*dt,50,env.viewH-30);
        if(env.pressed())snap(cam.x,cam.y);for(const tp of env.taps.splice(0)){if(tp.x!=null){cam.x=tp.x;cam.y=tp.y;snap(tp.x,tp.y)}}
        if(time<=0){time=0;end()}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['points',String(score)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000,g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#2a8a96');g.addColorStop(1,'#173c4a');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.strokeStyle='#bfe9ee33';ctx.lineWidth=2;for(let i=0;i<16;i++){const y=30+i*vh/16;ctx.beginPath();for(let x=0;x<=W;x+=12)ctx.lineTo(x,y+Math.sin(x*.04+tt*1.5+i)*3);ctx.stroke()}
        for(const m of mobs){const up=Math.min(1,m.t/.25,Math.max(0,(m.life-m.t)/.25)),y=m.y+(1-up)*14;ctx.save();ctx.translate(m.x,y);ctx.scale(m.face,1);ctx.globalAlpha=.3+.7*up;
          ctx.fillStyle='#ffffff40';ctx.beginPath();ctx.ellipse(0,4,m.w+6,5,0,0,7);ctx.fill();
          if(m.k==='trash'){ctx.fillStyle='#9aa7b4';ctx.fillRect(-8,-8,16,10);ctx.fillStyle='#c8553d';ctx.fillRect(-8,-5,16,3)}
          else{const col={dolphin:'#7f9db4',whale:'#33415c',orca:'#14303a',narwhal:'#9ab0c8'}[m.k];ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,m.w,m.w*.38*up,0,Math.PI,0);ctx.fill();
            if(m.k==='orca'){ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(m.w*.45,-m.w*.15*up,4,2,0,0,7);ctx.fill()}
            if(m.k==='dolphin'||m.k==='orca'){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-4,-m.w*.3*up);ctx.lineTo(2,-m.w*.7*up);ctx.lineTo(6,-m.w*.3*up);ctx.fill()}
            if(m.k==='whale'&&up>.6){ctx.fillStyle='#bfe9ee';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(-m.w*.3+Math.sin(i)*4,-m.w*.4-i*4-Math.sin(tt*6)*2,2,0,7);ctx.fill()}}
            if(m.k==='narwhal'){ctx.strokeStyle='#f4f1e8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(m.w*.8,-2);ctx.lineTo(m.w*1.5,-10*up);ctx.stroke()}
            ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(m.w*.55,-m.w*.12*up,1.6,0,7);ctx.fill()}
          ctx.restore();ctx.globalAlpha=1}
        ctx.strokeStyle='#ffffffcc';ctx.lineWidth=2;const cx=cam.x,cy=cam.y;for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ctx.beginPath();ctx.moveTo(cx+sx*26,cy+sy*14);ctx.lineTo(cx+sx*26,cy+sy*20);ctx.lineTo(cx+sx*18,cy+sy*20);ctx.stroke()}
        ctx.fillStyle='#e8466a';ctx.beginPath();ctx.arc(cx,cy,2,0,7);ctx.fill();
        if(flash>0){ctx.fillStyle=`rgba(255,255,255,${flash*4})`;ctx.fillRect(0,0,W,vh)}
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.8;ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillStyle=p.bad?'#f08a8a':'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        ctx.fillStyle='#6b4a36';ctx.fillRect(0,vh-24,W,24);A.tex(ctx,'wood',0,vh-24,W,24);ctx.save();ctx.translate(W/2,vh-6);A.drawAvatar(ctx,env.look,1,0,false);ctx.restore();
      }
    };
  }
});
})();
