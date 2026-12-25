// Harbour Party: a party board game. Roll the dice, hop round the island, collect coins and buy stars.
// After every round all four players play a quick minigame for coins. Most stars at the end wins.
(()=>{
const A=Arcade,W=A.W,AH=470,N=24,STAR=20;
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.82,err:.7,think:.55},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.92,err:.5,think:.45},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:1,err:.35,think:.38}
];
const COLS=['#ffc93c','#5bc0eb','#e8602c','#7b9e62'];
// b = blue (+3 coins), r = red (-3 coins), l = lucky
const LAYOUT=[...'bblbrbbblbrbbbrlbbbrbblb'];
const TILE={b:{c:'#3d8fe0',t:'+3'},r:{c:'#e04848',t:'-3'},l:{c:'#3fbf6a',t:'?'}};
const MINIS=[
  {id:'row',name:'Row Race',how:'Tap Jump as fast as you can to row to the flag!'},
  {id:'coins',name:'Coin Shower',how:'Move left and right to catch coins. Crabs take 2 away!'},
  {id:'dodge',name:'Cannonball Dodge',how:'Move to dodge the cannonballs. Last ones standing win!'},
  {id:'clock',name:'Stop the Clock',how:'Press Jump when you think 5 seconds have passed. The clock hides!'},
  {id:'bump',name:'Bumper Raft',how:'Bump the others into the sea. Jump = dash!'}
];
const PRIZE=[10,5,2,0];
A.register({
  id:'party',name:'Harbour Party',tag:'A party board game: roll the dice, buy stars and win minigames against the CPUs.',
  blurb:'Roll the dice and hop around the island. Blue spaces give 3 coins, red spaces take 3, and green spaces are lucky surprises. Reach the star with 20 coins to buy it. After every round everyone plays a quick minigame for coins. Most stars at the end wins!',
  how:['Press Jump to roll the dice','Stars cost 20 coins: pass the star space to buy one','After each round: a minigame! 1st place gets 10 coins','Bonus stars at the end for most minigame wins and most coins'],
  pad:['left','up','down','right','jump'],jumpLabel:'Roll / Go',topdown:true,twoP:true,online:'mirror',fmt:s=>s+(s===1?' star':' stars'),
  opts:[{key:'partyTurns',label:'How many turns?',items:['5 turns (short)','10 turns','15 turns (long)']}],
  thumb(c,w,h){c.fillStyle='#2a8a96';c.fillRect(0,0,w,h);c.fillStyle='#ecd59c';c.beginPath();c.ellipse(w/2,h/2+6,w*.42,h*.34,0,0,7);c.fill();
    for(let i=0;i<12;i++){const a=i/12*6.283;c.fillStyle=TILE[LAYOUT[i*2]].c;c.beginPath();c.arc(w/2+Math.cos(a)*w*.36,h/2+6+Math.sin(a)*h*.27,5,0,7);c.fill()}
    c.fillStyle='#ffd34a';c.font='22px sans-serif';c.textAlign='center';c.fillText('★',w/2,h/2+14);c.fillStyle='#fff';c.fillRect(w-34,8,22,22);c.fillStyle='#14303a';c.beginPath();c.arc(w-23,19,3,0,7);c.fill()},
  create(env){A.tune(RIVALS);
    const two=env.two,guest=()=>A.net&&A.net.game==='party'&&A.net.role==='guest';
    const TURNS=[5,10,15][A.opt('partyTurns')]||10;
    const mk=(name,look,i)=>({name,look,i,pos:0,coins:10,stars:0,wins:0,got:0,hop:0,x:0,y:0,vx:0,vy:0,out:0,sc:0,cd:0,tx:0,th:0});
    const pl=[mk(two?'Player 1':'You',env.look,0),...RIVALS.map((r,i)=>{const p=mk(r.name,r.look,i+1);p.ai=r;return p})];pl[0].isMe=true;
    if(two){pl[1]=mk('Player 2',A.P2LOOK,1);pl[1].isP2=true}
    const me=pl[0],p2=two?pl[1]:null,hum=p=>p.isMe||p.isP2,mine=p=>guest()?p===p2:p===me;
    const tag=p=>mine(p)?'You':p.isMe?'P1':p.isP2?'P2':p.name;
    let round=1,cur=0,phase='intro',pt=1.8,dice=1,spin=0,steps=0,stepT=0,starAt=8,banner=null,pops=[],parts=[],done=false,mg=null,mgOrder=[],mgLast=-1,finalRows=null;
    const say=(txt,t=1.4,c)=>{banner={txt,t,c}};
    const say2=(p,txt)=>pops.push({i:p.i,t:0,txt});
    // board ring
    const ring=()=>{const vh=env.viewH,top=96,bot=vh-30,cy=(top+bot)/2;return{cx:W/2,cy,rx:W/2-30,ry:Math.min((bot-top)/2-18,250)}};
    const tilePos=i=>{const r=ring(),a=-Math.PI/2+i/N*Math.PI*2;return{x:r.cx+Math.cos(a)*r.rx,y:r.cy+Math.sin(a)*r.ry}};
    const P=()=>pl[cur];
    function moveStar(){let s;do s=Math.floor(Math.random()*N);while(LAYOUT[s]!=='b'||pl.some(p=>p.pos===s)||Math.abs(s-starAt)<4);starAt=s}
    function startTurn(){phase='roll';spin=0;pt=P().ai?P().ai.think+A.rnd(.4,.9):0;say(tag(P())+(mine(P())?' — your turn!':"'s turn"),1.1)}
    function stopDice(){dice=1+Math.floor(Math.random()*6);steps=dice;stepT=.35;phase='move';A.sfx('click')}
    function gain(p,n){const before=p.coins;p.coins=Math.max(0,p.coins+n);if(n>0)p.got+=n;return p.coins-before}
    function land(p){const k=LAYOUT[p.pos],tp=tilePos(p.pos);
      if(k==='b'){gain(p,3);say2(p,'+3 coins');A.puff(parts,tp.x,tp.y,8,'#5bc0eb',90);A.sfx('coin')}
      else if(k==='r'){const n=gain(p,-3);say2(p,n?n+' coins':'0 coins');A.puff(parts,tp.x,tp.y,8,'#e04848',90);A.sfx('hit')}
      else{const r=Math.random();
        if(r<.3){gain(p,6);say(tag(p)+': lucky! +6 coins',1.6,'#3fbf6a');A.sfx('chest')}
        else if(r<.55){say(tag(p)+': lucky! Hop 3 more!',1.4,'#3fbf6a');steps=3;stepT=.5;phase='move';return true}
        else if(r<.8){let n=0;for(const o of pl)if(o!==p){const t=Math.min(2,o.coins);o.coins-=t;n+=t}gain(p,n);say(tag(p)+': pirate tax! +'+n+' coins',1.6,'#3fbf6a');A.sfx('coin')}
        else{moveStar();say('Lucky space: the star moved!',1.6,'#3fbf6a');A.sfx('rare')}}
      return false}
    function passStar(p){if(p.coins>=STAR){p.coins-=STAR;p.stars++;const tp=tilePos(p.pos);A.puff(parts,tp.x,tp.y-10,30,'#ffd34a',200);say(tag(p)+' got a star! ★',1.8,'#ffd34a');A.sfx('rare');moveStar();return true}
      say2(p,'Need '+STAR+' coins for the star');return false}
    // ---------- minigames ----------
    const inp=(p,k1,k2,e1,e2)=>p.isMe?{k:k1,e:e1}:p.isP2?{k:k2,e:e2}:null;
    function startMini(){let k;do k=Math.floor(Math.random()*MINIS.length);while(k===mgLast&&MINIS.length>1);mgLast=k;
      mg={k,id:MINIS[k].id,t:0,end:false,items:[],res:null};
      pl.forEach((p,i)=>{p.sc=0;p.out=0;p.vx=p.vy=0;p.cd=0;p.th=0;p.fin=0;p.press=0});
      const id=mg.id;
      if(id==='row')pl.forEach((p,i)=>{p.x=30;p.y=110+i*80;p.sc=0;p.tap=A.rnd(0,.2)});
      if(id==='coins')pl.forEach((p,i)=>{p.x=60+i*80;p.y=AH-40;p.tx=p.x});
      if(id==='dodge')pl.forEach((p,i)=>{p.x=W/2+(i%2?50:-50);p.y=AH/2+(i<2?-50:50)});
      if(id==='clock')pl.forEach((p,i)=>{p.x=50+i*87;p.y=AH-60;p.press=0;p.at=p.ai?5+A.rnd(-1,1)*p.ai.err*.9:0});
      if(id==='bump')pl.forEach((p,i)=>{const a=i/4*Math.PI*2+Math.PI/4;p.x=W/2+Math.cos(a)*80;p.y=AH/2+Math.sin(a)*80});
      phase='mgIntro';pt=2.6}
    function mgFinish(){mg.end=true;
      // rank by score, ties share the better place
      const order=[...pl].sort((a,b)=>b.sc-a.sc);const res=pl.map(p=>order.findIndex(o=>o.sc===p.sc));
      mg.res=res;pl.forEach((p,i)=>{const c=PRIZE[res[i]];gain(p,c);if(res[i]===0)p.wins++});
      phase='mgEnd';pt=2.8;A.sfx(res[pl.indexOf(guest()?p2:me)]===0?'win':'coin')}
    function stepMini(dt,k1,k2,e1,e2){const id=mg.id;mg.t+=dt;
      if(id==='row'){for(const p of pl){if(p.fin)continue;const c=inp(p,k1,k2,e1,e2);let taps=0;
          if(c){if(c.e)taps=1}else{p.tap-=dt;if(p.tap<=0){p.tap=1/(6.4*p.ai.pace)*A.rnd(.75,1.25);taps=1}}
          if(taps){p.sc+=3.1;p.hop=.12;if(Math.random()<.4)A.puff(parts,p.x+10,p.y+12,2,'#fff',50)}
          p.x=30+Math.min(100,p.sc)/100*(W-80);if(p.sc>=100&&!p.fin){p.fin=mg.t;say2(p,'Finished!')}}
        // score: faster finish is better
        if(pl.every(p=>p.fin)||mg.t>15){for(const p of pl)p.sc=p.fin?100-p.fin:Math.min(99,p.sc)/100*10-20;mgFinish()}}
      if(id==='coins'){if(Math.random()<dt*(3.2+mg.t*.12))mg.items.push({x:A.rnd(20,W-20),y:-10,v:A.rnd(150,220),crab:Math.random()<.18});
        for(const p of pl){const c=inp(p,k1,k2,e1,e2);let mx=0;
          if(c)mx=(c.k.right?1:0)-(c.k.left?1:0);
          else{p.th-=dt;if(p.th<=0){p.th=p.ai.think*.6;let best=null,bd=1e9;for(const it of mg.items){if(it.crab)continue;const tt=(p.y-it.y)/it.v;if(tt<0)continue;const d=Math.abs(it.x-p.x)-tt*220;if(d<bd){bd=d;best=it}}
              p.tx=best?best.x+A.rnd(-1,1)*p.ai.err*30:p.x;for(const it of mg.items)if(it.crab&&it.y>p.y-90&&Math.abs(it.x-p.x)<26&&Math.random()>p.ai.err*.6)p.tx=p.x+(it.x<p.x?60:-60)}
            const d=p.tx-p.x;mx=Math.abs(d)>6?Math.sign(d):0}
          p.x=A.clamp(p.x+mx*230*dt,16,W-16);if(mx)p.face=mx}
        for(const it of mg.items){it.y+=it.v*dt;if(it.dead)continue;for(const p of pl)if(Math.abs(it.x-p.x)<22&&Math.abs(it.y-(p.y-20))<22){it.dead=true;
            if(it.crab){p.sc=Math.max(0,p.sc-2);say2(p,'-2');if(mine(p))A.sfx('hit')}else{p.sc++;if(mine(p))A.sfx('coin')}A.puff(parts,it.x,it.y,5,it.crab?'#e8602c':'#ffd34a',70);break}}
        mg.items=mg.items.filter(it=>!it.dead&&it.y<AH+20);if(mg.t>=12)mgFinish()}
      if(id==='dodge'){const rate=1.1+mg.t*.16;if(Math.random()<dt*rate){const s=Math.floor(Math.random()*4),v=A.rnd(150,230)+mg.t*5;
          const b=s===0?{x:-14,y:A.rnd(80,AH-20),vx:v,vy:0}:s===1?{x:W+14,y:A.rnd(80,AH-20),vx:-v,vy:0}:s===2?{x:A.rnd(20,W-20),y:66,vx:0,vy:v}:{x:A.rnd(20,W-20),y:AH+14,vx:0,vy:-v};b.r=13;mg.items.push(b)}
        for(const p of pl){if(p.out)continue;const c=inp(p,k1,k2,e1,e2);let mx=0,my=0;
          if(c){mx=(c.k.right?1:0)-(c.k.left?1:0);my=(c.k.down?1:0)-(c.k.up?1:0)}
          else{let fx=(W/2-p.x)*.004,fy=((AH+66)/2-p.y)*.004;for(const b of mg.items){for(let s=0;s<=.6;s+=.15){const bx=b.x+b.vx*s,by=b.y+b.vy*s,dx=p.x-bx,dy=p.y-by,d=Math.hypot(dx,dy)||1;if(d<54){const w=(54-d)/54;if(b.vx){fy+=Math.sign(dy||1)*w*2}else{fx+=Math.sign(dx||1)*w*2}}}}
            if(Math.random()<p.ai.err*.5*dt*6){fx=fy=0}const l=Math.hypot(fx,fy);if(l>.15){mx=fx/l;my=fy/l}}
          const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}p.x=A.clamp(p.x+mx*175*dt,14,W-14);p.y=A.clamp(p.y+my*175*dt,80,AH-12);if(mx)p.face=Math.sign(mx);p.sc=mg.t}
        for(const b of mg.items){b.x+=b.vx*dt;b.y+=b.vy*dt;for(const p of pl)if(!p.out&&Math.hypot(b.x-p.x,b.y-(p.y-12))<b.r+11){p.out=mg.t;p.sc=mg.t;A.puff(parts,p.x,p.y-12,16,'#9aa7b4',150);say2(p,'Bonk! Out');A.sfx('hit')}}
        mg.items=mg.items.filter(b=>b.x>-30&&b.x<W+30&&b.y>40&&b.y<AH+30);
        if(mg.t>=20||pl.filter(p=>!p.out).length<=1){for(const p of pl)if(!p.out)p.sc=99;mgFinish()}}
      if(id==='clock'){for(const p of pl){if(p.press)continue;const c=inp(p,k1,k2,e1,e2);if(c?c.e:mg.t>=p.at){p.press=mg.t;p.sc=-Math.abs(mg.t-5);p.hop=.2;A.sfx('click')}}
        if(pl.every(p=>p.press)&&mg.t>5.4||mg.t>9){for(const p of pl)if(!p.press)p.sc=-9;mgFinish()}}
      if(id==='bump'){const R=150,cx=W/2,cy=AH/2+20;
        for(const p of pl){if(p.out)continue;const c=inp(p,k1,k2,e1,e2);let mx=0,my=0,dash=false;p.cd-=dt;
          if(c){mx=(c.k.right?1:0)-(c.k.left?1:0);my=(c.k.down?1:0)-(c.k.up?1:0);dash=c.e}
          else{let t=null,td=1e9;for(const o of pl)if(o!==p&&!o.out){const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<td){td=d;t=o}}
            if(t){mx=t.x-p.x;my=t.y-p.y;const l=Math.hypot(mx,my)||1;mx/=l;my/=l;if(td<70&&p.cd<=0&&Math.random()<dt*3*p.ai.pace)dash=true}
            const ox=p.x-cx,oy=p.y-cy,od=Math.hypot(ox,oy);if(od>R*.72){mx=mx*.3-ox/od;my=my*.3-oy/od}}
          const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const acc=700*(p.ai?p.ai.pace:1);p.vx+=mx*acc*dt;p.vy+=my*acc*dt;
          if(dash&&p.cd<=0){const dl=Math.hypot(mx,my)||1;p.vx+=(mx||p.face||1)/dl*330;p.vy+=my/dl*330;p.cd=1;A.puff(parts,p.x,p.y,5,'#fff',80)}
          if(mx)p.face=Math.sign(mx);p.vx*=Math.exp(-3*dt);p.vy*=Math.exp(-3*dt);p.x+=p.vx*dt;p.y+=p.vy*dt}
        const L=pl.filter(p=>!p.out);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<28&&d>0){dx/=d;dy/=d;const o=(28-d)/2;a.x-=dx*o;a.y-=dy*o;b.x+=dx*o;b.y+=dy*o;const rv=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy;if(rv>0){const j2=rv*1.05+40;a.vx-=dx*j2;a.vy-=dy*j2;b.vx+=dx*j2;b.vy+=dy*j2}}}
        for(const p of L)if(Math.hypot(p.x-cx,p.y-cy)>R){p.out=mg.t;p.sc=mg.t;A.puff(parts,p.x,p.y,18,'#bfe9ee',160);say2(p,'Splash!');A.sfx('splash')}
        if(mg.t>=25||pl.filter(p=>!p.out).length<=1){for(const p of pl)if(!p.out)p.sc=99;mgFinish()}}}
    function endGame(){// bonus stars
      const mw=Math.max(...pl.map(p=>p.wins)),mc=Math.max(...pl.map(p=>p.got)),lines=[];
      for(const p of pl){if(mw>0&&p.wins===mw){p.stars++;lines.push(tag(p)+': Minigame star ★')}if(p.got===mc){p.stars++;lines.push(tag(p)+': Coin star ★')}}
      finalRows=lines;phase='final';pt=4;say('Bonus stars!',2.5,'#ffd34a');A.sfx('rare')}
    function finish(){done=true;const order=[...pl].sort((a,b)=>b.stars-a.stars||b.coins-a.coins),place=order.indexOf(me)+1;
      const extra=`<ol class="stand">${order.map((c,i)=>`<li class="${c===me&&!two?'me':''}"><span>${i+1}. ${c.name}</span><span>★${c.stars} · ${c.coins} coins</span></li>`).join('')}</ol>`;
      if(two){const a=order.indexOf(me),b=order.indexOf(p2);env.finish({place:0,score:0,big:'★'+me.stars+' : ★'+p2.stars,title:a<b?'Player 1 wins!':'Player 2 wins!',lines:finalRows||[],extra,gold:0,delay:600});return}
      env.finish({place,score:me.stars,big:['1st','2nd','3rd','4th'][place-1]+' place',title:place===1?'Party superstar!':'Party over',lines:[...(finalRows||[]),`Minigames won: ${me.wins}`],extra,gold:[50,30,15,5][place-1]+me.stars*5,delay:600})}
    moveStar();
    return{
      get dbg(){return{pl,get phase(){return phase},get round(){return round},get cur(){return cur},get mg(){return mg},get starAt(){return starAt},TURNS}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.4);if(banner&&(banner.t-=dt)<=0)banner=null;for(const p of pl)p.hop=Math.max(0,p.hop-dt);
        const e1=env.pressed(),e2=two?env.pressed2():false,k1=env.keys,k2=env.keys2||{};if(done)return;
        if(phase==='intro'){pt-=dt;if(pt<=0){say('Round 1 of '+TURNS,1.4);startTurn()}return}
        if(phase==='roll'){spin+=dt;if(Math.floor(spin/.07)!==Math.floor((spin-dt)/.07))dice=1+Math.floor(Math.random()*6);
          const p=P();if(p.ai){pt-=dt;if(pt<=0)stopDice()}else if(p.isMe?e1:e2)stopDice();return}
        if(phase==='move'){stepT-=dt;if(stepT<=0){const p=P();p.pos=(p.pos+1)%N;p.hop=.2;steps--;stepT=.26;A.sfx('jump');
            if(p.pos===starAt){if(passStar(p)){stepT=1.2}}
            if(steps<=0){if(!land(p)){phase='land';pt=1.1}}}return}
        if(phase==='land'){pt-=dt;if(pt<=0){cur++;if(cur>=pl.length){cur=0;startMini()}else startTurn()}return}
        if(phase==='mgIntro'){pt-=dt;if(pt<=0){phase='mg';say('Go!',.8)}return}
        if(phase==='mg'){stepMini(dt,k1,k2,e1,e2);return}
        if(phase==='mgEnd'){pt-=dt;if(pt<=0){round++;if(round>TURNS){endGame();return}say((round===TURNS?'Last round! ':'Round ')+round+' of '+TURNS,1.4);startTurn()}return}
        if(phase==='final'){pt-=dt;if(pt<=0)finish();return}
      },
      hud(){const U=guest()&&p2?p2:me;return[['round',Math.min(round,TURNS)+'/'+TURNS],['★',String(U.stars)],['coins',String(U.coins)]]},
      // online: everything is sent; minigames use a fixed-size arena so both screens match
      netGet(){return{pl:A.netPack(pl,null,['ai','look','name','isMe','isP2']),round,cur,phase,pt,dice,steps,starAt,banner,pops,done,mg:mg?A.netPack(mg):null,fr:finalRows}},
      netSet(s){const sum=()=>pl.reduce((a,p)=>a+p.stars,0),st0=sum(),ph=phase,pos=pl.map(p=>p.pos).join();A.netUnpack(pl,s.pl);round=s.round;cur=s.cur;phase=s.phase;pt=s.pt;dice=s.dice;steps=s.steps;starAt=s.starAt;banner=s.banner;pops=s.pops;done=s.done;
        mg=s.mg?A.netUnpack({},s.mg):null;finalRows=s.fr;if(pl.map(p=>p.pos).join()!==pos)A.sfx('jump');if(phase!==ph&&phase==='mgEnd')A.sfx('coin');if(sum()>st0)A.sfx('rare')},
      netTick(dt){parts=A.stepParts(parts,dt,300)},
      draw(ctx,vh){const tt=performance.now()/1000;
        if(phase==='mgIntro'||phase==='mg'||phase==='mgEnd'){drawMini(ctx,vh,tt);drawTop(ctx);drawBanner(ctx,vh);return}
        A.bgFill(ctx,'#2a8a96',W,vh);const r=ring();
        // island and board
        ctx.fillStyle='#e9cf98';ctx.beginPath();ctx.ellipse(r.cx,r.cy+6,r.rx+26,r.ry+26,0,0,7);ctx.fill();ctx.fillStyle='#d9bb80';ctx.beginPath();ctx.ellipse(r.cx,r.cy+10,r.rx-26,r.ry-26,0,0,7);ctx.fill();
        ctx.strokeStyle='#ffffff55';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(r.cx,r.cy+6,r.rx+30+Math.sin(tt*2)*3,r.ry+30+Math.sin(tt*2)*3,0,0,7);ctx.stroke();
        for(const [px,py,s] of [[r.cx-60,r.cy-40,1],[r.cx+70,r.cy+50,.8]]){ctx.strokeStyle='#8a5a3a';ctx.lineWidth=5*s;ctx.beginPath();ctx.moveTo(px,py+30*s);ctx.quadraticCurveTo(px+6*s,py,px,py-20*s);ctx.stroke();ctx.fillStyle='#3f9a4a';for(let k=0;k<5;k++){ctx.beginPath();ctx.ellipse(px+Math.cos(k*1.26)*14*s,py-22*s+Math.sin(k*1.26)*6*s,16*s,5*s,k*1.26,0,7);ctx.fill()}}
        ctx.strokeStyle='#c9a36a';ctx.lineWidth=10;ctx.beginPath();ctx.ellipse(r.cx,r.cy,r.rx,r.ry,0,0,7);ctx.stroke();
        for(let i=0;i<N;i++){const p=tilePos(i),T=TILE[LAYOUT[i]];ctx.fillStyle='#00000033';ctx.beginPath();ctx.ellipse(p.x,p.y+3,15,10,0,0,7);ctx.fill();
          ctx.fillStyle=T.c;ctx.beginPath();ctx.ellipse(p.x,p.y,15,10,0,0,7);ctx.fill();ctx.strokeStyle='#ffffffaa';ctx.lineWidth=2;ctx.stroke();
          ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(T.t,p.x,p.y+3)}
        {const p=tilePos(starAt),b=Math.sin(tt*3)*3;ctx.fillStyle='#ffd34a';ctx.strokeStyle='#b8861a';ctx.lineWidth=2;ctx.font='30px sans-serif';ctx.textAlign='center';ctx.strokeText('★',p.x,p.y-12+b);ctx.fillText('★',p.x,p.y-12+b)}
        // players
        const order=[...pl].sort((a,b)=>tilePos(a.pos).y-tilePos(b.pos).y);
        for(const p of order){const tp=tilePos(p.pos),same=pl.filter(o=>o.pos===p.pos),k=same.indexOf(p),ox=(k-(same.length-1)/2)*12,hop=p.hop>0?-Math.sin(p.hop/.2*Math.PI)*12:0;
          ctx.save();ctx.translate(tp.x+ox,tp.y+2+hop);ctx.scale(.62,.62);A.drawAvatar(ctx,p.look,1,0);ctx.restore();
          if(p===P()&&(phase==='roll'||phase==='move')){ctx.fillStyle=COLS[p.i];ctx.beginPath();ctx.moveTo(tp.x+ox-5,tp.y-40);ctx.lineTo(tp.x+ox+5,tp.y-40);ctx.lineTo(tp.x+ox,tp.y-33);ctx.fill()}}
        // dice in the middle
        if(phase==='roll'||phase==='move'){const s=phase==='roll'?1+Math.sin(tt*20)*.05:1,v=phase==='move'?steps:dice;ctx.save();ctx.translate(r.cx,r.cy);ctx.scale(s,s);
          ctx.fillStyle='#00000033';ctx.beginPath();ctx.roundRect(-26,-22,52,52,10);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(-26,-26,52,52,10);ctx.fill();
          ctx.fillStyle=phase==='move'?'#3d8fe0':'#14303a';ctx.font='400 34px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(String(v),0,12);ctx.restore();
          if(phase==='roll'&&hum(P())){ctx.fillStyle='#fff';ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(mine(P())?'Press Jump to roll!':tag(P())+' is rolling…',r.cx,r.cy+50)}}
        // pops over players
        ctx.textAlign='center';ctx.font='800 13px Nunito,sans-serif';for(const q of pops){const p=pl[q.i];if(!p)continue;const tp=tilePos(p.pos);ctx.globalAlpha=Math.max(0,1-q.t/1.4);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(q.txt,tp.x,tp.y-46-q.t*18);ctx.fillStyle='#ffe48a';ctx.fillText(q.txt,tp.x,tp.y-46-q.t*18)}ctx.globalAlpha=1;
        A.drawParts(ctx,parts);drawTop(ctx);
        if(phase==='final'&&finalRows){ctx.fillStyle='#0e2f3add';ctx.beginPath();ctx.roundRect(30,vh/2-20,W-60,30+finalRows.length*20,12);ctx.fill();ctx.fillStyle='#ffd34a';ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='center';finalRows.forEach((l,i)=>ctx.fillText(l,W/2,vh/2+4+i*20))}
        drawBanner(ctx,vh)}
    };
    function drawTop(ctx){const w=(W-10)/4;pl.forEach((p,i)=>{const x=5+i*w,y=34;ctx.fillStyle=p===P()&&phase!=='mg'?'#ffffffee':'#0e2f3acc';ctx.beginPath();ctx.roundRect(x+2,y,w-4,54,9);ctx.fill();
        ctx.fillStyle=COLS[i];ctx.fillRect(x+2,y,w-4,5);ctx.save();ctx.translate(x+18,y+46);ctx.scale(.45,.45);A.drawAvatar(ctx,p.look,1,0,false);ctx.restore();
        const dark=p===P()&&phase!=='mg';ctx.textAlign='left';ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle=dark?'#0e2f3a':'#fff';ctx.fillText(tag(p).slice(0,8),x+32,y+18);
        ctx.fillStyle=dark?'#b8861a':'#ffd34a';ctx.font='800 12px Nunito,sans-serif';ctx.fillText('★'+p.stars,x+32,y+33);ctx.fillStyle=dark?'#3d6f8f':'#bfe9ee';ctx.fillText('● '+p.coins,x+32,y+48)})}
    function drawBanner(ctx,vh){if(!banner)return;ctx.globalAlpha=Math.min(1,banner.t*4);ctx.font='400 26px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(banner.txt,W/2,vh*.5-90);ctx.fillStyle=banner.c||'#ffc93c';ctx.fillText(banner.txt,W/2,vh*.5-90);ctx.globalAlpha=1}
    function drawMini(ctx,vh,tt){const id=mg.id,oy=Math.max(90,(vh-AH)/2+40)-60;A.bgFill(ctx,id==='coins'||id==='clock'?'#ecd59c':'#2a8a96',W,vh);
      ctx.save();ctx.translate(0,oy);
      if(id==='row'){ctx.fillStyle='#ffffff22';for(let i=0;i<4;i++)ctx.fillRect(0,92+i*80,W,36);ctx.fillStyle='#fff';for(let k=0;k<8;k++){ctx.fillStyle=k%2?'#14303a':'#fff';ctx.fillRect(W-44,90+k*42,8,42)}
        for(const p of pl){ctx.fillStyle='#8a5a3a';ctx.beginPath();ctx.ellipse(p.x,p.y+14,26,8,0,0,7);ctx.fill();ctx.save();ctx.translate(p.x,p.y+10-(p.hop>0?3:0));ctx.scale(.7,.7);A.drawAvatar(ctx,p.look,1,0,false);ctx.restore();
          ctx.strokeStyle='#d9bb80';ctx.lineWidth=3;const a=p.hop>0?.6:-.3;ctx.beginPath();ctx.moveTo(p.x-4,p.y);ctx.lineTo(p.x-4-Math.cos(a)*22,p.y+14+Math.sin(a)*8);ctx.stroke()}}
      if(id==='coins'){for(const it of mg.items){if(it.crab){ctx.fillStyle='#e8602c';ctx.beginPath();ctx.ellipse(it.x,it.y,11,8,0,0,7);ctx.fill();ctx.fillRect(it.x-14,it.y-6,5,4);ctx.fillRect(it.x+9,it.y-6,5,4)}else{ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.arc(it.x,it.y,8,0,7);ctx.fill();ctx.fillStyle='#fff6';ctx.beginPath();ctx.arc(it.x-2,it.y-2,3,0,7);ctx.fill()}}
        for(const p of pl){ctx.save();ctx.translate(p.x,p.y);ctx.scale(.8,.8);A.drawAvatar(ctx,p.look,p.face||1,0);ctx.restore()}}
      if(id==='dodge'){ctx.fillStyle='#c8885a';ctx.fillRect(0,70,W,AH-62);A.tex(ctx,'wood',0,70,W,AH-62);for(const b of mg.items){ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.fill();ctx.fillStyle='#ffffff44';ctx.beginPath();ctx.arc(b.x-4,b.y-4,4,0,7);ctx.fill()}
        for(const p of pl){if(p.out)ctx.globalAlpha=.3;ctx.save();ctx.translate(p.x,p.y);ctx.scale(.7,.7);A.drawAvatar(ctx,p.look,p.face||1,0);ctx.restore();ctx.globalAlpha=1}}
      if(id==='clock'){const show=mg.t<2||mg.end||pl.every(p=>p.press)&&mg.t>5.4;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(W/2,190,70,0,7);ctx.fill();ctx.strokeStyle='#14303a';ctx.lineWidth=5;ctx.stroke();
        ctx.fillStyle='#14303a';ctx.font='400 34px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(show?mg.t.toFixed(2):'?',W/2,202);ctx.font='800 12px Nunito,sans-serif';ctx.fillText('Stop at 5.00!',W/2,290);
        for(const p of pl){ctx.save();ctx.translate(p.x,p.y-(p.hop>0?8:0));A.drawAvatar(ctx,p.look,1,0);ctx.restore();ctx.font='800 11px Nunito,sans-serif';ctx.fillStyle='#14303a';ctx.fillText(p.press?(show?p.press.toFixed(2):'✓'):'…',p.x,p.y+18)}}
      if(id==='bump'){const R=150,cx=W/2,cy=AH/2+20;ctx.fillStyle='#8a5a3a';ctx.beginPath();ctx.arc(cx,cy+6,R,0,7);ctx.fill();ctx.fillStyle='#c8885a';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();ctx.strokeStyle='#a06a44';ctx.lineWidth=2;for(let k=-R;k<R;k+=22){const h=Math.sqrt(R*R-k*k);ctx.beginPath();ctx.moveTo(cx+k,cy-h);ctx.lineTo(cx+k,cy+h);ctx.stroke()}
        for(const p of pl){if(p.out)continue;ctx.save();ctx.translate(p.x,p.y+12);ctx.scale(.75,.75);A.drawAvatar(ctx,p.look,p.face||1,0);ctx.restore()}}
      // name tags
      ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';for(const p of pl){if(p.out&&id==='bump')continue;ctx.fillStyle=mine(p)?'#ffc93c':'#fff';ctx.fillText(tag(p),p.x,p.y-(id==='row'?24:id==='clock'?50:38))}
      A.drawParts(ctx,parts);ctx.restore();
      // title and results
      ctx.textAlign='center';
      if(phase==='mgIntro'){ctx.fillStyle='#0e2f3add';ctx.beginPath();ctx.roundRect(24,vh/2-70,W-48,120,14);ctx.fill();ctx.fillStyle='#ffc93c';ctx.font='400 28px "Lilita One",sans-serif';ctx.fillText('Minigame: '+MINIS[mg.k].name,W/2,vh/2-30);
        ctx.fillStyle='#fff';ctx.font='800 13px Nunito,sans-serif';wrap(ctx,MINIS[mg.k].how,W/2,vh/2,W-80,18);ctx.fillStyle='#bfe9ee';ctx.fillText('1st: +10 coins · 2nd: +5 · 3rd: +2',W/2,vh/2+38)}
      if(phase==='mg'){ctx.fillStyle='#0e2f3acc';ctx.font='800 12px Nunito,sans-serif';const lim={row:15,coins:12,dodge:20,clock:9,bump:25}[id];ctx.fillText(MINIS[mg.k].name+(id==='clock'?'':' · '+Math.max(0,Math.ceil(lim-mg.t))+'s'),W/2,vh-10);
        if(id==='coins'){pl.forEach((p,i)=>{ctx.fillStyle=COLS[i];ctx.fillText(tag(p)+' '+p.sc,(i+.5)*W/4,vh-28)})}}
      if(phase==='mgEnd'&&mg.res){ctx.fillStyle='#0e2f3ae6';ctx.beginPath();ctx.roundRect(40,vh/2-80,W-80,150,14);ctx.fill();ctx.fillStyle='#ffc93c';ctx.font='400 24px "Lilita One",sans-serif';ctx.fillText('Results',W/2,vh/2-50);
        const order=pl.map((p,i)=>[p,mg.res[i]]).sort((a,b)=>a[1]-b[1]);ctx.font='800 13px Nunito,sans-serif';order.forEach(([p,r],k)=>{ctx.fillStyle=mine(p)?'#ffc93c':'#fff';ctx.fillText(['1st','2nd','3rd','4th'][r]+'  '+tag(p)+'  +'+PRIZE[r]+' coins',W/2,vh/2-22+k*22)})}}
    function wrap(ctx,txt,x,y,w,lh){const words=txt.split(' ');let line='',yy=y;for(const wd of words){const t=line?line+' '+wd:wd;if(ctx.measureText(t).width>w&&line){ctx.fillText(line,x,yy);line=wd;yy+=lh}else line=t}ctx.fillText(line,x,yy)}
  }
});
})();
