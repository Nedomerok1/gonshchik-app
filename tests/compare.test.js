const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('index.html','utf8');
const section=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const context={
 modelOf:k=>k.split('~')[0],techKinds:['engine','brakes','suspension'],
 techLevel:key=>key.endsWith('~2')?3:0,comparisonSpec:()=>({hp:300,kg:1250,steer:1,brake:1}),
 sv:Math.round,vehicleValue:()=>3000,carRarity:()=>({k:3}),driveLayout:()=>'',drivePull:()=>1,
 realAccel:(v,k,dry)=>{assert.equal(dry,true);return 10}
};
const {comparisonStats:stats,comparisonRank:rank}=vm.runInNewContext(
 section('const engineFactors=', 'function driveLimit(')+
 section('function comparisonStats(', 'const compareBtn=')+';({comparisonStats,comparisonRank})',context);
test('Car comparison ranks lower times and distances first and never ranks missing data',()=>{
 assert.equal(rank(2,4,true),'↑');assert.equal(rank(4,2,true),'↓');
 assert.equal(rank(6,5,false),'↑');assert.equal(rank(0,0,true),'=');
 for(const value of [null,undefined,NaN,Infinity])assert.equal(rank(value,10,false),'');
});
test('Stock is independent of upgrades, and two units keep their own figures',()=>{
 const car={maxSpeed:250},a=stats('gtr',car,false),b=stats('gtr~2',car,false);
 assert.deepEqual(a,stats('gtr~2',car,true));
 assert.equal(b.speed,250);assert.equal(a.speed,190);assert.equal(b.sprint,10);
 assert.ok(a.sprint>b.sprint&&a.braking>b.braking&&a.handling<b.handling);
 assert.equal(b.tune,9);assert.equal(a.tune,0);assert.equal(a.hp,b.hp);
 const slow=stats('sport',{maxSpeed:80},true);assert.equal(slow.sprint,null);assert.equal(slow.braking,null);
});

test('a 100 km/h cap counts, stopping distance uses the odometer and the model brake factor',()=>{
 const run=vm.runInNewContext(section('const engineFactors=', 'function driveLimit(')+';dryPerformance',{...context,comparisonSpec:()=>({brake:.62})});
 const a=run({maxSpeed:100},'truck',3,0,true);
 assert.equal(a.cap,100);assert.equal(a.ttop,a.t100);
 assert.equal(a.t200,null);assert.equal(a.trace.at(-1)[1],100);
 assert.ok(Math.abs(a.brake-68.95)<.01);
 assert.equal(run({maxSpeed:99},'truck',3,3,true).brake,null)
});
