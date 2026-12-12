import {targets} from './game_data.js';
import {available,hasProgress} from './engine.js';

export function markerState(s,t) {
  if(s.completed.includes(t.id)) return 'done';
  if(!available(s,t.id)) return 'locked';
  return hasProgress(s,t.id)?'resume':'available';
}
const states={done:['✓','Completed'],locked:['–','Locked'],resume:['↻','Resume'],available:['●','Available']};
export function strategicMap(s) {
  return `<div class="map strategic-map"><img class="map-art" src="assets/maps/helsinki_map.webp" alt="Stylised winter map of central Helsinki" width="1648" height="928">${targets.map(t=>{
    const state=markerState(s,t), [symbol,label]=states[state];
    return `<button class="map-marker ${state}" style="left:${t.x}%;top:${t.y}%" data-start="${t.id}" aria-label="${t.name}: ${label}" ${available(s,t.id)?'':'disabled'}><span class="marker-label">${t.name}</span><span class="marker-dot" aria-hidden="true">${symbol}</span></button>`;
  }).join('')}</div><div class="map-attribution">Geographical reference: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></div>`;
}
