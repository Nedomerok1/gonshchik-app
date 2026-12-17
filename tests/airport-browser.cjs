// Local WebGL smoke test of the self-contained airfield scene and driving physics.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8').replace('function arFrame(){',
 'HVA.inspect=()=>({G:AG,W:AW,airport,arStep,arH,arRespawn,coins});function arFrame(){');
function drive(){
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const {G,W,airport,arStep,arH,arRespawn,coins}=HVA.inspect(),c=G.c;
 const tick=(t,s=0)=>{const inp={t,s};arStep(c,inp,.025);G.t+=.025;airport.tick(G,.025,inp)};
 check(c.x===-238&&c.z===-85&&G.casual,'threshold');
 tick(0);check(G.sprint.phase==='ready','ready');
 let n=0;
 while(G.sprint.phase!=='done'&&n++<500)tick(1);
 check(G.sprint.phase==='done'&&G.sprint.time>0&&c.v*G.v.maxSpeed/c.st.vmax>=G.sprint.target,'sprint');
 const result=G.sprint.time;
 for(let i=0;i<10;i++)tick(1);
 check(G.sprint.time===result,'time retained');
 arRespawn();tick(0);tick(1);c.z=-66;tick(1);check(G.sprint.phase==='idle','left lane');
 for(const [x,z] of [[-222,26],[229,65],[275,-55]]){
  arRespawn();Object.assign(c,{x,z:z-10,yaw:Math.PI,v:7});
  for(let i=0;i<47;i++)tick(1);
  check(Math.abs(c.z-z)<7,'cache blocked');
 }
 check(G.airportSecrets.size===3,'hidden areas');
 arRespawn();Object.assign(c,{x:-222,z:-23,yaw:Math.PI});
 for(let i=0;i<220;i++)tick(1);
 check(c.z<34&&c.z>-13,'back wall '+c.z);
 arRespawn();Object.assign(c,{x:145,z:0,v:13});tick(1,.85);
 const slide=Math.hypot(c.px,c.pz);
 arRespawn();c.v=13;tick(1,.85);check(slide>.01&&slide>Math.hypot(c.px,c.pz),'drift');
 arRespawn();Object.assign(c,{x:-55,z:-30,v:19});let peak=0;
 for(let i=0;i<72;i++){tick(1);if(c.air)peak=Math.max(peak,c.y)}
 check(peak>3,'ramp '+peak);
 check(arH(146,0)===0&&arH(-222,26)===0,'surface height');
 check(coins===HVA.inspect().coins,'no rewards');
 arRespawn();tick(0);check(G.sprint.phase==='ready','restart');
 return {peak,slide,result,obstacles:W.obst.length}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:667,height:375}:{width:1152,height:640},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)});
  await page.routeWebSocket(/.*/,s=>s.close());
  await page.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:source,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await page.addInitScript(m=>{window.requestAnimationFrame=()=>1;localStorage.setItem('gonshchikLang',m?'en':'ru')},mobile);
  await page.goto('http://localhost/',{timeout:120000});
  await page.evaluate(()=>{__mapLoad.busy=true;document.getElementById('playArena').click();HVA.frame()});
  await page.waitForFunction(()=>{const e=document.getElementById('introSplash');return !e||!e.offsetWidth||getComputedStyle(e).pointerEvents==='none'},null,{polling:100,timeout:12000});
  const capture=async(name,x,z,yaw)=>{
   await page.evaluate(([x,z,yaw])=>{
    const {G}=HVA.inspect();
    if(x!=null){Object.assign(G.c,{x,z,yaw,v:0});G.camInit=false;G.airportHint=0}
    HVA.frame()
   },[x,z,yaw]);
   if(process.env.AIRPORT_CAPTURE)await page.screenshot({path:process.env.AIRPORT_CAPTURE+name+(mobile?'m':'')+'.png',timeout:30000})
  };
  await capture('strip');
  assert(await page.evaluate(()=>!document.getElementById('airportBanner').hidden));
  console.log(mobile,await page.evaluate(drive));
  if(!mobile&&process.env.AIRPORT_CAPTURE){
   await capture('hangars',-214,-58,Math.PI-.5);
   await capture('apron',146,-51,Math.PI);
   await capture('jump',-60,-30,-Math.PI/2)
  }
  await page.evaluate(()=>HVA.stop());
  assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
