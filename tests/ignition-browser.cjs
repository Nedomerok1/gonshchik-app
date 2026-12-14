// Verify ignition, pause, resume, exit and taxi using an isolated profile.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function rideCheck(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 window.__mapLoad.busy=true;
 try{
  selectedMap='city';
  start();check(running&&audioCtx,'init');
  check(ignitionProfile?.id==='sport','starter ignition');
  motorTone(starterSpec,engRpm(.02),false,1,audioCtx.currentTime);
  $('pause').click();check(paused&&ignitionProfile,'pause stays quiet');
  $('resume').click();check(running,'resume');
  $('pause').click();$('home').click();check(!ignitionProfile,'shutdown');
  const known=['sport',...allVehicleVariants.map(v=>v.id)];
  check(known.every(id=>voiceTable.has(id)),'model profiles');
  window.__TX.start();check(window.__TX.on&&ignitionProfile,'taxi starts');
  window.__TX.exit();check(!ignitionProfile,'taxi stops');
  return [known.length,audioCtx.state]
 }finally{window.__mapLoad.busy=false}
}
const source=fs.readFileSync('index.html','utf8')
 .replace("currentTod=['day','dawn','sunset','night'][Math.random()*4|0]","currentTod='day'")
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.runAudioTest='+rideCheck.toString()+';\n})();');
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
  const report=await page.evaluate(()=>runAudioTest());console.log(report);assert.ok(report[0]>=68);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
