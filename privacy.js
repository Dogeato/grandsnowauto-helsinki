// Version separately from gameplay saves. Unknown, invalid or old consent is
// deliberately not consent. The preference is never sent to GoatCounter.
export const PRIVACY_KEY='gsa-helsinki-privacy-v1';
export const POLICY_VERSION=2;
export function readPrivacyPreference(storage){
  try{
    const value=JSON.parse(storage?.getItem(PRIVACY_KEY));
    return value?.version===POLICY_VERSION && typeof value.analytics==='boolean' &&
      typeof value.decidedAt==='string' && Number.isFinite(Date.parse(value.decidedAt))
      ?value.analytics:null;
  }catch{return null;}
}
export function writePrivacyPreference(storage,allowed,now=new Date()){
  if(typeof allowed!=='boolean')return false;
  try{
    if(!storage)return false;
    storage.setItem(PRIVACY_KEY,JSON.stringify({version:POLICY_VERSION,analytics:allowed,decidedAt:now.toISOString()}));
    return true;
  }catch{return false;}
}
function browserStorage(env){try{return env.localStorage;}catch{return null;}}

export function createPrivacy({analytics,translate,escape,env=globalThis}){
  let bound=false,decision=null,selected=false,panel='consent',dialog,trigger,saveFailed=false;
  const text=key=>translate(`privacy.${key}`);
  const h=key=>escape(text(key));
  const tabNames=['consent','storage','notice'];
  const controller=()=>`<p><b>${h('controller')}</b><br>${h('controller_details')}<br><a href="mailto:asiakaspalvelu@dogeato.fi">asiakaspalvelu@dogeato.fi</a></p>`;
  function draw(){
    dialog.innerHTML=`<div class="privacy-heading"><h2 id="privacy-title">${h('settings')}</h2><button type="button" data-privacy-action="close" class="quiet privacy-close" aria-label="${h('close')}">×</button></div>
      <nav class="privacy-tabs" aria-label="${h('settings')}">${tabNames.map(name=>`<button type="button" data-privacy-tab="${name}" aria-pressed="${name===panel}">${h(name+'_tab')}</button>`).join('')}</nav>
      <div class="privacy-content">
        <section ${panel==='consent'?'':'hidden'}>
          <h3>${h('choices')}</h3><p>${h('intro')}</p><p>${h('no_ads')}</p>${controller()}
          <label class="privacy-category"><span><b>${h('essential')}</b><small>${h('essential_short')}</small></span><input type="checkbox" checked disabled aria-label="${h('essential')}"></label>
          <label class="privacy-category"><span><b>${h('analytics')}</b><small>${h('analytics_short')}</small></span><input type="checkbox" data-privacy-analytics ${selected?'checked':''} aria-label="${h('analytics')}"></label>
          <p class="privacy-note">${h('choice_note')}</p>
        </section>
        <section ${panel==='storage'?'':'hidden'}><h3>${h('essential')}</h3><p>${h('storage_details')}</p><h3>${h('analytics')}</h3><p>${h('analytics_details')}</p></section>
        <section ${panel==='notice'?'':'hidden'}><h3>${h('notice_tab')}</h3>${controller()}<p>${h('notice_local')}</p><h3>${h('analytics')}</h3><p>${h('notice_analytics')}</p><p>${h('notice_metadata')}</p><p>${h('notice_retention')}</p><h3>${h('choices')}</h3><p>${h('notice_choices')}</p><h3>${h('hosting')}</h3><p>${h('notice_hosting')}</p><p>${h('notice_sharing')}</p><h3>${h('rights')}</h3><p>${h('notice_rights')}</p><p class="privacy-links"><a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener noreferrer">${h('goatcounter_link')}</a><a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">${h('github_link')}</a><a href="https://www.tietosuoja.fi/" target="_blank" rel="noopener noreferrer">${h('authority_link')}</a></p></section>
      </div>
      <p class="privacy-note" role="status" ${saveFailed?'':'hidden'}>${h('save_failed')}</p>
      <div class="privacy-actions"><button type="button" data-privacy-action="reject">${h('necessary_only')}</button><button type="button" data-privacy-action="accept">${h('accept_all')}</button><button type="button" data-privacy-action="save" class="privacy-save">${h('save')}</button></div>`;
  }
  function open(){
    selected=decision===true;panel='consent';saveFailed=false;draw();
    if(!dialog.open)dialog.showModal();
  }
  function commit(allowed){
    decision=allowed;
    // Even if persistence is unavailable, respect the choice in this document.
    // The next load will default to no consent if nothing was saved.
    const storage=browserStorage(env);
    const saved=writePrivacyPreference(storage,allowed);
    // If a rejection cannot be persisted, try to remove any older grant.
    if(!saved&&!allowed){try{storage?.removeItem(PRIVACY_KEY);}catch{}}
    analytics.setConsent(allowed);
    if(saved){dialog.close();return;}
    selected=allowed;saveFailed=true;draw();
    dialog.querySelector('[data-privacy-action="close"]')?.focus();
  }
  function onClick(event){
    const button=event.target.closest('button');if(!button)return;
    const tab=button.dataset.privacyTab;
    if(tabNames.includes(tab)){
      panel=tab;draw();dialog.querySelector(`[data-privacy-tab="${tab}"]`)?.focus();return;
    }
    switch(button.dataset.privacyAction){
      case 'reject':commit(false);break;
      case 'accept':commit(true);break;
      case 'save':commit(selected);break;
      case 'close':dialog.close();break;
    }
  }
  function refresh(){
    if(bound){if(dialog.open)draw();return;}
    // Also makes the module harmless in DOM-free gameplay regression harnesses.
    dialog=env.document?.getElementById('privacy-dialog');
    trigger=env.document?.getElementById('privacy-settings');
    if(!dialog||!trigger||typeof dialog.showModal!=='function')return;
    bound=true;decision=readPrivacyPreference(browserStorage(env));
    trigger.addEventListener('click',open);
    dialog.addEventListener('click',onClick);
    dialog.addEventListener('change',event=>{
      if(event.target.matches('[data-privacy-analytics]'))selected=event.target.checked;
    });
    // A cross-tab withdrawal must also stop the open game in this document.
    env.addEventListener?.('storage',event=>{
      if(event.key!==PRIVACY_KEY && event.key!==null)return;
      decision=readPrivacyPreference(browserStorage(env));
      analytics.setConsent(decision===true);
      if(dialog.open){selected=decision===true;draw();}
    });
    analytics.setConsent(decision===true);
    if(decision===null)open();
  }
  return {refresh};
}
