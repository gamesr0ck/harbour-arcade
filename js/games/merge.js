// Shell Merge: slide every tile on a 4x4 tide pool. Two matching sea creatures that bump together join into a bigger one.
(()=>{
const A=Arcade,W=A.W,N=4;
const NAMES=['','Sand','Pebble','Shell','Snail','Crab','Starfish','Puffer','Turtle','Octopus','Shark','Whale','Kraken','Sea king','Legend'];
const COLS=['#e9dcc0','#f4e7c6','#c9c2b0','#f2c49a','#e8a86a','#e8602c','#f2a541','#ffc93c','#7b9e62','#c46a8a','#5b7fd1','#2a7f8f','#7d4fb0','#14303a','#0e2f3a'];
function tile(c,x,y,s,lv,scale){if(!lv)return;const k=scale||1;c.save();c.translate(x+s/2,y+s/2);c.scale(k,k);
  c.fillStyle=COLS[Math.min(lv,COLS.length-1)];c.beginPath();c.roundRect(-s/2+3,-s/2+3,s-6,s-6,10);c.fill();
  c.fillStyle=lv>=9?'#fff':'#0e2f3a';c.textAlign='center';c.font=`400 ${Math.round(s*(2**lv>=1000?.24:.32))}px "Lilita One",sans-serif`;c.fillText(String(2**lv),0,s*.08);
  c.font=`800 ${Math.round(s*.14)}px Nunito,sans-serif`;c.fillText(NAMES[Math.min(lv,NAMES.length-1)],0,s*.32);c.restore()}
A.register({
  id:'merge',name:'Shell Merge',tag:'Slide the tide pool and join matching sea creatures into bigger ones. Can you grow a Kraken?',
  blurb:'Every swipe slides all the tiles in the tide pool as far as they go. Two of the same creature that bump together join into the next one up: sand makes pebbles, pebbles make shells, shells make snails, all the way up to the Kraken. A new tile appears after every move. The game ends when nothing can move.',
  how:['Slide everything with the arrow keys, WASD or the buttons','Two matching tiles that bump together join up','Bigger joins score more points','Keep your biggest tile in a corner'],
  pad:['left','up','down','right'],topdown:true,fmt:s=>s+' pts',
  thumb(c,w,h){c.fillStyle='#2a8a96';c.fillRect(0,0,w,h);const s=Math.min(w,h)/4.4,x0=(w-s*4)/2,y0=(h-s*4)/2;const L=[1,0,2,3,0,5,4,0,0,3,7,6,0,0,2,9];
    for(let i=0;i<16;i++){c.fillStyle='#ffffff22';c.fillRect(x0+(i%4)*s+1,y0+(i/4|0)*s+1,s-2,s-2);if(L[i]){c.fillStyle=COLS[L[i]];c.fillRect(x0+(i%4)*s+2,y0+(i/4|0)*s+2,s-4,s-4)}}},
  create(env){
    const g=new Array(N*N).fill(0),pop=new Array(N*N).fill(0);let score=0,best=1,moves=0,done=false,prev={},pops=[];
    function add(){const e=[];g.forEach((v,i)=>{if(!v)e.push(i)});if(!e.length)return;const i=e[Math.random()*e.length|0];g[i]=Math.random()<.9?1:2;pop[i]=.2}
    add();add();
    function canMove(){for(let i=0;i<N*N;i++){if(!g[i])return true;const r=i/N|0,c=i%N;if(c<N-1&&g[i]===g[i+1])return true;if(r<N-1&&g[i]===g[i+N])return true}return false}
    // dir: 0 left, 1 right, 2 up, 3 down
    function move(dir){let moved=false,gain=0;
      for(let r=0;r<N;r++){const ids=[];for(let c=0;c<N;c++){const k=dir===1||dir===3?N-1-c:c;ids.push(dir<2?r*N+k:k*N+r)}
        const vals=ids.map(i=>g[i]).filter(Boolean),out=[],merged=[];
        for(let k=0;k<vals.length;k++){if(k+1<vals.length&&vals[k]===vals[k+1]){const v=vals[k]+1;out.push(v);merged.push(out.length-1);gain+=2**v;best=Math.max(best,v);k++}else out.push(vals[k])}
        while(out.length<N)out.push(0);
        ids.forEach((i,k)=>{if(g[i]!==out[k])moved=true;g[i]=out[k]});for(const k of merged)pop[ids[k]]=.3}
      if(!moved)return;moves++;score+=gain;if(gain){A.sfx&&A.sfx(gain>=256?'coin':'click');pops.push({t:0,txt:'+'+gain})}add();if(!canMove())end()}
    function end(){done=true;env.finish({score,big:score+' pts',title:best>=12?'You grew a Kraken!':best>=10?'Shark tank!':'No more moves',lines:[`Biggest creature: ${NAMES[Math.min(best,NAMES.length-1)]} (${2**best})`,`${moves} moves`],gold:Math.min(150,Math.round(score/60)),delay:900})}
    return{
      get dbg(){return{g,move,get score(){return score}}},
      update(dt){for(let i=0;i<pop.length;i++)pop[i]=Math.max(0,pop[i]-dt);pops=pops.filter(p=>(p.t+=dt)<.9);env.pressed();
        if(done)return;const k=env.keys;
        for(const [key,dir] of[['left',0],['right',1],['up',2],['down',3]]){if(k[key]&&!prev[key])move(dir);prev[key]=k[key]}},
      hud(){return[['score',String(score)],['biggest',NAMES[Math.min(best,NAMES.length-1)].toLowerCase()]]},
      draw(ctx,vh){
        const gr=ctx.createLinearGradient(0,0,0,vh);gr.addColorStop(0,'#2a8a96');gr.addColorStop(1,'#14505c');ctx.fillStyle=gr;ctx.fillRect(0,0,W,vh);
        const s=Math.min((W-28)/N,(vh-120)/N),x0=(W-s*N)/2,y0=Math.max(70,(vh-s*N)/2);
        ctx.fillStyle='#e9cf98';ctx.beginPath();ctx.roundRect(x0-8,y0-8,s*N+16,s*N+16,16);ctx.fill();ctx.fillStyle='#1f6f80';ctx.beginPath();ctx.roundRect(x0,y0,s*N,s*N,10);ctx.fill();
        for(let i=0;i<N*N;i++){const x=x0+(i%N)*s,y=y0+(i/N|0)*s;ctx.fillStyle='#ffffff14';ctx.beginPath();ctx.roundRect(x+3,y+3,s-6,s-6,10);ctx.fill();tile(ctx,x,y,s,g[i],1+pop[i]*.5)}
        ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=1-p.t/.9;ctx.font='400 26px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,y0-18-p.t*30);ctx.fillStyle='#ffe48a';ctx.fillText(p.txt,W/2,y0-18-p.t*30)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
