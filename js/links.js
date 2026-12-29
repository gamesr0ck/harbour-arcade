// A link for every game: opening a game puts #/its-id in the address bar, and opening that address goes to the game.
// Loads after every screen (it may open a game right away) and before lock.js.
(()=>{
const A=Arcade;
const linkId=()=>{const m=/^#\/([\w-]+)$/.exec(location.hash);return m?m[1]:''};
const framed=id=>Object.hasOwn(A.FRAMED,id);
const known=id=>framed(id)||A.games.some(g=>g.id===id);
let routing=false,shown='';// shown: the game on screen, '' on the arcade screens
// state.hub means "one step Back is the arcade screen". While it is set the address is swapped instead of adding
// a step, so Back never has to go through every game that was played.
function setAddress(id){const url=id?'#/'+id:location.pathname+location.search,st=history.state;
  try{if(!id||st&&st.hub)history.replaceState(st,'',url);else history.pushState({hub:true},'',url)}catch(e){}}// some previews don't allow it
A.showLink=id=>{shown=id;if(!routing&&id!==linkId())setAddress(id)};

function route(){const id=linkId();routing=true;
  try{A.closeFrame();A.closeGame();
    if(framed(id)){for(const s of document.querySelectorAll('body > section'))s.hidden=true;A.FRAMED[id]()}
    else if(known(id))A.open(id,true)}// true: this exact game, not the mode this player used last
  finally{routing=false}
  if(id&&!known(id)){setAddress('');A.toast&&A.toast('That link doesn\u2019t match any game. Pick one here!')}}

addEventListener('popstate',()=>{const id=linkId();if(id===shown)return;
  if(!id&&shown&&!framed(shown)){const was=shown;routing=true;let left;try{left=A.leaveGame()}finally{routing=false}if(!left){shown=was;setAddress(was)}return}
  route()});
if(location.hash.startsWith('#/'))route();
})();
