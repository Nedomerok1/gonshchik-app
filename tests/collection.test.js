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
