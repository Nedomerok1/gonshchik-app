const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=require('node:fs').readFileSync('index.html','utf8');
test('Case photos load on demand, deduplicate reads and release evicted bitmaps',async()=>{
 const reads=[],closed=[];
 const db={transaction:()=>({objectStore:()=>({get(key){
  reads.push(key);
  const req={result:key};queueMicrotask(()=>req.onsuccess());return req;
 }})})};
 const src=html.slice(html.indexOf('  const loadingShots='),html.indexOf('  const disposeTree=',html.indexOf('  const loadingShots=')));
 const SNC=new Map();
 const {preloadShots}=vm.runInNewContext(src+'({preloadShots})',{SNC,SNAP:new Map(),lang:'ru',SNKEY:'v:',SNW:352,SNH:170,
  window:{createImageBitmap:true},createImageBitmap:async key=>({width:352,height:170,close:()=>closed.push(key)}),snDB:cb=>cb(db)});
 assert.deepEqual(reads,[]);
 preloadShots([{id:'a'},{id:'a'},{id:'fx_tub'}]);
 await new Promise(setImmediate);
 assert.deepEqual(reads,['v:a','v:fx_tub:2']);
 preloadShots(Array.from({length:11},(_,i)=>({id:String(i)})));
 await new Promise(setImmediate);
 assert.equal(SNC.size,12);assert.deepEqual(closed,['v:a']);
});
