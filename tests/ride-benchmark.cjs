// Run from repository root with Chromium and Playwright. Default: three one-minute passes per camera.
// SHORT=1 gives a small diagnostic sample. PHONE=1 emulates touch, not phone hardware.
const {chromium}=require('playwright'),fs=require('node:fs'),{execFileSync}=require('node:child_process');
const compact=!!process.env.COMPACT;
const short=!!process.env.SHORT,phone=!!process.env.PHONE;
const git=(ref,file)=>execFileSync('git',['show',ref+':'+file],{maxBuffer:128*1024*1024});
const read=(ref,file)=>ref?git(ref,file):fs.readFileSync(file);
async function measure(browser,ref){
 const source=read(ref,'index.html').toString()
  .replace("currentTod=['day','dawn','sunset','night'][Math.random()*4|0]","currentTod='day'")
  .replace('batchRoadside();\n})();',()=>`batchRoadside();
   window.rideTest=async function(cab,duration){
    selectedMap='city';window.__mapLoad.busy=true;
    if(firstPerson!==cab)$('viewToggle').click();
    try{start()}finally{window.__mapLoad.busy=false}
    gas=true;
    pressedKeys.add(controlKeys.gas);
    const times=[],calls=[],triangles=[];
    const draw=renderer.render;
    const started=performance.now();
    return new Promise((resolve,reject)=>{
     const timeout=setTimeout(()=>reject(Error('Incomplete sample')),duration.sample+duration.warmup+90000);
     renderer.render=function(sc,cam){
      const main=sc===scene&&cam===camera&&!renderer.getRenderTarget();
      draw.call(this,sc,cam);
      if(!main)return;
      const now=performance.now();
      if(now-started<duration.warmup)return;
      if(!running){renderer.render=draw;reject(Error('Ride ended early'));return}
      triangles.push(renderer.info.render.triangles);times.push(now);calls.push(renderer.info.render.calls);
      if(times.length<4||now-times[0]<duration.sample)return;
      clearTimeout(timeout);renderer.render=draw;gas=false;pressedKeys.clear();
      const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
      const q=p=>intervals[Math.ceil(p*intervals.length)-1];
      resolve({frames:intervals.length,medianFPS:+(1000/q(.5)).toFixed(2),p95ms:+q(.95).toFixed(1),
       triangles:triangles.sort((a,b)=>a-b)[Math.floor(triangles.length/2)],calls:calls.sort((a,b)=>a-b)[Math.floor(calls.length/2)],dpr:renderer.getPixelRatio(),
       heapMiB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null});
     };
    });
   };
   window.garageMs=()=>{const t=performance.now();$('pause').click();$('home').click();$('garageBtn').click();return performance.now()-t};
  })();`);
 const page=await browser.newPage({viewport:compact?{width:480,height:270}:phone?{width:844,height:390}:{width:1152,height:640},deviceScaleFactor:phone?2:1,isMobile:phone,hasTouch:phone,serviceWorkers:'block'});
 try{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.routeWebSocket(/.*/,s=>s.close());
  await page.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:source,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({body:read(ref,'three.min.js'),contentType:'text/javascript'});
   return r.abort()
  });
  await page.addInitScript(()=>{let seed=411;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
  await page.goto('http://localhost/',{timeout:120000});
  for(const cab of [false,true])for(let run=1;run<=(short?1:3);run++){
   const stats=await page.evaluate(([cab,short,compact])=>rideTest(cab,short?{warmup:compact?10000:2500,sample:compact?20000:5000}:{warmup:10000,sample:60000}),[cab,short,compact]);
   console.log(JSON.stringify({ref:ref||'working',phone,short,compact,cab,run,...stats}));
  }
  console.log(JSON.stringify({ref:ref||'working',garageHandlerMs:Math.round(await page.evaluate(()=>garageMs()))}));
  if(errors.length)throw Error(errors.join('; '));
 }finally{await page.close()}
}
(async()=>{
 for(const ref of [process.env.BASE||'47c6791',null]){
  const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-precise-memory-info']});
  try{await measure(browser,ref)}finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
