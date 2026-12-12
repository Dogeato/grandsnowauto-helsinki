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

test('unfinished neighbourhoods retain the existing fallback renderer',()=>{
  for(const t of targets.filter(t=>t.id!=='kallio')) assert.equal(illustratedScene(t,initial()),null);
});
