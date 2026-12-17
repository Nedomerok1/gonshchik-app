// Solo overtaking maps. The traffic simulation keeps its usual three lanes.
function roadStylePay(map,base,unit,online){
 if(online||base<=0||!Number.isFinite(base))return 0;
 const slot=({miami:'tint',tokyo:'neon',dubai:'rim'})[map];
 if(slot){
  const part=stylePart(slot,carStyles[unit]?.[slot]);
  return part&&styleFits(unit,slot)&&styleStock[part.id]>0?Math.floor(base*.05):0;
 }
 if(map==='pass'&&PAINTS.some(p=>p.id===carPaints[unit]))return Math.floor(base*.05);
 if(map==='autobahn'&&PLATES.some(p=>p.id===carPlates[unit]))return Math.floor(base*.05);
 return 0;
}
const scenicRoads=(()=>{
 const routes={autobahn:{name:'НЕМЕЦКИЙ АВТОБАН',en:'GERMAN AUTOBAHN',icon:'🇩🇪',
  hint:'Разделённые полосы, эстакады и ветряки. Установи номер на машину и получи +5% за дистанцию.',
  tip:'Divided highway, overpasses and wind farms. Fit a plate for +5% distance pay.',
  reward:['Автобан · номер +5%','Autobahn · plate +5%'],grass:0x293e1f,asphalt:0x1a1d24,build:autobahn},
  pass:{name:'ГОРНЫЙ СЕРПАНТИН',en:'MOUNTAIN PASS',icon:'🏔️',
   hint:'Извилистая дорога среди заснеженных вершин. Установи окрас и получи +5% за дистанцию.',
   tip:'Winding roads and snowy peaks. Apply a paint finish for +5% distance pay.',
   reward:['Серпантин · окрас +5%','Mountain Pass · paint +5%'],grass:0x2c4629,asphalt:0x1f242b,build:mountainSection},
  miami:{name:'МАЙАМИ',en:'MIAMI',icon:'🌴',warm:true,
   hint:'Пляж и отели Оушен-драйв. Установи тонировку и получи +5% за дистанцию.',
   tip:'Ocean Drive beach and hotels. Tint your windows for +5% distance pay.',
   reward:['Майами · тонировка +5%','Miami · tint +5%'],grass:0xa07849,asphalt:0x1c242e,build:miami},
  dubai:{name:'ДУБАЙ',en:'DUBAI',icon:'🏙️',warm:true,
   hint:'Башни, золотые ворота и метро. Установи диски и получи +5% за дистанцию.',
   tip:'Towers, golden gates and an elevated metro. Fit custom rims for +5% distance pay.',
   reward:['Дубай · диски +5%','Dubai · rims +5%'],grass:0x986f4b,asphalt:0x141a23,build:dubai},
  tokyo:{name:'НОЧНОЙ ТОКИО',en:'TOKYO BY NIGHT',icon:'🌃',tod:'night',
   hint:'Неон и яркие вывески среди ночных башен. Установи подсветку днища и получи +5% за дистанцию.',
   tip:'Neon signs and city lights after dark. Fit underglow for +5% distance pay.',
   reward:['Токио · неон +5%','Tokyo · underglow +5%'],grass:0x12192d,asphalt:0x101329,build:tokyo}};
 const len=60;
 let active=null;
 const cards=new Map(),worlds=new Map();
 function makeWorld(route){
  const root=new THREE.Group(),parts=[],spin=[],cars=[],labels=new Map(),shared={};
  const low=deviceMode==='phone',solid=new THREE.MeshLambertMaterial(),unlit=new THREE.MeshBasicMaterial();
  const cube=new THREE.BoxGeometry(1,1,1),cone=new THREE.ConeGeometry(1,1,7);
  let seed=4307;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function batch(group,geometry,material,items){
   if(!items.length)return;
   const m=new THREE.InstancedMesh(geometry,material,items.length),p=new THREE.Object3D();
   items.forEach(([x,y,z,w,h,d,c,rz,ry],i)=>{
    p.position.set(x,y,z);p.scale.set(w,h,d);p.rotation.set(0,ry||0,rz||0,'YXZ');p.updateMatrix();
    m.setMatrixAt(i,p.matrix);m.setColorAt(i,new THREE.Color(c));
   });
   m.receiveShadow=material===solid;m.frustumCulled=false;group.add(m);
  }
  function sign(group,x,y,z,w,h,text,draw){
   if(!labels.has(text)){
    const cv=document.createElement('canvas');cv.width=768;cv.height=192;draw(cv.getContext('2d'));
    const t=new THREE.CanvasTexture(cv);t.anisotropy=4;
    labels.set(text,new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t})));
   }
   const mesh=labels.get(text).clone();mesh.position.set(x,y,z);group.add(mesh);return mesh;
  }
  for(let i=0;i<6;i++){
   const group=new THREE.Group(),boxes=[],lights=[],trees=[];
   const box=(...v)=>boxes.push(v),lit=(...v)=>lights.push(v);
   const fir=(x,z,h)=>{
    box(x,.22*h,z,.28,h*.44,.28,0x49392c);
    trees.push([x,h*.58,z,h*.255,h*.92,h*.255,[0x0c2418,0x0c2b1b,0x182f13][Math.floor(rand()*3)]]);
   };
   route.build({i,shared,group,box,lit,fir,sign,low,rand,spin,cars,cube,batch,solid,unlit});
   batch(group,cube,solid,boxes);batch(group,cube,unlit,lights);batch(group,cone,solid,trees);
   group.position.z=-i*len;root.add(group);parts.push(group);
  }
  for(const m of cars)root.add(m);
  const w={root,parts,cars,spin};
  if(route===routes.pass)w.pass=createPass(w);
  scene.add(root);return w;
 }
 function autobahn({i,group,box,lit,fir,sign,low,rand,spin,cars,cube,batch,solid,unlit}){
  const dark=0x354351,rail=0x72828c,white=0xe5e5d8;
  // A physically separate opposite carriageway, shoulders and steel median.
  box(-13,-.17,0,10,.23,len,0x181f24);
  box(7.58,-.17,0,2.18,.23,len,0x222933);
  box(-7.28,-.17,0,1.65,.23,len,0x242c36);
  for(const x of [-17.7,-8.45,-6.34,6.34])box(x,-.025,0,.14,.025,len,white);
  for(let j=-25;j<30;j+=10)box(-13,-.025,j,.15,.025,5,white);
  for(const x of [-18.3,-7.45,8.85]){
   box(x,.64,0,.19,.27,len,rail);box(x,.37,0,.14,.08,len,dark);
   for(let j=-27;j<30;j+=6)box(x,.29,j,.14,.77,.15,dark);
   for(let j=-26;j<30;j+=20){
    box(x,1.03,j,.17,.84,.2,white);box(x,1.22,j,.19,.27,.23,0x141b25);
    lit(x,1.23,j+.124,.11,.085,.025,x>0?0xfff3cd:0xffaf32);
   }
  }
  for(const dir of [-1,1]){
   const side=dir<0?18:9;
   for(let j=0;j<(low?12:24);j++)fir(dir*(side+4+rand()*22),rand()*60-30,4+rand()*9);
   if(i%2===1){
    const x=dir*(side+24+rand()*7);
    box(x,10,-8,.82,22,.82,white);
    box(x,11,-8,.88,1.3,.88,0xc4342d);box(x,21,-8,1.5,1.5,3,white);
    const rotor=new THREE.Group(),blades=[];
    rotor.position.set(x,21,-6.2);group.add(rotor);spin.push(rotor);
    for(let k=0;k<3;k++){
     const a=k*Math.PI*2/3;
     for(const [r,l,w,c] of [[4.9,10,.83,white],[10.4,1.2,.78,0xc33d32]])
      blades.push([-Math.sin(a)*r,Math.cos(a)*r,0,w,l,.25,c,a]);
    }
    batch(rotor,cube,solid,blades);
   }
  }
  if(i===2||i===5){
   box(-4,6,0,52,1.15,7,0x92999a);box(-4,6.78,0,52,.4,7.05,dark);
   for(const x of [-20,-7.4,10.8])box(x,2.68,0,1,5.8,5.4,0x858985);
   for(let j=-29;j<22;j+=2.5)box(j,7.32,3.25,.09,.97,.08,rail);
   box(-4,7.8,3.25,52,.09,.08,rail);
  }
  if(i===1||i===4){
   for(const x of [-7.45,9.05])box(x,3.37,0,.28,6.85,.38,rail);
   box(.8,6.7,0,17,.34,.48,rail);
   const title=i===1?'Frankfurt':'Kassel';
   sign(group,0,6.45,.28,13.8,3.45,title,g=>{
    g.fillStyle='#064c9f';g.fillRect(0,0,768,192);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(5,5,758,182);
    g.fillStyle='white';g.font='bold 58px Arial';g.fillText(title,40,77);
    g.font='bold 38px Arial';g.fillText('A 5',542,69);g.strokeRect(519,26,112,55);
    for(const x of [142,384,626]){
     g.beginPath();g.moveTo(x,164);g.lineTo(x,104);g.moveTo(x-21,129);g.lineTo(x,104);g.lineTo(x+21,129);g.stroke()
    }
   });
  }
  if(i===0||i===3){
   for(let j=0;j<10;j++){
    box(10,1.79,j*6-27,.4,4.2,5.91,j%2?0x557e81:0x477378);
    box(9.7,1.8,j*6-27,.16,4.25,.16,rail);
   }
  }
  for(let n=0;n<2;n++){
   const m=new THREE.Group(),truck=n===1&&i%3===0;
   const paint=[0x9e2529,0x23488a,white,0x658491,0x44464d,0xd7a72c][(i+n)%6];
   const body=[[0,.64,0,1.91,.83,4.35,paint],[0,1.25,-.18,1.64,.64,2.47,0x263544],[0,1.6,-.18,1.72,.11,2.55,paint]];
   if(truck)body.push([0,1.85,-4.25,2.36,3.19,7.7,0xb5b9b9],[0,1.14,1,2.29,2.3,2.73,paint],[0,2.1,1.7,2.19,1.12,1.4,0x274052]);
   for(const x of [-.92,.92])for(const z of [-1.4,1.4])body.push([x,.31,z,.24,.67,.68,0x15191e]);
   batch(m,cube,solid,body);
   batch(m,cube,unlit,[-.67,.67].map(x=>[x,.76,truck?2.38:2.18,.45,.2,.08,0xffefd7]));
   m.position.set(n?-15.31:-10.51,0,-i*len+n*24);
   cars.push(m);
  }
 }
 function show(){
  if(active?.pass){road.visible=true;groundMesh.visible=true}
  if(active)active.root.visible=false;
  active=null;
  const item=routes[selectedMap];
  for(const mesh of straightWalks)mesh.visible=!item;
  if(!item)return;
  if(!worlds.has(selectedMap))worlds.set(selectedMap,makeWorld(item));
  active=worlds.get(selectedMap);active.root.visible=true;
  for(const list of [buildings,props,cityObjects,bridges,curbs,cityFill,vFill,villageObjects])for(const o of list)o.visible=false;
  if(active.pass){road.visible=groundMesh.visible=false;for(const o of dashes)o.visible=false}
  road.material.color.setHex(item.asphalt);groundMat.color.setHex(item.grass);
  scene.fog.near=48*TOD[currentTod].fog;scene.fog.far=184*TOD[currentTod].fog;
 }
 function tick(move,dt){
  if(!active||paused||!running)return;
  const total=len*active.parts.length;
  for(const p of active.parts){
   p.position.z+=move;
   if(p.position.z>55)p.position.z-=total;
   p.visible=p.position.z>=-224;
  }
  if(active.pass)active.pass.update(move);
  for(const m of active.spin)m.rotation.z+=.6*dt;
  for(const m of active.cars){
   m.position.z+=move+dt*19;
   if(m.position.z>42)m.position.z-=total;
   m.visible=m.position.z>=-208;
  }
 }
 function refresh(){
  for(const [key,{button,card}] of cards){
   const on=selectedMap===key;
   card.classList.toggle('active',on);
   button.textContent=lang==='en'?(on?'SELECTED':'SELECT'):(on?'ВЫБРАНА':'ВЫБРАТЬ');
  }
 }
 for(const [key,r] of Object.entries(routes)){
  const card=document.createElement('div');
  card.id=key+'MapChoice';card.className='mapChoice';
  card.innerHTML='<div class="mapEmoji">'+r.icon+'</div><div class="mapInfo"><b>'+r.name+'</b><small>'+r.hint+'</small></div><button type="button" id="select_'+key+'"></button>';
  EN[r.name]=r.en;EN[r.hint]=r.tip;
  if(lang==='en'){card.querySelector('b').textContent=r.en;card.querySelector('small').textContent=r.tip}
  const button=card.querySelector('button');
  $('circusMapChoice').before(card);
  button.onclick=()=>{
   selectedMap=key;
   try{localStorage.setItem('gonshchikMap',key)}catch{}
   refreshMapPicker();uiSound();start();
  };
  cards.set(key,{button,card});
 }
 return {get pass(){return active?.pass},routes,show,tick,refresh};
})();
{const prior=applyMap;applyMap=function(){prior.apply(this,arguments);scenicRoads.show()}}
{const prior=refreshMapPicker;refreshMapPicker=function(){prior.apply(this,arguments);scenicRoads.refresh()}}
