 // Снежная комета. Колея и база исходной модели apex.
 const cometAxles=[-1.364,1.364].map(z=>({x:.91,z,r:.37,w:.257,rim:.249,arch:.49,forged:true}));
 function cometBody(color){
  const kit=panelTools(color);
  const {body,aero,lip,paint,carbon,black,piano,chrome,glass,mesh,seam,led,ruby,stop,
   box,put,grid,oval,line,sign,script,select}=kit;
  Object.assign(paint,{metalness:.49,roughness:.26,envMapIntensity:.52});
  Object.assign(glass,{opacity:.825,envMapIntensity:.47});
  const ice=mat(0x329ed4,.16,.42),beam=led.clone(),running=ruby.clone(),plate=script('COMET',69,105,true);
  ice.side=T.DoubleSide;ice.emissive.setHex(0x15baff);
  running.emissive.setHex(0xff0929);
  const F=-2.01,R=2.022,A=-1.176,B=1.572,belt=.807,sill=.138;
  // Плечи над колёсами отделены от низкой оси капота.
  const sec=profile([
   [F,.892,.554,.494,.581],[-1.872,.988,.754,.514,.789],[-1.607,1.052,.852,.566,.888],
   [-1.364,1.064,.913,.636,.935],[A,1.043,.871,.686,.914],
   [-.83,1.007,.799,.742,.85],[-.19,.973,.817,.772,.847],
   [.512,.998,.899,.814,.933],[1.033,1.047,.928,.826,.969],
   [1.364,1.065,.948,.823,.989],[B,1.058,.921,.814,.954],[R,.964,.773,.824,.848]
  ]);
  const smooth=t=>t*t*(3-2*t);
  const crown=(z,u)=>mix(sec(z,3),sec(z,4),smooth(clamp((u-.39)/.432)))+
   (sec(z,2)-sec(z,4))*(1-Math.sqrt(1-clamp((u-.822)/.178)**2));
  const depth=(z,u)=>z===F?.296*(1-u**3)+.056*(1-u*u):.227*(1-u**4);
  const channel=(z,y)=>.116*Math.exp(-((z-.483)**2)/.169-((y-.511)**2)/.023);
  const skin=fastbackSkin(kit,cometAxles,{F,A,B,R,sill,belt,sec,crown,compact:true});
  const roof=profile([
   [A,crown(A,0),crown(A,belt),sec(A,1)*belt,0],[-.768,.928,.934,.753,.042],
   [-.285,1.158,1.076,.674,.073],[.108,1.276,1.163,.616,.021],
   [.431,1.302,1.181,.593,-.011],[.893,1.215,1.13,.603,-.04],
   [1.268,1.034,1.019,.691,-.041],[B,crown(B,0),crown(B,belt),sec(B,1)*belt,0]
  ]);
  box(black,[0,.158,0],[1.22,.039,4.07]);
  for(const s of [-1,1]){
   const side=(z,y,d=0)=>[s*(sec(z,1)-.074*clamp((sec(z,2)-y)/.61)**2-channel(z,y)+d),y,z];
   const face=(z,u,y,d=0)=>[s*u*mix(sec(z,1),Math.abs(side(z,y)[0]),u**3),y,z+(z===F?-1:1)*(depth(z,u)+d)];
   const top=(z,u,d=0)=>[s*u*sec(z,1),crown(z,u)+d,z-depth(F,u)*clamp((-z-1.86)/(-F-1.86))**3+
    depth(R,u)*clamp((z-1.86)/(R-1.86))**3];
   skin(s,side,face,top);
   const {pane,pillar,canopy}=fastbackGlass(grid,s,top,roof,A,B,belt);
   // Сплошное остекление и узкая центральная дуга.
   for(const [a,b,m] of [[A,A+.048,piano],[A+.048,.337,glass],[.337,.431,piano],[.431,B-.046,glass],[B-.046,B,piano]]){
    pane(a,b,0,.974,m,14,22);
    pane(a,b,.974,1,piano,2,22);
    grid(m===glass?glass:piano,20,7,(t,v)=>pillar(mix(a,b,t),v));
   }
   line(chrome,.008,range(48).map(t=>canopy(mix(A,B,t),1,.003)));
   line(piano,.016,range(46).map(t=>top(mix(A,B,t),belt,.009)));
   line(ice,.007,range(26).map(t=>canopy(.394,t,.005)));
   for(const z of [-.533,.639]){
    line(piano,.021,range(12).map(t=>pillar(z,t,.006)));
    line(seam,.004,range(18).map(t=>side(z-.105*Math.sin(PI*t),mix(.25,sec(z,2),t),.005)));
   }
   line(seam,.004,range(24).map(t=>side(mix(-.533,.639,t),.25,.004)));
   line(chrome,.013,[side(.253,.78,.011),side(.408,.799,.01)]);
   line(carbon,.019,[top(-.553,.85),[s*.916,.898,-.528],[s*1.006,.95,-.564]],4);
   oval(piano,[s*1.008,.962,-.567],[.101,.049,.082]);
   oval(chrome,[s*1.008,.963,-.498],[.079,.036,.018]);
   // Утопленный канал с направляющей и ребром порога.
   function duct(t,v,d){
    const z=mix(-.324,.801,t)-v*.056*t;
    return side(z,mix(.373-.086*t,.406+.351*t,v),d);
   }
   grid(mesh,29,12,(t,v)=>duct(t,v,.005));
   for(const v of [0,1])line(carbon,.017,range(28).map(t=>duct(t,v,.012)));
   line(ice,.011,range(28).map(t=>duct(t,.102,.021)));
   for(const t of [.793,.875,.957])line(piano,.018,range(10).map(v=>duct(t,v,.017)));
   for(const z of [F,R]){
    const front=z===F,at=(u,y,d)=>face(z,u,y,d);
    const band=(m,a,b,y1,y2,d)=>grid(m,26,4,(t,v)=>{
     const u=mix(a,b,t);return at(u,mix(y1,y2,v)+(front?.123*u*u:.093*u**4),d);
    });
    band(piano,front?.386:0,.967,front?.334:.486,front?.462:.639,.008);
    band(front?beam:running,front?.446:0,.917,front?.389:.568,front?.413:.595,.017);
    if(!front)band(stop,.503,.906,.518,.546,.017);
    band(mesh,.382,.886,.182,front?.283:.391,.006);
    for(let i=0;i<4;i++){
     const u=.467+.094*i;
     line(carbon,.012,[at(u,.217,.024),at(u+.035,front?.303:.385,.02)]);
    }
   }
   line(chrome,.008,range(20).map(t=>top(mix(-1.984,A,t),.363+.189*t,.007)));
   for(const {z,r,arch} of cometAxles){
    line(piano,.011,range(32).map(t=>side(z+arch*Math.cos(PI*t),r+arch*Math.sin(PI*t),.002)));
    grid(black,32,1,(t,v)=>[s*.607,mix(sill,r+arch*Math.sin(PI*t),v),z+arch*Math.cos(PI*t)]);
   }
   // Ледяные грани закреплены на гребнях задних крыльев.
   for(let j=0;j<4;j++){
    const z=1.159+j*.179,[x,y]=top(z,.806),h=.113+.035*j;
    oval(piano,[x,y+.014,z],[.077,.031,.091]);
    const crystal=put(new T.OctahedronGeometry(1),ice,[x+s*.012,y+.025+h*.726,z+.548*h]);
    crystal.scale.set(.052,h,.077);crystal.rotation.x=.643;crystal.rotation.z=-s*.15;
   }
   select(aero);
   line(carbon,.042,range(31).map(t=>face(F,t,.155,.009)));
   line(carbon,.047,range(23).map(t=>side(mix(-.843,.851,t),.167,.017)));
   line(ice,.012,range(23).map(t=>side(mix(-.843,.851,t),.173,.061)));
   for(const u of [.426,.669,.822])box(carbon,[s*u,.184,2.032],[.031,.154,.314]);
   select(lip);
   line(piano,.029,[top(1.875,.531),[s*.565,1.053,2.008]]);
   grid(carbon,20,5,(u,t)=>[s*u*1.018,1.04+.042*t+.056*u**4,1.942+.186*t-.104*u*u]);
   line(ice,.012,range(20).map(u=>[s*u*1.018,1.082+.056*u**4,2.128-.104*u*u]));
   select(body);
  }
  for(const [y,z,d] of [[.303,-2.36,-1],[.406,2.247,1]]){
   box(black,[0,y,z],[.662,.169,.043]);sign(plate,[0,y,z+d*.024],.617,.127,d<0?PI:0);
  }
  aero.name='ny_cometKit';lip.name='ny_cometWing';
  hvMerge(body);body.add(hvMerge(aero),hvMerge(lip));
  for(const [m,name] of [[stop,'brakeStrip'],[running,'ny_cometRings'],[plate,'ny_cometPlaques'],[beam,'ny_cometBeam'],[ice,'cometIce']])
   body.children.find(o=>o.material===m).name=name;
  body.name='ny_cometExterior';return body;
 }
 function distantCometModel({put,band,beam,tail,dark,rubber}){
  const blue=mat(0x659bd2,.36,.38),cyan=mat(0x11bffe,.19,.43);
  band(blue,[[.151,.975,-2.343,2.21,.301],[.496,1.024,-2.325,2.2,.298],[.838,1.02,-1.618,2.078,.265]]);
  band(dark,[[.77,.846,-1.172,1.55,.24],[1.277,.613,-.116,.677,.159]]);
  put(new T.BoxGeometry(1.97,.068,.208),dark,0,1.051,2.018);
  put(new T.BoxGeometry(1.739,.073,.08),tail,0,.588,2.192);
  for(const s of [-1,1]){
   for(const {z,r} of cometAxles){
    put(new T.CylinderGeometry(r,r,.214,12).rotateZ(PI/2),rubber,s*.953,r,z);
    put(new T.CircleGeometry(.243,10).rotateY(s*PI/2),blue,s*1.065,r,z);
   }
   put(new T.BoxGeometry(.529,.05,.083),beam,s*.615,.459,-2.324).rotation.y=-s*.174;
   put(new T.BoxGeometry(.045,.134,1.23),dark,s*1.022,.474,.136);
   put(new T.BoxGeometry(.053,.043,1.671),cyan,s*1.021,.218,0);
   put(new T.BoxGeometry(.063,.295,.088),dark,s*.53,.935,2);
   for(let j=0;j<3;j++)put(new T.ConeGeometry(.079,.317,4),cyan,s*.84,.983,1.312+j*.198).rotation.x=.66;
  }
 }
