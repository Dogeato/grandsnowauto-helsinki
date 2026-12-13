import test from 'node:test';import assert from 'node:assert/strict';import {initial,begin,clear,steal,buy,canBuy,pause,records,available,remaining,hasProgress,migrateSave} from './engine.js';import {targets,equipment} from './game_data.js';
function job(s,t){s=begin(s,t.id);while(s.roof)s=clear(s,'roof');while(s.bank)s=clear(s,'bank');return steal(s);}
test('gates, click accounting, and duplicate protection',()=>{let s=initial();assert.equal(begin(s,'eira').active,'eira');assert.equal(begin(s,'unknown'),s);s=begin(s,'kallio');assert.equal(begin(s,'eira'),s);assert.equal(clear(s,'bank'),s);assert.equal(steal(s),s);s=clear(s,'roof');assert.equal(s.clicks,1);assert.equal(buy(s,'brush'),s);while(s.roof)s=clear(s,'roof');assert.equal(clear(s,'roof'),s);while(s.bank)s=clear(s,'bank');s=steal(s);assert.equal(s.clicks,25);assert.equal(s.cash,200);assert.equal(steal(s),s);assert.equal(begin(s,'kallio'),s);});
test('completion without upgrades',()=>{let s=initial();for(const t of targets)s=job(s,t);assert.equal(s.clicks,720);assert.ok(canBuy(s,'plough'));s=buy(s,'plough');assert.ok(s.finished);assert.equal(s.cash,3350);});
test('optimal score across all target orders and equipment purchases',()=>{
  let states=[initial()];
  for(let step=0;step<targets.length;step++){
    const unique=new Map();
    for(const s of states) for(let mask=0;mask<16;mask++){
      let a=s;for(let i=0;i<4;i++)if(mask&(1<<i))a=buy(a,equipment[i].id);
      for(const t of targets.filter(t=>available(a,t.id))){
        const n=job(a,t), key=JSON.stringify([[...n.completed].sort(),[...n.owned].sort(),n.cash]);
        if(!unique.has(key)||unique.get(key).clicks>n.clicks)unique.set(key,n);
      }
    }
    states=[...unique.values()];
  }
  assert.equal(Math.min(...states.filter(s=>canBuy(s,'plough')).map(s=>s.clicks)),85);
});

test('strategic route beats conventional progression with the same final cash',()=>{
  const [kallio,pasila,toolo,punavuori,eira]=targets;
  const starter=buy(buy(job(initial(),kallio),'brush'),'shovel');
  assert.equal(starter.cash,50);

  let linear=job(starter,pasila);
  assert.equal(linear.cash,450);
  assert.equal(canBuy(linear,'blower'),false);
  assert.ok(canBuy(linear,'probrush'));
  linear=buy(linear,'probrush');
  linear=job(linear,toolo);
  assert.ok(canBuy(linear,'blower'));
  linear=buy(linear,'blower');
  linear=buy(job(job(linear,punavuori),eira),'plough');

  let strategic=job(starter,toolo);
  assert.equal(strategic.cash,800);
  strategic=buy(strategic,'probrush');
  assert.ok(canBuy(strategic,'blower'));
  strategic=buy(strategic,'blower');
  strategic=buy(job(job(job(strategic,pasila),punavuori),eira),'plough');

  assert.ok(linear.finished && strategic.finished);
  assert.equal(linear.clicks,91);
  assert.equal(strategic.clicks,85);
  assert.ok(strategic.clicks<linear.clicks);
  assert.equal(linear.cash,2450);
  assert.equal(strategic.cash,linear.cash);
});

test('pause, purchase, resume preserves work and clicks',()=>{let s=job(initial(),targets[0]);s=begin(s,'pasila');s=clear(s,'roof');s=pause(s);assert.equal(s.active,null);assert.equal(s.progress.pasila.roof,19);assert.equal(s.clicks,26);assert.equal(clear(s,'roof'),s);s=buy(s,'brush');s=begin(s,'pasila');assert.equal(s.roof,19);assert.equal(s.bank,55);s=clear(s,'roof');assert.equal(s.roof,15);while(s.roof)s=clear(s,'roof');s=clear(s,'bank');s=pause(s);s=buy(s,'shovel');s=begin(s,'pasila');assert.equal(s.bank,54);assert.equal(s.roof,0);s=clear(s,'bank');assert.equal(s.bank,49);while(s.bank)s=clear(s,'bank');s=steal(s);assert.equal(s.progress.pasila,undefined);s=begin(s,'toolo');assert.equal(s.roof,30);});
test('independent records only update on victory',()=>{assert.deepEqual(records(initial(),null,null),{bestClicks:null,bestCash:null});assert.deepEqual(records({...initial(),finished:1,clicks:110,cash:2650},100,2000),{bestClicks:100,bestCash:2650});assert.deepEqual(records({...initial(),finished:1,clicks:82,cash:2550},110,3350),{bestClicks:82,bestCash:3350});});

test('multiple independent jobs survive switching, purchases and JSON reload',()=>{
  let s=begin(initial(),'eira');s=clear(s,'roof');s=pause(s);
  s=begin(s,'punavuori');while(s.roof)s=clear(s,'roof');s=clear(s,'bank');s=pause(s);
  assert.equal(s.clicks,52);assert.equal(s.progress.eira.roof,79);assert.equal(s.progress.punavuori.bank,139);
  s=job(s,targets[0]);s=buy(s,'brush');s=migrateSave(JSON.parse(JSON.stringify(s)));
  assert.equal(s.clicks,77);assert.ok(hasProgress(s,'eira'));assert.ok(hasProgress(s,'punavuori'));
  s=begin(s,'eira');s=clear(s,'roof');assert.equal(s.roof,75);s=pause(s);
  s=begin(s,'punavuori');assert.equal(s.roof,0);assert.equal(s.bank,139);
  while(s.bank)s=clear(s,'bank');s=pause(s);assert.ok(hasProgress(s,'punavuori'));
  s=begin(s,'punavuori');assert.equal(s.bank,0);s=steal(s);
  assert.equal(s.progress.punavuori,undefined);assert.equal(s.progress.eira.roof,75);
  assert.equal(available(s,'punavuori'),false);assert.equal(canBuy(s,'plough'),false);
});
test('legacy paused, active and finished saves migrate without losing progress or score',()=>{
  const {progress,...base}=initial();
  let s=migrateSave({...base,completed:['kallio'],paused:'pasila',roof:0,bank:7,clicks:44,cash:200});
  assert.deepEqual(remaining(s,targets[1]),{roof:0,bank:7});assert.equal(s.clicks,44);
  s=begin(s,'pasila');assert.equal(s.bank,7);assert.equal(s.roof,0);
  const active=migrateSave({...base,active:'kallio',roof:3,bank:15,clicks:7});
  assert.equal(active.active,'kallio');assert.equal(active.roof,3);
  const finished=migrateSave({...base,finished:123,completed:targets.map(t=>t.id),clicks:82,cash:2550});
  assert.equal(finished.finished,123);assert.equal(finished.clicks,82);assert.equal(finished.cash,2550);
});
test('no-work visits do not create resume markers; reverse order can win',()=>{
  let s=pause(begin(initial(),'eira'));assert.equal(hasProgress(s,'eira'),false);
  for(const t of [...targets].reverse())s=job(s,t);
  assert.equal(s.clicks,720);assert.equal(buy(s,'plough').cash,3350);
});
