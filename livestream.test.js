import {t as tr} from './localization.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {comments,streamFrame,playStream} from './livestream.js';
import {narrativeEncounter} from './narrative_encounters.js';
import {targets} from './game_data.js';
test('Punavuori uses the committed illustration, fictional feed and revised comment',()=>{
  const t=targets.find(t=>t.id==='punavuori'),html=narrativeEncounter(t);
  assert.equal(t.reward,1500);assert.equal(tr(`targets.${t.id}.comment`),'I should start charging for this.');
  assert.match(html,/Going Viral/);assert.match(html,/assets\/narrative\/punavuori\/punavuori_livestream\.webp/);
  for(const [,key] of comments)assert.ok(html.includes(tr(key)));
  assert.match(html,/Fictional livestream/);assert.match(html,/LIVE/);
  assert.match(html,/data-viewers><b>2,847<\/b> watching/);
  assert.match(html,/data-likes><b>1,200<\/b> likes/);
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

test('live element localizes updated counters and retains bold numerals',async context=>{
  let Component;
  const stubs={customElements:{get:()=>undefined,define:(name,klass)=>{
    assert.equal(name,'fictional-livestream');Component=klass;
  }},HTMLElement:class{},matchMedia:()=>({matches:true})};
  for(const [key,value] of Object.entries(stubs)){
    const previous=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});
    context.after(()=>{if(previous)Object.defineProperty(globalThis,key,previous);else delete globalThis[key];});
  }
  await import('./livestream.js?localized-counter-test');
  const viewers={innerHTML:''},likes={innerHTML:''},rows=comments.map(()=>({hidden:true}));
  const element=new Component();
  element.querySelector=selector=>selector==='[data-viewers]'?viewers:likes;
  element.querySelectorAll=()=>rows;
  element.connectedCallback();
  assert.equal(viewers.innerHTML,'<b>3,943</b> watching');
  assert.equal(likes.innerHTML,'<b>1,864</b> likes');
  assert.ok(rows.every(row=>!row.hidden));
  element.disconnectedCallback();
  assert.equal(element.stopStream,null);
});
