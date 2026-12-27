// Trading with a friend, over the same direct link as online games (net.js). Both players put things on the table, then each must press Confirm 10 times.
// Any change to either side sets both counts back to 0. There is no server, so each side checks everything itself just before the swap.
// Things are named by where they are kept: 'o:' + key in S.owned (hats, 'c:' coats, 'f:' faces, 'p:' pets), 'h:' + furniture, 's:' + sticker.
(()=>{
const A=Arcade,SAFE=ArcadeSafe,S=A.S,esc=A.esc,NEED=10,MAXGOLD=1000,MAXITEMS=6,WAIT=700;
// ---------- what can be traded ----------
// Level rewards, earned-only items (Arena, events, treasure track) and free items stay with their owner.
const free=x=>x&&(x.cost>0||x.pearl||x.gem)&&!x.lv&&!x.earn;
function info(t){if(typeof t!=='string')return null;const k=t.slice(2);
  if(t.startsWith('h:')){const d=A.HOME.find(x=>x.id===k);return d&&{t,name:d.name,kind:'Furniture',cost:d.cost||0,rare:!!d.chest,home:d}}
  if(t.startsWith('s:')){const i=/^s_\d+$/.test(k)?+k.slice(2):-1,d=A.SHOPSTK[i];return d&&{t,name:d[1]+' sticker',kind:'Sticker',cost:d[2],emoji:d[0]}}
  if(!t.startsWith('o:'))return null;
  if(k.startsWith('c:')){const b=A.BODIES.find(x=>'c:'+(x[3]||x[0])===k);return b&&b[2]>0?{t,name:b[1]+' coat',kind:'Coat',cost:b[2],rare:!!b[4],look:{body:b[0],coat:b[3]||''}}:null}
  const [list,id,kind,slot]=k.startsWith('f:')?[A.FACES,k.slice(2),'Face','face']:k.startsWith('p:')?[A.PETS,k.slice(2),'Pet','pet']:[A.HATS,k,'Hat','hat'],d=list.find(x=>x.id===id);
  return free(d)?{t,name:d.name,kind,cost:d.cost,rare:!!(d.pearl||d.gem),look:{[slot]:id}}:null}
const has=t=>{const k=t.slice(2);return(t[0]==='o'?S.owned:t[0]==='h'?S.home.owned:S.stkBuy).includes(k)};
const mine=()=>[...new Set([...S.owned.map(k=>'o:'+k),...S.home.owned.map(k=>'h:'+k),...S.stkBuy.map(k=>'s:'+k)])].map(info).filter(Boolean);
function take(t){const k=t.slice(2),drop=L=>{for(let i=L.length-1;i>=0;i--)if(L[i]===k)L.splice(i,1)};
  if(t[0]==='o'){drop(S.owned);const l=info(t).look;if(l.hat&&S.look.hat===l.hat)S.look.hat='none';if(l.face&&S.look.face===l.face)S.look.face='plain';if(l.pet&&S.look.pet===l.pet)S.look.pet='none';if(l.body&&S.look.body===l.body&&(S.look.coat||'')===l.coat){S.look.body=A.BODIES[0][0];S.look.coat=''}}
  else if(t[0]==='h'){drop(S.home.owned);S.home.placed=S.home.placed.filter(p=>p.id!==k);for(const r of Object.values(S.home.rooms||{}))if(r&&Array.isArray(r.placed))r.placed=r.placed.filter(p=>p.id!==k)}
  else{drop(S.stkBuy);for(const b of Object.values(S.books||{}))if(Array.isArray(b))b.forEach((pg,i)=>{if(Array.isArray(pg))b[i]=pg.filter(x=>x.id!==k)})}}
function give(t){const k=t.slice(2);(t[0]==='o'?S.owned:t[0]==='h'?S.home.owned:S.stkBuy).push(k)}

// ---------- the table ----------
const blank=()=>({items:[],gold:0,rev:0});let on=null;// {me, them, mineN, theirN, theirHave, done, gone, nextAt, kind}
// rev goes up with every change, so a confirm still on its way never counts for a later deal, even an identical one
const canon=o=>o.items.slice().sort().join(',')+'+'+o.gold+'#'+o.rev;
// The same text on both screens for the same two offers, so a confirm only counts for exactly what both players see
const deal=()=>{const h=A.net&&A.net.role==='host',a=canon(on.me),b=canon(on.them);return h?a+'|'+b:b+'|'+a};
const send=o=>{if(A.net)A.net.send({trade:o})};
const reset=()=>{on.mineN=on.theirN=0};
function sendOffer(){on.me.rev++;reset();send({offer:on.me});draw()}
// Why this deal can't go ahead, or '' when it can
function problem(){const {me,them}=on;if(!me.items.length&&!them.items.length&&!me.gold&&!them.gold)return'Put something on the table first.';
  if(me.gold>S.gold)return'You don\u2019t have that much gold.';if(me.items.some(t=>!info(t)||!has(t)))return'You don\u2019t have one of those things any more.';
  const dup=them.items.find(t=>has(t)&&!me.items.includes(t));if(dup)return`You already have the ${info(dup).name}.`;
  const d2=me.items.find(t=>on.theirHave.has(t)&&!them.items.includes(t));if(d2)return`${A.net.friendName} already has the ${info(d2).name}.`;
  if(me.items.some(t=>them.items.includes(t)))return'You are both offering the same thing.';return''}
A.tradeOpen=()=>{on={me:blank(),them:blank(),mineN:0,theirN:0,theirHave:new Set(),done:false,gone:false,nextAt:0,kind:'All'};send({have:mine().map(x=>x.t)});box.hidden=false;A.sfx('buy');draw()};
A.tradeGone=()=>{if(!on||on.done)return;on.gone=true;draw()};
A.tradeMsg=m=>{if(!on||on.done||on.gone||!m||typeof m!=='object')return;
  if(Array.isArray(m.have))on.theirHave=new Set(m.have.filter(t=>info(t)));
  if(m.offer&&typeof m.offer==='object'){// once I have confirmed 10 times the friend may still be changing things: my confirms go back to 0
    const items=[...new Set(Array.isArray(m.offer.items)?m.offer.items:[])].filter(t=>info(t)).slice(0,MAXITEMS),gold=A.clamp(Math.floor(+m.offer.gold||0),0,MAXGOLD),had=on.mineN>0;on.them={items,gold,rev:A.clamp(Math.floor(+m.offer.rev||0),0,1e6)};reset();if(had){A.sfx('alarm');A.toast&&A.toast(`${esc(A.net.friendName)} changed the trade. Look again!`)}draw()}
  if(m.ok&&m.deal===deal()&&m.ok===on.theirN+1&&m.ok<=NEED){on.theirN=m.ok;A.sfx('click');finish()||draw()}};
function confirm(){if(!on||on.done||on.gone||on.mineN>=NEED||Date.now()<on.nextAt||problem())return;on.mineN++;on.keep=true;on.nextAt=Date.now()+WAIT;A.sfx('coin');send({ok:on.mineN,deal:deal()});if(!finish()){draw();setTimeout(()=>on&&!on.done&&draw(),WAIT+20)}}
function finish(){if(on.mineN<NEED||on.theirN<NEED)return false;const p=problem();if(p){reset();draw();return true}
  for(const t of on.me.items)take(t);S.gold+=on.them.gold-on.me.gold;for(const t of on.them.items)give(t);S.stat.trades=(S.stat.trades||0)+1;
  A.save(true);on.done=true;A.sfx('rare');A.checkMeta();A.save(true);A.renderAll&&A.renderAll();draw();return true}
// After a finished trade the link stays open a moment longer, so the last confirm surely reaches the friend
function close(){const n=A.net,late=on&&on.done;box.hidden=true;on=null;if(late)setTimeout(()=>{if(A.net===n)A.netEnd()},1500);else A.netEnd();A.refreshHub&&A.refreshHub()}

// ---------- screen ----------
const box=document.createElement('div');box.className='minibox tradebox';box.hidden=true;box.innerHTML='<div class="minicard tradecard" role="dialog" aria-label="Trade"></div>';document.body.appendChild(box);const card=box.firstChild;
box.addEventListener('keydown',e=>e.stopPropagation());// Space presses Confirm, and doesn't make the climber on the dock jump
function pic(cv,x){const d=Math.min(devicePixelRatio||1,2),w=64,h=54;cv.width=w*d;cv.height=h*d;const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);
  try{if(x.emoji){c.font='34px sans-serif';c.textAlign='center';c.fillText(x.emoji,w/2,40)}
  else if(x.home){const k=Math.min(1.2,(w-8)/x.home.w,(h-8)/x.home.h);c.translate(w/2,h-4);c.scale(k,k);x.home.draw(c,0,0)}
  else if(x.look.pet){c.translate(w/2,h-14);c.scale(1.6,1.6);A.drawPet(c,x.look.pet,1)}
  else{c.translate(w/2,h-3);c.scale(1.15,1.15);A.drawAvatar(c,{body:S.look.body,hat:'none',face:'plain',...x.look,pet:'none'},1,0,false)}}catch(e){}}
const worth=o=>{const L=o.items.map(info),g=L.filter(x=>!x.rare).reduce((s,x)=>s+x.cost,o.gold),r=L.filter(x=>x.rare).length;return`Worth ${g} gold${r?` + ${r} rare thing${r>1?'s':''}`:''}`};
const tile=(x,act,note)=>`<button class="titem${x.rare?' rare':''}" ${act?`data-${act}="${esc(x.t)}"`:'disabled'} ${note?'disabled':''}><canvas data-pic="${esc(x.t)}"></canvas><b>${esc(x.name)}</b><small>${note||(x.rare?'&#127775; Rare':x.kind)}</small></button>`;
const pips=n=>`<div class="tpips" role="img" aria-label="${n} of ${NEED} confirms">${Array.from({length:NEED},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`;
function draw(){if(!on)return;const fn=esc(A.net?A.net.friendName:'Your friend');
  if(on.done||on.gone){const L=on.them.items.map(info);card.innerHTML=on.done?`<h2>Trade done!</h2><p>You got:</p><div class="tgrid">${L.map(x=>tile(x)).join('')}${on.them.gold?`<div class="titem"><b>${on.them.gold} gold</b></div>`:''}${!L.length&&!on.them.gold?'<p>Nothing, it was a gift. That was kind!</p>':''}</div><p class="sub">You can put new things on in the shop or in My home.</p><div class="row"><button class="go" data-x="close">Done</button></div>`
      :`<h2>Trade stopped</h2><p>${fn} left. Nothing was traded, and you still have all your things.</p><div class="row"><button class="go" data-x="close">OK</button></div>`;wire();return}
  const side=(o,me)=>`<div class="tside"><h3>${me?'You give':fn+' gives'}</h3><div class="tgrid">${o.items.map(t=>tile(info(t),me?'rem':null)).join('')}${o.gold?`<div class="titem"><i class="coin"></i><b>${o.gold} gold</b></div>`:''}${!o.items.length&&!o.gold?'<p class="sub">Nothing yet</p>':''}</div><small class="tworth">${worth(o)}</small>${pips(me?on.mineN:on.theirN)}</div>`;
  const p=problem(),kinds=['All','Hat','Coat','Face','Pet','Furniture','Sticker'],list=mine().filter(x=>!on.me.items.includes(x.t)&&(on.kind==='All'||x.kind===on.kind)),lock=on.mineN>=NEED,cool=Date.now()<on.nextAt,sc=card.scrollTop,ts=(card.querySelector('.tbag')||{}).scrollTop||0,ae=document.activeElement,fid=ae&&card.contains(ae)?ae.id:'',typed=(card.querySelector('#tgold')||{}).value;
  const nothing=!on.them.items.length&&!on.them.gold&&!p,left=NEED-on.mineN;
  card.innerHTML=`<h2>Trade with ${fn}</h2><div class="tsides">${side(on.me,true)}${side(on.them,false)}</div>
    ${nothing?`<p class="twarn">Careful: ${fn} isn't giving you anything. This would be a gift.</p>`:''}
    <button class="go tconf" id="tconf" ${p||lock||cool?'disabled':''}>${lock?`Waiting for ${fn} (${on.theirN} of ${NEED})`:on.mineN===0?`Confirm (1 of ${NEED})`:left===1?`Last one! Trade for real? (${NEED} of ${NEED})`:`Are you sure? (${on.mineN+1} of ${NEED})`}</button>
    <p class="sub">${p?esc(p):lock?'You confirmed 10 times. The trade happens when your friend does too.':`Both of you must confirm ${NEED} times. If anyone changes something, it starts again from 0.`}</p>
    ${lock?'':`<div class="tgold"><label for="tgold">Add gold (up to ${Math.min(MAXGOLD,S.gold)})</label><input id="tgold" type="number" inputmode="numeric" min="0" max="${Math.min(MAXGOLD,S.gold)}" value="${on.me.gold||''}" placeholder="0"><button class="alt" id="tgset">Set</button></div>
    <div class="modes">${kinds.map(k=>`<button data-kind="${k}" aria-pressed="${on.kind===k}">${k==='All'?'All':k==='Furniture'?k:k+'s'}</button>`).join('')}</div>
    <div class="tgrid tbag">${list.map(x=>tile(x,'add',on.theirHave.has(x.t)?'They have it':'')).join('')||'<p class="sub">Nothing to trade here. Things you buy in the shop can be traded. Level prizes and earned hats can\u2019t.</p>'}</div>`}
    <div class="row"><button class="alt" data-x="close">Cancel trade</button></div>`;
  wire();card.scrollTop=sc;const bag=card.querySelector('.tbag');if(bag)bag.scrollTop=ts;
  if(fid==='tgold'&&typed!==undefined&&card.querySelector('#tgold'))card.querySelector('#tgold').value=typed;const f=card.querySelector('#'+(fid||(on.keep?'tconf':'none')));if(f&&!f.disabled)f.focus()}
function wire(){for(const cv of card.querySelectorAll('[data-pic]'))pic(cv,info(cv.dataset.pic));
  for(const b of card.querySelectorAll('[data-x]'))b.onclick=close;
  for(const b of card.querySelectorAll('[data-kind]'))b.onclick=()=>{on.kind=b.dataset.kind;draw()};
  if(on.mineN<NEED){for(const b of card.querySelectorAll('[data-add]'))b.onclick=()=>{const t=b.dataset.add;if(on.me.items.length>=MAXITEMS){A.toast&&A.toast(`You can trade up to ${MAXITEMS} things at once.`);return}if(!has(t)||!info(t))return;on.me.items.push(t);A.sfx('click');sendOffer()};
    for(const b of card.querySelectorAll('[data-rem]'))b.onclick=()=>{on.me.items=on.me.items.filter(t=>t!==b.dataset.rem);A.sfx('click');sendOffer()}}
  const g=card.querySelector('#tgold');if(g){const set=()=>{const v=A.clamp(Math.floor(+g.value||0),0,Math.min(MAXGOLD,Math.floor(S.gold)));if(v===on.me.gold){g.value=v||'';return}on.me.gold=v;sendOffer()};card.querySelector('#tgset').onclick=set;g.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')set()}}
  const c=card.querySelector('#tconf');if(c){c.onclick=confirm;c.onkeydown=e=>{if(e.repeat)e.preventDefault()}}}

// ---------- ways in ----------
const START=`<div class="arcard"><b>&#129309; Trade with a friend</b><span>Swap hats, coats, faces, pets, furniture, stickers and gold. One of you hosts and tells the other the code. Only trade with people you know.</span><span>Both of you have to confirm 10 times, so nobody trades by accident.</span><button class="go" data-trade="1">Start a trade</button></div>`;
A.tradeCard=START;document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-trade]'))A.openLobby('trade')});
{const $=id=>document.getElementById(id),tb=document.createElement('button');tb.setAttribute('role','tab');tb.dataset.t='trade';tb.innerHTML='&#129309; Trade';$('tabs').appendChild(tb);
  const pane=document.createElement('div');pane.className='pane';pane.dataset.p='trade';pane.hidden=true;pane.innerHTML=START;document.querySelector('#shop .pane[data-p="stickers"]').after(pane);
  tb.onclick=()=>{for(const b of $('tabs').children)b.setAttribute('aria-selected',String(b===tb));for(const p of document.querySelectorAll('#shop .pane'))p.hidden=p!==pane}}
if(SAFE.dev)A.__trade={get on(){return on},info,mine,confirm,sendOffer,problem,has};
})();
