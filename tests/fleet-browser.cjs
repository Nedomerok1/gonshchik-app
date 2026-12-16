// Render only a clean, isolated copy of the game. No player data or remote server.
const fs=require('node:fs'),http=require('node:http'),{spawn}=require('node:child_process');
const source=fs.readFileSync('index.html','utf8'),three=fs.readFileSync('three.min.js');
function review(){
 const results=[],photos=[],errors=[];
 try{
 const T=THREE,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 r.outputEncoding=T.sRGBEncoding;
 const w=244,h=154;r.setSize(w,h,false);
 const world=new T.Scene(),eye=new T.PerspectiveCamera(32,w/h,.01,120);
 world.background=new T.Color(0x454f60);
 world.add(new T.HemisphereLight(0xffffff,0x9daac6,1.18));
 for(const [x,y,z,int] of [[-5,6,-3,1.14],[3,4,6,.83]]){
  const l=new T.DirectionalLight(0xfff7ef,int);l.position.set(x,y,z);world.add(l);
 }
 const ids=['sport',...allVehicleVariants.map(v=>v.id)];
 const picked=ids;
 for(const id of ids)try{
  const v=allVehicleVariants.find(x=>x.id===id),m=garageModel(v,id,{});
  m.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(m),size=box.getSize(new T.Vector3()),cen=box.getCenter(new T.Vector3());
  if(!Number.isFinite(size.length())||size.length()<.3)throw Error('empty or invalid bounds');
  if(['brown','samara','niva','vaz2107','moto_ducati'].includes(id)){
   const H=m.userData.headLamp;
   if(!H?.integrated||!Number.isFinite(H.z))throw Error('No integrated headlights');
   if(id!=='moto_ducati'&&(Math.abs(box.min.y)>.007||m.userData.wheels.length!==4))throw Error('Wheel contact '+box.min.y);
   const traffic=garageModel(v,id,{});
   addTrafficLights(traffic);
   if(traffic.userData.fx.length!==2||traffic.userData.fx.some(l=>Math.abs(l.position.x)!==H.x))throw Error('Traffic lights');
  }
  const data=[id,...[size.x,size.y,size.z,box.min.y].map(n=>+n.toFixed(3)),v&&(v.ck||v.look)&&!isFormulaId(id)&&!hasCustomCabin(v)?'no-set':''];
  results.push(data);
  if(!picked.includes(id))continue;
  const out=document.createElement('canvas'),p=out.getContext('2d');
  out.width=w*4;out.height=h*2;world.add(m);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,d=Math.max(size.y*2.15,size.length()*1.285);
   eye.position.set(cen.x+Math.sin(a)*d,cen.y+(.13+(i%2)*.21)*d,cen.z-Math.cos(a)*d);
   eye.lookAt(cen);r.render(world,eye);
   p.drawImage(r.domElement,(i%4)*w,Math.floor(i/4)*h);
  }
  world.remove(m);
  photos.push([id,out.toDataURL('image/jpeg',.83).split(',')[1]]);
 }catch(e){errors.push([id,String(e),String(e.stack).slice(0,400)])}
 }catch(e){errors.push(['startup',String(e),String(e.stack).slice(0,400)])}
 const pre=document.createElement('pre');pre.id='report';
 pre.textContent=JSON.stringify({errors,results,photos});document.body.replaceChildren(pre);
}
const insertion='batchRoadside();\n})();';
if(!source.includes(insertion))throw Error('Main game scope missing');
const page=source.replace(insertion,()=> 'batchRoadside();\nwindow.addEventListener("load",'+review.toString()+');\n})();')
 .replace('<head>','<head><script>window.requestAnimationFrame=()=>1;window.addEventListener("error",e=>document.title=e.message+" line "+e.lineno)</script>');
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
   if(process.env.PRINT_SHEETS)for(const line of img.match(/.{1,2800}/g))console.log('sheet-'+id+' '+line);
  }
  console.log('QA:totals',results.length,errors.length,photos.length);
  if(errors.length||new Set(results.map(r=>r[0])).size!==68||!photos.length)process.exitCode=1;
 });
});
