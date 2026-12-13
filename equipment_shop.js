import {t,h,escapeHtml,formatMoney as money,formatNumber as number} from './localization.js';
import {equipment,targets} from './game_data.js';
import {canBuy,power} from './engine.js';

export const equipmentArt=id=>`assets/equipment/${id}.webp`;

export function equipmentShop(s){
  return `<h2>${h('shop.title')}</h2><p>${h('shop.instructions')}</p>
  <div class="shop-summary"><b>${h('shop.available_cash',{amount:money(s.cash)})}</b><small>${h('shop.current_power',{roof:number(power(s,'roof')),bank:number(power(s,'bank'))})}</small></div>
  <div class="shop">${equipment.map(e=>{
    const owned=s.owned.includes(e.id), enabled=canBuy(s,e.id);
    const locked=e.id==='plough'&&s.completed.length<targets.length;
    const name=t(`equipment.${e.id}.name`);
    const detail=e.id==='plough'?h('shop.plough_requirement'):h('shop.tool_power',{roof:number(e.roof),bank:number(e.bank)});
    const status=owned?h('shop.purchased'):locked?h('shop.progress',{count:number(s.completed.length),total:number(targets.length)}):s.cash<e.price?h('shop.need_more',{amount:money(e.price-s.cash)}):h(enabled?'shop.available':'shop.unavailable');
    return `<div class="item equipment-item${owned?' equipment-owned':''}${e.id==='plough'?' equipment-final':''}"><img class="equipment-icon" src="${equipmentArt(e.id)}" alt="" width="96" height="96"><div class="equipment-info"><b>${escapeHtml(name)}</b><small>${detail}</small><small class="equipment-status">${status}</small></div><button data-buy="${e.id}" aria-label="${h(owned?'shop.owned_aria':'shop.buy_aria',{name,price:money(e.price)})}" ${enabled?'':'disabled'}>${owned?h('shop.owned'):escapeHtml(money(e.price))}</button></div>`;
  }).join('')}</div><div class="actions"><button data-go="map">${h('shop.back_to_map')}</button></div>`;
}

export function victoryPlough(){
  return `<img class="victory-plough" src="${equipmentArt('plough')}" alt="${h('victory.plough_alt')}" width="320" height="320">`;
}
