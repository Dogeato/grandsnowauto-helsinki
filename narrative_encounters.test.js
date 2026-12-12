import test from 'node:test';
import assert from 'node:assert/strict';
import {kallioCertificate,narrativeEncounter,kallioCertificateCopy} from './narrative_encounters.js';

test('Kallio certificate uses both assets and readable document text',()=>{
  const html=kallioCertificate();
  assert.match(html,/assets\/narrative\/kallio\/coat_of_arms\.png/);
  assert.match(html,/assets\/narrative\/kallio\/approval_stamp\.png/);
  for(const copy of Object.values(kallioCertificateCopy)) assert.ok(html.includes(copy));
  assert.match(html,/aria-labelledby="kallio-certificate-title"/);
  assert.match(html,/id="kallio-certificate-title"/);
  assert.match(html,/Not an official municipal document/);
});
test('only Kallio receives the certificate; other outcomes retain existing text',()=>{
  assert.equal(narrativeEncounter({id:'kallio',event:'old text'}),kallioCertificate());
  for(const id of ['pasila','toolo','punavuori','eira']){
    assert.equal(narrativeEncounter({id,event:'Existing outcome'}),'<p>Existing outcome</p>');
  }
});
