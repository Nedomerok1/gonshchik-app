// Check both sides from the front and the back on stock and modified cars. All network connections blocked.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function rideCheck(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 window.__mapLoad.busy=true;
 const T=THREE,world=new T.Scene(),cam=new T.PerspectiveCamera(38,1.6,.01,300);
 world.background=new T.Color(0xa0c3ea);const sky=new T.HemisphereLight(0xffffff,0xb0b0c0,1.7);world.add(sky);
 const sun=new T.DirectionalLight(0xfff6df,1.6);sun.position.set(3,7,5);world.add(sun);
 const w=144,h=90,rt=new T.WebGLRenderTarget(w,h),a=new Uint8Array(w*h*4),b=new Uint8Array(a.length);
 const before=renderer.getRenderTarget(),fail=[],result=[];
 const snapshot=buf=>{renderer.setRenderTarget(rt);renderer.render(world,cam);renderer.readRenderTargetPixels(rt,0,0,w,h,buf)};
 try{
  const models=['sport',...allVehicleVariants.map(v=>v.id)];
  for(const tuned of [false,true])for(const id of models){
   const spec=allVehicleVariants.find(v=>v.id===id);
   const parts=tuned?{wing:true,kit:true,flare:true}:{};
   const model=garageModel(spec,id,parts);
   attachPlate(model,id,tuned?PAINTS[1]:undefined);addBrakeLights(model);styleCar(model,id,parts);
   prepareRoadWheels(model);world.add(model);
   const box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
   for(const dz of [-1,1]){
    cam.position.set(0,.12,dz).normalize().multiplyScalar(Math.max(size.x,size.y,size.z)*1.12).add(center);
    cam.lookAt(center);
    for(const night of [false,true]){
     sky.intensity=night?.15:1.7;sun.intensity=night?.08:1.6;world.background.setHex(night?0x080c1b:0xa0c3ea);
     showIndicators(model,0);snapshot(a);showIndicators(model,3);snapshot(b);
     const count=[0,0];
     for(let i=0;i<a.length;i+=4){
      if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>32)count[(i/4)%w<w/2?0:1]++
     }
     const n=Math.min(...count);
     if(n<3)fail.push([id,tuned?'kit':'base',dz,night?'night':'day',...count]);
     result.push(n)
    }
   }
   removeIndicators(model);world.remove(model);
  }
  return {count:result.length,min:Math.min(...result),fail}
 }finally{renderer.setRenderTarget(before);rt.dispose();window.__mapLoad.busy=false}
}
const source=fs.readFileSync(process.argv[2]||'index.html','utf8')
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.runLamps='+rideCheck.toString()+';\n})();');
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
  const report=await page.evaluate(()=>runLamps());console.log(JSON.stringify(report));assert.deepEqual(errors,[]);assert.deepEqual(report.fail,[]);assert.ok(report.count>=544);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
