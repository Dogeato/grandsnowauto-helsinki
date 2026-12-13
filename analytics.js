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
  // Consent is explicit, never inferred from gameplay or an existing save.
  let consent=false,phase='idle',pending=[],visitSent=false;
  const enabled=()=>consent && isAnalyticsEnabled(env.location,env.navigator);
  function send(payload){
    if(!enabled())return;
    try{env.goatcounter?.count?.(payload);}catch{/* Analytics never blocks gameplay. */}
  }
  function sendVisit(){
    if(visitSent||!enabled())return;
    visitSent=true;send(visit);
  }
  function fail(){phase='failed';pending=[];}
  function initialize(){
    if(!enabled()||phase!=='idle')return;
    phase='loading';
    try{
      const script=env.document.createElement('script');
      script.async=true;
      script.setAttribute('data-goatcounter',ENDPOINT);
      script.setAttribute('data-goatcounter-settings',JSON.stringify({no_onload:true}));
      script.onload=()=>{
        if(phase!=='loading')return;
        if(typeof env.goatcounter?.count!=='function'){fail();return;}
        // A withdrawal while the script is loading clears the queue. The
        // loaded library is inert: automatic pageview collection is disabled.
        phase='ready';const batch=pending;pending=[];
        if(!enabled())return;
        sendVisit();
        for(const payload of batch)send(payload);
      };
      script.onerror=()=>{if(phase==='loading')fail();};
      script.src='https://gc.zgo.at/count.js';
      env.document.head.appendChild(script);
    }catch{fail();}
  }
  function setConsent(allowed){
    const previous=consent;
    consent=allowed===true;
    if(!enabled()){pending=[];return;}
    if(phase==='failed'&&!previous)phase='idle';
    if(phase==='ready')sendVisit();
    else initialize();
  }
  function trackTransition(previous,next){
    if(!enabled()){pending=[];return;}
    for(const name of gameplayEvents(previous,next)){
      if(phase==='ready')send(event(name));
      else if(phase==='loading'&&pending.length<100)pending.push(event(name));
    }
  }
  return {setConsent,trackTransition};
}
export const analytics=createAnalytics();
