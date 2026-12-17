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
