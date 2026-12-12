import {targets,equipment} from './game_data.js';
export const initial = () => ({cash:0,owned:[],completed:[],active:null,paused:null,roof:0,bank:0,clicks:0,started:Date.now(),finished:null});
export function power(s,kind){return Math.max(1,...equipment.filter(e=>s.owned.includes(e.id)).map(e=>e[kind]));}
export function available(s,id){return targets[s.completed.length]?.id===id&&!s.active&&!s.finished;}
export function begin(s,id){if(!available(s,id))return s;const t=targets.find(t=>t.id===id);return {...s,active:id,paused:null,roof:s.paused===id?s.roof:t.roof,bank:s.paused===id?s.bank:t.bank};}
export function pause(s){return s.active&&!s.finished?{...s,paused:s.active,active:null}:s;}
export function records(s,bestClicks,bestCash){return s.finished?{bestClicks:bestClicks==null?s.clicks:Math.min(bestClicks,s.clicks),bestCash:bestCash==null?s.cash:Math.max(bestCash,s.cash)}:{bestClicks,bestCash};}
export function clear(s,kind){if(!s.active||s.finished||!['roof','bank'].includes(kind)||s[kind]<=0||(kind==='bank'&&s.roof>0))return s;return {...s,[kind]:Math.max(0,s[kind]-power(s,kind)),clicks:s.clicks+1};}
export function steal(s){if(!s.active||s.roof||s.bank||s.finished)return s;const t=targets.find(t=>t.id===s.active);return {...s,cash:s.cash+t.reward,completed:[...s.completed,t.id],active:null,paused:null};}
export function canBuy(s,id){const e=equipment.find(e=>e.id===id);return !!e&&!s.active&&!s.finished&&!s.owned.includes(id)&&s.cash>=e.price&&(id!=='plough'||s.completed.length===targets.length);}
export function buy(s,id){if(!canBuy(s,id))return s;const e=equipment.find(e=>e.id===id);return {...s,cash:s.cash-e.price,owned:[...s.owned,id],finished:id==='plough'?Date.now():null};}
