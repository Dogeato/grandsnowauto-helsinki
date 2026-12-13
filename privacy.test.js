import test from 'node:test';
import assert from 'node:assert/strict';
import {createPrivacy,readPrivacyPreference,writePrivacyPreference,PRIVACY_KEY,POLICY_VERSION} from './privacy.js';
function memory(){const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};}
test('unknown, corrupted and old preferences default to no consent',()=>{
  const s=memory();assert.equal(readPrivacyPreference(s),null);
  for(const value of ['bad','null','true','{}',JSON.stringify({version:0,analytics:true,decidedAt:'2026-12-13'}),JSON.stringify({version:1,analytics:true,decidedAt:'2026-12-13'}),JSON.stringify({version:POLICY_VERSION,analytics:'true',decidedAt:'2026-12-13'})]){
    s.setItem(PRIVACY_KEY,value);assert.equal(readPrivacyPreference(s),null);
  }
});
test('opt-in and rejection are persistent, versioned and separate from gameplay',()=>{
  const s=memory();s.setItem('gsa-helsinki-v2','saved');
  assert.equal(writePrivacyPreference(s,true,new Date('2026-12-13T10:00:00Z')),true);
  assert.equal(readPrivacyPreference(s),true);
  assert.deepEqual(JSON.parse(s.getItem(PRIVACY_KEY)),{version:POLICY_VERSION,analytics:true,decidedAt:'2026-12-13T10:00:00.000Z'});
  assert.equal(writePrivacyPreference(s,false),true);assert.equal(readPrivacyPreference(s),false);
  assert.equal(s.getItem('gsa-helsinki-v2'),'saved');
  s.removeItem(PRIVACY_KEY);assert.equal(readPrivacyPreference(s),null);
});
test('unavailable storage is nonfatal and invalid writes are rejected',()=>{
  const s={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
  assert.equal(readPrivacyPreference(s),null);assert.equal(writePrivacyPreference(s,true),false);
  assert.equal(writePrivacyPreference(memory(),'true'),false);
});
function harness(storage=memory()){
  const calls=[],listeners={};
  const trigger={addEventListener(type,fn){this[type]=fn;}};
  const dialog={open:false,innerHTML:'',addEventListener(type,fn){this[type]=fn;},showModal(){this.open=true;},close(){this.open=false;},querySelector(){return null;}};
  const env={localStorage:storage,document:{getElementById:id=>id==='privacy-dialog'?dialog:trigger},addEventListener(type,fn){listeners[type]=fn;}};
  const p=createPrivacy({env,analytics:{setConsent:v=>calls.push(v)},translate:k=>k,escape:String});
  const click=(action,tab)=>dialog.click({target:{closest:()=>({dataset:{privacyAction:action,privacyTab:tab}})}});
  const toggle=checked=>dialog.change({target:{matches:()=>true,checked}});
  return {p,storage,calls,dialog,trigger,click,toggle,listeners};
}
test('first visit defaults off; closing does not grant consent; acceptance is explicit',()=>{
  const h=harness();h.p.refresh();assert.deepEqual(h.calls,[false]);assert.equal(h.dialog.open,true);
  assert.doesNotMatch(h.dialog.innerHTML,/data-privacy-analytics checked/);
  h.click('close');assert.equal(readPrivacyPreference(h.storage),null);
  h.trigger.click();h.click('accept');assert.equal(readPrivacyPreference(h.storage),true);
  assert.deepEqual(h.calls,[false,true]);assert.equal(h.dialog.open,false);
});
test('save selection, reject, reopen, refresh and cross-tab withdrawal',()=>{
  const h=harness();h.p.refresh();h.toggle(true);h.click(undefined,'notice');
  assert.match(h.dialog.innerHTML,/data-privacy-analytics checked/);h.click('save');
  const j=harness(h.storage);j.p.refresh();assert.deepEqual(j.calls,[true]);assert.equal(j.dialog.open,false);
  j.trigger.click();j.click('reject');assert.equal(readPrivacyPreference(j.storage),false);
  assert.deepEqual(j.calls,[true,false]);h.listeners.storage({key:PRIVACY_KEY});assert.equal(h.calls.at(-1),false);
  j.trigger.click();j.toggle(true);j.click('save');assert.equal(j.calls.at(-1),true);
  j.p.refresh();assert.equal(j.dialog.open,false);
});

test('persistence failure does not prevent withdrawal and is reported in the dialog',()=>{
  const storage=memory();writePrivacyPreference(storage,true);
  storage.setItem=()=>{throw Error('quota');};
  const h=harness(storage);h.p.refresh();h.trigger.click();h.click('reject');
  assert.deepEqual(h.calls,[true,false]);assert.equal(readPrivacyPreference(storage),null);
  assert.equal(h.dialog.open,true);assert.match(h.dialog.innerHTML,/role="status" >privacy.save_failed/);
});

test('controller identity is in consent small print and full contact only in privacy notice',()=>{
  const h=harness();h.p.refresh();
  const sections=()=>[...h.dialog.innerHTML.matchAll(/<section ([^>]*)>([\s\S]*?)<\/section>/g)];
  let [consent,storage,notice]=sections();
  assert.equal(consent[1],'');
  assert.match(consent[2],/<p class="privacy-note">privacy\.choice_note<\/p>/);
  for(const section of [consent,storage])assert.doesNotMatch(section[2],/privacy\.controller_details|mailto:/);
  assert.equal(notice[1],'hidden');
  assert.match(notice[2],/privacy\.controller_details/);
  assert.match(notice[2],/mailto:asiakaspalvelu@dogeato\.fi/);
  assert.equal((h.dialog.innerHTML.match(/privacy\.controller_details/g)||[]).length,1);
  h.click(undefined,'notice');
  [consent,storage,notice]=sections();
  assert.equal(consent[1],'hidden');assert.equal(notice[1],'');
  assert.deepEqual(h.calls,[false]);
  assert.equal(POLICY_VERSION,2);
});
