const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const THREE=require('../three.min.js'),fs=require('node:fs');
const code=fs.readFileSync('src/cars/traffic-lod.js','utf8');
const install=vm.runInNewContext(code+';installTrafficLOD',{THREE,performance,setTimeout});
const high=()=>{const root=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(2,1.6,4,36,36,36),new THREE.MeshStandardMaterial({color:0xc14630}));mesh.position.y=.8;root.add(mesh);return root};

test('self-contained build uses the checked traffic source',()=>{
 const html=fs.readFileSync('index.html','utf8');
 assert.ok(html.includes(' // <src/cars/traffic-lod.js>\n'+code+' // </src/cars/traffic-lod.js>'))
});

test('sparse traffic and hand-made levels are kept intact',()=>{
 const root=new THREE.Group(),lod=new THREE.LOD();
 root.add(new THREE.Mesh(new THREE.BoxGeometry()));install(root,'plain');
 assert.equal(root.children.length,1);assert.equal(root.children[0].isMesh,true);
 const car=high();car.add(lod);install(car,'custom');
 assert.equal(car.children[1],lod);assert.equal(car.children.length,2)
});

test('only distant traffic switches mesh, using the same geometry for each copy',async()=>{
 const a=high(),b=high(),mesh=a.children[0];
 a.userData.hitLength=4;a.position.set(3,0,-80);a.rotation.y=Math.PI;a.scale.setScalar(.94);
 a.updateMatrixWorld(true);const before=mesh.matrixWorld.clone();
 const first=install(a,'road'),repeat=install(a,'road'),second=install(b,'road');
 assert.equal(a.children[0],mesh);
 const cam=new THREE.PerspectiveCamera();
 const lamp=new THREE.Group();a.add(lamp);
 await Promise.all([first,repeat,second]);
 const lod=a.getObjectByName('trafficDetail');
 const far=a.getObjectByName('trafficFar');
 assert.equal(far.geometry,b.getObjectByName('trafficFar').geometry);
 assert.ok(far.geometry.attributes.position.count<mesh.geometry.index.count/2);
 assert.ok(far.geometry.attributes.position.array.every(Number.isFinite));
 a.updateMatrixWorld(true);lod.update(cam);
 assert.equal(lod.levels[0].object.visible,false);assert.equal(far.visible,true);
 assert.ok(before.equals(mesh.matrixWorld));assert.equal(a.userData.hitLength,4);
 assert.ok(lamp.parent===a&&lamp.visible);
 cam.position.z=-55;cam.updateMatrixWorld(true);lod.update(cam);
 assert.equal(far.visible,false);assert.ok(lod.levels[0].object.visible);
 assert.ok(mesh.parent===lod.levels[0].object)
});

test('a whole fleet shares one idle callback, moving wheels do not change the captured pose',async()=>{
 const tasks=[],later=vm.runInNewContext(code+';installTrafficLOD',{THREE,performance,requestIdleCallback:cb=>tasks.push(cb)});
 const a=high(),b=high(),c=high(),d=high(),lamp=new THREE.Group(),wheel=a.children[0];
 const before=wheel.position.clone(),old=d.children[0];
 const ready=[later(a,'a'),later(b,'b'),later(c,'a'),later(d,'d')];
 a.add(lamp);wheel.position.y+=8;wheel.rotation.x=1;
 d.remove(old);d.add(new THREE.Group());
 assert.equal(tasks.length,1);
 tasks.shift()({didTimeout:false,timeRemaining:()=>0});
 assert.equal(a.getObjectByName('trafficFar'),undefined);
 while(tasks.length){assert.equal(tasks.length,1);tasks.shift()({didTimeout:true,timeRemaining:()=>0})}
 await Promise.all(ready);
 const mesh=a.getObjectByName('trafficFar');
 assert.ok(mesh.geometry.boundingSphere.center.distanceTo(before)<.05);
 assert.equal(c.getObjectByName('trafficFar').geometry,mesh.geometry);
 assert.ok(b.getObjectByName('trafficFar'));
 assert.equal(d.getObjectByName('trafficFar'),undefined);
 assert.equal(lamp.parent,a);
 assert.equal(wheel.rotation.x,1);
 assert.equal(wheel.parent.name,'trafficNear')
});

test('a broken mesh cannot stall the next queued car',async()=>{
 const warnings=[],start=vm.runInNewContext(code+';installTrafficLOD',{THREE,performance,setTimeout,console:{warn:(...args)=>warnings.push(args)}});
 const bad=high(),good=high();
 bad.children[0].geometry.attributes.position.getX=()=>{throw Error('bad mesh')};
 await Promise.all([start(bad,'invalid'),start(good,'working')]);
 assert.equal(warnings.length,1);
 assert.equal(bad.children[0].isMesh,true);
 assert.ok(good.getObjectByName('trafficFar'))
});
