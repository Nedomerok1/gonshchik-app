// Four roadside bays placed on open ground along the outer streets of Pauberg.
const cityWash=(()=>{
 const sites=[],wet=[],tracks=[],seconds=4;
 let active=null,elapsed=0,marker=null,spray=null,notice='',progress=null,unit=null;
 const text=(ru,en)=>lang==='en'?en:ru;
 function place(x,z){
  const sign=Math.sign(z);
  for(let n=0;n<190;n++){
   const px=x+(n%2?1:-1)*Math.ceil(n/2),pz=z+sign*12;
   if(isWater(px,pz)||C.xs.some(a=>Math.abs(a-px)<20))continue;
   if(TX.trees.some(t=>Math.abs(t.x-px)<10&&Math.abs(t.z-pz)<7))continue;
   let clear=true;
   for(let i=-9;i<=9;i+=3)for(let j=0;j<=17;j+=1)if(!isFree(px+i,z+sign*j,.5))clear=false;
   if(!clear)continue;
   const edge=nearestOnEdges(px,z);
   if(!edge||edge.d>.1)continue;
   sites.push({x:px,z:pz,s:edge.s,e:edge.e,wash:true});return;
  }
 }
 function build(scene){
  const last=C.N-2;
  for(const x of [-435,380])for(const z of [C.zs[1],C.zs[last]])place(x,z);
  const frame=new GB(),blue=col(0x0b6090),white=col(0xf1fafc),teal=col(0x14dfdd),base=col(0x264751);
  const signs=new THREE.MeshBasicMaterial({map:lmSignTex('АВТОМОЙКА  /  CAR WASH','#006b84'),side:THREE.DoubleSide});
  const plane=new THREE.PlaneGeometry(8,1.25);
  for(const {x,z} of sites){
   frame.flat(x-8,x+8,z-4.6,z+4.6,.046,base);
   for(const side of [-1,1]){
    const a=z+side*3.5;
    frame.flat(x-8,x+8,a-.12,a+.12,.058,teal);
    for(const i of [-5.8,5.8]){
     frame.box(x+i-.27,x+i+.27,0,6.1,a-.27,a+.27,blue);
     frame.box(x+i-.31,x+i+.31,.55,1.1,a-.31,a+.31,white);
     frame.box(x+i-.31,x+i+.31,2.1,5.3,a-.31,a+.31,teal);
    }
    frame.box(x-6.15,x+6.15,5.6,6.5,a-.35,a+.35,blue);
    const board=new THREE.Mesh(plane,signs);
    board.position.set(x,6.1,a+side*.38);
    if(side<0)board.rotation.y=Math.PI;
    scene.add(board);
   }
   for(const i of [-5.8,0,5.8]){
    frame.box(x+i-.24,x+i+.24,5.62,5.93,z-3.5,z+3.5,white);
    frame.box(x+i-.19,x+i+.19,5.5,5.62,z-3.2,z+3.2,teal);
   }
   for(let i=-6;i<=6;i+=.6)frame.flat(x+i,x+i+.13,z-.65,z+.65,.06,blue);
  }
  scene.add(frame.mesh(new THREE.MeshLambertMaterial({vertexColors:true})));
  // Deterministic puddles. Do not consume random numbers shared by traffic or navigation.
  const pools=new GB();
  for(const e of C.edges){
   if(e.forest){tracks.push(e);continue}
   if(e.bridge||e.id%8!==2||e.len<52)continue;
   const p=laneP(e.id,e.id%3?1:-1,e.len*.56);
   const dx=e.hz?4.4:1.8,dz=e.hz?1.8:4.4;
   wet.push({x:p.x,z:p.z,dx,dz});
   for(let j=0;j<16;j++){
    const pt=a=>[p.x+dx*Math.cos(a),.056,p.z+dz*Math.sin(a)];
    pools.quad([[p.x,.056,p.z],pt((j+1)*PI/8),pt((j+.5)*PI/8),pt(j*PI/8)],0,1,0,col(j%4===0?0x56707e:0x455f6c));
   }
  }
  scene.add(pools.mesh(new THREE.MeshLambertMaterial({vertexColors:true})));
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(360*3),3));
  spray=new THREE.Points(geo,new THREE.PointsMaterial({color:0xbceeff,size:.16,transparent:true,opacity:.86,depthWrite:false}));
  spray.visible=false;spray.frustumCulled=false;scene.add(spray);
 }
 function animate(site){
  spray.position.set(site.x,0,site.z);spray.visible=true;
  const points=spray.geometry.attributes.position;
  for(let i=0;i<points.count;i++){
   const t=(i*.618+elapsed*1.45)%1;
   points.setXYZ(i,(i%3-1)*5.8*(1-t*.9)+Math.sin(i*17)*t*1.5,5.5*(1-t*t),((i*37)%99-49)*.061);
  }
  points.needsUpdate=true;
 }
 function paint(g,size,mini){
  for(const site of sites){
   g.save();g.translate(C.mX(site.x),C.mZ(site.z));
   if(mini)g.rotate(-S.th);
   g.scale(size,size);
   g.fillStyle='#00364d';g.strokeStyle='#5bf3ff';g.lineWidth=1.8;
   g.beginPath();g.arc(0,0,11,0,2*PI);g.fill();g.stroke();
   g.fillStyle='#64edff';g.beginPath();g.moveTo(0,-7);g.bezierCurveTo(3,-3,6,0,5,3);g.bezierCurveTo(3,8,-3,8,-5,3);g.bezierCurveTo(-6,0,-3,-3,0,-7);g.fill();
   if(!mini&&size<=5.3){
    g.font='bold 11px system-ui';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#092737';
    const name=text('Мойка','Wash'),y=site.z<0?-20:20;g.strokeText(name,0,y);g.fillStyle='#e4fdff';g.fillText(name,0,y);
   }
   g.restore();
  }
 }
 function canRoute(){return S.free&&!S.giants&&!TX.net?.spec&&!TX.net?.race&&!TX.net?.duel&&!TX.net?.ride}
 function configure(){
  const btn=document.getElementById('txWashRoute');
  btn.hidden=!canRoute()||!sites.length;
  btn.textContent=marker?text('УБРАТЬ МОЙКУ','CLEAR WASH'):text('К МОЙКЕ','CAR WASH');
  btn.onclick=()=>{
   if(marker)marker=null;
   else{
    let best=Infinity;
    for(const site of sites){
     const d=route(S.x,S.z,site).len;
     if(d<best){marker=site;best=d}
    }
   }
   S.route=null;S.routeT=0;openMap(false);
  };
 }
 function reset(){
  active=marker=unit=null;elapsed=0;notice='';
  if(spray)spray.visible=false;
  if(progress)progress.hidden=true;
 }
 function tick(dt){
  const d=window.__dirt;
  if(!spray||!d)return;
  const found=!S.crashed&&!TX.net?.spec&&!TX.net?.tri&&!TX.net?.ride&&!S.giants&&
    sites.find(p=>Math.abs(p.x-S.x)<5.4&&Math.abs(p.z-S.z)<3.1);
  if(!found||active!==found||unit!==equippedUnit||Math.abs(S.v)>.45){
   elapsed=0;spray.visible=false;if(progress)progress.hidden=true;
  }
  active=found;unit=equippedUnit;
  if(!found){notice='';return}
  if(marker===found){marker=null;S.route=null;S.routeT=0}
  if(!d.get(unit)){
   if(notice!=='clean')hud.toast(text('Машина чистая','Car is clean'));
   notice='clean';return
  }
  if(Math.abs(S.v)>.45){
   if(notice!=='stop')hud.toast(text('Остановись под струями на 4 секунды','Stop under the jets for 4 seconds'));
   notice='stop';return
  }
  if(!progress){
   progress=document.createElement('div');progress.id='txWashProgress';progress.setAttribute('role','status');
   progress.style.cssText='position:absolute;left:50%;top:29%;transform:translateX(-50%);color:white;border:1px solid #7ceaff;background:#05354eef;border-radius:16px;padding:9px 17px;font:bold 15px system-ui;white-space:nowrap;pointer-events:none';
   hud.root.append(progress);
  }
  elapsed+=dt;animate(found);progress.hidden=false;notice='washing';
  const label=text('Автомойка','Car wash')+' · '+Math.min(100,Math.floor(elapsed*100/seconds))+'%';
  if(progress.textContent!==label)progress.textContent=label;
  if(elapsed>=seconds){
   d.clean(unit);spray.visible=false;progress.hidden=true;notice='clean';elapsed=0;
   hud.toast(text('Мойка завершена','Wash complete'));
  }
 }
 function rate(x,z){
  if(wet.some(p=>Math.abs(p.x-x)<p.dx&&Math.abs(p.z-z)<p.dz&&((p.x-x)/p.dx)**2+((p.z-z)/p.dz)**2<1))return 5;
  if(x<-660)for(const e of tracks){
   const a=C.nodes[e.a],dx=x-a.x,dz=z-a.z,t=dx*e.dx+dz*e.dz;
   if(t>=0&&t<=e.len&&Math.abs(dx*e.dz-dz*e.dx)<RW+1)return 1.2;
  }
  return 0;
 }
 return {build,paint,configure,reset,tick,rate,get target(){return canRoute()?marker:null}};
})();
