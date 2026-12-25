// Quiz Boat Race: every right answer rows your boat forward. Every 4 right answers you pick a boost. First boat to the island wins.
(()=>{
const A=Arcade,W=A.W,DIST=1500;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},boat:'#e8602c',think:3.6,err:.25},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},boat:'#5b7fd1',think:3.3,err:.2},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},boat:'#7b9e62',think:3,err:.17}];
const BOOSTS=[{id:'oars',name:'Bigger oars',desc:'+30% rowing'},{id:'sail',name:'Sail',desc:'drift 4 m a second'},{id:'wave',name:'Big wave',desc:'rivals back 60 m'},
  {id:'turbo',name:'Turbo',desc:'next 3 count double'},{id:'anchor',name:'Anchor',desc:'stop the leader 6 s'},{id:'streak',name:'Lucky streak',desc:'streaks count double'}];
A.register({
  id:'quizboat',name:'Quiz Boat Race',tag:'Answer questions to row your boat. Pick boosts and race to the island!',
  blurb:'Four boats race to Treasure Island. Every right answer rows your boat forward, and a streak of right answers rows even further. A wrong answer makes you drop your oars for a moment. Every 4 right answers you choose a boost: bigger oars, a sail, a big wave, turbo and more.',
  how:['Answer with the arrow buttons (or tap an answer)','Every 4 right answers, pick a boost the same way','Streaks row further','Wrong answers make you wait a moment'],
  pad:['left','up','down','right'],topdown:true,grid:true,online:true,netOpts:[],fmt:s=>s+(s===1?' right answer':' right answers'),
  cardBtns:A.quizCardBtns,opts:[...A.quizOpts()],
  thumb(c,w,h){c.fillStyle='#2a8a96';c.fillRect(0,0,w,h);c.fillStyle='#ecd59c';c.beginPath();c.ellipse(w+6,h/2,26,40,0,0,7);c.fill();c.fillStyle='#4f8a3e';c.beginPath();c.arc(w-6,h/2-14,9,0,7);c.fill();
    ['#ffc93c','#e8602c','#5b7fd1','#7b9e62'].forEach((col,i)=>{const x=20+i*14,y=12+i*18;c.fillStyle=col;c.beginPath();c.moveTo(x-12,y);c.lineTo(x+12,y);c.lineTo(x+8,y+6);c.lineTo(x-8,y+6);c.fill()})},
  create(env){A.tune(RIVALS);const lv=A.opt('quizLv');
    const mk=(name,look,col)=>({name,look,col,pos:0,target:0,power:40,sail:0,turbo:0,streak:0,smult:1,stop:0,right:0,best:0});
    const net=A.net&&A.net.game==='quizboat'?A.net:null;
    // Online: just you and your friend. Each of you answers on your own screen and the boats are shared.
    const me=mk('You',env.look,'#ffc93c'),cpus=net?[mk(net.friendName,net.friendLook||A.P2LOOK,'#ff5ad8')]:RIVALS.map(r=>Object.assign(mk(r.name,r.look,r.boat),{ai:r,t:r.think})),all=[me,...cpus],friend=net?cpus[0]:null;
    let Q=A.quizMake(lv),fb=null,prev={},rects=null,done=false,pops=[],answered=0,choose=null,pre=1,splash=[];
    function row(p,ok){if(!ok){p.streak=0;p.stop=1.2;return 0}p.streak++;p.right++;p.best=Math.max(p.best,p.streak);let d=p.power*(1+Math.min(1,p.streak*.08*p.smult));if(p.turbo>0){d*=2;p.turbo--}p.target+=d;return Math.round(d)}
    function boost(p,id){if(net&&p===me&&(id==='wave'||id==='anchor'))net.send({g:{fx:id}});const lead=[...cpus].filter(c=>c!==p).sort((a,b)=>b.pos-a.pos)[0];
      if(id==='oars')p.power*=1.3;else if(id==='sail')p.sail+=4;else if(id==='turbo')p.turbo+=3;else if(id==='streak')p.smult*=2;
      else if(id==='wave'){for(const q of all)if(q!==p){q.target=Math.max(0,q.target-60);q.pos=Math.max(0,q.pos-60)}if(p===me)pops.push({txt:'Big wave!',t:0,c:'#bfe9ee'})}
      else if(id==='anchor'){const tg=p===me?lead:me;if(tg){tg.stop=6;if(p===me)pops.push({txt:tg.name+' is anchored!',t:0,c:'#bfe9ee'})}}}
    function finish(fromFriend){if(done)return;done=true;if(net&&!fromFriend&&me.pos>=DIST)net.send({g:{won:1}});if(fromFriend)friend.pos=Math.max(friend.pos,DIST,me.pos+1);const order=[...all].sort((a,b)=>b.pos-a.pos),place=order.indexOf(me)+1;
      env.finish({place,score:me.right,big:place===1?'First to the island!':['1st','2nd','3rd','4th'][place-1]+' place',title:place===1?'Treasure Island champion!':'Good race!',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${Math.round(Math.min(DIST,c.pos))} m</span></li>`).join('')}</ol>`,
        lines:[`Right answers: ${me.right} of ${answered}`,`Best streak: ${me.best}`],gold:me.right*2+[45,25,12,5][place-1],delay:1000})}
    function pick(i){if(fb||choose)return;const ok=i===Q.correct;answered++;const d=row(me,ok);fb={pick:i,ok,t:ok?.4:1.2};pops.push({txt:ok?'Row! +'+d+' m':'Oars dropped!',t:0,c:ok?'#7ee08a':'#ff8fb1'});A.sfx&&A.sfx(ok?'coin':'hit');
      if(ok&&me.right%4===0){const pool=[...BOOSTS].sort(()=>Math.random()-.5).slice(0,4);choose={q:'Pick a boost!',choices:pool.map(b=>b.name),pool,correct:-1}}}
    return{
      get dbg(){return{me,cpus,get Q(){return Q},get fb(){return fb},get choose(){return choose},answer:i=>pick(i),pickBoost:i=>{if(choose){boost(me,choose.pool[i].id);choose=null}}}},
      update(dt){pops=pops.filter(p=>(p.t+=dt)<1);splash=splash.filter(s=>(s.t+=dt)<.6);
        const k=env.keys;env.pressed();if(done){prev={...k};return}if(pre>0){pre-=dt;prev={...k};env.taps.length=0;return}
        if(net){for(const m of A.netPeer('quizboat',dt,me,friend,['pos','target','stop','sail','right','streak','turbo']))if(m.fx)boost(friend,m.fx);else if(m.won){finish(true);return}
          if(net.gone){pops.push({txt:'Your friend left',t:0,c:'#ff8fb1'});finish();return}}
        for(const p of all){if(p===friend)continue;if(p.stop>0)p.stop-=dt;else p.target+=p.sail*dt;const before=p.pos;p.pos+=(p.target-p.pos)*Math.min(1,3*dt);if(p.pos-before>.6&&Math.random()<.3)splash.push({p,t:0})}
        for(const c of cpus){if(!c.ai||c.stop>0)continue;c.t-=dt;if(c.t<=0){c.t=c.ai.think*(.7+Math.random()*.6);row(c,Math.random()>c.ai.err);if(c.right&&c.right%4===0&&c.streak>0&&!c.gotB){c.gotB=1;boost(c,['oars','sail','turbo','wave','anchor'][Math.random()*5|0])}if(c.right%4)c.gotB=0}}
        if(choose){const i=A.quizInput(env,prev,rects);if(i>=0){boost(me,choose.pool[i].id);pops.push({txt:choose.pool[i].name+'!',t:0,c:'#ffe48a'});choose=null}}
        else if(fb){fb.t-=dt;if(fb.t<=0){fb=null;Q=A.quizMake(lv)}env.taps.length=0}
        else if(me.stop<=0){const i=A.quizInput(env,prev,rects);if(i>=0)pick(i)}else env.taps.length=0;
        prev={...k};if(net?me.pos>=DIST:all.some(p=>p.pos>=DIST))finish()},
      hud(){return[['to go',Math.max(0,Math.round(DIST-me.pos))+' m'],['streak',String(me.streak)]]},
      draw(ctx,vh){const tt=performance.now()/1000,top=210;
        ctx.fillStyle='#2a8a96';ctx.fillRect(0,0,W,top);ctx.fillStyle='#bfe9ee44';for(let i=0;i<30;i++)ctx.fillRect((i*53+tt*25)%W,(i*37)%top,10,2);
        ctx.fillStyle='#ecd59c';ctx.beginPath();ctx.ellipse(W+10,top/2,40,top*.6,0,0,7);ctx.fill();ctx.fillStyle='#4f8a3e';for(const y of[50,110,160]){ctx.beginPath();ctx.arc(W-10,y,14,0,7);ctx.fill()}ctx.fillStyle='#c8553d';ctx.fillRect(W-34,top/2-14,3,26);ctx.beginPath();ctx.moveTo(W-31,top/2-14);ctx.lineTo(W-18,top/2-9);ctx.lineTo(W-31,top/2-4);ctx.fill();
        const X=p=>16+(W-80)*Math.min(1,p.pos/DIST);
        all.forEach((p,i)=>{const y=30+i*48,x=X(p),b=Math.sin(tt*3+i)*2;ctx.strokeStyle='#ffffff33';ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(10,y+8);ctx.lineTo(W-50,y+8);ctx.stroke();ctx.setLineDash([]);
          ctx.save();ctx.translate(x,y+b);ctx.save();ctx.scale(.7,.7);A.drawAvatar(ctx,p.look,1,0,false);ctx.restore();ctx.fillStyle=p.col;ctx.beginPath();ctx.moveTo(-18,-4);ctx.lineTo(18,-4);ctx.lineTo(13,6);ctx.lineTo(-13,6);ctx.fill();ctx.fillStyle=A.shade(p.col,-.3);ctx.fillRect(-18,-5,36,3);
          if(p.sail){ctx.fillStyle='#4a3024';ctx.fillRect(4,-30,2,26);ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(6,-30);ctx.lineTo(18,-8);ctx.lineTo(6,-8);ctx.fill()}
          ctx.strokeStyle='#8a6247';ctx.lineWidth=2;const oa=Math.sin(tt*8)*.5;ctx.beginPath();ctx.moveTo(-4,-8);ctx.lineTo(-4-Math.cos(oa)*16,4+Math.sin(oa)*6);ctx.stroke();if(p.stop>0){ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#ff8fb1';ctx.textAlign='center';ctx.fillText(p.stop>2?'⚓':'...',0,-26)}ctx.restore();
          ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='left';ctx.fillStyle=p===me?'#ffe48a':'#fff';ctx.fillText(p.name,4,y-12)});
        for(const s of splash){const x=X(s.p)-20,y=30+all.indexOf(s.p)*48+6;ctx.fillStyle=`rgba(255,255,255,${.6-s.t})`;ctx.beginPath();ctx.arc(x-s.t*30,y,3+s.t*6,0,7);ctx.fill()}
        const g=ctx.createLinearGradient(0,top,0,vh);g.addColorStop(0,'#2a6f8f');g.addColorStop(1,'#14303a');ctx.fillStyle=g;ctx.fillRect(0,top,W,vh-top);
        if(choose){ctx.fillStyle='#fff3e6';ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('Pick a boost!',W/2,top+34);
          rects=A.quizRects(20,top+50,W-40,Math.min(300,vh-top-80));const cols=['#e8602c','#5b7fd1','#2a9d8f','#c46a8a'],ar=['▲','◀','▶','▼'];
          rects.forEach((r,i)=>{const b=choose.pool[i];ctx.fillStyle=cols[i];ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,12);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='400 16px "Lilita One",sans-serif';ctx.fillText(ar[i]+' '+b.name,r.x+r.w/2,r.y+r.h/2-2);ctx.font='700 10px Nunito,sans-serif';ctx.fillText(b.desc,r.x+r.w/2,r.y+r.h/2+14)})}
        else{rects=A.drawQuiz(ctx,Q,20,top+16,W-40,Math.min(300,vh-top-70),fb);if(me.stop>0&&!fb){ctx.fillStyle='#ff8fb1';ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('Anchored! Wait...',W/2,vh-24)}
          else{ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle='#fff3e6';ctx.textAlign='center';ctx.fillText(`Right answers: ${me.right}   Next boost in ${4-me.right%4}${me.turbo?'   Turbo ×2 ('+me.turbo+')':''}`,W/2,vh-18)}}
        ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.font='400 24px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,top-10-p.t*30);ctx.fillStyle=p.c;ctx.fillText(p.txt,W/2,top-10-p.t*30)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 40px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText('Ready, row!',W/2,vh*.5);ctx.fillStyle='#ffc93c';ctx.fillText('Ready, row!',W/2,vh*.5)}
      }
    };
  }
});
})();
