 // ГАЗ-24 первой серии. База 2800 мм, колея 1476/1420 мм.
 const volgaAxles=[[-1.49,.738],[1.31,.71]].map(([z,x])=>({x,z,r:.341,w:.194,rim:.194,arch:.445,classic:true}));
 function volgaBody(color,id='ny_elka'){
  const kit=panelTools(color);
  const {body,aero,lip,paint,piano,black,seam,chrome,glass,ruby,led,stop,amber,
   put,box,oval,grid,line,select,inset,ring,script,sign}=kit;
  Object.assign(paint,{roughness:.28,metalness:.51,envMapIntensity:.65});
  const running=ruby.clone(),beam=led.clone(),lens=glass.clone();
  lens.opacity=.25;lens.color.setHex(0x889ab0);
  running.emissive.setHex(0xff0e04);running.emissiveIntensity=0;
  const F=-2.198,A=-.996,B=1.405,R=2.169,belt=.916,sill=.244;
  const sec=profile([
   [F,.854,.822,.885,.914],[-2.115,.881,.855,.901,.925],[-1.55,.894,.89,.941,.952],
   [A,.896,.901,.966,.969],[.19,.895,.896,.954,.961],[1.114,.896,.873,.928,.939],
   [B,.896,.864,.922,.926],[2.061,.881,.815,.865,.888],[R,.859,.791,.847,.863]
  ]);
  const crown=(z,u)=>mix(sec(z,3),sec(z,4),u**1.8)-(sec(z,4)-sec(z,2))*(1-Math.sqrt(1-clamp((u-.897)/.103)**2));
  const width=(z,y)=>sec(z,1)-.052*clamp((sec(z,2)-y)/.633)**2+.005*Math.exp(-((y-.781)**2)/.0023);
  const depth=(u,y)=>(1-u**8)*(.072-.029*clamp((.53-y)/.24));
  const skin=fastbackSkin(kit,volgaAxles,{F,A,B,R,belt,sill,sec,crown,compact:true});
  const roof=profile([
   [A,crown(A,0),crown(A,belt),sec(A,1)*belt,0],[-.857,1.09,1.062,.791,.061],
   [-.5,1.406,1.359,.714,.058],[-.385,1.467,1.421,.702,.021],
   [-.171,1.486,1.44,.709,0],[.591,1.489,1.438,.701,0],[.842,1.463,1.411,.694,-.026],
   [.967,1.391,1.331,.71,-.046],[1.29,1.065,1.024,.782,-.05],[B,crown(B,0),crown(B,belt),sec(B,1)*belt,0]
  ]);
  const plaque=script('24 ГАЗ',71,100,true),badge=script('Волга',101,120);
  box(black,[0,.253,0],[1.218,.024,4.27]);
  for(const s of [-1,1]){
   const side=(z,y,d=0)=>[s*(width(z,y)+d),y,z];
   const face=(z,u,y,d=0)=>[s*u*mix(sec(z,1),width(z,y),u**4),y,z+Math.sign(z)*(depth(u,y)+d)];
   const front=(...p)=>face(F,...p),rear=(...p)=>face(R,...p);
   const top=(z,u,d=0)=>{
    const y=crown(z,u);
    return [s*u*sec(z,1),y+d,z+Math.sign(z)*depth(u,y)*clamp((Math.abs(z)-1.89)/(Math.abs(z<0?F:R)-1.89))**3];
   };
   skin(s,side,face,top);
   for(const {z,r,arch} of volgaAxles){
    const edge=range(24).map(t=>side(z+arch*Math.cos(t*PI),r+arch*Math.sin(t*PI),.006));
    line(chrome,.008,[side(z+arch,sill),...edge,side(z-arch,sill)]);
   }
   const {pillar,pane,canopy}=fastbackGlass(grid,s,top,roof,A,B,belt);
   for(const [a,b,m,w] of [[A,-.944,paint,1],[-.944,-.446,glass,.936],[-.446,.902,paint,1],[.902,1.344,glass,.872],[1.344,B,paint,1]]){
    pane(a,b,0,w,m,11,12);
    if(w<1){
     pane(a,b,w,1,paint,4,12);
     for(const z of [a,b])line(chrome,.009,range(11).map(t=>canopy(z,w*t,.003)));
     line(chrome,.009,range(12).map(t=>canopy(mix(a,b,t),w,.003)));
    }
   }
   for(const [a,b,m] of [[A,-.851,paint],[-.851,.155,glass],[.155,.223,piano],[.223,.925,glass],[.925,B,paint]])
    grid(m,14,5,(u,v)=>pillar(mix(a,b,u),v));
   for(const v of [0,1])line(chrome,.012,range(36).map(t=>pillar(mix(-.851,.925,t),v,.003)));
   for(const z of [-.851,-.487,.157,.22,.925])line(chrome,.011,range(8).map(t=>pillar(z,t,.003)));
   line(chrome,.012,range(32).map(t=>pillar(mix(-.445,.95,t),1,.015)));
   line(chrome,.009,range(38).map(t=>side(mix(F,R,t),sec(mix(F,R,t),2)-.041,.004)));
   line(seam,.004,range(24).map(t=>top(mix(F,A,t),.768+.072*t,.005)));
   line(seam,.004,range(16).map(t=>top(mix(B,R,t),.827,.005)));
   // Обе щётки повторяют изгиб ветрового стекла.
   line(black,.009,range(11).map(t=>canopy(-.901+.044*t,.089+.677*t,.011)));
   line(chrome,.006,[canopy(-.948,.177,.014),canopy(-.878,.417,.022)]);
   for(let i=0;i<13;i++)line(seam,.005,[top(-1.078,.081+.031*i,.005),top(-1.021,.081+.031*i,.005)]);
   // Четыре двери, задний проём обходит арку.
   for(const pts of [[[-.851,.945],[-.851,.777],[-.843,.437],[-.784,.302],[.138,.302],[.729,.302],[.816,.389],[.913,.737],[.925,.917]],[[.182,.302],[.184,.721],[.183,.94]]])
    line(seam,.004,pts.map(p=>side(...p,.004)),4);
   for(const z of [.031,.761]){
    oval(piano,side(z,.772,.009),[.013,.024,.093]);
    box(chrome,side(z,.784,.026),[.028,.023,.157]);
    oval(chrome,side(z+.066,.752,.022),[.016,.015,.015]);
   }
   sign(badge,side(-1.634,.797,.013),.207,.061,s*PI/2);
   line(chrome,.017,[side(-.703,.934),[s*.901,1.011,-.682],[s*.978,1.037,-.65]],4);
   oval(chrome,[s*.97,1.049,-.65],[.098,.065,.052]);
   oval(piano,[s*.97,1.049,-.619],[.087,.056,.032]);
   oval(chrome,[s*.97,1.049,-.607],[.081,.049,.029]);
   // Трёхгранная решётка, круглые отражатели и подфарники.
   inset(front,[[0,.592,.852],[.68,.592,.852],[.877,.593,.851],[.956,.619,.822]],[[chrome,.012],[piano,.018,.971]]);
   for(let i=0;i<21;i++){
    const u=.017+i*.03;
    line(chrome,.007,[front(u,.597,.026),front(u,.719,.055),front(u,.845,.026)]);
   }
   for(const [m,r,d] of [[chrome,.139,.035],[black,.122,.044],[chrome,.113,.051],[beam,.099,.058],[lens,.102,.069]])
    ring(front,.8,.725,r/.85,r,d,m);
   for(let i=-2;i<=2;i++)line(chrome,.002,[front(.8+i*.032,.657,.074),front(.8+i*.032,.794,.074)]);
   inset(front,[[.414,.467,.568],[.615,.467,.568]],[[chrome,.023],[amber,.034,.812]]);
   inset(front,[[.662,.481,.574],[.813,.481,.574]],[[chrome,.021],[led,.029,.81]]);
   inset(front,[[.818,.481,.574],[.994,.481,.574]],[[chrome,.02],[amber,.027,.865]]);
   line(chrome,.006,range(11).map(t=>side(-2.172+t*.168,.509,.007)));
   box(amber,side(-2.101,.536,.004),[.023,.059,.147]);
   for(let i=0;i<3;i++)line(chrome,.003,[front(.45+.065*i,.493,.038),front(.45+.065*i,.552,.038)]);
   line(seam,.005,range(9).map(t=>front(.763*t,.871,.003)));
   // Вертикальные задние фонари с раздельными секциями.
   inset(rear,[[.778,.694,.699],[.819,.508,.804],[.956,.508,.804],[.993,.68,.69]],[[chrome,.024],[piano,.03,.897]]);
   inset(rear,[[.804,.687,.698],[.83,.687,.789],[.946,.687,.789],[.976,.687,.695]],[[running,.039],[stop,.042,.71],[lens,.052]]);
   inset(rear,[[.812,.611,.677],[.969,.611,.677]],[[amber,.042]]);
   inset(rear,[[.828,.527,.599],[.952,.527,.599]],[[led,.04]]);
   for(const u of [.824,.954])line(chrome,.005,[rear(u,.594,.047),rear(u,.688,.047)]);
   line(chrome,.006,range(10).map(t=>rear(.817+.147*t,.684,.049)));
   inset(rear,[[.291,.476,.54],[.454,.476,.54]],[[chrome,.022],[ruby,.034,.849]]);
   line(chrome,.014,range(15).map(t=>rear(.793*t,.683,.017)));
   line(seam,.005,[rear(0,.468,.008),rear(.708,.468,.008),rear(.758,.513,.008),rear(.826,.839,.008)],4);
   for(const [z,map] of [[F,front],[R,rear]]){
    const d=Math.sign(z);
    const bumper=[...range(16).map(t=>map(.979*t,.411,.079)),[s*.883,.411,z+d*.026],[s*.895,.411,z-d*.142]];
    line(chrome,.056,bumper,2);
    line(piano,.014,bumper.map(([x,y,b])=>[x+s*.012,y-.021,b+d*.049]),2);
    box(chrome,[s*.354,.401,z+d*.152],[.052,.206,.074]);
    box(black,[s*.354,.401,z+d*.174],[.033,.171,.019]);
   }
   select(aero);line(chrome,.015,[side(-1.03,.271),side(-.13,.271),side(.85,.271)]);select(body);
   select(lip);line(chrome,.007,range(19).map(t=>top(2.161,.824*t,.006)));select(body);
  }
  box(chrome,[0,.781,-2.335],[.081,.096,.018]);
  box(ruby,[0,.781,-2.346],[.061,.077,.009]);
  box(black,[0,.603,2.248],[.523,.138,.021]);
  box(chrome,[0,.726,2.266],[.07,.062,.033]);
  box(piano,[0,.722,2.286],[.009,.028,.009]);
  sign(badge,[.46,.578,2.251],.264,.077);
  sign(plaque,[0,.311,-2.386],.484,.109,PI);
  sign(plaque,[0,.603,2.26],.484,.109);
  put(new T.CylinderGeometry(.034,.034,.31,16,1,true).rotateX(PI/2),chrome,[.56,.232,2.126]);
  put(new T.CircleGeometry(.031,16),black,[.56,.232,2.276]);
  const bulbs=id==='ny_elka'?volgaTree(kit):[];
  if(id==='volga'){
   // Штатная антенна на правом крыле, эмблема 24.
   line(chrome,.004,[[.719,.969,-1.093],[.725,1.347,-1.022]]);
   oval(piano,[.719,.961,-1.093],[.032,.037,.026]);
   oval(chrome,[.725,1.347,-1.022],[.008,.009,.008]);
   sign(script('24',96,113),[-.579,.582,2.243],.127,.058);
  }
  aero.name=id+'Kit';lip.name=id+'Wing';
  hvMerge(body);body.add(hvMerge(aero),hvMerge(lip));
  for(const [m,name] of [[stop,'brakeStrip'],[running,id+'Rings'],[plaque,id+'Plaques'],[beam,id+'Beam']])
   body.children.find(o=>o.material===m).name=name;
  bulbs.forEach((m,i)=>{body.children.find(o=>o.material===m).name='elkaBulb'+i});
  body.name=id+'Exterior';
  return body;
 }
 function volgaTree({put,box,oval,grid,line,chrome,black,ruby,amber}){
  const trunk=mat(0x5b2c0b,.83,.04),red=mat(0xbc0110,.55,.11),gold=mat(0xd38e1b,.31,.47);
  const fir=[0x013124,0x014231,0x065739].map(h=>mat(h,.84,.02));
  for(const m of fir)m.side=T.DoubleSide;
  const bulbs=[0xdb0307,0xf68a0d,0xffdda6].map(color=>{
   const m=mat(color,.24,.38);m.emissive.copy(m.color);m.emissiveIntensity=0;return m;
  });
  const axis=z=>1.797+.099*z;
  const stem=put(new T.CylinderGeometry(.064,.022,2.31,14),trunk,[0,axis(.202),.202]);
  stem.rotation.x=PI/2-.099;
  const tiers=[[-1.092,-.413,.205],[-.742,-.001,.274],[-.331,.369,.327],[.017,.753,.382],[.365,1.126,.433]];
  for(const [i,[a,b,r]] of tiers.entries()){
   const pos=(t,u,k)=>{
    const angle=PI*2*(u+i*.047);
    const z=mix(a,b,t)-.096*k*t;
    return [Math.cos(angle)*t*r*(1-.13*k),axis(z)+Math.sin(angle)*t*r*(1-.16*k)*.854,z];
   };
   grid(fir[i%3],36,4,(u,v,j)=>pos(v,u,j%2));
   grid(fir[0],36,1,(u,v,j)=>between([0,axis(b-.155),b-.155],pos(1,u,j%2),v));
   // Отдельные ветки разбивают силуэт каждого яруса. Гирлянда лежит поверх хвои.
   for(let j=0;j<12;j++){
    const u=(j+.5)/12;
    const p=pos(.67,u,0),q=pos(1.038,u,0);
    grid(fir[(i+j)%3],2,2,(a,b)=>{
     const t=between(p,q,b),root=pos(.88,u+(a-.5)*.097,0);
     return between(t,root,Math.sin(PI*b)*Math.abs(a-.5)*2);
    });
   }
   const garland=u=>pos(.79+.068*Math.cos(PI*8*u),u,0);
   line(gold,.007,range(40).map(garland));
   for(let j=0;j<6;j++){
    const u=(j+.16+(i%2)*.47)/6;
    put(new T.SphereGeometry(.038,9,6),bulbs[(j+i)%3],garland(u));
   }
  }
  for(const [z,r] of [[-.112,.216],[.672,.311]]){
   box(chrome,[0,1.543,z],[1.486,.047,.076]);
   for(const s of [-1,1]){
    box(black,[s*.657,1.477,z],[.102,.108,.098]);
    box(black,[s*.106,1.585,z],[.121,.071,.076]);
    line(red,.025,[[s*.544,1.545,z],[s*(r+.034),1.593,z],...range(18).map(t=>[s*(r+.018)*Math.cos(PI*(t*.585-.085)),axis(z)+(.854*r+.012)*Math.sin(PI*(t*.585-.085)),z])]);
    box(gold,[s*.492,1.566,z],[.083,.047,.084]);
   }
  }
  box(red,[-.511,1.708,.254],[.279,.349,.312]);
  box(gold,[-.511,1.71,.254],[.045,.362,.318]);
  box(gold,[-.511,1.71,.254],[.284,.362,.043]);
  for(const z of [-.112,.672])box(chrome,[-.513,1.526,(z+.254)*.5],[.24,.023,Math.abs(z-.254)]);
  for(const s of [-1,1])line(gold,.012,[[-.51,1.894,.254],[-.51+.055*s,1.95,.254],[-.51+.098*s,1.924,.254],[-.51,1.894,.254]],5);
  return bulbs;
 }
 // С расстояния сохраняем три объёма седана и контур ёлки с двумя ремнями.
 function distantElkaModel({put,band,beam,tail,rubber,dark,red,green},holiday=true){
  const blue=mat(holiday?0x031f64:0x050c19,.35,.41),trim=mat(0xabbaca,.3,.55);
  green.color.setHex(0x024130);
  band(blue,[[.251,.827,-2.208,2.18,.091],[.436,.88,-2.296,2.282,.094],
   [.835,.889,-2.253,2.221,.074],[.924,.844,-1.079,1.431,.108]]);
  band(dark,[[.892,.835,-.994,1.425,.109],[1.409,.702,-.446,.904,.072]]);
  band(blue,[[1.409,.702,-.446,.904,.072],[1.487,.65,-.374,.832,.063]]);
  put(new T.BoxGeometry(1.538,.254,.067),dark,0,.718,-2.29);
  for(let i=-7;i<=7;i++)put(new T.BoxGeometry(.032,.239,.023),trim,i*.077,.718,-2.327);
  for(const s of [-1,1]){
   put(new T.BoxGeometry(1.8,.102,.109),trim,0,.421,s*2.29);
   put(new T.BoxGeometry(.481,.117,.055),rubber,0,s>0?.603:.315,s>0?2.27:-2.349);
   put(new T.BoxGeometry(.155,.235,.049),tail,s*.75,.692,2.239);
   put(new T.CircleGeometry(.124,12).rotateY(PI),beam,s*.679,.724,-2.328);
   put(new T.BoxGeometry(.159,.108,.113),trim,s*.964,1.051,-.651);
   put(new T.BoxGeometry(.025,.034,4.167),trim,s*.886,.84,0);
   put(new T.BoxGeometry(.036,.529,.073),trim,s*.771,1.161,.187).rotation.z=s*.266;
   put(new T.BoxGeometry(.139,.598,.255),blue,s*.742,1.18,1.009).rotation.x=-.574;
   for(const {z,r} of volgaAxles){
    put(new T.CylinderGeometry(r,r,.119,12).rotateZ(PI/2),rubber,s*.835,r,z);
    put(new T.CircleGeometry(.19,12).rotateY(s*PI/2),trim,s*.899,r,z);
   }
  }
  if(!holiday)return;
  for(const [z,r] of [[-.616,.228],[-.118,.292],[.384,.349],[.779,.431]])
   put(new T.ConeGeometry(r,.896,10).rotateX(-PI/2-.099),green,0,1.797+.099*z,z);
  for(const [z,r] of [[-.112,.239],[.672,.32]]){
   put(new T.BoxGeometry(1.46,.078,.071),trim,0,1.527,z);
   put(new T.CylinderGeometry(r,r,.07,10,1,true).rotateX(PI/2),red,0,1.797+.099*z,z);
  }
  put(new T.BoxGeometry(.293,.342,.319),red,-.519,1.71,.256);
  put(new T.BoxGeometry(.306,.348,.048),trim,-.519,1.71,.256);
 }
