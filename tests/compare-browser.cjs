// Two isolated garage profiles. Leave the player's actual garage and server untouched.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8');
function checks(mobile){
 const ok=(v,m)=>{if(!v)throw Error(m)};
 const get=id=>document.getElementById(id);
 get('garageBtn').click();
 const btn=get('compareCars');
 ok(btn.offsetWidth&&btn.textContent,'garage entry');
 const save=()=>['gonshchikTech','gonshchikOwnedCars','gonshchikEquippedCar','gonshchikCoins'].map(k=>localStorage.getItem(k)).join('|');
 const before=save();btn.click();
 const d=get('garageCompare'),[a,b]=d.querySelectorAll('select');
 const [current,stock]=d.querySelectorAll('button[aria-pressed]');
 const row=n=>[...d.querySelector('table').rows[n].cells].map(e=>e.textContent);
 ok(d.open&&row(2)[1]==='—'&&row(5)[1]==='—','starter cannot reach 100');
 ok(d.scrollWidth<=d.clientWidth+1,'no horizontal overflow');
 function pick(s,value){s.value=value;ok(s.value===value,value);s.dispatchEvent(new Event('change'))}
 pick(b,'it_panda');ok(row(3)[2].startsWith('48')&&row(6)[2].startsWith('750'),'Italy data');
 if(mobile){
  pick(a,'gtr');pick(b,'gtr~2');
  ok(row(1)[2].endsWith('↑')&&row(2)[2].endsWith('↑')&&row(5)[2].endsWith('↑'),'tuned copy');
  ok(row(9)[2]==='9 ↑','levels');
  stock.click();for(let i=1;i<=9;i++)ok(row(i)[2].endsWith('='),'stock '+row(i));
  current.click();ok(row(9)[2]==='9 ↑','return to current');
 }
 for(const opt of b.options){
  if(opt.disabled)continue;pick(b,opt.value);
  ok(!/NaN|undefined|Infinity/.test(d.querySelector('table').textContent),opt.value);
 }
 ok(d.scrollWidth<=d.clientWidth+1,'catalog width');
 ok(save()===before,'unchanged save');
 return {mobile,cars:b.options.length,labels:[btn.textContent,stock.textContent],width:d.clientWidth};
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{for(const mobile of [true,false]){
  const page=await browser.newPage({viewport:mobile?{width:667,height:375}:{width:1152,height:640},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)});
  await page.routeWebSocket(/.*/,s=>s.close());
  await page.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:source,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await page.addInitScript(m=>{
   window.requestAnimationFrame=()=>1;localStorage.setItem('gonshchikLang',m?'en':'ru');
   if(m){
    localStorage.setItem('gonshchikOwnedCars','["gtr","gtr~2"]');
    localStorage.setItem('gonshchikTech','{"gtr~2":{"engine":3,"brakes":3,"suspension":3}}');
   }
  },mobile);
  await page.goto('http://localhost/',{timeout:120000});
  console.log(await page.evaluate(checks,mobile));
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#garageCompare[open]').count(),0);
  assert.equal(await page.locator('#garagePage.active').count(),1);
  assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
