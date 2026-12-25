// Beach Football: American football on the sand, 3 vs 3. On your drives you carry the ball past Pip, Marlo and Juno
// (your two teammates block). On their drives you tackle their runner. 4 tries to reach the end zone. 3 drives each.
(()=>{
const A=Arcade,W=A.W,YD=12,FIELD=50*YD,EZ=8*YD,DRIVES=3,TOUCH=14;
const RIVALS=[{name:'Pip',look:{body:'#e8602c',hat:'beanie'},pace:.94},{name:'Marlo',look:{body:'#5b7fd1',hat:'cap'},pace:1},{name:'Juno',look:{body:'#7b9e62',hat:'antenna'},pace:1.06}];
const MATES=[{name:'Kai',look:{body:'#2a7f8f',hat:'cap'}},{name:'Bo',look:{body:'#c46a8a',hat:'beanie'}}];
const ORD=['1st','2nd','3rd','4th'];
A.register({
  id:'football',name:'Beach Football',tag:'American football on the sand, 3 vs 3. Run it in for a touchdown, then tackle their runner!',
  blurb:'Your team (you, Kai and Bo) plays Pip, Marlo and Juno. On your drives you carry the ball: dodge the tacklers and use Spin to slip past them while Kai and Bo block. You get 4 tries to reach the end zone for a touchdown (7 points). On their drives you are a tackler: catch their runner before they score, and Dive to grab them from further away. 3 drives each, most points wins.',
  how:['Move with the arrow keys or WASD','With the ball: Spin (Space or M) slips past a tackle','On defence: Dive (Space or M) to tackle from further away','4 tries to reach the end zone. A touchdown is 7 points'],
  pad:['left','up','down','right','jump'],jumpLabel:'Spin / Dive',topdown:true,powers:true,twoP:true,online:'mirror',fmt:s=>s+' pts',
  thumb(c,w,h){c.fillStyle='#ecd59c';c.fillRect(0,0,w,h);c.fillStyle='#e8602c66';c.fillRect(0,0,w,14);c.strokeStyle='#fff';c.lineWidth=1.5;for(let y=14;y<h;y+=16){c.beginPath();c.moveTo(6,y);c.lineTo(w-6,y);c.stroke()}
    c.save();c.translate(w*.45,h*.8);c.scale(.75,.75);A.drawAvatar(c,A.S.look,1,0,false);c.restore();c.fillStyle='#8a4a2a';c.beginPath();c.ellipse(w*.45+10,h*.8-14,6,3.5,.5,0,7);c.fill();
    c.save();c.translate(w*.62,h*.45);c.scale(.7,.7);A.drawAvatar(c,RIVALS[1].look,-1,0,false);c.restore()},
  create(env){A.tune(RIVALS);
    const st=env.stats,vh=env.viewH,HX=W/2-14;
    const mk=(name,look,team)=>({name,look,team,x:0,y:0,face:1,eng:0,spin:0,cd:0,dive:0});
    const two=env.two,guest=()=>A.net&&A.net.game==='football'&&A.net.role==='guest';
    // 2 players: Player 2 joins your team in Kai's place (blocks when you run, tackles on defence)
    const me=mk(two?'Player 1':'You',env.look,0);me.isMe=true;const t1=two?mk('Player 2',A.P2LOOK,0):mk(MATES[0].name,MATES[0].look,0),t2=mk(MATES[1].name,MATES[1].look,0);
    if(two){t1.isP2=true;t1.frozen=0}const p2=two?t1:null,mine=p=>guest()?p===p2:p===me;
    const rv=RIVALS.map(r=>{const b=mk(r.name,r.look,1);b.ai=r;return b});const all=[me,t1,t2,...rv];
    let score=[0,0],drive=0,off=0,los=10*YD,down=1,state='pre',timer=1.6,carrier=me,camY=0,parts=[],pops=[],done=false,tds=0,tackles=0;
    const PW=A.makePowers(env,{me,rivals:rv,pos:e=>({x:sx(e.x),y:sy(e.y)})});
    const sx=x=>W/2+x,sy=y=>vh*.62-(y-camY);
    const say=txt=>pops.push({t:0,txt});
    function setup(){// line up for the next play
      const d=off===0?1:-1;// direction the offence runs (in y)
      if(off===0){carrier=me;me.x=0;me.y=los-4*YD;t1.x=-60;t1.y=los-YD;t2.x=60;t2.y=los-YD;rv[0].x=0;rv[0].y=los+9*YD;rv[1].x=-55;rv[1].y=los+2*YD;rv[2].x=55;rv[2].y=los+2*YD}
      else{carrier=rv[(drive+down)%3];const bl=rv.filter(r=>r!==carrier);carrier.x=0;carrier.y=los+4*YD;bl[0].x=-60;bl[0].y=los+YD;bl[1].x=60;bl[1].y=los+YD;me.x=0;me.y=los-6*YD;t1.x=-55;t1.y=los-2*YD;t2.x=55;t2.y=los-2*YD}
      for(const p of all){p.eng=0;p.spin=0;p.dive=0;p.face=1;p.px=p.py=undefined}state='pre';timer=1.1;say((off===0?'Your ball: ':'Their ball: ')+ORD[down-1]+' down')}
    function startDrive(){off=drive%2;los=off===0?10*YD:FIELD-10*YD;down=1;setup()}
    function endPlay(y,why){state='dead';timer=1.2;
      const gained=off===0?y>=FIELD:y<=0;
      if(gained){score[off]+=7;if(off===0)tds++;say(off===0?'TOUCHDOWN! +7':'They score! +7');A.sfx&&A.sfx(off===0?'win':'lose');nextDrive();return}
      los=A.clamp(y,YD,FIELD-YD);down++;if(down>4){say(off===0?'Turnover!':'Stopped them! Turnover');A.sfx&&A.sfx(off===1?'coin':'hit');nextDrive();return}
      say(why);A.sfx&&A.sfx('hit');state='dead';timer=1.1;after=setup}
    let after=null;
    function nextDrive(){drive++;after=drive>=DRIVES*2?end:startDrive}
    function end(){done=true;state='over';const place=score[0]>score[1]?1:2,tie=score[0]===score[1];
      if(two){env.finish({place:0,score:0,big:score[0]+' : '+score[1],title:place===1?'Your team wins!':tie?'Tie game':'Your team lost',lines:[`Touchdowns: ${tds}`,`Tackles: ${tackles}`],gold:0,delay:1200});return}
      env.finish({place,score:score[0],big:score[0]+' : '+score[1],title:place===1?'Champions of the beach!':tie?'Tie game':'Beaten this time',lines:[`Touchdowns: ${tds}`,`Tackles: ${tackles}`],gold:tds*15+(place===1?45:tie?15:5),delay:1200})}
    startDrive();
    const move=(p,dx,dy,sp,dt)=>{const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}p.x+=dx*sp*dt;p.y+=dy*sp*dt;if(Math.abs(dx)>.15)p.face=Math.sign(dx)};
    const toward=(p,tx,ty,sp,dt)=>{const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d>3)move(p,dx/d,dy/d,sp,dt)};
    return{
      get dbg(){return{me,rv,t1,t2,get carrier(){return carrier},get score(){return score},get state(){return state},get drive(){return drive},get off(){return off}}},
      update(dt){parts=A.stepParts(parts,dt);pops=pops.filter(p=>(p.t+=dt)<1.4);
        camY+=(carrier.y+(off===0?3:-3)*YD-camY)*Math.min(1,dt*5);
        if(done){env.pressed();return}
        if(state!=='live'){env.pressed();timer-=dt;if(timer<=0){if(state==='pre'){state='live';say('Hike!');A.sfx&&A.sfx('go')}else if(after){const f=after;after=null;f()}}return}
        PW.update(dt,true);
        const k=env.keys,jp=env.pressed(),d=off===0?1:-1;
        for(const p of all){p.vx=(p.x-(p.px??p.x))/dt;p.vy=(p.y-(p.py??p.y))/dt;p.px=p.x;p.py=p.y;p.eng=Math.max(0,p.eng-dt);p.spin=Math.max(0,p.spin-dt);p.cd-=dt;p.dive=Math.max(0,p.dive-dt)}
        // you
        {const f=PW.factor(me),ix=(k.right?1:0)-(k.left?1:0),iy=(k.up?1:0)-(k.down?1:0);
          if(jp&&me.cd<=0&&me.frozen<=0){if(carrier===me){me.spin=.5;me.cd=1.8;say('Spin!');A.sfx&&A.sfx('jump')}else{me.dive=.3;me.cd=1.4;A.sfx&&A.sfx('jump')}}
          move(me,ix,iy,(me.dive>0?330:160)*(two?1:st.speed)*f,dt)}
        if(two){const k2=env.keys2||{},f=PW.factor(p2),ix=(k2.right?1:0)-(k2.left?1:0),iy=(k2.up?1:0)-(k2.down?1:0);
          if(env.pressed2()&&p2.cd<=0&&p2.frozen<=0){p2.dive=.3;p2.cd=1.4;A.sfx&&A.sfx('jump')}
          if(p2.eng<=0)move(p2,ix,iy,(p2.dive>0?330:160)*f,dt)}
        for(const p of all){if(p===me||p===p2||p.frozen>0||p.eng>0)continue;const f=PW.factor(p),pace=p.ai?p.ai.pace:.82,sp=150*pace*Math.abs(f);
          const onOff=p.team===off;
          if(p===carrier){// CPU runner: head for the end zone, steer away from tacklers
            let dx=0,dy=d;for(const q of all)if(q.team!==off){const ex=p.x-q.x,ey=p.y-q.y,dd=Math.hypot(ex,ey);if(dd<90&&(ey*d<20)){dx+=ex/dd*(90-dd)/40;dy+=ey/dd*(90-dd)/90}}
            dx+=-p.x/HX*.4;move(p,dx,dy,sp*1.08,dt);
            const near=all.some(q=>q.team!==off&&Math.hypot(q.x-p.x,q.y-p.y)<30);if(near&&p.cd<=0&&Math.random()<dt*4.5*pace){p.spin=.45;p.cd=2}}
          else if(onOff){// blockers: get between the runner and the nearest tackler
            let tgt=null,bd=1e9;for(const q of all)if(q.team!==off){const dd=Math.hypot(q.x-carrier.x,q.y-carrier.y);if(dd<bd&&(q.y-carrier.y)*d>-YD){bd=dd;tgt=q}}
            if(tgt)toward(p,(tgt.x+carrier.x)/2*.3+tgt.x*.7,tgt.y-d*8,sp*.95,dt);else move(p,0,d,sp,dt)}
          else{// tacklers: chase the runner with a little lead
            const dd=Math.hypot(carrier.x-p.x,carrier.y-p.y),lead=Math.min(.7,dd/260);toward(p,carrier.x+(carrier.vx||0)*lead,carrier.y+(carrier.vy||0)*lead,p.team===0?sp*.82:sp*1.06,dt)}}
        // blocks: a blocker touching a tackler holds them up
        for(const b of all)if(b.team===off&&b!==carrier)for(const q of all)if(q.team!==off&&q.eng<=0&&Math.hypot(b.x-q.x,b.y-q.y)<16){q.eng=q===me?.5:.55;b.eng=.3;q.y+=d*6;A.puff(parts,sx(q.x),sy(q.y)-10,4,'#fff',60)}
        // push people apart
        for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j],dx=b.x-a.x,dy=b.y-a.y,dd=Math.hypot(dx,dy);if(dd<12&&dd>0){const o=(12-dd)/2;a.x-=dx/dd*o;a.y-=dy/dd*o;b.x+=dx/dd*o;b.y+=dy/dd*o}}
        for(const p of all){p.x=A.clamp(p.x,-W/2+4,W/2-4);p.y=A.clamp(p.y,-EZ,FIELD+EZ)}
        // touchdown, out of bounds, tackles
        if(off===0?carrier.y>=FIELD:carrier.y<=0){endPlay(carrier.y);return}
        if(Math.abs(carrier.x)>HX){endPlay(carrier.y,'Out of bounds');return}
        if(carrier.spin<=0)for(const q of all){if(q.team===off||q.frozen>0)continue;const r=q.dive>0?24:TOUCH;if(Math.hypot(q.x-carrier.x,q.y-carrier.y)<r){if(q===me||q===p2)tackles++;A.puff(parts,sx(carrier.x),sy(carrier.y)-10,14,'#e9cf98',120);
          endPlay(carrier.y,(q===me&&!two?'You tackled '+carrier.name:q===me||q===p2?(q===me?'P1':'P2')+' tackled '+carrier.name:q.team===0?q.name+' makes the tackle':'Tackled by '+q.name)+'!');return}}
      },
      // online: positions are field yards, the same on every screen
      netGet(){return{a:A.netPack(all,null,['ai','look','name','isMe','isP2','px','py']),score,drive,off,los,down,state,timer,c:all.indexOf(carrier),pops,done,tds,tackles}},
      netSet(s){const sc=score[0]+score[1];A.netUnpack(all,s.a);score=s.score;drive=s.drive;off=s.off;los=s.los;down=s.down;state=s.state;timer=s.timer;carrier=all[s.c]||me;pops=s.pops;done=s.done;tds=s.tds;tackles=s.tackles;
        if(score[0]+score[1]>sc)A.sfx('win')},
      netTick(dt){parts=A.stepParts(parts,dt);camY+=(carrier.y+(off===0?3:-3)*YD-camY)*Math.min(1,dt*5)},
      hud(){const togo=Math.max(0,Math.round(off===0?(FIELD-los)/YD:los/YD));return[['score',score[0]+' - '+score[1]],[off===0?'your ball':'their ball',done?'-':ORD[Math.min(3,down-1)]+' · '+togo+' yd']]},
      draw(ctx){
        A.bgFill(ctx,'#ecd59c',W,vh);
        const y0=sy(0),y1=sy(FIELD);ctx.fillStyle='#2a7f8f55';ctx.fillRect(0,y0,W,EZ);ctx.fillStyle='#e8602c55';ctx.fillRect(0,y1-EZ,W,EZ);
        ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffffffaa';ctx.fillText('HOME',W/2,y0+EZ*.65);ctx.fillText('AWAY',W/2,y1-EZ*.35);
        ctx.strokeStyle='#ffffffcc';for(let yd=0;yd<=50;yd+=5){const y=sy(yd*YD);if(y<-20||y>vh+20)continue;ctx.lineWidth=yd%10===0?2.5:1.2;ctx.beginPath();ctx.moveTo(10,y);ctx.lineTo(W-10,y);ctx.stroke();
          if(yd%10===0&&yd>0&&yd<50){ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#ffffffcc';const n=yd<=25?yd:50-yd;ctx.fillText(String(n),22,y-3);ctx.fillText(String(n),W-22,y-3)}}
        ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(sx(-HX),Math.min(y1-EZ,0)-10,HX*2,Math.max(vh,y0+EZ)+20);
        // line of scrimmage and goal to go
        const ly=sy(los);ctx.strokeStyle='#5b7fd1';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(sx(-HX),ly);ctx.lineTo(sx(HX),ly);ctx.stroke();
        for(const p of [...all].sort((a,b)=>b.y-a.y)){const x=sx(p.x),y=sy(p.y);ctx.fillStyle=p.team===0?'#2a7f8f88':'#e8602c88';ctx.beginPath();ctx.ellipse(x,y,12,4.5,0,0,7);ctx.fill();
          ctx.save();ctx.translate(x,y);if(p.spin>0)ctx.rotate(p.spin*12);if(p.eng>0)ctx.rotate(.2);if(p.dive>0)ctx.rotate(p.face*.8);ctx.scale(.8,.8);A.drawAvatar(ctx,p.look,p.face,0,false);ctx.restore();
          if(p===carrier){ctx.fillStyle='#8a4a2a';ctx.beginPath();ctx.ellipse(x+p.face*10,y-14,6,3.6,.5*p.face,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+p.face*10-2,y-14);ctx.lineTo(x+p.face*10+2,y-14);ctx.stroke()}
          if(!mine(p)){ctx.font='800 9px Nunito,sans-serif';ctx.fillStyle=p===me||p===p2?'#c8553d':'#0e2f3acc';ctx.fillText(p===me?'P1':p===p2?'P2':p.name,x,y-32)}else{ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.moveTo(x-5,y-40);ctx.lineTo(x+5,y-40);ctx.lineTo(x,y-34);ctx.fill()}}
        A.drawParts(ctx,parts);PW.draw(ctx);PW.drawBar(ctx,8,8);
        ctx.textAlign='center';for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.t/1.4);ctx.font='400 26px "Lilita One",sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#0e2f3a';ctx.strokeText(p.txt,W/2,vh*.3-p.t*20);ctx.fillStyle='#ffc93c';ctx.fillText(p.txt,W/2,vh*.3-p.t*20)}ctx.globalAlpha=1;
      }
    };
  }
});
})();
