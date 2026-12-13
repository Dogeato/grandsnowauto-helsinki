// Best-effort aggregate analytics, only on the public game deployment.
export const ENDPOINT='https://grandsnowauto-helsinki.goatcounter.com/count';
const PATH='/grandsnowauto-helsinki/';
export function isAnalyticsEnabled(location,navigator={}){
  return location?.origin==='https://dogeato.github.io' &&
    [PATH,PATH+'index.html'].includes(location.pathname) &&
    navigator.doNotTrack!=='1' && navigator.globalPrivacyControl!==true;
}
const visit={path:PATH,title:'GrandSnowAuto Helsinki'};
const event=name=>({path:name,title:name==='game-started'?'Game started':'Game completed',event:true,no_session:true});
// State transitions, not screen renders. No identifiers or scores are sent.
export function gameplayEvents(previous,next){
  if(!previous||!next||previous===next||previous.finished)return [];
  const events=[];
  if(previous.clicks===0&&next.clicks>0)events.push('game-started');
  if(!previous.finished&&next.finished)events.push('game-completed');
  return events;
}
export function createAnalytics(env=globalThis){
  let phase='idle',pending=[];
  const enabled=()=>isAnalyticsEnabled(env.location,env.navigator);
  function send(payload){
    try{env.goatcounter?.count?.(payload);}catch{/* Analytics never blocks gameplay. */}
  }
  function fail(){phase='failed';pending=[];}
  function initialize(){
    if(phase!=='idle')return;
    if(!enabled()){fail();return;}
    phase='loading';pending=[visit];
    try{
      const script=env.document.createElement('script');
      script.async=true;
      script.setAttribute('data-goatcounter',ENDPOINT);
      script.setAttribute('data-goatcounter-settings',JSON.stringify({no_onload:true}));
      script.onload=()=>{
        if(phase!=='loading')return;
        if(!enabled()||typeof env.goatcounter?.count!=='function'){fail();return;}
        phase='ready';const batch=pending;pending=[];
        for(const payload of batch)send(payload);
      };
      script.onerror=fail;
      script.src='https://gc.zgo.at/count.js';
      env.document.head.appendChild(script);
    }catch{fail();}
  }
  function trackTransition(previous,next){
    if(!enabled())return;
    for(const name of gameplayEvents(previous,next)){
      if(phase==='ready')send(event(name));
      else if(phase==='loading'&&pending.length<100)pending.push(event(name));
    }
  }
  return {initialize,trackTransition};
}
export const analytics=createAnalytics();
