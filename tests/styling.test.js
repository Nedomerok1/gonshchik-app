const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const THREE=require('../three.min.js');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
function garage(styles){
 const save={gonshchikOwnedCars:'["brown","brown~2"]',gonshchikStyles:JSON.stringify(styles)};
 const source=html.slice(html.indexOf("const styleKey='gonshchikStyles'"),html.indexOf('function applyPlayerCar()'));
 const merge=html.slice(html.indexOf('function hvMerge(group)'),html.indexOf('/* ---------- колёса ---------- */',html.indexOf('function hvMerge(group)')));
 return vm.runInNewContext(source+merge+`
 mergeStyle=hvMerge;styleReady=true;
 ({carStyles,styleCar,cleanStyle,groupedKeys,styleDrops})
 `,{window:{},THREE,localStorage:{getItem:k=>save[k]},allVehicleVariants:[{id:'brown'}],carPaints:{},carPlates:{}});
}
test('Styling belongs to one copy and ignores invalid or obsolete values',()=>{
 const g=garage({'brown~2':{tint:2,wing:1,ride:9,neon:-1},missing:{rim:3}});
 assert.equal(JSON.stringify(g.carStyles),'{"brown~2":{"wing":1,"tint":2}}');
 assert.equal(g.groupedKeys().join(','),'brown,brown~2');
 assert.equal(g.cleanStyle({tint:0,rim:'2'}),null);
 delete g.carStyles['brown~2'];
 assert.equal(g.groupedKeys().join(','),'brown');
 assert.equal(g.styleDrops.length,6);
});
test('Suspension moves the body, wheels stay grounded and shared glass stays intact',()=>{
 const g=garage({sport:{ride:2,tint:3,rim:3,size:2,brake:1,kit:1,flare:2,wing:2}});
 const car=new THREE.Group(),glass=new THREE.MeshStandardMaterial({transparent:true,opacity:.25,color:0x99ccff});
 const cab=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,1.8),glass);
 cab.position.y=1;car.add(cab);
 car.userData.wheels=[];
 for(const x of [-.8,.8])for(const z of [-1.2,1.2]){
  const t=new THREE.Group(),s=new THREE.Group();
  t.position.set(x,.35,z);car.add(t);t.add(s);
  s.add(new THREE.Mesh(new THREE.BoxGeometry(.24,.7,.7)));
  car.userData.wheels.push({t,s,r:.35});
 }
 g.styleCar(car,'sport');
 assert.equal(cab.position.y,.965);
 assert.equal(glass.opacity,.25);assert.equal(cab.material.opacity,.96);
 for(const {s,t} of car.userData.wheels){
  assert.equal(t.position.y,.35);
  assert.equal(s.children.length,2);
  assert.equal(t.children.length,2);
 }
 assert.ok(Number.isFinite(new THREE.Box3().setFromObject(car).max.y));
});
