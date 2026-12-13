const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=require('node:fs').readFileSync('index.html','utf8');
test('Case photos load on demand, deduplicate reads and release evicted bitmaps',async()=>{
 const reads=[],closed=[];
 const db={transaction:()=>({objectStore:()=>({get(key){
  reads.push(key);
  const req={result:key};queueMicrotask(()=>req.onsuccess());return req;
 }})})};
 const src=html.slice(html.indexOf('function modelOf(key)'),html.indexOf('function garageKeys(raw)'))+html.slice(html.indexOf('  const loadingShots='),html.indexOf('  const disposeTree=',html.indexOf('  const loadingShots=')));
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

test('NC1, R35, F40, FD3S and A80 photos bypass old entries without invalidating other cars',()=>{
 const source=html.slice(html.indexOf('function modelOf(key)'),html.indexOf('function garageKeys(raw)'))+
  html.slice(html.indexOf('const stockKey='),html.indexOf("try{const r=indexedDB.open('gonshchikGarSnaps'"))+
  html.match(/const shotKey=.*;/)[0];
 const {lookKey,stockKey,shotKey}=vm.runInNewContext(source+'({lookKey,stockKey,shotKey})',
  {carStyles:{},SNKEY:'v326:'});
 for(const id of ['nsx','nsx~2']){
  assert.ok(lookKey(id).startsWith(id+':nc1:2|'));
  assert.equal(stockKey(id),'stock:'+id+':nc1:2');
 }
 assert.equal(shotKey('nsx'),'v326:nsx:nc1:2');
 for(const id of ['gtr','gtr~2']){
  assert.ok(lookKey(id).startsWith(id+':r35c|'));
  assert.equal(stockKey(id),'stock:'+id+':r35c');
  assert.equal(shotKey(id),'v326:'+id+':r35c');
 }
 for(const id of ['ferrariF40','ferrariF40~2']){
  assert.ok(lookKey(id).startsWith(id+':f40b|'));
  assert.equal(stockKey(id),'stock:'+id+':f40b');
  assert.equal(shotKey(id),'v326:'+id+':f40b');
 }
 for(const id of ['rx7','rx7~2']){
  assert.ok(lookKey(id).startsWith(id+':fd3sc|'));
  assert.equal(stockKey(id),'stock:'+id+':fd3sc');
  assert.equal(shotKey(id),'v326:'+id+':fd3sc');
 }
 for(const id of ['supra','supra~2']){
  assert.ok(lookKey(id).startsWith(id+':a80|'));
  assert.equal(stockKey(id),'stock:'+id+':a80');
  assert.equal(shotKey(id),'v326:'+id+':a80');
 }
 for(const model of ['ural','porsche911','mclaren','rc_hotrod']){
  for(const id of [model,model+'~2']){
   assert.ok(lookKey(id).startsWith(id+':fleet434|'));
   assert.equal(stockKey(id),'stock:'+id+':fleet434');
   assert.equal(shotKey(id),'v326:'+id+':fleet434');
  }
 }
 assert.equal(lookKey('golf'),'golf|363|undefined|||286');
 assert.equal(stockKey('golf'),'stock:golf');
 assert.equal(lookKey('civic'),'civic:road430|363|undefined|||286');
 assert.equal(stockKey('civic'),'stock:civic:road430');
});
