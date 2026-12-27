// Loaded last. Every file has already kept its own link to the arcade, so take the shared names off the page:
// typing things like Arcade.S.gold=999999 in the browser console finds nothing. Opening the files from disk keeps them, for tests.
(()=>{
const A=Arcade,N=ArcadeSafe.Save.note;
if(N&&A.toast)setTimeout(()=>A.toast(N==='restored'?'Your save was damaged or changed, so your last good save is back.':'That save was changed outside the game, so it can\u2019t be used.'),900);
if(!ArcadeSafe.dev){for(const k of['Arcade','ArcadeSafe','__arc','__netTransport'])try{delete window[k]}catch(e){}}
})();
