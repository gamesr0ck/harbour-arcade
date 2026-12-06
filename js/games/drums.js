// Dock Drums: a rhythm game. Notes fall down three lanes; hit them as they cross the line.
(()=>{
const A=Arcade,W=A.W,LEN=45,BPM=112,LANE=['left','jump','right'],COL=['#e8602c','#ffc93c','#2a9d8f'],LX=[W/2-90,W/2,W/2+90];
A.register({
  id:'drums',name:'Dock Drums',tag:'Bang the harbour drums in time as notes fall down three lanes.',
  blurb:'A 45-second sea shanty. Notes fall down three drums. Hit each one as it crosses the line: Perfect scores 300, Good 100. Keep a combo going to multiply your points.',
  how:['Left drum: Left arrow or A','Middle drum: Space, W or Up','Right drum: Right arrow or D','Tap a drum on screen too','Combo 10+ doubles points, 25+ triples them'],
  pad:['left','jump','right'],jumpLabel:'Drum',grid:true,fmt:s=>s+' pts',
  thumb(c,w,h){c.fillStyle='#2b2a5c';c.fillRect(0,0,w,h);[30,60,90].forEach((x,i)=>{c.fillStyle=['#e8602c','#ffc93c','#2a9d8f'][i];c.beginPath();c.ellipse(x,h-14,12,6,0,0,7);c.fill();
    for(let j=0;j<2;j++){c.beginPath();c.arc(x,12+((i*17+j*31)%46),5,0,7);c.fill()}});c.strokeStyle='#fff8';c.beginPath();c.moveTo(10,h-14);c.lineTo(w-10,h-14);c.stroke()},
  create(env){
    const st=env.stats,beat=60/BPM,FALL=1.5*Math.sqrt(st.speed);
    // build the chart: a simple pattern generator on eighth notes
    const notes=[];let tt=2;while(tt<LEN-1){const bar=Math.floor((tt-2)/(beat*4)),dense=bar>8?.62:bar>4?.5:.38;
      if(Math.random()<dense){const l=Math.floor(Math.random()*3);notes.push({t:tt,l,hit:0});if(bar>10&&Math.random()<.15)notes.push({t:tt,l:(l+1+Math.floor(Math.random()*2))%3,hit:0})}
      tt+=beat/2}
    let t=0,score=0,combo=0,maxCombo=0,perfect=0,good=0,miss=0,done=false,parts=[],pops=[],flash=[0,0,0],prev={left:false,right:false};
    const total=notes.length;
    function hitLane(l){flash[l]=.15;let best=null,bd=1;for(const n of notes)if(!n.hit&&n.l===l){const d=Math.abs(n.t-t);if(d<bd){bd=d;best=n}}
      if(best&&bd<.14){const pf=bd<.06;best.hit=pf?2:1;combo++;maxCombo=Math.max(maxCombo,combo);const mult=combo>=25?3:combo>=10?2:1;score+=(pf?300:100)*mult;pf?perfect++:good++;
        pops.push({x:LX[l],y:line()-40,t:0,txt:pf?'Perfect':'Good',c:pf?'#ffe48a':'#bfe9ee'});A.puff(parts,LX[l],line(),pf?12:7,COL[l],140)}
      else if(combo>0){combo=0}}
    const line=()=>env.viewH-90;
    function end(){done=true;const acc=total?Math.round((perfect+good*.6)/total*100):0;
      env.finish({score,big:score+' pts',title:miss===0?'Full combo!':acc>=80?'Shanty star!':'Song over',lines:[`${perfect} perfect, ${good} good, ${miss} missed`,`Best combo ${maxCombo}`],gold:Math.round(score/600),delay:400})}
    return{
      get dbg(){return{t,notes,score,combo}},
      auto(){for(const n of notes)if(!n.hit&&Math.abs(n.t-t)<.02)hitLane(n.l)},
      update(dt){
        parts=A.stepParts(parts,dt,200);pops=pops.filter(p=>(p.t+=dt)<.6);for(let i=0;i<3;i++)flash[i]=Math.max(0,flash[i]-dt);
        if(done){env.pressed();return}
        t+=dt;const k=env.keys;
        if(k.left&&!prev.left)hitLane(0);if(k.right&&!prev.right)hitLane(2);if(env.pressed())hitLane(1);prev.left=k.left;prev.right=k.right;
        for(const tp of env.taps.splice(0)){const l=tp.x<W/2-45?0:tp.x>W/2+45?2:1;hitLane(l)}
        for(const n of notes)if(!n.hit&&t-n.t>.14){n.hit=-1;miss++;combo=0;pops.push({x:LX[n.l],y:line()-40,t:0,txt:'Miss',c:'#f08a8a'})}
        if(t>=LEN)end();
      },
      hud(){return[['score',String(score)],['combo',combo>=10?combo+' ×'+(combo>=25?3:2):String(combo)],['time',String(Math.max(0,Math.ceil(LEN-t)))]]},
      draw(ctx,vh){
        const L=line(),g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#1d1b45');g.addColorStop(1,'#3a2a5c');ctx.fillStyle=g;ctx.fillRect(0,0,W,vh);
        const pulse=1-((t%beat)/beat);
        for(let i=0;i<3;i++){ctx.fillStyle=flash[i]>0?COL[i]+'40':'#ffffff0d';ctx.fillRect(LX[i]-36,0,72,vh)}
        ctx.strokeStyle='#ffffff'+(pulse>.8?'cc':'66');ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(10,L);ctx.lineTo(W-10,L);ctx.stroke();
        for(let i=0;i<3;i++){ctx.fillStyle='#6b4a36';ctx.fillRect(LX[i]-26,L+6,52,28);ctx.fillStyle=COL[i];ctx.beginPath();ctx.ellipse(LX[i],L+6,26+(flash[i]>0?3:0),9,0,0,7);ctx.fill();ctx.strokeStyle='#00000040';ctx.lineWidth=2;ctx.stroke()}
        for(const n of notes){if(n.hit>0)continue;const y=L-(n.t-t)/FALL*L;if(y<-20||y>vh)continue;ctx.globalAlpha=n.hit<0?.3:1;
          ctx.fillStyle=COL[n.l];ctx.beginPath();ctx.arc(LX[n.l],y,15,0,7);ctx.fill();ctx.fillStyle='#ffffff90';ctx.beginPath();ctx.arc(LX[n.l]-4,y-4,5,0,7);ctx.fill()}ctx.globalAlpha=1;
        ctx.save();ctx.translate(W/2,vh-4);A.drawAvatar(ctx,env.look,1,pulse>.85?-.08:0,false);ctx.restore();
        A.drawParts(ctx,parts);ctx.textAlign='center';ctx.font='400 18px "Lilita One",sans-serif';for(const p of pops){ctx.globalAlpha=1-p.t/.6;ctx.fillStyle=p.c;ctx.fillText(p.txt,p.x,p.y-p.t*30)}ctx.globalAlpha=1;
        if(combo>=10){ctx.font='400 22px "Lilita One",sans-serif';ctx.fillStyle='#ffe48a';ctx.fillText(combo+' combo!',W/2,60)}
        if(t<2){ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#fff';ctx.fillText('Hit each note as it crosses the line',W/2,110)}
      }
    };
  }
});
})();
