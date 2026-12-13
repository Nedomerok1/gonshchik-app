 // Два открытых болида. Размеры колёс и база сохранены от исходного formulaCar.
 const openAxles=[{x:.78,z:-1.7,r:.39,w:.30},{x:.78,z:1.2,r:.43,w:.4}];
 const openCache=new Map();
 function slick({r,w}){
  const wheel=new T.Group(),carbon=mat(0x030407,.43,.19),rubber=mat(0x090909,.82,.05),
   rim=mat(0x48505b,.22,.72),label=mat(0xefbc35,.47,.28);
  const put=(geo,m,x)=>{
   const o=new T.Mesh(geo,m);o.position.x=x;wheel.add(o);return o;
  };
  const h=w/2;
  const profile=[[.57,-1],[.79,-1.015],[.933,-.975],[.995,-.813],[1,-.616],[1,.616],
   [.995,.813],[.933,.975],[.79,1.015],[.57,1],[.57,-1]];
  rubber.side=T.DoubleSide;
  put(new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u*r,v*h)),44).rotateZ(PI/2),rubber,0);
  put(new T.CylinderGeometry(.592*r,.592*r,w,32).rotateZ(PI/2),carbon,0);
  for(const [radius,width,m] of [[.572,.012,rim],[.843,.006,label],[.88,.003,label]])
   put(new T.TorusGeometry(r*radius,width,6,38).rotateY(PI/2),m,h+.003);
  for(let j=0;j<10;j++){
   const a=j*PI/5;
   const q=put(new T.BoxGeometry(.018,.025,.436*r),rim,h+.005);
   q.position.y=.316*r*Math.sin(a);q.position.z=.316*r*Math.cos(a);q.rotation.x=-a;
  }
  put(new T.CylinderGeometry(.062,.062,.058,8).rotateZ(PI/2),label,h);
  return hvMerge(wheel);
 }
 function openBody(v){
  const holiday=v.id==='ny_bolid';
  const {body,paint,carbon,black,piano,led,ruby,stop,chrome,put,box,grid,line,oval,script,sign}=panelTools(v.color);
  Object.assign(paint,{roughness:.31,metalness:.46,envMapIntensity:.53});
  const white=mat(0xe7f4ff,.43,.16),scarlet=mat(0xb40017,.43,.18),green=mat(0x03543a,.78,.02),gold=mat(0xe69b23,.23,.52);
  const rear=ruby.clone(),beam=led.clone(),plate=script(holiday?'2027':'GP',66,94,true);
  rear.emissive.setHex(0xff1304);
  const bulbs=[0xff310e,0x13cc69,0xffb317,0x329fff].map(c=>{
   const m=mat(c,.21,.16);m.emissive.setHex(c);return m;
  });
  // Усечённые овальные сечения с общей осью. Раздельные нос, капсула, кожух и понтоны.
  function loft(rows,m,x=0){
   const section=profile(rows);
   const pt=(t,u)=>{
    const z=mix(rows[0][0],rows[rows.length-1][0],t),a=u*2*PI;
    const shape=k=>Math.sign(k)*Math.pow(Math.abs(k),.63);
    return [x+section(z,1)*shape(Math.cos(a)),section(z,2)+section(z,3)*shape(Math.sin(a)),z];
   };
   grid(m,24,32,(u,t)=>pt(t,u));
   for(const e of [0,1]){
    const [z,w,y]=rows[e?rows.length-1:0];
    grid(m,24,1,(u,t)=>between(pt(e,u),[x,y,z],t));
   }
  }
  loft([[-2.563,.078,.408,.063],[-2.314,.119,.455,.097],[-1.714,.177,.53,.128],[-1.098,.245,.588,.164],
   [-.622,.314,.58,.237],[-.328,.357,.563,.277],[.403,.359,.563,.288],[1.04,.262,.53,.222],[1.812,.142,.481,.142]],paint);
  loft([[.263,.172,.91,.166],[.459,.205,.938,.288],[.813,.189,.832,.254],[1.535,.113,.665,.166],[1.891,.063,.571,.068]],paint);
  oval(carbon,[0,1.112,.318],[.146,.108,.077]);oval(black,[0,1.118,.277],[.11,.078,.057]);
  box(carbon,[0,.275,.112],[1.097,.055,2.959]);
  oval(black,[0,.778,-.044],[.307,.109,.399]);
  oval(white,[0,.984,.047],[.163,.179,.188]);oval(piano,[0,1.001,-.023],[.167,.076,.149]);
  line(carbon,.027,[[0,.712,-.577],[0,.914,-.429],[0,1.007,-.338]],6);
  for(const s of [-1,1]){
   // Halo, зеркала и опоры.
   line(carbon,.027,[[0,1.007,-.338],[s*.223,1.021,-.267],[s*.288,.986,.056],[s*.291,.821,.274]],8);
   line(carbon,.014,[[s*.272,.736,-.412],[s*.494,.879,-.456]]);
   oval(paint,[s*.521,.885,-.453],[.103,.046,.057]);
   oval(chrome,[s*.521,.885,-.411],[.083,.031,.022]);
   loft([[-.697,.151,.585,.121],[-.574,.238,.557,.188],[-.102,.277,.492,.217],
    [.389,.235,.459,.16],[.686,.127,.416,.095]],paint,s*.511);
   oval(black,[s*.511,.583,-.685],[.14,.112,.039]);
   for(let j=0;j<4;j++)line(carbon,.008,[[s*.411,.704-.016*j,-.183+j*.088],[s*.709,.659-.016*j,-.128+j*.088]]);
   line(carbon,.026,[[s*.518,.276,-.925],[s*.806,.286,-.687],[s*.818,.277,.489],[s*.516,.275,.697]],5);
   for(const {r,z} of openAxles){
    const hub=[s*.752,r,z];
    for(const dy of [-.088,.086])for(const d of [-1,1])
     line(carbon,.018,[[s*.127,.491+dy,z+d*.263],[s*.455,.46+dy,z+d*.133],[hub[0],r+dy,z]],4);
    line(chrome,.013,[[s*.144,.613,z],[s*.71,r-.113,z]]);
    line(carbon,.017,[[s*.123,.493,z-.166],[s*.745,r,z-.057]]);
   }
  }
  // Крылья с изогнутыми профилями, торцевыми пластинами и полосами на самой поверхности.
  for(const d of [-1,1]){
   const front=d<0,w=front?.973:.761,z=front?-2.752:1.526;
   const point=(x,t,y,dy=0)=>[x*w,y+.053*t+.038*x*x+.021*Math.sin(PI*t)+dy,z+.477*t+(front?.082:0)*x*x];
   for(const y of front?[.224,.309,.392]:[1.038,1.139]){
    grid(front?white:paint,36,9,(u,t)=>point(u*2-1,t,y));
    if(holiday)for(let j=-3;j<=3;j++){
     grid(front?scarlet:white,4,8,(u,t)=>point(j*.283+.11*u-.076*t,t,y,.005));
    }
   }
   for(const s of [-1,1]){
    box(carbon,[s*w,front?.387:1.038,z+.262],[.032,front?.396:.488,.518]);
    box(paint,[s*w,front?.591:1.289,z+.262],[.042,.027,.523]);
    if(front){
     line(paint,.036,[[s*.079,.448,-2.421],[s*.102,.232,-2.465]]);
     oval(beam,[s*.184,.419,-2.656],[.076,.022,.079]);
    }else{
     line(carbon,.037,[[s*.104,.49,1.644],[s*.184,.799,1.628],[s*.184,1.185,1.71]],5);
     box(rear,[s*.661,1.122,2.018],[.174,.114,.055]);
     box(stop,[s*.661,1.117,2.054],[.141,.039,.023]);
     for(let i=0;i<3;i++)box(carbon,[s*(.18+.145*i),.263,1.676],[.017,.136,.568]).rotation.x=-.18;
    }
   }
   const py=front?.332:.814,pz=front?-2.754:2.018;
   if(!front)for(const s of [-1,1])line(carbon,.018,[[s*.176,.834,1.652],[s*.176,py,pz]]);
   box(carbon,[0,py,pz],[.673,.164,.03]);sign(plate,[0,py,pz+d*.018],.607,.134,front?PI:0);
  }
  if(holiday){
   const cone=(m,r,h,x,y,z)=>put(new T.ConeGeometry(r,h,13),m,[x,y,z]);
   oval(white,[0,1.133,.046],[.165,.051,.159]);
   cone(scarlet,.145,.329,0,1.294,.106).rotation.x=.394;
   oval(white,[0,1.444,.164],[.059,.059,.059]);
   put(new T.CylinderGeometry(.088,.127,.184,10),gold,[0,.941,1.084]);
   for(let j=0;j<3;j++)cone(green,.227-j*.051,.304-j*.033,0,1.133+.126*j,1.084);
   put(new T.OctahedronGeometry(.068),gold,[0,1.527,1.084]);
   for(const s of [-1,1]){
    const at=t=>[s*(.716+.074*Math.sin(PI*t)),.594-.157*t+.026*Math.cos(t*4*PI),-.507+t*.934];
    line(green,.017,range(36).map(at));
    for(let j=0;j<10;j++)oval(bulbs[j%4],at(j/9),[.034,.034,.034]);
    const x=s*.54;
    box(carbon,[x,.716,-.381],[.271,.053,.269]);
    box(s>0?green:scarlet,[x,.829,-.381],[.214,.193,.207]);
    box(gold,[x,.829,-.381],[.222,.202,.033]);box(gold,[x,.829,-.381],[.036,.203,.219]);
    line(green,.015,[[s*.761,1.164,1.54],[s*.395,1.08,1.55],[0,1.145,1.54]],8);
    for(let j=0;j<6;j++)oval(bulbs[j%4],[s*(j+.5)*.124,1.117+.036*Math.cos((j+.5)*PI/3),1.548],[.032,.033,.032]);
   }
   put(new T.OctahedronGeometry(.092),gold,[0,.638,-1.89]);
  }
  hvMerge(body);body.name=v.id+'Exterior';
  for(const [m,name] of [[stop,'brakeStrip'],[rear,v.id+'Rings'],[plate,v.id+'Plaques'],[beam,v.id+'Beam']])
   body.children.find(o=>o.material===m).name=name;
  if(holiday)bulbs.forEach((m,i)=>{body.children.find(o=>o.material===m).name='raceBulb'+i});
  return body;
 }
 function buildOpenWheel(v){
  const holiday=v.id==='ny_bolid';
  if(!openCache.has(v.id))openCache.set(v.id,{body:openBody(v),wheels:openAxles.map(slick)});
  const g=new T.Group(),tpl=openCache.get(v.id),body=tpl.body.clone();g.add(body);
  const mutable=name=>{
   const m=body.getObjectByName(name);return m.material=m.material.clone();
  };
  const beam=mutable(v.id+'Beam'),rings=mutable(v.id+'Rings');
  const bulbs=holiday?[0,1,2,3].map(i=>mutable('raceBulb'+i)):[];
  for(const o of body.children)if(o.material.name==='bodyPaint'){
   o.material=o.material.clone();o.material.color.set(v.color).convertSRGBToLinear();
   o.material.userData.stockPaint=v.color;
  }
  g.userData={kind:v.id,wheels:[],low:true,collisionHalf:{x:1.005,z:2.403},
   plateAt:{fy:.332,fz:-2.772,ry:.814,rz:2.036},headLamp:{x:.184,y:.419,z:-2.712,a:0,integrated:true},
   tailLamp:{x:.661,y:1.117,z:2.066,haloSize:.321},
   tailLights(on){
    if(!beam.userData.customLight)beam.color.setHex(on?0xf5fbff:0x8697ac);
    rings.emissiveIntensity=on?.842:0;
    for(const m of bulbs)m.emissiveIntensity=on?.819:.083;
   },
   setTraffic(){winterTraffic(g)}
  };
  openAxles.forEach(({x,r,z},i)=>{
   for(const side of [-1,1]){
    const t=new T.Group(),s=new T.Group(),mesh=tpl.wheels[i].clone();
    t.position.set(side*x,r,z);if(side<0)mesh.rotation.y=PI;
    s.add(mesh);t.add(s);g.add(t);g.userData.wheels.push({s,t,r,f:z<0});
   }
  });
  g.userData.tailLights(false);
  return g;
 }
 function distantOpenModel(id,{put,band,beam,tail,dark,rubber,red,icing,green}){
  const holiday=id==='ny_bolid',m=holiday?red:mat(0x071eae,.42,.25);
  band(m,[[.284,.301,-2.474,1.79,.147],[.617,.28,-1.703,1.56,.13],[.818,.31,-.583,.638,.166]]);
  band(m,[[.61,.232,.129,1.384,.096],[1.174,.141,.289,.58,.084]]);
  put(new T.BoxGeometry(1.93,.122,.473),icing,0,.326,-2.518);
  put(new T.BoxGeometry(1.538,.138,.437),m,0,1.122,1.763);
  put(new T.BoxGeometry(.22,.657,.115),dark,0,.776,1.705);
  put(new T.SphereGeometry(.189,8,5),icing,0,.956,.037);
  if(holiday){
   put(new T.ConeGeometry(.153,.353,8),red,0,1.278,.091);
   put(new T.OctahedronGeometry(.076),icing,0,1.447,.14);
   put(new T.ConeGeometry(.22,.59,8),green,0,1.197,1.068);
  }
  for(const s of [-1,1]){
   for(const {r,w,x,z} of openAxles){
    put(new T.CylinderGeometry(r,r,w,14).rotateZ(PI/2),rubber,s*x,r,z);
    put(new T.CircleGeometry(.214,10).rotateY(s*PI/2),dark,s*(x+w/2+.006),r,z);
    put(new T.BoxGeometry(.557,.045,.133),dark,s*.476,r,z);
   }
   put(new T.BoxGeometry(.461,.339,1.225),m,s*.501,.506,-.052);
   put(new T.BoxGeometry(.035,.414,.516),dark,s*.971,.385,-2.498);
   put(new T.BoxGeometry(.035,.477,.514),dark,s*.756,1.031,1.749);
   put(new T.BoxGeometry(.157,.066,.069),beam,s*.184,.417,-2.753);
   put(new T.BoxGeometry(.163,.091,.064),tail,s*.66,1.118,2.008);
  }
 }
