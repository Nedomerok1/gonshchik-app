const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const tiers=html.slice(html.indexOf('const carRarities='),html.indexOf('function pvShow('));
const {carRarity,compareRarity,carRarities}=vm.runInNewContext(tiers+'({carRarity,compareRarity,carRarities})');

test('Regular vehicles use final percentage boundaries without modifying the odds',()=>{
 for(const [chance,id] of [[100,'common'],[30,'common'],[29.9,'uncommon'],[10,'uncommon'],
  [9.9,'rare'],[5,'rare'],[4.9,'epic'],[3,'epic'],[2.9,'legendary'],[2,'legendary'],
  [1.9,'mythic'],[1,'mythic']]){
  assert.equal(carRarity(Object.freeze({chance})).id,id);
 }
 assert.equal(carRarity(undefined).id,'common');
 assert.equal(carRarity({id:'sport'}).id,'common');
});

test('Winter takes precedence over fx, wheel rotation cannot change the garage order',()=>{
 const winter={fx:true,ny:true,chance:0},fortune={fx:true,chance:4.3};
 const cars=[{chance:30},fortune,{chance:1},winter,{chance:4.5},{chance:3.1}];
 assert.equal(carRarity(winter).id,'limited');
 for(const chance of [.8,1.5,3.2,4.3]){
  fortune.chance=chance;
  assert.equal(carRarity(fortune).id,'exclusive');
  assert.deepEqual(cars.slice().sort(compareRarity).map(v=>v.chance),[chance,0,1,3.1,4.5,30]);
 }
});

test('Each tier has its own localized badge and reveal keyframes',()=>{
 const names=new Set();
 for(const tier of carRarities){
  assert.equal(tier.n.length,2);
  assert.equal(tier.c,parseInt(tier.h.slice(1),16));
  const rule=html.split('.carDrop[data-rarity="'+tier.id+'"]::before')[1]?.split('}')[0];
  const effect=rule?.match(/animation-name:(\w+)/)?.[1];
  assert.ok(effect&&html.includes('@keyframes '+effect+'{'),tier.id);
  names.add(effect);
 }
 assert.equal(names.size,8);
});

test('Skipping parallel car drops grants local cars once and never duplicates a server credit',async()=>{
 const timers=new Map(),grants=[],v={id:'formula',chance:2};
 const node=()=>({append(){},style:{setProperty(){}},classList:{add(){}}});
 const context={
  document:{createElement:node},EN_:()=>false,L:ru=>ru,window:{},
  pickBy:pool=>pool[0],setInterval(){},clearInterval(){},allVehicleVariants:[v],
  modelOf:key=>key.split('~')[0],grantCar:id=>{grants.push(id);return id},
  setTimeout(fn,delay){timers.set(delay,fn);return delay},clearTimeout:id=>timers.delete(id)
 };
 const source=html.slice(html.indexOf('function flick(d,box'),html.indexOf('function summary(d,res)'));
 const flick=vm.runInNewContext(source+';flick',context),ctl=new AbortController();
 const draws=[null,'formula~2',null].map((unit,j)=>flick({k:'car',pool:()=>[v]},node(),j,unit,ctl.signal));
 ctl.abort();
 assert.deepEqual((await Promise.all(draws)).map(r=>r.unit),['formula','formula~2','formula']);
 assert.deepEqual(grants,['formula','formula']);
 assert.equal(timers.size,0);
});
test('Drop log keeps only the 50 most recent results and stores no ownership',()=>{
 const save={};
 const code=html.slice(html.indexOf('function recentCars()'),html.indexOf('function showNextWin()'));
 const log=vm.runInNewContext(code+'({recentCars,rememberCar})',{localStorage:{getItem:k=>save[k],setItem:(k,v)=>save[k]=v}});
 for(let i=0;i<55;i++)log.rememberCar({id:'test'+i,chance:5},'Japan');
 const rows=log.recentCars();
 assert.equal(rows.length,50);
 assert.equal(rows[0].id,'test54');
 assert.equal(rows.at(-1).id,'test5');
 assert.deepEqual(Object.keys(save),['gonshchikDrops']);
});
test('Local guarantee triggers on the tenth miss and resets by case',()=>{
 const source=html.slice(html.indexOf('function missCounts()'),html.indexOf('async function openCases('));
 let data='';
 const {localDraw,missCounts}=vm.runInNewContext(source+'({localDraw,missCounts})',{carRarity,pickBy:pool=>pool[0],localStorage:{getItem:()=>data,setItem:(k,v)=>data=v}});
 for(const chance of [5,12]){
  const pool=[{chance:80},{chance}],d={id:'test'+chance};
  for(let i=0;i<9;i++)assert.equal(localDraw(d,pool),pool[0]);
  assert.equal(localDraw(d,pool),pool[1]);
  assert.equal(missCounts()[d.id],0);
 }
});
