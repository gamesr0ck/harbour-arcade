// Crowd Run: steer your crowd through number gates to make it bigger, fight red crowds, dodge saws, and knock down the fort at the end. Stage, coins and upgrades are saved (S.crowd).
(()=>{
const A=Arcade,W=A.W,MID=W/2,HALF=150;
const HARD=[{name:'Normal',foe:1},{name:'Easy',foe:.7},{name:'Super hard',foe:1.25}];
// A game is STAGES stages, or until HEARTS are gone. Every BOSS stages a giant waits at the end. FORT: how much of the best possible crowd the fort needs.
const STAGES=8,HEARTS=3,BOSS=4,SPEED=112,FORT=.66,GIANT=.78,SAW=.22,COIN=2;
const UP={start:{name:'More friends',icon:'🧑‍🤝‍🧑',cost:20,grow:1.17,by:1,max:60,desc:'Start with 1 more'},power:{name:'Strong arms',icon:'💪',cost:30,grow:1.24,by:.06,max:30,desc:'Each one fights 6% better'},rich:{name:'Coin finder',icon:'🪙',cost:25,grow:1.28,by:.1,max:20,desc:'10% more coins'}},KEYS=Object.keys(UP);
const upCost=(k,l)=>l>=UP[k].max?null:Math.round(UP[k].cost*Math.pow(UP[k].grow,l)),expect=n=>6+Math.min(50,(n-1)*.55),reward=n=>24+n*5;
const OPS={add:{t:g=>'+'+g.n,f:(v,g)=>v+g.n,good:1},mul:{t:g=>'×'+g.n,f:(v,g)=>v*g.n,good:1},sub:{t:g=>'-'+g.n,f:(v,g)=>Math.max(1,v-g.n)},div:{t:g=>'÷'+g.n,f:(v,g)=>Math.max(1,Math.ceil(v/g.n))}};
const PLACES=[{name:'Meadow',road:'#d8c49a',side:'#8fc46a',deco:'🌼'},{name:'Beach',road:'#c8e0e8',side:'#ecd49a',deco:'🌴'},{name:'Snow',road:'#b8c8d8',side:'#e8f0f6',deco:'🌲'},{name:'Candy Land',road:'#fbe4ee',side:'#f4a8c8',deco:'🍭'},{name:'Night City',road:'#5a6078',side:'#2e3450',deco:'🏢'},{name:'Volcano',road:'#8a6a60',side:'#4a3438',deco:'🌋'}];
// Stage n is always the same. b: the biggest crowd you can have if you always pick the better gate.
function make(n,foe){let s=n*9173+77;const R=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff},L=[];let b=expect(n),d=330;const c=7+Math.min(7,Math.floor(n/3));
  for(let i=0;i<c;i++){const big=b>260?.35:b>110?.65:1,plus=()=>({k:'add',n:Math.max(2,Math.round(b*(.25+R()*.45)*big))}),times=()=>({k:'mul',n:b<14&&R()<.35?3:2}),bad=()=>R()<.5?{k:'sub',n:Math.max(2,Math.round(b*(.2+R()*.3)))}:{k:'div',n:2},r=R();let g=i===0?[plus(),plus()]:r<.4?[plus(),bad()]:r<.62&&b<150?[times(),plus()]:r<.72&&b<150?[times(),bad()]:[plus(),plus()];if(g[0].k===g[1].k&&g[0].n===g[1].n)g[1].n++;if(R()<.5)g.reverse();L.push({t:'gate',d,g});b=Math.max(...g.map(q=>OPS[q.k].f(b,q)));d+=170;
    const e=R();if(i>0&&e<.5){const m=Math.max(1,Math.round(b*(.14+R()*.2)*foe));L.push({t:'foe',d,x:MID+(R()-.5)*150,n:m,n0:m});b=Math.max(2,b-m)}else if(e<.78&&n>1){L.push({t:'saw',d,x:MID,a:60+R()*50,w:1.2+R()*1.1+Math.min(1,n*.03),p:R()*6});if(n>6&&R()<.5)L.push({t:'saw',d:d+46,x:MID,a:70+R()*40,w:1.5+R(),p:R()*6})}else{const x=MID+(R()-.5)*200;for(let j=0;j<5;j++)L.push({t:'coin',d:d-40+j*22,x})}d+=150}
  const boss=n%BOSS===0;L.push({t:'fort',d:d+70,boss,n:Math.max(3,Math.round(b*(boss?GIANT:FORT)*foe))});L[L.length-1].n0=L[L.length-1].n;return{L,best:Math.round(b),len:d+70}}
A.STATS.crowdrun={HARD,STAGES,HEARTS,BOSS,SPEED,FORT,GIANT,SAW,COIN,UP,OPS,PLACES,upCost,expect,reward,make};
const S=()=>{const c=A.S.crowd=A.S.crowd&&typeof A.S.crowd==='object'?A.S.crowd:{};c.lv=Math.max(1,c.lv|0);c.coins=Math.max(0,c.coins|0);if(!c.up||typeof c.up!=='object')c.up={};for(const k of KEYS)c.up[k]=Math.max(0,Math.min(UP[k].max,c.up[k]|0));return c};
const at=()=>A.S.crowd?A.S.crowd.lv|0:0;
A.TROPHIES.push(
 {id:'crowd10',name:'Crowd leader',desc:'Beat stage 10 in Crowd Run',gold:60,test:()=>at()>10},
 {id:'crowd40',name:'Everyone follows you',desc:'Beat stage 40 in Crowd Run',gold:200,test:()=>at()>40},
 {id:'crowd200',name:'So many friends!',desc:'Have 200 people in Crowd Run',gold:70,test:e=>e.game==='crowdrun'&&e.most>=200});
const TAU=Math.PI*2,bx=(c,x,y,w,h,f,r=0)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},el=(c,x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()},out=(c,s,x,y,z,f)=>{c.font=`400 ${z}px "Lilita One",sans-serif`;c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#0e2f3a';c.strokeText(s,x,y);c.fillStyle=f;c.fillText(s,x,y)},em=(c,s,x,y,z)=>{c.font=z+'px sans-serif';c.fillStyle='#000';c.fillText(s,x,y+z*.35)};
const SHOW=80,rad=n=>7+5*Math.sqrt(Math.min(SHOW,n));
function crowd(c,x,y,n,col,dark,t,skip){const m=Math.min(SHOW,Math.ceil(n)),l=[];for(let i=skip?1:0;i<m;i++){const r=5*Math.sqrt(i),a=i*2.4;l.push([x+Math.cos(a)*r,y+Math.sin(a)*r*.8,i])}l.sort((a,b)=>a[1]-b[1]);c.fillStyle='#00000024';for(const q of l){c.beginPath();c.ellipse(q[0],q[1]+5,4.4,2,0,0,TAU);c.fill()}for(const q of l){const h=Math.abs(Math.sin(t*9+q[2]))*2.4;c.fillStyle=dark;c.beginPath();c.roundRect(q[0]-3.3,q[1]-4-h,6.6,8.6,3);c.fill();c.fillStyle=col;c.beginPath();c.arc(q[0],q[1]-6.5-h,3.9,0,TAU);c.fill()}}
A.register({
  id:'crowdrun',name:'Crowd Run',tag:'Run through the gates and grow a giant crowd!',
  blurb:'You run, and everyone follows! Steer through the number gates to make your crowd bigger, fight the red crowds and knock down the fort. Then spend your coins on upgrades for the next stage.',
  how:['Steer with left and right, or drag with the mouse or your finger','Go through the better gate. Is +20 more than ×2? It depends on how many you have!','Red crowds take away as many of you as they have','Dodge the saws. They take '+Math.round(SAW*100)+'% of your crowd','At the end you need a bigger crowd than the number on the fort','Buy upgrades after every stage. They are saved','A game is '+STAGES+' stages, and you have '+HEARTS+' hearts'],
  pad:['left','right','jump'],jumpLabel:'OK',topdown:true,grid:true,drag:true,fmt:s=>'stage '+s,
  opts:[{key:'crowdHard',get label(){return`Difficulty (you are at stage ${S().lv})`},items:HARD.map(h=>h.name)}],
  thumb(c,w,h){c.fillStyle='#8fc46a';c.fillRect(0,0,w,h);bx(c,w*.15,0,w*.7,h,'#d8c49a');c.textAlign='center';bx(c,w*.17,10,w*.32,20,'#3f9fffcc',4);bx(c,w*.51,10,w*.32,20,'#e8503ccc',4);out(c,'×2',w*.33,26,14,'#fff');out(c,'-9',w*.67,26,14,'#fff');crowd(c,w*.36,h-22,16,'#8fd0ff','#2f6fd0',1)},
  create(env){
    const sv=S(),H=HARD[A.opt('crowdHard')]||HARD[0];let L,n,x,dist,mode,t=0,parts=[],pops=[],hearts=HEARTS,won=0,most=0,got=0,prevN,done=false,wait=0,stage0=sv.lv,lastWin=false,fight=null,tx=null;
    const P=()=>1+UP.power.by*sv.up.power,rich=()=>1+UP.rich.by*sv.up.rich,CY=()=>env.viewH-Math.max(74,env.viewH*.2),pop=(s,a,b,c='#ffe48a',big)=>pops.push({txt:s,x:a,y:b,t:0,c,big});
    const shop=A.upShop({items:()=>KEYS.map(k=>({icon:UP[k].icon,name:UP[k].name,desc:UP[k].desc,lv:sv.up[k],cost:upCost(k,sv.up[k])})),coins:()=>sv.coins,buy(i){const k=KEYS[i];sv.coins-=upCost(k,sv.up[k]);sv.up[k]++;A.save()},go(){load()}});
    function load(){L=make(sv.lv,H.foe);n=UP.start.by*sv.up.start+6;x=MID;dist=0;mode='run';got=0;fight=null;tx=null}load();if(KEYS.some(k=>{const c=upCost(k,sv.up[k]);return c!=null&&c<=sv.coins})){mode='shop';shop.open(env.keys||{})}// coins from the last game: shop first

    function end(win){lastWin=win;wait=1.5;mode='end';let c=Math.round((win?reward(sv.lv)+Math.min(40,n/6):reward(sv.lv)*.4*Math.min(1,dist/L.len))*rich())+got;sv.coins+=c;pop(win?'Stage '+sv.lv+' beaten!':'Oh no!',MID,env.viewH*.34,'#ffe48a',1);pop('+'+c+' coins',MID,env.viewH*.34+28,'#fff',2);if(win){won++;sv.lv++;A.sfx&&A.sfx('record')}else hearts--;A.save();
      if(hearts<=0||won>=STAGES){done=true;const ok=won>=STAGES;env.finish({place:ok?1:0,score:sv.lv-1,most:Math.round(most),cleared:ok,big:ok?'You did it!':'Good run!',title:ok?`You beat ${STAGES} stages!`:`You got to stage ${sv.lv}`,lines:[`You beat ${won} ${won===1?'stage':'stages'} this game`,`Your biggest crowd was ${Math.round(most)}`,'Your coins and upgrades are saved'],gold:Math.round((4+won*6+(ok?14:0))*(H.foe>1?1.4:H.foe<1?.7:1)),delay:1600})}}
    const boom=(a,b,c,k=10)=>A.puff(parts,a,b,k,c,130);
    function run(dt){const k=env.keys;let v=(k.right?1:0)-(k.left?1:0);if(v)tx=null;if(env.ptr.down&&env.ptr.x!=null)tx=env.ptr.x;if(tx!=null&&!env.ptr.down)tx=null;if(tx!=null)x+=A.clamp(tx-x,-330*dt,330*dt);x+=v*220*dt;const r=Math.min(rad(n),60);x=A.clamp(x,MID-HALF+r*.6,MID+HALF-r*.6);
      let slow=1;for(const q of L.L){if(q.gone)continue;const dy=q.d-dist;if(dy>260)break;
        if(q.t==='gate'){if(dy<=0){q.gone=1;const g=q.g[x<MID?0:1],o=OPS[g.k],old=n;n=o.f(n,g);most=Math.max(most,n);pop(o.t(g),x,CY()-50,o.good?'#8ff0b0':'#ff9a8a');boom(x,CY(),o.good?'#8fd0ff':'#e8503c',14);A.sfx&&A.sfx(n>=old?'coin':'hit')}}
        else if(q.t==='foe'){if(dy<150)q.x+=A.clamp(x-q.x,-62*dt,62*dt);if(dy<-90)q.gone=1;else if(Math.hypot(q.x-x,dy)<rad(n)+rad(q.n)-4){slow=.12;const m=Math.min(q.n,n*P(),Math.max(16,q.n0*1.6)*dt);q.n-=m;n-=m/P();if(Math.random()<.5)boom((x+q.x)/2+(Math.random()-.5)*30,CY()-dy/2,Math.random()<.5?'#e8503c':'#4f9aff',3);if(q.n<=.01){q.gone=1;A.sfx&&A.sfx('stomp')}}}
        else if(q.t==='saw'){const sx=q.x+Math.sin(t*q.w+q.p)*q.a;if(dy<-60)q.gone=1;else if(!q.hit&&Math.abs(dy)<12+r*.5&&Math.abs(sx-x)<14+r*.75){q.hit=1;const l=Math.max(1,Math.round(n*SAW));n-=l;pop('-'+l,x,CY()-46,'#ff9a8a');boom(x,CY(),'#e8503c',18);A.sfx&&A.sfx('hit')}}
        else if(q.t==='coin'){if(Math.abs(dy)<14&&Math.abs(q.x-x)<r+10){q.gone=1;got+=COIN;A.sfx&&A.sfx('coin')}else if(dy<-60)q.gone=1}
        else if(q.t==='fort'&&dy<rad(n)+44){mode='fort';fight=q;return}}
      dist+=SPEED*slow*dt*Math.min(1.35,1+sv.lv*.006);if(n<.5){n=0;end(false)}}
    function siege(dt){x+=A.clamp(MID-x,-120*dt,120*dt);const m=Math.min(fight.n,n*P(),Math.max(12,fight.n0*.55)*dt);fight.n-=m;n-=m/P();if(Math.random()<.6)boom(MID+(Math.random()-.5)*80,CY()-rad(n)-10,Math.random()<.5?'#ffb03a':'#4f9aff',3);if(fight.n<=.01){fight.gone=1;boom(MID,CY()-60,'#ffb03a',50);A.sfx&&A.sfx('boom');end(true)}else if(n<=.01){n=0;end(false)}}
    return{
      get dbg(){return{sv,shop,get n(){return n},get L(){return L},get x(){return x},get dist(){return dist},get mode(){return mode},get hearts(){return hearts},get done(){return done},get won(){return won},P,OPS}},
      update(dt){t+=dt;if(done){env.taps.length=0;env.pressed()}else if(mode==='shop')shop.update(dt,env);else{env.taps.length=0;env.pressed();if(mode==='run')run(dt);else if(mode==='fort')siege(dt);else if(mode==='end'&&(wait-=dt)<=0){mode='shop';shop.open(env.keys)}}
        most=Math.max(most,n);parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<(p.big?1.5:.8))},
      hud(){return[['stage',sv.lv-(mode==='end'&&lastWin?1:0)],['crowd',Math.ceil(n)],['hearts',hearts]]},
      draw(ctx,vh){const pl=PLACES[Math.floor((sv.lv-1)/BOSS)%PLACES.length],cy=CY();ctx.textAlign='center';ctx.fillStyle=pl.side;ctx.fillRect(0,0,W,vh);const o=dist%120;for(let i=-1;i<vh/120+1;i++){em(ctx,pl.deco,13,i*120+o,18);em(ctx,pl.deco,W-13,i*120+o+60,18)}bx(ctx,MID-HALF-5,0,HALF*2+10,vh,'#00000030');ctx.fillStyle=pl.road;ctx.fillRect(MID-HALF,0,HALF*2,vh);ctx.fillStyle='#ffffff30';for(let y=dist%60-60;y<vh;y+=60)ctx.fillRect(MID-2,y,4,30);
        for(const q of[...L.L].reverse()){const y=cy-(q.d-dist);if(q.gone&&q.t!=='fort'||y<-90||y>vh+40)continue;
          if(q.t==='gate')q.g.forEach((g,i)=>{const X=MID-HALF+i*HALF+4,w=HALF-8,ok=OPS[g.k].good;bx(ctx,X,y-22,w,40,ok?'#2f8dffb0':'#e8503cb0',6);ctx.fillStyle=ok?'#bfe0ff':'#ffc8c0';ctx.fillRect(X,y-24,w,4);ctx.fillRect(X-2,y-24,5,48);ctx.fillRect(X+w-3,y-24,5,48);out(ctx,OPS[g.k].t(g),X+w/2,y+7,23,'#fff')});
          else if(q.t==='foe'){crowd(ctx,q.x,y,q.n,'#ff9a8a','#c8352a',t);out(ctx,Math.ceil(q.n),q.x,y-rad(q.n)-6,15,'#ffb0a0')}
          else if(q.t==='saw'){const X=q.x+Math.sin(t*q.w+q.p)*q.a;bx(ctx,q.x-q.a-14,y-2.5,q.a*2+28,5,'#3a4450',2);ctx.save();ctx.translate(X,y);ctx.rotate(t*9);ctx.fillStyle='#c8d0d8';ctx.beginPath();for(let i=0;i<20;i++){const a=i*TAU/20,r=i%2?11:16;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.fill();el(ctx,0,0,5,5,'#e8503c');ctx.restore()}
          else if(q.t==='coin'){el(ctx,q.x,y,7,7,'#c88a1a');el(ctx,q.x,y-1,6,6,'#ffd34a')}
          else if(!q.gone){const sh=mode==='fort'?Math.sin(t*60)*2:0;if(q.boss){em(ctx,'👹',MID+sh,y-34,84)}else{bx(ctx,MID-75+sh,y-60,150,62,'#b84a44',4);for(let i=0;i<5;i++)bx(ctx,MID-75+i*33+sh,y-72,18,16,'#b84a44',2);ctx.fillStyle='#00000020';for(let i=0;i<8;i++)ctx.fillRect(MID-68+i%4*36+(i>3?12:0)+sh,y-50+(i>3?18:0),24,9);bx(ctx,MID-16+sh,y-26,32,28,'#5a2a24',8)}out(ctx,Math.ceil(q.n),MID,y-(q.boss?84:80),24,'#ffb0a0')}}
        if(n>0){crowd(ctx,x,cy,n,'#8fd0ff','#2f6fd0',t,1);ctx.save();ctx.translate(x,cy+6);ctx.scale(.6,.6);A.drawAvatar(ctx,env.look,1,Math.sin(t*12)*.06,false);ctx.restore();out(ctx,Math.ceil(n),x,cy-rad(n)-16,19,'#fff')}
        A.drawParts(ctx,parts);ctx.textAlign='center';const pr=Math.min(1,dist/L.len);bx(ctx,MID-70,7,140,8,'#0e2f3aaa',4);bx(ctx,MID-69,8,138*pr,6,'#4fc8ff',3);ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/(p.big?1.5:.8));out(ctx,p.txt,p.x,p.y-p.t*26,p.big===1?32:p.big?19:20,p.c)}ctx.globalAlpha=1;if(mode==='shop'&&!done)shop.draw(ctx,vh)}
    }}
});
})();
