// Pearl & Gem collection (50 pearl items, 10 gem items, prizes for collecting) and the Treasure track.
(()=>{const A=window.Arcade,S=A.S;
const PAL=[['#ffe3ef','#ff6fa8','Pink'],['#e3f6ff','#3a8fd8','Sky'],['#eafff0','#2aa86a','Mint'],['#fff4d6','#e8a020','Sunny'],['#efe3ff','#8a5ad8','Lilac'],['#ffe9df','#e8602c','Coral']];
const STY=[['stripe','stripes'],['dot','polka dots'],['check','checkers'],['zig','zigzag'],['star','stars'],['heart','hearts'],['wave','waves'],['diag','diagonals']];
const COATS={};
STY.forEach(([s,sn],si)=>[0,1].forEach(k=>{const p=PAL[(si+k*3)%6],id='pp_'+s+'_'+k;COATS[id]={s,base:p[0],acc:p[1]};A.BODIES.push([p[0],p[2]+' '+sn,1,id,3+(si%4)+k])}));
const GCOAT={gk_aurora:'Aurora',gk_lava:'Lava flow',gk_starfield:'Starfield'};
A.BODIES.push(['#1a3a5a','Aurora',1,'gk_aurora',2,1],['#3a1208','Lava flow',1,'gk_lava',3,1],['#0c1030','Starfield',1,'gk_starfield',4,1]);
const clipBody=ctx=>{ctx.save();ctx.beginPath();ctx.roundRect(-11,-26,22,24,[11,11,5,5]);ctx.clip()};
const star=(ctx,x,y,r)=>{ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fill()};
const heart=(ctx,x,y,r)=>{ctx.beginPath();ctx.moveTo(x,y+r);ctx.bezierCurveTo(x-r*1.6,y-r*.2,x-r*.6,y-r*1.4,x,y-r*.4);ctx.bezierCurveTo(x+r*.6,y-r*1.4,x+r*1.6,y-r*.2,x,y+r);ctx.fill()};
A.drawGenCoat=(ctx,pat,c)=>{const C=COATS[pat],t=performance.now()/1000;
  if(C){clipBody(ctx);ctx.fillStyle=C.base;ctx.fillRect(-12,-27,24,26);ctx.fillStyle=ctx.strokeStyle=C.acc;ctx.lineWidth=2.2;
    if(C.s==='stripe')for(let x=-11;x<12;x+=6)ctx.fillRect(x,-27,3,26);
    else if(C.s==='dot')for(let y=-23;y<0;y+=6)for(let x=-10+(y/6%2?3:0);x<12;x+=6){ctx.beginPath();ctx.arc(x,y,1.6,0,7);ctx.fill()}
    else if(C.s==='check')for(let y=-26;y<0;y+=5)for(let x=-11;x<12;x+=5)if(((x+11)/5+(y+26)/5)%2===0)ctx.fillRect(x,y,5,5);
    else if(C.s==='zig')for(let y=-22;y<0;y+=7){ctx.beginPath();for(let x=-12;x<13;x+=4)ctx.lineTo(x,y+((x+12)/4%2?-2.5:2.5));ctx.stroke()}
    else if(C.s==='star')for(const [x,y] of [[-5,-20],[5,-14],[-4,-7],[6,-23],[0,-11]])star(ctx,x,y,2.6);
    else if(C.s==='heart')for(const [x,y] of [[-5,-20],[5,-14],[-4,-7],[6,-23]])heart(ctx,x,y,2.4);
    else if(C.s==='wave')for(let y=-22;y<0;y+=6){ctx.beginPath();for(let x=-12;x<13;x+=1)ctx.lineTo(x,y+Math.sin(x*.6+t*2)*1.6);ctx.stroke()}
    else if(C.s==='diag')for(let x=-30;x<14;x+=6){ctx.beginPath();ctx.moveTo(x,-1);ctx.lineTo(x+26,-27);ctx.stroke()}
    ctx.restore();return}
  if(pat==='gk_aurora'){clipBody(ctx);const g=ctx.createLinearGradient(-11,-26,11,-2);const h=t*40;g.addColorStop(0,`hsl(${h%360},80%,60%)`);g.addColorStop(.5,`hsl(${(h+120)%360},80%,55%)`);g.addColorStop(1,`hsl(${(h+240)%360},80%,60%)`);ctx.fillStyle=g;ctx.fillRect(-12,-27,24,26);ctx.globalAlpha=.4;ctx.fillStyle='#fff';for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(-4+i*4,-20+i*6+Math.sin(t*2+i)*2,8,1.5,-.4,0,7);ctx.fill()}ctx.restore();return}
  if(pat==='gk_lava'){clipBody(ctx);ctx.fillStyle='#3a1208';ctx.fillRect(-12,-27,24,26);ctx.strokeStyle='#ff7a1a';ctx.shadowColor='#ffb020';ctx.shadowBlur=6;ctx.lineWidth=1.8;for(let i=0;i<4;i++){ctx.beginPath();for(let y=-27;y<0;y+=2)ctx.lineTo(-8+i*5.5+Math.sin(y*.4+t*3+i)*2,y);ctx.stroke()}ctx.restore();return}
  if(pat==='gk_starfield'){clipBody(ctx);ctx.fillStyle='#0c1030';ctx.fillRect(-12,-27,24,26);for(let i=0;i<14;i++){const x=((i*37)%22)-11,y=-26+((i*53)%24);ctx.globalAlpha=.5+.5*Math.sin(t*3+i);ctx.fillStyle=i%3?'#fff':'#ffe48a';ctx.fillRect(x,y,1.4,1.4)}ctx.globalAlpha=1;ctx.fillStyle='#c58bff';ctx.beginPath();ctx.arc(4,-12,3,0,7);ctx.fill();ctx.restore();return}};
A.GEN_SWBG={};
for(const [id,C] of Object.entries(COATS)){const b=C.base,a=C.acc;A.GEN_SWBG[id]=()=>({stripe:`repeating-linear-gradient(90deg,${b} 0 5px,${a} 5px 9px)`,dot:`radial-gradient(${a} 30%,transparent 34%) 0 0/9px 9px,${b}`,check:`conic-gradient(${a} 25%,${b} 0 50%,${a} 0 75%,${b} 0) 0 0/12px 12px`,zig:`linear-gradient(135deg,${a} 25%,transparent 25%) -6px 0/12px 12px,linear-gradient(225deg,${a} 25%,${b} 25%) -6px 0/12px 12px`,star:`radial-gradient(circle,${a} 22%,transparent 26%) 0 0/11px 11px,${b}`,heart:`radial-gradient(circle,${a} 28%,transparent 32%) 3px 3px/12px 12px,${b}`,wave:`repeating-radial-gradient(circle at 50% 120%,${b} 0 4px,${a} 4px 6px)`,diag:`repeating-linear-gradient(45deg,${b} 0 5px,${a} 5px 8px)`})[C.s]}
A.GEN_SWBG.gk_aurora=()=>'linear-gradient(135deg,#3aff9a,#3a8fd8,#c58bff)';A.GEN_SWBG.gk_lava=()=>'repeating-linear-gradient(80deg,#3a1208 0 5px,#ff7a1a 5px 7px)';A.GEN_SWBG.gk_starfield=()=>'radial-gradient(#fff 15%,transparent 20%) 0 0/7px 7px,#0c1030';
// hats
const GEMC=[['#ff4d6d','Ruby'],['#3a8fd8','Sapphire'],['#2aa86a','Emerald'],['#ffd34a','Topaz'],['#c58bff','Amethyst'],['#ff9a3c','Amber']];
GEMC.forEach(([c,n],i)=>A.HATS.push({id:'pk_crown_'+i,name:n+' pearl crown',cost:0,earn:'Pearl shop',pearl:5+(i%3)}));
const PARTY=[['#ff6fa8','#fff'],['#3a8fd8','#ffe48a'],['#2aa86a','#fff'],['#e8a020','#e8602c'],['#8a5ad8','#7fd3ff'],['#14303a','#ffd34a']];
PARTY.forEach(([c],i)=>A.HATS.push({id:'pk_party_'+i,name:['Pink','Blue','Green','Gold','Purple','Midnight'][i]+' party hat',cost:0,earn:'Pearl shop',pearl:3+(i%2)}));
A.HATS.push({id:'gk_halo',name:'Starlight halo',cost:0,earn:'Gem vault',gem:3},{id:'gk_flame',name:'Flame crown',cost:0,earn:'Gem vault',gem:4},
  {id:'pk_king',name:'Pearl king crown',cost:0,earn:'Collect all 50 pearl items'},{id:'gk_legend',name:'Legend crown',cost:0,earn:'Collect all 10 gem items'},{id:'tk_captain',name:'Treasure captain hat',cost:0,earn:'Finish the Pirate treasure track'});
const _dh=A.drawHat;
A.drawHat=(ctx,hat,dk,face)=>{if(!hat||!/^(pk_|gk_|tk_)/.test(hat))return _dh(ctx,hat,dk,face);const t=performance.now()/1000;ctx.save();
  const crown=(c,h,gemc)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-10,-27);ctx.lineTo(-10,-34-h*.5);ctx.lineTo(-5,-30);ctx.lineTo(0,-36-h);ctx.lineTo(5,-30);ctx.lineTo(10,-34-h*.5);ctx.lineTo(10,-27);ctx.closePath();ctx.fill();ctx.fillStyle='#f4eef8';ctx.beginPath();ctx.roundRect(-11,-29,22,4,2);ctx.fill();for(const x of [-7,-2.3,2.3,7]){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,-27,1.3,0,7);ctx.fill()}ctx.fillStyle=gemc;ctx.shadowColor=gemc;ctx.shadowBlur=5;ctx.beginPath();ctx.arc(0,-31,2.2,0,7);ctx.fill();ctx.shadowBlur=0};
  let m;
  if(m=hat.match(/^pk_crown_(\d)/)){const [c]=GEMC[+m[1]];crown('#e8dcf2',4,c)}
  else if(m=hat.match(/^pk_party_(\d)/)){const [c,s]=PARTY[+m[1]];ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-8,-26);ctx.lineTo(0,-44);ctx.lineTo(8,-26);ctx.closePath();ctx.fill();ctx.save();ctx.clip();ctx.strokeStyle=s;ctx.lineWidth=2;for(let y=-40;y<-24;y+=5){ctx.beginPath();ctx.moveTo(-10,y+3);ctx.lineTo(10,y-3);ctx.stroke()}ctx.restore();ctx.fillStyle=s;ctx.beginPath();ctx.arc(0,-44,2.6,0,7);ctx.fill()}
  else if(hat==='gk_halo'){ctx.strokeStyle='#ffe48a';ctx.shadowColor='#fff3a0';ctx.shadowBlur=10;ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(0,-36+Math.sin(t*2)*1.2,10,3,0,0,7);ctx.stroke();ctx.fillStyle='#fff';for(let i=0;i<3;i++){const a=t*2+i*2.1;ctx.fillRect(Math.cos(a)*10-1,-36+Math.sin(a)*3-1,2,2)}}
  else if(hat==='gk_flame'){crown('#ffb020',3,'#ff4d6d');for(let i=-1;i<=1;i++){const fl=Math.sin(t*9+i*2)*2;ctx.fillStyle='#ff7a1a';ctx.shadowColor='#ffb020';ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(i*6-3,-33);ctx.quadraticCurveTo(i*6,-44-fl-(i?0:4),i*6+3,-33);ctx.fill();ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.moveTo(i*6-1.5,-33);ctx.quadraticCurveTo(i*6,-39-fl,i*6+1.5,-33);ctx.fill()}}
  else if(hat==='pk_king'){crown('#fdf8ff',8,'#c58bff');ctx.fillStyle='#fff';ctx.shadowColor='#e4d6f0';ctx.shadowBlur=6;for(const [x,y] of [[-10,-38],[0,-45],[10,-38]]){ctx.beginPath();ctx.arc(x,y,2,0,7);ctx.fill()}}
  else if(hat==='gk_legend'){const h=(t*60)%360;crown(`hsl(${h},85%,62%)`,7,`hsl(${(h+180)%360},90%,60%)`);ctx.fillStyle='#fff';for(let i=0;i<4;i++){const a=t*3+i*1.6;ctx.globalAlpha=.5+.5*Math.sin(a);star(ctx,Math.cos(a)*14,-36+Math.sin(a)*5,1.8)}}
  else if(hat==='tk_captain'){ctx.fillStyle='#1c1c22';ctx.beginPath();ctx.moveTo(-15,-27);ctx.quadraticCurveTo(0,-46,15,-27);ctx.quadraticCurveTo(0,-32,-15,-27);ctx.fill();ctx.strokeStyle='#ffd34a';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-14,-27.5);ctx.quadraticCurveTo(0,-32,14,-27.5);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,-35,3,0,7);ctx.fill();ctx.fillStyle='#1c1c22';ctx.fillRect(-1.5,-35.5,1,1);ctx.fillRect(.6,-35.5,1,1);ctx.fillStyle='#ff4d6d';ctx.beginPath();ctx.moveTo(10,-34);ctx.quadraticCurveTo(18,-44,20,-36);ctx.quadraticCurveTo(16,-38,11,-31);ctx.fill()}
  else if(m=hat.match(/^tk_t(\d+)/)){const th=A.TRACK_THEMES.find(x=>x.hat===hat);crown(th.col,6,'#fff');ctx.font='9px sans-serif';ctx.textAlign='center';if(!th.emoji){const em=document.createElement('textarea');em.innerHTML=th.icon;th.emoji=em.value}ctx.fillText(th.emoji,0,-30)}
  else if(hat==='tk_astro'){ctx.strokeStyle='#dfe6ff';ctx.lineWidth=2.4;ctx.fillStyle='#7fd3ff30';ctx.beginPath();ctx.arc(0,-16,15,Math.PI*1.05,Math.PI*1.95);ctx.fill();ctx.stroke();ctx.strokeStyle='#bfc8e0';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(6,-29);ctx.lineTo(9,-37);ctx.stroke();ctx.fillStyle=Math.sin(t*6)>0?'#ff4d6d':'#ffd34a';ctx.beginPath();ctx.arc(9,-38,1.8,0,7);ctx.fill()}
  else if(hat==='tk_horns'){for(const sx of [-1,1]){ctx.fillStyle='#f4eadc';ctx.beginPath();ctx.moveTo(sx*4,-26);ctx.quadraticCurveTo(sx*12,-32,sx*9,-41);ctx.quadraticCurveTo(sx*9,-32,sx*9,-26);ctx.closePath();ctx.fill()}ctx.fillStyle='#e8602c';for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*3-1.5,-26);ctx.lineTo(i*3,-30-(2-Math.abs(i)));ctx.lineTo(i*3+1.5,-26);ctx.fill()}}
  else if(hat==='tk_coral'){ctx.strokeStyle='#ff7a8a';ctx.lineWidth=2.2;ctx.lineCap='round';for(const [x,h] of [[-7,8],[-2,12],[3,10],[8,7]]){ctx.beginPath();ctx.moveTo(x,-26);ctx.lineTo(x,-26-h);ctx.moveTo(x,-29-h*.4);ctx.lineTo(x+(x<0?-3:3),-32-h*.5);ctx.stroke()}ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-2,-27,2,0,7);ctx.fill()}
  else if(hat==='tk_candy'){ctx.fillStyle='#f4eef8';ctx.beginPath();ctx.roundRect(-10,-29,20,4,2);ctx.fill();for(const [x,c] of [[-6,'#ff6fa8'],[0,'#7fd3ff'],[6,'#ffd34a']]){ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,-29);ctx.lineTo(x,-35);ctx.stroke();ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,-37,3.4,0,7);ctx.fill();ctx.strokeStyle='#ffffffb0';ctx.beginPath();ctx.arc(x,-37,1.8,t*3,t*3+4);ctx.stroke()}}
  else if(hat==='tk_volcano'){ctx.fillStyle='#5a3a2a';ctx.beginPath();ctx.moveTo(-11,-26);ctx.lineTo(-5,-37);ctx.lineTo(5,-37);ctx.lineTo(11,-26);ctx.closePath();ctx.fill();ctx.fillStyle='#ff7a1a';ctx.shadowColor='#ffb020';ctx.shadowBlur=8;ctx.beginPath();ctx.ellipse(0,-37,5,1.6,0,0,7);ctx.fill();for(let i=0;i<3;i++){const k=(t*1.5+i/3)%1;ctx.globalAlpha=1-k;ctx.beginPath();ctx.arc(Math.sin(i*2+t)*3,-38-k*10,1.6,0,7);ctx.fill()}ctx.globalAlpha=1;ctx.beginPath();ctx.moveTo(-2,-37);ctx.lineTo(-3,-31);ctx.lineTo(0,-34);ctx.fill()}
  ctx.restore()};
// faces (cheek stickers)
const STK=[['heart','#ff6fa8','Pink heart'],['heart','#ff4d6d','Red heart'],['star','#ffd34a','Gold star'],['star','#7fd3ff','Ice star'],['bolt','#ffe48a','Lightning'],['bolt','#c58bff','Purple bolt'],['flower','#ff8fb1','Pink flower'],['flower','#fff','White flower']];
STK.forEach(([s,c,n],i)=>A.FACES.push({id:'fs_'+i,name:n+' sticker',cost:1,pearl:3+(i%3)}));
const _df=A.drawFace;
A.drawFace=(ctx,f,face)=>{const m=f&&f.match&&f.match(/^fs_(\d)/);if(!m)return _df(ctx,f,face);_df(ctx,'plain',face);const [s,c]=STK[+m[1]],x=face*4+(face>=0?7:-7),y=-12.5;ctx.save();ctx.fillStyle=c;ctx.strokeStyle='#14303a55';ctx.lineWidth=.6;
  if(s==='heart')heart(ctx,x,y,2);else if(s==='star')star(ctx,x,y,2.6);else if(s==='bolt'){ctx.beginPath();ctx.moveTo(x+1,y-3);ctx.lineTo(x-1.6,y+.3);ctx.lineTo(x,y+.3);ctx.lineTo(x-1,y+3);ctx.lineTo(x+1.8,y-.6);ctx.lineTo(x+.2,y-.6);ctx.closePath();ctx.fill()}
  else{for(let i=0;i<5;i++){const a=i*1.257;ctx.beginPath();ctx.arc(x+Math.cos(a)*1.5,y+Math.sin(a)*1.5,1.1,0,7);ctx.fill()}ctx.fillStyle='#ffd34a';ctx.beginPath();ctx.arc(x,y,.9,0,7);ctx.fill()}ctx.restore()};
// pets
const SLIME=[['#7ee08a','Lime'],['#7fd3ff','Sky'],['#ff8fb1','Bubblegum'],['#c58bff','Grape'],['#ffd34a','Lemon'],['#ff9a3c','Orange']];
SLIME.forEach(([c,n],i)=>A.PETS.push({id:'pg_slime_'+i,name:n+' slime',cost:1,pearl:4+(i%3)}));
const DRAKE=[['#e8602c','Fire'],['#3a8fd8','Water'],['#2aa86a','Forest'],['#f4f1e8','Cloud'],['#4a4f73','Shadow']];
DRAKE.forEach(([c,n],i)=>A.PETS.push({id:'pg_drake_'+i,name:n+' baby dragon',cost:1,pearl:7+(i%4)}));
A.PETS.push({id:'pg_gemdrake_r',name:'Ruby gem dragon',cost:1,gem:5},{id:'pg_gemdrake_g',name:'Emerald gem dragon',cost:1,gem:6});
const _dp=A.drawPet;
A.drawPet=(ctx,id,face)=>{if(!id||!id.startsWith('pg_'))return _dp(ctx,id,face);const t=performance.now()/1000,b=Math.abs(Math.sin(t*5))*1.5;ctx.save();ctx.scale(face,1);
  const eye=(x,y)=>{ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,1.5,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(x-.2,y-.6,1.2,1.4)};let m;
  if(m=id.match(/^pg_slime_(\d)/)){const c=SLIME[+m[1]][0],w=Math.sin(t*6)*.12;ctx.fillStyle=c;ctx.globalAlpha=.92;ctx.beginPath();ctx.ellipse(0,-5,7*(1+w),5.5*(1-w),0,Math.PI,0);ctx.lineTo(7*(1+w),0);ctx.lineTo(-7*(1+w),0);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#ffffff80';ctx.beginPath();ctx.ellipse(-3,-7,2,1.2,-.5,0,7);ctx.fill();eye(-1.5,-5);eye(2.5,-5)}
  else{const gem=id.startsWith('pg_gemdrake'),c=gem?(id.endsWith('_r')?'#ff4d6d':'#2aa86a'):DRAKE[+id.slice(-1)][0],fl=Math.sin(t*8)*4;if(gem){ctx.shadowColor=c;ctx.shadowBlur=9}
    ctx.fillStyle=A.shade?A.shade(c,-.2):c;ctx.beginPath();ctx.moveTo(-2,-15-b);ctx.lineTo(-9,-22-b-fl);ctx.lineTo(-6,-14-b);ctx.fill();
    ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(0,-13-b,6.5,4.5,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(6,-17-b,3.8,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-6,-13-b);ctx.quadraticCurveTo(-12,-12-b,-11,-8-b);ctx.lineTo(-6,-11-b);ctx.fill();
    ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.moveTo(5,-20-b);ctx.lineTo(4,-24-b);ctx.lineTo(7,-20.5-b);ctx.fill();ctx.shadowBlur=0;eye(7,-17.5-b);
    if(gem){ctx.fillStyle='#ffffffb0';ctx.beginPath();ctx.moveTo(-2,-15-b);ctx.lineTo(1,-11-b);ctx.lineTo(-3,-11-b);ctx.fill()}}
  ctx.restore()};
// collection
const ownK=k=>S.owned.includes(k);
A.pearlItems=()=>[...A.HATS.filter(h=>h.pearl).map(h=>h.id),...A.BODIES.filter(b=>b[4]&&!b[5]).map(b=>'c:'+b[3]),...A.FACES.filter(f=>f.pearl).map(f=>'f:'+f.id),...A.PETS.filter(f=>f.pearl).map(f=>'p:'+f.id)];
A.gemItems=()=>[...A.HATS.filter(h=>h.gem).map(h=>h.id),...A.BODIES.filter(b=>b[5]).map(b=>'c:'+b[3]),...A.FACES.filter(f=>f.gem).map(f=>'f:'+f.id),...A.PETS.filter(f=>f.gem).map(f=>'p:'+f.id)];
A.collectCount=()=>({p:A.pearlItems().filter(ownK).length,pt:A.pearlItems().length,g:A.gemItems().filter(ownK).length,gt:A.gemItems().length});
const give=k=>{if(!ownK(k))S.owned.push(k)};
A.PEARL_MS=[[10,'+5 pearls',()=>{S.pearls+=5}],[25,'+1 gem',()=>{S.gems++}],[40,'+3 gold tickets and 2 mystery chests',()=>{S.goldTix+=3;S.chests+=2}],[50,'+3 gems and the Pearl king crown',()=>{S.gems+=3;give('pk_king')}]];
A.GEM_MS=[[5,'+1000 gold and 10 pearls',()=>{S.gold+=1000;S.pearls+=10}],[10,'+5 gold tickets and the Legend crown',()=>{S.goldTix+=5;give('gk_legend')}]];
A.checkCollect=()=>{S.collect=S.collect||{p:0,g:0};const c=A.collectCount(),out=[];
  while(S.collect.p<A.PEARL_MS.length&&c.p>=A.PEARL_MS[S.collect.p][0]){const [n,txt,f]=A.PEARL_MS[S.collect.p++];f();out.push(`<b>${n} pearl items collected!</b> Prize: ${txt}`)}
  while(S.collect.g<A.GEM_MS.length&&c.g>=A.GEM_MS[S.collect.g][0]){const [n,txt,f]=A.GEM_MS[S.collect.g++];f();out.push(`<b>${n} gem items collected!</b> Prize: ${txt}`)}
  return out};
A.afterBuy=()=>{for(const m of A.checkCollect()){A.toast&&A.toast(m);A.sfx&&A.sfx('record')}A.save();A.metaTrophies&&A.metaTrophies()};
A.TROPHIES.push({id:'pearlall',name:'Pearl collector',desc:'Own all 50 pearl items',gold:500,test:()=>A.collectCount().p>=50},{id:'gemall',name:'Gem master',desc:'Own all 10 gem items',gold:800,test:()=>A.collectCount().g>=10},{id:'track',name:'Treasure captain',desc:'Finish the Treasure track',gold:400,test:()=>(S.track&&S.track.season||1)>1});
// treasure track
A.TRACK_STEP=60;A.TRACK_LEN=40;
A.TRACK_THEMES=[
 {name:'Pirate',icon:'&#127988;&#8205;&#9760;&#65039;',col:'#c8a46a',gold:'pirate gold',hat:'tk_captain',hatName:'Treasure captain hat',intro:'Sail the seven seas and dig up pirate treasure!'},
 {name:'Space',icon:'&#128640;',col:'#7a8cff',gold:'space coins',hat:'tk_astro',hatName:'Astronaut helmet',intro:'Blast off and collect treasure from the stars!'},
 {name:'Dragon',icon:'&#128009;',col:'#ff7a5a',gold:'dragon gold',hat:'tk_horns',hatName:'Dragon horns',intro:'Raid the dragon hoard (before the dragon wakes up)!'},
 {name:'Ocean',icon:'&#128011;',col:'#3ab0c8',gold:'sunken gold',hat:'tk_coral',hatName:'Coral crown',intro:'Dive deep for sunken treasure!'},
 {name:'Candy',icon:'&#127853;',col:'#ff8fc8',gold:'candy coins',hat:'tk_candy',hatName:'Lollipop crown',intro:'Collect sweet treats in Candy Land!'},
 {name:'Volcano',icon:'&#127755;',col:'#ff5a2a',gold:'lava gold',hat:'tk_volcano',hatName:'Volcano crown',intro:'Grab the treasure before the volcano blows!'},
 {name:'Jungle',icon:'&#127796;',col:'#3aa85a',gold:'jungle gems',hat:'tk_t0',hatName:'Jungle crown',intro:'Swing through the vines to find lost jungle gems!',gen:1},
 {name:'Arctic',icon:'&#128039;',col:'#9ad8f0',gold:'frozen coins',hat:'tk_t1',hatName:'Arctic crown',intro:'Slide across the ice with the penguins!',gen:1},
 {name:'Desert',icon:'&#127964;',col:'#e8b860',gold:'desert gold',hat:'tk_t2',hatName:'Desert crown',intro:'Dig up treasure hidden under the sand dunes!',gen:1},
 {name:'Robot',icon:'&#129302;',col:'#8aa0b8',gold:'robo bolts',hat:'tk_t3',hatName:'Robot crown',intro:'Build robots and collect shiny bolts!',gen:1},
 {name:'Dinosaur',icon:'&#129430;',col:'#6aa04a',gold:'dino coins',hat:'tk_t4',hatName:'Dinosaur crown',intro:'Stomp back in time to the land of dinosaurs!',gen:1},
 {name:'Ninja',icon:'&#129399;',col:'#4a4a6a',gold:'ninja coins',hat:'tk_t5',hatName:'Ninja crown',intro:'Sneak through the shadows like a ninja!',gen:1},
 {name:'Knight',icon:'&#9876;&#65039;',col:'#a0a8c0',gold:'castle gold',hat:'tk_t6',hatName:'Knight crown',intro:'Defend the castle and earn your knighthood!',gen:1},
 {name:'Fairy',icon:'&#129498;',col:'#f0a0e0',gold:'fairy dust',hat:'tk_t7',hatName:'Fairy crown',intro:'Follow the fairies through a sparkly forest!',gen:1},
 {name:'Monster',icon:'&#128126;',col:'#80d040',gold:'monster coins',hat:'tk_t8',hatName:'Monster crown',intro:'Make friends with silly monsters!',gen:1},
 {name:'Pizza',icon:'&#127829;',col:'#f08a3a',gold:'pizza coins',hat:'tk_t9',hatName:'Pizza crown',intro:'Bake the biggest pizza in the world!',gen:1},
 {name:'Music',icon:'&#127928;',col:'#c070ff',gold:'music notes',hat:'tk_t10',hatName:'Music crown',intro:'Rock out and collect musical treasure!',gen:1},
 {name:'Sports',icon:'&#9917;',col:'#40b0f0',gold:'trophy coins',hat:'tk_t11',hatName:'Sports crown',intro:'Win every game in the Sports track!',gen:1},
 {name:'Farm',icon:'&#128004;',col:'#c0a060',gold:'farm coins',hat:'tk_t12',hatName:'Farm crown',intro:'Help out on the farm and grow golden crops!',gen:1},
 {name:'Rainbow',icon:'&#127752;',col:'#ff80a0',gold:'rainbow coins',hat:'tk_t13',hatName:'Rainbow crown',intro:'Find the pot of gold at the end of the rainbow!',gen:1},
 {name:'Haunted',icon:'&#128123;',col:'#7a6aa0',gold:'ghost coins',hat:'tk_t14',hatName:'Haunted crown',intro:'Explore the spooky (but friendly) haunted house!',gen:1},
 {name:'Circus',icon:'&#127914;',col:'#ff5a5a',gold:'circus coins',hat:'tk_t15',hatName:'Circus crown',intro:'Juggle, tumble and fly in the big top!',gen:1},
 {name:'Wild West',icon:'&#129312;',col:'#c08040',gold:'sheriff gold',hat:'tk_t16',hatName:'Wild West crown',intro:'Ride into town and become the sheriff!',gen:1},
 {name:'Sky Castle',icon:'&#127984;',col:'#a0c8ff',gold:'cloud coins',hat:'tk_t17',hatName:'Sky Castle crown',intro:'Climb the beanstalk to the castle in the clouds!',gen:1},
 {name:'Crystal Cave',icon:'&#128142;',col:'#80e0e0',gold:'crystal coins',hat:'tk_t18',hatName:'Crystal Cave crown',intro:'Mine glowing crystals deep underground!',gen:1},
 {name:'Toy Box',icon:'&#129528;',col:'#ffa040',gold:'toy coins',hat:'tk_t19',hatName:'Toy Box crown',intro:'Shrink down and adventure inside the toy box!',gen:1},
 {name:'Ice Cream',icon:'&#127846;',col:'#ffc0d0',gold:'sprinkle coins',hat:'tk_t20',hatName:'Ice Cream crown',intro:'Scoop the tallest ice cream ever!',gen:1},
 {name:'Galaxy',icon:'&#127756;',col:'#5040a0',gold:'star coins',hat:'tk_t21',hatName:'Galaxy crown',intro:'Travel past planets to the edge of the galaxy!',gen:1},
 {name:'Bug World',icon:'&#128030;',col:'#a0d040',gold:'bug bucks',hat:'tk_t22',hatName:'Bug World crown',intro:'Tiny adventures with ladybugs and beetles!',gen:1},
 {name:'Snow Day',icon:'&#9731;&#65039;',col:'#d0e8ff',gold:'snowflake coins',hat:'tk_t23',hatName:'Snow Day crown',intro:'Build snow forts and win the snowball fight!',gen:1}];
A.trackTheme=(season)=>A.TRACK_THEMES[((season||A.track().season||1)-1)%A.TRACK_THEMES.length];
for(const th of A.TRACK_THEMES)if(th.hat!=='tk_captain')A.HATS.push({id:th.hat,name:th.hatName,cost:0,earn:'Finish the '+th.name+' treasure track'});
A.trackReward=i=>{// i = 1..40
  const th=A.trackTheme();if(i===A.TRACK_LEN)return['&#127913;',th.hatName+' + 1 gem',()=>{give(th.hat);S.gems++}];
  if(i%10===0)return['&#128142;','1 gem',()=>{S.gems++}];
  if(i%5===0)return['&#127873;','Mystery chest + 2 pearls',()=>{S.chests++;S.pearls+=2}];
  if(i%4===0)return['&#127903;','1 gold ticket',()=>{S.goldTix++}];
  if(i%3===0)return['&#129450;','1 pearl',()=>{S.pearls++}];
  if(i%2===0)return['&#127915;','10 tickets',()=>{S.tickets+=10}];
  const g=40+i*10;return[i===1?th.icon:'&#129689;',g+' '+th.gold,()=>{S.gold+=g}]};
A.track=()=>{S.track=S.track||{pts:0,claimed:0,season:1};return S.track};
A.trackReady=()=>{const T=A.track();return Math.min(A.TRACK_LEN,Math.floor(T.pts/A.TRACK_STEP))-T.claimed};
A.claimTrack=()=>{const T=A.track();if(A.trackReady()<=0)return null;const i=++T.claimed,r=A.trackReward(i);r[2]();let lap=false;
  if(T.claimed>=A.TRACK_LEN){T.pts-=A.TRACK_LEN*A.TRACK_STEP;T.claimed=0;T.season=(T.season||1)+1;lap=true}A.save();return{i,r,lap}};
const _ag=A.afterGame;
A.afterGame=ev=>{const res=_ag(ev),T=A.track(),pts=8+Math.min(30,Math.round((ev.gold||0)/6))+(ev.place===1?5:0)+(ev.nb?3:0);const before=A.trackReady();T.pts+=pts;const now=A.trackReady();
  const left=(T.claimed+now+1)*A.TRACK_STEP-T.pts;
  res.lines.push(`<p class="trackline">${A.trackTheme().icon} ${A.trackTheme().name} treasure track: <b>+${pts} stars</b>. ${now>0?`<b>${now} prize${now>1?'s':''} ready to claim</b> in the Shop!`:`${left} more stars to the next prize.`}</p>`);return res};
})();
