// Animal Army: buy animals, merge two that are the same into a stronger one, and send them into battle. Your army and level are saved (S.zoo).
(()=>{
const A=Arcade,W=A.W,COLS=5,ROWS=3,CELLS=COLS*ROWS;
// Two families. Every merge makes the next animal of the family, which is GROW times as strong.
const FAM={bite:{name:'Biters',icon:'🦷',col:'#e8705a',hp:62,dmg:10,every:.8,range:20,sp:62,list:['🐭','🐱','🐶','🦊','🐺','🐻','🦁','🦏','🐘','🦖','🐲'],names:['Mouse','Cat','Dog','Fox','Wolf','Bear','Lion','Rhino','Elephant','T. rex','Dragon'],desc:'Runs up and bites'},
 throw:{name:'Throwers',icon:'🎯',col:'#4f9ad8',hp:28,dmg:9,every:1,range:190,sp:34,list:['🐸','🐧','🐰','🐵','🦉','🐼','🦅','🐙','🦄','🦈','👾'],names:['Frog','Penguin','Rabbit','Monkey','Owl','Panda','Eagle','Octopus','Unicorn','Shark','Space beast'],desc:'Stays back and throws'}};
const KEYS=Object.keys(FAM),TOP=FAM.bite.list.length,GROW=2.08;
const HARD=[{name:'Normal',foe:1},{name:'Easy',foe:.8},{name:'Super hard',foe:1.3}];
// PRICE: first animal of a family, and how much more each one costs. A win pays PAY coins, a loss pays part LOSE of it, more if you were close. BOSS: every 5th battle.
const START=30,PRICE={cost:10,up:2},PAY={base:24,up:9},LOSE=.45,BOSS=5,RATE={base:2,up:2.1,bend:.022},BIG=1.7,SELL=.5;
const animal=(k,tier)=>({hp:FAM[k].hp*Math.pow(GROW,tier-1),dmg:FAM[k].dmg*Math.pow(GROW,tier-1)}),pay=n=>PAY.base+PAY.up*n,price=n=>PRICE.cost+PRICE.up*n,foePower=n=>RATE.base+RATE.up*(n-1)*(1+RATE.bend*n);
A.STATS.animals={FAM,GROW,TOP,HARD,START,PRICE,PAY,LOSE,BOSS,BIG,animal,pay,price,foePower,CELLS};
const Z=()=>{const z=A.S.zoo=A.S.zoo&&typeof A.S.zoo==='object'?A.S.zoo:{};z.lv=Math.max(1,z.lv|0);if(typeof z.coins!=='number'||!(z.coins>=0))z.coins=START;z.n=Array.isArray(z.n)?z.n:[1,0];if(!Array.isArray(z.grid)||z.grid.length!==CELLS){z.grid=Array(CELLS).fill(0);z.grid[2]=1}return z};// grid: 0 empty, 1 to 99 a biter of that tier, 101 and up a thrower
const dec=v=>v>100?{k:'throw',t:v-100}:{k:'bite',t:v},enc=(k,t)=>k==='throw'?100+t:t;
A.TROPHIES.push(
 {id:'zoo10',name:'Zoo keeper',desc:'Win battle 10 in Animal Army',gold:60,test:()=>!!A.S.zoo&&A.S.zoo.lv>10},
 {id:'zoo30',name:'King of the animals',desc:'Win battle 30 in Animal Army',gold:180,test:()=>!!A.S.zoo&&A.S.zoo.lv>30},
 {id:'zoo6',name:'Merge master',desc:'Merge all the way to a bear or a panda in Animal Army',gold:80,test:()=>!!A.S.zoo&&Array.isArray(A.S.zoo.grid)&&A.S.zoo.grid.some(v=>v&&dec(v).t>=6)});
const TAU=Math.PI*2,cache={};
function em(c,ch,x,y,s,flip){const k=ch;let q=cache[k];if(!q){q=cache[k]=document.createElement('canvas');q.width=q.height=96;const g=q.getContext('2d');g.font='72px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,48,52)}c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(q,-s*.66,-s*.66,s*1.32,s*1.32);c.restore()}
const el=(c,x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()},bx=(c,x,y,w,h,f,r=0)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},txt=(c,s,x,y,f,z=11,w)=>{c.font=`800 ${z}px Nunito,sans-serif`;c.fillStyle=f;c.fillText(s,x,y,w)};
A.register({
  id:'animals',name:'Animal Army',tag:'Merge animals into bigger ones and win every battle!',
  blurb:'Buy animals and put two that are the same together to make a stronger one. Then start the battle and watch your army fight! Your army is saved, so you can come back and keep growing.',
  how:['Buy biters that run at the enemy, or throwers that stay back','Drag an animal onto one that is the same to merge them. You can also click one, then the other','Put biters in front and throwers behind them','Press Fight! when you are ready','You get coins even if you lose, so you always get stronger','Every '+BOSS+'th battle has a boss','No mouse? Arrows pick a square, OK (Space) picks up and puts down. Go down to the buttons to buy. The other button starts the fight'],
  pad:['left','right','up','down','jump','pet'],jumpLabel:'OK',petLabel:'Fight!',topdown:true,grid:true,drag:true,fmt:s=>'battle '+s,
  opts:[{key:'zooHard',get label(){return`Difficulty (you are at battle ${Z().lv})`},items:HARD.map(h=>h.name)}],
  thumb(c,w,h){c.fillStyle='#8fc46a';c.fillRect(0,0,w,h);c.fillStyle='#e8a89a';c.fillRect(0,0,w,h/2-3);em(c,'🦁',30,h-20,26);em(c,'🐸',62,h-18,20);em(c,'🐶',w-30,h-20,22);em(c,'🐺',w/2-20,18,24,1);em(c,'🦉',w/2+20,18,20,1)},
  create(env){
    const z=Z(),H=HARD[A.opt('zooHard')]||HARD[0],BAR=44;let mode='plan',units=[],shots=[],parts=[],pops=[],prev={},t=0,ft=0,cur=2,pick=-1,held=null,note='',noteT=0,won=0,done=false,endT=0,foes=[],lastWin=false;
    const F=()=>env.viewH-BAR,ch=()=>Math.min(58,(F()-44)/6.5),cw=W/COLS,say=s=>{note=s;noteT=2};
    const pos=i=>({x:(i%COLS+.5)*cw,y:F()-6-ch()*(ROWS-Math.floor(i/COLS)-.5)}),epos=i=>({x:(i%COLS+.5)*cw,y:30+ch()*(Math.floor(i/COLS)+.5)});// my row 0 is the front; enemy row 2 is the front
    // The enemy army of a battle: always the same one for the same battle
    function makeFoes(n){let s=n*7919+13;const R=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};let p=foePower(n)*H.foe;const list=[],boss=n%BOSS===0;if(boss){const t=Math.max(2,Math.floor(Math.log2(p*.36))+1);list.push({k:'bite',t:Math.min(TOP,t),boss:1});p-=Math.pow(2,t-1)*2}
      const big=Math.max(1,Math.floor(Math.log2(Math.max(1,p)/3))+1);while(p>=.5&&list.length<CELLS-1){const t=Math.max(1,Math.min(TOP,big-Math.floor(R()*2.4))),w=Math.pow(2,t-1);if(w>p+.6&&t>1){p-=1;list.push({k:R()<.45?'throw':'bite',t:1});continue}list.push({k:R()<.42?'throw':'bite',t});p-=w}
      const front=[10,11,12,13,14,5,6,7,8,9],back=[0,1,2,3,4,5,6,7,8,9],used=new Set();return list.map(q=>{const a=(q.boss?[12]:q.k==='bite'?front:back).filter(i=>!used.has(i)),all=[...Array(CELLS).keys()].filter(i=>!used.has(i)),i=a.length?a[Math.floor(R()*Math.min(a.length,5))]:all[0];used.add(i);return{...q,i}})}
    foes=makeFoes(z.lv);
    function buy(k){const j=KEYS.indexOf(k),c=price(z.n[j]|0),i=k==='bite'?z.grid.indexOf(0):[10,11,12,13,14,5,6,7,8,9,0,1,2,3,4].find(i=>!z.grid[i])??-1;if(i<0){say('No room! Merge two animals first');return false}if(z.coins<c){say('Not enough coins. Fight to win more!');return false}z.coins-=c;z.n[j]=(z.n[j]|0)+1;z.grid[i]=enc(k,1);const p=pos(i);A.puff(parts,p.x,p.y,8,'#fff',80);A.sfx&&A.sfx('click');A.save();return true}
    const same=(a,b)=>a!==b&&z.grid[a]&&z.grid[a]===z.grid[b]&&dec(z.grid[a]).t<TOP;
    function put(a,b){if(a===b||!z.grid[a])return false;if(same(a,b)){const q=dec(z.grid[a]);z.grid[b]++;z.grid[a]=0;const p=pos(b);A.puff(parts,p.x,p.y,18,'#ffe48a',140);pops.push({x:p.x,y:p.y-16,t:0,txt:FAM[q.k].names[q.t]+'!'});A.sfx&&A.sfx('coin')}else{const v=z.grid[a];z.grid[a]=z.grid[b];z.grid[b]=v}A.save();return true}
    const unit=(k,tier,x,y,s,boss)=>{const a=animal(k,tier),m=boss?BIG:1;return{k,tier,d:FAM[k],x,y,s,boss,hp:a.hp*m,max:a.hp*m,dmg:a.dmg,cd:Math.random()*.4,hit:0,st:0,w:Math.random()*6}};
    function fight(){if(mode!=='plan')return false;if(!z.grid.some(Boolean)){say('Buy an animal first!');return false}mode='fight';pick=-1;held=null;ft=0;units=[];z.grid.forEach((v,i)=>{if(v){const q=dec(v),p=pos(i);units.push(unit(q.k,q.t,p.x,p.y,1))}});for(const f of foes){const p=epos(f.i);units.push(unit(f.k,f.t,p.x,p.y,-1,f.boss))}A.sfx&&A.sfx('boom');return true}
    function over(win){lastWin=win;mode='end';endT=1.5;const left=units.filter(u=>u.s<0).reduce((n,u)=>n+u.hp,0),all=units.total||1,c=Math.round(pay(z.lv)*(win?1:LOSE*(.5+.5*(1-Math.min(1,left/all)))));z.coins+=c;pops.push({x:W/2,y:F()/2,t:0,txt:win?'You win!':'Try again!',big:1},{x:W/2,y:F()/2+26,t:0,txt:'+'+c+' coins',big:2});if(win){z.lv++;won++;A.sfx&&A.sfx('record')}A.save();
      const n=z.lv-1;if(!win||n%BOSS===0){done=true;env.finish({place:win?1:0,score:n,cleared:win,big:win?'Boss beaten!':'So close!',title:win?`You won battle ${n}!`:`Battle ${z.lv} is a tough one`,lines:[won===1?'You won 1 battle':`You won ${won} battles`,`You got ${c} coins for your army. It is saved, so play again to keep going`],gold:Math.round((3+won*7+(win?10:0))*(H.foe>1?1.4:H.foe<1?.7:1)),delay:1500})}}
    function sim(dt){ft+=dt;if(units.total==null)units.total=units.filter(u=>u.s<0).reduce((n,u)=>n+u.max,0);const tired=ft>40?1+(ft-40)*.1:1;// long fights get wilder, so they always end
      for(const u of units){if(u.hp<=0)continue;u.cd-=dt;u.hit=Math.max(0,u.hit-dt);u.st=Math.max(0,u.st-dt*5);let v=null,d=1e9;for(const q of units)if(q.s!==u.s&&q.hp>0){const n=Math.hypot(q.x-u.x,q.y-u.y);if(n<d){d=n;v=q}}if(!v)continue;const r=u.d.range+(u.boss||v.boss?12:0);
        if(d<=r){if(u.cd<=0){u.cd=u.d.every;u.st=1;u.lx=(v.x-u.x)/d;u.ly=(v.y-u.y)/d;if(u.k==='throw')shots.push({x:u.x,y:u.y,v,dmg:u.dmg*tired,s:u.s,tier:u.tier});else strike(v,u.dmg*tired)}}else{u.x+=(v.x-u.x)/d*u.d.sp*dt;u.y+=(v.y-u.y)/d*u.d.sp*dt;u.w+=dt*12}}
      for(let i=0;i<units.length;i++)for(let j=i+1;j<units.length;j++){const a=units[i],b=units[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(d<17){const p=(17-d)*.25;a.x-=dx/d*p;a.y-=dy/d*p;b.x+=dx/d*p;b.y+=dy/d*p}}
      for(const u of units){u.x=A.clamp(u.x,14,W-14);u.y=A.clamp(u.y,26,F()-12)}
      for(const s of shots){const dx=s.v.x-s.x,dy=s.v.y-s.y,d=Math.hypot(dx,dy),m=300*dt;if(s.v.hp<=0)s.dead=1;else if(d<=m+5){s.dead=1;strike(s.v,s.dmg)}else{s.x+=dx/d*m;s.y+=dy/d*m}}shots=shots.filter(s=>!s.dead);
      const tot=units.total;units=units.filter(u=>u.hp>0);units.total=tot;const me=units.some(u=>u.s>0),en=units.some(u=>u.s<0);if(!en)over(true);else if(!me)over(false)}
    function strike(v,n){v.hp-=n;v.hit=.12;if(v.hp<=0){A.puff(parts,v.x,v.y,v.boss?30:10,v.s<0?'#e8705a':'#8fd0f0',140);A.sfx&&A.sfx('hit')}}
    const where=(x,y)=>{if(y>=F())return x<W*.34?'bite':x<W*.68?'throw':'fight';const r=Math.floor((y-(F()-6-ch()*ROWS))/ch());return r>=0&&r<ROWS?r*COLS+Math.min(COLS-1,Math.floor(x/cw)):null};
    const press=(x,y)=>{held={w:where(x,y),x,y,was:pick}},act=w=>w==='fight'?fight():buy(w);
    function release(){const h=held,x=env.ptr.x,y=env.ptr.y,w=where(x,y);held=null;if(Math.hypot(x-h.x,y-h.y)>12&&typeof h.w==='number'){if(typeof w==='number')put(h.w,w);pick=-1;return}if(w!==h.w||w==null){pick=-1;return}if(typeof w==='string'){act(w);return}cur=w;if(pick>=0){put(pick,w);pick=-1}else if(z.grid[w])pick=w}
    function keys(k){const e=n=>k[n]&&!prev[n],ok=env.pressed(),low=cur>=CELLS;if(e('left'))cur=low?CELLS+(cur-CELLS+2)%3:cur%COLS?cur-1:cur+COLS-1;if(e('right'))cur=low?CELLS+(cur-CELLS+1)%3:cur%COLS<COLS-1?cur+1:cur-COLS+1;if(e('up'))cur=low?10+(cur-CELLS)*2:cur>=COLS?cur-COLS:cur;if(e('down'))cur=low?cur:cur>=10?CELLS+Math.min(2,Math.floor((cur-10)/1.7)):cur+COLS;
      if(ok){if(cur>=CELLS)act(['bite','throw','fight'][cur-CELLS]);else if(pick>=0){put(pick,cur);pick=-1}else if(z.grid[cur])pick=cur}if(e('pet'))fight();prev={...k}}
    function draw1(ctx,ch1,x,y,s,tier,f,boss,hp){const S=s*(boss?1.5:1);el(ctx,x,y+S*.48,S*.42,S*.13,'#00000030');em(ctx,ch1,x,y,S,f);el(ctx,x+S*.44,y-S*.36,7,7,f?'#a8301f':'#1a5fb8');txt(ctx,tier,x+S*.44,y-S*.36+3.6,'#fff',10);if(hp!=null&&hp<1){bx(ctx,x-13,y-S*.62-4,26,3.6,'#0e2f3aaa',1.8);bx(ctx,x-13,y-S*.62-4,26*Math.max(0,hp),3.6,f?'#e8503c':'#4fc870',1.8)}}
    return{
      get dbg(){return{z,get mode(){return mode},get units(){return units},get foes(){return foes},get done(){return done},get pick(){return pick},get cur(){return cur},get note(){return note},buy,put,same,fight,price,pos,F,ch,dec,BAR}},
      canMath:()=>mode==='plan',
      update(dt){t+=dt;if(!done&&mode==='plan'){for(const q of env.taps.splice(0))if(q.x!=null){if(held)release();if(mode==='plan')press(q.x,q.y)}if(held&&!env.ptr.down)release();if(mode==='plan')keys(env.keys)}else{env.taps.length=0;env.pressed();prev={...env.keys}}
        if(mode==='fight')sim(dt);else if(mode==='end'&&!done){endT-=dt;if(endT<=0){mode='plan';units=[];shots=[];foes=makeFoes(z.lv)}}
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<(p.big?1.5:.9));noteT-=dt},
      hud(){return[['battle',z.lv],['coins',Math.floor(z.coins)]]},
      draw(ctx,vh){const f=F(),c=ch(),now=performance.now()/1000,m=(30+c*ROWS+f-6-c*ROWS)/2;ctx.textAlign='center';ctx.fillStyle='#e0a894';ctx.fillRect(0,0,W,m);ctx.fillStyle='#8fc46a';ctx.fillRect(0,m,W,f-m);ctx.fillStyle='#ffffff14';for(let y=0;y<f;y+=30)for(let x=y/30%2*30;x<W;x+=60)ctx.fillRect(x,y,30,30);ctx.fillStyle='#ffffffb0';for(let x=6;x<W;x+=22)ctx.fillRect(x,m-1.5,12,3);
        bx(ctx,W/2-70,5,140,19,'#0e2f3acc',9);txt(ctx,(z.lv-(mode==='end'&&lastWin?1:0))%BOSS?`Battle ${z.lv-(mode==='end'&&lastWin?1:0)}`:'👑 Boss battle!',W/2,18.5,'#ffe48a',12);
        if(mode==='plan'){for(let i=0;i<CELLS;i++){const p=pos(i);bx(ctx,p.x-cw/2+3,p.y-c/2+2,cw-6,c-4,'#00000014',8)}for(const q of foes){const p=epos(q.i);draw1(ctx,FAM[q.k].list[q.t-1],p.x,p.y+Math.sin(now*3+q.i)*1.2,Math.min(34,c*.72),q.t,1,q.boss)}
          const src=pick>=0?pick:held&&typeof held.w==='number'?held.w:-1,drag=held&&env.ptr.down&&typeof held.w==='number'&&z.grid[held.w]&&Math.hypot(env.ptr.x-held.x,env.ptr.y-held.y)>12;
          z.grid.forEach((v,i)=>{const p=pos(i);if(i===cur||i===pick||src>=0&&same(src,i)){ctx.strokeStyle=src>=0&&same(src,i)?'#4ff08a':i===pick?'#ffe48a':'#ffffffa0';ctx.lineWidth=i===pick||src>=0?3:1.6;ctx.beginPath();ctx.roundRect(p.x-cw/2+3,p.y-c/2+2,cw-6,c-4,8);ctx.stroke()}if(v&&!(drag&&i===held.w)){const q=dec(v);draw1(ctx,FAM[q.k].list[q.t-1],p.x,p.y+Math.sin(now*3+i)*1.2,Math.min(38,c*.78),q.t,0)}});
          if(drag){const q=dec(z.grid[held.w]);draw1(ctx,FAM[q.k].list[q.t-1],env.ptr.x,env.ptr.y-8,44,q.t,0)}}
        else{for(const u of[...units].sort((a,b)=>a.y-b.y)){const k=u.st>0?u.st*6:0;draw1(ctx,u.d.list[u.tier-1],u.x+(u.lx||0)*k+(u.hit>0?Math.sin(now*80)*2:0),u.y+(u.ly||0)*k-Math.abs(Math.sin(u.w))*3,Math.min(36,c*.75),u.tier,u.s<0,u.boss,u.hp/u.max)}for(const s of shots)el(ctx,s.x,s.y,3+Math.min(4,s.tier*.5),3+Math.min(4,s.tier*.5),s.s>0?'#2f8dff':'#e8503c')}
        bx(ctx,0,f,W,BAR,'#10303c');[['bite',0,W*.34],['throw',W*.34,W*.34],['fight',W*.68,W*.32]].forEach(([k,x,w],i)=>{const B=FAM[k],c1=B?price(z.n[i]|0):0,ok=mode==='plan'&&(!B||z.coins>=c1&&z.grid.includes(0));bx(ctx,x+3,f+3,w-6,BAR-6,!ok?'#24424e':B?B.col:'#2f9a5a',9);if(cur===CELLS+i){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2.4;ctx.beginPath();ctx.roundRect(x+3,f+3,w-6,BAR-6,9);ctx.stroke()}if(B){em(ctx,B.list[0],x+22,f+BAR/2,22);txt(ctx,k==='bite'?'Biter':'Thrower',x+w/2+14,f+19,'#fff',13,w-46);txt(ctx,c1+' coins',x+w/2+14,f+34,z.coins>=c1?'#ffe48a':'#ffb0a0',11)}else txt(ctx,'⚔️ Fight!',x+w/2,f+28,'#fff',16)});
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.lineJoin='round';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/(p.big?1.5:.9));const s=p.big===1?36:p.big?20:16;ctx.font=`400 ${s}px "Lilita One",sans-serif`;ctx.lineWidth=p.big?6:4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*12);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*12)}ctx.globalAlpha=1;
        if(noteT>0){ctx.font='800 12px Nunito,sans-serif';const w=ctx.measureText(note).width+20;bx(ctx,W/2-w/2,m-10,w,20,'#0e2f3ae6',10);txt(ctx,note,W/2,m+4,'#ffe48a',12)}}
    }}
});
})();
