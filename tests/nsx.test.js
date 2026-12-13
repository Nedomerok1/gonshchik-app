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
 beginPath(){},lineTo(){},stroke(){},transform(){}
};
const game={
 THREE,document:{createElement:()=>({getContext:()=>ctx})},
 mat:(color,roughness,metalness)=>new THREE.MeshStandardMaterial({color,roughness,metalness}),
 ckTex:c=>new THREE.CanvasTexture(c),buildStyle:{},foreignCar:v=>v.id,
 window:{},glowSprite:()=>new THREE.Object3D()
};
require('node:vm').runInNewContext([
 section('const GC={};function gx','// ===== v124:'),
 section('function buildCar(sp,','car=function(color='),
 section('Object.assign(SPECS,{','const V2TG='),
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
