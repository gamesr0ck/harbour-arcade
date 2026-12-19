// Cube Paint: a floor of cubes. Every cube you walk on turns your colour. Most cubes painted after 60 seconds wins.
(()=>{
const A=Arcade,W=A.W,CELL=36,BASEACC=950,SIZES=[[9,1,60],[14,1.7,75],[20,2.4,90]];
const RIVALS=[
  {name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.58},
  {name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:.64},
  {name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:.7}
];
const ALT=['#c46a8a','#33415c','#2a9d8f','#f2a541','#9a6fd1','#e8602c','#5b7fd1','#7b9e62'];
const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
const SHAPES=['Square','Ring','Plus','Diamond','Holes'];
const close=(a,b)=>{const x=hex(a),y=hex(b);return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2])<120};
A.register({
  id:'paint',sizes:[['Normal','Normal'],['Big','Big'],['Huge','Huge']],sizeKey:'paint',modes:[['paint','Floor grid'],['paintjump','Jump board']],name:'Cube Paint',tag:'Two modes: walk a floor grid or jump between floating cubes. Paint the most to win!',
  blurb:'Pick a mode below: walk around a floor grid, or jump between floating cubes. Every cube you step on turns your colour, even ones the CPUs already painted. Grab paint bombs to colour a whole patch at once. Most cubes when time runs out wins. Pick a Big or Huge board for a giant level that scrolls as you move (with more time).',
  how:['Move with arrow keys or WASD','Dash with Space or Shift','Pick-ups: bombs splat a patch, the big brush paints wide for 8 s, the roller paints a whole row','Paint new cubes without stopping for combo splats. Mind the holes!'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dash',topdown:true,powers:true,fmt:s=>s+(s===1?' cube':' cubes'),
  opts:[{key:'paintShape',label:'Board shape',items:SHAPES}],
  thumb(c,w,h){const cols=['#ffc93c','#e8602c','#5b7fd1','#7b9e62','#e9dcc0'];for(let y=0;y<5;y++)for(let x=0;x<7;x++){const col=cols[(x*3+y*5+(x*y))%5];c.fillStyle=A.shade(col,-.25);c.fillRect(x*17,y*17+6,17,17);c.fillStyle=col;c.fillRect(x*17,y*17,16,15)}
    c.save();c.translate(40,58);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.save();c.translate(90,40);A.drawAvatar(c,RIVALS[1].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const SZ=SIZES[A.boardSize('paint')],COLS=SZ[0],TIME=SZ[2],BIG=COLS>9;
    const st=env.stats,myCol=env.look.body||'#ffc93c';
    const used=[myCol];const pickCol=c=>{if(!used.some(u=>close(u,c))){used.push(c);return c}const a=ALT.find(x=>!used.some(u=>close(u,x)));used.push(a);return a};
    const mk=(name,look,col)=>({name,look,col,x:0,y:0,vx:0,vy:0,face:1,n:0,cd:0,dashT:0,tgt:null,rt:0});
    const me=mk('You',env.look,myCol);me.isMe=true;me.acc=BASEACC*st.speed;me.dash=330*Math.sqrt(st.jump);
    const cpus=RIVALS.map(r=>{const b=mk(r.name,r.look,pickCol(r.look.body));b.ai=r;b.acc=BASEACC*r.pace;b.dash=330;return b});
    const all=[me,...cpus];
    let hole=[],shape=A.opt('paintShape')||0,tnow=0,combo=0,lastP=-9,time=TIME,pre=1.6,done=false,parts=[],bombs=[],bombT=5,rows=0,top=0,left=0,grid=[],built=0,pops=[],camX=0,camY=0,worldW=W,worldH=0;
    function build(){const vh=env.viewH;rows=Math.round(Math.max(8,Math.floor((vh-70)/CELL))*SZ[1]);if(BIG){left=12;top=34;worldW=COLS*CELL+24;worldH=top+rows*CELL+24}else{top=Math.round((vh-rows*CELL)/2)+6;left=(W-COLS*CELL)/2;worldW=W;worldH=vh}grid=new Array(rows*COLS).fill(null);built=vh;
      const cx0=(COLS-1)/2,cy0=(rows-1)/2;hole=[];
      for(let r=0;r<rows;r++)for(let c=0;c<COLS;c++){let h=false;
        if(shape===1)h=Math.abs(c-cx0)<COLS*.22&&Math.abs(r-cy0)<rows*.22;
        else if(shape===2)h=Math.abs(c-cx0)>COLS*.2&&Math.abs(r-cy0)>rows*.17;
        else if(shape===3)h=Math.abs(c-cx0)/(COLS/2)+Math.abs(r-cy0)/(rows/2)>1.08;
        hole.push(h)}
      if(shape===4){const n=Math.round(COLS*rows*.025);for(let k=0;k<n;k++){const c=1+Math.random()*(COLS-3)|0,r=1+Math.random()*(rows-3)|0;for(const [dx,dy] of[[0,0],[1,0],[0,1],[1,1]])hole[(r+dy)*COLS+c+dx]=true}}
      const spots=[[0,0],[COLS-1,0],[0,rows-1],[COLS-1,rows-1]].sort(()=>Math.random()-.5).map(([c,r])=>{let best=0,bd=1e9;for(let i=0;i<hole.length;i++){if(hole[i])continue;const d=Math.hypot(i%COLS-c,(i/COLS|0)-r);if(d<bd){bd=d;best=i}}return best});
      all.forEach((b,i)=>{const c=cen(spots[i]);b.x=c.x;b.y=c.y;b.home=spots[i]})}
    function cen0(i){return{x:left+(i%COLS+.5)*CELL,y:top+((i/COLS|0)+.5)*CELL+8}}
    const cellAt=(x,y)=>{const cx=Math.floor((x-left)/CELL),cy=Math.floor((y-8-top)/CELL);return cx<0||cy<0||cx>=COLS||cy>=rows?-1:cy*COLS+cx};
    const cen=cen0;build();
    function paint(b,i){if(i<0||hole[i])return;const o=grid[i];if(o===b)return;if(o)o.n--;grid[i]=b;b.n++;
      if(b.isMe&&!b.splat){if(tnow-lastP<.6)combo++;else combo=1;lastP=tnow;if(combo%8===0){b.splat=true;const cx=i%COLS,cy=i/COLS|0;for(let yy=cy-2;yy<=cy+2;yy++)for(let xx=cx-2;xx<=cx+2;xx++)if(xx>=0&&yy>=0&&xx<COLS&&yy<rows&&Math.abs(xx-cx)+Math.abs(yy-cy)<=2)paint(b,yy*COLS+xx);b.splat=false;
        const c=cen(i);A.puff(parts,c.x,c.y,18,b.col,160);pops.push({x:c.x,y:c.y-24,t:0,txt:'Combo x'+combo+'!'});A.sfx&&A.sfx('coin')}}}
    const paintArea=(b,i,r)=>{const cx=i%COLS,cy=i/COLS|0;for(let yy=cy-r;yy<=cy+r;yy++)for(let xx=cx-r;xx<=cx+r;xx++)if(xx>=0&&yy>=0&&xx<COLS&&yy<rows)paint(b,yy*COLS+xx)};
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x,y:b.y}),cpuWants:()=>me.n>=Math.max(...cpus.map(c=>c.n))});
    function dash(b,dx,dy){const l=Math.hypot(dx,dy)||1;b.vx+=dx/l*b.dash;b.vy+=dy/l*b.dash;b.cd=1.3;b.dashT=.2}
    function distMap(t){const D=new Array(grid.length).fill(1e9);D[t]=0;const q=[t];for(let h=0;h<q.length;h++){const i=q[h],x=i%COLS,y=i/COLS|0;
        for(const [ox,oy] of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+ox,ny=y+oy;if(nx<0||ny<0||nx>=COLS||ny>=rows)continue;const ni=ny*COLS+nx;if(hole[ni]||D[ni]<1e9)continue;D[ni]=D[i]+1;q.push(ni)}}return D}
    function clearLine(b,ux,uy){for(let s=10;s<=150;s+=10){const ci=cellAt(b.x+ux*s,b.y+uy*s);if(ci<0||hole[ci])return false}return true}
    function brain(b,dt){
      if(b.frozen>0)return[0,0];
      b.rt-=dt;const here=cellAt(b.x,b.y);
      if(b.rt<=0||b.tgt==null||grid[b.tgt]===b){let best=-1,bs=-1e9;
        for(let k=0;k<24;k++){const i=Math.random()*grid.length|0;if(hole[i]||i===here)continue;const c=cen(i),d=Math.hypot(c.x-b.x,c.y-b.y);const o=grid[i];
          let s=-d+(o===b?-200:o?40:25);if(bombs.some(q=>Math.hypot(q.x-c.x,q.y-c.y)<CELL))s+=120;if(s>bs){bs=s;best=i}}
        for(const q of bombs){const d=Math.hypot(q.x-b.x,q.y-b.y);if(d<120&&-d+200>bs){bs=-d+200;best=cellAt(q.x,q.y)}}
        b.tgt=best;b.rt=A.rnd(.5,1.1);b.dist=hole.some(Boolean)?distMap(best):null}
      let c=cen(b.tgt);
      if(b.dist&&here>=0&&b.dist[here]>1){let bn=-1,bd=b.dist[here];const hx=here%COLS,hy=here/COLS|0;
        for(const [ox,oy] of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=hx+ox,ny=hy+oy;if(nx<0||ny<0||nx>=COLS||ny>=rows)continue;const ni=ny*COLS+nx;if(b.dist[ni]<bd){bd=b.dist[ni];bn=ni}}
        if(bn>=0)c=cen(bn);else b.rt=0}
      let dx=c.x-b.x,dy=c.y-b.y;const d=Math.hypot(dx,dy)||1;
      if(b.cd<=0&&d>110&&Math.random()<dt*.6&&clearLine(b,dx/d,dy/d))dash(b,dx,dy);
      let ux=dx/d,uy=dy/d;
      for(const a of[0,1.2,-1.2,2.4,-2.4]){const rx=ux*Math.cos(a)-uy*Math.sin(a),ry=ux*Math.sin(a)+uy*Math.cos(a),ci=cellAt(b.x+rx*28,b.y+ry*28);if(ci>=0&&!hole[ci]){ux=rx;uy=ry;break}}
      return[ux,uy];
    }
    function finish(){done=true;const order=[...all].sort((a,b)=>b.n-a.n),place=order.indexOf(me)+1;
      env.finish({place,score:me.n,big:me.n+(me.n===1?' cube':' cubes'),title:place===1?'Master painter!':['1st','2nd','3rd','4th'][place-1]+' place',
        extra:`<ol class="stand">${order.map((c,i)=>`<li class="${c===me?'me':''}"><span>${i+1}. ${c.name}</span><span>${c.n} (${Math.round(c.n/grid.length*100)}%)</span></li>`).join('')}</ol>`,
        gold:Math.floor(me.n/3)+[35,20,10,3][place-1],delay:1100})}
    let dirX=0,dirY=-1;
    return{
      update(dt){
        parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<.9);
        if(pre>0){if(Math.abs(env.viewH-built)>2)build();pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        time-=dt;tnow+=dt;PW.update(dt,true);
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy){dirX=ix;dirY=iy}
        if(env.pressed()&&me.cd<=0&&me.frozen<=0)dash(me,dirX,dirY);
        const minX=left+10,maxX=left+COLS*CELL-10,minY=top+14,maxY=top+rows*CELL+4;
        for(const b of all){b.cd-=dt;b.dashT-=dt;
          let [mx,my]=b.isMe?[ix,iy]:brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b);
          b.vx+=mx*b.acc*f*dt;b.vy+=my*b.acc*f*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx);
          b.vx*=Math.exp(-4.5*dt);b.vy*=Math.exp(-4.5*dt);b.x=A.clamp(b.x+b.vx*dt,minX,maxX);b.y=A.clamp(b.y+b.vy*dt,minY,maxY);
          if(b.fall>0){b.fall-=dt;b.vx=b.vy=0;if(b.fall<=0){const own=[];grid.forEach((o,i)=>{if(o===b)own.push(i)});const c=cen(own.length?own[Math.random()*own.length|0]:b.home);b.x=c.x;b.y=c.y}continue}
          const ci=cellAt(b.x,b.y);if(ci>=0&&hole[ci]&&b.dashT<=0){b.fall=1;A.puff(parts,b.x,b.y,10,'#bfe9ee',90);pops.push({x:b.x,y:b.y-20,t:0,txt:b.isMe?'Splash!':b.name+' fell!'});if(b.isMe)combo=0;continue}
          b.brush=Math.max(0,(b.brush||0)-dt);
          if(b.frozen<=0){if(b.brush>0)paintArea(b,ci,1);else paint(b,ci)}
          for(const q of bombs)if(!q.got&&Math.hypot(q.x-b.x,q.y-8-b.y+8)<20){q.got=true;const c0=cellAt(q.x,q.y+8),cx=c0%COLS,cy=c0/COLS|0;
            if(q.kind==='brush'){b.brush=8;A.puff(parts,q.x,q.y,16,b.col,150);pops.push({x:q.x,y:q.y-20,t:0,txt:b.isMe?'Big brush!':b.name+': big brush'});continue}
            if(q.kind==='roller'){for(let xx=0;xx<COLS;xx++)paint(b,cy*COLS+xx);A.puff(parts,q.x,q.y,16,b.col,150);pops.push({x:q.x,y:q.y-20,t:0,txt:b.isMe?'Roller!':b.name+': roller'});continue}
            for(let yy=cy-2;yy<=cy+2;yy++)for(let xx=cx-2;xx<=cx+2;xx++)if(xx>=0&&yy>=0&&xx<COLS&&yy<rows&&Math.abs(xx-cx)+Math.abs(yy-cy)<=3)paint(b,yy*COLS+xx);
            A.puff(parts,q.x,q.y,24,b.col,200);pops.push({x:q.x,y:q.y-20,t:0,txt:b.isMe?'Splat!':b.name+' splat!'})}}
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>0&&d<22){const o=(22-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o}}
        bombs=bombs.filter(q=>!q.got);
        bombT-=dt;if(bombT<=0&&bombs.length<(BIG?COLS/3|0:2)){bombT=A.rnd(4,7);let i=Math.random()*grid.length|0;for(let k=0;k<20&&hole[i];k++)i=Math.random()*grid.length|0;if(!hole[i]){const c=cen(i);bombs.push({x:c.x,y:c.y-8,kind:['bomb','bomb','brush','roller'][Math.random()*4|0]})}}
        if(time<=0){time=0;finish()}
      },
      get dbg(){return{me,cpus,grid,hole,get combo(){return combo}}},
      hud(){return[['time',Math.ceil(time)+'s'],['cubes',String(me.n)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#173c4a');g.addColorStop(1,'#0b1c24');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        // big boards scroll: the camera follows you
        if(BIG){camX+=(A.clamp(me.x-W/2,0,Math.max(0,worldW-W))-camX)*.15;camY+=(A.clamp(me.y-vh/2,0,Math.max(0,worldH-vh))-camY)*.15}ctx.save();ctx.translate(-Math.round(camX),-Math.round(camY));
        for(let r=0;r<rows;r++)for(let c=0;c<COLS;c++){const i=r*COLS+c,x=left+c*CELL,y=top+r*CELL;if(hole[i]){ctx.fillStyle='#0b2a35';ctx.fillRect(x,y,CELL,CELL);ctx.strokeStyle='#bfe9ee22';ctx.beginPath();ctx.moveTo(x+6,y+CELL/2+Math.sin(tt*2+i)*2);ctx.lineTo(x+CELL-6,y+CELL/2+Math.sin(tt*2+i)*2);ctx.stroke();continue}const o=grid[i],col=o?o.col:((r+c)%2?'#e9dcc0':'#dccfb2');
          ctx.fillStyle=A.shade(col,-.3);ctx.fillRect(x+1,y+CELL-6,CELL-2,8);ctx.fillStyle=col;ctx.fillRect(x+1,y+1,CELL-2,CELL-6);
          ctx.fillStyle='#ffffff40';ctx.fillRect(x+1,y+1,CELL-2,3);ctx.fillStyle='#00000018';ctx.fillRect(x+CELL-4,y+1,3,CELL-6)}
        for(const q of bombs){const yy=q.y+Math.sin(tt*4)*2;ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(q.x,q.y+10,9,3,0,0,7);ctx.fill();
          if(q.kind==='brush'){ctx.fillStyle='#8a6247';ctx.save();ctx.translate(q.x,yy);ctx.rotate(-.6);ctx.fillRect(-2,-4,4,14);ctx.fillStyle='#d9d9d9';ctx.fillRect(-4,-8,8,5);ctx.fillStyle=['#e8602c','#2a9d8f','#c46a8a'][(tt*2|0)%3];ctx.beginPath();ctx.moveTo(-4,-8);ctx.lineTo(4,-8);ctx.lineTo(0,-16);ctx.fill();ctx.restore();continue}
          if(q.kind==='roller'){ctx.fillStyle='#8a6247';ctx.fillRect(q.x-1,yy-2,2,12);ctx.fillStyle=['#ffc93c','#5b7fd1','#7b9e62'][(tt*2|0)%3];ctx.beginPath();ctx.roundRect(q.x-10,yy-9,20,8,3);ctx.fill();continue}
          ctx.fillStyle='#33415c';ctx.beginPath();ctx.arc(q.x,yy,9,0,7);ctx.fill();for(let k=0;k<4;k++){ctx.fillStyle=['#e8602c','#ffc93c','#2a9d8f','#c46a8a'][k];ctx.beginPath();ctx.arc(q.x+Math.cos(k*1.57+tt*2)*5,yy+Math.sin(k*1.57+tt*2)*5,2.5,0,7);ctx.fill()}
          ctx.strokeStyle='#ffc93c';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(q.x,yy-9);ctx.quadraticCurveTo(q.x+5,yy-15,q.x+3,yy-18);ctx.stroke()}
        ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const b of [...all].sort((p,q)=>p.y-q.y)){ctx.save();ctx.translate(b.x,b.y);if(b.fall>0){const k=Math.max(.05,b.fall-.4);ctx.scale(k,k)}if(b.brush>0){ctx.strokeStyle=b.col;ctx.lineWidth=3;ctx.globalAlpha=.6;ctx.beginPath();ctx.ellipse(0,0,CELL*1.4,CELL*.6,0,0,7);ctx.stroke();ctx.globalAlpha=1}if(b.dashT>0){ctx.fillStyle='#ffffff50';ctx.beginPath();ctx.ellipse(0,0,16,6,0,0,7);ctx.fill()}A.drawAvatar(ctx,b.look,b.face,0);ctx.restore();
          ctx.fillStyle=b.col;ctx.beginPath();ctx.roundRect(b.x-18,b.y-50-(['antenna','beanie'].includes(b.look.hat)?6:0),36,13,6);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(b.isMe?'You':b.name,b.x,b.y-40-(['antenna','beanie'].includes(b.look.hat)?6:0))}
        A.drawParts(ctx,parts);PW.draw(ctx);
        ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        ctx.restore();
        if(BIG){ctx.globalAlpha=.6;// mini map
          const mw=COLS*3,mh=rows*3,mx=W-mw-8,my=vh-mh-8;ctx.fillStyle='#0e2f3acc';ctx.fillRect(mx-3,my-3,mw+6,mh+6);for(let i=0;i<grid.length;i++){ctx.fillStyle=grid[i]?grid[i].col:'#dccfb2';ctx.fillRect(mx+(i%COLS)*3,my+(i/COLS|0)*3,3,3)}
          for(const b of all){ctx.fillStyle=b.isMe?'#fff':'#14303a';ctx.fillRect(mx+(b.x-left)/CELL*3-1.5,my+(b.y-8-top)/CELL*3-1.5,3,3)}ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(mx+(camX-left)/CELL*3,my+(camY-top)/CELL*3,W/CELL*3,vh/CELL*3)}
        ctx.globalAlpha=1;
        // share bar
        const tot=hole.filter(h=>!h).length;let x=8;for(const b of [...all].sort((p,q)=>q.n-p.n)){const w=(W-16)*b.n/tot;ctx.fillStyle=b.col;ctx.fillRect(x,6,w,8);x+=w}ctx.fillStyle='#ffffff30';ctx.fillRect(x,6,W-8-x,8);
        PW.drawBar(ctx,8,BIG?18:top-24>18?18:vh-24);
        const banner=(t,s)=>{ctx.font=`400 ${s}px "Lilita One",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(t,W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText(t,W/2,vh*.4)};
        if(pre>0)banner(pre>.5?'Ready...':'Paint!',44);else if(done)banner("Time's up!",44);
        else if(time<10){ctx.font='400 64px "Lilita One",sans-serif';ctx.fillStyle=`rgba(255,255,255,${.25+.2*(time%1)})`;ctx.fillText(Math.ceil(time),W/2,vh*.3)}
      }
    };
  }
});
})();
