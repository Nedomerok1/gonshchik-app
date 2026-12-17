const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const airport=vm.runInNewContext(fs.readFileSync('src/ui/airport.js','utf8')+';airport');
const driver=(maxSpeed=200)=>({c:{x:-238,z:-85,v:0,air:false,crash:0,st:{vmax:25},yaw:-Math.PI/2},v:{maxSpeed}});
test('Runway 09 interpolates a single 0–100 time at the gauge speed',()=>{
 const g=driver();
 assert.equal(airport.measure(g,.05,0).phase,'ready');
 for(let i=1;i<=80;i++){g.c.v=i*.2;airport.measure(g,.05,1)}
 assert.equal(g.sprint.phase,'done');
 assert.ok(Math.abs(g.sprint.time-3.125)<.0001);
 g.c.z=-62;assert.equal(airport.measure(g,.05,1).phase,'idle');
});
test('Only a grounded standing start facing east arms the timer',()=>{
 for(const props of [{air:true},{v:1},{crash:1},{yaw:0},{x:0},{z:-65}]){
  const g=driver();Object.assign(g.c,props);
  assert.equal(airport.measure(g,.025,0).phase,'idle');
 }
 for(const [max,target] of [[60,30],[90,60],[160,100]])assert.equal(airport.measure(driver(max),.01,0).target,target);
});
test('Apron grip, dirt and acceleration zones do not overlap',()=>{
 assert(airport.drift(146,1)&&airport.drift(188,1)&&!airport.drift(189,1));
 for(let x=-280;x<=280;x+=10)for(let z=-103;z<=-67;z++){
  assert(airport.runway(x,z)&&airport.paved(x,z)&&!airport.drift(x,z));
 }
 assert(!airport.paved(-238,95));
});
test('Older servers offer only compatible Pauberg and never start a legacy arena',()=>{
 const NET={net:{send(){}},serverInfo:{features:['free-roam']}};
 vm.runInNewContext(fs.readFileSync('src/multiplayer/free-maps.js','utf8'),{NET,T:r=>r,toast(){}});
 assert.deepEqual([...NET.freeMaps],['pauberg']);
 assert(!NET.acceptRide({mode:'free',map:'arena'}));
 NET.serverInfo.features.push('airport');assert.deepEqual([...NET.freeMaps],['airport','pauberg']);
});
