// Island Quest: walk around a little island. Tall grass hides sea creatures that start turn-based battles.
// Win battles to level up, find chests and the healing spring, then beat the Crab King at the top of the island.
(()=>{
const A=Arcade,W=A.W,TS=36;
const MAP=[
'~~~~~~~~~~~~~~~~~~~~~~',
'~~~~~~~~~TTBTT~~~~~~~~',
'~~~~~~~TT""""TT~~~~~~~',
'~~~~~~T""""""""T~~~~~~',
'~~~~~T""##"""#""T~~~~~',
'~~~~T"""#C""""""T~~~~~',
'~~~~T""""""TT"""T~~~~~',
'~~~~~T"""S"T""""~~~~~~',
'~~~~~~T.......T~~~~~~~',
'~~~~~~~..""""..~~~~~~~',
'~~~~~~..""TT""..~~~~~~',
'~~~~~..""""""C"..~~~~~',
'~~~~..""#""""""""..~~~',
'~~~~.."""""TT"""""..~~',
'~~~~~.."""""""""..~~~~',
'~~~~~~...H.....~~~~~~~',
'~~~~~~~~.....~~~~~~~~~',
'~~~~~~~~~~~~~~~~~~~~~~'].map(r=>(r+'~'.repeat(22)).slice(0,22));
const MW=22,MH=MAP.length;
const FOES={
  crab:{name:'Sand Crab',hp:14,atk:4,def:1,xp:4,gold:3,col:'#e8602c'},
  jelly:{name:'Jellyfish',hp:12,atk:5,def:0,xp:4,gold:3,col:'#ff9ad5',sting:.3},
  gull:{name:'Grumpy Gull',hp:10,atk:6,def:0,xp:5,gold:4,col:'#e9eef2',dodge:.2},
  eel:{name:'Moray Eel',hp:24,atk:8,def:2,xp:9,gold:7,col:'#7b9e62'},
  puffer:{name:'Puffer',hp:28,atk:6,def:4,xp:9,gold:7,col:'#f2a541',spike:.25},
  parrot:{name:'Pirate Parrot',hp:20,atk:9,def:1,xp:10,gold:9,col:'#3fae5a',dodge:.25},
  king:{name:'Crab King',hp:130,atk:14,def:4,xp:0,gold:0,col:'#c8553d',boss:true}
};
const SOUTH=['crab','jelly','gull'],NORTH=['eel','puffer','parrot'];
function drawFoe(c,id,x,y,s,t,hurt){const f=FOES[id];c.save();c.translate(x,y);c.scale(s,s);if(hurt)c.globalAlpha=.5+.5*Math.sin(t*40);
  c.fillStyle='#00000030';c.beginPath();c.ellipse(0,26,30,7,0,0,7);c.fill();const b=Math.sin(t*3)*3;
  if(id==='crab'||id==='king'){c.fillStyle=f.col;c.beginPath();c.ellipse(0,8+b,26,17,0,0,7);c.fill();for(const d of[-1,1]){c.beginPath();c.arc(d*30,-6+b-Math.sin(t*5)*3*d,10,0,7);c.fill();c.fillStyle=A.shade(f.col,-.3);c.fillRect(d*30-1,-6+b,2,8);c.fillStyle=f.col}
    c.strokeStyle=A.shade(f.col,-.3);c.lineWidth=3;for(const d of[-1,1])for(let i=0;i<3;i++){c.beginPath();c.moveTo(d*14,16+b);c.lineTo(d*(26+i*5),27);c.stroke()}
    c.fillStyle='#fff';for(const d of[-1,1]){c.beginPath();c.arc(d*8,-6+b,5,0,7);c.fill()}c.fillStyle='#111';for(const d of[-1,1]){c.beginPath();c.arc(d*8,-5+b,2.4,0,7);c.fill()}
    if(id==='king'){c.fillStyle='#ffc93c';c.beginPath();c.moveTo(-14,-14+b);c.lineTo(-14,-28+b);c.lineTo(-7,-20+b);c.lineTo(0,-32+b);c.lineTo(7,-20+b);c.lineTo(14,-28+b);c.lineTo(14,-14+b);c.closePath();c.fill()}}
  else if(id==='jelly'){c.strokeStyle='#ff9ad5aa';c.lineWidth=3;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*7,4+b);c.quadraticCurveTo(i*9+Math.sin(t*3+i)*6,16+b,i*7,28+b);c.stroke()}c.fillStyle=f.col;c.beginPath();c.ellipse(0,4+b,24,22,0,Math.PI,0);c.fill();c.fillStyle='#5a1a40';for(const d of[-1,1]){c.beginPath();c.arc(d*8,-4+b,2.5,0,7);c.fill()}}
  else if(id==='gull'||id==='parrot'){const w=Math.sin(t*10)*10;c.strokeStyle=id==='gull'?'#cfd8de':'#2f8f4a';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-34,-4-w);c.quadraticCurveTo(-14,-14,0,0);c.quadraticCurveTo(14,-14,34,-4-w);c.stroke();c.lineCap='butt';
    c.fillStyle=f.col;c.beginPath();c.ellipse(0,4+b,13,15,0,0,7);c.fill();c.fillStyle=id==='gull'?'#ffc93c':'#333';c.beginPath();c.moveTo(-4,4+b);c.lineTo(4,4+b);c.lineTo(0,14+b);c.fill();c.fillStyle='#111';for(const d of[-1,1]){c.beginPath();c.arc(d*5,-2+b,2,0,7);c.fill()}
    if(id==='parrot'){c.fillStyle='#111';c.fillRect(-10,-14+b,20,5);c.fillRect(-6,-20+b,12,7)}}
  else if(id==='eel'){c.strokeStyle=f.col;c.lineWidth=14;c.lineCap='round';c.beginPath();c.moveTo(-30,26);c.bezierCurveTo(-30,0,10,20+b,8,-10+b);c.stroke();c.lineCap='butt';c.fillStyle=f.col;c.beginPath();c.ellipse(10,-14+b,12,9,.3,0,7);c.fill();c.fillStyle='#ffe48a';c.beginPath();c.arc(14,-17+b,3,0,7);c.fill();c.fillStyle='#fff';c.fillRect(14,-9+b,8,2)}
  else if(id==='puffer'){const r=22+Math.sin(t*4)*2;c.fillStyle=f.col;c.beginPath();c.arc(0,4+b,r,0,7);c.fill();c.strokeStyle='#a8432f';c.lineWidth=2;for(let i=0;i<12;i++){const a=i*.52;c.beginPath();c.moveTo(Math.cos(a)*r,4+b+Math.sin(a)*r);c.lineTo(Math.cos(a)*(r+7),4+b+Math.sin(a)*(r+7));c.stroke()}c.fillStyle='#111';for(const d of[-1,1]){c.beginPath();c.arc(d*8,-2+b,3,0,7);c.fill()}}
  c.restore()}
A.register({
  id:'island',name:'Island Quest',tag:'Explore the island. Tall grass hides creatures that start turn-based battles. Beat the Crab King!',
  blurb:'Walk around a little island. When you walk through tall grass a wild sea creature can jump out and start a battle. Battles take turns: pick Bonk, Splash (a strong move that uses SP), a Potion or Run. Winning gives XP, and levelling up makes you stronger. Your pet joins in and sometimes attacks too. Find chests, rest at the healing spring, and when you are ready, climb to the top of the island and beat the Crab King.',
  how:['Walk with the arrow keys or WASD','In a battle, pick with Up and Down, choose with Space or M','The spring (and your hut) heals you all the way','The Crab King waits at the top of the island'],
  pad:['left','up','down','right','jump'],jumpLabel:'OK',topdown:true,fmt:s=>s+(s===1?' battle won':' battles won'),
  thumb(c,w,h){c.fillStyle='#2a8a96';c.fillRect(0,0,w,h);c.fillStyle='#ecd59c';c.beginPath();c.ellipse(w/2,h/2+6,w*.4,h*.38,0,0,7);c.fill();c.fillStyle='#5aa65a';c.beginPath();c.ellipse(w/2,h/2,w*.28,h*.26,0,0,7);c.fill();
    c.fillStyle='#3f7f3f';c.beginPath();c.arc(w*.4,h*.35,7,0,7);c.arc(w*.6,h*.4,7,0,7);c.fill();drawFoe(c,'crab',w*.66,h*.62,.35,0,false);c.save();c.translate(w*.38,h*.72);c.scale(.6,.6);A.drawAvatar(c,A.S.look,1,0,false);c.restore()},
  create(env){
    const pet=A.S.look.pet&&A.S.look.pet!=='none'?A.S.look.pet:null,petLv=pet&&A.petLv?A.petLv():1;
    const P={x:0,y:0,px:0,py:0,mv:0,face:1,lv:1,xp:0,hp:30,max:30,sp:10,maxsp:10,atk:6,def:2,pots:3,gold:0};
    P.max+=5*(env.stats.hearts||0);P.hp=P.max;
    for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(MAP[y][x]==='H'){P.x=P.px=x;P.y=P.py=y+1<MH&&MAP[y+1][x]!=='~'?y:y}
    const opened=new Set();let wins=0,mode='walk',done=false,pre=.4,msg='',msgT=0,bt=null,prev={},steps=0,pops=[],king=false,safe=3;
    const tileAt=(x,y)=>x<0||y<0||x>=MW||y>=MH?'~':MAP[y][x];
    const walkable=(x,y)=>!'~T#'.includes(tileAt(x,y));
    const need=()=>8+P.lv*6;
    function toast(t){msg=t;msgT=2.2}
    function heal(){P.hp=P.max;P.sp=P.maxsp;toast('You feel refreshed! HP and SP are full.');A.sfx&&A.sfx('level')}
    function startBattle(id){const f=FOES[id],sc=id==='king'?1:1+(P.lv-1)*.12;bt={id,f,hp:Math.round(f.hp*sc),max:Math.round(f.hp*sc),atk:Math.round(f.atk*sc),def:f.def,cur:0,phase:'intro',t:0,log:(f.boss?'The Crab King blocks your way!':'A wild '+f.name+' jumps out!'),shake:0,hurt:0,meHurt:0};mode='battle';A.sfx&&A.sfx(f.boss?'boom':'go')}
    const MENU=()=>[['Bonk','A solid hit'],['Splash','Strong hit, uses 4 SP',P.sp<4],['Potion','Heal 20 HP ('+P.pots+' left)',P.pots<=0],['Run',bt.f.boss?'You can’t run from a boss':'Try to get away',!!bt.f.boss]];
    function dmg(atk,def,mult){return Math.max(1,Math.round((atk*A.rnd(.85,1.15)-def)*mult))}
    function choose(i){const m=MENU()[i];if(m[2]){A.sfx&&A.sfx('hit');return}
      if(i===0||i===1){if(i===1)P.sp-=4;if(bt.f.dodge&&Math.random()<bt.f.dodge){bt.log=bt.f.name+' dodged!'}else{const crit=Math.random()<.1,d=dmg(P.atk,bt.def,(i===1?1.8:1)*(crit?1.5:1));bt.hp-=d;bt.hurt=.4;bt.log=(i===1?'Splash! ':'Bonk! ')+(crit?'Critical! ':'')+d+' damage.';A.sfx&&A.sfx('hit');
          if(bt.f.spike&&Math.random()<bt.f.spike){const s=Math.max(1,Math.round(d*.3));P.hp-=s;bt.log+=' Ouch, spikes! You take '+s+'.'}}}
      else if(i===2){P.pots--;const h=Math.min(20,P.max-P.hp);P.hp+=h;bt.log='You drink a potion: +'+h+' HP.';A.sfx&&A.sfx('coin')}
      else{if(Math.random()<.65){bt.log='You got away!';bt.phase='flee';bt.t=0;return}bt.log='Couldn’t get away!'}
      if(pet&&bt.hp>0&&Math.random()<.35){const d=2+petLv;bt.hp-=d;bt.log+=' Your '+(A.petName?A.petName(pet):'pet')+' bites for '+d+'!'}
      bt.phase='mine';bt.t=0;if(P.hp<=0){bt.phase='lose';bt.t=0}}
    function foeTurn(){if(bt.hp<=0)return;const big=bt.f.boss&&Math.random()<.3,d=dmg(bt.atk*(big?1.5:1),P.def,1);P.hp-=d;bt.meHurt=.4;bt.shake=.3;bt.log=bt.f.name+(big?' uses Mega Pinch! ':' attacks! ')+d+' damage.';A.sfx&&A.sfx('hit');
      if(bt.f.sting&&Math.random()<bt.f.sting){P.sp=Math.max(0,P.sp-2);bt.log+=' It stings: -2 SP.'}}
    function winBattle(){wins++;P.xp+=bt.f.xp;P.gold+=bt.f.gold;let t='You won! +'+bt.f.xp+' XP, +'+bt.f.gold+' gold.';if(Math.random()<.25){P.pots++;t+=' Found a potion!'}
      while(P.xp>=need()){P.xp-=need();P.lv++;P.max+=6;P.atk+=2;P.def+=1;P.maxsp+=3;P.hp=P.max;P.sp=P.maxsp;t+=' Level up! Now level '+P.lv+'.';A.sfx&&A.sfx('level')}
      bt.log=t;A.sfx&&A.sfx('coin')}
    function end(won){done=true;env.finish({score:wins,big:won?'Island saved!':'Level '+P.lv,title:won?'You beat the Crab King!':'You fainted…',cleared:won,lines:[`${wins} battles won · level ${P.lv}`,`${P.gold} gold found`],gold:Math.min(200,P.gold+(won?80:0)),delay:900})}
    return{
      get dbg(){return{P,get mode(){return mode},get bt(){return bt},choose,startBattle,MAP}},
      update(dt){pops=pops.filter(p=>(p.t+=dt)<1);msgT=Math.max(0,msgT-dt);
        const k=env.keys,jp=env.pressed();const edge=key=>{const e=k[key]&&!prev[key];return e};
        const E={up:edge('up'),down:edge('down')};for(const kk of['up','down','left','right'])prev[kk]=k[kk];
        if(pre>0){pre-=dt;return}if(done)return;
        if(mode==='walk'){if(P.mv>0){P.mv-=dt*6;if(P.mv<=0){P.mv=0;P.px=P.x;P.py=P.y;const tl=tileAt(P.x,P.y);
              if(tl==='S'||tl==='H'){if(P.hp<P.max||P.sp<P.maxsp)heal()}
              if(tl==='C'&&!opened.has(P.x+','+P.y)){opened.add(P.x+','+P.y);P.pots+=2;P.gold+=15;toast('Chest! 2 potions and 15 gold.');A.sfx&&A.sfx('chest')}
              if(tl==='"'){steps++;safe--;if(safe<=0&&Math.random()<.14){safe=3;const list=P.y<8?NORTH:SOUTH;startBattle(list[Math.random()*list.length|0]);return}}}}
          if(P.mv===0){let dx=0,dy=0;if(k.left)dx=-1;else if(k.right)dx=1;else if(k.up)dy=-1;else if(k.down)dy=1;
            if(dx)P.face=dx;if(dx||dy){const nx=P.x+dx,ny=P.y+dy;if(tileAt(nx,ny)==='B'){if(!king){startBattle('king')}}else if(walkable(nx,ny)){P.px=P.x;P.py=P.y;P.x=nx;P.y=ny;P.mv=1}}}
          return}
        // battle
        bt.t+=dt;bt.hurt=Math.max(0,bt.hurt-dt);bt.meHurt=Math.max(0,bt.meHurt-dt);bt.shake=Math.max(0,bt.shake-dt);
        if(bt.phase==='intro'){if(bt.t>1||jp){bt.phase='menu';bt.log='What will you do?'}return}
        if(bt.phase==='menu'){const n=MENU().length;if(E.up)bt.cur=(bt.cur+n-1)%n;if(E.down)bt.cur=(bt.cur+1)%n;if(E.up||E.down)A.sfx&&A.sfx('click');if(jp)choose(bt.cur);return}
        if(bt.phase==='mine'&&(bt.t>1.1||jp&&bt.t>.3)){if(bt.hp<=0){bt.phase='won';bt.t=0;if(bt.f.boss){king=true;bt.log='The Crab King is beaten! The island is safe!';A.sfx&&A.sfx('win')}else winBattle()}else{foeTurn();bt.phase='foe';bt.t=0;if(P.hp<=0){P.hp=0;bt.phase='lose';bt.t=0}}return}
        if(bt.phase==='foe'&&(bt.t>1.1||jp&&bt.t>.3)){bt.phase='menu';bt.log='What will you do?';return}
        if(bt.phase==='won'&&(bt.t>2.2||jp&&bt.t>.5)){if(bt.f.boss){end(true);return}mode='walk';bt=null;return}
        if(bt.phase==='flee'&&(bt.t>.9||jp&&bt.t>.3)){mode='walk';bt=null;return}
        if(bt.phase==='lose'&&bt.t>.2){bt.log='You fainted…';if(bt.t>1.6)end(false)}},
      hud(){return[['level',String(P.lv)],['HP',Math.max(0,P.hp)+'/'+P.max]]},
      draw(ctx,vh){const t=performance.now()/1000;
        if(mode==='battle'&&bt){drawBattle(ctx,vh,t);return}
        const k=P.mv,fx=P.x+(P.px-P.x)*k,fy=P.y+(P.py-P.y)*k,camX=fx*TS+TS/2-W/2,camY=fy*TS+TS/2-vh*.5;
        ctx.fillStyle='#2a8a96';ctx.fillRect(0,0,W,vh);
        for(let y=Math.max(0,Math.floor(camY/TS)-1);y<Math.min(MH,Math.ceil((camY+vh)/TS)+1);y++)for(let x=Math.max(0,Math.floor(camX/TS)-1);x<Math.min(MW,Math.ceil((camX+W)/TS)+1);x++){
          const tl=MAP[y][x],X=x*TS-camX,Y=y*TS-camY;
          if(tl==='~'){if((x+y)%3===0){ctx.strokeStyle='#d9f4f255';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X+6,Y+18+Math.sin(t*2+x)*2);ctx.lineTo(X+20,Y+18+Math.sin(t*2+x)*2);ctx.stroke()}continue}
          ctx.fillStyle=tl==='.'||tl==='H'?'#ecd59c':'#79b85a';ctx.fillRect(X,Y,TS+1,TS+1);
          if(tl==='"'){ctx.fillStyle='#4f9a45';for(let i=0;i<3;i++){const gx=X+6+i*10,sw=Math.sin(t*2+x+y+i)*2;ctx.beginPath();ctx.moveTo(gx,Y+28);ctx.lineTo(gx+3+sw,Y+12);ctx.lineTo(gx+6,Y+28);ctx.fill()}}
          if(tl==='T'){ctx.fillStyle='#6b4a2a';ctx.fillRect(X+15,Y+16,6,18);ctx.fillStyle='#3f7f3f';ctx.beginPath();ctx.arc(X+18,Y+14,14,0,7);ctx.fill();ctx.fillStyle='#4f9a45';ctx.beginPath();ctx.arc(X+14,Y+10,7,0,7);ctx.fill()}
          if(tl==='#'){ctx.fillStyle='#8a8f98';ctx.beginPath();ctx.ellipse(X+18,Y+22,15,11,0,0,7);ctx.fill();ctx.fillStyle='#a8adb5';ctx.beginPath();ctx.ellipse(X+14,Y+18,7,4,0,0,7);ctx.fill()}
          if(tl==='S'){ctx.fillStyle='#5fc0c4';ctx.beginPath();ctx.ellipse(X+18,Y+20,15,10,0,0,7);ctx.fill();ctx.fillStyle='#fff';for(let i=0;i<3;i++){const a=t*3+i*2;ctx.fillRect(X+18+Math.cos(a)*8-1,Y+18+Math.sin(a)*4-6-((t*20+i*7)%10),2,2)}}
          if(tl==='H'){ctx.fillStyle='#c8885a';ctx.fillRect(X+4,Y+12,28,22);ctx.fillStyle='#c8553d';ctx.beginPath();ctx.moveTo(X,Y+14);ctx.lineTo(X+18,Y);ctx.lineTo(X+36,Y+14);ctx.fill();ctx.fillStyle='#4a3326';ctx.fillRect(X+14,Y+22,8,12)}
          if(tl==='C'){const o=opened.has(x+','+y);ctx.fillStyle='#a8432f';ctx.fillRect(X+8,Y+16,20,14);ctx.fillStyle=o?'#6b4a36':'#c8553d';ctx.fillRect(X+8,Y+(o?8:12),20,6);ctx.fillStyle='#ffc93c';ctx.fillRect(X+16,Y+18,4,4)}
          if(tl==='B'){ctx.fillStyle='#79b85a';ctx.fillRect(X,Y,TS,TS);if(!king)drawFoe(ctx,'king',X+18,Y+12,.42,t,false);else{ctx.fillStyle='#ffc93c';ctx.font='400 20px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('★',X+18,Y+26)}}}
        const X=fx*TS-camX+TS/2,Y=fy*TS-camY+TS-4;ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(X,Y,10,4,0,0,7);ctx.fill();ctx.save();ctx.translate(X,Y-(k>0?Math.abs(Math.sin(k*Math.PI))*3:0));ctx.scale(.85,.85);A.drawAvatar(ctx,A.S.look,P.face,0,false);ctx.restore();
        // status
        ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(8,8,W-16,26,13);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='left';
        ctx.fillText(`Lv ${P.lv}  HP ${P.hp}/${P.max}  SP ${P.sp}/${P.maxsp}  Potions ${P.pots}  Gold ${P.gold}`,18,26);
        if(msgT>0){ctx.globalAlpha=Math.min(1,msgT);ctx.fillStyle='#0e2f3add';ctx.beginPath();ctx.roundRect(16,vh-60,W-32,40,12);ctx.fill();ctx.fillStyle='#ffe48a';ctx.textAlign='center';ctx.font='800 13px Nunito,sans-serif';ctx.fillText(msg,W/2,vh-35);ctx.globalAlpha=1}
        if(!king&&P.y<=3){ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(16,40,W-32,24,12);ctx.fill();ctx.fillStyle='#ffc93c';ctx.textAlign='center';ctx.font='800 12px Nunito,sans-serif';ctx.fillText('The Crab King is just ahead. Level '+Math.max(5,P.lv)+'+ is a good idea!',W/2,56)}
      }
    };
    function drawBattle(ctx,vh,t){
      const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#ffb07a');g.addColorStop(.45,'#ffe2b0');g.addColorStop(.46,'#79b85a');g.addColorStop(1,'#5aa65a');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
      const sh=bt.shake>0?Math.sin(t*80)*4:0;
      ctx.fillStyle='#4f9a4588';ctx.beginPath();ctx.ellipse(W*.68,vh*.36,70,16,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(W*.3,vh*.62,70,16,0,0,7);ctx.fill();
      if(!(bt.phase==='won'&&bt.t>.6))drawFoe(ctx,bt.id,W*.68,vh*.36-28,bt.f.boss?1.7:1.3,t,bt.hurt>0);
      ctx.save();ctx.translate(W*.3+sh,vh*.62);ctx.scale(1.8,1.8);if(bt.meHurt>0)ctx.globalAlpha=.5+.5*Math.sin(t*40);A.drawAvatar(ctx,A.S.look,1,0,false);ctx.restore();
      const bar=(x,y,w,name,hp,max,col,extra)=>{ctx.fillStyle='#fff8ecee';ctx.beginPath();ctx.roundRect(x,y,w,extra?52:40,10);ctx.fill();ctx.fillStyle='#0e2f3a';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(name,x+10,y+16);
        ctx.fillStyle='#0003';ctx.fillRect(x+10,y+22,w-20,8);const r=Math.max(0,hp)/max;ctx.fillStyle=r>.5?'#5aa65a':r>.2?'#f2a541':'#c8553d';ctx.fillRect(x+10,y+22,(w-20)*r,8);ctx.textAlign='right';ctx.fillStyle='#0e2f3a';ctx.font='800 10px Nunito,sans-serif';ctx.fillText(Math.max(0,hp)+' / '+max,x+w-10,y+16);
        if(extra){ctx.textAlign='left';ctx.fillText(extra,x+10,y+44)}};
      bar(12,48,W*.48,bt.f.name+(bt.f.boss?' 👑':''),bt.hp,bt.max);
      bar(W*.48,vh*.62-70,W*.5,'You · Lv '+P.lv,P.hp,P.max,null,'SP '+P.sp+'/'+P.maxsp+'   XP '+P.xp+'/'+need());
      // log and menu
      const my=vh*.7;ctx.fillStyle='#0e2f3aee';ctx.beginPath();ctx.roundRect(10,my,W-20,vh-my-10,14);ctx.fill();
      ctx.fillStyle='#fff';ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='left';
      const words=bt.log.split(' ');let line='',ly=my+24;for(const w of words){if(ctx.measureText(line+w).width>W-44){ctx.fillText(line,22,ly);line='';ly+=18}line+=w+' '}ctx.fillText(line,22,ly);
      if(bt.phase==='menu'){const M=MENU(),rowH=Math.min(30,(vh-ly-24)/M.length);M.forEach(([n,d,off],i)=>{const y=ly+14+i*rowH;if(i===bt.cur){ctx.fillStyle='#ffc93c33';ctx.beginPath();ctx.roundRect(18,y-4,W-36,rowH-4,8);ctx.fill()}
        ctx.fillStyle=off?'#ffffff55':i===bt.cur?'#ffc93c':'#fff';ctx.font='400 16px "Lilita One",sans-serif';ctx.fillText((i===bt.cur?'▶ ':'   ')+n,26,y+rowH/2+2);ctx.font='700 11px Nunito,sans-serif';ctx.fillStyle=off?'#ffffff44':'#d9f4f2';ctx.fillText(d,130,y+rowH/2+1)})}
      else{ctx.fillStyle='#ffffff88';ctx.font='700 11px Nunito,sans-serif';ctx.textAlign='right';ctx.fillText('OK to continue',W-24,vh-22)}}
  }
});
})();
