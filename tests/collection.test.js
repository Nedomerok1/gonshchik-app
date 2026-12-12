const {test}=require('node:test');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const collectionRows=require('node:vm').runInNewContext(html.slice(html.indexOf('function collectionRows('),html.indexOf('function openBook('))+'collectionRows');
test('collection counts unique permanent rewards and keeps winter as a subset',()=>{
 const car={id:'ny_elka'};
 const rows=collectionRows([
  ['car',[car,car,{id:'sport'}],new Set(['sport','ny_elka','ny_elka','deleted'])],
  ['plate',[{id:'pl_s5_0',q:'limited'}],new Set()],
  ['paint',[{id:'pn_ny_gold',q:'limited'}],new Set(['pn_ny_gold'])],
  ['screen',[{id:'ny5'},{id:'ram'}],new Set(['ram'])]
 ]);
 assert.equal(rows.length,6);
 assert.equal(rows.filter(r=>r.found).length,4);
 assert.equal(rows.filter(r=>r.winter).length,4);
 assert.equal(rows.filter(r=>r.winter&&r.found).length,2);
});

function rewardFixture(){
 let saved=JSON.stringify({c:{openPaintCase:2},p:{gift_7:1}});
 const localStorage={getItem:()=>saved,setItem:(_,value)=>{saved=value}};
 const window={__inv:{INV:{},refreshBadge(){}}};
 const source=html.slice(html.indexOf('const bookPrizes='),html.indexOf('function renderBookRewards('));
 return require('node:vm').runInNewContext(source+'({bookStatus,saveBookRewards,bookPrizes})',{window,localStorage});
}
test('collection levels use exact thresholds, not rounded display values',()=>{
 const {bookStatus,bookPrizes}=rewardFixture();
 assert.equal(bookPrizes.length,13);
 for(const [i,p] of bookPrizes.entries()){
  const target=Math.ceil(1947*p.pct/100);
  assert.equal(bookStatus(target-1,1947).ready.length,i);
  assert.equal(bookStatus(target,1947).ready.length,i+1);
  assert.ok(html.includes(p.id));
 }
});
test('collection remembers unlocked levels and grants each bundle once',()=>{
 const {saveBookRewards:save}=rewardFixture();
 assert.equal(save(104,1947,false).length,0);
 assert.equal(save(104,3000,true).length,3);
 assert.equal(save(104,1947,true).length,0);
 assert.equal(save(1947,1947,true).length,10);
 assert.equal(save(1947,1947,true).length,0);
});
