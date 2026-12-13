const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const THREE=require('../three.min.js');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const html=read('index.html');
test('Published HTML matches build metadata and every inline script parses',()=>{
 const v=JSON.parse(read('version.json'));
 assert.ok(html.includes("GAME_BUILD = 'v"+v.build+"'"));
 assert.equal(require('node:crypto').createHash('sha256').update(html).digest('hex'),v.sha256);
 for(const script of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(script[1]);
});
test('Mobile instances follow moving parents, skip hidden maps and restore originals',()=>{
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,2,.1,100);
 const root=new THREE.Group(),geo=new THREE.BoxGeometry(1,1,1);
 scene.add(root);root.position.z=-10;
 for(let i=0;i<6;i++){
  const mesh=new THREE.Mesh(i===2?new THREE.BoxGeometry(2,3,4):geo,new THREE.MeshStandardMaterial({color:0xff0000+i}));
  mesh.position.x=i;
  root.add(mesh);
 }
 root.children[4].visible=false;
 root.children[5].material.transparent=true;
 const src=html.slice(html.indexOf('function batchRoadside('),html.indexOf('function garageFrame('));
 vm.runInNewContext(src+';batchRoadside()',{THREE,scene,renderer:{capabilities:{isWebGL2:true}},
   cityObjects:[root],props:[],buildings:[],villageObjects:[]});
 const batch=scene.children.find(o=>o.isInstancedMesh);
 function frame(){
  scene.updateMatrixWorld();cam.updateMatrixWorld();
  scene.onBeforeRender(null,scene,cam);
  scene.__restoreBatches();
 }
 frame();assert.equal(batch.count,4);
 const color=new THREE.Color();batch.getColorAt(3,color);
 assert.equal(color.getHex(),root.children[3].material.color.getHex());
 assert.equal(root.children[4].visible,false);
 assert.equal(root.children[0].visible,true);
 root.position.z=-8;frame();
 const matrix=new THREE.Matrix4();batch.getMatrixAt(2,matrix);
 assert.deepEqual(matrix.elements,root.children[2].matrixWorld.clone().scale(new THREE.Vector3(2,3,4)).elements);
 root.visible=false;frame();assert.equal(batch.count,0);
 root.visible=true;root.position.x=500;frame();assert.equal(batch.count,0);
});
test('Offline installation stores only one game and keeps unrelated caches',async()=>{
 const handlers={},deleted=[];let files;
 vm.runInNewContext(read('sw.js'),{self:{addEventListener:(key,f)=>handlers[key]=f,skipWaiting(){},clients:{claim(){}}},
  caches:{open:async()=>({addAll:list=>files=list}),keys:async()=>['other','gonshchik-v1','gonshchik-v2'],delete:k=>deleted.push(k)}});
 for(const key of ['install','activate']){let task;handlers[key]({waitUntil:p=>task=p});await task}
 assert.equal(files.filter(f=>f==='index.html'||f==='./').length,1);
 assert.deepEqual(deleted,['gonshchik-v1']);
});

test('Main menu prioritizes three driving actions and retains every other section',()=>{
 const ids=fragment=>[...fragment.matchAll(/<button [^>]*id="(\w+)"/g)].map(m=>m[1]);
 const home=ids(html.slice(html.indexOf('<section id="mainPage"'),html.indexOf('<section id="profilePage"')));
 assert.ok(html.includes("$('garageBtn').insertAdjacentElement('afterend', btn)"));
 home.splice(2,0,'onlineBtn');
 assert.deepEqual(home,['play','garageBtn','onlineBtn','profileBtn','shopBtn','marketBtn','settingsBtn','devBtn','bookBtn','questBtn','eventBtn']);
 assert.ok(!/navMore|homeMore/.test(html));
 for(const id of home.filter(k=>k!=='onlineBtn'))assert.equal(html.split('id="'+id+'"').length,2,id);
});

test('light startup on constrained phones and complete loading screen assets',()=>{
 const light=vm.runInNewContext(html.slice(html.indexOf('function constrainedPhone('),html.indexOf(' PF.lightStart='))+'constrainedPhone');
 for(const nav of [{deviceMemory:4},{hardwareConcurrency:2},{connection:{saveData:true}}])assert.ok(light(nav));
 assert.ok(!light({})&&!light({deviceMemory:8,hardwareConcurrency:8}));
 const pics=vm.runInNewContext(html.slice(html.indexOf('const LS_IMG='),html.indexOf('const LS_VID='))+';LS_IMG');
 for(const [key,src] of Object.entries(pics)){
  assert.match(src,/^data:image\/(webp|jpeg);base64,/);
  if(key.endsWith('_t')&&key!=='fx1_t')assert.ok(pics[key.slice(0,-2)]);
 }
});

test('Home Screen layout restores the root after rotation, resume and keyboard dismissal',()=>{
 const start=html.indexOf("if(document.documentElement.classList.contains('iosStandalone'))");
 const source=html.slice(start,html.indexOf(" addEventListener('orientationchange'",start));
 const win=new EventTarget(),doc=new EventTarget(),viewport=new EventTarget();
 win.visualViewport=viewport;
 doc.documentElement={classList:{contains:()=>true}};
 let y=60,frame,settled;
 win.scrollTo=(x,top)=>{y=top};
 vm.runInNewContext(source,{window:win,document:doc,innerWidth:844,innerHeight:390,
  canvas:{style:{width:'844px',height:'390px'}},
  requestAnimationFrame:fn=>{frame=fn;return 1},setTimeout:fn=>{settled=fn},clearTimeout(){}});
 frame();
 assert.equal(y,0);
 for(const [target,name] of [[win,'orientationchange'],[win,'pageshow'],[doc,'visibilitychange'],[viewport,'scroll']]){
  y=60;frame=null;target.dispatchEvent(new Event(name));frame();assert.equal(y,0);
 }
 doc.activeElement={matches:()=>true};
 y=60;viewport.dispatchEvent(new Event('resize'));frame();settled();assert.equal(y,60);
 doc.activeElement=null;
 win.dispatchEvent(new Event('focusout'));frame();assert.equal(y,0);
 y=60;settled();assert.equal(y,0);
});

test('Frame pacing holds 60 Hz on high refresh displays and recovers after a stall',()=>{
 const source=html.slice(html.indexOf('var ra=window.requestAnimationFrame'),html.indexOf(' /* ---------- 3) все 3D'));
 assert.ok(source.length>0&&source.length<3000);
 for(const hz of [60,90,120,144,165,240]){
  let next,count=0;
  const window={requestAnimationFrame:fn=>{next=fn;return 1}};
  vm.runInNewContext(source,{window,PF:{},isPhone:()=>false});
  function frame(){count++;window.requestAnimationFrame(frame)}
  window.requestAnimationFrame(frame);
  for(let i=0;i<hz*5;i++)next(i*1000/hz);
  assert.ok(Math.abs(count-300)<=1,hz+' Hz: '+count);
  const before=count;
  next(7000);next(7004);assert.equal(count,before+1);
 }
});

test('Resolution adapts to sustained load and respects display and arena limits',()=>{
 const PF={dyn:1.5,auto:true,inGame:()=>true},context={PF,innerWidth:844,innerHeight:390,isPhone:()=>true,
  document:{addEventListener(){}},window:{devicePixelRatio:3},setInterval:fn=>context.step=fn,
  mainR:{__pfWant:2,setPixelRatio(){}}};
 const a=html.indexOf(' PF.prFor=function'),b=html.indexOf(' var okWin=0,lastPh');
 vm.runInNewContext(html.slice(a,html.indexOf(' function R(p)',a))+html.slice(b,html.indexOf(' /* ---------- 6)',b)),context);
 const sample=(n,ms)=>{for(let i=0;i<n;i++){PF.ft=Array(Math.round(1000/ms)).fill(ms);context.step()}};
 sample(4,50);assert.equal(PF.prFor(2,true),1.5);
 context.window.__mapLoad={busy:true};sample(12,50);assert.equal(PF.dyn,1.5);
 context.window.__mapLoad.busy=false;sample(5,50);assert.equal(PF.prFor(2,true),1.35);
 sample(29,1000/60);assert.equal(PF.prFor(2,true),1.35);
 sample(2,1000/60);assert.ok(Math.abs(PF.dyn-1.45)<1e-6);
 sample(60,50);assert.equal(PF.prFor(2,true),.75);
 PF.auto=false;sample(40,50);assert.equal(PF.prFor(2,true),2);
 PF.auto=true;sample(400,1000/60);
 assert.equal(PF.prFor(2,true),1.85);
 PF.arenaLimit=1.25;assert.equal(PF.prFor(2,true),1.25);
 delete PF.arenaLimit;
 context.isPhone=()=>false;
 PF.dyn=2;sample(5,40);assert.equal(PF.dyn,1.85);
 PF.inGame=()=>false;sample(40,16);assert.equal(PF.dyn,1.85);
 PF.inGame=()=>true;PF.ft=[7000];context.step();assert.equal(PF.dyn,1.85);
 for(let i=0;i<3;i++){PF.ft=[2000];context.step()}
 assert.ok(Math.abs(PF.dyn-1.7)<1e-6);
 context.innerWidth=3840;context.innerHeight=2160;
 assert.ok(PF.prFor(2,true)**2*3840*2160<=4100001);
 assert.equal(PF.prFor(1.5,false),1.5);
});
