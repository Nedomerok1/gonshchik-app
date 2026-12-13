 // Стартовое купе. Метровая сетка по ND RF, без изменения паспорта sport.
 const starterAxles=[
  {x:.7475,z:-1.182,r:.308,w:.205,rim:.221,arch:.408},
  {x:.7525,z:1.128,r:.308,w:.205,rim:.221,arch:.402}
 ];
 function starterBody(color){
  const kit=panelTools(color);
  const {body,aero,lip,paint,black,carbon,piano,seam,chrome,glass,mesh,ruby,stop,led,amber,
   box,oval,put,grid,line,select,inset,ring,sign,script}=kit;
  Object.assign(paint,{metalness:.54,roughness:.23,envMapIntensity:.52});
  Object.assign(glass,{opacity:.86,envMapIntensity:.52});
  const lens=glass.clone(),running=ruby.clone(),projector=led.clone();
  lens.opacity=.19;lens.color.setHex(0x556777);
  running.emissive.setHex(0xff0300);running.emissiveIntensity=0;
  mesh.map.repeat.set(3,3);mesh.color.setHex(0x44494e);
  const F=-1.634,A=-.558,B=1.385,R=1.663,belt=.825,sill=.167;
  // Полуширина, край крыла, середина капота и гребень крыла.
  const sec=profile([
   [F,.787,.596,.686,.688],[-1.533,.829,.685,.702,.754],
   [-1.308,.861,.759,.73,.789],[-1.16,.866,.772,.75,.796],
   [-.879,.853,.746,.779,.799],[A,.826,.74,.809,.812],
   [-.273,.813,.747,.811,.811],[.211,.805,.751,.809,.81],
   [.585,.829,.775,.828,.842],[.931,.86,.82,.875,.891],
   [1.148,.8675,.836,.886,.91],[B,.859,.828,.876,.89],[R,.792,.761,.873,.851]
  ]);
  const hill=t=>Math.exp(-t*t),ease=t=>t*t*(3-2*t);
  const crown=(z,u)=>mix(sec(z,3),sec(z,4),ease(clamp((u-.35)/.42)))+
   (sec(z,2)-sec(z,4))*(1-Math.sqrt(1-clamp((u-.77)/.23)**2));
  const width=(z,y)=>{
   const k=clamp((sec(z,2)-y)/(sec(z,2)-sill));
   return sec(z,1)-.042*k**3-.02*hill((y-.4-.082*z)/.12)*hill(z/.78)
    +.009*hill((y-.264)/.042)*hill(z/.83);
  };
  const nose=(u,y)=>.154*(1-u*u)+.157*(1-u**7)+(1-u**4)*
   (.012*hill((y-.485)/.08)-.049*hill((y-.171)/.065)-.085*clamp((y-.48)/.216)**2);
  const tail=(u,y)=>.114*(1-u*u)+.158*(1-u**9)+(1-u**5)*
   (.032*hill((y-.53)/.095)-.064*hill((y-.23)/.085)-.03*hill((y-.747)/.047));
  const skin=fastbackSkin(kit,starterAxles,{F,A,B,R,sill,belt,sec,crown});
  const roof=profile([
   [A,crown(A,0),crown(A,belt),sec(A,1)*belt,0],[-.345,.917,.884,.644,.058],
   [-.09,1.104,1.043,.587,.092],[.069,1.193,1.143,.558,.065],
   [.26,1.225,1.18,.557,.021],[.5,1.234,1.185,.56,-.008],
   [.69,1.219,1.167,.562,-.035],[.868,1.167,1.121,.573,-.047],
   [1.108,1.046,1.018,.618,-.028],[B,crown(B,0),crown(B,belt),sec(B,1)*belt,0]
  ]);
  box(black,[0,.183,0],[1.2,.035,3.48]);
  const plate=script('SPORT',72,110,true);
  for(const s of [-1,1]){
   const side=(z,y,d=0)=>[s*(width(z,y)+d),y,z];
   const face=(z,u,y,d=0)=>[s*u*mix(sec(z,1),width(z,y),u**4),y,z+(z===F?-nose(u,y)-d:tail(u,y)+d)];
   const front=(...p)=>face(F,...p),rear=(...p)=>face(R,...p);
   const top=(z,u,d=0)=>{
    const y=crown(z,u);
    return [s*u*sec(z,1),y+d,z-nose(u,y)*clamp((-z-.99)/(-F-.99))**3+tail(u,y)*clamp((z-1.4)/(R-1.4))**3];
   };
   skin(s,side,face,top);
   for(const {z,r,arch} of starterAxles){
    // Подкрылок снаружи боковины старого салона. Нижний край примыкает к полу.
    grid(black,32,1,(u,v)=>[s*.615,mix(sill,r+arch*Math.sin(PI*u),v),z+arch*Math.cos(PI*u)]);
    grid(black,1,1,(u,v)=>[s*mix(.56,.616,u),sill,z+arch*(2*v-1)]);
    line(seam,.005,range(32).map(t=>side(z+arch*Math.cos(PI*t),r+arch*Math.sin(PI*t),.001)));
   }
   // Крыша, глухие задние стойки, уплотнения стёкол.
   const {pillar,pane,canopy}=fastbackGlass(grid,s,top,roof,A,B,belt);
   for(const [a,b,m,u] of [[A,-.51,piano,1],[-.51,.061,glass,.94],[.061,.105,piano,1],[.105,.71,paint,1],
    [.71,.78,piano,1],[.78,1.24,glass,.76],[1.24,1.29,piano,.76],[1.29,B,paint,1]]){
    pane(a,b,0,u,m,16,12);
    if(u<1)pane(a,b,u,1,a<0?piano:paint,6,12);
   }
   for(const z of [A,.105,.19,.665,.71,1.29])line(seam,.0034,range(16).map(u=>canopy(z,u,.003)));
   for(const [a,b,m] of [[A,-.413,piano],[-.413,.756,glass],[.756,B,paint]]){
    grid(m,28,10,(u,v)=>pillar(mix(a,b,u),v));
   }
   for(const k of [0,1])grid(piano,40,3,(u,v)=>pillar(mix(-.413,.756,u),Math.abs(k-v*(.049+.21*(1-u)**8+.11*u**10)),.003));
   for(const z of [.592,.737])grid(piano,3,8,(u,v)=>pillar(z+.019*u,v,.005));
   // Дверь и выступающие задние крылья.
   const door=[[-.434,.737],[-.453,.56],[-.47,.32],[-.428,.271],[.132,.262],[.461,.28],[.6,.395],[.65,.633],[.672,.79]];
   line(seam,.0032,door.map(([z,y])=>side(z,y,.004)),6);
   for(const z of [-.434,.672])line(seam,.003,range(14).map(t=>top(z,1-(1-belt)*t*t,.003)));
   line(seam,.003,range(32).map(t=>top(mix(F,A,t),.51+.288*t,.004)));
   oval(piano,side(.509,.727,.002),[.008,.029,.102]);
   oval(paint,side(.51,.731,.014),[.016,.018,.097]);
   oval(chrome,side(.578,.73,.029),[.005,.009,.009]);
   // Ножка, окрашенный корпус и утопленное зеркало.
   line(carbon,.022,[side(-.268,.771),[s*.828,.843,-.258],[s*.89,.881,-.246]],3);
   oval(piano,[s*.901,.896,-.237],[.123,.062,.08]);
   oval(paint,[s*.903,.911,-.252],[.123,.055,.071]);
   oval(piano,[s*.902,.895,-.181],[.109,.051,.026]);
   oval(chrome,[s*.902,.895,-.174],[.099,.041,.025]);
   line(amber,.0038,range(9).map(t=>[s*(.946+.067*t),.892+.008*t,-.319+.05*t*t]));
   // Зазор крышки багажника продолжается от фонарей до ниши номера.
   line(seam,.0031,[[.43,.768],[.397,.691],[.366,.643],[.27,.621],[0,.62]].map(p=>rear(...p,.004)),4);
   line(seam,.003,range(20).map(t=>front(t*.51,.67-.024*t*t,.004)));
   inset(rear,[[0,.164,.295],[.425,.164,.282],[.699,.163,.236],[.78,.167,.18]],[[carbon,.007],[piano,.012,.92]]);
   line(carbon,.006,range(16).map(t=>rear(t*.456,.496-.014*t**3,.005)));
   select(aero);
   for(const x of [.13,.265])box(carbon,[s*x,.174,1.865],[.011,.055,.126]);
   select(body);
   // Скошенные вертикальные края у заднего отражателя.
   line(seam,.003,range(10).map(t=>rear(.925-.068*t,.294+.33*t,.004)));
   select(aero);
   grid(carbon,24,5,(u,v)=>side(mix(-.768,.72,u),.145+.055*v,.012+.015*Math.sin(PI*v)));
   grid(carbon,30,5,(u,v)=>front(u,.152+.041*v,.008+.021*Math.sin(PI*v)));
   select(body);
   // Вогнутая решётка, ламели и узкие фары с линзой проектора.
   inset(front,[[0,.209,.495],[.42,.225,.491],[.577,.283,.476],[.639,.415,.454]],
    [[carbon,.006],[mesh,.011,.965]]);
   for(const y of [.273,.332,.391,.45])line(piano,.007,range(20).map(t=>front(t*(.52+(y-.27)*.42),y,.016)));
   const lamp=[[.446,.548,.551],[.608,.519,.591],[.771,.517,.623],[.893,.555,.641],[.975,.623,.625]];
   inset(front,lamp,[[seam,.005],[piano,.011,.943],[lens,.043,.977]]);
   ring(front,.74,.571,.068,.048,.018,chrome);
   ring(front,.74,.571,.059,.042,.023,black);
   ring(front,.74,.571,.048,.035,.028,projector);
   ring(front,.74,.571,.022,.017,.033,led);
   line(chrome,.0035,range(14).map(t=>front(.529+.355*t,.56+.065*t+.009*Math.sin(PI*t),.022)));
   line(led,.007,range(18).map(t=>front(.494+.337*t,.548-.025*Math.sin(t*PI*.92),.027)));
   line(amber,.006,range(8).map(t=>front(.852+.064*t,.588+.022*t,.025)));
   inset(front,[[.718,.388,.392],[.832,.291,.363],[.97,.245,.252]],[[piano,.01]]);
   line(led,.007,range(12).map(t=>front(.788+.144*t,.353-.084*t,.018)));
   // Кольцевой габарит и отдельная секция тормоза.
   inset(rear,[[.569,.63,.761],[.751,.646,.748],[.925,.696,.721],[.957,.712,.713]],
    [[black,.006],[ruby,.014,.935],[lens,.035,.89]]);
   line(running,.011,range(16).map(t=>rear(.634+.256*t,.736-.032*t,.021)));
   line(chrome,.009,range(16).map(t=>rear(.664+.184*t,.698+.009*t,.021)));
   for(const [m,k,d] of [[piano,1,.017],[ruby,.944,.022],[running,.843,.028],[stop,.618,.033]])
    ring(rear,.555,.695,.123*k,.087*k,d,m);
   line(seam,.003,range(20).map(t=>rear(.475*t,.773-.012*t,.003)));
   line(seam,.003,range(14).map(t=>top(mix(1.27,R,t),.606-.109*t,.004)));
   inset(rear,[[.62,.326,.337],[.838,.246,.319],[.923,.244,.26]],[[seam,.006],[ruby,.013,.82]]);
   select(lip);
   grid(paint,22,6,(u,v)=>rear(.795*u,.827+.034*v,.006+.023*v*(1-u**4)));
   select(body);
  }
  for(const x of [.418,.503]){
   put(new T.CylinderGeometry(.038,.042,.151,24,1,true).rotateX(PI/2),chrome,[x,.211,1.849]);
   put(new T.CircleGeometry(.036,24),black,[x,.211,1.919]);
  }
  box(piano,[0,.906,1.36],[.36,.025,.024]);
  box(stop,[0,.91,1.367],[.342,.014,.017]);
  // Собственный знак купе, без привязки к серийной марке.
  for(const d of [-1,1]){
   const y=d<0?.595:.695,z=d<0?-1.924:1.928;
   oval(piano,[0,y,z],[.065,.029,.009]);
   line(chrome,.005,[[-.053,y+.012,z+d*.009],[0,y-.014,z+d*.011],[.053,y+.012,z+d*.009]],3);
  }
  sign(plate,[0,.389,-1.974],.46,.114,PI);
  sign(plate,[0,.408,1.955],.46,.114);
  aero.name='sportKit';lip.name='sportWing';
  hvMerge(body);body.add(hvMerge(aero),hvMerge(lip));
  for(const [m,name] of [[stop,'brakeStrip'],[running,'sportRings'],[plate,'sportPlaques'],[projector,'sportBeam']])
   body.children.find(o=>o.material===m).name=name;
  body.name='sportExterior';
  return body;
 }
