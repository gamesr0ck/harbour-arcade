// Shell Shuffle: watch the pearl go under a shell, follow the shuffle, then pick the right shell.
(()=>{
const A=Arcade,W=A.W;
A.register({
  id:'shuffle',name:'Shell Shuffle',tag:'Keep your eye on the pearl while the shells shuffle, then pick!',
  blurb:'A pearl hides under one shell. The shells shuffle, faster every round, and later more shells join. Pick the shell with the pearl. Three wrong picks and the game is over.',
  how:['Watch which shell the pearl goes under','Tap a shell, or pick with Left/Right and Space','Rounds get faster; 4 shells from round 5, 5 shells from round 10','Quick laces slow the shuffle a little'],
  pad:['left','right','jump'],jumpLabel:'Pick',grid:true,fmt:s=>s+(s===1?' round':' rounds'),
  thumb(c,w,h){c.fillStyle='#2a8a96';c.fillRect(0,0,w,h);c.fillStyle='#e9cf98';c.fillRect(0,40,w,h);for(const x of[25,60,95]){c.fillStyle='#f4d6c4';c.beginPath();c.arc(x,62,15,Math.PI,0);c.fill();c.strokeStyle='#d99a8a';c.beginPath();c.moveTo(x,62);c.lineTo(x,48);c.moveTo(x,62);c.lineTo(x-10,52);c.moveTo(x,62);c.lineTo(x+10,52);c.stroke()}
    c.fillStyle='#fff';c.beginPath();c.arc(60,74,5,0,7);c.fill()},
  create(env){
    const st=env.stats;
    let n=3,shells=[],pearl=0,phase='show',pt=0,swaps=[],cur=0,round=0,lives=3+st.hearts,done=false,parts=[],pops=[],sel=1,result=null,prev={},swapDur=.5;
    const slotX=i=>W/2+(i-(n-1)/2)*Math.min(90,(W-40)/n);
    const baseY=()=>env.viewH*.55;
    function setup(){n=round>=9?5:round>=4?4:3;shells=Array.from({length:n},(_,i)=>({slot:i,x:slotX(i),y:0,lift:1}));pearl=Math.random()*n|0;phase='show';pt=1.2;sel=Math.floor(n/2);result=null;
      const count=4+round*1.4|0;swapDur=Math.max(.16,.5-round*.03)*Math.sqrt(st.speed)**.5;swaps=[];for(let i=0;i<count;i++){const a=Math.random()*n|0;let b=Math.random()*(n-1)|0;if(b>=a)b++;swaps.push([a,b])}cur=0}
    setup();
    const shellAt=slot=>shells.findIndex(s=>s.slot===slot);
    function pick(slot){if(phase!=='pick')return;const i=shellAt(slot);phase='reveal';pt=1.3;result=i===pearl;shells.forEach(s=>s.lift=0);
      if(result){round++;A.puff(parts,slotX(slot),baseY(),16,'#ffe48a',150);pops.push({t:0,txt:'Correct!'})}else{lives--;pops.push({t:0,txt:'Not that one!',bad:1})}}
    function end(){done=true;env.finish({score:round,big:round+(round===1?' round':' rounds'),title:round>=12?'Eagle eyes!':'Lost the pearl!',lines:[`Up to ${n} shells`],gold:round*4,delay:600})}
    return{
      get dbg(){return{phase,pearl,shells,n,round}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.1);const pr=env.pressed();if(done){env.taps.length=0;return}
        for(const s of shells){s.lift+=((phase==='show'||phase==='reveal'?1:0)-s.lift)*Math.min(1,dt*8)}
        if(phase==='show'){pt-=dt;if(pt<=0){phase='shuffle';pt=0}}
        else if(phase==='shuffle'){pt+=dt/swapDur;const [a,b]=swaps[cur],ia=shellAt(a),ib=shellAt(b),k=Math.min(1,pt);
          const xa=slotX(a),xb=slotX(b);shells[ia].x=xa+(xb-xa)*k;shells[ia].y=-Math.sin(k*Math.PI)*24;shells[ib].x=xb+(xa-xb)*k;shells[ib].y=Math.sin(k*Math.PI)*24;
          if(pt>=1){shells[ia].slot=b;shells[ib].slot=a;shells[ia].y=shells[ib].y=0;pt=0;cur++;if(cur>=swaps.length){phase='pick';env.taps.length=0}}}
        else if(phase==='pick'){const k=env.keys;if(k.left&&!prev.left)sel=Math.max(0,sel-1);if(k.right&&!prev.right)sel=Math.min(n-1,sel+1);prev.left=k.left;prev.right=k.right;
          if(pr)pick(sel);for(const tp of env.taps.splice(0)){if(tp.x==null)continue;let best=0,bd=1e9;for(let i=0;i<n;i++){const d=Math.abs(slotX(i)-tp.x);if(d<bd){bd=d;best=i}}if(bd<45&&Math.abs(tp.y-baseY())<70){sel=best;pick(best)}}}
        else if(phase==='reveal'){pt-=dt;if(pt<=0){if(lives<=0)end();else setup()}}
        env.taps.length=0;
      },
      hud(){return[['round',String(round+1)],['shells',String(n)],['lives','♥'.repeat(Math.max(0,lives))]]},
      draw(ctx,vh){
        const tt=performance.now()/1000,by=baseY();ctx.fillStyle='#2a8a96';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#8a6247';ctx.fillRect(10,by-30,W-20,120);ctx.fillStyle='#6b4a36';ctx.fillRect(10,by+86,W-20,8);
        ctx.fillStyle='#a87d52';for(let x=20;x<W-20;x+=24)ctx.fillRect(x,by-30,2,116);
        const ps=shells[pearl];if(ps){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ps.x,by+22,7,0,7);ctx.fill();ctx.fillStyle='#bfe9ee';ctx.beginPath();ctx.arc(ps.x-2,by+20,2,0,7);ctx.fill()}
        for(const s of shells){const x=s.x,y=by+s.y-s.lift*36;ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(x,by+30,24,6,0,0,7);ctx.fill();
          ctx.fillStyle='#f4d6c4';ctx.beginPath();ctx.moveTo(x-26,y+28);ctx.arc(x,y+28,26,Math.PI,0);ctx.fill();ctx.strokeStyle='#d99a8a';ctx.lineWidth=2;for(const a of[-1.2,-.6,0,.6,1.2]){ctx.beginPath();ctx.moveTo(x,y+28);ctx.lineTo(x+Math.sin(a)*24,y+28-Math.cos(a)*24);ctx.stroke()}}
        if(phase==='pick'){const x=slotX(sel);ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.moveTo(x,by+50);ctx.lineTo(x-9,by+64);ctx.lineTo(x+9,by+64);ctx.fill();ctx.font='800 14px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('Where is the pearl?',W/2,by-60)}
        if(phase==='show'){ctx.font='800 14px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('Watch the pearl!',W/2,by-60)}
        ctx.save();ctx.translate(W/2,by+150);A.drawAvatar(ctx,env.look,1,0);ctx.restore();
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 30px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.1);ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,by-100-p.t*20);ctx.fillStyle=p.bad?'#f08a8a':'#ffc93c';ctx.fillText(p.txt,W/2,by-100-p.t*20)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
