import test from 'node:test';
import assert from 'node:assert/strict';
import {preferredUnits,initializeUnits,selectUnits,getUnits,UNITS_KEY,setLanguage,measurementText} from './localization.js';
import {eiraRangeAnxiety} from './narrative_encounters.js';

test('unit defaults use primary browser region and saved choice wins',()=>{
  for(const locale of ['en-US','en-GB','es-US']) assert.equal(preferredUnits({languages:[locale]}),'imperial');
  for(const locale of ['en','en-CA','en-AU','fi-FI','invalid_locale']) assert.equal(preferredUnits({languages:[locale]}),'metric');
  assert.equal(preferredUnits({languages:['fi-FI','en-US']}),'metric');
  assert.equal(preferredUnits({stored:'metric',languages:['en-US']}),'metric');
  assert.equal(preferredUnits({stored:'invalid',languages:['en-GB']}),'imperial');
});
test('manual selection is persisted independently and survives unavailable storage',()=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  const store=new Map();
  try{
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
    assert.equal(selectUnits('imperial'),true);
    assert.equal(store.get(UNITS_KEY),'imperial');
    assert.equal(selectUnits('invalid'),false);
    assert.equal(initializeUnits(),'imperial');
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem(){throw Error()},setItem(){throw Error()}}});
    assert.equal(selectUnits('metric'),true);
    assert.equal(getUnits(),'metric');
  }finally{
    if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage;
    selectUnits('metric');
  }
});
test('both languages render coherent unit-sensitive dashboard and snowfall',async()=>{
  try{
    for(const lang of ['en','fi']){
      await setLanguage(lang);
      for(const [units,range,speed,temp,snow] of [['metric','3 km','0 km/h','−18','37 cm'],['imperial','2 mi','0 mph','0','15 in']]){
        selectUnits(units);
        const html=eiraRangeAnxiety();
        assert.ok(html.includes(range));assert.ok(html.includes(speed));assert.ok(html.includes(temp));
        assert.ok(measurementText('narrative.eira.dashboard_aria').includes(range));
        assert.ok(measurementText('narrative.eira.mobile_summary').includes(range));
        assert.ok(measurementText('map.snowfall').includes(snow));
        assert.ok(measurementText('targets.eira.event').includes(range));
      }
    }
  }finally{selectUnits('metric');await setLanguage('en');}
});
