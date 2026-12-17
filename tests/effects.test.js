const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('src/multiplayer/effects.js','utf8');
const html=fs.readFileSync('index.html','utf8');
function prepare(modern=true){
 let repeat,timeout,played=0,stopped=0;
 const handlers={},sent=[];
 const net={id:'me',welcome:{features:modern?['race-effects']:[]},online:true,on:(k,f)=>handlers[k]=f,send:m=>sent.push(m)};
 const remote={userData:{}};
 const ctx={window:{__dirt:{get:()=>.87,dress:m=>m.userData.__dirt={state:{u:{value:0}}},follow(){}},
  __horns:{HORNS:[{id:'dual'}],sound(){played++;return {end:Infinity,stop(){stopped++}}}}},
  sfxGain:{},sfxEnabled:true,document:{hidden:false},audioCtx:{state:'running',currentTime:0,createGain:()=>({gain:{setTargetAtTime(){}},connect(){},disconnect(){}})},
  setInterval:f=>(repeat=f),clearInterval:()=>{repeat=null},setTimeout:f=>(timeout=f),clearTimeout:()=>{},equippedUnit:'sport',modelOf:x=>x};
 const fx=vm.runInNewContext(source+';raceEffects',ctx)(net);
 return {fx,sent,remote,handlers,net,ctx,tick:()=>repeat?.(),expire:()=>timeout?.(),counts:()=>[played,stopped]};
}
test('packaged effects match the module, legacy servers get no extra messages',()=>{
 assert.ok(html.includes(' // <src/multiplayer/effects.js>\n'+source+' // </src/multiplayer/effects.js>'));
 const {handlers,fx,tick,sent}=prepare(false);
 handlers['mode.start']({raceId:'r'});fx.press('dual',true);tick();fx.release();
 assert.equal(sent.length,0)
});
test('held horn refreshes, result cancels timers, stale and self echoes are ignored',()=>{
 const {fx,handlers,sent,remote,tick,counts,expire}=prepare();
 const receive=handlers['race.effects'],p={raceId:'r',id:'b',horn:'dual',dirt:60};
 handlers['race.start']({raceId:'r'});fx.register('b',remote);
 fx.press('dual',true);tick();fx.release();
 assert.deepEqual(sent.map(x=>x.dirt??x.horn),['dual',87,'dual',null]);
 receive({...p,raceId:'previous'});receive({...p,id:'me'});receive({...p,id:'absent'});
 assert.deepEqual(counts(),[0,0]);assert.equal(remote.userData.__dirt,undefined);
 receive(p);receive(p);assert.deepEqual(counts(),[1,0]);
 assert.equal(remote.userData.__dirt.state.u.value,.6);
 expire();assert.deepEqual(counts(),[1,1]);
 receive({...p,dirt:0});assert.equal(remote.userData.__dirt.state.u.value,0);
 handlers['race.result']({raceId:'r'});tick();receive(p);
 assert.deepEqual(counts(),[2,2]);assert.equal(sent.length,4)
});
test('spectators receive effects but never publish them',()=>{
 const {fx,handlers,sent,remote,tick,counts}=prepare();
 handlers['mode.start']({raceId:'r',spec:true});fx.register('b',remote);
 fx.press('dual',true);tick();fx.release();
 handlers['race.effects']({raceId:'r',id:'b',horn:'dual'});
 assert.deepEqual(counts(),[1,0]);assert.equal(sent.length,0);
 handlers.state('offline');assert.deepEqual(counts(),[1,1])
});
test('Lift updates are opt-in, scoped to a race and restored for a late arrival',()=>{
 const {fx,handlers,net,ctx,sent,remote,tick}=prepare();
 const received=[];
 ctx.airRide={target:80,receive:(body,mm)=>received.push([body,mm])};
 handlers['mode.start']({raceId:'r'});fx.register('b',remote);
 fx.lift(80);assert.equal(sent.length,0);
 net.welcome.features.push('air-suspension');
 tick();assert.equal(sent.at(-1).lift,80);
 fx.lift(-43);assert.equal(sent.at(-1).lift,-43);
 const p={raceId:'r',id:'b',lift:75};
 handlers['race.effects']({...p,raceId:'stale'});
 handlers['race.effects'](p);
 assert.deepEqual(received,[[remote,75]]);
 handlers['mode.result']({raceId:'r'});
 const count=sent.length;
 fx.lift(0);tick();handlers['race.effects'](p);
 assert.equal(sent.length,count);assert.equal(received.length,1)
});
test('A stock triathlon loaner does not inherit dirt from an identical owned car',()=>{
 const {handlers,tick,sent}=prepare();
 handlers['mode.start']({raceId:'r',tri:'pick',grid:[{id:'me',car:'sport'}]});
 tick();assert.equal(sent[0].dirt,0)
});
