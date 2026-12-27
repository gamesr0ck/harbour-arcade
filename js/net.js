// Online play with a friend on another device (peer to peer with PeerJS over WebRTC; no server of our own).
// A game opts in with def.online:true and reads A.net (role 'host' or 'guest') inside create().
// The host runs the real game and sends snapshots; the guest sends its buttons and draws the snapshots.
(()=>{
const A=Arcade,SAFE=ArcadeSafe,$=id=>document.getElementById(id);
// the helper library, from a second address if the first one is blocked; the browser refuses it if the file isn't exactly the one we expect
const PEER_SUM='sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu';
const PEER_SRCS=['https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js'];
const loadPeer=()=>window.Peer?Promise.resolve():PEER_SRCS.reduce((p,src)=>p.catch(()=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.integrity=PEER_SUM;s.crossOrigin='anonymous';s.onload=ok;s.onerror=no;document.head.appendChild(s)})),Promise.reject())
  .catch(()=>{throw new Error('Could not load the online helper. Check the internet, or try another network.')});
const mkCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');
const pid=(game,code)=>'harbourarcade-'+game+'-'+code.toUpperCase();
// Connection helpers. A direct link (STUN) fails on many school, phone and home networks, so a TURN relay
// is added too: the free Open Relay server (metered.ca), which uses time-limited logins made from a shared secret.
const RELAY='staticauth.openrelay.metered.ca',RELAY_SECRET='openrelayprojectsecret';
let iceCache=null;
async function iceServers(){if(iceCache&&iceCache.until>Date.now())return iceCache.list;
  const list=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:'+RELAY+':80'}];
  try{const until=Math.floor(Date.now()/1000)+24*3600,username=until+':harbourarcade';
    const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(RELAY_SECRET),{name:'HMAC',hash:'SHA-1'},false,['sign']);
    const sig=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(username)),credential=btoa(String.fromCharCode(...new Uint8Array(sig)));
    list.push({urls:['turn:'+RELAY+':80','turn:'+RELAY+':80?transport=tcp','turn:'+RELAY+':443','turns:'+RELAY+':443?transport=tcp'],username,credential})}catch(e){}
  iceCache={list,until:Date.now()+3600e3};return list}
const peerOpts=async()=>({config:{iceServers:await iceServers()},debug:0});
const peerErr=(e,what)=>{const t=e&&e.type;
  if(t==='unavailable-id')return 'That room name is taken, try again.';
  if(t==='peer-unavailable')return 'No game with that code. Check the code and that your friend is still hosting.';
  if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed')return 'Can\u2019t reach the online server. Your network may block it: try another Wi-Fi or a phone hotspot.';
  if(t==='browser-incompatible')return 'This browser can\u2019t play online. Try Chrome, Edge, Firefox or Safari.';
  return 'Online error: '+(t||e&&e.message||what)};
// Transports: PeerJS by default. Tests can set window.__netTransport with the same shape.
const PEER={
  host(game,onCode,onConn,onErr){let peer,dead=false;loadPeer().then(peerOpts).then(o=>{if(dead)return;const code=mkCode();peer=new Peer(pid(game,code),o);
    peer.on('open',()=>onCode(code));let taken=false;peer.on('connection',c=>{c.on('open',()=>{if(taken){c.close();return}taken=true;onConn(wrap(c,peer))})});peer.on('error',e=>onErr(peerErr(e)));
    peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}})}).catch(e=>onErr(e.message));
    return()=>{dead=true;try{peer&&peer.destroy()}catch(e){}}},
  join(game,code,onConn,onErr){let peer,dead=false,ok=false,tries=0;
    const attempt=o=>{if(dead)return;tries++;peer=new Peer(o);
      // if the link doesn't open in time, try once more, then explain
      const timer=setTimeout(()=>{if(ok||dead)return;try{peer.destroy()}catch(e){}if(tries<2){onErr('Still connecting… trying again');attempt(o)}else onErr('Couldn\u2019t connect to your friend. Make sure you both use the website (not a preview), then try again. Some school networks block online games: a phone hotspot usually works.')},15000);
      peer.on('open',()=>{const c=peer.connect(pid(game,code),{reliable:true});c.on('open',()=>{ok=true;clearTimeout(timer);onConn(wrap(c,peer))})});
      peer.on('error',e=>{clearTimeout(timer);onErr(peerErr(e))})};
    loadPeer().then(peerOpts).then(attempt).catch(e=>onErr(e.message));
    return()=>{dead=true;try{peer&&peer.destroy()}catch(e){}}}};
function wrap(c,peer){const t={send:o=>{try{c.open&&c.send(o)}catch(e){}},close:()=>{try{c.close();peer.destroy()}catch(e){}},onmsg:null,onclose:null};
  c.on('data',d=>t.onmsg&&t.onmsg(d));c.on('close',()=>t.onclose&&t.onclose());c.on('error',()=>t.onclose&&t.onclose());return t}
const T=()=>SAFE.dev&&window.__netTransport||PEER;

A.net=null;
function connected(game,role,t){A.net={game,role,t,friendLook:null,friendName:'Friend',in:{},q:[],atk:0,atkSeen:0,snap:null,fin:null,gone:false,send:o=>t.send(o)};
  // Never trust the other side: count messages, clean the data, and only accept what this game can use
  let nMsg=0,since=Date.now();
  t.onmsg=raw=>{const N=A.net;if(!N||!raw||typeof raw!=='object')return;const now=Date.now();if(now-since>1000){since=now;nMsg=0}if(++nMsg>240)return;
    const m=SAFE.clean(raw);if(m.fin&&typeof m.fin==='object'){m.fin.extra=SAFE.table(raw.fin.extra);m.fin.lines=(Array.isArray(m.fin.lines)?m.fin.lines:[]).slice(0,12).map(x=>String(x).slice(0,200));for(const k of['big','title'])m.fin[k]=String(m.fin[k]==null?'':m.fin[k]).slice(0,120)}
    if(m.hello){N.friendLook=SAFE.look(A,m.hello.look);N.friendName=SAFE.text(m.hello.name,12)||'Friend';if(game==='trade'){hideLobby();if(!N.met){N.met=1;A.tradeOpen()}}else if(role==='host')A.open(game,true);else{status('Connected! Waiting for your friend to start the battle…');}}
    else if(game==='trade'){if(m.bye)A.tradeGone();else if(m.trade)A.tradeMsg(m.trade)}
    else if(m.start&&role==='guest'){N.q=[];N.goneShown=0;const d=A.games.find(g=>g.id===game),op=m.start.opts||{};A.S.opt=A.S.opt||{};for(const o of d&&d.opts||[]){const v=op[o.key];if(Number.isInteger(v)&&v>=0&&v<(o.multi?1<<o.items.length:o.items.length))A.S.opt[o.key]=v}
      const z=m.start.size;if(d&&d.sizeKey&&d.sizes&&Number.isInteger(z)&&z>=0&&z<d.sizes.length){A.S.size=A.S.size||{};A.S.size[d.sizeKey]=z}hideLobby();A.open(game,true);A.runNow()}
    else if(m.in&&role==='host'){N.in=m.in;if(m.in.atk>N.atkSeen){N.atk++;N.atkSeen=m.in.atk}}
    else if(m.s&&role==='guest')N.snap=m.s;
    else if(m.fin&&role==='guest')N.fin=m.fin
    else if(m.g&&typeof m.g==='object'&&N.q.length<400)N.q.push(m.g)};  // turn-based games: their own messages, read by the game
  t.onclose=()=>{if(A.net){A.net.gone=true;if(game==='trade')A.tradeGone()}status('Your friend left the game.')};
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
  $('nethost').innerHTML=game==='trade'?'&#127968; Start a trade':'&#127968; Host a game';$('netjoinb').innerHTML=game==='trade'?'&#128279; Join a trade':'&#128279; Join a game';
  $('nettitle').textContent=game==='trade'?'Trade with a friend':'Play '+((A.games.find(g=>g.id===game)||{}).name||'')+' online'};
$('nethost').onclick=()=>{$('netchoose').hidden=true;status('Making a room…');stop&&stop();
  stop=T().host(lobbyGame,code=>{$('netcodebig').hidden=false;$('netcodebig').textContent=code;status('Tell your friend this code. They press '+(lobbyGame==='trade'?'Join a trade':'Join a game')+' and type it in. Waiting for them…')},
    t=>{status('Your friend joined!');connected(lobbyGame,'host',t)},err=>status(err))};
$('netjoinb').onclick=()=>{$('netchoose').hidden=true;$('netjoin').hidden=false;$('netcode').focus()};
$('netgo').onclick=()=>{const c=$('netcode').value.trim().toUpperCase();if(c.length<5){status('The code has 5 letters.');return}status('Connecting…');stop&&stop();
  stop=T().join(lobbyGame,c,t=>{status('Connected!');connected(lobbyGame,'guest',t)},err=>status(err))};
$('netcancel').onclick=()=>{stop&&stop();stop=null;A.netEnd();hideLobby()};
})();
