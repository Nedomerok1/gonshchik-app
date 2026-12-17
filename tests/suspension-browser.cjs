// Model-space ride height at both steering limits and both gradients.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function inspect(){
 const check=(val,msg)=>{if(!val)throw Error(msg)};
 const saved=JSON.stringify(localStorage),T=THREE,panel=document.createElement('div');
 const ids=['sport',...allVehicleVariants.map(v=>v.id)],ranges=new Set();
 let clock=10,count=0,tests=0;
 function advance(n=10){for(let i=0;i<n;i++)airRide.frame(clock+=60)}
 for(const id of ids){
  const spec=allVehicleVariants.find(v=>v.id===id);
  const m=garageModel(spec,id,{});
  prepareRoadWheels(m);
  const travel=airTravel(m);
  if(!travel){check(id==='ny_sleigh','missing rig '+id);continue}
  count++;ranges.add(travel.low+'/'+travel.high);
  const root=new T.Group();root.add(m);
  const body=m.userData.hvd?.body||m.children.find(c=>!travel.hubs.has(c)&&!c.isSprite);
  const zero=body.position.y;
  airRide.begin(m,panel);
  advance(1);
  for(const [slope,turn] of [[-.24,-.42],[.24,.42]]){
   root.rotation.set(slope,.45,slope/2);
   for(const w of m.userData.wheels)if(w.f&&w.t)w.t.rotation.y=turn;
   root.updateMatrixWorld(true);
   const hubs=[...travel.hubs],before=hubs.map(h=>h.getWorldPosition(new T.Vector3()));
   for(const mm of [Math.round(travel.high/2),travel.high,travel.low,0]){
    const start=airRide.height;
    airRide.change();advance(4);
    check((airRide.height-start)*(mm-airRide.height)>0,id+' transition '+mm);
    advance(6);
    check(airRide.target===mm&&Math.abs(body.position.y-zero-mm/1000)<1e-6,id+' body '+mm);
    root.updateMatrixWorld(true);
    hubs.forEach((h,i)=>check(before[i].distanceTo(h.getWorldPosition(new T.Vector3()))<1e-6,id+' wheel '+i));
    for(const w of m.userData.wheels)if(w.f&&w.t)check(Math.abs(w.t.rotation.y-turn)<1e-6,id+' steer');
    tests++;
   }
  }
  airRide.change();advance(2);airRide.end();
  check(Math.abs(body.position.y-zero)<1e-6,id+' restore');
 }
 check(JSON.stringify(localStorage)===saved,'garage changed');
 return {count,tests,ranges:ranges.size}
}
const source=fs.readFileSync(process.argv[2]||'index.html','utf8')
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.inspectCityPeers='+inspect.toString()+';\n})();');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:480,height:270},serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.text().includes('Shader Error'))errors.push(m.text().slice(0,180))});
  await page.routeWebSocket(/.*/,s=>s.close());
  await page.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:source,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>1;let seed=411;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
  await page.goto('http://localhost/',{timeout:120000});
  const report=await page.evaluate(()=>inspectCityPeers());console.log(JSON.stringify(report));assert.deepEqual(errors,[]);assert.equal(report.count,67);assert.equal(report.tests,536);assert.ok(report.ranges>10);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
