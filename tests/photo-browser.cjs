// Exercise the real WebGL canvas with a deterministic frame clock, without an external server.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function install(){
 window.__mapLoad.busy=true;
 selectedMap='city';start();spawn=100;
 firstPerson=true;
 animate(performance.now()+10);
 const before=[camera.position.clone(),camera.quaternion.clone(),camera.fov,player.children[0].visible,distance];
 window.photoDraw=()=>animate(performance.now()+45);
 window.unchanged=()=>camera.position.equals(before[0])&&camera.quaternion.equals(before[1])&&camera.fov===before[2]&&before[3]===player.children[0].visible&&before[4]===distance;
 window.photoScenario=kind=>{
  if(kind==='city'){
   $('pause').click();$('home').click();
   __TX.start({free:true});
  }else{
   __TX.exit();HVA.start()
  }
  animate(performance.now()+16)
 };
 window.photoActive=()=>photoMode.active;
 window.photoError=()=>{
  const original=HTMLCanvasElement.prototype.toBlob;
  HTMLCanvasElement.prototype.toBlob=function(cb){
   HTMLCanvasElement.prototype.toBlob=original;
   window.firstShot=this.toDataURL();
   cb(null);
  };
 };
}
const source=fs.readFileSync('index.html','utf8')
 .replace("currentTod=['day','dawn','sunset','night'][Math.random()*4|0]","currentTod='day'")
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.installPhotoTest='+install.toString()+';\n})();');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:640,height:360},serviceWorkers:'block',acceptDownloads:true,hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,140))});
  await p.routeWebSocket(/.*/,s=>s.close());
  await p.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:source,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>1});
  await p.goto('http://localhost/',{timeout:120000});
  await p.evaluate(()=>installPhotoTest());
  const click=id=>p.evaluate(id=>document.getElementById(id).click(),id);
  const draw=()=>p.evaluate(()=>photoDraw());
  await p.keyboard.press('p');
  assert(await p.evaluate(()=>photoActive()));
  await draw();
  await p.mouse.move(120,90);await p.mouse.down();await p.mouse.move(196,120);await p.mouse.up();
  await p.evaluate(()=>{document.getElementById('photoLight').value=1;document.getElementById('photoFov').value=37});
  await draw();
  await click('photoHide');
  assert.equal(await p.locator('#photoExit').isVisible(),false);
  await p.touchscreen.tap(110,120);
  assert(await p.locator('#photoExit').isVisible());
  await p.evaluate(()=>photoError());
  await click('photoSave');await draw();
  assert(await p.evaluate(()=>firstShot?.length>12000&&document.getElementById('photoStatus').textContent.includes('Кадр')));
  await click('photoReset');await draw();
  const wait=p.waitForEvent('download');
  await click('photoRetry');
  const download=await wait;
  assert.equal(await download.failure(),null);
  const png=fs.readFileSync(await download.path());
  assert.equal(png.toString('base64'),await p.evaluate(()=>firstShot.split(',')[1]));
  console.log('PNG retry identical',png.length);
  for(const [width,height] of [[390,844],[480,270],[568,320],[1280,720]]){
   await p.setViewportSize({width,height});
   assert(await p.evaluate(()=>[...document.querySelectorAll('#photoStudio button,#photoStudio input')].every(el=>{
    const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   })), 'targets '+width)
  }
  await p.keyboard.press('Escape');
  assert(await p.evaluate(()=>!photoActive()&&unchanged()&&getComputedStyle(document.getElementById('photoOpen')).visibility==='visible'));
  console.log('Offline freeze, camera, first person, touch and 4 viewport sizes OK');
  await p.setViewportSize({width:480,height:270});
  for(const name of ['city','arena']){
   await p.evaluate(name=>photoScenario(name),name);
   await click('photoOpen');await draw();
   assert(await p.evaluate(()=>photoActive()),name);
   await click('photoExit');
   assert.equal(await p.evaluate(()=>photoActive()),false);
   console.log(name,'camera restored')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
