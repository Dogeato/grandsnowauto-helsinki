import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,begin,clear,pause,steal} from './engine.js';
import {targets} from './game_data.js';
import {markerState,strategicMap} from './strategic_map.js';

test('map includes all five markers, attribution and existing selection hooks',()=>{
  const html=strategicMap(initial());
  assert.ok(html.includes('assets/maps/helsinki_map.webp'));
  assert.ok(html.includes('https://www.openstreetmap.org/copyright'));
  for(const t of targets) assert.ok(html.includes(`data-start="${t.id}"`));
  assert.equal((html.match(/ disabled>/g)||[]).length,0);
  assert.equal(markerState(initial(),targets[0]),'available');
  assert.equal(markerState(initial(),targets[1]),'available');
});
test('markers reflect pause, resume, completion and free selection',()=>{
  let s=begin(initial(),'kallio');s=clear(s,'roof');s=pause(s);
  assert.equal(markerState(s,targets[0]),'resume');
  assert.match(strategicMap(s),/map-marker resume/);
  s=pause(clear(begin(s,'eira'),'roof'));
  assert.equal(markerState(s,targets[4]),'resume');
  assert.equal(markerState(s,targets[0]),'resume');
  s=begin(s,'kallio');while(s.roof)s=clear(s,'roof');while(s.bank)s=clear(s,'bank');s=steal(s);
  assert.equal(markerState(s,targets[0]),'done');
  assert.equal(markerState(s,targets[1]),'available');
  assert.equal(markerState(s,targets[2]),'available');
  assert.match(strategicMap(s),/map-marker done/);
  assert.equal(markerState(s,targets[4]),'resume');
});
