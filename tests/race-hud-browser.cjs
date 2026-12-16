// Exercise real track, goals and taxi frames, counting DOM child replacements.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function rideCheck(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const mo=new MutationObserver(()=>{});
 const watch=el=>mo.observe(el,{childList:true,subtree:true,characterData:true});
 const changes=()=>mo.takeRecords().filter(r=>r.type==='childList').length;
 window.__mapLoad.busy=true;
 try{
  selectedMap='track';start();check(running,'track');
  trkUiT=0;trkTick(0,.02);goalsRender();
  check(trkTable.children.length===6&&goalsBox.children.length>=2,'rows');
  watch(trkTable);watch(goalsBox);
  for(let j=0;j<100;j++){trkUiT=0;trkTick(0,.01);goalsRender()}
  const track=changes();mo.disconnect();
  if(typeof drawTrackRows==='function'){
   check(!track,'changed '+track);
   const a={id:'a',d:30,me:1},b={id:'b',n:'<i>X</i>',d:32,c:0x333333,on:true};
   drawTrackRows(trkTable,[b,a],30,{});
   const row=trkTable.firstElementChild;
   check(!row.querySelector('i')&&row.textContent.includes('<i>X</i>')&&row.lastChild.textContent==='+2','name');
   b.left=true;drawTrackRows(trkTable,[a,b],30,{a:{time:2}},true);
   check(row===trkTable.firstElementChild&&row.lastChild.textContent==='🏁'&&row.nextSibling.lastChild.textContent==='left','finish');
   b.left=false;b.on=false;drawTrackRows(trkTable,[b],30,{});
   check(row.lastChild.textContent==='⚠'&&!row.style.color&&!row.style.opacity,'disconnect');
   drawTrackRows(trkTable,[b],30,{b:{time:7.5}});
   check(row.lastChild.textContent==='🏁 7.5 с','time');
   const g={need:5,rw:10,d:{get:s=>s.v}};
   drawRunGoals(goalsBox,[g],{v:3},()=>'<goal>');const ref=goalsBox.firstChild;
   check(ref.lastChild.textContent==='3/5','goal progress');g.done=true;
   drawRunGoals(goalsBox,[g],{v:6},()=>'цель');
   check(ref===goalsBox.firstChild&&ref.textContent==='✅ цель+10','completed');
  }
  $('pause').click();$('home').click();
  const tx=window.__TX;tx.start();check(tx.on,'taxi');
  const orig=renderer.render;renderer.render=()=>{};
  let taxi;
  try{tx.sampleFrame();for(const k of ['timer','dist','stats'])watch(tx.panel[k]);
   for(let j=0;j<20;j++)tx.sampleFrame();
   taxi=changes();
   if(typeof raceText==='function')check(!taxi,'taxi replacements '+taxi)
  }finally{mo.disconnect();renderer.render=orig;tx.exit()}
  return {track,taxi}
 }finally{window.__mapLoad.busy=false}
}
const source=fs.readFileSync(process.argv[2]||'index.html','utf8')
 .replace('function frame(){const now=performance.now(),dt=', 'TX.sampleFrame=frame;TX.panel=hud;function frame(){const now=performance.now(),dt=')
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.runHudTest='+rideCheck.toString()+';\n})();');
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
  const report=await page.evaluate(()=>runHudTest());console.log(report);assert.ok(report.track>=0&&report.taxi>=0);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
