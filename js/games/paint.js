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
const close=(a,b)=>{const x=hex(a),y=hex(b);return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2])<120};
A.register({
  id:'paint',sizes:[['Normal','Normal'],['Big','Big'],['Huge','Huge']],sizeKey:'paint',modes:[['paint','Floor grid'],['paintjump','Jump board']],name:'Cube Paint',tag:'Two modes: walk a floor grid or jump between floating cubes. Paint the most to win!',
  blurb:'Pick a mode below: walk around a floor grid, or jump between floating cubes. Every cube you step on turns your colour, even ones the CPUs already painted. Grab paint bombs to colour a whole patch at once. Most cubes when time runs out wins. Pick a Big or Huge board for a giant level that scrolls as you move (with more time).',
  how:['Move with arrow keys or WASD','Dash with Space or Shift','Paint bombs colour every cube around you','Power-ups work here: freeze a rival to stop their painting'],
  pad:['left','up','down','right','jump'],jumpLabel:'Dash',topdown:true,powers:true,fmt:s=>s+(s===1?' cube':' cubes'),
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
    let time=TIME,pre=1.6,done=false,parts=[],bombs=[],bombT=5,rows=0,top=0,left=0,grid=[],built=0,pops=[],camX=0,camY=0,worldW=W,worldH=0;
    function build(){const vh=env.viewH;rows=Math.round(Math.max(8,Math.floor((vh-70)/CELL))*SZ[1]);if(BIG){left=12;top=34;worldW=COLS*CELL+24;worldH=top+rows*CELL+24}else{top=Math.round((vh-rows*CELL)/2)+6;left=(W-COLS*CELL)/2;worldW=W;worldH=vh}grid=new Array(rows*COLS).fill(null);built=vh;
      const spots=[[0,0],[COLS-1,0],[0,rows-1],[COLS-1,rows-1]].sort(()=>Math.random()-.5);
      all.forEach((b,i)=>{b.x=left+(spots[i][0]+.5)*CELL;b.y=top+(spots[i][1]+.5)*CELL+8})}
    build();
    const cellAt=(x,y)=>{const cx=Math.floor((x-left)/CELL),cy=Math.floor((y-8-top)/CELL);return cx<0||cy<0||cx>=COLS||cy>=rows?-1:cy*COLS+cx};
    const cen=i=>({x:left+(i%COLS+.5)*CELL,y:top+((i/COLS|0)+.5)*CELL+8});
    function paint(b,i){if(i<0)return;const o=grid[i];if(o===b)return;if(o)o.n--;grid[i]=b;b.n++}
    const PW=A.makePowers(env,{me,rivals:cpus,pos:b=>({x:b.x,y:b.y}),cpuWants:()=>me.n>=Math.max(...cpus.map(c=>c.n))});
    function dash(b,dx,dy){const l=Math.hypot(dx,dy)||1;b.vx+=dx/l*b.dash;b.vy+=dy/l*b.dash;b.cd=1.3;b.dashT=.2}
    function brain(b,dt){
      if(b.frozen>0)return[0,0];
      b.rt-=dt;const here=cellAt(b.x,b.y);
      if(b.rt<=0||b.tgt==null||grid[b.tgt]===b){let best=-1,bs=-1e9;
        for(let k=0;k<24;k++){const i=Math.random()*grid.length|0,c=cen(i),d=Math.hypot(c.x-b.x,c.y-b.y);const o=grid[i];
          let s=-d+(o===b?-200:o?40:25);if(bombs.some(q=>Math.hypot(q.x-c.x,q.y-c.y)<CELL))s+=120;if(s>bs){bs=s;best=i}}
        for(const q of bombs){const d=Math.hypot(q.x-b.x,q.y-b.y);if(d<120&&-d+200>bs){bs=-d+200;best=cellAt(q.x,q.y)}}
        b.tgt=best;b.rt=A.rnd(.5,1.1)}
      const c=cen(b.tgt);let dx=c.x-b.x,dy=c.y-b.y;const d=Math.hypot(dx,dy)||1;
      if(b.cd<=0&&d>110&&Math.random()<dt*.6)dash(b,dx,dy);
      return[dx/d,dy/d];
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
        time-=dt;PW.update(dt,true);
        const k=env.keys,ix=(k.right?1:0)-(k.left?1:0),iy=(k.down?1:0)-(k.up?1:0);if(ix||iy){dirX=ix;dirY=iy}
        if(env.pressed()&&me.cd<=0&&me.frozen<=0)dash(me,dirX,dirY);
        const minX=left+10,maxX=left+COLS*CELL-10,minY=top+14,maxY=top+rows*CELL+4;
        for(const b of all){b.cd-=dt;b.dashT-=dt;
          let [mx,my]=b.isMe?[ix,iy]:brain(b,dt);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const f=PW.factor(b);
          b.vx+=mx*b.acc*f*dt;b.vy+=my*b.acc*f*dt;if(Math.abs(mx)>.2)b.face=Math.sign(mx);
          b.vx*=Math.exp(-4.5*dt);b.vy*=Math.exp(-4.5*dt);b.x=A.clamp(b.x+b.vx*dt,minX,maxX);b.y=A.clamp(b.y+b.vy*dt,minY,maxY);
          if(b.frozen<=0)paint(b,cellAt(b.x,b.y));
          for(const q of bombs)if(!q.got&&Math.hypot(q.x-b.x,q.y-8-b.y+8)<20){q.got=true;const c0=cellAt(q.x,q.y+8),cx=c0%COLS,cy=c0/COLS|0;
            for(let yy=cy-2;yy<=cy+2;yy++)for(let xx=cx-2;xx<=cx+2;xx++)if(xx>=0&&yy>=0&&xx<COLS&&yy<rows&&Math.abs(xx-cx)+Math.abs(yy-cy)<=3)paint(b,yy*COLS+xx);
            A.puff(parts,q.x,q.y,24,b.col,200);pops.push({x:q.x,y:q.y-20,t:0,txt:b.isMe?'Splat!':b.name+' splat!'})}}
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>0&&d<22){const o=(22-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o}}
        bombs=bombs.filter(q=>!q.got);
        bombT-=dt;if(bombT<=0&&bombs.length<(BIG?COLS/3|0:2)){bombT=A.rnd(4,7);const c=cen(Math.random()*grid.length|0);bombs.push({x:c.x,y:c.y-8})}
        if(time<=0){time=0;finish()}
      },
      hud(){return[['time',Math.ceil(time)+'s'],['cubes',String(me.n)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#173c4a');g.addColorStop(1,'#0b1c24');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        // big boards scroll: the camera follows you
        if(BIG){camX+=(A.clamp(me.x-W/2,0,Math.max(0,worldW-W))-camX)*.15;camY+=(A.clamp(me.y-vh/2,0,Math.max(0,worldH-vh))-camY)*.15}ctx.save();ctx.translate(-Math.round(camX),-Math.round(camY));
        for(let r=0;r<rows;r++)for(let c=0;c<COLS;c++){const i=r*COLS+c,x=left+c*CELL,y=top+r*CELL,o=grid[i],col=o?o.col:((r+c)%2?'#e9dcc0':'#dccfb2');
          ctx.fillStyle=A.shade(col,-.3);ctx.fillRect(x+1,y+CELL-6,CELL-2,8);ctx.fillStyle=col;ctx.fillRect(x+1,y+1,CELL-2,CELL-6);
          ctx.fillStyle='#ffffff40';ctx.fillRect(x+1,y+1,CELL-2,3);ctx.fillStyle='#00000018';ctx.fillRect(x+CELL-4,y+1,3,CELL-6)}
        for(const q of bombs){const yy=q.y+Math.sin(tt*4)*2;ctx.fillStyle='#00000030';ctx.beginPath();ctx.ellipse(q.x,q.y+10,9,3,0,0,7);ctx.fill();
          ctx.fillStyle='#33415c';ctx.beginPath();ctx.arc(q.x,yy,9,0,7);ctx.fill();for(let k=0;k<4;k++){ctx.fillStyle=['#e8602c','#ffc93c','#2a9d8f','#c46a8a'][k];ctx.beginPath();ctx.arc(q.x+Math.cos(k*1.57+tt*2)*5,yy+Math.sin(k*1.57+tt*2)*5,2.5,0,7);ctx.fill()}
          ctx.strokeStyle='#ffc93c';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(q.x,yy-9);ctx.quadraticCurveTo(q.x+5,yy-15,q.x+3,yy-18);ctx.stroke()}
        ctx.textAlign='center';ctx.font='800 10px Nunito,sans-serif';
        for(const b of [...all].sort((p,q)=>p.y-q.y)){ctx.save();ctx.translate(b.x,b.y);if(b.dashT>0){ctx.fillStyle='#ffffff50';ctx.beginPath();ctx.ellipse(0,0,16,6,0,0,7);ctx.fill()}A.drawAvatar(ctx,b.look,b.face,0);ctx.restore();
          ctx.fillStyle=b.col;ctx.beginPath();ctx.roundRect(b.x-18,b.y-50-(['antenna','beanie'].includes(b.look.hat)?6:0),36,13,6);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(b.isMe?'You':b.name,b.x,b.y-40-(['antenna','beanie'].includes(b.look.hat)?6:0))}
        A.drawParts(ctx,parts);PW.draw(ctx);
        ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        ctx.restore();
        if(BIG){ctx.globalAlpha=.6;// mini map
          const mw=COLS*3,mh=rows*3,mx=W-mw-8,my=vh-mh-8;ctx.fillStyle='#0e2f3acc';ctx.fillRect(mx-3,my-3,mw+6,mh+6);for(let i=0;i<grid.length;i++){ctx.fillStyle=grid[i]?grid[i].col:'#dccfb2';ctx.fillRect(mx+(i%COLS)*3,my+(i/COLS|0)*3,3,3)}
          for(const b of all){ctx.fillStyle=b.isMe?'#fff':'#14303a';ctx.fillRect(mx+(b.x-left)/CELL*3-1.5,my+(b.y-8-top)/CELL*3-1.5,3,3)}ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(mx+(camX-left)/CELL*3,my+(camY-top)/CELL*3,W/CELL*3,vh/CELL*3)}
        ctx.globalAlpha=1;
        // share bar
        const tot=grid.length;let x=8;for(const b of [...all].sort((p,q)=>q.n-p.n)){const w=(W-16)*b.n/tot;ctx.fillStyle=b.col;ctx.fillRect(x,6,w,8);x+=w}ctx.fillStyle='#ffffff30';ctx.fillRect(x,6,W-8-x,8);
        PW.drawBar(ctx,8,BIG?18:top-24>18?18:vh-24);
        const banner=(t,s)=>{ctx.font=`400 ${s}px "Lilita One",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(t,W/2,vh*.4);ctx.fillStyle='#ffc93c';ctx.fillText(t,W/2,vh*.4)};
        if(pre>0)banner(pre>.5?'Ready...':'Paint!',44);else if(done)banner("Time's up!",44);
        else if(time<10){ctx.font='400 64px "Lilita One",sans-serif';ctx.fillStyle=`rgba(255,255,255,${.25+.2*(time%1)})`;ctx.fillText(Math.ceil(time),W/2,vh*.3)}
      }
    };
  }
});
})();
