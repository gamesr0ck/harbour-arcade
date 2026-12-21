// Online play with a friend on another device (peer to peer with PeerJS over WebRTC; no server of our own).
// A game opts in with def.online:true and reads A.net (role 'host' or 'guest') inside create().
// The host runs the real game and sends snapshots; the guest sends its buttons and draws the snapshots.
(()=>{
const A=Arcade,$=id=>document.getElementById(id);
const PEER_SRC='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
const loadPeer=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=PEER_SRC;s.onload=ok;s.onerror=()=>no(new Error('Could not load the online helper. Check the internet.'));document.head.appendChild(s)});
const mkCode=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');
const pid=(game,code)=>'harbourarcade-'+game+'-'+code.toUpperCase();
// Transports: PeerJS by default. Tests can set window.__netTransport with the same shape.
const PEER={
  host(game,onCode,onConn,onErr){let peer;loadPeer().then(()=>{const code=mkCode();peer=new Peer(pid(game,code));
    peer.on('open',()=>onCode(code));peer.on('connection',c=>{c.on('open',()=>onConn(wrap(c,peer)))});peer.on('error',e=>onErr(e.type==='unavailable-id'?'That room name is taken, try again.':'Online error: '+(e.type||e.message)))}).catch(e=>onErr(e.message));
    return()=>{try{peer&&peer.destroy()}catch(e){}}},
  join(game,code,onConn,onErr){let peer;loadPeer().then(()=>{peer=new Peer();peer.on('open',()=>{const c=peer.connect(pid(game,code),{reliable:false});c.on('open',()=>onConn(wrap(c,peer)))});
    peer.on('error',e=>onErr(e.type==='peer-unavailable'?'No game with that code. Check the code and that your friend is still hosting.':'Online error: '+(e.type||e.message)))}).catch(e=>onErr(e.message));
    return()=>{try{peer&&peer.destroy()}catch(e){}}}};
function wrap(c,peer){const t={send:o=>{try{c.open&&c.send(o)}catch(e){}},close:()=>{try{c.close();peer.destroy()}catch(e){}},onmsg:null,onclose:null};
  c.on('data',d=>t.onmsg&&t.onmsg(d));c.on('close',()=>t.onclose&&t.onclose());c.on('error',()=>t.onclose&&t.onclose());return t}
const T=()=>window.__netTransport||PEER;

A.net=null;
function connected(game,role,t){A.net={game,role,t,friendLook:null,friendName:'Friend',in:{},q:[],atk:0,atkSeen:0,snap:null,fin:null,gone:false,send:o=>t.send(o)};
  t.onmsg=m=>{const N=A.net;if(!N)return;
    if(m.hello){N.friendLook=m.hello.look;N.friendName=(m.hello.name||'Friend').slice(0,12);if(role==='host')A.open(game,true);else{status('Connected! Waiting for your friend to start the battle…');}}
    else if(m.start&&role==='guest'){N.q=[];N.goneShown=0;A.S.opt=Object.assign(A.S.opt||{},m.start.opts||{});if(m.start.size!=null){const d=A.games.find(g=>g.id===game);if(d&&d.sizeKey){A.S.size=A.S.size||{};A.S.size[d.sizeKey]=m.start.size}}hideLobby();A.open(game,true);A.runNow()}
    else if(m.in&&role==='host'){N.in=m.in;if(m.in.atk>N.atkSeen){N.atk++;N.atkSeen=m.in.atk}}
    else if(m.s&&role==='guest')N.snap=m.s;
    else if(m.fin&&role==='guest')N.fin=m.fin
    else if(m.g)N.q.push(m.g)};  // turn-based games: their own messages, read by the game
  t.onclose=()=>{if(A.net){A.net.gone=true}status('Your friend left the game.')};
  t.send({hello:{look:A.S.look,name:A.S.name||'Friend'}});if(role==='host')hideLobby()}
// Score-sharing games: each player plays on their own screen. Sends my fields 10 times a second, copies the friend's onto their racer,
// and returns the other messages (power-ups, a win) for the game to handle.
A.netPeer=(game,dt,me,friend,fields)=>{const N=A.net;if(!N||N.game!==game)return[];N.syncT=(N.syncT||0)-dt;
  if(N.syncT<=0){N.syncT=.1;const st={};for(const f of fields)st[f]=me[f];N.send({g:{st}})}
  const out=[];for(const m of N.q.splice(0)){if(m.st)Object.assign(friend,m.st);else out.push(m)}return out};
// Mirror-game snapshots: copy plain game state (numbers rounded, functions and the keys in skip left out).
// Keys named y / hy / ty go through fy() so screens of different heights line up; netUnpack writes a snapshot back into the same objects.
const YK=new Set(['y','hy','ty']);
A.netPack=(v,fy,skip,d=0)=>{if(v==null||typeof v!=='object')return typeof v==='number'?Math.round(v*100)/100:typeof v==='function'?undefined:v;if(d>5)return null;
  if(Array.isArray(v))return v.map(x=>A.netPack(x,fy,skip,d+1));const o={};for(const k in v){if(skip&&skip.includes(k))continue;const x=v[k];if(typeof x==='function'||x===undefined)continue;
    o[k]=fy&&YK.has(k)&&typeof x==='number'?Math.round(fy(x)*10000)/10000:A.netPack(x,fy,skip,d+1)}return o};
A.netUnpack=(t,s,uy)=>{for(const k in s){const v=s[k];if(uy&&YK.has(k)&&typeof v==='number'&&!Array.isArray(t)){t[k]=uy(v);continue}
    if(v&&typeof v==='object'){if(Array.isArray(v)){if(!Array.isArray(t[k]))t[k]=[];t[k].length=v.length}else if(!t[k]||typeof t[k]!=='object'||Array.isArray(t[k]))t[k]={};A.netUnpack(t[k],v,uy)}else t[k]=v}
  return t};
A.netEnd=()=>{if(A.net){try{A.net.send({bye:1});A.net.t.close()}catch(e){}A.net=null}};

// ---------- lobby ----------
const box=document.createElement('div');box.className='minibox netbox';box.hidden=true;
box.innerHTML=`<div class="minicard"><h2 id="nettitle">Play online with a friend</h2><p class="sub">Both of you need the internet. One person hosts and the other joins with the code.</p>
  <div class="row" id="netchoose"><button class="go" id="nethost">&#127968; Host a game</button><button class="alt" id="netjoinb">&#128279; Join a game</button></div>
  <div id="netjoin" hidden><input class="fcode" id="netcode" placeholder="Type the 5-letter code" maxlength="5" autocomplete="off" style="text-transform:uppercase"><div class="row"><button class="go" id="netgo">Join</button></div></div>
  <p id="netcodebig" class="netcode" hidden></p><p id="netstatus"></p><div class="row"><button class="alt" id="netcancel">Cancel</button></div></div>`;
document.body.appendChild(box);
let stop=null,lobbyGame=null;
const status=t=>{$('netstatus').textContent=t};
function hideLobby(){box.hidden=true}
A.openLobby=game=>{lobbyGame=game;A.netEnd();box.hidden=false;$('netchoose').hidden=false;$('netjoin').hidden=true;$('netcodebig').hidden=true;status('');
  $('nettitle').textContent='Play '+((A.games.find(g=>g.id===game)||{}).name||'')+' online'};
$('nethost').onclick=()=>{$('netchoose').hidden=true;status('Making a room…');stop&&stop();
  stop=T().host(lobbyGame,code=>{$('netcodebig').hidden=false;$('netcodebig').textContent=code;status('Tell your friend this code. They press Join a game and type it in. Waiting for them…')},
    t=>{status('Your friend joined!');connected(lobbyGame,'host',t)},err=>status(err))};
$('netjoinb').onclick=()=>{$('netchoose').hidden=true;$('netjoin').hidden=false;$('netcode').focus()};
$('netgo').onclick=()=>{const c=$('netcode').value.trim().toUpperCase();if(c.length<5){status('The code has 5 letters.');return}status('Connecting…');stop&&stop();
  stop=T().join(lobbyGame,c,t=>{status('Connected!');connected(lobbyGame,'guest',t)},err=>status(err))};
$('netcancel').onclick=()=>{stop&&stop();stop=null;A.netEnd();hideLobby()};
})();
