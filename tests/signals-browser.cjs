// Isolated Chromium with deterministic clock steps for front, rear, dashboard and sounds.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function rideCheck(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const press=(code,options={})=>document.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true,...options}));
 window.__mapLoad.busy=true;
 try{
  selectedMap='city';start();check(running,'start');
  const pm=player.children[0],pad=$('turnPad'),keys=pad.querySelectorAll('button');
  const inspect=(m,body=pm)=>{
   const entry=carIndicators.get(body);
   check(entry&&entry.bits===m,'mask '+m);
   if(!m)return;
   check(entry.root.parent===body,'indicator parent');
   entry.sides.forEach((side,i)=>{
    check(side.visible===!!(m&(1<<i)),'side');
    const [f,,b]=side.children;
    check(f.position.z<0&&b.position.z>0&&f.position.x*(i?1:-1)>0&&b.position.x*(i?1:-1)>0,'front + back');
   })
  };
  let ticks=0;const original=tone;
  tone=(...args)=>{if(args[1]===.042)ticks++;return original(...args)};
  const t=performance.now();
  press('KeyZ');inspect(1);check(roadSignals.lit&&keys[0].classList.contains('lit'),'left');
  press('KeyZ',{repeat:true});press('KeyX',{ctrlKey:true});inspect(1);
  roadSignals.frame(t+420);inspect(0);check(!roadSignals.lit,'off');
  roadSignals.frame(t+830);inspect(1);check(ticks===3,'audible phases '+ticks);
  press('KeyB');inspect(3);check(keys[1].getAttribute('aria-pressed')==='true','hazards');
  $('viewToggle').click();updateCockpit(.02,performance.now());check(CK.tl&&CK.tr,'cockpit hazard');
  $('viewToggle').click();keys[1].click();inspect(1);
  keys[2].click();inspect(2);updateCockpit(.02,performance.now());check(!CK.tl&&CK.tr,'cockpit right');
  $('pause').click();roadSignals.frame(t+900);press('KeyZ');check(roadSignals.mask===2&&pad.hidden,'pause');
  $('resume').click();roadSignals.frame(t+920);check(!pad.hidden,'resume');
  const old=controlKeys.gas;controlKeys.gas='KeyZ';press('KeyZ');check(roadSignals.mask===2,'key conflict');controlKeys.gas=old;
  keys[2].click();check(!roadSignals.mask&&!carIndicators.get(pm).root.parent,'off');
  const r={},remote=new THREE.Group();
  remote.add(new THREE.Mesh(new THREE.BoxGeometry(1.6,1.5,4)));
  remote.rotation.y=2;remote.position.set(12,5,10);
  receiveSignal(r,['p',0,0,0,0,0,1,49]);drawRemoteSignal(r,remote);inspect(3,remote);
  receiveSignal(r,['p',0,0,0,0,0,0,49]);drawRemoteSignal(r,remote);inspect(0,remote);
  const captured=GonshchikNet.prototype.sendRaceState.call({q:0,send:p=>p,serverNow:()=>0},0,2,1);
  check(captured.sig===0,'off packet');
  keys[0].click();check(GonshchikNet.prototype.sendRaceState.call({q:0,send:p=>p,serverNow:()=>0},0,2,1).sig===1,'on packet');
  $('pause').click();$('home').click();check(!roadSignals.mask&&pad.hidden,'home');
  window.__TX.start();check(window.__TX.on&&!pad.hidden,'taxi starts');
  press('KeyX');check(roadSignals.mask===2,'taxi key');
  keys[1].click();check(roadSignals.mask===3,'taxi hazard');window.__TX.exit();check(!roadSignals.mask&&pad.hidden,'taxi ends');
  tone=original;
  const ids=['sport',...allVehicleVariants.map(v=>v.id)];
  for(const id of ids){
   const body=garageModel(allVehicleVariants.find(v=>v.id===id),id,{});
   try{
    const count=body.children.length;showIndicators(body,3);inspect(3,body);
    for(const side of carIndicators.get(body).sides)for(const o of side.children)check(Number.isFinite(o.position.length()),'lamp coordinates');
    removeIndicators(body);check(count===body.children.length,'cleanup')
   }catch(e){throw Error(id+' '+e.message)}
  }
  start();
  return [ticks,keys.length,ids.length];
 }finally{window.__mapLoad.busy=false}
}
const source=fs.readFileSync('index.html','utf8')
 .replace("currentTod=['day','dawn','sunset','night'][Math.random()*4|0]","currentTod='day'")
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.runSignalTest='+rideCheck.toString()+';\n})();');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:480,height:270},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  await page.routeWebSocket(/.*/,s=>s.close());
  await page.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:source,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await page.addInitScript(()=>{localStorage.setItem('gonshchikBest','12571');localStorage.setItem('gonshchikControlKeys','{"horn":"KeyJ"}');window.requestAnimationFrame=()=>1;let seed=411;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
  await page.goto('http://localhost/',{timeout:120000});
  const report=await page.evaluate(()=>runSignalTest());console.log(report);assert.ok(report[0]>=3);assert.equal(report[1],4);
  for(const [width,height] of [[1280,720],[667,375],[390,844],[480,270],[568,320]]){
   await page.setViewportSize({width,height});
   const results=await page.evaluate(phone=>{
    document.body.classList.toggle('phone-mode',phone);document.body.classList.toggle('desktop-mode',!phone);
    document.getElementById('controls').style.display=phone?'flex':'none';
    return [...document.querySelectorAll('#turnPad button')].map(b=>{
     const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
     return [Math.round(r.x),Math.round(r.y),b.contains(hit),hit?.id];
    })
   },width<800);
   console.log(width,results);assert.ok(results.every(x=>x[2]))
  }
  for(const [index,expected] of [[0,1],[1,3],[1,1],[0,0]]){
   const {x,y,width,height}=await page.locator('#turnPad button').nth(index).boundingBox();
   await page.touchscreen.tap(x+width/2,y+height/2);
   assert.equal(await page.evaluate(()=>window.__roadSignals.mask),expected)
  }
  assert.deepEqual(await page.evaluate(()=>[localStorage.gonshchikBest,localStorage.gonshchikControlKeys]),['12571','{"horn":"KeyJ"}']);
  console.log('Touch and stored record / key OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
