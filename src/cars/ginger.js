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
  const skin=fastbackSkin(kit,gingerAxles,{F,A,B,R,belt,sill,sec,crown});
  const roof=profile([
   [A,crown(A,0),crown(A,belt),sec(A,1)*belt,0],[-.51,1.159,1.11,.743,.059],
   [-.218,1.446,1.381,.68,.069],[-.096,1.522,1.462,.667,.045],[.28,1.584,1.512,.68,0],
   [.824,1.591,1.521,.679,-.012],[1.131,1.549,1.483,.67,-.031],[1.269,1.431,1.38,.682,-.032],
   [1.4,1.122,1.091,.72,-.023],[B,crown(B,0),crown(B,belt),sec(B,1)*belt,0]
  ]);
  box(black,[0,.214,0],[1.245,.03,3.12]);
  const plaque=script('GINGER',68,104,true);
  const sweets=[candy,mat(0x068062,.25,.16),gold];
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
   line(seam,.004,range(18).map(t=>top(mix(F,A,t),.46+.237*t,.004)));
   // Хромированный обод, внутренняя чаша, лампа и рассеиватель.
   for(const [m,r,d] of [[piano,.154,.022],[chrome,.14,.039],[black,.122,.045],[beam,.09,.056],[lens,.119,.067]])
    ring(front,.692,.619,r/.75,r,d,m);
   ring(front,.692,.619,.133,.101,.061,icing,.916);
   ring(front,.854,.439,.053,.029,.026,amber);
   inset(front,[[0,.395,.69],[.23,.409,.68],[.376,.451,.63],[.43,.516,.571]],[[gold,.012],[piano,.022,.921],[mesh,.028,.81]]);
   for(const y of [.484,.536,.588])line(chrome,.006,range(12).map(t=>front(.323*t,y,.038)));
   line(icing,.023,range(23).map(t=>front(t*.963,.31+.02*t,.008)));
   line(chrome,.013,range(23).map(t=>rear(t*.968,.355+.031*t,.011)));
   // Пятая дверь, кнопка, двухсекционные фонари и отражатели.
   line(seam,.004,[[.758,.88],[.586,.823],[.559,.495],[.518,.445],[0,.441]].map(p=>rear(...p,.007)),5);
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
  box(stop,[0,1.448,1.271],[.38,.025,.025]);
  sign(plaque,[0,.351,-1.805],.478,.114,PI);
  sign(plaque,[0,.602,1.732],.478,.114);
  put(new T.CylinderGeometry(.049,.049,.213,20,1,true).rotateX(PI/2),chrome,[.489,.229,1.617]);
  put(new T.CircleGeometry(.046,20),black,[.489,.229,1.718]);
  aero.name='ny_gingerKit';lip.name='ny_gingerWing';
  hvMerge(body);body.add(hvMerge(aero),hvMerge(lip));
  for(const [m,name] of [[stop,'brakeStrip'],[running,'ny_gingerRings'],[plaque,'ny_gingerPlaques'],[beam,'ny_gingerBeam']])
   body.children.find(o=>o.material===m).name=name;
  body.name='ny_gingerExterior';
  return body;
 }
