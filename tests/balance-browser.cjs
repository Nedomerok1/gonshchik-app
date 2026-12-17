// Simulate dry straight runs in an isolated tab. Never edit the player's real garage.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
function runFleet(){
 const rows=[],ok=(val,msg)=>{if(!val)throw Error(msg)};
 const profiles=[starterSpec,...allVehicleVariants];
 const seen=JSON.stringify(localStorage);
 for(const v of profiles){
  const id=v.id||'sport',key=id;
  let last=null;
  for(let level=0;level<=3;level++){
   const label=id+'/'+level;
   tech[key]={engine:level,brakes:level,suspension:level};
   equippedCar=id;equippedUnit=key;
   selectedMap='winter';running=false;
   const stats=window.compareBalance(key,v,false),d=__dyno.measure(key);
   ok(d&&d.cap===stageSpeed(v,level),label+' cap');
   const round=(x,n)=>x==null?null:+x.toFixed(n);
   ok(round(d.t100,2)===stats.sprint&&round(d.brake,1)===stats.braking,label+' disagrees');
   ok((d.cap>=100)===(d.t100!=null)&&(d.cap>=200)===(d.t200!=null),label+' threshold');
   ok(Number.isFinite(d.ttop)&&d.ttop>0&&d.trace.every(([t,s])=>Number.isFinite(t+s)),label+' top '+JSON.stringify([d.cap,d.ttop,d.trace.at(-1),v.maxSpeed,v.__acc]));
   // Reproduce the 60 Hz road integration independently of the stand's estimate.
   selectedMap='city';running=true;
   const layout=driveLayout(v),dt=1/60,cap=driveLimit(v);
   let speed=0,t=0,metres=0,quarter=null,sprint=null;
   while(t<150&&(quarter==null||cap>=100&&sprint==null)){
    const acc=realAccel(v,speed)*enginePower()*drivePull(layout,speed,0,0);
    speed=Math.min(cap,speed+dt*acc);metres+=.8*speed/3.6*dt;t+=dt;
    if(quarter==null&&metres>=400)quarter=t;
    if(sprint==null&&speed>=100)sprint=t
   }
   ok(quarter!=null,label+' 400m');
   let stop=null;
   if(sprint!=null){
    ok(Math.abs(d.t100-sprint)<.05,label+' acceleration '+d.t100+' vs '+sprint);
    speed=100;stop=0;
    const decel=34.2*brakeMul();
    ok(decel>0,label+' brake force');
    while(speed>0){speed=Math.max(0,speed-decel*dt);stop+=.8*speed/3.6*dt}
    ok(Math.abs(d.brake-stop)<.20,label+' braking '+d.brake+' vs '+stop)
   }
   if(last){
    ok(last.cap<cap&&last.q>=quarter,label+' speed or distance regression');
    if(last.brake!=null)ok(last.brake>d.brake&&last.sprint>=d.t100,label+' tuning')
   }
   last={cap,q:quarter,brake:d.brake,sprint:d.t100};
   rows.push([id,v.name||'Стартовая машина',level,cap,round(sprint,2),round(d.t100,2),round(quarter,2),round(stop,2),round(d.brake,2),round(d.ttop,2)]);
   running=false
  }
 }
 ok(seen===JSON.stringify(localStorage),'changed save');
 return rows
}
const html=fs.readFileSync('index.html','utf8')
 .replace('const compareBtn=document.createElement','window.compareBalance=comparisonStats;const compareBtn=document.createElement')
 .replace('batchRoadside();\n})();',()=> 'batchRoadside();\nwindow.runFleet='+runFleet.toString()+';\n})();');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:640,height:360},serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.routeWebSocket(/.*/,s=>s.close());
  await page.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({body:html,contentType:'text/html'});
   if(r.request().url()==='http://localhost/three.min.js')return r.fulfill({path:'three.min.js',contentType:'text/javascript'});
   return r.abort()
  });
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
  await page.goto('http://localhost/',{timeout:120000});
  const rows=await page.evaluate(()=>runFleet());
  assert.equal(rows.length,272);assert.equal(new Set(rows.map(r=>r[0])).size,68);
  assert.deepEqual(errors,[]);
  if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(rows));
  console.log('68 vehicles, 272 dry runs, garage and dyno OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
