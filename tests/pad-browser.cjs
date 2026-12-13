const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:667,height:375},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)});
  await page.routeWebSocket(/.*/,s=>s.close());
  await page.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:source,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await page.addInitScript(()=>{const raf=requestAnimationFrame;window.requestAnimationFrame=fn=>fn.name==='animate'?1:raf(fn);localStorage.setItem('gonshchikLang','en')});
  await page.goto('http://localhost/',{timeout:120000});
  const click=sel=>page.locator(sel).evaluate(e=>e.click());
  const open=()=>click('#padOpen'),action=i=>click('#padEditor header button:nth-of-type('+i+')');
  const data=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('gonshchikPad.'))));
  await click('#settingsBtn');await click('#settingsPage .phTabs button:nth-child(2)');assert.ok(await page.locator('#padOpen').isVisible());
  await open();const stick=page.locator('[data-key=stick]'),box=await stick.boundingBox();
  console.log('start',box);
  await page.mouse.move(box.x+25,box.y+25);await page.mouse.down();await page.mouse.move(box.x+105,box.y+18);await page.mouse.up();
  const slide=()=>page.evaluate(()=>document.querySelectorAll('#padEditor input').forEach((e,i)=>{e.value=i?65:80;e.dispatchEvent(new Event('input'))}));
  await slide();await action(2);
  const r=await stick.boundingBox();
  await page.mouse.move(r.x+20,r.y+20);await page.mouse.down();assert.ok(await stick.evaluate(e=>e.classList.contains('pressed')));await page.mouse.up();
  await action(4);const saved=await data(),layout=JSON.parse(saved['gonshchikPad.drive.landscape']);
  assert.ok(layout.stick.x>.06);assert.equal(layout.stick.alpha,65);assert.equal(layout.stick.size,80);
  await open();await action(1);await action(3);assert.deepEqual(await data(),saved);
  await page.setViewportSize({width:375,height:667});await open();
  await page.waitForFunction(()=>document.querySelector('#padEditor output').textContent.includes('Portrait'));
  await slide();await action(4);assert.equal(Object.keys(await data()).length,2);
  await open();await page.locator('#padEditor select').selectOption('taxi');
  await action(4);assert.ok((await data())['gonshchikPad.taxi.portrait']);
  await page.setViewportSize({width:667,height:375});
  await page.waitForFunction(()=>innerWidth>innerHeight&&getComputedStyle(document.getElementById('stick')).opacity==='0.65'&&parseFloat(getComputedStyle(document.getElementById('stick')).top)<innerHeight);
  await page.evaluate(()=>{document.getElementById('menu').style.display='none';document.getElementById('controls').style.display='flex'});
  const actual=await page.locator('#stick').boundingBox();
  console.log('game',actual);assert.ok(Math.abs(actual.width-108.8)<1&&Math.abs(actual.x-r.x)<1);
  await page.mouse.move(actual.x+85,actual.y+55);await page.mouse.down();
  assert.ok(await page.locator('#knob').evaluate(e=>e.style.transform.includes('translate')));await page.mouse.up();
  await open();await action(1);await action(4);assert.equal((await data())['gonshchikPad.drive.landscape'],undefined);
  assert.equal(Object.keys(await data()).length,2);assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
