// Smoke test against the packaged HTML and bundled renderer, offline.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8').replace('function arFrame(){',
 'HVA.inspect=()=>({G:AG,W:AW,trail:arTrail,update:()=>arUpdateGuide(AG),coins});function arFrame(){');
function checks(){
 const get=id=>document.getElementById(id),click=id=>get(id).click();
 const ok=(v,s)=>{if(!v)throw Error(s)};
 const hud=get('arHud'),[mini,speed]=hud.querySelectorAll('.driveHudBar button');
 const visible=e=>!!e.offsetWidth&&getComputedStyle(e).visibility!=='hidden';
 const boxes=()=>[get('arView'),get('arHint'),mini,speed,get('pause'),hud.querySelector('.spd'),get('arRs'),get('stick'),get('gas')].filter(visible).map(e=>{
  const {x,y,width,height}=e.getBoundingClientRect();
  return [e.id||e.textContent,...[x,y,width,height].map(Math.round)]
 });
 const road=get('hud'),[rd,rs]=road.querySelectorAll('.driveHudBar button');
 rd.click();click('viewToggle');ok(!road.classList.contains('hudMini'),'independent road view');
 rd.click();rs.click();ok(road.classList.contains('hudNoSpeed'),'cab gauges');
 rd.click();ok(!road.classList.contains('hudNoSpeed'),'one click restore');click('viewToggle');
 ok(road.classList.contains('hudMini')&&!road.classList.contains('hudNoSpeed'),'road chase restored');
 click('arCasual');click('arTrailChoice');click('playArena');
 const {G,W,trail,update,coins}=HVA.inspect();
 ok(G.casual&&G.waypoint===0&&W.vista.group.visible,'trail start');
 HVA.frame();mini.click();click('arView');ok(!hud.classList.contains('hudMini'),'camera split');
 mini.click();speed.click();ok(!visible(hud.querySelector('.spd')),'hide speed');HVA.frame();
 const cab=boxes();click('arView');ok(visible(hud.querySelector('.spd'))&&!visible(speed),'chase speed');
 const chase=boxes();
 for(const [x,z] of trail){Object.assign(G.c,{x,z,y:4.5,air:false});update()}
 ok(G.waypoint==null&&!visible(get('arHint'))&&!G.over&&coins===HVA.inspect().coins,'free arrival');
 click('pause');click('arRouteSwitch');ok(G.waypoint===0&&!G.paused,'resume');
 click('pause');click('arRouteSwitch');ok(!W.vista.group.visible,'disable');
 click('pause');click('arQuit');click('arCasual');click('playArena');
 ok(!HVA.inspect().G.casual&&!visible(get('arHint'))&&W.stars.every(s=>s.g.visible),'normal mode');
 HVA.stop();return {cab,chase};
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{for(const mobile of [true,false]){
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
  console.log(await page.evaluate(checks));assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
