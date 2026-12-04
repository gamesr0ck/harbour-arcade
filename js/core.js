// Shared state for the arcade: saved progress, upgrades, avatar drawing, helpers.
(()=>{
const A=window.Arcade={games:[],W:360};
const KEY='harbour-arcade-v1';
const DEF=()=>({gold:0,upg:{jump:0,speed:0,luck:0},look:{body:'#ffc93c',hat:'hood'},owned:['none','hood'],best:{}});
let S=DEF();
try{
  const d=JSON.parse(localStorage.getItem(KEY)||'null');
  if(d&&typeof d==='object'){
    S=Object.assign(DEF(),d);S.upg=Object.assign(DEF().upg,d.upg);S.look=Object.assign(DEF().look,d.look);
    if(!Array.isArray(S.owned))S.owned=DEF().owned;if(!S.best||typeof S.best!=='object')S.best={};
    S.gold=Math.max(0,+S.gold||0);
  }
}catch(e){}
A.S=S;
A.save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

A.UPG=[
  {id:'jump',name:'Spring boots',desc:'Jump higher, and dash harder on the raft',cost:[40,90,160,250,360]},
  {id:'speed',name:'Quick laces',desc:'Move faster in every game',cost:[40,90,160,250,360]},
  {id:'luck',name:'Lucky charm',desc:'Earn 15% more gold per level',cost:[60,120,200,300,420]}
];
A.MAXLVL=5;
A.stats=()=>({jump:1+S.upg.jump*.07,speed:1+S.upg.speed*.07,luck:1+S.upg.luck*.15});

A.BODIES=[['#ffc93c','Mustard'],['#e8602c','Tangerine'],['#2a9d8f','Sea green'],['#5b7fd1','Harbour blue'],['#c46a8a','Rose'],['#7b9e62','Kelp'],['#f4f1e8','Sail white'],['#4a4f73','Night']];
A.HATS=[
  {id:'none',name:'No hat',cost:0},{id:'hood',name:'Rain hood',cost:0},{id:'cap',name:'Deck cap',cost:30},
  {id:'beanie',name:'Bobble hat',cost:60},{id:'antenna',name:'Antenna',cost:90},{id:'captain',name:'Captain hat',cost:140},{id:'crown',name:'Crown',cost:250}
];
A.register=g=>A.games.push(g);

A.rnd=(a,b)=>a+Math.random()*(b-a);
A.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
A.shade=(hex,t)=>{const n=parseInt(hex.slice(1),16),f=t<0?0:255,k=Math.abs(t);
  const c=[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(f-v)*k));return`rgb(${c[0]},${c[1]},${c[2]})`};
A.mix=(c1,c2,t)=>{const a=parseInt(c1.slice(1),16),b=parseInt(c2.slice(1),16),l=(x,y)=>Math.round(x+(y-x)*t);
  return`rgb(${l(a>>16,b>>16)},${l(a>>8&255,b>>8&255)},${l(a&255,b&255)})`};
A.esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Particles shared by games
A.puff=(arr,x,y,n,c,sp=120)=>{for(let i=0;i<n;i++)arr.push({x,y,vx:A.rnd(-sp,sp),vy:A.rnd(-sp,10),life:A.rnd(.3,.6),c})};
A.stepParts=(arr,dt,g=900)=>{for(const p of arr){p.vy+=g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}return arr.filter(p=>p.life>0)};
A.drawParts=(ctx,arr)=>{for(const p of arr){ctx.globalAlpha=Math.max(0,Math.min(1,p.life*2));ctx.fillStyle=p.c;ctx.fillRect(p.x-2,p.y-2,4,4)}ctx.globalAlpha=1};

// Avatar: drawn with feet at the origin, 22 wide and 26 tall, facing +1 (right) or -1.
A.drawAvatar=(ctx,look,face=1,sq=0,shadow=true)=>{
  const c=look.body||'#ffc93c',dk=A.shade(c,-.25);
  ctx.save();ctx.scale(1+sq*.6,1-sq);
  if(shadow){ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(0,0,12,3,0,0,7);ctx.fill()}
  ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.fill();
  ctx.fillStyle='#ffffff30';ctx.fillRect(-8,-23,3,12);
  ctx.fillStyle=dk;ctx.fillRect(-11,-8,22,3);
  ctx.fillStyle='#ffe1c2';ctx.beginPath();ctx.roundRect(-7+face*2,-21,14,11,5);ctx.fill();
  ctx.fillStyle='#14303a';ctx.fillRect(-3+face*4,-18,2.4,4);ctx.fillRect(2+face*4,-18,2.4,4);
  ctx.fillStyle='#14303a';ctx.fillRect(-8,-2,6,3);ctx.fillRect(2,-2,6,3);
  A.drawHat(ctx,look.hat,dk,face);
  ctx.restore();
};
A.drawHat=(ctx,hat,dk,face)=>{
  const poly=(pts,col)=>{ctx.fillStyle=col;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()};
  switch(hat){
    case 'hood':ctx.strokeStyle=dk;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-9+face*2,-23,18,15,7);ctx.stroke();
      ctx.fillStyle='#f4f1e8';ctx.fillRect(-4+face*2,-8,2,4);ctx.fillRect(3+face*2,-8,2,4);break;
    case 'cap':ctx.fillStyle='#2a7f8f';ctx.beginPath();ctx.roundRect(-10,-31,20,8,[7,7,0,0]);ctx.fill();
      ctx.fillStyle='#1d5f6b';ctx.fillRect(face>0?3:-15,-25,12,3);ctx.fillStyle='#ffc93c';ctx.fillRect(-1,-33,2,3);break;
    case 'beanie':ctx.fillStyle='#c8553d';ctx.beginPath();ctx.arc(0,-25,10,Math.PI,0);ctx.fill();
      ctx.fillStyle='#f4f1e8';ctx.fillRect(-11,-27,22,4);ctx.beginPath();ctx.arc(0,-36,4,0,7);ctx.fill();break;
    case 'antenna':ctx.strokeStyle='#14303a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-26);ctx.lineTo(-face*4,-39);ctx.stroke();
      ctx.fillStyle='#e8602c';ctx.beginPath();ctx.arc(-face*4,-40,3.5,0,7);ctx.fill();ctx.fillStyle='#fff8';ctx.fillRect(-face*4-1.5,-42,1.5,1.5);break;
    case 'captain':ctx.fillStyle='#14303a';ctx.beginPath();ctx.roundRect(-11,-34,22,9,[8,8,2,2]);ctx.fill();
      ctx.fillStyle='#f4f1e8';ctx.fillRect(-12,-27,24,3);ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(0,-30,2.5,0,7);ctx.fill();break;
    case 'crown':poly([[-10,-25],[-10,-35],[-5,-30],[0,-37],[5,-30],[10,-35],[10,-25]],'#ffc93c');
      ctx.fillStyle='#c8553d';ctx.beginPath();ctx.arc(0,-28.5,2,0,7);ctx.fill();ctx.fillStyle='#b8861a';ctx.fillRect(-10,-26,20,1.5);break;
  }
};

// A container drawn like the cargo boxes from Tide Climb
A.drawCrate=(ctx,b)=>{
  const{x,y,w,h,c}=b;ctx.fillStyle=c;ctx.fillRect(x,y,w,h);
  ctx.fillStyle='#00000026';for(let i=x+5;i<x+w-3;i+=6)ctx.fillRect(i,y+4,2,h-8);
  ctx.fillStyle='#ffffff40';ctx.fillRect(x,y,w,3);
  ctx.fillStyle='#00000040';ctx.fillRect(x,y+h-3,w,3);ctx.fillRect(x+w-3,y,3,h);
  ctx.strokeStyle='#0000004d';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
};
A.CRATES=['#c8553d','#f2a541','#2a7f8f','#33415c','#e9dcc0','#7b9e62'];
})();
