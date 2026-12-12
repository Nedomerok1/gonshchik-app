const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync(require('node:path').join(__dirname,'..',name),'utf8');
const html=read('index.html'),catalog=read('catalog-v343.html');
const between=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const data=vm.runInNewContext('const '+between("PLATES=[{id:'pl_a'",'function seriesPlate(')
 +between('const PAINTS=[','const PAINT_BOOST=')
 +between('const nyVariants=[','const allVehicleVariants=')
 +between('function vehicleOdds(','function carGate(')
 +between('const NP=[','// картинка приза-подарков')
 +'({PLATES,PAINTS,plateDeck,paintDeck,seriesTiers,seriesSlots,winterPool,namedPlate})');
const {seriesTiers,seriesSlots,winterPool,namedPlate}=data;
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
test('2027 retains fixed rewards and rotates every limited cosmetic',()=>{
 const seen=new Set();
 let prev=new Set();
 for(let day=20000;day<20365;day++){
  const pool=winterPool(day);
  assert.equal(new Set(pool.map(e=>e.id)).size,50);
  assert.equal(sum(pool,'w'),10000);
  assert.equal(sum(pool.filter(e=>e.k==='car'),'w'),2200);
  const rotating=pool.filter(e=>['paint','plate'].includes(e.k));
  assert.equal(rotating.length,31);
  assert.equal(sum(rotating,'w'),3800);
  for(const {id,it} of rotating){
   assert.equal(it.q,'limited');
   assert.ok(!prev.has(id));
   seen.add(id);
  }
  prev=new Set(rotating.map(e=>e.id));
 }
 assert.deepEqual(seen,new Set([...data.PLATES,...data.PAINTS].filter(p=>p.q==='limited').map(p=>p.id)));
});
test('v343 catalog uses the released series and drawings',()=>{
 if(JSON.parse(read('version.json')).build!==343)return;
 for(const [a,b] of [["PLATES=[{id:'pl_a'",'try{ownedPlates='],['function drawPlate(cv,pl)','function bikeTailOf'],['const PAINTS=[','let ownedPaints='],['function drawSwatch(cv,p)','const pName='],['const NP=[','// шансы, %']]){
  const part=between(a,b);
  assert.ok(part.length&&catalog.includes(part));
 }
});
