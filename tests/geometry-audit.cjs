const {chromium}=require('playwright'),fs=require('node:fs'),{execFileSync}=require('node:child_process');
const source=ref=>execFileSync('git',['show',ref+':index.html'],{maxBuffer:128*1024*1024}).toString().replace('batchRoadside();\n})();',()=>`batchRoadside();
window.meshReport=()=>{
 const inspect=(model)=>{
  let meshes=0,triangles=0,shadow=0;const materials=new Set();
  model.traverse(o=>{if(!o.isMesh)return;
   const n=(o.geometry.index||o.geometry.attributes.position).count/3;
   triangles+=n;meshes++;if(o.castShadow)shadow+=n;
   for(const m of [].concat(o.material))materials.add(m)
  });
  return {meshes,triangles:Math.round(triangles),shadow:Math.round(shadow),materials:materials.size}
 };
 return {player:inspect(player),cockpit:inspect(cockpit),scene:inspect(scene)}
}
})();`);
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{for(const ref of ['47c6791','v449']){
  const page=await browser.newPage({viewport:{width:480,height:270},serviceWorkers:'block'});
  await page.routeWebSocket(/.*/,s=>s.close());const html=source(ref);
  await page.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:html,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>1;let seed=411;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
  await page.goto('http://localhost/',{timeout:120000});
  console.log(ref,await page.evaluate(()=>meshReport()));await page.close()
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
