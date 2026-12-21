// Laser Tag: a dark neon arena. You and CPUs tag each other with laser beams that bounce off mirrors.
// A tagged player's vest blinks off for a few seconds, then they're back in. Team 3 vs 3 or free-for-all.
// Fire auto-aims at the closest rival you can see; Dodge is a quick dash. Power-ups: rapid fire, triple beam, shield.
(()=>{
const A=Arcade,W=A.W;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.82,think:.6,err:.16},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.88,think:.5,err:.12},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.94,think:.42,err:.09}];
const MATES=[{name:'Kai',look:{body:'#f2c14e',hat:'cap'},pace:.9,think:.5,err:.12},{name:'Bo',look:{body:'#c46a8a',hat:'beanie'},pace:.86,think:.55,err:.14}];
const TEAMC=['#3fd8ff','#ff4a6a'],FFAC=['#3fd8ff','#ff4a6a','#9bff5a','#ffd34a','#c58bff','#ff9a3c'];
// arenas in 0..1 units: walls [x,y,w,h], mirrors [x1,y1,x2,y2]
const ARENAS=[
 {name:'Neon Hall',walls:[[.2,.2,.18,.05],[.62,.2,.18,.05],[.2,.75,.18,.05],[.62,.75,.18,.05],[.45,.44,.1,.12]],mirrors:[[.08,.45,.18,.55],[.92,.45,.82,.55],[.35,.62,.42,.68],[.65,.32,.58,.38]]},
 {name:'Mirror Maze',walls:[[.15,.3,.05,.15],[.8,.3,.05,.15],[.15,.58,.05,.15],[.8,.58,.05,.15],[.4,.15,.2,.04],[.4,.81,.2,.04]],mirrors:[[.3,.4,.4,.5],[.7,.5,.6,.6],[.3,.6,.4,.5],[.7,.4,.6,.5],[.47,.3,.53,.3],[.47,.7,.53,.7]]},
 {name:'Space Station',walls:[[.1,.47,.25,.06],[.65,.47,.25,.06],[.47,.12,.06,.2],[.47,.68,.06,.2]],mirrors:[[.2,.2,.3,.3],[.8,.2,.7,.3],[.2,.8,.3,.7],[.8,.8,.7,.7]]}];
const PU={rapid:{name:'Rapid fire',col:'#ffd34a'},triple:{name:'Triple beam',col:'#ff6ad5'},shield:{name:'Shield',col:'#7fd3ff'}};
A.register({
  id:'lasertag',name:'Laser Tag',tag:'Tag CPUs with laser beams that bounce off mirrors!',
  blurb:'Run around a glowing neon arena and tag the other team with your laser. Beams bounce off the mirrors, so you can tag someone around a corner. When you get tagged, your vest blinks off for a few seconds, then you are back in. Grab power-ups for rapid fire, a triple beam or a shield.',
  how:['Move with the arrow keys or WASD','Fire with Space or M. It aims at the closest rival you can see','Dodge (or X) is a quick dash','Lasers bounce off the shiny mirrors','Tagged players blink out for 3 seconds','Most tags when the time runs out wins'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Fire',petLabel:'Dodge',topdown:true,online:true,netOpts:['tagMode','tagFog','tagArena','tagTime'],fmt:s=>s+(s===1?' tag':' tags'),
  opts:[{key:'tagMode',label:'Which game?',items:['Teams 3 vs 3','Free-for-all']},{key:'tagArena',label:'Arena',items:ARENAS.map(a=>a.name)},{key:'tagTime',label:'Time',items:['90 seconds','60 seconds','2 minutes']},{key:'tagFog',label:'Fog of war',items:['On','Off']}],
  thumb(c,w,h){c.fillStyle='#0b0f24';c.fillRect(0,0,w,h);c.strokeStyle='#3fd8ff55';c.lineWidth=1;for(let x=0;x<w;x+=12){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}
    c.save();c.shadowColor='#ff4a6a';c.shadowBlur=10;c.strokeStyle='#ff4a6a';c.lineWidth=3;c.strokeRect(w/2-12,h/2-10,24,20);c.restore();
    c.save();c.translate(30,h-14);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(w-30,30);A.drawAvatar(c,RIVALS[0].look,-1,0,false);c.restore();
    c.save();c.shadowColor='#3fd8ff';c.shadowBlur=10;c.strokeStyle='#bff4ff';c.lineWidth=3;c.beginPath();c.moveTo(40,h-30);c.lineTo(w-40,h-40);c.lineTo(w-36,36);c.stroke();c.restore()},
  create(env){A.tune(RIVALS);A.tune(MATES);
    const st=env.stats,top=40,H=env.viewH,X0=10,X1=W-10,Y0=top+10,Y1=H-14,AW=X1-X0,AH=Y1-Y0;
    const fog=A.opt('tagFog')!==1,ffa=A.opt('tagMode')===1,AR=ARENAS[A.opt('tagArena')]||ARENAS[0],TIME=[90,60,120][A.opt('tagTime')]||90;
    const walls=AR.walls.map(([x,y,w,h])=>({x:X0+x*AW,y:Y0+y*AH,w:w*AW,h:h*AH}));
    const mirrors=AR.mirrors.map(([a,b,c,d])=>({x1:X0+a*AW,y1:Y0+b*AH,x2:X0+c*AW,y2:Y0+d*AH}));
    // every edge a beam can hit
    const segs=[[X0,Y0,X1,Y0],[X1,Y0,X1,Y1],[X1,Y1,X0,Y1],[X0,Y1,X0,Y0]].map(s=>({x1:s[0],y1:s[1],x2:s[2],y2:s[3]}));
    for(const w of walls)segs.push({x1:w.x,y1:w.y,x2:w.x+w.w,y2:w.y},{x1:w.x+w.w,y1:w.y,x2:w.x+w.w,y2:w.y+w.h},{x1:w.x+w.w,y1:w.y+w.h,x2:w.x,y2:w.y+w.h},{x1:w.x,y1:w.y+w.h,x2:w.x,y2:w.y});
    for(const m of mirrors)segs.push({...m,mirror:1});
    const mk=(name,look,ai,team,x,y,col)=>({name,look,ai,team,x,y,sx:x,sy:y,col,r:12,ang:team===0?-Math.PI/2:Math.PI/2,face:1,cd:.5,off:0,tags:0,hits:0,dodge:0,dcd:0,vx:0,vy:0,pu:null,puT:0,shield:0,think:0,tx:x,ty:y,isMe:false});
    const sp=(fx,fy)=>[X0+fx*AW,Y0+fy*AH];
    let me=mk('You',env.look,null,0,...sp(.3,.92),TEAMC[0]);me.isMe=true;
    // Online: the host runs the real game and sends snapshots; the friend takes the place of people[1] (a teammate, or a rival in free-for-all).
    const net=A.net&&A.net.game==='lasertag'?A.net:null,guest=net&&net.role==='guest';let friend=null,evQ=[],newB=[],snapT=0,seenB=0,lastB=0,sendT=0,atkN=0,sentAtk=0;
    let people=[me];
    if(ffa){const S=[[.7,.92],[.15,.1],[.5,.1],[.85,.1],[.5,.5]];RIVALS.concat(MATES).forEach((r,i)=>people.push(mk(r.name,r.look,r,i+1,...sp(...S[i]),FFAC[i+1])));me.col=FFAC[0]}
    else{MATES.forEach((r,i)=>people.push(mk(r.name,r.look,r,0,...sp(i?.7:.5,.92),TEAMC[0])));RIVALS.forEach((r,i)=>people.push(mk(r.name,r.look,r,1,...sp([.3,.5,.7][i],.08),TEAMC[1])))}
    if(net){friend=people[1];friend.isFriend=true;friend.ai0=friend.ai;friend.ai=null;friend.name=net.friendName;friend.look=net.friendLook||A.P2LOOK;
      if(guest){const h=people[0];h.isMe=false;h.isFriend=true;h.name=net.friendName;h.look=net.friendLook||A.P2LOOK;friend.isMe=true;friend.isFriend=false;friend.name='You';friend.look=env.look;me=friend;friend=h}}
    let t=0,pre=1.6,done=false,tt=0,beams=[],parts=[],pops=[],pus=[],puT=6,score=[0,0],banner=null;
    const pop=(x,y,txt,c)=>pops.push({x,y,txt,c,t:0});
    const foesOf=e=>people.filter(o=>o!==e&&(ffa||o.team!==e.team));
    // ray against a segment: returns distance along the ray or null
    function raySeg(px,py,dx,dy,s){const ex=s.x2-s.x1,ey=s.y2-s.y1,den=dx*ey-dy*ex;if(Math.abs(den)<1e-9)return null;const tx=s.x1-px,ty=s.y1-py,u=(tx*ey-ty*ex)/den,v=(tx*dy-ty*dx)/den;return u>.5&&v>=0&&v<=1?u:null}
    function rayCircle(px,py,dx,dy,cx,cy,r){const fx=px-cx,fy=py-cy,b=fx*dx+fy*dy,c=fx*fx+fy*fy-r*r,d=b*b-c;if(d<0)return null;const u=-b-Math.sqrt(d);return u>0?u:null}
    // trace a beam with up to 3 mirror bounces; returns path and who it hits
    function trace(src,ang,bounces=3){let px=src.x,py=src.y-10,dx=Math.cos(ang),dy=Math.sin(ang);const path=[[px,py]];
      for(let b=0;b<=bounces;b++){let best=1e9,hit=null,seg=null;
        for(const s of segs){const u=raySeg(px,py,dx,dy,s);if(u!=null&&u<best){best=u;seg=s;hit=null}}
        for(const o of people){if(o===src&&b===0)continue;if(o.off>0)continue;const u=rayCircle(px,py,dx,dy,o.x,o.y-10,o.r);if(u!=null&&u<best){best=u;hit=o;seg=null}}
        px+=dx*best;py+=dy*best;path.push([px,py]);
        if(hit)return{path,hit};
        if(seg&&seg.mirror&&b<bounces){const ex=seg.x2-seg.x1,ey=seg.y2-seg.y1,l=Math.hypot(ex,ey),nx=-ey/l,ny=ex/l,dot=dx*nx+dy*ny;dx-=2*dot*nx;dy-=2*dot*ny;px+=dx*.6;py+=dy*.6;continue}
        return{path,hit:null}}
      return{path,hit:null}}
    // closest rival this player can tag right now (straight line, or one bounce for CPUs who think hard)
    function aimAt(e){let best=null,bd=1e9;for(const o of foesOf(e)){if(o.off>0)continue;if(fog&&Math.hypot(o.x-e.x,o.y-e.y)>(e.isMe?190:170))continue;const a=Math.atan2(o.y-e.y,o.x-e.x),r=trace(e,a,0);if(r.hit===o){const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<bd){bd=d;best={o,a}}}}return best}
    function fire(e){if(e.off>0||e.cd>0)return;const rapid=e.pu==='rapid',tri=e.pu==='triple';e.cd=rapid?.18:.45;
      let ang=e.ang;const tg=aimAt(e);if(tg)ang=tg.a+(e.isMe||!e.ai?0:A.rnd(-1,1)*e.ai.err);e.ang=ang;
      for(const da of tri?[-.18,0,.18]:[0]){const r=trace(e,ang+da);beams.push({path:r.path,col:e.col,t:0});if(net)newB.push({path:r.path,col:e.col});
        if(r.hit)tag(e,r.hit)}
      if(e.isMe||Math.hypot(e.x-me.x,e.y-me.y)<160)A.sfx('zap')}
    function tag(by,v){if(v.off>0||done)return;if(v.shield>0){v.shield=0;pop(v.x,v.y-36,'Shield blocked!','#7fd3ff');A.puff(parts,v.x,v.y-10,10,'#7fd3ff',100);return}
      if(net)evQ.push([people.indexOf(by),people.indexOf(v)]);v.off=3;v.pu=null;v.hits++;by.tags++;if(!ffa)score[by.team]++;A.puff(parts,v.x,v.y-10,16,by.col,150);
      pop(v.x,v.y-40,(by.isMe?'You':by.name)+' tagged '+(v.isMe?'you':v.name)+'!',by.col);if(by.isMe)A.sfx('stomp');if(v.isMe)A.sfx('hit');
      if(by.isMe&&by.tags%5===0)banner={txt:by.tags+' tags!',t:1.4}}
    // fog of war: what a player can see (walls block sight, mirrors don't)
    const sight=segs.filter(s=>!s.mirror);
    function viewPoly(e,R){const pts=[],px=e.x,py=e.y-10,N=96;for(let i=0;i<N;i++){const a=i/N*6.2832,dx=Math.cos(a),dy=Math.sin(a);let best=R;for(const s of sight){const u=raySeg(px,py,dx,dy,s);if(u!=null&&u<best)best=u}pts.push([px+dx*best,py+dy*best])}return pts}
    const canSee=(viewers,o)=>viewers.some(v=>{const d=Math.hypot(o.x-v.x,o.y-v.y);if(d>(v.isMe?190:140))return false;const a=Math.atan2(o.y-v.y,o.x-v.x),dx=Math.cos(a),dy=Math.sin(a);return!sight.some(s=>{const u=raySeg(v.x,v.y-10,dx,dy,s);return u!=null&&u<d})});
    let fogC=null;
    function drawFog(ctx,vh){const viewers=people.filter(e=>e===me||(!ffa&&e.team===0));
      if(!fogC||fogC.height!==Math.ceil(vh)){fogC=document.createElement('canvas');fogC.width=W;fogC.height=Math.ceil(vh)}
      const f=fogC.getContext('2d');f.globalCompositeOperation='source-over';f.clearRect(0,0,W,fogC.height);f.fillStyle='rgba(5,7,20,.93)';f.fillRect(X0,Y0,AW,AH);
      f.globalCompositeOperation='destination-out';
      for(const v of viewers){const R=v.isMe?190:140,poly=viewPoly(v,R),g=f.createRadialGradient(v.x,v.y-10,R*.55,v.x,v.y-10,R);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');f.fillStyle=g;f.beginPath();poly.forEach(([x,y],i)=>i?f.lineTo(x,y):f.moveTo(x,y));f.closePath();f.fill()}
      ctx.drawImage(fogC,0,0);return viewers}
    function collide(e){e.x=Math.max(X0+e.r,Math.min(X1-e.r,e.x));e.y=Math.max(Y0+30,Math.min(Y1-2,e.y));
      for(const w of walls){const cx=Math.max(w.x,Math.min(w.x+w.w,e.x)),cy=Math.max(w.y,Math.min(w.y+w.h,e.y-8)),dx=e.x-cx,dy=e.y-8-cy,d=Math.hypot(dx,dy);if(d<e.r){if(d<.01){e.y=w.y+w.h+e.r+8}else{e.x=cx+dx/d*e.r;e.y=cy+dy/d*e.r+8}}}
      for(const m of mirrors){const ex=m.x2-m.x1,ey=m.y2-m.y1,l2=ex*ex+ey*ey,u=Math.max(0,Math.min(1,((e.x-m.x1)*ex+(e.y-8-m.y1)*ey)/l2)),cx=m.x1+ex*u,cy=m.y1+ey*u,dx=e.x-cx,dy=e.y-8-cy,d=Math.hypot(dx,dy);if(d<e.r&&d>.01){e.x=cx+dx/d*e.r;e.y=cy+dy/d*e.r+8}}}
    function cpu(e,dt){e.think-=dt;
      if(e.think<=0){e.think=A.rnd(.6,1.4);const f=foesOf(e).filter(o=>o.off<=0).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];
        const p=pus[0];if(p&&Math.hypot(p.x-e.x,p.y-e.y)<120&&!e.pu){e.tx=p.x;e.ty=p.y}
        else if(f){const a=Math.atan2(e.y-f.y,e.x-f.x)+A.rnd(-1,1),d=A.rnd(90,170);e.tx=f.x+Math.cos(a)*d;e.ty=f.y+Math.sin(a)*d}
        else{e.tx=A.rnd(X0+30,X1-30);e.ty=A.rnd(Y0+30,Y1-30)}}
      if(e.cd<=0&&Math.random()<dt/(e.ai.think*.9)){const tg=aimAt(e);if(tg)fire(e)}
      // dodge when a rival is aiming nearby
      if(e.dcd<=0&&Math.random()<dt*.25){e.dodge=.18;e.dcd=2.5;const a=Math.random()*6.28;e.vx=Math.cos(a);e.vy=Math.sin(a)}
      const dx=e.tx-e.x,dy=e.ty-e.y,l=Math.hypot(dx,dy);return l>8?{mx:dx/l,my:dy/l}:{mx:0,my:0}}
    function end(){if(done)return;done=true;if(net&&!guest)net.send({fin:{end:1}});let place,title;const rank=people.slice().sort((a,b)=>b.tags-a.tags);
      if(ffa){place=rank.indexOf(me)+1;title=place===1?'Laser champion!':'Time up!'}
      else{place=score[0]>score[1]?1:score[0]===score[1]?2:2;title=score[0]>score[1]?'Blue team wins!':score[0]===score[1]?'It\'s a tie!':'Red team wins!'}
      env.finish({place,score:me.tags,big:ffa?['','1st','2nd','3rd','4th','5th','6th'][place]:(score[0]+' - '+score[1]),title,cleared:place===1,
        lines:[`You tagged ${me.tags} and got tagged ${me.hits} times`,ffa?'Free-for-all in '+AR.name:'Blue '+score[0]+', Red '+score[1]+' in '+AR.name],
        extra:`<ol class="stand">${rank.map(e=>`<li class="${e.isMe?'me':''}"><span>${e.isMe?'You':e.name}${!ffa?(e.team===0?' (blue)':' (red)'):''}</span><span>${e.tags} tags</span></li>`).join('')}</ol>`,
        gold:(place===1?40:15)+me.tags*4,delay:1200})}
    const r1=v=>Math.round(v*10)/10;
    function snap(){const ev=evQ;evQ=[];const b=newB;newB=[];return{t:r1(t),pre:r1(pre),Y0,AH,sc:score,P:people.map(e=>[r1(e.x),r1(e.y),r1(e.ang),e.face,r1(e.off),r1(e.shield),e.pu||0,e.tags,e.hits,e.dodge>0?1:0]),
      B:b.map(q=>[q.path.map(([x,y])=>[r1(x),r1(y)]),q.col]),U:pus.map(q=>[r1(q.x),r1(q.y),q.k]),E:ev}}
    function guestStep(dt){tt+=dt;parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1.2);beams=beams.filter(b=>(b.t+=dt)<.16);if(banner&&(banner.t-=dt)<=0)banner=null;
      if(env.pressed())atkN++;const k=env.keys;sendT-=dt;if(sendT<=0||atkN!==sentAtk){sendT=1/30;sentAtk=atkN;net.send({in:{l:k.left?1:0,r:k.right?1:0,u:k.up?1:0,d:k.down?1:0,b:k.pet?1:0,atk:atkN}})}
      const S0=net.snap;if(S0){net.snap=null;const ys=y=>Y0+(y-S0.Y0)*(AH/S0.AH);t=S0.t;pre=S0.pre;score=S0.sc;
        S0.P.forEach((v,i)=>{const e=people[i];if(!e)return;let dg;[e.x,e.y,e.ang,e.face,e.off,e.shield,e.pu,e.tags,e.hits,dg]=v;e.y=ys(e.y);e.pu=e.pu||null;if(dg&&Math.random()<.6)parts.push({x:e.x,y:e.y-10,vx:0,vy:0,life:.2,c:e.col})});
        for(const[path,col]of S0.B)beams.push({path:path.map(([x,y])=>[x,ys(y)]),col,t:0});if(S0.B.length)A.sfx('zap');
        pus=S0.U.map(([x,y,k2])=>({x,y:ys(y),k:k2}));
        for(const[bi,vi]of S0.E){const by=people[bi],v=people[vi];if(!by||!v)continue;A.puff(parts,v.x,v.y-10,16,by.col,150);pop(v.x,v.y-40,(by.isMe?'You':by.name)+' tagged '+(v.isMe?'you':v.name)+'!',by.col);if(by.isMe)A.sfx('stomp');if(v.isMe)A.sfx('hit')}}
      if(net.fin||net.gone){end()}}
    return{
      get dbg(){return{me,people,walls,mirrors,trace,fire,aimAt,end,get score(){return score},get t(){return t},get pre(){return pre},pus}},
      update(dt){if(guest){if(!done)guestStep(dt);else{tt+=dt;parts=A.stepParts(parts,dt,200)}return}
        if(net&&!done){snapT-=dt;if(snapT<=0){snapT=1/30;net.send({s:snap()})}if(net.gone&&!friend.ai){friend.ai=friend.ai0;friend.isFriend=false;pop(friend.x,friend.y-40,'Your friend left. A CPU takes over','#fff')}}
        tt+=dt;parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<1.2);beams=beams.filter(b=>(b.t+=dt)<.16);if(banner&&(banner.t-=dt)<=0)banner=null;
        if(pre>0){pre-=dt;env.pressed();env.hit('pet');return}
        if(done){env.pressed();return}
        t+=dt;if(t>=TIME){end();return}
        const k=env.keys;if(env.pressed())fire(me);
        if(friend&&!friend.ai){const I=net.in||{};if(net.atk>0){net.atk=0;fire(friend)}if(I.b&&!lastB&&friend.dcd<=0&&friend.off<=0){friend.dodge=.18;friend.dcd=.9;const mx=(I.r?1:0)-(I.l?1:0),my=(I.d?1:0)-(I.u?1:0);const a=mx||my?Math.atan2(my,mx):friend.ang;friend.vx=Math.cos(a);friend.vy=Math.sin(a)}lastB=I.b}if(env.hit('pet')&&me.dcd<=0&&me.off<=0){me.dodge=.18;me.dcd=.9;const mx=(k.right?1:0)-(k.left?1:0),my=(k.down?1:0)-(k.up?1:0);const a=mx||my?Math.atan2(my,mx):me.ang;me.vx=Math.cos(a);me.vy=Math.sin(a);A.sfx('jump')}
        if((puT-=dt)<=0&&pus.length<2){puT=A.rnd(7,11);const keys=Object.keys(PU);let x,y,n=0;do{x=A.rnd(X0+30,X1-30);y=A.rnd(Y0+30,Y1-30);n++}while(n<20&&walls.some(w=>x>w.x-16&&x<w.x+w.w+16&&y>w.y-16&&y<w.y+w.h+16));pus.push({x,y,k:keys[Math.floor(Math.random()*keys.length)]})}
        for(const e of people){e.cd=Math.max(0,e.cd-dt);e.dcd=Math.max(0,e.dcd-dt);e.shield=Math.max(0,e.shield-dt);
          if(e.off>0){const was=e.off;e.off-=dt;if(was>0&&e.off<=0)A.puff(parts,e.x,e.y-10,8,e.col,80)}
          if(e.pu&&e.pu!=='shield'&&(e.puT-=dt)<=0)e.pu=null;
          let mx=0,my=0;if(e.isMe||e===friend&&!e.ai){const I=e.isMe?{l:k.left,r:k.right,u:k.up,d:k.down}:(net.in||{});mx=(I.r?1:0)-(I.l?1:0);my=(I.d?1:0)-(I.u?1:0);const l=Math.hypot(mx,my);if(l){mx/=l;my/=l}}else{const m=cpu(e,dt);mx=m.mx;my=m.my}
          const sp=(e.isMe?135*st.speed:e.ai?135*e.ai.pace:135)*(e.off>0?.7:1);
          if(e.dodge>0){e.dodge-=dt;e.x+=e.vx*420*dt;e.y+=e.vy*420*dt;if(Math.random()<.6)parts.push({x:e.x,y:e.y-10,vx:0,vy:0,life:.2,c:e.col})}
          else{e.x+=mx*sp*dt;e.y+=my*sp*dt;if(mx||my){if((e.isMe||!e.ai)&&!aimAt(e))e.ang=Math.atan2(my,mx);if(mx)e.face=mx<0?-1:1}}
          if(e.ai){const tg=aimAt(e);if(tg)e.face=Math.cos(tg.a)<0?-1:1}
          collide(e);
          for(const p of pus)if(!p.dead&&e.off<=0&&Math.hypot(p.x-e.x,p.y-8-e.y)<20){p.dead=true;if(p.k==='shield')e.shield=8;else{e.pu=p.k;e.puT=7}if(e.isMe){pop(e.x,e.y-40,PU[p.k].name+'!',PU[p.k].col);A.sfx('level')}}}
        pus=pus.filter(p=>!p.dead);
      },
      hud(){return[[ffa?'Tags':'Blue',ffa?me.tags:score[0]],[ffa?'Best rival':'Red',ffa?Math.max(...people.filter(e=>!e.isMe).map(e=>e.tags)):score[1]],['Time',Math.max(0,Math.ceil(TIME-t))]]},
      draw(ctx,vh){ctx.fillStyle='#0b0f24';ctx.fillRect(0,0,W,vh);
        // floor grid
        ctx.strokeStyle='#1d2a5a';ctx.lineWidth=1;for(let x=X0;x<=X1;x+=24){ctx.beginPath();ctx.moveTo(x,Y0);ctx.lineTo(x,Y1);ctx.stroke()}for(let y=Y0;y<=Y1;y+=24){ctx.beginPath();ctx.moveTo(X0,y);ctx.lineTo(X1,y);ctx.stroke()}
        const glow=(col,b)=>{ctx.shadowColor=col;ctx.shadowBlur=b};
        ctx.save();glow('#7a5aff',14);ctx.strokeStyle='#9a8aff';ctx.lineWidth=3;ctx.strokeRect(X0,Y0,AW,AH);ctx.restore();
        // team bases
        if(!ffa){ctx.fillStyle='#3fd8ff18';ctx.fillRect(X0,Y1-46,AW,46);ctx.fillStyle='#ff4a6a18';ctx.fillRect(X0,Y0,AW,46)}
        for(const w of walls){ctx.save();const g=ctx.createLinearGradient(w.x,w.y,w.x,w.y+w.h);g.addColorStop(0,'#2a2f5a');g.addColorStop(1,'#151a3a');ctx.fillStyle=g;ctx.fillRect(w.x,w.y,w.w,w.h);glow('#ff4af0',10);ctx.strokeStyle='#ff6af5';ctx.lineWidth=2;ctx.strokeRect(w.x+1,w.y+1,w.w-2,w.h-2);ctx.restore()}
        for(const m of mirrors){ctx.save();glow('#ffffff',8);ctx.strokeStyle='#dff6ff';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(m.x1,m.y1);ctx.lineTo(m.x2,m.y2);ctx.stroke();ctx.strokeStyle='#7fb8d9';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
        for(const p of pus){ctx.save();glow(PU[p.k].col,14);ctx.fillStyle=PU[p.k].col;const b=Math.sin(tt*4)*2;ctx.beginPath();ctx.arc(p.x,p.y-8+b,8,0,7);ctx.fill();ctx.fillStyle='#0b0f24';ctx.font='900 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(p.k==='rapid'?'R':p.k==='triple'?'3':'S',p.x,p.y-4+b);ctx.restore()}
        const order=people.slice().sort((a,b)=>a.y-b.y);
        const viewers=people.filter(e=>e===me||(!ffa&&e.team===0));
        for(const e of order){if(fog&&!viewers.includes(e)&&!canSee(viewers,e))continue;ctx.save();ctx.translate(e.x,e.y);if(e.off>0)ctx.globalAlpha=Math.floor(tt*10)%2?.25:.6;
          ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(0,2,11,4,0,0,7);ctx.fill();
          A.drawAvatar(ctx,{...e.look,pet:'none'},e.face,0,false);
          // glowing vest
          ctx.save();glow(e.col,e.off>0?0:12);ctx.strokeStyle=e.off>0?'#555':e.col;ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(-8,-18,16,10,4);ctx.stroke();ctx.restore();
          // blaster
          ctx.save();ctx.rotate(e.ang);ctx.fillStyle='#333c55';ctx.fillRect(4,-12,13,5);ctx.fillStyle=e.col;ctx.fillRect(15,-11,3,3);ctx.restore();
          if(e.shield>0){ctx.save();glow('#7fd3ff',12);ctx.strokeStyle='#7fd3ffaa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-10,18,0,7);ctx.stroke();ctx.restore()}
          ctx.globalAlpha=1;ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle=e.isMe?'#ffe48a':e.col;ctx.fillText(e.isMe?'YOU':e.name,0,-34);ctx.restore()}
        if(fog)drawFog(ctx,vh);
        for(const b of beams){ctx.save();ctx.globalAlpha=1-b.t/.16;ctx.globalCompositeOperation='lighter';glow(b.col,16);ctx.lineCap='round';ctx.lineJoin='round';
          for(const[lw,c]of[[6,b.col],[2,'#ffffff']]){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();b.path.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}ctx.restore()}
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 13px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.2);ctx.lineWidth=4;ctx.strokeStyle='#0b0f24';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle=p.c;ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        if(pre>0){ctx.font='400 40px "Lilita One",sans-serif';ctx.fillStyle='#ffe48a';ctx.fillText(pre>.4?Math.ceil(pre-.4):'Go!',W/2,vh/2)}
        if(banner){ctx.font='400 26px "Lilita One",sans-serif';ctx.fillStyle='#ffe48a';ctx.fillText(banner.txt,W/2,vh*.3)}
        if(fog){ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#bfe9ee';ctx.textAlign='left';ctx.fillText('Fog of war: lasers show where rivals are!',X0+6,Y1-8);ctx.textAlign='center'}
        if(me.off>0){ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#ff8fb1';ctx.fillText('Tagged! Back in '+Math.ceil(me.off),W/2,Y1-60)}}
    };
  }});
})();
