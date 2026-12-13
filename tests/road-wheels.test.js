const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const source=require('node:fs').readFileSync('index.html','utf8');
function section(start,end){
 const a=source.indexOf(start),b=source.indexOf(end,a);
 assert.ok(a>=0&&b>a);
 return source.slice(a,b);
}
test('Online traffic rolls with its own lane, not the camera or network jumps',()=>{
 const q={s:{rotation:{x:0}},r:.4};
 const o={userData:{wheels:[q]},scale:{x:.8},position:{set(){}}};
 const car={id:'truck',x:2,m:100};
 const G={traffic:true,cars:new Map(),world:{cars:()=>[car]}};
 const api=vm.runInNewContext(section('function v2Spin(m,','function v2Tick(')+
  section('function updateWorld(tt,','function collide(M, now)')+';updateWorld',
  {G,mdGroup:{add(){}},makeWorldCar:()=>o,performance:{now:()=>0},window:{}});
 const frame=(m,me)=>{car.m=m;api(1,me,.02,5);return q.s.rotation.x};
 assert.equal(frame(100,0),0);assert.equal(frame(100,15),0);
 assert.ok(Math.abs(frame(99.68,18)+1)<1e-10);
 assert.ok(Math.abs(frame(80,19)+1)<1e-10);
 assert.ok(Math.abs(frame(79.68,19)+2)<1e-10);
});
test('Taxi reverse, map, pause and unequal wheel radii',()=>{
 const tick=vm.runInNewContext(section('function v2Spin(m,','function v2Tick(')+
  section('function taxiWheels(','function simOn()')+';taxiWheels',{window:{}});
 const wheels=[.3,.4].map(r=>({s:{rotation:{x:0}},r}));
 const model={userData:{wheels}},state={v:12,steer:0};
 const step=extra=>tick(model,{...state,...extra},.025);
 step({});for(const k of ['paused','mapOpen','crashed'])step({[k]:true});
 for(const wheel of wheels)assert.ok(Math.abs(wheel.s.rotation.x+.3/wheel.r)<1e-10);
 step({v:-12});for(const wheel of wheels)assert.equal(wheel.s.rotation.x,0);
});
