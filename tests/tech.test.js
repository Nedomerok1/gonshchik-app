const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
function part(a,b){
 const i=html.indexOf(a),j=html.indexOf(b,i);
 assert(i>=0&&j>i);
 return html.slice(i,j);
}
function garage(save={}){
 return vm.runInNewContext(part('function modelOf(key)','function garageKeys(raw)')+
 part('function brakeMul()','window.__upg=')+
 `let equippedCar='volga',equippedUnit='volga',coins=4000000;
 const carKeys=['volga','volga~2','it_svj'];
 acquisition.set('volga',1500*100/12.3);
 acquisition.set('it_svj',26000*100/1.4);
 ({techPart,buyTech,techSpeed,driveLimit,brakeMul,handMul,techLevel,vehicleValue,acquisition,balance:()=>coins})`,
 {allVehicleVariants:[{id:'volga'},{id:'it_svj'}],questAdd(){},updateCoins(){},
 localStorage:{getItem:k=>save[k],setItem:(k,v)=>save[k]=v}});
}
test('Parts are sequential, model and copy specific, and persist independently',()=>{
 const save={gonshchikOwnedCars:'["volga","volga~2","it_svj"]'};
 const g=garage(save),v={maxSpeed:170};
 for(const kind of ['engine','brakes','suspension']){
  assert.equal(g.buyTech('volga',g.techPart('volga',kind,3)),false);
  for(let n=1;n<=3;n++){
   const p=g.techPart('volga',kind,n),before=g.balance();
   assert.equal(g.buyTech('it_svj',p),false);
   assert.equal(g.buyTech('volga~2',p),false);
   assert.equal(g.buyTech('volga',p),true);
   assert.equal(g.buyTech('volga',p),false);
   assert.equal(g.balance(),before-p.price);
   if(kind==='engine')assert.equal(g.driveLimit(v)===170,n===3);
  }
  assert.equal(g.techPart('volga',kind,4),null);
  assert.equal(garage(save).techLevel('volga',kind),3);
  assert.equal(g.techLevel('volga~2',kind),0);
 }
 assert.equal(g.brakeMul(),1);assert.equal(g.handMul(),1);
 assert.equal(g.techSpeed('volga~2',v),129);
});
test('Price follows expected acquisition cost and respects the hard cap',()=>{
 const g=garage(),price=id=>g.techPart(id,'engine',3).price;
 assert(price('volga')<price('it_svj'));
 assert.equal(price('volga'),Math.round(1.5*g.vehicleValue('volga')));
 g.acquisition.set('it_svj',1e8);
 assert.equal(price('it_svj'),500000);
});
test('All 46 parts grant coins and their individual chances total exactly 100%',()=>{
 const drops=vm.runInNewContext(part('const styleColors=','const stylePart=')+'styleDrops');
 const weights={common:400,green:250,rare:150,epic:75,legend:25};
 assert.equal(drops.length,46);
 assert.equal(drops.reduce((a,x)=>a+x.weight,0),10000);
 for(const it of drops){assert.equal(it.weight,weights[it.q]);assert(it.bonus>0)}
});
test('Smallest plate earns one coin over 2000 single-coin pickups',()=>{
 const pay=vm.runInNewContext(part('let bonusRemainder=','function dm(n)')+'tunedCoins');
 let total=0;
 for(let i=0;i<2000;i++)total+=pay(1,1.0005);
 assert.equal(total,2001);
});
test('Full set requires all compatible slots and final levels, paint and plate stay reduced',()=>{
 const state=vm.runInNewContext(part('const styleColors=','const styleUsed=')+
  part('function tuningReward(id)','function coinBoost()')+
  `const carStyles={volga:{}},techKinds=['engine','brakes','suspension'];
  for(const it of styleDrops)carStyles.volga[it.slot]=it.n;
  const styleFits=()=>true,levels={engine:3,brakes:3,suspension:2},techLevel=(id,k)=>levels[k];
  const carPaints={volga:'a'},carPlates={volga:'b'},PAINTS=[{id:'a',q:'mythic'}],PLATES=[{id:'b',q:'mythic'}];
  const PAINT_BOOST={mythic:.011},PLATE_BOOST={mythic:.01};
  ({levels,carStyles,reward:()=>tuningReward('volga')})`);
 assert.equal(state.reward().complete,false);
 state.levels.suspension=3;
 assert.equal(state.reward().complete,true);
 assert.equal(Math.round(state.reward().bonus*10000),4190);
 delete state.carStyles.volga.rim;
 assert.equal(state.reward().complete,false);
});
test('Technical upgrades have distinct localized names and three embedded WebP renders',()=>{
 for(const lang of [0,1]){
  const {techIcons,techName}=vm.runInNewContext(part('const techIcons=','function drawTech(')+'({techIcons,techName})',{L:(...labels)=>labels[lang]});
  const kinds=['engine','brakes','suspension'];
  assert.equal(new Set(kinds.flatMap(k=>[1,2,3].map(n=>techName(k,n)))).size,9);
  assert.equal(new Set(kinds.map(k=>techIcons[k])).size,3);
  for(const k of kinds){
   const data=Buffer.from(techIcons[k].split(',')[1],'base64');
   assert.equal(data.toString('ascii',8,12),'WEBP');
  }
 }
});
