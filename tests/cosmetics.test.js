const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync(require('node:path').join(__dirname,'..',name),'utf8');
const html=read('index.html'),catalog=read('catalog-v344.html');
const between=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const data=vm.runInNewContext('const '+between("PLATES=[{id:'pl_a'",'function seriesPlate(')
 +between('const PAINTS=[','const PAINT_BOOST=')
 +between('const nyVariants=[','const allVehicleVariants=')
 +between('function vehicleOdds(','function carGate(')
 +between('const NP=[','// картинка приза-подарков')
 +'({PLATES,PAINTS,plateDeck,paintDeck,seriesTiers,seriesSlots,winterPool,namedPlate,adventSchedule,adventDay,adventState})');
const {seriesTiers,seriesSlots,winterPool,namedPlate,adventSchedule,adventDay,adventState}=data;
const sum=(a,key)=>a.reduce((s,p)=>s+Math.round(p[key]*100),0);
for(const [items,deck] of [[data.PLATES,data.plateDeck],[data.PAINTS,data.paintDeck]]){
 test(items[0].id+' unique series and daily rotation',()=>{
  for(const q of seriesTiers)assert.ok(items.filter(p=>p.q===q&&p.tier!=null).length>=108);
  for(const field of [p=>p.id,p=>p.t||p.n])assert.equal(new Set(items.map(field)).size,items.length);
  const seen=new Set();
  let yesterday=new Set();
  for(let day=20000;day<20365;day++){
   const pool=deck(day);
   assert.equal(pool.length,50);
   assert.equal(new Set(pool.map(p=>p.id)).size,50);
   assert.equal(sum(pool,'c'),10000);
   for(const p of pool){
    assert.ok(!p.fx&&!yesterday.has(p.id)&&p.q!=='limited');
    seen.add(p.id);
   }
   yesterday=new Set(pool.map(p=>p.id));
   seriesTiers.forEach((q,i)=>{
    const group=pool.filter(p=>p.q===q);
    assert.equal(group.length,seriesSlots[i]);
    assert.equal(sum(group,'c'),[4200,2640,1710,960,400,0,90][i]);
    if(items===data.PLATES&&['legend','mythic'].includes(q)){
     const names=group.filter(namedPlate);
     assert.equal(names.length,1);
     assert.ok(group.filter(p=>!namedPlate(p)).every(p=>p.c>names[0].c));
    }
   });
  }
  assert.equal(seen.size,items.filter(p=>!p.fx&&p.q!=='limited').length);
 });
}
test('2027 matches every v348 roll interval in tenths of a percent',()=>{
 const expected=[
  [3,146],[5,200],[10,90],[20,25],[40,5],['gift_2',50],['gift_7',24],['gift_15',6],
  ['pn_ny_candy',80],['pn_ny_snow',70],['pn_ny_garland',60],['pn_ny_polar',40],['pn_ny_gold',30],
  ['pl_ny_ded',40],['pl_ny_sneg',40],['pl_ny_2027',20],
  ['ny1',10],['ny2',10],['ny5',10],['ny3',10],['ny4',10],
  ['ny_ginger',8],['ny_elka',5],['ny_deer',4],['ny_sleigh',2],['ny_comet',4],['ny_bolid',1]
 ];
 const pool=winterPool();
 assert.deepEqual(Array.from(pool,e=>[e.id,e.w*10]),expected);
 const context=vm.createContext({});
 const pick=vm.runInContext(between('function pickBy(arr,key)','async function openCases(')+';pickBy',context);
 vm.runInContext('Math.random=()=>roll',context);
 let slot=0;
 for(const [id,count] of expected){
  for(let i=0;i<count;i++){
   context.roll=(slot++ + .5)/1000;
   assert.equal(pick(pool,'w').id,id);
  }
 }
 assert.equal(slot,1000);
});
test('2027 restores the original 8 cosmetics, excluding all 216 calendar prizes',()=>{
 const pool=winterPool();
 assert.equal(new Set(pool.map(e=>e.id)).size,27);
 assert.equal(sum(pool,'w'),10000);
 assert.equal(sum(pool.filter(e=>e.k==='car'),'w'),240);
 const winter=pool.filter(e=>['paint','plate'].includes(e.k));
 assert.equal(winter.length,8);
 assert.equal(sum(winter,'w'),3800);
 assert.ok(winter.every(e=>e.id.includes('_ny_')&&e.it.q==='limited'));
});
test('35 local dates, 108 unique plates and 108 unique paints',()=>{
 const {adventSchedule,adventDay,adventState}=data;
 assert.equal(adventSchedule.length,35);
 for(let i=-1;i<=35;i++){
  assert.equal(adventDay(new Date(2026,11,12+i,0)),i);
  assert.equal(adventDay(new Date(2026,11,12+i,23,59,59)),i);
 }
 assert.equal(adventDay(new Date(2027,0,15)),34);
 for(const [i,bundle] of adventSchedule.entries()){
  const n=[0,20,34].includes(i)?4:3;
  assert.equal(bundle.filter(it=>it.t).length,n);
  assert.equal(bundle.filter(it=>it.n).length,n);
 }
 const ids=adventSchedule.flat().map(it=>it.id);
 assert.equal(new Set(ids).size,216);
 assert.deepEqual(new Set(ids),new Set([...data.PLATES,...data.PAINTS].filter(p=>p.q==='limited'&&!p.fx).map(p=>p.id)));
});
test('v344 catalog uses the released series and drawings',()=>{
 if(JSON.parse(read('version.json')).build!==346)return;
 for(const [a,b] of [["PLATES=[{id:'pl_a'",'try{ownedPlates='],['function drawPlate(cv,pl)','function bikeTailOf'],['const PAINTS=[','let ownedPaints='],['function drawSwatch(cv,p)','const pName='],['const NP=[','// шансы, %']]){
  const part=between(a,b);
  assert.ok(part.length&&catalog.includes(part));
 }
});
test('only today is claimable, including on return from an inactive tab',()=>{
 for(let today=-1;today<=35;today++){
  for(let i=0;i<35;i++){
   assert.equal(adventState(i,today,false),i<today?'missed':i>today?'locked':'available');
   assert.equal(adventState(i,today,true),i>today?'locked':'claimed');
  }
 }
 assert.equal(adventState(-1,-1,false),'locked');
 assert.equal(adventState(35,35,false),'locked');
});

test('paint frame keeps equal scale across panels and follows the car',()=>{
 const THREE=require('../three.min.js');
 const frame=vm.runInNewContext(between('function seriesFrame(', '// Preserve the original procedural')+'seriesFrame',{THREE});
 for(const [w,h,l] of [[2,1,4],[2,2.5,6],[1,.8,2]]){
  const root=new THREE.Group();
  root.rotation.y=.8;root.scale.setScalar(2);
  const panel=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),new THREE.MeshStandardMaterial());
  panel.position.set(1,2,3);root.add(panel);root.updateMatrixWorld(true);
  const m=frame(root,root.matrixWorld.clone().invert(),0xffffff).multiply(panel.matrixWorld);
  assert.ok(new THREE.Vector3().applyMatrix4(m).length()<1e-6);
  for(const axis of ['x','y','z']){
   const v=new THREE.Vector3();v[axis]=l;
   assert.ok(Math.abs(v.applyMatrix4(m).length()-1)<1e-6);
  }
 }
});

test('mixed body groups preserve glass, trim shade and the shared originals',()=>{
 const THREE=require('../three.min.js');
 const paint=vm.runInNewContext(between('function seriesFrame(','// Preserve the original procedural')+
  between('function applyPaint(','const __apPaint')+'applyPaint',
  {THREE,allVehicleVariants:[],premium:()=>false});
 const root=new THREE.Group(),body=new THREE.MeshStandardMaterial({color:0x16c7df});
 const glass=body.clone(),trim=new THREE.MeshStandardMaterial();
 glass.transparent=true;trim.userData.bodyShade=.5;
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(),[body,glass,trim]);
 root.add(mesh);
 paint(root,'sport',{mode:0,a:0xff0000,r:.3,m:.5});
 assert.equal(mesh.material[0].color.getHex(),0xff0000);
 assert.equal(mesh.material[1],glass);
 assert.equal(mesh.material[2].color.r,.5);
 assert.equal(body.color.getHex(),0x16c7df);
});
