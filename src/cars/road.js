 // Кузова серии 430. Оси заданы в метрах по локальной системе игры, перед по -Z.
 // base — исходные габариты столкновений. roof — границы остекления, крыша, высота и пояс.
 const roadShapes={
  countach:{series:'5000 QV',key:'wedge',base:[1.07,2.1765],ax:[-1.271,1.271,.87,.36,.239,.302],
   end:[-1.991,2.005,.149,.128,.163],roof:[-1.244,-.132,.594,.843,1.088,.746,.627],
   sections:[[-1.991,.874,.535,.499],[-1.761,.925,.739,.56],[-1.594,.966,.892,.597],[-1.271,.98,.911,.642],[-.954,.957,.891,.675],
    [-.808,.931,.786,.693],[.223,.916,.78,.752],[.834,1.006,.923,.797],[1.271,1.039,.956,.829],[1.594,1.025,.922,.797],[2.005,.948,.797,.768]],
   light:[.386,.599],plate:[.259,.47],wing:[.574,.864,1.638,1.107],scale:[.736,.857,.892,.904,.14]},
  r8:{series:'R8 V10',key:'r8',base:[1.06,2.22],ax:[-1.2245,1.2245,.86,.36,.244,.287],
   end:[-1.912,1.902,.259,.207,.156],roof:[-1.043,-.216,.462,1.395,1.243,.823,.632],
   sections:[[-1.912,.886,.618,.584],[-1.711,.938,.769,.627],[-1.49,.974,.84,.658],[-1.2245,.992,.902,.695],
    [-.804,.963,.828,.728],[.216,.92,.806,.794],[.893,.985,.89,.831],[1.2245,1.003,.919,.838],[1.902,.943,.81,.786]],
   light:[.496,.683],plate:[.339,.497],wing:[.507,.83,1.646,1.002],scale:[.725,.866,.942,.891,.088]},
  civic:{series:'TYPE R FK8',key:'civic',base:[1.01,1.9015],ax:[-1.1005,1.1005,.81,.34,.242,.242],
   end:[-1.64,1.655,.232,.167,.176],roof:[-.87,-.218,.617,1.555,1.429,.914,.669],
   sections:[[-1.64,.845,.756,.738],[-1.428,.896,.826,.773],[-1.1005,.944,.871,.815],
    [-.722,.926,.877,.867],[.152,.891,.927,.917],[.825,.925,.963,.96],[1.1005,.947,.986,.981],[1.655,.862,.958,.935]],
   light:[.643,.797],plate:[.393,.559],wing:[.557,1.017,1.527,1.297],scale:[.799,.892,.908,.843,-.039]},
  impreza:{series:'WRX STI GD',key:'imp',base:[1,2.144],ax:[-1.24,1.24,.8,.35,.229,.229],
   end:[-1.836,1.869,.239,.197,.182],roof:[-.874,-.267,.658,1.319,1.435,.914,.654],
   sections:[[-1.836,.826,.777,.754],[-1.643,.899,.86,.834],[-1.24,.916,.898,.882],
    [-.812,.893,.918,.931],[.143,.868,.917,.934],[.833,.894,.945,.955],[1.24,.915,.977,.979],[1.869,.867,.944,.937]],
   light:[.654,.743],plate:[.387,.622],wing:[.626,.959,1.665,1.285],scale:[.781,.905,.939,.874,.056]},
  landcruiser:{series:'LC 200',key:'lcr',base:[1.08,2.365],ax:[-1.3175,1.3175,.88,.42,.269,.269],
   end:[-2.079,2.136,.19,.139,.292],roof:[-.995,-.349,1.59,2.011,1.914,.971,.817],
   sections:[[-2.079,.901,1.074,1.108],[-1.928,.967,1.134,1.171],[-1.3175,1.01,1.158,1.205],
    [-.796,.993,1.142,1.183],[.137,.972,1.134,1.159],[1.3175,1.009,1.171,1.188],[2.136,.921,1.119,1.139]],
   light:[.924,.899],plate:[.513,.826],wing:[.51,1.789,1.824,1.903],scale:[.842,.955,.97,.95,.037]},
  m3:{series:'M3 G80',key:'m3',base:[.99,2.3969641],ax:[-1.4,1.42,.8,.345,.269,.286],
   end:[-2.1,2.115,.224,.183,.186],roof:[-1.024,-.296,.576,1.478,1.443,.903,.671],
   sections:[[-2.1,.846,.745,.775],[-1.872,.935,.823,.859],[-1.4,.959,.903,.89],[-.929,.916,.907,.927],
    [.1,.886,.926,.938],[.951,.918,.977,.969],[1.42,.963,1.019,1.012],[2.115,.888,.976,.967]],
   light:[.628,.798],plate:[.431,.598],wing:[.502,.984,2.064,1.035],scale:[.769,.91,.954,.971,.04]}
 };
 function roadAxles({ax:[zf,zr,x,r,wf,wr],key}){
  return [zf,zr].map((z,i)=>{
   const trail=key==='lcr',large=key==='m3'&&i;
   return {z,x,r:large?.35:r,w:i?wr:wf,arch:trail?.554:r+.126,rim:trail?.241:r*.675,
    trail,treadInset:trail?.0165:.011,trapezoid:key==='wedge',bbs:key==='imp',forged:key==='m3'||key==='r8',speedline:key==='wedge'};
  });
 }
 function roadBody(v,axles){
  const id=v.id,cfg=roadShapes[id],wedge=id==='countach',r8=id==='r8',low=wedge||r8,
   suv=id==='landcruiser',civic=id==='civic',m3=id==='m3',sti=id==='impreza';
  const kit=panelTools(v.color);
  const {body,lip,aero,paint,black,piano,carbon,seam,chrome,glass,mesh,led,ruby,amber,stop,
   grid,box,oval,put,line,select,script,sign,inset,ring}=kit;
  Object.assign(paint,{metalness:wedge?.34:.51,roughness:.298,envMapIntensity:.592});
  Object.assign(glass,{opacity:.813,envMapIntensity:.416});
  const beam=led.clone(),running=ruby.clone(),plaque=script(cfg.series,wedge?62:54,92,true);
  running.emissive.setHex(0xff0814);
  const [F,R,nose,tail,sill]=cfg.end,[A,L,H,B,height,belt,half]=cfg.roof;
  const [hl,tl]=cfg.light,[fy,ry]=cfg.plate;
  const sec=profile(cfg.sections),peak=z=>Math.max(sec(z,2)+.018,sec(z,3)+.013);
  const shoulder=wedge?.651:suv?.837:.756;
  const crown=(z,u)=>{
   const t=clamp((u-.319)/(shoulder-.319));
   const c=mix(sec(z,3),peak(z),wedge?t:t*t*(3-2*t));
   const k=clamp((u-shoulder)/(1-shoulder));
   return mix(c,sec(z,2),wedge?k:1-Math.sqrt(1-k*k));
  };
  const depth=(z,u)=>(z===F?nose:tail)*(1-(wedge?u**7:.341*u**2+.659*u**5));
  const width=(z,y)=>sec(z,1)-.058*clamp((sec(z,2)-y)/.579)**2
   -.012*Math.exp(-((y-.495)**2)/.013-((z-.135)**2)/.34);
  const roof=profile([
   [A,crown(A,0),crown(A,belt),sec(A,1)*belt,0],
   [mix(A,L,.59),mix(crown(A,0),height,wedge?.59:.634),mix(crown(A,belt),height-.064,.542),mix(sec(A,1)*belt,half,.56),wedge?0:.062],
   [L,height-.024,height-.072,half+.017,wedge?0:.038],
   [mix(L,H,.476),height,height-(wedge?.027:.052),half,0],
   [H,height-.026,height-.079,half+.015,wedge?0:-.026],
   [mix(H,B,.51),mix(height,crown(B,0),wedge?.433:.481),mix(height-.067,crown(B,belt),.52),mix(half,sec(B,1)*belt,.466),wedge?0:-.043],
   [B,crown(B,0),crown(B,belt),sec(B,1)*belt,0]
  ]);
  const skin=fastbackSkin(kit,axles,{F,A,B,R,sill,belt,sec,crown,compact:true});
  box(carbon,[0,sill+.013,.012],[1.176,.032,R-F-.021]);
  const trim=suv?chrome:piano;
  for(const s of [-1,1]){
   const side=(z,y,d=0)=>[s*(width(z,y)+d),y,z];
   const face=(z,u,y,d=0)=>[s*u*mix(sec(z,1),width(z,y),u**4),y,z+(z===F?-1:1)*(depth(z,u)+d)];
   const front=(...p)=>face(F,...p),back=(...p)=>face(R,...p);
   const top=(z,u,d=0)=>[s*u*sec(z,1),crown(z,u)+d,z-nose*(1-(wedge?u**7:.341*u**2+.659*u**5))*clamp((F+.064-z)/.064)**2+depth(R,u)*clamp((z-R+.064)/.064)**2];
   skin(s,side,face,top);
   for(const {z,r,arch} of axles){
    const arc=t=>side(z+arch*Math.cos(PI*t),r+arch*Math.sin(PI*t),.005);
    grid(black,32,1,(t,v)=>[s*.597,mix(sill,r+arch*Math.sin(PI*t),v),z+arch*Math.cos(PI*t)]);
    if(wedge){
     const poly=[[-1,-.18],[-1,.394],[-.64,1],[.64,1],[1,.394],[1,-.18]];
     const points=poly.map(([x,y])=>side(z+arch*x,r+y*arch,.028));
     for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      grid(paint,8,2,(t,v)=>{const p=between(a,b,t);p[0]+=s*.02*v;p[1]+=.028*v;return p});
      line(black,.012,[a,b]);
     }
    }else line(suv?carbon:seam,suv?.029:.006,range(32).map(arc));
   }
   const {pillar,pane,canopy}=fastbackGlass(grid,s,top,roof,A,B,belt);
   const roofMat=m3?carbon:paint;
   for(const [a,b,m,u] of [[A,A+.039,piano,1],[A+.039,L-.031,glass,.958],[L-.031,L,piano,1],[L,H,roofMat,1],
    [H,H+.031,piano,1],[H+.031,B-.031,glass,wedge?.706:r8?.721:.855],[B-.031,B,paint,1]]){
    pane(a,b,0,u,m,16,13);
    if(u<1)pane(a,b,u,1,a<L?piano:paint,5,13);
   }
   const doorZ=low?.523:suv?.219:.193;
   const sideEnd=low?H:mix(H,B,suv?.754:.427);
   for(const [a,b,m] of [[A,L,paint],[L,sideEnd,glass],[sideEnd,B,paint]]){
    // Передний треугольник остекления и задняя стойка.
    if(a===A)grid(glass,17,6,(t,k)=>pillar(mix(A,L,t),k));
    else grid(m,20,8,(t,k)=>pillar(mix(a,b,t),k));
   }
   for(const z of [doorZ,sideEnd,...(suv?[1.023]:[])])line(trim,suv?.031:.024,range(12).map(t=>pillar(z,t,.009)));
   for(const k of [0,1])line(trim,.014,range(38).map(t=>pillar(mix(A,sideEnd,t),k,.005)));
   line(piano,.009,range(16).map(t=>canopy(L,t,.003)));
   const doorF=Math.max(A+.079,axles[0].z+axles[0].arch+.019),doorR=axles[1].z-axles[1].arch-.039;
   for(const z of [doorF,doorZ,...(low?[]:[doorR])]){
    const edge=side(z,sec(z,2),.003);
    line(seam,.004,range(15).map(t=>side(z-.048*Math.sin(PI*t),mix(sill+.113,sec(z,2),t),.005)));
    line(seam,.004,[edge,top(z,belt,.006)]);
   }
   for(const z of low?[doorZ]:[doorZ,doorR]){
    const y=sec(z,2)-.104;
    line(trim,.016,[side(z-.198,y,.016),side(z-.05,y,.017)]);
   }
   const mirror=low?-.568:suv?-.609:-.494,y=suv?1.249:low?.858:1.006,mx=suv?1.025:low?1.002:.945;
   line(trim,.023,[pillar(mirror,.065),[s*mx,y,mirror-.015]]);
   oval(wedge?paint:piano,[s*mx,y,mirror],[.106,.057,.077]);oval(chrome,[s*mx,y,mirror+.061],[.082,.043,.023]);
   // Диапазоны задают утопленные оптические элементы по изгибу бампера.
   const strip=(map,m,a,b,y,h,lift,d)=>grid(m,22,3,(t,q)=>map(mix(a,b,t),y+lift*t+(q-.5)*h,d));
   const stripF=(...a)=>strip(front,...a),stripB=(...a)=>strip(back,...a);
   const lift=wedge?0:suv?.024:.063;
   const lampStart=suv?.591:m3?.413:sti?.473:.396;
   stripF(piano,lampStart,.954,hl,suv?.179:wedge?.084:.101,lift,.012);
   if(sti||suv){
    for(const u of [lampStart+.081,lampStart+.217]){
     ring(front,u,hl+.011,.068,.064,.031,chrome);
     ring(front,u,hl+.011,.052,.049,.041,beam);
    }
   }else{
    stripF(beam,lampStart+.032,.898,hl+.011,.026,lift,.026);
    for(const u of m3?[.494,.683]:[.594,.71,.824])line(beam,.011,[front(u,hl-.016+lift*(u-.4),.029),front(u+.053,hl+.018+lift*(u-.4),.031)]);
   }
   stripF(amber,.901,.952,hl,.049,lift*.26,.024);
   stripB(piano,wedge?.346:.276,.949,tl,.129,wedge?0:.053,.012);
   stripB(running,wedge?.375:.297,.918,tl+.023,.041,wedge?0:.053,.021);
   stripB(stop,.485,.918,tl-.029,.035,wedge?0:.053,.024);
   stripB(amber,.834,.936,tl-.046,.019,.012,.026);
   if(m3){
    // Две высокие секции G80 и парный выпуск.
    inset(front,[[.013,.253,.714],[.247,.241,.721],[.332,.29,.67],[.368,.343,.539]],[[piano,.019],[mesh,.027,.928]]);
    for(let j=0;j<7;j++)stripF(black,.027,.301,.292+.06*j,.016,.012,.039);
    for(const [i,m] of [chrome,led,ruby].entries())stripF(m,.259+.019*i,.27+.019*i,.594,.054,.003,.044);
   }else if(suv){
    stripF(piano,0,.597,.837,.451,.026,.014);
    for(let j=0;j<5;j++)stripF(chrome,0,.591,.648+.093*j,.042,.017,.033);
    stripB(chrome,0,.594,.987,.057,-.008,.026);
    line(piano,.024,[[s*.613,1.852,-.293],[s*.623,1.943,.093],[s*.626,1.939,1.43],[s*.608,1.835,1.702]],8);
    line(chrome,.019,[side(-.702,.644,.016),side(.292,.644,.016),side(.735,.644,.016)]);
    line(seam,.009,[back(.816,.479,.008),back(.843,.861,.016),back(.833,1.067,.014)]);
   }else if(r8){
    inset(front,[[0,.203,.549],[.432,.222,.557],[.543,.398,.489]],[[piano,.016],[mesh,.027,.919]]);
    stripB(mesh,.022,.883,.364,.23,.021,.009);
   }else if(sti||civic){
    stripF(piano,0,lampStart,hl-.024,.146,.024,.011);
    stripF(mesh,0,.392,hl-.022,.088,.012,.022);
    stripF(mesh,0,.567,.341,.217,.04,.008);
    if(civic){
     stripB(running,.826,.899,.874,.142,.012,.024);
     line(running,.018,[back(.86,.927,.026),top(B,.699,.028)]);
     line(ruby,.009,[front(.01,.214,.035),front(.641,.213,.033),front(.97,.252,.028)]);
    }
   }else{
    // Закрытые крышки поворотных фар и линию капота строим на поверхности клина.
    for(const z of [-1.945,-1.804])line(seam,.006,range(11).map(t=>top(z,.522+.368*t,.007)));
    for(const u of [.522,.89])line(seam,.006,range(11).map(t=>top(-1.945+.141*t,u,.007)));
    stripF(black,0,.972,.277,.059,0,.012);
   }
   const gap=suv?.527:m3?.378:.366;
   stripF(mesh,.644,.941,gap,.166,.035,.009);
   if(sti||suv)ring(front,.799,gap+.008,.068,.056,.025,led);
   if(r8||m3)for(let j=0;j<3;j++)stripF(carbon,.661,.916,gap-.048+.049*j,.014,.024,.025);
   if(low){
    // Крупный боковой заборник, на R8 — углепластиковое лезвие.
    const scoop=(t,u,d)=>side(mix(wedge?-.264:.386,.754,t),mix(.314+.046*t,.397+.366*t,u),d);
    grid(mesh,23,9,(t,u)=>scoop(t,u,.012));
    for(const u of [0,1])line(piano,.017,range(21).map(t=>scoop(t,u,.019)));
    if(r8){
     grid(carbon,11,9,(t,u)=>side(.704+.139*t-.132*u,.278+.531*u,.054));
     grid(carbon,9,9,(t,u)=>pillar(.411+.212*t,u,.033));
     for(let j=0;j<6;j++)line(carbon,.009,range(11).map(t=>canopy(.764+.108*j,t*.654,.017)));
    }else{
     grid(paint,11,7,(t,u)=>top(.736+.551*t,.625+.211*u,.053+.115*(1-t)));
     grid(black,8,3,(t,u)=>top(.736,.625+.211*t,.169*u));
     for(const u of [.625,.836])grid(paint,10,3,(t,q)=>top(.736+.551*t,u,q*(.053+.115*(1-t))));
     for(let i=0;i<9;i++){
      const z=.901+.098*i;
      grid(piano,12,2,(t,u)=>top(z+.048*u,.48*t,.021+.021*u));
     }
     for(let i=0;i<3;i++)line(piano,.009,range(10).map(t=>side(.698+.041*i,.372+.313*t,.021)));
    }
   }
   if(sti||civic){
    const a=sti?-1.408:-1.214,d=sti?.276:.232;
    grid(sti?paint:piano,15,10,(u,t)=>top(a+d*t,u*(.303-.065*t),.008+(sti?.122:.037)*(1-t)));
    grid(black,14,3,(t,u)=>top(a,.302*t,.007+(sti?.12:.035)*u));
    grid(paint,12,3,(t,u)=>top(a+d*t,.303-.065*t,.007+u*(sti?.122:.037)*(1-t)));
   }
   for(const u of [wedge?.432:.46,.74])line(wedge?seam:paint,.005,range(23).map(t=>top(mix(F+.121,A,t),u-.117*t,.005)));
   const exhaust=civic?[.096]:m3||wedge?[.537,.684]:r8?[.705]:suv?[]:s===1?[.62]:[];
   for(const x of exhaust){
    const z=R+depth(R,x/sec(R,1));
    const r=r8?.086:.057;
    for(const [m,rad,d] of [[chrome,r,.046],[black,r-.011,.054]])
     put(new T.CylinderGeometry(rad,rad,.138,18).rotateX(PI/2),m,[s*x,sill+.108,z+d]);
   }
   select(aero);
   line(carbon,suv?.052:.03,range(24).map(t=>front(t,sill+.019,.021)));
   line(suv?chrome:carbon,suv?.056:.029,range(24).map(t=>side(mix(doorF-.032,doorR+.029,t),sill+.049,suv?.046:.017)));
   if(civic)line(ruby,.007,range(20).map(t=>side(mix(doorF,doorR,t),sill+.049,.046)));
   for(let j=0;j<3;j++)box(carbon,[s*(.207+j*.092),sill+.061,R+.037],[.014,.11,.302]);
   select(lip);
   const [x,mountY,z,h]=cfg.wing;
   if(!m3&&!suv){
    line(piano,.036,[top(z,x/sec(z,1),-.018),[s*x,h+.021,z+.022+(wedge?.06:0)]]);
    if(sti||civic)box(paint,[s*x,(mountY+h)/2,z],[.039,h-mountY,.14]);
   }
   if(suv)line(paint,.032,[canopy(1.643,.814),[s*.526,h,1.896]]);
   const span=suv?.719:m3?.731:.887;
   grid(r8||civic||wedge?carbon:paint,22,6,(t,u)=>[s*span*t,h+.039*u+.016*t*t,z+(u-.5)*(m3?.086:.163)+(wedge?.137:0)*t*t]);
   if(m3)grid(carbon,22,2,(t,u)=>between(top(z,t*span/sec(z,1)),[s*span*t,h+.013*t*t,z-.034],u));
   if(civic||sti)box(piano,[s*span,h+.046,z],[.027,.119,.235]);
   select(body);
  }
  if(civic)for(const [m,r,d] of [[chrome,.054,.06],[black,.043,.071]])
   put(new T.CylinderGeometry(r,r,.151,18).rotateX(PI/2),m,[0,sill+.108,R+tail+d]);
  for(const [y,z,d] of [[fy,F-nose,-1],[ry,R+tail,1]]){
   box(black,[0,y,z+.031*d],[.667,.167,.061]);
   sign(plaque,[0,y,z+.064*d],.618,.137,d<0?PI:0);
  }
  aero.name=id+'Kit';lip.name=id+'Wing';hvMerge(body);body.add(hvMerge(aero),hvMerge(lip));
  for(const [m,key] of [[stop,'brakeStrip'],[running,id+'Rings'],[plaque,id+'Plaques'],[beam,id+'Beam']])
   body.children.find(o=>o.material===m).name=key;
  body.name=id+'Exterior';
  return body;
 }
 function roadFar(id,{band,put,beam,tail,dark,rubber}){
  const spec=roadShapes[id],[F,R,front,rear,base]=spec.end,[A,L,H,B,y,belt,half]=spec.roof;
  const [hl,tl]=spec.light,[x,top,z,wing]=spec.wing;
  const paint=mat(({civic:0xdedede,countach:0xe4ab0a,r8:0x667180,impreza:0x0524a4,m3:0x102f88,landcruiser:0x0b1409})[id],.34,.46);
  const rim=mat(id==='impreza'?0xb58a24:0x505964,.35,.54);
  const width=Math.max(...spec.sections.map(q=>q[1]));
  band(paint,[[base,width*.926,F-front,R+rear,.196],[hl,width,F-front,R+rear,.184],[tl+.11,width*.936,F+.178,R,.146]]);
  band(dark,[[hl+.101,width*belt,A,B,.123],[y-.044,half,L,H,.103]]);
  band(paint,[[y-.05,half,L,H,.105],[y,half*.942,L+.028,H-.039,.085]]);
  put(new T.BoxGeometry(.613,.136,.074),rubber,0,spec.plate[0],F-front-.03);
  put(new T.BoxGeometry(.603,.131,.071),rubber,0,spec.plate[1],R+rear+.026);
  put(new T.BoxGeometry(1.637,.052,.159),dark,0,wing,z);
  for(const s of [-1,1]){
   if(wing>top)put(new T.BoxGeometry(.057,wing-top,.084),dark,s*x,(wing+top)*.5,z);
   put(new T.BoxGeometry(.391,.092,.073),beam,s*.566,hl+.035,F-front-.021);
   put(new T.BoxGeometry(.498,.089,.074),tail,s*.536,tl+.023,R+rear+.019);
   for(const {z,r} of roadAxles(spec)){
    put(new T.CylinderGeometry(r,r,.16,12).rotateZ(PI/2),rubber,s*(width-.049),r,z);
    put(new T.CircleGeometry(r*.636,10).rotateY(s*PI/2),rim,s*(width+.038),r,z);
   }
  }
 }
