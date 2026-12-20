// Harbour Defenders: tower defense. Crabs, hermits and gulls march along the beach path to the lighthouse. Build and upgrade towers on the build spots.
(()=>{
const A=Arcade,W=A.W;
const TW=[
  {id:'cannon',name:'Cannon',cost:40,col:'#5a6a7a',range:86,rate:.7,dmg:3,desc:'Strong single shots'},
  {id:'ice',name:'Ice tower',cost:50,col:'#7fd3ff',range:76,rate:.55,dmg:1,slow:1.6,desc:'Slows enemies down'},
  {id:'cata',name:'Catapult',cost:70,col:'#b8862a',range:110,rate:1.5,dmg:3,splash:34,desc:'Hits a whole group'}];
const FOES={crab:{hp:6,sp:52,gold:3,col:'#d9563c',r:9},gull:{hp:4,sp:88,gold:3,col:'#f4f1e8',r:8,fly:1},hermit:{hp:20,sp:34,gold:8,col:'#c58b4a',r:11},boss:{hp:160,sp:24,gold:60,col:'#8a2a3a',r:18}};
const WAVES=12;
A.register({
  id:'defend',name:'Harbour Defenders',tag:'Build towers to stop the crab army!',
  blurb:'Crabs, hermit crabs and gulls march along the beach to the lighthouse. Build cannons, ice towers and catapults on the build spots, and upgrade them with the gold you win. Survive 12 waves and beat the Crab Emperor!',
  how:['◀ ▶ pick a build spot (or tap it)','▲ ▼ pick which tower to build','Build (Space) builds or upgrades the tower','Each enemy that reaches the lighthouse costs a heart'],
  pad:['left','right','up','down','jump'],jumpLabel:'Build',topdown:true,grid:true,fmt:s=>'wave '+s,
  opts:[{key:'defHard',label:'Difficulty',items:['Normal','Easy','Hard']},{key:'defMode',label:'Waves',items:['12 waves','Endless ♾']}],
  thumb(c,w,h){c.fillStyle='#e8d29a';c.fillRect(0,0,w,h);c.strokeStyle='#c9a86a';c.lineWidth=12;c.beginPath();c.moveTo(0,20);c.lineTo(80,20);c.lineTo(80,60);c.lineTo(w,60);c.stroke();
    c.fillStyle='#5a6a7a';c.fillRect(40,34,14,14);c.fillStyle='#7fd3ff';c.fillRect(96,30,14,14);c.fillStyle='#d9563c';for(const x of [20,50]){c.beginPath();c.arc(x,20,5,0,7);c.fill()}},
  create(env){
    const hard=A.opt('defHard'),hpM=[1,.75,1.35][hard];
    const P=()=>{const H=env.viewH,t=50,b=H-70;return[[-20,t+20],[W*.78,t+20],[W*.78,t+(b-t)*.38],[W*.2,t+(b-t)*.38],[W*.2,t+(b-t)*.72],[W*.8,t+(b-t)*.72],[W*.8,b],[W/2,b]]};
    const SP=()=>{const H=env.viewH,t=50,b=H-70,m1=t+(b-t)*.19,m2=t+(b-t)*.55,m3=t+(b-t)*.86;return[[W*.3,m1],[W*.6,m1],[W*.92,m2-40],[W*.5,m2],[W*.08,m2+20],[W*.35,m3],[W*.62,m3],[W*.5,t+(b-t)*.25+40]]};
    let path=P(),spots=SP().map(([x,y])=>({x,y,tw:null,lv:0,cd:0,ang:0}));
    const seg=[];function build(){seg.length=0;let L=0;for(let i=0;i<path.length-1;i++){const [ax,ay]=path[i],[bx,by]=path[i+1],l=Math.hypot(bx-ax,by-ay);seg.push({ax,ay,bx,by,l,L});L+=l}seg.total=L}build();
    const at=d=>{for(const s of seg)if(d<=s.L+s.l){const k=(d-s.L)/s.l;return{x:s.ax+(s.bx-s.ax)*k,y:s.ay+(s.by-s.ay)*k}}const s=seg[seg.length-1];return{x:s.bx,y:s.by}};
    const endless=A.opt('defMode')===1;let gold=110,lives=10,wave=0,queue=[],spawnT=0,foes=[],shots=[],parts=[],pops=[],sel=0,pick=0,pre=1,done=false,between=2.5,t=0,kills=0;
    function startWave(){wave++;queue=[];const n=6+wave*2;for(let i=0;i<n;i++){let k='crab';if(wave>=3&&i%4===3)k='gull';if(wave>=5&&i%5===4)k='hermit';if(wave>=8&&i%3===2)k='gull';queue.push(k)}if(wave%6===0||(!endless&&wave===WAVES))queue.push('boss');if(endless&&wave>12){for(let i=0;i<wave-12;i++)queue.push(['crab','hermit','gull'][i%3]);if(wave%10===0)queue.push('boss')}spawnT=.5;pops.push({x:W/2,y:env.viewH*.35,t:0,txt:wave===WAVES?'Final wave!':'Wave '+wave})}
    const spec=(s)=>{const T=TW[s.tw];return{range:T.range*(1+.15*(s.lv-1)),rate:T.rate*(1-.15*(s.lv-1)),dmg:T.dmg*(1+.6*(s.lv-1)),slow:T.slow,splash:T.splash}};
    const upCost=s=>Math.round(TW[s.tw].cost*(.8+.4*s.lv));
    function act(){const s=spots[sel];if(s.tw==null){const T=TW[pick];if(gold<T.cost){pops.push({x:s.x,y:s.y-20,t:0,txt:'Need '+T.cost+' gold'});return}gold-=T.cost;s.tw=pick;s.lv=1;s.cd=0;A.sfx('buy');A.puff(parts,s.x,s.y,10,T.col,100)}
      else if(s.lv<3){const c=upCost(s);if(gold<c){pops.push({x:s.x,y:s.y-20,t:0,txt:'Need '+c+' gold'});return}gold-=c;s.lv++;A.sfx('level');A.puff(parts,s.x,s.y,12,'#ffd34a',110);pops.push({x:s.x,y:s.y-24,t:0,txt:'Level '+s.lv+'!'})}
      else pops.push({x:s.x,y:s.y-20,t:0,txt:'Max level'})}
    function hit(f,d){f.hp-=d;if(f.hp<=0&&!f.dead){f.dead=1;gold+=FOES[f.k].gold;kills++;A.puff(parts,f.x,f.y,8,FOES[f.k].col,100)}}
    function end(win){done=true;A.sfx(win?'win':'lose');if(endless){env.finish({score:wave-1,big:'Wave '+wave,title:'Endless: you reached wave '+wave+'!',lines:[`${kills} enemies stopped`],gold:Math.min(200,wave*5+Math.round(kills/3)),delay:1200});return}env.finish({score:win?WAVES:wave-1,cleared:win,big:win?'Harbour saved!':'Wave '+wave,title:win?'You beat the Crab Emperor!':'The crabs got through!',lines:[`${kills} enemies stopped`,`${lives} hearts left`],gold:(win?60:0)+wave*4+Math.round(kills/3),delay:1200})}
    return{
      get dbg(){return{spots,get foes(){return foes},get wave(){return wave},get lives(){return lives},get gold(){return gold},set gold(v){gold=v},get sel(){return sel},set sel(v){sel=v},get pick(){return pick},set pick(v){pick=v},act,get done(){return done}}},
      update(dt){t+=dt;parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1.1);
        if(env.viewH&&Math.abs(path[path.length-1][1]-(env.viewH-70))>1){path=P();build();SP().forEach(([x,y],i)=>{spots[i].x=x;spots[i].y=y})}
        if(pre>0){pre-=dt;env.pressed();env.taps.length=0;return}
        if(done){env.pressed();env.taps.length=0;return}
        if(env.hit('left'))sel=(sel+spots.length-1)%spots.length;if(env.hit('right'))sel=(sel+1)%spots.length;
        if(env.hit('up'))pick=(pick+TW.length-1)%TW.length;if(env.hit('down'))pick=(pick+1)%TW.length;
        for(const tp of env.taps.splice(0)){let bi=-1,bd=40;spots.forEach((s,i)=>{const d=Math.hypot(s.x-tp.x,s.y-tp.y);if(d<bd){bd=d;bi=i}});if(bi>=0){if(bi===sel)act();else sel=bi}
          else if(tp.y>env.viewH-46){const i=Math.floor(tp.x/(W/3));if(i>=0&&i<3)pick=i}}
        if(env.pressed())act();
        if(!queue.length&&!foes.length){if(!endless&&wave>=WAVES){end(true);return}between-=dt;if(between<=0){between=3;startWave()}}
        if(queue.length&&(spawnT-=dt)<=0){const k=queue.shift(),F=FOES[k],hp=F.hp*hpM*(1+wave*.18);foes.push({k,d:0,hp,max:hp,slow:0,x:-20,y:0});spawnT=k==='boss'?2:.75-Math.min(.35,wave*.03)}
        for(const f of foes){const F=FOES[f.k];f.slow=Math.max(0,f.slow-dt);f.d+=F.sp*(f.slow>0?.5:1)*dt;const p=at(f.d);f.x=p.x;f.y=p.y;
          if(f.d>=seg.total){f.dead=1;lives-=f.k==='boss'?5:1;A.sfx('hit');pops.push({x:p.x,y:p.y-20,t:0,txt:'-'+(f.k==='boss'?5:1)+' heart'})}}
        for(const s of spots){if(s.tw==null)continue;s.cd-=dt;const S=spec(s);if(s.cd>0)continue;let best=null;for(const f of foes){if(f.dead)continue;if(Math.hypot(f.x-s.x,f.y-s.y)<=S.range&&(!best||f.d>best.d))best=f}
          if(best){s.cd=S.rate;s.ang=Math.atan2(best.y-s.y,best.x-s.x);shots.push({x:s.x,y:s.y,tg:best,tw:s.tw,S,t:0})}}
        for(const sh of shots){const f=sh.tg,dx=f.x-sh.x,dy=f.y-sh.y,d=Math.hypot(dx,dy),v=(sh.tw===2?220:360)*dt;
          if(d<=v||f.dead){sh.gone=1;if(f.dead&&d>v)continue;if(sh.S.splash){for(const g of foes)if(Math.hypot(g.x-f.x,g.y-f.y)<sh.S.splash)hit(g,sh.S.dmg);A.puff(parts,f.x,f.y,10,'#b8862a',120)}else{hit(f,sh.S.dmg);if(sh.S.slow)f.slow=sh.S.slow}}
          else{sh.x+=dx/d*v;sh.y+=dy/d*v}}
        shots=shots.filter(s=>!s.gone);foes=foes.filter(f=>!f.dead);
        if(lives<=0){lives=0;end(false)}},
      hud(){return[['wave',endless?wave+' ♾':wave+'/'+WAVES],['hearts',String(lives)],['gold',String(gold)]]},
      draw(ctx,vh){const tt=performance.now()/1000;
        ctx.fillStyle='#e8d29a';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#d9bf82';for(let i=0;i<60;i++){ctx.beginPath();ctx.arc((i*97)%W,(i*53)%vh,1.5,0,7);ctx.fill()}
        ctx.fillStyle='#2f86b8';ctx.fillRect(0,0,W,16);ctx.fillStyle='#ffffff55';for(let x=0;x<W;x+=24)ctx.fillRect(x+Math.sin(tt+x)*4,12,12,2);
        ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#c9a86a';ctx.lineWidth=30;ctx.beginPath();path.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
        ctx.strokeStyle='#b8965a';ctx.lineWidth=2;ctx.setLineDash([6,8]);ctx.stroke();ctx.setLineDash([]);
        const L=path[path.length-1];ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(L[0]-12,L[1]+14);ctx.lineTo(L[0]+12,L[1]+14);ctx.lineTo(L[0]+7,L[1]-30);ctx.lineTo(L[0]-7,L[1]-30);ctx.fill();ctx.fillStyle='#e0344c';ctx.fillRect(L[0]-10,L[1]-8,20,6);ctx.fillRect(L[0]-8,L[1]-22,16,5);
        ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.arc(L[0],L[1]-34,5+Math.sin(tt*4),0,7);ctx.fill();
        spots.forEach((s,i)=>{const on=i===sel;
          if(on&&s.tw!=null){ctx.strokeStyle='#ffffff88';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(s.x,s.y,spec(s).range,0,7);ctx.stroke()}
          if(on&&s.tw==null){ctx.strokeStyle='#ffffff66';ctx.beginPath();ctx.arc(s.x,s.y,TW[pick].range,0,7);ctx.stroke()}
          ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(s.x,s.y+10,17,6,0,0,7);ctx.fill();
          if(s.tw==null){ctx.fillStyle='#bfa06a';ctx.beginPath();ctx.arc(s.x,s.y,15,0,7);ctx.fill();ctx.fillStyle='#e8d29a';ctx.font='400 16px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('+',s.x,s.y+6)}
          else{const T=TW[s.tw];ctx.fillStyle='#6b5a4a';ctx.beginPath();ctx.roundRect(s.x-13,s.y-10,26,20,5);ctx.fill();ctx.fillStyle=T.col;ctx.beginPath();ctx.arc(s.x,s.y-4,10,0,7);ctx.fill();
            ctx.save();ctx.translate(s.x,s.y-4);ctx.rotate(s.ang);ctx.fillStyle=s.tw===1?'#e4f6ff':'#2e3a44';ctx.fillRect(0,-3,s.tw===2?9:14,6);ctx.restore();
            ctx.fillStyle='#ffd34a';for(let k=0;k<s.lv;k++){ctx.beginPath();ctx.arc(s.x-6+k*6,s.y+14,2.2,0,7);ctx.fill()}}
          if(on){ctx.strokeStyle='#ffc93c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(s.x,s.y,20+Math.sin(tt*6)*2,0,7);ctx.stroke()}});
        for(const f of foes){const F=FOES[f.k],r=F.r;if(F.fly){const fl=Math.sin(tt*14+f.d)*4;ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(f.x,f.y+10,8,3,0,0,7);ctx.fill();ctx.fillStyle=F.col;ctx.beginPath();ctx.ellipse(f.x,f.y-6,7,5,0,0,7);ctx.fill();ctx.strokeStyle='#9aa7b4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(f.x-12,f.y-8-fl);ctx.lineTo(f.x,f.y-6);ctx.lineTo(f.x+12,f.y-8-fl);ctx.stroke();ctx.fillStyle='#ffb21f';ctx.fillRect(f.x+5,f.y-7,4,2)}
          else{ctx.fillStyle=f.slow>0?'#9ad0f0':F.col;if(f.k==='hermit'){ctx.fillStyle='#e8b86a';ctx.beginPath();ctx.arc(f.x,f.y-4,r,Math.PI,0);ctx.fill();ctx.fillStyle=f.slow>0?'#9ad0f0':'#d9563c'}
            ctx.beginPath();ctx.ellipse(f.x,f.y,r,r*.7,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(f.x-r-2,f.y-3,r*.35,0,7);ctx.arc(f.x+r+2,f.y-3,r*.35,0,7);ctx.fill();
            ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(f.x-3,f.y-r*.6,2,0,7);ctx.arc(f.x+3,f.y-r*.6,2,0,7);ctx.fill();if(f.k==='boss'){ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.moveTo(f.x-9,f.y-r*.6);ctx.lineTo(f.x-6,f.y-r-8);ctx.lineTo(f.x,f.y-r*.8);ctx.lineTo(f.x+6,f.y-r-8);ctx.lineTo(f.x+9,f.y-r*.6);ctx.fill()}}
          if(f.hp<f.max){ctx.fillStyle='#0e2f3a88';ctx.fillRect(f.x-12,f.y-r-10,24,4);ctx.fillStyle='#7ee08a';ctx.fillRect(f.x-12,f.y-r-10,24*f.hp/f.max,4)}}
        for(const sh of shots){ctx.fillStyle=sh.tw===1?'#bfe9ff':sh.tw===2?'#8a6a3a':'#2e3a44';ctx.beginPath();ctx.arc(sh.x,sh.y,sh.tw===2?5:3.5,0,7);ctx.fill()}
        A.drawParts(ctx,parts);
        // tower picker
        const by=vh-44;TW.forEach((T,i)=>{const x=i*W/3;ctx.fillStyle=i===pick?'#ffc93c':'#0e2f3acc';ctx.beginPath();ctx.roundRect(x+4,by,W/3-8,40,10);ctx.fill();ctx.fillStyle=T.col;ctx.beginPath();ctx.arc(x+20,by+20,9,0,7);ctx.fill();
          ctx.fillStyle=i===pick?'#0e2f3a':'#fff';ctx.textAlign='left';ctx.font='800 11px Nunito,sans-serif';ctx.fillText(T.name,x+34,by+17);ctx.font='700 10px Nunito,sans-serif';ctx.fillText(T.cost+' gold',x+34,by+31)});
        const s=spots[sel];if(s.tw!=null){ctx.textAlign='center';ctx.font='800 11px Nunito,sans-serif';ctx.fillStyle='#0e2f3a';ctx.fillText(s.lv<3?`${TW[s.tw].name} Lv ${s.lv}: Build to upgrade (${upCost(s)} gold)`:`${TW[s.tw].name} Lv 3 (max)`,W/2,by-8)}
        ctx.textAlign='center';ctx.font='400 22px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.min(1,1.1-p.t);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*24);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*24)}ctx.globalAlpha=1}
    }}
});
})();
