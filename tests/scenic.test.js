const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('src/ui/scenic-roads.js','utf8').split('const scenicRoads=')[0];
const env={PLATES:[{id:'pl_a'}],carPlates:{'taxi~1':'pl_a','taxi~3':'invalid'}};
vm.runInNewContext(code,env);
test('Autobahn distance bonus only counts a real plate on this vehicle, once per completed 20 coins',()=>{
 const pay=(n,unit='taxi~1',online=false)=>env.roadStylePay('autobahn',n,unit,online);
 assert.equal(pay(19),0);assert.equal(pay(20),1);assert.equal(pay(399),19);
 for(const key of ['taxi~2','taxi~3','other'])assert.equal(pay(400,key),0);
 assert.equal(pay(400,'taxi~1',true),0);
 for(const key of ['city','desert','village','winter','circus','track','pauberg','airport'])assert.equal(env.roadStylePay(key,400,'taxi~1',false),0);
});
test('Mountain Pass only rewards the equipped copy with a valid paint finish',()=>{
 env.PAINTS=[{id:'blue'}];env.carPaints={'taxi~2':'blue','taxi~3':'invalid'};
 const pay=(unit,n=400,net=false)=>env.roadStylePay('pass',n,unit,net);
 assert.equal(pay('taxi~1'),0);assert.equal(pay('taxi~3'),0);
 assert.equal(pay('taxi~2',19),0);assert.equal(pay('taxi~2',399),19);
 assert.equal(pay('taxi~2',400,true),0);assert.equal(pay('taxi~2'),20);
 assert.equal(env.roadStylePay('autobahn',400,'taxi~2',false),0);
});
test('Pass bends both ways and stays tangent at the player for every phase',()=>{
 const frame={};
 vm.runInNewContext(fs.readFileSync('src/ui/serpentine.js','utf8'),frame);
 const offset=frame.serpentineX;
 for(let t=0;t<3000;t+=7){
  assert.equal(offset(5,t),0);
  assert.ok(Math.abs(offset(3,t))<.05&&Math.abs(offset(7,t))<.05);
  for(let z=-210;z<45;z+=5)assert.ok(Math.abs(offset(z,t))<55);
 }
 assert.ok(offset(-100,0)*offset(-100,143)<0);
});
for(const [map,slot,n] of [['miami','tint',1],['tokyo','neon',4],['dubai','rim',1]]){
 test(map+' pays only for a valid, owned '+slot+' installed on this copy',()=>{
  const id=slot+'_'+n;
  const local={carStyles:{a:{[slot]:n},b:{[slot]:99},bike:{[slot]:n}},
   stylePart:(k,v)=>k===slot&&v===n?{id}:null,styleFits:(unit,k)=>unit!=='bike'&&k===slot,styleStock:{[id]:1}};
  vm.runInNewContext(code,local);
  const pay=(unit,online=false,amount=299)=>local.roadStylePay(map,amount,unit,online);
  assert.equal(pay('a'),14);assert.equal(pay('a',false,19),0);
  for(const key of ['b','c','bike'])assert.equal(pay(key),0);
  assert.equal(pay('a',true),0);local.styleStock[id]=0;assert.equal(pay('a'),0);
 });
}
