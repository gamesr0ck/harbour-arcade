// The Shop's Cannons tab: special towers for Harbour Defenders. You buy one once with arcade gold, and then you can build it in every game.
// The towers and their prices are in js/games/defend.js (the ones with a shop price). S.cannons has the ids you own.
(()=>{
const A=Arcade,S=A.S,$=id=>document.getElementById(id),D=A.STATS.defend,esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
if(!Array.isArray(S.cannons))S.cannons=[];
const LIST=D.BASE.filter(t=>t.shop),has=id=>S.cannons.includes(id);
A.buyCannon=id=>{const t=LIST.find(q=>q.id===id);if(!t||has(id)||S.gold<t.shop)return false;S.gold-=t.shop;S.cannons.push(id);A.sfx('buy');A.save();A.refreshHub&&A.refreshHub();return true};
const tb=document.createElement('button');tb.setAttribute('role','tab');tb.dataset.t='cannons';tb.innerHTML='&#128163; Cannons';$('tabs').insertBefore(tb,$('tabs').querySelector('[data-t="statbooks"]'));
const pane=document.createElement('div');pane.className='pane';pane.dataset.p='cannons';pane.hidden=true;document.querySelector('#shop .pane[data-p="track"]').after(pane);
const merges=t=>D.MIX.filter(m=>m.of.includes(t.id)).map(m=>`${m.icon} ${m.name}: merge with ${D.BASE.find(b=>b.id===m.of.find(q=>q!==t.id)).name}`).join('. ');
function render(){if(pane.hidden)return;
  pane.innerHTML=`<h3>💣 Special cannons</h3><p class="sub">For Harbour Defenders. Buy one here once, and then you can build it in every game. You own ${LIST.filter(t=>has(t.id)).length} of ${LIST.length}.</p><div class="canlist">${LIST.map(t=>`<article><canvas width="144" height="144" data-c="${t.id}"></canvas><div><h3>${t.icon} ${esc(t.name)}</h3><p>${esc(t.desc)}.</p><p class="sub">${esc(merges(t))}</p></div>${has(t.id)?'<b class="canown">✓ Yours</b>':`<button class="go" data-can="${t.id}" aria-label="Buy the ${esc(t.name)} cannon for ${t.shop} gold" ${S.gold>=t.shop?'':'disabled'}>${t.shop} gold</button>`}</article>`).join('')}</div>`;
  pane.querySelectorAll('canvas').forEach(cv=>{const c=cv.getContext('2d');c.scale(3.2,3.2);D.draw(c,{tw:D.TW.findIndex(t=>t.id===cv.dataset.c),lv:1,x:21,y:22,ang:-.5},0)});
  pane.querySelectorAll('[data-can]').forEach(b=>b.onclick=()=>{if(A.buyCannon(b.dataset.can)){render();tb.focus()}})}
tb.onclick=()=>{for(const b of $('tabs').children)b.setAttribute('aria-selected',String(b===tb));for(const p of document.querySelectorAll('#shop .pane'))p.hidden=p!==pane;render()};
})();
