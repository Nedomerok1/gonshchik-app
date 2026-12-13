// Render only a clean, isolated copy of the game. No player data or remote server.
const fs=require('node:fs'),http=require('node:http'),{spawn}=require('node:child_process');
const source=fs.readFileSync('index.html','utf8'),three=fs.readFileSync('three.min.js');
function review(){
 const errors=[],results=[],photos=[],id='moto_ducati',unit=id+'~2';
 let step='boot';
 const ok=(a,s)=>{if(!a)throw Error(step+' '+s);results.push([step,s])};
 const road=(name)=>{const c=renderer.domElement,tmp=document.createElement('canvas');tmp.width=650;tmp.height=Math.round(650*c.height/c.width);tmp.getContext('2d').drawImage(c,0,0,tmp.width,tmp.height);photos.push([name,tmp.toDataURL('image/jpeg',.82).split(',')[1]])};
 try{
  ok(equippedUnit===unit&&equippedCar===id,'restored '+equippedUnit);
  ok(player.getObjectByName('moto_ducatiExterior'),'loaded in player');
  const balance=coins;
  step='garage';
  showPage('garagePage');renderGarage();
  for(const pick of ['sport',id,unit]){
   selectUnit(pick);applyPlayerCar();showGarageCar(pick);
   ok(player.children.length&&localStorage.getItem('gonshchikEquippedCar')===pick,'equip '+pick);
   if(pick!=='sport'){
    ok(player.getObjectByName('moto_ducatiExterior'),'body '+pick);
    if(garagePreviewObject)ok(garagePreviewObject.getObjectByName('moto_ducatiExterior'),'preview '+pick);
   }
  }
  ok(coins===balance,'balance');
  step='race';selectedMap='city';window.__mapLoad.busy=true;start();
  ok(running&&!paused,'running');
  for(const tod of ['day','night'])for(const fp of [false,true]){
   step=tod+(fp?'_rider':'_rear');currentTod=tod;applyMap();firstPerson=fp;
   speed=69;gas=true;animate(last+16);animate(last+16);renderer.render(scene,camera);
   ok(player.children[0].visible===!fp&&bikeCockpit.visible===fp,'camera');
   road(step);
  }
  ok(localStorage.getItem('gonshchikEquippedCar')===unit,'profile preserved');
  firstPerson=true;currentTod='day';applyMap();
  for(const target of ['ny_sleigh','ny_elka','ny_ginger','ny_deer','ny_comet','ny_bolid','fx_emerald']){
   step=target;selectUnit(target);applyPlayerCar();speed=111;gas=false;
   animate(last+16);renderer.render(scene,camera);
   const key=target==='fx_emerald'?'emerald':target;
   ok(fxCk.visible&&fxCk.userData.l===key&&fxCkSets[key].visible,'first person');
   road(target);
   camera.rotateY(Math.PI);fxCk.rotation.y=-Math.PI;
   renderer.render(scene,camera);road(target+'_rear');
   fxCk.rotation.y=0;camera.rotateY(-Math.PI);
  }
  selectUnit(unit);applyPlayerCar();animate(last+16);ok(!fxCk.visible&&bikeCockpit.visible,'back to Ducati');
 }catch(e){errors.push([step,String(e),String(e.stack).slice(0,550)])}
 const pre=document.createElement('pre');pre.id='report';pre.textContent=JSON.stringify({errors,results,photos});document.body.replaceChildren(pre);
}
const insertion='batchRoadside();\n})();';
if(!source.includes(insertion))throw Error('Main game scope missing');
const page=source.replace(insertion,()=> 'batchRoadside();\nwindow.addEventListener("load",'+review.toString()+');\n})();')
 .replace('<head>','<head><script>localStorage.setItem("gonshchikOwnedCars",JSON.stringify(["moto_ducati","moto_ducati~2"]));localStorage.setItem("gonshchikEquippedCar","moto_ducati~2");window.requestAnimationFrame=()=>1;window.addEventListener("error",e=>document.title=e.message+" line "+e.lineno)</script>');
const server=http.createServer((req,res)=>{
 res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; connect-src 'none'");
 if(req.url==='/'){res.setHeader('Content-Type','text/html;charset=utf-8');return res.end(page)}
 if(req.url==='/three.min.js'){res.setHeader('Content-Type','text/javascript');return res.end(three)}
 res.writeHead(404).end();
});
server.listen(0,'127.0.0.1',()=>{
 const ch=spawn(process.env.CHROME||'google-chrome',['--headless','--disable-background-networking','--enable-unsafe-swiftshader','--use-angle=swiftshader','--window-size=844,390','--dump-dom','http://127.0.0.1:'+server.address().port+'/'],{timeout:240000});
 let dom='',err='';ch.stdout.on('data',b=>dom+=b);ch.stderr.on('data',b=>{err=(err+b).slice(-1800)});
 ch.on('error',e=>{server.close();throw e});
 ch.on('close',code=>{
  server.close();
  const data=dom.match(/<pre id="report">([^<]+)<\/pre>/);
  if(!data)throw Error('Chrome '+code+' '+dom.match(/<title>(.*?)<\/title>/)?.[1]+' '+err);
  const {results,errors,photos}=JSON.parse(data[1].replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&'));
  for(const row of results)console.log('QA:mesh '+JSON.stringify(row));
  for(const e of errors)console.error('QA:problem '+JSON.stringify(e));
  for(const [id,img] of photos){
   if(!/^\w+$/.test(id)||!/^\/9j\/[a-zA-Z0-9+/]+=*$/.test(img))throw Error('invalid sheet');
   fs.mkdirSync('fleet-shots',{recursive:true});fs.writeFileSync('fleet-shots/'+id+'.jpg',Buffer.from(img,'base64'));
   for(const line of img.match(/.{1,2800}/g))console.log('sheet-'+id+' '+line);
  }
  console.log('QA:totals',results.length,errors.length,photos.length);
  if(errors.length||photos.length!==18||!photos.length)process.exitCode=1;
 });
});
