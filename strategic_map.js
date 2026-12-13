import {t as tr,h,escapeHtml} from './localization.js';
import {targets} from './game_data.js';
import {available,hasProgress} from './engine.js';

export function markerState(s,t) {
  if(s.completed.includes(t.id)) return 'done';
  if(!available(s,t.id)) return 'locked';
  return hasProgress(s,t.id)?'resume':'available';
}
const states={done:['✓','common.completed'],locked:['–','common.locked'],resume:['↻','common.resume'],available:['●','common.available']};
export function strategicMap(s) {
  return `<div class="map strategic-map"><img class="map-art" src="assets/maps/helsinki_map.webp" alt="${h('map.map_alt')}" width="1648" height="928">${targets.map(t=>{
    const state=markerState(s,t), [symbol,label]=states[state];
    return `<button class="map-marker ${state}" style="left:${t.x}%;top:${t.y}%" data-start="${t.id}" aria-label="${h('map.marker_label',{neighbourhood:t.name,status:tr(label)})}" ${available(s,t.id)?'':'disabled'}><span class="marker-label">${escapeHtml(t.name)}</span><span class="marker-dot" aria-hidden="true">${symbol}</span></button>`;
  }).join('')}</div><div class="map-attribution">${h('map.attribution')} <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">${h('map.attribution_link')}</a></div>`;
}
