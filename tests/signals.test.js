const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=require('node:fs').readFileSync('index.html','utf8');
const {indicatorState,signalFromSnapshot}=vm.runInNewContext(html.slice(html.indexOf('function indicatorState('),html.indexOf('const carIndicators='))+';({indicatorState,signalFromSnapshot})');

test('hazard overrides the single indicator without forgetting the side',()=>{
 const s=indicatorState();
 for(const [key,want] of [[1,1],[3,3],[3,1],[2,2],[3,3],[3,2],[2,0],[3,3],[3,0],[1,1],[0,0]]){
  s.change(key,0);assert.equal(s.mask,want)
 }
});

test('the two ends of a car share a 380 ms phase, starting bright',()=>{
 const s=indicatorState();s.change(3,1250);
 for(const [dt,lit] of [[-8,true],[0,true],[379,true],[380,false],[759,false],[760,true],[2000,false]]){
  assert.equal(s.lit(1250+dt),lit)
 }
 s.change(3,3400);assert.equal(s.lit(3400),false)
});

test('old snapshots and mode flags cannot light a turn signal',()=>{
 for(const mask of [0,1,2,3])for(let f=0;f<16;f++){
  const p=['id',45,22,15,0,0,1,f|(mask<<4),2,3];
  assert.equal(signalFromSnapshot(p),mask);
  for(const k of [4,5,6]){const q=p.slice();q[k]=1-q[k];assert.equal(signalFromSnapshot(q),0)}
 }
 assert.equal(signalFromSnapshot(['id',0,0,0,0,0,1]),0)
});
