const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function setup(){
 const check=(ok,s)=>{if(!ok)throw Error(s)};
 window.trip=(key,langTest)=>{
  window.__mapLoad.busy=true;
  const card=$(key+'MapChoice');
  check(card,'missing card');
  for(const k of ['taxi','free','over']){
   __TX.showMode(k);
   check(card.classList.contains('txHideMap')===(k!=='over'),'wrong mode '+k)
  }
  const title=card.querySelector('b').textContent;
  check(title===scenicRoads.routes[key][langTest?'en':'name'],'translation '+title);
  carPlates[equippedUnit]=PLATES[0].id;carPaints[equippedUnit]=PAINTS[0].id;
  const slot=({miami:'tint',tokyo:'neon',dubai:'rim'})[key];
  if(slot){
   const part=styleDrops.find(p=>p.slot===slot);styleStock[part.id]=1;
   check(fitStyle(equippedUnit,part),'install '+slot);
  }
  $('select_'+key).click();
  check(selectedMap===key&&running&&localStorage.gonshchikLastSoloRide===key,'start');
  check(straightWalks.length===4&&straightWalks.every(o=>!o.visible)&&!cityObjects.some(o=>o.visible)&&!buildings.some(o=>o.visible),'city objects');
  const fixed=scenicRoads.routes[key].tod;
  if(fixed)check(currentTod===fixed&&window.__night&&headlight.userData.spots.every(s=>s.visible),'night');
  currentTod=fixed||'day';applyMap();firstPerson=false;spawn=90;
  if(scenicRoads.routes[key].warm){
   const random=Math.random;
   try{Math.random=()=>.22;window.__wxReset();window.__wxSync();check(window.weatherKind()===null,'warm snow')}
   finally{Math.random=random}
  }
  const w=scenicRoads.current;
  check(w&&w.parts.length===6&&w.root.visible,'world');
  for(let i=0;i<2300;i++)scenicRoads.tick(3.6,.03);
  const points=w.parts.map(o=>o.position.z).sort((a,b)=>a-b);
  check(points.every((z,i)=>i===0||Math.abs(z-points[i-1]-60)<1e-6),'gap');
  const keep=w.parts[0].position.z;
  paused=true;scenicRoads.tick(10,.03);paused=false;check(w.parts[0].position.z===keep,'pause');
  for(let i=0;i<w.parts.length;i++)w.parts[i].position.z=-60*i+24;
  if(w.pass){
   w.pass.update(0);
   for(const b of w.root.children.filter(o=>o.geometry?.type==='PlaneGeometry')){
    const pos=b.geometry.attributes.position;
    for(let j=0;j<pos.count;j+=2){
     const x=(pos.getX(j)+pos.getX(j+1))*.5;
     check(Math.abs(x-w.pass.offset(pos.getZ(j))-(b.geometry.parameters.width>80?1.5:0))<.0001||b.geometry.parameters.width<1,'off-centre road');
    }
   }
   spawnCoin(1,-85);
   const c=pickups.at(-1);let projected=0;
   w.pass.project(()=>{projected=c.position.x},[pickups]);
   check(c.position.x===1&&Math.abs(projected-1)>1,'coin projection');
   check(!road.visible&&!groundMesh.visible,'old road');
  }
  animate(performance.now()+21);
  return {title,count:w.cars.length};
 };
 window.tripFinish=()=>{
  const w=scenicRoads.current,base=distancePay(2400,0,dcfg().mul),expected=roadStylePay(selectedMap,base,equippedUnit,false);
  if(w.pass){
   const coin=pickups.at(-1),x=coin.position.x,z=coin.position.z;
   let atRender;
   coin.onBeforeRender=()=>{atRender=coin.position.x};
   renderer.render(scene,camera);
   check(Math.abs(atRender-x-w.pass.offset(z))<.001&&coin.position.x===x,'render hook');
   const car=new THREE.Group();car.position.set(-4.3,0,-40);scene.add(car);traffic.push(car);
   let turned=false;
   try{w.pass.project(()=>{turned=car.rotation.y!==0&&car.position.x!==-4.3;throw Error('test')},[traffic,pickups])}catch(e){if(e.message!=='test')throw e}
   check(turned&&car.position.x===-4.3&&car.rotation.y===0&&coin.position.x===x,'restore');
   traffic.pop();scene.remove(car);
   for(const mode of [true,false]){
    $('viewToggle').click();animate(performance.now()+20);
    check(firstPerson===mode&&coin.position.x===x&&w.root.visible,'camera');
   }
  }
  payDist=distance=2400;boostDist=0;
  check(expected>0,'bonus');
  finish('Test finish');window.__crashSkip();
  const log=$('runBreakdown').textContent;
  check(log.includes('+'+expected)&&log.includes('5%'),'reward breakdown '+log);
  const amount=coins;finish('Duplicate');check(coins===amount,'duplicate');
  selectedMap='city';applyMap();check(straightWalks.every(o=>o.visible)&&road.visible&&groundMesh.visible&&!w.root.visible&&!scenicRoads.current,'cleanup');
  return {base,expected};
 };
}
const source=fs.readFileSync('index.html','utf8')
 .replace('return {get pass(){return active?.pass},routes,show,tick,refresh};','return {get current(){return active},get pass(){return active?.pass},routes,show,tick,refresh};')
 .replace('window.__wxSync=wxSync;', 'window.weatherKind=()=>kind;window.__wxSync=wxSync;')
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();('+setup.toString()+')();\n})();');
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
  const key=process.argv[2]||'autobahn';
  await page.waitForFunction(()=>{const e=document.getElementById('introSplash');return !e||!e.offsetWidth||getComputedStyle(e).pointerEvents==='none'},null,{polling:100,timeout:12000});
  console.log(await page.evaluate(([id,m])=>trip(id,m),[key,mobile]));
  await page.waitForFunction(()=>getComputedStyle(document.getElementById('diffToast')).opacity==='0',null,{polling:150});
  assert(await page.evaluate(()=>{
   const bar=document.querySelector('#hud .driveHudBar'),r=bar.getBoundingClientRect(),g=document.getElementById('goalsBox');
   return !g.offsetWidth||r.bottom<=g.getBoundingClientRect().top
  }),'goals cover controls');
  if(process.env.ROAD_CAPTURE)await page.screenshot({path:process.env.ROAD_CAPTURE+key+(mobile?'m':'')+'.png',timeout:20000});
  console.log(await page.evaluate(()=>tripFinish()));
  assert.deepEqual(errors,[]);await page.close()
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
