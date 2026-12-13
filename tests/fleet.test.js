const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm'), THREE=require('../three.min.js');
const html=fs.readFileSync('index.html','utf8');
const section=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));

test('Chase camera keeps rear overhangs inside the frame on city start',()=>{
 const roadCamera=vm.runInNewContext(section('function roadCamera(cam,','// ===== Деревня:')+'\nroadCamera',{THREE});
 const run=section('roadCamera(camera,player.position.x',';');
 const position=vm.runInNewContext('(activeSpec,camera)=>'+run,{roadCamera,player:{position:{x:0}},dt:.016,starterSpec:{}});
 for(const [id,z] of Object.entries({porsche911:2.35,mclaren:2.22,rc_hotrod:2.05})){
  for(const aspect of [390/844,844/390,16/9]){
   const camera=new THREE.PerspectiveCamera(62,aspect,.1,300);
   position({id},camera);camera.updateMatrixWorld();
   const rear=new THREE.Vector3(1.1,0,5+z).project(camera);
   assert.ok(rear.y>-.99&&rear.x<1,id+' '+JSON.stringify(rear));
  }
 }
});

test('Brake lights use separate lenses and independent materials for duplicate cars',()=>{
 const window={};
 const brakes=vm.runInNewContext(section('function addBrakeLights(pm)','function addTrafficLights(c)')+'\naddBrakeLights',
  {window,THREE,glowSprite:()=>new THREE.Group()});
 const make=()=>{
  const car=new THREE.Group();
  car.userData.tailLamp={faces:[[-.4,.6,2,.06,.06],[.4,.6,2,.06,.06]],haloSize:.35};
  brakes(car);
  assert.equal(car.children.filter(m=>m.name==='brakeLens').length,2);
  assert.equal(window.__bl.halos.length,2);
  assert.ok(window.__bl.halos.every(m=>m.parent===car&&!m.visible));
  return window.__bl.mat;
 };
 const a=make(),b=make();a.color.setHex(0xff2a1a);
 assert.notEqual(a.color.getHex(),b.color.getHex());
});
