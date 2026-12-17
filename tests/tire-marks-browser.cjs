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
  const levels=[],ground=window.__HV.arena.H;
  const render=renderer.render;
  renderer.render=()=>{};
  try{
   const press=(type,code)=>document.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}));
   for(const id of ['mt_dino','mt_grom','mt_plamya','trx','hv_magistral','hv_sokol','hv_taiga']){
    equippedCar=equippedUnit=id;
    HVA.start();const g=HVA.inspect(),c=g.c;
    check(!g.rent&&g.v.id===id,'arena vehicle '+id);
    const tick=()=>{g.lastF=performance.now()-32;HVA.frame()};
    press('keydown','Space');
    Object.assign(c,{x:-24,z:-42,y:0,v:15,yaw:-Math.PI/2,air:false});
    for(let j=0;j<5;j++)tick();
    check(mesh.visible&&geo.drawRange.count>=12,'arena brake '+id);
    const n=geo.drawRange.count;
    g.paused=true;tick();g.paused=false;
    check(geo.drawRange.count===n,'pause');
    Object.assign(c,{air:true,y:9,vy:0,v:15});
    tick();tick();check(geo.drawRange.count===n,'jump');
    press('keyup','Space');
    if(id==='mt_grom'){
     for(const [z,height] of [[0,4.5],[0,0],[-21,2.25]]){
      Object.assign(c,{x:-56,z,y:height,yaw:Math.PI,v:14,vy:0,px:0,pz:0,crash:0,air:false});
      tick();
      const i0=geo.drawRange.count*2/3;
      press('keydown','Space');for(let j=0;j<4;j++)tick();press('keyup','Space');
      const i1=geo.drawRange.count*2/3;
      check(i1>i0,'no marks '+height);
      const a=geo.attributes.position,ys=[];
      for(let i=i0;i<i1;i++){
       const expected=ground(a.getX(i),a.getZ(i),height)+.036;
       check(Math.abs(a.getY(i)-expected)<.002,'surface '+height+' '+a.getY(i)+' '+expected);
       ys.push(a.getY(i))
      }
      if(height===2.25)check(Math.max(...ys)-Math.min(...ys)>.15,'ramp');
      const target=new THREE.WebGLRenderTarget(192,128);
      const lens=new THREE.OrthographicCamera(-2.4,2.4,1.6,-1.6,.01,6);
      const midZ=(a.getZ(i0)+a.getZ(i1-1))*.5,midY=(Math.min(...ys)+Math.max(...ys))*.5;
      lens.position.set(-56,midY+3,midZ);lens.up.set(0,0,-1);lens.lookAt(-56,midY,midZ);
      const drawPatch=on=>{
       mesh.visible=on;const bytes=new Uint8Array(192*128*4);
       renderer.setRenderTarget(target);render.call(renderer,mesh.parent,lens);
       renderer.readRenderTargetPixels(target,0,0,192,128,bytes);
       return bytes
      };
      const prev=renderer.getRenderTarget(),was=g.m.visible;
      let contrast=0;
      try{
       g.m.visible=false;
       const clear=drawPatch(false),marked=drawPatch(true);
       for(let i=0;i<clear.length;i+=4)if(clear[i]+clear[i+1]+clear[i+2]-marked[i]-marked[i+1]-marked[i+2]>9)contrast++;
      }finally{renderer.setRenderTarget(prev);target.dispose();g.m.visible=was;mesh.visible=true}
      check(contrast>100,'arena contrast '+height+' '+contrast);
      levels.push([Math.min(...ys),Math.max(...ys),contrast])
     }
     Object.assign(c,{x:-24,z:-42,y:0,yaw:0,air:false,v:17,vy:0,px:0,pz:0,crash:0});
     const off=geo.drawRange.count;
     press('keydown','KeyA');for(let j=0;j<6;j++)tick();press('keyup','KeyA');
     check(geo.drawRange.count>off,'skid');
    }
    HVA.stop();check(!mesh.parent&&!mesh.visible,'arena cleanup')
   }
  }finally{renderer.render=render}
  return [pixels,taxiCount,contacts,levels];
 }finally{garageOrRender=draw;window.__mapLoad.busy=false}
}
const source=fs.readFileSync('index.html','utf8')
 .replace('function arFrame(){','HVA.inspect=()=>AG;function arFrame(){')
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
