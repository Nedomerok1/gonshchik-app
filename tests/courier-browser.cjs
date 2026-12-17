// Isolate the full Pauberg client. Force the parcel draw, keep the real city and routes.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function inspect(step){
 const check=(ok,msg)=>{if(!ok)throw Error(msg+' / '+S.phase)};
 const id=x=>document.getElementById(x),job=()=>courier.job;
 const take=()=>{
  id('txTakeCargo').click();
  check(!S.lock&&S.phase==='cargoPickup'&&target()===job().pick&&!S.pass,'pickup');
  openMap(true);check(S.route.len>0&&!id('txCancelCargo').hidden,'pickup map');openMap(false);
 };
 const stop=()=>{
  Object.assign(S,{x:target().x,z:target().z,v:5});
  courier.tick(.05);check(job()&&target(),'drive through');
  S.v=0;courier.tick(.05)
 };
 const load=()=>{
  take();stop();
  check(S.phase==='cargoDelivery'&&S.timer===job().limit&&target()===job().to.T,'delivery');
  openMap(true);courier.tick(3);check(S.route.len===job().to.len&&S.timer===job().limit,'route/timer');openMap(false);
 };
 const passenger=()=>{
  courier.tick(3);check(S.phase==='seek'&&S.pass&&!job()&&!S.lock,'next passenger');
  newPickup();check(S.phase==='seek'&&S.pass&&!job(),'double dispatch')
 };
 const offer=()=>{
  newPickup();const j=job(),card=id('txOffer');
  check(j&&!S.pass&&S.lock&&card&&card.textContent.includes(j.kind)&&card.textContent.includes(j.to.name)&&card.textContent.includes(j.maximum),'offer');
  newPickup();check(job()===j,'duplicate offer');
  setPause(true);check(card.hidden,'pause');setPause(false);
  openMap(true);check(card.hidden,'map overlay');openMap(false);check(!card.hidden,'restore offer');
 };
 if(step==='offer'){offer();return}
 if(step==='map'){take();openMap(true);return}
 const before=coins,rides=stats().rides||0;
 if(step==='finish'){
  openMap(false);stop();const j=job();courier.bump();courier.bump();
  check(j.bumps===1,'duplicate damage');
  stop();courier.finish(j);
  const pay=Math.round(j.maximum*.88);
  check(!job()&&S.rides===1&&S.earned===pay&&coins===before+pay&&stats().rides===rides+1&&!target(),'reward');
  passenger();return {pay,limit:j.limit,destination:j.to.name}
 }
 for(const action of ['decline','cancelPickup','cancelDelivery','timeout','crash','exit']){
  TX.exit();TX.start();offer();const j=job();
  if(action==='decline')id('txSkipCargo').click();
  else if(action==='exit'){TX.exit();check(!id('txOffer')&&!job(),'exit');break}
  else {
   if(action==='cancelPickup')take();else load();
   if(action==='timeout')courier.tick(j.limit+.2);
   else if(action==='crash')crash('test');
   else{openMap(true);id('txCancelCargo').click();check(!S.mapOpen,'cancel map')}
  }
  courier.finish(j);
  check(!job()&&coins===before&&stats().rides===rides&&!target(),'failed job paid '+action);
  if(action!=='crash')passenger();
 }
 TX.start({free:true});newPickup();check(!job()&&!S.lock&&!S.pass,'free ride');
 TX.exit()
}
const source=fs.readFileSync('index.html','utf8')
 .replace('if(++count<3&&Math.random()>=.3)','if(false)')
 .replace('return {dispatch,tick,reset,clear,bump,map,overlay,goal,','return {get job(){return job},finish,dispatch,tick,reset,clear,bump,map,overlay,goal,')
 .replace('function drawBigMap(){',()=> 'TX.inspectCargo='+inspect.toString()+';function drawBigMap(){');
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
  await p.evaluate(()=>{__mapLoad.busy=true;__TX.start();__TX.inspectCargo('offer')});
  await p.waitForFunction(()=>{const s=document.getElementById('introSplash');return !s||s.offsetWidth===0||getComputedStyle(s).pointerEvents==='none'},null,{polling:100,timeout:10000});
  for(const selector of ['#txOffer button','#txMap button:not([hidden])']){
   if(selector.startsWith('#txMap'))await p.evaluate(()=>__TX.inspectCargo('map'));
   for(const [width,height] of [[390,844],[480,270],[1280,720]]){
    await p.setViewportSize({width,height});
    assert(await p.evaluate(sel=>{
     const els=[...document.querySelectorAll(sel)];
     return els.length>=2&&els.every(el=>{
      const r=el.getBoundingClientRect();return r.width>0&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
     })
    },selector),selector+' '+width);
   }
  }
  console.log(await p.evaluate(()=>__TX.inspectCargo('finish')));
  await p.evaluate(()=>__TX.inspectCargo('fail'));
  assert.deepEqual(errors,[]);
  console.log('Courier, map, timeout, crash, duplicate completion and return to passengers OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
