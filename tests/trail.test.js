const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('index.html','utf8');
const slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const {arTrail,arGuide}=vm.runInNewContext(slice('const AR={X:300','const AR_CLS=')+
 slice('const arFwd=', ';')+';'+slice('const arTrail=', 'function arVista(')+';({arTrail,arGuide})');
test('Moon trail at a steady 8 m/s takes 3–5 minutes and keeps the next stop on detours',()=>{
 let x=-24,z=-42,d=0;
 for(const [i,[nx,nz]] of arTrail.entries()){
  assert.ok(Math.abs(nx)<66&&Math.abs(nz)<46);
  assert.equal(arGuide({x:0,z:45,yaw:0,y:0},i).index,i);
  d+=Math.hypot(nx-x,nz-z);x=nx;z=nz;
  const p=arGuide({x,z,yaw:0,y:4.5},i);
  if(i===arTrail.length-1)assert.equal(p,null);else assert.equal(p.index,i+1);
 }
 assert.ok(d/8>=180&&d/8<=300,String(d));
});
test('The bridge overlook requires the deck, and the arrow rotates relative to the truck',()=>{
 const last=arTrail.length-1;
 for(const c of [{y:0},{y:5,air:true}])assert.equal(arGuide({x:-56,z:0,yaw:0,...c},last).index,last);
 assert.equal(arGuide({x:0,z:-38,yaw:0},0).angle,Math.PI/2);
 assert.ok(Math.abs(arGuide({x:0,z:-38,yaw:-Math.PI/2},0).angle)<1e-6);
});
