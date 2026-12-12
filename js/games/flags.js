// Signal Flags: watch the sailor raise flags in order, then repeat the pattern. It grows by one each round.
(()=>{
const A=Arcade,W=A.W;
const FLAGS=[{k:'up',name:'Up',col:'#ffc93c',pat:'cross',tone:523},{k:'left',name:'Left',col:'#c8553d',pat:'half',tone:392},{k:'right',name:'Right',col:'#2a7f8f',pat:'dot',tone:659},{k:'down',name:'Down',col:'#5b7fd1',pat:'stripe',tone:330}];
let actx=null;
function beep(f,ok=true){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.type=ok?'triangle':'sawtooth';o.frequency.value=ok?f:120;
  g.gain.setValueAtTime(.12,actx.currentTime);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+.35);o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+.36)}catch(e){}}
function flag(ctx,F,x,y,s,lit){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.globalAlpha=lit?1:.45;
  ctx.fillStyle=F.col;ctx.fillRect(0,0,40,28);ctx.fillStyle='#f4f1e8';
  if(F.pat==='cross'){ctx.fillRect(16,0,8,28);ctx.fillRect(0,10,40,8)}else if(F.pat==='half'){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(40,28);ctx.lineTo(0,28);ctx.fill()}
  else if(F.pat==='dot'){ctx.beginPath();ctx.arc(20,14,7,0,7);ctx.fill()}else{ctx.fillRect(0,9,40,4);ctx.fillRect(0,17,40,4)}
  ctx.strokeStyle='#0004';ctx.lineWidth=1;ctx.strokeRect(.5,.5,39,27);ctx.restore()}
A.register({
  id:'flags',name:'Signal Flags',tag:'Watch the flag signals, then repeat them. The pattern grows every round.',
  blurb:'The harbour master signals with flags. Watch the order, then repeat it with the arrow keys. Each round adds one more flag.',
  how:['Watch which flags go up, in order','Repeat with the arrow keys or the buttons','Each flag is a direction: up, left, right, down','Extra hearts let you retry a round. 3 gold per round'],
  pad:['left','up','down','right'],topdown:true,fmt:s=>s+' rounds',
  thumb(c,w,h){c.fillStyle='#bfe2ea';c.fillRect(0,0,w,h);c.fillStyle='#6b4a36';c.fillRect(0,h-14,w,14);c.fillStyle='#33415c';c.fillRect(58,6,3,h-20);
    flag(c,FLAGS[0],62,8,.6,true);flag(c,FLAGS[1],20,24,.6,false);flag(c,FLAGS[2],78,30,.6,false);flag(c,FLAGS[3],30,48,.6,true);
    c.save();c.translate(46,h-14);c.scale(.9,.9);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const st=env.stats;
    let seq=[],phase='show',i=0,timer=1,lit=-1,litT=0,round=0,hearts=1+st.hearts,done=false,parts=[],msg='',msgT=0,prev={};
    const add=()=>seq.push(Math.random()*4|0);
    add();add();
    function show(){phase='show';i=0;timer=.9;lit=-1}
    function light(n){lit=n;litT=.35;beep(FLAGS[n].tone)}
    return{
      update(dt){
        parts=A.stepParts(parts,dt);litT-=dt;if(litT<=0)lit=-1;msgT-=dt;env.pressed();
        const k=env.keys,edges=FLAGS.map((F,n)=>k[F.k]&&!prev[F.k]);for(const F of FLAGS)prev[F.k]=k[F.k];
        if(done)return;
        const speed=Math.max(.28,.6-round*.025);
        if(phase==='show'){timer-=dt;if(timer<=0){if(i<seq.length){light(seq[i]);i++;timer=speed+.12}else{phase='input';i=0;msg='Your turn';msgT=1}}return}
        if(phase==='input'){const n=edges.indexOf(true);if(n<0)return;
          if(n===seq[i]){light(n);i++;if(i>=seq.length){round++;msg=['Nice!','Great!','Sharp eyes!','Ship-shape!'][round%4];msgT=1;A.puff(parts,W/2,120,14,'#ffc93c',140);add();phase='wait';timer=.9}}
          else{beep(0,false);lit=-1;hearts--;if(hearts<=0){done=true;env.finish({score:round,big:round+(round===1?' round':' rounds'),title:'Wrong flag!',lines:[`The pattern was ${seq.length} flags long`],gold:round*3,delay:900})}
            else{msg='Oops! Watch again';msgT=1.2;phase='wait';timer=1.2}}}
        if(phase==='wait'){timer-=dt;if(timer<=0)show()}
      },
      hud(){return[['round',String(round+1)],['hearts','♥'.repeat(Math.max(0,hearts))||'0']]},
      draw(ctx,vh){
        const tt=performance.now()/1000,deck=vh-70,mx=W/2,topY=60;
        const sky=ctx.createLinearGradient(0,0,0,vh);sky.addColorStop(0,'#8fd0dc');sky.addColorStop(1,'#e8f6f4');ctx.fillStyle=sky;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffffffaa';for(let j=0;j<4;j++){const x=(j*120+tt*8)%(W+120)-60;ctx.beginPath();ctx.ellipse(x,40+j*30,36,10,0,0,7);ctx.fill()}
        ctx.fillStyle='#1f6f80';ctx.fillRect(0,deck+10,W,vh);ctx.fillStyle='#6b4a36';ctx.fillRect(0,deck,W,12);A.tex(ctx,'wood',0,deck,W,12);ctx.fillStyle='#8a6247';ctx.fillRect(0,deck,W,3);
        ctx.fillStyle='#33415c';ctx.fillRect(mx-3,topY,6,deck-topY);ctx.fillRect(mx-80,topY+30,160,4);ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(mx,topY,6,0,7);ctx.fill();
        const spots={up:[mx-20,topY+6],left:[mx-130,topY+70],right:[mx+50,topY+70],down:[mx-20,topY+170]};
        const s=Math.min(1.8,(vh-160)/220);
        FLAGS.forEach((F,n)=>{const [x,y]=spots[F.k];const up=lit===n;flag(ctx,F,x,y-(up?14:0),up?s*1.15:s*.9,up||phase==='input');
          ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.textAlign='center';ctx.fillText({up:'▲',left:'◀',right:'▶',down:'▼'}[F.k],x+20*s*.9,y+28*s+14)});
        ctx.save();ctx.translate(mx+40,deck);ctx.scale(1.6,1.6);A.drawAvatar(ctx,env.look,-1,lit>=0?-.08:0);ctx.restore();
        // progress dots
        for(let j=0;j<seq.length;j++){ctx.fillStyle=phase==='input'&&j<i?'#ffc93c':'#0e2f3a33';ctx.beginPath();ctx.arc(W/2-(seq.length-1)*7+j*14,deck+40,4,0,7);ctx.fill()}
        A.drawParts(ctx,parts);
        if(msgT>0||phase==='show'){const t2=phase==='show'&&msgT<=0?'Watch...':msg;ctx.font='400 30px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(t2,W/2,deck-24);ctx.fillStyle='#ffc93c';ctx.fillText(t2,W/2,deck-24)}
      }
    };
  }
});
})();
