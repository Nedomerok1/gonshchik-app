// Measure the real fleet offline. Compare geometry at 20/80 m, then switch back.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function checkFleet(){
 const rows=[],T=THREE,cam=new T.PerspectiveCamera(40,1,.1,300);
 function check(v,g,city){
  const key=(city?'city:':'')+v.id;
  const tri=()=>{let n=0;g.traverseVisible(o=>{if(o.isMesh)n+=(o.geometry.index||o.geometry.attributes.position).count/3});return n};
  if(g.children.some(c=>c.isLOD))return;
  const orig=tri(),start=performance.now();
  installTrafficLOD(g,key);
  const elapsed=performance.now()-start;
  const lod=g.getObjectByName('trafficDetail');if(!lod)return;
  const set=z=>{cam.position.z=z;cam.updateMatrixWorld(true);g.updateMatrixWorld(true);lod.update(cam);return tri()};
  const far=set(80),near=set(20);
  if(!far||far>orig/2||near!==orig||set(80)!==far||set(20)!==orig)throw Error('switch '+key);
  rows.push({key,near,far,elapsed})
 }
 for(const v of TRAFFIC_VARIANTS){
  const g=ownedModelCar(v);prepareRoadWheels(g);g.userData.setTraffic?.();
  check(v,g,false)
 }
 const cityModels=window.__TX.inspectTraffic();
 for(const g of cityModels)check({id:g.userData.id},g.clone(),true);
 return rows
}
const html=fs.readFileSync('index.html','utf8')
 .replace('function trafficTemplates(){','TX.inspectTraffic=trafficTemplates;function trafficTemplates(){')
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.checkFleet='+checkFleet.toString()+';\n})();');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:640,height:360},serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.routeWebSocket(/.*/,s=>s.close());
  await page.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:html,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>1;let seed=411;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
  await page.goto('http://localhost/',{timeout:120000});
  const rows=await page.evaluate(()=>checkFleet());
  for(const city of [false,true]){
   const group=rows.filter(x=>x.key.startsWith('city:')===city).sort((a,b)=>a.elapsed-b.elapsed);
   const sum=k=>group.reduce((s,x)=>s+x[k],0);
   console.log(city?'Pauberg':'Road', group.length,sum('near'),sum('far'),'ms',sum('elapsed'),group.at(-1));
   assert.ok(group.length>=20)
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
