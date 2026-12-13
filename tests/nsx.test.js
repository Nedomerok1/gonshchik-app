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
 beginPath(){},lineTo(){},stroke(){},transform(){},fillText(){}
};
const game={
 THREE,document:{createElement:()=>({getContext:()=>ctx})},
 mat:(color,roughness,metalness)=>new THREE.MeshStandardMaterial({color,roughness,metalness}),
 ckTex:c=>new THREE.CanvasTexture(c),buildStyle:{},foreignCar:v=>v.id,
 carPlates:{},modelOf:id=>id.split("~")[0],drawPlate:cv=>{cv.width=256;cv.height=56},
 window:{},glowSprite:()=>new THREE.Object3D()
};
require('node:vm').runInNewContext([
 section('const GC={};function gx','// ===== v124:'),
 section('function buildCar(sp,','car=function(color='),
 section('Object.assign(SPECS,{','const V2TG='),
 // The final spec table overrides the earlier dimensions used by the generic cabin.
 section('Object.assign(SPECS,{\n golf:', 'Object.assign(FSPEC,{golf:'),
 section('function panelProbe(g,hubs)','function styleCar(g,'),
 section('function isBikeModel(g)',"$('openPlateCase').onclick="),
 section('function roadCamera(cam,','// ===== Деревня:'),
 section('function hvMerge(group)','/* ---------- колёса ---------- */'),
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
 assert.equal(game.foreignCar({id:'rx7'}),'rx7');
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
