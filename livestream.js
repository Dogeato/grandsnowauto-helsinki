import {h,escapeHtml,formatNumber as number} from './localization.js';

// A fictional, local-only livestream. No network or player data involved.
export const comments = [
  ['punavuorimamma','narrative.punavuori.comments.punavuorimamma'],
  ['helsinki_hipster','narrative.punavuori.comments.helsinki_hipster'],
  ['winter_survivor','narrative.punavuori.comments.winter_survivor'],
  ['kaivopuisto_kalle','narrative.punavuori.comments.kaivopuisto_kalle'],
  ['urban_anni','narrative.punavuori.comments.urban_anni']
];
export function streamFrame(tick){
  const step=Math.max(0,Math.min(8,Math.floor(tick)));
  return {viewers:2847+step*137,likes:1200+step*83,visible:Math.min(comments.length,2+Math.floor(step/2))};
}
export function playStream(update,{schedule=setInterval,cancel=clearInterval,reduced=false}={}){
  let tick=0, timer=null;
  const stop=()=>{if(timer!==null){cancel(timer);timer=null;}};
  update(streamFrame(reduced?8:0));
  if(!reduced) timer=schedule(()=>{update(streamFrame(++tick));if(tick>=8)stop();},1000);
  return stop;
}
// Keep full localized count phrases, including word order, while preserving bold numbers.
function liveCount(key,count){
  return h(key,{count:'{count}'}).replaceAll('{count}',`<b>${escapeHtml(number(count))}</b>`);
}
export function punavuoriLivestream(){
  const initial=streamFrame(0);
  return `<section class="narrative-scene" aria-labelledby="punavuori-encounter-title">
    <h3 id="punavuori-encounter-title">${h('narrative.punavuori.title')}</h3>
    <fictional-livestream class="livestream">
      <div class="live-header"><span class="live-avatar" aria-hidden="true">P</span><div><b>punavuori_local</b><small>${h('narrative.punavuori.location')}</small></div><span class="live-badge">${h('narrative.punavuori.live')}</span></div>
      <div class="live-video"><img src="assets/narrative/punavuori/punavuori_livestream.webp" alt="${h('narrative.punavuori.image_alt')}"><div class="live-hearts" aria-hidden="true"><span>♥</span><span>♥</span><span>♥</span></div></div>
      <div class="live-stats"><span data-viewers>${liveCount('narrative.punavuori.viewers',initial.viewers)}</span><span>♥ <span data-likes>${liveCount('narrative.punavuori.likes',initial.likes)}</span></span></div>
      <ul class="live-comments" aria-label="${h('narrative.punavuori.comments_aria')}">${comments.map(([name,key],i)=>`<li data-live-comment ${i>=2?'hidden':''}><span class="live-avatar" aria-hidden="true">${name[0].toUpperCase()}</span><div><b>${name}</b><span>${h(key)}</span></div></li>`).join('')}</ul>
      <small class="live-disclaimer">${h('narrative.punavuori.disclaimer')}</small>
    </fictional-livestream>
  </section>`;
}
// DOM lifecycle automatically stops timers on navigation, restart or re-render.
if(typeof customElements!=='undefined' && !customElements.get('fictional-livestream')){
  customElements.define('fictional-livestream',class extends HTMLElement{
    connectedCallback(){
      this.stopStream?.();
      const viewers=this.querySelector('[data-viewers]'),likes=this.querySelector('[data-likes]');
      const rows=[...this.querySelectorAll('[data-live-comment]')];
      if(!viewers||!likes)return;
      this.stopStream=playStream(frame=>{
        viewers.innerHTML=liveCount('narrative.punavuori.viewers',frame.viewers);
        likes.innerHTML=liveCount('narrative.punavuori.likes',frame.likes);
        rows.forEach((row,i)=>{row.hidden=i>=frame.visible;});
      },{reduced:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false});
    }
    disconnectedCallback(){this.stopStream?.();this.stopStream=null;}
  });
}
