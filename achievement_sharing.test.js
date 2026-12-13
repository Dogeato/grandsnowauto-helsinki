import test from 'node:test';
import assert from 'node:assert/strict';
import {File} from 'node:buffer';
import {sharePayload,nativeShare,downloadAchievement,copyChallenge,bindAchievementSharing,sharingControls,ACHIEVEMENT_FILENAME} from './achievement_sharing.js';
import {achievementData} from './achievement_card.js';
import {setLanguage} from './localization.js';
const data=()=>achievementData({finished:1,clicks:82,cash:2550,completed:[1,2,3,4,5]});
const blob=new Blob(['test'],{type:'image/png'});
const file=new File([blob],ACHIEVEMENT_FILENAME,{type:'image/png'});

test('native share includes file, localized scores and separate clickable URL',()=>{
  const d=data(),p=sharePayload(d,file,{share(){},canShare:()=>true});
  assert.deepEqual(p.files,[file]);assert.equal(p.url,d.url);assert.match(p.text,/82 min/);assert.match(p.text,/€2,550/);assert.ok(!p.text.includes(d.url));
});
test('unsupported file sharing falls back to text; absent or blocked native share is hidden',()=>{
  const d=data();assert.ok(!sharePayload(d,file,{share(){},canShare:p=>!p.files}).files);
  assert.ok(!sharePayload(d,file,{share(){}}).files);
  assert.equal(sharePayload(d,file,{}),null);assert.equal(sharePayload(d,file,{share(){},canShare:()=>false}),null);
  assert.equal(sharePayload(d,file,{share(){},canShare(){throw Error();}}),null);
});
test('native sharing is invoked immediately and distinguishes cancellation from failure',async()=>{
  let called=false;const p=nativeShare({share(){called=true;return Promise.resolve();}},{});assert.ok(called);assert.equal(await p,'shared');
  assert.equal(await nativeShare({share(){throw Object.assign(Error(),{name:'AbortError'});}},{}),'cancelled');
  assert.equal(await nativeShare({share(){throw Error();}},{}),'failed');
});
test('download uses PNG filename, removes temporary link and revokes object URL later',()=>{
  const calls=[],link={click(){calls.push('click');},remove(){calls.push('remove');}};let cleanup;
  downloadAchievement(blob,{doc:{createElement:()=>link,body:{append:()=>calls.push('append')}},urlApi:{createObjectURL:b=>{assert.equal(b,blob);return 'blob:test';},revokeObjectURL:u=>calls.push(u)},schedule:fn=>{cleanup=fn;}});
  assert.equal(link.download,ACHIEVEMENT_FILENAME);assert.equal(link.href,'blob:test');assert.deepEqual(calls,['append','click','remove']);cleanup();assert.equal(calls.at(-1),'blob:test');
});
test('clipboard copies full challenge including URL and handles rejection',async()=>{
  const d=data();let copied;assert.ok(await copyChallenge({clipboard:{writeText:s=>{copied=s;}}},d.message));assert.equal(copied,d.message);
  assert.equal(await copyChallenge({},d.message),false);assert.equal(await copyChallenge({clipboard:{writeText(){throw Error();}}},d.message),false);
});
function controls(){const elements=Object.fromEntries(['share-achievement','save-achievement','copy-achievement','sharing-status','sharing-manual'].map(k=>[k,{hidden:true,disabled:true,textContent:'',addEventListener(_,fn){this.click=fn;},focus(){},select(){this.selected=true;}}]));return {elements,querySelector:s=>elements[s.slice(6,-1)]};}
test('preview preparation enables file share and download, and cancellation gives no error',async()=>{
  const c=controls(),e=c.elements;let received,downloaded;
  const prepare=bindAchievementSharing(c,data(),{nav:{canShare:()=>true,share:p=>{received=p;throw Object.assign(Error(),{name:'AbortError'});}},FileClass:File,makePng:async()=>blob,download:b=>{downloaded=b;}});
  assert.equal(e['share-achievement'].disabled,true);await prepare({});assert.equal(e['share-achievement'].disabled,false);assert.equal(e['save-achievement'].disabled,false);
  await e['share-achievement'].click();assert.equal(received.files[0].name,ACHIEVEMENT_FILENAME);assert.equal(e['sharing-status'].textContent,'');e['save-achievement'].click();assert.equal(downloaded,blob);
});
test('failed PNG and unavailable clipboard still offer manual localized challenge',async()=>{
  await setLanguage('fi');try{const d=data(),c=controls(),e=c.elements;assert.match(sharingControls(),/Kopioi haaste/);
    const prepare=bindAchievementSharing(c,d,{nav:{},makePng:async()=>{throw Error();}});await prepare({});assert.ok(e['share-achievement'].hidden);assert.ok(e['save-achievement'].disabled);
    await setLanguage('en');await e['copy-achievement'].click();assert.equal(e['sharing-manual'].value,d.message);assert.equal(e['sharing-manual'].hidden,false);assert.ok(e['sharing-manual'].selected);assert.match(e['sharing-status'].textContent,/Kopioi/);
  }finally{await setLanguage('en');}
});
test('failed artwork leaves native text sharing available',async()=>{
  const c=controls();let received;const prepare=bindAchievementSharing(c,data(),{nav:{share:p=>{received=p;}}});await prepare(null);await c.elements['share-achievement'].click();assert.ok(received.url.endsWith('?lang=en'));assert.ok(!received.files);
});
