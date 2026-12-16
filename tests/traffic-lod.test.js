const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const THREE=require('../three.min.js'),fs=require('node:fs');
const code=fs.readFileSync('src/cars/traffic-lod.js','utf8');
const install=vm.runInNewContext(code+';installTrafficLOD',{THREE});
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

test('only distant traffic switches mesh, using the same geometry for each copy',()=>{
 const a=high(),b=high(),mesh=a.children[0];
 a.userData.hitLength=4;a.position.set(3,0,-80);a.rotation.y=Math.PI;a.scale.setScalar(.94);
 a.updateMatrixWorld(true);const before=mesh.matrixWorld.clone();
 install(a,'road');install(a,'road');install(b,'road');
 const cam=new THREE.PerspectiveCamera(),lod=a.children[0];
 const lamp=new THREE.Group();a.add(lamp);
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
