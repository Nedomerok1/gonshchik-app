// Isolated browser run. Only the local game and bundled Three.js are served.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const source=fs.readFileSync('index.html','utf8').replace('batchRoadside();\n})();',`batchRoadside();
window.navTest={
 result(){showRunResult('Finish',1200,90,20,false)},
 balance(){return coins},
 race(){selectedMap='city';window.__mapLoad.busy=true;start();window.__mapLoad.busy=false},
 state(){return {paused,running}}
};
})();`);
async function run(browser,mobile){
 const tab=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1152,height:640},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
 const errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.routeWebSocket(/.*/,socket=>socket.close());
 await tab.route('**/*',route=>{
  const url=route.request().url();
  if(url==='http://localhost/')return route.fulfill({contentType:'text/html',body:source});
  if(url==='http://localhost/three.min.js')return route.fulfill({path:'three.min.js',contentType:'text/javascript'});
  return route.abort();
 });
 await tab.addInitScript(phone=>{
  localStorage.setItem('gonshchikLang',phone?'en':'ru');
  if(phone)localStorage.setItem('gonshchikOwnedCars','["ural","ural~2"]');
  // Stop the expensive renderer while retaining DOM animation frames.
  const raf=requestAnimationFrame;
  window.requestAnimationFrame=f=>f.name==='animate'?1:raf(f);
 },mobile);
 await tab.goto('http://localhost/',{timeout:100000});
 const click=selector=>tab.locator(selector).evaluate(e=>e.click());
 const active=()=>tab.evaluate(()=>document.querySelector('.page.active')?.id);
 const frames=()=>tab.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 assert.equal(await tab.evaluate(()=>!!window.navTest),true,errors.join('\n'));
 await frames();
 const back=async()=>{
  if(!mobile)return tab.keyboard.press('Escape');
  assert.ok(await tab.evaluate(()=>history.state?.gxBack));
  await tab.evaluate(()=>new Promise(resolve=>{
   window.addEventListener('popstate',()=>resolve(),{once:true});history.back();
  }));
  await frames();
 };
 // The moving shine extends beyond the clipped button and inflates scrollWidth.
 const shine=await tab.addStyleTag({content:'#mainPage #homeDeck #play::after{display:none!important}'});
 const menu=await tab.locator('#homeDeck>button').evaluateAll(list=>list.filter(e=>e.offsetWidth).map(e=>{
  const {left,top,right,bottom}=e.getBoundingClientRect();
  return {id:e.id,label:e.innerText,inView:left>=0&&top>=0&&right<=innerWidth+1&&bottom<=innerHeight+1,overflow:e.scrollWidth-e.clientWidth};
 }));
 await shine.evaluate(e=>e.remove());
 assert.equal(menu.length,await tab.locator('#eventBtn').isVisible()?11:10);
 for(const e of menu)assert.ok(e.inView&&e.overflow<=1,JSON.stringify(e));
 assert.equal(menu[2].label,mobile?'ONLINE':'ОНЛАЙН');
 await click('#questBtn');assert.equal(await active(),'questPage');
 await click('#questBack');assert.equal(await active(),'mainPage');
 await click('#garageBtn');await frames();await click('.passBtn');
 assert.equal(await tab.locator('dialog[open]').count(),1);
 await back();await frames();
 assert.equal(await tab.locator('dialog[open]').count(),0);
 assert.equal(await active(),'garagePage');
 await back();assert.equal(await active(),'mainPage');
 await click('#settingsBtn');await frames();
 if(mobile){
  await click('#installGuide');assert.equal(await tab.locator('#a2Ov').count(),1);
  await back();assert.equal(await active(),'settingsPage');
  assert.equal(await tab.locator('#a2Ov').count(),0);
 }
 const scroll=()=>tab.evaluate(()=>['#menu .modal','#settingsPage'].map(q=>document.querySelector(q).scrollTop));
 await tab.evaluate(()=>{for(const q of ['#menu .modal','#settingsPage'])document.querySelector(q).scrollTop=110});
 const position=await scroll();
 assert.ok(position.some(v=>v>0));
 await click('#devFromSettings');await frames();assert.equal(await active(),'devPage');
 await back();await frames();
 assert.equal(await active(),'settingsPage');assert.deepEqual(await scroll(),position);
 await back();
 const setRide=key=>tab.evaluate(key=>localStorage.setItem('gonshchikLastSoloRide',key),key);
 const balance=await tab.evaluate(()=>navTest.balance());
 await setRide('desert');await click('#play');
 assert.equal(await tab.locator('#repeatRide').isVisible(),false);
 assert.ok(await tab.locator('#quickRide span').innerText());
 await click('#repeatRide');assert.equal(await active(),'modePage');
 assert.equal(await tab.evaluate(()=>navTest.balance()),balance);
 assert.equal(await tab.locator('dialog[open]').count(),0);
 await click('#modeBack');
 await tab.evaluate(()=>navTest.race());await back();
 assert.deepEqual(await tab.evaluate(()=>navTest.state()),{running:false,paused:true});
 assert.equal(await active(),'pausePage');
 await click('#home');
 assert.equal(await tab.evaluate(()=>localStorage.getItem('gonshchikLastSoloRide')),'city');
 await tab.locator('#play').click({timeout:90000});
 assert.match(await tab.locator('#repeatRide').innerText(),mobile?/city/i:/город/i);
 await tab.locator('#repeatRide').click({timeout:90000});
 await tab.waitForFunction(()=>navTest.state().running,null,{timeout:90000});
 await tab.waitForSelector('#mapLoad',{state:'hidden'});
 await back();assert.equal(await active(),'pausePage');
 await click('#home');console.log({mobile,position,repeatClicks:2});
 const result=await tab.evaluate(()=>{
  const before=navTest.balance();navTest.result();
  const skip=document.querySelector('#skipCount');skip.click();skip.click();
  const details=document.querySelector('#runBreakdown'),closed=!details.open;
  details.querySelector('summary').click();
  return {closed,opened:details.open,total:document.querySelector('#result').textContent.includes('+110'),same:before===navTest.balance()};
 });
 assert.deepEqual(result,{closed:true,opened:true,total:true,same:true});
 await back();assert.equal(await active(),'mainPage');
 await tab.emulateMedia({reducedMotion:'reduce'});
 await tab.evaluate(()=>navTest.result());assert.equal(await tab.locator('#skipCount').count(),0);
 assert.deepEqual(errors,[]);await tab.close();
}
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{for(const mobile of [false,true])await run(browser,mobile)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
