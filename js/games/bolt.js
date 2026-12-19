// Bolt Runner 1-5: original side-scrolling robot action games. Run, jump, wall-jump, dash and charge your arm
// blaster through stages, beat 4 robot bosses per game to take their weapons (each boss is weak to another boss's
// weapon), then storm Dr. Wreck's fortress. Each game adds something: 2 air dash, 3 double jump, 4 Nova the sword
// hero, 5 guard armor and a boss rush. Progress is saved per game in S.bolt[id].
(()=>{
const A=Arcade,W=A.W,TL=24,ROWS=16,G=1150,RUN=150,JUMPV=430,DASH=320;
const WEAP={
  spread:{name:'Spread Shot',col:'#ff8f5a',cost:1},homing:{name:'Seeker Orb',col:'#7fd3ff',cost:1},wave:{name:'Wave Beam',col:'#c58bff',cost:1},
  bomb:{name:'Tusk Bomb',col:'#ffd34a',cost:2},boomer:{name:'Fin Boomerang',col:'#5ff0c0',cost:1},ice:{name:'Frost Shot',col:'#bfe9ff',cost:1}};
// name, colour, look, weapon given, attack patterns, stage name
const GAMES=[
  {id:'bolt1',name:'Bolt Runner',boss:'Dr. Wreck',feat:{},bosses:[
    ['Coral Crab','#e8604a','claws','spread',['jump','shoot3','dash'],'Coral Reef'],['Storm Gull','#8fb3d9','wings','homing',['hover','shoot3','rain'],'Thunder Cliffs'],
    ['Magma Eel','#ff7a2c','fins','wave',['wave','dash','jump'],'Lava Works'],['Iron Walrus','#7d8b99','tusks','bomb',['jump','wave','shoot3'],'Frozen Dock']]},
  {id:'bolt2',name:'Bolt Runner 2',boss:'Wreck Titan',feat:{airDash:1},bosses:[
    ['Tide Shark','#3b8fd1','fins','boomer',['dash','wave','jump'],'Deep Trench'],['Spark Jelly','#d97bff','spikes','homing',['hover','rain','shoot3'],'Power Plant'],
    ['Sand Scorpion','#d9a441','claws','spread',['jump','dash','shoot3'],'Dune Base'],['Gear Octopus','#c8553d','shell','bomb',['shoot3','rain','jump'],'Gear Factory']]},
  {id:'bolt3',name:'Bolt Runner 3',boss:'Wreck Fortress Core',feat:{airDash:1,dbl:1},bosses:[
    ['Frost Seal','#9fd8ff','tusks','ice',['dash','shoot3','jump'],'Ice Cavern'],['Thunder Ray','#ffe14a','wings','wave',['hover','wave','rain'],'Storm Tower'],
    ['Lava Turtle','#e85a2c','shell','bomb',['jump','wave','shoot3'],'Volcano Lab'],['Wind Kite','#7ee08a','wings','boomer',['hover','dash','shoot3'],'Sky Harbor']]},
  {id:'bolt4',name:'Bolt Runner 4',boss:'Wreck Omega',feat:{airDash:1,dbl:1,nova:1},bosses:[
    ['Neon Squid','#ff5ad8','fins','homing',['hover','shoot3','wave'],'Neon City'],['Rock Rhino','#a08a72','tusks','bomb',['dash','jump','wave'],'Quarry'],
    ['Blaze Phoenix','#ff9a3c','wings','wave',['hover','rain','dash'],'Fire Temple'],['Mirror Mantis','#5fe0a0','claws','spread',['dash','shoot3','jump'],'Glass Jungle']]},
  {id:'bolt5',name:'Bolt Runner 5',boss:'Wreck Supreme',feat:{airDash:1,dbl:1,nova:1,armor:1,rush:1},bosses:[
    ['Quake Mole','#8a6a4a','claws','bomb',['jump','wave','dash'],'Deep Mine'],['Laser Lobster','#ff4a4a','claws','spread',['shoot3','dash','rain'],'Laser Lab'],
    ['Comet Kraken','#6a7bff','fins','homing',['hover','shoot3','wave'],'Space Port'],['Shadow Bat','#5a4a7a','wings','boomer',['hover','dash','rain'],'Dark Castle']]}];
// stage pieces, 12 tiles wide, bottom-aligned to row 15. #=block ^=spikes w=walker f=flyer t=turret h=hopper +=health
const CH=[
 ["............","............","............","...w.....w..","############","############"],
 ["............","........f...","....###.....","............","###......###","###^^^^^^###"],
 ["............",".........t..","......######","...#########","############","############"],
 ["....#..#####","....#..#####","....#..#####",".......#####","############","############"].map((r,i)=>i===0?"....#..#####":r),
 ["......f.....","............",".###....###.","............","##...##...##","##^^^##^^^##"],
 ["..########..","............","............","..h.....+.h.","############","############"],
 ["............",".....t......","....###.....","..w.....w...","############","############"],
 ["........f...","............","..##....h...","............","############","############"]];
CH[3]=["............",".......#####","....#..#####","....#..#####","....#..#####","############","############"].slice(-6);
CH[3]=["....#..#####","....#..#####","....#..#####","............","############","############"].map((r,i)=>i===3?"....#..#####":r);
const START=["............","............","............","............","############","############"];
const SECRET=["............","............","...@........","..###.......","..###.......","..###.......","..###.......","..###...w...","..###.......","..###.......","############","############"];
const ARMOR=[['Leg Armor','longer dash','#7fd3ff'],['Helmet','spikes only hurt now (no instant knock out)','#ffd34a'],['Body Armor','you take less damage','#ff8fb1'],['Arm Armor','faster charge, and charged boss weapons hit twice as hard','#9bff9b']];
const MID=["............","............","............",".....+......","############","############"];
function room(){const r=[];for(let y=0;y<ROWS;y++){let s='';for(let x=0;x<14;x++){const edge=x===13||(x===0&&(y<11||y>13));s+=y>=14||y<=1||edge?'#':x===0?'G':'.'}r.push(s)}return r}
const pad=c=>{const r=[];for(let i=0;i<ROWS-c.length;i++)r.push('.'.repeat(c[0].length));return r.concat(c)};
GAMES.forEach((GM,gi)=>{
A.register({
  id:GM.id,name:GM.name,tag:['Run, jump, wall-jump and blast 4 robot bosses!','Now with air dash: 4 new bosses!','Double jump and 4 new bosses!','Play as Bolt or Nova the sword hero!','Guard armor, Nova and a giant boss rush!'][gi],
  blurb:`An action game with your climber in robot armor. Run, jump, slide down walls and wall-jump, dash, and charge your arm blaster. Pick any of 4 robot bosses: ${GM.bosses.map(b=>b[0]).join(', ')}. Beat a boss to take its weapon. Every boss is weak to another boss's weapon! Then storm the fortress and beat ${GM.boss}.`+(GM.feat.nova?' Choose Bolt (blaster) or Nova (energy sword) on the start card.':''),
  how:['◀ ▶ run, ▲ (or the Up arrow) jumps. Push into a wall while falling to slide, then ▲ to wall-jump','▼ dashes (hold it to keep dashing), or tap ◀ or ▶ twice fast'+(GM.feat.airDash?' (also in the air)':''),'Climb tall walls to find armor capsules, heart tanks and a sub tank','Shoot button (or Space): tap to shoot, hold to charge a big shot','Weapon button (or M) switches weapon after you beat bosses',GM.feat.dbl?'Jump again in the air for a double jump':'Grab green capsules to heal','On the boss screen, pick with the arrows and press Jump (or tap a boss)'],
  pad:['left','right','down','up','pet','jump'],jumpLabel:'Weapon',petLabel:'Shoot',topdown:true,spaceShoot:true,grid:true,fmt:s=>s+(s===1?' boss':' bosses'),noBest:false,
  opts:GM.feat.nova?[{key:'boltHero',label:'Hero',items:['Bolt (blaster)','Nova (sword)']}]:undefined,
  thumb(c,w,h){const b=GM.bosses[0];const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,A.shade(b[1],-.6));g.addColorStop(1,A.shade(b[1],-.25));c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle=A.shade(b[1],-.75);c.fillRect(0,h-16,w,16);for(let x=0;x<w;x+=14){c.fillStyle='#ffffff18';c.fillRect(x,h-16,13,2)}
    c.save();c.translate(34,h-16);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.fillStyle='#5b7fd1';c.fillRect(44,h-32,10,6);
    c.fillStyle='#bfe9ff';c.shadowColor='#7fd3ff';c.shadowBlur=8;c.beginPath();c.arc(70,h-29,6,0,7);c.fill();c.shadowBlur=0;
    drawBoss(c,{x:w-30,y:h-16,col:GM.bosses[gi%4][1],feat:GM.bosses[gi%4][2],face:-1,hurt:0,t:0},.75);
    c.fillStyle='#fff';c.font='400 15px "Lilita One",sans-serif';c.textAlign='left';c.fillText(gi?String(gi+1):'',8,18)},
  create(env){
    const S=A.S;S.bolt=S.bolt||{};const SV=S.bolt[GM.id]=S.bolt[GM.id]||{beat:[0,0,0,0],fin:0};SV.armor=SV.armor||[0,0,0,0];SV.hearts=SV.hearts||[0,0,0,0];SV.subE=SV.subE||0;
    const F=GM.feat,nova=F.nova&&A.opt('boltHero')===1,st=env.stats,top=40;
    let mode='select',sel=0,tt=0,msg=null,pops=[],parts=[];
    // stage state
    let tapT=9,tapD=0,LV=null,COLS=0,theme=null,P=null,foes=[],shots=[],eshots=[],items=[],boss=null,cam=0,camY=0,lives=3,check=null,roomX=0,stageIdx=-1,wlist=['buster'],wsel=0,ammo={},banner=null,inRoom=false,rushQ=[],won=null,sc=1;
    const pop=(x,y,txt,c)=>pops.push({x,y,txt,c,t:0});
    const save=()=>A.save();
    const tileAt=(c,r)=>{if(c<0||c>=COLS)return'#';if(r<0)return'#';if(r>=ROWS)return'.';return LV[r][c]};
    const solid=(c,r)=>{const t=tileAt(c,r);return t==='#'||t==='X'};
    function boxHit(x,y,w,h){const c0=Math.floor((x-w/2)/TL),c1=Math.floor((x+w/2-.01)/TL),r0=Math.floor((y-h)/TL),r1=Math.floor((y-.01)/TL);for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(solid(c,r))return true;return false}
    function build(idx){const rnd=A.seeded?A.seeded(GM.id.length*97+idx*13+gi):Math.random;let seed=gi*1000+idx*77+3;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
      const fin=idx===4,intro=idx===5,n=fin?10:intro?3:6;const parts=[pad(START)];const sec=(ch)=>pad(SECRET.map(r=>r.replace('@',ch)));
      for(let i=0;i<n;i++){parts.push(pad(CH[Math.floor(R()*CH.length)]));if(i===Math.floor(n/2)-1)parts.push(pad(MID));
        if(idx<4&&i===1)parts.push(sec(SV.armor[idx]?'.':'C'));if(idx<4&&i===4)parts.push(sec(SV.hearts[idx]?'.':'H'));if(idx===1&&i===2&&!SV.sub)parts.push(sec('S'))}
      parts.push(pad(START));parts.push(room());LV=[];for(let r=0;r<ROWS;r++)LV.push(parts.map(p=>p[r]).join(''));COLS=LV[0].length;roomX=(COLS-14)*TL;
      foes=[];items=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const ch=LV[r][c];if('wfth+CHS'.includes(ch)){const x=c*TL+TL/2,y=(r+1)*TL;if(ch==='+')items.push({x,y,k:'hp',big:1});else if('CHS'.includes(ch))items.push({x,y,k:{C:'cap',H:'heart',S:'sub'}[ch]});else foes.push(mkFoe(ch,x,y,idx));LV[r]=LV[r].slice(0,c)+'.'+LV[r].slice(c+1)}}
      const midC=parts.slice(0,Math.floor(n/2)+1).reduce((s,p)=>s+p[0].length,0);check={x:24*TL/12*3,y:14*TL,mid:midC*TL+TL*2}}
    function mkFoe(k,x,y,idx){const hp={w:3,f:1,t:4,h:3}[k]+(idx===4?1:0)+Math.floor(gi/2);return{k,x,y,vx:k==='w'?-50:0,vy:0,hp,max:hp,t:A.rnd(0,2),cd:A.rnd(1,2),face:-1,x0:x,y0:y,frz:0,hurt:0}}
    function startStage(i){stageIdx=i;if(i===5)SV.intro=1;build(i);const b=i<4?GM.bosses[i]:null;theme={col:b?b[1]:i===5?'#3b8fd1':'#9a5aff',name:b?b[5]:i===5?'Harbor Highway':'Wreck Fortress'};
      const mh=16+2*SV.hearts.filter(Boolean).length;P={x:2*TL,y:14*TL,vx:0,vy:0,hp:mh,max:mh,face:1,ground:false,dash:0,airDash:0,jumps:0,charge:0,inv:0,wall:0,kick:0,slash:0,shoot:0,guard:F.armor?1:0};
      lives=3;shots=[];eshots=[];boss=null;inRoom=false;cam=0;won=null;wsel=0;
      wlist=['buster',...GM.bosses.map((b,j)=>SV.beat[j]?b[3]:null).filter(Boolean)];ammo={};for(const w of wlist)ammo[w]=28;
      rushQ=i===4&&F.rush?[0,1,2,3]:[];mode='stage';banner={txt:theme.name,t:2};A.sfx('go')}
    function respawn(){lives--;if(lives<0){mode='select';msg={txt:'Out of lives! Try again.',t:2.5};A.sfx('lose');return}
      const atMid=P.x>check.mid;P.x=atMid?check.mid:2*TL;P.y=4*TL;P.vx=P.vy=0;P.hp=P.max;P.inv=2;shots=[];eshots=[];
      if(inRoom){inRoom=false;boss=null;LV=LV.map(r=>r.replace(/X/g,'G'))}banner={txt:'Lives left: '+lives,t:1.5}}
    function hurtP(d){if(P.inv>0||won)return;d=Math.ceil(d*(F.armor||SV.armor[2]?.6:1));P.hp-=d;P.inv=1;P.vy=-220;P.vx=-P.face*120;P.dash=0;A.sfx('hit');A.puff(parts,P.x,P.y-12,8,'#ffffff',100);if(P.hp<=0){P.hp=0;A.puff(parts,P.x,P.y-12,24,'#7fd3ff',220);A.sfx('boom');respawn()}}
    const bossDef=()=>stageIdx<4?GM.bosses[stageIdx]:null;
    function spawnBoss(){let def=bossDef(),fin=false;
      if(stageIdx===5)def=['Wreck Drone','#5b7fd1','spikes',null,['dash','shoot3','jump'],''];
      if(stageIdx===4){if(rushQ.length){def=GM.bosses[rushQ.shift()]}else{fin=true;def=[GM.boss,'#9a5aff','spikes',null,['jump','shoot3','dash','rain','wave','hover'],'']}}
      const bi=GM.bosses.indexOf(def),weak=fin||bi<0?null:GM.bosses[(bi+3)%4][3];
      boss={name:def[0],col:def[1],feat:def[2],pats:def[4],weak,fin,x:roomX+10*TL,y:14*TL,vx:0,vy:0,hp:fin?40:stageIdx===5?16:28,max:fin?40:stageIdx===5?16:28,face:-1,st:'intro',t:1.6,hurt:0,frz:0,w:fin?44:36,h:fin?54:40,ground:true,n:0};
      banner={txt:'WARNING',t:1.6,warn:1};A.sfx('alarm')}
    function bossAI(dt){const b=boss;b.hurt=Math.max(0,b.hurt-dt);if(b.frz>0){b.frz-=dt;return}b.t-=dt;b.face=P.x<b.x?-1:1;
      const toward=Math.sign(P.x-b.x)||1;
      if(b.st==='intro'){if(b.t<=0){b.st='idle';b.t=.6;banner={txt:b.name+'!',t:1.2}}return}
      if(b.st==='idle'){b.vx*=.8;if(b.t<=0){b.st=b.pats[Math.floor(Math.random()*b.pats.length)];b.n=0;b.t=0;
          if(b.st==='jump'){b.vy=-560;b.vx=(P.x-b.x)*1.05;b.ground=false}
          if(b.st==='dash'){b.vx=toward*(330+gi*15);b.t=1.6;A.sfx('zap')}
          if(b.st==='hover'){b.vy=-380;b.t=2.6}}}
      else if(b.st==='jump'){if(b.ground){b.st='idle';b.t=.5-gi*.03;A.sfx('stomp');for(const d of[-1,1])eshots.push({x:b.x,y:b.y-6,vx:d*200,vy:0,r:7,d:2,col:b.col,gnd:1})}}
      else if(b.st==='dash'){if(b.t<=0||boxHit(b.x+b.vx*.05,b.y,b.w,b.h)){b.vx=0;b.st='idle';b.t=.6}}
      else if(b.st==='shoot3'){b.t-=0;if(b.n<3&&b.t<=0){b.n++;b.t=.35;const a=Math.atan2(P.y-12-(b.y-b.h/2),P.x-b.x);for(const o of[-.25,0,.25])eshots.push({x:b.x+b.face*16,y:b.y-b.h/2,vx:Math.cos(a+o)*230,vy:Math.sin(a+o)*230,r:5,d:2,col:b.col});A.sfx('jump')}else if(b.n>=3&&b.t<=0){b.st='idle';b.t=.7}}
      else if(b.st==='rain'){if(b.n<6&&b.t<=0){b.n++;b.t=.22;eshots.push({x:roomX+A.rnd(1.5,12.5)*TL,y:2*TL+6,vx:0,vy:240,r:6,d:2,col:b.col})}else if(b.n>=6&&b.t<=0){b.st='idle';b.t=.6}}
      else if(b.st==='wave'){if(b.n<2&&b.t<=0){b.n++;b.t=.6;eshots.push({x:b.x,y:b.y-8,vx:b.face*240,vy:0,r:9,d:3,col:b.col,gnd:1,tall:1})}else if(b.n>=2&&b.t<=0){b.st='idle';b.t=.5}}
      else if(b.st==='hover'){b.vy=Math.min(b.vy,0);if(b.y<6*TL){b.vy=0;b.y=6*TL;b.vx=Math.sin(tt*2)*140}if(Math.random()<dt*2.2)eshots.push({x:b.x,y:b.y,vx:0,vy:260,r:6,d:2,col:b.col});if(b.t<=0){b.st='idle';b.t=.6;b.vx=0}}
      if(b.st!=='hover'||b.t<=0){b.vy+=G*dt}
      b.x+=b.vx*dt;if(boxHit(b.x,b.y,b.w,b.h)){b.x-=b.vx*dt;b.vx=0}
      b.y+=b.vy*dt;if(b.vy>0&&boxHit(b.x,b.y,b.w,b.h)){while(boxHit(b.x,b.y,b.w,b.h))b.y-=1;b.vy=0;b.ground=true}else if(b.vy<0&&boxHit(b.x,b.y,b.w,b.h)){b.y+=b.vy*-dt;b.vy=0}
      if(Math.abs(P.x-b.x)<b.w/2+7&&P.y>b.y-b.h&&P.y-22<b.y)hurtP(3)}
    function hitBoss(s){const b=boss;if(!b||b.st==='intro'||b.hurt>.25)return false;if(Math.abs(s.x-b.x)>b.w/2+s.r||s.y<b.y-b.h-s.r||s.y>b.y+s.r)return false;
      let d=s.d;if(b.weak&&s.w===b.weak){d=d*3+2;b.frz=.5;pop(b.x,b.y-b.h-10,'Weak spot!','#ffe48a')}if(s.w==='ice'&&!b.weak)b.frz=.6;
      b.hp-=d;b.hurt=.35;A.sfx('hit');A.puff(parts,s.x,s.y,10,b.col,140);
      if(b.hp<=0){b.hp=0;A.puff(parts,b.x,b.y-b.h/2,40,'#ffd34a',260);A.sfx('boom');
        if(stageIdx===4&&!b.fin){boss=null;setTimeout(()=>{},0);rushT=1.2;return true}
        boss=null;beatStage()}return true}
    let rushT=0;
    function beatStage(){const first=stageIdx<4?!SV.beat[stageIdx]:!SV.fin;
      if(stageIdx===5){won={t:2.6,txt:'Now pick a boss!',col:'#7fd3ff'};save();A.sfx('win');return}
      if(stageIdx<4){SV.beat[stageIdx]=1;const wk=GM.bosses[stageIdx][3];won={t:3.2,txt:'You got '+WEAP[wk].name+'!',col:WEAP[wk].col}}
      else{SV.fin=1;won={t:3.2,txt:GM.boss+' is beaten!',col:'#ffd34a',fin:1}}
      if(first){S.gold+=stageIdx<4?15:50;pop(P.x,P.y-50,'+'+(stageIdx<4?15:50)+' gold','#ffc93c')}save();A.sfx('win')}
    function fire(charge){P.flash=charge>=.6?.12:.07;const w=wlist[wsel];const y=P.y-13,x=P.x+P.face*14,f=P.face;
      if(nova&&w==='buster'){if(charge>=.6){shots.push({x,y,vx:f*330,vy:0,r:10,d:charge>=1.2?5:3,w:'slashwave',life:1.2,pierce:1});A.sfx('zap')}P.slash=.18;
        const hx=P.x+f*20;for(const e of foes)if(e.hp>0&&Math.abs(e.x-hx)<24&&Math.abs(e.y-12-y)<26)dmgFoe(e,3,'sword');if(boss)hitBoss({x:hx,y,r:20,d:3,w:'sword'});
        for(const s of eshots)if(Math.abs(s.x-hx)<24&&Math.abs(s.y-y)<24)s.dead=true;A.sfx('click');return}
      if(w!=='buster'){if(ammo[w]<WEAP[w].cost){pop(P.x,P.y-40,'Out of ammo','#ff8fb1');return}ammo[w]-=WEAP[w].cost}
      if(shots.filter(s=>s.w===w).length>=(w==='buster'?3:2)&&charge<.6)return;
      if(w==='buster'){const lvl=charge>=1.2?2:charge>=.6?1:0;shots.push({x,y,vx:f*(380+lvl*40),vy:0,r:[4,8,13][lvl],d:[1,3,5][lvl],w,life:1,pierce:lvl===2});A.sfx(lvl?'zap':'jump')}
      else if(w==='spread'){for(const a of[-.3,0,.3])shots.push({x,y,vx:f*Math.cos(a)*340,vy:Math.sin(a)*340,r:5,d:2,w,life:.8})}
      else if(w==='homing'){shots.push({x,y,vx:f*220,vy:-40,r:6,d:2,w,life:2,home:1})}
      else if(w==='wave'){shots.push({x,y,vx:f*260,vy:0,r:7,d:2,w,life:1.4,wave:1,y0:y,t:0,pierce:1})}
      else if(w==='bomb'){shots.push({x,y,vx:f*190,vy:-320,r:7,d:4,w,life:2,grav:1,boom:1})}
      else if(w==='boomer'){shots.push({x,y,vx:f*320,vy:0,r:8,d:2,w,life:1.6,back:1,pierce:1})}
      else if(w==='ice'){shots.push({x,y,vx:f*340,vy:0,r:6,d:2,w,life:1,ice:1})}
      if(w!=='buster'&&charge>=.9&&SV.armor[3]){for(const s2 of shots.slice(-3))if(s2.w===w){s2.d*=2;s2.r*=1.6;s2.pierce=1}pop(P.x,P.y-44,'Charged!',WEAP[w].col)}A.sfx('jump')}
    function dmgFoe(e,d,w){if(e.hp<=0)return;e.hp-=d;e.hurt=.15;if(w==='ice')e.frz=2;A.puff(parts,e.x,e.y-10,6,'#fff',90);if(e.hp<=0){A.puff(parts,e.x,e.y-10,14,'#ffb35a',150);A.sfx('stomp');if(Math.random()<.25)items.push({x:e.x,y:e.y,k:'hp',big:0,vy:-120})}}
    function stepStage(dt){
      if(won){won.t-=dt;if(won.t<=0){if(won.fin){mode='done';env.finish({score:5,big:'You win!',title:GM.boss+' is beaten!',cleared:true,lines:['All bosses beaten in '+GM.name+'!',nova?'You played as Nova':'You played as Bolt'],gold:60,delay:600})}else mode='select'}return}
      P.flash=Math.max(0,(P.flash||0)-dt);P.trail=P.trail||[];if(P.dash>0&&Math.floor(tt*60)%3===0){P.trail.push({x:P.x,y:P.y});if(P.trail.length>5)P.trail.shift()}else if(P.dash<=0&&P.trail.length&&Math.floor(tt*60)%2===0)P.trail.shift();
      const k=env.keys;env.hit('pet');const hl=env.hit('left'),hr=env.hit('right');tapT+=dt;let dbl=false;if(hl||hr){const d=hl?-1:1;if(tapD===d&&tapT<.3)dbl=true;tapD=d;tapT=0}P.inv=Math.max(0,P.inv-dt);P.slash=Math.max(0,P.slash-dt);
      if(env.pressed()&&wlist.length>1){wsel=(wsel+1)%wlist.length;pop(P.x,P.y-40,wlist[wsel]==='buster'?(nova?'Sword':'Blaster'):WEAP[wlist[wsel]].name,'#fff')}
      // move
      const mx=(k.right?1:0)-(k.left?1:0);if(mx)P.face=mx;
      const dashGo=env.hit('down')||dbl||(k.down&&P.ground);if(dashGo&&P.dash<=0&&(P.ground||(F.airDash&&!P.airDash))){if(dbl)P.face=tapD;P.dash=SV.armor[0]?.45:.32;if(!P.ground){P.airDash=1;P.vy=0}A.sfx('zap');A.puff(parts,P.x-P.face*8,P.y-4,6,'#dddddd',60)}
      if(P.dash>0){P.dash-=dt;P.vx=P.face*DASH*st.speed;if(!P.ground&&P.airDash)P.vy=0;if(Math.random()<.5)parts.push({x:P.x-P.face*6,y:P.y-12+A.rnd(-6,6),vx:-P.face*40,vy:0,life:.25,c:'#7fd3ff'})}
      else if(P.kick>0){P.kick-=dt}else{const sp=RUN*st.speed*(P.dashJump?1.6:1);P.vx=mx*sp}
      const jp=env.hit('up');
      // wall slide
      const touchL=boxHit(P.x-2,P.y-2,14,18),touchR=boxHit(P.x+2,P.y-2,14,18);P.wall=!P.ground&&P.vy>0&&((mx<0&&touchL)||(mx>0&&touchR))?mx:0;
      if(jp){if(P.ground){P.vy=-JUMPV*Math.sqrt(st.jump||1);P.ground=false;P.dashJump=P.dash>0;A.sfx('jump')}
        else if(P.wall||(mx<0&&touchL)||(mx>0&&touchR)){const d=P.wall||mx;P.vy=-JUMPV*.95;P.vx=-d*200;P.kick=.12;P.dashJump=false;A.sfx('jump');A.puff(parts,P.x+d*8,P.y-12,6,'#fff',60);P.airDash=0}
        else if(F.dbl&&P.jumps<1){P.jumps++;P.vy=-JUMPV*.85;A.sfx('jump');A.puff(parts,P.x,P.y,8,'#7fd3ff',80)}}
      if(!k.up&&P.vy<-150&&!P.kick)P.vy*=.86;
      if(P.dash<=0||P.ground)P.vy+=G*dt;if(P.wall)P.vy=Math.min(P.vy,70);P.vy=Math.min(P.vy,600);
      P.x+=P.vx*dt;if(boxHit(P.x,P.y,14,22)){P.x-=P.vx*dt;P.dash=0}
      P.y+=P.vy*dt;P.ground=false;if(boxHit(P.x,P.y,14,22)){if(P.vy>0){P.y=Math.floor(P.y/TL)*TL;while(boxHit(P.x,P.y,14,22))P.y-=1;P.ground=true;P.jumps=0;P.airDash=0;P.dashJump=false}else{P.y=Math.ceil((P.y-22)/TL)*TL+22}P.vy=0}
      if(P.y>ROWS*TL+40){P.hp=0;A.sfx('boom');respawn();return}
      const tc=tileAt(Math.floor(P.x/TL),Math.floor((P.y-2)/TL));if(tc==='^'){if(SV.armor[1]){if(P.inv<=0){hurtP(5);P.vy=-420}}else{P.hp=0;A.puff(parts,P.x,P.y-12,20,'#7fd3ff',200);A.sfx('boom');respawn();return}}
      if(P.hp>0&&P.hp<=4&&SV.subE>0){const g=Math.min(SV.subE,P.max-P.hp);P.hp+=g;SV.subE-=g;save();pop(P.x,P.y-44,'Sub tank! +'+g,'#7ee08a');A.sfx('level')}
      // shooting and charge
      if(k.pet){if(!P.wasPet){fire(0);P.charge=0}P.charge+=dt*(SV.armor[3]?1.35:1)}else{if(P.wasPet&&P.charge>=.6)fire(P.charge);P.charge=0}P.wasPet=k.pet;
      // boss room
      if(!inRoom&&P.x>roomX+2*TL){inRoom=true;LV=LV.map(r=>r.slice(0,COLS-14)+r.slice(COLS-14).replace(/G/g,'X'));spawnBoss()}
      if(inRoom&&!boss&&stageIdx===4&&!won){rushT-=dt;if(rushT<=0)spawnBoss()}
      if(boss)bossAI(dt);
      // foes
      for(const e of foes){if(e.hp<=0)continue;e.hurt=Math.max(0,e.hurt-dt);if(Math.abs(e.x-P.x)>W)continue;if(e.frz>0){e.frz-=dt;continue}e.t+=dt;e.face=P.x<e.x?-1:1;
        if(e.k==='w'){e.x+=e.vx*dt;const c=Math.floor((e.x+Math.sign(e.vx)*10)/TL),r=Math.floor((e.y-4)/TL);if(solid(c,r)||!solid(c,r+1))e.vx*=-1}
        if(e.k==='f'){e.x+=Math.sign(P.x-e.x)*45*dt;e.y=e.y0-20+Math.sin(e.t*2.5)*22}
        if(e.k==='t'){e.cd-=dt;if(e.cd<=0&&Math.abs(P.x-e.x)<260){e.cd=2-gi*.12;const a=Math.atan2(P.y-12-(e.y-12),P.x-e.x);eshots.push({x:e.x,y:e.y-14,vx:Math.cos(a)*170,vy:Math.sin(a)*170,r:4,d:2,col:'#ff5a5a'})}}
        if(e.k==='h'){e.vy+=G*dt;e.y+=e.vy*dt;if(e.y>=e.y0){e.y=e.y0;e.vy=0;e.cd-=dt;if(e.cd<=0){e.cd=1.2;e.vy=-380;e.vx=Math.sign(P.x-e.x)*80}else e.vx=0}e.x+=e.vx*dt;if(boxHit(e.x,e.y,14,14))e.x-=e.vx*dt}
        if(Math.abs(e.x-P.x)<16&&P.y>e.y-18&&P.y-22<e.y)hurtP(2)}
      // player shots
      for(const s of shots){s.life-=dt;if(s.life<=0){s.dead=true;continue}
        if(s.home){const tg=boss||foes.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];if(tg){const a=Math.atan2(tg.y-14-s.y,tg.x-s.x),sp=250;s.vx+=(Math.cos(a)*sp-s.vx)*dt*4;s.vy+=(Math.sin(a)*sp-s.vy)*dt*4}}
        if(s.grav)s.vy+=700*dt;if(s.back&&s.life<.8){const a=Math.atan2(P.y-12-s.y,P.x-s.x);s.vx=Math.cos(a)*360;s.vy=Math.sin(a)*360;if(Math.hypot(P.x-s.x,P.y-12-s.y)<14)s.dead=true}
        s.x+=s.vx*dt;if(s.wave){s.t+=dt;s.y=s.y0+Math.sin(s.t*12)*18}else s.y+=s.vy*dt;
        if(!s.wave&&!s.back&&solid(Math.floor(s.x/TL),Math.floor(s.y/TL))){s.dead=true;if(s.boom)explode(s);continue}
        for(const e of foes){if(e.hp<=0)continue;if(Math.abs(e.x-s.x)<10+s.r&&Math.abs(e.y-12-s.y)<12+s.r){if(s.hitSet&&s.hitSet.has(e))continue;dmgFoe(e,s.d,s.w);if(s.boom){explode(s);s.dead=true;break}if(s.pierce){(s.hitSet=s.hitSet||new Set()).add(e)}else{s.dead=true;break}}}
        if(!s.dead&&boss&&hitBoss(s)){if(s.boom)explode(s);if(!s.pierce)s.dead=true}}
      shots=shots.filter(s=>!s.dead);
      for(const s of eshots){s.x+=s.vx*dt;s.y+=s.vy*dt;if(!s.gnd&&solid(Math.floor(s.x/TL),Math.floor(s.y/TL)))s.dead=true;if(s.gnd&&solid(Math.floor(s.x/TL),Math.floor((s.y-4)/TL)))s.dead=true;if(Math.abs(s.x-P.x)>W*1.5)s.dead=true;
        if(Math.abs(s.x-P.x)<7+s.r&&s.y>P.y-22-s.r-(s.tall?14:0)&&s.y<P.y+s.r){s.dead=true;hurtP(s.d)}}
      eshots=eshots.filter(s=>!s.dead);
      for(const it of items){if(it.vy!=null){it.vy+=G*dt;it.y+=it.vy*dt;if(solid(Math.floor(it.x/TL),Math.floor(it.y/TL))){it.y=Math.floor(it.y/TL)*TL;it.vy=0}}
        if(Math.abs(it.x-P.x)<16&&Math.abs(it.y-P.y)<24){it.dead=true;
          if(it.k==='cap'){SV.armor[stageIdx]=1;const a=ARMOR[stageIdx];won=null;banner={txt:'Got the '+a[0]+'!',t:2.4};pop(P.x,P.y-50,a[1],a[2]);A.sfx('record');save()}
          else if(it.k==='heart'){SV.hearts[stageIdx]=1;P.max+=2;P.hp=P.max;banner={txt:'Heart tank! Max health up',t:2};A.sfx('level');save()}
          else if(it.k==='sub'){SV.sub=1;SV.subE=Math.max(SV.subE,8);banner={txt:'Sub tank! It heals you when you are low',t:2.4};A.sfx('level');save()}
          else{const h=it.big?8:3,over=Math.max(0,P.hp+h-P.max);P.hp=Math.min(P.max,P.hp+h);if(SV.sub&&over)SV.subE=Math.min(16,SV.subE+over);A.sfx('coin');pop(P.x,P.y-40,'+'+h,'#7ee08a')}}}
      items=items.filter(i=>!i.dead)}
    function explode(s){A.puff(parts,s.x,s.y,20,'#ffd34a',200);A.sfx('boom');for(const e of foes)if(e.hp>0&&Math.hypot(e.x-s.x,e.y-12-s.y)<44)dmgFoe(e,s.d,s.w);if(boss&&Math.hypot(boss.x-s.x,boss.y-boss.h/2-s.y)<50+boss.w/2)hitBoss({x:boss.x,y:boss.y-boss.h/2,r:10,d:s.d,w:s.w})}
    let selWait=.5,lastMode='';
    const flush=()=>{for(const k of['left','right','up','down','pet','jump'])env.hit(k);env.pressed();env.taps.length=0};
    function stepSelect(dt){if(!SV.intro){startStage(5);return}if(selWait>0){selWait-=dt;flush();return}const ok=env.pressed()||env.hit('pet');
      if(env.hit('left')&&sel%2===1&&sel<4)sel--;if(env.hit('right')&&sel%2===0&&sel<4)sel++;if(env.hit('up')){if(sel===4)sel=0;else if(sel>=2)sel-=2}if(env.hit('down')){if(sel<2)sel+=2;else if(sel<4&&allBeat())sel=4}
      for(const tp of env.taps.splice(0)){const r=selRects.find(r=>tp.x>=r.x&&tp.x<=r.x+r.w&&tp.y>=r.y&&tp.y<=r.y+r.h);if(r){if(sel===r.i){go();return}sel=r.i}}
      if(ok)go()}
    const allBeat=()=>SV.beat.every(Boolean);
    function go(){if(sel===4&&!allBeat()){msg={txt:'Beat all 4 bosses first!',t:1.6};return}startStage(sel)}
    let selRects=[];
    return{
      get dbg(){return{get mode(){return mode},get P(){return P},get boss(){return boss},get foes(){return foes},SV,startStage,get LV(){return LV},get COLS(){return COLS},get roomX(){return roomX},get wlist(){return wlist},fire,
        win:()=>{if(boss){boss.hp=1;hitBoss({x:boss.x,y:boss.y-10,r:40,d:5,w:'x'})}},get won(){return won},setSel:i=>{sel=i}}},
      update(dt){tt+=dt;parts=A.stepParts(parts,dt,500);pops=pops.filter(p=>(p.t+=dt)<1.2);if(banner&&(banner.t-=dt)<=0)banner=null;if(msg&&(msg.t-=dt)<=0)msg=null;
        if(mode!==lastMode){lastMode=mode;if(mode==='select'){selWait=.5;flush()}}
        if(mode==='select')stepSelect(dt);else if(mode==='stage'){env.taps.length=0;stepStage(dt);if(P){const vw=W/Math.max(1,Math.min(1.45,(env.viewH-top)/(ROWS*TL))),target=inRoom?roomX-TL*.5+(14*TL-vw)/2:P.x-vw*.4;cam+=(Math.max(0,Math.min(COLS*TL-vw,target))-cam)*Math.min(1,dt*9)}}},
      hud(){return mode==='stage'&&P?[['Health',P.hp],['Lives',Math.max(0,lives)],['Weapon',wlist[wsel]==='buster'?(nova?'Sword':'Blaster'):WEAP[wlist[wsel]].name.split(' ')[0]]]:[['Bosses',SV.beat.filter(Boolean).length+'/4'],['Fortress',SV.fin?'Beaten':allBeat()?'Open':'Locked']]},
      draw(ctx,vh){
        if(mode==='select'||mode==='done'){drawSelect(ctx,vh);return}
        const viewH=vh-top;sc=Math.max(1,Math.min(1.45,viewH/(ROWS*TL)));const vw=W/sc;
        const c=theme.col;drawSky.cam=cam;drawSky(ctx,vh,c);
        ctx.save();ctx.translate(0,vh-ROWS*TL*sc);ctx.scale(sc,sc);ctx.translate(-cam,0);
        const c0=Math.max(0,Math.floor(cam/TL)-1),c1=Math.min(COLS,Math.ceil((cam+vw)/TL)+1),tc=A.shade(c,-.5),tl=A.shade(c,-.25);
        for(let r=0;r<ROWS;r++)for(let cc=c0;cc<c1;cc++){const t=LV[r][cc],x=cc*TL,y=r*TL;
          if(t==='#'){const topT=!solid(cc,r-1);ctx.drawImage(tileImg(c,topT?1:((cc*7+r*3)%5===0?2:0)),x,y);if(!solid(cc,r+1)&&r<ROWS-1){ctx.fillStyle='#0000004d';ctx.fillRect(x,y+TL,TL,5)}}
          if(t==='X'){ctx.fillStyle='#3a2a5a';ctx.fillRect(x,y,TL,TL);const gl=.5+.5*Math.sin(tt*6+r);ctx.fillStyle=`rgba(255,211,74,${.4+gl*.5})`;for(let j=0;j<3;j++)ctx.fillRect(x+3+j*7,y+2,3,TL-4);ctx.fillStyle='#ffffff30';ctx.fillRect(x,y,TL,2)}
          if(t==='^'){ctx.fillStyle='#c9d3dc';for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(x+j*8,y+TL);ctx.lineTo(x+j*8+4,y+6);ctx.lineTo(x+j*8+8,y+TL);ctx.fill()}}
          if(t==='G'){ctx.fillStyle='#ffd34a33';ctx.fillRect(x,y,TL,TL)}}
        for(const it of items){if(it.k==='cap'){ctx.save();ctx.shadowColor='#7fd3ff';ctx.shadowBlur=14+Math.sin(tt*5)*5;ctx.fillStyle='#bfe9ff88';ctx.beginPath();ctx.roundRect(it.x-11,it.y-34,22,34,[11,11,3,3]);ctx.fill();ctx.restore();ctx.fillStyle='#5b7fd1';ctx.fillRect(it.x-13,it.y-4,26,4);ctx.fillStyle='#fff';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('★',it.x,it.y-14+Math.sin(tt*3)*2);continue}
          if(it.k==='heart'||it.k==='sub'){const b2=Math.sin(tt*4)*2;ctx.save();ctx.shadowColor=it.k==='heart'?'#ff5a7a':'#7ee08a';ctx.shadowBlur=10;ctx.fillStyle=it.k==='heart'?'#ff5a7a':'#2a9d8f';ctx.beginPath();ctx.roundRect(it.x-8,it.y-20+b2,16,18,4);ctx.fill();ctx.restore();ctx.fillStyle='#fff';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(it.k==='heart'?'♥':'S',it.x,it.y-7+b2);continue}
          ctx.fillStyle='#1f7a3a';ctx.beginPath();ctx.roundRect(it.x-(it.big?7:5),it.y-(it.big?14:10),it.big?14:10,it.big?14:10,3);ctx.fill();ctx.fillStyle='#7ee08a';ctx.fillRect(it.x-(it.big?5:3),it.y-(it.big?12:8)+Math.sin(tt*6)*1,it.big?10:6,it.big?5:3)}
        for(const e of foes){if(e.hp<=0)continue;drawFoe(ctx,e)}
        if(boss)drawBoss(ctx,boss,1);
        // player
        if(P&&!(P.inv>0&&Math.floor(tt*20)%2)){ctx.save();ctx.translate(P.x,P.y);if(P.charge>=.6){ctx.shadowColor=P.charge>=1.2?'#ffd34a':'#7fd3ff';ctx.shadowBlur=14+Math.sin(tt*30)*6}
          if(P.dash>0||(P.trail&&P.trail.length)){for(const[i,q]of(P.trail||[]).entries()){ctx.save();ctx.translate(q.x-P.x,q.y-P.y);ctx.globalAlpha=.12+i*.05;ctx.filter='hue-rotate(180deg) brightness(1.4)';A.drawAvatar(ctx,{...env.look,pet:'none'},P.face,0,false);ctx.restore()}ctx.filter='none'}
          A.drawAvatar(ctx,{...env.look,pet:'none'},P.face,P.ground?0:-.05,true);ctx.shadowBlur=0;
          if(P.flash>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='#fff3b0';ctx.beginPath();const fx=P.face*22,fy=-13,rr=6+P.flash*60;for(let i=0;i<8;i++){const a=i*Math.PI/4,r2=i%2?rr*.4:rr;ctx.lineTo(fx+Math.cos(a)*r2,fy+Math.sin(a)*r2)}ctx.fill();ctx.restore()}
          // helmet visor and arm cannon / sword
          ctx.fillStyle='#5b7fd1';ctx.beginPath();ctx.roundRect(-11,-27,22,6,[6,6,1,1]);ctx.fill();ctx.fillStyle='#ff5a5a';ctx.fillRect(-2,-27,4,4);
          if(SV.armor[1]){ctx.fillStyle='#ffd34a';ctx.fillRect(-11,-28,22,2);ctx.fillRect(-1,-31,2,4)}if(SV.armor[0]){ctx.fillStyle='#7fd3ff';ctx.fillRect(-11,-4,9,3);ctx.fillRect(2,-4,9,3)}
          if(F.armor||SV.armor[2]){ctx.strokeStyle=SV.armor[2]?'#ff8fb1':'#ffd34a';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-12,-21,24,14,4);ctx.stroke()}
          if(nova&&wlist[wsel]==='buster'){ctx.save();ctx.scale(P.face,1);ctx.rotate(P.slash>0?(.9-P.slash*10):-.6);ctx.shadowColor='#5ff07f';ctx.shadowBlur=10;ctx.strokeStyle='#9bffb0';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(8,-12);ctx.lineTo(30,-12);ctx.stroke();ctx.restore();
            if(P.slash>0){ctx.strokeStyle='#9bffb088';ctx.lineWidth=6;ctx.beginPath();ctx.arc(P.face*6,-13,24,P.face>0?-1.2:Math.PI-.6,P.face>0?.6:Math.PI+1.2);ctx.stroke()}}
          else{const wc=wlist[wsel]==='buster'?(SV.armor[3]?'#9bff9b':'#5b7fd1'):WEAP[wlist[wsel]].col;ctx.fillStyle=wc;ctx.beginPath();ctx.roundRect(P.face>0?6:-18,-16,12,7,3);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(P.face>0?16:-18,-14,2,3)}
          ctx.restore();if(P.wall){A.puff(parts,P.x+P.wall*8,P.y-6,1,'#ffffffaa',20)}}
        for(const s of shots){ctx.save();const col=s.w==='buster'?(s.d>=5?'#ffd34a':s.d>=3?'#7fd3ff':'#ffe48a'):s.w==='slashwave'?'#9bffb0':WEAP[s.w].col;ctx.shadowColor=col;ctx.shadowBlur=10;ctx.fillStyle=col;
          if(s.w==='slashwave'){ctx.strokeStyle=col;ctx.lineWidth=5;ctx.beginPath();ctx.arc(s.x-Math.sign(s.vx)*8,s.y,s.r+4,-1,1);ctx.stroke()}
          else if(s.w==='boomer'){ctx.translate(s.x,s.y);ctx.rotate(tt*20);ctx.fillRect(-s.r,-2,s.r*2,4);ctx.fillRect(-2,-s.r,4,s.r*2)}
          else{ctx.beginPath();ctx.ellipse(s.x,s.y,s.r*1.3,s.r,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(s.x,s.y,s.r*.45,0,7);ctx.fill()}ctx.restore()}
        for(const s of eshots){ctx.fillStyle=s.col||'#ff5a5a';ctx.beginPath();if(s.tall)ctx.ellipse(s.x,s.y-8,s.r*.7,s.r*1.8,0,0,7);else ctx.arc(s.x,s.y,s.r,0,7);ctx.fill();ctx.fillStyle='#fff8';ctx.beginPath();ctx.arc(s.x-1,s.y-1,s.r*.4,0,7);ctx.fill()}
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 14px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.2);ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*20);ctx.fillStyle=p.c;ctx.fillText(p.txt,p.x,p.y-p.t*20)}ctx.globalAlpha=1;
        ctx.restore();
        // bars: player health on the left, boss on the right
        const bar=(x,v,m,col)=>{ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(x,top+10,14,112,5);ctx.fill();for(let i=0;i<m;i++){const y=top+116-i*(104/m);ctx.fillStyle=i<v?col:'#ffffff18';ctx.fillRect(x+3,y-104/m+2,8,104/m-2)}};
        if(P)bar(8,P.hp,P.max,'#ffe48a');if(boss)bar(W-22,Math.ceil(boss.hp/boss.max*16),16,boss.col);
        if(P&&wlist[wsel]!=='buster'){ctx.fillStyle=WEAP[wlist[wsel]].col;ctx.fillRect(26,top+122-ammo[wlist[wsel]]/28*104,4,ammo[wlist[wsel]]/28*104)}
        if(banner&&banner.warn){const on=Math.floor(tt*6)%2;ctx.fillStyle=on?'#ff2a2a55':'#ff2a2a22';ctx.fillRect(0,vh*.24,W,56);ctx.fillStyle='#ff4a4a';ctx.fillRect(0,vh*.24,W,4);ctx.fillRect(0,vh*.24+52,W,4);ctx.font='400 34px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillStyle=on?'#fff':'#ff8f8f';ctx.fillText('WARNING',W/2,vh*.24+40)}
        else if(banner){ctx.globalAlpha=Math.min(1,banner.t*2);ctx.font='400 28px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(banner.txt,W/2,vh*.3);ctx.fillStyle='#ffe48a';ctx.fillText(banner.txt,W/2,vh*.3);ctx.globalAlpha=1}
        if(won){ctx.fillStyle='#0e2f3aaa';ctx.fillRect(0,vh*.36,W,70);ctx.font='400 24px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillStyle=won.col;ctx.fillText(won.txt,W/2,vh*.36+42)}}
    };
    function drawSelect(ctx,vh){A.bgFill(ctx,'#0f2f3a',W,vh);selRects=[];
      ctx.textAlign='center';ctx.fillStyle='#ffe48a';ctx.font='400 26px "Lilita One",sans-serif';ctx.fillText(GM.name,W/2,top+30);ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle='#bfe9ee';ctx.fillText('Pick a boss. Beat all 4 to open the fortress!',W/2,top+50);
      const bw=150,bh=Math.min(150,(vh-top-200)/2);GM.bosses.forEach((b,i)=>{const x=W/2-bw-6+(i%2)*(bw+12),y=top+64+Math.floor(i/2)*(bh+12);selRects.push({x,y,w:bw,h:bh,i});
        ctx.fillStyle=sel===i?'#ffc93c':'#ffffff22';ctx.beginPath();ctx.roundRect(x-3,y-3,bw+6,bh+6,14);ctx.fill();const g=ctx.createLinearGradient(0,y,0,y+bh);g.addColorStop(0,A.shade(b[1],-.55));g.addColorStop(1,A.shade(b[1],-.25));ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,bw,bh,12);ctx.fill();
        drawBoss(ctx,{x:x+bw/2,y:y+bh-26,col:b[1],feat:b[2],face:-1,hurt:0},.95);ctx.fillStyle='#fff';ctx.font='400 15px "Lilita One",sans-serif';ctx.fillText(b[0],x+bw/2,y+bh-8);
        ctx.font='800 10px Nunito,sans-serif';ctx.fillStyle='#ffe48a';ctx.fillText(b[5],x+bw/2,y+14);
        if(SV.beat[i]){ctx.fillStyle='#0e2f3acc';ctx.beginPath();ctx.roundRect(x+bw-50,y+20,44,18,9);ctx.fill();ctx.fillStyle='#7ee08a';ctx.fillText('✔ Beat',x+bw-28,y+33)}});
      const fy=top+64+2*(bh+12),fx=W/2-110;selRects.push({x:fx,y:fy,w:220,h:54,i:4});const open=allBeat();
      ctx.fillStyle=sel===4?'#ffc93c':'#ffffff22';ctx.beginPath();ctx.roundRect(fx-3,fy-3,226,60,14);ctx.fill();ctx.fillStyle=open?'#5a2a7a':'#333c44';ctx.beginPath();ctx.roundRect(fx,fy,220,54,12);ctx.fill();
      ctx.fillStyle='#fff';ctx.font='400 17px "Lilita One",sans-serif';ctx.fillText((open?'':'🔒 ')+'Wreck Fortress'+(SV.fin?' ✔':''),W/2,fy+24);ctx.font='800 11px Nunito,sans-serif';ctx.fillStyle='#ffe48a';ctx.fillText(open?'Final boss: '+GM.boss+(F.rush?' (boss rush first!)':''):'Beat all 4 bosses to open',W/2,fy+42);
      const wk=SV.beat.map((b,i)=>b?WEAP[GM.bosses[i][3]].name:null).filter(Boolean);ctx.fillStyle='#bfe9ee';ctx.font='800 11px Nunito,sans-serif';ctx.fillText(wk.length?'Your weapons: '+wk.join(', '):'Tip: each boss is weak to another boss\'s weapon',W/2,fy+76);
      ctx.fillText('Arrows to pick, Shoot to start (or tap twice)',W/2,fy+94);
      ctx.fillText('Armor: '+ARMOR.map((a,i)=>(SV.armor[i]?'✔ ':'· ')+a[0].split(' ')[0]).join('  ')+'   Heart tanks: '+SV.hearts.filter(Boolean).length+'/4'+(SV.sub?'   Sub tank: '+SV.subE:''),W/2,fy+112);
      if(msg){ctx.font='400 18px "Lilita One",sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(msg.txt,W/2,vh-30);ctx.fillStyle='#ff8fb1';ctx.fillText(msg.txt,W/2,vh-30)}}
    function drawFoe(ctx,e){ctx.save();ctx.translate(e.x,e.y);if(e.frz>0){ctx.shadowColor='#bfe9ff';ctx.shadowBlur=10}const hc=e.hurt>0?'#fff':null;
      if(e.k==='w'){ctx.fillStyle=hc||'#e8a23c';ctx.beginPath();ctx.roundRect(-10,-18,20,16,6);ctx.fill();ctx.fillStyle='#33415c';ctx.beginPath();ctx.arc(-6,-2,3,0,7);ctx.arc(6,-2,3,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.fillRect(e.face*4-2,-14,5,4);ctx.fillStyle='#ff5a5a';ctx.fillRect(e.face*4-1,-13,2,2)}
      if(e.k==='f'){ctx.fillStyle=hc||'#8fb3d9';ctx.beginPath();ctx.ellipse(0,-12,10,7,0,0,7);ctx.fill();ctx.fillStyle='#dfe9f3';const w=Math.sin(tt*20)*5;ctx.beginPath();ctx.ellipse(-9,-16-w,7,3,-.4,0,7);ctx.ellipse(9,-16-w,7,3,.4,0,7);ctx.fill();ctx.fillStyle='#ff5a5a';ctx.beginPath();ctx.arc(e.face*5,-12,2.5,0,7);ctx.fill()}
      if(e.k==='t'){ctx.fillStyle='#4a545e';ctx.fillRect(-11,-10,22,10);ctx.fillStyle=hc||'#7d8b99';ctx.beginPath();ctx.arc(0,-12,9,Math.PI,0);ctx.fill();const a=Math.atan2(P.y-12-(e.y-14),P.x-e.x);ctx.strokeStyle='#33415c';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(Math.cos(a)*14,-14+Math.sin(a)*14);ctx.stroke();ctx.fillStyle='#ff5a5a';ctx.beginPath();ctx.arc(0,-15,2.5,0,7);ctx.fill()}
      if(e.k==='h'){const sq=e.vy===0?2:0;ctx.fillStyle=hc||'#7ee08a';ctx.beginPath();ctx.ellipse(0,-9+sq,11,9-sq,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-4+e.face*2,-12,3,0,7);ctx.arc(4+e.face*2,-12,3,0,7);ctx.fill();ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(-4+e.face*3,-12,1.4,0,7);ctx.arc(4+e.face*3,-12,1.4,0,7);ctx.fill()}
      ctx.restore()}
  }
});
});
// cached metal tiles per stage colour: 0 plain panel, 1 top edge with glowing trim, 2 panel with a vent
const TILES={};
function tileImg(col,kind){const k=col+kind;if(TILES[k])return TILES[k];const c=document.createElement('canvas');c.width=c.height=TL;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,TL,TL);g.addColorStop(0,A.shade(col,-.38));g.addColorStop(1,A.shade(col,-.6));x.fillStyle=g;x.fillRect(0,0,TL,TL);
  x.fillStyle='#ffffff22';x.fillRect(0,0,TL,1.5);x.fillRect(0,0,1.5,TL);x.fillStyle='#00000055';x.fillRect(0,TL-1.5,TL,1.5);x.fillRect(TL-1.5,0,1.5,TL);
  x.fillStyle='#ffffff40';for(const[a,b]of[[3,3],[TL-5,3],[3,TL-5],[TL-5,TL-5]]){x.beginPath();x.arc(a+1,b+1,1.3,0,7);x.fill()}
  if(kind===2){x.fillStyle='#0000004d';for(let i=0;i<4;i++)x.fillRect(6,7+i*3.2,TL-12,1.6)}
  if(kind===1){const t=x.createLinearGradient(0,0,0,6);t.addColorStop(0,A.shade(col,.25));t.addColorStop(1,A.shade(col,-.2));x.fillStyle=t;x.fillRect(0,0,TL,6);x.fillStyle='#ffffff70';x.fillRect(0,0,TL,1);
    x.fillStyle=A.shade(col,.45);x.fillRect(0,6,TL,1.5);x.fillStyle='#14303a55';for(let i=0;i<TL;i+=8){x.beginPath();x.moveTo(i,6);x.lineTo(i+4,6);x.lineTo(i+2,3);x.fill()}}
  return TILES[k]=c}
const sa=(col,t,a)=>A.shade(col,t).replace('rgb(','rgba(').replace(')',','+a+')');
function drawSky(ctx,vh,c){const t=performance.now()/1000,cam=drawSky.cam||0;
  const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,A.shade(c,-.8));g.addColorStop(.6,A.shade(c,-.5));g.addColorStop(1,A.shade(c,-.3));ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
  // stars and a glowing moon
  ctx.fillStyle='#ffffff';for(let i=0;i<30;i++){const x=(i*73.7-cam*.03)%W,y=(i*41.3)%(vh*.45);ctx.globalAlpha=.3+.3*Math.sin(t*2+i);ctx.fillRect((x+W)%W,y+40,1.5,1.5)}ctx.globalAlpha=1;
  const mx=W*.72-cam*.02%40,my=vh*.2;const mg=ctx.createRadialGradient(mx,my,6,mx,my,70);mg.addColorStop(0,'#fff8e0cc');mg.addColorStop(.25,sa(c,.4,.33));mg.addColorStop(1,'#00000000');ctx.fillStyle=mg;ctx.fillRect(mx-70,my-70,140,140);ctx.fillStyle='#fff8e0';ctx.beginPath();ctx.arc(mx,my,16,0,7);ctx.fill();
  // drifting clouds
  ctx.fillStyle=sa(c,-.15,.25);for(let i=0;i<4;i++){const x=((i*140-cam*.08+t*6)%(W+160)+W+160)%(W+160)-80,y=vh*.18+i*34;ctx.beginPath();ctx.ellipse(x,y,46,9,0,0,7);ctx.ellipse(x+24,y-6,28,8,0,0,7);ctx.fill()}
  // far towers, mid buildings with lit windows, near girders
  for(let L=0;L<3;L++){const par=.12+L*.22,bw=[34,52,70][L],base=vh-30-L*6,col=A.shade(c,-.72+L*.14);ctx.fillStyle=col;
    for(let i=-1;i<W/bw+2;i++){const n=i+Math.floor(cam*par/bw),wx=i*bw-((cam*par)%bw),hh=[90,70,40][L]+((n*37)%5+5)%5*[26,22,10][L];
      ctx.fillStyle=col;ctx.fillRect(wx,base-hh,bw-[4,8,10][L],hh+40);
      if(L===0&&n%3===0){ctx.fillRect(wx+bw/2-2,base-hh-18,3,18);ctx.fillStyle='#ff5a5a';ctx.globalAlpha=.5+.5*Math.sin(t*3+n);ctx.fillRect(wx+bw/2-3,base-hh-20,5,3);ctx.globalAlpha=1}
      if(L===1){for(let yy=base-hh+8;yy<base-10;yy+=12)for(let xx=wx+5;xx<wx+bw-14;xx+=9){const on=((n*13+yy*7+xx)%7)<3;if(!on)continue;ctx.fillStyle=((n+yy)%11===0)?'#ffe48aaa':'#ffe48a44';ctx.fillRect(xx,yy,4,5)}}
      if(L===2){ctx.strokeStyle=A.shade(c,-.45);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(wx,base-hh);ctx.lineTo(wx+bw-10,base-hh+20);ctx.moveTo(wx+bw-10,base-hh);ctx.lineTo(wx,base-hh+20);ctx.stroke()}}}
  const fog=ctx.createLinearGradient(0,vh*.55,0,vh);fog.addColorStop(0,'#00000000');fog.addColorStop(1,sa(c,-.2,.25));ctx.fillStyle=fog;ctx.fillRect(0,vh*.55,W,vh*.45)}
// robot-animal bosses: a body with a visor and a feature (claws, wings, fins, tusks, spikes or a shell)
function drawBoss(ctx,b,s){const t=performance.now()/1000;ctx.save();ctx.translate(b.x,b.y);ctx.scale(s*(b.face||1)*-1,s);const big=b.fin?1.25:1;ctx.scale(big,big);
  const col=b.hurt>0&&Math.floor(t*30)%2?'#ffffff':b.col,dk=A.shade(b.col,-.35);
  ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(0,0,20,5,0,0,7);ctx.fill();
  if(b.feat==='wings'){const f=Math.sin(t*12)*8;ctx.fillStyle=dk;ctx.beginPath();ctx.moveTo(-6,-26);ctx.lineTo(-34,-38-f);ctx.lineTo(-26,-18);ctx.fill();ctx.beginPath();ctx.moveTo(6,-26);ctx.lineTo(34,-38-f);ctx.lineTo(26,-18);ctx.fill()}
  if(b.feat==='shell'){ctx.fillStyle=dk;ctx.beginPath();ctx.arc(4,-20,20,Math.PI*.9,Math.PI*2.1);ctx.fill();ctx.strokeStyle='#0003';ctx.lineWidth=2;ctx.stroke()}
  ctx.fillStyle=dk;ctx.fillRect(-12,-8,8,8);ctx.fillRect(4,-8,8,8);
  const g=ctx.createLinearGradient(0,-38,0,-6);g.addColorStop(0,A.shade(col,.15));g.addColorStop(1,col);ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(-17,-38,34,32,[14,14,8,8]);ctx.fill();ctx.strokeStyle=A.shade(b.col,-.5);ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#14303a';ctx.beginPath();ctx.roundRect(-13,-31,18,9,4);ctx.fill();ctx.fillStyle='#ff4a4a';ctx.fillRect(-10,-28,5,3);ctx.fillRect(-3,-28,5,3);
  ctx.fillStyle='#ffffff55';ctx.beginPath();ctx.ellipse(6,-33,5,2.5,0,0,7);ctx.fill();
  if(b.feat==='claws'){ctx.fillStyle=dk;for(const s2 of[-1,1]){ctx.beginPath();ctx.arc(-22,-18+s2*6,7,0,7);ctx.fill()}ctx.fillStyle='#fff8';ctx.fillRect(-29,-20,6,2)}
  if(b.feat==='fins'){ctx.fillStyle=dk;ctx.beginPath();ctx.moveTo(-2,-38);ctx.lineTo(8,-52);ctx.lineTo(12,-36);ctx.fill();ctx.beginPath();ctx.moveTo(17,-20);ctx.lineTo(28,-26);ctx.lineTo(26,-12);ctx.fill()}
  if(b.feat==='tusks'){ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(-12,-22);ctx.lineTo(-16,-6);ctx.lineTo(-8,-20);ctx.fill();ctx.beginPath();ctx.moveTo(-2,-22);ctx.lineTo(-4,-6);ctx.lineTo(2,-20);ctx.fill()}
  if(b.feat==='spikes'){ctx.fillStyle=dk;for(let i=0;i<5;i++){const x=-14+i*7;ctx.beginPath();ctx.moveTo(x-3,-37);ctx.lineTo(x,-48-(i%2)*4);ctx.lineTo(x+3,-37);ctx.fill()}}
  ctx.restore();if(b.fin&&b.hp!=null){}}
})();
