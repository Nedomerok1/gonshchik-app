const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
function game(){
 const parts=html.slice(html.indexOf('const carDirt=(()=>{'),html.indexOf('window.__dirt=carDirt;'));
 const store=new Map();
 const ctx={window:{},equippedUnit:'niva~2',performance:{now:()=>8300},THREE:require('../three.min.js'),console,
  modelOf:id=>id.split('~')[0],scene:new (require('../three.min.js').Scene)(),
  localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}};
 const dirt=vm.runInNewContext(parts+';carDirt',ctx);
 const T=ctx.THREE, shared=new T.MeshStandardMaterial();
 function vehicle(){
  const m=new T.Group();
  m.add(new T.Mesh(new T.BoxGeometry(2,1,4),shared));return m
 }
 return {dirt,vehicle,ctx,store,shared}
}
test('special trip follows its own car, preserves the copy key and previous dirt after washing another copy',()=>{
 const {dirt,vehicle,ctx,store,shared}=game(),root=vehicle();
 dirt.set('niva~2',.12);dirt.set('niva',.42);
 const feed=dirt.special(root,'niva');
 assert.equal(root.userData.__dirt.state.u.value,.12);
 assert.notEqual(root.children[0].material,shared);assert.ok(!shared.userData.__dirtState);
 ctx.equippedUnit='niva';
 feed(0,0,.02,'soil',true);root.position.y=9;
 for(let i=1;i<=100;i++)feed(i,0,.02,'soil',true);
 assert.equal(root.userData.__dirt.state.base.value,8.5);
 assert.equal(dirt.get('niva'),.42);dirt.clean('niva');
 assert.deepEqual(JSON.parse(store.get('gonshchikDirt')),{'niva~2':.165});
 dirt.clean('niva~2');assert.equal(root.userData.__dirt.state.u.value,0)
});
test('ice, sand and wood accumulate only actual movement, excluding a respawn, pause and spectator',()=>{
 const {dirt,vehicle}=game();
 const feed=dirt.special(vehicle(),'niva');
 for(const [x,s,active] of [[0,'ice',true],[1,'ice',true],[1,'ice',true],[2,'sand',true],[3,'boards',true],[4,null,true],
 [200,'soil',true],[201,'soil',false],[202,'soil',true],[203,null,false]])feed(x,0,.02,s,active);
 assert.ok(Math.abs(dirt.get('niva~2')-.00018)<1e-9)
});
test('rental truck and server fallback never write to the equipped car',()=>{
 const {dirt,vehicle,store}=game();
 for(const [id,rental] of [['niva',true],['sport',false]]){
  const m=vehicle(),feed=dirt.special(m,id,rental);
  feed(1,0,.02,'soil',true);feed(2,0,.02,'soil',true);
  assert.ok(m.userData.__dirt.state.u.value>0);
 }
 dirt.save();assert.equal(store.size,0);assert.equal(dirt.get('niva~2'),0)
});
