import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {catalogueUrl} from './localization.js';

const root=new URL('./',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');
const html=await read('index.html');
const imports=JSON.parse(html.match(/<script type="importmap">\s*([\s\S]*?)<\/script>/)[1]).imports;
const revision=html.match(/href="style\.css\?v=([a-f0-9]{16})"/)[1];
const modules=(await readdir(root)).filter(name=>name.endsWith('.js')&&!name.endsWith('.test.js')).sort();
const catalogues=(await readdir(new URL('locales/',root))).filter(name=>name.endsWith('.json')).map(name=>`locales/${name}`);

test('all runtime modules and CSS use exactly the same revision, with the import map before the entry point',()=>{
  assert.deepEqual(Object.keys(imports),modules.map(name=>`./${name}`));
  for(const name of modules)assert.equal(imports[`./${name}`],`./${name}?v=${revision}`);
  const entry='<script type="module">import "./game.js";</script>';
  assert.ok(html.includes(entry));
  assert.ok(html.indexOf('<script type="importmap">')<html.indexOf(entry));
  assert.doesNotMatch(html,/<script[^>]+src="game\.js/);
});

test('committed cache revision matches application contents; documentation and tests are excluded',async()=>{
  const hash=createHash('sha256');
  for(const name of [...modules,'style.css',...catalogues].sort()){
    const data=(await read(name)).replace(/\r\n/g,'\n');
    hash.update(name+'\0');
    hash.update(createHash('sha256').update(data,'utf8').digest());
  }
  assert.equal(revision,hash.digest('hex').slice(0,16),'Run python scripts/update_cache_revision.py before committing application changes.');
});

test('both locale catalogue URLs inherit the module revision and keep the deployment subdirectory',()=>{
  for(const code of ['en','fi']){
    const moduleUrl=`https://example.test/grandsnowauto-helsinki/localization.js?v=${revision}`;
    assert.equal(catalogueUrl(code,moduleUrl).href,`https://example.test/grandsnowauto-helsinki/locales/${code}.json?v=${revision}`);
    assert.equal(catalogueUrl(code,'http://localhost:8000/localization.js').href,`http://localhost:8000/locales/${code}.json`);
    assert.equal(catalogueUrl(code).search,'');
  }
});

test('revision manifest does not invalidate graphical asset URLs or version unrelated files',()=>{
  assert.doesNotMatch(html,/assets\/[^"\s]+\?v=/);
  assert.ok(html.includes('src="assets/logo/logo.webp"'));
  assert.ok(Object.keys(imports).every(key=>!key.includes('.test.')&&!key.startsWith('./assets/')));
});
