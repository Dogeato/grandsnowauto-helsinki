// A fictional, local-only livestream. No network or player data involved.
export const comments = [
  ['punavuorimamma','Can you steal my car next?'],
  ['helsinki_hipster','Finally someone doing something about the snow.'],
  ['winter_survivor','Does he take bookings?'],
  ['kaivopuisto_kalle','How much just for the snow removal?'],
  ['urban_anni','Someone tag the City of Helsinki.']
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
export function punavuoriLivestream(){
  return `<section class="narrative-scene" aria-labelledby="punavuori-encounter-title">
    <h3 id="punavuori-encounter-title">Going Viral</h3>
    <fictional-livestream class="livestream">
      <div class="live-header"><span class="live-avatar" aria-hidden="true">P</span><div><b>punavuori_local</b><small>Helsinki, Finland</small></div><span class="live-badge">LIVE</span></div>
      <div class="live-video"><img src="assets/narrative/punavuori/punavuori_livestream.png" alt="A bystander films the thief beside the freshly cleared luxury SUV in snowy Punavuori."><div class="live-hearts" aria-hidden="true"><span>♥</span><span>♥</span><span>♥</span></div></div>
      <div class="live-stats"><span><b data-viewers>2,847</b> watching</span><span>♥ <b data-likes>1,200</b> likes</span></div>
      <ul class="live-comments" aria-label="Viewer comments">${comments.map(([name,message],i)=>`<li data-live-comment ${i>=2?'hidden':''}><span class="live-avatar" aria-hidden="true">${name[0].toUpperCase()}</span><div><b>${name}</b><span>${message}</span></div></li>`).join('')}</ul>
      <small class="live-disclaimer">Fictional livestream</small>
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
        viewers.textContent=frame.viewers.toLocaleString('en-GB');
        likes.textContent=frame.likes.toLocaleString('en-GB');
        rows.forEach((row,i)=>{row.hidden=i>=frame.visible;});
      },{reduced:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false});
    }
    disconnectedCallback(){this.stopStream?.();this.stopStream=null;}
  });
}
