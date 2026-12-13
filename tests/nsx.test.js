const {test}=require('node:test');
const assert=require('node:assert/strict');
const THREE=require('../three.min.js');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
function section(from,to){
 const start=html.indexOf(from),end=html.indexOf(to,start);
 assert.ok(start>=0&&end>start,from);
 return html.slice(start,end);
}
// These tests exercise the actual meshes without a WebGL context.
const ctx={
 createLinearGradient:()=>({addColorStop(){}}),fillRect(){},strokeRect(){},
 beginPath(){},lineTo(){},fill(){},stroke(){},transform(){},fillText(){}
};
const game={
 THREE,ckEnv:new THREE.CubeTexture(),ckGrainC:{},document:{createElement:()=>({getContext:()=>ctx})},
 mat:(color,roughness,metalness)=>new THREE.MeshStandardMaterial({color,roughness,metalness}),
 ckTex:c=>new THREE.CanvasTexture(c),buildStyle:{},foreignCar:v=>v.id,racingRoadCar:v=>v.id,
 carPlates:{},modelOf:id=>id.split("~")[0],drawPlate:cv=>{cv.width=256;cv.height=56},
 window:{},glowSprite:()=>new THREE.Object3D()
};
require('node:vm').runInNewContext([
 section('const GC={};function gx','// ===== v124:'),
 section('function buildCar(sp,','car=function(color='),
 section('Object.assign(SPECS,{','const V2TG='),
 // The final spec table overrides the earlier dimensions used by the generic cabin.
 section('Object.assign(SPECS,{\n golf:', 'Object.assign(FSPEC,{golf:'),
 section('function p9smooth(h)','function p9ex'),
 section('// Геометрия салона F40','// ===== v195:'),
 section('function panelProbe(g,hubs)','function styleCar(g,'),
 section('function isBikeModel(g)',"$('openPlateCase').onclick="),
 section('function roadCamera(cam,','// ===== Деревня:'),
 section('function xKit(g)','const xM='),
 section('function hvMerge(group)','/* ---------- колёса ---------- */'),
 section('function seriesFrame(', '// Preserve the original procedural'),
 section('function applyPaint(', 'const __apPaint'),
 section('function addBrakeLights(pm)','function addTrafficLights(c)'),
 section('function v2Spin(m,','function v2Tick('),
 section('/* ===== Honda NSX NC1','/* ===== Конец Honda NSX NC1')
].join('\n'),game);
const build=()=>game.foreignCar({id:'nsx',color:0xd5d9dd});
test('NC1 proportions, staggered axles and steering',()=>{
 const car=build(),w=car.userData.wheels;
 assert.ok(car.getObjectByName('nsxExterior'));
 const size=new THREE.Box3().setFromObject(car).getSize(new THREE.Vector3());
 assert.ok(Math.abs(size.z-4.49)<.04&&Math.abs(size.y-1.215)<.01);
 assert.equal(w.length,4);
 const front=w.filter(o=>o.f),rear=w.filter(o=>!o.f);
 assert.equal(front.length,2);
 assert.ok(Math.abs(rear[0].t.position.z-front[0].t.position.z-2.63)<1e-5);
 assert.ok(front[0].r<rear[0].r);
 game.v2Spin(car,15,.05,.4);
 for(const wheel of w){
  assert.equal(wheel.t.position.y,wheel.r);
  assert.ok(wheel.s.rotation.x<0);
  assert.equal(wheel.t.rotation.y,wheel.f?.2:0);
 }
 car.traverse(o=>{
  if(o.isMesh)for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
 });
 assert.equal(game.foreignCar({id:'unchanged'}),'unchanged');
});
test('Shared body geometry keeps brake lights and wheel animation independent',()=>{
 const a=build(),b=build(),strip=o=>o.getObjectByName('brakeStrip');
 assert.equal(strip(a).geometry,strip(b).geometry);
 game.addBrakeLights(a);
 game.window.__bl.mat.color.setHex(0xff2a1a);
 assert.equal(strip(a).material.color.getHex(),0xff2a1a);
 assert.notEqual(strip(a).material.color.getHex(),strip(b).material.color.getHex());
 game.v2Spin(a,20,.04,.3);
 assert.ok(b.userData.wheels.every(w=>w.s.rotation.x===0&&w.t.rotation.y===0));
});

test('Aftermarket aero replaces factory trim without modifying stock NSX copies',()=>{
 const stock=build();
 game.buildStyle={kit:1,wing:2};
 let tuned;
 try{tuned=build()}finally{game.buildStyle={}}
 for(const part of ['nsxKit','nsxLip']){
  assert.ok(stock.getObjectByName(part));
  assert.equal(tuned.getObjectByName(part),undefined);
  assert.ok(build().getObjectByName(part));
 }
 assert.equal(tuned.getObjectByName('brakeStrip').geometry,stock.getObjectByName('brakeStrip').geometry);
});

const buildR35=(color=0x9aa3ad)=>game.foreignCar({id:'gtr',color});
test('R35 proportions, 20-inch wheels, steering and chase camera',()=>{
 const car=buildR35(),w=car.userData.wheels;
 assert.ok(car.getObjectByName('gtrExterior'));
 const bounds=new THREE.Box3().setFromObject(car),size=bounds.getSize(new THREE.Vector3());
 assert.ok(Math.abs(size.z-4.71)<.03&&Math.abs(size.y-1.37)<.01);
 assert.ok(Math.abs(bounds.min.y)<1e-6);
 assert.equal(w.length,4);
 const [front,rear]=[true,false].map(f=>w.filter(o=>o.f===f));
 assert.equal(front.length,2);
 assert.ok(Math.abs(rear[0].t.position.z-front[0].t.position.z-2.78)<1e-5);
 const tireWidth=wheel=>new THREE.Box3().setFromObject(wheel.s).getSize(new THREE.Vector3()).x;
 assert.ok(tireWidth(front[0])<tireWidth(rear[0]));
 game.v2Spin(car,12,.05,.4);
 for(const {s,t,r,f} of w){
  assert.equal(t.position.y,r);
  assert.ok(s.rotation.x<0);
  assert.equal(t.rotation.y,f?.2:0);
 }
 car.traverse(o=>{
  if(o.isMesh)for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
 });
 const cam=new THREE.PerspectiveCamera(62,844/390,.1,300);
 const distance=html.match(/activeSpec.id==='gtr'\?([\d.]+):undefined/)[1];
 game.roadCamera(cam,0,5,.016,false,Number(distance));cam.updateMatrixWorld();
 assert.ok(new THREE.Vector3(0,bounds.min.y,5+bounds.max.z).project(cam).y>-1);
});
test('GT-R paint, plates, brake rings, wheels and traffic state stay local to one copy',()=>{
 const a=buildR35(),b=buildR35(0x2222ff);
 const panel=car=>car.getObjectByName('gtrExterior').children.find(o=>o.material?.name==='bodyPaint');
 assert.equal(panel(a).geometry,panel(b).geometry);
 assert.equal(panel(a).material.color.getHex(),0x9aa3ad);
 assert.equal(panel(b).material.color.getHex(),0x2222ff);
 game.attachPlate(a,'gtr~2',{});
 assert.equal(a.getObjectByName('gtrPlaques').visible,false);
 assert.equal(b.getObjectByName('gtrPlaques').visible,true);
 const plates=a.children.filter(o=>o.name==='plateMount');
 assert.equal(plates.length,2);
 assert.ok(plates[0].position.z<a.userData.plateAt.fz&&plates[1].position.z>a.userData.plateAt.rz);
 game.addBrakeLights(a);
 game.window.__bl.mat.color.setHex(0xff2a1a);
 assert.equal(a.getObjectByName('brakeStrip').material.color.getHex(),0xff2a1a);
 assert.equal(b.getObjectByName('brakeStrip').material.color.getHex(),0x5a0c0c);
 game.v2Spin(a,20,.04,.3);
 assert.ok(b.userData.wheels.every(w=>w.s.rotation.x===0&&w.t.rotation.y===0));
 a.userData.setTraffic();
 assert.ok(a.children.some((o,i)=>!o.visible&&b.children[i].visible));
 assert.ok(a.getObjectByName('gtrExterior').visible);
});
test('R35 factory wing and kit can be removed independently',()=>{
 for(const [style,part,keep] of [['kit','gtrKit','gtrWing'],['wing','gtrWing','gtrKit']]){
  game.buildStyle={[style]:2};
  let tuned;
  try{tuned=buildR35()}finally{game.buildStyle={}}
  assert.equal(tuned.getObjectByName(part),undefined);
  assert.ok(tuned.getObjectByName(keep));
  assert.ok(buildR35().getObjectByName(part));
 }
});
function cockpitFixture(){
 const values=[];
 Object.assign(ctx,{arcTo(){},save(){},restore(){},rotate(){},translate(){},arc(){},moveTo(){},closePath(){},scale(){},createRadialGradient:ctx.createLinearGradient,
  fillText(value){values.push(String(value))}});
 Object.assign(game,{
  ckEnv:new THREE.CubeTexture(),ckGrainC:{},ckMirrorRT:{texture:new THREE.Texture()},
  camera:new THREE.PerspectiveCamera(62,16/9,.1,300),player:new THREE.Group(),
  fxCk:new THREE.Group(),fxCkSets:{},fxCkWheel:null,
  CK:{look:0},performance,lang:'ru',suU:()=>game.spdK()===1?'км/ч':'mph',
  speed:114,gas:true,brake:false,spdK:()=>1,audioCtx:{},eg_gear:3,eg_rpm:7219,
  allVehicleVariants:[{id:'nsx'},{id:'gtr',maxSpeed:315},{id:'rx7',maxSpeed:285}]
 });
 // Keep the factory in the vehicle module and the view switch in the outer game scope.
 require('node:vm').runInNewContext([
  section('function ckCvs(w,h)','function ckTex('),
  section('function ckRR(', 'function ckMat('),
  section('function ckRoundShape','function ckMirrorGlass'),
  section('function ckMirrorGlass','function ckMirrorUnit'),
  section('function hvCkMake(key)','// стандартный «подгон»'),
  section('function hvCkScreen','function hvCkDecal'),
  section('let makeSportCockpit;','function updateFxCk').replace('let makeSportCockpit','var makeSportCockpit'),
  html.match(/function updateFxCk\(dt,joy\).*\n/)[0],
  ';(function(){',
  section('/* ===== R35 · вид','/* ===== Конец салона R35'),
  '})();'
 ].join('\n'),game);
 return values;
}
test('NSX cabin, mirrored views, speed, gears and bonnet follow the active car',()=>{
 const values=cockpitFixture(),spec=game.allVehicleVariants[0];
 assert.ok(spec.camX<0&&spec.camY>1);
 game.camera.add(game.fxCk);
 const car=build();
 game.player.add(car);
 assert.ok(car.getObjectByName('nsxCabin'));
 assert.equal(game.fxCkSets.nsx,undefined);
 game.fxCk.userData.l='nsx';
 game.fxCkShow('nsx');
 const view=game.fxCkSets.nsx;
 game.updateFxCk(.1,.67);
 assert.ok(values.includes('114')&&values.includes('D3')&&values.includes('7219'));
 assert.ok(view.userData.wheel.rotation.z<0);
 const hood=view.getObjectByName('nsxHood');
 assert.notEqual(hood,car.getObjectByName('nsxHood'));
 const paint=o=>o.getObjectByName('nsxHood').children.find(m=>m.material?.name==='bodyPaint').material;
 assert.equal(paint(view),paint(car));
 let mirrors=0,cluster;
 view.traverse(o=>{
  if(!o.isMesh)return;
  if(o.material.map===game.ckMirrorRT.texture)mirrors++;
  if(o.material.map?.image?.width===768)cluster=o;
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
 });
 assert.equal(mirrors,3);
 assert.ok(cluster);
 game.fxCkShow('rx7');
 assert.equal(view.visible,false);
 game.fxCkShow('nsx');
 assert.equal(game.fxCkSets.nsx,view);
 game.spdK=()=>.621371;
 game.speed=160;
 game.audioCtx=null;
 game.player.remove(car);
 game.player.add(game.foreignCar({id:'nsx',color:0xc40000}));
 for(const aspect of [16/9,390/844]){
  values.length=0;
  game.camera.rotation.set(0,0,0);
  game.camera.aspect=aspect;
  game.camera.updateProjectionMatrix();
  game.updateFxCk(.12,0);
  assert.ok(values.includes('99')&&values.includes('mph'));
  assert.equal(paint(view).color.getHex(),0xc40000);
  game.camera.updateMatrixWorld(true);
  for(const x of [.74,.8,.84,.87]){
   const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(x,-.22,-1).normalize(),.1,3);
   assert.ok(ray.intersectObject(view,true).length,'gap at the right edge of the hood');
  }
  cluster.geometry.computeBoundingBox();
  for(const x of [0,-.1,.1]){
   const p=cluster.localToWorld(cluster.geometry.boundingBox.getCenter(new THREE.Vector3()).add(new THREE.Vector3(x,.007,0)));
   assert.ok(Math.abs(p.clone().project(game.camera).y)<1);
   const ray=new THREE.Raycaster(new THREE.Vector3(),p.normalize(),.1,2);
   const hit=ray.intersectObject(view,true)[0];
   assert.ok(hit.object===cluster,'instruments obscured at '+x+' by '+hit.object.material.color.getHexString());
  }
 }
 const pivot=new THREE.Group();
 game.camera.add(pivot);
 pivot.add(game.fxCk);
 game.window.__TX={on:true,cam:game.camera,S:{v:-2,inB:true,inG:false}};
 game.camera.rotation.set(-.24,.93,0,'YXZ');
 pivot.rotation.set(.24,-.93,0,'XYZ');
 values.length=0;
 game.updateFxCk(.1,0);
 assert.ok(values.includes('R'));
 assert.ok(view.getWorldQuaternion(new THREE.Quaternion()).angleTo(new THREE.Quaternion())<1e-6);
 delete game.window.__TX;
});

test('NSX rear bulkhead and roof surround the glass in free look',()=>{
 cockpitFixture();
 game.camera.add(game.fxCk);
 game.fxCkShow('nsx');
 const view=game.fxCkSets.nsx;
 view.updateMatrixWorld(true);
 const ray=(x,y)=>new THREE.Raycaster(
  new THREE.Vector3(),new THREE.Vector3(x,y,1).normalize(),.1,2.5
 ).intersectObject(view,true);
 for(const x of [-1.2,-.8,-.4,0,.32,.65,1]){
  for(const y of [-.28,-.46,-.75,-1.1,-1.6,.4]){
   assert.ok(ray(x,y).some(hit=>!hit.object.material.transparent),`rear gap at ${x},${y}`);
  }
 }
 for(const x of [-.32,0,.34]){
  const hits=ray(x,.025);
  assert.ok(hits.length&&hits.every(hit=>hit.object.material.transparent));
 }
});

test('R35 driver view loads once, follows the painted bonnet and updates the instruments',()=>{
 const values=cockpitFixture();
 assert.equal(game.allVehicleVariants[0].ck,'nsx');
 const spec=game.allVehicleVariants[1];
 assert.equal(spec.ck,'gtr');
 assert.ok(spec.camX<0&&spec.camY>1);
 game.camera.add(game.fxCk);
 const car=buildR35();
 game.player.add(car);
 game.fxCkShow('nsx');
 assert.equal(game.fxCkSets.gtr,undefined);
 game.fxCk.userData.l='gtr';
 game.fxCkShow('gtr');
 const g=game.fxCkSets.gtr;
 const tick=()=>{
  game.camera.rotation.set(0,0,0);
  values.length=0;
  game.updateFxCk(.1,.65);
 };
 tick();
 assert.ok(g.userData.wheel.rotation.z<0);
 assert.ok(values.includes('114')&&values.includes('3')&&values.includes('7219 rpm'));
 const hood=g.getObjectByName('r35Hood');
 assert.notEqual(hood,car.getObjectByName('r35Hood'));
 const paint=car=>car.getObjectByName('r35Hood').children.find(o=>o.material?.name==='bodyPaint').material;
 assert.equal(paint(g),paint(car));
 let mirrors=0;
 g.traverse(o=>{
  if(!o.isMesh)return;
  if(o.material.map===game.ckMirrorRT.texture)mirrors++;
  for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
 });
 assert.ok(mirrors>0);
 game.fxCkShow('nsx');
 assert.equal(g.visible,false);
 game.fxCkShow('gtr');
 assert.equal(game.fxCkSets.gtr,g);
 game.player.remove(car);
 game.player.add(buildR35(0xbc0205));
 game.spdK=()=>.621371;
 game.audioCtx=null;
 game.speed=160;
 tick();
 assert.notEqual(g.getObjectByName('r35Hood'),hood);
 assert.equal(paint(g).color.getHex(),0xbc0205);
 assert.ok(!values.some(v=>v.includes('NaN')));
 assert.ok(values.includes('99')&&values.includes('MPH')&&values.includes('4'));
 // The taxi camera can turn independently. The dashboard stays fixed in the vehicle.
 const pivot=new THREE.Group();
 game.camera.add(pivot);
 pivot.add(game.fxCk);
 game.window.__TX={on:true,cam:game.camera,S:{v:-2,inB:true,inG:false}};
 const yaw=.93,pitch=-.26;
 game.camera.rotation.set(pitch,yaw,0,'YXZ');
 pivot.rotation.set(-pitch,-yaw,0,'XYZ');
 values.length=0;
 game.updateFxCk(.1,0);
 assert.ok(values.includes('R'));
 assert.ok(g.getWorldQuaternion(new THREE.Quaternion()).angleTo(new THREE.Quaternion())<1e-6);
});

function f40(color=0xde0302,style={}){
 const old=game.buildStyle;
 game.buildStyle=style;
 try{return game.racingRoadCar({id:'ferrariF40',model:'ferrariF40',color})}
 finally{game.buildStyle=old}
}
test('F40 body, original cabin, wheelbase and rear clearance at the start',()=>{
 const car=f40(),w=car.userData.wheels;
 assert.equal(game.racingRoadCar({id:'porsche911',model:'porsche911'}),'porsche911');
 assert.equal(car.userData.kind,'ferrariF40');
 assert.ok(car.getObjectByName('ferrariF40Exterior'));
 const box=new THREE.Box3().setFromObject(car),size=box.getSize(new THREE.Vector3());
 assert.ok(Math.abs(size.z-4.358)<.05&&Math.abs(size.y-1.124)<.01&&Math.abs(box.min.y)<1e-6);
 const fronts=w.filter(q=>q.f),rears=w.filter(q=>!q.f);
 assert.equal(fronts.length,2);
 assert.equal(rears.length,2);
 assert.ok(Math.abs(rears[0].t.position.z-fronts[0].t.position.z-2.45)<1e-6);
 for(const q of w){
  const width=new THREE.Box3().setFromObject(q.s).getSize(new THREE.Vector3()).x;
  assert.ok(Math.abs(width-(q.f?.245:.335))<.002);
 }
 let seats;
 car.traverse(o=>{
  if(!o.isMesh)return;
  if(o.material.color.getHex()===0xa01418)seats=o.parent;
  for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
 });
 assert.ok(seats.visible);
 car.userData.setTraffic();
 assert.ok(!seats.visible&&car.getObjectByName('ferrariF40Exterior').visible);
 const distance=Number(html.match(/activeSpec.id==='ferrariF40'\?([\d.]+)/)[1]);
 const camera=new THREE.PerspectiveCamera(62,844/390,.1,300);
 game.roadCamera(camera,0,5,.016,false,distance);camera.updateMatrixWorld();
 assert.ok(new THREE.Vector3(0,box.min.y,5+box.max.z).project(camera).y>-.99);
});
test('F40 retractable lights, stop lamps, plates and paint stay independent across copies',()=>{
 const a=f40(),b=f40(0x25668f),pod=c=>c.getObjectByName('f40Pods');
 const panel=c=>c.getObjectByName('ferrariF40Exterior').children.find(o=>o.material?.name==='bodyPaint');
 assert.equal(panel(a).geometry,panel(b).geometry);
 assert.equal(panel(b).material.color.getHex(),0x25668f);
 assert.equal(pod(a).children.find(o=>o.material.name==='bodyPaint').material,panel(a).material);
 game.window.__night=true;
 game.v2Spin(a,16,.05,.25);
 const angle=pod(a).rotation.x;
 assert.ok(angle>0&&Math.abs(pod(b).rotation.x)<1e-6);
 assert.ok(a.userData.wheels.every(w=>w.s.rotation.x<0&&(w.f?w.t.rotation.y>0:w.t.rotation.y===0)));
 game.v2Spin(a,16,1,0);
 assert.ok(pod(a).rotation.x>angle);
 game.window.__night=false;
 game.v2Spin(a,0,1,0);
 assert.ok(Math.abs(pod(a).rotation.x)<1e-6);
 game.addBrakeLights(a);
 game.window.__bl.mat.color.setHex(0xff2a1a);
 assert.equal(a.getObjectByName('brakeStrip').material.color.getHex(),0xff2a1a);
 assert.equal(b.getObjectByName('brakeStrip').material.color.getHex(),0x5a0c0c);
 game.attachPlate(a,'ferrariF40~2',{});
 assert.equal(a.getObjectByName('ferrariF40Plaques').visible,false);
 assert.equal(b.getObjectByName('ferrariF40Plaques').visible,true);
 const plates=a.children.filter(o=>o.name==='plateMount');
 assert.equal(plates.length,2);
 assert.ok(plates[0].position.z<a.userData.plateAt.fz&&plates[1].position.z>a.userData.plateAt.rz);
 for(const [key,remove,keep] of [['kit','Kit','Wing'],['wing','Wing','Kit']]){
  const tuned=f40(0xde0302,{[key]:2});
  assert.equal(tuned.getObjectByName('ferrariF40'+remove),undefined);
  assert.ok(tuned.getObjectByName('ferrariF40'+keep));
  assert.ok(a.getObjectByName('ferrariF40'+remove));
 }
});

function fd(color=0xc4161c,style={}){
 const previous=game.buildStyle;
 game.buildStyle=style;
 try{return game.foreignCar({id:'rx7',model:'foreign',color})}
 finally{game.buildStyle=previous}
}
test('RX-7 FD3S dimensions, wheel sizes, bucket seats and chase camera',()=>{
 const car=fd(),w=car.userData.wheels,box=new THREE.Box3().setFromObject(car);
 const size=box.getSize(new THREE.Vector3());
 assert.equal(car.userData.kind,'rx7');
 assert.ok(Math.abs(size.z-4.285)<.02&&Math.abs(size.y-1.23)<.005&&Math.abs(box.min.y)<1e-6);
 assert.equal(w.length,4);
 assert.ok(Math.abs(w[2].t.position.z-w[0].t.position.z-2.425)<1e-6);
 for(const q of w){
  const tire=new THREE.Box3().setFromObject(q.s).getSize(new THREE.Vector3());
  assert.ok(Math.abs(tire.x-(q.f?.235:.255))<.002);
  assert.ok(Math.abs(tire.y-2*q.r)<.001);
 }
 let seats;
 car.traverse(o=>{
  if(!o.isMesh)return;
  if(o.material.color.getHex()===0x780406)seats=o.parent;
  for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
 });
 assert.ok(seats.visible);
 car.userData.setTraffic();
 assert.ok(!seats.visible&&car.getObjectByName('rx7Exterior').visible);
 const camera=new THREE.PerspectiveCamera(62,844/390,.1,300);
 const distance=Number(html.match(/activeSpec.id==='rx7'.*?\?([\d.]+)/)[1]);
 game.roadCamera(camera,0,5,.016,false,distance);camera.updateMatrixWorld();
 assert.ok(new THREE.Vector3(0,box.min.y,5+box.max.z).project(camera).y>-.99);
});
test('FD3S paint, pop-ups, brakes, steering, tuning and plate mounts stay local to each RX-7',()=>{
 const a=fd(),b=fd(0x16345b);
 const panel=c=>c.getObjectByName('rx7Exterior').children.find(o=>o.material?.name==='bodyPaint');
 const pods=c=>c.getObjectByName('rx7Pods');
 assert.equal(panel(a).geometry,panel(b).geometry);
 assert.notEqual(panel(a).material.color.getHex(),panel(b).material.color.getHex());
 assert.equal(pods(a).children.find(o=>o.material.name==='bodyPaint').material,panel(a).material);
 game.window.__night=true;
 game.v2Spin(a,20,.04,.3);
 assert.ok(a.userData.wheels.every(w=>w.s.rotation.x<0&&(w.f?w.t.rotation.y>0:w.t.rotation.y===0)));
 const angle=pods(a).rotation.x;
 assert.ok(angle>0&&pods(b).rotation.x===0);
 game.v2Spin(a,0,1,0);
 assert.ok(pods(a).rotation.x>angle);
 game.window.__night=false;
 game.v2Spin(a,0,1,0);
 assert.ok(Math.abs(pods(a).rotation.x)<1e-6);
 game.addBrakeLights(a);game.window.__bl.mat.color.setHex(0xff2a1a);
 assert.equal(a.getObjectByName('brakeStrip').material.color.getHex(),0xff2a1a);
 assert.equal(b.getObjectByName('brakeStrip').material.color.getHex(),0x5a0c0c);
 game.attachPlate(a,'rx7~2',{});
 assert.equal(a.getObjectByName('rx7Plaques').visible,false);
 assert.equal(b.getObjectByName('rx7Plaques').visible,true);
 const plates=a.children.filter(o=>o.name==='plateMount');
 assert.equal(plates.length,2);
 assert.ok(plates[0].position.z<a.userData.plateAt.fz&&plates[1].position.z>a.userData.plateAt.rz);
 for(const [key,remove,keep] of [['kit','Kit','Wing'],['wing','Wing','Kit']]){
  const tuned=fd(0xc4161c,{[key]:2});
  assert.equal(tuned.getObjectByName('rx7'+remove),undefined);
  assert.ok(tuned.getObjectByName('rx7'+keep)&&a.getObjectByName('rx7'+remove));
 }
});
test('Garage finishes cover the FD3S shell, lids, wing and skirts without tinting lenses',()=>{
 const a=fd(),b=fd();
 game.allVehicleVariants=[{id:'rx7',color:0xc4161c}];
 game.premium=()=>false;
 game.applyPaint(a,'rx7~2',{mode:0,a:0x2654bb,r:.44,m:.56});
 for(const part of ['rx7Exterior','rx7Pods','rx7Wing','rx7Kit']){
  const panel=car=>car.getObjectByName(part).children.find(o=>o.material.name==='bodyPaint');
  assert.equal(panel(a).material.color.getHex(),0x2654bb);
  assert.notEqual(panel(b).material.color.getHex(),0x2654bb);
 }
 assert.equal(a.getObjectByName('brakeStrip').material,b.getObjectByName('brakeStrip').material);
});

test('RX-7 daytime running lights, low beams and garage double flash',()=>{
 const car=fd(),angle=()=>car.getObjectByName('rx7Pods').rotation.x;
 game.window.__night=false;
 game.v2Spin(car,10,1,0);
 assert.ok(angle()>.5);
 const player=new THREE.Group();player.add(car);
 const light={visible:true,intensity:.7};
 game.window.__hl={visible:true,parent:player,userData:{spots:[light]}};
 game.v2Spin(car,0,1,0);
 assert.ok(angle()>.5);
 light.intensity=0;
 game.v2Spin(car,0,1,0);
 assert.equal(angle(),0);
 delete game.window.__hl;
 car.userData.act='car';
 const X={flash:0,fl:[{material:{}}]};
 const tick=new Function('garageCar','X','dt',section("const fd=garageCar.userData.kind==='rx7'",'if(X.revT>0&&Math.random()'));
 const step=()=>{game.v2Spin(car,2.4,.02,.1);tick(car,X,.02);return X.fl[0].material.opacity};
 step();assert.equal(angle(),0);
 X.flash=1;
 let peaks=0,lit=false;
 for(let i=0;i<55;i++){
  const on=step()>.8;
  if(on&&!lit)peaks++;
  if(on)assert.ok(angle()>.5);
  lit=on;
 }
 assert.equal(peaks,2);assert.equal(angle(),0);
});

test('Spirit R is right-hand drive with live instruments, mirrors and retractable headlamps',()=>{
 const values=cockpitFixture();
 const spec=game.allVehicleVariants[2];
 assert.ok(spec.camX>0&&spec.camY>1);
 assert.equal(spec.ck,'rx7');
 const car=fd();
 game.player.add(car);game.camera.add(game.fxCk);
 game.fxCk.userData.l='rx7';game.fxCkShow('rx7');
 const view=game.fxCkSets.rx7;
 const tick=()=>{
  values.length=0;
  game.camera.rotation.set(0,0,0);
  game.updateFxCk(.1,.65);
 };
 game.v2Spin(car,10,1,0);
 tick();
 assert.ok(values.includes('114')&&values.includes('3'));
 assert.ok(view.userData.wheel.rotation.z<0);
 const pods=o=>o.getObjectByName('rx7Pods');
 assert.notEqual(pods(view),pods(car));
 assert.equal(pods(view).rotation.x,pods(car).rotation.x);
 const bonnet=o=>o.getObjectByName('fdHood').children[0].material;
 assert.equal(bonnet(view),bonnet(car));
 let mirrors=0;
 view.traverse(o=>{
  if(!o.isMesh)return;
  if(o.material.map===game.ckMirrorRT.texture)mirrors++;
  for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
 });
 assert.ok(mirrors>0);
 game.window.__night=true;
 game.spdK=()=>.621371;game.speed=240;
 tick();
 assert.ok(values.includes('149')&&values.includes('MPH'));
 game.window.__night=false;
 game.v2Spin(car,0,1,0);tick();
 assert.equal(pods(view).rotation.x,0);
 game.fxCkShow('gtr');
 assert.equal(view.visible,false);
 game.fxCkShow('rx7');
 assert.equal(view,game.fxCkSets.rx7);
});

test('FD3S taxi driver sits on the right and the left passenger door opens outwards',()=>{
 const taxi={THREE,V3:THREE.Vector3,TX:{},camera:new THREE.PerspectiveCamera(),window:{}};
 require('node:vm').runInNewContext(section('const DEYE=','function addDriver(g,v)')+
  section('const TWO_DOOR=new Set','const doorMax='),taxi);
 const car=fd(),box=new THREE.Box3().setFromObject(car);
 const d=taxi.TX.D=taxi.buildDoor(car,{id:'rx7',body:'sport'},box);
 assert.ok(d.drv.x>0&&d.seat.x<0&&d.stand.x<0&&d.surf<0);
 taxi.doorSet(.9);
 assert.ok(d.door.visible&&d.door.position.x<0&&d.door.rotation.y<0);
 taxi.doorSet(0);
 assert.equal(d.door.visible,false);
});

test('RX-7 rear trim closes the space under the shelf without blocking the rear window',()=>{
 cockpitFixture();
 game.camera.add(game.fxCk);
 game.fxCkShow('rx7');
 const view=game.fxCkSets.rx7;
 view.updateMatrixWorld(true);
 const behind=(x,y)=>new THREE.Raycaster(
  new THREE.Vector3(),new THREE.Vector3(x,y,1).normalize(),.1,2.5
 ).intersectObject(view,true);
 const opaque=hit=>!hit.object.material.transparent;
 for(const x of [-1.2,-.8,-.4,0,.32,.65,1]){
  for(const y of [-.28,-.46,-.75,-1.1,-1.6,.4]){
   assert.ok(behind(x,y).some(opaque),`gap behind driver at ${x},${y}`);
  }
 }
 for(const x of [-.57,-.32,0]){
  const hits=behind(x,.025);
  assert.ok(hits.length&&!hits.some(opaque),'rear sightline should pass through glass');
 }
});

function supra(color=0xe86a1c,style={}){
 const saved=game.buildStyle;
 game.buildStyle=style;
 try{return game.foreignCar({id:'supra',model:'foreign',color})}
 finally{game.buildStyle=saved}
}
test('A80 wheelbase, tyre sizes, front steering and chase camera clearance',()=>{
 const car=supra(),w=car.userData.wheels;
 const box=new THREE.Box3().setFromObject(car),size=box.getSize(new THREE.Vector3());
 assert.ok(Math.abs(size.z-4.52)<.04&&Math.abs(size.y-1.275)<.005&&Math.abs(box.min.y)<.001);
 assert.equal(w.length,4);
 assert.ok(Math.abs(w[2].t.position.z-w[0].t.position.z-2.55)<.001);
 assert.equal(car.userData.headLamp.integrated,true);
 assert.equal(car.userData.popupLights,undefined);
 for(const q of w){
  const tyre=new THREE.Box3().setFromObject(q.s).getSize(new THREE.Vector3());
  assert.ok(Math.abs(tyre.x-(q.f?.235:.255))<.002);
  assert.ok(Math.abs(tyre.y-2*q.r)<.001);
 }
 car.traverse(o=>{
  if(o.isMesh)for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
 });
 const camera=new THREE.PerspectiveCamera(62,844/390,.1,300);
 const distance=Number(html.match(/activeSpec.id==='supra'.*?\?([\d.]+)/)[1]);
 game.roadCamera(camera,0,5,.016,false,distance);camera.updateMatrixWorld();
 assert.ok(new THREE.Vector3(0,box.min.y,5+box.max.z).project(camera).y>-.99);
 game.v2Spin(car,20,.04,.3);
 assert.ok(w.every(q=>q.s.rotation.x<0&&(q.f?q.t.rotation.y>0:q.t.rotation.y===0)));
 car.userData.setTraffic();
 assert.ok(car.getObjectByName('supraExterior').visible);
});

test('Supra paint, brake lamps, number plates and replacement aero stay local to each car',()=>{
 const a=supra(),b=supra();
 game.allVehicleVariants=[{id:'supra',color:0xe86a1c}];
 game.premium=()=>false;
 game.applyPaint(a,'supra~2',{mode:0,a:0x284dbe,r:.36,m:.62});
 for(const part of ['supraExterior','supraWing','supraKit']){
  const panel=car=>car.getObjectByName(part).children.find(o=>o.material.name==='bodyPaint');
  assert.equal(panel(a).geometry,panel(b).geometry);
  assert.equal(panel(a).material.color.getHex(),0x284dbe);
  assert.notEqual(panel(b).material.color.getHex(),0x284dbe);
 }
 game.addBrakeLights(a);game.window.__bl.mat.color.setHex(0xff2a1a);
 assert.equal(a.getObjectByName('brakeStrip').material.color.getHex(),0xff2a1a);
 assert.equal(b.getObjectByName('brakeStrip').material.color.getHex(),0x5a0c0c);
 game.attachPlate(a,'supra~2',{});
 assert.equal(a.getObjectByName('supraPlaques').visible,false);
 assert.equal(b.getObjectByName('supraPlaques').visible,true);
 const plates=a.children.filter(o=>o.name==='plateMount');
 assert.equal(plates.length,2);
 assert.ok(plates[0].position.z<a.userData.plateAt.fz&&plates[1].position.z>a.userData.plateAt.rz);
 for(const [key,remove,keep] of [['kit','Kit','Wing'],['wing','Wing','Kit']]){
  const tuned=supra(0xe86a1c,{[key]:2});
  assert.equal(tuned.getObjectByName('supra'+remove),undefined);
  assert.ok(tuned.getObjectByName('supra'+keep)&&a.getObjectByName('supra'+remove));
 }
});

test('Supra night rings are independent of braking, garage lighting and other cars',()=>{
 const car=supra(),other=supra();
 const rings=m=>m.getObjectByName('supraTailRings').material;
 game.addBrakeLights(car);
 const brakes=game.window.__bl;
 const tick=()=>game.v2Spin(car,0,.016,0);
 game.window.__night=true;
 tick();
 assert.ok(rings(car).emissiveIntensity>0);
 assert.equal(rings(other).emissiveIntensity,0);
 assert.equal(brakes.mat.color.getHex(),0x5a0c0c);
 brakes.mat.color.setHex(0xff2a1a);
 tick();
 assert.ok(rings(car).emissiveIntensity>0);
 car.userData.act='car';
 tick();
 assert.equal(rings(car).emissiveIntensity,0);
 delete car.userData.act;
 game.window.__night=false;
 tick();
 assert.equal(rings(car).emissiveIntensity,0);
 assert.equal(brakes.mat.color.getHex(),0xff2a1a);
});

test('Starter coupe keeps its wheelbase, lighting, paint and removable trim across copies',()=>{
 const stock=game.starterModel(),other=game.starterModel(0xf06633);
 const bounds=new THREE.Box3().setFromObject(stock).getSize(new THREE.Vector3());
 assert.ok(Math.abs(bounds.z-3.915)<.04&&Math.abs(bounds.y-1.235)<.02,JSON.stringify(bounds));
 const wheels=stock.userData.wheels;
 assert.equal(wheels.length,4);
 assert.ok(Math.abs(wheels[2].t.position.z-wheels[0].t.position.z-2.31)<1e-5);
 game.v2Spin(stock,15,.15,.42);
 for(const w of wheels){
  assert.equal(w.t.position.y,w.r);
  assert.equal(w.t.rotation.y,w.f?.42:0);
  assert.ok(w.s.rotation.x<0);
 }
 game.addBrakeLights(stock);
 stock.userData.tailLights(true);
 game.window.__bl.mat.color.setHex(0xff2a1a);
 assert.equal(other.getObjectByName('brakeStrip').material.color.getHex(),0x5a0c0c);
 assert.equal(other.getObjectByName('sportRings').material.emissiveIntensity,0);
 assert.ok(stock.getObjectByName('sportRings').material.emissiveIntensity>0);
 assert.notEqual(stock.getObjectByName('sportBeam').material.color.getHex(),other.getObjectByName('sportBeam').material.color.getHex());
 game.attachPlate(stock,'sport',{});
 assert.equal(stock.getObjectByName('sportPlaques').visible,false);
 assert.equal(stock.children.filter(o=>o.name==='plateMount').length,2);
 assert.equal(other.getObjectByName('sportPlaques').visible,true);
 let tuned;
 game.buildStyle={kit:1,wing:2};
 try{tuned=game.starterModel()}finally{game.buildStyle={}}
 for(const k of ['sportKit','sportWing']){
  assert.ok(other.getObjectByName(k));
  assert.equal(tuned.getObjectByName(k),undefined);
 }
 const shapes=new Set();
 stock.traverse(o=>{
  if(o.material?.name==='bodyPaint')assert.equal(o.material.userData.stockPaint,0x16c7df);
  if(o.isMesh)shapes.add(o.geometry);
 });
 for(let i=0;i<20;i++)game.starterModel().traverse(o=>{if(o.isMesh)assert.ok(shapes.has(o.geometry))});
 for(const geo of shapes)assert.ok(geo.attributes.position.array.every(Number.isFinite));
});
test('Standalone HTML includes the reviewed starter body module',()=>{
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/cars/starter.js'),'utf8');
 assert.equal(section(' // <src/cars/starter.js>\n',' // </src/cars/starter.js>'),' // <src/cars/starter.js>\n'+src);
});

test('Rear wheel openings show the liner on both sides, including the floor seam',()=>{
 const car=game.starterModel();
 car.updateMatrixWorld(true);
 for(const side of [-1,1])for(const [y,z] of [[.39,.78],[.47,.81],[.51,.84]]){
  const ray=new THREE.Raycaster(new THREE.Vector3(side*4,y,z),new THREE.Vector3(-side,0,0));
  const hit=ray.intersectObject(car,true)[0];
  assert.equal(hit.object.parent.name,'sportExterior');
  assert.equal(hit.object.material.color.getHex(),0x010102);
 }
});

test('Starter paint previews use the current body and custom beams survive night ticks',()=>{
 assert.equal(html.split("garageModel(null,'sport',{});applyPaint(m,'sport',p)").length-1,2);
 const car=game.starterModel(),m=car.getObjectByName('sportBeam').material;
 m.userData.customLight=true;
 m.color.setHex(0xf80231);
 for(const night of [true,false,true]){
  car.userData.tailLights(night);
  assert.equal(m.color.getHex(),0xf80231);
 }
 assert.match(html,/model==='sport'\?':sport419'/);
});

const ginger=()=>game.winterModel({id:'ny_ginger',color:0xb5702f});
test('Gingerbread Express keeps rolling dimensions, isolates lights and supports custom plates',()=>{
 const a=ginger(),b=ginger(),u=a.userData;
 assert.ok(a.getObjectByName('ny_gingerExterior'));
 assert.equal(u.kind,'ny_ginger');
 assert.equal(u.collisionHalf.x,.97);assert.equal(u.collisionHalf.z,1.794);
 assert.ok(html.includes("activeSpec.id==='ny_ginger'?9.48"));
 assert.ok(u.headLamp.integrated);
 assert.equal(u.wheels.length,4);
 assert.ok(Math.abs(u.wheels[2].t.position.z-u.wheels[0].t.position.z-3.3*.62)<1e-8);
 game.v2Spin(a,8,.16,-.42);
 for(const w of u.wheels){
  assert.equal(w.r,.33);
  assert.equal(w.t.position.y,w.r);
  assert.equal(w.t.rotation.y,w.f?-.42:0);
  assert.ok(w.s.rotation.x<0);
 }
 const rings=c=>c.getObjectByName('ny_gingerRings').material;
 u.tailLights(true);
 assert.ok(rings(a).emissiveIntensity>0);
 assert.equal(rings(b).emissiveIntensity,0);
 game.addBrakeLights(a);
 game.window.__bl.mat.color.setHex(0xff2a1a);
 assert.equal(b.getObjectByName('brakeStrip').material.color.getHex(),0x5a0c0c);
 game.attachPlate(a,u.kind,{});
 assert.equal(a.getObjectByName('ny_gingerPlaques').visible,false);
 assert.equal(b.getObjectByName('ny_gingerPlaques').visible,true);
 assert.equal(a.children.filter(p=>p.name==='plateMount').length,2);
 const shapes=new Set();
 a.traverse(o=>{
  if(o.material?.name==='bodyPaint')assert.equal(o.material.userData.stockPaint,0xb5702f);
  if(o.isMesh){
   assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
   shapes.add(o.geometry);
  }
 });
 for(let i=0;i<20;i++)ginger().traverse(o=>{if(o.isMesh)assert.ok(shapes.has(o.geometry))});
});
test('Ginger module is embedded, and tuning removes the stock sills and rear lip',()=>{
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/cars/ginger.js'),'utf8');
 assert.equal(section(' // <src/cars/ginger.js>\n',' // </src/cars/ginger.js>'),' // <src/cars/ginger.js>\n'+src);
 const stock=ginger();
 let tuned;
 game.buildStyle={kit:2,wing:1};
 try{tuned=ginger()}finally{game.buildStyle={}}
 for(const key of ['ny_gingerKit','ny_gingerWing']){
  assert.ok(stock.getObjectByName(key));
  assert.equal(tuned.getObjectByName(key),undefined);
 }
});
test('Winter traffic uses a lightweight distant car, restores full detail and isolates its lights',()=>{
 const a=ginger(),b=ginger(),player=ginger();
 a.userData.setTraffic();b.userData.setTraffic();a.userData.setTraffic();
 assert.equal(a.children.length,1);
 const lod=a.children[0],cam=new THREE.PerspectiveCamera();
 const far=a.getObjectByName('ny_gingerFar');
 assert.ok(lod.isLOD);
 assert.ok(!player.getObjectByName('ny_gingerFar'));
 const triangles=g=>{
  let n=0;
  g.traverse(o=>{if(o.isMesh)n+=(o.geometry.index||o.geometry.attributes.position).count/3});
  return n;
 };
 assert.ok(triangles(far)<1000);
 assert.ok(triangles(far)<triangles(player)/50);
 for(const d of [20,50,65,33]){
  cam.position.z=d;cam.updateMatrixWorld(true);
  lod.update(cam);
  assert.equal(far.visible,d>=44);
  assert.equal(lod.levels[0].object.visible,d<44);
 }
 a.userData.tailLights(true);
 assert.equal(a.getObjectByName('farRear').material.color.getHex(),0xff2411);
 assert.equal(b.getObjectByName('farRear').material.color.getHex(),0x970914);
 assert.equal(a.getObjectByName('farRear').geometry,b.getObjectByName('farRear').geometry);
});
test('Ginger roof sweets light up only at night for the active car',()=>{
 const a=ginger(),b=ginger();
 for(const on of [true,false,true]){
  a.userData.tailLights(on);
  for(const i of [0,1,2]){
   const name='gingerBulb'+i;
   assert.equal(a.getObjectByName(name).material.emissiveIntensity,on?.74:0);
   assert.equal(b.getObjectByName(name).material.emissiveIntensity,0);
  }
 }
});
const elka=()=>game.winterModel({id:'ny_elka',color:0x1f5fa8});
test('Holiday Volga preserves its collision envelope and uses the GAZ-24 wheelbase',()=>{
 const a=elka(),u=a.userData;
 assert.equal(u.kind,'ny_elka');
 assert.equal(u.collisionHalf.x,1.05);
 assert.equal(u.collisionHalf.z,2.294);
 assert.equal(u.wheels.length,4);
 assert.ok(Math.abs(u.wheels[2].t.position.z-u.wheels[0].t.position.z-2.8)<1e-8);
 for(const steering of [-.42,.42]){
  game.v2Spin(a,8,.16,steering);
  for(const w of u.wheels){
   assert.equal(w.t.position.y,w.r);
   assert.equal(w.t.rotation.y,w.f?steering:0);
  }
 }
 const exterior=a.getObjectByName('ny_elkaExterior');
 exterior.traverse(o=>{
  if(o.material?.name==='bodyPaint')assert.equal(o.material.userData.stockPaint,0x1f5fa8);
  if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
 });
 const bounds=new THREE.Box3().setFromObject(exterior);
 assert.ok(Math.abs(bounds.max.z-bounds.min.z-4.735)<.08);
 assert.ok(bounds.max.y>2.17&&bounds.max.y<2.4);
});
test('Holiday Volga has independent lighting, plates and removable trim',()=>{
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/cars/volga.js'),'utf8');
 assert.equal(section(' // <src/cars/volga.js>\n',' // </src/cars/volga.js>'),' // <src/cars/volga.js>\n'+src);
 const a=elka(),b=elka();
 a.userData.tailLights(true);
 for(const key of ['ny_elkaRings','ny_elkaBeam']){
  const light=c=>c.getObjectByName(key).material;
  assert.notEqual(light(a),light(b));
  assert.notEqual(light(a).color.getHex()+(light(a).emissiveIntensity||0),light(b).color.getHex()+(light(b).emissiveIntensity||0));
 }
 game.addBrakeLights(a);
 game.window.__bl.mat.color.setHex(0xff2a1a);
 assert.equal(b.getObjectByName('brakeStrip').material.color.getHex(),0x5a0c0c);
 game.attachPlate(a,'ny_elka',{});
 assert.equal(a.getObjectByName('ny_elkaPlaques').visible,false);
 assert.equal(b.getObjectByName('ny_elkaPlaques').visible,true);
 assert.equal(a.children.filter(p=>p.name==='plateMount').length,2);
 let tuned;
 game.buildStyle={kit:2,wing:1};
 try{tuned=elka()}finally{game.buildStyle={}}
 for(const key of ['ny_elkaKit','ny_elkaWing']){
  assert.ok(a.getObjectByName(key));
  assert.equal(tuned.getObjectByName(key),undefined);
 }
});
test('Holiday traffic keeps the tree across the 44 m switch and the player stays detailed',()=>{
 const a=elka(),b=elka(),other=ginger(),cam=new THREE.PerspectiveCamera();
 assert.equal(a.getObjectByName('ny_elkaFar'),undefined);
 for(const c of [a,b,other])c.userData.setTraffic();
 a.userData.setTraffic();
 assert.equal(a.children.length,1);
 const lod=a.children[0],far=a.getObjectByName('ny_elkaFar');
 assert.ok(lod.isLOD);
 assert.equal(other.getObjectByName('ny_elkaFar'),undefined);
 const box=new THREE.Box3().setFromObject(far);
 assert.ok(box.max.y>2.2&&box.max.y<2.4);
 let triangles=0;
 far.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index||o.geometry.attributes.position).count/3});
 assert.ok(triangles<1100,triangles);
 assert.ok(far.children.length<=9);
 for(const d of [25,43.99,44.1,52,31]){
  cam.position.z=d;cam.updateMatrixWorld(true);lod.update(cam);
  assert.equal(far.visible,d>=44);
  assert.equal(lod.levels[0].object.visible,d<44);
 }
 for(const on of [true,false]){
  a.userData.tailLights(on);
  assert.equal(a.getObjectByName('farRear').material.color.getHex(),on?0xff2411:0x970914);
  assert.equal(b.getObjectByName('farRear').material.color.getHex(),0x970914);
  assert.equal(a.getObjectByName('farRear').geometry,b.getObjectByName('farRear').geometry);
  for(const i of [0,1,2]){
   assert.equal(a.getObjectByName('elkaBulb'+i).material.emissiveIntensity,on?.74:0);
   assert.equal(b.getObjectByName('elkaBulb'+i).material.emissiveIntensity,0);
  }
 }
});
test('Holiday Volga clears the chrome wheel lip on every tire and ride height',()=>checkTires(elka,.848,.241,.008));
test('Reindeer 4x4 clears its wheel wells at both steering limits',()=>checkTires(deer,.889,.335,.006));
function checkTires(make,minX,minY,trim){
 const apply=require('node:vm').runInNewContext(
  section('function styleCar(g,','function photoRevision(')+'\nstyleCar',
  {THREE,styleReady:true,styleColor:()=>0,panelProbe:game.panelProbe,mergeStyle:game.hvMerge});
 const point=new THREE.Vector3();
 for(const ride of [0,1,2,3])for(const tire of [0,1,2,3]){
  const car=make(),u=car.userData;
  apply(car,u.kind,{ride,tire,flare:2});
  let maxRadius=0;
  for(const turn of [-.42,0,.42]){
   for(const w of u.wheels)w.t.rotation.y=w.f?turn:0;
   car.updateMatrixWorld(true);
   for(const w of u.wheels)w.s.traverse(o=>{
    if(!o.isMesh)return;
    const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
     point.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
     const y=point.y-(u.stance||0);
     if(Math.abs(point.x)>minX&&y>minY)
      maxRadius=Math.max(maxRadius,Math.hypot(point.z-w.t.position.z,Math.max(0,y-w.r)));
    }
   });
  }
  assert.ok(maxRadius>.2&&maxRadius<u.archRadius-trim,'ride '+ride+' tire '+tire+' radius '+maxRadius);
 }
}
const deer=()=>game.winterModel({id:'ny_deer',color:0x6b4326});
test('Reindeer 4x4 preserves wheelbase and hitbox with separate lights and license plates',()=>{
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/cars/deer.js'),'utf8');
 assert.equal(section(' // <src/cars/deer.js>\n',' // </src/cars/deer.js>'),' // <src/cars/deer.js>\n'+src);
 const a=deer(),b=deer(),u=a.userData;
 assert.equal(u.kind,'ny_deer');
 assert.equal(u.collisionHalf.x,1.08);assert.ok(Math.abs(u.collisionHalf.z*2-4.71667961)<1e-8);
 assert.equal(u.wheels.length,4);
 assert.ok(Math.abs(u.wheels[2].t.position.z-u.wheels[0].t.position.z-4.25*.62)<1e-8);
 for(const turn of [-.42,.42]){
  game.v2Spin(a,8,.16,turn);
  for(const w of u.wheels){
   assert.equal(w.t.position.y,.42);
   assert.equal(w.t.rotation.y,w.f?turn:0);
  }
 }
 a.getObjectByName('ny_deerExterior').traverse(o=>{
  if(o.material?.name==='bodyPaint')assert.equal(o.material.userData.stockPaint,0x6b4326);
  if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
 });
 u.tailLights(true);
 for(const name of ['ny_deerRings','deerNose']){
  assert.ok(a.getObjectByName(name).material.emissiveIntensity>b.getObjectByName(name).material.emissiveIntensity);
 }
 game.addBrakeLights(a);
 game.window.__bl.mat.color.setHex(0xff2a1a);
 assert.equal(b.getObjectByName('brakeStrip').material.color.getHex(),0x5a0c0c);
 game.attachPlate(a,u.kind,{});
 assert.equal(a.getObjectByName('ny_deerPlaques').visible,false);
 assert.equal(b.getObjectByName('ny_deerPlaques').visible,true);
 assert.equal(a.children.filter(p=>p.name==='plateMount').length,2);
 let tuned;
 game.buildStyle={kit:2,wing:2};
 try{tuned=deer()}finally{game.buildStyle={}}
 for(const key of ['ny_deerKit','ny_deerWing']){
  assert.ok(a.getObjectByName(key));assert.equal(tuned.getObjectByName(key),undefined);
 }
});
test('Reindeer traffic keeps antlers at 44 m without borrowing another winter model',()=>{
 const a=deer(),b=deer(),c=elka(),d=ginger(),cam=new THREE.PerspectiveCamera();
 for(const g of [a,b,c,d]){
  g.userData.setTraffic();g.userData.setTraffic();
  assert.ok(g.getObjectByName(g.userData.kind+'Far'));
  assert.equal(g.children.length,1);
 }
 const lod=a.children[0],far=a.getObjectByName('ny_deerFar');
 assert.ok(new THREE.Box3().setFromObject(far).max.y>2.7);
 assert.ok(far.children.length<=9);
 let triangles=0;
 far.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index||o.geometry.attributes.position).count/3});
 assert.ok(triangles<1050,triangles);
 for(const d of [43.9,44.1,20]){
  cam.position.z=d;cam.updateMatrixWorld(true);lod.update(cam);
  assert.equal(far.visible,d>=44);
 }
 a.userData.tailLights(true);
 assert.equal(a.getObjectByName('farRear').material.color.getHex(),0xff2411);
 assert.equal(b.getObjectByName('farRear').material.color.getHex(),0x970914);
 assert.equal(a.getObjectByName('farRear').geometry,b.getObjectByName('farRear').geometry);
});

const sleigh=()=>game.winterModel({id:'ny_sleigh',color:0xb81e2c});
test('Sleigh body, lighting, plates and collision dimensions',()=>{
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/cars/sleigh.js'),'utf8');
 assert.equal(section(' // <src/cars/sleigh.js>\n',' // </src/cars/sleigh.js>'),' // <src/cars/sleigh.js>\n'+src);
 const a=sleigh(),b=sleigh(),u=a.userData;
 assert.equal(u.kind,'ny_sleigh');
 assert.equal(u.collisionHalf.x,.92);assert.equal(u.collisionHalf.z,1.66);
 const bounds=new THREE.Box3().setFromObject(a);
 assert.ok(bounds.min.y>=0&&bounds.min.y<.01&&bounds.max.y>2.2);
 assert.ok(bounds.min.z< -1.7&&bounds.max.z>1.7);
 assert.equal(a.getObjectByName('ny_sleighExterior').children.length,18);
 u.tailLights(true);
 for(const name of ['ny_sleighRings','ny_sleighBeam','sleighBulb0']){
  const m=a.getObjectByName(name),n=b.getObjectByName(name);
  assert.equal(m.geometry,n.geometry);assert.notEqual(m.material,n.material);
  assert.notEqual(m.material.emissiveIntensity??m.material.color.getHex(),n.material.emissiveIntensity??n.material.color.getHex());
 }
 game.addBrakeLights(a);game.window.__bl.mat.color.setHex(0xff2a1a);
 assert.equal(b.getObjectByName('brakeStrip').material.color.getHex(),0x5a0c0c);
 game.attachPlate(a,u.kind,{});
 assert.equal(a.getObjectByName('ny_sleighPlaques').visible,false);
 assert.equal(b.getObjectByName('ny_sleighPlaques').visible,true);
 const mounts=a.children.filter(o=>o.name==='plateMount');
 assert.equal(mounts.length,2);
 assert.ok(mounts[0].position.z<u.plateAt.fz&&mounts[1].position.z>u.plateAt.rz);
});
test('Sleigh switches LOD only in traffic and restores close detail',()=>{
 const a=sleigh(),b=sleigh(),cam=new THREE.PerspectiveCamera();
 assert.equal(b.getObjectByName('ny_sleighFar'),undefined);
 a.userData.setTraffic();a.userData.setTraffic();
 assert.equal(a.children.length,1);
 const lod=a.children[0],far=a.getObjectByName('ny_sleighFar');
 let tris=0;
 far.traverse(m=>{if(m.isMesh)tris+=m.geometry.attributes.position.count/3});
 assert.ok(tris>0&&tris<600);assert.ok(far.children.length<=7);
 for(const d of [43.99,44,60,12]){
  cam.position.z=d;cam.updateMatrixWorld(true);lod.update(cam);
  assert.equal(far.visible,d>=44);assert.equal(lod.children[0].visible,d<44);
 }
 a.userData.tailLights(true);
 assert.equal(far.getObjectByName('farRear').material.color.getHex(),0xff2411);
});

const comet=()=>game.winterModel({id:'ny_comet',color:0xbfe9ff});
test('Comet clears its arch trim through all tire, ride and steering settings',()=>checkTires(comet,.925,.29,.012));
test('Comet preserves the apex wheelbase, hitbox, paint, lamps and removable aero',()=>{
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/cars/comet.js'),'utf8');
 assert.equal(section(' // <src/cars/comet.js>\n',' // </src/cars/comet.js>'),' // <src/cars/comet.js>\n'+src);
 const a=comet(),b=comet(),u=a.userData;
 assert.equal(u.wheels.length,4);assert.equal(u.collisionHalf.x,1.11);assert.equal(u.collisionHalf.z,2.4575);
 for(const w of u.wheels){
  assert.equal(w.r,.37);assert.equal(Math.abs(w.t.position.x),.91);
  assert.equal(w.t.position.z,w.f?-1.364:1.364);
 }
 game.v2Spin(a,15,.1,.4);
 for(const w of u.wheels){assert.ok(w.s.rotation.x<0);assert.equal(w.t.rotation.y,w.f?.4:0)}
 let tuned;
 game.buildStyle={kit:1,wing:1};
 try{tuned=comet()}finally{game.buildStyle={}}
 for(const n of ['ny_cometKit','ny_cometWing']){
  assert.ok(a.getObjectByName(n));assert.equal(tuned.getObjectByName(n),undefined);
 }
 const paint=g=>g.getObjectByName('ny_cometExterior').children.find(o=>o.material?.name==='bodyPaint').material;
 assert.notEqual(paint(a),paint(b));assert.equal(paint(a).userData.stockPaint,0xbfe9ff);
 u.tailLights(true);
 assert.equal(a.getObjectByName('cometIce').material.emissiveIntensity,.68);
 assert.equal(b.getObjectByName('cometIce').material.emissiveIntensity,.075);
 assert.notEqual(a.getObjectByName('ny_cometBeam').material.color.getHex(),b.getObjectByName('ny_cometBeam').material.color.getHex());
 game.addBrakeLights(a);game.window.__bl.mat.color.setHex(0xff2a1a);
 assert.equal(b.getObjectByName('brakeStrip').material.color.getHex(),0x5a0c0c);
 game.attachPlate(a,'ny_comet~2',{});
 assert.equal(a.getObjectByName('ny_cometPlaques').visible,false);
 assert.equal(a.children.filter(o=>o.name==='plateMount').length,2);
});
test('Comet traffic changes detail without affecting the player',()=>{
 const g=comet(),cam=new THREE.PerspectiveCamera();
 g.userData.setTraffic();g.userData.setTraffic();
 assert.equal(g.children.length,1);
 const lod=g.children[0],far=g.getObjectByName('ny_cometFar');
 assert.equal(comet().getObjectByName('ny_cometFar'),undefined);
 for(const d of [43.9,44.1,5]){
  cam.position.z=d;cam.updateMatrixWorld(true);lod.update(cam);assert.equal(far.visible,d>=44);
 }
 let tris=0;
 far.traverse(o=>{if(o.isMesh)tris+=o.geometry.attributes.position.count/3});
 assert.ok(tris<600&&far.children.length<=8);
});

for(const [id,color] of [['ny_bolid',0xc8102e],['formula',0x1d55d8]]){
 const make=()=>game.winterModel({id,color});
 test(id+' open wheels steer without touching the wings or sidepods',()=>{
  const a=make(),u=a.userData;
  assert.equal(u.kind,id);assert.equal(u.wheels.length,4);
  assert.equal(u.collisionHalf.x,1.005);assert.equal(u.collisionHalf.z,2.403);
  const full=a.getObjectByName(id+'Exterior');
  assert.ok(full);assert.equal(!!full.getObjectByName('raceBulb0'),id==='ny_bolid');
  for(const turn of [-.42,0,.42]){
   game.v2Spin(a,10,.1,turn);
   for(const w of u.wheels){
    assert.equal(w.t.position.z,w.f?-1.7:1.2);assert.equal(w.r,w.f?.39:.43);
    assert.equal(w.t.position.y,w.r);assert.equal(w.t.rotation.y,w.f?turn:0);
    assert.ok(w.s.rotation.x<0);
    const p=new THREE.Vector3();w.s.updateWorldMatrix(true,true);
    w.s.traverse(m=>{
     if(!m.isMesh)return;
     const pts=m.geometry.attributes.position;
     for(let i=0;i<pts.count;i++){
      p.fromBufferAttribute(pts,i).applyMatrix4(m.matrixWorld);
      if(w.f){assert.ok(p.z> -2.196&&p.z< -1.13&&Math.abs(p.x)>.38)}
      else assert.ok(p.z>.699&&Math.abs(p.x)>.52);
     }
    });
   }
  }
 });
 test(id+' independent lamps, duplicate plates, paint and two traffic levels',()=>{
  const a=make(),b=make(),u=a.userData;
  u.tailLights(true);
  assert.equal(a.getObjectByName(id+'Rings').material.emissiveIntensity,.842);
  assert.equal(b.getObjectByName(id+'Rings').material.emissiveIntensity,0);
  game.addBrakeLights(a);game.window.__bl.mat.color.setHex(0xff2a1a);
  assert.equal(b.getObjectByName('brakeStrip').material.color.getHex(),0x5a0c0c);
  game.attachPlate(a,id+'~2',{});
  assert.equal(a.getObjectByName(id+'Plaques').visible,false);
  assert.equal(a.children.filter(o=>o.name==='plateMount').length,2);
  const paint=g=>g.getObjectByName(id+'Exterior').children.find(m=>m.material.name==='bodyPaint').material;
  assert.equal(paint(a).userData.stockPaint,color);assert.notEqual(paint(a),paint(b));
  b.userData.setTraffic();b.userData.setTraffic();
  const far=b.getObjectByName(id+'Far'),cam=new THREE.PerspectiveCamera();
  assert.equal(b.children.length,1);assert.equal(a.getObjectByName(id+'Far'),undefined);
  for(const d of [43,45,12]){
   cam.position.z=d;cam.updateMatrixWorld(true);b.children[0].update(cam);assert.equal(far.visible,d>=44);
  }
  assert.ok(far.children.length<=7);
  const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/cars/openwheel.js'),'utf8');
  assert.equal(section(' // <src/cars/openwheel.js>\n',' // </src/cars/openwheel.js>'),' // <src/cars/openwheel.js>\n'+src);
 });
}

const stockVolga=()=>game.winterModel({id:'volga',model:'gaz24',color:0x263e58});
test('Stock Volga uses the sedan shell with a bare roof, separate trim and original hitbox',()=>{
 const a=stockVolga(),u=a.userData,festive=elka();
 assert.ok(a.getObjectByName('volgaExterior'));
 assert.equal(a.getObjectByName('elkaBulb0'),undefined);
 assert.ok(festive.getObjectByName('elkaBulb0'));
 assert.ok(new THREE.Box3().setFromObject(a).max.y<1.5);
 assert.equal(u.collisionHalf.x,1.06);
 assert.ok(Math.abs(u.collisionHalf.z-2.366167961)<1e-7);
 assert.equal(u.wheels.length,4);
 assert.ok(Math.abs(u.wheels[2].t.position.z-u.wheels[0].t.position.z-2.8)<1e-7);
 u.tailLights(true);
 assert.equal(a.getObjectByName('volgaRings').material.emissiveIntensity,.92);
 assert.equal(festive.getObjectByName('ny_elkaRings').material.emissiveIntensity,0);
 game.attachPlate(a,'volga~2',{});
 assert.equal(a.getObjectByName('volgaPlaques').visible,false);
 assert.equal(festive.getObjectByName('ny_elkaPlaques').visible,true);
 game.buildStyle={kit:1,wing:1};
 let tuned;
 try{tuned=stockVolga()}finally{game.buildStyle={}}
 for(const part of ['volgaWing','volgaKit']){
  assert.ok(a.getObjectByName(part));assert.equal(tuned.getObjectByName(part),undefined);
 }
});
test('Stock Volga traffic never acquires the Christmas tree',()=>{
 const a=stockVolga(),b=elka(),cam=new THREE.PerspectiveCamera();
 for(const car of [a,b]){
  car.userData.setTraffic();car.userData.setTraffic();
  const far=car.getObjectByName(car.userData.kind+'Far');
  for(const d of [43.9,44,35]){
   cam.position.z=d;cam.updateMatrixWorld(true);car.children[0].update(cam);assert.equal(far.visible,d>=44);
  }
  assert.equal(new THREE.Box3().setFromObject(far).max.y>1.6,car===b);
 }
});
test('Stock Volga checks arch clearance for all styles',()=>checkTires(stockVolga,.848,.241,.008));

const roadCases=[
 ['countach',0xf2d21b,1.07,2.1765,-1.271,1.271],
 ['civic',0xf2f2f2,1.01,1.9015,-1.1005,1.1005],
 ['impreza',0x1f4fd8,1,2.144,-1.24,1.24],
 ['landcruiser',0x3a4a3a,1.08,2.365,-1.3175,1.3175],
 ['m3',0x2457b8,.99,2.3969641,-1.4,1.42],
 ['r8',0xc0c6cc,1.06,2.22,-1.2245,1.2245]
];
test('Road body module matches the HTML release',()=>{
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/cars/road.js'),'utf8');
 assert.equal(section(' // <src/cars/road.js>\n',' // </src/cars/road.js>'),' // <src/cars/road.js>\n'+src);
});
for(const [id,color,x,z,front,rear] of roadCases){
 const make=()=>game.foreignCar({id,color,model:'foreign'});
 test(id+' road geometry, wheelbase, plates, lighting and trim',()=>{
  const a=make(),b=make(),u=a.userData;
  assert.equal(u.kind,id);assert.equal(u.collisionHalf.x,x);assert.equal(u.collisionHalf.z,z);
  const ext=a.getObjectByName(id+'Exterior');
  assert.ok(ext);
  const paint=ext.children.find(o=>o.material?.name==='bodyPaint').material;
  assert.equal(paint.userData.stockPaint,color);
  assert.equal(u.wheels.length,4);
  for(const turn of [-.42,0,.42]){
   game.v2Spin(a,17,.1,turn);
   for(const w of u.wheels){
    assert.equal(w.t.position.z,w.f?front:rear);
    assert.equal(w.t.rotation.y,w.f?turn:0);assert.ok(w.s.rotation.x<0);
   }
  }
  // После поворота локальный AABB покрышки шире профиля. Измеряем вершины в мировых координатах.
  a.updateMatrixWorld(true);
  const bounds=new THREE.Box3(),p=new THREE.Vector3();
  a.traverse(o=>{
   if(!o.isMesh)return;
   const pos=o.geometry.attributes.position;
   for(let i=0;i<pos.count;i++)bounds.expandByPoint(p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld));
  });
  assert.ok(bounds.min.y>=-.001&&bounds.min.y<.01);
  assert.ok(bounds.max.x<x+.11&&bounds.min.x> -x-.11);
  u.tailLights(true);
  assert.equal(a.getObjectByName(id+'Rings').material.emissiveIntensity,.92);
  assert.equal(b.getObjectByName(id+'Rings').material.emissiveIntensity,0);
  game.addBrakeLights(a);game.window.__bl.mat.color.setHex(0xff2a1a);
  assert.equal(b.getObjectByName('brakeStrip').material.color.getHex(),0x5a0c0c);
  game.attachPlate(a,id+'~2',{});
  assert.equal(a.getObjectByName(id+'Plaques').visible,false);
  assert.equal(a.children.filter(o=>o.name==='plateMount').length,2);
  let tuned;game.buildStyle={kit:1,wing:1};
  try{tuned=make()}finally{game.buildStyle={}}
  for(const n of ['Kit','Wing']){
   assert.ok(ext.getObjectByName(id+n));assert.equal(tuned.getObjectByName(id+n),undefined);
  }
 });
 test(id+' road traffic has independent light and LOD',()=>{
  const a=make(),b=make(),cam=new THREE.PerspectiveCamera();
  assert.equal(b.getObjectByName(id+'Far'),undefined);
  a.userData.setTraffic();a.userData.setTraffic();assert.equal(a.children.length,1);
  const far=a.getObjectByName(id+'Far');
  for(const d of [43.9,44,77,14]){
   cam.position.z=d;cam.updateMatrixWorld(true);a.children[0].update(cam);
   assert.equal(far.visible,d>=44);
  }
  let triangles=0;
  far.traverse(o=>{if(o.isMesh)triangles+=o.geometry.attributes.position.count/3});
  assert.ok(triangles<550&&far.children.length<=7);
  a.userData.tailLights(true);assert.equal(a.getObjectByName('farRear').material.color.getHex(),0xff2411);
 });
}

Object.assign(ctx,{clearRect(){},moveTo(){},closePath(){},strokeText(){},quadraticCurveTo(){}});
const special={...game,mergeStyle:game.hvMerge};
require('node:vm').runInNewContext([
 section('const GC={};function gx(', '\n'),
 section('function bikeTailOf(g)', '\n'),
 section('function trimKey()', 'var starterModel'),
 section('const V3=(x,y,z)=>new THREE.Vector3','// ===== Новые мотоциклы'),
 section('// <src/cars/panigale.js>', 'function bikeArt(v)'),
 section('// <src/cars/emerald.js>', 'function fortunaCar(v)'),
 section('const HV_CLS={','const heavyVariants='),
 section('const HVMAT={};','mergeStyle=hvMerge;'),
 section('function hvWheelProto(', 'function hvTruckRear('),
 section('function hvMonsterBase(', 'HVBUILD.dino='),
 section('HVBUILD.plamya=', 'let hvFxTex=null;')
].join('\n'),special);

test('Special vehicle sources match the shipped script',()=>{
 for(const name of ['panigale','emerald','monster']){
  const p='src/cars/'+name+'.js';
  const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../'+p),'utf8');
  assert.ok(html.includes(' // <'+p+'>\n'+src+' // </'+p+'>'));
 }
});
for(const spec of [{"id":"moto_ducati","style":"sport","color":14096672,"jacket":1382171,"helmet":14096672},{"id":"fx_emerald","look":"emerald","color":1023342},{"id":"mt_grom","hv":"grom","cls":"monster","color":1920728},{"id":"mt_plamya","hv":"plamya","cls":"monster","color":1316122}]){
 test(spec.id+' body, ground contact and rig',()=>{
  const m=spec.hv?special.hvBuild(spec,spec.color):spec.look?special.emeraldRacer(spec):special.buildBike(spec);
  const box=new THREE.Box3().setFromObject(m),u=m.userData;
  assert.ok(box.min.y>=-.001&&box.min.y<.006);
  m.traverse(o=>{if(o.isMesh)for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))});
  if(spec.hv){
   const H=u.hvd;
   assert.equal(H.hubs.length,4);assert.equal(H.axles.length,2);assert.equal(H.shocks.length,12);
   assert.equal(u.hvHalf.z,2.35);
   const rest=H.shocks[0].o.scale.y;
   special.hvPose(m,.09,.035,-.047,0,[.12,0,0,.019]);
   assert.ok(H.shocks[0].o.scale.y!==rest);
   assert.ok(Math.abs(H.hubs[0].position.y-.92)<1e-6);
   for(const s of H.shocks)assert.ok(s.o.scale.y>0&&Number.isFinite(s.o.scale.y));
   assert.ok(box.max.y>3.25&&box.max.y<3.7);
  }else{
   assert.ok(m.getObjectByName(spec.id+'Exterior'));
   if(spec.look){
    assert.equal(u.wheels.length,4);assert.equal(u.collisionHalf.z,2.1625);
    game.addBrakeLights(m);
    assert.equal(game.window.__bl.mat,m.getObjectByName('brakeStrip').material);
    game.v2Spin(m,14,.1,.2);
    assert.equal(u.wheels[0].t.rotation.y,.2);
    assert.equal(u.wheels[3].t.rotation.y,0);
   }else{
    assert.ok(u.isBike&&u.headLamp.integrated);
    assert.equal(special.bikeTailOf(m).z,.895);
    assert.ok(box.max.x<.42&&box.max.z<1.04);
   }
  }
 });
}

test('Panigale and Emerald can be equipped before the merge helper is ready',()=>{
 const saved=special.mergeStyle;
 try{
  special.mergeStyle=undefined;
  assert.ok(special.buildBike({"id":"moto_ducati","style":"sport","color":14096672,"jacket":1382171,"helmet":14096672}).getObjectByName('moto_ducatiExterior'));
  assert.ok(special.emeraldRacer({"id":"fx_emerald","look":"emerald","color":1023342}).getObjectByName('brakeStrip'));
 }finally{special.mergeStyle=saved}
});

test('Seven seasonal dashboards switch independently, show speed and leave the road clear',()=>{
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/cars/seasonal-cabins.js'),'utf8');
 assert.ok(html.includes(' // <src/cars/seasonal-cabins.js>\n'+src+' // </src/cars/seasonal-cabins.js>'));
 const keys=['ny_ginger','ny_elka','ny_deer','ny_sleigh','ny_comet','ny_bolid','emerald'];
 const env={...game,fxCk:new THREE.Group(),fxCkSets:{},fxCkWheel:null,mergeStyle:game.hvMerge,speed:0,spdK:()=>1};
 require('node:vm').runInNewContext([
  section('function ckCvs(w,h)','function ckTex('),src,
  section('function fxCkShow(look)','function updateFxCk'),html.match(/function updateFxCk\(dt,joy\).*\n/)[0]
 ].join('\n'),env);
 const variants=keys.map(k=>({id:k==='emerald'?'fx_emerald':k}));
 env.setSeasonalEyes(variants);
 assert.equal(env.fxCk.children.length,0);
 for(const [i,key] of keys.entries()){
  assert.equal(variants[i].ck,key);
  env.fxCk.userData.l=key;env.fxCkShow(key);env.fxCkShow(key);
  const g=env.fxCkSets[key],panel=g.getObjectByName(key+'Speed');
  const old=panel.material.map.version;
  env.speed+=24;env.updateFxCk(.08,.52);
  assert.ok(panel.material.map.version>old&&g.userData.wheel.rotation.z<0);
  assert.equal(env.fxCk.children.filter(o=>o.visible).length,1);
  assert.equal(env.fxCk.children.length,i+1);
  g.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(g);
  assert.ok(box.max.z>.5&&box.min.z<-.8);
  for(const dx of [-.11,0,.11]){
   const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(dx,-.045,-1).normalize());
   assert.equal(ray.intersectObject(g,true).length,0,key);
  }
 }
 env.fxCkShow('unknown');assert.equal(env.fxCk.visible,false);
});
