 // Открытые сани. Продольная координата растёт от носа к багажнику.
 let sleighTemplate;
 function sleighBody(color){
  const {body,paint,black,chrome,ruby,stop,led,put,box,grid,line,oval,script,sign}=panelTools(color);
  Object.assign(paint,{roughness:.32,metalness:.48,envMapIntensity:.57});
  const gold=mat(0xd38b24,.26,.63),leather=mat(0x29090c,.76,.03),fir=mat(0x024334,.52,.21);
  const fur=mat(0xffeedc,.84,.02),coat=mat(0xad0314,.76,.04),skin=mat(0xf19762,.82,.02);
  const sack=mat(0x70411e,.93,.03),tail=ruby.clone(),beam=led.clone(),plaque=script('2027',64,96,true);
  tail.emissive.setHex(0xff1403);
  for(const m of [gold,leather,fir,sack])m.side=T.DoubleSide;
  // Общие кромки четырёх стенок. Подъём передка, низкий вход и высокая спинка.
  const rim=t=>1.043+.385*(1-t)**5+.727*t**3.9-.116*Math.sin(PI*t)**2;
  const wall=(s,t,v,inset=0)=>{
   const z=mix(-1.21-.247*v,1.4+.206*v,t);
   return [s*(.726+.11*v+.042*Math.sin(PI*v)-.073*(2*t-1)**4-inset),mix(.51,rim(t),v),z];
  };
  const across=(end,u,v,inset=0)=>{
   const [w,h,z]=wall(1,end,v),x=2*u-1;
   return [w*x,h+(1-x*x)*v*(end?.108:.07),z+(end?1:-1)*(.12*v*(1-x*x)-inset)];
  };
  const path=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n));
  const bulb=[0xff4c23,0x27ddab,0xffbf42,0x56baff].map(c=>{
   const m=mat(c,.29,.24);m.emissive.setHex(c);return m;
  });
  box(leather,[0,.554,.095],[1.442,.126,2.619]);
  for(let j=0;j<9;j++)box(sack,[(j-4)*.151,.626,.083],[.147,.022,2.48]);
  for(const s of [-1,1]){
   const x=s*.694;
   // Стальная подошва, завиток и несущая рейка идут по одной кривой.
   const runner=[[1.738,.223],[1.57,.112],[1.26,.075],[-.97,.075],[-1.36,.116],
    [-1.619,.284],[-1.714,.504],[-1.655,.691],[-1.5,.742],[-1.413,.659],[-1.46,.569]];
   line(gold,.061,runner.map(([z,y])=>[x,y,z]),6);
   line(chrome,.018,runner.slice(0,6).map(([z,y])=>[x,y-.052,z]),6);
   oval(gold,[x,.569,-1.46],[.082,.082,.082]);
   for(const z of [-.94,.075,1.196]){
    for(const d of [-1,1])line(gold,.031,[[x,.09,z],[x,.224,z+d*.045],[x,.379,z+d*.177],[x,.515,z+d*.197]],5);
    box(gold,[x,.51,z],[.105,.083,.484]);
    oval(chrome,[x,.144,z],[.064,.057,.057]);
   }
   grid(paint,44,10,(t,v)=>wall(s,t,v));
   grid(leather,44,10,(t,v)=>wall(s,t,v,.052));
   for(const v of [0,1])line(gold,v?.048:.032,path(44,t=>wall(s,t,v,.023)));
   const point=(t,v,out=.012)=>wall(s,t,v,-out);
   line(gold,.012,path(48,t=>point(t,.14)));
   line(gold,.009,path(48,t=>point(t,.207)));
   const festoon=t=>point(t,.839-.278*Math.sin(3*PI*t)**2,.018);
   line(fir,.021,path(72,festoon));
   for(let i=0;i<=18;i++)oval(bulb[i%4],festoon(i/18),[.039,.039,.039]);
   // Шестилучевая снежинка на кормовой части борта.
   for(let j=0;j<6;j++){
    const a=j*PI/3,ray=(r,b=0)=>point(.882+(r*Math.cos(a)-b*Math.sin(a))*.344,.411+r*Math.sin(a)+b*Math.cos(a));
    line(gold,.011,[ray(0),ray(.148)]);
    for(const d of [-1,1])line(gold,.008,[ray(.065,d*.041),ray(.104)]);
   }
  }
  for(const e of [0,1]){
   grid(paint,28,12,(u,v)=>across(e,u,v));
   grid(leather,28,12,(u,v)=>across(e,u,v,.046));
   line(gold,.05,path(28,u=>across(e,u,1,.022)));
   line(gold,.026,path(28,u=>across(e,u,0)));
   for(const u of [0,1])line(gold,.036,path(14,v=>across(e,u,v)));
   const d=e?1:-1,y=e?.806:.761,z=e?1.527:-1.362;
   box(black,[0,y,z],[.632,.165,.104]);
   sign(plaque,[0,y,z+d*.054],.584,.13,e?0:PI);
   for(const s of [-1,1]){
    const x=s*.596;
    if(e){
     oval(gold,[x,.935,1.511],[.11,.224,.077]);
     oval(tail,[x,.935,1.555],[.088,.19,.062]);
     oval(stop,[x,.935,1.604],[.053,.137,.028]);
    }else{
     // Латунные фонари с защитной рамкой и колпаком.
     const z=-1.499;
     const cyl=(m,r,b,h,y)=>put(new T.CylinderGeometry(r,b,h,12),m,[x,y,z]);
     cyl(gold,.035,.051,.145,1.487);cyl(gold,.119,.083,.057,1.574);
     cyl(beam,.081,.081,.187,1.691);
     for(const dx of [-.064,.064])for(const dz of [-.064,.064])
      box(gold,[x+dx,1.69,z+dz],[.014,.206,.014]);
     cyl(gold,.032,.133,.089,1.821);oval(gold,[x,1.881,z],[.035,.035,.035]);
    }
   }
  }
  // Сиденье, кант и прострочка.
  oval(leather,[0,.718,.099],[.691,.164,.411]);
  oval(leather,[0,1.068,.432],[.65,.468,.112]);
  for(const s of [-1,1]){
   line(gold,.013,[[s*.638,.83,.431],[s*.529,1.294,.411],[s*.281,1.482,.407],[0,1.531,.405]],8);
   for(const x of [.36,.471])oval(gold,[s*x,1.175,.356],[.018,.02,.021]);
  }
  // Водитель в шубе, варежки и вожжи.
  oval(coat,[0,1.146,.057],[.35,.398,.306]);
  oval(black,[0,1.081,.052],[.362,.086,.307]);
  box(gold,[0,1.081,-.254],[.113,.078,.025]);
  oval(skin,[0,1.692,.029],[.212,.241,.213]);
  oval(fur,[0,1.529,-.114],[.219,.211,.169]);
  oval(skin,[0,1.677,-.189],[.057,.045,.047]);
  for(const s of [-1,1]){
   oval(black,[s*.081,1.731,-.171],[.018,.021,.014]);
   oval(fur,[s*.081,1.763,-.161],[.051,.014,.014]);
   oval(fur,[s*.066,1.617,-.235],[.093,.041,.048]);
   line(coat,.109,[[s*.225,1.348,.016],[s*.357,1.182,-.111],[s*.311,1.25,-.37]],7);
   oval(fur,[s*.31,1.25,-.374],[.12,.122,.068]);
   oval(coat,[s*.301,1.274,-.456],[.09,.086,.125]);
   line(leather,.016,[[s*.301,1.274,-.47],[s*.326,1.11,-.779],[s*.419,1.248,-1.286],[s*.459,1.474,-1.5]],8);
   oval(black,[s*.155,.754,-.37],[.125,.126,.219]);
  }
  put(new T.ConeGeometry(.227,.41,20),coat,[0,2.017,.11]).rotation.x=.385;
  oval(fur,[0,1.852,.036],[.239,.079,.231]);oval(fur,[0,2.207,.196],[.082,.082,.082]);
  // Мешок перехвачен шнуром, коробки стоят на настиле.
  oval(sack,[0,1.164,1.023],[.41,.558,.43]);
  put(new T.CylinderGeometry(.225,.094,.196,14),sack,[0,1.787,1.023]);
  put(new T.TorusGeometry(.121,.031,6,16),gold,[0,1.706,1.023]).rotation.x=PI/2;
  for(const s of [-1,1]){
   const x=s*.548;
   for(const z of [.73,1.169]){
    box(s>0?fir:coat,[x,.805,z],[.268,.336,.351]);
    box(gold,[x,.805,z],[.281,.347,.045]);box(gold,[x,.805,z],[.043,.349,.365]);
   }
  }
  hvMerge(body);body.name='ny_sleighExterior';
  for(const [m,name] of [[stop,'brakeStrip'],[tail,'ny_sleighRings'],[beam,'ny_sleighBeam'],[plaque,'ny_sleighPlaques'],
   ...bulb.map((m,i)=>[m,'sleighBulb'+i])])body.children.find(o=>o.material===m).name=name;
  return body;
 }
 function buildSleigh(v){
  if(!sleighTemplate)sleighTemplate=sleighBody(v.color);
  const g=new T.Group(),body=sleighTemplate.clone();g.add(body);
  const mutable=name=>{
   const obj=body.getObjectByName(name);
   return obj.material=obj.material.clone();
  };
  const beam=mutable('ny_sleighBeam'),tail=mutable('ny_sleighRings');
  const bulbs=[0,1,2,3].map(i=>mutable('sleighBulb'+i));
  for(const o of body.children)if(o.material.name==='bodyPaint'){
   o.material=o.material.clone();o.material.color.set(v.color).convertSRGBToLinear();
   o.material.userData.stockPaint=v.color;
  }
  g.userData={kind:v.id,collisionHalf:{x:.92,z:1.66},
   plateAt:{fy:.761,fz:-1.416,ry:.806,rz:1.581},
   headLamp:{x:.596,y:1.691,z:-1.58,a:0,integrated:true},
   tailLamp:{x:.596,y:.935,z:1.63,haloSize:.385},
   tailLights(on){
    tail.emissiveIntensity=on?.84:.03;
    for(const m of bulbs)m.emissiveIntensity=on?.94:.07;
    if(!beam.userData.customLight)beam.color.setHex(on?0xffe3a2:0xeecb83);
   },
   setTraffic(){winterTraffic(g)}
  };
  g.userData.tailLights(false);
  return g;
 }
 function distantSleighModel({put,band,beam,tail,dark,red,icing,biscuit}){
  band(red,[[.49,.7,-1.21,1.39,.109],[.91,.824,-1.34,1.48,.163]]);
  for(const s of [-1,1]){
   const x=s*.694;
   put(new T.BoxGeometry(.112,.129,2.99),biscuit,x,.081,.091);
   put(new T.BoxGeometry(.115,.11,.539),biscuit,x,.281,-1.51).rotation.x=.881;
   for(const z of [-.931,1.18])put(new T.BoxGeometry(.069,.461,.074),biscuit,x,.317,z);
   put(new T.BoxGeometry(.1,.359,1.364),red,x,.969,-.787).rotation.x=.298;
   put(new T.BoxGeometry(.1,.641,1.521),red,x,1.086,.839).rotation.x=-.45;
   put(new T.BoxGeometry(.16,.286,.154),beam,s*.596,1.644,-1.49);
   put(new T.BoxGeometry(.177,.318,.118),tail,s*.596,.935,1.585);
  }
  put(new T.BoxGeometry(1.524,.645,.13),red,0,1.118,-1.383).rotation.x=-.232;
  put(new T.BoxGeometry(1.528,1.094,.132),red,0,1.268,1.52).rotation.x=.149;
  put(new T.BoxGeometry(1.557,.084,.142),biscuit,0,1.821,1.615);
  put(new T.CylinderGeometry(.251,.383,.766,8),red,0,1.202,0);
  put(new T.SphereGeometry(.246,8,5),icing,0,1.67,0);
  put(new T.ConeGeometry(.236,.409,9),red,0,2.012,.069).rotation.x=.32;
  put(new T.OctahedronGeometry(.094),icing,0,2.203,.148);
  put(new T.SphereGeometry(.424,8,5),biscuit,0,1.239,1.016).scale.y=1.4;
  put(new T.BoxGeometry(.586,.137,.071),dark,0,.761,-1.353);
  put(new T.BoxGeometry(.586,.137,.071),dark,0,.806,1.541);
 }
