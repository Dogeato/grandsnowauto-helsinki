import {equipment,targets} from './game_data.js';
import {canBuy,power} from './engine.js';

export const equipmentArt=id=>`assets/equipment/${id}.png`;
const money=n=>'€'+n.toLocaleString('en-GB');

export function equipmentShop(s){
  return `<h2>Equipment shop</h2><p>Best owned tool is selected automatically. Spend money to reduce clicks, or save cash to maximise profit.</p>
  <div class="shop-summary"><b>Available cash: ${money(s.cash)}</b><small>Current brush power: ×${power(s,'roof')} · Digging power: ×${power(s,'bank')}</small></div>
  <div class="shop">${equipment.map(e=>{
    const owned=s.owned.includes(e.id), enabled=canBuy(s,e.id);
    const locked=e.id==='plough'&&s.completed.length<targets.length;
    const detail=e.id==='plough'?'Victory purchase — complete all five thefts':`Brush power: ×${e.roof} · Digging power: ×${e.bank}`;
    const status=owned?'Purchased':locked?`${s.completed.length}/${targets.length} cars stolen`:s.cash<e.price?`Need ${money(e.price-s.cash)} more`:enabled?'Available to buy':'Unavailable';
    return `<div class="item equipment-item${owned?' equipment-owned':''}${e.id==='plough'?' equipment-final':''}"><img class="equipment-icon" src="${equipmentArt(e.id)}" alt="" width="96" height="96"><div class="equipment-info"><b>${e.name}</b><small>${detail}</small><small class="equipment-status">${status}</small></div><button data-buy="${e.id}" aria-label="${owned?`${e.name}: Owned`:`Buy ${e.name} for ${money(e.price)}`}" ${enabled?'':'disabled'}>${owned?'✓ Owned':money(e.price)}</button></div>`;
  }).join('')}</div><div class="actions"><button data-go="map">Back to map</button></div>`;
}

export function victoryPlough(){
  return `<img class="victory-plough" src="${equipmentArt('plough')}" alt="Your new yellow municipal snowplough" width="320" height="320">`;
}
