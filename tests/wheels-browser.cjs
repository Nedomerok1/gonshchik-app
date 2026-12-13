// Exercise the actual game models with a local, offline profile in Chromium.
const fs=require('node:fs'),{chromium}=require('playwright');
function wheelChecks(){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 function check(id,m){
  prepareRoadWheels(m);
  const w=m.userData.wheels;
  if(id==='ny_sleigh'){assert(!w?.length,'sleigh');return 0}
  assert(w?.length,id+' missing wheels');
  m.updateMatrixWorld(true);
  const saved=w.map(q=>{
   let mesh;q.s.traverse(o=>{if(o.isMesh&&o.visible&&!mesh)mesh=o});
   assert(mesh,id+' missing geometry');
   return {mesh,matrix:mesh.matrixWorld.clone(),angle:q.s.rotation.x};
  });
  v2Spin(m,7,.025,0);m.updateMatrixWorld(true);
  w.forEach((q,i)=>{
   assert(!saved[i].matrix.equals(saved[i].mesh.matrixWorld),id+' frozen wheel '+i);
   assert(Math.abs(q.s.rotation.x-saved[i].angle+.175/q.r)<1e-6,id+' radius');
  });
  v2Spin(m,-7,.025,0);v2Spin(m,0,.05,0);
  w.forEach((q,i)=>assert(Math.abs(q.s.rotation.x-saved[i].angle)<1e-6,id+' reverse'));
  return w.length;
 }
 let count=0;
 for(const id of ['sport',...allVehicleVariants.map(v=>v.id)]){
  const v=allVehicleVariants.find(v=>v.id===id);
  count+=check(id,garageModel(v,id,{}));
 }
 const service=[truck(),bus(),ambulance(),truck(true),bus(true)].map((m,i)=>check('service '+i,m));
 const m=player.children.find(o=>o.userData.wheels),wheel=m.userData.wheels[0].s;
 const angle=()=>wheel.rotation.x;
 running=true;paused=false;speed=36;const before=angle();v2Tick(.02);
 assert(angle()<before,'road');
 running=false;paused=true;const still=angle();v2Tick(.02);assert(angle()===still,'paused road');
 paused=false;
 window.HVA.start();
 const arena=window.HVA.testState(),hub=arena.m.userData.wheels[0].s;
 const startAngle=hub.rotation.x;
 arena.t=1;arena.c.v=7;arena.lastF=performance.now()-20;window.HVA.frame();
 assert(hub.rotation.x<startAngle,'free drive roll');
 const freeze=hub.rotation.x;arena.paused=true;window.HVA.frame();
 assert(hub.rotation.x===freeze,'free drive pause');window.HVA.stop();
 window.__mapLoad.busy=true;window.__TX.start();window.__mapLoad.busy=false;
 const tx=window.__TX;assert(tx.on,'taxi start');
 const tick=()=>{tx.testFrame();assert(!tx.v2e,'taxi update failed');return angle()};
 tx.S.v=8;const forward=tick();assert(forward<still,'taxi forward');
 tx.S.paused=true;assert(tick()===forward,'taxi pause');tx.S.paused=false;
 tx.S.v=-3;assert(tick()>forward,'taxi reverse');
 return {models:allVehicleVariants.length+1,count,service,taxi:true,arena:true};
}
const page=fs.readFileSync('index.html','utf8')
 .replace('function arFrame(){','HVA.testState=()=>AG;function arFrame(){')
 .replace('function taxiWheels(', 'TX.testFrame=()=>{lastT=performance.now()-20;frame()};function taxiWheels(')
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.testWheels='+wheelChecks.toString()+';\n})();');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const t=await b.newPage({viewport:{width:844,height:390},serviceWorkers:'block'});
  await t.routeWebSocket(/.*/,s=>s.close());
  await t.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:page,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort();
  });
  await t.addInitScript(()=>window.requestAnimationFrame=()=>1);
  t.on('pageerror',e=>console.warn(e.message));
  await t.goto('http://localhost/',{timeout:120000});
  console.log(await t.evaluate(()=>window.testWheels()));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
