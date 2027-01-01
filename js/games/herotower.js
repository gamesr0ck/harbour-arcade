// Hero Tower: a number puzzle. You beat anyone with a smaller number than yours, and add their number to your own. Pick the right order to get strong enough for the boss.
(()=>{
const A=Arcade,W=A.W;
const HARD=[{name:'Normal',boss:.88,undo:3},{name:'Easy',boss:.62,undo:9,help:1},{name:'Super hard',boss:.985,undo:1}];
// SET: levels in one game. ITEMS: what a room can hold besides an enemy, and the level that it starts on. boss (above): the part of the best possible number that the boss has.
const SET=3,MAXT=5,MAXR=5,ITEMS={add:{name:'Potion',icon:'🧪',from:2,desc:'Adds its number to yours'},twice:{name:'Magic sword',icon:'🗡️',from:4,by:2,desc:'Doubles your number. Take it as late as you can!'},half:{name:'Spider web',icon:'🕸️',from:8,by:2,desc:'Halves your number. You never have to go in'},thief:{name:'Thief',icon:'🦝',from:12,desc:'Takes its number away from you, but it guards nothing. Stay away'}};
const ENEMY=['🦀','🐍','🦂','🧟','🐺','👻','👹','🦇','💀','👾'],BOSSES=['🐲','🦖','🐙','👺','🤖'];
const size=n=>({towers:Math.min(MAXT,2+Math.floor((n-1)/4)),rooms:Math.min(MAXR,2+Math.floor((n+1)/5))});
// best number you can have after a tower, with every order of its rooms tried
function best(v,rooms){const E=rooms.filter(r=>r.k==='foe').length;let top=-1;const go=(v,left,foes)=>{if(!foes&&v>top)top=v;left.forEach((r,i)=>{if(r.k==='half'||r.k==='thief'||r.k==='foe'&&r.n>=v)return;go(use(v,r),left.filter((_,j)=>j!==i),foes-(r.k==='foe'))})};go(v,rooms,E);return top}
const use=(v,r)=>r.k==='foe'||r.k==='add'?v+r.n:r.k==='twice'?v*ITEMS.twice.by:r.k==='half'?Math.max(1,Math.floor(v/ITEMS.half.by)):Math.max(1,v-r.n);
// Level n is always the same. Every level can be won, because the enemies are made while walking through the towers in a secret order.
function make(n,part,wild){let s=wild||n*7433+91;const R=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff},q=size(n);let v=4+Math.floor(R()*7);const start=v,towers=[];
  for(let c=0;c<q.towers;c++){const m=Math.max(1,q.rooms-(c===0&&n>1?1:0)-(R()<.3?1:0)),rooms=[];let cur=v;const spot=Math.floor(R()*m);for(let i=0;i<m;i++){const r=R();let o;if(i!==spot&&m>1&&r<.42){const ks=['add','twice','half','thief'].filter(k=>n>=ITEMS[k].from&&!rooms.some(q=>q.k===k));const k=ks[Math.floor(R()*ks.length)];if(k)o={k,n:k==='twice'?2:k==='half'?2:Math.max(1,Math.round(cur*(.15+R()*.35)))}}
      if(!o)o={k:'foe',n:Math.max(1,Math.floor((cur-1)*(R()<.45?.8+R()*.2:.15+R()*.5))),e:Math.floor(R()*ENEMY.length)};rooms.push(o);if(o.k!=='half'&&o.k!=='thief')cur=use(cur,o)}
    v=Math.max(cur,best(v,rooms));for(let i=rooms.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[rooms[i],rooms[j]]=[rooms[j],rooms[i]]}towers.push(rooms)}
  towers.push([{k:'foe',boss:1,n:Math.max(1,Math.min(v-1,Math.floor(v*part))),e:n%BOSSES.length}]);return{start,towers,best:v}}
A.STATS.herotower={HARD,SET,ITEMS,ENEMY,BOSSES,size,make};
const lv=()=>Math.max(1,(A.S.herolv|0)||1);
A.TROPHIES.push(
 {id:'hero10',name:'Number knight',desc:'Beat level 10 in Hero Tower',gold:60,test:()=>lv()>10},
 {id:'hero30',name:'Number king',desc:'Beat level 30 in Hero Tower',gold:180,test:()=>lv()>30},
 {id:'hero0',name:'No take-backs',desc:'Win a Hero Tower game on Super hard',gold:90,test:e=>e.game==='herotower'&&e.cleared&&e.hard===2});
const TAU=Math.PI*2,cache={};
function em(c,ch,x,y,s,flip){let q=cache[ch];if(!q){q=cache[ch]=document.createElement('canvas');q.width=q.height=96;const g=q.getContext('2d');g.font='72px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,48,52)}c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(q,-s*.66,-s*.66,s*1.32,s*1.32);c.restore()}
const bx=(c,x,y,w,h,f,r=0)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},el=(c,x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()},out=(c,s,x,y,z,f)=>{c.font=`400 ${z}px "Lilita One",sans-serif`;c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#0e2f3a';c.strokeText(s,x,y);c.fillStyle=f;c.fillText(s,x,y)};
A.register({
  id:'herotower',name:'Hero Tower',tag:'Beat smaller numbers, grow, and take down the boss!',
  blurb:'You have a number, and so does everyone in the towers. Beat someone with a smaller number and it is added to yours. Choose the right order, grab swords and potions, and get big enough for the boss!',
  how:['Tap a room, or drag your hero into it','You win if your number is BIGGER. Then their number is added to yours','If your number is the same or smaller, you lose the fight','Beat every enemy in a tower to open the next one. Take the good things before you go on, because you can\'t come back','A sword doubles your number, so take it when your number is big','Undo takes back your last room','No mouse? Up and down pick a room, left and right pick a tower, OK (Space) goes in'],
  pad:['left','right','up','down','jump','pet'],jumpLabel:'OK',petLabel:'Undo',topdown:true,grid:true,drag:true,fmt:s=>'level '+s,
  opts:[{key:'heroMode',get label(){return`Which levels? (you are at level ${lv()})`},items:['My levels','Surprise levels 🎲']},{key:'heroHard',label:'Difficulty',items:HARD.map(h=>h.name)}],
  thumb(c,w,h){c.fillStyle='#8fd0f0';c.fillRect(0,0,w,h);c.fillStyle='#7fb05a';c.fillRect(0,h-10,w,10);bx(c,w-58,8,44,h-16,'#b8a088',3);for(let i=0;i<2;i++)bx(c,w-54,14+i*((h-26)/2),36,(h-34)/2,'#5a4a5a',2);em(c,'🐲',w-42,24,20,1);em(c,'🦀',w-42,h-23,18,1);c.save();c.translate(34,h-10);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.textAlign='center';out(c,'12',34,20,17,'#9fe4ff')},
  create(env){
    const wild=A.opt('heroMode')===1,hi=A.opt('heroHard'),H=HARD[hi]||HARD[0];
    let n=lv(),won=0,L,v,ti,at,T,undo=H.undo,hist=[],anim=null,cam=0,t=0,parts=[],pops=[],prev={},cur=0,ct=0,held=null,note='',noteT=0,done=false,showV=0,next=0;
    const say=s=>{note=s;noteT=2},rh=()=>Math.min(54,(env.viewH-96)/MAXR),GY=()=>env.viewH-26,TX=i=>64+(i+1)*116,RW=96;
    function load(){L=make(n,H.boss,wild?1+Math.floor(Math.random()*1e9):0);v=showV=L.start;ti=0;at={t:-1,r:0};T=L.towers.map(q=>q.map(r=>({...r})));hist=[];anim=null;cur=0;ct=0;next=0}
    load();cam=0;if(n===1&&!wild)note='Beat the smaller number first!',noteT=6;
    const clear=i=>T[i].every(r=>r.k!=='foe'||r.gone),ahead=()=>clear(ti)&&ti<T.length-1,good=i=>T[i].some(r=>!r.gone&&(r.k==='add'||r.k==='twice')),now=()=>ahead()&&(ct===1||!T[ti].some(r=>!r.gone))?ti+1:ti,aim=()=>{ct=ahead()&&!good(ti)?1:0;cur=Math.max(0,T[now()].findIndex(r=>!r.gone))},roomY=r=>GY()-rh()*(r+.5)-4,roomAt=(x,y)=>{for(const i of[ti,ti+1])if(T[i]&&Math.abs(x+cam-TX(i))<RW/2+6)for(let r=0;r<T[i].length;r++)if(Math.abs(y-roomY(r))<rh()/2)return{t:i,r};return null};
    function go(i,r){if(anim||done||next>0)return false;if(i>ti&&!clear(ti)){say('Beat everyone in this tower first');return false}const q=T[i]&&T[i][r];if(!q)return false;if(q.gone){say('That room is empty');return false}
      hist.push({v,ti,at:{...at},T:T.map(a=>a.map(r=>({...r})))});ti=i;anim={q,i,r,t:0,x:TX(at.t)-(at.t>=0?22:0),y:at.t<0?GY()-6:roomY(at.r)+rh()/2-5,hit:false};A.sfx&&A.sfx('click');return true}
    function back(){if(anim||done||next>0)return false;if(!hist.length){say('Nothing to undo');return false}if(undo<=0){say('No undos left');return false}undo--;const h=hist.pop();v=h.v;ti=h.ti;at=h.at;T=h.T;aim();say(`Undone. ${undo} ${undo===1?'undo':'undos'} left`);return true}
    function land(){const {q,i,r}=anim,x=TX(i)-cam,y=roomY(r);at={t:i,r};
      if(q.k==='foe'&&q.n>=v){A.puff(parts,x-20,y,24,'#e8503c',160);A.sfx&&A.sfx('hit');
        if(undo>0){undo--;const h=hist.pop();pops.push({x:W/2,y:env.viewH*.35,t:0,txt:`${q.n} is ${q.n===v?'the same':'bigger'}!`,big:1});v=h.v;ti=h.ti;at=h.at;T=h.T;aim();say(`You used an undo. ${undo} left`);anim=null;return}
        done=true;const m=v;v=0;pops.push({x:W/2,y:env.viewH*.35,t:0,txt:`${q.n} is ${q.n===m?'the same':'bigger'}!`,big:1});env.finish({place:0,score:n-1,hard:hi,cleared:false,noBest:wild,big:'So close!',title:`Level ${wild?'':n+' '}beat you this time`,lines:[`You had ${m}, and they had ${q.n}`,won?`You beat ${won} ${won===1?'level':'levels'} before that`:'Tip: potions first, swords last',`The best you could have before the boss was ${L.best}`],gold:3+won*8,delay:1500});anim=null;return}
      const old=v;v=use(v,q);q.gone=1;A.puff(parts,x+14,y,16,q.k==='foe'?'#ffb03a':'#9fe4ff',150);pops.push({x,y:y-14,t:0,txt:q.k==='twice'?'×2!':q.k==='half'?'÷2':v>=old?'+'+(v-old):String(v-old)});A.sfx&&A.sfx(v>=old?'coin':'hit');anim=null;aim();const l=T[now()];if(ahead()&&good(ti))say('You can still take the good things here');if(!clear(ti)&&!l.some(r=>!r.gone&&(r.k==='add'||r.k==='twice'||r.k==='foe'&&r.n<v)))say(undo>0?'Everyone left is too big. Try Undo!':'Everyone left is too big!');
      if(q.boss){won++;if(!wild){n++;if(n>lv()){A.S.herolv=n;A.save()}}pops.push({x:W/2,y:env.viewH*.32,t:0,txt:'Boss beaten!',big:1});A.sfx&&A.sfx('record');if(won>=SET){done=true;env.finish({place:1,score:wild?won:n-1,hard:hi,cleared:true,noBest:wild,big:'Hero!',title:`You beat ${SET} levels in a row!`,lines:[wild?'Play again for new surprise levels':`Next time you start at level ${n}`],gold:Math.round((26+Math.min(40,n))*(hi===2?1.4:hi===1?.7:1)),delay:1600})}else next=1.5}}
    function keys(k){const e=q=>k[q]&&!prev[q],l=T[now()];if((e('right')||e('left'))&&ahead()){const was=now();ct=k.right?1:0;if(now()!==was)cur=Math.max(0,T[now()].findIndex(r=>!r.gone))}else{const d=e('up')||e('right')?1:e('down')||e('left')?-1:0;if(d)for(let i=1;i<=l.length;i++){const c=(cur+d*i+l.length*9)%l.length;if(!l[c].gone){cur=c;break}}}if(env.pressed())go(now(),cur);if(e('pet'))back();prev={...k}}
    return{
      get dbg(){return{get v(){return v},get T(){return T},get ti(){return ti},get n(){return n},get L(){return L},get busy(){return!!anim||next>0},get done(){return done},get undo(){return undo},get won(){return won},get note(){return note},now,go,back,roomY,TX,get cam(){return cam},use,make,best,size}},
      update(dt){t+=dt;if(next>0){next-=dt;if(next<=0){load();cam=-W}}
        if(!done){for(const q of env.taps.splice(0))if(q.x!=null){if(q.x<70&&q.y<36)back();else held={x:q.x,y:q.y,r:roomAt(q.x,q.y)}}if(held&&!env.ptr.down){const r=roomAt(env.ptr.x,env.ptr.y)||held.r;held=null;if(r)go(r.t,r.r)}keys(env.keys)}else{env.taps.length=0;env.pressed()}
        if(anim){anim.t+=dt;if(!anim.hit&&anim.t>.32){anim.hit=true;A.sfx&&A.sfx('stomp')}if(anim.t>.6)land()}
        showV+=(v-showV)*Math.min(1,dt*9);if(Math.abs(v-showV)<.6)showV=v;const want=Math.max(0,TX(Math.min(T.length-1,ti+(clear(ti)?.6:0)))-W*.56);cam+=(want-cam)*Math.min(1,dt*5);parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<(p.big?1.5:.9));noteT-=dt},
      hud(){return[['level',wild?'🎲':n],['your number',v],['undo',undo]]},
      draw(ctx,vh){const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#5fb0e0');g.addColorStop(1,'#e4f4e8');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);ctx.fillStyle='#ffffff70';for(let i=0;i<5;i++){const x=((i*103-cam*.2+t*5)%(W+90)+W+90)%(W+90)-45,y=30+i*27%90;ctx.beginPath();ctx.ellipse(x,y,28,8,0,0,TAU);ctx.ellipse(x+12,y-6,15,8,0,0,TAU);ctx.fill()}
        ctx.fillStyle='#8fc08a';for(let i=-1;i<6;i++){ctx.beginPath();ctx.arc(i*96-cam*.35%96,GY()+20,70,Math.PI,0);ctx.fill()}const gy=GY(),h=rh();ctx.fillStyle='#7fb05a';ctx.fillRect(0,gy,W,vh-gy);ctx.fillStyle='#6a9a48';ctx.fillRect(0,gy,W,4);ctx.textAlign='center';
        const hx=anim?(()=>{const k=Math.min(1,anim.t/.32);return anim.x+(TX(anim.i)-22-anim.x)*k})():at.t<0?TX(-1):TX(at.t)-22,hy=anim?(()=>{const k=Math.min(1,anim.t/.32),y=roomY(anim.r)+h/2-5;return anim.y+(y-anim.y)*k-Math.sin(k*Math.PI)*34})():at.t<0?gy-6:roomY(at.r)+h/2-5;
        T.forEach((rs,i)=>{const x=TX(i)-cam;if(x<-80||x>W+80)return;const top=gy-4-h*rs.length,boss=rs[0].boss,open=i===ti||i===ti+1&&clear(ti);bx(ctx,x-RW/2-5,top-4,RW+10,gy-top+4,boss?'#7a4a6a':'#b8a088',3);ctx.fillStyle=boss?'#b83a5a':'#8a5a8a';ctx.beginPath();ctx.moveTo(x-RW/2-11,top-3);ctx.lineTo(x,top-26);ctx.lineTo(x+RW/2+11,top-3);ctx.fill();
          rs.forEach((q,r)=>{const y=roomY(r),pick=open&&!anim&&!done&&i===now()&&r===cur;bx(ctx,x-RW/2,y-h/2+2,RW,h-4,q.gone?'#8a7a78':open?'#4a4058':'#3a3446',4);ctx.fillStyle='#ffffff10';for(let b=0;b<3;b++)ctx.fillRect(x-RW/2+6+b*32,y-h/2+7+b%2*12,20,6);if(pick){ctx.strokeStyle='#ffe48a';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x-RW/2,y-h/2+2,RW,h-4,4);ctx.stroke()}if(q.gone)return;
            const s=Math.min(h*.6,30),hit=anim&&anim.hit&&anim.q===q?Math.sin(anim.t*70)*3:0,ic=q.boss?BOSSES[q.e]:q.k==='foe'?ENEMY[q.e]:ITEMS[q.k].icon;em(ctx,ic,x+21+hit,y+h*.1+Math.sin(t*3+r+i)*1,s*(q.boss?1.25:1),q.k==='foe');const tx=q.k==='foe'?q.n:q.k==='add'?'+'+q.n:q.k==='twice'?'×2':q.k==='half'?'÷2':'-'+q.n,col=q.k==='foe'?'#ff9a8a':q.k==='add'||q.k==='twice'?'#8ff0b0':'#e0a0ff';out(ctx,tx,x+21,y-h*.24+2,String(tx).length>5?11:14,col);if(H.help&&open&&q.k==='foe')el(ctx,x+RW/2-7,y+h/2-9,4,4,q.n<v?'#4fe08a':'#ff5a4a')});
          if(!open&&i>ti){ctx.fillStyle='#14203860';ctx.fillRect(x-RW/2-5,top-4,RW+10,gy-top+4);em(ctx,'🔒',x-24,(top+gy)/2,20)}});
        bx(ctx,TX(-1)-cam-34,gy-6,68,8,'#b8a088',3);
        const drag=held&&env.ptr.down&&!anim;ctx.save();ctx.translate(drag?env.ptr.x:hx-cam,drag?env.ptr.y+14:hy);if(anim&&anim.hit)ctx.rotate(Math.sin(anim.t*40)*.25);if(done&&v===0)ctx.rotate(-1.4);const sc=Math.min(1,h/52);ctx.scale(sc,sc);A.drawAvatar(ctx,env.look,1,0,false);ctx.restore();out(ctx,Math.round(showV),drag?env.ptr.x:hx-cam,(drag?env.ptr.y+14:hy)-42*Math.min(1,h/52),16,'#9fe4ff');
        bx(ctx,6,6,64,26,undo>0&&hist.length?'#2f6f88':'#0e2f3a88',9);ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText('↩ Undo '+undo,38,23);
        A.drawParts(ctx,parts);ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/(p.big?1.5:.9));out(ctx,p.txt,p.x,p.y-p.t*16,p.big?32:20,'#ffe48a')}ctx.globalAlpha=1;
        if(noteT>0){ctx.font='800 12px Nunito,sans-serif';const w=ctx.measureText(note).width+20;bx(ctx,W/2-w/2,vh-23,w,20,'#0e2f3ae6',10);ctx.fillStyle='#ffe48a';ctx.fillText(note,W/2,vh-9)}}
    }}
});
})();
