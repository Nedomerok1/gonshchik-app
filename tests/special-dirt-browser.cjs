// Local storage, renderer and models from the shipped app. All network connections blocked.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function rideCheck(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 window.__mapLoad.busy=true;
 const T=THREE,world=new T.Scene(),cam=new T.PerspectiveCamera(38,1.6,.01,300);
 world.background=new T.Color(0xa0c3ea);world.add(new T.HemisphereLight(0xffffff,0xb0b0c0,1.7));
 const sun=new T.DirectionalLight(0xfff6df,1.6);sun.position.set(3,7,5);world.add(sun);
 const w=144,h=90,rt=new T.WebGLRenderTarget(w,h),a=new Uint8Array(w*h*4),b=new Uint8Array(a.length);
 const before=renderer.getRenderTarget(),fail=[],result=[];
 const snapshot=buf=>{renderer.setRenderTarget(rt);renderer.render(world,cam);renderer.readRenderTargetPixels(rt,0,0,w,h,buf)};
 try{
  const d=window.__dirt;
  for(const id of ['sport',...allVehicleVariants.map(v=>v.id)]){
   const spec=allVehicleVariants.find(v=>v.id===id),model=garageModel(spec,id,{});
   world.add(model);
   const box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
   cam.position.set(.8,.17,.45).normalize().multiplyScalar(Math.max(size.x,size.y,size.z)*1.18).add(center);cam.lookAt(center);
   const drive=d.special(model,id,true);
   check(drive,'dress '+id);
   const u=model.userData.__dirt.state.u;
   u.value=0;snapshot(a);u.value=1;snapshot(b);
   let changed=0;
   for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>12)changed++;
   if(changed<10)fail.push([id,changed]);
   result.push(changed);world.remove(model);
  }
  renderer.setRenderTarget(before);
  const draw=renderer.render;
  renderer.render=()=>{};
  try{
   for(const rent of [true,false]){
    equippedCar=rent?'sport':'mt_grom';equippedUnit=rent?'sport':'mt_grom~2';
    d.set(equippedUnit,.25);
    HVA.start();const g=HVA.inspect();
    check(g.rent===rent&&g.soil,'arena');
    const state=g.m.userData.__dirt.state.u,base=state.value;
    check(base===(rent?0:.25),'initial '+base);
    Object.assign(g.c,{x:-238,z:95});
    for(let i=0;i<8;i++){g.lastF=performance.now()-34;g.c.v=7;HVA.frame()}
    check(state.value>base,'movement on dirt');
    const old=state.value;
    g.paused=true;HVA.frame();g.paused=false;
    check(state.value===old,'paused');
    Object.assign(g.c,{x:-56,z:0,y:4.5,v:3,yaw:0,air:false,px:0,pz:0});
    for(let i=0;i<5;i++){g.lastF=performance.now()-30;HVA.frame()}
    check(state.value===old,'deck');
    HVA.stop();
    check(d.get(equippedUnit)===(rent?.25:old),'garage');
    check(JSON.parse(localStorage.gonshchikDirt)[equippedUnit]===Math.round(d.get(equippedUnit)*10000)/10000,'save');
    d.clean(equippedUnit);
   }
  }finally{renderer.render=draw}
  return {count:result.length,min:Math.min(...result),fail}
 }finally{renderer.setRenderTarget(before);rt.dispose();window.__mapLoad.busy=false}
}
const source=fs.readFileSync(process.argv[2]||'index.html','utf8')
 .replace('function arFrame(){', 'HVA.inspect=()=>AG;function arFrame(){')
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.runDirtTest='+rideCheck.toString()+';\n})();');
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
  const report=await page.evaluate(()=>runDirtTest());console.log(report);assert.deepEqual(errors,[]);assert.deepEqual(report.fail,[]);assert.ok(report.count>=68);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
