// The climber's home: a room you decorate with furniture bought with gold (or found in mystery chests).
// Everything works by tapping: tap a thing to pick it up, tap a spot to put it there, or use the arrow buttons.
(()=>{
const A=Arcade,S=A.S,$=id=>document.getElementById(id),RW=360,RH=240;
const cv=$('roomc'),ctx=cv.getContext('2d');
let sel=-1,tab='mine',raf=0,scale=1;
const me={x:150,y:200,tx:150,ty:200,face:1,hop:0,hv:0,wait:2},pet={x:120,y:205,face:1,trick:null,t:0};
let sparks=[];

function fit(){const r=cv.parentElement.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio||1,2);const w=r.width,h=w*RH/RW;cv.style.height=h+'px';cv.width=Math.round(w*d);cv.height=Math.round(h*d);scale=cv.width/RW}
function draw(now){
  if($('home').hidden){raf=0;return}raf=requestAnimationFrame(draw);
  if(!cv.width||Math.abs(cv.width/scale-RW)>1)fit();
  const c=ctx;c.setTransform(scale,0,0,scale,0,0);
  const floor=A.drawRoom(c,RW,RH,sel);
  // climber wanders about
  const dt=1/60;me.wait-=dt;if(me.wait<=0){me.wait=A.rnd(2.5,5);me.tx=A.rnd(30,RW-30);me.ty=A.rnd(RH*.5+30,RH-8)}
  const dx=me.tx-me.x,dy=me.ty-me.y,d=Math.hypot(dx,dy);if(d>2){me.x+=dx/d*40*dt;me.y+=dy/d*40*dt;if(Math.abs(dx)>1)me.face=Math.sign(dx)}
  me.hv+=900*dt;me.hop=Math.min(0,me.hop+me.hv*dt);if(me.hop>=0)me.hv=0;
  const px=me.x-me.face*26,py=me.y+3;pet.x+=(px-pet.x)*.05;pet.y+=(py-pet.y)*.05;pet.face=me.face;
  if(pet.trick){pet.t+=dt;if(pet.t>1.4)pet.trick=null}
  const ents=floor.map(o=>({y:o.p.y,f:()=>{o.d.draw(c,o.p.x,o.p.y);if(o.i===sel)hl(c,o)}}));
  ents.push({y:me.y,f:()=>{c.save();c.translate(me.x,me.y+me.hop);c.scale(2,2);A.drawAvatar(c,{...S.look,pet:'none'},me.face,me.hop<0?-.12:Math.sin(now/300)*.03);c.restore()}});
  if(S.look.pet&&S.look.pet!=='none')ents.push({y:pet.y,f:drawPet});
  ents.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
  for(const o of S.home.placed.map((p,i)=>({p,i,d:A.HOME.find(z=>z.id===p.id)})))if(o.d&&(o.d.wall||o.d.flat)&&o.i===sel)hl(c,o);
  sparks=sparks.filter(s=>(s.t+=dt)<1);for(const s of sparks){c.globalAlpha=1-s.t;c.fillStyle=s.c;c.fillRect(s.x+s.vx*s.t,s.y+s.vy*s.t+60*s.t*s.t,3,3)}c.globalAlpha=1;
  if(!S.home.placed.length){c.font='800 13px Nunito,sans-serif';c.textAlign='center';c.fillStyle='#0e2f3a99';c.fillText('Empty room! Buy furniture, then place it.',RW/2,RH-10)}
}
function hl(c,o){const d=o.d,p=o.p,top=d.wall?p.y-d.h/2:p.y-d.h;c.strokeStyle='#e8602c';c.lineWidth=2;c.setLineDash([5,4]);c.strokeRect(p.x-d.w/2-4,top-4,d.w+8,d.h+8);c.setLineDash([])}
function drawPet(){const c=ctx,t=pet.t,k=pet.trick;c.save();c.translate(pet.x,pet.y);c.scale(1.6,1.6);
  if(k==='Spin')c.rotate(t*Math.PI*3);else if(k==='Hop')c.translate(0,-Math.abs(Math.sin(t*7))*14);else if(k==='Flip'){c.translate(0,-Math.sin(Math.min(1,t)*Math.PI)*18);c.rotate(Math.min(1,t)*Math.PI*2)}
  else if(k==='Dance'){c.translate(Math.sin(t*14)*6,0);c.scale(1+Math.sin(t*20)*.1,1-Math.sin(t*20)*.1)}else if(k==='Wave')c.rotate(Math.sin(t*12)*.25);
  A.drawPet(c,S.look.pet,pet.face);c.restore()}
function petTrick(name){const lv=A.petLv();const ok=A.PET_TRICKS.filter(t=>t[0]<=lv);if(!ok.length)return;const tr=name||ok[Math.floor(Math.random()*ok.length)][1];pet.trick=tr;pet.t=0;
  if(tr==='Sparkle')for(let i=0;i<24;i++)sparks.push({x:pet.x,y:pet.y-10,vx:A.rnd(-60,60),vy:A.rnd(-90,-10),t:0,c:['#ffe48a','#7fd3c6','#ff8fb1'][i%3]});A.sfx(tr==='Sparkle'?'rare':'jump')}

function toRoom(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*RW/r.width,y:(e.clientY-r.top)*RH/r.height}}
cv.addEventListener('pointerdown',e=>{e.preventDefault();const p=toRoom(e);
  if(S.look.pet&&S.look.pet!=='none'&&Math.hypot(p.x-pet.x,p.y-pet.y+12)<20){petTrick();return}
  if(Math.abs(p.x-me.x)<20&&p.y<me.y+4&&p.y>me.y-56){if(me.hop>=0){me.hv=-300;A.sfx('jump')}return}
  const hit=A.homeHit(p.x,p.y);
  if(sel>=0&&hit<0){const it=S.home.placed[sel];it.x=p.x;it.y=A.HOME.find(z=>z.id===it.id).wall?p.y:p.y+10;A.clampHome(it,RW,RH);A.save();A.sfx('click');return}
  if(hit>=0){sel=hit===sel?-1:hit;A.sfx('click');renderCtl();return}
  me.tx=A.clamp(p.x,20,RW-20);me.ty=A.clamp(p.y,RH*.5+20,RH-6);me.wait=4});

function place(id){const d=A.HOME.find(z=>z.id===id);if(!d)return;const p={id,x:RW/2+A.rnd(-60,60),y:d.wall?RH*.22:RH*.8};A.clampHome(p,RW,RH);S.home.placed.push(p);sel=S.home.placed.length-1;A.save();A.metaTrophies();A.sfx('click')}
function renderCtl(){const box=$('hctl');
  if(sel>=0&&S.home.placed[sel]){const d=A.HOME.find(z=>z.id===S.home.placed[sel].id);
    box.innerHTML=`<span class="hsel">Moving: <b>${A.esc(d.name)}</b>. Tap a spot in the room, or use the arrows.</span><div class="hmv"><button data-mv="-1,0" aria-label="Move left">◀</button><button data-mv="0,-1" aria-label="Move up">▲</button><button data-mv="0,1" aria-label="Move down">▼</button><button data-mv="1,0" aria-label="Move right">▶</button></div><div class="row"><button class="alt" id="hput">Put away</button><button class="go" id="hdone">Done</button></div>`;
    for(const b of box.querySelectorAll('[data-mv]')){let iv=0;const mv=()=>{const [x,y]=b.dataset.mv.split(',').map(Number),it=S.home.placed[sel];if(!it)return;it.x+=x*6;it.y+=y*6;A.clampHome(it,RW,RH);A.save()};
      b.addEventListener('pointerdown',e=>{e.preventDefault();mv();clearInterval(iv);iv=setInterval(mv,70)});for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>clearInterval(iv))}
    $('hput').onclick=()=>{S.home.placed.splice(sel,1);sel=-1;A.save();renderAll()};$('hdone').onclick=()=>{sel=-1;renderCtl()}}
  else box.innerHTML=`<span class="hsel">Tap something in the room to move it. Tap your climber to hop${S.look.pet&&S.look.pet!=='none'?' and your pet for a trick':''}.</span>`}
function thumb(cnv,d){const k=fitCanvas(cnv,64,52),c=cnv.getContext('2d'),s=Math.min(1,56/Math.max(d.w,d.h));c.setTransform(k*s,0,0,k*s,0,0);c.translate(32/s,d.wall?26/s:(26/s+d.h/2));d.draw(c,0,0)}
function fitCanvas(c,w,h){const d=Math.min(devicePixelRatio||1,2);c.width=Math.round(w*d);c.height=Math.round(h*d);return d}
function renderPane(){const box=$('hpane');for(const b of $('htabs').children)b.setAttribute('aria-selected',String(b.dataset.t===tab));
  if(tab==='mine'){const placedIds=S.home.placed.map(p=>p.id),own=S.home.owned;
    box.innerHTML=own.length?`<p class="sub">Things you own. Tap Place to put one in the room (you can place each thing once).</p><div class="hitems">${own.map(id=>{const d=A.HOME.find(z=>z.id===id);if(!d)return'';const on=placedIds.includes(id);return`<div class="hit"><canvas data-id="${id}"></canvas><b>${A.esc(d.name)}</b>${on?`<button class="alt" data-away="${id}">Put away</button>`:`<button class="go" data-place="${id}">Place</button>`}</div>`}).join('')}</div>`:'<p class="sub">You don’t own any furniture yet. Buy some in the next tab, or find rare pieces in mystery chests.</p>'}
  else if(tab==='buy'){box.innerHTML=`<p class="sub">Spend gold on furniture. Gold-star pieces only come from mystery chests.</p><div class="hitems">${A.HOME.map(d=>{const own=S.home.owned.includes(d.id);return`<div class="hit ${d.chest?'rare':''}"><canvas data-id="${d.id}"></canvas><b>${A.esc(d.name)}</b>${own?'<em>Owned</em>':d.chest?'<em>★ Chest only</em>':`<button class="buyb" data-buy="${d.id}" ${S.gold<d.cost?'disabled':''}><i class="coin"></i>${d.cost}</button>`}</div>`}).join('')}</div>`}
  else if(tab==='houses'){const lv=A.level(),cur=S.home.house||'hut';
    box.innerHTML=`<p class="sub">Buy a new house and move in. Each house keeps its own furniture, wallpaper and floor, and you can move back any time. Furniture you own can go in every house.</p><div class="houses">${A.HOUSES.map(hs=>{const own=S.home.housesOwned.includes(hs.id),lock=hs.lv&&lv<hs.lv,on=cur===hs.id;
      return`<div class="hcard ${on?'on':''}"><canvas data-house="${hs.id}"></canvas><b>${A.esc(hs.name)}</b>${on?'<em>You live here</em>':own?`<button class="go" data-move="${hs.id}">Move in</button>`:lock?`<em>Reach level ${hs.lv} (${hs.cost} gold)</em>`:`<button class="buyb" data-house-buy="${hs.id}" ${S.gold<hs.cost?'disabled':''}><i class="coin"></i>${hs.cost}</button>`}</div>`}).join('')}</div>`;
    for(const c of box.querySelectorAll('canvas[data-house]')){const k=fitCanvas(c,120,80),x=c.getContext('2d');x.setTransform(k,0,0,k,0,0);A.HOUSES.find(z=>z.id===c.dataset.house).ext(x,120,80)}
    for(const b of box.querySelectorAll('[data-move]'))b.onclick=()=>{A.moveHouse(b.dataset.move);sel=-1;A.sfx('go');renderAll()};
    for(const b of box.querySelectorAll('[data-house-buy]'))b.onclick=()=>{const hs=A.HOUSES.find(z=>z.id===b.dataset.houseBuy);if(S.gold<hs.cost||(hs.lv&&A.level()<hs.lv)||S.home.housesOwned.includes(hs.id))return;S.gold-=hs.cost;S.home.housesOwned.push(hs.id);A.moveHouse(hs.id);sel=-1;A.sfx('buy');A.toast(`<b>Welcome to your ${A.esc(hs.name)}!</b> Place your furniture in it.`);A.metaTrophies();renderAll()};return}
  else if(tab==='walls'){const row=(L,key,own)=>L.map(([n,col,cost],i)=>{const has=S.home[own].includes(i),on=S.home[key]===i;return`<button class="wsw" data-${key}="${i}" aria-pressed="${on}" ${!has&&S.gold<cost?'disabled':''}><i style="background:${col}"></i>${n}<em>${on?'Using':has?'Owned':cost+' gold'}</em></button>`}).join('');
    box.innerHTML=`<h3 class="uhead">Wallpaper</h3><div class="wlist">${row(A.WALLS,'wall','walls')}</div><h3 class="uhead">Floor</h3><div class="wlist">${row(A.FLOORS,'floor','floors')}</div>`}
  else{const p=S.look.pet;if(!p||p==='none'){box.innerHTML='<p class="sub">You don’t have a pet with you. Get one in the shop: pets live here with you, level up as you play games, and learn tricks.</p><button class="go" id="hshop">Open the shop</button>';$('hshop').onclick=()=>{$('home').hidden=true;A.openShop()};return}
    const li=A.petLevelOf(S.petxp[p]||0);
    box.innerHTML=`<h3 class="uhead">${A.esc(A.petName(p))}: level ${li.lv}</h3><div class="qbar big"><i style="width:${li.need?Math.round(li.into/li.need*100):100}%"></i></div><p class="sub">${li.need?`${li.into} / ${li.need} pet XP to level ${li.lv+1}. `:'Max level! '}Pets earn XP from every game you play with them. Each level adds 1% gold and a better chance to find bonus gold after a game.</p><h3 class="uhead">Tricks</h3><div class="tricks">${A.PET_TRICKS.map(([lv,n])=>`<button class="${lv<=li.lv?'go':'alt'}" data-trick="${n}" ${lv<=li.lv?'':'disabled'}>${n}${lv>li.lv?` (level ${lv})`:''}</button>`).join('')}</div>`;
    for(const b of box.querySelectorAll('[data-trick]'))b.onclick=()=>petTrick(b.dataset.trick);return}
  for(const c of box.querySelectorAll('canvas[data-id]'))thumb(c,A.HOME.find(z=>z.id===c.dataset.id));
  for(const b of box.querySelectorAll('[data-place]'))b.onclick=()=>{place(b.dataset.place);renderAll()};
  for(const b of box.querySelectorAll('[data-away]'))b.onclick=()=>{const i=S.home.placed.findIndex(p=>p.id===b.dataset.away);if(i>=0)S.home.placed.splice(i,1);sel=-1;A.save();renderAll()};
  for(const b of box.querySelectorAll('[data-buy]'))b.onclick=()=>{const d=A.HOME.find(z=>z.id===b.dataset.buy);if(S.gold<d.cost||S.home.owned.includes(d.id))return;S.gold-=d.cost;S.home.owned.push(d.id);A.sfx('buy');place(d.id);A.toast(`<b>${A.esc(d.name)}</b> is in your room. Tap it to move it.`);renderAll()};
  for(const b of box.querySelectorAll('[data-wall],[data-floor]')){b.onclick=()=>{const key=b.dataset.wall!=null?'wall':'floor',i=+b.dataset[key],own=key+'s',L=key==='wall'?A.WALLS:A.FLOORS;
    if(!S.home[own].includes(i)){if(S.gold<L[i][2])return;S.gold-=L[i][2];S.home[own].push(i);A.sfx('buy')}S.home[key]=i;A.save();renderAll()}}}
function renderAll(){$('goldv4').textContent=S.gold;$('hname').textContent='My '+A.house().name.toLowerCase();renderPane();renderCtl()}
for(const b of $('htabs').children)b.onclick=()=>{tab=b.dataset.t;renderPane()};
A.openHome=newId=>{for(const s of document.querySelectorAll('body > section'))s.hidden=s.id!=='home';$('home').scrollTop=0;sel=-1;
  if(newId&&!S.home.placed.some(p=>p.id===newId))place(newId);tab=newId?'mine':tab;fit();renderAll();if(!raf)raf=requestAnimationFrame(draw)};
$('hback').onclick=()=>{$('home').hidden=true;$('hub').hidden=false;sel=-1;A.renderAll&&A.renderAll()};
addEventListener('resize',()=>{if(!$('home').hidden)fit()});
})();
