 // Пряничный экспресс. Колея, колёсная база и радиус прежнего хэтчбека.
 const gingerAxles=[-1.023,1.023].map(z=>({x:.77,z,r:.33,w:.196,rim:.209,arch:.426,cream:true}));
 function gingerBody(color){
  const kit=panelTools(color);
  const {body,aero,lip,paint,piano,carbon,black,seam,chrome,glass,mesh,ruby,led,stop,amber,
   put,box,oval,grid,line,select,inset,ring,script,sign}=kit;
  Object.assign(paint,{roughness:.36,metalness:.22,envMapIntensity:.46});
  glass.opacity=.86;glass.envMapIntensity=.6;
  const icing=mat(0xffecd1,.55,.06),candy=mat(0xb00612,.26,.18),gold=mat(0xd9963e,.28,.52);
  const beam=led.clone(),running=ruby.clone(),lens=glass.clone();
  icing.side=T.DoubleSide;
  lens.opacity=.23;lens.color.setHex(0x657381);
  running.emissive.setHex(0xff1805);running.emissiveIntensity=0;
  const F=-1.514,A=-.719,B=1.475,R=1.526,belt=.894,sill=.199;
  const sec=profile([
   [F,.747,.754,.82,.836],[-1.36,.853,.826,.861,.883],[-1.03,.884,.883,.899,.932],
   [A,.868,.903,.957,.953],[-.32,.841,.91,.952,.961],[.23,.837,.909,.966,.967],
   [.71,.856,.923,.98,.987],[1.06,.884,.94,.993,1.011],[1.32,.864,.918,.967,.974],
   [B,.804,.876,.921,.938],[R,.765,.83,.889,.909]
  ]);
  const crown=(z,u)=>mix(sec(z,3),sec(z,4),Math.sin(Math.min(u/.79,1)*PI*.5)**2)
    -(sec(z,4)-sec(z,2))*(1-Math.sqrt(1-clamp((u-.79)/.21)**2));
  const width=(z,y)=>sec(z,1)-.047*clamp((sec(z,2)-y)/.63)**2+.009*Math.exp(-((y-.77)**2)/.004);
  const bulge=(z,u,y)=>(1-u**4)*((z===F?.177:.128)+.057*(1-u*u)+.043*Math.exp(-((y-.366)**2)/.008)
    -.059*clamp((y-.659)/.235)**2);
  const skin=fastbackSkin(kit,gingerAxles,{F,A,B,R,belt,sill,sec,crown,compact:true});
  const roof=profile([
   [A,crown(A,0),crown(A,belt),sec(A,1)*belt,0],[-.51,1.159,1.11,.743,.059],
   [-.218,1.446,1.381,.68,.069],[-.096,1.522,1.462,.667,.045],[.28,1.584,1.512,.68,0],
   [.824,1.591,1.521,.679,-.012],[1.131,1.549,1.483,.67,-.031],[1.269,1.431,1.38,.682,-.032],
   [1.4,1.122,1.091,.72,-.023],[B,crown(B,0),crown(B,belt),sec(B,1)*belt,0]
  ]);
  box(black,[0,.214,0],[1.245,.03,3.12]);
  const plaque=script('GINGER',68,104,true);
  const sweets=[candy,mat(0x068062,.25,.16),gold].map(m=>{
   const bulb=m.clone();bulb.emissive.copy(m.color);bulb.emissiveIntensity=0;return bulb;
  });
  // Объёмная снежинка из глазури на капоте.
  const snow=(x,z)=>[x,crown(z,Math.abs(x)/sec(z,1))+.009,z];
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   const point=(r,w=0)=>snow(r*Math.cos(a)+w*Math.sin(a),-1.082+r*Math.sin(a)-w*Math.cos(a));
   line(icing,.012,[point(0),point(.09),point(.209)],2);
   line(icing,.009,[point(.167,-.053),point(.116),point(.167,.053)],2);
  }
  for(const s of [-1,1]){
   const side=(z,y,d=0)=>[s*(width(z,y)+d),y,z];
   const face=(z,u,y,d=0)=>[s*u*mix(sec(z,1),width(z,y),u**4),y,z+Math.sign(z)*(bulge(z,u,y)+d)];
   const front=(...p)=>face(F,...p),rear=(...p)=>face(R,...p);
   const top=(z,u,d=0)=>{
    const y=crown(z,u);
    return [s*u*sec(z,1),y+d,z+Math.sign(z)*bulge(z<0?F:R,u,y)*clamp((Math.abs(z)-1.22)/(Math.abs(z<0?F:R)-1.22))**3];
   };
   skin(s,side,face,top);
   for(const {z,r,arch} of gingerAxles){
    grid(black,32,1,(u,v)=>[s*.629,mix(sill,r+arch*Math.sin(PI*u),v),z+arch*Math.cos(PI*u)]);
    line(carbon,.016,range(27).map(t=>side(z+arch*Math.cos(t*PI),r+arch*Math.sin(t*PI),.006)));
    line(icing,.008,range(27).map(t=>side(z+(arch+.024)*Math.cos(t*PI),r+(arch+.024)*Math.sin(t*PI),.006)));
   }
   const {canopy,pillar,pane}=fastbackGlass(grid,s,top,roof,A,B,belt);
   for(const [a,b,m,w] of [[A,-.674,piano,1],[-.674,-.151,glass,.946],[-.151,-.092,piano,1],
    [-.092,1.192,icing,1],[1.192,1.23,piano,1],[1.23,1.441,glass,.868],[1.441,B,paint,1]]){
    pane(a,b,0,w,m,13,12);
    if(w<1)pane(a,b,w,1,paint,4,11);
   }
   for(const [a,b,m] of [[A,-.579,paint],[-.579,.395,glass],[.395,.479,piano],[.479,1.191,glass],[1.191,B,paint]]){
    grid(m,18,7,(u,v)=>pillar(mix(a,b,u),v));
   }
   for(const k of [0,1])line(piano,.014,range(26).map(t=>pillar(mix(-.575,1.197,t),k,.002)));
   for(const z of [-.579,.398,.476,1.187])line(piano,.014,range(7).map(t=>pillar(z,t,.003)));
   // Волнистая кромка глазури с разными по высоте каплями.
   grid(icing,64,4,(u,v)=>{
    const z=mix(-.092,1.192,u),h=Math.sin(PI*7*u)**4;
    return pillar(z,1-v*(.078+(.136+.043*Math.sin(10*u))*h),.01+.012*Math.sin(v*PI));
   });
   for(let i=0;i<5;i++){
    const z=.053+.238*i;
    oval(sweets[(i+(s>0?1:0))%3],canopy(z,.46,.012),[.073,.052,.074]);
   }
   line(seam,.004,[[-.546,.903],[-.537,.74],[-.531,.38],[-.45,.327],[.34,.328],[.442,.403],[.441,.919]].map(p=>side(...p,.005)),4);
   line(icing,.009,range(42).map(t=>side(mix(-.58,1.29,t),.842+.028*Math.cos(PI*12*t),.006)));
   oval(piano,side(.294,.761,.009),[.016,.033,.098]);
   oval(gold,side(.299,.767,.022),[.017,.019,.083]);
   line(piano,.022,[side(-.411,.885),[s*.897,.988,-.398],[s*.959,1.018,-.391]],4);
   oval(candy,[s*.959,1.036,-.393],[.113,.078,.08]);
   oval(chrome,[s*.959,1.036,-.345],[.094,.059,.042]);
   // Леденцовые пороги между арками, без наложения на колёса.
   select(aero);
   for(let i=0;i<14;i++){
    put(new T.CylinderGeometry(.045,.045,.08,12,1,true).rotateX(PI/2),i%2?icing:candy,[s*.841,.338,-.52+i*.08]);
   }
   for(const d of [-1,1])oval(gold,[s*.841,.338,d*.56],[.047,.047,.039]);
   select(body);
   // Притвор капота и габарит по внешней кромке зеркала.
   line(icing,.006,range(10).map(t=>[s*(.965+.092*t),1.02,-.471+.038*t*t]));
   line(seam,.004,range(14).map(t=>front(.46*t,.815+.014*t*t,.005)));
   line(seam,.004,range(18).map(t=>top(mix(F,A,t),.46+.237*t,.004)));
   // Хромированный обод, внутренняя чаша, лампа и рассеиватель.
   for(const [m,r,d] of [[piano,.154,.022],[chrome,.14,.039],[black,.122,.045],[beam,.09,.056],[lens,.119,.067]])
    ring(front,.692,.619,r/.75,r,d,m);
   ring(front,.692,.619,.133,.101,.061,icing,.916);
   ring(front,.692,.619,.068,.051,.066,chrome,.76);
   ring(front,.692,.619,.04,.03,.07,led);
   ring(front,.854,.439,.053,.029,.026,amber);
   inset(front,[[0,.395,.69],[.23,.409,.68],[.376,.451,.63],[.43,.516,.571]],[[gold,.012],[piano,.022,.921],[mesh,.028,.81]]);
   for(const y of [.484,.536,.588])line(chrome,.006,range(12).map(t=>front(.323*t,y,.038)));
   line(icing,.023,range(23).map(t=>front(t*.963,.31+.02*t,.008)));
   line(chrome,.013,range(23).map(t=>rear(t*.968,.355+.031*t,.011)));
   // Пятая дверь, кнопка, двухсекционные фонари и отражатели.
   line(seam,.004,[[.758,.88],[.586,.823],[.559,.495],[.518,.445],[0,.441]].map(p=>rear(...p,.007)),5);
   inset(rear,[[0,.479,.728],[.33,.484,.724],[.449,.511,.694]],[[seam,.008],[carbon,.014,.925]]);
   line(icing,.009,range(13).map(t=>rear(.473*t,.771+.03*Math.cos(PI*3*t),.014)));
   line(chrome,.014,range(10).map(t=>rear(.164*t,.794,.025)));
   inset(rear,[[.607,.551,.798],[.68,.509,.819],[.818,.544,.798],[.927,.647,.755]],[[piano,.014],[ruby,.029,.929],[lens,.056,.868]]);
   ring(rear,.73,.692,.112,.085,.035,running);
   ring(rear,.73,.692,.083,.063,.043,stop);
   line(icing,.012,range(8).map(t=>rear(.667+.149*t,.567+.015*t,.04)));
   ring(rear,.824,.291,.087,.024,.019,ruby);
   select(lip);
   grid(icing,16,3,(u,v)=>{const p=canopy(1.148+.06*v,u,.013);p[2]+=.096*v;p[1]+=.023*v;return p});
   select(body);
  }
  // Дворник стоит на стекле, его крепление находится под нижней кромкой.
  line(black,.011,[[0,.96,1.48],[.122,1.022,1.446],[.316,1.035,1.43]],3);
  line(piano,.012,[[.13,1.036,1.446],[.318,1.038,1.436],[.52,1.041,1.423]],3);
  box(stop,[0,1.448,1.271],[.38,.025,.025]);
  sign(plaque,[0,.351,-1.805],.478,.114,PI);
  sign(plaque,[0,.602,1.732],.478,.114);
  put(new T.CylinderGeometry(.049,.049,.213,20,1,true).rotateX(PI/2),chrome,[.489,.229,1.617]);
  put(new T.CircleGeometry(.046,20),black,[.489,.229,1.718]);
  aero.name='ny_gingerKit';lip.name='ny_gingerWing';
  hvMerge(body);body.add(hvMerge(aero),hvMerge(lip));
  for(const [m,name] of [[stop,'brakeStrip'],[running,'ny_gingerRings'],[plaque,'ny_gingerPlaques'],[beam,'ny_gingerBeam']])
   body.children.find(o=>o.material===m).name=name;
  sweets.forEach((m,i)=>{body.children.find(o=>o.material===m).name='gingerBulb'+i});
  body.name='ny_gingerExterior';
  return body;
 }
 // Для дальнего зимнего трафика достаточно внешнего контура, колёс и света.
 // Одна геометрия на весь поток. У каждого экземпляра свои материалы ламп.
 const distantWinter=new Map();
 function buildDistantWinter(id){
  const car=new T.Group();
  const biscuit=mat(0x763008,.51,.23),icing=mat(0xffecd1,.55,.06);
  const red=mat(0xb00612,.26,.18),green=mat(0x068062,.25,.16);
  const dark=mat(0x03060d,.32,.44),rubber=mat(0x080809,.85,.05);
  const beam=new T.MeshBasicMaterial({color:0x8697ac}),tail=new T.MeshBasicMaterial({color:0x970914});
  const put=(geo,m,x,y,z)=>{
   const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);car.add(mesh);return mesh;
  };
  function band(m,rows){
   const pos=[];
   const outline=([y,w,f,r,cut])=>[[-w+cut,y,f],[w-cut,y,f],[w,y,f+cut],[w,y,r-cut],
    [w-cut,y,r],[-w+cut,y,r],[-w,y,r-cut],[-w,y,f+cut]];
   let last;
   for(const row of rows){
    const p=outline(row);
    if(last)for(let i=0;i<8;i++){
     const j=(i+1)%8;
     pos.push(...last[i],...p[i],...last[j],...last[j],...p[i],...p[j]);
    }
    last=p;
   }
   for(let j=1;j<7;j++)pos.push(...last[0],...last[j+1],...last[j]);
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
   m.side=T.DoubleSide;put(geo,m,0,0,0);
  }
  if(roadShapes[id])roadFar(id,{band,put,beam,tail,dark,rubber});
  else if(id==='ny_bolid'||id==='formula')distantOpenModel(id,{put,band,beam,tail,dark,rubber,red,icing,green});
  else if(id==='ny_comet')distantCometModel({put,band,beam,tail,dark,rubber});
  else if(id==='ny_sleigh')distantSleighModel({put,band,beam,tail,dark,red,icing,biscuit});
  else if(id==='ny_deer')distantDeerModel({put,band,beam,tail,rubber,dark,red,green,icing});
  else if(id==='ny_elka'||id==='volga')distantElkaModel({put,band,beam,tail,rubber,dark,red,green},id==='ny_elka');
  else{
   band(biscuit,[[.203,.795,-1.735,1.649,.16],[.43,.828,-1.78,1.737,.15],
    [.776,.855,-1.722,1.689,.193],[.939,.817,-.719,1.569,.159]]);
   band(dark,[[.912,.778,-.742,1.487,.121],[1.46,.665,-.146,1.25,.076]]);
   band(icing,[[1.455,.675,-.15,1.25,.076],[1.557,.647,-.088,1.16,.09]]);
   put(new T.BoxGeometry(.535,.268,.064),rubber,0,.538,-1.775);
   put(new T.BoxGeometry(.453,.115,.047),rubber,0,.353,-1.785);
   put(new T.BoxGeometry(.5,.138,.048),rubber,0,.598,1.72);
   put(new T.BoxGeometry(1.21,.039,.047),icing,0,.314,-1.767);
   put(new T.BoxGeometry(1.205,.027,.042),icing,0,.362,1.731);
   for(const s of [-1,1]){
    for(const {z,r} of gingerAxles){
     put(new T.CylinderGeometry(r,r,.13,12).rotateZ(PI/2),rubber,s*.812,r,z);
     put(new T.CircleGeometry(.202,12).rotateY(s*PI/2),icing,s*.885,r,z);
     put(new T.CircleGeometry(.099,10).rotateY(s*PI/2),red,s*.889,r,z);
    }
    put(new T.CircleGeometry(.15,12).rotateY(PI),rubber,s*.51,.62,-1.777);
    put(new T.CircleGeometry(.109,12).rotateY(PI),beam,s*.51,.62,-1.783);
    for(let i=0;i<5;i++)put(new T.OctahedronGeometry(.072),[red,green,biscuit][(i+(s>0?1:0))%3],s*.31,1.56,.055+.238*i);
    for(let i=0;i<7;i++)put(new T.BoxGeometry(.012,.078,.08),red,s*.88,.337,-.477+i*.16);
    put(new T.BoxGeometry(.148,.076,.21),biscuit,s*.699,1.237,1.229).rotation.x=-.43;
    put(new T.BoxGeometry(.075,.52,.065),dark,s*.723,1.188,.43);
    put(new T.BoxGeometry(.026,.057,1.48),icing,s*.677,1.476,.53);
    put(new T.BoxGeometry(.2,.24,.046),tail,s*.558,.68,1.691);
    put(new T.BoxGeometry(.075,.073,1.08),icing,s*.839,.337,0);
    put(new T.BoxGeometry(.153,.1,.105),red,s*.94,1.03,-.39);
   }
  }
  hvMerge(car);car.name=id+'Far';
  car.children.find(m=>m.material===beam).name='farFront';
  car.children.find(m=>m.material===tail).name='farRear';
  return car;
 }
 function winterTraffic(g){
  if(g.getObjectByName(g.userData.kind+'Far'))return;
  const id=g.userData.kind;
  if(!distantWinter.has(id))distantWinter.set(id,buildDistantWinter(id));
  const template=distantWinter.get(id);
  const lod=new T.LOD(),near=new T.Group(),far=template.clone();
  const head=far.getObjectByName('farFront'),tail=far.getObjectByName('farRear');
  head.material=head.material.clone();tail.material=tail.material.clone();
  const previous=g.userData.tailLights;
  g.userData.tailLights=on=>{
   previous(on);
   head.material.color.setHex(on?0xfff9e7:0x8697ac);
   tail.material.color.setHex(on?0xff2411:0x970914);
  };
  near.add(...g.children.slice());
  far.visible=false;
  lod.addLevel(near,0);lod.addLevel(far,44);g.add(lod);
 }
