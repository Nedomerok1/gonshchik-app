// Render only a clean, isolated copy of the game. No player data or remote server.
const fs=require('node:fs'),http=require('node:http');
const source=fs.readFileSync('index.html','utf8'),three=fs.readFileSync('three.min.js');
const id=process.argv[2];
if(!id||!/^[a-z0-9_]+$/.test(id))throw Error('Pass a catalog ID');
function review(){
 const errors=[],results=[],photos=[],id=window.testID,unit=id+'~2';
 let step='boot';
 const ok=(a,s)=>{if(!a)throw Error(step+' '+s);results.push([step,s])};
 function save(name,c){
  const tmp=document.createElement('canvas');tmp.width=Math.min(700,c.width);
  tmp.height=Math.round(tmp.width*c.height/c.width);
  tmp.getContext('2d').drawImage(c,0,0,tmp.width,tmp.height);
  photos.push([id+'_'+name,tmp.toDataURL('image/jpeg',.89).split(',')[1]]);
 }
 try{
  const v=allVehicleVariants.find(x=>x.id===id),kind=id==='ural'?'ural_sidecar':id;
  ok(equippedUnit===unit&&equippedCar===id,'restored '+equippedUnit);
  const balance=coins;
  const news=document.getElementById('patchNotes'),popup=document.getElementById('patchDialog');
  ok(news&&news.dataset.new==='1','unread');
  news.click();
  ok(popup.open&&popup.textContent.includes(window.testBuild),'notes shown');
  ok(localStorage.getItem('gonshchikSeenNews')===window.testBuild,'read');
  popup.querySelector('button').click();
  ok(!popup.open&&document.getElementById('mapPage').classList.contains('active')&&!document.getElementById('paubergFreeChoice').classList.contains('txHideMap'),'demo');
  initAudio();
  for(const [key,n] of [['masterVolume',61],['ambientVolume',17]]){
   const slider=document.getElementById(key);slider.value=n;slider.dispatchEvent(new Event('input'));
   ok(JSON.parse(localStorage.getItem('gonshchikPlayerSettings'))[key]===n,'save '+key);
  }
  step='garage';
  showPage('garagePage');renderGarage();
  const button=document.getElementById('randomGarageCar');
  const prior=JSON.stringify([carKeys,tech,carPaints,carPlates]);
  ok(button&&button.textContent.length>0,'button label');
  button.click();ok(equippedUnit==='sport','no repeat including copies');
  button.click();ok([id,unit].includes(equippedUnit),'owned car');
  ok(localStorage.getItem('gonshchikEquippedCar')===equippedUnit,'saved');
  ok(JSON.stringify([carKeys,tech,carPaints,carPlates])===prior&&balance===coins,'unchanged inventory');
  selectUnit(unit);applyPlayerCar();renderGarage();
  for(const pick of ['sport',id,unit]){
   selectUnit(pick);applyPlayerCar();showGarageCar(pick);
   ok(player.children.length&&localStorage.getItem('gonshchikEquippedCar')===pick,'equip '+pick);
   if(pick!=='sport'){
    ok(player.children[0].userData.kind===kind,'body '+pick);
    ok(garagePreviewObject?.userData.kind===kind,'preview '+pick);
   }
  }
  ok(coins===balance,'balance');
  step='case';
  const pic=window.testCase(v);
  ok(pic?.width>0,'case image');save('case',pic);
  step='collection';
  const img=window.testBook(id,true);ok(img?.startsWith('data:image/png;base64,')&&img.length>2000,'collection photo');
  step='race';selectedMap='city';window.__mapLoad.busy=true;start();
  ok(running&&!paused,'running');
  for(const tod of ['day','night'])for(const fp of [false,true]){
   step=tod+(fp?'_driver':'_chase');currentTod=tod;applyMap();firstPerson=fp;
   speed=69;gas=true;brake=tod==='night';animate(last+16);animate(last+16);renderer.render(scene,camera);
   ok(player.children[0].visible===!fp,'camera');
   save(step,renderer.domElement);
  }
  ok(localStorage.getItem('gonshchikEquippedCar')===unit,'profile preserved');
 }catch(e){errors.push([step,String(e),String(e.stack).slice(0,550)])}
 const pre=document.createElement('pre');pre.id='report';pre.textContent=JSON.stringify({errors,results,photos});pre.hidden=true;document.body.append(pre);
}
const insertion='batchRoadside();\n})();';
if(!source.includes(insertion))throw Error('Main game scope missing');
const page=source.replace('function snapCar(v){','window.testCase=snapCar;function snapCar(v){')
 .replace('function snap(id,stock=false){','window.testBook=snap;function snap(id,stock=false){')
 .replace(insertion,()=> 'batchRoadside();\nwindow.addEventListener("load",'+review.toString()+');\n})();')
 .replace('<head>','<head><script>window.testBuild="v'+JSON.parse(fs.readFileSync("version.json")).build+'";window.testID="'+id+'";localStorage.setItem("gonshchikOwnedCars",JSON.stringify([testID,testID+"~2"]));localStorage.setItem("gonshchikEquippedCar",testID+"~2");window.requestAnimationFrame=()=>1;window.addEventListener("error",e=>document.title=e.message+" line "+e.lineno)</script>');
const server=http.createServer((req,res)=>{
 res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; connect-src 'none'");
 if(req.url==='/'){res.setHeader('Content-Type','text/html;charset=utf-8');return res.end(page)}
 if(req.url==='/three.min.js'){res.setHeader('Content-Type','text/javascript');return res.end(three)}
 res.writeHead(404).end();
});
server.listen(0,'127.0.0.1',async()=>{
 let browser;
 try{
  const [width,height]=(process.env.VIEWPORT||'844,390').split(',').map(Number);
  browser=await require('playwright').chromium.launch({
   executablePath:process.env.CHROME||'/usr/bin/chromium',
   args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
  });
  const tab=await browser.newPage({viewport:{width,height},hasTouch:width<=844,isMobile:width<=844});
  tab.on('pageerror',e=>console.warn('Page error',e.message));
  await tab.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'commit'});
  const {results,errors,photos}=JSON.parse(await tab.locator('#report').textContent({timeout:220000}));
  for(const row of results)console.log('QA:mesh '+JSON.stringify(row));
  for(const e of errors)console.error('QA:problem '+JSON.stringify(e));
  for(const [id,img] of photos){
   if(!/^\w+$/.test(id)||!/^\/9j\/[a-zA-Z0-9+/]+=*$/.test(img))throw Error('invalid sheet');
   fs.mkdirSync('fleet-shots',{recursive:true});fs.writeFileSync('fleet-shots/'+id+'.jpg',Buffer.from(img,'base64'));
   if(process.env.PRINT_SHEETS)for(const line of img.match(/.{1,2800}/g))console.log('sheet-'+id+' '+line);
  }
  console.log('QA:totals',results.length,errors.length,photos.length);
  if(errors.length||photos.length!==5||!photos.length)process.exitCode=1;
 }finally{await browser?.close();server.close()}
});
