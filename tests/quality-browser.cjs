const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{for(const mobile of [true,false]){
  const page=await browser.newPage({viewport:mobile?{width:667,height:375}:{width:1100,height:640},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:2,serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)});
  await page.routeWebSocket(/.*/,s=>s.close());
  await page.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:source,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await page.addInitScript(m=>{
   window.requestAnimationFrame=()=>1;
   localStorage.setItem('gonshchikLang',m?'en':'ru');
   if(!m)localStorage.setItem('gonshchikGfx','{"q":"medium","shadow":false,"fps":false}');
  },mobile);
  await page.goto('http://localhost/',{timeout:120000});
  const result=await page.evaluate(mobile=>{
   const get=id=>document.getElementById(id);
   get('settingsBtn').click();
   if(mobile)document.querySelectorAll('#settingsPage .phTabs button')[2].click();
   const el=get('gfxAuto'),shown=!!el.offsetWidth,auto=__PF.auto;
   const ratios=['low','medium','high'].map(q=>{document.querySelector('[data-q='+q+']').click();return __PF.main.getPixelRatio()});
   el.click();
   const cfg=JSON.parse(localStorage.getItem(mobile?'gonshchikMobileGfx':'gonshchikGfx'));
   return {shown,auto,ratios,cfg,label:get('gfxAutoLabel').textContent};
  },mobile);
  console.log(result);assert.equal(result.shown,true);assert.equal(result.auto,mobile);assert.equal(result.cfg.auto,!mobile);
  assert.deepEqual(result.ratios.slice(0,2),[.75,1]);assert.ok(result.ratios[2]>1);
  assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
