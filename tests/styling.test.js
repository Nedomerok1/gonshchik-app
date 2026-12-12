const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const THREE=require('../three.min.js');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
function garage(styles,palette=[],style){
 const save={gonshchikInv:JSON.stringify({palette,style}),gonshchikOwnedCars:'["brown","brown~2"]',gonshchikStyles:JSON.stringify(styles)};
 const source=html.slice(html.indexOf("const styleKey='gonshchikStyles'"),html.indexOf('function applyPlayerCar()'));
 const merge=html.slice(html.indexOf('function hvMerge(group)'),html.indexOf('/* ---------- колёса ---------- */',html.indexOf('function hvMerge(group)')));
 return vm.runInNewContext(source+merge+`
 mergeStyle=hvMerge;styleReady=true;
 ({save,fitStyle,stylePart,styleFree,styleStock,carStyles,styleCar,cleanStyle,groupedKeys,styleDrops,neonFootprint,neonGeometry,groundNeon})
 `,{save,applyPlayerCar:()=>{},window:{},THREE,localStorage:{getItem:k=>save[k],setItem:(k,v)=>save[k]=v},allVehicleVariants:[{id:'brown'}],carPaints:{},carPlates:{}});
}
test('Styling belongs to one copy and ignores invalid or obsolete values',()=>{
 const g=garage({'brown~2':{tint:2,wing:1,ride:9,neon:-1},missing:{rim:3}});
 assert.equal(JSON.stringify(g.carStyles),'{"brown~2":{"wing":1,"tint":2}}');
 assert.equal(g.groupedKeys().join(','),'brown,brown~2');
 assert.equal(g.cleanStyle({tint:0,rim:'2'}),null);
 delete g.carStyles['brown~2'];
 assert.equal(g.groupedKeys().join(','),'brown');
 assert.equal(new Set(g.styleDrops.map(x=>x.id)).size,46);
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

test('Only case colors can light the underbody, including after a v359 reload',()=>{
 const styles={sport:{neon:1,tint:2},brown:{neon:6},'brown~2':{neon:5}};
 const fresh=garage(styles);
 assert.equal(JSON.stringify(fresh.carStyles),'{"sport":{"tint":2}}');
 const earned=garage(styles,[6]);
 assert.equal(earned.carStyles.brown.neon,6);
 assert.equal(earned.carStyles.sport.neon,undefined);
 assert.equal(earned.carStyles['brown~2'],undefined);
 assert.equal(earned.cleanStyle({neon:0}),null);
 assert.equal(earned.cleanStyle({neon:4}),null);
 assert.equal(earned.cleanStyle({neon:6}).neon,6);
 assert.match(html,/make\('h3','neonTitle'/);
});
test('Light follows the wheelbase and lower panels, independent of roof and suspension',()=>{
 const g=garage({});
 function footprint(width,front,rear){
  const car=new THREE.Group();
  const panel=new THREE.Mesh(new THREE.BoxGeometry(width,.4,rear-front));
  panel.position.set(0,.5,(front+rear)/2);car.add(panel);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(5,.1,8));roof.position.y=2;car.add(roof);
  const hubs=[front,rear].flatMap(z=>[-1,1].map(d=>({position:new THREE.Vector3(d*width*.45,.3,z)})));
  const geometry=g.neonGeometry(g.neonFootprint(car,hubs));
  geometry.computeBoundingBox();
  assert.equal(geometry.attributes.normal.getY(0),1);
  return geometry.boundingBox;
 }
 const mini=footprint(1.3,-1,.8),truck=footprint(2.2,-2,3);
 assert.ok(truck.max.x>mini.max.x);
 assert.ok(mini.max.x<1.5);
 assert.ok(Math.abs(truck.getCenter(new THREE.Vector3()).z-.5)<1e-5);
 assert.equal(mini.max.y,0);
});
test('Ground glow stays level on bumps and disappears while flying',()=>{
 const g=garage({}),player=new THREE.Group(),bike=new THREE.Group(),pool=new THREE.Mesh();
 pool.name='hvGroundGlow';player.add(bike);bike.add(pool);
 player.rotation.set(.04,.3,.1);player.position.y=.05;
 bike.rotation.x=.42;bike.position.y=.3;
 g.groundNeon(player,bike);
 assert.ok(Math.abs(pool.getWorldPosition(new THREE.Vector3()).y-.018)<1e-6);
 const up=new THREE.Vector3(0,1,0).applyQuaternion(pool.getWorldQuaternion(new THREE.Quaternion()));
 assert.ok(Math.abs(up.y-1)<1e-6);
 player.position.y=6;g.groundNeon(player,bike);assert.equal(pool.material.opacity,0);
});
test('One drop fits one car, swaps and removal return the same copies',()=>{
 const g=garage({},[],{wing_2:1,wing_1:1});
 const gt=g.stylePart('wing',2),low=g.stylePart('wing',1);
 assert.equal(g.fitStyle('brown',g.stylePart('tire',1)),false);
 assert.equal(g.fitStyle('brown',gt),true);
 assert.equal(g.fitStyle('brown~2',gt),false);
 assert.equal(g.fitStyle('brown',low),true);
 assert.equal(g.styleFree(gt),1);
 assert.equal(g.fitStyle('brown~2',gt),true);
 assert.equal(g.fitStyle('brown',low,true),true);
 assert.equal(g.fitStyle('brown~2',null,true),true);
 assert.equal(g.styleFree(gt),1);
 assert.equal(g.styleFree(low),1);
 assert.equal(g.save.gonshchikStyles,'{}');
});
test('Migration saves installed parts before removal and never reissues them',()=>{
 const g=garage({sport:{wing:2}},[6]);
 assert.equal(g.fitStyle('sport',g.stylePart('wing',2),true),true);
 assert.deepEqual(JSON.parse(g.save.gonshchikInv).style,{wing_2:1,neon_6:1});
 const empty=garage({sport:{wing:2,neon:6}},[6],{});
 assert.equal(empty.carStyles.sport,undefined);
 assert.equal(Object.keys(empty.styleStock).length,0);
});
test('Preview changes only the showroom model and keeps unowned parts locked',()=>{
 const g=garage({sport:{ride:3}},[],{ride_3:1});
 function model(){
  const root=new THREE.Group(),cab=new THREE.Mesh(new THREE.BoxGeometry(1,1,2),
   new THREE.MeshStandardMaterial({transparent:true,color:0x99ccff,opacity:.25}));
  cab.position.y=1;root.add(cab);return root;
 }
 const preview=model(),live=model();
 g.styleCar(preview,'sport',{ride:1,tint:3});
 g.styleCar(live,'sport');
 assert.equal(preview.children[0].position.y,.925);
 assert.equal(preview.children[0].material.opacity,.96);
 assert.equal(live.children[0].position.y,1.085);
 assert.equal(live.children[0].material.opacity,.25);
 assert.equal(g.fitStyle('sport',g.stylePart('tint',3)),false);
 assert.equal(g.save.gonshchikStyles,'{"sport":{"ride":3}}');
});
test('New rims face outward even on mirrored factory wheel pivots',()=>{
 const g=garage({},[],{}),car=new THREE.Group(),t=new THREE.Group(),s=new THREE.Group();
 car.add(t);t.add(s);s.scale.x=-1;t.position.set(-.9,.32,1.2);
 s.add(new THREE.Mesh(new THREE.BoxGeometry(.25,.64,.64)));
 car.userData.wheels=[{s,t,r:.32}];
 g.styleCar(car,'sport',{rim:4,tire:1,brake:2});
 assert.equal(s.scale.x,1);
 assert.equal(s.children.length,2);
 assert.ok(s.children[1].position.x<0);
 assert.equal(t.children.length,2);
});

test('Paint and plates respect copies, cancellation and failed writes',async()=>{
 const helpers=html.slice(html.indexOf('function ownCnt('),html.indexOf('var PLATES,carPlates'));
 const fn=html.slice(html.indexOf('async function fitFinish('),html.indexOf('function savePaints()'));
 const ctx={carKeys:['brown','brown~2'],equippedUnit:'sport',lang:'ru',
  ownedPaints:['red','blue'],ownedPlates:['a','a'],carPlates:{},carPaints:{},
  window:{},confirmFinish:async()=>true,localStorage:{setItem(){}}};
 const fit=vm.runInNewContext(helpers+fn+';fitFinish',ctx);
 assert.equal(await fit('brown','paint','red'),true);
 assert.equal(await fit('brown~2','paint','red'),false);
 assert.equal(await fit('brown','plate','a'),true);
 assert.equal(await fit('brown~2','plate','a'),true);
 ctx.confirmFinish=async()=>false;
 assert.equal(await fit('brown','paint','blue'),null);
 assert.equal(await fit('brown','plate','a',true),null);
 assert.deepEqual(ctx.ownedPaints,['red','blue']);
 ctx.confirmFinish=async()=>true;
 assert.equal(await fit('brown','paint','blue'),true);
 assert.deepEqual(ctx.ownedPaints,['blue']);
 assert.equal(await fit('brown','plate','a',true),true);
 assert.deepEqual(ctx.carPlates,{'brown~2':'a'});
 assert.deepEqual(ctx.ownedPlates,['a']);
 ctx.localStorage.setItem=()=>{throw Error('quota')};
 assert.equal(await fit('brown','paint','blue',true),false);
 assert.equal(ctx.carPaints.brown,'blue');
 assert.deepEqual(ctx.ownedPaints,['blue']);
});

test('Plate preview clears both bumpers without adding factory plates or changing saves',()=>{
 const probe=html.slice(html.indexOf('function panelProbe('),html.indexOf('function styleCar('));
 const mount=html.slice(html.indexOf('function attachPlate('),html.indexOf("$('openPlateCase').onclick"));
 const wrap=html.match(/^const __apPaint=.*$/m)[0];
 const carPlates={},plate={id:'test'};
 const attach=vm.runInNewContext(probe+mount+wrap+';attachPlate',{
  THREE,carPlates,PLATES:[plate],document:{createElement:()=>({width:256,height:56})},
  drawPlate(){},isBikeModel:()=>false,modelOf:id=>id,applyPaint(){}
 });
 const car=new THREE.Group();
 const body=new THREE.Mesh(new THREE.BoxGeometry(1.8,.6,4),new THREE.MeshStandardMaterial());
 body.position.y=.5;car.add(body);
 car.userData.plateAt={fy:.48,ry:.54,fz:-1.95,rz:1.96};
 attach(car,'sport');
 assert.equal(car.children.length,1);
 attach(car,'sport',undefined,plate);
 assert.equal(car.children.length,3);
 assert.ok(car.children[1].position.z < -2);
 assert.ok(car.children[2].position.z > 2);
 assert.deepEqual(carPlates,{});
});
