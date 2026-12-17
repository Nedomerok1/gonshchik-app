// Loopback-only test using real Pauberg streets, the full map and persistent car dirt.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function inspect(){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const api=window.__dirt,unit=equippedUnit;
 const {sites,wet,tracks}=cityWash;
 const report={sites:sites.map(s=>[s.x,s.z]),puddles:wet.length,roads:tracks.length};
 check(sites.length===4&&wet.length&&tracks.length,JSON.stringify(report));
 check(!S.crashed&&S.free,'free ride');
 api.set('other~2',.42);
 api.set(unit,.2);
 openMap(true);
 const btn=document.getElementById('txWashRoute');
 check(!btn.hidden,'no map control');
 btn.click();
 check(!S.mapOpen&&target()?.wash,'no route');
 const chosen=target();
 check(sites.every(p=>route(S.x,S.z,p).len>=route(S.x,S.z,chosen).len),'not nearest');
 const tick=n=>{for(let i=0;i<n;i++)cityWash.tick(.05)};
 for(const p of [chosen,...sites.filter(p=>p!==chosen)]){
  check(isFree(p.x,p.z,2),'bay blocked');
  check(!TX.trees.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<6),'tree');
  api.set(unit,.75);
  Object.assign(S,{x:p.x,z:p.z,v:5});
  tick(100);check(api.get(unit)===.75,'drive-through');
  S.v=0;tick(42);
  check(cityWash.spray.visible&&!document.getElementById('txWashProgress').hidden,'no animation');
  S.x+=11;tick(1);S.x-=11;tick(42);
  check(api.get(unit)===.75,'interrupted wash');
  tick(40);
  check(!api.get(unit)&&!cityWash.spray.visible&&!JSON.parse(localStorage.gonshchikDirt)[unit],'wash/save');
  check(api.get('other~2')===.42,'another car');
 }
 check(!target(),'route not cleared');
 const puddle=wet[0];Object.assign(S,{x:puddle.x,z:puddle.z});
 check(TX.soilRate()===5,'puddle');
 TX.dist=0;api.tick();TX.dist=8;api.tick();
 check(api.get(unit)>.035,'no dirt');
 const road=tracks[0],a=C.nodes[road.a];
 S.x=a.x+road.dx*15;S.z=a.z+road.dz*15;
 check(TX.soilRate()===1.2,'dirt road');
 const dirty=api.get(unit);
 for(const net of [{tri:'pick'},{spec:true},{ride:'a'}]){
  TX.net=net;TX.dist+=20;api.tick();TX.dist+=20;api.tick();
  check(api.get(unit)===dirty,'loaner/spectator/passenger');
 }
 TX.net=null;
 Object.assign(S,{x:chosen.x,z:chosen.z,v:0});
 tick(15);check(cityWash.spray.visible,'jets off');
 TX.exit();
 check(!cityWash.spray.visible,'spray persisted');
 TX.start({free:true});
 openMap(true);
 return report
}
const source=fs.readFileSync('index.html','utf8')
 .replace('return {build,paint,configure,reset,tick,rate,','return {sites,wet,tracks,get spray(){return spray},build,paint,configure,reset,tick,rate,')
 .replace('function drawBigMap(){',()=> 'TX.inspectWash='+inspect.toString()+';function drawBigMap(){');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))console.warn(m.text().slice(0,290))});
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,145))});
  await p.routeWebSocket(/.*/,s=>s.close());
  await p.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:source,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>1;localStorage.gonshchikBest='18001'});
  await p.goto('http://localhost/',{timeout:120000});
  await p.evaluate(()=>{__mapLoad.busy=true;__TX.start({free:true})});
  console.log(await p.evaluate(()=>__TX.inspectWash()));
  for(const [width,height] of [[390,844],[480,270],[1280,720]]){
   await p.setViewportSize({width,height});
   await p.waitForFunction(()=>{const s=document.getElementById('introSplash');return !s||s.offsetWidth===0||getComputedStyle(s).pointerEvents==='none'},null,{polling:100,timeout:10000});
   if(process.env.WASH_CAPTURE)await p.screenshot({path:process.env.WASH_CAPTURE+width+'.png',timeout:10000});
   assert(await p.evaluate(()=>[...document.querySelectorAll('#txMap button:not([hidden])')].every(el=>{
    const r=el.getBoundingClientRect();return r.width>0&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   })), 'map buttons '+width);
  }
  assert(await p.evaluate(()=>{
   const toast=document.getElementById('pgToast');
   return toast.classList.contains('show')||toast.getBoundingClientRect().bottom<0;
  }),'long dismissed notification overlaps map');
  assert.equal(await p.evaluate(()=>localStorage.gonshchikBest),'18001');
  assert.deepEqual(errors,[]);
  console.log('Wash, interruption, dirt, routing, controls and isolated saves OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
