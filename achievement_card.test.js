import test from 'node:test';
import assert from 'node:assert/strict';
import {achievementData,drawAchievementCard,renderAchievementCard,achievementPng,showAchievementPreview,CARD_SIZE,GAME_URL,LOGO_ART} from './achievement_card.js';
import {setLanguage} from './localization.js';
import {initial} from './engine.js';
import {targets} from './game_data.js';
import {equipmentArt} from './equipment_shop.js';

const run=()=>({...initial(),finished:123456,clicks:82,cash:2550,completed:targets.map(t=>t.id),owned:['plough']});
function fakeCanvas(){
  const texts=[],images=[];
  const context={font:'',fillRect(){},beginPath(){},roundRect(){},fill(){},arc(){},
    measureText(text){return {width:text.length*Number(this.font.match(/(\d+)px/)[1])*.65};},
    fillText(text,x,y,maxWidth){texts.push({text,x,y,maxWidth,measured:this.measureText(text).width});},
    drawImage(...args){images.push(args);}};
  return {texts,images,getContext:type=>type==='2d'?context:null};
}
const logo={naturalWidth:1536,naturalHeight:1024};
const plough={naturalWidth:1024,naturalHeight:1024};

test('achievement uses the completed run rather than independent personal records',()=>{
  const state={...run(),bestClicks:50,bestCash:3350};
  const copy=structuredClone(state);
  const data=achievementData(state);
  assert.equal(data.minutes,'82 min');assert.equal(data.cash,'€2,550');
  assert.equal(data.url,GAME_URL+'?lang=en');
  assert.match(data.message,/82 min/);assert.match(data.message,/€2,550/);
  assert.ok(data.message.endsWith(data.url));assert.doesNotMatch(data.message,/3,350/);
  assert.deepEqual(state,copy);assert.ok(Object.isFrozen(data));
  assert.throws(()=>achievementData(initial()),/completed run/);
});
test('Finnish text, currency and URL are snapshotted before asynchronous rendering',async()=>{
  await setLanguage('fi');
  try{
    const data=achievementData(run());
    assert.equal(data.title,'Kunnallinen rikollispomo');
    assert.equal(data.cash.replace(/\s/g,' '),'2 550 €');
    assert.equal(data.url,GAME_URL+'?lang=fi');
    assert.ok(data.message.endsWith(data.url));
    await setLanguage('en');
    assert.equal(data.language,'fi');assert.equal(data.challenge,'Pystytkö parempaan?');
  }finally{await setLanguage('en');}
});
test('square canvas uses both approved images and fits text in its allocated width',async()=>{
  for(const code of ['en','fi']){
    await setLanguage(code);
    try{
      const canvas=fakeCanvas();const data=achievementData(run());
      assert.equal(drawAchievementCard(canvas,data,logo,plough),canvas);
      assert.equal(canvas.width,CARD_SIZE);assert.equal(canvas.height,1080);
      assert.deepEqual(canvas.images.map(i=>i[0]),[logo,plough]);
      for(const row of canvas.texts){assert.ok(row.measured<=row.maxWidth+1);assert.ok(row.y>0&&row.y<1080);}
      for(const value of [data.title,data.minutes,data.cash,data.displayUrl,data.summary])assert.ok(canvas.texts.some(row=>row.text===value));
    }finally{await setLanguage('en');}
  }
});
test('artwork loading is deferred until card generation and uses existing paths',async()=>{
  const paths=[];const canvas=fakeCanvas();const data=achievementData(run());
  assert.deepEqual(paths,[]);
  await renderAchievementCard(canvas,data,{loadImage:async path=>{paths.push(path);return path===LOGO_ART?logo:plough;}});
  assert.deepEqual(paths,[LOGO_ART,equipmentArt('plough')]);
  await assert.rejects(renderAchievementCard(canvas,data,{loadImage:async()=>{throw new Error('offline');}}),/offline/);
});
test('PNG export requests the correct MIME type and rejects an empty result',async()=>{
  const blob=new Blob(['test'],{type:'image/png'});
  assert.equal(await achievementPng({toBlob(callback,type){assert.equal(type,'image/png');callback(blob);}}),blob);
  await assert.rejects(achievementPng({toBlob(callback){callback(null);}}),/PNG export failed/);
});
test('failed artwork load is a localized non-blocking preview error',async()=>{
  const canvas={hidden:true},status={hidden:false,textContent:''};
  const container={querySelector:s=>s==='canvas'?canvas:status};
  await showAchievementPreview(container,achievementData(run()));
  assert.equal(canvas.hidden,true);assert.equal(status.hidden,false);
  assert.match(status.textContent,/Could not create/);
});
