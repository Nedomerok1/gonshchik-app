// A/B on the same static road scene. Only the player's shadow casters change.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function measure(){
 selectedMap='city';window.__mapLoad.busy=true;start();window.__mapLoad.busy=false;
 if(!sun.castShadow||!renderer.shadowMap.enabled)throw Error('shadows disabled');
 const parts=[];player.traverse(m=>{if(m.isMesh&&m.castShadow)parts.push(m)});
 const gl=renderer.getContext(),pixel=new Uint8Array(4),cost=[[],[]];
 function frame(on){
  for(const mesh of parts)mesh.castShadow=on;
  const t=performance.now();renderer.render(scene,camera);
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
  return performance.now()-t;
 }
 frame(true);frame(false);
 for(let i=0;i<12;i++)for(const on of (i%2?[true,false]:[false,true]))cost[+on].push(frame(on));
 const summary=a=>{a.sort((a,b)=>a-b);return {medianMs:+((a[5]+a[6])/2).toFixed(1),min:a[0],max:a[11]}};
 return {parts:parts.length,off:summary(cost[0]),on:summary(cost[1])}
}
const source=fs.readFileSync('index.html','utf8')
 .replace("currentTod=['day','dawn','sunset','night'][Math.random()*4|0]","currentTod='day'")
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.runShadowTest='+measure.toString()+';\n})();');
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
  const report=await page.evaluate(()=>runShadowTest());console.log(report);assert.ok(report.parts>0);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
