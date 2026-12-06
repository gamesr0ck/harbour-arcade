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
function stageLoop(now){if(!$('hub').hidden)drawStage(now,$('avc'));if(!$('shop').hidden)drawStage(now,$('svc'));requestAnimationFrame(stageLoop)}

const SWBG={stripes:c=>`repeating-linear-gradient(180deg,${c} 0 6px,#f4f1e8 6px 9px)`,fade:()=>'linear-gradient(#c46a8a,#ffc93c)',gold:()=>'radial-gradient(circle at 35% 30%,#fff3b8,#d9b23c 55%,#a8821f)',dots:c=>`radial-gradient(#f4f1e8 2.5px,transparent 3px) 0 0/11px 11px,${c}`,rainbow:()=>'linear-gradient(#e8602c,#ffc93c,#7b9e62,#5b7fd1,#c46a8a)',galaxy:()=>'radial-gradient(#fff 1px,transparent 1.5px) 0 0/9px 9px,radial-gradient(circle at 60% 60%,#c46a8a,#2b2a5c 60%)',lava:()=>'linear-gradient(135deg,#c8553d 40%,#ffc93c 45%,#c8553d 50%,#7a2f22)',frost:()=>'radial-gradient(circle at 30% 30%,#fff,#9ad0f0 60%)',zebra:()=>'repeating-linear-gradient(160deg,#f4f1e8 0 6px,#14303a 6px 10px)',checker:()=>'conic-gradient(#c8553d 25%,#f4f1e8 0 50%,#c8553d 0 75%,#f4f1e8 0) 0 0/12px 12px',hearts:()=>'radial-gradient(#ffd1dc 2.5px,transparent 3px) 0 0/10px 10px,#c46a8a',leopard:()=>'radial-gradient(#6b4a36 2px,transparent 2.6px) 0 0/9px 9px,radial-gradient(#6b4a36 1.6px,transparent 2px) 4px 5px/9px 9px,#f2a541',scales:()=>'radial-gradient(circle at 50% 0,transparent 3px,#7fd3c6 3.5px,transparent 4.5px) 0 0/8px 6px,#2a9d8f',tux:()=>'linear-gradient(90deg,#14303a 35%,#f4f1e8 35% 65%,#14303a 65%)',stars:()=>'radial-gradient(#ffe48a 1.5px,transparent 2px) 0 0/10px 10px,#2b2a5c',pinstripe:()=>'repeating-linear-gradient(90deg,#33415c 0 5px,#f4f1e866 5px 6px)',melon:()=>'radial-gradient(circle,#e8466a 55%,#f4f1e8 56% 62%,#7b9e62 63%)',plaid:()=>'repeating-linear-gradient(90deg,#14303a55 0 4px,transparent 4px 10px),repeating-linear-gradient(0deg,#14303a55 0 4px,transparent 4px 10px),#c8553d',neon:()=>'linear-gradient(135deg,#2b2a5c 40%,#ff8fb1 40% 46%,#2b2a5c 46% 60%,#7fd3c6 60% 66%,#2b2a5c 66%)',lighthouse:()=>'linear-gradient(#f4f1e8 25%,#c8553d 25% 45%,#f4f1e8 45% 65%,#c8553d 65% 85%,#f4f1e8 85%)',coral:()=>'radial-gradient(circle at 30% 70%,#e8466a 3px,transparent 4px) 0 0/12px 12px,#ff8fb1',tiger:()=>'repeating-linear-gradient(100deg,#f2a541 0 7px,#14303a 7px 10px)',starry:()=>'radial-gradient(circle at 30% 30%,#ffe48a 1px,transparent 2px) 0 0/8px 8px,#2b2a5c',waves:()=>'repeating-radial-gradient(circle at 50% 120%,#2a8a96 0 4px,#bfe9ee 4px 5px)',candy:()=>'repeating-linear-gradient(135deg,#e8466a 0 5px,#fff 5px 9px)',robot:()=>'linear-gradient(#d8dde2,#9aa7b4)',flowers:()=>'radial-gradient(#ff8fb1 2.5px,transparent 3px) 0 0/11px 11px,radial-gradient(#ffe48a 2px,transparent 2.6px) 5px 5px/11px 11px,#7b9e62',bolt:()=>'linear-gradient(115deg,#5b7fd1 45%,#ffe48a 46% 54%,#5b7fd1 55%)',sunrise:()=>'linear-gradient(#e8466a 30%,#ffe48a 30% 70%,#5b7fd1 70%)',mermaid:()=>'linear-gradient(#c46a8a 50%,#2a9d8f 50%)',camo:()=>'radial-gradient(circle at 30% 30%,#4f6b3e 6px,transparent 7px),radial-gradient(circle at 70% 60%,#a3b07a 5px,transparent 6px),#7b9e62'};
function renderBodies(){
  $('bodies').innerHTML=A.BODIES.map(([c,n,cost,pat],i)=>{const key='c:'+(pat||c),own=!cost||S.owned.includes(key),on=S.look.body===c&&(S.look.coat||'')===(pat||'');
    return`<button style="background:${pat?SWBG[pat](c):c}" aria-label="${n}${own?'':', '+cost+' gold'}" title="${n}${own?'':' ('+cost+' gold)'}" aria-pressed="${on}" data-i="${i}" ${own?'':`data-cost="${cost}"`} ${!own&&S.gold<cost?'disabled':''}></button>`}).join('');
  for(const b of $('bodies').children)b.onclick=()=>{const [c,,cost,pat]=A.BODIES[+b.dataset.i],key='c:'+(pat||c);
    if(cost&&!S.owned.includes(key)){if(S.gold<cost)return;S.gold-=cost;S.owned.push(key)}
    S.look.body=c;S.look.coat=pat||'';A.save();renderAll()};
}
function renderFaces(){
  const box=$('faces');
  box.innerHTML=A.FACES.map(f=>{const own=!f.cost||S.owned.includes('f:'+f.id),on=(S.look.face||'plain')===f.id;
    return`<button data-f="${f.id}" aria-pressed="${on}" class="${own?'':'buy'}" ${!own&&S.gold<f.cost?'disabled':''}><canvas></canvas>${f.name}<em>${on?'Wearing':own?'Owned':`Buy for ${f.cost} gold`}</em></button>`}).join('');
  for(const b of box.children){const cv=b.querySelector('canvas'),d=fitCanvas(cv,60,46),c=cv.getContext('2d');
    c.setTransform(d*2.2,0,0,d*2.2,0,0);c.translate(13.6,30);A.drawAvatar(c,{...S.look,face:b.dataset.f,hat:'none',pet:'none'},1,0,false);
    b.onclick=()=>{const f=A.FACES.find(x=>x.id===b.dataset.f);if(f.cost&&!S.owned.includes('f:'+f.id)){if(S.gold<f.cost)return;S.gold-=f.cost;S.owned.push('f:'+f.id)}
      S.look.face=f.id;A.save();renderAll()}}
}
function renderHats(){
  const box=$('hats');
  box.innerHTML=A.HATS.map(h=>{const lock=h.lv&&A.level()<h.lv,own=S.owned.includes(h.id)||(h.lv&&!lock),on=S.look.hat===h.id,afford=S.gold>=h.cost&&!lock;
    const note=on?'Wearing':own?'Owned':lock?`Reach level ${h.lv}`:`Buy for ${h.cost} gold`;
    return`<button data-h="${h.id}" aria-pressed="${on}" class="${own?'':'buy'}" ${!own&&!afford?'disabled':''}><canvas></canvas>${h.name}<em>${note}</em></button>`}).join('');
  for(const b of box.children){
    const cv=b.querySelector('canvas'),d=fitCanvas(cv,60,46),c=cv.getContext('2d');
    c.setTransform(d*1.5,0,0,d*1.5,0,0);c.translate(20,30);A.drawAvatar(c,{...S.look,hat:b.dataset.h,pet:'none'},1,0,false);
    b.onclick=()=>{const h=A.HATS.find(x=>x.id===b.dataset.h);
      if(h.lv){if(A.level()<h.lv)return}else if(!S.owned.includes(h.id)){if(S.gold<h.cost)return;S.gold-=h.cost;S.owned.push(h.id)}
      S.look.hat=h.id;A.save();renderAll()};
  }
}
function renderPets(){
  const box=$('pets');
  box.innerHTML=A.PETS.map(f=>{const lock=f.lv&&A.level()<f.lv,own=!lock&&(!f.cost||S.owned.includes('p:'+f.id)),on=(S.look.pet||'none')===f.id;
    return`<button data-p="${f.id}" aria-pressed="${on}" class="${own?'':'buy'}" ${lock||(!own&&S.gold<f.cost)?'disabled':''}><canvas></canvas>${f.name}<em>${on?'With you':own?'Owned':lock?`Reach level ${f.lv}`:`Buy for ${f.cost} gold`}</em></button>`}).join('');
  for(const b of box.children){const cv=b.querySelector('canvas'),d=fitCanvas(cv,60,46),c=cv.getContext('2d');
    c.setTransform(d*2,0,0,d*2,0,0);c.translate(15,['gull','dragon','ghost','jelly','bee','owl','phoenix','comet','ufo','parrot','starwhale','icedragon','manta'].includes(b.dataset.p)?36:20);A.drawPet(c,b.dataset.p,1);
    b.onclick=()=>{const f=A.PETS.find(x=>x.id===b.dataset.p);if(f.lv&&A.level()<f.lv)return;if(f.cost&&!S.owned.includes('p:'+f.id)){if(S.gold<f.cost)return;S.gold-=f.cost;S.owned.push('p:'+f.id)}
      S.look.pet=f.id;A.save();renderAll()}}
}
function renderLocker(){renderBodies();renderHats();renderFaces();renderPets();renderGames()}
function renderGames(){
  const list=A.games.filter(g=>!g.hidden).map(g=>({id:g.id,name:g.name,tag:g.tag,best:S.best[g.id]?'Best: '+g.fmt(S.best[g.id]):'Not played yet',thumb:g.thumb}));
  list.push({id:'classic',name:'Tide Climb classic',tag:'The original: falling containers and a rising tide. No gold, just bragging rights.',best:'Original game',thumb:classicThumb});
  $('glist').innerHTML=list.map(g=>`<button class="gcard" data-g="${g.id}"><canvas></canvas><div><b>${g.name}</b><span>${g.tag}</span><small>${A.esc(g.best)}</small></div></button>`).join('');
  [...$('glist').children].forEach((b,i)=>{const cv=b.querySelector('canvas'),r=cv.getBoundingClientRect(),cw=r.width||120,ch=r.height||86,d=fitCanvas(cv,cw,ch),c=cv.getContext('2d');
    c.setTransform(d*cw/120,0,0,d*ch/86,0,0);list[i].thumb(c,120,86);
    b.onclick=()=>b.dataset.g==='classic'?openClassic():A.open(b.dataset.g)});
}
function classicThumb(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffb07a');g.addColorStop(1,'#ffe2b0');c.fillStyle=g;c.fillRect(0,0,w,h);
  A.drawCrate(c,{x:20,y:40,w:40,h:22,c:'#33415c'});A.drawCrate(c,{x:66,y:8,w:34,h:20,c:'#c8553d'});c.fillStyle='#00000018';c.fillRect(66,28,34,60);
  c.fillStyle='#1f6f80d9';c.fillRect(0,64,w,30);c.strokeStyle='#d9f4f2';c.lineWidth=2;c.beginPath();for(let x=0;x<=w;x+=6)c.lineTo(x,64+Math.sin(x*.15)*2);c.stroke();
  c.save();c.translate(40,40);A.drawAvatar(c,{body:'#ffc93c',hat:'hood'},1,0,false);c.restore()}
function renderUpg(){
  $('upgs').innerHTML=A.UPG.map((u,ui)=>{const lv=S.upg[u.id],n=u.cost.length,max=lv>=n,cost=u.cost[lv];
    return(u.auto&&!A.UPG[ui-1].auto?`<h3 class="uhead">Automatic, against CPUs</h3><p class="sub">These work by themselves in every power-up game. No button needed.</p>`:'')+(u.power&&!A.UPG[ui-1].power?`<h3 class="uhead">Power-ups against CPUs</h3><p class="sub">Work in Clock Climb, Raft Rumble, Shell Scramble, Harbour Regatta, Pier Tug-of-War, Dock Sprint, Snowball Showdown, Splash Dive, Cube Paint (both modes), Hot Puffer, Musical Crates, Kraken Showdown, King of the Pier, Lobster Hockey, Cannon Clash, Crab Soccer, Treasure Hunt, Coin Rain, Beach Volley, Pelican Gobble, Eel Trails, Crab Pong, Fish Keepaway and Crab Sumo.</p>`:'')+`<div class="urow"><div><b>${u.name}</b><p>${u.desc}</p><div class="pips" aria-label="Level ${lv} of ${n}">${Array.from({length:n},(_,i)=>`<i class="${i<lv?'on':''}"></i>`).join('')}</div></div>
      <button class="buyb" data-u="${u.id}" ${max||S.gold<cost?'disabled':''}>${max?'Maxed':`<i class="coin"></i>${cost}`}</button></div>`}).join('');
  for(const b of $('upgs').querySelectorAll('.buyb'))b.onclick=()=>{const u=A.UPG.find(x=>x.id===b.dataset.u),lv=S.upg[u.id],cost=u.cost[lv];
    if(lv>=u.cost.length||S.gold<cost)return;S.gold-=cost;S.upg[u.id]++;A.save();renderAll()};
}
function renderGold(){$('goldv').textContent=$('goldv2').textContent=$('goldv3').textContent=S.gold;if(S.gold>shown)for(const p of [purse,spurse]){p.classList.remove('pop');void p.offsetWidth;p.classList.add('pop')}shown=S.gold}
let tf='all';
function renderTrophies(){const T=A.TROPHIES,n=T.filter(t=>S.trophies[t.id]).length;$('tcount').textContent=n+' of '+T.length+' earned';$('tcount2').textContent=n+'/'+T.length;$('tbarf').style.width=Math.round(n/T.length*100)+'%';
  for(const b of $('ttabs').children)b.setAttribute('aria-pressed',String(b.dataset.f===tf));
  const L=T.filter(t=>tf==='all'||(tf==='got')===!!S.trophies[t.id]);
  $('tlist').innerHTML=(L.length?'':'<p class="sub">'+(tf==='got'?'No trophies yet. Go play!':'You have them all!')+'</p>')+L.map(t=>{const got=!!S.trophies[t.id];return`<div class="tr ${got?'got':''}"><i>${got?'\u2713':'?'}</i><div><b>${t.name}</b><span>${t.desc} \u00b7 ${t.gold} gold</span></div></div>`}).join('')}
function renderLevel(){const li=A.levelOf(S.xp);$('lvv').textContent='Lv '+li.lv;$('xpf').style.width=Math.round(li.into/li.need*100)+'%';$('xpt').textContent=li.into+' / '+li.need+' XP'}
function renderPad(){A.applyPad();const b=$('padtog');b.innerHTML='&#127918; Buttons: '+(S.pad?'On':'Off');b.setAttribute('aria-pressed',String(!!S.pad));b.title=S.pad?'On-screen buttons are shown under each game. Click to hide them if you use a keyboard.':'On-screen buttons are hidden. Click to show them so you can play without a keyboard.'}
$('padtog').onclick=()=>{S.pad=!S.pad;A.save();renderPad()};
function renderAll(){renderPad();renderLevel();renderGold();renderLocker();renderUpg();renderTrophies()}
A.refreshHub=renderAll;

let tab='coats';
function showTab(t){tab=t;for(const b of $('tabs').children)b.setAttribute('aria-selected',String(b.dataset.t===t));
  for(const p of document.querySelectorAll('#shop .pane'))p.hidden=p.dataset.p!==t;
  if(t!=='upgs')renderLocker()}// canvases in a hidden pane can't size themselves, so redraw on show
for(const b of $('tabs').children)b.onclick=()=>showTab(b.dataset.t);
function openShop(){$('hub').hidden=true;$('shop').hidden=false;$('shop').scrollTop=0;showTab(tab);renderAll()}
function closeShop(){$('shop').hidden=true;$('hub').hidden=false;renderAll()}
$('shopgo').onclick=$('shophd').onclick=openShop;$('sback').onclick=closeShop;
A.openShop=openShop;
$('rnd').onclick=()=>{const L=A.games.filter(g=>!g.hidden);A.open(L[Math.floor(Math.random()*L.length)].id)};
for(const b of $('ttabs').children)b.onclick=()=>{tf=b.dataset.f;renderTrophies()};
function openTrophies(){$('hub').hidden=true;$('troph').hidden=false;$('troph').scrollTop=0;renderAll()}
$('trogo').onclick=$('trophd').onclick=openTrophies;
$('tback').onclick=()=>{$('troph').hidden=true;$('hub').hidden=false;renderAll()};
function openClassic(){$('hub').hidden=true;$('classic').hidden=false;$('cframe').src='classic/index.html?pad='+(S.pad?1:0);setTimeout(()=>$('cframe').focus(),300)}
$('cback').onclick=()=>{$('cframe').src='about:blank';$('classic').hidden=true;$('hub').hidden=false;renderAll()};

renderAll();requestAnimationFrame(stageLoop);
})();
