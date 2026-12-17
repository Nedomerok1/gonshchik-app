const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const THREE=require('../three.min.js'),source=require('node:fs').readFileSync('index.html','utf8');
const player=new THREE.Group();
const {tireContacts,tireInk,createTireMarks}=vm.runInNewContext(source.slice(source.indexOf('function tireInk('),source.indexOf('const tireMarks=createTireMarks'))+';({tireContacts,tireInk,createTireMarks})',{THREE,player,isBikeModel:m=>m.userData.isBike});
const wheel={x:.7,z:1.5,w:.12};

test('settled tyres, low speed, braking and loss of grip',()=>{
 assert.equal(tireInk(17,true,2,1),0);
 assert.equal(tireInk(140,false,.15,0),0);
 assert.ok(tireInk(90,true,0,0)>.4);
 assert.ok(tireInk(90,false,1,0)>0);
 assert.ok(tireInk(80,false,.7,1)>tireInk(80,false,.7,0));
});

test('only rear tyre centres in player coordinates, including nested hubs',()=>{
 const body=new THREE.Group(),group=new THREE.Group();
 player.position.set(2,3,5);player.rotation.y=.54;player.add(body);body.add(group);group.scale.setScalar(.8);
 body.userData.wheels=[-1,1].flatMap(x=>[-1,1].map(z=>{
  const t=new THREE.Group();group.add(t);t.position.set(x,.35,z*2);
  return {t,s:t,r:.3,f:z<0}
 }));
 const pts=tireContacts(body);
 assert.equal(pts.length,2);assert.ok(pts.every(p=>Math.abs(Math.abs(p.x)-.8)<1e-5&&Math.abs(p.z-1.6)<1e-5));
 player.remove(body);
});

test('road scroll carries old ink with the asphalt and fades it without adding more',()=>{
 const world=new THREE.Scene(),t=createTireMarks(8,4),g=t.mesh.geometry;
 t.begin(world,[wheel],-.01);
 t.step(.02,0,5,0,1,.6);assert.equal(t.mesh.visible,false);
 t.step(.02,0,5,0,1,.6);assert.ok(t.mesh.visible);assert.equal(g.drawRange.count,6);
 assert.equal(g.attributes.position.getZ(0),7.5);assert.equal(g.attributes.position.getZ(2),6.5);
 t.step(2,0,5,0,3,0);assert.equal(g.attributes.position.getZ(0),10.5);
 assert.ok(g.attributes.color.getW(0)>0&&g.attributes.color.getW(0)<.59);
 t.step(2,0,5,0,0,0);assert.equal(t.mesh.visible,false);
 t.step(.1,0,5,0,1,.5);t.step(.1,0,5,0,1,.5);assert.equal(g.drawRange.count,6);
 t.clear();assert.equal(world.children.length,0);assert.equal(g.drawRange.count,0)
});

test('taxi turn, teleport, restart and fixed capacity for 10000 samples',()=>{
 const t=createTireMarks(),g=t.mesh.geometry,w=new THREE.Scene();
 t.begin(w,[wheel,{...wheel,x:-.7}],.055);
 t.step(.01,0,0,0,0,.55);t.step(.01,20,0,0,0,.55);assert.equal(t.mesh.visible,false);
 const mem=g.attributes.position.array;
 for(let i=0;i<10000;i++)t.step(.01,20-i*.15,0,.6,0,.58);
 assert.equal(g.drawRange.count,256*6);assert.equal(w.children.length,1);assert.equal(mem,g.attributes.position.array);
 assert.ok(mem.every(Number.isFinite));
 t.begin(new THREE.Scene(),[wheel],0);assert.equal(w.children.length,0);assert.equal(t.mesh.visible,false);
});

test('sloped tracks follow both edges, discontinuities and missing surfaces leave a gap',()=>{
 const t=createTireMarks(),g=t.mesh.geometry;
 let h=0;
 t.begin(new THREE.Scene(),[wheel],(x,z)=>h+.15*x+.25*z);
 const step=z=>t.step(.03,0,z,0,0,.6);
 step(0);step(.3);
 assert.equal(g.drawRange.count,6);
 const a=g.attributes.position;
 for(let i=0;i<4;i++)assert.ok(Math.abs(a.getY(i)-.15*a.getX(i)-.25*a.getZ(i))<1e-6);
 h=4.5;step(.6);assert.equal(g.drawRange.count,6);
 step(.9);assert.equal(g.drawRange.count,12);
 h=NaN;step(1.2);h=4.5;step(1.5);assert.equal(g.drawRange.count,12);
 step(1.8);assert.equal(g.drawRange.count,18);
 assert.ok(a.array.every(Number.isFinite))
});
