const {test}=require('node:test');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
test('Fortuna gives three distinct shop cases with a 2% chance',()=>{
 let saves=0;
 const INV={c:{a:2}};
 const CASES={a:{id:'a',price:1},b:{id:'b',gems:5},c:{id:'c',price:10},nyOpen:{id:'nyOpen',gifts:20}};
 const {table,segs,grant}=require('node:vm').runInNewContext(
  part('const fortunaVariants=[','function fortunaCarOld')+
  part('function roundOdds(','function carGate(')+
  part('const FX_COOLDOWN=','function fxRotTimer(')+
  part('function fxGrant(','function fxLeft(')+
  'fxRotate();({table:FX_TABLE,segs:fxSegs,grant:fxGrant})',
  {window:{__inv:{CASES,INV,save(){saves++}}}});
 const prize=table.find(x=>x.t==='cases');
 assert.equal(prize.w,2);
 assert.equal(segs.filter(x=>x===prize).length,1);
 assert.equal(segs.filter(Boolean).length,46);
 assert.equal(table.reduce((sum,x)=>sum+Math.round(x.w*10),0),1000);
 grant(prize);
 assert.deepEqual(INV.c,{a:3,b:1,c:1});
 assert.equal(saves,1);
});
