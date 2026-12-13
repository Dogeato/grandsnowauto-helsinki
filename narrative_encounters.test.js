import {t as tr} from './localization.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {kallioCertificate,narrativeEncounter,kallioCertificateCopy} from './narrative_encounters.js';

test('Kallio certificate uses the crest, localized SVG stamp and readable document text',()=>{
  const html=kallioCertificate();
  assert.match(html,/assets\/narrative\/kallio\/coat_of_arms\.webp/);
  assert.match(html,/<svg class="certificate-stamp"/);
  assert.match(html,/>APPROVED<\/text>/);
  for(const copy of Object.values(kallioCertificateCopy)) assert.ok(html.includes(copy));
  assert.match(html,/aria-labelledby="kallio-certificate-title"/);
  assert.match(html,/id="kallio-certificate-title"/);
  assert.match(html,/Not an official municipal document/);
});
test('Kallio receives the certificate; unfinished encounters retain existing text',()=>{
  assert.equal(narrativeEncounter({id:'kallio',event:'old text'}),kallioCertificate());
  for(const id of ['unknown']){
    assert.equal(narrativeEncounter({id,event:'Existing outcome'}),'<p>Existing outcome</p>');
  }
});
test('Pasila displays the traffic jam artwork and supporting text',()=>{
  const html=narrativeEncounter({id:'pasila',event:'Leaving Pasila turns out to be more difficult than stealing the car.'});
  assert.ok(html.includes('The Perfect Getaway'));
  assert.ok(html.includes('assets/narrative/pasila/pasila_getaway_scene.webp'));
  assert.ok(html.includes('Leaving Pasila turns out to be more difficult than stealing the car.'));
  assert.ok(html.includes('alt="Two lanes of stationary outbound traffic'));
  assert.ok(!html.includes('kallio-certificate'));
});
test('Töölö displays its illustration and resident dialogue as separate HTML',()=>{
  const dialogue='Young man! You cannot leave this snowbank in the middle of the pavement. You will move it immediately!';
  const html=narrativeEncounter({id:'toolo',event:dialogue});
  assert.ok(html.includes('Apprehended in the Act'));
  assert.ok(html.includes('assets/narrative/toolo/toolo_apprehended_scene.webp'));
  assert.ok(html.includes(`<p class="narrative-dialogue">“${dialogue}”</p>`));
  assert.match(html,/aria-labelledby="toolo-encounter-title"/);
  assert.ok(!html.includes('kallio-certificate'));
});
test('Töölö dialogue is supplied by localization and player comment is preserved',async()=>{
  const {targets}=await import('./game_data.js');
  const t=targets.find(t=>t.id==='toolo');
  assert.equal(t.reward,750);
  assert.equal(tr(`targets.${t.id}.comment`),'They have it easy in Vice City.');
  assert.ok(narrativeEncounter(t).includes('You will move it immediately!'));
});

test('Eira displays the illustrated dashboard and readable low battery information',()=>{
  const html=narrativeEncounter({id:'eira'});
  for(const text of ['Range Anxiety','assets/narrative/eira/eira_range_anxiety.webp','3 km','−18°C','Remaining range','Battery critically low']) assert.ok(html.includes(text));
  assert.match(html,/class="eira-instruments" viewBox="0 0 730 180" role="img"/);
  assert.ok(!html.includes('fictional-livestream'));
});
test('Eira retains its reward and uses the new winter comment',async()=>{
  const {targets}=await import('./game_data.js');
  const t=targets.find(t=>t.id==='eira');
  assert.equal(t.reward,3000);
  assert.equal(tr(`targets.${t.id}.comment`),'Almost ready for the Finnish winter.');
  assert.ok(!narrativeEncounter(t).includes('police'));
});
