// Four quiz games in a Gimkit-like style (our own versions): Quiz Tag, Lava Rise, Fish Frenzy and Farm Chain.
// Right answers earn energy (or blocks, water...), and you spend it to win.
(()=>{
const A=Arcade,W=A.W;
// shared question box: answer with the arrows (or tap)
const QB=(env,lv)=>{const o={Q:A.quizMake(lv),fb:null,rects:null,prev:{},
  step(dt,onAns){if(o.fb){o.fb.t-=dt;env.taps.length=0;if(o.fb.t<=0){o.fb=null;o.Q=A.quizMake(lv)}}
    else{const i=A.quizInput(env,o.prev,o.rects);if(i>=0){const ok=i===o.Q.correct;o.fb={pick:i,ok,t:ok?.35:1.1};onAns(ok)}}o.prev={...env.keys}},
  answer(i){if(o.fb)return null;const ok=i===o.Q.correct;o.fb={pick:i,ok,t:ok?.35:1.1};return ok},
  draw(ctx,x,y,w,h){o.rects=A.drawQuiz(ctx,o.Q,x,y,w,h,o.fb)}};return o};
// shared shop/boost picker drawn on the 4 answer spots
const drawChoose=(ctx,title,items,x,y,w,h)=>{ctx.fillStyle='#fff3e6';ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(title,x+w/2,y+20);
  const rects=A.quizRects(x,y+34,w,h-34),cols=['#e8602c','#5b7fd1','#2a9d8f','#c46a8a'],ar=['▲','◀','▶','▼'];
  rects.forEach((r,i)=>{const b=items[i];if(!b)return;ctx.globalAlpha=b.off?.5:1;ctx.fillStyle=cols[i];ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,12);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';
    ctx.font='400 15px "Lilita One",sans-serif';ctx.fillText(ar[i]+' '+b.name,r.x+r.w/2,r.y+r.h/2-3,r.w-8);ctx.font='700 10px Nunito,sans-serif';ctx.fillText(b.desc,r.x+r.w/2,r.y+r.h/2+13,r.w-8);ctx.globalAlpha=1});return rects};
const pickIn=(env,prev,rects)=>A.quizInput(env,prev,rects);
const popDraw=(ctx,pops,y)=>{ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t);ctx.font='400 22px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,y-p.t*30);ctx.fillStyle=p.c||'#ffe48a';ctx.fillText(p.txt,W/2,y-p.t*30)}ctx.globalAlpha=1};
const fmtT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

// =============== QUIZ TAG ===============
const TAGR=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:1,think:4.2,err:.25},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:1.04,think:3.8,err:.2},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:1.08,think:3.4,err:.17}];
const TAGB=[{id:'speed',name:'Speed up',desc:'+15% running speed'},{id:'dash',name:'2 dashes',desc:'Jump button dashes'},{id:'shield',name:'Tag shield',desc:'can\'t be tagged 8 s'},{id:'freeze',name:'Freeze IT',desc:'whoever is IT stops 4 s'}];
A.register({
  id:'quiztag',name:'Quiz Tag',tag:'Tag! Answer questions to power up, then run (or chase)',
  blurb:'One player is IT. Bump someone to pass it on, and you can\'t tag back until you\'ve moved apart. Open the questions to earn power-ups (more speed, dashes, a tag shield or freezing whoever is IT), but you stand still while you answer! Whoever spends the least time as IT wins.',
  how:['Move with the arrows. Bump someone to pass IT','❓ opens the questions (you stand still!). Every 3 right answers, pick a power-up','Jump button = dash (if you have dashes)','The least time spent IT wins'],
  pad:['left','up','down','right','jump','pet'],petLabel:'❓ Questions',jumpLabel:'💨 Dash',topdown:true,grid:true,fmt:s=>s+' s free',
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts()],
  thumb(c,w,h){c.fillStyle='#8fce7a';c.fillRect(0,0,w,h);c.fillStyle='#ff4d6d';c.beginPath();c.arc(w*.35,h*.55,11,0,7);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.arc(w*.65,h*.45,11,0,7);c.fill();c.fillStyle='#fff';c.font='800 11px sans-serif';c.fillText('IT',w*.35-7,h*.55+4);c.font='16px sans-serif';c.fillText('❓',w-26,22)},
  create(env){A.tune(TAGR);const lv=A.opt('quizLv'),TIME=90;
    const mk=(name,look,col)=>({name,look,col,x:0,y:0,sp:1,dash:1,dt:0,shield:0,frozen:0,free:0,right:0,lock:null});
    const me=mk('You',env.look,'#ffc93c'),cpus=TAGR.map(r=>Object.assign(mk(r.name,r.look,r.look.body),{ai:r,think:r.think*(.6+Math.random()*.6),ans:0})),all=[me,...cpus];
    let it=null,t=0,time=TIME,quiz=false,choose=null,qb=QB(env,lv),prev={},crect=null,done=false,pops=[],parts=[],pre=1.2,H=env.viewH;
    const ROCKS=[[.3,.3,26],[.7,.35,22],[.5,.6,30],[.22,.75,20],[.8,.72,24]];
    const place=()=>{H=env.viewH;const sp=[[.15,.15],[.85,.15],[.15,.9],[.85,.9]];all.forEach((p,i)=>{p.x=W*sp[i][0];p.y=H*sp[i][1]})};place();
    it=cpus[Math.random()*3|0];
    const R=13,BASE=105;
    function move(p,dx,dy,dt){if(p.frozen>0)return;const l=Math.hypot(dx,dy);if(!l)return;let v=BASE*p.sp*(p===it?1.2:1)*(p.dt>0?2.6:1);p.x+=dx/l*v*dt;p.y+=dy/l*v*dt;
      p.x=A.clamp(p.x,R,W-R);p.y=A.clamp(p.y,R+30,H-R);for(const [rx,ry,rr] of ROCKS){const cx=rx*W,cy=ry*H,d=Math.hypot(p.x-cx,p.y-cy),m=rr+R;if(d<m&&d>0){p.x=cx+(p.x-cx)/d*m;p.y=cy+(p.y-cy)/d*m}}}
    function boost(p,id){if(id==='speed')p.sp*=1.15;else if(id==='dash')p.dash+=2;else if(id==='shield')p.shield=8;else if(id==='freeze'){if(it&&it!==p)it.frozen=4}
      if(p===me)pops.push({txt:TAGB.find(b=>b.id===id).name+'!',t:0})}
    function end(){if(done)return;done=true;const order=[...all].sort((a,b)=>b.free-a.free),pl=order.indexOf(me)+1;
      env.finish({place:pl,score:Math.round(me.free),big:pl===1?'Tag champion!':['1st','2nd','3rd','4th'][pl-1]+' place',title:pl===1?'You win Quiz Tag!':'Good game!',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${Math.round(c.free)} s free</span></li>`).join('')}</ol>`,
        lines:[`Right answers: ${me.right}`],gold:me.right*2+[45,25,12,5][pl-1],delay:900})}
    function answered(ok){if(ok){me.right++;if(me.right%3===0){const pool=[...TAGB].sort(()=>Math.random()-.5);choose=pool}}else pops.push({txt:'Oops!',t:0,c:'#ff8fb1'});A.sfx(ok?'coin':'hit')}
    const clearHits=()=>{for(const k of ['up','down','left','right','jump','pet'])env.hit(k);env.taps.length=0};
    return{
      get dbg(){return{me,cpus,get it(){return it},get quiz(){return quiz},get choose(){return choose},get Q(){return qb.Q},open:()=>{quiz=true;clearHits()},close:()=>{quiz=false},
        answer:i=>{const ok=qb.answer(i);if(ok!=null)answered(ok)},pick:i=>{if(choose){boost(me,choose[i].id);choose=null}}}},
      update(dt){t+=dt;pops=pops.filter(p=>(p.t+=dt)<1);parts=A.stepParts(parts,dt,120);if(done)return;if(H!==env.viewH)H=env.viewH;
        if(pre>0){pre-=dt;env.taps.length=0;return}
        time-=dt;if(time<=0){end();return}
        for(const p of all){if(p!==it)p.free+=dt;p.shield=Math.max(0,p.shield-dt);p.frozen=Math.max(0,p.frozen-dt);p.dt=Math.max(0,p.dt-dt)}
        // me
        if(env.hit('pet')){quiz=!quiz;choose=null;clearHits()}
        if(quiz){if(choose){const i=pickIn(env,prev,crect);if(i>=0){boost(me,choose[i].id);choose=null}}else qb.step(dt,answered)}
        else{const k=env.keys;move(me,(k.right?1:0)-(k.left?1:0),(k.down?1:0)-(k.up?1:0),dt);if(env.hit('jump')&&me.dash>0&&me.dt<=0){me.dash--;me.dt=.35;A.puff(parts,me.x,me.y,8,'#fff',80)}}
        // cpus
        for(const c of cpus){if(c.ans>0){c.ans-=dt;if(c.ans<=0&&Math.random()>c.ai.err){c.right++;if(c.right%3===0)boost(c,c===it?['speed','freeze','dash'][Math.random()*3|0]:['speed','shield','dash'][Math.random()*3|0])}continue}
          c.think-=dt;if(c.think<=0&&(c!==it||Math.random()<.5)){c.think=c.ai.think*(1+Math.random());if(Math.hypot((it||me).x-c.x,(it||me).y-c.y)>140||c===it){c.ans=1.2;continue}}
          let dx=0,dy=0;
          if(c===it){const tg=all.filter(p=>p!==c&&p.shield<=0&&c.lock!==p).sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];if(tg){dx=tg.x-c.x;dy=tg.y-c.y;if(c.dash>0&&Math.hypot(dx,dy)<70&&c.dt<=0){c.dash--;c.dt=.35}}}
          else{dx=c.x-it.x;dy=c.y-it.y;const d=Math.hypot(dx,dy);if(d>190){dx=W/2-c.x;dy=H/2-c.y;dx*=.2;dy*=.2}else{dx/=d;dy/=d;dx+=(W/2-c.x)/W*1.6;dy+=(H/2-c.y)/H*1.6;if(d<60&&c.dash>0&&c.dt<=0){c.dash--;c.dt=.35}}}
          move(c,dx,dy,dt*c.ai.pace)}
        // tagging
        if(it){if(it.lock&&Math.hypot(it.lock.x-it.x,it.lock.y-it.y)>60)it.lock=null;
          for(const p of all){if(p===it||p===it.lock||p.shield>0||it.frozen>0)continue;if(Math.hypot(p.x-it.x,p.y-it.y)<R*2){const old=it;it=p;p.lock=old;p.frozen=1;A.puff(parts,p.x,p.y,12,'#ff4d6d',120);A.sfx('hit');pops.push({txt:(p===me?'You are':p.name+' is')+' IT!',t:0,c:'#ff8fb1'});if(p===me&&quiz){quiz=false}break}}}
        prev={...env.keys}},
      hud(){return[['time',fmtT(Math.max(0,time))],['free',Math.round(me.free)+' s']]},
      draw(ctx,vh){const tt=t;A.bgFill?A.bgFill(ctx,'#8fce7a',W,vh):(ctx.fillStyle='#8fce7a',ctx.fillRect(0,0,W,vh));
        ctx.strokeStyle='#ffffff55';ctx.lineWidth=3;ctx.strokeRect(4,30,W-8,vh-34);
        for(const [rx,ry,rr] of ROCKS){ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(rx*W+4,ry*vh+6,rr,rr*.6,0,0,7);ctx.fill();ctx.fillStyle='#9a9a8a';ctx.beginPath();ctx.arc(rx*W,ry*vh,rr,0,7);ctx.fill();ctx.fillStyle='#b8b8a8';ctx.beginPath();ctx.arc(rx*W-rr*.3,ry*vh-rr*.3,rr*.45,0,7);ctx.fill()}
        for(const p of [...all].sort((a,b)=>a.y-b.y)){ctx.save();ctx.translate(p.x,p.y+R);if(p.dt>0){ctx.globalAlpha=.5}A.drawAvatar(ctx,p.look,1,0,false);ctx.globalAlpha=1;ctx.restore();
          if(p===it){ctx.fillStyle='#ff4d6d';ctx.beginPath();ctx.roundRect(p.x-12,p.y-40,24,14,5);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('IT',p.x,p.y-30);ctx.strokeStyle='#ff4d6d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y+R-4,R+4,0,7);ctx.stroke()}
          if(p.shield>0){ctx.strokeStyle='#7fd3ff';ctx.lineWidth=3;ctx.globalAlpha=.6+.3*Math.sin(tt*8);ctx.beginPath();ctx.arc(p.x,p.y,R+10,0,7);ctx.stroke();ctx.globalAlpha=1}
          if(p.frozen>0&&p!==me){ctx.fillStyle='#bfe9ff99';ctx.beginPath();ctx.arc(p.x,p.y,R+6,0,7);ctx.fill()}
          if(p.ans>0){ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('❓',p.x+14,p.y-28)}
          ctx.fillStyle=p===me?'#ffe48a':'#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(p.name,p.x,p.y+R+12)}
        A.drawParts(ctx,parts);
        ctx.fillStyle='#0e2f3acc';ctx.fillRect(0,0,W,28);ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';
        ctx.fillText(`${it===me?'🔴 YOU ARE IT! Tag someone!':'Run from '+(it?it.name:'')+'!'}   💨 ${me.dash}   ⭐ ${me.right} right (power-up every 3)`,W/2,18);
        if(quiz){ctx.fillStyle='#0e2f3ae0';ctx.fillRect(0,vh*.32,W,vh*.68);ctx.fillStyle='#ffe48a';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('You are standing still! Press ❓ again to run',W/2,vh*.32+16);
          if(choose)crect=drawChoose(ctx,'Pick a power-up!',choose,20,vh*.32+26,W-40,Math.min(280,vh*.6));else qb.draw(ctx,20,vh*.32+28,W-40,Math.min(280,vh*.6))}
        else{ctx.fillStyle='#0e2f3a';ctx.font='700 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('❓ = questions for power-ups · 💨 = dash',W/2,vh-6)}
        popDraw(ctx,pops,vh*.28);if(pre>0){ctx.font='400 36px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.textAlign='center';ctx.strokeText((it?it.name:'')+' is IT!',W/2,vh*.45);ctx.fillStyle='#ffc93c';ctx.fillText((it?it.name:'')+' is IT!',W/2,vh*.45)}}
    };
  }
});

// =============== LAVA RISE ===============
const LAVR=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},think:3.6,err:.25},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},think:3.2,err:.2},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},think:2.9,err:.17}];
const LAVB=[{id:'double',name:'Double blocks',desc:'next 4 right = 2 blocks'},{id:'cool',name:'Cool the lava',desc:'lava stops 6 s'},{id:'steal',name:'Steal a block',desc:'take 2 from the leader'},{id:'jump',name:'Super stack',desc:'+3 blocks now'}];
A.register({
  id:'lavarise',name:'Lava Rise',tag:'The floor is lava! Answer questions to stack blocks higher',
  blurb:'Lava is rising! Every right answer stacks a block on your tower so you climb above it. A wrong answer costs you time. Every 4 right answers pick a boost: double blocks, cool the lava, steal blocks from the leader or a super stack. If the lava catches you, you\'re out. Be the last one standing!',
  how:['Answer with the arrow buttons (or tap)','Every right answer = 1 block higher','Every 4 right answers, pick a boost','Stay above the lava. Last one standing wins'],
  pad:['left','up','down','right'],topdown:true,grid:true,fmt:s=>s+' blocks',
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts()],
  thumb(c,w,h){c.fillStyle='#3a1a2a';c.fillRect(0,0,w,h);for(let i=0;i<4;i++){const n=2+((i*3)%4);for(let j=0;j<n;j++){c.fillStyle=['#ffc93c','#e8602c','#5b7fd1','#7b9e62'][i];c.fillRect(14+i*26,h-18-j*10,18,9)}}c.fillStyle='#ff6a1f';c.fillRect(0,h-14,w,14)},
  create(env){A.tune(LAVR);const lv=A.opt('quizLv');
    const mk=(name,look,col)=>({name,look,col,h:3,dbl:0,out:0,right:0,best:0,streak:0,vis:3});
    const me=mk('You',env.look,'#ffc93c'),cpus=LAVR.map(r=>Object.assign(mk(r.name,r.look,r.look.body),{ai:r,t:r.think})),all=[me,...cpus];
    let lava=0,cool=0,t=0,qb=QB(env,lv),choose=null,prev={},crect=null,done=false,pops=[],parts=[],pre=1.2,outs=[],wait=0;
    const rate=()=>1/(4.5-Math.min(3.6,t/30));
    function add(p,n){p.h+=n*(p.dbl>0?2:1);if(p.dbl>0)p.dbl--}
    function boost(p,id){if(id==='double')p.dbl+=4;else if(id==='cool')cool=6;else if(id==='jump')p.h+=3;else if(id==='steal'){const lead=all.filter(q=>q!==p&&!q.out).sort((a,b)=>b.h-a.h)[0];if(lead){const k=Math.min(2,Math.max(0,Math.floor(lead.h-lava-1)));lead.h-=k;p.h+=k}}
      if(p===me)pops.push({txt:LAVB.find(b=>b.id===id).name+'!',t:0})}
    function answered(ok){if(ok){me.right++;me.streak++;me.best=Math.max(me.best,me.streak);add(me,1);A.sfx('coin');if(me.right%4===0)choose=[...LAVB].sort(()=>Math.random()-.5)}else{me.streak=0;wait=1;A.sfx('hit');pops.push({txt:'Wrong! Wait...',t:0,c:'#ff8fb1'})}}
    function end(){if(done)return;done=true;const alive=all.filter(p=>!p.out).sort((a,b)=>b.h-a.h),order=[...alive,...[...outs].reverse()],pl=order.indexOf(me)+1;
      env.finish({place:pl,score:Math.floor(me.h),big:pl===1?'Last one standing!':['1st','2nd','3rd','4th'][pl-1]+' place',title:pl===1?'Lava Rise champion!':'Good climb!',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${Math.floor(c.h)} blocks</span></li>`).join('')}</ol>`,
        lines:[`Right answers: ${me.right}`,`Best streak: ${me.best}`],gold:me.right*2+[45,25,12,5][pl-1],delay:1000})}
    return{
      get dbg(){return{me,cpus,get lava(){return lava},get Q(){return qb.Q},get choose(){return choose},answer:i=>{const ok=qb.answer(i);if(ok!=null)answered(ok)},pick:i=>{if(choose){boost(me,choose[i].id);choose=null}}}},
      update(dt){t+=dt;pops=pops.filter(p=>(p.t+=dt)<1);parts=A.stepParts(parts,dt,120);if(done)return;if(pre>0){pre-=dt;env.taps.length=0;return}
        if(cool>0)cool-=dt;else lava+=rate()*dt;
        for(const c of cpus){if(c.out)continue;c.t-=dt;if(c.t<=0){c.t=c.ai.think*(.7+Math.random()*.6);if(Math.random()>c.ai.err){c.right++;add(c,1);if(c.right%4===0)boost(c,['double','jump','steal','cool'][Math.random()*4|0])}else c.t+=1}}
        if(!me.out){if(choose){const i=pickIn(env,prev,crect);if(i>=0){boost(me,choose[i].id);choose=null}}else if(wait>0){wait-=dt;env.taps.length=0;qb.step(dt,()=>{})}else qb.step(dt,answered)}
        for(const p of all){p.vis+=(p.h-p.vis)*Math.min(1,8*dt);if(!p.out&&lava>=p.h){p.out=1;outs.push(p);A.puff(parts,0,0,1,'#000',1);pops.push({txt:(p===me?'You are':p.name+' is')+' out!',t:0,c:'#ff8f5a'});A.sfx(p===me?'lose':'splash')}}
        const alive=all.filter(p=>!p.out);if(me.out||alive.length<=1)end();prev={...env.keys}},
      hud(){return[['height',Math.floor(me.h)+''],['lava',Math.floor(lava)+'']]},
      draw(ctx,vh){const top=vh*.46,bs=Math.min(22,top/14),base=Math.max(0,lava-3),y0=top-10,Y=hh=>y0-(hh-base)*bs;
        const g=ctx.createLinearGradient(0,0,0,top);g.addColorStop(0,'#2a1030');g.addColorStop(1,'#7a2a2a');ctx.fillStyle=g;ctx.fillRect(0,0,W,top);
        const cw=W/4;all.forEach((p,i)=>{const cx=cw*i+cw/2;ctx.fillStyle=p.out?'#555':p.col;for(let j=Math.floor(base);j<Math.ceil(p.vis);j++){const y=Y(j+1);if(y<-bs)continue;ctx.fillRect(cx-18,y,36,bs-2);ctx.fillStyle='#ffffff33';ctx.fillRect(cx-18,y,36,3);ctx.fillStyle=p.out?'#555':p.col}
          if(!p.out){const y=Math.max(30,Y(p.vis));ctx.save();ctx.translate(cx,y);ctx.scale(.8,.8);A.drawAvatar(ctx,p.look,1,0,false);ctx.restore()}
          ctx.fillStyle=p===me?'#ffe48a':'#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(p.name+' '+Math.floor(p.h)+(p.dbl?' ×2':''),cx,14)});
        const ly=Y(lava);ctx.fillStyle=cool>0?'#c86a4a':'#ff6a1f';ctx.beginPath();ctx.moveTo(0,top);for(let x=0;x<=W;x+=10)ctx.lineTo(x,ly+Math.sin(x*.08+t*4)*3);ctx.lineTo(W,top);ctx.fill();
        ctx.fillStyle='#ffd27a';for(let i=0;i<8;i++){const x=(i*61+t*20)%W;ctx.beginPath();ctx.arc(x,ly+6+Math.sin(t*3+i)*3,3,0,7);ctx.fill()}
        if(cool>0){ctx.fillStyle='#bfe9ff';ctx.font='400 16px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('Lava cooled! '+Math.ceil(cool),W/2,40)}
        const g2=ctx.createLinearGradient(0,top,0,vh);g2.addColorStop(0,'#3a1a2a');g2.addColorStop(1,'#14303a');ctx.fillStyle=g2;ctx.fillRect(0,top,W,vh-top);
        if(choose)crect=drawChoose(ctx,'Pick a boost!',choose,20,top+10,W-40,Math.min(300,vh-top-40));else qb.draw(ctx,20,top+16,W-40,Math.min(300,vh-top-50));
        if(!choose){ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle=wait>0?'#ff8fb1':'#fff3e6';ctx.textAlign='center';ctx.fillText(wait>0?'Wrong answer, wait a moment...':`Right answers: ${me.right} · next boost in ${4-me.right%4}`,W/2,vh-14)}
        popDraw(ctx,pops,top-20);if(pre>0){ctx.font='400 36px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.textAlign='center';ctx.strokeText('The lava is rising!',W/2,vh*.3);ctx.fillStyle='#ff8f5a';ctx.fillText('The lava is rising!',W/2,vh*.3)}}
    };
  }
});

// =============== FISH FRENZY ===============
const ISLES=[{name:'Sunny Dock',sky:'#9fd8ff',sea:'#2a8ab0',cost:0,fish:[['🐟','Minnow',3],['🐠','Clownfish',6],['🦐','Shrimp',4],['🐡','Pufferfish',12]]},
  {name:'Coral Cove',sky:'#ffd6ea',sea:'#2aa8a0',cost:120,fish:[['🐠','Coral fish',10],['🦑','Squid',16],['🦀','Crab',12],['🐙','Octopus',30]]},
  {name:'Frost Bay',sky:'#e6f2fb',sea:'#3a7aa8',cost:350,fish:[['🐟','Ice cod',22],['🦭','Seal pup',40],['🐧','Penguin pal',35],['🐋','Blue whale',90]]},
  {name:'Lava Lagoon',sky:'#ffb08a',sea:'#a84a2a',cost:800,fish:[['🐡','Fire puffer',50],['🦞','Lava lobster',70],['🐉','Sea dragon',180],['🔥','Ember eel',90]]},
  {name:'Golden Isle',sky:'#fff0a8',sea:'#c8a02a',cost:1800,fish:[['🐠','Gold fish',120],['💎','Gem fish',220],['👑','King crab',300],['🌟','Golden whale',800]]}];
const RODS=[['Stick rod',0],['Bamboo rod',60],['Steel rod',220],['Pro rod',600],['Legend rod',1400]];
A.register({
  id:'fishfrenzy',name:'Fish Frenzy',tag:'Answer for energy, go fishing, sell fish and travel to new islands',
  blurb:'Right answers fill your energy. Spend energy to cast your line and catch fish, which sell for coins right away. Buy better rods to catch rarer fish and sail to new islands with fancier fish, all the way to Golden Isle and the Golden Whale. Earn as many coins as you can in 3 minutes!',
  how:['Answer with the arrow buttons (or tap): right answers = ⚡ energy','🎣 Cast costs 5 energy and catches a fish','🛒 Shop: better rods and new islands','Most coins in 3 minutes'],
  pad:['left','up','down','right','jump','pet'],jumpLabel:'🎣 Cast',petLabel:'🛒 Shop',topdown:true,grid:true,fmt:s=>s+' coins',
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts()],
  thumb(c,w,h){c.fillStyle='#9fd8ff';c.fillRect(0,0,w,h/2);c.fillStyle='#2a8ab0';c.fillRect(0,h/2,w,h/2);c.fillStyle='#8a6247';c.fillRect(0,h/2-6,w*.4,6);c.strokeStyle='#333';c.beginPath();c.moveTo(w*.35,h/2-20);c.lineTo(w*.6,h*.7);c.stroke();c.font='18px sans-serif';c.fillText('🐠',w*.6,h*.8)},
  create(env){const lv=A.opt('quizLv');
    let energy=10,coins=0,total=0,isle=0,maxIsle=0,rod=0,time=180,t=0,qb=QB(env,lv),shop=null,prev={},crect=null,done=false,pops=[],catches=[],cast=null,streak=0,right=0,best=null,pre=1;
    function answered(ok){if(ok){right++;streak++;const e=3+Math.min(3,Math.floor(streak/3));energy+=e;A.sfx('coin');pops.push({txt:'+'+e+' ⚡',t:0,c:'#ffe48a'})}else{streak=0;A.sfx('hit')}}
    function doCast(){if(cast)return;if(energy<5){pops.push({txt:'Need 5 ⚡ energy! Answer questions',t:0,c:'#ff8fb1'});A.sfx('hit');return}energy-=5;cast={t:0,dur:.9}}
    function land(){const F=ISLES[isle].fish,roll=Math.random()+rod*.12;const k=roll>1.15?3:roll>.85?2:roll>.5?1:0,f=F[Math.min(3,k)],v=Math.round(f[2]*(1+rod*.15));coins+=v;total+=v;
      catches.unshift({f,v,t:0});catches=catches.slice(0,5);if(!best||v>best.v)best={f,v};A.sfx(k===3?'rare':'splash');pops.push({txt:`${f[0]} ${f[1]}! +${v}`,t:0,c:k===3?'#ffd34a':'#fff'})}
    function shopItems(){const nr=RODS[rod+1],ni=ISLES[maxIsle+1];return[nr?{id:'rod',name:nr[0],desc:nr[1]+' coins · rarer fish',off:coins<nr[1]}:{id:'x',name:'Best rod!',desc:'maxed',off:1},
      ni?{id:'isle',name:'Sail to '+ni.name,desc:ni.cost+' coins',off:coins<ni.cost}:{id:'x',name:'All islands!',desc:'you found them all',off:1},
      {id:'swap',name:'Change island',desc:'now: '+ISLES[isle].name},{id:'back',name:'Back',desc:'keep fishing'}]}
    function buy(i){const it=shopItems()[i];if(it.id==='back'){shop=null;return}if(it.id==='swap'){isle=(isle+1)%(maxIsle+1);shop=shopItems();return}if(it.off){A.sfx('hit');return}
      if(it.id==='rod'){coins-=RODS[rod+1][1];rod++}else if(it.id==='isle'){coins-=ISLES[maxIsle+1].cost;maxIsle++;isle=maxIsle;pops.push({txt:'Welcome to '+ISLES[isle].name+'!',t:0})}A.sfx('buy');shop=shopItems()}
    function end(){if(done)return;done=true;env.finish({score:total,big:total+' coins',title:'Fish Frenzy!',lines:[`Right answers: ${right}`,`Islands reached: ${maxIsle+1} of ${ISLES.length}`,best?`Best catch: ${best.f[0]} ${best.f[1]} (${best.v})`:''].filter(Boolean),gold:Math.min(150,Math.round(total/40)+right),cleared:maxIsle===ISLES.length-1,delay:900})}
    return{
      get dbg(){return{get energy(){return energy},set energy(v){energy=v},get coins(){return coins},set coins(v){coins=v},get isle(){return isle},get rod(){return rod},get Q(){return qb.Q},get shop(){return shop},
        answer:i=>{const ok=qb.answer(i);if(ok!=null)answered(ok)},cast:doCast,openShop:()=>{shop=shopItems()},buy,step:()=>{}}},
      update(dt){t+=dt;pops=pops.filter(p=>(p.t+=dt)<1.2);for(const c of catches)c.t+=dt;if(done)return;if(pre>0){pre-=dt;env.taps.length=0;return}
        time-=dt;if(time<=0){end();return}
        if(cast){cast.t+=dt;if(cast.t>=cast.dur){cast=null;land()}}
        if(env.hit('pet')){shop=shop?null:shopItems();env.taps.length=0}
        if(env.hit('jump'))doCast();
        if(shop){const i=pickIn(env,prev,crect);if(i>=0)buy(i)}else qb.step(dt,answered);prev={...env.keys}},
      hud(){return[['time',fmtT(Math.max(0,time))],['coins',String(coins)]]},
      draw(ctx,vh){const I=ISLES[isle],top=vh*.42,sea=top*.55;ctx.fillStyle=I.sky;ctx.fillRect(0,0,W,sea);ctx.fillStyle='#fff8';ctx.beginPath();ctx.arc(W*.8,40,20,0,7);ctx.fill();
        const g=ctx.createLinearGradient(0,sea,0,top);g.addColorStop(0,I.sea);g.addColorStop(1,A.shade(I.sea,-.35));ctx.fillStyle=g;ctx.fillRect(0,sea,W,top-sea);
        ctx.fillStyle='#ffffff33';for(let i=0;i<14;i++)ctx.fillRect((i*47+t*18)%W,sea+8+(i*29)%(top-sea-10),12,2);
        ctx.fillStyle='#8a6247';ctx.fillRect(0,sea-8,W*.36,10);for(let x=6;x<W*.36;x+=26)ctx.fillRect(x,sea,5,26);
        ctx.save();ctx.translate(W*.26,sea-8);A.drawAvatar(ctx,env.look,1,0,false);ctx.restore();
        const bx=W*.62+(cast?Math.sin(cast.t*8)*3:0),by=sea+30+(cast?cast.t*20:Math.sin(t*2)*3);ctx.strokeStyle='#4a3024';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(W*.3,sea-30);ctx.quadraticCurveTo(W*.4,sea-56,W*.46,sea-40);ctx.stroke();
        ctx.strokeStyle='#333';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(W*.46,sea-40);ctx.lineTo(bx,by);ctx.stroke();ctx.fillStyle='#ff4d6d';ctx.beginPath();ctx.arc(bx,by,4,0,7);ctx.fill();
        ctx.fillStyle='#0e2f3a';ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='left';ctx.fillText(I.name,10,22);ctx.font='800 11px Nunito,sans-serif';ctx.fillText(`⚡ ${energy}   🎣 ${RODS[rod][0]}   ${streak>=3?'🔥 streak x'+streak:''}`,10,40);
        catches.forEach((c,i)=>{ctx.globalAlpha=Math.max(.3,1-i*.18);ctx.fillStyle='#ffffffcc';ctx.beginPath();ctx.roundRect(W-118,sea+6+i*24,110,21,8);ctx.fill();ctx.fillStyle='#0e2f3a';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(`${c.f[0]} ${c.f[1]} +${c.v}`,W-112,sea+21+i*24,98);ctx.globalAlpha=1});
        ctx.fillStyle='#14303a';ctx.fillRect(0,top,W,vh-top);
        if(shop)crect=drawChoose(ctx,`Shop · ${coins} coins`,shop,20,top+8,W-40,Math.min(300,vh-top-40));else qb.draw(ctx,20,top+14,W-40,Math.min(290,vh-top-50));
        ctx.fillStyle='#fff3e6';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(shop?'Pick with the arrows · 🛒 again to close':'Right answers = ⚡ · 🎣 Cast (5 ⚡) · 🛒 Shop',W/2,vh-12);
        popDraw(ctx,pops,top-10);if(pre>0){ctx.font='400 34px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.textAlign='center';ctx.strokeText('Gone fishing!',W/2,vh*.3);ctx.fillStyle='#ffc93c';ctx.fillText('Gone fishing!',W/2,vh*.3)}}
    };
  }
});

// =============== FARM CHAIN ===============
const CROPS=[{id:'carrot',e:'🥕',n:'Carrot',seed:2,grow:6,val:6,cost:0},{id:'corn',e:'🌽',n:'Corn',seed:3,grow:8,val:12,cost:60},{id:'tomato',e:'🍅',n:'Tomato',seed:4,grow:9,val:20,cost:160},
  {id:'pumpkin',e:'🎃',n:'Pumpkin',seed:6,grow:12,val:40,cost:350},{id:'berry',e:'🍓',n:'Strawberry',seed:7,grow:12,val:60,cost:700},{id:'apple',e:'🍏',n:'Golden apple',seed:10,grow:15,val:120,cost:1400}];
A.register({
  id:'farmchain',name:'Farm Chain',tag:'Answer for water, plant seeds, sell crops and unlock new ones',
  blurb:'Right answers give you 💧 water. Plant seeds with water and they grow on their own, then sell for coins when they\'re ready. Unlock new crops (corn, tomatoes, pumpkins, strawberries, golden apples), more fields and sprinklers. Earn the most coins in 3 minutes!',
  how:['Answer with the arrow buttons (or tap): right answers = 💧 water','🌱 Plant puts your best crop in an empty field (costs water)','Ripe crops sell by themselves','🛒 Shop: new crops, more fields, sprinklers'],
  pad:['left','up','down','right','jump','pet'],jumpLabel:'🌱 Plant',petLabel:'🛒 Shop',topdown:true,grid:true,fmt:s=>s+' coins',
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts()],
  thumb(c,w,h){c.fillStyle='#9fd8ff';c.fillRect(0,0,w,h*.3);c.fillStyle='#8a5a3a';c.fillRect(0,h*.3,w,h*.7);c.font='16px sans-serif';['🥕','🌽','🎃','🍓'].forEach((e,i)=>c.fillText(e,10+i*28,h*.7))},
  create(env){const lv=A.opt('quizLv');
    let water=6,coins=0,total=0,unl=0,plots=4,spr=0,time=180,t=0,qb=QB(env,lv),shop=null,prev={},crect=null,done=false,pops=[],parts=[],streak=0,right=0,pre=1,sold=0;
    const F=Array.from({length:9},()=>null);
    function answered(ok){if(ok){right++;streak++;const w=2+Math.min(2,Math.floor(streak/4));water+=w;A.sfx('coin');pops.push({txt:'+'+w+' 💧',t:0,c:'#7fd3ff'})}else{streak=0;A.sfx('hit')}}
    function plant(){const i=F.findIndex((f,j)=>j<plots&&!f);if(i<0){pops.push({txt:'All fields are full!',t:0,c:'#ff8fb1'});return}
      let c=null;for(let k=unl;k>=0;k--)if(water>=CROPS[k].seed){c=CROPS[k];break}if(!c){pops.push({txt:'Need more 💧 water!',t:0,c:'#ff8fb1'});A.sfx('hit');return}
      water-=c.seed;F[i]={c,g:0};A.sfx('click')}
    function shopItems(){const nc=CROPS[unl+1];return[nc?{id:'crop',name:'Unlock '+nc.e+' '+nc.n,desc:nc.cost+' coins · sells '+nc.val,off:coins<nc.cost}:{id:'x',name:'All crops!',desc:'unlocked',off:1},
      plots<9?{id:'plot',name:'New field',desc:(40+plots*30)+' coins',off:coins<40+plots*30}:{id:'x',name:'9 fields!',desc:'maxed',off:1},
      spr<3?{id:'spr',name:'Sprinkler',desc:(100+spr*150)+' coins · grow faster',off:coins<100+spr*150}:{id:'x',name:'Sprinklers maxed',desc:'',off:1},{id:'back',name:'Back',desc:'keep farming'}]}
    function buy(i){const it=shopItems()[i];if(it.id==='back'){shop=null;return}if(it.off){A.sfx('hit');return}
      if(it.id==='crop'){unl++;coins-=CROPS[unl].cost;pops.push({txt:CROPS[unl].e+' '+CROPS[unl].n+' unlocked!',t:0})}else if(it.id==='plot'){coins-=40+plots*30;plots++}else if(it.id==='spr'){coins-=100+spr*150;spr++}A.sfx('buy');shop=shopItems()}
    function end(){if(done)return;done=true;env.finish({score:total,big:total+' coins',title:'Farm Chain!',lines:[`Right answers: ${right}`,`Crops sold: ${sold}`,`Best crop: ${CROPS[unl].e} ${CROPS[unl].n}`],gold:Math.min(150,Math.round(total/10)+right),cleared:unl===CROPS.length-1,delay:900})}
    const pos=i=>{const cols=3,cw=(W-40)/cols;return{x:20+(i%cols)*cw+cw/2,y:60+Math.floor(i/cols)*58}};
    return{
      get dbg(){return{get water(){return water},set water(v){water=v},get coins(){return coins},set coins(v){coins=v},get unl(){return unl},get plots(){return plots},F,get Q(){return qb.Q},get shop(){return shop},
        answer:i=>{const ok=qb.answer(i);if(ok!=null)answered(ok)},plant,openShop:()=>{shop=shopItems()},buy}},
      update(dt){t+=dt;pops=pops.filter(p=>(p.t+=dt)<1.2);parts=A.stepParts(parts,dt,120);if(done)return;if(pre>0){pre-=dt;env.taps.length=0;return}
        time-=dt;if(time<=0){end();return}
        F.forEach((f,i)=>{if(!f)return;f.g+=dt*(1+spr*.3)/f.c.grow;if(f.g>=1){coins+=f.c.val;total+=f.c.val;sold++;const p=pos(i);A.puff(parts,p.x,p.y,8,'#ffd34a',80);pops.push({txt:f.c.e+' +'+f.c.val,t:0,c:'#ffe48a'});F[i]=null;A.sfx('coin')}});
        if(env.hit('pet')){shop=shop?null:shopItems();env.taps.length=0}
        if(env.hit('jump'))plant();
        if(shop){const i=pickIn(env,prev,crect);if(i>=0)buy(i)}else qb.step(dt,answered);prev={...env.keys}},
      hud(){return[['time',fmtT(Math.max(0,time))],['coins',String(coins)]]},
      draw(ctx,vh){const top=vh*.44;ctx.fillStyle='#9fd8ff';ctx.fillRect(0,0,W,40);ctx.fillStyle='#7ab85a';ctx.fillRect(0,40,W,top-40);
        ctx.fillStyle='#0e2f3a';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(`💧 ${water}   🌱 ${CROPS[unl].e} ${CROPS[unl].n}   💦 sprinklers ${spr}   ${streak>=4?'🔥 x'+streak:''}`,10,26);
        for(let i=0;i<9;i++){const p=pos(i),f=F[i],lock=i>=plots;ctx.fillStyle=lock?'#5a8a4a':'#8a5a3a';ctx.beginPath();ctx.roundRect(p.x-50,p.y-22,100,46,8);ctx.fill();
          if(lock){ctx.fillStyle='#ffffff88';ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText('🔒',p.x,p.y+6);continue}
          ctx.fillStyle='#6a4028';for(let r=0;r<3;r++)ctx.fillRect(p.x-44,p.y-14+r*13,88,3);
          if(f){const s=.4+.6*f.g;ctx.save();ctx.translate(p.x,p.y+8);ctx.scale(s,s);ctx.font='26px sans-serif';ctx.textAlign='center';ctx.fillText(f.g<.35?'🌱':f.c.e,0,0);ctx.restore();
            ctx.fillStyle='#0e2f3a55';ctx.fillRect(p.x-40,p.y+18,80,4);ctx.fillStyle='#7ee08a';ctx.fillRect(p.x-40,p.y+18,80*f.g,4)}
          else{ctx.fillStyle='#ffffff66';ctx.font='700 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('empty',p.x,p.y+4)}}
        if(spr){ctx.fillStyle='#7fd3ff88';for(let i=0;i<12;i++){const x=(i*37+t*40)%W,y=50+((i*53+t*60)%(top-60));ctx.fillRect(x,y,2,5)}}
        A.drawParts(ctx,parts);ctx.fillStyle='#14303a';ctx.fillRect(0,top,W,vh-top);
        if(shop)crect=drawChoose(ctx,`Shop · ${coins} coins`,shop,20,top+8,W-40,Math.min(300,vh-top-40));else qb.draw(ctx,20,top+14,W-40,Math.min(290,vh-top-50));
        ctx.fillStyle='#fff3e6';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(shop?'Pick with the arrows · 🛒 again to close':'Right answers = 💧 · 🌱 Plant · 🛒 Shop',W/2,vh-12);
        popDraw(ctx,pops,top-10);if(pre>0){ctx.font='400 34px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.textAlign='center';ctx.strokeText('Time to farm!',W/2,vh*.3);ctx.fillStyle='#ffc93c';ctx.fillText('Time to farm!',W/2,vh*.3)}}
    };
  }
});
// =============== KNOCK DOCK (knockabout style) ===============
const KNR=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.9,think:4.5,err:.25,react:.9},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.95,think:4,err:.2,react:.75},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:1,think:3.6,err:.17,react:.6}];
const KNB=[{id:'power',name:'Mega push',desc:'+30% push power'},{id:'heavy',name:'Heavy boots',desc:'get pushed less'},{id:'speed',name:'Fast feet',desc:'+15% speed'},{id:'shield',name:'Bubble',desc:'can\'t be pushed 6 s'}];
A.register({
  id:'knockdock',name:'Knock Dock',tag:'Bump rivals off a shrinking dock! Answer questions for power-ups',
  blurb:'Four players on a round dock in the sea. Run at a rival and push them into the water to score a knockout. Open the questions to earn power-ups like a mega push, heavy boots, fast feet and a bubble shield, but you stand still while you answer! The dock shrinks as time runs out. Most knockouts in 2 minutes wins.',
  how:['Move with the arrows','Jump button = PUSH the closest rival','❓ opens the questions. Every 2 right answers, pick a power-up','Knock rivals into the sea. Don\'t fall in yourself!'],
  pad:['left','up','down','right','jump','pet'],jumpLabel:'💥 Push',petLabel:'❓ Questions',topdown:true,grid:true,fmt:s=>s+' KOs',
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts()],
  thumb(c,w,h){c.fillStyle='#2a8ab0';c.fillRect(0,0,w,h);c.fillStyle='#b88a5a';c.beginPath();c.ellipse(w/2,h/2,w*.36,h*.36,0,0,7);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.arc(w*.45,h*.5,8,0,7);c.fill();c.fillStyle='#e8602c';c.beginPath();c.arc(w*.85,h*.5,8,0,7);c.fill();c.fillStyle='#fff';c.font='14px sans-serif';c.fillText('💥',w*.6,h*.45)},
  create(env){A.tune(KNR);const lv=A.opt('quizLv'),TIME=120;
    const mk=(name,look,col)=>({name,look,col,x:0,y:0,vx:0,vy:0,face:0,pow:1,heavy:1,sp:1,shield:0,cd:0,out:0,ko:0,falls:0,last:null,lastT:0,right:0,swing:0});
    const me=mk('You',env.look,'#ffc93c'),cpus=KNR.map(r=>Object.assign(mk(r.name,r.look,r.look.body),{ai:r,think:r.think*(.5+Math.random()),ans:0})),all=[me,...cpus];
    let t=0,time=TIME,quiz=false,choose=null,qb=QB(env,lv),prev={},crect=null,done=false,pops=[],parts=[],pre=1.2;
    const C=()=>({x:W/2,y:env.viewH*.4}),RAD=()=>Math.max(105,175-(TIME-time)*.6);
    const spawn=(p,i)=>{const c=C(),a=i*Math.PI/2+Math.PI/4;p.x=c.x+Math.cos(a)*RAD()*.5;p.y=c.y+Math.sin(a)*RAD()*.5;p.vx=p.vy=0;p.out=0;p.shield=Math.max(p.shield,1.5)};all.forEach(spawn);
    function boost(p,id){if(id==='power')p.pow*=1.3;else if(id==='heavy')p.heavy*=1.35;else if(id==='speed')p.sp*=1.15;else if(id==='shield')p.shield=6;if(p===me)pops.push({txt:KNB.find(b=>b.id===id).name+'!',t:0})}
    function push(p){if(p.cd>0||p.out)return;p.cd=.55;p.swing=.2;const tg=all.filter(q=>q!==p&&!q.out).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
      if(tg&&Math.hypot(tg.x-p.x,tg.y-p.y)<46){if(tg.shield>0){pops.push({txt:'Blocked!',t:0,c:'#7fd3ff'});return}const d=Math.hypot(tg.x-p.x,tg.y-p.y)||1,f=330*p.pow/tg.heavy;tg.vx+=(tg.x-p.x)/d*f;tg.vy+=(tg.y-p.y)/d*f;tg.last=p;tg.lastT=3;A.puff(parts,(tg.x+p.x)/2,(tg.y+p.y)/2,10,'#ffe48a',140);A.sfx('hit')}}
    function answered(ok){if(ok){me.right++;A.sfx('coin');if(me.right%2===0)choose=[...KNB].sort(()=>Math.random()-.5)}else{A.sfx('hit');pops.push({txt:'Oops!',t:0,c:'#ff8fb1'})}}
    const clearHits=()=>{for(const k of ['up','down','left','right','jump','pet'])env.hit(k);env.taps.length=0};
    function end(){if(done)return;done=true;const order=[...all].sort((a,b)=>b.ko-a.ko||a.falls-b.falls),pl=order.indexOf(me)+1;
      env.finish({place:pl,score:me.ko,big:pl===1?'Dock champion!':['1st','2nd','3rd','4th'][pl-1]+' place',title:pl===1?'You win Knock Dock!':'Good brawl!',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.ko} KOs · ${c.falls} falls</span></li>`).join('')}</ol>`,
        lines:[`Right answers: ${me.right}`],gold:me.right*2+me.ko*4+[45,25,12,5][pl-1],delay:900})}
    return{
      get dbg(){return{me,cpus,get quiz(){return quiz},get choose(){return choose},get Q(){return qb.Q},open:()=>{quiz=true;clearHits()},close:()=>{quiz=false},push:()=>push(me),
        answer:i=>{const ok=qb.answer(i);if(ok!=null)answered(ok)},pick:i=>{if(choose){boost(me,choose[i].id);choose=null}},R:RAD,C}},
      update(dt){t+=dt;pops=pops.filter(p=>(p.t+=dt)<1);parts=A.stepParts(parts,dt,150);if(done)return;if(pre>0){pre-=dt;env.taps.length=0;return}
        time-=dt;if(time<=0){end();return}const c=C(),R=RAD();
        for(const p of all){p.cd=Math.max(0,p.cd-dt);p.shield=Math.max(0,p.shield-dt);p.swing=Math.max(0,p.swing-dt);p.lastT=Math.max(0,p.lastT-dt);if(p.lastT<=0)p.last=null}
        if(env.hit('pet')){quiz=!quiz;choose=null;clearHits()}
        let ax=0,ay=0;
        if(quiz){if(choose){const i=pickIn(env,prev,crect);if(i>=0){boost(me,choose[i].id);choose=null}}else qb.step(dt,answered)}
        else{const k=env.keys;ax=(k.right?1:0)-(k.left?1:0);ay=(k.down?1:0)-(k.up?1:0);if(env.hit('jump'))push(me)}
        const acc=(p,x,y)=>{if(p.out)return;const l=Math.hypot(x,y);if(l){p.vx+=x/l*620*p.sp*dt;p.vy+=y/l*620*p.sp*dt}};acc(me,ax,ay);
        for(const q of cpus){if(q.out)continue;if(q.ans>0){q.ans-=dt;if(q.ans<=0&&Math.random()>q.ai.err){q.right++;if(q.right%2===0)boost(q,KNB[Math.random()*4|0].id)}continue}
          q.think-=dt;if(q.think<=0){q.think=q.ai.think*(1+Math.random());q.ans=1.1;continue}
          const dc=Math.hypot(q.x-c.x,q.y-c.y);let tx,ty;
          if(dc>R*.72){tx=c.x-q.x;ty=c.y-q.y}else{const tg=all.filter(o=>o!==q&&!o.out).sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y))[0];if(tg){tx=tg.x-q.x+(tg.x-c.x)*-.15;ty=tg.y-q.y+(tg.y-c.y)*-.15;if(Math.hypot(tg.x-q.x,tg.y-q.y)<40&&q.cd<=0&&Math.random()<dt/(q.ai.react*.12))push(q)}}
          acc(q,(tx||0)*q.ai.pace,(ty||0)*q.ai.pace)}
        for(const p of all){if(p.out){p.out-=dt;if(p.out<=0){spawn(p,all.indexOf(p));p.out=0}continue}
          const fr=Math.pow(.04,dt);p.vx*=fr;p.vy*=fr;const mx=170*p.sp;const v=Math.hypot(p.vx,p.vy);if(v>mx&&p.lastT<=2.6){p.vx*=mx/v;p.vy*=mx/v}p.x+=p.vx*dt;p.y+=p.vy*dt;
          if(Math.hypot(p.x-c.x,p.y-c.y)>R+4){p.out=2;p.falls++;A.puff(parts,p.x,p.y,16,'#bfe9ff',150);A.sfx('splash');if(p.last){p.last.ko++;pops.push({txt:p.last.name+' knocked out '+(p===me?'you':p.name)+'!',t:0,c:p.last===me?'#ffe48a':'#ff8fb1'})}else pops.push({txt:(p===me?'You':p.name)+' fell in!',t:0,c:'#bfe9ff'});if(p===me)quiz=false}}
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(a.out||b.out)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<26&&d>0){const o=(26-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o}}
        prev={...env.keys}},
      hud(){return[['time',fmtT(Math.max(0,time))],['KOs',String(me.ko)]]},
      draw(ctx,vh){const c=C(),R=RAD();ctx.fillStyle='#2a8ab0';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#ffffff33';for(let i=0;i<40;i++)ctx.fillRect((i*53+t*20)%W,(i*37)%vh,12,2);
        ctx.fillStyle='#00000025';ctx.beginPath();ctx.ellipse(c.x+6,c.y+12,R,R,0,0,7);ctx.fill();ctx.fillStyle='#b88a5a';ctx.beginPath();ctx.arc(c.x,c.y,R,0,7);ctx.fill();
        ctx.save();ctx.beginPath();ctx.arc(c.x,c.y,R,0,7);ctx.clip();ctx.fillStyle='#9a6e44';for(let y=c.y-R;y<c.y+R;y+=18)ctx.fillRect(c.x-R,y,2*R,2);ctx.restore();ctx.strokeStyle='#ffffff55';ctx.lineWidth=4;ctx.beginPath();ctx.arc(c.x,c.y,R,0,7);ctx.stroke();
        for(const p of [...all].filter(p=>!p.out).sort((a,b)=>a.y-b.y)){ctx.save();ctx.translate(p.x,p.y+13);A.drawAvatar(ctx,p.look,1,0,false);ctx.restore();
          if(p.swing>0){ctx.fillStyle='#ffe48a';ctx.font='18px sans-serif';ctx.textAlign='center';ctx.fillText('💥',p.x,p.y-24)}
          if(p.shield>0){ctx.strokeStyle='#7fd3ff';ctx.lineWidth=3;ctx.globalAlpha=.6+.3*Math.sin(t*8);ctx.beginPath();ctx.arc(p.x,p.y,24,0,7);ctx.stroke();ctx.globalAlpha=1}
          if(p.ans>0){ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('❓',p.x+14,p.y-28)}
          ctx.fillStyle=p===me?'#ffe48a':'#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(p.name+' '+p.ko,p.x,p.y+26)}
        A.drawParts(ctx,parts);
        ctx.fillStyle='#0e2f3acc';ctx.fillRect(0,0,W,26);ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(all.map(p=>`${p.name} ${p.ko}`).join('  ·  ')+`   ⭐ ${me.right} right`,W/2,17);
        if(me.out){ctx.fillStyle='#fff';ctx.font='400 22px "Lilita One",sans-serif';ctx.fillText('Splash! Back in '+Math.ceil(me.out),W/2,c.y)}
        if(quiz){ctx.fillStyle='#0e2f3ae0';ctx.fillRect(0,vh*.4,W,vh*.6);ctx.fillStyle='#ffe48a';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('You are standing still! Press ❓ again to fight',W/2,vh*.4+16);
          if(choose)crect=drawChoose(ctx,'Pick a power-up!',choose,20,vh*.4+24,W-40,Math.min(270,vh*.55));else qb.draw(ctx,20,vh*.4+26,W-40,Math.min(260,vh*.55))}
        else{ctx.fillStyle='#fff';ctx.font='700 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('💥 = push · ❓ = questions for power-ups',W/2,vh-6)}
        popDraw(ctx,pops,vh*.12+40);if(pre>0){ctx.font='400 36px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.textAlign='center';ctx.strokeText('Knock them off!',W/2,vh*.75);ctx.fillStyle='#ffc93c';ctx.fillText('Knock them off!',W/2,vh*.75)}}
    };
  }
});
// =============== SKY STEPS (Don't Look Down style) ===============
const SKR=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.8,err:.3},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.9,err:.25},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:1,err:.2}];
const SKB=[{id:'dbl',name:'Double jump',desc:'jump again in the air'},{id:'spring',name:'Spring shoes',desc:'+15% jump height'},{id:'feather',name:'Feather',desc:'fall slower'},{id:'energy',name:'+8 energy',desc:'for checkpoints'}];
const SKZ=[['Grassy Hills','#bfe6ff','#8ad07a','#6a4a2a'],['Snowy Peaks','#dfeefa','#f4f8ff','#8aa0b8'],['Cloud Kingdom','#ffd6f0','#ffffff','#c8b8ff']];
A.register({
  id:'skysteps',name:'Sky Steps',tag:'Don\'t look down! Climb to the top, pay for checkpoints with right answers',
  blurb:'A giant climb through Grassy Hills, Snowy Peaks and the Cloud Kingdom, with moving and crumbling platforms. If you fall, you go back to your last checkpoint flag, and flags cost 5 energy. Press ❓ to answer questions for energy (you stand still while you answer). Every 4 right answers pick a power-up: double jump, spring shoes, feather fall or bonus energy. Race the CPUs to the top!',
  how:['◀ ▶ to move, Jump button (or ▲) to jump','Flags save your spot if you have 5 ⚡ energy','❓ opens the questions for energy. Every 4 right = a power-up','Fall and you go back to your last flag'],
  pad:['left','up','down','right','jump','pet'],petLabel:'❓ Questions',topdown:true,grid:true,fmt:s=>s+' m',
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts()],
  thumb(c,w,h){c.fillStyle='#bfe6ff';c.fillRect(0,0,w,h);c.fillStyle='#8a6a4a';[[10,h-12],[50,h-34],[20,h-56],[64,h-74]].forEach(([x,y])=>c.fillRect(x,y,34,7));c.fillStyle='#ff4d6d';c.fillRect(80,h-92,2,16);c.beginPath();c.moveTo(82,h-92);c.lineTo(94,h-88);c.lineTo(82,h-84);c.fill()},
  create(env){A.tune(SKR);const lv=A.opt('quizLv'),TOP=3600;
    // seeded course
    let sd=1234;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
    const P=[{x:0,y:0,w:W,k:'ground'}];let px=W/2,y=0,n=0;
    while(y>-TOP+100){y-=76+rnd()*14;n++;const z=Math.min(2,Math.floor(-y/1200)),flag=n%10===0,w=flag?120:58+rnd()*26-z*6;let x=A.clamp(px+(rnd()<.5?-1:1)*(50+rnd()*85),10+w/2,W-10-w/2);
      const r=rnd(),k=flag?'flag':z>=1&&r<.3?'move':z>=2&&r<.6?'crumble':'plain';P.push({x,y,w,k,z,bx:x,ph:rnd()*6,cr:0,gone:0});px=x}
    P.push({x:W/2,y:-TOP,w:W*.8,k:'top',z:2});
    const me={x:W/2,y:-10,vx:0,vy:0,on:null,cp:P[0],jumps:0,dbl:0,spring:1,feather:0,energy:3,right:0,face:1,falls:0,best:0};
    const cpus=SKR.map(r=>({...r,h:0,cp:0,t:2+rnd()*3,done:0}));
    let t=0,cam=-env.viewH*.6,quiz=false,choose=null,qb=QB(env,lv),prev={},crect=null,done=false,pops=[],parts=[],pre=1.2,finishers=[];
    const pf=p=>p.k==='move'?A.clamp(p.bx+Math.sin(t*1.2+p.ph)*50,p.w/2+4,W-p.w/2-4):p.x;
    function boost(id){if(id==='dbl')me.dbl++;else if(id==='spring')me.spring*=1.15;else if(id==='feather')me.feather=1;else if(id==='energy')me.energy+=8;pops.push({txt:SKB.find(b=>b.id===id).name+'!',t:0})}
    function answered(ok){if(ok){me.right++;me.energy+=2;A.sfx('coin');pops.push({txt:'+2 ⚡',t:0,c:'#ffe48a'});if(me.right%4===0)choose=[...SKB].sort(()=>Math.random()-.5)}else{A.sfx('hit');pops.push({txt:'Oops!',t:0,c:'#ff8fb1'})}}
    const clearHits=()=>{for(const k of ['up','down','left','right','jump','pet'])env.hit(k);env.taps.length=0};
    function end(){if(done)return;done=true;const all=[{name:'You',h:-Math.min(0,me.best)},...cpus.map(c=>({name:c.name,h:c.h}))];const order=[...finishers,...all.filter(a=>!finishers.find(f=>f.name===a.name)).sort((a,b)=>b.h-a.h)];
      const pl=order.findIndex(o=>o.name==='You')+1,mh=Math.round(-me.best/10);
      env.finish({place:pl,score:mh,cleared:finishers[0]&&finishers[0].name==='You',big:pl===1?'Top of the sky!':['1st','2nd','3rd','4th'][pl-1]+' place',title:pl===1?'You climbed to the top first!':'Good climb!',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c.name==='You'?'me':''}"><span>${i+1}. ${c.name}</span><span>${finishers.includes(c)?'top!':Math.round(c.h/10)+' m'}</span></li>`).join('')}</ol>`,
        lines:[`Highest point: ${mh} m of ${TOP/10}`,`Falls: ${me.falls}`,`Right answers: ${me.right}`],gold:me.right*2+Math.round(mh/8)+[45,25,12,5][pl-1],delay:1000})}
    let time=300,dj=false;
    return{
      get dbg(){return{me,cpus,P,get quiz(){return quiz},get choose(){return choose},get Q(){return qb.Q},open:()=>{quiz=true;clearHits()},close:()=>{quiz=false},
        answer:i=>{const ok=qb.answer(i);if(ok!=null)answered(ok)},pick:i=>{if(choose){boost(choose[i].id);choose=null}},warp:(x,y)=>{me.x=x;me.y=y;me.vx=me.vy=0},pf,jump:()=>{dj=true}}},
      update(dt){t+=dt;pops=pops.filter(p=>(p.t+=dt)<1);parts=A.stepParts(parts,dt,150);if(done)return;if(pre>0){pre-=dt;env.taps.length=0;return}
        time-=dt;if(time<=0){end();return}
        // cpus
        for(const c of cpus){if(c.done)continue;c.t-=dt;c.h+=28*c.pace*dt*(.6+Math.random()*.8);if(c.t<=0){c.t=4+Math.random()*5;if(Math.random()<c.err){c.h=Math.max(c.cp,c.h-150-Math.random()*250);}}
          if(c.h-c.cp>820&&Math.random()<dt)c.cp=c.h;if(c.h>=TOP){c.done=1;c.h=TOP;finishers.push({name:c.name,h:TOP});pops.push({txt:c.name+' reached the top!',t:0,c:'#ff8fb1'})}}
        if(env.hit('pet')&&me.on){quiz=!quiz;choose=null;clearHits()}else if(quiz&&!me.on)quiz=false;
        const k=env.keys;let jump=false,mx=0;
        if(quiz){if(choose){const i=pickIn(env,prev,crect);if(i>=0){boost(choose[i].id);choose=null}}else qb.step(dt,answered)}
        else{mx=(k.right?1:0)-(k.left?1:0);jump=env.hit('jump')||env.hit('up')||dj;dj=false;env.hit('down')}
        me.vx+=(mx*175-me.vx)*Math.min(1,(me.on?14:7)*dt);if(mx)me.face=mx;
        if(jump){if(me.on){me.vy=-630*Math.sqrt(me.spring);me.on=null;me.jumps=0;A.sfx('jump')}else if(me.jumps<me.dbl){me.jumps++;me.vy=-540*Math.sqrt(me.spring);A.puff(parts,me.x,me.y,6,'#fff',60);A.sfx('jump')}}
        const oldY=me.y;if(me.on){const p=me.on;if(p.k==='move'){me.x+=(pf(p)-(p.lx??pf(p)));}if(p.k==='crumble'){p.cr+=dt;if(p.cr>1.4){p.gone=3;me.on=null}}
          if(me.on&&Math.abs(me.x-pf(p))>p.w/2+6)me.on=null}
        for(const p of P){p.lx=pf(p);if(p.gone>0){p.gone-=dt;if(p.gone<=0)p.cr=0}}
        if(!me.on){me.vy+=1500*dt;if(me.feather&&me.vy>260)me.vy=260;me.y+=me.vy*dt}
        me.x=A.clamp(me.x+me.vx*dt,10,W-10);
        if(!me.on&&me.vy>=0)for(const p of P){if(p.gone>0)continue;const x=pf(p);if(oldY<=p.y+1&&me.y>=p.y&&Math.abs(me.x-x)<p.w/2+4){me.y=p.y;me.vy=0;me.on=p;me.jumps=0;
          if(p.k==='flag'&&me.cp!==p){if(me.energy>=5){me.energy-=5;me.cp=p;A.sfx('level');pops.push({txt:'Checkpoint saved! (-5 ⚡)',t:0,c:'#7ee08a'})}else if(!p.warned||t-p.warned>3){p.warned=t;pops.push({txt:'Need 5 ⚡ to save here! Press ❓',t:0,c:'#ff8fb1'})}}
          if(p.k==='top'){finishers.push({name:'You',h:TOP});A.sfx('win');end();return}break}}
        me.best=Math.min(me.best,me.y);
        if(me.y>me.cp.y+env.viewH*.75){me.falls++;me.x=pf(me.cp);me.y=me.cp.y;me.vx=me.vy=0;me.on=me.cp;A.sfx('splash');pops.push({txt:'Don\'t look down! Back to your flag',t:0,c:'#ff8fb1'})}
        const tc=me.y-env.viewH*.6;cam+=(tc-cam)*Math.min(1,5*dt);prev={...k}},
      hud(){return[['height',Math.round(-me.y/10)+' m'],['⚡',String(me.energy)]]},
      draw(ctx,vh){const z=Math.min(2,Math.max(0,Math.floor(-me.y/1200))),Z=SKZ[z],g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,Z[1]);g.addColorStop(1,'#ffffff');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffffffa0';for(let i=0;i<6;i++){const cy=((i*173-cam*.3)%(vh+60)+vh+60)%(vh+60)-30,cx=(i*97+t*6)%(W+80)-40;ctx.beginPath();ctx.ellipse(cx,cy,34,11,0,0,7);ctx.ellipse(cx+20,cy-5,22,11,0,0,7);ctx.fill()}
        const Y=yy=>yy-cam;
        for(const p of P){const y=Y(p.y);if(y<-20||y>vh+20||p.gone>0)continue;const x=pf(p),zz=SKZ[p.z||0];
          if(p.k==='ground'){ctx.fillStyle='#8ad07a';ctx.fillRect(0,y,W,vh);continue}
          ctx.fillStyle=p.k==='crumble'?'#c8a07a':p.k==='move'?'#7fb8ff':p.k==='top'?'#ffd34a':zz[3];ctx.globalAlpha=p.k==='crumble'&&p.cr>0?1-p.cr*.7:1;const sh=p.k==='crumble'&&p.cr>0?Math.sin(t*60)*2:0;
          ctx.beginPath();ctx.roundRect(x-p.w/2+sh,y,p.w,12,5);ctx.fill();ctx.fillStyle=zz[2];ctx.beginPath();ctx.roundRect(x-p.w/2+sh,y,p.w,5,3);ctx.fill();ctx.globalAlpha=1;
          if(p.k==='flag'){ctx.fillStyle='#4a3024';ctx.fillRect(x+p.w/2-14,y-30,3,30);ctx.fillStyle=me.cp===p?'#7ee08a':'#ff4d6d';ctx.beginPath();ctx.moveTo(x+p.w/2-11,y-30);ctx.lineTo(x+p.w/2+4,y-25);ctx.lineTo(x+p.w/2-11,y-20);ctx.fill()}
          if(p.k==='top'){ctx.fillStyle='#0e2f3a';ctx.font='400 18px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('🏆 THE TOP 🏆',x,y-14)}}
        ctx.save();ctx.translate(me.x,Y(me.y));A.drawAvatar(ctx,env.look,me.face,0,!me.on);ctx.restore();A.drawParts(ctx,parts.map?parts:parts);
        // progress bar with CPUs
        const bx=W-16,bt=40,bh=vh-120;ctx.fillStyle='#0e2f3a55';ctx.fillRect(bx-3,bt,6,bh);const dot=(h,col,lab)=>{const yy=bt+bh*(1-Math.min(1,h/TOP));ctx.fillStyle=col;ctx.beginPath();ctx.arc(bx,yy,6,0,7);ctx.fill();ctx.fillStyle='#0e2f3a';ctx.font='800 8px Nunito,sans-serif';ctx.textAlign='right';ctx.fillText(lab,bx-9,yy+3)};
        cpus.forEach(c=>dot(c.h,c.look.body,c.name));dot(-me.y,'#ffc93c','You');
        ctx.fillStyle='#0e2f3acc';ctx.fillRect(0,0,W,26);ctx.fillStyle='#fff';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(`${Z[0]} · ⚡ ${me.energy} · ⏱ ${fmtT(Math.max(0,time))}${me.dbl?' · double jump':''}`,W/2,17);
        if(quiz){ctx.fillStyle='#0e2f3ae0';ctx.fillRect(0,vh*.38,W,vh*.62);ctx.fillStyle='#ffe48a';ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Right answers = ⚡ energy. Press ❓ again to climb',W/2,vh*.38+16);
          if(choose)crect=drawChoose(ctx,'Pick a power-up!',choose,20,vh*.38+24,W-40,Math.min(270,vh*.56));else qb.draw(ctx,20,vh*.38+26,W-40,Math.min(260,vh*.56))}
        else{ctx.fillStyle='#0e2f3a';ctx.font='700 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Jump to climb · flags save your spot for 5 ⚡ · ❓ = questions',W/2,vh-6)}
        popDraw(ctx,pops,vh*.2);if(pre>0){ctx.font='400 36px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.textAlign='center';ctx.strokeText('Don\'t look down!',W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText('Don\'t look down!',W/2,vh*.4)}}
    };
  }
});
A.TROPHIES.push({id:'skysteps',name:'Sky high',desc:'Reach the top first in Sky Steps',gold:100,test:e=>e.game==='skysteps'&&e.cleared});
A.TROPHIES.push({id:'knockdock',name:'Dock knockout',desc:'Win Knock Dock',gold:80,test:e=>e.game==='knockdock'&&e.place===1},
  {id:'quiztag',name:'Tag master',desc:'Win Quiz Tag',gold:80,test:e=>e.game==='quiztag'&&e.place===1},
  {id:'lavarise',name:'Above the lava',desc:'Win Lava Rise',gold:80,test:e=>e.game==='lavarise'&&e.place===1},
  {id:'fishfrenzy',name:'Golden fisher',desc:'Reach Golden Isle in Fish Frenzy',gold:120,test:e=>e.game==='fishfrenzy'&&e.cleared},
  {id:'farmchain',name:'Golden farmer',desc:'Unlock golden apples in Farm Chain',gold:120,test:e=>e.game==='farmchain'&&e.cleared});
})();
