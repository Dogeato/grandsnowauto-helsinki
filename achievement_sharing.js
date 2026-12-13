import {h,t} from './localization.js';
import {achievementPng} from './achievement_card.js';

export const ACHIEVEMENT_FILENAME='grandsnowauto-helsinki-achievement.png';

export function sharingControls(){
  return `<div class="achievement-sharing"><button type="button" data-share-achievement hidden disabled>${h('achievement.share')}</button><div class="achievement-secondary"><button type="button" data-save-achievement disabled>${h('achievement.save')}</button><button type="button" data-copy-achievement>${h('achievement.copy')}</button></div><p data-sharing-status role="status" aria-live="polite"></p><textarea data-sharing-manual hidden readonly rows="6" aria-label="${h('achievement.manual_label')}"></textarea></div>`;
}

// Native share must be invoked directly in the click handler, without awaiting
// image generation. The separate URL field carries the link without duplication.
export function sharePayload(data,file,nav){
  if(typeof nav?.share!=='function')return null;
  const text=data.message.endsWith(data.url)?data.message.slice(0,-data.url.length).trimEnd():data.message;
  const base={title:'GrandSnowAuto Helsinki',text,url:data.url};
  const supports=payload=>{
    try{return typeof nav.canShare!=='function'||nav.canShare(payload);}catch{return false;}
  };
  if(file&&typeof nav.canShare==='function'){
    const payload={...base,files:[file]};
    if(supports(payload))return payload;
  }
  return supports(base)?base:null;
}
export async function nativeShare(nav,payload){
  if(!payload)return 'unavailable';
  try{await nav.share(payload);return 'shared';}
  catch(error){return error?.name==='AbortError'?'cancelled':'failed';}
}
export function downloadAchievement(blob,{doc=document,urlApi=URL,schedule=setTimeout}={}){
  const url=urlApi.createObjectURL(blob);
  let link;
  try{
    link=doc.createElement('a');link.href=url;link.download=ACHIEVEMENT_FILENAME;
    doc.body.append(link);link.click();
  }finally{
    link?.remove();
    // Give mobile browsers time to consume the object URL.
    schedule(()=>urlApi.revokeObjectURL(url),60000);
  }
}
export async function copyChallenge(nav,message){
  try{if(typeof nav?.clipboard?.writeText!=='function')return false;
    await nav.clipboard.writeText(message);return true;
  }catch{return false;}
}

// Each render owns its DOM and immutable language/score snapshot. A late PNG
// or sharing result can only update that render, never a subsequent victory.
export function bindAchievementSharing(container,data,{nav=globalThis.navigator,makePng=achievementPng,FileClass=globalThis.File,download=downloadAchievement}={}){
  const share=container.querySelector('[data-share-achievement]');
  const save=container.querySelector('[data-save-achievement]');
  const copy=container.querySelector('[data-copy-achievement]');
  const status=container.querySelector('[data-sharing-status]');
  const manual=container.querySelector('[data-sharing-manual]');
  // Capture translated feedback before any asynchronous work or language switch.
  const labels=Object.fromEntries(['shared','share_failed','saved','save_failed','copied','copy_manual','image_failed'].map(key=>[key,t(`achievement.${key}`)]));
  let blob=null,payload=null,busy=false,preparing=true;
  const report=key=>{status.textContent=key?labels[key]:'';};
  const refreshShare=file=>{payload=sharePayload(data,file,nav);share.hidden=!payload;share.disabled=!payload||busy||preparing;};
  refreshShare(null);
  share.addEventListener('click',async()=>{
    if(busy||preparing||!payload)return;
    busy=true;share.disabled=true;report(null);
    try{
      const result=await nativeShare(nav,payload);
      if(result==='shared')report('shared');
      else if(result!=='cancelled')report('share_failed');
    }finally{busy=false;share.disabled=!payload;}
  });
  save.addEventListener('click',()=>{
    if(!blob)return;
    try{download(blob);report('saved');}catch{report('save_failed');}
  });
  copy.addEventListener('click',async()=>{
    if(await copyChallenge(nav,data.message)){manual.hidden=true;report('copied');}
    else{manual.value=data.message;manual.hidden=false;manual.focus();manual.select();report('copy_manual');}
  });
  return async canvas=>{
    if(!canvas){preparing=false;refreshShare(null);return;}
    try{
      blob=await makePng(canvas);save.disabled=false;
      let file=null;
      if(typeof FileClass==='function'){
        try{file=new FileClass([blob],ACHIEVEMENT_FILENAME,{type:'image/png'});}catch{}
      }
      preparing=false;refreshShare(file);
    }catch{preparing=false;refreshShare(null);report('image_failed');}
  };
}
