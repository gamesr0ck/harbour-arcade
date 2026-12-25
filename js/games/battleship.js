// Pirate Battleship: take turns firing cannonballs at Captain Tusk's hidden fleet. Sink all four ships first. A hit lets you fire again.
(()=>{
const A=Arcade,W=A.W,N=7,SHIPS=[4,3,3,2];
const RIVALS=[{name:'Captain Tusk',look:{body:'#4a4f73',hat:'pirate'},err:.55,think:.9}];
A.register({
  id:'battleship',name:'Pirate Battleship',tag:'Find and sink Captain Tusk\'s hidden pirate fleet before he sinks yours!',
  blurb:'Both fleets hide on a 7 by 7 sea. Take turns firing cannonballs at Captain Tusk\'s sea. A hit lets you fire again! Sink all four of his ships before he sinks yours. Press Shuffle before your first shot to move your own ships.',
  how:['Move the target with the arrow keys or WASD, or tap a square','Fire with Space or the Fire button','A hit means you fire again','Shuffle (X or C) moves your ships before your first shot'],
  pad:['left','up','down','right','pet','jump'],jumpLabel:'Fire',petLabel:'Shuffle',topdown:true,grid:true,online:true,netOpts:[],fmt:s=>s+(s===1?' ship sunk':' ships sunk'),
  thumb(c,w,h){c.fillStyle='#2a6f8f';c.fillRect(0,0,w,h);c.strokeStyle='#bfe9ee55';for(let i=0;i<=6;i++){c.beginPath();c.moveTo(20+i*14,8);c.lineTo(20+i*14,h-8);c.stroke();c.beginPath();c.moveTo(20,8+i*12);c.lineTo(104,8+i*12);c.stroke()}
    c.fillStyle='#f4f1e8';c.beginPath();c.arc(41,26,4,0,7);c.fill();c.fillStyle='#e8466a';c.beginPath();c.arc(69,50,5,0,7);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.arc(83,50,5,0,7);c.fill();
    c.strokeStyle='#ffe48a';c.lineWidth=2;c.strokeRect(48,32,14,12)},
  create(env){A.tune(RIVALS);const R=RIVALS[0];
    // Online: each player keeps their own fleet secret. A shot is sent as {shot:[x,y]}, the defender answers {res:[x,y,hit,sunkCells,lost]}.
    const net=A.net&&A.net.game==='battleship'?A.net:null,foe=net?net.friendName:'Captain Tusk',foeLook=net?(net.friendLook||R.look):R.look;
    const blank=()=>({b:Array.from({length:N},()=>Array(N).fill(-1)),ships:[],shot:Array.from({length:N},()=>Array(N).fill(0)),remote:true});
    const vh0=env.viewH,C=Math.min(40,Math.floor((vh0*.5-60)/N)),GX=(W-C*N)/2,GY=64,c2=Math.min(22,Math.floor((vh0-(GY+C*N)-90)/N)),MX=(W-c2*N)/2,MY=GY+C*N+48;
    function place(){const b=Array.from({length:N},()=>Array(N).fill(-1)),ships=[];
      for(let s=0;s<SHIPS.length;s++){const L=SHIPS[s];for(let tries=0;tries<500;tries++){const h=Math.random()<.5,x=Math.random()*(h?N-L+1:N)|0,y=Math.random()*(h?N:N-L+1)|0;const cells=[];for(let i=0;i<L;i++)cells.push(h?[x+i,y]:[x,y+i]);
        if(cells.every(([a,b2])=>b[b2][a]<0&&[[-1,0],[1,0],[0,-1],[0,1]].every(([dx,dy])=>{const q=b[b2+dy]?.[a+dx];return q===undefined||q<0}))){cells.forEach(([a,b2])=>b[b2][a]=s);ships.push({cells,h,hits:0,sunk:false});break}}}
      return{b,ships,shot:Array.from({length:N},()=>Array(N).fill(0))}}
    let mine=place(),theirs=net?blank():place(),res=null,turn=net&&net.role==='guest'?'cpu':'me',cur={x:3,y:3},prev={},done=false,anim=null,parts=[],pops=[],shots=0,cpuT=0,firstShot=true,hunt=[],msg=turn==='me'?'Your turn! Pick a square and fire.':foe+' fires first...';
    const left=s=>s.remote?SHIPS.length-s.ships.length:s.ships.filter(x=>!x.sunk).length;
    const aimMsg=()=>net?foe+' is aiming...':'Captain Tusk is aiming...';
    function fire(side,x,y){const S=side==='me'?theirs:mine;if(S.shot[y][x])return false;if(net&&side==='me'){res=null;net.send({g:{shot:[x,y]}})}
      const gx=side==='me'?GX+x*C+C/2:MX+x*c2+c2/2,gy=side==='me'?GY+y*C+C/2:MY+y*c2+c2/2;
      anim={side,x,y,t:0,fx:side==='me'?W/2:W/2,fy:side==='me'?env.viewH-30:20,tx:gx,ty:gy};A.sfx&&A.sfx('jump');return true}
    function land(){const a=anim;anim=null;const S=a.side==='me'?theirs:mine;let hit,sunk=null,lost=false;
      if(net&&a.side==='me'){const r=res;res=null;hit=r[2];sunk=r[3];lost=r[4];if(sunk)S.ships.push({cells:sunk,hits:sunk.length,sunk:true})}
      else{const id=S.b[a.y][a.x];hit=id>=0;if(hit){const sh=S.ships[id];sh.hits++;if(sh.hits>=sh.cells.length){sh.sunk=true;sunk=sh.cells}}
        if(net){lost=!left(mine);net.send({g:{res:[a.x,a.y,hit,sunk,lost]}})}}
      if(a.side==='me')shots++;
      if(!hit){S.shot[a.y][a.x]=1;A.puff(parts,a.tx,a.ty,8,'#bfe9ee',90);pops.push({x:a.tx,y:a.ty-10,t:0,txt:'Splash'});
        turn=a.side==='me'?'cpu':'me';cpuT=R.think;msg=turn==='me'?'Your turn! Pick a square and fire.':aimMsg()}
      else{S.shot[a.y][a.x]=2;A.puff(parts,a.tx,a.ty,14,'#ffc93c',140);A.puff(parts,a.tx,a.ty,8,'#e8466a',100);
        if(sunk){for(const [cx,cy] of sunk)S.shot[cy][cx]=3;pops.push({x:a.tx,y:a.ty-14,t:0,txt:'Sunk!',big:1});if(a.side==='cpu')hunt=hunt.filter(([hx,hy])=>S.shot[hy][hx]!==3)}
        else{pops.push({x:a.tx,y:a.ty-10,t:0,txt:'Hit!'});if(a.side==='cpu')hunt.push([a.x,a.y])}
        cpuT=R.think*.8;msg=a.side==='me'?'Hit! Fire again!':foe+' hit you and fires again...'}
      if(net){if(lost)finish(a.side==='me')}else if(!left(theirs))finish(true);else if(!left(mine))finish(false)}
    function cpuPick(){const S=mine,ok=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&!S.shot[y][x];
      if(Math.random()>R.err){const live=hunt.filter(([x,y])=>S.shot[y][x]===2);
        if(live.length>=2){const [a,b]=live,h=a[1]===b[1];const xs=live.map(p=>p[0]),ys=live.map(p=>p[1]);const c=h?[[Math.min(...xs)-1,a[1]],[Math.max(...xs)+1,a[1]]]:[[a[0],Math.min(...ys)-1],[a[0],Math.max(...ys)+1]];const o=c.filter(([x,y])=>ok(x,y));if(o.length)return o[Math.random()*o.length|0]}
        for(const [x,y] of live){const o=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>ok(a,b));if(o.length)return o[Math.random()*o.length|0]}
        const par=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(ok(x,y)&&(x+y)%2===0)par.push([x,y]);if(par.length)return par[Math.random()*par.length|0]}
      const all=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(ok(x,y))all.push([x,y]);return all[Math.random()*all.length|0]}
    function finish(win,quit){done=true;const sunk=SHIPS.length-left(theirs);
      if(quit){env.finish({place:1,score:sunk,big:'Friend left',title:foe+' left the game',lines:['You win by staying!'],gold:10,noBest:true,delay:600});return}
      env.finish({place:win?1:2,score:sunk,big:win?'Victory!':sunk+(sunk===1?' ship sunk':' ships sunk'),title:win?'You sank '+foe+'\'s fleet!':foe+' wins this time',
        lines:[`Cannonballs fired: ${shots}`,`Your ships left: ${left(mine)} of ${SHIPS.length}`],gold:win?45+Math.max(0,30-shots):8+sunk*4,delay:1400})}
    return{
      get dbg(){return{get mine(){return mine},get theirs(){return theirs},get turn(){return turn},cur,fire:(x,y)=>{cur.x=x;cur.y=y;if(turn==='me'&&!anim&&!done&&fire('me',x,y))firstShot=false},get anim(){return anim},N}},
      update(dt){
        parts=A.stepParts(parts,dt,400);pops=pops.filter(p=>(p.t+=dt)<(p.big?1.3:.8));
        const k=env.keys,jp=env.pressed(),edge=key=>k[key]&&!prev[key],taps=env.taps.splice(0);
        if(done){prev={...k};return}
        if(net){if(net.gone){finish(false,true);return}
          for(let i=0;i<net.q.length;i++){const m=net.q[i];if(m.res){res=m.res;net.q.splice(i--,1)}else if(m.shot&&!anim&&turn==='cpu'){fire('cpu',m.shot[0],m.shot[1]);net.q.splice(i--,1)}}}
        if(anim){anim.t+=dt/.55;if(anim.t>=1&&!(net&&anim.side==='me'&&!res))land();prev={...k};return}
        if(turn==='me'){
          if(edge('left'))cur.x=(cur.x+N-1)%N;if(edge('right'))cur.x=(cur.x+1)%N;if(edge('up'))cur.y=(cur.y+N-1)%N;if(edge('down'))cur.y=(cur.y+1)%N;
          let shoot=jp;for(const t of taps){const x=Math.floor((t.x-GX)/C),y=Math.floor((t.y-GY)/C);if(x>=0&&y>=0&&x<N&&y<N){cur.x=x;cur.y=y;shoot=true}}
          if(edge('pet')){if(firstShot&&!mine.shot.some(r=>r.some(v=>v))){mine=place();pops.push({x:W/2,y:MY-10,t:0,txt:'Ships moved!'})}else pops.push({x:W/2,y:MY-10,t:0,txt:'Too late to shuffle'})}
          if(shoot){if(theirs.shot[cur.y][cur.x])pops.push({x:GX+cur.x*C+C/2,y:GY+cur.y*C,t:0,txt:'Already shot'});else{fire('me',cur.x,cur.y);firstShot=false}}}
        else if(!net){cpuT-=dt;if(cpuT<=0){const [x,y]=cpuPick();fire('cpu',x,y)}}
        prev={...k};
      },
      hud(){return[['ships',left(mine)+' v '+left(theirs)],['shots',String(shots)]]},
      draw(ctx,vh){
        const tt=performance.now()/1000;A.bgFill(ctx,'#2a6f8f',W,vh);
        ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';ctx.fillStyle='#fff3e6';ctx.fillText(foe+"'s sea",W/2,GY-26);
        ctx.font='800 12px Nunito,sans-serif';ctx.fillStyle=turn==='me'?'#ffe48a':'#ff8fb1';ctx.fillText(msg,W/2,GY-8);
        const grid=(S,x0,y0,c,show,isEnemy)=>{ctx.fillStyle='#0e2f3a55';ctx.beginPath();ctx.roundRect(x0-4,y0-4,c*N+8,c*N+8,8);ctx.fill();
          for(let y=0;y<N;y++)for(let x=0;x<N;x++){const px=x0+x*c,py=y0+y*c,s=S.shot[y][x];ctx.fillStyle=(x+y)%2?'#2a8a96':'#2f93a0';ctx.fillRect(px+1,py+1,c-2,c-2);
            if(s===0&&isEnemy){ctx.strokeStyle='#bfe9ee22';ctx.beginPath();ctx.moveTo(px+4,py+c/2+Math.sin(tt*2+x+y)*2);ctx.lineTo(px+c-4,py+c/2+Math.sin(tt*2+x+y+1)*2);ctx.stroke()}}
          for(const sh of S.ships){if(!show&&!sh.sunk)continue;const xs=sh.cells.map(p=>p[0]),ys=sh.cells.map(p=>p[1]),x1=x0+Math.min(...xs)*c,y1=y0+Math.min(...ys)*c,w=(Math.max(...xs)-Math.min(...xs)+1)*c,h=(Math.max(...ys)-Math.min(...ys)+1)*c;
            ctx.fillStyle=sh.sunk?'#5a3f28aa':'#8a6247';ctx.beginPath();ctx.roundRect(x1+c*.14,y1+c*.14,w-c*.28,h-c*.28,c*.36);ctx.fill();ctx.fillStyle=sh.sunk?'#3a2a1e':'#6b4a36';ctx.beginPath();ctx.roundRect(x1+c*.28,y1+c*.28,w-c*.56,h-c*.56,c*.2);ctx.fill();
            if(!sh.sunk&&c>=20){const mx=x1+w/2,my=y1+h/2;ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.moveTo(mx,my-c*.3);ctx.lineTo(mx+c*.25,my+c*.1);ctx.lineTo(mx,my+c*.1);ctx.fill()}}
          for(let y=0;y<N;y++)for(let x=0;x<N;x++){const s=S.shot[y][x],px=x0+x*c+c/2,py=y0+y*c+c/2;if(!s)continue;
            if(s===1){ctx.fillStyle='#f4f1e8cc';ctx.beginPath();ctx.arc(px,py,c*.14,0,7);ctx.fill();ctx.strokeStyle='#f4f1e866';ctx.lineWidth=1;ctx.beginPath();ctx.arc(px,py,c*.26,0,7);ctx.stroke()}
            else{ctx.fillStyle=s===3?'#a8432f':'#e8466a';ctx.beginPath();ctx.arc(px,py,c*.22,0,7);ctx.fill();if(s===2){ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(px,py-c*.05,c*.12+Math.sin(tt*10+x)*c*.03,0,7);ctx.fill()}
              ctx.strokeStyle='#14303a';ctx.lineWidth=Math.max(1.5,c*.06);ctx.beginPath();ctx.moveTo(px-c*.14,py-c*.14);ctx.lineTo(px+c*.14,py+c*.14);ctx.moveTo(px+c*.14,py-c*.14);ctx.lineTo(px-c*.14,py+c*.14);ctx.stroke()}}};
        grid(theirs,GX,GY,C,done,true);
        if(turn==='me'&&!done){const pulse=.5+.5*Math.sin(tt*6);ctx.strokeStyle=`rgba(255,228,138,${.6+.4*pulse})`;ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(GX+cur.x*C+1,GY+cur.y*C+1,C-2,C-2,6);ctx.stroke();
          const cx=GX+cur.x*C+C/2,cy=GY+cur.y*C+C/2;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy,C*.3,0,7);ctx.moveTo(cx-C*.4,cy);ctx.lineTo(cx+C*.4,cy);ctx.moveTo(cx,cy-C*.4);ctx.lineTo(cx,cy+C*.4);ctx.stroke()}
        ctx.font='400 15px "Lilita One",sans-serif';ctx.fillStyle='#fff3e6';ctx.fillText('Your fleet',W/2,MY-12);
        grid(mine,MX,MY,c2,true,false);
        ctx.save();ctx.translate(30,MY+c2*N-4);A.drawAvatar(ctx,env.look,1,0,false);ctx.restore();ctx.save();ctx.translate(W-30,MY+c2*N-4);A.drawAvatar(ctx,foeLook,-1,0,false);ctx.restore();
        if(anim){const t=Math.min(1,anim.t),x=anim.fx+(anim.tx-anim.fx)*t,y=anim.fy+(anim.ty-anim.fy)*t-Math.sin(t*Math.PI)*80;ctx.fillStyle='#14303a';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();ctx.fillStyle='#ffffff55';ctx.beginPath();ctx.arc(x-1.5,y-1.5,1.6,0,7);ctx.fill()}
        A.drawParts(ctx,parts);
        for(const p of pops){ctx.globalAlpha=1-p.t/(p.big?1.3:.8);ctx.font=p.big?'400 30px "Lilita One",sans-serif':'400 16px "Lilita One",sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,p.x,p.y-p.t*24);ctx.fillStyle=p.big?'#ff8fb1':'#ffe48a';ctx.fillText(p.txt,p.x,p.y-p.t*24)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
