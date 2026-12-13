import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,begin,clear,pause} from './engine.js';
import {targets} from './game_data.js';
import {illustratedAssets,illustratedScene,roofClip} from './illustrated_scene.js';

const kallio=targets.find(t=>t.id==='kallio');

test('illustrated Kallio uses the committed asset paths and begins with both layers',()=>{
  const html=illustratedScene(kallio,begin(initial(),kallio.id));
  for(const path of Object.values(illustratedAssets.kallio)) assert.ok(html.includes(path));
  assert.match(html,/data-clear="roof"\s+aria-label/);
  assert.match(html,/data-clear="bank" disabled/);
  assert.equal(roofClip(1),'none');
});

test('roof removal advances the mask and enables bank only after roof is clear',()=>{
  let s=begin(initial(),kallio.id);
  s=clear(s,'roof');
  assert.notEqual(roofClip(s.roof/kallio.roof),'none');
  assert.notEqual(roofClip(.9),roofClip(.5));
  while(s.roof) s=clear(s,'roof');
  const html=illustratedScene(kallio,s);
  assert.doesNotMatch(html,/class="sprite roof-snow"/);
  assert.match(html,/data-clear="bank"\s+aria-label/);
  s=clear(s,'bank');
  assert.ok(illustratedScene(kallio,s).includes(`scaleY(${s.bank/kallio.bank})`));
  const resumed=begin(pause(s),kallio.id);
  assert.equal(illustratedScene(kallio,resumed),illustratedScene(kallio,s));
  while(s.bank) s=clear(s,'bank');
  assert.doesNotMatch(illustratedScene(kallio,s),/class="sprite bank-snow"/);
  assert.equal(s.clicks,kallio.roof+kallio.bank);
});

test('illustrated Pasila uses its own artwork and shared snowbank throughout clearing and resuming',()=>{
  const pasila=targets.find(t=>t.id==='pasila');
  let s=begin({...initial(),completed:[kallio.id]},pasila.id);
  const html=illustratedScene(pasila,s);
  for(const path of Object.values(illustratedAssets.pasila)) assert.ok(html.includes(path));
  assert.ok(!html.includes(illustratedAssets.kallio.car));
  assert.match(html,/data-clear="bank" disabled/);
  s=clear(s,'roof');
  assert.notEqual(illustratedScene(pasila,s),html);
  while(s.roof) s=clear(s,'roof');
  assert.doesNotMatch(illustratedScene(pasila,s),/class="sprite roof-snow"/);
  s=clear(s,'bank');
  assert.ok(illustratedScene(pasila,s).includes(`scaleY(${s.bank/pasila.bank})`));
  assert.equal(illustratedScene(pasila,begin(pause(s),pasila.id)),illustratedScene(pasila,s));
  while(s.bank) s=clear(s,'bank');
  assert.doesNotMatch(illustratedScene(pasila,s),/class="sprite bank-snow"/);
  assert.equal(s.clicks,pasila.roof+pasila.bank);
});

test('illustrated Töölö uses its own artwork and shared snowbank throughout clearing and resuming',()=>{
  const toolo=targets.find(t=>t.id==='toolo');
  let s=begin({...initial(),completed:[kallio.id,'pasila']},toolo.id);
  const html=illustratedScene(toolo,s);
  for(const path of Object.values(illustratedAssets.toolo)) assert.ok(html.includes(path));
  assert.ok(!html.includes(illustratedAssets.kallio.car));
  assert.match(html,/data-clear="bank" disabled/);
  s=clear(s,'roof');
  assert.notEqual(illustratedScene(toolo,s),html);
  while(s.roof) s=clear(s,'roof');
  assert.doesNotMatch(illustratedScene(toolo,s),/class="sprite roof-snow"/);
  s=clear(s,'bank');
  assert.ok(illustratedScene(toolo,s).includes(`scaleY(${s.bank/toolo.bank})`));
  assert.equal(illustratedScene(toolo,begin(pause(s),toolo.id)),illustratedScene(toolo,s));
  while(s.bank) s=clear(s,'bank');
  assert.doesNotMatch(illustratedScene(toolo,s),/class="sprite bank-snow"/);
  assert.equal(s.clicks,toolo.roof+toolo.bank);
});

test('illustrated Punavuori uses its own artwork and shared snowbank throughout clearing and resuming',()=>{
  const punavuori=targets.find(t=>t.id==='punavuori');
  let s=begin({...initial(),completed:[kallio.id,'pasila','toolo']},punavuori.id);
  const html=illustratedScene(punavuori,s);
  for(const path of Object.values(illustratedAssets.punavuori)) assert.ok(html.includes(path));
  assert.ok(html.includes('assets/backgrounds/punavuori.webp'));
  assert.ok(html.includes('assets/cars/porsche.webp'));
  assert.ok(html.includes('assets/snow/porsche_snow.webp'));
  assert.ok(html.includes('assets/snow/snowbank.webp'));
  assert.match(html,/data-clear="bank" disabled/);
  s=clear(s,'roof');
  assert.notEqual(illustratedScene(punavuori,s),html);
  while(s.roof) s=clear(s,'roof');
  assert.doesNotMatch(illustratedScene(punavuori,s),/class="sprite roof-snow"/);
  s=clear(s,'bank');
  assert.ok(illustratedScene(punavuori,s).includes(`scaleY(${s.bank/punavuori.bank})`));
  assert.equal(illustratedScene(punavuori,begin(pause(s),punavuori.id)),illustratedScene(punavuori,s));
  while(s.bank) s=clear(s,'bank');
  assert.doesNotMatch(illustratedScene(punavuori,s),/class="sprite bank-snow"/);
  assert.equal(s.clicks,punavuori.roof+punavuori.bank);
});

test('illustrated Eira uses its own artwork and shared snowbank throughout clearing and resuming',()=>{
  const eira=targets.find(t=>t.id==='eira');
  let s=begin({...initial(),completed:[kallio.id,'pasila','toolo','punavuori']},eira.id);
  const html=illustratedScene(eira,s);
  for(const path of Object.values(illustratedAssets.eira)) assert.ok(html.includes(path));
  assert.ok(html.includes('assets/backgrounds/eira.webp'));
  assert.ok(html.includes('assets/cars/luxury_ev.webp'));
  assert.ok(html.includes('assets/snow/luxury_ev_snow.webp'));
  assert.ok(html.includes('assets/snow/snowbank.webp'));
  assert.match(html,/data-clear="bank" disabled/);
  s=clear(s,'roof');
  assert.notEqual(illustratedScene(eira,s),html);
  while(s.roof) s=clear(s,'roof');
  assert.doesNotMatch(illustratedScene(eira,s),/class="sprite roof-snow"/);
  s=clear(s,'bank');
  assert.ok(illustratedScene(eira,s).includes(`scaleY(${s.bank/eira.bank})`));
  assert.equal(illustratedScene(eira,begin(pause(s),eira.id)),illustratedScene(eira,s));
  while(s.bank) s=clear(s,'bank');
  assert.doesNotMatch(illustratedScene(eira,s),/class="sprite bank-snow"/);
  assert.equal(s.clicks,eira.roof+eira.bank);
});

test('all five targets have illustrated artwork; unknown targets retain fallback',()=>{
  assert.deepEqual(Object.keys(illustratedAssets).sort(),targets.map(t=>t.id).sort());
  for(const t of targets) assert.ok(illustratedScene(t,{...initial(),roof:t.roof,bank:t.bank}));
  assert.equal(illustratedScene({id:'unknown'},initial()),null);
});
