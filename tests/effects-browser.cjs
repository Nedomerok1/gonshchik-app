// Two isolated Chromium profiles and the sibling server on loopback only.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const arena=process.argv.includes('--arena'),late=process.argv.includes('--late');
const folder=path.resolve(process.env.GONSHCHIK_SERVER||'../gonshchik-server');
const cfg=require(path.join(folder,'lib/config'));cfg.requireAccount=false;cfg.countdownMs=15000;
const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'gonshchik-test-'));
const app=require(path.join(folder,'server')).createGameServer({dataFile:null,dbUrl:null,clientDir:tmp});
const source=fs.readFileSync('index.html','utf8')
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.paintPeer=()=>{carPaints.sport="pn_lime";NET.api.syncEquip()};window.soundReady=()=>{initAudio();return audioCtx.resume()};\n})();')
 .replace('function drawBigMap(){','TX.testWash=()=>{const pos=[S.x,S.z,S.v],p=cityWash.testSite();S.x=p.x;S.z=p.z;S.v=0;for(let i=0;i<82;i++)cityWash.tick(.05);[S.x,S.z,S.v]=pos};function drawBigMap(){')
 .replace('return {build,paint,configure,reset,tick,rate,','return {testSite:()=>sites[0],build,paint,configure,reset,tick,rate,')
 .replace('function arFrame(){','HVA.inspect=()=>AG;HVA.tickNetwork=()=>ARN.tick(AG,.08);function arFrame(){')
 .replace('function netTick(dt,now){const N=TX.net;', 'TX.inspectTri=()=>[S.spec?.id,carModel?.userData?.id,carModel?.parent?.parent===pmesh,equippedCar];TX.tickNetwork=netTick;function netTick(dt,now){const N=TX.net;')
 .replace('voices.set(id,v)','window.heard=key;voices.set(id,v)')
 .replace('voices.delete(id)','window.heard=null;voices.delete(id)');
(async()=>{
 fs.writeFileSync(path.join(tmp,'index.html'),source);
 fs.copyFileSync('three.min.js',path.join(tmp,'three.min.js'));
 const port=await app.listen(0,'127.0.0.1'),base='http://127.0.0.1:'+port+'/',url='ws://127.0.0.1:'+port+'/ws';
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});
 const errors=[];
 async function profile(name,mobile){
  const p=await browser.newPage({viewport:mobile?{width:667,height:375}:{width:960,height:540},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,185))});
  p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load'))console.warn(m.text().slice(0,185))});
  await p.routeWebSocket(/^wss:/,s=>s.close());
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.addInitScript(server=>{window.GONSHCHIK_CONFIG={server};window.requestAnimationFrame=()=>1;localStorage.gonshchikServerUrl=server;localStorage.gonshchikBest='12875'},url);
  await p.goto(base,{timeout:120000});
  await p.evaluate(async([name,url,arena,tri])=>{
   window.__mapLoad.busy=true;
   // Warm up the selected scene. Keep networking active while rendering is suspended.
   if(arena){
    HVA.start();HVA.stop();
    setInterval(()=>{if(__arNet.active){__roadSignals.frame(performance.now());HVA.tickNetwork()}},80)
   }else if(!tri){__TX.start();__TX.exit()}
   setInterval(()=>{if(__TX.net&&__TX.on){__roadSignals.frame(performance.now());__TX.tickNetwork(.05,performance.now())}},80);
   const n=NET.api.ensure();n.opts.name=name;n.opts.url=url;
   n.on('error',e=>console.error(JSON.stringify(e)));n.connect();await window.soundReady()
  },[name,url,arena,process.argv.includes('--tri')||process.argv.includes('--maps')]);
  await p.waitForFunction(()=>NET.net.online&&NET.me,null,{polling:80,timeout:10000});
  return p
 }
 const wait=(p,f)=>p.waitForFunction(f,null,{polling:80,timeout:30000});
 const send=(p,m)=>p.evaluate(data=>NET.net.send(data),m);
 try{
  const a=await profile('ТестовыйГонщик',false),b=await profile('ДругойГонщик',true);
  console.log('Connected');
  if(process.argv.includes('--maps'))return await require('./free-maps-browser.cjs')({a,b,wait,send,assert,errors});
  if(process.argv.includes('--tri'))return await require('./triathlon-browser.cjs')({a,b,app,wait,send,assert,errors});
  await a.evaluate(()=>{__dirt.set('sport',.73);__horns.add('train');__horns.get().sel.sport='train';__horns.save()});
  if(late&&!arena)await b.evaluate(()=>window.paintPeer());
  await send(a,arena||late?{t:'room.create',mode:'free',map:arena?'airport':'pauberg'}:{t:'room.create',mode:'race'});await wait(a,()=>NET.room?.code);
  const code=await a.evaluate(()=>NET.room.code);
  if(late){
   await send(a,{t:'room.start'});
   await wait(a,arena?()=>!!__arNet.active:()=>!!__TX.net);
   if(arena){
    await a.evaluate(()=>{
     const g=HVA.inspect(),car=__HV.arena.cars()[0];
     if(!g.c.sharedFleet)throw Error('missing fleet');
     Object.assign(g.c,{x:car.x,z:car.z,y:1.35,air:false});
     g.m.userData.__dirt.state.u.value=.61
    });
    await wait(a,()=>__HV.arena.cars()[0].crushed===1);
    console.log('First car crushed before late arrival')
   }
   await a.keyboard.press('j');
   await wait(a,()=>document.querySelector('#rideLevel span')?.textContent.startsWith('+'));
   console.log('Solo start before late arrival')
  }
  await send(b,{t:'room.join',code});await wait(b,()=>NET.room?.code);
  if(!late){
   await send(b,{t:'room.ready',ready:true});await wait(a,()=>NET.room.players?.some(p=>p.id!==NET.me&&p.ready));
   await send(a,{t:'room.start'})
  }
  if(arena){
   await Promise.all([a,b].map(p=>wait(p,()=>!!__arNet.active?.rem.size)));
   console.log('Arena started');
   if(late){
    await wait(b,()=>[...__arNet.active.rem.values()][0].m.userData.stance>0);
    await a.keyboard.press('j');await a.keyboard.press('j');
    await wait(b,()=>[...__arNet.active.rem.values()][0].m.userData.stance<0);
    console.log('Remote ride height on late entry and rapid changes OK')
   }
   if(late){
    assert.equal(await b.evaluate(()=>__HV.arena.cars()[0].crushed),1);
    await b.evaluate(()=>{
     const g=HVA.inspect(),car=__HV.arena.cars()[10];
     Object.assign(g.c,{x:car.x+2.2,z:car.z,y:1.35,air:false})
    });
    await Promise.all([a,b].map(p=>wait(p,()=>__HV.arena.cars()[10].crushed===1)));
    const fleet=p=>p.evaluate(()=>__HV.arena.cars().map(k=>[k.x,k.z,k.h,k.m.scale.y,k.crushed]));
    const current=await fleet(a);
    assert.deepEqual(await fleet(b),current);
    assert.equal(current.filter(k=>k[4]>0).length,2);
    assert.ok(Math.abs(current[10][2]-1.35*.38)<1e-6&&Math.abs(current[0][3]-.38)<1e-6);
    await wait(b,()=>[...__arNet.active.rem.values()][0]?.m.userData.__dirt?.state.u.value===.61);
    await a.keyboard.down('h');await wait(b,()=>window.heard==='train');
    await a.keyboard.up('h');await wait(b,()=>window.heard===null);
    console.log('Late entry, equal collision and mesh heights, rotated cars, dirt and horn OK')
   }
   if(process.argv.includes('--photo')){
    const driver=app.gs.rooms.get(code).match.players.get(await a.evaluate(()=>NET.me));
    await a.evaluate(()=>{HVA.frame();document.getElementById('photoOpen').click()});
    await wait(a,()=>document.body.classList.contains('photoActive'));
    const prev=driver.lastRx;
    await a.evaluate(()=>HVA.frame());
    await b.keyboard.press('z');
    await wait(a,()=>[...__arNet.active.rem.values()].some(r=>r.signal===1));
    await b.keyboard.press('z');
    await wait(a,()=>[...__arNet.active.rem.values()].some(r=>r.signal===0));
    assert(driver.lastRx>prev&&driver.on);
    assert(await a.evaluate(()=>document.body.classList.contains('photoActive')));
    await a.keyboard.press('Escape');
    await wait(a,()=>!document.body.classList.contains('photoActive')&&!HVA.inspect().paused);
    console.log('Match packets, remote signals, exit without pausing OK')
   }
   await a.keyboard.press('z');
   await wait(b,()=>[...__arNet.active.rem.values()].some(r=>r.signal===1&&r.m.getObjectByName('turnLamp')));
   await a.keyboard.press('z');await wait(b,()=>[...__arNet.active.rem.values()].some(r=>r.signal===0&&!r.signalWasOn));
   let pos;
   for(const [width,height] of [[390,844],[480,270],[568,320],[667,375]]){
    await b.setViewportSize({width,height});
    // Wait for the room's transition overlay to leave before testing hit targets.
    await b.waitForFunction(()=>{
     const pad=document.querySelector('#turnPad');
     return !pad.hidden&&[...pad.children].every(el=>{
      const r=el.getBoundingClientRect();
      return [.25,.5,.75].every(f=>el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height*f)))
     })
    },null,{polling:100,timeout:3500});
    pos=await b.evaluate(()=>{
     const r=document.querySelector('#turnPad').children[1].getBoundingClientRect();
     return [r.x+r.width/2,r.y+r.height/2]
    });
    console.log('Buttons reachable',width,height)
   }
   await b.touchscreen.tap(...pos);
   await wait(a,()=>[...__arNet.active.rem.values()].some(r=>r.signal===3&&r.signalWasOn));
   console.log('Keyboard, touch and remote lights OK');
   await a.keyboard.press('Escape');await wait(a,()=>HVA.inspect().paused&&document.querySelector('#turnPad').hidden);
   await a.keyboard.press('x');assert.equal(await a.evaluate(()=>__roadSignals.mask),0);
   await a.keyboard.press('Escape');await wait(a,()=>!document.querySelector('#turnPad').hidden);
   await send(b,{t:'room.leave'});
   await wait(b,()=>!HVA.active&&document.querySelector('#turnPad').hidden&&__roadSignals.mask===0);
   assert.equal(await b.evaluate(()=>localStorage.gonshchikBest),'12875');
   assert.deepEqual(errors,[]);
   if(late){
    await wait(a,()=>__arNet.active.rem.size===0);
    await send(b,{t:'room.join',code});await wait(b,()=>!!__arNet.active?.rem.size);
    assert.deepEqual(await b.evaluate(()=>__HV.arena.cars().map(k=>k.crushed)),[1,0,0,0,0,0,0,0,0,0,1,0,0,0]);
    await send(b,{t:'room.leave'});await wait(b,()=>!HVA.active);
    assert.equal(await b.evaluate(()=>{HVA.start();const n=__HV.arena.cars().filter(k=>k.crushed).length;HVA.stop();return n}),0);
    assert.deepEqual(errors,[]);
    console.log('Rejoin and offline reset OK')
   }
   console.log('Pause, resume, room exit and local save OK');
   return
  }
  await Promise.all([a,b].map(p=>wait(p,()=>!!window.__TX?.net?.rem?.size)));
  console.log('Started');
  if(late)assert.ok(await a.evaluate(()=>{
   let painted=false;
   [...__TX.net.rem.values()][0].m.traverse(o=>{if(o.isMesh&&[].concat(o.material).some(x=>x.color?.getHex()===0x7dff3a))painted=true});
   return painted
  }),'late arrival paint');
  assert.equal(await b.evaluate(()=>[...__TX.net.rem.values()].find(r=>!r.bot)?.full),true);
  await wait(b,()=>[...__TX.net.rem.values()].find(r=>!r.bot).m.userData.__dirt?.state.u.value===.73);
  assert.equal(await b.evaluate(()=>__dirt.get('sport')),0);
  console.log('Dirt received');
  if(!late)await a.keyboard.press('j');
  await wait(b,()=>[...__TX.net.rem.values()].find(r=>!r.bot).m.userData.stance>0);
  console.log('Remote ride height OK');
  await a.keyboard.down('h');await wait(b,()=>window.heard==='train');
  console.log('Horn received');
  await a.keyboard.up('h');await wait(b,()=>window.heard===null);
  console.log('Release received');
  if(late){
   await send(b,{t:'room.leave'});
   await wait(a,()=>__TX.net.rem.size===0);
   await wait(b,()=>!__TX.net&&!NET.room);
   await send(b,{t:'room.join',code});
   await wait(a,()=>__TX.net.rem.size===1);
   await wait(b,()=>!!__TX.net?.rem.size&&[...__TX.net.rem.values()][0].m.userData.__dirt?.state.u.value===.73);
   console.log('Late peer removed, rejoined and received dirt')
  }
  if(late)await a.evaluate(()=>__TX.testWash());
  else await a.evaluate(()=>__dirt.clean('sport'));
  await wait(b,()=>[...__TX.net.rem.values()].find(r=>!r.bot).m.userData.__dirt.state.u.value===0);
  await a.keyboard.down('h');await wait(b,()=>window.heard==='train');
  console.log('Wash received');
  await a.close();await wait(b,()=>window.heard===null);
  assert.equal(await b.evaluate(()=>localStorage.gonshchikBest),'12875');
  assert.deepEqual(errors,[]);
  console.log('Dirt, clean, horn press, release, disconnect and local save OK');
 }finally{await browser.close();await app.close();for(const name of ['index.html','three.min.js'])fs.unlinkSync(path.join(tmp,name));fs.rmdirSync(tmp)}
})().catch(e=>{console.error(e);process.exitCode=1});
