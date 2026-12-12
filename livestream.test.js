import test from 'node:test';
import assert from 'node:assert/strict';
import {comments,streamFrame,playStream} from './livestream.js';
import {narrativeEncounter} from './narrative_encounters.js';
import {targets} from './game_data.js';
test('Punavuori uses the committed illustration, fictional feed and revised comment',()=>{
  const t=targets.find(t=>t.id==='punavuori'),html=narrativeEncounter(t);
  assert.equal(t.reward,1500);assert.equal(t.comment,'I should start charging for this.');
  assert.match(html,/Going Viral/);assert.match(html,/assets\/narrative\/punavuori\/punavuori_livestream\.png/);
  for(const [,message] of comments)assert.ok(html.includes(message));
  assert.match(html,/Fictional livestream/);assert.match(html,/LIVE/);
});
test('feed grows and stops after eight ticks',()=>{
  let cb, cancelled=0;const frames=[];
  playStream(f=>frames.push(f),{schedule:f=>(cb=f,1),cancel:id=>{assert.equal(id,1);cancelled++;}});
  for(let i=0;i<8;i++)cb();
  assert.deepEqual(frames[0],streamFrame(0));assert.deepEqual(frames.at(-1),streamFrame(8));
  assert.equal(frames.at(-1).visible,comments.length);assert.equal(cancelled,1);
});
test('early exit cancels timer and reduced motion shows all comments immediately',()=>{
  let cancelled=0;const stop=playStream(()=>{},{schedule:()=>2,cancel:()=>cancelled++});stop();stop();assert.equal(cancelled,1);
  playStream(f=>assert.equal(f.visible,comments.length),{reduced:true,schedule:()=>assert.fail('Unexpected timer')});
});
