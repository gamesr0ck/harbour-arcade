// Runs one game at a time: canvas, fixed-step loop, input, pause, results and gold payout.
(()=>{
const A=Arcade,W=A.W,$=id=>document.getElementById(id);
const hub=$('hub'),play=$('play'),fig=$('fig'),cv=$('cv'),ctx=cv.getContext('2d'),ov=$('ov'),card=$('card'),pad=$('pad'),statsEl=$('stats');
let def=null,inst=null,state='idle',acc=0,last=0,dpr=1,scale=1,viewH=600,edge=false,hudKey='';
const pedge={ice:false,storm:false,turbo:false,zap:false,mega:false,ink:false,whirl:false};
const keys={left:false,right:false,up:false,down:false,jump:false};
const env={taps:[],keys,W,get viewH(){return viewH},pressed(){const e=edge;edge=false;return e},used(k){const e=pedge[k];pedge[k]=false;return e},finish,get stats(){return A.stats()},get look(){return A.S.look},get best(){return A.S.best[def.id]||0}};

function resize(){const r=fig.getBoundingClientRect();if(!r.width)return;dpr=Math.min(devicePixelRatio||1,2);
  cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);scale=cv.width/W;viewH=cv.height/scale}
const ro=new ResizeObserver(()=>{resize();draw()});ro.observe(fig);

const LABEL={left:['◀','Move left'],right:['▶','Move right'],up:['▲','Move up'],down:['▼','Move down']};
function buildPad(){
  const st=A.stats(),pw=def.powers?['ice','storm','turbo','zap','mega','ink','whirl'].filter(k=>st[k]>0):[],PN={ice:'Ice',storm:'Storm',turbo:'Turbo',zap:'Zap',mega:'Mega',ink:'Ink',whirl:'Whirl'};
  pad.innerHTML=(pw.length?`<div class="pwrow">${pw.map(k=>`<button data-p="${k}" class="pw">${PN[k]}</button>`).join('')}</div>`:'')+def.pad.map(k=>k==='jump'?`<button data-k="jump" class="jump">${def.jumpLabel||'Jump'}</button>`:`<button data-k="${k}" aria-label="${LABEL[k][1]}">${LABEL[k][0]}</button>`).join('');
  for(const btn of pad.querySelectorAll('button[data-p]'))btn.addEventListener('pointerdown',e=>{e.preventDefault();pedge[btn.dataset.p]=true});
  for(const btn of pad.querySelectorAll('button[data-k]')){const k=btn.dataset.k;
    const on=e=>{e.preventDefault();if(k==='jump'&&!keys.jump)edge=true;keys[k]=true;btn.classList.add('on');try{btn.setPointerCapture(e.pointerId)}catch(_){}};
    const off=()=>{keys[k]=false;btn.classList.remove('on')};
    btn.addEventListener('pointerdown',on);btn.addEventListener('pointerup',off);btn.addEventListener('pointercancel',off);
    btn.addEventListener('lostpointercapture',off);btn.addEventListener('contextmenu',e=>e.preventDefault())}
}
cv.addEventListener('pointerdown',e=>{if(def&&def.grid&&state==='play'){const r=cv.getBoundingClientRect(),k=W/r.width;env.taps.push({x:(e.clientX-r.left)*k,y:(e.clientY-r.top)*k});e.preventDefault();return}
  if(def&&def.tapJump&&state==='play'){e.preventDefault();edge=true;keys.jump=true}});
addEventListener('pointerup',()=>{if(def&&def.tapJump)keys.jump=false});

function clearKeys(){for(const k in keys)keys[k]=false;edge=false;pedge.ice=pedge.storm=pedge.turbo=pedge.zap=pedge.mega=pedge.ink=pedge.whirl=false;env.taps.length=0;for(const b of pad.querySelectorAll('.on'))b.classList.remove('on')}
function renderHud(force){if(!inst)return;const h=inst.hud();const k=JSON.stringify(h);if(!force&&k===hudKey)return;hudKey=k;
  statsEl.innerHTML=h.map(([l,v])=>`<div class="stat"><b>${A.esc(v)}</b><span>${A.esc(l)}</span></div>`).join('')}

A.open=(id,picked)=>{
  const lm=A.S.mode&&A.S.mode[id];if(!picked&&lm&&A.games.some(g=>g.id===lm))id=lm;
  def=A.games.find(g=>g.id===id);if(!def)return;
  hub.hidden=true;play.hidden=false;$('gname').textContent=def.name;buildPad();resize();clearKeys();
  A.curId=def.id;inst=def.create(env);state='menu';renderHud(true);
  card.innerHTML=`<h2>${def.name}</h2><p>${def.blurb}</p><ul>${def.how.map(h=>`<li>${h}</li>`).join('')}${def.powers?powerLine():''}</ul>${def.modes?`<div class="modes">${def.modes.map(([m,l])=>`<button data-m="${m}" aria-pressed="${m===def.id}">${l}</button>`).join('')}</div>`:''}${def.sizes?`<div class="sizelbl">Board size</div><div class="modes">${def.sizes.map(([s,l],i)=>`<button data-s="${i}" aria-pressed="${i===A.boardSize(def.sizeKey||def.id)}">${l}</button>`).join('')}</div>`:''}${A.CPU_GAMES.includes(def.id)?`<div class="sizelbl">How good are the CPUs?</div><div class="modes">${A.CPU_LV.map(([l],i)=>`<button data-c="${i}" aria-pressed="${i===A.cpuLvOf(def.id)}">${l}</button>`).join('')}</div><div class="sizelbl">Gold \u00d7${A.CPU_LV[A.cpuLvOf(def.id)][1].g}</div>`:''}<button class="go" id="go">Play</button><div class="hint">${A.S.pad?'Use the buttons under the game, or the keyboard. Tap ‹ Arcade to pause.':'P or Esc pauses'}</div><button class="padsw" id="padsw">${A.S.pad?'Hide on-screen buttons':'Show on-screen buttons (play without a keyboard)'}</button>`;
  ov.hidden=false;$('go').onclick=start;$('go').focus();$('padsw').onclick=()=>{A.S.pad=!A.S.pad;A.save();A.applyPad();A.open(def.id,true)};
  for(const b of card.querySelectorAll('[data-c]'))b.onclick=()=>{A.S.cpuLv=A.S.cpuLv||{};A.S.cpuLv[def.id]=+b.dataset.c;A.save();A.open(def.id,true)};
  for(const b of card.querySelectorAll('[data-s]'))b.onclick=()=>{A.S.size=A.S.size||{};A.S.size[def.sizeKey||def.id]=+b.dataset.s;A.save();A.open(def.id,true)};
  for(const b of card.querySelectorAll('[data-m]'))b.onclick=()=>{if(b.dataset.m===def.id)return;const g=def.modes[0][0];A.S.mode=A.S.mode||{};A.S.mode[g]=b.dataset.m;A.save();A.open(b.dataset.m,true)};
};
function powerLine(){const st=A.stats(),p=[];if(st.ice)p.push(`E: ice blast \u00d7${st.ice}`);if(st.storm)p.push(`Q: storm cloud \u00d7${st.storm}`);if(st.turbo)p.push(`R: turbo \u00d7${st.turbo}`);if(st.zap)p.push(`F: lightning \u00d7${st.zap}`);if(st.mega)p.push(`G: mega freeze \u00d7${st.mega}`);if(st.ink)p.push(`V: ink \u00d7${st.ink}`);if(st.whirl)p.push(`T: whirlpool \u00d7${st.whirl}`);if(st.shield)p.push(`shield blocks ${st.shield}`);
  return`<li>${p.length?'Power-ups: '+p.join(', '):'Buy power-ups in the arcade to freeze your rivals'}</li>`}
function start(){if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();resize();clearKeys();A.curId=def.id;inst=def.create(env);ov.hidden=true;state='play';acc=0;last=performance.now();renderHud(true);cv.focus&&cv.focus()}
function close(){state='idle';inst=null;def=null;clearKeys();play.hidden=true;hub.hidden=false;A.refreshHub&&A.refreshHub()}
$('back').onclick=()=>{if(state==='play'){pause();return}close()};
// Buttons on a card that pops up mid-game ignore taps and keys for a moment, so a tap or key meant for the game can't hit them.
function armCard(first){const bs=[...card.querySelectorAll('button')];for(const b of bs)b.disabled=true;card.classList.add('arming');
  setTimeout(()=>{for(const b of bs)b.disabled=false;card.classList.remove('arming');const f=first&&$(first);if(f&&!ov.hidden)f.focus()},900)}

function finish(r){
  if(state!=='play')return;state='over';
  const lucky=A.stats().double>0&&Math.random()<.08*A.stats().double,gold=Math.max(0,Math.round((r.gold*(A.CPU_GAMES.includes(def.id)?A.cpu().g:1)+5*A.stats().map)*A.stats().luck))*(lucky?2:1);A.S.gold+=gold;
  const prev=A.S.best[def.id]||0,nb=r.score>prev;if(nb)A.S.best[def.id]=r.score;
  const lvl=A.gainXP(20+([0,30,15,5][r.place]||0)+Math.min(60,Math.round(gold/2))+(nb?10:0)),li=A.levelOf(A.S.xp);const troph=A.checkTrophies({game:def.id,place:r.place,score:r.score,cleared:r.cleared});A.save();A.lastGain=(A.lastGain||0)+gold;
  renderHud(true);
  setTimeout(()=>{if(state!=='over')return;
    card.innerHTML=`<h2>${r.title}</h2><div class="big">${r.big}</div>${r.extra||''}${(r.lines||[]).map(l=>`<p>${l}</p>`).join('')}
      <p class="earn"><i class="coin"></i>+${gold} gold${lucky?' (Golden touch \u00d72!)':''}</p><p class="xpline">+${lvl.xp} XP &middot; Level ${li.lv} <span class="xpmini"><i style="width:${Math.round(li.into/li.need*100)}%"></i></span> ${li.into}/${li.need}</p>${lvl.to>lvl.from?`<p class="lvup"><b>Level up!</b> You are now level ${lvl.to} (+${lvl.gold} gold, +${lvl.to-lvl.from}% gold from games)</p>`:''}${troph.map(t=>`<p class="troph"><b>Trophy!</b> ${t.name} (+${Math.round(t.gold*(1+.25*(A.S.upg.hunter||0)))} gold)</p>`).join('')}
      <p class="hint">${nb&&prev>0?'New best!':'Best: '+def.fmt(Math.max(prev,r.score))} &middot; You have ${A.S.gold} gold</p>
      <div class="row"><button class="go" id="again">Play again</button><button class="alt" id="tohub">Arcade</button></div>`;
    ov.hidden=false;$('again').onclick=start;$('tohub').onclick=close;armCard('again')},r.delay??900);
}

function pause(){if(state!=='play')return;state='paused';clearKeys();
  card.innerHTML=`<h2>Paused</h2><div class="row"><button class="go" id="res">Resume</button><button class="alt" id="quit">Arcade</button></div>`;
  ov.hidden=false;$('res').onclick=resume;$('quit').onclick=close;armCard('res')}
function resume(){if(state==='paused'){state='play';ov.hidden=true;last=performance.now();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}}

function draw(){if(!inst||play.hidden)return;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
  ctx.setTransform(scale,0,0,scale,0,0);inst.draw(ctx,viewH)}
function loop(now){
  const dt=Math.min(.05,(now-last)/1000||0);last=now;
  requestAnimationFrame(loop);
  try{if(inst&&(state==='play'||state==='over')){acc+=dt;while(acc>=1/120){inst.update(1/120);acc-=1/120}if(state==='play')renderHud()}
  draw()}catch(err){acc=0;console.warn('Game frame error',err)}
}

addEventListener('keydown',e=>{
  if(play.hidden)return;
  const onBtn=e.target&&e.target.tagName==='BUTTON';
  if((e.code==='Space'||e.code==='Enter')&&!onBtn&&(state==='menu'||state==='over'&&!ov.hidden&&!card.classList.contains('arming'))){e.preventDefault();start();return}
  if((e.code==='Space'||e.code==='Enter')&&card.classList.contains('arming')){e.preventDefault();return}
  if(e.code==='KeyP'||e.code==='Escape'){state==='paused'?resume():pause();return}
  if(state!=='play')return;
  if(e.code==='Enter'||e.code==='Tab'){e.preventDefault();return}
  if(def.gridKeys){const gi=['KeyQ','KeyW','KeyE','KeyA','KeyS','KeyD','KeyZ','KeyX','KeyC'].indexOf(e.code);const ni=['Numpad7','Numpad8','Numpad9','Numpad4','Numpad5','Numpad6','Numpad1','Numpad2','Numpad3'].indexOf(e.code);const c=gi>=0?gi:ni;if(c>=0){e.preventDefault();if(!e.repeat)env.taps.push({cell:c});return}}
  const pk={KeyE:'ice',Digit1:'ice',KeyQ:'storm',Digit2:'storm',KeyR:'turbo',Digit3:'turbo',KeyF:'zap',Digit4:'zap',KeyG:'mega',Digit5:'mega',KeyV:'ink',Digit6:'ink',KeyT:'whirl',Digit7:'whirl'}[e.code];if(pk){e.preventDefault();if(!e.repeat)pedge[pk]=true;return}
  const td=def.topdown;
  const k={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:td?'up':'jump',KeyW:td?'up':'jump',ArrowDown:'down',KeyS:'down',ShiftLeft:'jump',ShiftRight:'jump'}[e.code];
  if(!k)return;e.preventDefault();if(k==='jump'&&!keys.jump)edge=true;keys[k]=true});
addEventListener('keyup',e=>{const td=def&&def.topdown;
  const k={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:td?'up':'jump',KeyW:td?'up':'jump',ArrowDown:'down',KeyS:'down',ShiftLeft:'jump',ShiftRight:'jump'}[e.code];
  if(k){keys[k]=false;if(state==='play')e.preventDefault()}});
addEventListener('blur',()=>{clearKeys();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
requestAnimationFrame(loop);

// Hook for automated tests
window.__arc={keys,env,get state(){return state},get inst(){return inst},start,close,pause,tick(dt){inst.update(dt)},press(){edge=true}};
})();
