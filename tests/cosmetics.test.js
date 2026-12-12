const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync(require('node:path').join(__dirname,'..',name),'utf8');
const html=read('index.html'),catalog=read('catalog-v344.html');
const between=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const data=vm.runInNewContext('const '+between("PLATES=[{id:'pl_a'",'function seriesPlate(')
 +between('const PAINTS=[','const PAINT_BOOST=')
 +between('const nyVariants=[','const allVehicleVariants=')
 +between('function vehicleOdds(','function carGate(')
 +between('const NP=[','// картинка приза-подарков')
 +'({PLATES,PAINTS,plateDeck,paintDeck,seriesTiers,seriesSlots,winterPool,namedPlate,adventSchedule,adventDay,adventState})');
const {seriesTiers,seriesSlots,winterPool,namedPlate,adventSchedule,adventDay,adventState}=data;
const sum=(a,key)=>a.reduce((s,p)=>s+Math.round(p[key]*100),0);
for(const [items,deck] of [[data.PLATES,data.plateDeck],[data.PAINTS,data.paintDeck]]){
 test(items[0].id+' unique series and daily rotation',()=>{
  for(const q of seriesTiers)assert.ok(items.filter(p=>p.q===q&&p.tier!=null).length>=108);
  for(const field of [p=>p.id,p=>p.t||p.n])assert.equal(new Set(items.map(field)).size,items.length);
  const seen=new Set();
  let yesterday=new Set();
  for(let day=20000;day<20365;day++){
   const pool=deck(day);
   assert.equal(pool.length,50);
   assert.equal(new Set(pool.map(p=>p.id)).size,50);
   assert.equal(sum(pool,'c'),10000);
   for(const p of pool){
    assert.ok(!p.fx&&!yesterday.has(p.id)&&p.q!=='limited');
    seen.add(p.id);
   }
   yesterday=new Set(pool.map(p=>p.id));
   seriesTiers.forEach((q,i)=>{
    const group=pool.filter(p=>p.q===q);
    assert.equal(group.length,seriesSlots[i]);
    assert.equal(sum(group,'c'),[4200,2640,1710,960,400,0,90][i]);
    if(items===data.PLATES&&['legend','mythic'].includes(q)){
     const names=group.filter(namedPlate);
     assert.equal(names.length,1);
     assert.ok(group.filter(p=>!namedPlate(p)).every(p=>p.c>names[0].c));
    }
   });
  }
  assert.equal(seen.size,items.filter(p=>!p.fx&&p.q!=='limited').length);
 });
}
test('2027 restores the original 8 cosmetics, excluding all 216 calendar prizes',()=>{
 const pool=winterPool();
 assert.equal(new Set(pool.map(e=>e.id)).size,27);
 assert.equal(sum(pool,'w'),10000);
 assert.equal(sum(pool.filter(e=>e.k==='car'),'w'),2200);
 const winter=pool.filter(e=>['paint','plate'].includes(e.k));
 assert.equal(winter.length,8);
 assert.equal(sum(winter,'w'),3800);
 assert.ok(winter.every(e=>e.id.includes('_ny_')&&e.it.q==='limited'));
});
test('35 local dates, 108 unique plates and 108 unique paints',()=>{
 const {adventSchedule,adventDay,adventState}=data;
 assert.equal(adventSchedule.length,35);
 for(let i=-1;i<=35;i++){
  assert.equal(adventDay(new Date(2026,11,12+i,0)),i);
  assert.equal(adventDay(new Date(2026,11,12+i,23,59,59)),i);
 }
 assert.equal(adventDay(new Date(2027,0,15)),34);
 for(const [i,bundle] of adventSchedule.entries()){
  const n=[0,20,34].includes(i)?4:3;
  assert.equal(bundle.filter(it=>it.t).length,n);
  assert.equal(bundle.filter(it=>it.n).length,n);
 }
 const ids=adventSchedule.flat().map(it=>it.id);
 assert.equal(new Set(ids).size,216);
 assert.deepEqual(new Set(ids),new Set([...data.PLATES,...data.PAINTS].filter(p=>p.q==='limited'&&!p.fx).map(p=>p.id)));
});
test('v344 catalog uses the released series and drawings',()=>{
 if(JSON.parse(read('version.json')).build!==345)return;
 for(const [a,b] of [["PLATES=[{id:'pl_a'",'try{ownedPlates='],['function drawPlate(cv,pl)','function bikeTailOf'],['const PAINTS=[','let ownedPaints='],['function drawSwatch(cv,p)','const pName='],['const NP=[','// шансы, %']]){
  const part=between(a,b);
  assert.ok(part.length&&catalog.includes(part));
 }
});
test('only today is claimable, including on return from an inactive tab',()=>{
 for(let today=-1;today<=35;today++){
  for(let i=0;i<35;i++){
   assert.equal(adventState(i,today,false),i<today?'missed':i>today?'locked':'available');
   assert.equal(adventState(i,today,true),i>today?'locked':'claimed');
  }
 }
 assert.equal(adventState(-1,-1,false),'locked');
 assert.equal(adventState(35,35,false),'locked');
});
