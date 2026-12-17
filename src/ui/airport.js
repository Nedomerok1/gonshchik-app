// Abandoned airfield, metres in the same coordinate system as the stunt ramps.
const airport=(()=>{
 const hangars=[[-222,10],[-158,10],[-94,10],[229,49]];
 const caches=[[-222,26,'Ремонтный отсек','Workshop'],[229,65,'Почтовый склад','Mail depot'],[275,-55,'Маяк','Beacon']];
 const runway=(x,z)=>Math.abs(x)<=280&&Math.abs(z+85)<=18;
 const drift=(x,z)=>(x-146)**2+(z-1)**2<=42**2;
 const paved=(x,z)=>runway(x,z)||drift(x,z)||Math.abs(x)<280&&z>-68&&z<88;
 function build(sc,sun,hemi,low){
  const sky=0xf4c6a1;
  sc.background=new THREE.Color(sky);sc.fog=new THREE.Fog(sky,low?85:125,low?244:380);
  hemi.color.setHex(0xddeeff);hemi.groundColor.setHex(0xaa8971);hemi.intensity=.94;
  sun.color.setHex(0xffdbad);sun.intensity=1.12;
  // A distant ridge stays beyond the playable fence even on the short mobile draw distance.
  const dome=new THREE.Mesh(new THREE.SphereGeometry(355,40,20),new THREE.ShaderMaterial({
   side:THREE.BackSide,depthWrite:false,
   vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
   fragmentShader:`varying vec3 dir;
    void main(){
     vec3 d=normalize(dir);
     vec3 col=mix(vec3(1.,.755,.54),vec3(.24,.49,.69),smoothstep(-.035,.38,d.y));
     float sd=length(d-normalize(vec3(1.,.117,-.31)));
     col+=vec3(1.,.73,.39)*(.29*exp(-7.*sd)+.73*(1.-smoothstep(.038,.042,sd)));
     float a=atan(d.z,d.x);
     float cloud=.215+.028*sin(4.*a)+.013*sin(12.*a);
     col=mix(col,vec3(1.,.85,.72),.45*smoothstep(.3,.95,sin(a*8.))*(1.-smoothstep(.002,.014,abs(cloud-d.y))));
     float h=.043+.026*sin(a*6.)+.017*cos(13.*a)+.007*sin(a*29.)+.003*sin(a*77.);
     col=mix(col,vec3(.655,.566,.56),1.-smoothstep(h-.003,h+.003,d.y));
     h=.012+.015*cos(a*12.)+.007*sin(a*31.)+.004*cos(51.*a);
     col=mix(col,vec3(.37,.414,.405),1.-smoothstep(h-.003,h+.003,d.y));
     gl_FragColor=vec4(col,1.);
    }`
  }));
  dome.frustumCulled=false;dome.renderOrder=-10;sc.add(dome);
  let seed=343;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const boxes=[],glow=[],obst=[];
  function slab(x,y,z,w,h,d,color,rz=0,ry=0,list=boxes){list.push([x,y,z,w,h,d,color,rz,ry])}
  const light=(x,y,z,w,h,d,color)=>slab(x,y,z,w,h,d,color,0,0,glow);
  const wall=(x,z,w,d,top)=>{
   const n=Math.ceil(Math.max(w,d)/1.25);
   for(let i=0;i<=n;i++)obst.push({x:x+(w>d?w*(i/n-.5):0),z:z+(d>=w?d*(i/n-.5):0),r:.56,top});
  };
  function batch(items,lit){
   const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),lit?new THREE.MeshBasicMaterial():new THREE.MeshLambertMaterial(),items.length);
   const o=new THREE.Object3D();
   items.forEach(([x,y,z,w,h,d,c,rz,ry],i)=>{
    o.position.set(x,y,z);o.rotation.set(0,ry,rz,'YXZ');o.scale.set(w,h,d);o.updateMatrix();
    m.setMatrixAt(i,o.matrix);m.setColorAt(i,new THREE.Color(c));
   });
   m.frustumCulled=false;m.receiveShadow=!lit;m.castShadow=!lit&&!low;sc.add(m);
  }
  const plate=(x,y,z,w,h,tex,ground=false,ry=0)=>{
   const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:tex,color:ground?0x868584:0xffffff,side:THREE.DoubleSide}));
   m.position.set(x,y,z);m.rotation.set(ground?-Math.PI/2:0,ry,0);m.receiveShadow=true;sc.add(m);
  };
  const lettering=(text,bg='#193843',ink='#ffde70')=>hTex(512,128,(g,w,h)=>{
   g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=ink;g.lineWidth=7;g.strokeRect(6,6,w-12,h-12);
   g.fillStyle=ink;g.textAlign='center';g.font='900 82px sans-serif';
   const arrow=/[→←↗]/.exec(text)?.[0];
   if(!arrow){g.fillText(text,w/2,94,w-38);return}
   const left=arrow==='←';
   g.fillText(text.replace(arrow,'').trim(),left?310:202,94,w-156);
   g.translate(left?68:444,64);g.rotate(left?Math.PI:arrow==='↗'?-.785:0);
   g.beginPath();g.moveTo(-37,0);g.lineTo(35,0);g.moveTo(2,-32);g.lineTo(35,0);g.lineTo(2,32);
   g.lineWidth=14;g.stroke();
  });
  function wear(g,w,h,n){
   for(let i=0;i<n;i++){g.fillStyle=rand()<.5?'#fff1':'#17171722';g.fillRect(rand()*w,rand()*h,1+rand()*7,rand()*3)}
   g.lineWidth=1.4;g.strokeStyle='#20232763';
   for(let i=0;i<n/290;i++){
    let x=rand()*w,y=rand()*h;g.beginPath();g.moveTo(x,y);
    for(let j=0;j<11;j++){x+=rand()*12-5;y+=rand()*5;g.lineTo(x,y)}g.stroke();
   }
  }
  const asphalt=hTex(512,512,(g,w,h)=>{
   g.fillStyle='#777771';g.fillRect(0,0,w,h);
   for(let i=0;i<512;i+=128){g.fillStyle='#393b414f';g.fillRect(i,0,2,h);g.fillRect(0,i,w,2)}
   wear(g,w,h,4000);
  });
  asphalt.wrapS=asphalt.wrapT=THREE.RepeatWrapping;asphalt.repeat.set(20,6);
  plate(0,.009,10,560,156,asphalt,true);
  const strip=hTex(low?2048:4096,256,(g,w,h)=>{
   g.fillStyle='#444953';g.fillRect(0,0,w,h);
   g.fillStyle='#dbd8c9';g.fillRect(0,9,w,4);g.fillRect(0,243,w,4);
   for(let x=0;x<w;x+=w/28)g.fillRect(x,125,w/56,6);
   for(const dir of [-1,1]){
    g.save();g.translate(dir===1?0:w,h/2);g.scale(dir,dir);
    for(let i=-5;i<=5;i++)if(i)g.fillRect(w*.014,i*19-5,w*.026,10);
    g.translate(w*.05,0);g.rotate(Math.PI/2);
    g.font='900 64px sans-serif';g.textAlign='center';g.fillText(dir===1?'09':'27',0,21);g.restore();
   }
   for(let i=0;i<40;i++){g.fillStyle='#10141920';g.fillRect(rand()*w,50+rand()*150,w*.06,2+rand()*3)}
   wear(g,w,h,7800);
  });
  plate(0,.018,-85,560,36,strip,true);
  for(let x=-279;x<=279;x+=9)for(const z of [-102,-68])light(x,.13,z,.52,.22,.52,Math.abs(x)>259?0xff4c2e:0xffedb4);
  for(const x of [-238,238]){
   for(const z of [-93,-77])slab(x,.024,z,.55,.008,13,0xffbb23);
   plate(x,2,-65,11,2.75,lettering(x<0?'09  →':'←  27'),false,Math.PI);
   wall(x,-65,10,1,3);
  }
  // A drop in lateral grip is confined to this painted practice circle.
  const apron=hTex(1024,1024,(g,w,h)=>{
   g.fillStyle='#535861';g.fillRect(0,0,w,h);wear(g,w,h,4900);
   for(const r of [130,294,469]){
    g.strokeStyle='#eac868';g.lineWidth=6;g.setLineDash(r===294?[36,25]:[]);
    g.beginPath();g.arc(512,512,r,0,7);g.stroke();
   }
   g.strokeStyle='#171d2445';g.lineWidth=10;
   for(let i=0;i<25;i++){g.beginPath();g.arc(430+rand()*158,428+rand()*164,90+rand()*289,rand()*4,4+rand()*4);g.stroke()}
   g.fillStyle='#ffdc81';g.font='900 64px sans-serif';g.textAlign='center';g.fillText('DRIFT',512,536);
  });
  plate(146,.019,1,92,92,apron,true);
  for(let i=0;i<32;i++)slab(146+42*Math.cos(i*Math.PI/16),.14,1+42*Math.sin(i*Math.PI/16),.49,.28,.49,i%2?0xffb341:0xf0ede2);
  const rust=0x995634,cream=0xc6bc9f,steel=0x415863;
  for(const [i,[x,z]] of hangars.entries()){
   for(const dir of [-1,1]){
    const xx=x+dir*22;
    slab(xx,5,z,.6,10,48,i%2?steel:0x617875);wall(xx,z,1,48,10);
    for(let j=-23;j<=23;j+=4)slab(xx,5,z+j,1,10,.36,j%3?rust:cream);
    slab(x+dir*16,5,z-24,12,10,.7,steel);wall(x+dir*16,z-24,12,1,10);
    for(let j=0;j<10;j++)slab(x+dir*(10.4+j*1.2),5,z-24.4,.15,10,.18,0x8a907d);
    slab(x+dir*11,12.6,z,22.9,.62,49,i%2?0x6f7777:0x6f8888,-dir*.24);
    for(let j=-24;j<=24;j+=6)slab(x+dir*11,12.13,z+j,22.9,.42,.33,rust,-dir*.24);
   }
   slab(x,6,z+24,45,12,1,steel);wall(x,z+24,44,1,12);
   slab(x,10.6,z-24,44,1.4,.7,rust);
   for(let j=-18;j<=18;j+=6)light(x+j,9,z+23.4,5,1.7,.2,0xffd38a);
   plate(x,11,z-24.6,13,3.25,lettering('H  0'+(i+1),'#334556','#e9eadc'),false,Math.PI);
   // Faded taxi line runs into the bay.
   for(let j=0;j<10;j++)slab(x,.021,z-46+j*6,.22,.008,3.8,0xeaae42);
  }
  // Taxiway markings and low directional boards face runway traffic.
  for(const [x,label] of [[-196,'H 01–03'],[-65,'JUMP'],[100,'DRIFT'],[198,'H 04']]){
   plate(x,1.75,-64,9,2.25,lettering(label+'  ↗'),false,-Math.PI/2);
   slab(x+.08,1.75,-64,.14,2.36,9.15,steel);wall(x,-64,1,9,3);
   for(let j=0;j<6;j++)slab(x-8,.021,-65+j*4,.35,.006,2.7,0xe5a223);
  }
  // Windows, radio antenna and beacon above the tower.
  const tx=-186,tz=-32;
  slab(tx,11,tz,8,22,8,cream);wall(tx-3.8,tz,1,8,23);wall(tx+3.8,tz,1,8,23);
  for(const k of [-4,4])wall(tx,tz+k,8,1,23);
  slab(tx,22,tz,17,1,14,steel);slab(tx,25,tz,14,5,11,0x254555);slab(tx,28,tz,17,1,14,rust);
  for(let i=-6;i<=6;i+=3)slab(tx+i,25,tz,.4,5,11.5,cream);
  slab(tx,32,tz,.28,9,.28,steel);light(tx,36.5,tz,.75,.7,.75,0xff3c19);
  plate(tx,16,tz-4.1,7,1.75,lettering('ATC'),false,Math.PI);
  const fuselage=new THREE.SphereGeometry(1,14,10);
  const hull=new THREE.MeshLambertMaterial({color:0xb6b5a7});
  const engine=new THREE.MeshLambertMaterial({color:0x274250});
  const oval=(x,y,z,w,h,d,mat)=>{
   const o=new THREE.Mesh(fuselage,mat);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=!low;sc.add(o)
  };
  for(const [x,z] of [[-148,-45],[90,65]]){
   // Disused twin-engine aircraft. Wings span the service lane above the car.
   oval(x,6.8,z,23,3.2,3.2,hull);
   oval(x-16,7.65,z,4.3,1.25,2.15,engine);
   slab(x,6.2,z,32,.28,5.72,rust);
   slab(x-1,6.1,z,7,.55,40,0xb0b4ac);slab(x+16,9.5,z,5,10,1,rust,-.31);
   slab(x+15,10,z,4,.45,14,cream);
   for(let j=-15;j<14;j+=2.5)slab(x+j,7.4,z,1.22,.96,6.35*Math.sqrt(1-(j/23)**2),0x264056);
   for(const dir of [-1,1]){
    oval(x-3,5.7,z+dir*11,4,1.55,1.55,engine);slab(x-7,5.7,z+dir*11,.26,4.8,.32,steel);
    slab(x,2.4,z+dir*6,.6,5,.6,steel);slab(x,.85,z+dir*6,1.6,1.7,1,0x292929);
    wall(x,z+dir*6,1,1,6);
   }
   slab(x-14,2,z,1,4,1,steel);wall(x-14,z,1,1,6);
  }
  for(const [x,z] of caches){
   for(let j=0;j<6;j++)slab(x+4,1+j*2,z,1.4,2,1.4,j%2?0xe0dfcd:0xd34a24);
   light(x+4,12.25,z,1.6,.8,1.6,0x67ffdd);wall(x+4,z,1,1,12);
  }
  for(const [x,z,w,d] of [[0,-115,600,1],[0,115,600,1],[-300,0,1,230],[300,0,1,230]]){
   slab(x,.7,z,w,1.4,d,0x807768);
   for(let j=-.5;j<=.5;j+=10/Math.max(w,d))slab(x+j*w,1.9,z+j*d,.32,4,.32,steel);
   slab(x,3.1,z,w,.12,d,steel);
  }
  for(let i=0;i<(low?220:600);i++){
   const x=rand()*580-290,z=rand()>.5?91+rand()*21:-106-rand()*8;
   slab(x,.43,z,.35,rand()*1.7+.35,.45,rand()>.5?0x766c41:0x8c863f,rand()-.5);
  }
  batch(boxes,false);batch(glow,true);return obst;
 }
 // Use the same speed as the vehicle's gauge. A run starts at rest, in the
 // signed western threshold box, facing along the strip.
 function measure(g,dt,throttle){
  const c=g.c,kmh=c.v*g.v.maxSpeed/c.st.vmax;
  const run=g.sprint||(g.sprint={phase:'idle',time:0,prev:0,target:g.v.maxSpeed>=110?100:g.v.maxSpeed>=65?60:30});
  const inside=runway(c.x,c.z)&&!c.air&&c.crash<=0;
  const atStart=inside&&c.x>=-271&&c.x<=-228&&-Math.sin(c.yaw)>.94;
  if(!inside||kmh<-.7||-Math.sin(c.yaw)<.8){
   run.phase='idle';run.time=0;
  }else if(atStart&&Math.abs(kmh)<.7&&throttle<=0){
   run.phase='ready';run.time=0;
  }else if(run.phase==='ready'&&throttle>0&&atStart)run.phase='running';
  if(run.phase==='running'){
   if(kmh>=run.target){
    run.time+=dt*Math.min(1,Math.max(0,(run.target-run.prev)/Math.max(.001,kmh-run.prev)));
    run.phase='done';
   }else if(kmh<.7&&throttle<=0){run.phase='idle';run.time=0}
   else run.time+=dt;
  }
  run.prev=kmh;return run
 }
 function reset(g){
  g.sprint=null;g.airportHint=0;
  const b=document.getElementById('airportBanner');
  if(b)b.hidden=true;g.until=0;
 }
 function tick(g,dt,inp){
  const c=g.c,b=document.getElementById('airportBanner');
  if(g.net?.spec||g.net?.over||g.over||g.t<0){b.hidden=true;return}
  if(!g.sprint&&Math.abs(c.v)<.1)measure(g,0,0);
  const run=measure(g,dt,inp.t);
  const found=g.airportSecrets||(g.airportSecrets=new Set());
  const idx=caches.findIndex(([x,z])=>Math.hypot(x-c.x,z-c.z)<7&&c.y<1);
  if(idx>=0&&!found.has(idx)){found.add(idx);g.lastCache=idx;g.until=g.t+4}
  if(g.airportHint>g.t&&g.airportPhase===run.phase)return;
  g.airportHint=g.t+.09;g.airportPhase=run.phase;
  const sprint='0–'+sv(run.target)+(SPU==='mph'?' mph':hvT(' км/ч',' km/h'));
  let line='';
  if(g.t<g.until){
   const item=caches[g.lastCache];
   line='✦ '+hvT(item[2],item[3])+' · '+found.size+'/'+caches.length;
  }else if(run.phase==='ready')line=sprint+' · '+hvT('Газ для старта','Accelerate to start');
  else if(run.phase==='running'||run.phase==='done')line=(run.phase==='done'?'✓ ':'')+sprint+' · '+run.time.toFixed(2)+hvT(' с',' s');
  else if(runway(c.x,c.z))line=hvT('ВПП 09 · Старт с западного края →','RWY 09 · Start at the west end →');
  else if(drift(c.x,c.z))line=hvT('Дрифт · скользкое покрытие','Drift · low grip');
  else if(hangars.some(([x,z])=>Math.abs(x-c.x)<22&&Math.abs(z-c.z)<24))line=hvT('Ангары · тайники ','Hangars · caches ')+found.size+'/'+caches.length;
  if(b.textContent!==line)b.textContent=line;
  b.hidden=!line;
 }
 return {build,measure,tick,reset,runway,drift,paved};
})();
