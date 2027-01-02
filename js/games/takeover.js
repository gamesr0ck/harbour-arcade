// Tower Takeover: draw paths between towers. Your troops walk along them to fill your own towers and capture the others.
(()=>{
const A=Arcade,W=A.W;
const COL=['#a8b0b8','#2f8dff','#e8503c','#9a5fd8','#f09a2a'],DARK=['#7a828c','#1a5fb8','#a8301f','#6a38a0','#b86a10'],NAME=['Nobody','You','Red','Purple','Orange'];
// Tower kinds. every: seconds between two troops on each path, power: how much one troop counts, shot: fires at enemy troops that come close.
const KIND={hut:{name:'Tower',icon:'🏰',every:1,power:1,desc:'Sends troops along its paths.'},
 cannon:{name:'Cannon tower',icon:'💣',every:1.5,power:1,shot:{every:.8,range:78},desc:'Slow, but it shoots enemy troops that come close.'},
 tank:{name:'Tank factory',icon:'🛡️',every:1.55,power:2,desc:'Sends slow tanks that count double.'}};
// MAX troops in a tower. STEPS: from how many troops a tower may have 1, 2 and 3 paths. FAST: how much quicker it works then. GROW: seconds for one more troop while it has no paths.
const MAX=50,STEPS=[0,10,25],FAST=[1,1.2,1.4],GROW=.9,WALK=46,MINE=2,TIRED={from:1.2,by:.008,least:.15};
// TIRED: after 1.2 times the par time enemy towers get slower every second, so a game never stays stuck.
const HARD=[{name:'Normal',think:1.5,speed:.92},{name:'Easy',think:3,speed:.72},{name:'Super hard',think:.7,speed:1.12}];
// Levels: t = towers as "x y owner troops kind" (x and y in percent), w = walls no path can cross, m = mines. par: seconds for 3 stars (twice that gives 2).
const LEVELS=[
 {name:'First Steps',par:25,t:'50 88 1 12;50 15 0 5'},
 {name:'Red Alert',par:45,t:'50 90 1 15;50 60 0 4;50 10 2 5'},
 {name:'Two Roads',par:50,t:'50 90 1 15;18 50 0 6;82 50 0 6;50 10 2 12'},
 {name:'Side by Side',par:60,t:'20 88 1 12;80 88 1 12;50 50 0 10;20 12 2 12;80 12 2 12'},
 {name:'The Wall',par:65,t:'50 90 1 16;14 55 0 8;86 55 0 8;50 10 2 14',w:'25 50 75 50'},
 {name:'Cannon Hill',par:70,t:'22 88 1 14;78 88 1 14;50 50 0 15 cannon;22 12 2 14;78 12 2 14'},
 {name:'Purple Trouble',par:80,t:'50 88 1 22;15 55 0 6;50 55 0 8;85 55 0 6;20 12 2 10;80 12 3 10'},
 {name:'Tank Town',par:80,t:'50 90 1 16;20 62 0 10 tank;80 62 0 10;20 34 0 10;80 34 0 10 tank;50 10 2 16'},
 {name:'Mine Field',par:80,t:'20 90 1 15;80 90 1 15;50 62 0 8;50 34 0 8;20 10 2 15;80 10 2 15',m:'20 50;80 50'},
 {name:'In the Middle',par:90,t:'50 50 1 25;15 15 2 10;85 15 3 10;15 85 3 10;85 85 2 10;50 12 0 8;50 88 0 8'},
 {name:'Long Wall',par:95,t:'15 88 1 15;50 88 1 12;85 88 0 10;15 12 0 10;50 12 2 12;85 12 2 15;88 50 0 12 cannon;12 50 0 12',w:'28 50 72 50'},
 {name:'Cannon Gate',par:100,t:'25 90 1 20;75 90 1 20;20 50 2 6 cannon;80 50 2 6 cannon;50 62 0 8;50 12 2 12'},
 {name:'Three Armies',par:110,t:'50 90 1 20;12 65 0 8;88 65 0 8;50 55 0 12 tank;12 30 2 16;88 30 3 16;50 10 4 14'},
 {name:'Zigzag',par:70,t:'15 90 1 20;80 76 1 10;20 58 0 6;80 42 0 8;20 26 0 10 tank;85 10 2 12',w:'0 74 55 74;0 42 30 42'},
 {name:'Tank Attack',par:115,t:'30 90 1 20 tank;70 90 1 20;15 55 0 12;50 60 0 15 cannon;85 55 0 12;25 12 2 16 tank;75 12 2 16 tank;50 32 0 10'},
 {name:'Crossfire',par:120,t:'15 50 1 28 tank;85 50 2 18;50 15 3 16;50 85 0 15 tank;30 30 0 10;70 30 0 10;30 72 0 10;70 72 0 10 cannon',m:'50 50'},
 {name:'The Maze',par:130,t:'12 90 1 20;50 90 0 10;88 90 0 10;12 50 0 10 tank;50 50 0 12 cannon;88 50 0 10 tank;12 10 2 15;50 10 2 12;88 10 3 15',w:'31 70 31 100;69 0 69 30;25 30 45 30;55 70 75 70'},
 {name:'Surrounded',par:130,t:'50 50 1 30 cannon;12 50 1 12;88 50 1 12;12 12 2 14;50 10 2 14 tank;88 12 3 14;12 88 4 14;50 90 4 14;88 88 3 14'},
 {name:'Iron Ring',par:140,t:'50 90 1 24;15 76 1 12;85 76 0 12 tank;12 45 0 8;88 45 0 8 cannon;15 15 2 10 cannon;50 10 2 14 tank;85 15 3 10;50 48 0 20 tank',w:'35 30 65 30'},
 {name:'Final Takeover',par:160,t:'50 91 1 25 tank;15 82 1 15;85 82 0 12;12 50 0 14 cannon;50 55 0 18;88 50 0 14 cannon;15 14 2 28;50 10 3 30 tank;85 14 4 28',w:'28 36 42 36;58 36 72 36',m:'50 32'}];
A.STATS.takeover={KIND,MAX,STEPS,FAST,GROW,WALK,MINE,TIRED,HARD,LEVELS,NAME,COL};
// S.takeMap[i] = stars won on level i. A level opens when the one before it has a star.
const stars=i=>(A.S.takeMap||[])[i]|0,open=i=>i===0||stars(i-1)>0,lastOpen=()=>{let i=0;while(i<LEVELS.length-1&&open(i+1))i++;return i},ICON=['🌱','🚩','🛤️','🏘️','🧱','💣','😈','🛡️','💥','🎯','🧱','🚪','⚔️','⚡','🚜','🔥','🌀','😱','💍','👑'];
A.TROPHIES.push(
 {id:'take1',name:'Path finder',desc:'Beat 3 levels in Tower Takeover',gold:40,test:()=>stars(2)>0},
 {id:'take10',name:'Tower taker',desc:'Beat 10 levels in Tower Takeover',gold:100,test:()=>stars(9)>0},
 {id:'take20',name:'Ruler of every tower',desc:'Beat all '+LEVELS.length+' levels in Tower Takeover',gold:250,test:()=>LEVELS.every((l,i)=>stars(i)>0)},
 {id:'takerand',name:'Any map, any time',desc:'Win on a surprise map in Tower Takeover',gold:60,test:e=>e.game==='takeover'&&e.surprise&&e.cleared});
let okLv=0;const TAU=Math.PI*2;
const el=(c,x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()},bx=(c,x,y,w,h,f,r=0)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
// Do the lines a-b and c-d cross?
const cross=(a,b,c,d)=>{const o=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0};
const near=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,k=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l));return Math.hypot(a.x+dx*k-p.x,a.y+dy*k-p.y)};
function surprise(){// a new map: towers on a loose grid, mirrored so that it is fair
  const r=(a,b)=>Math.round(a+Math.random()*(b-a)),kinds=['hut','hut','cannon','tank'],t=[],foes=r(1,2);
  const pair=(x,y,n,k)=>{t.push(`${x} ${y} 0 ${n} ${k}`,`${100-x} ${100-y} 0 ${n} ${k}`)};
  t.push('20 90 1 18',foes>1?'80 10 2 15':'80 10 2 18');if(foes>1)t.push('20 10 3 12','80 90 1 12');else pair(80,88,r(6,10),'hut');
  pair(r(10,20),r(58,66),r(6,12),kinds[r(0,3)]);pair(r(42,50),r(66,74),r(6,12),kinds[r(0,3)]);if(Math.random()<.6)t.push(`50 50 0 ${r(10,18)} ${kinds[r(1,3)]}`);
  return{name:'Surprise map',par:110,t:t.join(';'),w:Math.random()<.5?'22 50 38 50;62 50 78 50':'',m:''}}
function towerArt(c,k,o,lv){const col=COL[o],dk=DARK[o];el(c,0,13,18,6,'#00000030');
  if(k==='tank'){bx(c,-17,-6,34,20,dk,3);bx(c,-17,-10,34,9,col,3);c.fillStyle='#ffffff40';for(let i=0;i<3;i++)c.fillRect(-13+i*10,-8,6,4);bx(c,8,-22,6,14,dk,1);el(c,11+Math.sin(performance.now()/400),-26,4,3,'#ffffff70')}
  else{bx(c,-12,-10,24,24,dk,3);bx(c,-14,-15,28,9,col,2);c.fillStyle=col;for(let i=0;i<3;i++)c.fillRect(-14+i*11,-20,6,6);if(k==='cannon'){c.save();c.translate(0,-20);c.rotate(-.5);bx(c,-4,-4,18,8,'#2a3440',3);c.restore();el(c,0,-19,6,6,'#3a4654')}}
  for(let i=0;i<lv;i++)el(c,(i-(lv-1)/2)*7,18,2.2,2.2,'#ffe48a')}
A.register({
  id:'takeover',name:'Tower Takeover',tag:'Draw paths to send your troops and take every tower!',
  blurb:'Drag a path from your tower to another one, and your troops start walking. Fill up your own towers, take the empty ones, and capture every enemy tower to win!',
  how:['Drag from your blue tower to another tower to make a path. Or click your tower, then click the other one','Troops that reach your own tower join it. Troops that reach another tower take one away, and at zero it is yours','A tower with no paths grows by itself','More troops in a tower means more paths: '+STEPS[1]+' troops for 2 paths, '+STEPS[2]+' for 3','Swipe across a path to cut it, or draw the same path again','Cannon towers shoot troops that come close. Tank factories send tanks that count double','No mouse? Arrows pick a tower, OK (Space) starts a path and OK on another tower ends it. Cut removes all paths of the tower you are on'],
  pad:['left','right','up','down','jump','pet'],jumpLabel:'OK',petLabel:'Cut',topdown:true,grid:true,drag:true,fmt:s=>s+(s===1?' star':' stars'),
  opts:[{key:'takeMode',label:'Which maps?',items:['Levels','Surprise map 🎲']},{key:'takeMap',showIf:()=>A.opt('takeMode')===0,
      get label(){const i=A.opt('takeMap');if(LEVELS[i]&&open(i)){okLv=i;return'Level'}A.S.opt.takeMap=open(okLv)?okLv:lastOpen();return LEVELS[i]?`🔒 Beat ${LEVELS[i-1].name} to open ${LEVELS[i].name}`:'Level'},
      get items(){return LEVELS.map((m,i)=>open(i)?`${ICON[i]} ${i+1}. ${m.name}${stars(i)?' '+'⭐'.repeat(stars(i)):''}`:`🔒 ${i+1}. ${m.name}`)}},
    {key:'takeHard',label:'Difficulty',items:HARD.map(h=>h.name)}],
  thumb(c,w,h){c.fillStyle='#8fc46a';c.fillRect(0,0,w,h);c.lineWidth=7;c.strokeStyle='#2f8dff88';c.beginPath();c.moveTo(24,h-22);c.lineTo(w-28,26);c.stroke();for(let i=1;i<5;i++)el(c,24+(w-52)*i/5,h-22-(h-48)*i/5,3,3,'#fff');for(const [x,y,o]of[[24,h-22,1],[w-28,26,2],[w-30,h-20,0]]){c.save();c.translate(x,y);c.scale(.8,.8);towerArt(c,'hut',o,1);c.restore()}},
  create(env){
    const wild=A.opt('takeMode')===1,mi=LEVELS[A.opt('takeMap')]&&open(A.opt('takeMap'))?A.opt('takeMap'):lastOpen(),L=wild?surprise():LEVELS[mi],H=HARD[A.opt('takeHard')]||HARD[0];
    let t=0,done=false,links=[],men=[],shots=[],parts=[],pops=[],prev={},cur=0,pick=-1,held=null,trail=[],note=wild||mi>2?'':['Drag from the blue tower to the grey one!','Take the grey tower, then the red one!','A tower with '+STEPS[1]+' troops can have 2 paths'][mi],noteT=note?7:0;
    const P=(x,y)=>({px:+x,py:+y,get x(){return 24+this.px/100*(W-48)},get y(){return 56+this.py/100*(env.viewH-96)}});
    const T=L.t.split(';').map((s,i)=>{const q=s.split(' ');return Object.assign(P(q[0],q[1]),{i,o:+q[2],n:+q[3],k:q[4]||'hut',cd:0,g:0,hit:0,extra:0,x0:0})});
    for(const q of T)Object.defineProperty(q,'x',{get(){return 24+this.px/100*(W-48)}}),Object.defineProperty(q,'y',{get(){return 56+this.py/100*(env.viewH-96)}});
    const walls=(L.w||'').split(';').filter(Boolean).map(s=>{const q=s.split(' ');return[P(q[0],q[1]),P(q[2],q[3])]}),mines=(L.m||'').split(';').filter(Boolean).map(s=>P(...s.split(' ')));
    cur=T.findIndex(q=>q.o===1);const foes=[...new Set(T.map(q=>q.o))].filter(o=>o>1),brain={};for(const o of foes)brain[o]=2.5+Math.random();
    const lvl=q=>q.n>=STEPS[2]?3:q.n>=STEPS[1]?2:1,out=q=>links.filter(l=>l.a===q),blocked=(a,b)=>walls.some(w=>cross(a,b,w[0],w[1]))||T.some(q=>q!==a&&q!==b&&near(q,a,b)<15),say=s=>{note=s;noteT=2};
    const spd=o=>o===1?1:H.speed*Math.max(TIRED.least,1-Math.max(0,t-L.par*TIRED.from)*TIRED.by);// enemies work at their own speed
    // paces: at low screens paths up and down are shorter, so troops walk slower there and every path takes the same time
    const len=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),walk=(a,b)=>Math.hypot((a.px-b.px)/100*(W-48),(a.py-b.py)/100*404);
    function link(a,b,quiet){if(!a||!b||a===b)return false;const old=links.find(l=>l.a===a&&l.b===b);if(old){links=links.filter(l=>l!==old);return true}
      if(blocked(a,b)){quiet||say(walls.some(w=>cross(a,b,w[0],w[1]))?'A wall is in the way':'Another tower is in the way');return false}
      if(out(a).length>=lvl(a)){quiet||say(lvl(a)===3?'That tower has 3 paths already':`This tower needs ${STEPS[lvl(a)]} troops for another path`);return false}
      links=links.filter(l=>!(l.a===b&&l.b===a&&b.o===a.o));links.push({a,b,o:a.o,cd:.15});if(a.o===1)A.sfx&&A.sfx('click');return true}
    const at=(x,y,r=27)=>{let b=null,d=r;for(const q of T){const n=Math.hypot(q.x-x,q.y-y);if(n<d){d=n;b=q}}return b};
    function slice(p,q){const n=links.length;links=links.filter(l=>l.o!==1||!cross(p,q,l.a,l.b));if(links.length<n){A.sfx&&A.sfx('hit')}}
    const mineOf=q=>q&&q.o===1;
    function press(x,y){const q=at(x,y);trail=[{x,y}];held={q,x,y,was:pick};if(q){cur=q.i;if(mineOf(q)&&(pick<0||pick===q.i))pick=q.i}}
    function release(){const h=held,x=env.ptr.x,y=env.ptr.y,q=at(x,y),moved=Math.hypot(x-h.x,y-h.y)>14;held=null;trail=[];
      if(moved){if(h.q&&mineOf(h.q)&&q&&q!==h.q)link(h.q,q);pick=-1;return}
      if(!q){pick=-1;return}if(h.was>=0&&h.was!==q.i){if(mineOf(T[h.was]))link(T[h.was],q);pick=-1}else if(h.was===q.i||!mineOf(q)){if(!mineOf(q))say('Start from a blue tower');pick=-1}else pick=q.i}
    function keys(k){const e=n=>k[n]&&!prev[n];for(const [n,dx,dy]of[['left',-1,0],['right',1,0],['up',0,-1],['down',0,1]])if(e(n)){const c=T[cur];let b=-1,bs=1e9;for(const q of T)if(q!==c){const x=q.x-c.x,y=q.y-c.y,f=x*dx+y*dy,s=Math.abs(x*dy)+Math.abs(y*dx);if(f>6&&f+s*1.6<bs){bs=f+s*1.6;b=q.i}}if(b>=0)cur=b}
      if(env.pressed()){if(pick>=0&&pick!==cur){if(mineOf(T[pick]))link(T[pick],T[cur]);pick=-1}else if(pick===cur)pick=-1;else if(mineOf(T[cur]))pick=cur;else say('Start from a blue tower')}
      if(e('pet')){if(mineOf(T[cur])){links=links.filter(l=>l.a!==T[cur]);pick=-1}else say('You can only cut your own paths')}prev={...k}}
    function think(o){const mine=T.filter(q=>q.o===o);for(const a of mine){
        const inc=links.filter(l=>l.b===a&&l.o!==o).length,mineOut=out(a);
        for(const l of mineOut)if(l.b.o===o&&l.b.n>=STEPS[2]&&Math.random()<.5)links=links.filter(q=>q!==l);
        if(inc&&a.n<5&&mineOut.length&&Math.random()<.35){links=links.filter(l=>l.a!==a);continue}
        if(out(a).length>=lvl(a)||a.n<5&&inc)continue;
        let best=null,bs=-1e9;for(const b of T){if(b===a||links.some(l=>l.a===a&&l.b===b)||links.some(l=>l.a===b&&l.b===a&&b.o===o)||blocked(a,b))continue;
          const helpers=links.filter(l=>l.b===b&&l.o===o).length;let s=b.o===o?(links.some(l=>l.b===b&&l.o!==o)?6-b.n*.4:-14):b.o===0?12-b.n*.6:10-b.n*.45+(a.n-b.n)*.15;s+=helpers*3-walk(a,b)*.03-(b.k==='cannon'&&b.o!==o?3:0)+(b.k!=='hut'&&b.o!==o?2:0)+Math.random()*4;if(s>bs){bs=s;best=b}}
        if(best&&bs>-6)link(a,best,true)}}
    function arrive(m){const b=m.l.b;b.hit=.15;if(b.o===m.o){const over=b.n+m.p-MAX;b.n=Math.min(MAX,b.n+m.p);if(over>0)b.extra=Math.min(3,b.extra+over);return}
      b.n-=m.p;if(b.n<0){const was=b.o;b.o=m.o;b.n=Math.max(1,-b.n);b.cd=0;b.extra=0;links=links.filter(l=>l.a!==b);if(pick===b.i)pick=-1;A.puff(parts,b.x,b.y,18,COL[m.o],130);if(m.o===1){pops.push({x:b.x,y:b.y-26,t:0,txt:'Yours!'});A.sfx&&A.sfx('coin')}else if(was===1){pops.push({x:b.x,y:b.y-26,t:0,txt:'Lost!'});A.sfx&&A.sfx('hit')}}}
    function win(){done=true;const par=L.par,s=t<=par?3:t<=par*2?2:1,out=['Stars: '+'⭐'.repeat(s)];
      if(!wild){const M=A.S.takeMap=A.S.takeMap||[],was=mi+1<LEVELS.length&&open(mi+1);for(let i=0;i<=mi;i++)M[i]=stars(i);M[mi]=Math.max(M[mi],s);if(mi+1<LEVELS.length&&!was){A.S.opt=A.S.opt||{};A.S.opt.takeMap=mi+1;out.push(`New level: ${LEVELS[mi+1].name}!`)}A.save()}
      env.finish({place:1,score:s,cleared:true,surprise:wild,noBest:true,big:'All yours!',title:L.name+' is yours!',lines:[...out,`It took ${Math.round(t)} seconds`+(s<3?`. Be done in ${par} for 3 stars`:'')],gold:Math.round((14+(wild?10:mi)*3)*(H===HARD[2]?1.4:H===HARD[1]?.7:1)),delay:1300})}
    function lose(){done=true;env.finish({place:0,score:0,cleared:false,surprise:wild,noBest:true,big:'So close!',title:'They took all your towers',lines:['Tip: take the grey towers first, and aim two paths at the same tower'],gold:3,delay:1200})}
    function sim(dt){t+=dt;
      for(const o of foes)if((brain[o]-=dt)<=0){brain[o]=H.think*(.7+Math.random()*.6);think(o)}
      for(const q of T){q.hit=Math.max(0,q.hit-dt);const K=KIND[q.k],o=out(q);while(o.length>lvl(q)){const l=o.pop();links=links.filter(x=>x!==l)}
        if(q.o&&!o.length&&q.n<MAX){q.g+=dt*spd(q.o)*FAST[lvl(q)-1];if(q.g>=GROW){q.g=0;q.n++}}
        if(q.o&&K.shot&&(q.cd-=dt)<=0){let b=null,d=K.shot.range;for(const m of men)if(m.o!==q.o&&!m.dead){const n=Math.hypot(m.x-q.x,m.y-q.y);if(n<d){d=n;b=m}}if(b){q.cd=K.shot.every/spd(q.o);shots.push({x:q.x,y:q.y-20,X:b.x,Y:b.y,t:0});b.p--;if(b.p<=0){b.dead=1;A.puff(parts,b.x,b.y,5,COL[b.o],70)}}}}
      for(const l of links){const q=l.a,K=KIND[q.k];l.cd-=dt*spd(q.o)*FAST[lvl(q)-1]*(q.extra>0?2:1);if(l.cd<=0){l.cd+=K.every;if(q.extra>0)q.extra--;men.push({l,o:q.o,p:K.power,d:0,x:q.x,y:q.y,k:q.k,w:Math.random()*6})}}
      for(const m of men){const a=m.l.a,b=m.l.b,D=walk(a,b)||1,was=m.d;m.d+=WALK*(m.k==='tank'?.8:1)*dt/D;m.x=a.x+(b.x-a.x)*m.d;m.y=a.y+(b.y-a.y)*m.d;m.w+=dt*9;
        for(const z of mines)if(!m.safe&&Math.hypot(m.x-z.x,m.y-z.y)<12){z.c=(z.c||0)+1;m.safe=1;if(z.c%MINE===0){m.dead=1;z.b=.25;A.puff(parts,z.x,z.y,9,'#ffb03a',110)}}
        if(m.d>=1&&!m.dead){m.dead=1;arrive(m)}}
      // troops that meet on the same path knock each other out
      for(const m of men)if(!m.dead)for(const q of men)if(!q.dead&&q.o!==m.o&&q.l.a===m.l.b&&q.l.b===m.l.a&&m.d+q.d>=1){const n=Math.min(m.p,q.p);m.p-=n;q.p-=n;if(m.p<=0)m.dead=1;if(q.p<=0)q.dead=1;A.puff(parts,m.x,m.y,4,'#fff',60);if(m.dead)break}
      men=men.filter(m=>!m.dead);for(const z of mines)z.b=Math.max(0,(z.b||0)-dt);
      const me=T.some(q=>q.o===1),bad=T.some(q=>q.o>1),all=T.every(q=>q.o===1);if(!me&&!men.some(m=>m.o===1))lose();else if(foes.length?!bad&&!men.some(m=>m.o>1):all)win()}
    return{
      get dbg(){return{T,KIND,mi,L,walls,get links(){return links},get men(){return men},get t(){return t},get done(){return done},get pick(){return pick},get cur(){return cur},get note(){return note},link,blocked,out,lvl,think,walk,win,cut(q){links=links.filter(l=>l.a!==q)}}},
      update(dt){if(!done){for(const q of env.taps.splice(0))if(q.x!=null){if(held)release();press(q.x,q.y)}
          if(held){const x=env.ptr.x,y=env.ptr.y,l=trail[trail.length-1];if(env.ptr.down&&!held.q&&Math.hypot(x-l.x,y-l.y)>5){slice(l,{x,y});trail.push({x,y});if(trail.length>14)trail.shift()}if(!env.ptr.down)release()}
          keys(env.keys);sim(dt)}else{env.taps.length=0;env.pressed()}
        parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1);shots=shots.filter(s=>(s.t+=dt)<.12);noteT-=dt},
      hud(){const n=o=>T.filter(q=>q.o===o).length;return[['yours',n(1)+'/'+T.length],['time',Math.floor(t)+' s']]},
      draw(ctx,vh){const now=performance.now()/1000;ctx.fillStyle='#8fc46a';ctx.fillRect(0,0,W,vh);ctx.fillStyle='#83b85f';for(let y=0;y<vh;y+=44)for(let x=(y/44%2)*44;x<W;x+=88)ctx.fillRect(x,y,44,44);
        for(let i=0;i<26;i++){const x=(i*83+(mi+1)*31)%W,y=(i*59+mi*17)%vh;i%4?el(ctx,x,y,2,2,'#a8d884'):(el(ctx,x,y+2,7,3,'#00000018'),el(ctx,x,y-4,7,7,'#5f9a48'))}
        ctx.lineCap='round';for(const w of walls){ctx.strokeStyle='#00000028';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(w[0].x,w[0].y+4);ctx.lineTo(w[1].x,w[1].y+4);ctx.stroke();ctx.strokeStyle='#8a7462';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(w[0].x,w[0].y);ctx.lineTo(w[1].x,w[1].y);ctx.stroke();ctx.strokeStyle='#b09880';ctx.lineWidth=5;ctx.setLineDash([9,9]);ctx.beginPath();ctx.moveTo(w[0].x,w[0].y-2);ctx.lineTo(w[1].x,w[1].y-2);ctx.stroke();ctx.setLineDash([])}
        for(const z of mines){el(ctx,z.x,z.y,12,12,'#00000020');el(ctx,z.x,z.y,8,8,z.b>0?'#ffb03a':'#3a3440');el(ctx,z.x,z.y-1,2.6,2.6,Math.sin(now*6)>0?'#ff5a4a':'#7a2a24')}
        for(const q of T)if(KIND[q.k].shot&&q.o){ctx.strokeStyle=COL[q.o]+'50';ctx.lineWidth=1.5;ctx.setLineDash([4,5]);ctx.beginPath();ctx.arc(q.x,q.y,KIND[q.k].shot.range,0,TAU);ctx.stroke();ctx.setLineDash([])}
        for(const l of links){const two=links.some(q=>q.a===l.b&&q.b===l.a),ex=two?(l.a.x+l.b.x)/2:l.b.x,ey=two?(l.a.y+l.b.y)/2:l.b.y;ctx.strokeStyle=COL[l.o]+'66';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(l.a.x,l.a.y);ctx.lineTo(ex,ey);ctx.stroke();
          const a=Math.atan2(l.b.y-l.a.y,l.b.x-l.a.x),D=len(l.a,{x:ex,y:ey});ctx.strokeStyle='#ffffffaa';ctx.lineWidth=2;for(let d=(now*26)%30+16;d<D-14;d+=30){const x=l.a.x+Math.cos(a)*d,y=l.a.y+Math.sin(a)*d;ctx.beginPath();ctx.moveTo(x+Math.cos(a+2.5)*5,y+Math.sin(a+2.5)*5);ctx.lineTo(x,y);ctx.lineTo(x+Math.cos(a-2.5)*5,y+Math.sin(a-2.5)*5);ctx.stroke()}}
        for(const m of men){const y=m.y+Math.sin(m.w)*1.2;if(m.k==='tank'){bx(ctx,m.x-7,y-5,14,10,DARK[m.o],3);bx(ctx,m.x-5,y-8,10,8,COL[m.o],3);const a=Math.atan2(m.l.b.y-m.l.a.y,m.l.b.x-m.l.a.x);ctx.strokeStyle='#2a3440';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(m.x,y-4);ctx.lineTo(m.x+Math.cos(a)*10,y-4+Math.sin(a)*10);ctx.stroke()}else{el(ctx,m.x,y+4,4,1.8,'#00000030');el(ctx,m.x,y,4.2,4.6,DARK[m.o]);el(ctx,m.x,y-4.5,3.4,3.4,'#f2c79a');ctx.fillStyle=COL[m.o];ctx.beginPath();ctx.arc(m.x,y-5,3.6,Math.PI,0);ctx.fill()}}
        for(const s of shots){ctx.strokeStyle='#ffe48a';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.X,s.Y);ctx.stroke()}
        if(held&&held.q&&mineOf(held.q)&&env.ptr.down){const q=at(env.ptr.x,env.ptr.y),to=q&&q!==held.q?q:{x:env.ptr.x,y:env.ptr.y},bad=blocked(held.q,to);ctx.strokeStyle=bad?'#e8503ccc':'#ffffffcc';ctx.lineWidth=6;ctx.setLineDash([10,9]);ctx.beginPath();ctx.moveTo(held.q.x,held.q.y);ctx.lineTo(to.x,to.y);ctx.stroke();ctx.setLineDash([])}
        else if(trail.length>1){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();for(const p of trail)ctx.lineTo(p.x,p.y);ctx.stroke()}
        for(const q of T){if(q.i===pick||q.i===cur){ctx.strokeStyle=q.i===pick?'#ffe48a':'#ffffffb0';ctx.lineWidth=q.i===pick?4:2;ctx.beginPath();ctx.ellipse(q.x,q.y+2,25+(q.i===pick?Math.sin(now*7)*2:0),25,0,0,TAU);ctx.stroke()}
          ctx.save();ctx.translate(q.x,q.y);const s=1+q.hit*.7;ctx.scale(s,s);towerArt(ctx,q.k,q.o,q.o?lvl(q):0);ctx.restore();ctx.textAlign='center';ctx.font='800 14px Nunito,sans-serif';ctx.lineJoin='round';ctx.lineWidth=3.5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(q.n,q.x,q.y+6);ctx.fillStyle=q.n>=MAX?'#ffe48a':'#fff';ctx.fillText(q.n,q.x,q.y+6)}
        A.drawParts(ctx,parts);ctx.textAlign='center';
        const S=[1,...foes].map(o=>[o,T.filter(q=>q.o===o).reduce((n,q)=>n+q.n+4,0)]),sum=S.reduce((n,q)=>n+q[1],0)||1;let x=10;bx(ctx,8,8,W-16,12,'#0e2f3a',6);for(const [o,n]of S){const w=(W-20)*n/sum;ctx.fillStyle=COL[o];ctx.fillRect(x,10,w,8);x+=w}
        for(const p of pops){ctx.globalAlpha=1-p.t;ctx.font='400 17px "Lilita One",sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*18);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*18)}ctx.globalAlpha=1;
        if(noteT>0){ctx.font='800 12px Nunito,sans-serif';const w=Math.min(W-16,ctx.measureText(note).width+22);bx(ctx,W/2-w/2,vh-24,w,20,'#0e2f3ae6',10);ctx.fillStyle='#ffe48a';ctx.fillText(note,W/2,vh-10,w-14)}}
    }}
});
})();
