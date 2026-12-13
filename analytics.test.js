import test from 'node:test';
import assert from 'node:assert/strict';
import {createAnalytics,gameplayEvents,isAnalyticsEnabled,ENDPOINT} from './analytics.js';
const publicLocation={origin:'https://dogeato.github.io',pathname:'/grandsnowauto-helsinki/',search:'?lang=fi'};
const start={clicks:0,finished:false},playing={clicks:1,finished:false},win={clicks:82,finished:true};
function harness(location=publicLocation,navigator={}){
  const calls=[],scripts=[];
  const env={location,navigator,document:{createElement:()=>({setAttribute(k,v){this[k]=v;}}),head:{appendChild:s=>scripts.push(s)}},goatcounter:{count:p=>calls.push(p)}};
  return {env,calls,scripts,a:createAnalytics(env)};
}
test('production only; excludes local, other projects and privacy signals',()=>{
  assert.ok(isAnalyticsEnabled(publicLocation));
  assert.ok(isAnalyticsEnabled({...publicLocation,pathname:'/grandsnowauto-helsinki/index.html'}));
  for(const loc of [undefined,{...publicLocation,origin:'http://localhost:8000'},{...publicLocation,pathname:'/other/'}])assert.equal(isAnalyticsEnabled(loc),false);
  assert.equal(isAnalyticsEnabled(publicLocation,{doNotTrack:'1'}),false);
  assert.equal(isAnalyticsEnabled(publicLocation,{globalPrivacyControl:true}),false);
  const h=harness({...publicLocation,origin:'http://localhost:8000'});h.a.setConsent(true);h.a.trackTransition(start,playing);assert.equal(h.scripts.length,0);
});
test('counts actual transitions only, including replay and existing saves',()=>{
  assert.deepEqual(gameplayEvents(start,playing),['game-started']);
  assert.deepEqual(gameplayEvents(playing,{...playing,clicks:2}),[]);
  assert.deepEqual(gameplayEvents(playing,win),['game-completed']);
  assert.deepEqual(gameplayEvents(win,win),[]);
  assert.deepEqual(gameplayEvents(win,start),[]);
  assert.deepEqual(gameplayEvents(start,{...start}),[]);
});
test('queues events before script load; one normalized visit, no scores',()=>{
  const h=harness();h.a.setConsent(true);h.a.setConsent(true);h.a.trackTransition(start,playing);h.a.trackTransition(playing,win);
  assert.equal(h.scripts.length,1);assert.equal(h.scripts[0]['data-goatcounter'],ENDPOINT);assert.equal(h.calls.length,0);
  h.scripts[0].onload();h.scripts[0].onload();
  assert.deepEqual(h.calls,[{path:'/grandsnowauto-helsinki/',title:'GrandSnowAuto Helsinki'},{path:'game-started',title:'Game started',event:true,no_session:true},{path:'game-completed',title:'Game completed',event:true,no_session:true}]);
  h.a.trackTransition(win,start);h.a.trackTransition(start,playing);h.a.trackTransition(playing,win);assert.equal(h.calls.length,5);
});
test('script failure and counter exceptions do not affect gameplay',()=>{
  const h=harness();h.a.setConsent(true);h.a.trackTransition(start,playing);h.scripts[0].onerror();h.scripts[0].onload();h.a.trackTransition(playing,win);assert.equal(h.calls.length,0);
  const j=harness();j.env.goatcounter.count=()=>{throw Error('blocked');};j.a.setConsent(true);assert.doesNotThrow(()=>j.scripts[0].onload());assert.doesNotThrow(()=>j.a.trackTransition(start,playing));
});
test('reload of existing save sends only a visit, not retrospective events',()=>{
  const h=harness();h.a.setConsent(true);h.scripts[0].onload();assert.equal(h.calls.length,1);
  h.a.trackTransition(playing,{...playing,clicks:2});assert.equal(h.calls.length,1);
});


test('no explicit consent means no script, no visits and no queued gameplay',()=>{
  const h=harness();
  h.a.trackTransition(start,playing);h.a.trackTransition(playing,win);
  h.a.setConsent(false);h.a.setConsent(undefined);h.a.setConsent('true');
  assert.equal(h.scripts.length,0);assert.equal(h.calls.length,0);
  h.a.setConsent(true);h.scripts[0].onload();
  assert.deepEqual(h.calls.map(p=>p.path),['/grandsnowauto-helsinki/']);
});
test('withdrawal drops queued events and prevents sending when script finishes',()=>{
  const h=harness();h.a.setConsent(true);h.a.trackTransition(start,playing);
  h.a.setConsent(false);h.a.trackTransition(playing,win);h.scripts[0].onload();
  assert.equal(h.calls.length,0);
  h.a.setConsent(true);
  assert.equal(h.scripts.length,1);
  assert.deepEqual(h.calls.map(p=>p.path),['/grandsnowauto-helsinki/']);
  h.a.trackTransition(start,playing);
  assert.equal(h.calls[1].path,'game-started');
});
test('withdrawal after load and subsequent opt-in do not replay events or duplicate visit',()=>{
  const h=harness();h.a.setConsent(true);h.scripts[0].onload();
  h.a.trackTransition(start,playing);h.a.setConsent(false);h.a.trackTransition(playing,win);
  h.a.setConsent(true);h.a.trackTransition(win,start);h.a.trackTransition(start,playing);
  h.a.trackTransition(playing,win);
  assert.deepEqual(h.calls.map(p=>p.path),['/grandsnowauto-helsinki/','game-started','game-started','game-completed']);
  assert.equal(h.scripts.length,1);
});
test('regrant while loading queues only events from the new consent period',()=>{
  const h=harness();h.a.setConsent(true);h.a.trackTransition(start,playing);
  h.a.setConsent(false);h.a.trackTransition(playing,win);h.a.setConsent(true);
  h.a.trackTransition(playing,win);h.scripts[0].onload();
  assert.deepEqual(h.calls.map(p=>p.path),['/grandsnowauto-helsinki/','game-completed']);
});
test('explicit consent cannot override browser privacy signals',()=>{
  for(const navigator of [{doNotTrack:'1'},{globalPrivacyControl:true}]){
    const h=harness(publicLocation,navigator);h.a.setConsent(true);h.a.trackTransition(start,playing);
    assert.equal(h.scripts.length,0);assert.equal(h.calls.length,0);
  }
  const h=harness();h.a.setConsent(true);h.env.navigator.globalPrivacyControl=true;
  h.scripts[0].onload();assert.equal(h.calls.length,0);
});
