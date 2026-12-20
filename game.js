import {t as tr,h,escapeHtml,formatMoney as money,formatNumber as number,getLanguage,initializeLanguage,selectLanguage,initializeUnits,selectUnits,getUnits,measurementHtml} from './localization.js';
import {strategicMap} from './strategic_map.js';
import {illustratedScene,snowFeedback} from './illustrated_scene.js';
import {targets} from './game_data.js';
import {equipmentShop,victoryPlough} from './equipment_shop.js';
import {achievementData,showAchievementPreview} from './achievement_card.js';
import {sharingControls,bindAchievementSharing} from './achievement_sharing.js';
import {narrativeEncounter} from './narrative_encounters.js';
import {initial,power,available,begin,clear,steal,buy,pause,records,migrateSave,remaining,hasProgress} from './engine.js';
import {analytics} from './analytics.js';
import {createPrivacy} from './privacy.js';
const privacy=createPrivacy({analytics,translate:tr,escape:escapeHtml});
const KEY='gsa-helsinki-v2', BEST='gsa-helsinki-best-v2', BEST_CASH='gsa-helsinki-best-cash-v2';
let s=initial(),best=null,bestCash=null;try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved&&Array.isArray(saved.completed)&&Array.isArray(saved.owned)&&Number.isFinite(saved.clicks))s=migrateSave(saved);best=JSON.parse(localStorage.getItem(BEST));bestCash=JSON.parse(localStorage.getItem(BEST_CASH));}catch{}
let view=s.finished?'win':s.active?'theft':'map',last=null;
const $=id=>document.getElementById(id);
function persist(){const r=records(s,best,bestCash);best=r.bestClicks;bestCash=r.bestCash;try{localStorage.setItem(KEY,JSON.stringify(s));localStorage.setItem(BEST,JSON.stringify(best));localStorage.setItem(BEST_CASH,JSON.stringify(bestCash));}catch{}}
function update(next){const previous=s;s=next;persist();analytics.trackTransition(previous,next);render();}
function go(v){view=v;if(s.active&&(v==='map'||v==='shop'))update(pause(s));else render();}
function reset(){s=initial();last=null;view='map';update(s);}
function start(id){const next=begin(s,id);if(next!==s){view='theft';update(next);}}
function finish(){const t=targets.find(t=>t.id===s.active);const next=steal(s);if(next!==s){last=t;view='outcome';update(next);}}
function purchase(id){const next=buy(s,id);if(next!==s){if(next.finished)view='win';update(next);}}
function meter(label,value,total){return `<div>${label}: <b>${escapeHtml(number(value))}/${escapeHtml(number(total))}</b></div><div class="meter"><div style="width:${100*value/total}%"></div></div>`;}
function map(){
  return `<h2>${h('map.title')}</h2><p class="hint">${measurementHtml('map.snowfall')} ${h('map.instructions')}</p>${strategicMap(s)}<div class="targetlist">${targets.map(t=>{
    const r=remaining(s,t), done=s.completed.includes(t.id), started=hasProgress(s,t.id);
    const minutes=number(Math.ceil(r.roof/power(s,'roof'))+Math.ceil(r.bank/power(s,'bank')));
    const status=done?tr('common.completed'):tr(started?'map.estimated_remaining':'map.estimated_time',{minutes});
    const details=h('map.target_details',{car:tr(`targets.${t.id}.car`),reward:money(t.reward),status});
    return `<div class="item"><div><b>${escapeHtml(t.name)}</b><small>${details}</small></div><button data-start="${t.id}" ${available(s,t.id)?'':'disabled'}>${h(done?'map.done':available(s,t.id)?(started?'common.resume':'map.go'):'common.locked')}</button></div>`;
  }).join('')}</div>${s.completed.length===targets.length?`<p>${h('map.all_complete')}</p><button data-go="shop">${h('map.open_shop')}</button>`:''}`;
}
function scene(t){const illustrated=illustratedScene(t,s);if(illustrated)return illustrated;const r=s.roof/t.roof,b=s.bank/t.bank;return `<div class="scene"><svg viewBox="0 0 400 235" aria-hidden="true"><rect width="400" height="235" fill="#b9d5e4"/><g fill="#8da8b7">${[0,1,2,3,4].map(i=>`<rect x="${i*85}" y="${25+i%2*13}" width="77" height="125"/>${[0,1,2].map(j=>`<rect x="${i*85+15+j*19}" y="58" width="12" height="25" fill="#e8e4c9"/>`).join('')}`).join('')}</g><path d="M0 148Q100 135 200 150T400 140V235H0Z" fill="#eaf2f6"/><ellipse cx="200" cy="194" rx="150" ry="13" fill="#a5bdca"/><rect x="52" y="126" width="296" height="57" rx="18" fill="${t.color}" stroke="#344b58" stroke-width="3"/><path d="M101 127L140 79H246L295 127Z" fill="${t.color}" stroke="#344b58" stroke-width="3"/><path d="M123 120L150 87H188V120ZM198 87H241L275 120H198Z" fill="#426477"/><rect x="58" y="139" width="28" height="13" rx="4" fill="#fff0b6"/><rect x="319" y="139" width="20" height="13" rx="4" fill="#f2a293"/>${[112,290].map(x=>`<circle cx="${x}" cy="181" r="24" fill="#293b47"/><circle cx="${x}" cy="181" r="12" fill="#a4b3bb"/>`).join('')}${r>0?`<path d="M44 139Q32 119 83 112L128 75Q150 ${75-17*r} 195 ${77-20*r}Q235 ${65-15*r} 258 79L310 113Q359 111 359 138Q312 150 280 140Q230 150 190 139Q130 150 90 140Z" fill="#fff" stroke="#d5e6ee" stroke-width="2" opacity="${Math.min(1,r*2)}"/>`:''}${b>0?`<path d="M0 235V${202-30*b}Q50 ${185-42*b} 100 ${210-43*b}T200 ${207-28*b}T300 ${200-38*b}T400 ${204-37*b}V235Z" fill="#fff" stroke="#d5e6ee" stroke-width="2"/>`:''}</svg><button class="hit roof" data-clear="roof" ${s.roof?'':'disabled'} aria-label="${h('theft.brush_aria')}"><span>${h('theft.brush_label')}</span></button><button class="hit bank" data-clear="bank" ${!s.roof&&s.bank?'':'disabled'} aria-label="${h('theft.dig_aria')}"><span>${h('theft.dig_label')}</span></button></div>`;}
function theft(){
  const t=targets.find(t=>t.id===s.active);
  return `<h2>${h('theft.title',{neighbourhood:t.name,car:tr(`targets.${t.id}.car`)})}</h2><p>${h(s.roof?'theft.clear_car_first':s.bank?'theft.dig_next':'theft.car_ready')}</p>${scene(t)}${meter(h('theft.snow_on_car'),s.roof,t.roof)}${meter(h('theft.snowbank'),s.bank,t.bank)}<p class="hint">${h('common.power',{roof:number(power(s,'roof')),bank:number(power(s,'bank'))})}</p><button data-steal ${s.roof||s.bank?'disabled':''}>${h('theft.steal',{reward:money(t.reward)})}</button><div class="actions"><button data-go="map">${h('common.return_to_map')}</button><button data-go="shop">${h('theft.visit_shop')}</button></div><p class="hint">${h('theft.progress_saved')}</p>`;
}
function shop(){return equipmentShop(s);}
function outcome(){
  return `<h2>${h('outcome.title')}</h2><h3>${h('common.reward',{amount:money(last.reward)})}</h3>${narrativeEncounter(last)}<p class="quote">${h('common.quote',{text:tr(`targets.${last.id}.comment`)})}</p><div class="actions"><button data-go="shop">${h('common.upgrade_equipment')}</button><button data-go="map">${h('common.return_to_map')}</button></div>`;
}
function win(){
  return `<h2>${h('victory.title')}</h2>${victoryPlough()}<p>${h('victory.congratulations')}</p><div class="score">${h('common.minutes',{minutes:number(s.clicks)})}</div><b>${h('victory.time_label')}</b><p>${h('victory.best_time',{minutes:number(best??s.clicks)})}</p><div class="score">${escapeHtml(money(s.cash))}</div><b>${h('victory.cash_label')}</b><p>${h('victory.best_cash',{amount:money(bestCash??s.cash)})}</p><p>${h('common.cars_stolen',{count:number(targets.length)})}</p><p class="quote">${h('common.quote',{text:tr('victory.comment')})}</p><section class="achievement-preview" data-achievement-preview aria-label="${h('achievement.preview')}"><h3>${h('achievement.preview')}</h3><p role="status" data-achievement-status>${h('achievement.loading')}</p><canvas width="1080" height="1080" hidden role="img" aria-label="${h('achievement.preview_aria',{title:tr('victory.title'),minutes:tr('common.minutes',{minutes:number(s.clicks)}),cash:money(s.cash)})}"></canvas>${sharingControls()}</section><div class="actions victory-replay"><button data-replay>${h('common.play_again')}</button></div>`;
}
function renderChrome(){
  document.documentElement.lang=getLanguage();
  const selector=$('language-switch');
  if(selector){
    selector.setAttribute('aria-label',tr('header.language'));
    for(const button of selector.querySelectorAll('[data-language]')){
      button.setAttribute('aria-pressed',String(button.dataset.language===getLanguage()));
    }
  }
  const unitSelector=$('unit-switch');
  if(unitSelector){
    unitSelector.setAttribute('aria-label',tr('header.units'));
    for(const button of unitSelector.querySelectorAll('[data-units]')){
      button.setAttribute('aria-label',tr(`header.${button.dataset.units}`));
      button.setAttribute('aria-pressed',String(button.dataset.units===getUnits()));
    }
  }
  for(const element of document.querySelectorAll('[data-i18n]')){
    element.textContent=tr(element.dataset.i18n,{version:element.dataset.version});
  }
  for(const element of document.querySelectorAll('[data-i18n-alt]')){
    element.alt=tr(element.dataset.i18nAlt);
  }
  privacy.refresh();
}
function render(){
  const focused=document.activeElement;const clearKind=focused?.dataset?.clear;
  const stats=[tr('stats.cash',{amount:money(s.cash)}),tr('stats.time_spent',{minutes:number(s.clicks)}),tr('stats.cars',{count:number(s.completed.length),total:number(targets.length)})];
  if(best!==null) stats.push(tr('stats.best_time',{minutes:number(best)}));
  if(bestCash!==null) stats.push(tr('stats.best_cash',{amount:money(bestCash)}));
  $('stats').textContent=stats.join('  ·  ');
  $('nav').innerHTML=s.active||s.finished?'':`<button data-go="map">${h('common.map')}</button><button data-go="shop">${h('common.shop')}</button>`;
  $('screen').innerHTML=({map,theft,shop,outcome,win}[view]||map)();
  if(view==='win'){
    const preview=$('screen').querySelector('[data-achievement-preview]');
    if(preview){
      const data=achievementData(s);
      const prepareSharing=bindAchievementSharing(preview,data);
      void showAchievementPreview(preview,data).then(prepareSharing);
    }
  }
  if(clearKind){const next=$('screen').querySelector('[data-clear="'+clearKind+'"]:not(:disabled)')||$('screen').querySelector('[data-clear]:not(:disabled)')||$('screen').querySelector('[data-steal]:not(:disabled)');next?.focus({preventScroll:true});}}
let switchingLanguage=false;
async function changeLanguage(code){
  if(switchingLanguage)return;
  switchingLanguage=true;
  const buttons=$('language-switch')?.querySelectorAll('[data-language]')??[];
  const error=$('language-error');
  for(const button of buttons)button.disabled=true;
  try{
    const ok=await selectLanguage(code);
    if(error){error.hidden=ok;error.textContent=ok?'':tr('header.language_error');}
    if(ok){renderChrome();render();}
  }finally{
    switchingLanguage=false;
    for(const button of buttons)button.disabled=false;
  }
}
$('reset').addEventListener('click',()=>{if(confirm(tr('footer.restart_confirm')))reset();});document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if(d.language)await changeLanguage(d.language);else if(d.units){if(selectUnits(d.units)){renderChrome();if(view==='map'||(view==='outcome'&&last?.id==='eira'))render();}}else if(d.start)start(d.start);else if(d.clear){const next=clear(s,d.clear);if(next!==s){const bounds=b.getBoundingClientRect();const x=e.detail?e.clientX:bounds.left+bounds.width/2;const y=e.detail?e.clientY:bounds.top+bounds.height/2;update(next);snowFeedback($('screen').querySelector('.scene'),x,y);}}else if('steal'in d)finish();else if(d.buy)purchase(d.buy);else if(d.go)go(d.go);else if('replay'in d)reset();});await initializeLanguage();initializeUnits();renderChrome();persist();render();
