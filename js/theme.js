// Arcade themes: the player picks a look for the whole arcade. Changes the name, page colours (CSS data-skin),
// the main-screen sky and sea, and a light overlay drawn over every game (A.themeFX, called from the shell).
(()=>{
const A=Arcade;
A.THEMES=[
  {id:'harbour',name:'Harbour',icon:'⚓',title:'Harbour Arcade',desc:'Sunset over the docks',sky:['#d9728a','#ffc98a'],sea:['#2a8a96','#14505c'],sun:'#fff1c4cc',hills:'#8a4a6a77'},
  {id:'space',name:'Space',icon:'🚀',title:'Space Arcade',desc:'Stars, planets and a purple sea',sky:['#0b0730','#3b1f7a'],sea:['#3a2a8a','#120a3a'],sun:'#c9b8ffcc',hills:'#2a1d5a99',stars:1},
  {id:'jungle',name:'Jungle',icon:'🌴',title:'Jungle Arcade',desc:'Green leaves and a river',sky:['#7fc8a0','#e8f2b0'],sea:['#3f8f5a','#1d4a2c'],sun:'#fff6c8cc',hills:'#2f6b3a99'},
  {id:'snow',name:'Snow',icon:'❄️',title:'Snow Arcade',desc:'Snowflakes and icy water',sky:['#a9cfee','#eef6ff'],sea:['#7fb4d6','#3a6f96'],sun:'#ffffffdd',hills:'#ffffffaa'},
  {id:'candy',name:'Candy',icon:'🍭',title:'Candy Arcade',desc:'Pink skies and sprinkles',sky:['#ff9ccb','#ffe0f0'],sea:['#d46fb6','#8a3a7a'],sun:'#fff2c8dd',hills:'#ffffff88'},
  {id:'volcano',name:'Volcano',icon:'🌋',title:'Volcano Arcade',desc:'Glowing lava and embers',sky:['#3a0d0a','#d9562c'],sea:['#8a2a14','#2a0a06'],sun:'#ffd36acc',hills:'#1a0805cc'}];
A.theme=()=>A.THEMES.find(t=>t.id===(A.S&&A.S.skin))||A.THEMES[0];
const $=id=>document.getElementById(id);
A.applyTheme=()=>{const T=A.theme();document.documentElement.dataset.skin=T.id;document.title=T.title;const h=document.querySelector('#hub .top h1');if(h)h.textContent=T.title;const b=$('themehd');if(b)b.textContent=T.icon+' Theme'};
A.pickTheme=()=>{const M=$('modal'),mc=$('mcard');M.hidden=false;
  mc.innerHTML=`<h2>Pick a theme</h2><p>Changes the colours, the main screen and a little effect in every game.</p><div class="thgrid">${A.THEMES.map(t=>`<button class="thbtn" data-th="${t.id}" aria-pressed="${t.id===A.theme().id}" style="background:linear-gradient(${t.sky[0]},${t.sky[1]} 55%,${t.sea[0]})"><span>${t.icon}</span><b>${t.name}</b></button>`).join('')}</div><button class="go" id="thclose">Done</button>`;
  for(const b of mc.querySelectorAll('[data-th]'))b.onclick=()=>{A.S.skin=b.dataset.th;A.save();A.applyTheme();A.sfx&&A.sfx('click');A.pickTheme()};
  $('thclose').onclick=()=>{M.hidden=true}};
// overlay over every game
const FX={
  space:(c,W,h,t)=>{c.fillStyle='rgba(40,20,110,.10)';c.fillRect(0,0,W,h);c.fillStyle='#fff';for(let i=0;i<34;i++){c.globalAlpha=.18+.18*Math.sin(t*2+i*1.7);c.fillRect((i*97)%W,(i*151)%h,1.6,1.6)}},
  jungle:(c,W,h,t)=>{c.fillStyle='rgba(30,100,30,.07)';c.fillRect(0,0,W,h);c.fillStyle='#1d5a2a';c.globalAlpha=.55;for(const [x,y,a,s] of[[-6,-6,.6,1],[W+6,-6,2.5,1],[-8,h*.5,.2,.8],[W+8,h*.62,2.9,.8]]){c.save();c.translate(x,y);c.rotate(a+Math.sin(t*1.2+x)*.06);c.scale(s,s);for(let i=0;i<4;i++){c.rotate(.32);c.beginPath();c.ellipse(34,0,34,9,0,0,7);c.fill()}c.restore()}},
  snow:(c,W,h,t)=>{c.fillStyle='rgba(200,230,255,.07)';c.fillRect(0,0,W,h);c.fillStyle='#fff';for(let i=0;i<30;i++){const sp=18+(i%5)*7,y=((i*131)+t*sp)%(h+20)-10,x=(i*83+Math.sin(t+i)*14)%W;c.globalAlpha=.55;c.beginPath();c.arc(x,y,1.2+(i%3)*.7,0,7);c.fill()}},
  candy:(c,W,h,t)=>{c.fillStyle='rgba(255,120,190,.06)';c.fillRect(0,0,W,h);const cols=['#ff5fa2','#ffd23c','#5bc0ff','#7ee08a','#b48cff'];for(let i=0;i<22;i++){const y=((i*173)+t*12)%(h+20)-10,x=(i*71)%W;c.save();c.translate(x,y);c.rotate(i+t*.5);c.globalAlpha=.45;c.fillStyle=cols[i%5];c.fillRect(-3,-1,6,2);c.restore()}},
  volcano:(c,W,h,t)=>{c.fillStyle='rgba(255,70,20,.08)';c.fillRect(0,0,W,h);const g=c.createLinearGradient(0,h*.75,0,h);g.addColorStop(0,'rgba(255,90,30,0)');g.addColorStop(1,'rgba(255,90,30,.18)');c.fillStyle=g;c.fillRect(0,h*.75,W,h*.25);
    for(let i=0;i<20;i++){const sp=20+(i%4)*10,y=h-(((i*97)+t*sp)%(h+20)),x=(i*61+Math.sin(t*1.5+i)*10)%W;c.globalAlpha=.6*(y/h);c.fillStyle=i%2?'#ffb347':'#ff6a2c';c.beginPath();c.arc(x,y,1.5+(i%3)*.6,0,7);c.fill()}}};
A.themeFX=(c,vh)=>{const f=FX[A.theme().id];if(!f)return;c.save();f(c,A.W,vh,performance.now()/1000);c.restore()};
const init=()=>{A.applyTheme();const b=$('themehd');if(b)b.onclick=A.pickTheme};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',init);else init();
})();
