// Cube Paint, jump board mode: side-on rows of floating cubes. Land on a cube to paint it your colour.
(()=>{
const A=Arcade,W=A.W,C=30,GAP=80,G=1900,JV=650,MV=190,SIZES=[[12,1,60],[20,1.6,75],[28,2.2,90]];
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.72,think:[.5,1]},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.8,think:[.4,.9]},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.88,think:[.3,.8]}
];
const ALT=['#c46a8a','#33415c','#2a9d8f','#f2a541','#9a6fd1','#e8602c','#5b7fd1','#7b9e62'];
const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
const close=(a,b)=>{const x=hex(a),y=hex(b);return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2])<120};
A.register({
  id:'paintjump',hidden:true,sizes:[['Normal','Normal'],['Big','Big'],['Huge','Huge']],sizeKey:'paint',modes:[['paint','Floor grid'],['paintjump','Jump board']],
  name:'Cube Paint',tag:'Jump from cube to cube. Every cube you land on turns your colour.',
  blurb:'Jump board mode: rows of floating cubes. Every cube you land on or run across turns your colour, even ones the CPUs painted. Jump up through cubes from below, press Down to drop. Most cubes when time runs out wins. Pick a Big or Huge board for a giant level that scrolls as you move (with more time).',
  how:['Move with arrow keys or A and D','Jump with Space, W or Up. Press Down to drop through','Paint bombs colour every cube around them','Power-ups work here too'],
  pad:['left','down','right','jump'],powers:true,fmt:s=>s+(s===1?' cube':' cubes'),
  thumb(){},
  create(env){A.tune(RIVALS);
    const SZ=SIZES[A.boardSize('paint')],COLS=SZ[0],TIME=SZ[2],WW=COLS*C,BIG=COLS>12;
    const st=env.stats,myCol=env.look.body||'#ffc93c';
    const used=[myCol];const pickCol=c=>{if(!used.some(u=>close(u,c))){used.push(c);return c}const a=ALT.find(x=>!used.some(u=>close(u,x)));used.push(a);return a};
    const mk=(name,look,col)=>({name,look,col,x:0,y:0,vx:0,vy:0,face:1,n:0,ground:-1,drop:0,airLeft:0,sq:0,tgt:null,rt:0,stuck:0});
    const me=mk('You',env.look,myCol);me.isMe=true;me.mv=MV*st.speed;me.jv=JV*Math.sqrt(st.jump);me.airMax=st.air;
    const cpus=RIVALS.map(r=>{const b=mk(r.name,r.look,pickCol(r.look.body));b.ai=r;b.mv=MV*r.pace;b.jv=JV;b.airMax=0;return b});
    const all=[me,...cpus];
    let time=TIME,pre=1.6,done=false,parts=[],pops=[],bombs=[],bombT=5,rows=0,floor=0,cells=[],built=0,total=0,camX=0,camY=0,worldH=0;
    // cells[r][c]: null = gap, else {o:owner|null}. Row 0 is the floor.
    const rowY=r=>floor-r*GAP;
    function build(){const vh=env.viewH;rows=Math.round((Math.max(4,Math.floor((vh-90)/GAP)+1))*SZ[1]);worldH=BIG?Math.max(vh,(rows-1)*GAP+120):vh;floor=worldH-30;built=vh;cells=[];total=0;
      for(let r=0;r<rows;r++){const row=new Array(COLS).fill(null);
        if(r===0)row.fill(0).forEach((_,c)=>row[c]={o:null});
        else{let c=Math.random()*2|0;while(c<COLS){const len=3+(Math.random()*3|0);for(let k=0;k<len&&c<COLS;k++,c++)row[c]={o:null};c+=1+(Math.random()*2|0)}}
        for(const x of row)if(x)total++;cells.push(row)}
      all.forEach((b,i)=>{b.x=(BIG?W/2-60+i*40:W*(i+1)/5);b.y=floor;b.vx=b.vy=0;b.ground=0})}
    build();
    function paint(b,r,c){const x=cells[r]&&cells[r][c];if(!x||x.o===b)return;if(x.o)x.o.n--;x.o=b;b.n++}
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x,y:b.y}),cpuWants:()=>me.n>=Math.max(...cpus.map(c=>c.n))});
    function land(b){// one-way platforms: landing only while falling
      const c=Math.floor(b.x/C);if(c<0||c>=COLS)return -1;
      for(let r=0;r<rows;r++){const y=rowY(r),cell=cells[r][c];if(!cell)continue;if(b.drop>0&&r>0&&r===b.dropRow)continue;if(b.py<=y+.5&&b.y>=y)return r}return -1}
    function rowOf(b){return b.ground>=0?b.ground:Math.max(0,Math.round((floor-b.y)/GAP))}
    function brain(b,dt){
      const ctl={dir:0,jump:false,down:false};if(b.frozen>0)return ctl;
      b.rt-=dt;const myR=rowOf(b);
      const bad=b.tgt&&(!cells[b.tgt[0]][b.tgt[1]]||cells[b.tgt[0]][b.tgt[1]].o===b);
      if(b.rt<=0||!b.tgt||bad){let best=null,bs=-1e9;
        for(let k=0;k<30;k++){const r=Math.random()*rows|0,c=Math.random()*COLS|0,x=cells[r][c];if(!x)continue;
          let s=-Math.abs((c+.5)*C-b.x)-Math.abs(r-myR)*70+(x.o===b?-300:x.o?35:45);if(s>bs){bs=s;best=[r,c]}}
        for(const q of bombs){const s=-Math.abs(q.x-b.x)-Math.abs(q.r-myR)*70+220;if(s>bs){bs=s;best=[q.r,Math.floor(q.x/C)]}}
        b.tgt=best;b.rt=A.rnd(...b.ai.think)}
      if(!b.tgt)return ctl;
      const [tr,tc]=b.tgt;let gx=(tc+.5)*C;
      if(b.ground>=0){
        if(tr>myR){// find a cube in the next row up, nearest to the target column, and jump from under it
          let bc=-1,bd=1e9;for(let c=0;c<COLS;c++)if(cells[myR+1]&&cells[myR+1][c]){const d=Math.abs(c-tc)+Math.abs((c+.5)*C-b.x)/C*.5;if(d<bd){bd=d;bc=c}}
          if(bc>=0){gx=(bc+.5)*C;if(Math.abs(gx-b.x)<12)ctl.jump=true}}
        else if(tr<myR){if(Math.abs(gx-b.x)<40||Math.random()<dt*.6)ctl.down=true}}
      const dx=gx-b.x;ctl.dir=Math.abs(dx)>4?Math.sign(dx):0;
      if(b.ground>=0&&Math.abs(b.vx)<5&&ctl.dir){b.stuck+=dt;if(b.stuck>.8){b.stuck=0;b.tgt=null}}else b.stuck=0;
      return ctl}
    function finish(){done=true;const order=[...all].sort((a,b)=>b.n-a.n),place=order.indexOf(me)+1;
      env.finish({place,score:me.n,big:me.n+(me.n===1?' cube':' cubes'),title:place===1?'Master painter!':['1st','2nd','3rd','4th'][place-1]+' place',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.n} (${Math.round(c.n/total*100)}%)</span></li>`).join('')}</ol>`,
        gold:Math.floor(me.n/2)+[35,20,10,3][place-1],delay:1100})}
    return{
      get dbg(){return{me,cpus,rows,total}},
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.9);
        if(pre>0){if(Math.abs(env.viewH-built)>2)build();pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        time-=dt;PW.update(dt,true);
        const k=env.keys,edge=env.pressed();
        for(const b of all){
          const ctl=b.isMe?{dir:(k.right?1:0)-(k.left?1:0),jump:edge,down:k.down}:brain(b,dt);
          const f=PW.factor(b),fz=b.frozen>0;b.sq*=Math.pow(.001,dt);b.drop-=dt;
          const tv=fz?0:ctl.dir*b.mv*f;b.vx+=(tv-b.vx)*Math.min(1,14*dt);if(ctl.dir&&!fz)b.face=Math.sign(ctl.dir*(f<0?-1:1));
          if(!fz&&ctl.jump){if(b.ground>=0){b.vy=-b.jv;b.ground=-1;b.sq=-.25;b.airLeft=b.airMax}else if(b.airLeft>0){b.vy=-b.jv*.85;b.airLeft--;A.puff(parts,b.x,b.y,8,'#bfe9ee',90)}}
          if(!fz&&ctl.down&&b.ground>0){b.drop=.25;b.dropRow=b.ground;b.ground=-1;b.vy=60}
          b.x=A.clamp(b.x+b.vx*dt,10,WW-10);
          if(b.ground>=0){const c=Math.floor(b.x/C);if(!cells[b.ground][c])b.ground=-1}
          if(b.ground<0){b.py=b.y;b.vy=Math.min(b.vy+G*dt,900);b.y+=b.vy*dt;if(b.vy>0){const r=land(b);if(r>=0){b.y=rowY(r);b.vy=0;b.ground=r;b.sq=.2}}}
          if(b.ground>=0){b.y=rowY(b.ground);if(!fz)paint(b,b.ground,Math.floor(b.x/C))}
          for(const q of bombs)if(!q.got&&Math.abs(q.x-b.x)<18&&Math.abs(rowY(q.r)-14-(b.y-14))<24){q.got=true;const qc=Math.floor(q.x/C);
            for(let r=q.r-1;r<=q.r+1;r++)for(let c=qc-3;c<=qc+3;c++)if(r>=0&&r<rows&&c>=0&&c<COLS)paint(b,r,c);
            A.puff(parts,q.x,rowY(q.r)-10,24,b.col,200);pops.push({x:q.x,y:rowY(q.r)-30,t:0,txt:b.isMe?'Splat!':b.name+' splat!'})}}
        bombs=bombs.filter(q=>!q.got);
        bombT-=dt;if(bombT<=0&&bombs.length<(BIG?COLS/5|0:2)){bombT=A.rnd(4,7);const r=Math.random()*rows|0,opts=[];cells[r].forEach((x,c)=>x&&opts.push(c));if(opts.length)bombs.push({r,x:(opts[Math.random()*opts.length|0]+.5)*C})}
        if(time<=0){time=0;finish()}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['cubes',String(me.n)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#2b5d8a');g.addColorStop(1,'#173c4a');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        camX+=(A.clamp(me.x-W/2,0,Math.max(0,WW-W))-camX)*.15;camY+=(A.clamp(me.y-vh*.6,0,Math.max(0,worldH-vh))-camY)*.15;ctx.save();ctx.translate(-Math.round(camX),-Math.round(camY));
        for(let r=0;r<rows;r++){const y=rowY(r);for(let c=0;c<COLS;c++){const x=cells[r][c];if(!x)continue;const col=x.o?x.o.col:((r+c)%2?'#e9dcc0':'#dccfb2'),px=c*C;
          ctx.fillStyle=A.shade(col,-.3);ctx.fillRect(px+1,y+C-10,C-2,10);ctx.fillStyle=col;ctx.fillRect(px+1,y,C-2,C-10);ctx.fillStyle='#ffffff50';ctx.fillRect(px+1,y,C-2,3)}}
        ctx.fillStyle='#0b1c24';ctx.fillRect(0,floor+C,WW,vh);if(BIG){ctx.fillStyle='#ffffff30';ctx.fillRect(0,0,3,worldH);ctx.fillRect(WW-3,0,3,worldH)}
        for(const q of bombs){const x=q.x,yy=rowY(q.r)-14+Math.sin(tt*4)*2;ctx.fillStyle='#33415c';ctx.beginPath();ctx.arc(x,yy,9,0,7);ctx.fill();
          for(let k=0;k<4;k++){ctx.fillStyle=['#e8602c','#ffc93c','#2a9d8f','#c46a8a'][k];ctx.beginPath();ctx.arc(x+Math.cos(k*1.57+tt*2)*5,yy+Math.sin(k*1.57+tt*2)*5,2.5,0,7);ctx.fill()}
          ctx.strokeStyle='#ffc93c';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,yy-9);ctx.quadraticCurveTo(x+5,yy-15,x+3,yy-18);ctx.stroke()}
        ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const b of all){ctx.save();ctx.translate(b.x,b.y);A.drawAvatar(ctx,b.look,b.face,b.sq);ctx.restore();
          const hy=b.y-48-(['antenna','beanie'].includes(b.look.hat)?6:0);ctx.fillStyle=b.col;ctx.beginPath();ctx.roundRect(b.x-18,hy,36,13,6);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(b.isMe?'You':b.name,b.x,hy+10)}
        A.drawParts(ctx,parts);PW.draw(ctx);
        ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        ctx.restore();
        if(BIG){ctx.globalAlpha=.6;const s=2.2,mw=COLS*s*1.4,mh=rows*6,mx=W-mw-8,my=vh-mh-8;ctx.fillStyle='#0e2f3acc';ctx.fillRect(mx-3,my-3,mw+6,mh+6);for(let r=0;r<rows;r++)for(let c=0;c<COLS;c++){const x=cells[r][c];if(!x)continue;ctx.fillStyle=x.o?x.o.col:'#dccfb2';ctx.fillRect(mx+c*s*1.4,my+mh-(r+1)*6+2,s*1.4,3)}
          for(const b of all){ctx.fillStyle=b.isMe?'#fff':'#14303a';ctx.fillRect(mx+b.x/C*s*1.4-1.5,my+mh-((floor-b.y)/GAP+1)*6,3,3)}}
        ctx.globalAlpha=1;
        let x=8;for(const b of [...all].sort((p,q)=>q.n-p.n)){const w=(W-16)*b.n/total;ctx.fillStyle=b.col;ctx.fillRect(x,6,w,8);x+=w}ctx.fillStyle='#ffffff30';ctx.fillRect(x,6,W-8-x,8);
        PW.drawBar(ctx,8,20);
        const banner=(t,s)=>{ctx.font=`400 ${s}px "Lilita One",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(t,W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText(t,W/2,vh*.4)};
        if(pre>0)banner(pre>.5?'Ready...':'Paint!',44);else if(done)banner("Time's up!",44);
        else if(time<10){ctx.font='400 64px "Lilita One",sans-serif';ctx.fillStyle=`rgba(255,255,255,${.25+.2*(time%1)})`;ctx.fillText(Math.ceil(time),W/2,vh*.3)}
      }
    };
  }
});
})();
