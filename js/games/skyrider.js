// Skyrider Quest: ride Ember the little dragon across the five lands of Brightvale. A storm scattered the Queen's
// crown jewels; find one in each land. Steer through rock gates, breathe fire on brambles and storm crows,
// collect gems, and reach the castle with hearts to spare. An original game.
(()=>{
const A=Arcade,W=A.W;
const LANDS=[
  {name:'Sunny Meadows',sky:['#7cc8ee','#d9f3ff'],far:'#9fd39a',near:'#6fb35f',ground:'#5c9e4a',edge:'#4a843b',pil:'rock',pc:['#9aa0ad','#767c8a','#b9bfcc'],jewel:['Ruby','#e0344c']},
  {name:'Whispering Woods',sky:['#8cc9b4','#e6f4dc'],far:'#4f8a5a',near:'#36694a',ground:'#4d7a3a',edge:'#3c6230',pil:'tree',pc:['#7a5532','#5c3f24','#58a04e'],jewel:['Emerald','#1fb36a']},
  {name:'Frostpeak Mountains',sky:['#9cc2ea','#f2f8ff'],far:'#dbe8f6',near:'#bcd3ea',ground:'#eef5fc',edge:'#c4d6e8',pil:'ice',pc:['#a9d7f2','#7ab6dc','#e4f6ff'],jewel:['Sapphire','#2f62e0']},
  {name:'Sunset Sea',sky:['#f39a6b','#ffe0a6'],far:'#c9786a',near:'#a55f55',ground:'#2f86b8',edge:'#226a95',pil:'stack',pc:['#a8775a','#80573f','#c99a78'],jewel:['Topaz','#ffb21f']},
  {name:'Castle Brightvale',sky:['#5d4c9c','#f3a9c4'],far:'#6b5aa6',near:'#4d3f80',ground:'#6c6a8a',edge:'#55536f',pil:'tower',pc:['#c4bdd6','#9a92b3','#e3def0'],jewel:['Amethyst','#9a4fe0']}];
const JOURNEYS=[['Full journey (5 lands)',5],['Short journey (3 lands)',3]];
const PACES=[['Gentle',112,150],['Brave',148,128]]; // [label, scroll speed, gap size]
const LAND_LEN=2300;
const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mix=(a,b,t)=>{const x=hex(a),y=hex(b);return'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')+')'};

function drawDragon(c,x,y,t,look,flap,fire){
  c.save();c.translate(x,y);
  const w=Math.sin(t*(flap?13:8));
  // tail
  c.fillStyle='#2f9c8f';c.beginPath();c.moveTo(-14,2);c.quadraticCurveTo(-34,4+w*3,-42,-6+w*4);c.quadraticCurveTo(-30,10,-12,10);c.fill();
  c.fillStyle='#ffb347';c.beginPath();c.moveTo(-42,-6+w*4);c.lineTo(-50,-12+w*4);c.lineTo(-47,-1+w*4);c.closePath();c.fill();
  // back wing
  c.fillStyle='#24786e';c.beginPath();c.moveTo(-6,-6);c.lineTo(-20,-22-w*10);c.lineTo(4,-12);c.closePath();c.fill();
  // body
  const g=c.createLinearGradient(0,-14,0,14);g.addColorStop(0,'#4cc7b8');g.addColorStop(1,'#2f9c8f');
  c.fillStyle=g;c.beginPath();c.ellipse(0,2,20,13,0,0,7);c.fill();
  c.fillStyle='#c9f4dd';c.beginPath();c.ellipse(3,8,13,6,0,0,7);c.fill();
  // spines
  c.fillStyle='#ffb347';for(const sx of[-12,-5,2]){c.beginPath();c.moveTo(sx-3,-9);c.lineTo(sx,-15);c.lineTo(sx+3,-9);c.fill()}
  // legs
  c.fillStyle='#2a8a7f';c.beginPath();c.ellipse(-6,13,4,3,0,0,7);c.ellipse(8,13,4,3,0,0,7);c.fill();
  // neck and head
  c.fillStyle='#43bcad';c.beginPath();c.ellipse(16,-6,8,10,.5,0,7);c.fill();
  c.beginPath();c.ellipse(25,-12,11,9,0,0,7);c.fill();
  c.beginPath();c.ellipse(33,-9,7,5.5,0,0,7);c.fill();
  c.fillStyle='#1f6f66';c.beginPath();c.arc(37,-11,1.3,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(25,-15,3.6,0,7);c.fill();c.fillStyle='#16313a';c.beginPath();c.arc(26.2,-15,2,0,7);c.fill();
  c.fillStyle='#fff4d6';c.beginPath();c.moveTo(18,-19);c.lineTo(15,-27);c.lineTo(21,-20);c.moveTo(23,-20);c.lineTo(22,-29);c.lineTo(27,-21);c.fill();
  if(fire>0){c.fillStyle='#ffb347';c.globalAlpha=fire;c.beginPath();c.arc(42,-9,5,0,7);c.fill();c.globalAlpha=1}
  // rider
  if(look){c.save();c.translate(-1,-6);c.scale(.62,.62);A.drawAvatar(c,look,1,0,false);c.restore()}
  // front wing
  c.fillStyle='#5fd8c8';c.beginPath();c.moveTo(-4,-4);c.quadraticCurveTo(-14,-26-w*14,-30,-30-w*16);c.quadraticCurveTo(-18,-14-w*6,-20,-6);c.quadraticCurveTo(-10,-8,-4,-4);c.fill();
  c.strokeStyle='#2f9c8f';c.lineWidth=1.5;c.beginPath();c.moveTo(-4,-4);c.lineTo(-30,-30-w*16);c.stroke();
  c.restore()}
function drawGem(c,x,y,r,col,t){c.save();c.translate(x,y);c.rotate(Math.sin(t*3+x*.05)*.15);
  c.fillStyle=col;c.beginPath();c.moveTo(0,-r);c.lineTo(r*.85,-r*.2);c.lineTo(0,r);c.lineTo(-r*.85,-r*.2);c.closePath();c.fill();
  c.fillStyle='#ffffff99';c.beginPath();c.moveTo(0,-r);c.lineTo(r*.35,-r*.2);c.lineTo(0,r*.2);c.lineTo(-r*.35,-r*.2);c.closePath();c.fill();c.restore()}

A.register({
  id:'skyrider',name:'Skyrider Quest',tag:'Fly a little dragon across five lands to find the Queen\'s lost crown jewels.',
  blurb:'A storm has scattered the Queen of Brightvale\'s five crown jewels across the kingdom. Climb onto Ember, the smallest dragon in the royal roost, and fly through meadows, woods, snowy peaks and the sunset sea to the castle. Steer through rock gates, breathe fire on thorny brambles and grumpy storm crows, and grab every gem you can.',
  how:['Fly up and down with the arrow keys or WASD; left and right to speed up or hang back','Breathe fire with Space (or the Fire button)','Fire clears thorny brambles and storm crows','One crown jewel hides in each land','Bumping into something costs a heart; you have three'],
  pad:['left','up','down','right','jump'],jumpLabel:'Fire',topdown:true,
  fmt:s=>s+' pts',
  opts:[{key:'srJourney',label:'Journey',items:JOURNEYS.map(j=>j[0])},{key:'srPace',label:'Flying speed',items:PACES.map(p=>p[0])},{key:'srView',label:'View',items:['2D (side)','3D (behind Ember)']}],
  thumb(c,w,h){const L=LANDS[0],g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,L.sky[0]);g.addColorStop(1,L.sky[1]);c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle=L.near;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,h-14-Math.sin(x*.06)*6);c.lineTo(w,h);c.fill();
    c.fillStyle=L.pc[0];c.fillRect(w-34,0,22,h*.28);c.fillRect(w-34,h*.72,22,h);c.fillStyle=L.pc[2];c.fillRect(w-36,h*.28-6,26,6);c.fillRect(w-36,h*.72,26,6);
    drawGem(c,w-23,h*.5,7,'#e0344c',0);
    c.save();c.translate(42,h*.52);c.scale(.75,.75);drawDragon(c,0,0,.3,A.S.look,true,1);c.restore();
    c.fillStyle='#ff8a1f';c.beginPath();c.arc(84,h*.45,7,0,7);c.fill();c.fillStyle='#ffe28a';c.beginPath();c.arc(85,h*.45,3.5,0,7);c.fill()},
  create(env){
    const vh=env.viewH,G=vh-38,st=env.stats;
    const lands=(JOURNEYS[A.opt('srJourney')]||JOURNEYS[0])[1],[,SPEED,GAP]=PACES[A.opt('srPace')]||PACES[0];
    const total=lands*LAND_LEN,v3=A.opt('srView')===1,AHEAD=v3?380:0;
    const dr={x:84,y:G*.45,vx:0,vy:0,r:15,inv:0,fire:0,cool:0};
    const steer=200*Math.min(1.25,st.speed||1);
    let d=0,pre=1.3,done=false,endT=-1,cleared=false,hearts=3+(st.hearts||0),gems=0,crows=0,brambles=0,jewels=0,t=0,shake=0;
    let lastGc=-1,obs=[],shots=[],parts=[],pops=[],nextSpawn=420,banner={txt:LANDS[0].name,t:2.4},jewelPlaced=new Array(lands).fill(false);
    const landAt=dd=>Math.min(lands-1,Math.floor(dd/LAND_LEN));
    const L=i=>LANDS[lands===5?i:[0,2,4][i]];
    function pop(x,y,txt,col='#ffe48a'){pops.push({x,y,txt,col,t:0})}
    function spawn(){
      const li=landAt(d+W+AHEAD),local=(d+W+AHEAD)-li*LAND_LEN,x=W+40+AHEAD;
      if(d+W+AHEAD>total-500)return;
      if(!jewelPlaced[li]&&local>LAND_LEN*.5){jewelPlaced[li]=true;obs.push({k:'jewel',x,y:A.rnd(80,G-80),li});nextSpawn=d+260;return}
      const lvl=li/(Math.max(1,lands-1)),r=Math.random();
      const gate=(bram)=>{const lo=70+GAP/2,hi=G-GAP/2-30,gc=lastGc<0?A.rnd(lo,hi):A.clamp(lastGc+A.rnd(-130,130),lo,hi);lastGc=gc;const top=gc-GAP/2,bot=gc+GAP/2;
        obs.push({k:'pil',x,w:44,top,bot,li});
        if(bram)obs.push({k:'bram',x:x+2,w:40,top,bot,burn:0});
        else for(let i=0;i<3;i++)obs.push({k:'gem',x:x+22+(i-1)*34,y:gc})};
      if(r<.22)gate(false);
      else if(r<.22+.14+lvl*.12)gate(true);
      else if(r<.6+lvl*.12){const n=Math.random()<.35+lvl*.3?2:1;for(let i=0;i<n;i++){const y=A.rnd(50,G-50);obs.push({k:'crow',x:x+i*70,y,y0:y,ph:Math.random()*6,amp:A.rnd(10,34)})}}
      else{const y0=A.rnd(70,G-70),up=Math.random()<.5?1:-1;for(let i=0;i<6;i++)obs.push({k:'gem',x:x+i*26,y:y0-up*Math.sin(i/5*Math.PI)*50})}
      nextSpawn=d+A.rnd(230,320)*(SPEED/120)}
    const rectHit=(x,y,r,rx,ry,rw,rh)=>{const cx=A.clamp(x,rx,rx+rw),cy=A.clamp(y,ry,ry+rh);return(cx-x)**2+(cy-y)**2<r*r};
    function hurt(){if(dr.inv>0||done)return;hearts--;dr.inv=1.7;shake=.35;A.sfx('hit');A.puff(parts,dr.x,dr.y,12,'#4cc7b8',200);
      pop(dr.x,dr.y-30,hearts>0?'Ouch!':'Oh no!','#ff8a8a');
      if(hearts<=0)end(false)}
    function end(ok){if(done)return;done=true;cleared=ok;endT=ok?1.6:1.1;
      if(ok){A.sfx('win');pop(W/2,G*.4,'Home to the castle!')}else A.sfx('lose')}
    function finish(){const bonus=cleared?hearts*5:0,score=gems+crows*3+brambles*2+jewels*10+bonus;
      env.finish({score,big:score+' pts',cleared,
        title:cleared?(jewels===lands?'All the crown jewels!':'You reached the castle!'):'Ember needs a rest',
        lines:[`Crown jewels ${jewels}/${lands}  ·  gems ${gems}`,`Storm crows ${crows}  ·  brambles burned ${brambles}`+(cleared?`  ·  hearts bonus ${bonus}`:'')],
        gold:Math.round(score*.5)+(cleared?15:0)+(cleared&&jewels===lands?10:0),delay:600})}
    // 3D view: the camera rides behind Ember looking ahead. Distance ahead = the side view's x; height = its y.
    function dragonBack(c,x,y,s,flap,fire){c.save();c.translate(x,y);c.scale(s,s);const w=Math.sin(t*(flap?13:8));
      c.fillStyle='#2f9c8f';c.beginPath();c.moveTo(-5,8);c.quadraticCurveTo(-2,30,8+w*4,40);c.quadraticCurveTo(4,26,6,8);c.fill();
      for(const sd of[-1,1]){c.fillStyle='#5fd8c8';c.beginPath();c.moveTo(sd*8,-4);c.quadraticCurveTo(sd*30,-26-w*16,sd*54,-14-w*20);c.quadraticCurveTo(sd*34,-2,sd*10,6);c.fill();c.strokeStyle='#2f9c8f';c.lineWidth=1.5;c.beginPath();c.moveTo(sd*8,-4);c.lineTo(sd*54,-14-w*20);c.stroke()}
      const g=c.createLinearGradient(0,-14,0,14);g.addColorStop(0,'#4cc7b8');g.addColorStop(1,'#2f9c8f');c.fillStyle=g;c.beginPath();c.ellipse(0,2,15,14,0,0,7);c.fill();
      c.fillStyle='#ffb347';for(const sy of[-8,-1,6]){c.beginPath();c.moveTo(-3,sy);c.lineTo(0,sy-6);c.lineTo(3,sy);c.fill()}
      c.fillStyle='#43bcad';c.beginPath();c.ellipse(0,-20,9,8,0,0,7);c.fill();c.fillStyle='#fff4d6';c.beginPath();c.moveTo(-6,-25);c.lineTo(-9,-34);c.lineTo(-2,-27);c.moveTo(6,-25);c.lineTo(9,-34);c.lineTo(2,-27);c.fill();
      if(fire>0){c.globalAlpha=fire;c.fillStyle='#ffb347';c.beginPath();c.arc(0,-30,6,0,7);c.fill();c.globalAlpha=1}
      c.save();c.translate(0,-2);c.scale(.62,.62);A.drawAvatar(c,env.look,1,0,false);c.restore();c.restore()}
    function draw3d(c,vh){
      const li=landAt(d),Lc=L(li),local=d-li*LAND_LEN,prev=li>0?L(li-1):Lc,f=Math.min(1,local/350),col=(k,i)=>i===undefined?mix(prev[k],Lc[k],f):mix(prev[k][i],Lc[k][i],f);
      const camX=dr.x-150,camY=dr.y-34,FOC=170,hz=vh*.42,FAR=AHEAD+W+60,HW=150;
      const P=(wx,wy,lat=0)=>{const z=wx-camX;if(z<12)return null;const k=FOC/z;return{x:W/2+lat*k,y:hz+(wy-camY)*k,k,z}};
      c.save();if(shake>0)c.translate(A.rnd(-3,3),A.rnd(-3,3));
      const g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,col('sky',0));g.addColorStop(1,col('sky',1));c.fillStyle=g;c.fillRect(-5,-5,W+10,hz+6);
      c.fillStyle='#fff3b8';c.globalAlpha=.85;c.beginPath();c.arc(W*.72,hz*.35,22,0,7);c.fill();c.globalAlpha=1;
      // far hills on the horizon
      for(const[amp,cl,sp]of[[34,col('far'),.05],[18,col('near'),.12]]){c.fillStyle=cl;c.beginPath();c.moveTo(-5,hz+1);for(let x=-5;x<=W+5;x+=6){const wx=x+d*sp;c.lineTo(x,hz-amp*(.6+.4*Math.sin(wx*.03)+.3*Math.sin(wx*.071)))}c.lineTo(W+5,hz+1);c.fill()}
      // ground plane with stripes rushing toward you
      const gy=P(camX+2000,G);c.fillStyle=col('ground');c.fillRect(-5,hz,W+10,vh-hz+5);
      c.fillStyle=col('edge');for(let i=0;i<28;i++){const wx=Math.floor((camX+20)/60)*60+i*60-(d%60);const a=P(wx,G),b=P(wx+30,G);if(!a||!b)continue;const hw1=HW*3*a.k,hw2=HW*3*b.k;c.globalAlpha=.35;c.beginPath();c.moveTo(W/2-hw1,a.y);c.lineTo(W/2+hw1,a.y);c.lineTo(W/2+hw2,b.y);c.lineTo(W/2-hw2,b.y);c.fill()}c.globalAlpha=1;
      // flight lane edges
      c.strokeStyle='#ffffff40';c.lineWidth=2;for(const sd of[-1,1]){const a=P(camX+30,G,sd*HW),b=P(camX+FAR,G,sd*HW);if(a&&b){c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}
      // castle far ahead near the end
      const cz=total-d+dr.x+W*.62;{const q=P(cz,G);if(q&&q.z<FAR+400){c.save();c.translate(q.x,q.y);c.scale(q.k*2.2,q.k*2.2);c.fillStyle='#d9d2e8';c.fillRect(-60,-110,120,110);for(const tx of[-70,50]){c.fillRect(tx,-150,20,150);c.fillStyle='#8a5bc0';c.beginPath();c.moveTo(tx-4,-150);c.lineTo(tx+10,-180);c.lineTo(tx+24,-150);c.fill();c.fillStyle='#d9d2e8'}c.fillStyle='#4d3f80';c.beginPath();c.roundRect(-16,-46,32,46,[16,16,0,0]);c.fill();c.restore()}}
      // everything in the world, far to near
      const items=[];for(const o of obs)items.push({z:o.x+(o.w||0)/2,o});for(const s2 of shots)items.push({z:s2.x,s:s2});items.push({z:dr.x,me:1});
      items.sort((a,b)=>b.z-a.z);
      for(const it of items){
        if(it.me){if(!(dr.inv>0&&Math.floor(t*12)%2)){const q=P(dr.x,dr.y);if(q){c.fillStyle='#0003';const sh=P(dr.x,G);if(sh){c.beginPath();c.ellipse(sh.x,sh.y,26*sh.k,7*sh.k,0,0,7);c.fill()}dragonBack(c,q.x,q.y,q.k*.95,dr.vy<-20||pre<=0,dr.fire)}}continue}
        if(it.s){const q=P(it.s.x,it.s.y);if(q){c.fillStyle='#ff6a1f';c.beginPath();c.arc(q.x,q.y,9*q.k,0,7);c.fill();c.fillStyle='#ffd27a';c.beginPath();c.arc(q.x,q.y,4.5*q.k,0,7);c.fill()}continue}
        const o=it.o,fade=Math.max(0,Math.min(1,(FAR-(o.x-camX))/180));c.globalAlpha=fade;
        if(o.k==='pil'){const P2=L(o.li),pc=P2.pc,a=P(o.x,0);if(a){const k=a.k,x0=W/2-HW*k,x1=W/2+HW*k,yt=hz+(o.top-camY)*k,yb=hz+(o.bot-camY)*k,yg=hz+(G-camY)*k,ytop=hz+(-400-camY)*k;
            const b=P(o.x+o.w,0),k2=b?b.k:k;
            // side faces for depth
            c.fillStyle=pc[1];for(const sd of[-1,1]){const xa=W/2+sd*HW*k,xb=W/2+sd*HW*k2;c.beginPath();c.moveTo(xa,ytop);c.lineTo(xb,hz+(-400-camY)*k2);c.lineTo(xb,hz+(o.top-camY)*k2);c.lineTo(xa,yt);c.fill();c.beginPath();c.moveTo(xa,yb);c.lineTo(xb,hz+(o.bot-camY)*k2);c.lineTo(xb,hz+(G-camY)*k2);c.lineTo(xa,yg);c.fill()}
            c.fillStyle=pc[0];c.fillRect(x0,ytop,x1-x0,yt-ytop);c.fillRect(x0,yb,x1-x0,yg-yb);
            c.fillStyle=pc[2];c.fillRect(x0-4*k,yt-8*k,x1-x0+8*k,8*k);c.fillRect(x0-4*k,yb,x1-x0+8*k,8*k);
            c.strokeStyle='#00000022';c.lineWidth=Math.max(1,2*k);for(let y=yt-30*k;y>ytop;y-=30*k){c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()}for(let y=yb+30*k;y<yg;y+=30*k){c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()}}}
        else if(o.k==='bram'){const a=P(o.x,0);if(a){const k=a.k,x0=W/2-HW*k,x1=W/2+HW*k,yt=hz+(o.top-camY)*k,yb=hz+(o.bot-camY)*k;c.globalAlpha*=o.burn>0?o.burn/.45:1;
            c.fillStyle=o.burn>0?'#ff8a1f':'#4f6b2acc';c.fillRect(x0,yt,x1-x0,yb-yt);c.strokeStyle=o.burn>0?'#ffd27a':'#7a3f2a';c.lineWidth=Math.max(1,3*k);
            for(let i=0;i<7;i++){const xx=x0+(x1-x0)*i/6;c.beginPath();c.moveTo(xx,yt);c.quadraticCurveTo(xx+12*k,(yt+yb)/2,xx,yb);c.stroke()}}}
        else if(o.k==='gem'){const q=P(o.x,o.y);if(q)drawGem(c,q.x,q.y,8*q.k,'#3fd4ff',t)}
        else if(o.k==='jewel'){const q=P(o.x,o.y);if(q){const J=L(o.li).jewel,gl=c.createRadialGradient(q.x,q.y,2,q.x,q.y,34*q.k);gl.addColorStop(0,J[1]+'aa');gl.addColorStop(1,J[1]+'00');c.fillStyle=gl;c.beginPath();c.arc(q.x,q.y,34*q.k,0,7);c.fill();drawGem(c,q.x,q.y,15*q.k,J[1],t)}}
        else if(o.k==='crow'){const q=P(o.x,o.y,Math.sin(o.ph)*20);if(q){const fl=Math.sin(t*14+o.ph);c.save();c.translate(q.x,q.y);c.scale(q.k,q.k);
            c.fillStyle='#4a3d66';for(const sd of[-1,1]){c.beginPath();c.moveTo(sd*6,-2);c.lineTo(sd*24,-10-fl*8);c.lineTo(sd*20,4);c.fill()}
            c.fillStyle='#3a2f52';c.beginPath();c.arc(0,0,11,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-4,-3,3,0,7);c.arc(4,-3,3,0,7);c.fill();c.fillStyle='#e0344c';c.beginPath();c.arc(-4,-3,1.5,0,7);c.arc(4,-3,1.5,0,7);c.fill();
            c.fillStyle='#ffb347';c.beginPath();c.moveTo(-3,2);c.lineTo(0,8);c.lineTo(3,2);c.fill();c.restore()}}
        c.globalAlpha=1}
      // sparks and pops, placed in the 3D world
      for(const p of parts){const q=P(p.x,p.y);if(!q)continue;c.globalAlpha=Math.max(0,Math.min(1,p.life/(p.max||.5)));c.fillStyle=p.c||p.col||'#fff';c.beginPath();c.arc(q.x,q.y,Math.max(1,(p.r||3)*q.k),0,7);c.fill()}c.globalAlpha=1;
      c.textAlign='center';c.font='400 20px "Lilita One",sans-serif';
      for(const p of pops){const q=P(p.x,p.y)||{x:W/2,y:vh*.4};c.globalAlpha=Math.max(0,1-p.t);c.lineWidth=5;c.strokeStyle='#0e2f3a';c.strokeText(p.txt,q.x,q.y-p.t*30);c.fillStyle=p.col;c.fillText(p.txt,q.x,q.y-p.t*30)}c.globalAlpha=1;
      // height meter on the side, so you know where the gap is
      c.fillStyle='#0e2f3a55';c.beginPath();c.roundRect(W-18,40,8,vh-100,4);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.arc(W-14,40+(dr.y/G)*(vh-100),6,0,7);c.fill();
      const pw=W-40;c.fillStyle='#0e2f3a66';c.beginPath();c.roundRect(20,10,pw,8,4);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.roundRect(20,10,Math.max(8,pw*Math.min(1,d/total)),8,4);c.fill();
      for(let i=1;i<lands;i++){c.fillStyle='#ffffffaa';c.fillRect(20+pw*i/lands-1,8,2,12)}
      c.restore();
      const big=(txt,s,y)=>{c.font=`400 ${s}px "Lilita One",sans-serif`;c.lineWidth=6;c.strokeStyle='#0e2f3a';c.strokeText(txt,W/2,y);c.fillStyle='#ffc93c';c.fillText(txt,W/2,y)};
      if(pre>0)big(pre>.45?'Ready...':'Fly!',44,vh*.4);
      else if(banner.t>0&&!done){c.globalAlpha=Math.min(1,banner.t);big(banner.txt,28,56);c.globalAlpha=1}}
    return{
      update(dt){t+=dt;parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.1);if(banner.t>0)banner.t-=dt;if(shake>0)shake-=dt;
        if(pre>0){pre-=dt;env.pressed();if(pre<=0)A.sfx('go');return}
        if(done){env.pressed();if((endT-=dt)<=0&&endT>-1){endT=-9;finish()}if(cleared){dr.x+=120*dt;dr.y+=(G*.45-dr.y)*dt*2}return}
        const k=env.keys;
        const ty=(k.down?1:0)-(k.up?1:0),tx=(k.right?1:0)-(k.left?1:0);
        dr.vy+=(ty*steer-dr.vy)*Math.min(1,dt*9);dr.vx+=(tx*150-dr.vx)*Math.min(1,dt*9);
        dr.y=A.clamp(dr.y+dr.vy*dt,22,G-18);dr.x=A.clamp(dr.x+dr.vx*dt,34,210);
        dr.inv=Math.max(0,dr.inv-dt);dr.cool-=dt;dr.fire=Math.max(0,dr.fire-dt*4);
        if(env.pressed()&&dr.cool<=0&&shots.length<3){shots.push({x:dr.x+40,y:dr.y-9,t:0});dr.cool=.28;dr.fire=1;A.sfx('zap')}
        const before=landAt(d);d+=SPEED*dt;const now=landAt(d);
        if(now!==before){banner={txt:L(now).name,t:2.4};A.sfx('level')}
        if(d>=nextSpawn)spawn();
        const mv=SPEED*dt;
        for(const o of obs){o.x-=mv;if(o.k==='crow'){o.x-=55*dt;o.ph+=dt*3;o.y=o.y0+Math.sin(o.ph)*o.amp}if(o.burn>0)o.burn-=dt}
        for(const s of shots){s.x+=(SPEED+320)*dt;s.t+=dt;if(Math.random()<.5)parts.push({x:s.x-6,y:s.y+A.rnd(-3,3),vx:-40,vy:A.rnd(-20,20),life:.3,max:.3,c:'#ffb347',r:3})}
        for(const s of shots){if(s.dead)continue;
          for(const o of obs){if(o.dead)continue;
            if(o.k==='crow'&&(o.x-s.x)**2+(o.y-s.y)**2<20*20){o.dead=s.dead=true;crows++;A.puff(parts,o.x,o.y,10,'#5a4a7a',180);A.sfx('stomp');pop(o.x,o.y-16,'+3');break}
            if(o.k==='bram'&&!o.burn&&s.x>o.x-6&&s.x<o.x+o.w&&s.y>o.top&&s.y<o.bot){o.burn=.45;s.dead=true;brambles++;A.puff(parts,o.x+o.w/2,(o.top+o.bot)/2,14,'#ff8a1f',200);A.sfx('boom');pop(o.x+20,o.top+20,'+2');break}}}
        shots=shots.filter(s=>!s.dead&&s.x<W+30);
        for(const o of obs){if(o.dead)continue;
          if(o.k==='gem'&&(o.x-dr.x)**2+(o.y-dr.y)**2<24*24){o.dead=true;gems++;A.sfx('coin')}
          else if(o.k==='jewel'&&(o.x-dr.x)**2+(o.y-dr.y)**2<30*30){o.dead=true;jewels++;A.sfx('rare');const J=L(o.li).jewel;A.puff(parts,o.x,o.y,18,J[1],220);pop(o.x,o.y-26,`${J[0]} found! (${jewels}/${lands})`,'#fff3b0')}
          else if(o.k==='crow'&&(o.x-dr.x)**2+(o.y-dr.y)**2<(dr.r+11)**2)hurt();
          else if(o.k==='pil'&&(rectHit(dr.x,dr.y,dr.r,o.x,-50,o.w,o.top+50)||rectHit(dr.x,dr.y,dr.r,o.x,o.bot,o.w,G-o.bot+50)))hurt();
          else if(o.k==='bram'&&!o.burn&&rectHit(dr.x,dr.y,dr.r,o.x,o.top,o.w,o.bot-o.top))hurt()}
        obs=obs.filter(o=>!o.dead&&!(o.k==='bram'&&o.burn<0)&&o.x>-80);
        if(d>=total)end(true)},
      canMath(){return !done&&!obs.some(o=>o.k!=='gem'&&o.k!=='jewel'&&o.x>dr.x-40&&o.x<dr.x+190)},
      hud(){return[['hearts',String(Math.max(0,hearts))],['gems',String(gems)],['jewels',`${jewels}/${lands}`]]},
      get dbg(){return{dr,obs,shots,get d(){return d},total,get hearts(){return hearts},get jewels(){return jewels},get gems(){return gems},get done(){return done},get cleared(){return cleared},lands,speed:SPEED,gap:GAP,G}},
      draw(c,vh){if(v3){draw3d(c,vh);return}
        const li=landAt(d),Lc=L(li),local=d-li*LAND_LEN,prev=li>0?L(li-1):Lc,f=Math.min(1,local/350),col=(k,i)=>i===undefined?mix(prev[k],Lc[k],f):mix(prev[k][i],Lc[k][i],f);
        c.save();if(shake>0)c.translate(A.rnd(-3,3),A.rnd(-3,3));
        const g=c.createLinearGradient(0,0,0,G);g.addColorStop(0,col('sky',0));g.addColorStop(1,col('sky',1));c.fillStyle=g;c.fillRect(-5,-5,W+10,vh+10);
        // sun or moon
        c.fillStyle=li===lands-1&&lands>1?'#fff6dc':'#fff3b8';c.globalAlpha=.85;c.beginPath();c.arc(290,70,26,0,7);c.fill();c.globalAlpha=1;
        // clouds
        c.fillStyle='#ffffffb0';for(let i=0;i<5;i++){const cx=((i*157-d*.15)%(W+160)+W+160)%(W+160)-80,cy=40+(i*53)%(G*.4);for(const[dx,dy,r]of[[0,0,16],[16,-6,20],[34,0,15]]){c.beginPath();c.arc(cx+dx,cy+dy,r,0,7);c.fill()}}
        // hills
        const hills=(off,amp,base,colr,sp)=>{c.fillStyle=colr;c.beginPath();c.moveTo(-5,G+2);for(let x=-5;x<=W+5;x+=6){const wx=x+d*sp;c.lineTo(x,base-amp*(.6*Math.sin(wx*.011+off)+.4*Math.sin(wx*.027+off*2)))}c.lineTo(W+5,G+2);c.fill()};
        hills(1,46,G-60,col('far'),.25);hills(4,30,G-22,col('near'),.5);
        // ground
        c.fillStyle=col('ground');c.fillRect(-5,G,W+10,vh-G+5);c.fillStyle=col('edge');c.fillRect(-5,G,W+10,4);
        if(Lc.pil==='stack'){c.strokeStyle='#ffffff70';c.lineWidth=2;for(let i=0;i<8;i++){const x=((i*60-d*1.1)%(W+60)+W+60)%(W+60)-30;c.beginPath();c.arc(x,G+14+(i%2)*10,8,Math.PI*1.1,Math.PI*1.9);c.stroke()}}
        else{c.fillStyle='#00000018';for(let i=0;i<10;i++){const x=((i*44-d)%(W+44)+W+44)%(W+44)-22;c.fillRect(x,G+10+(i%3)*8,14,3)}}
        // castle at the end of the journey
        const cx=W*.62+(total-d);if(cx<W+120){c.save();c.translate(cx,G);c.fillStyle='#d9d2e8';c.fillRect(-60,-110,120,110);
          for(const tx of[-70,50]){c.fillRect(tx,-150,20,150);c.fillStyle='#8a5bc0';c.beginPath();c.moveTo(tx-4,-150);c.lineTo(tx+10,-180);c.lineTo(tx+24,-150);c.fill();c.fillStyle='#d9d2e8'}
          for(let i=0;i<6;i++)c.fillRect(-60+i*22,-122,12,12);c.fillStyle='#4d3f80';c.beginPath();c.roundRect(-16,-46,32,46,[16,16,0,0]);c.fill();
          c.fillStyle='#ffc93c';c.beginPath();c.moveTo(-60,-110);c.lineTo(-60,-140);c.lineTo(-40,-133);c.lineTo(-60,-126);c.fill();c.restore()}
        // gates and brambles
        for(const o of obs){if(o.k!=='pil')continue;const P=L(o.li),pc=P.pc;
          const col1=(y0,y1,cap)=>{c.fillStyle=pc[0];c.fillRect(o.x,y0,o.w,y1-y0);c.fillStyle=pc[1];c.fillRect(o.x+o.w-9,y0,9,y1-y0);
            if(P.pil==='tree'){c.fillStyle=pc[2];c.beginPath();c.ellipse(o.x+o.w/2,cap,o.w*.85,16,0,0,7);c.fill();c.fillStyle='#ffffff30';c.beginPath();c.ellipse(o.x+o.w/2-8,cap-4,12,6,0,0,7);c.fill()}
            else if(P.pil==='ice'){c.fillStyle=pc[2];c.fillRect(o.x-3,cap-5,o.w+6,10);c.fillStyle=pc[0];const dn=cap<y1?1:-1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(o.x+i*11,cap+5*dn);c.lineTo(o.x+i*11+5.5,cap+(16+(i%2)*6)*dn);c.lineTo(o.x+i*11+11,cap+5*dn);c.fill()}}
            else if(P.pil==='tower'){c.fillStyle=pc[2];c.fillRect(o.x-4,cap-6,o.w+8,12);for(let i=0;i<4;i++)c.fillRect(o.x-4+i*14,cap+(cap<y1?-14:6),8,8);c.fillStyle='#4d3f80';c.fillRect(o.x+16,(y0+y1)/2-10,10,16)}
            else{c.fillStyle=pc[2];c.beginPath();c.roundRect(o.x-4,cap-7,o.w+8,14,6);c.fill()}};
          col1(-10,o.top,o.top-4);col1(o.bot,G+4,o.bot+4)}
        for(const o of obs){if(o.k!=='bram')continue;const a=o.burn>0?o.burn/.45:1;c.save();c.globalAlpha=a;
          c.fillStyle=o.burn>0?'#ff8a1f':'#4f6b2a';c.fillRect(o.x+4,o.top,o.w-8,o.bot-o.top);
          c.strokeStyle=o.burn>0?'#ffd27a':'#7a3f2a';c.lineWidth=3;for(let y=o.top+8;y<o.bot;y+=16){c.beginPath();c.moveTo(o.x+2,y);c.quadraticCurveTo(o.x+o.w/2,y+12,o.x+o.w-2,y);c.stroke();
            c.fillStyle='#e8e0c0';for(const tx of[8,20,32]){c.beginPath();c.moveTo(o.x+tx,y+3);c.lineTo(o.x+tx+3,y-4);c.lineTo(o.x+tx+6,y+3);c.fill()}}
          c.restore()}
        // gems, jewels, crows
        for(const o of obs){
          if(o.k==='gem')drawGem(c,o.x,o.y,8,'#3fd4ff',t);
          else if(o.k==='jewel'){const J=L(o.li).jewel,gl=c.createRadialGradient(o.x,o.y,2,o.x,o.y,34);gl.addColorStop(0,J[1]+'aa');gl.addColorStop(1,J[1]+'00');c.fillStyle=gl;c.beginPath();c.arc(o.x,o.y,34,0,7);c.fill();
            drawGem(c,o.x,o.y+Math.sin(t*3)*4,15,J[1],t);c.fillStyle='#fff';for(let i=0;i<3;i++){const a=t*2+i*2.1;c.fillRect(o.x+Math.cos(a)*22-1.5,o.y+Math.sin(a)*22-1.5,3,3)}}
          else if(o.k==='crow'){const fl=Math.sin(t*14+o.ph)*7;c.save();c.translate(o.x,o.y);
            c.fillStyle='#4a3d66';c.beginPath();c.moveTo(0,-2);c.lineTo(10,-12-fl);c.lineTo(14,-2);c.fill();
            c.fillStyle='#3a2f52';c.beginPath();c.ellipse(0,0,13,9,0,0,7);c.fill();c.beginPath();c.arc(-10,-4,7,0,7);c.fill();
            c.fillStyle='#ffb347';c.beginPath();c.moveTo(-16,-5);c.lineTo(-23,-2);c.lineTo(-16,-1);c.fill();
            c.fillStyle='#fff';c.beginPath();c.arc(-11,-6,2.6,0,7);c.fill();c.fillStyle='#e0344c';c.beginPath();c.arc(-11.5,-6,1.3,0,7);c.fill();
            c.strokeStyle='#1d1830';c.lineWidth=1.6;c.beginPath();c.moveTo(-15,-10);c.lineTo(-8,-8);c.stroke();
            c.fillStyle='#5a4c7c';c.beginPath();c.moveTo(2,-2);c.lineTo(-4,-14+fl);c.lineTo(8,-4);c.fill();c.restore()}}
        // fire
        for(const s of shots){c.fillStyle='#ff6a1f';c.beginPath();c.arc(s.x,s.y,8,0,7);c.fill();c.fillStyle='#ffd27a';c.beginPath();c.arc(s.x+1,s.y,4,0,7);c.fill()}
        // the dragon
        if(!(dr.inv>0&&Math.floor(t*12)%2))drawDragon(c,dr.x,dr.y,t,env.look,dr.vy<-20||pre<=0,dr.fire);
        A.drawParts(c,parts);
        c.textAlign='center';c.font='400 20px "Lilita One",sans-serif';
        for(const p of pops){c.globalAlpha=Math.max(0,1-p.t);c.lineWidth=5;c.strokeStyle='#0e2f3a';c.strokeText(p.txt,p.x,p.y-p.t*30);c.fillStyle=p.col;c.fillText(p.txt,p.x,p.y-p.t*30)}c.globalAlpha=1;
        // progress bar
        const pw=W-40;c.fillStyle='#0e2f3a66';c.beginPath();c.roundRect(20,10,pw,8,4);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.roundRect(20,10,Math.max(8,pw*Math.min(1,d/total)),8,4);c.fill();
        for(let i=1;i<lands;i++){c.fillStyle='#ffffffaa';c.fillRect(20+pw*i/lands-1,8,2,12)}
        c.restore();
        const big=(txt,s,y)=>{c.font=`400 ${s}px "Lilita One",sans-serif`;c.lineWidth=6;c.strokeStyle='#0e2f3a';c.strokeText(txt,W/2,y);c.fillStyle='#ffc93c';c.fillText(txt,W/2,y)};
        if(pre>0)big(pre>.45?'Ready...':'Fly!',44,vh*.4);
        else if(banner.t>0&&!done){c.globalAlpha=Math.min(1,banner.t);big(banner.txt,28,56);c.globalAlpha=1}
      }
    };
  }
});
})();
