const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');

function garage(save){
 const localStorage={getItem:k=>save[k],setItem:(k,v)=>save[k]=v};
 const source=html.slice(html.indexOf('function modelOf(key)'),html.indexOf('function applyPlayerCar()'));
 return vm.runInNewContext(source+`
 ({grantCar,copyTag,copyLook,selectUnit,groupTag,groupedKeys,
   selected:()=>[equippedUnit,equippedCar].join(':'),
   models:()=>ownedCars.join(','),keys:()=>carKeys.join(',')})
 `,{window:{},localStorage,allVehicleVariants:[{id:'brown'}],lang:'ru',
  carPaints:{brown:'lime','brown~2':'white'},carPlates:{'brown~2':'plate'},
  PAINTS:[{id:'lime',n:'Лайм'},{id:'white',n:'Белый'}],pName:p=>p.n,
  PLATES:[{id:'plate',t:'А123ВС',r:'77'}]});
}
test('Old garage, three separate copies and one collection model',()=>{
 const save={gonshchikOwnedCars:'["brown"]',gonshchikEquippedCar:'brown'};
 const g=garage(save);
 assert.equal(g.selected(),'brown:brown');
 assert.equal(g.copyTag('brown'),'');
 assert.equal(g.grantCar('brown'),'brown~2');
 assert.equal(g.grantCar('brown'),'brown~3');
 assert.equal(g.keys(),'brown,brown~2,brown~3');
 assert.equal(g.models(),'brown');
 assert.equal(g.copyLook('brown'),'Лайм');
 assert.equal(g.copyLook('brown~2'),'Белый · А123ВС 77');
 assert.equal(g.copyLook('brown~3'),'Без оформления');
 g.selectUnit('brown~3');
 assert.equal(g.selected(),'brown~3:brown');
 save.gonshchikEquippedCar='brown~2';
 assert.equal(garage(save).selected(),'brown~2:brown');
});
test('Removing one copy never renumbers other cars',()=>{
 const g=garage({gonshchikOwnedCars:'["brown~2","brown~3"]',gonshchikEquippedCar:'brown~2'});
 assert.equal(g.copyTag('brown~2'),' №2');
 assert.equal(g.grantCar('brown'),'brown');
 assert.equal(g.copyLook('brown~2'),'Белый · А123ВС 77');
 assert.equal(g.selected(),'brown~2:brown');
});
test('Equal finishes stack, retaining the active car and every separate key',()=>{
 const g=garage({gonshchikOwnedCars:'["brown","brown~2","brown~3","brown~4"]',gonshchikEquippedCar:'brown~4'});
 assert.equal(g.groupedKeys().join(','),'brown,brown~2,brown~4');
 assert.equal(g.groupTag('brown~4'),' ×2');
 assert.equal(g.keys(),'brown,brown~2,brown~3,brown~4');
 g.selectUnit('brown');
 assert.equal(g.groupTag('brown~3'),' ×2');
 assert.equal(g.groupedKeys().join(','),'brown,brown~2,brown~3');
});
test('Retired achievement cars leave the active garage',()=>{
 const save={gonshchikOwnedCars:'["lv_ember","lv_apex~2","lv_aurum","brown"]',gonshchikEquippedCar:'lv_apex~2'};
 const g=garage(save);
 assert.equal(g.keys(),'brown');
 assert.equal(g.selected(),'sport:sport');
 g.grantCar('brown');
 assert.equal(garage(save).keys(),'brown,brown~2');
});

test('Garage search combines copy-independent favorites, country, body, rarity and both names',()=>{
 const source=html.slice(html.indexOf('const garageCountries='),html.indexOf('const favKey='));
 const match=vm.runInNewContext(source+';garageMatch',{modelOf:key=>key.split('~')[0],carRarity:v=>({id:'uncommon'}),driveLayout:()=> 'AWD'});
 const v={id:'niva',name:'Нива',en:'Niva'},fav=new Set(['niva']);
 const q={star:true,country:'ru',body:'suv',rarity:'uncommon',query:'niva'};
 const check=patch=>match('niva~2',v,v.name,{...q,...patch},fav);
 assert.ok(check({}));assert.ok(check({query:'нива'}));
 for(const patch of [{country:'de'},{body:'sport'},{rarity:'rare'},{query:'golf'}])assert.ok(!check(patch));
 fav.clear();assert.ok(!check({}));assert.ok(check({star:false}));
});

test('Showroom keeps the collection and releases distant platforms on long jumps',()=>{
 const start=html.indexOf('function refresh(list=carList())');
 const src=html.slice(start,html.indexOf('function tick()',start));
 const list=Array.from({length:120},(_,i)=>'car'+i);
 const SR={camX:0,slots:new Map(),cur:list[0]};
 let disposed=0;
 const resource={dispose(){disposed++}};
 const refresh=vm.runInNewContext(src+';refresh',{
  SR,SP:7.2,carList:()=>list,qOn:true,dropParked(){},navUi(){},garagePreviewScene:{remove(){}},
  slotFor(id,i){
   SR.slots.set(id,{i,on:id===SR.cur,hit:{geometry:resource,material:resource},
    nm:{material:{...resource,map:resource}}});
  }
 });
 refresh();
 assert.equal(SR.list.length,120);
 assert.equal(SR.slots.size,5);
 SR.cur=list[60];refresh();
 assert.equal(SR.slots.size,9);
 assert.equal(disposed,20);
 assert.equal(SR.camX,60*7.2);
 SR.cur=list[119];refresh();
 assert.equal(SR.slots.size,5);
 assert.ok(SR.slots.has(list[119]));
});
