// Check initial object count, actual cockpit construction and repeat activation in the game.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function rideCheck(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const roots=[cockpit,fxCk,bikeCockpit,fCockpit];
 function details(root){
  let count=0;root.traverse(o=>{if(o.isMesh)count++});return count
 }
 const initial=roots.map(details),errors=[],seen=new Set(),rows=[];
 if(typeof cockpitBuilders!=='undefined')check(initial.every(n=>!n),'startup '+initial);
 const all=[...allVehicleVariants,{...starterSpec,id:'sport'}];
 check(all.length>=68,'missing vehicles');
 window.__mapLoad.busy=true;
 try{
  for(const v of all)try{
   equippedCar=v.id;
   const bike=isBikeId(v.id),fm=isFormulaId(v.id),custom=!bike&&!fm&&(typeof hasCustomCabin==='function'?hasCustomCabin(v):!!(v.ck||v.fx));
   const key=bike?'bike':fm?'F1':custom?(v.ck||v.look):'road';
   const root=bike?bikeCockpit:fm?fCockpit:custom?fxCk:cockpit;
   const invoke=()=>updateDriverInterior(camera,0,bike,fm,!!custom,v,.02,performance.now());
   const before=fxCk.children.length;
   if(v.id==='fx_emerald')check(fm,'emerald formula view');
   if(['ny_deer','ny_elka','ny_ginger','ny_sleigh','ny_comet'].includes(v.id))check(root===cockpit,'winter fallback');
   invoke();const n=details(root);
   check(root.visible&&n>0,'empty '+key);
   check(roots.filter(r=>r.visible).length===1,'multiple views');
   check(fxCk.children.length-before<=(custom?1:0),'other cabin created');
   if(custom){check(fxCkSets[key]?.visible&&details(fxCkSets[key])>0,'missing '+key);seen.add(key)}
   roots.forEach(r=>r.visible=false);invoke();
   check(n===details(root),'duplicate');
   rows.push([v.id,key,n]);
  }catch(e){errors.push([v.id,e.stack.slice(0,300)])}
  const after=roots.map(details);
  for(const id of ['niva','m3','volga','sport','niva','volga','m3','sport']){
   equippedCar=id;const v=all.find(v=>v.id===id)||starterSpec;
   updateDriverInterior(camera,0,false,false,false,v,.02,performance.now());
   let visible=0;cockpit.traverseVisible(o=>{if(o.isMesh)visible++});
   check(visible>40&&details(cockpit)===after[0],'switch '+id);
  }
  if(!errors.length){
   equippedCar='sport';
   const tx=window.__TX;tx.start();check(tx.on,'taxi');
   tx.sampleCabin();check(!tx.fpErr&&cockpit.visible&&tx.ckPiv===cockpit.parent,'taxi cockpit');
   tx.exit();check(cockpit.parent===camera,'taxi detach');
  }
  return {initial,count:rows.length,keys:[...seen],errors,final:roots.map(details),road:rows.filter(r=>r[1]==='road').map(r=>r[0])}
 }finally{window.__mapLoad.busy=false}
}
const source=fs.readFileSync(process.argv[2]||'index.html','utf8')
 .replace('function fpCam(cam,dt,now){', 'TX.sampleCabin=()=>fpCam(TX.cam,.03,performance.now());function fpCam(cam,dt,now){')
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.runCabinTest='+rideCheck.toString()+';\n})();');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:480,height:270},serviceWorkers:'block'});
  await page.routeWebSocket(/.*/,s=>s.close());
  await page.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:source,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>1;let seed=411;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
  await page.goto('http://localhost/',{timeout:120000});
  const report=await page.evaluate(()=>runCabinTest());console.log(report);assert.deepEqual(report.errors,[]);assert.ok(report.count>=68&&report.keys.length>=38);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
