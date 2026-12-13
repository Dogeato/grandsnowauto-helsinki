import {h} from './localization.js';

// All sprite layers share one 3:2 canvas; background uses a 16:9 canvas.
export const illustratedAssets = {
  kallio: {background:'assets/backgrounds/kallio.webp', car:'assets/cars/toyota.webp', roof:'assets/snow/toyota_snow.webp', bank:'assets/snow/snowbank.webp'},
  pasila: {background:'assets/backgrounds/pasila.webp', car:'assets/cars/skoda.webp', roof:'assets/snow/skoda_snow.webp', bank:'assets/snow/snowbank.webp'},
  toolo: {background:'assets/backgrounds/toolo.webp', car:'assets/cars/volvo.webp', roof:'assets/snow/volvo_snow.webp', bank:'assets/snow/snowbank.webp'},
  punavuori: {background:'assets/backgrounds/punavuori.webp', car:'assets/cars/porsche.webp', roof:'assets/snow/porsche_snow.webp', bank:'assets/snow/snowbank.webp'},
  eira: {background:'assets/backgrounds/eira.webp', car:'assets/cars/luxury_ev.webp', roof:'assets/snow/luxury_ev_snow.webp', bank:'assets/snow/snowbank.webp'}
};

// Reveal the roof from top to bottom, with an uneven snow edge.
export function roofClip(remaining) {
  if (remaining >= 1) return 'none';
  const y = 13 + (1 - remaining) * 55;
  const offsets = [0,2,-1,3,-2,1,-1,2,0];
  return `polygon(${offsets.map((offset,i)=>`${i*12.5}% ${Math.max(0,y+offset)}%`).join(',')},100% 100%,0 100%)`;
}

export function illustratedScene(t,s) {
  const a=illustratedAssets[t.id];
  if (!a) return null;
  const r=s.roof/t.roof,b=s.bank/t.bank;
  return `<div class="scene illustrated" style="background-image:url('${a.background}')">
    <div class="sprite-stack" aria-hidden="true">
      <img class="sprite car-sprite" src="${a.car}" alt="" draggable="false">
      ${r>0?`<img class="sprite roof-snow" src="${a.roof}" alt="" draggable="false" style="clip-path:${roofClip(r)}">`:''}
      ${b>0?`<img class="sprite bank-snow" src="${a.bank}" alt="" draggable="false" style="transform:scaleY(${b})">`:''}
    </div>
    <button class="hit roof" data-clear="roof" ${s.roof?'':'disabled'} aria-label="${h('theft.brush_aria')}"><span>${h('theft.brush_label')}</span></button>
    <button class="hit bank" data-clear="bank" ${!s.roof&&s.bank?'':'disabled'} aria-label="${h('theft.dig_aria')}"><span>${h('theft.dig_label')}</span></button>
  </div>`;
}

export function snowFeedback(scene, x, y) {
  if (!scene || !scene.classList.contains('illustrated') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const bounds=scene.getBoundingClientRect();
  const burst=document.createElement('div');
  burst.className='snow-burst';
  burst.setAttribute('aria-hidden','true');
  burst.style.left=`${100*(x-bounds.left)/bounds.width}%`;
  burst.style.top=`${100*(y-bounds.top)/bounds.height}%`;
  for(let i=0;i<7;i++) {
    const dot=document.createElement('i');
    dot.style.setProperty('--dx',`${(i-3)*9}px`);
    dot.style.setProperty('--dy',`${-16-(i%3)*12}px`);
    burst.append(dot);
  }
  scene.append(burst);
  setTimeout(()=>burst.remove(),450);
}
