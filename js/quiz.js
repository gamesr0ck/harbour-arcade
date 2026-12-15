// Shared quiz helpers for the answer-to-earn games: math questions at three levels, a 4-answer cross laid out on the arrow buttons,
// and a drawing helper that returns tap rectangles.
(()=>{
const A=Arcade,R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
A.QUIZ_LEVELS=['Easy math','Medium math','Hard math','Spelling','Science','Animals','Mixed facts','My questions'];
// fact banks: [question, right answer, wrong, wrong, wrong]
const SCI=[['What do plants need to make food?','Sunlight','Sand','Salt','Smoke'],['Which planet is closest to the Sun?','Mercury','Mars','Jupiter','Neptune'],['What is frozen water called?','Ice','Steam','Mist','Glass'],
 ['What gas do we breathe in to live?','Oxygen','Helium','Smoke','Steam'],['Which planet has big rings?','Saturn','Mercury','Venus','Earth'],['What pulls things down to the ground?','Gravity','Wind','Magnets','Light'],
 ['What is the Sun?','A star','A planet','A moon','A comet'],['Water turns to steam when it…','Boils','Freezes','Melts','Sleeps'],['How many legs does an insect have?','6','4','8','10'],
 ['What part of a plant soaks up water?','Roots','Petals','Seeds','Bark'],['What do magnets pull on?','Iron','Wood','Glass','Paper'],['Which is a liquid?','Milk','Rock','Air','Ice'],
 ['What is the closest star to Earth?','The Sun','The Moon','Mars','The North Star'],['What do bees make?','Honey','Milk','Silk','Wax paper'],['Which season is the coldest?','Winter','Summer','Spring','Fall'],
 ['What makes a rainbow?','Light and rain','Wind','Snow','Thunder'],['What is the biggest planet?','Jupiter','Earth','Mars','Venus'],['Which body part pumps blood?','Heart','Lungs','Stomach','Brain'],
 ['What do lungs help you do?','Breathe','Hear','Walk','Taste'],['Which is a fossil fuel?','Coal','Wind','Sunlight','Water'],['What does a thermometer measure?','Temperature','Weight','Length','Time'],
 ['What do caterpillars turn into?','Butterflies','Bees','Beetles','Birds'],['What is the Moon made of?','Rock','Cheese','Ice cream','Gas'],['What shape is the Earth?','A ball (sphere)','Flat','A cube','A ring'],
 ['Sound travels in…','Waves','Squares','Lines only','Boxes'],['Which animal is a mammal?','Whale','Shark','Trout','Octopus'],['What covers most of Earth?','Water','Sand','Ice','Grass'],
 ['Where does rain come from?','Clouds','Trees','Mountains','The Moon'],['Which sense uses your nose?','Smell','Taste','Touch','Sight'],['How many planets are in our solar system?','8','5','12','20']];
const ANI=[['What is a baby frog called?','Tadpole','Cub','Kid','Calf'],['Which animal is the tallest?','Giraffe','Elephant','Horse','Camel'],['How many arms does an octopus have?','8','6','10','4'],
 ['What is the biggest animal ever?','Blue whale','Elephant','Shark','Dinosaur'],['Which bird can\'t fly?','Penguin','Eagle','Parrot','Owl'],['What do pandas mostly eat?','Bamboo','Fish','Meat','Apples'],
 ['Which animal has a pouch?','Kangaroo','Lion','Zebra','Wolf'],['What is a group of fish called?','A school','A herd','A flock','A pack'],['Which is the fastest land animal?','Cheetah','Lion','Horse','Rabbit'],
 ['What does a caterpillar eat?','Leaves','Fish','Rocks','Bread'],['Where do polar bears live?','The Arctic','The desert','The jungle','Africa'],['What is a baby cow called?','Calf','Foal','Puppy','Kitten'],
 ['Which animal is known for changing colour?','Chameleon','Dog','Cow','Duck'],['How many legs does a spider have?','8','6','10','4'],['Which sea animal has a shell and claws?','Crab','Jellyfish','Dolphin','Seal'],
 ['What do you call an animal that eats only plants?','Herbivore','Carnivore','Predator','Reptile'],['Which animal sleeps upside down?','Bat','Cat','Fox','Horse'],['A whale breathes through its…','Blowhole','Gills','Fins','Tail'],
 ['Which animal lays eggs?','Chicken','Cow','Dog','Horse'],['What is a baby kangaroo called?','Joey','Cub','Pup','Lamb'],['Which animal has black and white stripes?','Zebra','Tiger','Giraffe','Bear'],
 ['Where do fish get air from?','Water (gills)','Their nose','Their tail','Bubbles only'],['What is a male lion\'s fluffy hair called?','Mane','Fur hat','Beard','Crest'],['Which animal is a reptile?','Turtle','Frog','Whale','Owl'],
 ['What do bees live in?','A hive','A den','A nest of mud','A burrow'],['Which animal is famous for a long trunk?','Elephant','Rhino','Hippo','Moose'],['Starfish live in the…','Ocean','Desert','Forest','Sky'],
 ['A baby dog is called a…','Puppy','Kitten','Calf','Chick'],['Which animal hops and says ribbit?','Frog','Duck','Snake','Mouse'],['Which ocean animal is very smart and clicks?','Dolphin','Starfish','Clam','Jellyfish']];
const WORDS=['because','friend','beautiful','different','island','people','water','school','animal','believe','enough','favorite','tomorrow','surprise','answer','thought','through','window','castle','treasure',
 'ocean','monster','rescue','escape','climbing','jumping','yellow','purple','birthday','question','minute','listen','special','whistle','pirate','dolphin','penguin','lighthouse','bridge','garden',
 'library','calendar','February','necessary','separate','weird','receive','beginning','swimming','happened','knight','laugh','muscle','island','scissors','rhythm','guess','straight','again','until'];
function misspell(w){const r=Math.random(),a=w.split(''),i=1+Math.floor(Math.random()*(a.length-2));const V='aeiou';
  if(r<.25){[a[i],a[i+1]]=[a[i+1],a[i]]}else if(r<.45){a.splice(i,1)}else if(r<.65){a.splice(i,0,a[i])}else{const vi=a.map((c,j)=>V.includes(c)?j:-1).filter(j=>j>=0);if(vi.length){const j=vi[Math.floor(Math.random()*vi.length)];a[j]=V[(V.indexOf(a[j])+1+Math.floor(Math.random()*4))%5]}else a.splice(i,1)}
  return a.join('')}
const bags={};function pick(key,arr){let b=bags[key];if(!b||!b.length){b=bags[key]=arr.map((_,i)=>i).sort(()=>Math.random()-.5)}return arr[b.pop()]}
function fromRow(row){const choices=row.slice(1,5).sort(()=>Math.random()-.5);return{q:row[0],ans:row[1],choices,correct:choices.indexOf(row[1])}}
function spell(){const w=pick('sp',WORDS),set=new Set([w]);let g=0;while(set.size<4&&g++<40){const m=misspell(w);if(m!==w)set.add(m)}const choices=[...set].sort(()=>Math.random()-.5);return{q:'Which word is spelled right?',ans:w,choices,correct:choices.indexOf(w)}}
function mine(){const L=(A.S.myQ||[]).filter(x=>x&&x.q&&x.a);if(!L.length)return null;const it=pick('my'+L.length,L),others=L.map(x=>x.a).filter(a=>a!==it.a);
  const w=[...new Set((it.w||[]).filter(x=>x&&x!==it.a))],n=+it.a,num=it.a.trim()!==''&&isFinite(n);let d=1;
  if(num)while(w.length<3){const v=String(n+(d%2?Math.ceil(d/2):-Math.ceil(d/2)));if(v!==it.a&&+v>=0&&!w.includes(v))w.push(v);d++;if(d>12)break}
  for(const o of others.sort(()=>Math.random()-.5))if(w.length<3&&!w.includes(o)&&(num?isFinite(+o):!isFinite(+o)))w.push(o);while(w.length<3){w.push(isFinite(n)&&it.a.trim()!==''?String(n+(d%2?d:-d)):['None of these','I\'m not sure','All of these'][w.length]);d++}
  return fromRow([it.q,it.a,...w.slice(0,3)])}
// "No math" setting: find the matching picture, no reading or sums
const PICS=['🦀','🐚','⭐','🐟','🐙','🌴','🍎','🚀','🐢','🎈','🍩','⚽','🐳','🌋','❄️','🍭'];
function picQ(){const set=new Set();while(set.size<4)set.add(PICS[Math.floor(Math.random()*PICS.length)]);const choices=[...set],ans=choices[Math.floor(Math.random()*4)];return{q:'Find the '+ans,ans,choices,correct:choices.indexOf(ans),noType:true}}
A.QUIZ_MATH=['With math','No math (find the picture)'];
A.quizMath=lv=>mathQ(Math.max(0,Math.min(2,lv|0)));
A.quizNoMath=()=>A.opt('quizMath')===1;
A.quizOpts=()=>[{key:'quizMath',label:'Math',items:A.QUIZ_MATH},{key:'quizLv',label:'Questions',items:A.QUIZ_LEVELS,showIf:()=>!A.quizNoMath()}];
A.quizMake=lv=>{if(A.quizNoMath())return picQ();if(lv===3)return spell();if(lv===4)return fromRow(pick('sci',SCI));if(lv===5)return fromRow(pick('ani',ANI));if(lv===6){const r=Math.random();return r<.33?spell():fromRow(r<.66?pick('sci',SCI):pick('ani',ANI))}
  if(lv===7){const m=mine();if(m)return m;return fromRow(pick('sci',SCI))}
  return mathQ(lv)};
A.quizEmptyMine=()=>!(A.S.myQ||[]).some(x=>x&&x.q&&x.a);
function mathQ(lv){let q,ans;const t=Math.random();
  if(lv===0){if(t<.55){const a=R(1,10),b=R(1,10);q=`${a} + ${b} = ?`;ans=a+b}else if(t<.9){const a=R(5,20),b=R(1,a);q=`${a} − ${b} = ?`;ans=a-b}else{const a=R(1,9),b=R(1,9);q=`${a} + ? = ${a+b}`;ans=b}}
  else if(lv===1){if(t<.3){const a=R(10,60),b=R(5,39);q=`${a} + ${b} = ?`;ans=a+b}else if(t<.55){const a=R(20,99),b=R(5,a);q=`${a} − ${b} = ?`;ans=a-b}else if(t<.85){const a=R(2,5),b=R(1,10);q=`${a} × ${b} = ?`;ans=a*b}else{const a=R(2,5),b=R(2,10);q=`${a} × ? = ${a*b}`;ans=b}}
  else{if(t<.4){const a=R(3,12),b=R(3,12);q=`${a} × ${b} = ?`;ans=a*b}else if(t<.65){const a=R(2,12),b=R(2,12);q=`${a*b} ÷ ${a} = ?`;ans=b}else if(t<.85){const a=R(40,250),b=R(20,150);q=`${a} + ${b} = ?`;ans=a+b}else{const a=R(100,400),b=R(20,99);q=`${a} − ${b} = ?`;ans=a-b}}
  const set=new Set([ans]);let guard=0;while(set.size<4&&guard++<60){const d=R(1,Math.max(3,Math.round(Math.abs(ans)*.25)))*(Math.random()<.5?-1:1);const v=ans+d;if(v>=0)set.add(v)}
  while(set.size<4)set.add(ans+set.size*3);
  const choices=[...set].sort(()=>Math.random()-.5);return{q,ans,choices,correct:choices.indexOf(ans)}};
// draw text centred on (cx,cy), shrinking to fit maxW, wrapping to two lines at the smallest size
function fitText(ctx,t,cx,cy,maxW,big,small){let fs=big;for(;fs>small;fs-=2){ctx.font=`400 ${fs}px "Lilita One",sans-serif`;if(ctx.measureText(t).width<=maxW){ctx.fillText(t,cx,cy+fs*.36);return}}
  ctx.font=`400 ${small+2}px "Lilita One",sans-serif`;const ws=t.split(' ');let a='',i=0;for(;i<ws.length;i++){const n=a?a+' '+ws[i]:ws[i];if(ctx.measureText(n).width>maxW&&a)break;a=n}const b=ws.slice(i).join(' ');
  if(!b){ctx.fillText(a,cx,cy+(small+2)*.36);return}ctx.fillText(a,cx,cy-(small+2)*.2);ctx.fillText(b,cx,cy+(small+2)*.95)}
// choice order: 0 = up, 1 = left, 2 = right, 3 = down
A.QUIZ_KEYS=['up','left','right','down'];
A.quizRects=(x,y,w,h)=>{const bw=w*.42,bh=h*.27,cx=x+w/2;return[{x:cx-bw/2,y,w:bw,h:bh},{x,y:y+h/2-bh/2,w:bw,h:bh},{x:x+w-bw,y:y+h/2-bh/2,w:bw,h:bh},{x:cx-bw/2,y:y+h-bh,w:bw,h:bh}]};
A.drawQuiz=(ctx,Q,x,y,w,h,fb)=>{ // fb: {pick, ok, t} feedback after an answer
  ctx.save();ctx.fillStyle='#fffaf1';ctx.beginPath();ctx.roundRect(x,y,w,64,14);ctx.fill();ctx.strokeStyle='#0e2f3a';ctx.lineWidth=2.5;ctx.stroke();
  ctx.fillStyle='#0e2f3a';ctx.textAlign='center';fitText(ctx,Q.q,x+w/2,y+32,w-20,34,15);
  const rs=A.quizRects(x,y+76,w,h-76),arrows=['▲','◀','▶','▼'],cols=['#e8602c','#5b7fd1','#2a9d8f','#c46a8a'];
  rs.forEach((r,i)=>{let c=cols[i];if(fb){if(i===Q.correct)c='#4caf50';else if(i===fb.pick)c='#9aa7b4'}
    ctx.fillStyle=A.shade(c,-.25);ctx.beginPath();ctx.roundRect(r.x,r.y+4,r.w,r.h,12);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,12);ctx.fill();
    ctx.fillStyle='#ffffffaa';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText(arrows[i],r.x+8,r.y+16);
    ctx.fillStyle='#fff';ctx.textAlign='center';fitText(ctx,String(Q.choices[i]),r.x+r.w/2,r.y+r.h/2,r.w-14,28,12)});
  if(fb){ctx.font='400 30px "Lilita One",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';const t=fb.ok?'Correct!':'The answer was '+Q.ans;let fs=30;while(fs>14){ctx.font=`400 ${fs}px "Lilita One",sans-serif`;if(ctx.measureText(t).width<w)break;fs-=2}ctx.strokeText(t,x+w/2,y+h/2+48);ctx.fillStyle=fb.ok?'#7ee08a':'#ff8fb1';ctx.fillText(t,x+w/2,y+h/2+48)}
  ctx.restore();return rs};
// Typed answers: the shell fills A.quizType.buf while a game says typing is on; Enter sets .enter.
A.quizType={buf:'',enter:false};
const norm=v=>String(v).trim().toLowerCase().replace(/\s+/g,' ');
// returns the picked choice index once Enter is pressed (a wrong index if the typed answer matches none), else -1
A.quizTyped=Q=>{const T=A.quizType;if(!T.enter)return-1;T.enter=false;const t=norm(T.buf);T.buf='';if(!t||!Q||Q.noType)return-1;
  let i=Q.choices.findIndex(c=>norm(c)===t);if(i<0&&t!==''&&!isNaN(+t))i=Q.choices.findIndex(c=>String(c).trim()!==''&&+c===+t);
  if(i<0)i=Q.correct===0?1:0;return i};
// type-only questions: just the question, a big answer box and feedback
A.drawQuizTypeOnly=(ctx,Q,x,y,w,fb)=>{ctx.save();ctx.fillStyle='#fffaf1';ctx.beginPath();ctx.roundRect(x,y,w,90,14);ctx.fill();ctx.strokeStyle='#0e2f3a';ctx.lineWidth=2.5;ctx.stroke();
  ctx.fillStyle='#0e2f3a';ctx.textAlign='center';fitText(ctx,Q.q,x+w/2,y+45,w-20,36,15);ctx.restore();
  if(!fb){ctx.save();ctx.translate(0,0);A.drawQuizType(ctx,Q,x,y+110,w);ctx.fillStyle='#bfe9ee';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Type answers only: +2 bonus energy for each right answer',x+w/2,y+166);ctx.restore();return}
  ctx.save();ctx.textAlign='center';const t=fb.ok?'Correct!':'The answer was '+Q.ans;let fs=30;while(fs>14){ctx.font=`400 ${fs}px "Lilita One",sans-serif`;if(ctx.measureText(t).width<w)break;fs-=2}
  ctx.lineWidth=5;ctx.strokeStyle='#0e2f3a';ctx.strokeText(t,x+w/2,y+140);ctx.fillStyle=fb.ok?'#7ee08a':'#ff8fb1';ctx.fillText(t,x+w/2,y+140);ctx.restore()};
A.drawQuizType=(ctx,Q,x,y,w)=>{if(!Q||Q.noType)return;const T=A.quizType,blink=Math.floor(performance.now()/450)%2;ctx.save();
  ctx.fillStyle='#fffaf1';ctx.beginPath();ctx.roundRect(x,y,w,34,10);ctx.fill();ctx.strokeStyle='#e8602c';ctx.lineWidth=2.5;ctx.stroke();
  ctx.textAlign='left';ctx.font='800 16px Nunito,sans-serif';if(T.buf){ctx.fillStyle='#0e2f3a';ctx.fillText(T.buf+(blink?'|':''),x+12,y+23)}else{ctx.fillStyle='#9aa7b4';ctx.fillText((blink?'|':' ')+' Type your answer and press Enter',x+10,y+23)}
  ctx.restore()};
// read an answer from arrow keys (edge) or taps on the rects; returns choice index or -1
A.quizInput=(env,prev,rects)=>{const k=env.keys;for(let i=0;i<4;i++){const key=A.QUIZ_KEYS[i];if(env.hit?env.hit(key):(k[key]&&!prev[key])){for(const o of A.QUIZ_KEYS)env.hit&&env.hit(o);return i}}
  for(const t of env.taps.splice(0)){for(let i=0;i<4;i++){const r=rects&&rects[i];if(r&&t.x>=r.x&&t.x<=r.x+r.w&&t.y>=r.y&&t.y<=r.y+r.h)return i}}return-1};
// "My questions" editor: a simple full-screen form; questions are saved in S.myQ
A.editMyQuestions=done=>{const S=A.S;S.myQ=S.myQ||[];const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:9999;background:#0b2530f2;color:#fff;overflow:auto;font-family:Nunito,sans-serif;padding:16px';
  const inp=(id,ph)=>`<input id="${id}" placeholder="${ph}" maxlength="60" style="width:100%;box-sizing:border-box;font-size:17px;padding:10px;margin:4px 0;border-radius:10px;border:2px solid #7fd3c6;background:#fffaf1;color:#0e2f3a">`;
  const draw=()=>{box.innerHTML=`<div style="max-width:420px;margin:0 auto"><h2 style="font-family:'Lilita One',sans-serif;font-weight:400;margin:4px 0 8px">My questions</h2>
    <p style="margin:0 0 8px;opacity:.85">Write a question, its right answer, and up to 3 wrong answers. The quiz games use them when you pick "My questions".</p>
    ${inp('mq','Question, like: What colour is the sky?')}${inp('ma','Right answer, like: Blue')}${inp('mw1','Wrong answer 1 (you can leave it empty)')}${inp('mw2','Wrong answer 2')}${inp('mw3','Wrong answer 3')}
    <div style="display:flex;gap:8px;margin:8px 0"><button id="madd" style="flex:1;font-size:18px;padding:10px;border-radius:12px;border:0;background:#2a9d8f;color:#fff;font-weight:800">Add question</button><button id="mdone" style="flex:1;font-size:18px;padding:10px;border-radius:12px;border:0;background:#e8602c;color:#fff;font-weight:800">Done</button></div>
    <p id="mmsg" style="min-height:20px;color:#ffe48a;margin:4px 0"></p>
    <div>${S.myQ.length?S.myQ.map((x,i)=>`<div style="display:flex;align-items:center;gap:8px;background:#ffffff14;border-radius:10px;padding:8px;margin:6px 0"><div style="flex:1"><b>${A.esc(x.q)}</b><br><span style="color:#7ee08a">${A.esc(x.a)}</span>${(x.w||[]).filter(Boolean).map(w=>` · <span style="color:#ff8fb1">${A.esc(w)}</span>`).join('')}</div><button data-del="${i}" aria-label="Delete" style="font-size:16px;border:0;border-radius:8px;padding:6px 10px;background:#c8553d;color:#fff">✕</button></div>`).join(''):'<p style="opacity:.7">No questions yet.</p>'}</div></div>`;
    const $=id=>box.querySelector('#'+id);$('mq').focus();
    $('madd').onclick=()=>{const q=$('mq').value.trim(),a=$('ma').value.trim();if(!q||!a){$('mmsg').textContent='Write a question and its right answer first.';return}
      S.myQ.push({q,a,w:[$('mw1').value.trim(),$('mw2').value.trim(),$('mw3').value.trim()].filter(Boolean)});A.save();draw();box.querySelector('#mmsg').textContent='Added! You have '+S.myQ.length+' question'+(S.myQ.length===1?'':'s')+'.'};
    $('mdone').onclick=()=>{box.remove();done&&done()};
    for(const b of box.querySelectorAll('[data-del]'))b.onclick=()=>{S.myQ.splice(+b.dataset.del,1);A.save();draw()}};
  document.body.appendChild(box);draw()};
A.quizCardBtns=[{label:'✏️ Edit my questions',showIf:()=>!A.quizNoMath(),run:reopen=>A.editMyQuestions(reopen)}];
})();
