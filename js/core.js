// Shared state for the arcade: saved progress, upgrades, avatar drawing, helpers.
(()=>{
const A=window.Arcade={games:[],W:360};
const KEY='harbour-arcade-v1';
const DEF=()=>({gold:0,upg:{jump:0,speed:0,luck:0,magnet:0,heart:0,air:0},look:{body:'#ffc93c',hat:'hood',face:'plain'},owned:['none','hood'],best:{}});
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
  {id:'luck',name:'Lucky charm',desc:'Earn 15% more gold per level',cost:[60,120,200,300,420]},
  {id:'magnet',name:'Shell magnet',desc:'Pulls coins, stars, shells and fish toward you',cost:[80,170,280]},
  {id:'heart',name:'Extra heart',desc:'One more life in Starfall Pier, Dockside Fishing and Lighthouse Keeper',cost:[150,300]},
  {id:'air',name:'Air jump',desc:'Jump once more in mid-air in the climbing, running and star games',cost:[350]}
];
A.stats=()=>({jump:1+S.upg.jump*.07,speed:1+S.upg.speed*.07,luck:1+S.upg.luck*.15,magnet:[0,40,65,90][S.upg.magnet]||0,hearts:S.upg.heart||0,air:S.upg.air||0});

A.BODIES=[['#ffc93c','Mustard'],['#e8602c','Tangerine'],['#2a9d8f','Sea green'],['#5b7fd1','Harbour blue'],['#c46a8a','Rose'],['#7b9e62','Kelp'],['#f4f1e8','Sail white'],['#4a4f73','Night'],['#2f5fa8','Sailor stripes',120,'stripes'],['#e8602c','Sunset fade',220,'fade'],['#d9b23c','Gold leaf',450,'gold']];
A.HATS=[
  {id:'none',name:'No hat',cost:0},{id:'hood',name:'Rain hood',cost:0},{id:'cap',name:'Deck cap',cost:30},
  {id:'beanie',name:'Bobble hat',cost:60},{id:'antenna',name:'Antenna',cost:90},{id:'captain',name:'Captain hat',cost:140},{id:'crown',name:'Crown',cost:250},
  {id:'flower',name:'Sea flower',cost:45},{id:'phones',name:'Headphones',cost:75},{id:'chef',name:'Galley chef',cost:110},{id:'horns',name:'Horn helmet',cost:180},{id:'halo',name:'Halo',cost:320}
];
A.FACES=[{id:'plain',name:'Plain',cost:0},{id:'smile',name:'Smile',cost:0},{id:'glasses',name:'Round specs',cost:40},{id:'patch',name:'Eye patch',cost:60},{id:'stache',name:'Moustache',cost:90},{id:'shades',name:'Shades',cost:130}];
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
  const pat=look.coat;
  if(pat==='fade'){const g=ctx.createLinearGradient(0,-26,0,-2);g.addColorStop(0,'#c46a8a');g.addColorStop(1,'#ffc93c');ctx.fillStyle=g}else ctx.fillStyle=c;
  ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.fill();
  if(pat==='stripes'){ctx.fillStyle='#f4f1e8';for(const y of[-22,-16,-12])ctx.fillRect(-11,y,22,2.5)}
  if(pat==='gold'){ctx.fillStyle='#fff3b8';ctx.fillRect(6,-24,2,2);ctx.fillRect(-9,-12,2,2);ctx.fillStyle='#fff6';ctx.beginPath();ctx.moveTo(-11,-6);ctx.lineTo(-3,-26);ctx.lineTo(1,-26);ctx.lineTo(-7,-4);ctx.fill()}
  ctx.fillStyle='#ffffff30';ctx.fillRect(-8,-23,3,12);
  ctx.fillStyle=dk;ctx.fillRect(-11,-8,22,3);
  ctx.fillStyle='#ffe1c2';ctx.beginPath();ctx.roundRect(-7+face*2,-21,14,11,5);ctx.fill();
  A.drawFace(ctx,look.face,face);
  ctx.fillStyle='#14303a';ctx.fillRect(-8,-2,6,3);ctx.fillRect(2,-2,6,3);
  A.drawHat(ctx,look.hat,dk,face);
  ctx.restore();
};
A.drawFace=(ctx,f,face)=>{
  const e1=-3+face*4,e2=2+face*4;ctx.fillStyle='#14303a';
  if(f==='smile'){ctx.strokeStyle='#14303a';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(e1+1.2,-15.5,1.6,Math.PI,0);ctx.moveTo(e2+2.8,-15.5);ctx.arc(e2+1.2,-15.5,1.6,Math.PI*0,Math.PI,true);ctx.stroke();
    ctx.beginPath();ctx.arc(face*4+.5,-13.5,2,0,Math.PI);ctx.stroke();return}
  if(f==='patch'){ctx.fillRect(face>0?e1:e2,-18,2.4,4);ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc((face>0?e2:e1)+1.2,-16,3,0,7);ctx.fill();ctx.fillRect(-7+face*2,-20,14,1.2);return}
  ctx.fillRect(e1,-18,2.4,4);ctx.fillRect(e2,-18,2.4,4);
  if(f==='glasses'){ctx.strokeStyle='#6b4a36';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(e1+1.2,-16,3,0,7);ctx.moveTo(e2+4.2,-16);ctx.arc(e2+1.2,-16,3,0,7);ctx.stroke()}
  if(f==='shades'){ctx.fillStyle='#0b1418';ctx.beginPath();ctx.roundRect(e1-2.5,-19,13,5,2);ctx.fill();ctx.fillStyle='#ffffff70';ctx.fillRect(e1-1,-18,2,1)}
  if(f==='stache'){ctx.fillStyle='#6b4a36';ctx.beginPath();ctx.ellipse(face*4-1.5,-12,3.4,1.8,.2,0,7);ctx.ellipse(face*4+3.5,-12,3.4,1.8,-.2,0,7);ctx.fill()}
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
    case 'flower':ctx.fillStyle='#ff8fb1';for(let i=0;i<5;i++){const a=i*1.2566;ctx.beginPath();ctx.arc(-face*5+Math.cos(a)*3.5,-27+Math.sin(a)*3.5,2.6,0,7);ctx.fill()}
      ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(-face*5,-27,2,0,7);ctx.fill();break;
    case 'phones':ctx.strokeStyle='#33415c';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,-19,12,Math.PI*1.1,Math.PI*1.9);ctx.stroke();
      ctx.fillStyle='#e8602c';ctx.beginPath();ctx.roundRect(-14,-21,5,9,2);ctx.roundRect(9,-21,5,9,2);ctx.fill();break;
    case 'chef':ctx.fillStyle='#ffffff';ctx.fillRect(-8,-31,16,6);for(const x of[-6,0,6]){ctx.beginPath();ctx.arc(x,-34,5,0,7);ctx.fill()}
      ctx.fillStyle='#0002';ctx.fillRect(-8,-27,16,1.5);break;
    case 'horns':ctx.fillStyle='#9aa7b4';ctx.beginPath();ctx.arc(0,-24,10,Math.PI,0);ctx.fill();ctx.fillStyle='#f4f1e8';
      for(const sx of[-1,1]){ctx.beginPath();ctx.moveTo(sx*8,-28);ctx.quadraticCurveTo(sx*17,-30,sx*15,-40);ctx.quadraticCurveTo(sx*13,-32,sx*5,-31);ctx.fill()}
      ctx.fillStyle='#6b7784';ctx.fillRect(-10,-25,20,2);break;
    case 'halo':ctx.strokeStyle='#ffe48a';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,-34,9,3,0,0,7);ctx.stroke();
      ctx.strokeStyle='#ffe48a44';ctx.lineWidth=6;ctx.stroke();break;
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
