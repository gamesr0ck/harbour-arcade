// Skyrider Quest: ride Ember the little dragon across the five lands of Brightvale. A storm scattered the Queen's
// crown jewels; find one in each land. Steer through rock gates, breathe fire on brambles and storm crows,
// collect gems, and reach the castle with hearts to spare. An original game.
(()=>{
const A=Arcade,W=A.W;
const LANDS=[
  {name:'Sunny Meadows',sky:['#7cc8ee','#d9f3ff'],far:'#9fd39a',near:'#6fb35f',ground:'#5c9e4a',edge:'#4a843b',pil:'rock',pc:['#9aa0ad','#767c8a','#b9bfcc'],jewel:['Ruby','#e0344c']},
  {name:'Whispering Woods',sky:['#8cc9b4','#e6f4dc'],far:'#4f8a5a',near:'#36694a',ground:'#4d7a3a',edge:'#3c6230',pil:'tree',pc:['#7a5532','#5c3f24','#58a04e'],jewel:['Emerald','#1fb36a']},
  {name:'Frostpeak Mountains',sky:['#9cc2ea','#f2f8ff'],far:'#dbe8f6',near:'#bcd3ea',ground:'#eef5fc',edge:'#c4d6e8',pil:'ice',pc:['#a9d7f2','#7ab6dc','#e4f6ff'],jewel:['Sapphire','#2f62e0']},
  {name:'Sunset Sea',sky:['#f39a6b','#ffe0a6'],far:'#c9786a',near:'#a55f55',ground:'#2f86b8',edge:'#226a95',pil:'stack',pc:['#a8775a','#80573f','#c99a78'],jewel:['Topaz','#ffb21f']},
  {name:'Castle Brightvale',sky:['#5d4c9c','#f3a9c4'],far:'#6b5aa6',near:'#4d3f80',ground:'#6c6a8a',edge:'#55536f',pil:'tower',pc:['#c4bdd6','#9a92b3','#e3def0'],jewel:['Amethyst','#9a4fe0']}];
// Dragon Kingdom of Wrenly story (Gregory's favourite books): ride Ruskin the scarlet dragon with Prince Lucas.
// One storyline per book. The plots are our own little adventures based on each book's title.
const WL={
  castle:{name:'Wrenly Castle',sky:['#86c4ee','#e4f5ff'],far:'#9fd39a',near:'#6fb35f',ground:'#5c9e4a',edge:'#4a843b',pil:'tower',pc:['#c4bdd6','#9a92b3','#e3def0'],c:'#e0344c'},
  crestwood:{name:'Crestwood Island',sky:['#f2a46b','#ffe3b0'],far:'#9a6a5a',near:'#7a4f42',ground:'#2f86b8',edge:'#226a95',pil:'stack',pc:['#5a4a44','#3e322e','#8a6a5a'],c:'#ff6a1f'},
  shadow:{name:'Shadow Hills',sky:['#5a5a8a','#b9a9d9'],far:'#4a4470',near:'#353058',ground:'#4a4a62',edge:'#36364a',pil:'rock',pc:['#5d5a70','#46435a','#7a768e'],c:'#ff3a2a'},
  coldfire:{name:'Coldfire Mountains',sky:['#9cc2ea','#f2f8ff'],far:'#dbe8f6',near:'#bcd3ea',ground:'#eef5fc',edge:'#c4d6e8',pil:'ice',pc:['#a9d7f2','#7ab6dc','#e4f6ff'],c:'#3fd4ff'},
  lava:{name:'Legion of Lava fortress',sky:['#4a2030','#ff7a4a'],far:'#5a2a2a',near:'#3e1c1c',ground:'#3a2020',edge:'#ff5a1f',pil:'tower',pc:['#4a3a3a','#2e2222','#7a5a4a'],c:'#ffd34a'},
  woods:{name:'Wrenly Woods',sky:['#8cc9b4','#e6f4dc'],far:'#4f8a5a',near:'#36694a',ground:'#4d7a3a',edge:'#3c6230',pil:'tree',pc:['#7a5532','#5c3f24','#58a04e'],c:'#1fb36a'},
  night:{name:'Moonlit Forest',sky:['#141a3a','#3a4a7a'],far:'#1e2a4a',near:'#152038',ground:'#1a2a2a',edge:'#2a3a3a',pil:'tree',pc:['#3a2a20','#2a1e18','#2a5a3a'],c:'#d9e8ff'},
  ghost:{name:'Ghost Island',sky:['#6a7a7a','#c9d9d0'],far:'#7a8a84',near:'#5a6a64',ground:'#3a5a6a',edge:'#2a4a5a',pil:'stack',pc:['#7a8a84','#5a6a64','#a9b9b0'],c:'#b9ffd9'},
  fireworks:{name:'New Year sky',sky:['#1a1040','#5a2a7a'],far:'#2a1a50',near:'#1e1440',ground:'#2a2050',edge:'#ffd34a',pil:'tower',pc:['#5a4a7a','#3e3260','#8a7aaa'],c:'#ff5ad8'},
  frozen:{name:'Frozen Sea',sky:['#a9d4f0','#ffffff'],far:'#cfe6f6',near:'#a9cfe8',ground:'#7ab6dc',edge:'#e4f6ff',pil:'ice',pc:['#bfe9ff','#8ac4e6','#ffffff'],c:'#7fd3ff'},
  shore:{name:'Shattered Shore',sky:['#7a9aba','#d9e4ee'],far:'#6a7a8a',near:'#4a5a6a',ground:'#2f6a98',edge:'#d9e4ee',pil:'rock',pc:['#7a7a80','#5a5a60','#a9a9b0'],c:'#5ff0ff'},
  caves:{name:'Deep Dark Caves',sky:['#0e0e1a','#2a2a3a'],far:'#1a1a2a',near:'#121220',ground:'#1a1a22',edge:'#3a3a4a',pil:'rock',pc:['#3a3a4a','#26263a','#5a5a6a'],c:'#9a8aff'},
  light:{name:'Temple of Light',sky:['#fff3c0','#ffffff'],far:'#f2e2a0',near:'#e4cf80',ground:'#f0e0a0',edge:'#d9b960',pil:'tower',pc:['#fff6dc','#e4d6a8','#ffffff'],c:'#ffe14a'},
  ruins:{name:'Restless Ruins',sky:['#9a8a6a','#e4d9b9'],far:'#8a7a5a',near:'#6a5a40',ground:'#7a6a4a',edge:'#5a4a30',pil:'rock',pc:['#a89a7a','#86785a','#c9bb9a'],c:'#ffb21f'},
  flatfrost:{name:'Flatfrost',sky:['#bfe0f6','#ffffff'],far:'#dbeaf6',near:'#b9d6ea',ground:'#f4f9ff',edge:'#a9cfe8',pil:'ice',pc:['#d9f2ff','#9ad0f0','#ffffff'],c:'#ff5ad8'},
  penumbra:{name:'The Penumbra',sky:['#0a0614','#2a1a3a'],far:'#1a1028',near:'#120a1e',ground:'#160c22',edge:'#5a3a8a',pil:'rock',pc:['#2a1a3a','#1a1028','#4a3a6a'],c:'#fff3b0'},
  trellis:{name:'Forest of Trellis',sky:['#9ad0a9','#eaf6dc'],far:'#3f7a4a',near:'#2c5e3a',ground:'#3e6a2e',edge:'#2e5422',pil:'tree',pc:['#6a4a2a','#4a321c','#3f8a3e'],c:'#c58bff'},
  tower:{name:'Fallen Wizard\'s Tower',sky:['#5a4a6a','#c9b9d9'],far:'#4a3e5a',near:'#352c44',ground:'#4a4250',edge:'#2e2836',pil:'tower',pc:['#6a5e7a','#4a4058','#8a7e9a'],c:'#c58bff'},
  camp:{name:'Camp Elsewhere',sky:['#f2b97a','#ffe9c0'],far:'#5a8a5a',near:'#3e6a42',ground:'#5a8a3a',edge:'#46702e',pil:'tree',pc:['#7a5532','#5c3f24','#4f9a4a'],c:'#ffd34a'},
  portal:{name:'Elsewhere',sky:['#3a1a5a','#ff9ad8'],far:'#5a2a7a',near:'#3a1a5a',ground:'#2a1a40',edge:'#c58bff',pil:'ice',pc:['#c58bff','#9a5ad9','#ffd9ff'],c:'#c58bff'}};
const RUSKIN={a:'#b8252e',b:'#8a1a22',c:'#e8414a',d:'#ffd0b0',e:'#9a1f27',f:'#d9343a',g:'#ff6a5a',s:'#ffd34a'};
const CINDER={a:'#c8601f',b:'#9a4515',c:'#ff8a3a',d:'#ffe0b0',e:'#a84f18',f:'#ef7a2a',g:'#ffb06a',s:'#ffe14a'};
const GROTH={a:'#4a7a2a',b:'#36591e',c:'#6aa83a',d:'#d9f0b0',e:'#3e6624',f:'#5e9632',g:'#8ad05a',s:'#ffb347'};
const ROKE={a:'#eef0f4',b:'#1c1c22',c:'#ffffff',d:'#2a2a30',e:'#16161a',f:'#2e2e36',g:'#d0d4dc',s:'#ffd34a'};
// dragons you can ride in the Wrenly books: [name, colours, extra hearts, steering, forward speed, fire reload, fire at once, fire range, boss damage, strength, weakness]
const RIDES=[['Ruskin','RUSKIN',0,1,1,.34,3,W+30,2,'Scarlet fire hits bosses twice as hard','Fire reloads a little slower'],
 ['Roke','ROKE',2,.75,.8,.3,3,W+30,1,'Big and tough: 2 extra hearts','Slow to turn and slow to fly forward'],
 ['Groth','GROTH',-1,1.35,1.35,.28,3,W+30,1,'Fastest flier in Wrenly','One less heart'],
 ['Cinder','CINDER',0,1,1,.13,5,170,1,'Super fast fire, 5 fireballs at once','Her fire doesn\'t reach very far']];
const SHADOWROT={a:'#1a0f2a',b:'#0e0818',c:'#3a1f5a',d:'#7aff6a',e:'#140b20',f:'#2a1645',g:'#4a2a7a',s:'#7aff6a'};
const VALOS={a:'#2a1a24',b:'#1a1018',c:'#4a2a3a',d:'#ff7a3a',e:'#22141c',f:'#3a2230',g:'#5a2a3a',s:'#ff5a1f'};
const FROST={a:'#5a8ab8',b:'#3a6a98',c:'#9ad0f0',d:'#e4f6ff',e:'#4a7aa8',f:'#7ab6dc',g:'#bfe9ff',s:'#ffffff'};
const GHOSTP={a:'#7a9a8a',b:'#5a7a6a',c:'#b9d9c9',d:'#e4fff0',e:'#6a8a7a',f:'#9ab9a9',g:'#d9fff0',s:'#b9ffd9'};
const STONE={a:'#6a5a40',b:'#4a3e2a',c:'#9a8a6a',d:'#ffd34a',e:'#5a4a30',f:'#86785a',g:'#a89a7a',s:'#ffb21f'};
const NIGHTP={a:'#1a1a3a',b:'#10102a',c:'#3a3a6a',d:'#d9e8ff',e:'#16163a',f:'#2a2a5a',g:'#4a4a8a',s:'#d9e8ff'};
// boss kinds: fire (fireball spreads + meteors), shadow (fans, homing orbs, walls), ice (same as shadow in ice colours)
// Valos is an evil wizard (not a dragon): hooded robe on a floating lava rock, fire staff
function drawWizard(c,x,y,k,t,hurt,cast){c.save();c.translate(x,y+Math.sin(t*2)*4*k/1.9);c.scale(k,k);
  c.fillStyle='#3a2020';c.beginPath();c.moveTo(-22,14);c.lineTo(22,14);c.lineTo(12,26);c.lineTo(-10,28);c.closePath();c.fill();
  c.fillStyle='#ff5a1f';for(let i=-2;i<=2;i++){c.beginPath();c.arc(i*8,22+Math.sin(t*6+i)*2,2.2,0,7);c.fill()}
  c.fillStyle=hurt?'#ff8a5a':'#2a1424';c.beginPath();c.moveTo(-14,14);c.quadraticCurveTo(-12,-10,0,-22);c.quadraticCurveTo(12,-10,14,14);c.closePath();c.fill();
  c.strokeStyle='#ff7a3a';c.lineWidth=1.5;c.beginPath();c.moveTo(-14,14);c.lineTo(14,14);c.stroke();c.beginPath();c.moveTo(0,-6);c.lineTo(0,14);c.stroke();
  c.fillStyle='#1a0c16';c.beginPath();c.arc(0,-16,8,0,7);c.fill();
  c.fillStyle='#ffb21f';c.beginPath();c.arc(-3,-16,1.6,0,7);c.arc(3,-16,1.6,0,7);c.fill();
  c.strokeStyle='#5a3a2a';c.lineWidth=2.2;c.beginPath();c.moveTo(-16,16);c.lineTo(-20,-24);c.stroke();
  const r=cast?7:5;c.fillStyle='#ff5a1f';c.beginPath();c.arc(-20,-27,r,0,7);c.fill();c.fillStyle='#ffe07a';c.beginPath();c.arc(-20,-27,r*.5,0,7);c.fill();
  c.restore()}
const B=(name,pal,hp,kind,line,wiz)=>({name,pal,hp,kind,line,wiz});
const BOOKS=[
 {t:'1 The Coldfire Curse',lands:['castle','woods','crestwood','coldfire','coldfire'],stones:['Royal map','Healing herb','Crestwood fire stone','Coldfire key','Coldfire cure'],
  talk:[['Cinder','Ruskin! My father has the coldfire curse. Will you help me find the cure?'],['Prince Lucas','The old map says the cure is past the woods. Let\'s go!'],['Groth','I\'m Cinder\'s cousin, Groth. I\'m coming too!'],['Cinder','It\'s so cold up here. Stay close, the curse is strong.'],['Prince Lucas','There it is, the Coldfire Wyrm guards the cure!']],
  bosses:[B('Coldfire Wyrm',FROST,26,'ice','Nobody takes my cure! Freeze, little dragon!')],end:['Cinder','You did it, Ruskin! My father will be well again!']},
 {t:'2 Shadow Hills',lands:['castle','crestwood','shadow','shadow','shadow'],stones:['Firestorm warning','Crestwood lava rock','Enchanted lava rock','Enchanted lava rock','Enchanted lava rock'],
  talk:[['Prince Lucas','A firestorm is coming to Wrenly! Only enchanted lava rocks can stop it.'],['Cinder','The lava rocks come from Crestwood, my island home.'],['Villinelle','The Shadow Hills dragons keep the enchanted rocks. Be careful.'],['Groth','Someone stole the rocks! Look, a thief!'],['Cinder','Get them back before the firestorm hits!']],
  bosses:[B('Shadow Hills Thief',NIGHTP,26,'shadow','These rocks are mine now!')],end:['Prince Lucas','The firestorm is over! The Shadow Hills dragons say thank you.']},
 {t:'3 Night Hunt',lands:['castle','crestwood','night','night','night'],stones:['Hunt list','Silver acorn','Owl feather','Glow mushroom','Night Hunt prize'],
  talk:[['Prince Lucas','The Night Hunt is starting! Find everything on the list to prove you\'re brave.'],['Cinder','The hunt is in Crestwood, my home. I know the way!'],['Groth','I\'m going to win this hunt. Race you, Ruskin!'],['Cinder','Wait... did someone just open something old and dark?'],['Prince Lucas','A ghost dragon got loose! The hunt just got scary!']],
  bosses:[B('Ghost Dragon',GHOSTP,28,'shadow','Who woke me from the dark?')],end:['Prince Lucas','You found every prize AND stopped the ghost dragon. Bravest dragon of the Night Hunt!']},
 {t:'4 Ghost Island',lands:['castle','crestwood','ghost','ghost','ghost'],stones:['Camping tent','Camp lantern','Basilisk baby','Basilisk baby','Spirit bell'],
  talk:[['Prince Lucas','Camping trip! Four dragons on Ghost Island. What could go wrong?'],['Groth','Ghost Island? I\'m not scared... much.'],['Cinder','Look, a basilisk! She lost her babies. Let\'s help her find them!'],['Roke','Strange lights in the fog. This island is haunted!'],['Cinder','The haunting is here! Light it up with fire!']],
  bosses:[B('Island Haunting',GHOSTP,28,'shadow','Leave my island... forever!')],end:['Cinder','The basilisk has her babies back and the ghosts are gone. Best camping trip ever!']},
 {t:'5 Inferno New Year',lands:['castle','woods','fireworks','fireworks','lava'],stones:['Pie for the king','Pie crumb clue','Curse clue','Cure spice','New Year bell'],
  talk:[['Prince Lucas','Happy New Year! Please fly this pie to the king, Ruskin.'],['Groth','That pie smells funny... and it\'s glowing!'],['Cinder','The pie is cursed! We have to break the curse before midnight.'],['Carron','Each challenge brings you closer to breaking the curse.'],['Prince Lucas','The curse is turning into a fire beast! Stop it!']],
  bosses:[B('Pie Curse Inferno',VALOS,30,'fire','No New Year for Wrenly!')],end:['Prince Lucas','The curse is broken and the king is safe. Happy New Year, Ruskin!']},
 {t:'6 Ice Dragon',lands:['castle','coldfire','flatfrost','flatfrost','coldfire'],stones:['Festival ticket','Ice flower','Healing frost','Puzzle piece','Ice dragon cure'],
  talk:[['Prince Lucas','The Winter Festival in Flatfrost! Let\'s go have fun!'],['Cinder','Oh no, the ancient ice dragon is sick! We have to help her.'],['Groth','Somebody made her sick on purpose. That\'s a sinister plot!'],['Carron','She gave us a piece of the puzzle. Dark forces are plotting against dragons.'],['Prince Lucas','There\'s the spy who made her sick! Stop him!']],
  bosses:[B('Dark Forces Spy',NIGHTP,30,'shadow','You will never stop the dark forces!')],end:['Cinder','The ice dragon is well again, and we found a clue about the dark forces!']},
 {t:'7 Cinder\'s Flame',lands:['crestwood','woods','shadow','crestwood','lava'],stones:['Cinder\'s ember','Old family tale','Secret letter','Crestwood torch','Cinder\'s true flame'],
  talk:[['Cinder','Ruskin, I want to know the truth about my past. Will you come?'],['Groth','A powerful curse is on Cinder. We have to free her!'],['Villinelle','Your destiny is bigger than you know, little Cinder.'],['Roke','Friends stick together, no matter what.'],['Groth','The curse is taking shape! Fight it!']],
  bosses:[B('Cinder\'s Curse',SHADOWROT,30,'shadow','Cinder belongs to the shadows!')],end:['Cinder','The curse is gone and I know who I am now. Thank you, friends!']},
 {t:'8 The Shattered Shore',lands:['castle','crestwood','shore','shore','shore'],stones:['Villinelle\'s feather','Sea glass','Witch-Dragon map','Spirit key','Villinelle found'],
  talk:[['Prince Lucas','Villinelle is missing! We have to find her.'],['Roke','Ruskin, Cinder, Groth, and me. Four dragons, one search.'],['Cinder','The Shattered Shore! It\'s the door to the dragon After Realm.'],['Groth','Is Villinelle a friend... or an enemy? Nobody knows!'],['Roke','Something guards the way to the After Realm!']],
  bosses:[B('After Realm Guardian',GHOSTP,32,'ice','No living dragon may pass!')],end:['Villinelle','You found me, young dragons. Friend or foe? Today, a friend.']},
 {t:'9 Legion of Lava',lands:['castle','crestwood','crestwood','lava','lava'],stones:['Spy report','Lava map','Legion badge','Fortress key','Scarlet flame'],
  talk:[['Prince Lucas','The Legion of Lava is scaring Wrenly. We have to split up!'],['Groth','Cinder went to find the truth about Villinelle. It\'s up to us now!'],['Roke','Valos is an evil wizard. He wants to destroy all dragons!'],['Carron','He makes lava beasts from the fiery depths of Crestwood.'],['Prince Lucas','A lava beast! And Valos is right behind it!']],
  bosses:[B('Lava Beast',VALOS,22,'fire','ROOOAR!'),B('Valos',VALOS,34,'fire','Scarlet dragon! My Legion of Lava will scorch Wrenly!',1)],end:['Prince Lucas','Valos is running away! The Legion is beaten for now.']},
 {t:'10 Out of Darkness',lands:['castle','crestwood','shadow','coldfire','lava'],stones:['Royal shield stone','Crestwood lava rock','Enchanted lava rock','Coldfire cure crystal','Scarlet dragon flame'],
  talk:[['Prince Lucas','War is coming! Wrenly needs us, Ruskin.'],['Cinder','This is my home, Crestwood. We have to protect it!'],['Groth','The Shadow Hills dragons will fight with us!'],['Carron','Valos is turning neighbours against each other, and blaming the Dragons of Crestwood.'],['Villinelle','Valos and the Legion of Lava wait ahead. Only the scarlet dragon can stop him!']],
  bosses:[B('Valos',VALOS,30,'fire','Scarlet dragon! The Legion of Lava will rule Wrenly!',1),B('ShadowRot',SHADOWROT,44,'shadow','Valos was only my servant. Now face the shadow, little scarlet dragon!')],end:['Prince Lucas','You did it, Ruskin! The shadow is gone and Wrenly is safe!']},
 {t:'11 The Dead of Light',noRoke:1,lands:['castle','caves','penumbra','penumbra','penumbra'],stones:['Roke\'s scale','Light crystal','Penumbra map','Rescue rope','Roke rescued'],
  talk:[['Prince Lucas','The war is over, but Roke is still trapped in another realm!'],['Cinder','He\'s in the Penumbra. A monster rules that dark place.'],['Groth','It\'s so dark here! Keep your fire bright.'],['Roke','Ruskin? Is that you? Over here!'],['Cinder','The monster of the Penumbra! Save Roke!']],
  bosses:[B('Penumbra Monster',SHADOWROT,34,'shadow','No one leaves the Penumbra!')],end:['Roke','You came for me! Thank you, my friends.']},
 {t:'12 Restless Ruins',lands:['castle','trellis','trellis','tower','tower'],stones:['Trellis map','Tower key','Spell book','Wizard rune','Tower heart'],
  talk:[['Prince Lucas','A fallen wizard\'s tower is hidden in the forest of Trellis.'],['Groth','The trees in Trellis are so thick!'],['Carron','That tower hides old secrets. Be careful.'],['Cinder','Something sinister is lurking in the shadows!'],['Prince Lucas','The tower\'s lurker is awake! Fight it!']],
  bosses:[B('Tower Lurker',STONE,36,'shadow','These secrets are mine!')],end:['Carron','The tower\'s secrets are safe, and the ruins are quiet again.']},
 {t:'13 Exit Elsewhere',lands:['castle','camp','camp','caves','caves'],stones:['Camp badge','Friendship bracelet','Cavern torch','Cave map','Way out'],
  talk:[['Prince Lucas','Welcome to Camp Elsewhere! Have fun, Ruskin.'],['Groth','Old friends, new friends... camp is a lot!'],['Cinder','Don\'t get lost in the deep, dark cavern.'],['Roke','I hear something in the dark. Creatures from all over Wrenly!'],['Prince Lucas','ShadowRot is back! Find the way out!']],
  bosses:[B('Cavern Creeper',NIGHTP,28,'shadow','Lost in the dark forever!'),B('ShadowRot',SHADOWROT,48,'shadow','I am never truly gone, scarlet dragon!')],end:['Prince Lucas','We made it out! Ruskin, you\'re the best dragon in Wrenly!']}];
const JOURNEYS=[['Full journey (5 lands)',5],['Short journey (3 lands)',3]];
const PACES=[['Gentle',112,150],['Brave',148,128]]; // [label, scroll speed, gap size]
const LAND_LEN=2300;
const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mix=(a,b,t)=>{const x=hex(a),y=hex(b);return'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')+')'};

const EMBER={a:'#2f9c8f',b:'#24786e',c:'#4cc7b8',d:'#c9f4dd',e:'#2a8a7f',f:'#43bcad',g:'#5fd8c8',s:'#ffb347'};
function drawDragon(c,x,y,t,look,flap,fire,pal){const Q=pal||EMBER;
  c.save();c.translate(x,y);
  const w=Math.sin(t*(flap?13:8));
  // tail
  c.fillStyle=Q.a;c.beginPath();c.moveTo(-14,2);c.quadraticCurveTo(-34,4+w*3,-42,-6+w*4);c.quadraticCurveTo(-30,10,-12,10);c.fill();
  c.fillStyle=Q.s;c.beginPath();c.moveTo(-42,-6+w*4);c.lineTo(-50,-12+w*4);c.lineTo(-47,-1+w*4);c.closePath();c.fill();
  // back wing
  c.fillStyle=Q.b;c.beginPath();c.moveTo(-6,-6);c.lineTo(-20,-22-w*10);c.lineTo(4,-12);c.closePath();c.fill();
  // body
  const g=c.createLinearGradient(0,-14,0,14);g.addColorStop(0,Q.c);g.addColorStop(1,Q.a);
  c.fillStyle=g;c.beginPath();c.ellipse(0,2,20,13,0,0,7);c.fill();
  c.fillStyle=Q.d;c.beginPath();c.ellipse(3,8,13,6,0,0,7);c.fill();
  // spines
  c.fillStyle=Q.s;for(const sx of[-12,-5,2]){c.beginPath();c.moveTo(sx-3,-9);c.lineTo(sx,-15);c.lineTo(sx+3,-9);c.fill()}
  // legs
  c.fillStyle=Q.e;c.beginPath();c.ellipse(-6,13,4,3,0,0,7);c.ellipse(8,13,4,3,0,0,7);c.fill();
  // neck and head
  c.fillStyle=Q.f;c.beginPath();c.ellipse(16,-6,8,10,.5,0,7);c.fill();
  c.beginPath();c.ellipse(25,-12,11,9,0,0,7);c.fill();
  c.beginPath();c.ellipse(33,-9,7,5.5,0,0,7);c.fill();
  c.fillStyle='#1f6f66';c.beginPath();c.arc(37,-11,1.3,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(25,-15,3.6,0,7);c.fill();c.fillStyle='#16313a';c.beginPath();c.arc(26.2,-15,2,0,7);c.fill();
  c.fillStyle='#fff4d6';c.beginPath();c.moveTo(18,-19);c.lineTo(15,-27);c.lineTo(21,-20);c.moveTo(23,-20);c.lineTo(22,-29);c.lineTo(27,-21);c.fill();
  if(fire>0){c.fillStyle='#ffb347';c.globalAlpha=fire;c.beginPath();c.arc(42,-9,5,0,7);c.fill();c.globalAlpha=1}
  // rider
  if(look){c.save();c.translate(-1,-6);c.scale(.62,.62);A.drawAvatar(c,look,1,0,false);c.restore()}
  // front wing
  c.fillStyle=Q.g;c.beginPath();c.moveTo(-4,-4);c.quadraticCurveTo(-14,-26-w*14,-30,-30-w*16);c.quadraticCurveTo(-18,-14-w*6,-20,-6);c.quadraticCurveTo(-10,-8,-4,-4);c.fill();
  c.strokeStyle=Q.a;c.lineWidth=1.5;c.beginPath();c.moveTo(-4,-4);c.lineTo(-30,-30-w*16);c.stroke();
  c.restore()}
function drawGem(c,x,y,r,col,t){c.save();c.translate(x,y);c.rotate(Math.sin(t*3+x*.05)*.15);
  c.fillStyle=col;c.beginPath();c.moveTo(0,-r);c.lineTo(r*.85,-r*.2);c.lineTo(0,r);c.lineTo(-r*.85,-r*.2);c.closePath();c.fill();
  c.fillStyle='#ffffff99';c.beginPath();c.moveTo(0,-r);c.lineTo(r*.35,-r*.2);c.lineTo(0,r*.2);c.lineTo(-r*.35,-r*.2);c.closePath();c.fill();c.restore()}

// Bosses get angry under this part of their HP. FAN: the angles of a fire boss's fireballs, calm and angry. HURT: hearts a hit costs you.
const MAD=.5,FAN=[[-.18,0,.18],[-.3,-.1,.1,.3]],HURT=1;
// The numbers for the stat book (js/books.js)
A.STATS.skyrider={BOOKS,RIDES,MAD,FAN,HURT,draw:drawDragon,wizard:drawWizard};
A.register({
  id:'skyrider',name:'Skyrider Quest',tag:'Fly a little dragon across five lands to find the Queen\'s lost crown jewels.',
  blurb:'A storm has scattered the Queen of Brightvale\'s five crown jewels across the kingdom. Climb onto Ember, the smallest dragon in the royal roost, and fly through meadows, woods, snowy peaks and the sunset sea to the castle. Steer through rock gates, breathe fire on thorny brambles and grumpy storm crows, and grab every gem you can.',
  how:['Hold ▶ to fly forward and ◀ to fly back; ▲ ▼ to fly up and down. You only move when you press (pick "Ember flies by herself" for the old way)','Breathe fire with Space (or the Fire button)','Fire clears thorny brambles and storm crows','One crown jewel hides in each land','Bumping into something costs a heart; you have three','Pick a Dragon Kingdom of Wrenly book and your dragon: Ruskin, Roke, Groth or Cinder, each with a strength and a weakness. Every book has its own story, lands, magic stones and boss. Cinder and Groth fly with you'],
  pad:['left','up','down','right','jump'],jumpLabel:'Fire',topdown:true,
  fmt:s=>s+' pts',
  opts:[{key:'srJourney',label:'Journey',items:JOURNEYS.map(j=>j[0])},{key:'srPace',label:'Flying speed',items:PACES.map(p=>p[0])},{key:'srView',label:'View',items:['2D (side)','3D (behind your dragon)']},{key:'srMove',label:'Flying',items:['Only when I press ▶','Ember flies by herself']},{key:'srDragon',label:'Your dragon (Wrenly books)',items:['Ruskin: strong fire','Roke: extra hearts, slow','Groth: fastest, fewer hearts','Cinder: fast fire, short range']},{key:'srStory',label:'Story',items:['Brightvale (ride Ember)',...BOOKS.map(b=>'Wrenly book '+b.t)]}],
  thumb(c,w,h){const L=LANDS[0],g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,L.sky[0]);g.addColorStop(1,L.sky[1]);c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle=L.near;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,h-14-Math.sin(x*.06)*6);c.lineTo(w,h);c.fill();
    c.fillStyle=L.pc[0];c.fillRect(w-34,0,22,h*.28);c.fillRect(w-34,h*.72,22,h);c.fillStyle=L.pc[2];c.fillRect(w-36,h*.28-6,26,6);c.fillRect(w-36,h*.72,26,6);
    drawGem(c,w-23,h*.5,7,'#e0344c',0);
    c.save();c.translate(42,h*.52);c.scale(.75,.75);drawDragon(c,0,0,.3,A.S.look,true,1);c.restore();
    c.fillStyle='#ff8a1f';c.beginPath();c.arc(84,h*.45,7,0,7);c.fill();c.fillStyle='#ffe28a';c.beginPath();c.arc(85,h*.45,3.5,0,7);c.fill()},
  create(env){
    const vh=env.viewH,G=vh-38,st=env.stats;
    const lands=(JOURNEYS[A.opt('srJourney')]||JOURNEYS[0])[1],[,SPEED,GAP]=PACES[A.opt('srPace')]||PACES[0];
    const manual=A.opt('srMove')!==1,wr=A.opt('srStory')>=1,BK=BOOKS[Math.max(0,A.opt('srStory')-1)]||BOOKS[0],RD=wr?(BK.noRoke&&A.opt('srDragon')===1?RIDES[0]:RIDES[A.opt('srDragon')]||RIDES[0]):null,PAL=wr?{RUSKIN,ROKE,GROTH,CINDER}[RD[1]]:EMBER,LUCAS={body:'#3a5ad9',hat:'crown',face:'smile'},total=lands*LAND_LEN,v3=A.opt('srView')===1,AHEAD=v3?380:0;
    const dr={x:84,y:G*.45,vx:0,vy:0,r:15,inv:0,fire:0,cool:0};
    const steer=200*Math.min(1.25,st.speed||1)*(RD?RD[3]:1);
    let d=0,pre=1.3,done=false,endT=-1,cleared=false,hearts=3+(st.hearts||0)+(RD?RD[2]:0),gems=0,crows=0,brambles=0,jewels=0,t=0,shake=0;
    let lastGc=-1,obs=[],shots=[],parts=[],pops=[],nextSpawn=420,banner={txt:wr?BK.t.replace(/^\d+ /,''):LANDS[0].name,t:2.6},jewelPlaced=new Array(lands).fill(false);
    const landAt=dd=>Math.min(lands-1,Math.floor(dd/LAND_LEN));
    const say=(who,txt,tm=5)=>{if(RD&&RD[0]!=='Ruskin'){if(who===RD[0])who='Ruskin';txt=txt.replace(/Ruskin/g,RD[0])}return{who,txt,t:tm}};
    const ix=i=>lands===5?i:[0,2,4][i];const L=i=>{if(!wr)return LANDS[ix(i)];const l=WL[BK.lands[ix(i)]];return{...l,jewel:[BK.stones[ix(i)],l.c]}};const T=i=>BK.talk[ix(i)];
    let bossN=0,nextBoss=0,beaten=[];let talk=wr?say(T(0)[0],T(0)[1]):null,boss=null,bossDone=!wr,eshots=[];
    const pals=wr?[['Ruskin',RUSKIN],['Cinder',CINDER],['Groth',GROTH]].filter(p=>p[0]!==RD[0]).slice(0,2).map((p,i)=>({name:p[0],pal:p[1],x:40,y:G*(i?.6:.3),cd:1.5+i,fire:0,off:i?50:-50})):[];
    function pop(x,y,txt,col='#ffe48a'){pops.push({x,y,txt,col,t:0})}
    function spawn(){
      const li=landAt(d+W+AHEAD),local=(d+W+AHEAD)-li*LAND_LEN,x=W+40+AHEAD;
      if(d+W+AHEAD>total-500)return;
      if(!jewelPlaced[li]&&local>LAND_LEN*.5){jewelPlaced[li]=true;obs.push({k:'jewel',x,y:A.rnd(80,G-80),li});nextSpawn=d+260;return}
      const lvl=li/(Math.max(1,lands-1)),r=Math.random();
      const gate=(bram)=>{const lo=70+GAP/2,hi=G-GAP/2-30,gc=lastGc<0?A.rnd(lo,hi):A.clamp(lastGc+A.rnd(-130,130),lo,hi);lastGc=gc;const top=gc-GAP/2,bot=gc+GAP/2;
        obs.push({k:'pil',x,w:44,top,bot,li});
        if(bram)obs.push({k:'bram',x:x+2,w:40,top,bot,burn:0});
        else for(let i=0;i<3;i++)obs.push({k:'gem',x:x+22+(i-1)*34,y:gc})};
      if(r<.22)gate(false);
      else if(r<.22+.14+lvl*.12)gate(true);
      else if(r<.6+lvl*.12){const n=Math.random()<.35+lvl*.3?2:1;for(let i=0;i<n;i++){const y=A.rnd(50,G-50);obs.push({k:'crow',x:x+i*70,y,y0:y,ph:Math.random()*6,amp:A.rnd(10,34)})}}
      else{const y0=A.rnd(70,G-70),up=Math.random()<.5?1:-1;for(let i=0;i<6;i++)obs.push({k:'gem',x:x+i*26,y:y0-up*Math.sin(i/5*Math.PI)*50})}
      nextSpawn=d+A.rnd(230,320)*(SPEED/120)}
    const rectHit=(x,y,r,rx,ry,rw,rh)=>{const cx=A.clamp(x,rx,rx+rw),cy=A.clamp(y,ry,ry+rh);return(cx-x)**2+(cy-y)**2<r*r};
    function hurt(){if(dr.inv>0||done)return;hearts-=HURT;dr.inv=1.7;shake=.35;A.sfx('hit');A.puff(parts,dr.x,dr.y,12,'#4cc7b8',200);
      pop(dr.x,dr.y-30,hearts>0?'Ouch!':'Oh no!','#ff8a8a');
      if(hearts<=0)end(false)}
    function end(ok){if(done)return;done=true;cleared=ok;endT=ok?1.6:1.1;
      if(ok){A.sfx('win');pop(W/2,G*.4,'Home to the castle!')}else A.sfx('lose')}
    function finish(){const bonus=cleared?hearts*5:0,score=gems+crows*3+brambles*2+jewels*10+bonus+beaten.length*30;
      env.finish({score,big:score+' pts',cleared,
        title:wr?(cleared?'Book '+BK.t+': done!':'Ruskin needs a rest'):cleared?(jewels===lands?'All the crown jewels!':'You reached the castle!'):'Ember needs a rest',
        lines:[(wr?(beaten.length?'You beat '+beaten.join(' and ')+'!  ·  ':'')+`Magic stones ${jewels}/${lands}`:`Crown jewels ${jewels}/${lands}`)+`  ·  gems ${gems}`,`Storm crows ${crows}  ·  brambles burned ${brambles}`+(cleared?`  ·  hearts bonus ${bonus}`:'')],
        gold:Math.round(score*.5)+(cleared?15:0)+(cleared&&jewels===lands?10:0),delay:600})}
    // 3D view: the camera rides behind Ember looking ahead. Distance ahead = the side view's x; height = its y.
    function dragonBack(c,x,y,s,flap,fire,pal,rider=true){const Q=pal||EMBER;c.save();c.translate(x,y);c.scale(s,s);const w=Math.sin(t*(flap?13:8));
      c.fillStyle=Q.a;c.beginPath();c.moveTo(-5,8);c.quadraticCurveTo(-2,30,8+w*4,40);c.quadraticCurveTo(4,26,6,8);c.fill();
      for(const sd of[-1,1]){c.fillStyle=Q.g;c.beginPath();c.moveTo(sd*8,-4);c.quadraticCurveTo(sd*30,-26-w*16,sd*54,-14-w*20);c.quadraticCurveTo(sd*34,-2,sd*10,6);c.fill();c.strokeStyle=Q.a;c.lineWidth=1.5;c.beginPath();c.moveTo(sd*8,-4);c.lineTo(sd*54,-14-w*20);c.stroke()}
      const g=c.createLinearGradient(0,-14,0,14);g.addColorStop(0,Q.c);g.addColorStop(1,Q.a);c.fillStyle=g;c.beginPath();c.ellipse(0,2,15,14,0,0,7);c.fill();
      c.fillStyle=Q.s;for(const sy of[-8,-1,6]){c.beginPath();c.moveTo(-3,sy);c.lineTo(0,sy-6);c.lineTo(3,sy);c.fill()}
      c.fillStyle=Q.f;c.beginPath();c.ellipse(0,-20,9,8,0,0,7);c.fill();c.fillStyle='#fff4d6';c.beginPath();c.moveTo(-6,-25);c.lineTo(-9,-34);c.lineTo(-2,-27);c.moveTo(6,-25);c.lineTo(9,-34);c.lineTo(2,-27);c.fill();
      if(fire>0){c.globalAlpha=fire;c.fillStyle='#ffb347';c.beginPath();c.arc(0,-30,6,0,7);c.fill();c.globalAlpha=1}
      if(rider){if(wr){c.save();c.translate(0,4);c.scale(.55,.55);A.drawAvatar(c,LUCAS,1,0,false);c.restore()}c.save();c.translate(0,-2);c.scale(.62,.62);A.drawAvatar(c,env.look,1,0,false);c.restore()}c.restore()}
    function storyUI(c,vh){
      if(boss){const bw=W-80;c.fillStyle='#0e2f3acc';c.beginPath();c.roundRect(40,26,bw,12,6);c.fill();c.fillStyle='#ff5a1f';c.beginPath();c.roundRect(40,26,Math.max(6,bw*boss.hp/boss.max),12,6);c.fill();c.font='800 10px Nunito,sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(boss.name.toUpperCase(),W/2,36)}
      if(talk&&pre<=0){const y=vh-74;c.globalAlpha=Math.min(1,talk.t*2);c.fillStyle='#0e2f3ae0';c.beginPath();c.roundRect(12,y,W-24,58,12);c.fill();c.strokeStyle='#ffc93c';c.lineWidth=2;c.stroke();
        c.textAlign='left';c.font='400 14px "Lilita One",sans-serif';c.fillStyle=BK.bosses.some(b=>b.name===talk.who)?'#ff8a5a':'#ffc93c';c.fillText(talk.who,24,y+20);c.font='700 12px Nunito,sans-serif';c.fillStyle='#fff';
        const words=talk.txt.split(' ');let line='',ly=y+37;for(const w2 of words){if(c.measureText(line+w2).width>W-52){c.fillText(line,24,ly);line='';ly+=15}line+=w2+' '}c.fillText(line,24,ly);c.globalAlpha=1;c.textAlign='center'}}
    function draw3d(c,vh){
      const li=landAt(d),Lc=L(li),local=d-li*LAND_LEN,prev=li>0?L(li-1):Lc,f=Math.min(1,local/350),col=(k,i)=>i===undefined?mix(prev[k],Lc[k],f):mix(prev[k][i],Lc[k][i],f);
      const camX=dr.x-150,camY=dr.y-34,FOC=170,hz=vh*.42,FAR=AHEAD+W+60,HW=150;
      const P=(wx,wy,lat=0)=>{const z=wx-camX;if(z<12)return null;const k=FOC/z;return{x:W/2+lat*k,y:hz+(wy-camY)*k,k,z}};
      c.save();if(shake>0)c.translate(A.rnd(-3,3),A.rnd(-3,3));
      const g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,col('sky',0));g.addColorStop(1,col('sky',1));c.fillStyle=g;c.fillRect(-5,-5,W+10,hz+6);
      c.fillStyle='#fff3b8';c.globalAlpha=.85;c.beginPath();c.arc(W*.72,hz*.35,22,0,7);c.fill();c.globalAlpha=1;
      // far hills on the horizon
      for(const[amp,cl,sp]of[[34,col('far'),.05],[18,col('near'),.12]]){c.fillStyle=cl;c.beginPath();c.moveTo(-5,hz+1);for(let x=-5;x<=W+5;x+=6){const wx=x+d*sp;c.lineTo(x,hz-amp*(.6+.4*Math.sin(wx*.03)+.3*Math.sin(wx*.071)))}c.lineTo(W+5,hz+1);c.fill()}
      // ground plane with stripes rushing toward you
      const gy=P(camX+2000,G);c.fillStyle=col('ground');c.fillRect(-5,hz,W+10,vh-hz+5);
      c.fillStyle=col('edge');for(let i=0;i<28;i++){const wx=Math.floor((camX+20)/60)*60+i*60-(d%60);const a=P(wx,G),b=P(wx+30,G);if(!a||!b)continue;const hw1=HW*3*a.k,hw2=HW*3*b.k;c.globalAlpha=.35;c.beginPath();c.moveTo(W/2-hw1,a.y);c.lineTo(W/2+hw1,a.y);c.lineTo(W/2+hw2,b.y);c.lineTo(W/2-hw2,b.y);c.fill()}c.globalAlpha=1;
      // flight lane edges
      c.strokeStyle='#ffffff40';c.lineWidth=2;for(const sd of[-1,1]){const a=P(camX+30,G,sd*HW),b=P(camX+FAR,G,sd*HW);if(a&&b){c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}
      // castle far ahead near the end
      const cz=total-d+dr.x+W*.62;{const q=P(cz,G);if(q&&q.z<FAR+400){c.save();c.translate(q.x,q.y);c.scale(q.k*2.2,q.k*2.2);c.fillStyle='#d9d2e8';c.fillRect(-60,-110,120,110);for(const tx of[-70,50]){c.fillRect(tx,-150,20,150);c.fillStyle='#8a5bc0';c.beginPath();c.moveTo(tx-4,-150);c.lineTo(tx+10,-180);c.lineTo(tx+24,-150);c.fill();c.fillStyle='#d9d2e8'}c.fillStyle='#4d3f80';c.beginPath();c.roundRect(-16,-46,32,46,[16,16,0,0]);c.fill();c.restore()}}
      // everything in the world, far to near
      const items=[];for(const o of obs)items.push({z:o.x+(o.w||0)/2,o});for(const s2 of shots)items.push({z:s2.x,s:s2});items.push({z:dr.x,me:1});for(const q of pals)items.push({z:q.x,pal:q});if(boss)items.push({z:boss.x,boss:1});for(const e of eshots)items.push({z:e.x,es:e});
      items.sort((a,b)=>b.z-a.z);
      for(const it of items){
        if(it.me){if(!(dr.inv>0&&Math.floor(t*12)%2)){const q=P(dr.x,dr.y);if(q){c.fillStyle='#0003';const sh=P(dr.x,G);if(sh){c.beginPath();c.ellipse(sh.x,sh.y,26*sh.k,7*sh.k,0,0,7);c.fill()}dragonBack(c,q.x,q.y,q.k*.95,dr.vy<-20||pre<=0,dr.fire,PAL)}}continue}
        if(it.pal){const q2=it.pal,q=P(q2.x,q2.y,q2.off*1.4);if(q){dragonBack(c,q.x,q.y,q.k*.65,true,q2.fire,q2.pal,false);c.font='800 10px Nunito,sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(q2.name,q.x,q.y-40*q.k)}continue}
        if(it.boss){const q=P(boss.x,boss.y);if(q&&boss.wiz){c.save();c.shadowColor=boss.glow;c.shadowBlur=20;drawWizard(c,q.x,q.y-10*q.k,q.k*1.9,t,boss.hurt>0,boss.cd<.3);c.restore()}else if(q){c.save();c.shadowColor=boss.glow;c.shadowBlur=20;dragonBack(c,q.x,q.y,q.k*(boss.big?2.2:1.8),true,boss.cd<.3?1:0,boss.hurt>0?CINDER:boss.pal,false);c.restore();c.fillStyle=boss.glow;c.beginPath();c.arc(q.x-5*q.k*1.8,q.y-21*q.k*1.8,2.5*q.k*1.8,0,7);c.arc(q.x+5*q.k*1.8,q.y-21*q.k*1.8,2.5*q.k*1.8,0,7);c.fill()}continue}
        if(it.es){const q=P(it.es.x,it.es.y);if(q){c.fillStyle=it.es.ice?'#5a9ad8':it.es.shadow?'#3a1f5a':'#ff3a1f';c.beginPath();c.arc(q.x,q.y,9*q.k,0,7);c.fill();c.fillStyle=it.es.ice?'#e4f6ff':it.es.shadow?'#7aff6a':'#ffd27a';c.beginPath();c.arc(q.x,q.y,4.5*q.k,0,7);c.fill()}continue}
        if(it.s){const q=P(it.s.x,it.s.y);if(q){c.fillStyle='#ff6a1f';c.beginPath();c.arc(q.x,q.y,9*q.k,0,7);c.fill();c.fillStyle='#ffd27a';c.beginPath();c.arc(q.x,q.y,4.5*q.k,0,7);c.fill()}continue}
        const o=it.o,fade=Math.max(0,Math.min(1,(FAR-(o.x-camX))/180));c.globalAlpha=fade;
        if(o.k==='pil'){const P2=L(o.li),pc=P2.pc,a=P(o.x,0);if(a){const k=a.k,x0=W/2-HW*k,x1=W/2+HW*k,yt=hz+(o.top-camY)*k,yb=hz+(o.bot-camY)*k,yg=hz+(G-camY)*k,ytop=hz+(-400-camY)*k;
            const b=P(o.x+o.w,0),k2=b?b.k:k;
            // side faces for depth
            c.fillStyle=pc[1];for(const sd of[-1,1]){const xa=W/2+sd*HW*k,xb=W/2+sd*HW*k2;c.beginPath();c.moveTo(xa,ytop);c.lineTo(xb,hz+(-400-camY)*k2);c.lineTo(xb,hz+(o.top-camY)*k2);c.lineTo(xa,yt);c.fill();c.beginPath();c.moveTo(xa,yb);c.lineTo(xb,hz+(o.bot-camY)*k2);c.lineTo(xb,hz+(G-camY)*k2);c.lineTo(xa,yg);c.fill()}
            c.fillStyle=pc[0];c.fillRect(x0,ytop,x1-x0,yt-ytop);c.fillRect(x0,yb,x1-x0,yg-yb);
            c.fillStyle=pc[2];c.fillRect(x0-4*k,yt-8*k,x1-x0+8*k,8*k);c.fillRect(x0-4*k,yb,x1-x0+8*k,8*k);
            c.strokeStyle='#00000022';c.lineWidth=Math.max(1,2*k);for(let y=yt-30*k;y>ytop;y-=30*k){c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()}for(let y=yb+30*k;y<yg;y+=30*k){c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()}}}
        else if(o.k==='bram'){const a=P(o.x,0);if(a){const k=a.k,x0=W/2-HW*k,x1=W/2+HW*k,yt=hz+(o.top-camY)*k,yb=hz+(o.bot-camY)*k;c.globalAlpha*=o.burn>0?o.burn/.45:1;
            c.fillStyle=o.burn>0?'#ff8a1f':'#4f6b2acc';c.fillRect(x0,yt,x1-x0,yb-yt);c.strokeStyle=o.burn>0?'#ffd27a':'#7a3f2a';c.lineWidth=Math.max(1,3*k);
            for(let i=0;i<7;i++){const xx=x0+(x1-x0)*i/6;c.beginPath();c.moveTo(xx,yt);c.quadraticCurveTo(xx+12*k,(yt+yb)/2,xx,yb);c.stroke()}}}
        else if(o.k==='gem'){const q=P(o.x,o.y);if(q)drawGem(c,q.x,q.y,8*q.k,'#3fd4ff',t)}
        else if(o.k==='jewel'){const q=P(o.x,o.y);if(q){const J=L(o.li).jewel,gl=c.createRadialGradient(q.x,q.y,2,q.x,q.y,34*q.k);gl.addColorStop(0,J[1]+'aa');gl.addColorStop(1,J[1]+'00');c.fillStyle=gl;c.beginPath();c.arc(q.x,q.y,34*q.k,0,7);c.fill();drawGem(c,q.x,q.y,15*q.k,J[1],t)}}
        else if(o.k==='crow'){const q=P(o.x,o.y,Math.sin(o.ph)*20);if(q){const fl=Math.sin(t*14+o.ph);c.save();c.translate(q.x,q.y);c.scale(q.k,q.k);
            c.fillStyle='#4a3d66';for(const sd of[-1,1]){c.beginPath();c.moveTo(sd*6,-2);c.lineTo(sd*24,-10-fl*8);c.lineTo(sd*20,4);c.fill()}
            c.fillStyle='#3a2f52';c.beginPath();c.arc(0,0,11,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-4,-3,3,0,7);c.arc(4,-3,3,0,7);c.fill();c.fillStyle='#e0344c';c.beginPath();c.arc(-4,-3,1.5,0,7);c.arc(4,-3,1.5,0,7);c.fill();
            c.fillStyle='#ffb347';c.beginPath();c.moveTo(-3,2);c.lineTo(0,8);c.lineTo(3,2);c.fill();c.restore()}}
        c.globalAlpha=1}
      // sparks and pops, placed in the 3D world
      for(const p of parts){const q=P(p.x,p.y);if(!q)continue;c.globalAlpha=Math.max(0,Math.min(1,p.life/(p.max||.5)));c.fillStyle=p.c||p.col||'#fff';c.beginPath();c.arc(q.x,q.y,Math.max(1,(p.r||3)*q.k),0,7);c.fill()}c.globalAlpha=1;
      c.textAlign='center';c.font='400 20px "Lilita One",sans-serif';
      for(const p of pops){const q=P(p.x,p.y)||{x:W/2,y:vh*.4};c.globalAlpha=Math.max(0,1-p.t);c.lineWidth=5;c.strokeStyle='#0e2f3a';c.strokeText(p.txt,q.x,q.y-p.t*30);c.fillStyle=p.col;c.fillText(p.txt,q.x,q.y-p.t*30)}c.globalAlpha=1;
      // height meter on the side, so you know where the gap is
      c.fillStyle='#0e2f3a55';c.beginPath();c.roundRect(W-18,40,8,vh-100,4);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.arc(W-14,40+(dr.y/G)*(vh-100),6,0,7);c.fill();
      const pw=W-40;c.fillStyle='#0e2f3a66';c.beginPath();c.roundRect(20,10,pw,8,4);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.roundRect(20,10,Math.max(8,pw*Math.min(1,d/total)),8,4);c.fill();
      for(let i=1;i<lands;i++){c.fillStyle='#ffffffaa';c.fillRect(20+pw*i/lands-1,8,2,12)}
      c.restore();
      const big=(txt,s,y)=>{c.font=`400 ${s}px "Lilita One",sans-serif`;c.lineWidth=6;c.strokeStyle='#0e2f3a';c.strokeText(txt,W/2,y);c.fillStyle='#ffc93c';c.fillText(txt,W/2,y)};
      if(pre>0)big(pre>.45?'Ready...':'Fly!',44,vh*.4);
      else if(banner.t>0&&!done){c.globalAlpha=Math.min(1,banner.t);big(banner.txt,28,56);c.globalAlpha=1}storyUI(c,vh)}
    return{
      update(dt){t+=dt;parts=A.stepParts(parts,dt,300);pops=pops.filter(p=>(p.t+=dt)<1.1);if(banner.t>0)banner.t-=dt;if(shake>0)shake-=dt;
        if(pre>0){pre-=dt;env.pressed();if(pre<=0)A.sfx('go');return}
        if(done){env.pressed();if((endT-=dt)<=0&&endT>-1){endT=-9;finish()}if(cleared){dr.x+=120*dt;dr.y+=(G*.45-dr.y)*dt*2}return}
        const k=env.keys;
        const ty=(k.down?1:0)-(k.up?1:0),tx=(k.right?1:0)-(k.left?1:0);
        dr.vy+=(ty*steer-dr.vy)*Math.min(1,dt*9);if(manual)dr.vx=0;else dr.vx+=(tx*150-dr.vx)*Math.min(1,dt*9);
        dr.y=A.clamp(dr.y+dr.vy*dt,22,G-18);dr.x=A.clamp(dr.x+dr.vx*dt,34,210);
        dr.inv=Math.max(0,dr.inv-dt);dr.cool-=dt;dr.fire=Math.max(0,dr.fire-dt*4);
        let firedNow=false;if(env.pressed()&&dr.cool<=0&&shots.filter(q=>!q.pal).length<(RD?RD[6]:3)){shots.push({x:dr.x+40,y:dr.y-9,t:0,mx:RD?dr.x+40+RD[7]:W+30,dmg:RD?RD[8]:1});dr.cool=RD?RD[5]:.28;dr.fire=1;firedNow=true;A.sfx('zap')}
        const before=landAt(d),d0=d;d=manual?Math.max(0,d+SPEED*dt*(RD?RD[4]:1)*(tx>0?1.25:tx<0?-.7:0)):d+SPEED*dt;const now=landAt(d);
        if(now!==before){banner={txt:L(now).name,t:2.4};A.sfx('level');if(wr)talk=say(T(now)[0],T(now)[1])}
        if(talk&&(talk.t-=dt)<=0)talk=null;
        if(d>=nextSpawn)spawn();
        const mv=d-d0;
        for(const o of obs){o.x-=mv;if(o.k==='crow'){o.x-=55*dt;o.ph+=dt*3;o.y=o.y0+Math.sin(o.ph)*o.amp}if(o.burn>0)o.burn-=dt}
        for(const s of shots){s.x+=(SPEED+320)*dt;s.t+=dt;if(Math.random()<.5)parts.push({x:s.x-6,y:s.y+A.rnd(-3,3),vx:-40,vy:A.rnd(-20,20),life:.3,max:.3,c:'#ffb347',r:3})}
        for(const s of shots){if(s.dead)continue;
          for(const o of obs){if(o.dead)continue;
            if(o.k==='crow'&&(o.x-s.x)**2+(o.y-s.y)**2<20*20){o.dead=s.dead=true;crows++;A.puff(parts,o.x,o.y,10,'#5a4a7a',180);A.sfx('stomp');pop(o.x,o.y-16,'+3');break}
            if(o.k==='bram'&&!o.burn&&s.x>o.x-6&&s.x<o.x+o.w&&s.y>o.top&&s.y<o.bot){o.burn=.45;s.dead=true;brambles++;A.puff(parts,o.x+o.w/2,(o.top+o.bot)/2,14,'#ff8a1f',200);A.sfx('boom');pop(o.x+20,o.top+20,'+2');break}}}
        shots=shots.filter(s=>!s.dead&&s.x<Math.min(W+30,s.mx||W+30));
        for(const o of obs){if(o.dead)continue;
          if(o.k==='gem'&&(o.x-dr.x)**2+(o.y-dr.y)**2<24*24){o.dead=true;gems++;A.sfx('coin')}
          else if(o.k==='jewel'&&(o.x-dr.x)**2+(o.y-dr.y)**2<30*30){o.dead=true;jewels++;A.sfx('rare');const J=L(o.li).jewel;A.puff(parts,o.x,o.y,18,J[1],220);pop(o.x,o.y-26,`${J[0]} found! (${jewels}/${lands})`,'#fff3b0')}
          else if(o.k==='crow'&&(o.x-dr.x)**2+(o.y-dr.y)**2<(dr.r+11)**2)hurt();
          else if(o.k==='pil'&&(rectHit(dr.x,dr.y,dr.r,o.x,-50,o.w,o.top+50)||rectHit(dr.x,dr.y,dr.r,o.x,o.bot,o.w,G-o.bot+50)))hurt();
          else if(o.k==='bram'&&!o.burn&&rectHit(dr.x,dr.y,dr.r,o.x,o.top,o.w,o.bot-o.top))hurt()}
        obs=obs.filter(o=>!o.dead&&!(o.k==='bram'&&o.burn<0)&&o.x>-80);
        // Cinder and Groth fly beside you and breathe fire at crows and brambles
        for(const q of pals){q.x+=(dr.x-46-q.x)*Math.min(1,dt*3);q.y+=(A.clamp(dr.y+q.off,30,G-30)-q.y)*Math.min(1,dt*2.5);q.cd-=dt;q.fire=Math.max(0,q.fire-dt*4);
          if(q.cd<=0&&(!manual||firedNow)&&obs.some(o=>(o.k==='crow'&&o.x>q.x&&o.x<q.x+260&&Math.abs(o.y-q.y)<40)||(o.k==='bram'&&!o.burn&&o.x>q.x&&o.x<q.x+240&&q.y>o.top&&q.y<o.bot))){shots.push({x:q.x+30,y:q.y-6,t:0,pal:1});q.cd=2.2;q.fire=1}}
        // Valos, leader of the Legion of Lava, waits at the end
        if(wr&&!bossDone&&d>=total-260){d=total-260;
          if(!boss&&(nextBoss-=dt)<=0){const D=BK.bosses[bossN],sr=D.kind!=='fire';boss={sr,kind:D.kind,name:D.name,x:W-70,y:G*.4,hp:D.hp,max:D.hp,t:0,cd:1.6,hurt:0,pal:D.pal,glow:D.kind==='ice'?'#9ad8ff':D.kind==='fire'?'#ff5a1f':'#7aff6a',big:bossN===BK.bosses.length-1&&BK.bosses.length>1,wiz:D.wiz};banner={txt:boss.name+'!',t:2.4};
            talk={who:D.name,txt:D.line,t:4.5};A.sfx('boom')}
          if(boss){boss.t+=dt;boss.hurt=Math.max(0,boss.hurt-dt);const mad=boss.hp<boss.max*MAD;
            boss.y=G*.45+Math.sin(boss.t*(mad?1.8:1.2))*G*.32;if(boss.sr)boss.x=W-70+Math.sin(boss.t*.7)*30;boss.cd-=dt;
            if(boss.cd<=0){const a=Math.atan2(dr.y-boss.y,dr.x-boss.x);
              if(!boss.sr){boss.cd=mad?.75:1.05;const n=FAN[mad?1:0];for(const da of n)eshots.push({x:boss.x-30,y:boss.y-8,vx:Math.cos(a+da)*210,vy:Math.sin(a+da)*210});
                if(mad&&Math.random()<.4)for(let i=0;i<5;i++)eshots.push({x:boss.x-20,y:boss.y,vx:-160,vy:-260+i*130,meteor:1})}
              else{boss.cd=mad?.7:1;const pick=Math.floor(boss.t*1.3)%3;
                if(pick===0){for(let i=0;i<7;i++){const da=-.6+i*.2;eshots.push({x:boss.x-30,y:boss.y-8,vx:Math.cos(a+da)*190,vy:Math.sin(a+da)*190,shadow:1,ice:boss.kind==='ice'})}}
                else if(pick===1){for(let i=0;i<(mad?3:2);i++)eshots.push({x:boss.x-30,y:boss.y-8+i*20,vx:-90,vy:0,home:1,shadow:1,life:4,ice:boss.kind==='ice'})}
                else{const gap=A.rnd(80,G-80);for(let y=20;y<G;y+=34)if(Math.abs(y-gap)>60)eshots.push({x:boss.x-10,y,vx:-200,vy:0,shadow:1,wall:1,ice:boss.kind==='ice'})}}
              A.sfx('zap')}
            for(const sh of shots){if(!sh.dead&&(sh.x-boss.x)**2+(sh.y-boss.y)**2<38*38){sh.dead=true;boss.hp-=sh.dmg||1;boss.hurt=.15;A.puff(parts,sh.x,sh.y,6,boss.glow,120);
              if(boss.hp<=0){A.puff(parts,boss.x,boss.y,30,boss.glow,260);eshots=[];
                beaten.push(boss.name);
                if(bossN<BK.bosses.length-1){A.sfx('level');pop(W/2,G*.35,boss.name+' is beaten!','#fff3b0');hearts=Math.min(hearts+1,4+(st.hearts||0));talk={who:RD&&RD[0]==='Cinder'?'Groth':'Cinder',txt:boss.name+' is down! But wait... something else is coming. Here, take a heart!',t:4};bossN++;nextBoss=3;boss=null}
                else{bossDone=true;A.sfx('record');pop(W/2,G*.35,boss.name+' is beaten!','#d9ffd0');talk=say(BK.end[0],BK.end[1],4);boss=null;const S=A.S;S.wrenly=S.wrenly||[];const bn=BOOKS.indexOf(BK)+1;if(!S.wrenly.includes(bn)){S.wrenly.push(bn);A.save()}}
                break}}}}}
        for(const e of eshots){if(e.home){const a=Math.atan2(dr.y-e.y,dr.x-e.x);e.vx+=(Math.cos(a)*140-e.vx)*dt*1.5;e.vy+=(Math.sin(a)*140-e.vy)*dt*1.5;if((e.life-=dt)<=0)e.dead=true}if(e.meteor)e.vy+=300*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;if((e.x-dr.x)**2+(e.y-dr.y)**2<(dr.r+7)**2){e.dead=true;hurt()}}
        eshots=eshots.filter(e=>!e.dead&&e.x>-20&&e.y>-200&&e.y<G+20);
        for(const sh of shots)for(const e of eshots)if(e.home&&!sh.dead&&(sh.x-e.x)**2+(sh.y-e.y)**2<16*16){e.dead=sh.dead=true;A.puff(parts,e.x,e.y,6,'#7aff6a',90)}
        if(d>=total)end(true)},
      canMath(){return !done&&!obs.some(o=>o.k!=='gem'&&o.k!=='jewel'&&o.x>dr.x-40&&o.x<dr.x+190)},
      hud(){return[['hearts',String(Math.max(0,hearts))],['gems',String(gems)],[wr?'stones':'jewels',`${jewels}/${lands}`]]},
      get dbg(){return{get boss(){return boss},pals,dr,obs,shots,get d(){return d},total,get hearts(){return hearts},get jewels(){return jewels},get gems(){return gems},get done(){return done},get cleared(){return cleared},lands,speed:SPEED,gap:GAP,G}},
      draw(c,vh){if(v3){draw3d(c,vh);return}
        const li=landAt(d),Lc=L(li),local=d-li*LAND_LEN,prev=li>0?L(li-1):Lc,f=Math.min(1,local/350),col=(k,i)=>i===undefined?mix(prev[k],Lc[k],f):mix(prev[k][i],Lc[k][i],f);
        c.save();if(shake>0)c.translate(A.rnd(-3,3),A.rnd(-3,3));
        const g=c.createLinearGradient(0,0,0,G);g.addColorStop(0,col('sky',0));g.addColorStop(1,col('sky',1));c.fillStyle=g;c.fillRect(-5,-5,W+10,vh+10);
        // sun or moon
        c.fillStyle=li===lands-1&&lands>1?'#fff6dc':'#fff3b8';c.globalAlpha=.85;c.beginPath();c.arc(290,70,26,0,7);c.fill();c.globalAlpha=1;
        // clouds
        c.fillStyle='#ffffffb0';for(let i=0;i<5;i++){const cx=((i*157-d*.15)%(W+160)+W+160)%(W+160)-80,cy=40+(i*53)%(G*.4);for(const[dx,dy,r]of[[0,0,16],[16,-6,20],[34,0,15]]){c.beginPath();c.arc(cx+dx,cy+dy,r,0,7);c.fill()}}
        // hills
        const hills=(off,amp,base,colr,sp)=>{c.fillStyle=colr;c.beginPath();c.moveTo(-5,G+2);for(let x=-5;x<=W+5;x+=6){const wx=x+d*sp;c.lineTo(x,base-amp*(.6*Math.sin(wx*.011+off)+.4*Math.sin(wx*.027+off*2)))}c.lineTo(W+5,G+2);c.fill()};
        hills(1,46,G-60,col('far'),.25);hills(4,30,G-22,col('near'),.5);
        // ground
        c.fillStyle=col('ground');c.fillRect(-5,G,W+10,vh-G+5);c.fillStyle=col('edge');c.fillRect(-5,G,W+10,4);
        if(Lc.pil==='stack'){c.strokeStyle='#ffffff70';c.lineWidth=2;for(let i=0;i<8;i++){const x=((i*60-d*1.1)%(W+60)+W+60)%(W+60)-30;c.beginPath();c.arc(x,G+14+(i%2)*10,8,Math.PI*1.1,Math.PI*1.9);c.stroke()}}
        else{c.fillStyle='#00000018';for(let i=0;i<10;i++){const x=((i*44-d)%(W+44)+W+44)%(W+44)-22;c.fillRect(x,G+10+(i%3)*8,14,3)}}
        // castle at the end of the journey
        const cx=W*.62+(total-d);if(cx<W+120){c.save();c.translate(cx,G);c.fillStyle='#d9d2e8';c.fillRect(-60,-110,120,110);
          for(const tx of[-70,50]){c.fillRect(tx,-150,20,150);c.fillStyle='#8a5bc0';c.beginPath();c.moveTo(tx-4,-150);c.lineTo(tx+10,-180);c.lineTo(tx+24,-150);c.fill();c.fillStyle='#d9d2e8'}
          for(let i=0;i<6;i++)c.fillRect(-60+i*22,-122,12,12);c.fillStyle='#4d3f80';c.beginPath();c.roundRect(-16,-46,32,46,[16,16,0,0]);c.fill();
          c.fillStyle='#ffc93c';c.beginPath();c.moveTo(-60,-110);c.lineTo(-60,-140);c.lineTo(-40,-133);c.lineTo(-60,-126);c.fill();c.restore()}
        // gates and brambles
        for(const o of obs){if(o.k!=='pil')continue;const P=L(o.li),pc=P.pc;
          const col1=(y0,y1,cap)=>{c.fillStyle=pc[0];c.fillRect(o.x,y0,o.w,y1-y0);c.fillStyle=pc[1];c.fillRect(o.x+o.w-9,y0,9,y1-y0);
            if(P.pil==='tree'){c.fillStyle=pc[2];c.beginPath();c.ellipse(o.x+o.w/2,cap,o.w*.85,16,0,0,7);c.fill();c.fillStyle='#ffffff30';c.beginPath();c.ellipse(o.x+o.w/2-8,cap-4,12,6,0,0,7);c.fill()}
            else if(P.pil==='ice'){c.fillStyle=pc[2];c.fillRect(o.x-3,cap-5,o.w+6,10);c.fillStyle=pc[0];const dn=cap<y1?1:-1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(o.x+i*11,cap+5*dn);c.lineTo(o.x+i*11+5.5,cap+(16+(i%2)*6)*dn);c.lineTo(o.x+i*11+11,cap+5*dn);c.fill()}}
            else if(P.pil==='tower'){c.fillStyle=pc[2];c.fillRect(o.x-4,cap-6,o.w+8,12);for(let i=0;i<4;i++)c.fillRect(o.x-4+i*14,cap+(cap<y1?-14:6),8,8);c.fillStyle='#4d3f80';c.fillRect(o.x+16,(y0+y1)/2-10,10,16)}
            else{c.fillStyle=pc[2];c.beginPath();c.roundRect(o.x-4,cap-7,o.w+8,14,6);c.fill()}};
          col1(-10,o.top,o.top-4);col1(o.bot,G+4,o.bot+4)}
        for(const o of obs){if(o.k!=='bram')continue;const a=o.burn>0?o.burn/.45:1;c.save();c.globalAlpha=a;
          c.fillStyle=o.burn>0?'#ff8a1f':'#4f6b2a';c.fillRect(o.x+4,o.top,o.w-8,o.bot-o.top);
          c.strokeStyle=o.burn>0?'#ffd27a':'#7a3f2a';c.lineWidth=3;for(let y=o.top+8;y<o.bot;y+=16){c.beginPath();c.moveTo(o.x+2,y);c.quadraticCurveTo(o.x+o.w/2,y+12,o.x+o.w-2,y);c.stroke();
            c.fillStyle='#e8e0c0';for(const tx of[8,20,32]){c.beginPath();c.moveTo(o.x+tx,y+3);c.lineTo(o.x+tx+3,y-4);c.lineTo(o.x+tx+6,y+3);c.fill()}}
          c.restore()}
        // gems, jewels, crows
        for(const o of obs){
          if(o.k==='gem')drawGem(c,o.x,o.y,8,'#3fd4ff',t);
          else if(o.k==='jewel'){const J=L(o.li).jewel,gl=c.createRadialGradient(o.x,o.y,2,o.x,o.y,34);gl.addColorStop(0,J[1]+'aa');gl.addColorStop(1,J[1]+'00');c.fillStyle=gl;c.beginPath();c.arc(o.x,o.y,34,0,7);c.fill();
            drawGem(c,o.x,o.y+Math.sin(t*3)*4,15,J[1],t);c.fillStyle='#fff';for(let i=0;i<3;i++){const a=t*2+i*2.1;c.fillRect(o.x+Math.cos(a)*22-1.5,o.y+Math.sin(a)*22-1.5,3,3)}}
          else if(o.k==='crow'){const fl=Math.sin(t*14+o.ph)*7;c.save();c.translate(o.x,o.y);
            c.fillStyle='#4a3d66';c.beginPath();c.moveTo(0,-2);c.lineTo(10,-12-fl);c.lineTo(14,-2);c.fill();
            c.fillStyle='#3a2f52';c.beginPath();c.ellipse(0,0,13,9,0,0,7);c.fill();c.beginPath();c.arc(-10,-4,7,0,7);c.fill();
            c.fillStyle='#ffb347';c.beginPath();c.moveTo(-16,-5);c.lineTo(-23,-2);c.lineTo(-16,-1);c.fill();
            c.fillStyle='#fff';c.beginPath();c.arc(-11,-6,2.6,0,7);c.fill();c.fillStyle='#e0344c';c.beginPath();c.arc(-11.5,-6,1.3,0,7);c.fill();
            c.strokeStyle='#1d1830';c.lineWidth=1.6;c.beginPath();c.moveTo(-15,-10);c.lineTo(-8,-8);c.stroke();
            c.fillStyle='#5a4c7c';c.beginPath();c.moveTo(2,-2);c.lineTo(-4,-14+fl);c.lineTo(8,-4);c.fill();c.restore()}}
        // fire
        for(const s of shots){c.fillStyle='#ff6a1f';c.beginPath();c.arc(s.x,s.y,8,0,7);c.fill();c.fillStyle='#ffd27a';c.beginPath();c.arc(s.x+1,s.y,4,0,7);c.fill()}
        // the dragon
        for(const q of pals){c.save();c.translate(q.x,q.y);c.scale(.68,.68);drawDragon(c,0,0,t+q.off,null,true,q.fire,q.pal);c.restore();c.font='800 10px Nunito,sans-serif';c.textAlign='center';c.fillStyle='#fff';c.lineWidth=3;c.strokeStyle='#0e2f3a';c.strokeText(q.name,q.x,q.y-26);c.fillText(q.name,q.x,q.y-26)}
        if(boss&&boss.wiz){c.save();c.shadowColor=boss.glow;c.shadowBlur=24;drawWizard(c,boss.x,boss.y,1.9,t,boss.hurt>0,boss.cd<.3);c.restore()}else if(boss){const sc=boss.big?2.1:1.8;c.save();c.translate(boss.x,boss.y);c.shadowColor=boss.glow;c.shadowBlur=boss.sr?28:18;c.scale(-sc,sc);drawDragon(c,0,0,t,null,true,boss.cd<.3?1:0,boss.hurt>0?CINDER:boss.pal);c.restore();
          c.fillStyle=boss.glow;c.beginPath();c.arc(boss.x-25*sc,boss.y-13*sc,3,0,7);c.fill();if(boss.kind==='shadow'){c.globalAlpha=.25;c.fillStyle='#2a1645';for(let i=0;i<5;i++){c.beginPath();c.arc(boss.x+Math.sin(t*2+i)*40,boss.y+Math.cos(t*1.7+i)*30,20,0,7);c.fill()}c.globalAlpha=1}}
        for(const e of eshots){c.fillStyle=e.ice?'#5a9ad8':e.shadow?'#3a1f5a':'#ff3a1f';c.beginPath();c.arc(e.x,e.y,e.home?10:8,0,7);c.fill();c.fillStyle=e.ice?'#e4f6ff':e.shadow?'#7aff6a':'#ffd27a';c.beginPath();c.arc(e.x,e.y,4,0,7);c.fill()}
        if(!(dr.inv>0&&Math.floor(t*12)%2)){if(wr){c.save();c.translate(dr.x-10,dr.y-4);c.scale(.5,.5);A.drawAvatar(c,LUCAS,1,0,false);c.restore()}drawDragon(c,dr.x,dr.y,t,env.look,dr.vy<-20||pre<=0,dr.fire,PAL)}
        A.drawParts(c,parts);
        c.textAlign='center';c.font='400 20px "Lilita One",sans-serif';
        for(const p of pops){c.globalAlpha=Math.max(0,1-p.t);c.lineWidth=5;c.strokeStyle='#0e2f3a';c.strokeText(p.txt,p.x,p.y-p.t*30);c.fillStyle=p.col;c.fillText(p.txt,p.x,p.y-p.t*30)}c.globalAlpha=1;
        // progress bar
        const pw=W-40;c.fillStyle='#0e2f3a66';c.beginPath();c.roundRect(20,10,pw,8,4);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.roundRect(20,10,Math.max(8,pw*Math.min(1,d/total)),8,4);c.fill();
        for(let i=1;i<lands;i++){c.fillStyle='#ffffffaa';c.fillRect(20+pw*i/lands-1,8,2,12)}
        c.restore();
        const big=(txt,s,y)=>{c.font=`400 ${s}px "Lilita One",sans-serif`;c.lineWidth=6;c.strokeStyle='#0e2f3a';c.strokeText(txt,W/2,y);c.fillStyle='#ffc93c';c.fillText(txt,W/2,y)};
        if(pre>0)big(pre>.45?'Ready...':'Fly!',44,vh*.4);
        else if(banner.t>0&&!done){c.globalAlpha=Math.min(1,banner.t);big(banner.txt,28,56);c.globalAlpha=1}
        storyUI(c,vh)
      }
    };
  }
});
})();
