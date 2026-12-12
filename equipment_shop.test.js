import test from 'node:test';
import assert from 'node:assert/strict';
import {equipmentShop,victoryPlough,equipmentArt} from './equipment_shop.js';
import {initial,buy} from './engine.js';
import {equipment,targets} from './game_data.js';

const button=(html,id)=>html.match(new RegExp(`<button data-buy="${id}"[^>]*>[^<]*</button>`))[0];
test('all five equipment images and prices appear; no purchases initially available',()=>{
  const html=equipmentShop(initial());
  for(const e of equipment){assert.ok(html.includes(`src="${equipmentArt(e.id)}"`));assert.match(button(html,e.id),/disabled/);assert.ok(button(html,e.id).includes(`€${e.price.toLocaleString('en-GB')}`));}
  assert.match(html,/0\/5 cars stolen/);
});
test('purchase availability, ownership and current power follow engine state',()=>{
  let s={...initial(),cash:350};let html=equipmentShop(s);
  assert.doesNotMatch(button(html,'brush'),/disabled/);assert.match(button(html,'blower'),/disabled/);
  s=buy(s,'brush');html=equipmentShop(s);
  assert.match(button(html,'brush'),/✓ Owned/);assert.match(button(html,'brush'),/disabled/);
  assert.match(html,/Available cash: €300/);assert.match(html,/Current brush power: ×4/);
});
test('snowplough needs all thefts and sufficient cash; victory uses same artwork',()=>{
  let s={...initial(),cash:3000};assert.match(button(equipmentShop(s),'plough'),/disabled/);
  s={...s,completed:targets.map(t=>t.id),cash:2499};assert.match(button(equipmentShop(s),'plough'),/disabled/);
  s={...s,cash:2500};assert.doesNotMatch(button(equipmentShop(s),'plough'),/disabled/);
  assert.ok(buy(s,'plough').finished);assert.ok(victoryPlough().includes(equipmentArt('plough')));
});
