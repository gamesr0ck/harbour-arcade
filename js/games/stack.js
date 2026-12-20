// Snack Stack: a sandwich layer slides back and forth. Press to drop it on the stack. Whatever hangs over the edge falls off.
(()=>{
const A=Arcade,W=A.W,LH=18;
const FOODS=[['Bread','#e8b86a','#c8904a'],['Lettuce','#7bc65a','#4f9a3a'],['Tomato','#e8463a','#b82a22'],['Cheese','#ffd34a','#e0a82a'],['Ham','#f29aa8','#c86a7a'],['Egg','#fff6dc','#ffc93c'],['Pickle','#6a9a3a','#4a7a2a'],['Fish','#9ac8e8','#5a8ab8']];
A.register({
  id:'stack',name:'Snack Stack',tag:'Build the tallest sandwich in the harbour!',
  blurb:'A sandwich layer slides back and forth. Press to drop it. Any part hanging over the edge falls off, so the next layer gets smaller. Land it perfectly to grow it back a little. How tall can you stack it?',
  how:['Press Space, Jump or tap Drop to drop the layer','Line it up with the layer below','A perfect drop grows the layer back a bit','Every 10 layers it gets faster'],
  pad:['jump'],jumpLabel:'Drop',fmt:s=>s+(s===1?' layer':' layers'),
  opts:[{key:'stackMode',label:'Mode',items:['Classic','Wobbly (the stack sways)','Tiny plate (start smaller)']}],
  thumb(c,w,h){c.fillStyle='#ffe9c0';c.fillRect(0,0,w,h);c.fillStyle='#c9a77a';c.fillRect(0,h-10,w,10);for(let i=0;i<6;i++){const f=FOODS[i%FOODS.length],ww=56-i*3;c.fillStyle=f[1];c.beginPath();c.roundRect(w/2-ww/2+(i%2?3:-2),h-18-i*9,ww,8,4);c.fill()}},
  create(env){
    const mode=A.opt('stackMode'),wob=mode===1;
    const base=mode===2?110:170;
    let layers=[{x:W/2-base/2,w:base,f:0}],cur=null,fall=[],parts=[],pops=[],done=false,pre=.8,perfect=0,score=0,cam=0,t=0,best=0;
    const deck=()=>env.viewH-60;
    function spawn(){const top=layers[layers.length-1],sp=110+Math.floor(score/10)*30+score*2;cur={x:Math.random()<.5?-top.w:W,w:top.w,f:(layers.length)%FOODS.length,dir:1,sp};if(cur.x>0)cur.dir=-1}
    spawn();
    function drop(){const top=layers[layers.length-1];const l=Math.max(cur.x,top.x),r=Math.min(cur.x+cur.w,top.x+top.w);
      if(r-l<=2){fall.push({x:cur.x,w:cur.w,y:0,vy:0,f:cur.f,lay:layers.length});cur=null;end();return}
      if(cur.x<l)fall.push({x:cur.x,w:l-cur.x,y:0,vy:0,f:cur.f,lay:layers.length});
      if(cur.x+cur.w>r)fall.push({x:r,w:cur.x+cur.w-r,y:0,vy:0,f:cur.f,lay:layers.length});
      let nx=l,nw=r-l;const exact=Math.abs(cur.x-top.x)<4;
      if(exact){perfect++;nx=top.x;nw=Math.min(base,top.w+(perfect>=3?8:3));nx=top.x-(nw-top.w)/2;A.sfx('coin');pops.push({x:W/2,y:0,t:0,txt:perfect>=3?'PERFECT x'+perfect+'!':'Perfect!'})}else{perfect=0;A.sfx('click')}
      layers.push({x:nx,w:nw,f:cur.f});score++;A.puff(parts,nx+nw/2,deck()-layers.length*LH+cam,6,FOODS[cur.f][1],80);
      if(score%10===0)pops.push({x:W/2,y:0,t:0,txt:'Faster!'});spawn()}
    function end(){done=true;A.sfx('lose');env.finish({score,big:score+(score===1?' layer':' layers'),title:score>=30?'Mega sandwich!':score>=15?'Tasty tower!':'Snack time!',lines:[score>=20?'The seagulls are jealous.':'Try lining up the edges for perfect drops.'],gold:Math.round(score*1.2)+5,delay:1200})}
    return{
      get dbg(){return{get cur(){return cur},layers,get score(){return score},drop}},
      update(dt){t+=dt;parts=A.stepParts(parts,dt,500);pops=pops.filter(p=>(p.t+=dt)<1);
        for(const f of fall){f.vy+=900*dt;f.y+=f.vy*dt}fall=fall.filter(f=>f.y<900);
        const want=Math.max(0,layers.length*LH-(deck()-200));cam+=(want-cam)*Math.min(1,4*dt);
        if(pre>0){pre-=dt;env.pressed();return}
        if(done){env.pressed();return}
        cur.x+=cur.dir*cur.sp*dt;if(cur.x<-cur.w*.6&&cur.dir<0)cur.dir=1;if(cur.x>W-cur.w*.4&&cur.dir>0)cur.dir=-1;
        if(env.pressed())drop()},
      hud(){return[['layers',String(score)],['perfect',perfect?'x'+perfect:'-']]},
      draw(ctx,vh){
        const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#ffd9a0');g.addColorStop(1,'#ffeed4');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        ctx.fillStyle='#ffffff55';for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse((i*110+t*10)%(W+120)-60,50+i*40,46,12,0,0,7);ctx.fill()}
        const Y=i=>deck()-i*LH+cam,sway=i=>wob?Math.sin(t*2+i*.3)*Math.min(14,i*.5):0;
        ctx.fillStyle='#c9a77a';ctx.fillRect(0,deck()+LH+cam,W,vh);ctx.fillStyle='#f4f1e8';ctx.beginPath();ctx.ellipse(W/2,deck()+LH+cam+2,base/2+30,9,0,0,7);ctx.fill();
        const lay=(x,w,y,f)=>{const F=FOODS[f];ctx.fillStyle=F[2];ctx.beginPath();ctx.roundRect(x,y+3,w,LH-3,8);ctx.fill();ctx.fillStyle=F[1];ctx.beginPath();ctx.roundRect(x,y,w,LH-5,8);ctx.fill();ctx.fillStyle='#ffffff44';ctx.fillRect(x+6,y+3,Math.max(0,w-12),2);
          if(F[0]==='Bread'){ctx.fillStyle='#fff3c0';for(let s=x+10;s<x+w-6;s+=14){ctx.beginPath();ctx.ellipse(s,y+7,2,1.2,0,0,7);ctx.fill()}}
          if(F[0]==='Lettuce'){ctx.fillStyle=F[1];for(let s=x;s<x+w;s+=10){ctx.beginPath();ctx.arc(s+5,y+LH-3,4,0,Math.PI);ctx.fill()}}};
        layers.forEach((l,i)=>{if(Y(i)<-40||Y(i)>vh+20)return;lay(l.x+sway(i),l.w,Y(i),l.f)});
        if(cur&&!done)lay(cur.x+sway(layers.length),cur.w,Y(layers.length),cur.f);
        for(const f of fall)lay(f.x,f.w,Y(f.lay)+f.y,f.f);
        A.drawParts(ctx,parts);
        ctx.textAlign='center';ctx.font='400 22px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t;ctx.fillStyle='#e8602c';ctx.fillText(p.txt,W/2,110-p.t*30)}ctx.globalAlpha=1;
        ctx.font='400 40px "Lilita One",sans-serif';ctx.fillStyle='#0e2f3a55';ctx.fillText(score,W/2,70)}
    }}
});
})();
