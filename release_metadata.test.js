import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
const head=html.split('</head>')[0];
const base='https://dogeato.github.io/grandsnowauto-helsinki/';
const image=base+'assets/social/social_preview.jpg';
const meta=(attribute,key)=>{
  const tags=[...head.matchAll(/<meta\b[^>]*>/g)].map(m=>m[0]);
  const matches=tags.filter(tag=>tag.includes(`${attribute}="${key}"`));
  assert.equal(matches.length,1,`Expected one ${key} tag`);
  return matches[0].match(/\bcontent="([^"]*)"/)?.[1];
};

test('static Open Graph and social card metadata use the public canonical URL',()=>{
  assert.ok(head.includes(`<link rel="canonical" href="${base}">`));
  assert.equal(meta('property','og:url'),base);
  assert.equal(meta('property','og:type'),'website');
  assert.equal(meta('property','og:title'),'GrandSnowAuto Helsinki – 37 cm of Trouble');
  assert.equal(meta('name','twitter:title'),meta('property','og:title'));
  assert.equal(meta('name','description'),meta('property','og:description'));
  assert.equal(meta('name','twitter:description'),meta('property','og:description'));
  assert.equal(meta('property','og:image'),image);
  assert.equal(meta('name','twitter:image'),image);
  assert.equal(meta('property','og:image:type'),'image/jpeg');
  assert.equal(meta('property','og:image:width'),'1200');
  assert.equal(meta('property','og:image:height'),'630');
  assert.ok(meta('property','og:image:alt'));
  assert.equal(meta('name','twitter:card'),'summary_large_image');
});

test('browser icons use relative paths compatible with GitHub Pages project hosting',()=>{
  assert.ok(head.includes('<link rel="icon" href="favicon.ico" sizes="16x16 32x32 48x48">'));
  assert.ok(head.includes('<link rel="icon" type="image/png" sizes="32x32" href="favicon.png">'));
  assert.ok(head.includes('<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">'));
});
