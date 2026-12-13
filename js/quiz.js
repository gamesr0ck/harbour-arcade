// Shared quiz helpers for the answer-to-earn games: math questions at three levels, a 4-answer cross laid out on the arrow buttons,
// and a drawing helper that returns tap rectangles.
(()=>{
const A=Arcade,R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
A.QUIZ_LEVELS=['Easy (add and take away to 20)','Medium (to 100, times tables to 5)','Hard (times and share to 12)'];
A.quizMake=lv=>{let q,ans;const t=Math.random();
  if(lv===0){if(t<.55){const a=R(1,10),b=R(1,10);q=`${a} + ${b} = ?`;ans=a+b}else if(t<.9){const a=R(5,20),b=R(1,a);q=`${a} − ${b} = ?`;ans=a-b}else{const a=R(1,9),b=R(1,9);q=`${a} + ? = ${a+b}`;ans=b}}
  else if(lv===1){if(t<.3){const a=R(10,60),b=R(5,39);q=`${a} + ${b} = ?`;ans=a+b}else if(t<.55){const a=R(20,99),b=R(5,a);q=`${a} − ${b} = ?`;ans=a-b}else if(t<.85){const a=R(2,5),b=R(1,10);q=`${a} × ${b} = ?`;ans=a*b}else{const a=R(2,5),b=R(2,10);q=`${a} × ? = ${a*b}`;ans=b}}
  else{if(t<.4){const a=R(3,12),b=R(3,12);q=`${a} × ${b} = ?`;ans=a*b}else if(t<.65){const a=R(2,12),b=R(2,12);q=`${a*b} ÷ ${a} = ?`;ans=b}else if(t<.85){const a=R(40,250),b=R(20,150);q=`${a} + ${b} = ?`;ans=a+b}else{const a=R(100,400),b=R(20,99);q=`${a} − ${b} = ?`;ans=a-b}}
  const set=new Set([ans]);let guard=0;while(set.size<4&&guard++<60){const d=R(1,Math.max(3,Math.round(Math.abs(ans)*.25)))*(Math.random()<.5?-1:1);const v=ans+d;if(v>=0)set.add(v)}
  while(set.size<4)set.add(ans+set.size*3);
  const choices=[...set].sort(()=>Math.random()-.5);return{q,ans,choices,correct:choices.indexOf(ans)}};
// choice order: 0 = up, 1 = left, 2 = right, 3 = down
A.QUIZ_KEYS=['up','left','right','down'];
A.quizRects=(x,y,w,h)=>{const bw=w*.42,bh=h*.27,cx=x+w/2;return[{x:cx-bw/2,y,w:bw,h:bh},{x,y:y+h/2-bh/2,w:bw,h:bh},{x:x+w-bw,y:y+h/2-bh/2,w:bw,h:bh},{x:cx-bw/2,y:y+h-bh,w:bw,h:bh}]};
A.drawQuiz=(ctx,Q,x,y,w,h,fb)=>{ // fb: {pick, ok, t} feedback after an answer
  ctx.save();ctx.fillStyle='#fffaf1';ctx.beginPath();ctx.roundRect(x,y,w,64,14);ctx.fill();ctx.strokeStyle='#0e2f3a';ctx.lineWidth=2.5;ctx.stroke();
  ctx.fillStyle='#0e2f3a';ctx.font='400 34px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(Q.q,x+w/2,y+44);
  const rs=A.quizRects(x,y+76,w,h-76),arrows=['▲','◀','▶','▼'],cols=['#e8602c','#5b7fd1','#2a9d8f','#c46a8a'];
  rs.forEach((r,i)=>{let c=cols[i];if(fb){if(i===Q.correct)c='#4caf50';else if(i===fb.pick)c='#9aa7b4'}
    ctx.fillStyle=A.shade(c,-.25);ctx.beginPath();ctx.roundRect(r.x,r.y+4,r.w,r.h,12);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,12);ctx.fill();
    ctx.fillStyle='#ffffffaa';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(arrows[i],r.x+8,r.y+16);
    ctx.fillStyle='#fff';ctx.font='400 28px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText(String(Q.choices[i]),r.x+r.w/2,r.y+r.h/2+10)});
  if(fb){ctx.font='400 30px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';const t=fb.ok?'Correct!':'The answer was '+Q.ans;ctx.strokeText(t,x+w/2,y+h/2+48);ctx.fillStyle=fb.ok?'#7ee08a':'#ff8fb1';ctx.fillText(t,x+w/2,y+h/2+48)}
  ctx.restore();return rs};
// read an answer from arrow keys (edge) or taps on the rects; returns choice index or -1
A.quizInput=(env,prev,rects)=>{const k=env.keys;for(let i=0;i<4;i++){const key=A.QUIZ_KEYS[i];if(env.hit?env.hit(key):(k[key]&&!prev[key])){for(const o of A.QUIZ_KEYS)env.hit&&env.hit(o);return i}}
  for(const t of env.taps.splice(0)){for(let i=0;i<4;i++){const r=rects&&rects[i];if(r&&t.x>=r.x&&t.x<=r.x+r.w&&t.y>=r.y&&t.y<=r.y+r.h)return i}}return-1};
})();
