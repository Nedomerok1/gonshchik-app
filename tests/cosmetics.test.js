const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync(require('node:path').join(__dirname,'..',name),'utf8');
const html=read('index.html'),catalog=read('catalog-v341.html');
const between=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const data=vm.runInNewContext('const '+between("PLATES=[{id:'pl_a'",'function seriesPlate(')
 +between('const PAINTS=[','const PAINT_BOOST=')
 +'({PLATES,PAINTS,plateDeck,paintDeck,seriesTiers,seriesOdds,seriesSlots})');
const {seriesTiers,seriesOdds,seriesSlots}=data;
for(const [items,deck] of [[data.PLATES,data.plateDeck],[data.PAINTS,data.paintDeck]]){
 test(items[0].id+' unique series and daily rotation',()=>{
  for(const q of seriesTiers)assert.equal(items.filter(p=>p.q===q&&p.tier!=null).length,108);
  for(const field of [p=>p.id,p=>p.t||p.n])assert.equal(new Set(items.map(field)).size,items.length);
  const seen=new Set();
  let yesterday=new Set();
  for(let day=20000;day<20365;day++){
   const pool=deck(day);
   assert.equal(pool.length,50);
   assert.equal(new Set(pool.map(p=>p.id)).size,50);
   assert.equal(pool.reduce((n,p)=>n+Math.round(p.c*100),0),10000);
   for(const p of pool){
    assert.ok(!p.fx&&!yesterday.has(p.id));
    assert.equal(p.c,seriesOdds[seriesTiers.indexOf(p.q)]);
    seen.add(p.id);
   }
   yesterday=new Set(pool.map(p=>p.id));
   seriesTiers.forEach((q,i)=>{
    assert.equal(pool.filter(p=>p.q===q).length,seriesSlots[i]);
    if(i){
     assert.ok(seriesOdds[i]<seriesOdds[i-1]);
     assert.ok(seriesSlots[i]*seriesOdds[i]<seriesSlots[i-1]*seriesOdds[i-1]);
    }
   });
  }
  assert.equal(seen.size,items.filter(p=>!p.fx).length);
 });
}
test('v341 catalog uses the released series and drawings',()=>{
 if(JSON.parse(read('version.json')).build!==341)return;
 for(const [a,b] of [["PLATES=[{id:'pl_a'",'try{ownedPlates='],['function drawPlate(cv,pl)','function bikeTailOf'],['const PAINTS=[','let ownedPaints='],['function drawSwatch(cv,p)','const pName=']]){
  const part=between(a,b);
  assert.ok(part.length&&catalog.includes(part));
 }
});
