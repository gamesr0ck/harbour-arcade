// Safety helpers, loaded before core.js: sealed saves, and cleaning of everything that comes from another player.
// This all runs in the player's browser, so it makes cheating harder, not impossible. Nothing here is a secret worth trusting.
(()=>{
const enc=new TextEncoder(),dec=new TextDecoder();
// ---------- SHA-256 (the browser's own version is async, and saves must load before the first draw) ----------
const K=[],H0=[];{let n=2;const frac=x=>(x-Math.floor(x))*4294967296|0;while(K.length<64){let p=true;for(let i=2;i*i<=n;i++)if(n%i===0){p=false;break}if(p){if(H0.length<8)H0.push(frac(Math.sqrt(n)));K.push(frac(Math.cbrt(n)))}n++}}
function sha(bytes){const len=bytes.length,N=((len+8>>6)+1)*64,b=new Uint8Array(N);b.set(bytes);b[len]=128;const v=new DataView(b.buffer);v.setUint32(N-8,Math.floor(len/536870912));v.setUint32(N-4,len<<3>>>0);
  const h=H0.slice(),w=new Int32Array(64);for(let o=0;o<N;o+=64){for(let i=0;i<16;i++)w[i]=v.getInt32(o+i*4);
    for(let i=16;i<64;i++){const a=w[i-15],c=w[i-2];w[i]=w[i-16]+w[i-7]+((a>>>7|a<<25)^(a>>>18|a<<14)^a>>>3)+((c>>>17|c<<15)^(c>>>19|c<<13)^c>>>10)|0}
    let [a,c,d,e,f,g,i2,j]=h;for(let i=0;i<64;i++){const t1=j+((f>>>6|f<<26)^(f>>>11|f<<21)^(f>>>25|f<<7))+(f&g^~f&i2)+K[i]+w[i]|0,t2=((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+(a&c^a&d^c&d)|0;j=i2;i2=g;g=f;f=e+t1|0;e=d;d=c;c=a;a=t1+t2|0}
    [a,c,d,e,f,g,i2,j].forEach((x,i)=>{h[i]=h[i]+x|0})}
  return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
const PEP=[104,97,114,98,111,117,114].map((c,i)=>String.fromCharCode(c^i+3)).join('')+'|tide|7';
const mac=s=>sha(enc.encode(PEP+sha(enc.encode(s+PEP))));
// Scrambles the bytes so gold and items can't be read or searched for in the browser's storage; the seal is what catches changes
function mix(bytes,seed){let x=parseInt(sha(enc.encode(seed+PEP)).slice(0,8),16)|1;for(let i=0;i<bytes.length;i++){x^=x<<13;x^=x>>>17;x^=x<<5;bytes[i]^=x&255}return bytes}
const b64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s)},unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const seal=json=>{const salt=Math.random().toString(36).slice(2,10)+Date.now().toString(36),body=b64(mix(enc.encode(json),salt));return'HA2.'+salt+'.'+mac(salt+'.'+body)+'.'+body};
const unseal=raw=>{try{const [v,salt,m,body]=String(raw).split('.');if(v!=='HA2'||mac(salt+'.'+body)!==m)return null;const o=JSON.parse(dec.decode(mix(unb64(body),salt)));return o&&typeof o==='object'?o:null}catch(e){return null}};

// ---------- the save ----------
// OLD: the plain save from before seals. It is read once, then left untouched. NEW: the sealed save. '-b': the last good copy. '-m': the seal of OLD when it was read.
const OLD='harbour-arcade-v1',NEW='harbour-arcade-v2';let backAt=0;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const Save={note:'',
  load(){const raw=get(NEW);let d=raw?unseal(raw):null;if(d){put(NEW+'-b',raw);backAt=Date.now();return d}
    d=unseal(get(NEW+'-b'));if(d){Save.note='restored';return d}
    const old=get(OLD),mark=get(NEW+'-m');if(!old)return null;
    if(mark&&mark!==mac(old)){Save.note='refused';return null}
    try{d=JSON.parse(old)}catch(e){return null}if(!d||typeof d!=='object')return null;put(NEW+'-m',mac(old));return d},
  store(S,both){const raw=seal(JSON.stringify(S));if(put(NEW,raw)&&(both||Date.now()-backAt>300e3)){backAt=Date.now();put(NEW+'-b',raw)}}};

// ---------- things other players send ----------
const BAD=new Set(['__proto__','constructor','prototype']);
// Plain data only: no markup in text, no odd keys, sensible sizes
function clean(v,d=0){if(v==null||typeof v==='boolean')return v;if(typeof v==='number')return Number.isFinite(v)?v:0;if(typeof v==='string')return v.slice(0,20000).replace(/[<>]/g,'');
  if(ArrayBuffer.isView(v)||v instanceof ArrayBuffer)return v.byteLength<=20000?v:null;if(typeof v!=='object'||d>9)return null;
  if(Array.isArray(v))return v.slice(0,5000).map(x=>clean(x,d+1));const o={};let n=0;for(const k of Object.keys(v)){if(BAD.has(k)||++n>400)continue;o[k]=clean(v[k],d+1)}return o}
// Result tables are the only markup a friend's game may send: keep a few harmless tags, drop every attribute except two known classes
function table(html){const src=new DOMParser().parseFromString(String(html||'').slice(0,8000),'text/html').body,esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const walk=(n,d)=>[...n.childNodes].map(c=>{if(c.nodeType===3)return esc(c.data);if(c.nodeType!==1||d>6)return'';const t=c.tagName.toLowerCase();if(/^(script|style|svg|math|template|iframe)$/.test(t))return'';const inner=walk(c,d+1);
    if(!/^(ol|li|span|b|small|p)$/.test(t))return inner;const cl=['stand','me'].filter(k=>c.classList.contains(k)).join(' ');return`<${t}${cl?` class="${cl}"`:''}>${inner}</${t}>`}).join('');return walk(src,0)}
const text=(s,n)=>String(s==null?'':s).replace(/[<>&"'`\u0000-\u001f]/g,'').slice(0,n).trim();
// A climber's look from a friend: a real colour, and only items that exist
function look(A,l){if(!l||typeof l!=='object')l={};const id=(v,list,def)=>typeof v==='string'&&list.some(x=>x.id===v)?v:def;const o={body:/^#[0-9a-f]{6}$/i.test(l.body)?l.body:'#5b7fd1',hat:id(l.hat,A.HATS,'none'),face:id(l.face,A.FACES,'plain'),pet:id(l.pet,A.PETS,'none')};
  if(typeof l.coat==='string'&&A.BODIES.some(b=>b[3]===l.coat))o.coat=l.coat;return o}
window.ArcadeSafe={Save,clean,table,text,look,sha:s=>sha(enc.encode(s)),dev:location.protocol==='file:'};
})();
