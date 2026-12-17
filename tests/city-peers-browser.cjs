// All peer models, with no access to a real server or persistent garage.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function inspect(){
 const check=(val,msg)=>{if(!val)throw Error(msg)};
 const saved=JSON.stringify(localStorage),T=THREE,tx=window.__TX;
 const world=new T.Scene();tx.scene=world;tx.net={free:true,custom:{sz:1.1}};
 let rolling=0;
 const ids=['sport',...allVehicleVariants.map(v=>v.id)];
 const make=(car,look={})=>tx.buildPeer({car,look,id:'peer',name:'Guest',x:0,z:0});
 for(const id of ids){
  const r=make(id),m=r.m;
  check(r.full&&m.userData.id===id&&m.parent===world,'model '+id);
  check(r.top>0&&r.hl>0&&m.scale.x>0,'dimensions '+id);
  const q=m.userData.wheels?.find(w=>w.s&&w.r>0),x=q?.s.rotation.x;
  r.z=-.25;tx.rollPeer(r,.03);
  if(q){
   check(q.s.rotation.x<x,'forward '+id);
   r.z=.25;tx.rollPeer(r,.03);
   check(Math.abs(q.s.rotation.x-x)<.0001,'reverse '+id);
   r.z=50;tx.rollPeer(r,.03);
   check(Math.abs(q.s.rotation.x-x)<.0001,'correction '+id);
   rolling++
  }
  if(!q)console.log('No rolling hubs',id);
  showIndicators(m,3);check(m.getObjectByName('turnLamp'),'signals '+id);
  world.remove(m);r.tex.dispose();r.tag.material.dispose()
 }
 const colors=m=>{
  const out=[];m.traverse(o=>{if(o.isMesh)for(const mat of [].concat(o.material))if(mat.color)out.push(mat.color.getHex())});return out
 };
 const own=make('sport'),before=colors(own.m);
 const lime=PAINTS.find(p=>p.id==='pn_lime');
 const other=make('sport~2',{paint:lime.id,plate:{id:PLATES[0].id}});
 check(other.full&&other.m!==own.m,'duplicate car');
 check(colors(other.m).includes(lime.a),'peer paint');
 check(other.m.getObjectByName('plateMount'),'peer plate');
 check(JSON.stringify(before)===JSON.stringify(colors(own.m)),'matching car unchanged');
 const fallback=make('future-car');
 check(!fallback.full&&fallback.m.parent===world,'older client fallback');
 check(JSON.stringify(localStorage)===saved,'garage changed');
 return {count:ids.length,rolling}
}
const source=fs.readFileSync(process.argv[2]||'index.html','utf8')
 .replace('function nRemote(g){','TX.buildPeer=nRemote;TX.rollPeer=rollCityPeer;function nRemote(g){')
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.inspectCityPeers='+inspect.toString()+';\n})();');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:480,height:270},serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.text().includes('Shader Error'))errors.push(m.text().slice(0,180))});
  await page.routeWebSocket(/.*/,s=>s.close());
  await page.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:source,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>1;let seed=411;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
  await page.goto('http://localhost/',{timeout:120000});
  const report=await page.evaluate(()=>inspectCityPeers());console.log(JSON.stringify(report));assert.deepEqual(errors,[]);assert.equal(report.count,68);assert.ok(report.rolling>40);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
