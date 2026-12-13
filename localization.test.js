import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {t as tr,h,escapeHtml,createTranslator,getLanguage,setLanguage,supportedLanguages,formatNumber,formatMoney} from './localization.js';
import {initial,begin,clear} from './engine.js';
import {targets,equipment} from './game_data.js';

const catalogue=JSON.parse(await readFile(new URL('./locales/en.json',import.meta.url),'utf8'));
const flatten=(value,prefix='')=>{
  assert.ok(value && typeof value==='object' && !Array.isArray(value),`Invalid catalogue section: ${prefix}`);
  return Object.entries(value).flatMap(([key,entry])=>{
    const path=prefix?`${prefix}.${key}`:key;
    return typeof entry==='string'?[[path,entry]]:flatten(entry,path);
  });
};

test('all English catalogue entries are non-empty and support named placeholders',()=>{
  const entries=flatten(catalogue);
  assert.ok(entries.length>100);
  for(const [key,template] of entries){
    assert.ok(template.trim(),key);
    const names=[...template.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)\}/g)].map(m=>m[1]);
    const values=Object.fromEntries(names.map(name=>[name,`VALUE_${name}`]));
    assert.equal(tr(key,values),template.replace(/\{([A-Za-z][A-Za-z0-9_]*)\}/g,(_,name)=>values[name]),key);
  }
  for(const target of targets){
    for(const field of ['car','comment','event']) assert.ok(tr(`targets.${target.id}.${field}`));
    assert.ok(tr(`narrative.${target.id}.title`));
    assert.equal(Object.hasOwn(target,'car'),false);
  }
  for(const tool of equipment){
    assert.ok(tr(`equipment.${tool.id}.name`));
    assert.equal(Object.hasOwn(tool,'name'),false);
  }
});

test('static HTML text and alternative text bindings resolve to English catalogue keys',async()=>{
  const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
  const keys=[...html.matchAll(/data-i18n(?:-alt)?="([^"]+)"/g)].map(match=>match[1]);
  const version=html.match(/data-version="([^"]+)"/)[1];
  assert.deepEqual(keys.sort(),['footer.disclaimer','footer.restart','header.eyebrow','header.logo_alt','header.tagline']);
  for(const key of keys)assert.ok(tr(key,{version}));
  assert.match(html,/<html lang="en">/);
});

test('interpolation, fallback and missing-key checks use plain text and named values',()=>{
  const en={group:{one:'{first} then {second}',two:'Fallback {count}',three:'Non-empty'}};
  const alternate={group:{one:'{second} before {first}',three:''}};
  const translate=createTranslator(alternate,en);
  assert.equal(translate('group.one',{first:'A',second:'B'}),'B before A');
  assert.equal(translate('group.two',{count:0}),'Fallback 0');
  assert.equal(translate('group.three'),'Non-empty');
  assert.throws(()=>translate('group.two'),/Missing localization value count/);
  assert.throws(()=>translate('group.missing'),/Missing localization key/);
  assert.throws(()=>translate('toString'),/Missing localization key/);
  assert.equal(tr('stats.time_spent',{minutes:82}),'Time spent: 82 min');
});

test('HTML and SVG text is escaped after interpolation',()=>{
  const text='"<&>\'';
  assert.equal(escapeHtml(text),'&quot;&lt;&amp;&gt;&#39;');
  assert.equal(tr('common.quote',{text}),'“'+text+'”');
  assert.equal(h('common.quote',{text}),'“&quot;&lt;&amp;&gt;&#39;”');
});

test('English is the only enabled language and retains existing number formatting',async()=>{
  assert.deepEqual(supportedLanguages,['en']);
  assert.equal(getLanguage(),'en');
  assert.equal(await setLanguage('fi'),false);
  assert.equal(await setLanguage('../en'),false);
  assert.equal(await setLanguage('en'),true);
  assert.equal(getLanguage(),'en');
  assert.equal(formatNumber(2847),'2,847');
  assert.equal(formatMoney(2500),'€2,500');
  assert.equal(formatMoney(0),'€0');
});

// Minimal DOM harness: exercise the real game module and its event handlers
// without a browser dependency. Visual/layout testing is still manual.
function browser(context,saved,best=82,bestCash=3350){
  const elements=Object.fromEntries(['stats','nav','screen','reset'].map(id=>[id,{
    textContent:'',innerHTML:'',querySelector:()=>null,
    addEventListener(type,listener){this[type]=listener;}
  }]));
  const chrome=[
    {dataset:{i18n:'header.eyebrow',version:'0.5.0'}},
    {dataset:{i18n:'header.tagline'}},
    {dataset:{i18n:'footer.disclaimer'}},
    Object.assign(elements.reset,{dataset:{i18n:'footer.restart'}})
  ];
  const logo={dataset:{i18nAlt:'header.logo_alt'}};
  const doc={documentElement:{lang:'en'},activeElement:null,
    getElementById:id=>elements[id],
    querySelectorAll:selector=>selector==='[data-i18n]'?chrome:selector==='[data-i18n-alt]'?[logo]:[],
    addEventListener(type,listener){this[type]=listener;}
  };
  const storage=new Map([
    ['gsa-helsinki-v1',JSON.stringify(saved)],
    ['gsa-helsinki-best-v1',JSON.stringify(best)],
    ['gsa-helsinki-best-cash-v1',JSON.stringify(bestCash)]
  ]);
  let confirmation;
  for(const [key,value] of Object.entries({document:doc,localStorage:{
    getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,String(value))
  },confirm:message=>{confirmation=message;return false;}})){
    const previous=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});
    context.after(()=>{if(previous)Object.defineProperty(globalThis,key,previous);else delete globalThis[key];});
  }
  return {elements,chrome,logo,doc,
    click:dataset=>doc.click({target:{closest:()=>({dataset,disabled:false,getBoundingClientRect:()=>({left:0,top:0,width:1,height:1})})},detail:0}),
    saved:()=>JSON.parse(storage.get('gsa-helsinki-v1')),
    best:()=>JSON.parse(storage.get('gsa-helsinki-best-v1')),
    bestCash:()=>JSON.parse(storage.get('gsa-helsinki-best-cash-v1')),
    confirmation:()=>confirmation
  };
}

test('localized game renders an existing run, keeps records and completes a theft',async context=>{
  const saved=clear(begin(initial(),'kallio'),'roof');
  const b=browser(context,saved);
  await import('./game.js?localization-saved-run');
  const {elements:e}=b;
  assert.deepEqual(b.saved(),saved);
  assert.equal(b.doc.documentElement.lang,'en');
  assert.equal(b.chrome[0].textContent,'37 CM OF TROUBLE · PROTOTYPE 0.5.0');
  assert.equal(b.chrome[1].textContent,'Organised crime. Disorganised snow removal.');
  assert.equal(b.logo.alt,'GrandSnowAuto Helsinki — 37 cm of Trouble');
  assert.equal(e.reset.textContent,'Restart run');
  assert.match(e.stats.textContent,/Time spent: 1 min.*Best time: 82 min.*Best cash: €3,350/);
  assert.match(e.screen.innerHTML,/Kallio: Rusty compact/);
  assert.match(e.screen.innerHTML,/Brush snow/);
  b.click({clear:'roof'});
  assert.equal(b.saved().clicks,2);
  b.click({go:'map'});
  assert.match(e.screen.innerHTML,/23 min estimated remaining · Work saved/);
  assert.match(e.nav.innerHTML,/>Map<.*>Shop</);
  assert.deepEqual(b.saved().progress.kallio,{roof:8,bank:15});
  b.click({start:'kallio'});
  for(let i=0;i<8;i++)b.click({clear:'roof'});
  assert.match(e.screen.innerHTML,/Now dig out the snowbank/);
  for(let i=0;i<15;i++)b.click({clear:'bank'});
  b.click({steal:''});
  assert.match(e.screen.innerHTML,/Grand theft successful!/);
  assert.match(e.screen.innerHTML,/Certificate of Commendation/);
  assert.match(e.screen.innerHTML,/Apparently I am an entrepreneur in public services now/);
  assert.equal(b.saved().clicks,25);
  assert.equal(b.saved().cash,200);
  b.click({go:'shop'});
  assert.match(e.screen.innerHTML,/Equipment shop/);
  b.click({buy:'brush'});
  assert.match(e.screen.innerHTML,/Snow brush/);
  assert.match(e.screen.innerHTML,/✓ Owned/);
  assert.equal(b.saved().cash,150);
  assert.equal(b.best(),82);
  assert.equal(b.bestCash(),3350);
  e.reset.click();
  assert.equal(b.confirmation(),'Restart this run? Your personal records will be kept.');
  assert.equal(b.saved().clicks,25);
});

test('localized victory and replay retain both personal records',async context=>{
  const b=browser(context,{...initial(),completed:targets.map(target=>target.id),clicks:82,cash:5050},90,2600);
  await import('./game.js?localization-victory');
  const {elements:e}=b;
  assert.match(e.screen.innerHTML,/All targets complete!/);
  b.click({go:'shop'});
  b.click({buy:'plough'});
  assert.match(e.screen.innerHTML,/Municipal Crime Lord/);
  assert.match(e.screen.innerHTML,/82 min/);
  assert.match(e.screen.innerHTML,/€2,550/);
  assert.match(e.screen.innerHTML,/Personal best: €2,600/);
  assert.doesNotMatch(e.screen.innerHTML,/seconds elapsed|Snow-removal clicks/);
  assert.ok(b.saved().finished);
  assert.equal(b.best(),82);
  assert.equal(b.bestCash(),2600);
  b.click({replay:''});
  assert.equal(b.saved().clicks,0);
  assert.equal(b.best(),82);
  assert.equal(b.bestCash(),2600);
  assert.match(e.screen.innerHTML,/Choose your next target/);
});
