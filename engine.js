import {targets,equipment} from './game_data.js';
export const initial = () => ({cash:0,owned:[],completed:[],active:null,progress:{},roof:0,bank:0,clicks:0,started:Date.now(),finished:null});
export function power(s,kind){return Math.max(1,...equipment.filter(e=>s.owned.includes(e.id)).map(e=>e[kind]));}
// Keep active counters for the existing scene renderer; store parked jobs separately.
export function migrateSave(saved){
  const {paused,...rest}=saved;
  const progress={...(rest.progress||{})};
  if(paused && !rest.active && !rest.completed.includes(paused) && targets.some(t=>t.id===paused)){
    progress[paused]={roof:rest.roof,bank:rest.bank};
  }
  return {...rest,progress};
}
export function remaining(s,t){
  if(s.completed.includes(t.id)) return {roof:0,bank:0};
  if(s.active===t.id) return {roof:s.roof,bank:s.bank};
  return s.progress?.[t.id] ?? {roof:t.roof,bank:t.bank};
}
export function hasProgress(s,id){
  const t=targets.find(t=>t.id===id);
  if(!t || s.completed.includes(id)) return false;
  const r=remaining(s,t);
  return r.roof<t.roof || r.bank<t.bank;
}
export function available(s,id){return targets.some(t=>t.id===id)&&!s.completed.includes(id)&&!s.active&&!s.finished;}
export function begin(s,id){
  if(!available(s,id))return s;
  const t=targets.find(t=>t.id===id), r=remaining(s,t);
  const progress={...s.progress}; delete progress[id];
  return {...s,active:id,progress,...r};
}
export function pause(s){
  if(!s.active||s.finished)return s;
  const progress={...s.progress};
  if(hasProgress(s,s.active)) progress[s.active]={roof:s.roof,bank:s.bank};
  return {...s,progress,active:null,roof:0,bank:0};
}
export function records(s,bestClicks,bestCash){return s.finished?{bestClicks:bestClicks==null?s.clicks:Math.min(bestClicks,s.clicks),bestCash:bestCash==null?s.cash:Math.max(bestCash,s.cash)}:{bestClicks,bestCash};}
export function clear(s,kind){if(!s.active||s.finished||!['roof','bank'].includes(kind)||s[kind]<=0||(kind==='bank'&&s.roof>0))return s;return {...s,[kind]:Math.max(0,s[kind]-power(s,kind)),clicks:s.clicks+1};}
export function steal(s){if(!s.active||s.roof||s.bank||s.finished)return s;const t=targets.find(t=>t.id===s.active);return {...s,cash:s.cash+t.reward,completed:[...s.completed,t.id],active:null,roof:0,bank:0};}
export function canBuy(s,id){const e=equipment.find(e=>e.id===id);return !!e&&!s.active&&!s.finished&&!s.owned.includes(id)&&s.cash>=e.price&&(id!=='plough'||s.completed.length===targets.length);}
export function buy(s,id){if(!canBuy(s,id))return s;const e=equipment.find(e=>e.id===id);return {...s,cash:s.cash-e.price,owned:[...s.owned,id],finished:id==='plough'?Date.now():null};}
