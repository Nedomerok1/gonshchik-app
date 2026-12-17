// Two isolated Chromium profiles and the sibling server on loopback only.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const folder=path.resolve(process.env.GONSHCHIK_SERVER||'../gonshchik-server');
const cfg=require(path.join(folder,'lib/config'));cfg.requireAccount=false;cfg.countdownMs=15000;
const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'gonshchik-test-'));
const app=require(path.join(folder,'server')).createGameServer({dataFile:null,dbUrl:null,clientDir:tmp});
const source=fs.readFileSync('index.html','utf8')
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.soundReady=()=>{initAudio();return audioCtx.resume()};\n})();')
 .replace('function netTick(dt,now){const N=TX.net;', 'TX.tickNetwork=netTick;function netTick(dt,now){const N=TX.net;')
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
  await p.evaluate(async([name,url])=>{
   window.__mapLoad.busy=true;
   // Preload the arena before connecting. Rendering is suspended, keep network physics ticks.
   __TX.start();__TX.exit();
   setInterval(()=>{if(__TX.net&&__TX.on)__TX.tickNetwork(.05,performance.now())},80);
   const n=NET.api.ensure();n.opts.name=name;n.opts.url=url;
   n.on('error',e=>console.error(JSON.stringify(e)));n.connect();await window.soundReady()
  },[name,url]);
  await p.waitForFunction(()=>NET.net.online&&NET.me,null,{polling:80,timeout:10000});
  return p
 }
 const wait=(p,f)=>p.waitForFunction(f,null,{polling:80,timeout:30000});
 const send=(p,m)=>p.evaluate(data=>NET.net.send(data),m);
 try{
  const a=await profile('ТестовыйГонщик',false),b=await profile('ДругойГонщик',true);
  console.log('Connected');
  await a.evaluate(()=>{__dirt.set('sport',.73);__horns.add('train');__horns.get().sel.sport='train';__horns.save()});
  await send(a,{t:'room.create',mode:'race'});await wait(a,()=>NET.room?.code);
  const code=await a.evaluate(()=>NET.room.code);
  await send(b,{t:'room.join',code});await wait(b,()=>NET.room?.code);
  await send(b,{t:'room.ready',ready:true});await wait(a,()=>NET.room.players?.some(p=>p.id!==NET.me&&p.ready));
  await send(a,{t:'room.start'});
  await Promise.all([a,b].map(p=>wait(p,()=>!!window.__TX?.net?.rem?.size)));
  console.log('Started');
  await wait(b,()=>[...__TX.net.rem.values()].find(r=>!r.bot).m.userData.__dirt?.state.u.value===.73);
  assert.equal(await b.evaluate(()=>__dirt.get('sport')),0);
  console.log('Dirt received');
  await a.keyboard.down('h');await wait(b,()=>window.heard==='train');
  console.log('Horn received');
  await a.keyboard.up('h');await wait(b,()=>window.heard===null);
  console.log('Release received');
  await a.evaluate(()=>__dirt.clean('sport'));
  await wait(b,()=>[...__TX.net.rem.values()].find(r=>!r.bot).m.userData.__dirt.state.u.value===0);
  await a.keyboard.down('h');await wait(b,()=>window.heard==='train');
  console.log('Wash received');
  await a.close();await wait(b,()=>window.heard===null);
  assert.equal(await b.evaluate(()=>localStorage.gonshchikBest),'12875');
  assert.deepEqual(errors,[]);
  console.log('Dirt, clean, horn press, release, disconnect and local save OK');
 }finally{await browser.close();await app.close();for(const name of ['index.html','three.min.js'])fs.unlinkSync(path.join(tmp,name));fs.rmdirSync(tmp)}
})().catch(e=>{console.error(e);process.exitCode=1});
