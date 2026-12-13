function mclarenCar(v){
 const g=new THREE.Group(),K=xKit(g),{P,B,C,S,rod}=K;
 const base=(v&&v.color!=null)?v.color:0xe8821e;
 const paint=xM(base,.2,.62),black=xM(0x0b0d10,.35,.4),matte=xM(0x15171b,.85,.15),carbon=xM(0x101214,.45,.5),chrome=xM(0xd4dce2,.14,.95),
  gold=xM(0xd9a93a,.3,.9,0x2a1c02,.6),lamp=xM(0xfff5d2,.08,.3,0xffe08a,.9),amber=xM(0xff9c1c,.3,.1,0x6a3300,.8),tailM=xM(0xd2262c,.25,.2,0x5a0507,.9),
  glass=xGlass(0x2b4256,.4),liner=xM(0x07080a,.95,0),
  seatM=xM(0x23262c,.8,.1),dashM=xM(0x1a1d22,.7,.15),carpet=xM(0x121417,.95,0),trimM=xM(0x8d949b,.3,.8),gaugeM=xM(0x050607,.5,.2,0x2a6a8a,.7);

 // собственный loft: у каждого сечения свой сдвиг центра по X (6-й элемент)
 const lof=(secs,m,sg,par)=>{const N=32,vv=[],ix=[],sgn=sg||1;
  for(const [z,hw,y0,y1,e,xc] of secs){const k=2/(e||2.6),cx=(xc||0)*sgn,ym=(y0+y1)/2,yh=(y1-y0)/2;
   for(let i=0;i<N;i++){const a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a);vv.push(cx+Math.sign(c)*Math.pow(Math.abs(c),k)*hw,ym+Math.sign(s)*Math.pow(Math.abs(s),k)*yh,z)}}
  for(let j=0;j<secs.length-1;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N,c=a+N,d=b+N;ix.push(a,b,c,b,d,c)}
  for(const [j,fl] of [[0,1],[secs.length-1,0]]){const s=secs[j],n=vv.length/3;vv.push((s[5]||0)*sgn,(s[2]+s[3])/2,s[0]);for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;fl?ix.push(n,b,a):ix.push(n,a,b)}}
  const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(vv,3));ge.setIndex(ix);ge.computeVertexNormals();return P(ge,m,0,0,0,par)};
 const ring=(secs,a,s)=>secs.map(([z,hw,y0,y1,e])=>{const k=2/e;return[s*Math.pow(Math.cos(a),k)*hw,(y0+y1)/2+Math.pow(Math.sin(a),k)*(y1-y0)/2,z]});
 const poly=(pts,m,s)=>{for(let i=0;i<pts.length-1;i++)rod(pts[i],pts[i+1],s,m)};

 /* ---------- кузов ---------- */
 lof(spineSecs(),paint);                                        // хребет: капот, палуба, днище
 const sS=sideSecs();for(const s of [-1,1])lof(sS,paint,s);     // крылья с арками колёс
 // днище и сплиттер, диффузор
 B(1.18,.012,3.5,carbon,0,.104,-.05);
 if(!buildStyle.kit){
 B(1.22,.02,.2,carbon,0,.112,-2.07);
 for(const s of [-1,1])B(.014,.045,.2,carbon,s*.61,.13,-2.07);
 B(1.16,.027,.66,carbon,0,.202,1.842).rotation.x=-.30;
 for(const x of [-.4,-.2,0,.2,.4])B(.019,.108,.49,carbon,x,.177,1.925).rotation.x=-.30;
 }

 /* ---------- салон-пузырь, крыша, воздухозаборник ---------- */
 lof(GL,glass);
 lof(RC,paint);
 lof(SC,paint);
 B(.224,.046,.019,black,0,1.131,-.069);                             // зев воздухозаборника
 for(const x of [-.07,0,.07])B(.006,.044,.012,chrome,x,1.131,-.079);
 for(const s of [-1,1]){
  poly(ring(GL.slice(0,6),Math.PI/4,s),black,.022);              // стойка A и рейка крыши
  poly(ring(GL.slice(5),Math.PI/4,s),black,.016);
  poly(ring(GL.slice(1,10),.08,s),black,.012);
  rod([s*.49,1.049,.30],[s*.56,.94,.55],.018,black);
  rod([s*.65,.80,-1.0],[s*.5,.82,-.99],.014,black);
 }
 // дворник
 rod([.55,.835,-.99],[-.12,.955,-.8],.007,black);rod([.5,.84,-.985],[-.04,.945,-.84],.012,black);

 /* ---------- колёса и арки ---------- */
 for(const s of [-1,1]){
  v2Wheel(g,s,s*.785,-1.28,.32,{wheel:'five',wc:0xc9cfd4,tw:.235,cal:0xd9a93a});
  v2Wheel(g,s,s*.736,1.44,.357,{wheel:'five',wc:0xc9cfd4,tw:.31,cal:0xd9a93a});
  for(const [zc,yc,R] of AX){const xin=zc<0?.655:.535,len=.9-xin;
   P(new THREE.CylinderGeometry(R-.004,R-.004,len,30,1,true,0,Math.PI).rotateZ(Math.PI/2),liner,s*(xin+len/2),yc,zc);
   P(new THREE.CircleGeometry(R-.004,30,0,Math.PI).rotateY(Math.PI/2),liner,s*xin,yc,zc);
  }
 }

 /* ---------- передняя часть ---------- */
 for(const s of [-1,1]){
  // фара
  const gx0=s*.58,gy=.46,gz=-2.06,ya=-s*.45,of=.03;
  S(.17,1.15,.36,.5,black,gx0,gy,gz).rotation.y=ya;
  S(.145,1.1,.33,.5,lamp,gx0-of*Math.sin(ya),gy+.004,gz-of*Math.cos(ya)).rotation.y=ya;
  S(.045,1.5,.35,.4,amber,gx0-(.03+.012)*Math.sin(ya),gy-.085,gz-(.03+.012)*Math.cos(ya)).rotation.y=ya;
  // нижний воздухозаборник и указатель поворота
  B(.2,.07,.02,black,s*.47,.26,-2.115).rotation.y=s*.55;
  // вентиляция на гребне переднего крыла
  for(let i=0;i<4;i++){const z=-1.2+i*.05;B(.2,.008,.022,black,s*.6,IP(TP,z)+.004,z).rotation.x=-Math.atan2(IP(TP,z+.05)-IP(TP,z-.05),.1)}
  for(let i=0;i<6;i++){const z=.95+i*.075;B(.24,.006,.02,black,s*.3,IP(CT,z)+.004,z).rotation.x=-Math.atan2(IP(CT,z+.05)-IP(CT,z-.05),.1)}   // жалюзи моторного отсека
 }
 B(.46,.03,.03,black,0,.405,-2.13);                              // щель воздуховода радиатора
 S(.03,1.2,1,.5,chrome,0,.37,-2.15);                              // эмблема (значок)

 /* ---------- бока ---------- */
 for(const s of [-1,1]){
  for(const zz of [-.88,.5])B(.012,.55,.01,black,s*(skinX(zz,.52)+.003),.52,zz);   // разъёмы дверей
  B(.012,.012,1.38,black,s*(skinX(-.2,.26)+.003),.26,-.19);                       // нижняя линия двери
  B(.03,.02,.13,chrome,s*(skinX(.3,.66)+.012),.66,.28);                           // ручка
  // боковой воздухозаборник перед задним колесом
  for(let i=0;i<5;i++)B(.02,.07,.28,black,s*(skinX(.78,.62)-.0),.46+i*.072,.78).rotation.z=0;
  // зеркало
  rod([s*.66,.82,-.84],[s*.94,.88,-.8],.012,black);S(.07,.7,.7,1.3,paint,s*.97,.885,-.8);
  // вентиляция крыла за передним колесом
  for(let i=0;i<4;i++)B(.012,.07,.03,black,s*(skinX(-.82,.6)+.002),.6,-.9+i*.045);
 }

 /* ---------- корма ---------- */
 if(!buildStyle.wing){
 {const z=1.98,zz=IP(CT,z);B(.92,.016,.26,paint,0,zz+.012,z).rotation.x=-Math.atan2(IP(CT,z+.1)-IP(CT,z-.1),.2)+.08;}   // «утиный хвост» / активный воздушный тормоз
 }
 for(const s of [-1,1]){
  // Два отдельных стакана на каждой стороне, с ободками и линзами.
  B(.351,.159,.047,matte,s*.525,.663,2.126);
  for(const x of [.449,.603]){
   C(.073,.073,.044,black,s*x,.667,2.151,null,24).rotation.x=Math.PI/2;
   P(new THREE.TorusGeometry(.061,.006,6,24),chrome,s*x,.667,2.174);
   C(.056,.056,.012,tailM,s*x,.667,2.175,null,24).rotation.x=Math.PI/2;
  }
  S(.027,1.55,.58,.6,amber,s*.60,.566,2.146);
  // выхлопные насадки
  C(.05,.055,.16,chrome,s*.14,.42,2.1,undefined,22).rotation.x=Math.PI/2;
  C(.04,.04,.17,black,s*.14,.42,2.1,undefined,18).rotation.x=Math.PI/2;
 }
 B(.8,.17,.012,gold,0,.415,2.144);B(.8,.012,.05,gold,0,.325,2.12);   // золотая фольга моторного отсека

 // надписи
 K.decal(.34,.06,256,46,(x,w,h)=>{x.fillStyle='#d9dde0';x.font='italic 900 34px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('McLAREN',w/2,h/2,w*.95)},0,.76,2.15);
 K.decal(.16,.07,128,56,(x,w,h)=>{x.fillStyle='#f2f4f6';x.font='italic 900 44px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('F1',w/2,h/2)},.36,.76,2.15);

 /* ---------- салон: водитель по центру, два пассажира сзади ---------- */
 const int=new THREE.Group();g.add(int);
 B(1.2,.012,1.9,carpet,0,.806,.05,int);
 B(1.15,.05,.23,dashM,0,.828,-.835,int);B(.36,.06,.14,dashM,0,.9,-.745,int);
 for(const x of [-.075,.075]){P(new THREE.CircleGeometry(.04,18),gaugeM,x,.905,-.672,int);P(new THREE.TorusGeometry(.04,.005,6,18),chrome,x,.905,-.671,int)}
 B(.42,.06,.46,seatM,0,.85,.04,int);B(.42,.16,.08,seatM,0,.94,.28,int).rotation.x=.22;B(.2,.09,.06,seatM,0,1.03,.32,int);
 for(const s of [-1,1]){B(.3,.06,.36,seatM,s*.5,.85,.3,int);B(.3,.15,.07,seatM,s*.5,.935,.5,int).rotation.x=.2;B(.16,.08,.05,seatM,s*.5,1.02,.54,int)}
 const sw=P(new THREE.TorusGeometry(.15,.018,8,22),black,0,.93,-.55,int);sw.rotation.x=1.1;
 rod([0,.9,-.62],[0,.86,-.74],.025,black,int);
 B(.14,.06,.5,trimM,0,.83,.28,int);

 // свет и номера (положение для xFinish)
 const U=g.userData;
 U.setTraffic=function(){int.visible=false;glass.color.setHex(0x14202a);glass.opacity=.62};
 for(const w of g.userData.wheels)w.t.position.y=w.r+.002;
 return xFinish(g,v,{plate:{fy:.285,fz:-2.178,ry:.6,rz:2.172},tail:{x:.603,y:.667,z:2.182,haloSize:.33,
  faces:[-.603,-.449,.449,.603].map(x=>[x,.667,2.183,.048,.048])},
  head:{x:.59,y:.464,z:-2.14,a:.25,integrated:true,centered:true,haloSize:.78}});
}
