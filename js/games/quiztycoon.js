// Shell Quiz Tycoon: answer math questions to earn shells, spend them on upgrades (shells per answer, streak bonus, multiplier, insurance)
// and power-ups, and be first to reach the goal before the CPU traders.
(()=>{
const A=Arcade,W=A.W;
const UP=[
  {id:'per',name:'Shells per answer',val:[10,25,60,150,400,1000,2500,6000],cost:[0,60,250,900,3000,9000,28000,80000],fmt:v=>'+'+v.toLocaleString()},
  {id:'streak',name:'Streak bonus',val:[0,4,10,25,60,150,400,1000],cost:[0,40,180,700,2400,7500,24000,70000],fmt:v=>'+'+v.toLocaleString()+' per streak'},
  {id:'mult',name:'Multiplier',val:[1,1.5,2,3,4,6,8,12],cost:[0,120,500,1800,6000,20000,60000,180000],fmt:v=>'×'+v},
  {id:'ins',name:'Insurance',val:[0,20,40,60,80],cost:[0,80,350,1400,5000],fmt:v=>v+'% back if wrong'}];
const GOALS=[1000,5000,25000,100000];
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},think:3,err:.28},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},think:2.7,err:.22},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},think:2.4,err:.18}];
A.register({
  id:'quiztycoon',name:'Shell Quiz Tycoon',tag:'Answer questions to earn shells, buy upgrades, and get rich first!',
  blurb:'Every right answer earns shells. Spend them in the shop on more shells per answer, a streak bonus, a multiplier and insurance, or on power-ups that freeze the CPUs or make your next answer huge. A wrong answer costs shells and breaks your streak. First to the goal wins!',
  how:['Answer with the arrow buttons (or tap an answer)','Shop button (X or C) opens the shop','In the shop: Up and Down to pick, Jump to buy','A streak of right answers earns extra shells'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Buy',petLabel:'Shop',topdown:true,grid:true,online:true,netOpts:['quizGoal'],fmt:s=>s.toLocaleString()+' shells',
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts(),{key:'quizGoal',label:'Goal',items:GOALS.map(g=>g.toLocaleString()+' shells')}],
  thumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a6f8f');g.addColorStop(1,'#14303a');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fffaf1';c.beginPath();c.roundRect(20,8,80,22,6);c.fill();c.fillStyle='#0e2f3a';c.font='16px sans-serif';c.textAlign='center';c.fillText('7×8=?',60,25);
    [['#e8602c',45,36],['#5b7fd1',18,54],['#2a9d8f',72,54],['#c46a8a',45,70]].forEach(([col,x,y])=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,30,13,4);c.fill()});c.fillStyle='#ffc93c';c.beginPath();c.arc(108,70,7,0,7);c.fill()},
  create(env){A.tune(RIVALS);
    const lv=A.opt('quizLv'),goal=GOALS[A.opt('quizGoal')]||GOALS[0];
    const mk=(name,look)=>({name,look,shells:0,lv:{per:0,streak:0,mult:0,ins:0},streak:0,frozen:0,mega:0,best:0});
    const net=A.net&&A.net.game==='quiztycoon'?A.net:null;
    // Online: just you and your friend, each answering on your own screen; shells are shared and Freeze hits your friend.
    const me=mk('You',env.look),cpus=net?[mk(net.friendName,net.friendLook||A.P2LOOK)]:RIVALS.map(r=>Object.assign(mk(r.name,r.look),{ai:r,t:r.think*(.6+Math.random()*.8)})),all=[me,...cpus],friend=net?cpus[0]:null;
    let shopY0=150,shopRH=44,Q=A.quizMake(lv),fb=null,mode='quiz',sel=0,prev={},rects=null,done=false,pops=[],answered=0,right=0,shopRows=[],pre=1;
    const val=(p,id)=>UP.find(u=>u.id===id).val[p.lv[id]];
    const earn=p=>Math.round((val(p,'per')+val(p,'streak')*p.streak)*val(p,'mult'));
    const powers=()=>[{id:'freeze',name:net?'Freeze your friend (8 s)':'Freeze the CPUs (8 s)',cost:Math.max(150,Math.round(earn(me)*4))},{id:'mega',name:'Mega answer (next ×5)',cost:Math.max(100,Math.round(earn(me)*2.5))}];
    function answer(p,ok){if(ok){p.streak++;let g=earn(p);if(p.mega){g*=5;p.mega=0}p.shells+=g;p.best=Math.max(p.best,p.streak);return g}
      const loss=Math.round(val(p,'per')*val(p,'mult')*.5*(1-val(p,'ins')/100));p.shells=Math.max(0,p.shells-loss);p.streak=0;return-loss}
    function buyUp(p,u){const n=p.lv[u.id]+1;if(n>=u.cost.length||p.shells<u.cost[n])return false;p.shells-=u.cost[n];p.lv[u.id]=n;return true}
    function cpuShop(p){let best=null,bs=0;for(const u of UP){const n=p.lv[u.id]+1;if(n>=u.cost.length||p.shells<u.cost[n])continue;const gain=u.id==='ins'?.3:u.id==='mult'?val(p,'per')*(u.val[n]-val(p,'mult')):u.id==='per'?(u.val[n]-val(p,'per'))*val(p,'mult'):(u.val[n]-val(p,'streak'))*2*val(p,'mult');const sc=gain/u.cost[n];if(sc>bs){bs=sc;best=u}}if(best&&p.shells>best.cost[p.lv[best.id]+1]*1.1)buyUp(p,best)}
    function finish(fromFriend){if(done)return;done=true;if(net&&!fromFriend&&me.shells>=goal)net.send({g:{won:me.shells}});if(fromFriend)friend.shells=Math.max(friend.shells,fromFriend,me.shells+1);const order=[...all].sort((a,b)=>b.shells-a.shells),place=order.indexOf(me)+1;
      env.finish({place,score:me.shells,big:me.shells.toLocaleString()+' shells',title:place===1?'Shell tycoon!':['1st','2nd','3rd','4th'][place-1]+' place',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.shells.toLocaleString()}</span></li>`).join('')}</ol>`,
        lines:[`Right answers: ${right} of ${answered}`,`Best streak: ${me.best}`],gold:Math.round(right*1.5)+[40,22,10,4][place-1],delay:900})}
    return{
      get dbg(){return{me,cpus,get Q(){return Q},get mode(){return mode},get fb(){return fb},answer:i=>pick(i),buyUp:id=>buyUp(me,UP.find(u=>u.id===id)),UP}},
      update(dt){pops=pops.filter(p=>(p.t+=dt)<1);
        const k=env.keys,jp=env.pressed(),edge=key=>env.hit?env.hit(key):k[key]&&!prev[key];
        if(done){prev={...k};return}if(pre>0){pre-=dt;prev={...k};env.taps.length=0;return}
        if(net){for(const m of A.netPeer('quiztycoon',dt,me,friend,['shells','streak','frozen']))if(m.fx==='freeze'){me.frozen=8;pops.push({txt:'Your friend froze you!',t:0,c:'#bfe9ee'})}else if(m.won){finish(+m.won||goal);return}
          if(net.gone){finish();return}if(me.frozen>0)me.frozen-=dt}
        for(const c of cpus){if(!c.ai)continue;if(c.frozen>0){c.frozen-=dt;continue}c.t-=dt;if(c.t<=0){c.t=c.ai.think*(.7+Math.random()*.6);answer(c,Math.random()>c.ai.err);cpuShop(c)}}
        if(mode==='shop'){shopRows=[...UP.map(u=>({u})),...powers().map(p=>({p})),{back:1}];
          if(edge('down'))sel=(sel+1)%shopRows.length;if(edge('up'))sel=(sel+shopRows.length-1)%shopRows.length;
          for(const t of env.taps.splice(0)){const i=Math.floor((t.y-shopY0)/shopRH);if(i>=0&&i<shopRows.length){sel=i;doBuy()}}
          if(jp)doBuy();if(edge('pet'))mode='quiz'}
        else if(fb){fb.t-=dt;if(fb.t<=0){fb=null;Q=A.quizMake(lv)}env.taps.length=0}
        else{if(edge('pet')){mode='shop';sel=0;prev={...k};return}const i=A.quizInput(env,prev,rects);if(i>=0)pick(i)}
        prev={...k};
        if(net?me.shells>=goal:all.some(p=>p.shells>=goal))finish()},
      hud(){return[['shells',me.shells.toLocaleString()],['streak',String(me.streak)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#2a6f8f');g.addColorStop(1,'#14303a');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        // race bars
        ctx.font='800 11px Nunito,sans-serif';all.forEach((p,i)=>{const y=12+i*30,f=Math.min(1,p.shells/goal);ctx.fillStyle='#0e2f3a99';ctx.beginPath();ctx.roundRect(46,y+16,W-60,9,5);ctx.fill();ctx.fillStyle=p===me?'#ffc93c':'#7fd3c6';ctx.beginPath();ctx.roundRect(46,y+16,Math.max(9,(W-60)*f),9,5);ctx.fill();
          ctx.save();ctx.translate(26,y+26);ctx.scale(.75,.75);A.drawAvatar(ctx,p.look,1,0,false);ctx.restore();ctx.fillStyle=p===me?'#ffe48a':'#fff3e6';ctx.textAlign='left';ctx.fillText(p.name+'  '+p.shells.toLocaleString()+(p.frozen>0?'  ❄ frozen':''),48,y+12)});
        ctx.fillStyle='#bfe9ee';ctx.textAlign='center';ctx.fillText('Goal: '+goal.toLocaleString()+' shells',W/2,136);
        if(mode==='shop'){drawShop(ctx,vh);}
        else{rects=A.drawQuiz(ctx,Q,20,150,W-40,Math.min(320,vh-200),fb);if(me.frozen>0){ctx.fillStyle='#bfe9eecc';ctx.fillRect(0,140,W,vh-140);ctx.fillStyle='#14303a';ctx.font='400 30px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('❄ Frozen! '+Math.ceil(me.frozen),W/2,vh*.5)}
          ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle='#fff3e6';ctx.textAlign='center';ctx.fillText(`Next right answer: +${(earn({...me,streak:me.streak+1})*(me.mega?5:1)).toLocaleString()}   Streak ${me.streak}${me.mega?'   MEGA ×5!':''}`,W/2,vh-20)}
        ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.font='400 26px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,150-p.t*30);ctx.fillStyle=p.c;ctx.fillText(p.txt,W/2,150-p.t*30)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText('Get ready!',W/2,vh*.45);ctx.fillStyle='#ffc93c';ctx.fillText('Get ready!',W/2,vh*.45)}
      }
    };
    function pick(i){if(fb||mode!=='quiz'||me.frozen>0)return;const ok=i===Q.correct;answered++;if(ok)right++;const g=answer(me,ok);fb={pick:i,ok,t:ok?.45:1.2};pops.push({txt:(g>=0?'+':'')+g.toLocaleString(),t:0,c:g>=0?'#7ee08a':'#ff8fb1'});A.sfx&&A.sfx(ok?'coin':'hit')}
    function doBuy(){const r=shopRows[sel];if(!r)return;if(r.back){mode='quiz';return}
      if(r.u){if(buyUp(me,r.u)){pops.push({txt:r.u.name+' up!',t:0,c:'#ffe48a'});A.sfx&&A.sfx('coin')}else pops.push({txt:'Not enough shells',t:0,c:'#ff8fb1'})}
      else if(r.p){if(me.shells<r.p.cost){pops.push({txt:'Not enough shells',t:0,c:'#ff8fb1'});return}me.shells-=r.p.cost;if(r.p.id==='freeze'){for(const c of cpus)c.frozen=8;if(net)net.send({g:{fx:'freeze'}});pops.push({txt:net?net.friendName+' frozen!':'CPUs frozen!',t:0,c:'#bfe9ee'})}else{me.mega=1;pops.push({txt:'Mega answer ready!',t:0,c:'#ffe48a'})}}}
    function drawShop(ctx,vh){shopRH=Math.min(48,Math.floor((vh-170)/shopRows.length));
      shopRows.forEach((r,i)=>{const y=shopY0+i*shopRH,on=i===sel;ctx.fillStyle=on?'#ffc93c':'#fffaf1e8';ctx.beginPath();ctx.roundRect(16,y,W-32,shopRH-6,10);ctx.fill();ctx.fillStyle='#0e2f3a';ctx.textAlign='left';
        if(r.back){ctx.font='400 18px "Lilita One",sans-serif';ctx.fillText('◀ Back to the questions',28,y+shopRH/2+3);return}
        if(r.u){const n=me.lv[r.u.id],max=n+1>=r.u.cost.length;ctx.font='400 16px "Lilita One",sans-serif';ctx.fillText(r.u.name+'  (level '+(n+1)+')',28,y+18);ctx.font='700 11px Nunito,sans-serif';ctx.fillText('Now '+r.u.fmt(r.u.val[n])+(max?'':'  →  '+r.u.fmt(r.u.val[n+1])),28,y+shopRH-12);
          ctx.textAlign='right';ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle=max?'#2a9d8f':me.shells>=r.u.cost[n+1]?'#0e2f3a':'#c8553d';ctx.fillText(max?'MAX':r.u.cost[n+1].toLocaleString(),W-28,y+shopRH/2+2)}
        else{ctx.font='400 16px "Lilita One",sans-serif';ctx.fillText('⚡ '+r.p.name,28,y+shopRH/2+3);ctx.textAlign='right';ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle=me.shells>=r.p.cost?'#0e2f3a':'#c8553d';ctx.fillText(r.p.cost.toLocaleString(),W-28,y+shopRH/2+2)}});
      ctx.fillStyle='#fff3e6';ctx.textAlign='center';ctx.font='800 12px Nunito,sans-serif';ctx.fillText('Up / Down to pick, Buy to buy, Shop to go back',W/2,vh-16)}
  }
});
})();
