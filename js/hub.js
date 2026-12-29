// The game-select hub: avatar locker, game list, upgrades shop, gold purse.
(()=>{
const A=Arcade,S=A.S,$=id=>document.getElementById(id);
const purse=$('purse'),spurse=$('spurse');
let shown=S.gold;

function fitCanvas(c,cssW,cssH){const d=Math.min(devicePixelRatio||1,2);c.width=Math.round(cssW*d);c.height=Math.round(cssH*d);return d}

// Big avatar on the dock at sunset
let hop=0,hopV=0;
function drawStage(now,avc){
  const actx=avc.getContext('2d');
  const r=avc.parentElement.getBoundingClientRect();if(!r.width)return;
  if(avc.width!==Math.round(r.width*Math.min(devicePixelRatio||1,2)))fitCanvas(avc,r.width,r.height);
  const c=actx,w=avc.width,h=avc.height,k=h/300,t=now/1000;
  c.setTransform(1,0,0,1,0,0);
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#d9728a');g.addColorStop(.55,'#ffb07a');g.addColorStop(1,'#ffe2b0');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#fff1c4cc';c.beginPath();c.arc(w*.72,h*.42,46*k,0,7);c.fill();
  c.fillStyle='#8a4a6a66';for(let i=0;i<Math.ceil(w/(48*k))+1;i++){const bh=(30+((i*37)%50))*k;c.fillRect(i*48*k-10*k,h*.62-bh,40*k,bh)}
  c.fillStyle='#1f6f80';c.fillRect(0,h*.62,w,h);
  c.strokeStyle='#d9f4f288';c.lineWidth=2*k;c.beginPath();for(let x=0;x<=w;x+=8*k){const y=h*.62+Math.sin(x/(22*k)+t*2)*3*k;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
  const dockY=h*.8;c.fillStyle='#6b4a36';c.fillRect(0,dockY,w,h);c.fillStyle='#8a6247';c.fillRect(0,dockY,w,6*k);
  c.fillStyle='#4a3326';for(let x=18*k;x<w;x+=40*k)c.fillRect(x,dockY+6*k,6*k,h);
  A.drawCrate(c,{x:w*.08,y:dockY-60*k,w:90*k,h:60*k,c:'#2a7f8f'});A.drawCrate(c,{x:w*.14,y:dockY-100*k,w:60*k,h:40*k,c:'#c8553d'});
  A.drawCrate(c,{x:w*.8,y:dockY-46*k,w:70*k,h:46*k,c:'#f2a541'});
  // idle hop now and then
  if(hop<=0&&Math.random()<.004){hopV=-260}hopV+=900/60;hop=Math.min(0,hop+hopV/60);if(hop>=0)hopV=0;
  const sq=hop<0?-.15:Math.sin(t*3)*.03;
  c.save();c.translate(w*.5,dockY+hop*k);c.scale(4*k,4*k);A.drawAvatar(c,S.look,Math.sin(t*.5)>0?1:-1,sq);c.restore();
}
function stageLoop(now){if(!$('hub').hidden)(A.drawExplore||drawStage)(now,$('avc'));if(!$('shop').hidden)drawStage(now,$('svc'));requestAnimationFrame(stageLoop)}

const SWBG={gemcoat:()=>'conic-gradient(#5a3ab8 25%,#7fd3ff 0 50%,#c58bff 0 75%,#3a2a8a 0) 0 0/10px 10px',pearly:()=>'linear-gradient(135deg,#fdf8ff,#e4d6f0 40%,#d6f0f0 65%,#f8e8f0)',stripes:c=>`repeating-linear-gradient(180deg,${c} 0 6px,#f4f1e8 6px 9px)`,fade:()=>'linear-gradient(#c46a8a,#ffc93c)',gold:()=>'radial-gradient(circle at 35% 30%,#fff3b8,#d9b23c 55%,#a8821f)',dots:c=>`radial-gradient(#f4f1e8 2.5px,transparent 3px) 0 0/11px 11px,${c}`,rainbow:()=>'linear-gradient(#e8602c,#ffc93c,#7b9e62,#5b7fd1,#c46a8a)',galaxy:()=>'radial-gradient(#fff 1px,transparent 1.5px) 0 0/9px 9px,radial-gradient(circle at 60% 60%,#c46a8a,#2b2a5c 60%)',lava:()=>'linear-gradient(135deg,#c8553d 40%,#ffc93c 45%,#c8553d 50%,#7a2f22)',frost:()=>'radial-gradient(circle at 30% 30%,#fff,#9ad0f0 60%)',zebra:()=>'repeating-linear-gradient(160deg,#f4f1e8 0 6px,#14303a 6px 10px)',checker:()=>'conic-gradient(#c8553d 25%,#f4f1e8 0 50%,#c8553d 0 75%,#f4f1e8 0) 0 0/12px 12px',hearts:()=>'radial-gradient(#ffd1dc 2.5px,transparent 3px) 0 0/10px 10px,#c46a8a',leopard:()=>'radial-gradient(#6b4a36 2px,transparent 2.6px) 0 0/9px 9px,radial-gradient(#6b4a36 1.6px,transparent 2px) 4px 5px/9px 9px,#f2a541',scales:()=>'radial-gradient(circle at 50% 0,transparent 3px,#7fd3c6 3.5px,transparent 4.5px) 0 0/8px 6px,#2a9d8f',tux:()=>'linear-gradient(90deg,#14303a 35%,#f4f1e8 35% 65%,#14303a 65%)',shells:()=>'radial-gradient(circle at 50% 70%,#fff3e6 2.5px,transparent 3px) 0 0/10px 10px,#9ad0f0',pixel:()=>'conic-gradient(#5b7fd1 25%,#ffc93c 0 50%,#c46a8a 0 75%,#7fd3c6 0) 0 0/8px 8px',snack:()=>'linear-gradient(#e8b86a 0 18%,#7bc65a 0 34%,#e8463a 0 50%,#ffd34a 0 66%,#f29aa8 0 82%,#e8b86a 0)',stars:()=>'radial-gradient(#ffe48a 1.5px,transparent 2px) 0 0/10px 10px,#2b2a5c',pinstripe:()=>'repeating-linear-gradient(90deg,#33415c 0 5px,#f4f1e866 5px 6px)',melon:()=>'radial-gradient(circle,#e8466a 55%,#f4f1e8 56% 62%,#7b9e62 63%)',plaid:()=>'repeating-linear-gradient(90deg,#14303a55 0 4px,transparent 4px 10px),repeating-linear-gradient(0deg,#14303a55 0 4px,transparent 4px 10px),#c8553d',neon:()=>'linear-gradient(135deg,#2b2a5c 40%,#ff8fb1 40% 46%,#2b2a5c 46% 60%,#7fd3c6 60% 66%,#2b2a5c 66%)',lighthouse:()=>'linear-gradient(#f4f1e8 25%,#c8553d 25% 45%,#f4f1e8 45% 65%,#c8553d 65% 85%,#f4f1e8 85%)',coral:()=>'radial-gradient(circle at 30% 70%,#e8466a 3px,transparent 4px) 0 0/12px 12px,#ff8fb1',tiger:()=>'repeating-linear-gradient(100deg,#f2a541 0 7px,#14303a 7px 10px)',starry:()=>'radial-gradient(circle at 30% 30%,#ffe48a 1px,transparent 2px) 0 0/8px 8px,#2b2a5c',waves:()=>'repeating-radial-gradient(circle at 50% 120%,#2a8a96 0 4px,#bfe9ee 4px 5px)',candy:()=>'repeating-linear-gradient(135deg,#e8466a 0 5px,#fff 5px 9px)',robot:()=>'linear-gradient(#d8dde2,#9aa7b4)',flowers:()=>'radial-gradient(#ff8fb1 2.5px,transparent 3px) 0 0/11px 11px,radial-gradient(#ffe48a 2px,transparent 2.6px) 5px 5px/11px 11px,#7b9e62',bolt:()=>'linear-gradient(115deg,#5b7fd1 45%,#ffe48a 46% 54%,#5b7fd1 55%)',sunrise:()=>'linear-gradient(#e8466a 30%,#ffe48a 30% 70%,#5b7fd1 70%)',mermaid:()=>'linear-gradient(#c46a8a 50%,#2a9d8f 50%)',camo:()=>'radial-gradient(circle at 30% 30%,#4f6b3e 6px,transparent 7px),radial-gradient(circle at 70% 60%,#a3b07a 5px,transparent 6px),#7b9e62'};
Object.assign(SWBG,A.GEN_SWBG||{});
function renderBodies(){
  $('bodies').innerHTML=A.BODIES.map(([c,n,cost,pat,pearl],i)=>{const key='c:'+(pat||c),own=!cost||S.owned.includes(key);if(pearl&&!own)return`<button style="background:${SWBG[pat](c)}" title="${n} (${A.BODIES[i][5]?'Gem vault':'Pearl shop'})" aria-label="${n}, in the ${A.BODIES[i][5]?'Gem vault':'Pearl shop'}" disabled class="pearlock"></button>`;const on=S.look.body===c&&(S.look.coat||'')===(pat||'');
    return`<button style="background:${pat?SWBG[pat](c):c}" aria-label="${n}${own?'':', '+cost+' gold'}" title="${n}${own?'':' ('+cost+' gold)'}" aria-pressed="${on}" data-i="${i}" ${own?'':`data-cost="${cost}"`} ${!own&&S.gold<cost?'disabled':''}></button>`}).join('');
  for(const b of $('bodies').children)b.onclick=()=>{const [c,,cost,pat,pearl]=A.BODIES[+b.dataset.i],key='c:'+(pat||c);if(pearl&&!S.owned.includes(key))return;
    if(cost&&!S.owned.includes(key)){if(S.gold<cost)return;S.gold-=cost;S.owned.push(key);A.sfx('buy')}
    S.look.body=c;S.look.coat=pat||'';A.save();renderAll()};
}
function renderFaces(){
  const box=$('faces');
  box.innerHTML=A.FACES.map(f=>{const own=!f.cost||S.owned.includes('f:'+f.id),on=(S.look.face||'plain')===f.id,lock=(f.pearl||f.gem)&&!own;
    return`<button data-f="${f.id}" aria-pressed="${on}" class="${own?'':'buy'}" ${lock||!own&&S.gold<f.cost?'disabled':''}><canvas></canvas>${f.name}<em>${on?'Wearing':own?'Owned':lock?(f.gem?'Gem vault':'Pearl shop'):`Buy for ${f.cost} gold`}</em></button>`}).join('');
  for(const b of box.children){const cv=b.querySelector('canvas'),d=fitCanvas(cv,60,46),c=cv.getContext('2d');
    c.setTransform(d*2.2,0,0,d*2.2,0,0);c.translate(13.6,30);A.drawAvatar(c,{...S.look,face:b.dataset.f,hat:'none',pet:'none'},1,0,false);
    b.onclick=()=>{const f=A.FACES.find(x=>x.id===b.dataset.f);if((f.pearl||f.gem)&&!S.owned.includes('f:'+f.id))return;if(f.cost&&!S.owned.includes('f:'+f.id)){if(S.gold<f.cost)return;S.gold-=f.cost;S.owned.push('f:'+f.id);A.sfx('buy')}
      S.look.face=f.id;A.save();renderAll()}}
}
function renderHats(){
  const box=$('hats');
  box.innerHTML=A.HATS.map(h=>{const lock=h.lv&&A.level()<h.lv||h.earn&&!S.owned.includes(h.id),own=S.owned.includes(h.id)||(h.lv&&!lock),on=S.look.hat===h.id,afford=S.gold>=h.cost&&!lock;
    const note=on?'Wearing':own?'Owned':lock?(h.earn&&!h.lv?h.earn:`Reach level ${h.lv}`):`Buy for ${h.cost} gold`;
    return`<button data-h="${h.id}" aria-pressed="${on}" class="${own?'':'buy'}" ${!own&&!afford?'disabled':''}><canvas></canvas>${h.name}<em>${note}</em></button>`}).join('');
  for(const b of box.children){
    const cv=b.querySelector('canvas'),d=fitCanvas(cv,60,46),c=cv.getContext('2d');
    c.setTransform(d*1.5,0,0,d*1.5,0,0);c.translate(20,30);A.drawAvatar(c,{...S.look,hat:b.dataset.h,pet:'none'},1,0,false);
    b.onclick=()=>{const h=A.HATS.find(x=>x.id===b.dataset.h);
      if(h.earn&&!S.owned.includes(h.id))return;if(h.lv){if(A.level()<h.lv)return}else if(!S.owned.includes(h.id)){if(S.gold<h.cost)return;S.gold-=h.cost;S.owned.push(h.id);A.sfx('buy')}
      S.look.hat=h.id;A.save();renderAll()};
  }
}
function renderPets(){
  const box=$('pets');
  box.innerHTML=A.PETS.map(f=>{const lock=f.lv&&A.level()<f.lv||(f.pearl||f.gem)&&!S.owned.includes('p:'+f.id),own=!lock&&(!f.cost||S.owned.includes('p:'+f.id)),on=(S.look.pet||'none')===f.id;
    return`<button data-p="${f.id}" aria-pressed="${on}" class="${own?'':'buy'}" ${lock||(!own&&S.gold<f.cost)?'disabled':''}><canvas></canvas>${f.name}<em>${on?'With you':own?'Owned':lock?(f.gem?'Gem vault':f.pearl?'Pearl shop':`Reach level ${f.lv}`):`Buy for ${f.cost} gold`}${own&&f.id!=='none'?' \u00b7 Lv '+A.petLv(f.id):''}</em></button>`}).join('');
  for(const b of box.children){const cv=b.querySelector('canvas'),d=fitCanvas(cv,60,46),c=cv.getContext('2d');
    c.setTransform(d*2,0,0,d*2,0,0);c.translate(15,/^pg_(drake|gemdrake)/.test(b.dataset.p)?36:['gull','dragon','ghost','jelly','bee','owl','phoenix','comet','ufo','parrot','starwhale','icedragon','manta'].includes(b.dataset.p)?36:20);A.drawPet(c,b.dataset.p,1);
    b.onclick=()=>{const f=A.PETS.find(x=>x.id===b.dataset.p);if(f.lv&&A.level()<f.lv)return;if((f.pearl||f.gem)&&!S.owned.includes('p:'+f.id))return;if(f.cost&&!S.owned.includes('p:'+f.id)){if(S.gold<f.cost)return;S.gold-=f.cost;S.owned.push('p:'+f.id);A.sfx('buy')}
      S.look.pet=f.id;A.save();renderAll()}}
}
function renderLocker(){renderBodies();renderHats();renderFaces();renderPets();renderGames()}
let gf='all',NG=1,arena=false;const GS=12;
function renderGames(){
  const daily=A.dailyInfo().game.id,fav=S.fav;
  const list=A.games.filter(g=>!g.hidden).map(g=>({id:g.id,name:g.name,tag:g.tag,best:S.best[g.id]?'\u{1F3C5} Best: '+g.fmt(S.best[g.id]):'Not played yet',thumb:g.thumb,cpu:A.CPU_GAMES.includes(g.id),two:!!g.twoP}));
  list.push({id:'classic',name:'Tide Climb classic',tag:'The original: falling containers and a rising tide. No gold, just bragging rights.',best:'Original game',thumb:classicThumb});
  list.push({id:'blastonline',name:'Blast Grid online',tag:'Blast Grid with friends on other devices: host a room and share the link. Needs the internet; no gold.',best:'Online play',thumb:blastOnlineThumb});
  // the Harbour Arena holds every game against CPUs; the main list holds the rest. Each side has its own groups of 12.
  let na=0,nm=0;list.forEach(g=>{g.arena=g.cpu;g.grp=Math.floor((g.arena?na++:nm++)/GS)+1});NG=Math.ceil((arena?na:nm)/GS)||1;const gk=arena?'agrp':'grp';if(!(S[gk]>=1&&S[gk]<=NG))S[gk]=1;
  $('ggrp').innerHTML=Array.from({length:NG},(_,i)=>`<button data-grp="${i+1}">Group ${i+1}</button>`).join('');for(const b of $('ggrp').children)b.onclick=()=>{S[arena?'agrp':'grp']=+b.dataset.grp;A.save();A.sfx('click');$('gsearch').value='';gf='all';filterGames()};
  list.sort((a,b)=>(fav.includes(b.id)-fav.includes(a.id)));
  $('glist').innerHTML=list.map(g=>`<div class="gwrap" data-g="${g.id}" data-n="${A.esc((g.name+' '+g.tag).toLowerCase())}" data-grp="${g.grp}" data-arena="${g.arena?1:0}" data-cpu="${g.cpu?1:0}" data-two="${g.two?1:0}"><button class="gcard" data-g="${g.id}"><canvas></canvas><div><b>${g.name}</b><span>${g.tag}</span><small>${A.esc(g.best)}</small>${g.id===daily?'<small class="dbadge">☀ Today’s challenge</small>':''}${g.two?'<small class="dbadge two">2 players</small>':''}${A.needsGoldTix(g.id)?'<small class="dbadge gt">&#127903; Gold ticket</small>':''}<small class="dbadge grp">${g.arena?'⚔️ Arena ':''}Group ${g.grp}</small></div></button><button class="star" data-fav="${g.id}" aria-pressed="${fav.includes(g.id)}" aria-label="${fav.includes(g.id)?'Remove from':'Add to'} favourites">${fav.includes(g.id)?'★':'☆'}</button></div>`).join('');
  [...$('glist').children].forEach((w,i)=>{const b=w.querySelector('.gcard'),cv=b.querySelector('canvas'),r=cv.getBoundingClientRect(),cw=r.width||120,ch=r.height||86,d=fitCanvas(cv,cw,ch),c=cv.getContext('2d');
    c.setTransform(d*cw/120,0,0,d*ch/86,0,0);try{list[i].thumb(c,120,86);A.gloss(c,120,86)}catch(e){}
    b.onclick=()=>b.dataset.g==='classic'?openClassic():b.dataset.g==='blastonline'?openBlastOnline():A.open(b.dataset.g)});
  for(const st of $('glist').querySelectorAll('.star'))st.onclick=()=>{const id=st.dataset.fav,i=S.fav.indexOf(id);if(i>=0)S.fav.splice(i,1);else S.fav.push(id);A.save();A.sfx('click');renderGames()};
  filterGames()}
function filterGames(){const q=$('gsearch').value.trim().toLowerCase();let n=0;const byGrp=!q&&gf==='all',found=new Set(),G=S[arena?'agrp':'grp'],where=w=>(w.dataset.arena==='1'?'the Harbour Arena, Group ':'the main games, Group ')+w.dataset.grp;
  $('gtitle').textContent=arena?'⚔️ Harbour Arena':'Games';$('arenago').classList.toggle('on',arena);$('arenago').querySelector('b').textContent=arena?'⬅ Back to the other games':'⚔️ Harbour Arena';$('arenasub').textContent=arena?'Games on your own, 2 players and more':'Every game against CPUs is in here. Bet gold, beat the CPUs!';
  for(const b of $('ggrp').children)b.setAttribute('aria-selected',String(byGrp&&+b.dataset.grp===G));
  for(const b of $('gfilt').children)b.setAttribute('aria-selected',String(b.dataset.f===gf));
  for(const w of $('glist').children){const id=w.dataset.g,ok=(!q||w.dataset.n.includes(q))&&(gf==='all'||gf==='fav'&&S.fav.includes(id)||gf==='cpu'&&w.dataset.cpu==='1'||gf==='solo'&&w.dataset.cpu==='0'||gf==='two'&&w.dataset.two==='1')&&(!byGrp||+w.dataset.grp===G)&&(q||(w.dataset.arena==='1')===arena);w.hidden=!ok;if(ok){n++;found.add(where(w))}}
  const gi=$('ginfo');if(byGrp){const a=(G-1)*GS+1,tot=[...$('glist').children].filter(w=>(w.dataset.arena==='1')===arena).length;gi.textContent=`${arena?'Arena ':''}Group ${G} of ${NG}: games ${a} to ${Math.min(a+GS-1,tot)}`}
  else if(q&&n){const vis=[...$('glist').children].filter(w=>!w.hidden);const gs=[...found];gi.textContent=n===1?`${vis[0].querySelector('b').textContent} is in ${where(vis[0])}`:`Found ${n} games in ${gs.length>1?gs.slice(0,-1).join(', ')+' and '+gs.at(-1):gs[0]}`}
  else gi.textContent=q?'':arena?'Showing Arena games from every group':'Showing games from every group';
  const none=$('gnone');none.hidden=n>0;none.textContent=gf==='fav'&&!q?'No favourites yet. Tap the ☆ star on a game to add it here.':'No games match. Try another word.'}
$('gsearch').addEventListener('input',filterGames);
$('arenago').onclick=()=>{arena=!arena;A.sfx('click');$('gsearch').value='';gf='all';renderGames();$('arenago').scrollIntoView({block:'nearest'})};
for(const b of $('gfilt').children)b.onclick=()=>{gf=b.dataset.f;filterGames()};
function classicThumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffb07a');g.addColorStop(1,'#ffe2b0');c.fillStyle=g;c.fillRect(0,0,w,h);
  A.drawCrate(c,{x:20,y:40,w:40,h:22,c:'#33415c'});A.drawCrate(c,{x:66,y:8,w:34,h:20,c:'#c8553d'});c.fillStyle='#00000018';c.fillRect(66,28,34,60);
  c.fillStyle='#1f6f80d9';c.fillRect(0,64,w,30);c.strokeStyle='#d9f4f2';c.lineWidth=2;c.beginPath();for(let x=0;x<=w;x+=6)c.lineTo(x,64+Math.sin(x*.15)*2);c.stroke();
  c.save();c.translate(40,40);A.drawAvatar(c,{body:'#ffc93c',hat:'hood'},1,0,false);c.restore()}
function renderUpg(){
  const nu=A.nextUnlock();$('upgs').innerHTML=`<p class="sub nextun">&#128275; You're level <b>${A.level()}</b>. ${nu?`Next new power-up: <b>${A.esc(nu.name)}</b> at level ${nu.lv}. Play games to earn XP!`:'Every power-up is unlocked!'}</p>`+A.UPG.map((u,ui)=>{const lv=S.upg[u.id],n=u.cost.length,max=lv>=n,cost=u.cost[lv],lock=A.upgLocked(u);
    return(u.helper&&!A.UPG[ui-1].helper?`<h3 class="uhead">Automatic, helps you</h3><p class="sub">These work by themselves in every power-up game and help you instead of hitting the CPUs.</p>`:'')+(u.auto&&!u.helper&&!A.UPG[ui-1].auto?`<h3 class="uhead">Automatic, against CPUs</h3><p class="sub">These work by themselves in every power-up game. No button needed.</p>`:'')+(u.power&&!A.UPG[ui-1].power?`<h3 class="uhead">Power-ups against CPUs</h3><p class="sub">Work in Clock Climb, Raft Rumble, Shell Scramble, Harbour Regatta, Pier Tug-of-War, Dock Sprint, Snowball Showdown, Splash Dive, Cube Paint (both modes), Hot Puffer, Musical Crates, Kraken Showdown, King of the Pier, Lobster Hockey, Cannon Clash, Crab Soccer, Treasure Hunt, Coin Rain, Beach Volley, Pelican Gobble, Eel Trails, Crab Pong, Fish Keepaway and Crab Sumo.</p>`:'')+`<div class="urow"><div><b>${u.name}</b><p>${u.desc}</p><div class="pips" aria-label="Level ${lv} of ${n}">${Array.from({length:n},(_,i)=>`<i class="${i<lv?'on':''}"></i>`).join('')}</div></div>
      <button class="buyb${lock?' locked':''}" data-u="${u.id}" ${max||lock||S.gold<cost?'disabled':''}>${max?'Maxed':lock?`&#128274; Level ${u.lv}`:`<i class="coin"></i>${cost}`}</button></div>`}).join('');
  for(const b of $('upgs').querySelectorAll('.buyb'))b.onclick=()=>{const u=A.UPG.find(x=>x.id===b.dataset.u),lv=S.upg[u.id],cost=u.cost[lv];
    if(lv>=u.cost.length||S.gold<cost||A.upgLocked(u))return;S.gold-=cost;S.upg[u.id]++;A.sfx('buy');A.save();renderAll()};
}
function renderToday(){
  const d=A.dailyInfo(),g=d.game;
  $('dailyc').innerHTML=`<h3>\u2600 Daily challenge</h3><div class="drow"><canvas id="dthumb"></canvas><div><b>${g.name}</b><span>${A.esc(d.goal)}</span><span class="streak">&#128293; Streak: ${d.streak} day${d.streak===1?'':'s'}</span></div></div>${d.done?'<p class="ddone">Done for today! Come back tomorrow for a new one.</p>':`<p class="dprize">Prize: <i class="coin"></i> ${d.prize} gold + a mystery chest</p>`}<button class="go" id="dailygo">${d.done?'Play it again':'Play today\u2019s game'}</button>`;
  const c=$('dthumb'),dd=fitCanvas(c,96,69),x=c.getContext('2d');x.setTransform(dd*.8,0,0,dd*.8,0,0);try{g.thumb(x,120,86);A.gloss(x,120,86)}catch(e){}
  $('dailygo').onclick=()=>A.open(g.id,true);
  const Q=A.quests();
  $('qlist').innerHTML=Q.map((q,i)=>`<div class="qrow ${q.claimed?'claimed':''}"><div><b>${A.esc(q.text)}</b><div class="qbar"><i style="width:${Math.round(Math.min(1,q.p/q.n)*100)}%"></i></div><span>${Math.min(q.p,q.n)} / ${q.n} &middot; ${q.gold} gold + ${q.xp} XP</span></div>${q.claimed?'<em>&#10003;</em>':`<button class="buyb" data-q="${i}" ${q.done?'':'disabled'}>Claim</button>`}</div>`).join('')+`<p class="sub qnote">${S.quests.bonus?'All quests done today. New ones tomorrow!':'Claim all three for a bonus mystery chest.'}</p>`;
  for(const b of $('qlist').querySelectorAll('[data-q]'))b.onclick=()=>{const r=A.claimQuest(+b.dataset.q);if(!r)return;A.sfx('buy');A.toast(`<b>Quest claimed!</b> +${r.gold} gold, +${r.xp} XP${r.chest?' and a bonus mystery chest!':''}`);if(r.lv.to>r.lv.from){A.sfx('level');A.toast(`<b>Level up!</b> You are now level ${r.lv.to}`)}A.metaTrophies();renderAll()};
  $('chestn').textContent=S.chests;$('chestgo').classList.toggle('has',S.chests>0);
  const p=S.look.pet;$('petinfo').innerHTML=p&&p!=='none'?(()=>{const li=A.petLevelOf(S.petxp[p]||0);return`&#128062; ${A.esc(A.petName(p))} is pet level <b>${li.lv}</b>${li.need?` (${li.into}/${li.need} pet XP)`:' (max)'}: finds bonus gold after games and adds +${li.lv}% gold.`})():'Get a pet in the shop: pets level up as you play and find bonus gold.'}
function renderMuteHd(){const m=$('mutehd'),u=$('musichd');m.innerHTML=S.mute?'&#128263;':'&#128266;';m.title=m.ariaLabel=S.mute?'Sound is off: tap to turn it on':'Sound is on: tap to mute';m.setAttribute('aria-pressed',String(!S.mute));u.innerHTML=S.music?'&#127925;':'<s>&#127925;</s>';u.title=u.ariaLabel=S.music?'Music is on: tap to turn it off':'Music is off: tap to turn it on';u.setAttribute('aria-pressed',String(S.music));u.disabled=S.mute;A.renderMute&&A.renderMute()}
$('mutehd').onclick=()=>{A.setMute(!S.mute);renderMuteHd()};$('musichd').onclick=()=>{A.setMusic(!S.music);renderMuteHd()};
function renderPearls(){const box=$('pearlshop');if(!box)return;const items=[...A.HATS.filter(h=>h.pearl).map(h=>({n:h.name+' (hat)',p:h.pearl,key:h.id})),...A.BODIES.filter(b=>b[4]&&!b[5]).map(b=>({n:b[1]+' (coat)',p:b[4],key:'c:'+b[3]})),...A.FACES.filter(f=>f.pearl).map(f=>({n:f.name+' (face)',p:f.pearl,key:'f:'+f.id})),...A.PETS.filter(f=>f.pearl).map(f=>({n:f.name+' (pet)',p:f.pearl,key:'p:'+f.id}))];const cc=A.collectCount();
  box.innerHTML=`<p class="sub">&#129450; You have <b>${S.pearls}</b> pearl${S.pearls===1?'':'s'}. Pearls are rare! Earn them by playing: <b>2</b> every time you level up, <b>1</b> for each trophy, <b>2</b> for the daily challenge and <b>1</b> each time you beat the CPUs.</p>`+`<div class="collect"><b>Collection: ${cc.p}/${cc.pt} pearl items</b><div class="cbar"><i style="width:${Math.round(100*cc.p/cc.pt)}%"></i></div>`+A.PEARL_MS.map(([n,t],i)=>`<p>${(S.collect&&S.collect.p||0)>i?'&#9989;':'&#11036;'} <b>${n} items:</b> ${t}</p>`).join('')+`</div>`+`<h3 class="uhead">Pearl-only items</h3>`
   +items.map((it,i)=>{const own=S.owned.includes(it.key);return`<div class="urow"><div><b>${it.n}</b><p>${own?'You own this! Wear it from its tab.':'Only in the Pearl shop'}</p></div><button class="buyb pearlb" data-pi="${i}" ${own||S.pearls<it.p?'disabled':''}>${own?'Owned':'&#129450; '+it.p}</button></div>`}).join('')
   +`<h3 class="uhead">Swap pearls</h3>`+A.PEARL_SWAPS.map(([n,p],i)=>`<div class="urow"><div><b>${n}</b><p>Costs ${p} pearl${p>1?'s':''}</p></div><button class="buyb pearlb" data-ps="${i}" ${S.pearls<p?'disabled':''}>&#129450; ${p}</button></div>`).join('');
  for(const b of box.querySelectorAll('[data-pi]'))b.onclick=()=>{const it=items[+b.dataset.pi];if(S.owned.includes(it.key)||S.pearls<it.p)return;S.pearls-=it.p;S.owned.push(it.key);A.sfx('rare');A.save();A.toast&&A.toast(`<b>${it.n}</b> is yours!`);A.afterBuy();renderAll()};
  for(const b of box.querySelectorAll('[data-ps]'))b.onclick=()=>{const [n,p,f]=A.PEARL_SWAPS[+b.dataset.ps];if(S.pearls<p)return;S.pearls-=p;f();A.sfx('buy');A.save();renderAll()}}
function renderGems(){const box=$('gemshop');if(!box)return;const items=[...A.HATS.filter(h=>h.gem).map(h=>({n:h.name+' (hat)',p:h.gem,key:h.id})),...A.BODIES.filter(b=>b[5]).map(b=>({n:b[1]+' (coat)',p:b[4],key:'c:'+b[3]})),...A.FACES.filter(f=>f.gem).map(f=>({n:f.name+' (face)',p:f.gem,key:'f:'+f.id})),...A.PETS.filter(f=>f.gem).map(f=>({n:f.name+' (pet)',p:f.gem,key:'p:'+f.id}))];const cc=A.collectCount();
  box.innerHTML=`<p class="sub">&#128142; You have <b>${S.gems}</b> gem${S.gems===1?'':'s'}. Gems are <b>super rare</b>! You get one every 5th level, every 5th trophy, the first time you finish each big adventure game, or by swapping 20 pearls in the Pearls tab.</p>`+`<div class="collect"><b>Collection: ${cc.g}/${cc.gt} gem items</b><div class="cbar"><i style="width:${Math.round(100*cc.g/cc.gt)}%"></i></div>`+A.GEM_MS.map(([n,t],i)=>`<p>${(S.collect&&S.collect.g||0)>i?'&#9989;':'&#11036;'} <b>${n} items:</b> ${t}</p>`).join('')+`</div>`+`<h3 class="uhead">Gem vault</h3>`
   +items.map((it,i)=>{const own=S.owned.includes(it.key);return`<div class="urow"><div><b>${it.n}</b><p>${own?'You own this! Wear it from its tab.':'Only in the Gem vault'}</p></div><button class="buyb gemb" data-gi="${i}" ${own||S.gems<it.p?'disabled':''}>${own?'Owned':'&#128142; '+it.p}</button></div>`}).join('')
   +`<h3 class="uhead">Swap a gem</h3>`+A.GEM_SWAPS.map(([n,p],i)=>`<div class="urow"><div><b>${n}</b><p>Costs ${p} gem</p></div><button class="buyb gemb" data-gs="${i}" ${S.gems<p?'disabled':''}>&#128142; ${p}</button></div>`).join('');
  for(const b of box.querySelectorAll('[data-gi]'))b.onclick=()=>{const it=items[+b.dataset.gi];if(S.owned.includes(it.key)||S.gems<it.p)return;S.gems-=it.p;S.owned.push(it.key);A.sfx('rare');A.save();A.toast&&A.toast(`<b>${it.n}</b> is yours!`);A.afterBuy();renderAll()};
  for(const b of box.querySelectorAll('[data-gs]'))b.onclick=()=>{const [n,p,f]=A.GEM_SWAPS[+b.dataset.gs];if(S.gems<p)return;S.gems-=p;f();A.sfx('buy');A.save();renderAll()}}
function renderGoldTix(){const box=$('gtixshop');box.innerHTML=`<p class="sub">You have <b>${S.goldTix}</b> gold ticket${S.goldTix===1?'':'s'} &#127903; and <b>${S.tickets}</b> tickets &#127915;.</p><p class="sub">Gold tickets let you play the big adventure games: ${A.GOLD_GAMES.filter(A.needsGoldTix).map(id=>(A.games.find(g=>g.id===id)||{}).name).filter(Boolean).filter((n,i,a)=>a.indexOf(n)===i).join(', ')}. Each play costs 1.</p><p class="sub">Regular tickets &#127915; are free: win 5 in any game without CPUs, and spend 1 on each game against CPUs.</p>`+A.GOLD_PACKS.map(([n,c],i)=>`<div class="urow"><div><b>&#127903; ${n} gold ticket${n>1?'s':''}</b><p>${n>1?'Save '+(n*60-c)+' gold!':'One adventure'}</p></div><button class="buyb" data-gt="${i}" ${S.gold<c?'disabled':''}><i class="coin"></i>${c}</button></div>`).join('');
  for(const b of box.querySelectorAll('[data-gt]'))b.onclick=()=>{const [n,c]=A.GOLD_PACKS[+b.dataset.gt];if(S.gold<c)return;S.gold-=c;S.goldTix+=n;A.sfx('buy');A.save();renderAll()}}
function renderTrack(){const box=$('trackshop');if(!box)return;const T=A.track(),ready=A.trackReady(),into=Math.min(A.TRACK_STEP,T.pts-(T.claimed+Math.max(0,ready))*A.TRACK_STEP);
  const th=A.trackTheme();let h=`<div class="trackhead" style="--tc:${th.col}"><b>${th.icon} ${th.name} treasure track</b><span>Track ${(T.season-1)%A.TRACK_THEMES.length+1} of ${A.TRACK_THEMES.length}${T.season>A.TRACK_THEMES.length?' &middot; lap '+Math.ceil(T.season/A.TRACK_THEMES.length):''}</span><p>${th.intro}</p></div><p class="sub">Every game you play gives you stars. Every ${A.TRACK_STEP} stars opens the next prize. Finish all ${A.TRACK_LEN} for the <b>${th.hatName}</b>, then a new track with a new theme starts! Next up: ${A.trackTheme(T.season+1).icon} ${A.trackTheme(T.season+1).name}.</p><p class="sub">Stars: <b>${T.pts}</b> &middot; Prizes claimed: <b>${T.claimed}/${A.TRACK_LEN}</b>${ready>0?` &middot; <b>${ready} ready!</b>`:''}</p>`;
  if(ready>0)h+=`<button class="buyb trackclaim" id="trclaim">Claim prize ${T.claimed+1}</button>`;else h+=`<div class="cbar"><i style="width:${Math.round(100*Math.max(0,into)/A.TRACK_STEP)}%"></i></div><p class="sub">${A.TRACK_STEP-Math.max(0,into)} more stars to prize ${T.claimed+1}.</p>`;
  h+=`<div class="track" style="--tc:${th.col}">`+''+Array.from({length:A.TRACK_LEN},(_,k)=>{const i=k+1,[ic,txt]=A.trackReward(i),st=i<=T.claimed?'done':i<=T.claimed+ready?'ready':'';return`<div class="tstep ${st}" title="${txt}"><span>${i}</span><b>${ic}</b><small>${txt}</small>${st==='done'?'<em>&#10003;</em>':''}</div>`}).join('')+'</div>';
  box.innerHTML=h;const b=$('trclaim');if(b)b.onclick=()=>{const r=A.claimTrack();if(!r)return;A.sfx(r.i%10===0||r.lap?'rare':'chest');A.toast&&A.toast(`<b>Prize ${r.i}:</b> ${r.r[1]}!${r.lap?` You finished the track! Next: the <b>${A.trackTheme().name}</b> treasure track!`:''}`);A.afterBuy();renderAll()};
  const tb=document.querySelector('#tabs [data-t="track"]');if(tb)tb.innerHTML='&#128506; Track'+(ready>0?' <i class="dotnew"></i>':'')}
function renderGold(){renderTrack();if($('tixv'))$('tixv').textContent=S.tickets;if($('pearlv'))$('pearlv').textContent=S.pearls;if($('gemv'))$('gemv').textContent=S.gems;renderPearls();renderGems();if($('gtixv'))$('gtixv').textContent=S.goldTix;if($('gtixshop'))renderGoldTix();$('goldv').textContent=$('goldv2').textContent=$('goldv3').textContent=$('goldv4').textContent=S.gold;if(S.gold>shown)for(const p of [purse,spurse]){p.classList.remove('pop');void p.offsetWidth;p.classList.add('pop')}shown=S.gold}
let tf='all';
function renderTrophies(){const T=A.TROPHIES,n=T.filter(t=>S.trophies[t.id]).length;$('tcount').textContent=n+' of '+T.length+' earned';$('tcount2').textContent=n+'/'+T.length;$('tbarf').style.width=Math.round(n/T.length*100)+'%';
  for(const b of $('ttabs').children)b.setAttribute('aria-pressed',String(b.dataset.f===tf));
  const L=T.filter(t=>tf==='all'||(tf==='got')===!!S.trophies[t.id]);
  $('tlist').innerHTML=(L.length?'':'<p class="sub">'+(tf==='got'?'No trophies yet. Go play!':'You have them all!')+'</p>')+L.map(t=>{const got=!!S.trophies[t.id];return`<div class="tr ${got?'got':''}"><i>${got?'\u2713':'?'}</i><div><b>${t.name}</b><span>${t.desc} \u00b7 ${t.gold} gold</span></div></div>`}).join('')}
function renderLevel(){const li=A.levelOf(S.xp);$('lvv').textContent='Lv '+li.lv;$('xpf').style.width=Math.round(li.into/li.need*100)+'%';$('xpt').textContent=li.into+' / '+li.need+' XP';const nu=A.nextUnlock();$('lvv').title=nu?`Next power-up: ${nu.name} at level ${nu.lv}`:'All power-ups unlocked'}
function renderPad(){A.applyPad();const b=$('padtog');b.innerHTML='&#127918; Buttons: '+(S.pad?'On':'Off');b.setAttribute('aria-pressed',String(!!S.pad));b.title=S.pad?'On-screen buttons are shown under each game. Click to hide them if you use a keyboard.':'On-screen buttons are hidden. Click to show them so you can play without a keyboard.'}
$('padtog').onclick=()=>{S.pad=!S.pad;A.save();renderPad()};
function renderTixTog(){const on=A.tixOn(),b=$('tixtog');b.innerHTML='&#127915; Tickets: '+(on?'On (+50 gold a game)':'Off');b.setAttribute('aria-pressed',String(on));b.title=on?'Tickets are on: CPU games cost a ticket, adventure games cost a gold ticket, and every game gives 50 bonus gold. Click to turn tickets off.':'Tickets are off: every game is free to play, but no 50 bonus gold. Click to turn tickets on.';for(const el of document.querySelectorAll('.tixp'))el.hidden=!on}
$('tixtog').onclick=()=>{S.tixOn=!A.tixOn();A.save();renderAll()};
function renderAll(){renderPad();renderTixTog();renderMuteHd();renderLevel();renderGold();renderLocker();renderUpg();renderTrophies();renderToday()}
A.renderAll=()=>renderAll();A.renderGold=()=>renderGold();
A.refreshHub=renderAll;

let tab='coats';
function showTab(t){tab=t;for(const b of $('tabs').children)b.setAttribute('aria-selected',String(b.dataset.t===t));
  for(const p of document.querySelectorAll('#shop .pane'))p.hidden=p.dataset.p!==t;
  if(t==='track')renderTrack();if(t!=='upgs')renderLocker()}// canvases in a hidden pane can't size themselves, so redraw on show
for(const b of $('tabs').children)b.onclick=()=>showTab(b.dataset.t);
function openShop(){$('hub').hidden=true;$('shop').hidden=false;$('shop').scrollTop=0;showTab(tab);renderAll()}
function closeShop(){$('shop').hidden=true;$('hub').hidden=false;renderAll()}
$('shopgo').onclick=$('shophd').onclick=openShop;$('sback').onclick=closeShop;
A.openShop=openShop;
function chestModal(){const M=$('modal'),mc=$('mcard');M.hidden=false;
  if(S.chests<=0){mc.innerHTML='<h2>No chests yet</h2><p>Win games against CPUs, finish the daily challenge, or claim all three quests to earn mystery chests.</p><div class="row"><button class="go" id="mclose">OK</button></div>';$('mclose').onclick=()=>{M.hidden=true};return}
  mc.innerHTML=`<h2>Mystery chest</h2><div class="chest shake"><i></i></div><p>You have ${S.chests} chest${S.chests===1?'':'s'}.</p><div class="row"><button class="go" id="mopen">Open it!</button><button class="alt" id="mclose">Later</button></div>`;
  $('mclose').onclick=()=>{M.hidden=true;renderAll()};
  $('mopen').onclick=()=>{const it=A.openChest();if(!it)return;A.sfx('chest');const [rn,rc]=A.RARITY[it.r]||A.RARITY.common;if(it.r==='epic')setTimeout(()=>A.sfx('rare'),500);
    mc.innerHTML=`<div class="chest open" style="--rar:${rc}"><i></i></div><p class="rar" style="background:${rc}">${rn}</p><canvas id="mprev"></canvas><h2>${A.esc(it.name)}</h2>${it.text?`<p>${A.esc(it.text)}</p>`:''}<div class="row">${['coat','hat','face','pet'].includes(it.kind)?'<button class="go" id="mwear">Wear it</button>':''}${it.kind==='home'?'<button class="go" id="mhome">Put it in my home</button>':''}${S.chests>0?`<button class="alt" id="magain">Open another (${S.chests})</button>`:''}<button class="alt" id="mclose">Close</button></div>`;
    const c=$('mprev'),d=fitCanvas(c,120,90),x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);
    if(it.kind==='home'){const h=A.HOME.find(z=>z.id===it.id);x.translate(60,h.wall?45:84);h.draw(x,0,0)}
    else if(it.kind==='pet'){const fly=['gull','dragon','ghost','jelly','bee','owl','phoenix','comet','ufo','parrot','starwhale','icedragon','manta'].includes(it.id);x.translate(60,fly?118:64);x.scale(2.4,2.4);A.drawPet(x,it.id,1)}
    else if(it.kind==='gold'||it.kind==='treat'){x.font='400 54px "Lilita One",sans-serif';x.textAlign='center';x.fillText(it.kind==='gold'?'\u{1FA99}':'\u{1F9B4}',60,66)}
    else{const L={...S.look,pet:'none'};if(it.kind==='coat'){L.body=it.c;L.coat=it.pat||''}if(it.kind==='hat')L.hat=it.id;if(it.kind==='face')L.face=it.id;x.translate(60,84);x.scale(2.4,2.4);A.drawAvatar(x,L,1,0)}
    A.metaTrophies();
    if($('mwear'))$('mwear').onclick=()=>{A.wearChestItem(it);A.sfx('click');$('modal').hidden=true;renderAll()};
    if($('mhome'))$('mhome').onclick=()=>{$('modal').hidden=true;A.openHome&&A.openHome(it.id)};
    if($('magain'))$('magain').onclick=chestModal;$('mclose').onclick=()=>{M.hidden=true;renderAll()}}}
$('chestgo').onclick=chestModal;A.chestModal=chestModal;
$('tourgo').onclick=()=>A.startTour();$('rushgo').onclick=()=>A.open('rush',true);
$('rnd').onclick=()=>{const L=A.games.filter(g=>!g.hidden&&A.CPU_GAMES.includes(g.id)===arena);A.open(L[Math.floor(Math.random()*L.length)].id)};
for(const b of $('ttabs').children)b.onclick=()=>{tf=b.dataset.f;renderTrophies()};
function openTrophies(){$('hub').hidden=true;$('troph').hidden=false;$('troph').scrollTop=0;renderAll()}
$('trogo').onclick=$('trophd').onclick=openTrophies;
$('tback').onclick=()=>{$('troph').hidden=true;$('hub').hidden=false;renderAll()};
// Frames load with location.replace so they don't add steps to the browser's Back button
const setFrame=(id,src)=>$(id).contentWindow.location.replace(new URL(src,location.href).href);
function openFrame(src,title){$('hub').hidden=true;$('classic').hidden=false;$('ctitle').textContent=title;$('cframe').title=title;setFrame('cframe',src);A.music&&A.music('play');setTimeout(()=>$('cframe').focus(),300)}
function openClassic(){A.showLink&&A.showLink('classic');openFrame('classic/index.html?pad='+(S.pad?1:0),'Tide Climb classic')}
// Blast Grid online is the standalone Blast Grid site (it has the online lobby), shown in a frame like Tide Climb classic.
const BLAST_ONLINE='https://gamesr0ck.github.io/blast-grid/';
function blastOnlineThumb(c,w,h){const g=A.games&&A.games.find(x=>x.id==='blastgrid');if(g)g.thumb(c,w,h);
  c.fillStyle='#0e2f3ad9';c.beginPath();c.roundRect(w-40,6,34,30,8);c.fill();c.strokeStyle='#ffc93c';c.lineWidth=2.5;c.lineCap='round';
  for(const r of[6,11,16]){c.beginPath();c.arc(w-23,30,r,-Math.PI*.8,-Math.PI*.2);c.stroke()}c.fillStyle='#ffc93c';c.beginPath();c.arc(w-23,30,2.5,0,7);c.fill()}
function openBlastOnline(){A.showLink&&A.showLink('blastonline');$('hub').hidden=true;$('bgonline').hidden=false;setFrame('bgframe',BLAST_ONLINE);setTimeout(()=>$('bgframe').focus(),300)}
$('homego').onclick=$('homehd').onclick=()=>A.openHome&&A.openHome();
// Close whichever framed game is open
A.closeFrame=()=>{for(const [sec,fr] of[['classic','cframe'],['bgonline','bgframe']])if(!$(sec).hidden){setFrame(fr,'about:blank');$(sec).hidden=true;$('hub').hidden=false;A.music&&A.music('hub');A.showLink&&A.showLink('');renderAll()}};
$('bgback').onclick=$('cback').onclick=A.closeFrame;
A.FRAMED={classic:openClassic,blastonline:openBlastOnline};

renderAll();requestAnimationFrame(stageLoop);
})();
