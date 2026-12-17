const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function client(){
 const sent=[],notices=[];
 const NET={net:{send:m=>sent.push(m.t)}};
 vm.runInNewContext(fs.readFileSync('src/multiplayer/free-maps.js','utf8'),{NET,T:r=>r,toast:s=>notices.push(s)});
 return {NET,sent,notices}
}
test('Free ride excludes roads and duplicates from votes, other modes retain their own maps',()=>{
 const {NET}=client(),roads=['city','desert','village'];
 const valid=[...NET.freeMaps];
 assert.equal(valid.length,2);
 assert(valid.includes('pauberg')&&!valid.some(m=>roads.includes(m)));
 assert.deepEqual([...NET.roomMaps({mode:'free',maps:[...roads,...valid,...valid,'missing']})],valid);
 assert.deepEqual([...NET.roomMaps({mode:'free',maps:null})],[]);
 assert.deepEqual([...NET.roomMaps({mode:'race',maps:roads})],roads);
});
test('An old free-ride room and the following road start only trigger a single leave',()=>{
 const {NET,sent,notices}=client();
 for(const map of NET.freeMaps)assert(NET.acceptRide({mode:'free',map}));
 assert(NET.acceptRide({mode:'race',map:'city'}));assert(!sent.length);
 for(const map of ['city','village','desert','unknown',undefined])assert(!NET.acceptRide({mode:'free',map}));
 assert.deepEqual(sent,['room.leave']);assert.equal(notices.length,1);
});
test('Free ride works without browser storage',()=>{
 const {NET}=client();
 NET.rememberFreeMap('pauberg');
 assert.equal(NET.lastFreeMap(),null);
});
