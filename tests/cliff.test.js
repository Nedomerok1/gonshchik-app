const {test}=require('node:test');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const source=html.match(/function roadSteerSpeed\(kmh\).*$/m)[0]+
  html.slice(html.indexOf('  function cliffSteer('),html.indexOf('  function cliffFrame('))+
  html.slice(html.indexOf('  function input() {'),html.indexOf('  // пауза: в сетевом матче'));
function controls(phone){
  const state={K:{cliff:true,me:{last:{vz:-24},z:-10},rules:{gates:[]},keys:new Set()},
    controlKeys:{},isPhone:()=>phone,joy:0,gas:false,brake:false,
    clamp:(x,a,b)=>Math.max(a,Math.min(x,b)),handMul:()=>.85,sensitivity:()=>1};
  state.input=require('node:vm').runInNewContext(source+';input',state);
  return state;
}
test('Cliff keyboard steering matches the road and releases immediately',()=>{
  const c=controls(false);
  c.K.keys.add('KeyD');
  for(const speed of [6,12,24]){
    c.K.me.last.vz=-speed;
    const vx=c.input().s*Math.min(11,1.3*speed);
    assert.ok(Math.abs(vx-(5.5+speed*3.6*.016)*.85)<1e-8);
  }
  c.K.keys.clear();
  assert.equal(c.input().s,0);
  c.K.keys.add('ArrowLeft');
  assert.ok(c.input().s<0);
});
test('Cliff stick respects sensitivity, server limits and headroom against fans',()=>{
  const c=controls(true);
  c.joy=-.4;
  const normal=c.input().s;
  c.sensitivity=()=>.5;
  assert.equal(c.input().s,normal/2);
  c.K.rules.gates=[{type:'wind',dir:1,d:10,len:30}];
  assert.equal(c.input().s,-.4);
  c.K.cliff=false;
  assert.equal(c.input().s,-.4*1.15);
});
