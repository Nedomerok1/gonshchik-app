const {test}=require('node:test');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const vm=require('node:vm');

test('Leaving a 2027 multi-roll awards each prize once, including completed cells',async()=>{
  const timers=new Map();
  let gifts=0;
  const node=()=>({append(){},style:{setProperty(){}},classList:{add(){}}});
  const context={
    document:{createElement:node,createTextNode:node},EN_:()=>false,L:ru=>ru,
    window:{__NYC:{POOL:[{k:'gift',it:{n:2},w:1}],draw(){},title(){}},__nyGifts:{add:n=>gifts+=n}},
    pickBy:pool=>pool[0],setInterval(){},clearInterval(){},
    setTimeout(fn,delay){timers.set(delay,fn);return delay},clearTimeout:id=>timers.delete(id)
  };
  const source=html.slice(html.indexOf('function flick(d,box'),html.indexOf('function summary(d,res)'));
  const flick=vm.runInNewContext(source+';flick',context);
  const ctl=new AbortController();
  const results=[0,1,2].map(i=>flick({k:'ny'},node(),i,null,ctl.signal));
  timers.values().next().value();
  assert.equal(gifts,2);
  ctl.abort();
  await Promise.all(results);
  assert.equal(gifts,6);
  assert.equal(timers.size,0);
});

test('Market selection has no single-case opening action',()=>{
  assert.doesNotMatch(html,/marketSend\(['"]open['"]/);
  assert.match(html,/A\.openCars=async/);
});

test('Market cooldown overlaps the case lookup and still serializes requests',()=>{
  const src=html.slice(html.indexOf('let nextMarketSend='),html.indexOf('A.needsStyleSync='));
  let now=0;
  const sent=[],timers=[];
  const context={
    A:{id:'test'},mark:()=>({id:'test',rev:1}),frozen:false,putBusy:false,changes:0,
    tab:'browse',filter:'',offset:0,outgoing:false,
    net:()=>({online:true,welcome:{features:['barter']},send:m=>sent.push([m.op,now])}),
    performance:{now:()=>now},setTimeout:(fn,ms)=>{if(ms<13000)timers.push({fn,ms})}
  };
  const send=vm.runInNewContext('let pending,selected,notice;'+src+
    ';op=>{pending=null;marketSend(op,{},()=>{})}',context);
  send('list');
  assert.deepEqual(sent,[['list',0]]);
  now=80;send('open');
  assert.equal(timers.length,1);
  now+=timers[0].ms;timers[0].fn();
  assert.deepEqual(sent[1],['open',230]);
  now=700;send('list');
  assert.deepEqual(sent[2],['list',700]);
});

test('Appearance priority moves the selected group and keeps the within-group order',()=>{
  const src=html.slice(html.indexOf('function sortInventory()'),html.indexOf('orderSelect.onchange='));
  const rows=[],groups=['style','paint','plate'].map(key=>({key,heading:key,items:[{node:1},{node:2}]}));
  const context={sections:groups,tab:'look',priority:{value:'plate'},orderSelect:{value:'count'},
    orderedItems:(items,mode)=>mode==='count'?items.slice().reverse():items,
    document:{createDocumentFragment:()=>({append:x=>rows.push(x)})},$:()=>({replaceChildren(){}})};
  vm.runInNewContext(src+';sortInventory()',context);
  assert.deepEqual(rows,['plate',2,1,'style',2,1,'paint',2,1]);
  assert.equal(groups[0].key,'style');
});

test('base race income and number of 5 km runs per coin case',()=>{
 const section=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
 const data=vm.runInNewContext(section('const ECON=','function payFactor(')+
  section('const DIFFS=','let difficulty=')+
  ['FR_PRICE','POT_PRICE','PAINT_PRICE'].map(k=>'const '+html.match(new RegExp(k+'=\\d+'))[0]+';').join('')+
  section('const CN={','const CASES={')+'const CASES={},CASE_IDS=[];'+
  section('for(const id in CN)CASES','const LS_CASE=')+
  '({baselinePay,caseShortfall,DIFFS,CASES})');
 const {baselinePay,caseShortfall,DIFFS,CASES}=data;
 assert.equal(baselinePay(499,1),59);
 assert.equal(baselinePay(500,1),84);
 assert.equal(baselinePay(1000,1),172);
 assert.equal(baselinePay(10000,1),2220);
 for(const [mode,{mul}] of Object.entries(DIFFS)){
  const pay=baselinePay(5000,mul);
  assert.equal(pay,{easy:612,medium:1020,hard:1428}[mode]);
  assert.match(caseShortfall(1500,1500-pay,mul,false),/— 1\.$/);
  const cases=Object.values(CASES).filter(c=>c.price).sort((a,b)=>a.price-b.price);
  assert.equal(cases.length,14);
  console.log(mode,pay,cases.map(c=>c.n[1]+' '+Math.ceil(c.price/pay)).join(', '));
  assert.equal(cases[0].price,1500);
  assert.equal(cases.at(-1).price,45000);
 }
});

test('purchase limit, cancellation, concurrent requests and stale balances',async()=>{
 let dlg;
 const document={getElementById:()=>dlg,body:{append:d=>dlg=d},createElement:()=>({
  setAttribute(){},querySelector:()=>({}),showModal(){},remove(){dlg=null}
 })};
 const ask=vm.runInNewContext(html.slice(html.indexOf('const PURCHASE_LIMIT='),html.indexOf('function confirmFinish('))+'approvePurchase',{document,lang:'ru'});
 let balance=5000;
 const read=()=>balance;
 assert.ok(await ask('A',2999,read));
 assert.equal(await ask('A',5001,read),false);
 for(const [currency,price] of [['coins',3000],['gems',5],['gifts',20]]){
  for(const result of ['cancel','yes','changed']){
   const request=ask('A',price,read,currency);
   assert.equal(await ask('A',price,read,currency),false);
   if(result==='changed')balance--;
   dlg.returnValue=result==='cancel'?'cancel':'yes';dlg.onclose();
   assert.equal(await request,result==='yes');
  }
 }
});
