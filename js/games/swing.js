// Rope Swing: swing from rope to rope across 4 worlds to the finish flag. Trampolines, spinning rings,
// snapping ropes, coins, golden parrots, flips in the air and races against CPU swingers.
(()=>{
const A=Arcade,W=A.W,G=1000,TOP=60,N=20;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},think:1.1,err:.34},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},think:.75,err:.22},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},think:.5,err:.14}
];
const WORLDS=[
  {name:'Harbour',sky:['#f2a07a','#c46a8a'],sea:'#2a6f8f',foam:'#bfe9ee',post:'#4a3326',rope:'#e9dcc0',mix:{rope:.75,tramp:.25},gap:0},
  {name:'Jungle vines',sky:['#9fd6a0','#3f7f5a'],sea:'#3d6b4a',foam:'#a9d8a0',post:'#5a3d22',rope:'#6fae3f',mix:{rope:.5,snap:.3,tramp:.2},gap:6},
  {name:'Pirate rigging',sky:['#1d2650','#40306a'],sea:'#14304a',foam:'#7fa6c9',post:'#3b2a20',rope:'#d9c9a0',mix:{rope:.45,ring:.3,snap:.25},gap:10},
  {name:'Volcano',sky:['#4a1a1a','#a8401c'],sea:'#e0521c',foam:'#ffc04a',post:'#2b1d18',rope:'#c9b48a',mix:{rope:.35,ring:.25,snap:.2,tramp:.2},gap:14,lava:true}
];
const KIND_TIP={tramp:'Trampoline! Bounce on it',ring:'Spinning ring! Let go at the top',snap:'Old rope! It snaps if you hang too long'};
A.register({
  id:'swing',name:'Rope Swing',tag:'Swing through 4 worlds to the flag, or race the CPUs.',
  blurb:'Swing from rope to rope and let go at the right moment to fly to the next one. Bounce on trampolines, spin on rings, and hurry off old ropes before they snap. Grab coins and golden parrots, and press Jump in the air to do flips. Reach the flag at the end of each world.',
  how:['Press Space, W, Up or tap to let go','Press again in the air to flip (land a catch for a bonus)','Catch a rope near its bottom end for a Perfect catch','Rings spin you round: let go near the top','Old brown ropes snap after a moment','Trampolines bounce you high and forward'],
  pad:['jump'],jumpLabel:'Let go / Flip',tapJump:true,twoP:true,online:'mirror',fmt:s=>s+' pts',
  opts:[{key:'swingMode',label:'How do you want to play?',items:['Level to the flag','Race vs CPUs','Endless']},
        {key:'swingWorld',label:'Which world?',items:WORLDS.map(w=>w.name)}],
  cpuIf:()=>A.opt('swingMode')===1,
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f2a07a');g.addColorStop(1,'#c46a8a');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#2a6f8f';c.fillRect(0,h-16,w,16);c.fillStyle='#6b4a36';c.fillRect(20,0,6,h-16);c.fillRect(90,0,6,h-16);c.fillRect(20,6,76,4);
    c.strokeStyle='#e9dcc0';c.lineWidth=2;c.beginPath();c.moveTo(50,10);c.lineTo(36,56);c.moveTo(80,10);c.lineTo(84,60);c.stroke();
    c.strokeStyle='#ffd34a';c.lineWidth=3;c.beginPath();c.arc(108,30,10,0,7);c.stroke();c.fillStyle='#ffd34a';c.beginPath();c.arc(64,24,4,0,7);c.fill();
    c.save();c.translate(38,78);A.drawAvatar(c,A.S.look,1,-.1,false);c.restore()},
  create(env){
    A.tune(RIVALS);
    const st=env.stats,two=env.two,mode=two?1:A.opt('swingMode'),endless=mode===2,race=mode===1,w0=endless?0:A.opt('swingWorld');
    const guest=()=>A.net&&A.net.game==='swing'&&A.net.role==='guest';let finT=0;
    let items=[],cam=0,score=0,lives=race?99:3+st.hearts,done=false,parts=[],pops=[],t=0,coins=[],banner=null,best=0,tips={};
    const sea=()=>env.viewH-40;
    const pick=mix=>{let r=Math.random(),k;for(k in mix){r-=mix[k];if(r<=0)return k}return k};
    function worldOf(i){return endless?Math.floor(i/12)%4:w0}
    function add(){
      const i=items.length,last=items[i-1],wd=WORLDS[worldOf(i)];
      let k=i===0?'rope':(!endless&&i===N)?'flag':pick(wd.mix);
      if(last&&last.k==='tramp'&&k==='tramp')k='rope';
      if(i===1&&k!=='rope'&&k!=='snap')k='rope';
      const gap=last?A.rnd(128,170)+wd.gap+(endless?Math.min(50,i*1.6):0)+(last.k==='tramp'?20:0):0;
      const x=(last?last.x:60)+gap,maxL=Math.min(230,sea()-TOP-60),it={k,x,w:worldOf(i),broken:0};
      if(k==='ring'){it.R=42;it.cy=TOP+A.rnd(80,Math.min(140,sea()-TOP-120));it.sp=A.rnd(5.2,6.4);it.L=it.cy-TOP}
      else if(k==='tramp'){it.y=sea()-56;it.hw=36}
      else it.L=k==='flag'?Math.min(200,maxL):A.rnd(150,maxL);
      items.push(it);
      // coins along the gap and sometimes a golden parrot
      if(last&&i>1){const mx=(last.x+x)/2,cy=TOP+A.rnd(90,Math.min(180,sea()-TOP-90));
        for(let c=-1;c<=1;c++)coins.push({x:mx+c*22,y:cy+Math.abs(c)*10,v:2,got:false});
        if(Math.random()<.22)coins.push({x:mx+A.rnd(-20,20),y:TOP+A.rnd(30,70),v:15,got:false,parrot:true,ph:Math.random()*6})}
    }
    for(let i=0;i<7;i++)add();
    if(!endless)while(items.length<=N)add();
    function swinger(name,look,ai,me){return{name,look,ai,me,i:0,hold:0,back:0,th:-.9,om:0,L:items[0].L,ra:0,x:0,y:0,vx:0,vy:0,rot:0,spinT:0,flips:0,snapT:0,heldT:0,splashT:0,fin:false,wait:ai?A.rnd(.2,.6):0,place:0}}
    const me=swinger(two?'Player 1':'You',env.look,null,true);
    const cpus=race?RIVALS.map(r=>swinger(r.name,r.look,r,false)):[];
    // 2 players always race: Player 2 takes the first CPU's place
    let p2=null;if(two){p2=swinger('Player 2',A.P2LOOK,null,false);p2.isP2=true;cpus[0]=p2}
    const all=[me,...cpus];let finished=0;
    function place(s){s.x=0;s.y=0;const g=items[s.hold];if(g.k==='ring'){s.x=g.x+Math.cos(s.ra)*g.R;s.y=g.cy+Math.sin(s.ra)*g.R}else{s.x=g.x+Math.sin(s.th)*s.L;s.y=TOP+Math.cos(s.th)*s.L}}
    for(const s of all)place(s);
    function boost(s){return s.me&&!two?Math.sqrt(st.jump)**.6:1}
    function relVel(s){const g=items[s.hold],b=boost(s);
      if(g.k==='ring'){const v=g.sp*g.R*1.95*b;return[-Math.sin(s.ra)*v,Math.cos(s.ra)*v]}
      return[s.L*s.om*Math.cos(s.th)*b,-s.L*s.om*Math.sin(s.th)*b]}
    function release(s,snapped){const v=relVel(s);s.vx=v[0];s.vy=v[1];s.hold=-1;s.heldT=0;s.snapT=0;if(!snapped&&s.me)A.puff(parts,s.x,s.y-16,5,'#fff',60)}
    // which item would this flying point grab (no side effects); -1 if none
    function grabAt(s,px,py,x,y,vy){
      for(let j=s.i+1;j<Math.min(items.length,s.i+5);j++){const g=items[j];if(g.broken>0)continue;
        if(g.k==='tramp'){if(vy>0&&py<=g.y&&y>=g.y&&Math.abs(x-g.x)<g.hw+8)return j;continue}
        if(g.k==='ring'){const d=Math.hypot(x-g.x,y-g.cy);if(Math.abs(d-g.R)<18||d<g.R)return j;continue}
        const dx=x-g.x,dy=y-TOP;if(dy>20&&dy<=g.L+12&&Math.abs(dx)<24)return j}
      return -1}
    function pop(x,y,txt,c){pops.push({x,y,t:0,txt,c})}
    // camera: follows you, or the middle of both players
    const camX=()=>(two?(me.x+p2.x)/2:me.x)-W*(two?.5:.35);
    function finishRun(){
      if(done)return;done=true;
      if(two){const rk=s=>s.fin?s.place:10+N-s.i,a=rk(me),b=rk(p2),order=[...all].sort((x,y)=>rk(x)-rk(y));
        env.finish({place:0,score:0,big:'Rope '+Math.min(me.i,N)+' : '+Math.min(p2.i,N),title:a===b?"It's a tie!":a<b?'Player 1 wins!':'Player 2 wins!',
          extra:`<ol class="stand">${order.map((c,i)=>`<li><span>${i+1}. ${c.name}</span><span>${c.fin?'flag':'rope '+Math.min(c.i,N)}</span></li>`).join('')}</ol>`,gold:0,delay:900});return}
      if(race){const rank=me.place||(1+cpus.filter(c=>c.fin).length);const gold=Math.round(score*.3)+[40,25,15,8][rank-1];
        env.finish({place:rank,score,big:['1st!','2nd','3rd','4th'][rank-1],title:rank===1?'Race winner!':'Race over',lines:[`${score} points`,`Rope ${Math.min(me.i,N)} of ${N}`],gold,delay:900,noBest:rank>1});return}
      const cleared=!endless&&me.fin;
      env.finish({score,big:score+' pts',title:cleared?WORLDS[w0].name+' cleared!':endless?(best>=25?'Pirate legend!':'Splash!'):'Out of lives',
        lines:endless?[`Ropes: ${best}`]:[`Rope ${Math.min(me.i,N)} of ${N}`],gold:Math.round(score*.3),cleared,delay:800})}
    function grab(s,j){const g=items[j],gained=j-s.i;s.i=j;
      if(g.k==='tramp'){s.y=g.y;s.vy=-Math.min(900,Math.max(760,s.vy));s.vx=Math.max(s.vx,230);g.bounce=.3;
        if(s.me){A.sfx&&A.sfx('jump');pop(s.x,s.y-40,'Boing!','#9be7ff');score+=10*gained}return}
      s.hold=j;s.back=j;s.heldT=0;s.snapT=0;s.wait=s.ai?s.ai.think*A.rnd(.6,1.2):0;
      if(g.k==='ring'){s.ra=Math.atan2(s.y-g.cy,s.x-g.x)}
      else{const d=Math.hypot(s.x-g.x,s.y-TOP);s.L=A.clamp(d,60,g.L);s.th=Math.atan2(s.x-g.x,s.y-TOP);s.om=(s.vx*Math.cos(s.th)-s.vy*Math.sin(s.th))/s.L}
      place(s);
      if(s.me){let pts=10*gained,txt=gained>1?'+'+gained+' skip!':'+10';
        if(g.k!=='ring'&&s.L>=g.L*.82){pts+=5;txt='Perfect catch!'}
        if(s.flips>0){pts+=s.flips*8;txt=(s.flips>1?s.flips+'x flip!':'Flip!')+' +'+s.flips*8;A.puff(parts,s.x,s.y-20,14,'#ff9ad5',140)}
        score+=pts;best=Math.max(best,j);pop(s.x,s.y-40,txt,txt.startsWith('Perfect')?'#9bffb0':null);A.puff(parts,s.x,s.y-20,8,'#ffe48a',100);A.sfx&&A.sfx('coin');
        if(KIND_TIP[g.k]&&!tips[g.k]){tips[g.k]=1;banner={txt:KIND_TIP[g.k],t:2.2}}
        if(endless){while(items.length<j+7)add();if(worldOf(j)!==worldOf(j-gained))banner={txt:'World: '+WORLDS[worldOf(j)].name,t:2.2}}}
      s.flips=0;s.spinT=0;s.rot=0;
      if(g.k==='flag'){s.fin=true;finished++;s.place=finished;
        if(two&&(s.me||s.isP2)){A.puff(parts,s.x,s.y-30,30,'#ffd34a',200);banner={txt:(s.me?'P1':'P2')+' reached the flag! '+['1st','2nd','3rd','4th'][finished-1],t:2};A.sfx('win')}
        else if(s.me){score+=50+(race?0:Math.max(0,lives)*20);A.puff(parts,s.x,s.y-30,30,'#ffd34a',200);banner={txt:race?(['You win!','2nd place','3rd place','4th place'][finished-1]):'Flag reached!',t:2};finishRun()}
        else pop(s.x,s.y-40,s.name+' made it!','#ffb0a0')}
    }
    // look ahead: which item would letting go right now catch? -1 if none
    function predict(s){if(s.hold<0)return -1;const v=relVel(s);let x=s.x,y=s.y,vx=v[0],vy=v[1];const h=1/60;
      for(let k=0;k<160;k++){const px=x,py=y;vy+=G*h;x+=vx*h;y+=vy*h;const j=grabAt(s,px,py,x,y,vy);if(j>=0)return j;if(y>sea())break}return -1}
    function cpuThink(s,dt){
      if(s.hold<0||s.fin)return;const g=items[s.hold];s.wait-=dt;if(g.k==='snap')s.wait=Math.min(s.wait,.25);
      if(s.wait>0)return;
      if(g.k!=='ring'&&s.om<=0&&s.heldT<6)return;
      const v=relVel(s);if(v[0]<=40&&s.heldT<6)return;
      if(predict(s)>=0||s.heldT>6){release(s);const e=1+A.rnd(-1,1)*s.ai.err*.45;s.vx*=e;s.vy*=e}
    }
    function step(s,dt){
      if(s.fin){return}
      if(s.splashT>0){s.splashT-=dt;if(s.splashT<=0){if(s.me&&lives<=0){finishRun();return}
        s.hold=s.back;s.i=s.back;const g=items[s.hold];s.th=-.9;s.om=0;s.L=g.L||s.L;s.ra=Math.PI;s.heldT=0;s.snapT=0;s.wait=s.ai?.4:0;if(g.broken>0)g.broken=0;place(s)}return}
      if(s.hold>=0){const g=items[s.hold];s.heldT+=dt;
        if(g.k==='ring'){s.ra+=g.sp*dt}
        else{if(s.heldT>2.5&&s.L<g.L)s.L=Math.min(g.L,s.L+30*dt);s.om+=-(G/s.L)*Math.sin(s.th)*dt;s.om*=1-.02*dt;if(Math.abs(s.th)<.15&&Math.abs(s.om)<2.6)s.om*=1+.6*dt;s.th+=s.om*dt}
        place(s);
        if(g.k==='snap'){s.snapT+=dt;if(s.snapT>1.6){g.broken=2.5;release(s,true);if(s.me){pop(s.x,s.y-40,'Snap!','#ff9a7a');A.sfx&&A.sfx('hit')}A.puff(parts,g.x,TOP+20,6,WORLDS[g.w].rope,80)}}
        return}
      const px=s.x,py=s.y;s.vy+=G*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(s.spinT>0){s.spinT-=dt;s.rot+=dt*Math.PI*2/.45;if(s.spinT<=0)s.rot=0}
      const j=grabAt(s,px,py,s.x,s.y,s.vy);if(j>=0)grab(s,j);
      if(s.me)for(const c of coins){if(c.got)continue;const cy=c.parrot?c.y+Math.sin(t*3+c.ph)*8:c.y;
        if(Math.hypot(s.x-c.x,s.y-20-cy)<24){c.got=true;score+=c.v;A.puff(parts,c.x,cy,c.parrot?16:6,c.parrot?'#ffd34a':'#fff3a0',c.parrot?160:70);if(c.parrot)pop(c.x,cy-20,'Golden parrot! +15','#ffd34a');A.sfx&&A.sfx('coin')}}
      if(s.y>sea()){s.splashT=1.1;s.flips=0;s.spinT=0;s.rot=0;if(s.me){if(!race)lives--;pop(s.x,sea()-30,WORLDS[items[s.i].w].lava?'Ouch, hot!':'Splash!')}
        A.puff(parts,s.x,sea(),s.me?20:10,WORLDS[items[Math.min(s.i,items.length-1)].w].foam,180)}
    }
    return{
      get dbg(){return{predict:()=>predict(me),get score(){return score},get lives(){return lives},attached:me.hold>=0,th:me.th,om:me.om,cur:me.i,P:me,me,cpus,items,done,mode}},
      update(dt){
        t+=dt;parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.9);if(banner&&(banner.t-=dt)<=0)banner=null;
        for(const g of items){if(g.broken>0)g.broken-=dt;if(g.bounce>0)g.bounce-=dt}
        const pr=env.pressed();if(done)return;
        if(pr&&me.splashT<=0&&!me.fin){if(me.hold>=0)release(me);else if(me.spinT<=0){me.spinT=.45;me.flips++;A.sfx&&A.sfx('jump')}}
        if(two){const p=env.pressed2();if(p&&p2.splashT<=0&&!p2.fin){if(p2.hold>=0)release(p2);else if(p2.spinT<=0){p2.spinT=.45;p2.flips++;A.sfx&&A.sfx('jump')}}}
        for(const c of cpus)if(c.ai)cpuThink(c,dt);
        for(const s of all)step(s,dt);
        if(two){if(me.fin||p2.fin)finT+=dt;if(me.fin&&p2.fin||finT>15||all.every(s=>s.fin||s===me||s===p2)&&finT>5)finishRun()}
        else if(race&&!done&&cpus.length&&cpus.every(c=>c.fin)&&!me.fin)finishRun();
        cam+=(camX()-cam)*Math.min(1,4*dt);
      },
      // online: the whole course is sent too, because it is made at random on the host
      netGet(){return{s:A.netPack(all,null,['look','ai','name','me','isP2']),it:A.netPack(items),co:A.netPack(coins),finished,banner,pops,t}},
      netSet(s){const f0=finished;A.netUnpack(all,s.s);items=A.netUnpack([],s.it);coins=A.netUnpack([],s.co);finished=s.finished;banner=s.banner;pops=s.pops;t=s.t;if(finished>f0)A.sfx('win')},
      netTick(dt){parts=A.stepParts(parts,dt,300);cam+=(camX()-cam)*Math.min(1,4*dt)},
      hud(){if(two)return[['P1','rope '+Math.min(me.i,N)+'/'+N],['P2','rope '+Math.min(p2.i,N)+'/'+N]];const h=[['points',String(score)]];if(!endless)h.push(['rope',Math.min(me.i,N)+'/'+N]);if(!race)h.push(['lives','♥'.repeat(Math.max(0,lives))]);
        else{const ahead=cpus.filter(c=>c.i>me.i).length;h.push(['place',['1st','2nd','3rd','4th'][ahead]])}return h},
      draw(ctx,vh){
        const tt=performance.now()/1000,wi=items[Math.min(me.i,items.length-1)].w,wd=WORLDS[wi],sy=sea();
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,wd.sky[0]);g.addColorStop(1,wd.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        // far scenery (parallax)
        if(wi===0){ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(W*.8,vh*.35,36,0,7);ctx.fill();ctx.fillStyle='#a8577088';for(let k=-1;k<5;k++){const x=((k*260-cam*.2)%1300+1300)%1300-200;ctx.fillRect(x,sy-60,90,60);ctx.fillRect(x+30,sy-90,20,30)}}
        if(wi===1){for(let k=-1;k<8;k++){const x=((k*150-cam*.3)%1200+1200)%1200-150;ctx.fillStyle='#2f6a44';ctx.fillRect(x+40,TOP-20,16,sy-TOP+20);ctx.fillStyle='#3d8a52';ctx.beginPath();ctx.arc(x+48,TOP-10,50,0,7);ctx.arc(x+20,TOP+20,34,0,7);ctx.arc(x+80,TOP+16,36,0,7);ctx.fill()}}
        if(wi===2){ctx.fillStyle='#fff';for(let k=0;k<40;k++){const x=((k*97-cam*.05)%W+W)%W,y=(k*53)%(vh*.6);ctx.globalAlpha=.4+.4*Math.sin(tt*2+k);ctx.fillRect(x,y,2,2)}ctx.globalAlpha=1;ctx.fillStyle='#f4f0d0';ctx.beginPath();ctx.arc(W*.78,vh*.2,26,0,7);ctx.fill();ctx.fillStyle=wd.sky[0];ctx.beginPath();ctx.arc(W*.78+10,vh*.2-6,24,0,7);ctx.fill()}
        if(wi===3){ctx.fillStyle='#2b1414';for(let k=-1;k<4;k++){const x=((k*360-cam*.2)%1440+1440)%1440-300;ctx.beginPath();ctx.moveTo(x,sy);ctx.lineTo(x+140,sy-200);ctx.lineTo(x+180,sy-200);ctx.lineTo(x+320,sy);ctx.fill();ctx.fillStyle='#ff7a2a';ctx.fillRect(x+146,sy-204,28,6);ctx.fillStyle='#2b1414'}
          ctx.fillStyle='#ff9a3a';for(let k=0;k<14;k++){const x=((k*71+tt*20)%W),y=vh-((tt*40+k*60)%vh);ctx.globalAlpha=.5;ctx.fillRect(x,y,2,3)}ctx.globalAlpha=1}
        ctx.save();ctx.translate(-cam,0);
        for(const it of items){if(it.x<cam-120||it.x>cam+W+120)continue;const w=WORLDS[it.w];
          if(it.k==='tramp'){const sq=it.bounce>0?it.bounce*20:0;ctx.fillStyle=w.post;ctx.fillRect(it.x-it.hw+4,it.y,5,sy-it.y);ctx.fillRect(it.x+it.hw-9,it.y,5,sy-it.y);
            ctx.fillStyle='#2b2b40';ctx.fillRect(it.x-it.hw,it.y-2,it.hw*2,8);ctx.strokeStyle='#ff5a8a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(it.x-it.hw,it.y);ctx.quadraticCurveTo(it.x,it.y+sq,it.x+it.hw,it.y);ctx.stroke();continue}
          // support beam and post
          ctx.fillStyle=w.post;ctx.fillRect(it.x-60,TOP-14,120,6);ctx.fillRect(it.x-64,TOP-40,6,sy-TOP+40);
          if(it.w===2){ctx.fillStyle='#e8dfc4cc';ctx.beginPath();ctx.moveTo(it.x-58,TOP-8);ctx.quadraticCurveTo(it.x-30,TOP+50,it.x-58,TOP+100);ctx.fill()}
          if(it.k==='ring'){const a=tt*it.sp;ctx.strokeStyle=w.rope;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(it.x,TOP);ctx.lineTo(it.x,it.cy);ctx.stroke();
            ctx.strokeStyle='#ffd34a';ctx.lineWidth=5;ctx.beginPath();ctx.arc(it.x,it.cy,it.R,0,7);ctx.stroke();ctx.fillStyle='#fff8';for(let q=0;q<4;q++){const b=a+q*Math.PI/2;ctx.beginPath();ctx.arc(it.x+Math.cos(b)*it.R,it.cy+Math.sin(b)*it.R,3,0,7);ctx.fill()}
            ctx.fillStyle='#8a5a2a';ctx.beginPath();ctx.arc(it.x,it.cy,5,0,7);ctx.fill();continue}
          if(it.broken>0){ctx.strokeStyle=it.k==='snap'?'#8a6a3a':w.rope;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(it.x,TOP);ctx.lineTo(it.x+3,TOP+24);ctx.stroke();continue}
          let held=all.find(s=>s.hold===items.indexOf(it)&&s.splashT<=0);
          ctx.strokeStyle=it.k==='snap'?'#8a6a3a':w.rope;ctx.lineWidth=it.k==='snap'?2:2.5;
          if(it.k==='snap'&&held&&held.snapT>1){ctx.strokeStyle=Math.sin(tt*40)>0?'#ff5a3a':'#8a6a3a'}
          ctx.beginPath();ctx.moveTo(it.x,TOP);
          if(held){ctx.lineTo(held.x,held.y-22)}else{const sw=Math.sin(tt*1.5+it.x)*.08;ctx.lineTo(it.x+Math.sin(sw)*it.L,TOP+Math.cos(sw)*it.L)}ctx.stroke();
          if(it.k==='snap'){ctx.fillStyle='#8a6a3a';ctx.fillRect(it.x-3,TOP+30,6,3);ctx.fillRect(it.x-3,TOP+70,6,3)}
          ctx.fillStyle=w.rope;ctx.beginPath();ctx.arc(it.x,TOP,3,0,7);ctx.fill();
          if(it.k==='flag'){ctx.fillStyle='#fff';ctx.fillRect(it.x+60,TOP-90,4,90);ctx.fillStyle='#e8402c';ctx.beginPath();ctx.moveTo(it.x+64,TOP-90);ctx.lineTo(it.x+104+Math.sin(tt*6)*4,TOP-78);ctx.lineTo(it.x+64,TOP-66);ctx.fill();
            ctx.fillStyle='#fff';ctx.font='400 16px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('FINISH',it.x,TOP-22)}}
        for(const c of coins){if(c.got||c.x<cam-40||c.x>cam+W+40)continue;
          if(c.parrot){const y=c.y+Math.sin(t*3+c.ph)*8,f=Math.sin(t*14)*6;ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.ellipse(c.x,y,11,8,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(c.x-4,y);ctx.lineTo(c.x-14,y-8-f);ctx.lineTo(c.x+2,y-3);ctx.fill();ctx.fillStyle='#ff8a2a';ctx.beginPath();ctx.moveTo(c.x+10,y-2);ctx.lineTo(c.x+16,y);ctx.lineTo(c.x+10,y+3);ctx.fill();ctx.fillStyle='#222';ctx.fillRect(c.x+5,y-4,2,2)}
          else{const sx=Math.abs(Math.cos(t*4+c.x));ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.ellipse(c.x,c.y,7*sx+1,7,0,0,7);ctx.fill();ctx.fillStyle='#fff6';ctx.fillRect(c.x-1,c.y-4,2,5)}}
        // water or lava
        ctx.fillStyle=wd.sea;ctx.fillRect(cam-10,sy,W+20,vh);ctx.strokeStyle=wd.foam+'99';ctx.lineWidth=2;ctx.beginPath();for(let x=cam-10;x<=cam+W+10;x+=10)ctx.lineTo(x,sy+Math.sin(x*.05+tt*2)*3);ctx.stroke();
        if(wd.lava){ctx.fillStyle='#ffd34a';for(let k=0;k<6;k++){const x=cam+((k*137+tt*30)%W),r=3+Math.sin(tt*3+k)*2;ctx.beginPath();ctx.arc(x,sy+8,Math.max(1,r),0,7);ctx.fill()}}
        for(const s of all){if(s.splashT>0&&s.splashT<1)continue;if(s.fin&&!s.me&&s.x<cam-60)continue;
          ctx.save();ctx.translate(s.x,s.y);if(!s.me)ctx.globalAlpha=.85;
          if(s.hold>=0){const g=items[s.hold];ctx.rotate(g.k==='ring'?Math.sin(s.ra)*.3:-s.th*.5)}else if(s.rot)ctx.translate(0,-16),ctx.rotate(s.rot),ctx.translate(0,16);
          A.drawAvatar(ctx,s.look,s.vx<0&&s.hold<0?-1:1,0);ctx.restore();
          if(!s.me||two){const mineS=guest()?s.isP2:s.me;ctx.fillStyle=mineS?'#ffd34a':'#fff';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText(two&&(s.me||s.isP2)?(mineS&&A.net&&A.net.game==='swing'?'You':s.me?'P1':'P2'):s.name,s.x,s.y-46)}}
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';
        for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/.9);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*30);ctx.fillStyle=p.c||'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        ctx.restore();
        // progress bar to the flag
        if(!endless){const bx=W/2-120,by=vh-22;ctx.fillStyle='#0008';ctx.fillRect(bx-4,by-6,248,14);ctx.fillStyle='#e8402c';ctx.fillRect(bx+236,by-10,4,18);
          for(const s of all){const f=Math.min(1,s.i/N);ctx.fillStyle=s.me?'#ffd34a':s.look.body;ctx.beginPath();ctx.arc(bx+f*236,by+1,s.me?6:4,0,7);ctx.fill()}}
        if(banner){ctx.globalAlpha=Math.min(1,banner.t*2);ctx.font='400 24px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(banner.txt,W/2,110);ctx.fillStyle='#fff';ctx.fillText(banner.txt,W/2,110);ctx.globalAlpha=1}
      }
    };
  }
});
})();
