// Compare actual road pixels with and without tyre marks in Chromium.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function rideCheck(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 window.__mapLoad.busy=true;
 const draw=garageOrRender;
 try{
  selectedMap='city';start();spawn=100;
  const mesh=tireMarks.mesh,geo=mesh.geometry;
  check(running&&mesh.parent===scene,'road');
  const contacts=tireContacts(player.children[0]);
  check(contacts.length===2,'starter rear wheels '+JSON.stringify(contacts));
  const bounds=JSON.stringify(playerHalf());
  $('turnPad').children[1].click();__phFor=null;
  check(JSON.stringify(playerHalf())===bounds,'turn signal collision');
  garageOrRender=()=>{};
  let t=performance.now();speed=100;
  for(let j=0;j<3;j++)animate(t+=30);
  check(!mesh.visible,'cruise');
  pressedKeys.add(controlKeys.brake);brake=true;
  for(let j=0;j<11;j++)animate(t+=30);
  check(mesh.visible&&geo.drawRange.count>=108,'road braking '+geo.drawRange.count);
  const W=480,H=270,rt=new THREE.WebGLRenderTarget(W,H);
  function sample(visible){
   const bytes=new Uint8Array(W*H*4);mesh.visible=visible;
   renderer.setRenderTarget(rt);renderer.render(scene,camera);
   renderer.readRenderTargetPixels(rt,0,0,W,H,bytes);renderer.setRenderTarget(null);return bytes
  }
  const a=sample(false),b=sample(true);let pixels=0;
  for(let i=0;i<a.length;i+=4)if(a[i]+a[i+1]+a[i+2]-b[i]-b[i+1]-b[i+2]>6)pixels++;
  rt.dispose();check(pixels>30,'road contrast '+pixels);
  pressedKeys.clear();$('pause').click();$('home').click();check(!mesh.parent&&!mesh.visible,'end');
  garageOrRender=draw;
  const tx=window.__TX;tx.start();check(tx.on&&mesh.parent===tx.scene,'taxi');
  tx.brakeTest();check(mesh.visible,'taxi braking');
  const taxiCount=geo.drawRange.count;
  tx.exit();check(!mesh.parent&&!mesh.visible,'taxi cleanup');
  return [pixels,taxiCount,contacts];
 }finally{garageOrRender=draw;window.__mapLoad.busy=false}
}
const source=fs.readFileSync('index.html','utf8')
 .replace('function playerStep(dt){',()=>`TX.brakeTest=()=>{S.v=19;S.keys.add(controlKeys.brake);S.tB=true;S.stun=0;S.lock=false;for(let i=0;i<5;i++)playerStep(.02)};function playerStep(dt){`)
 .replace("currentTod=['day','dawn','sunset','night'][Math.random()*4|0]","currentTod='day'")
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.runMarksTest='+rideCheck.toString()+';\n})();');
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
  const report=await page.evaluate(()=>runMarksTest());console.log(report);assert.ok(report[0]>30);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
