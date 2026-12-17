const {test}=require('node:test');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const source=html.match(/function roadSteerSpeed\(kmh\).*$/m)[0]+
  html.slice(html.indexOf('  function cliffSteer('),html.indexOf('  function cliffFrame('))+
  html.slice(html.indexOf('  function input() {'),html.indexOf('  // пауза: в сетевом матче'));
function controls(phone){
  const state={photoMode:{active:false},K:{cliff:true,me:{last:{vz:-24},z:-10},rules:{gates:[]},keys:new Set()},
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

const road=html.slice(html.indexOf('function roadSteerSpeed('),html.indexOf('\n}',html.indexOf('function roadCamera('))+2);
const {driveCliff,roadCamera}=require('node:vm').runInNewContext(road+source.slice(source.indexOf('  function cliffSteer('))+
  ';({driveCliff,roadCamera})',{
    THREE:require('../three.min.js'),clamp:(x,a,b)=>Math.max(a,Math.min(x,b)),
    handMul:()=>.85,sensitivity:()=>1
  });

test('Local movement matches Overtake across reversals and releases with delayed snapshots',()=>{
  for(const latency of [0,60,160,300]){
    const v={x:0,z:0,roll:0,last:{x:0,z:0,vz:-24,inputTime:0}};
    const positions=[0];
    for(let frame=1;frame<=100;frame++){
      const axis=frame<=12?1:frame<=22?0:frame<=40?-1:frame<=50?.5:0;
      const end=frame*20;
      const acknowledged=frame-1-latency/20;
      if(frame%3===0 && acknowledged>=0){
        v.last={x:positions[acknowledged],z:-24*acknowledged*.02,vz:-24,inputTime:acknowledged*20};
      }
      driveCliff(v,{axis,t:1},null,end,.02);
      positions.push(positions.at(-1)+axis*(5.5+86.4*.016)*.85*.02);
      assert.ok(Math.abs(v.x-positions[frame])<1e-8);
      assert.ok(Math.abs(v.z+24*frame*.02)<1e-8);
    }
    assert.ok(v.drive.moves.length<20);
  }
});

test('Throttle, brake and steering respond without another snapshot',()=>{
  const v={x:0,z:0,roll:0,last:{x:0,z:0,vz:0,inputTime:0}};
  driveCliff(v,{axis:1,t:1},null,20,.02);
  assert.ok(v.s>0&&v.x>0&&v.z<0&&v.roll<0);
  const x=v.x;
  driveCliff(v,{axis:0,t:-1},null,40,.02);
  assert.equal(v.s,0);
  assert.equal(v.x,x);
});

test('Chase camera follows Overtake and keeps the car in portrait view',()=>{
  const THREE=require('../three.min.js');
  const cam=new THREE.PerspectiveCamera(62,16/9,.12,310);
  roadCamera(cam,3,-10,.02,true);
  assert.deepEqual(cam.position.toArray(),[3*.28*.04,7.2,-2]);
  cam.aspect=.46;
  cam.updateProjectionMatrix();
  for(const x of [-9,9]){
    roadCamera(cam,x,-10,.02,true);
    cam.updateMatrixWorld();
    const pos=new THREE.Vector3(x,1,-10).project(cam);
    assert.ok(Math.abs(pos.x)<.75);
  }
});

test('Road steering moves a stationary car and keeps the raw stick axis',()=>{
  const c=controls(true);
  c.K.rules.roadSteering=true;
  c.K.me.last.vz=0;
  c.joy=.5;
  const inp=c.input();
  assert.equal(inp.roadFactor,.85);
  assert.equal(inp.s,.5);
  const v={x:0,z:0,roll:0,last:{x:0,z:0,vz:0,inputTime:0}};
  driveCliff(v,inp,null,20,.02);
  assert.equal(v.x,.5*5.5*.85*.02);
  assert.equal(v.z,0);
  c.joy=0;
  driveCliff(v,c.input(),null,40,.02);
  assert.equal(v.x,.5*5.5*.85*.02);
});
test('Predicted cars stay apart abreast and brake behind a slower car',()=>{
 const c=controls(false), spacing={width:2.3,length:5.1};
 const cars=[-2.3,0,2.3].map(x=>({x:0,z:0,last:{x,z:0},s:10}));
 c.separateCliffCars(cars,spacing);
 for(let i=1;i<3;i++)assert.ok(cars[i].x-cars[i-1].x>2.2999);
 const rear={x:0,z:4,last:{x:0,z:5.1},drive:{speed:19}};
 c.separateCliffCars([cars[1],rear],spacing);
 assert.equal(rear.z,5.1);
 assert.equal(rear.drive.speed,10);
});
test('Moving the photo camera does not steer or accelerate the vehicle',()=>{
 const c=controls(false);
 c.K.keys.add('KeyD');c.K.keys.add('KeyW');
 c.photoMode.active=true;
 assert.equal(c.input().t,0);assert.equal(c.input().s,0);
 c.photoMode.active=false;
 assert(c.input().s>0)
});
