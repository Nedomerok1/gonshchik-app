 // Олень-вездеход. Отдельный трёхдверный кузов на исходной базе 4.25 × .62 м.
 const deerAxles=[-1.3175,1.3175].map(z=>({x:.84,z,r:.42,w:.289,rim:.221,arch:.535,trail:true}));
 function deerBody(color){
  const kit=panelTools(color);
  const {body,aero,lip,paint,piano,black,carbon,seam,chrome,glass,ruby,led,stop,amber,
   put,box,oval,grid,line,select,inset,ring,script,sign}=kit;
  Object.assign(paint,{roughness:.341,metalness:.46,envMapIntensity:.582});
  const running=ruby.clone(),beam=led.clone(),nose=ruby.clone();
  const cream=mat(0xf5d59a,.39,.26),gold=mat(0xc48933,.28,.55),pine=mat(0x01291d,.35,.4);
  for(const m of [cream,gold,pine])m.side=T.DoubleSide;
  running.emissive.setHex(0xff0803);running.emissiveIntensity=0;
  nose.color.setHex(0xbe0003);nose.emissive.setHex(0xff0412);
  const F=-2.085,A=-.888,B=1.997,R=2.091,belt=.934,sill=.339;
  const sec=profile([
   [F,.871,1.012,1.074,1.095],[-1.971,.957,1.053,1.106,1.128],[-1.36,.978,1.081,1.149,1.153],
   [A,.969,1.082,1.173,1.16],[.237,.949,1.093,1.18,1.167],[1.29,.982,1.107,1.198,1.202],
   [1.896,.956,1.097,1.181,1.19],[B,.932,1.092,1.164,1.182],[R,.886,1.072,1.14,1.167]
  ]);
  const crown=(z,u)=>mix(sec(z,3),sec(z,4),u*u)-(sec(z,4)-sec(z,2))*(1-Math.sqrt(1-clamp((u-.835)/.165)**2));
  const width=(z,y)=>sec(z,1)-.081*clamp((sec(z,2)-y)/.768)**2+.012*Math.exp(-((y-1.003)**2)/.004);
  const depth=(u,y)=>(1-u**5)*(.084+.032*clamp((.78-y)/.215));
  const skin=fastbackSkin(kit,deerAxles,{F,A,B,R,belt,sill,sec,crown,compact:true});
  const roof=profile([
   [A,crown(A,0),crown(A,belt),sec(A,1)*belt,0],[-.752,1.331,1.293,.872,.047],
   [-.42,1.771,1.728,.804,.044],[-.311,1.871,1.831,.798,.011],[-.171,1.902,1.868,.809,0],
   [1.545,1.912,1.873,.813,0],[1.792,1.891,1.849,.81,-.016],[1.887,1.781,1.733,.822,-.018],
   [1.949,1.408,1.394,.865,-.021],[B,crown(B,0),crown(B,belt),sec(B,1)*belt,0]
  ]);
  const plaque=script('NORTH',71,108,true),mark=script('4 × 4',92,113);
  box(black,[0,.359,0],[1.244,.047,4.14]);
  for(const s of [-1,1]){
   const side=(z,y,d=0)=>[s*(width(z,y)+d),y,z];
   const face=(z,u,y,d=0)=>[s*u*mix(sec(z,1),width(z,y),u**4),y,z+Math.sign(z)*(depth(u,y)+d)];
   const front=(...p)=>face(F,...p),rear=(...p)=>face(R,...p);
   const top=(z,u,d=0)=>{
    const y=crown(z,u);
    return [s*u*sec(z,1),y+d,z+Math.sign(z)*depth(u,y)*clamp((Math.abs(z)-2)/(Math.abs(z<0?F:R)-2))**3];
   };
   skin(s,side,face,top);
   for(const {z,r,arch} of deerAxles){
    const edge=(a,k,d)=>side(z+(arch+k)*Math.cos(a),r+(arch+k)*Math.sin(a),d);
    grid(carbon,32,4,(u,v)=>edge(PI*u,.071*v,.025+.04*Math.sin(PI*v)));
    grid(piano,32,1,(u,v)=>edge(PI*u,0,.027*v));
    line(gold,.009,range(32).map(t=>edge(PI*t,.056,.053)));
    for(let i=1;i<8;i++){
     put(new T.CylinderGeometry(.013,.013,.014,6).rotateZ(PI/2),gold,edge(PI*i/8,.03,.066));
    }
   }
   const {pillar,pane,canopy}=fastbackGlass(grid,s,top,roof,A,B,belt);
   for(const [a,b,m,w] of [[A,-.839,paint,1],[-.839,-.394,glass,.929],[-.394,-.308,piano,1],
    [-.308,1.827,cream,1],[1.827,1.889,pine,1],[1.889,1.973,glass,.868],[1.973,B,paint,1]]){
    pane(a,b,0,w,m,14,12);
    if(w<1){
     pane(a,b,w,1,paint,4,14);
     for(const z of [a,b])line(piano,.014,range(14).map(t=>canopy(z,w*t,.004)));
     line(piano,.013,range(14).map(t=>canopy(mix(a,b,t),w,.004)));
    }
   }
   for(const [a,b,m] of [[A,-.761,paint],[-.761,.534,glass],[.534,.675,piano],[.675,1.704,glass],[1.704,B,paint]])
    grid(m,17,6,(u,v)=>pillar(mix(a,b,u),v));
   for(const v of [0,1])line(piano,.019,range(36).map(t=>pillar(mix(-.761,1.704,t),v,.004)));
   for(const z of [-.761,.532,.675,1.204,1.704])line(piano,.017,range(9).map(t=>pillar(z,t,.007)));
   line(cream,.025,range(30).map(t=>pillar(mix(-.291,1.835,t),1,.015)));
   line(seam,.005,range(18).map(t=>top(mix(F,A,t),.638+.127*t,.005)));
   line(piano,.012,range(11).map(t=>canopy(-.796+.038*t,.07+.71*t,.018)));
   line(seam,.006,[[-.731,1.146],[-.728,.985],[-.692,.485],[-.609,.423],[.521,.423],[.592,.519],[.594,1.159]].map(p=>side(...p,.008)),4);
   // Двойная полоса идёт над арками и огибает заднее крыло.
   for(const [h,m,w] of [[1.07,cream,.029],[1.028,gold,.011]])
    grid(m,44,1,(u,v)=>side(mix(-1.947,1.895,u),h+w*v+.059*clamp((u-.731)/.122),.01));
   box(piano,side(.378,.932,.018),[.066,.072,.221]);
   box(gold,side(.378,.944,.057),[.025,.027,.151]);
   const badge=sign(mark,side(1.838,.986,.026),.201,.072,s*PI/2);
   badge.rotation.y+=s*.171;
   line(carbon,.032,[side(-.598,1.152),[s*1.047,1.263,-.551]]);
   oval(piano,[s*1.049,1.29,-.564],[.117,.105,.073]);
   oval(chrome,[s*1.049,1.29,-.527],[.101,.087,.049]);
   select(aero);
   box(carbon,[s*.934,.364,0],[.209,.089,1.356]);
   for(let i=0;i<12;i++)box(piano,[s*.993,.413,-.573+i*.104],[.085,.013,.042]);
   line(gold,.01,[[s*1.038,.373,-.648],[s*1.038,.373,.648]]);
   select(body);
   inset(front,[[0,.675,1.025],[.499,.675,1.025],[.888,.676,1.022],[.989,.745,.939]],[[gold,.019],[piano,.033,.941]]);
   for(const y of [.715,.77,.825,.88,.935,.99])line(chrome,.009,range(8).map(t=>front(.55*t,y,.042)));
   for(const [m,r,d] of [[carbon,.181,.045],[cream,.151,.052],[black,.124,.061],[beam,.096,.077],[led,.056,.089]])
    ring(front,.789,.865,r/.87,r,d,m);
   ring(front,.789,.865,.121,.106,.091,gold,.942);
   ring(front,.789,.865,.16,.14,.093,beam,.904);
   inset(front,[[.703,.591,.661],[.917,.592,.662]],[[piano,.025],[amber,.044,.792]]);
   for(const map of [front,rear]){
    inset(map,[[0,.389,.632],[.415,.389,.632],[.71,.412,.589],[.99,.471,.594]],[[carbon,.042],[piano,.064,.928]]);
    line(chrome,.019,range(11).map(t=>map(.932*t,.415+.054*t*t,.068)));
    ring(map,.668,.524,.075,.065,.078,gold,.665);
   }
   // Пятая дверь с наружными петлями, утопленной площадкой и двумя блоками фонарей.
   line(seam,.006,[[0,.661],[.608,.661],[.689,.719],[.689,1.146]].map(p=>rear(...p,.009)),3);
   inset(rear,[[0,.735,.957],[.303,.735,.957],[.448,.813,.957]],[[seam,.015],[pine,.026,.914]]);
   inset(rear,[[.721,.713,1.091],[.929,.713,1.091],[.979,.76,1.051]],[[carbon,.029],[ruby,.042,.876]]);
   for(const y of [.894,1.012]){
    ring(rear,.851,y,.079,.063,.054,running);
    ring(rear,.851,y,.056,.047,.059,stop);
   }
   inset(rear,[[.761,.757,.812],[.941,.757,.812]],[[amber,.057]]);
   box(black,rear(.597,.968,.029),[.084,.126,.063]);
   box(chrome,rear(.597,.967,.063),[.06,.036,.023]);
   select(lip);
   grid(cream,16,4,(u,v)=>{const p=canopy(1.782+.048*v,u,.011);p[2]+=.124*v;return p});
   select(body);
  }
  line(piano,.031,[[0,.83,-2.171],[0,.83,-2.271]]);
  oval(nose,[0,.867,-2.273],[.169,.153,.139]);
  box(stop,[0,1.79,1.912],[.503,.034,.032]);
  box(gold,[0,1.023,2.194],[.352,.042,.031]);
  sign(plaque,[0,.509,-2.274],.475,.111,PI);
  sign(plaque,[0,.84,2.238],.475,.111);
  deerRack(kit,cream,gold,pine);
  aero.name='ny_deerKit';lip.name='ny_deerWing';
  hvMerge(body);body.add(hvMerge(aero),hvMerge(lip));
  for(const [m,name] of [[stop,'brakeStrip'],[running,'ny_deerRings'],[plaque,'ny_deerPlaques'],[beam,'ny_deerBeam'],[nose,'deerNose']])
   body.children.find(o=>o.material===m).name=name;
  body.name='ny_deerExterior';
  return body;
 }
 function deerRack({put,box,line,grid,carbon,black,ruby},cream,gold,pine){
  for(const s of [-1,1]){
   // Ствол и отростки с общими узлами и плавным сужением.
   const branch=points=>{
    const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(s*x,y,z)));
    const shape=profile(points.map(([x,y,z,r],i)=>[i/(points.length-1),r]));
    const n=(points.length-1)*6,frame=curve.computeFrenetFrames(n,false);
    grid(cream,10,n,(u,v,i,j)=>{
     const angle=2*PI*u,r=shape(v,1);
     return curve.getPointAt(v).addScaledVector(frame.normals[j],r*Math.cos(angle)).addScaledVector(frame.binormals[j],r*Math.sin(angle)).toArray();
    });
   };
   const root=[.55,1.924,-.188,.074],a=[.653,2.19,-.15,.059],b=[.871,2.381,-.076,.045],c=[.986,2.582,.025,.034];
   branch([root,a,b,c,[1.019,2.787,.07,.001]]);
   branch([a,[.542,2.361,-.237,.034],[.54,2.527,-.271,.001]]);
   branch([b,[.819,2.534,-.101,.026],[.855,2.707,-.109,.001]]);
   branch([c,[1.118,2.66,.144,.022],[1.179,2.777,.19,.001]]);
   put(new T.CylinderGeometry(.097,.122,.105,12),black,[s*.55,1.911,-.188]);
   put(new T.CylinderGeometry(.087,.096,.05,12),gold,[s*.57,1.981,-.181]);
   for(const z of [.267,1.366])box(carbon,[s*.635,1.926,z],[.117,.109,.139]);
   for(const z of [.153,.816,1.48])line(carbon,.022,[[s*.685,1.974,z],[s*.695,2.116,z]]);
   line(carbon,.024,[[s*.695,2.116,.153],[s*.695,2.116,1.48]]);
   for(const z of [.153,1.48])line(carbon,.024,[[0,2.116,z],[s*.695,2.116,z]]);
  }
  for(let j=0;j<9;j++)box(black,[0,1.98,.166+j*.162],[1.396,.049,.136]);
  const blue=mat(0x04256a,.46,.19);
  for(const [x,z,w,h,m] of [[-.336,.811,.574,.499,blue],[.327,1.102,.534,.437,ruby],[.321,.489,.443,.407,pine]]){
   const y=2.004+h/2;
   box(m,[x,y,z],[w,h,w]);box(m,[x,y+h/2-.026,z],[w+.025,.066,w+.025]);
   box(gold,[x,y,z],[.079,h+.033,w+.039]);box(gold,[x,y,z],[w+.039,h+.033,.079]);
   const top=y+h/2+.019;
   for(const s of [-1,1])line(gold,.019,[[x,top,z],[x+s*.077,top+.09,z],[x+s*.154,top+.063,z],[x,top,z]],6);
  }
 }
