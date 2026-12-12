const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=require('node:fs').readFileSync('index.html','utf8');
const source=html.slice(html.indexOf('function passports()'),html.indexOf('window.__ownRaw='));
test('Per-copy mileage, victories and peak speed survive a reload and start clean on key reuse',()=>{
 const save={gonshchikOnlineName:'Alex',gonshchikOwnedCars:'["brown"]'};
 const load=()=>vm.runInNewContext(source+'({grantCar,recordCar,passports})',{
  carKeys:JSON.parse(save.gonshchikOwnedCars),ownedCars:['brown'],retiredCar:()=>false,
  localStorage:{getItem:k=>save[k],setItem:(k,v)=>save[k]=v}
 });
 const g=load();
 g.recordCar('brown',3000,110,true);
 assert.equal(g.passports().brown.born,0);
 const key=g.grantCar('brown');
 assert.equal(key,'brown~2');
 g.recordCar(key,1234,93);
 g.recordCar(key,500,90,true);
 const p=load().passports();
 assert.equal(p[key].m,1734);assert.equal(p[key].s,93);assert.equal(p[key].w,1);
 assert.equal(p[key].first,'Alex');assert.ok(p[key].born>0);
 assert.equal(p.brown.m,3000);
 save.gonshchikOwnedCars='["brown"]';
 const next=load();next.grantCar('brown');
 assert.equal(next.passports()[key].m,0);
});
